/**
 * Joy Creations — Supabase-Powered Admin Panel Controller
 * Uses Supabase Auth (role = 'admin'), PostgreSQL CRUD, and Supabase Storage.
 */
(function () {
  'use strict';

  const API = window.JoyAPI;
  const loginScreen = document.getElementById('admin-login-screen');
  const dashShell   = document.getElementById('admin-dashboard-shell');
  const toastEl     = document.getElementById('admin-toast');

  let siteData = null;
  let enquiriesCache = [];
  let currentContentTab = 'brand';
  let activeSection = 'overview';

  function showToast(msg, isError = false) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.style.background = isError ? '#e84e36' : '#ffde00';
    toastEl.style.color = isError ? '#ffffff' : '#000000';
    toastEl.style.display = 'block';
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { toastEl.style.display = 'none'; }, 3400);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function refreshAllData() {
    const [sd, inqs] = await Promise.all([
      API.loadPublicSiteData(),
      API.listEnquiries(),
    ]);
    siteData = sd;
    enquiriesCache = inqs;
  }

  /* ── Reusable Supabase Storage Image Uploader ────────────────────── */
  function renderImageUploader(id, currentSrc, currentPath, label = 'Image') {
    return `
      <div class="admin-field" style="grid-column: 1 / -1;">
        <label>${escapeHtml(label)}</label>
        <div class="admin-img-uploader">
          <img id="${id}-preview" src="${escapeHtml(currentSrc || 'images/logo-events.jpg')}" class="admin-img-preview" alt="Preview" />
          <div style="flex: 1; display: grid; gap: 8px;">
            <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
              <label class="admin-upload-label">
                Upload to Supabase Storage
                <input type="file" id="${id}-file" accept="image/jpeg,image/png,image/webp" style="display: none;" />
              </label>
              <span id="${id}-status" style="font-size: 11.5px; color: #a6a6b8;">JPEG/PNG/WEBP up to 5 MB</span>
            </div>
            <input id="${id}-url" class="admin-input" value="${escapeHtml(currentSrc || '')}" placeholder="https://... or images/..." />
            <input id="${id}-path" type="hidden" value="${escapeHtml(currentPath || '')}" />
          </div>
        </div>
      </div>
    `;
  }

  function bindImageUploader(id, bucket, folder) {
    const fileInput = document.getElementById(`${id}-file`);
    const urlInput  = document.getElementById(`${id}-url`);
    const pathInput = document.getElementById(`${id}-path`);
    const preview   = document.getElementById(`${id}-preview`);
    const statusEl  = document.getElementById(`${id}-status`);
    if (!urlInput || !preview) return;

    urlInput.addEventListener('input', () => {
      preview.src = urlInput.value.trim() || 'images/logo-events.jpg';
    });

    if (fileInput) {
      fileInput.addEventListener('change', async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        if (statusEl) statusEl.textContent = 'Uploading to Supabase Storage...';
        try {
          const oldPath = pathInput?.value || urlInput.value.trim() || null;
          const { publicUrl, storagePath } = await API.uploadImage(bucket, folder, file, oldPath);
          urlInput.value = publicUrl;
          if (pathInput) pathInput.value = storagePath;
          preview.src = publicUrl;
          if (statusEl) statusEl.textContent = 'Uploaded! Click Save to update database.';
          showToast('Image uploaded to Supabase Storage!');
        } catch (err) {
          if (statusEl) statusEl.textContent = err.message || 'Upload failed.';
          showToast(err.message || 'Image upload failed.', true);
        }
      });
    }
  }

  /* ── 1. Auth & Password Toggle ───────────────────────────────────── */
  document.querySelectorAll('.admin-pass-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById(btn.dataset.target);
      if (!inp) return;
      const isPass = inp.type === 'password';
      inp.type = isPass ? 'text' : 'password';
      btn.textContent = isPass ? 'Hide' : 'Show';
    });
  });

  async function checkAuth() {
    try {
      const adminSession = await API.getCurrentAdminSession();
      if (adminSession) {
        loginScreen.style.display = 'none';
        dashShell.style.display = 'grid';
        await refreshAllData();
        switchSection(activeSection);
      } else {
        loginScreen.style.display = 'flex';
        dashShell.style.display = 'none';
      }
    } catch (err) {
      loginScreen.style.display = 'flex';
      dashShell.style.display = 'none';
      console.error(err);
    }
  }

  document.getElementById('admin-login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const pass  = document.getElementById('login-password').value;
    const errEl = document.getElementById('login-error');
    const btn   = document.getElementById('login-submit-btn');

    errEl.style.display = 'none';
    btn.disabled = true;
    btn.textContent = 'Signing in...';
    try {
      await API.signInAdmin(email, pass);
      await checkAuth();
    } catch (err) {
      errEl.textContent = err.message || 'Invalid email or password.';
      errEl.style.display = 'block';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign In with Supabase Auth';
    }
  });

  document.getElementById('admin-logout-btn')?.addEventListener('click', async () => {
    await API.signOutAdmin();
    checkAuth();
  });

  /* ── 2. Navigation ───────────────────────────────────────────────── */
  const SECTION_META = {
    overview:  { title: 'Dashboard Overview', sub: 'Live Supabase PostgreSQL & Storage overview for Joy Creations.' },
    inquiries: { title: 'Inquiries & Bookings', sub: 'Manage customer leads stored in Supabase PostgreSQL.' },
    projects:  { title: 'Projects & Portfolio Manager', sub: 'Add projects and upload photos directly to Supabase Storage.' },
    content:   { title: 'All Pages & Image Manager', sub: 'Edit text, lists, and upload images across all 7 website pages.' },
    settings:  { title: 'Backup & Settings', sub: 'Update Supabase Auth password or export JSON backup.' },
  };

  function switchSection(sec) {
    activeSection = sec;
    document.querySelectorAll('.admin-nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.section === sec));
    document.querySelectorAll('.admin-section').forEach((s) => { s.style.display = s.id === `sec-${sec}` ? 'block' : 'none'; });
    const meta = SECTION_META[sec] || SECTION_META.overview;
    document.getElementById('topbar-title').textContent = meta.title;
    document.getElementById('topbar-sub').textContent = meta.sub;

    if (sec === 'overview') renderOverview();
    if (sec === 'inquiries') renderInquiries();
    if (sec === 'projects') renderProjectsManager();
    if (sec === 'content') renderContentEditor(currentContentTab);
  }

  document.querySelectorAll('.admin-nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchSection(btn.dataset.section));
  });
  document.getElementById('goto-inquiries-btn')?.addEventListener('click', () => switchSection('inquiries'));

  /* ── 3. Overview ─────────────────────────────────────────────────── */
  function renderOverview() {
    if (!siteData) return;
    const inqs = enquiriesCache;
    const d = siteData;

    const newCount = inqs.filter((i) => i.status === 'New').length;
    const contactedCount = inqs.filter((i) => i.status === 'Contacted').length;
    const bookedCount = inqs.filter((i) => i.status === 'Booked').length;
    const archivedCount = inqs.filter((i) => i.status === 'Archived').length;

    const badge = document.getElementById('nav-inq-badge');
    if (badge) badge.textContent = String(newCount);
    const projBadge = document.getElementById('nav-proj-badge');
    if (projBadge) projBadge.textContent = String((d.projects || []).length);

    const liveCount = d.showcaseCalendar.live?.length || 0;
    const digitalCount = d.showcaseCalendar.digital?.length || 0;
    const totalShowcase = liveCount + digitalCount;
    const svcCount = d.servicesAndAwards.filter((x) => x.type === 'service').length;

    document.getElementById('overview-kpis').innerHTML = `
      <div class="admin-kpi-card" style="--kpi-accent: #ffde00;">
        <div class="admin-kpi-label">Total Inquiries</div>
        <div class="admin-kpi-value">${inqs.length}</div>
        <div class="admin-kpi-sub">${newCount} New • ${contactedCount} Contacted</div>
      </div>
      <div class="admin-kpi-card" style="--kpi-accent: #22c55e;">
        <div class="admin-kpi-label">Booked Leads</div>
        <div class="admin-kpi-value">${bookedCount}</div>
        <div class="admin-kpi-sub">${archivedCount} Archived</div>
      </div>
      <div class="admin-kpi-card" style="--kpi-accent: #e84e36;">
        <div class="admin-kpi-label">Showcase Calendar</div>
        <div class="admin-kpi-value">${totalShowcase}</div>
        <div class="admin-kpi-sub">${liveCount} Live • ${digitalCount} Studio/AV</div>
      </div>
      <div class="admin-kpi-card" style="--kpi-accent: #1f45fc;">
        <div class="admin-kpi-label">Services &amp; Awards</div>
        <div class="admin-kpi-value">${d.servicesAndAwards.length}</div>
        <div class="admin-kpi-sub">${svcCount} Services • ${d.awardsList.length} Awards</div>
      </div>
      <div class="admin-kpi-card" style="--kpi-accent: #f48225;">
        <div class="admin-kpi-label">Projects &amp; Hero</div>
        <div class="admin-kpi-value">${d.projects.length} / ${d.heroSlides.length}</div>
        <div class="admin-kpi-sub">${d.marqueeMetrics.length} Marquee Metrics</div>
      </div>
      <div class="admin-kpi-card" style="--kpi-accent: #a855f7;">
        <div class="admin-kpi-label">Database</div>
        <div class="admin-kpi-value">Live</div>
        <div class="admin-kpi-sub">Supabase Postgres + Storage</div>
      </div>
    `;

    const totalForBar = Math.max(1, inqs.length);
    const pct = (n) => Math.round((n / totalForBar) * 100);
    const breakdownBody = document.getElementById('overview-breakdown-body');
    if (breakdownBody) {
      breakdownBody.innerHTML = `
        <div class="admin-bar-row">
          <div class="admin-bar-label"><span>New Inquiries</span><span>${newCount} (${pct(newCount)}%)</span></div>
          <div class="admin-bar-track"><div class="admin-bar-fill" style="width:${pct(newCount)}%;--bar-color:#ffde00;"></div></div>
        </div>
        <div class="admin-bar-row">
          <div class="admin-bar-label"><span>Contacted</span><span>${contactedCount} (${pct(contactedCount)}%)</span></div>
          <div class="admin-bar-track"><div class="admin-bar-fill" style="width:${pct(contactedCount)}%;--bar-color:#1f45fc;"></div></div>
        </div>
        <div class="admin-bar-row">
          <div class="admin-bar-label"><span>Booked</span><span>${bookedCount} (${pct(bookedCount)}%)</span></div>
          <div class="admin-bar-track"><div class="admin-bar-fill" style="width:${pct(bookedCount)}%;--bar-color:#22c55e;"></div></div>
        </div>
        <div style="margin-top: 18px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; gap: 14px;">
          <img src="${escapeHtml(d.founder.portrait)}" alt="${escapeHtml(d.founder.name)}" style="width:48px;height:48px;border-radius:50%;object-fit:cover;border:1.5px solid #ffde00;" />
          <div style="font-size: 12.5px; line-height: 1.45;">
            <strong style="color:#ffde00;">${escapeHtml(d.founder.name)}</strong><br/>
            <span style="color:#a6a6b8;">📞 ${escapeHtml(d.brand.phones.join(' | '))} &bull; ${escapeHtml(d.brand.location)}</span>
          </div>
        </div>
      `;
    }

    const quickMount = document.getElementById('overview-quick-actions');
    if (quickMount) {
      const shortcuts = [
        { title: '+ Add New Project', sub: `${d.projects.length} published projects`, sec: 'projects' },
        { title: 'Edit Brand & Logos', sub: 'Phones, emails & logos', sec: 'content', ctab: 'brand' },
        { title: 'Edit Hero & Marquee', sub: `${d.heroSlides.length} slides & ${d.marqueeMetrics.length} metrics`, sec: 'content', ctab: 'hero' },
        { title: 'Showcase Calendar', sub: `${totalShowcase} events & projects`, sec: 'content', ctab: 'calendar' },
        { title: '3D Cards & Services', sub: '3D arches & explore grid', sec: 'content', ctab: 'divisions' },
        { title: 'Manage Inquiries', sub: `${newCount} unread leads`, sec: 'inquiries' },
      ];
      quickMount.innerHTML = shortcuts.map((s) => `
        <button type="button" class="admin-quick-btn" data-sec="${s.sec}" data-ctab="${s.ctab || ''}">
          <strong>${s.title}</strong>
          <span>${s.sub}</span>
        </button>
      `).join('');
      quickMount.querySelectorAll('.admin-quick-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (btn.dataset.ctab) {
            currentContentTab = btn.dataset.ctab;
            document.querySelectorAll('.admin-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.ctab === currentContentTab));
          }
          switchSection(btn.dataset.sec);
        });
      });
    }

    const brandSum = document.getElementById('overview-brand-summary');
    if (brandSum) brandSum.textContent = d.brand.emails[0] || '';
    const pagesTbody = document.getElementById('overview-pages-tbody');
    if (pagesTbody) {
      const pagesMeta = [
        { name: 'Home Page', url: 'index.html', info: `${d.heroSlides.length} Hero Slides • ${totalShowcase} Calendar Items • 3D Arches`, ctab: 'hero' },
        { name: 'Founder & About', url: 'about.html', info: `${d.founder.name} • Bio & Qualifications`, ctab: 'about' },
        { name: 'Music & Dance Studio', url: 'studio.html', info: `${(d.pages.studio?.cards || []).length} Studio Programs`, ctab: 'studio' },
        { name: 'Events & Live Shows', url: 'events.html', info: `${(d.pages.events?.cards || []).length} Event Offerings`, ctab: 'events' },
        { name: 'Production Studio', url: 'production.html', info: `Soul of Music • ${(d.pages.production?.pillars || []).length} Pillars`, ctab: 'production' },
        { name: 'Achievements & Awards', url: 'achievements.html', info: `${d.awardsList.length} Awards & Record Honours`, ctab: 'achievements' },
        { name: 'Contact & Booking', url: 'contact.html', info: `${d.brand.phones.join(' / ')} • Inquiry Form`, ctab: 'achievements' },
      ];
      pagesTbody.innerHTML = pagesMeta.map((pm) => `
        <tr>
          <td><strong>${pm.name}</strong></td>
          <td><code style="color:#ffde00;font-size:12px;">${pm.url}</code></td>
          <td style="color:#d4d4df;">${escapeHtml(pm.info)}</td>
          <td style="white-space:nowrap;display:flex;gap:8px;">
            <button type="button" class="admin-btn admin-btn-primary admin-btn-sm ov-edit-page-btn" data-ctab="${pm.ctab}">Edit</button>
            <a href="${pm.url}" target="_blank" class="admin-btn admin-btn-outline admin-btn-sm">View &nearr;</a>
          </td>
        </tr>
      `).join('');
      pagesTbody.querySelectorAll('.ov-edit-page-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          currentContentTab = btn.dataset.ctab;
          document.querySelectorAll('.admin-tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.ctab === currentContentTab));
          switchSection('content');
        });
      });
    }

    const tbody = document.getElementById('overview-recent-tbody');
    if (!inqs.length) {
      tbody.innerHTML = `<tr><td colspan="5" style="color:#a6a6b8;text-align:center;padding:24px;">No inquiries yet. Submissions from Contact Page or Footer Callback appear here automatically.</td></tr>`;
      return;
    }
    tbody.innerHTML = inqs.slice(0, 5).map((item) => `
      <tr>
        <td style="white-space:nowrap;color:#a6a6b8;">${new Date(item.created_at).toLocaleDateString()}</td>
        <td><strong>${escapeHtml(item.name)}</strong><br/><span style="color:#a6a6b8;font-size:12px;">${escapeHtml(item.phone || item.email)}</span></td>
        <td>${escapeHtml(item.category)}</td>
        <td style="max-width:300px;color:#d4d4df;">${escapeHtml(item.message)}</td>
        <td><span class="status-pill status-${escapeHtml(item.status)}">${escapeHtml(item.status)}</span></td>
      </tr>
    `).join('');
  }

  /* ── 4. Inquiries Manager ────────────────────────────────────────── */
  const statusFilter = document.getElementById('inq-status-filter');
  statusFilter?.addEventListener('change', renderInquiries);

  document.getElementById('add-sample-inq-btn')?.addEventListener('click', async () => {
    try {
      await API.submitEnquiry({
        source: 'Admin Test Entry',
        category: 'Events & Live Shows',
        name: 'St. Joseph School Annual Day',
        phone: '9845012345',
        email: 'events@stjosephblr.edu',
        message: 'Looking for 50-student annual day choreography + live sound setup.',
      });
      await refreshAllData();
      renderInquiries();
      renderOverview();
      showToast('Test inquiry saved to Supabase!');
    } catch (err) {
      showToast(err.message, true);
    }
  });

  function renderInquiries() {
    const filterVal = statusFilter ? statusFilter.value : 'all';
    const all = enquiriesCache;
    const list = filterVal === 'all' ? all : all.filter((i) => i.status === filterVal);

    const badge = document.getElementById('nav-inq-badge');
    if (badge) badge.textContent = String(all.filter((i) => i.status === 'New').length);

    const tbody = document.getElementById('inquiries-tbody');
    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="color:#a6a6b8;text-align:center;padding:28px;">No matching inquiries found.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((item) => `
      <tr>
        <td style="white-space:nowrap;">
          <div>${new Date(item.created_at).toLocaleString()}</div>
          <div style="font-size:11px;color:#ffde00;">${escapeHtml(item.source || 'Website')}</div>
        </td>
        <td>
          <strong>${escapeHtml(item.name)}</strong><br/>
          ${item.phone ? `<div style="font-size:12px;">📞 ${escapeHtml(item.phone)}</div>` : ''}
          ${item.email ? `<div style="font-size:12px;">✉️ ${escapeHtml(item.email)}</div>` : ''}
        </td>
        <td>${escapeHtml(item.category)}</td>
        <td style="max-width:280px;color:#d4d4df;">${escapeHtml(item.message)}</td>
        <td>
          <select class="admin-select inq-status-select" data-id="${escapeHtml(item.id)}" style="padding:6px 10px;font-size:12px;">
            ${['New', 'Contacted', 'Booked', 'Archived'].map((st) =>
              `<option value="${st}" ${item.status === st ? 'selected' : ''}>${st}</option>`
            ).join('')}
          </select>
        </td>
        <td>
          <button type="button" class="admin-btn admin-btn-danger admin-btn-sm inq-del-btn" data-id="${escapeHtml(item.id)}">Archive</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('.inq-status-select').forEach((sel) => {
      sel.addEventListener('change', async () => {
        try {
          await API.updateEnquiryStatus(sel.dataset.id, sel.value);
          await refreshAllData();
          renderOverview();
          showToast(`Inquiry marked as ${sel.value}`);
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    tbody.querySelectorAll('.inq-del-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Archive and remove this inquiry from active list?')) return;
        try {
          await API.softDeleteEnquiry(btn.dataset.id);
          await refreshAllData();
          renderInquiries();
          renderOverview();
          showToast('Inquiry archived.');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  /* ── 4B. Projects Manager (Supabase CRUD + Storage) ──────────────── */
  function renderProjectsManager() {
    const mount = document.getElementById('projects-manager-mount');
    if (!mount || !siteData) return;
    const projects = siteData.projects || [];

    const projBadge = document.getElementById('nav-proj-badge');
    if (projBadge) projBadge.textContent = String(projects.length);

    mount.innerHTML = `
      <div class="admin-panel">
        <div class="admin-panel-head"><h3>+ Add New Project</h3></div>
        <form id="add-project-form" class="admin-form-grid">
          <div class="admin-field"><label>Project Title *</label><input id="proj-title" class="admin-input" placeholder="e.g. Corporate Music Gala 2026" required /></div>
          <div class="admin-field">
            <label>Category *</label>
            <select id="proj-category" class="admin-select">
              <option value="Live Band & Music Direction">Live Band &amp; Music Direction</option>
              <option value="Choreography & Stage Direction">Choreography &amp; Stage Direction</option>
              <option value="School Choreography & Events">School Choreography &amp; Events</option>
              <option value="Audio & Video Production">Audio &amp; Video Production</option>
              <option value="Corporate & Auditorium Show">Corporate &amp; Auditorium Show</option>
            </select>
          </div>
          <div class="admin-field"><label>Client / Venue *</label><input id="proj-client" class="admin-input" placeholder="e.g. Chowdiah Memorial Hall, Bengaluru" required /></div>
          <div class="admin-field"><label>Year / Tag</label><input id="proj-year" class="admin-input" value="2026" required /></div>
          <div class="admin-field">
            <label>Target Page Link</label>
            <select id="proj-link" class="admin-select">
              <option value="events.html">Events &amp; Live Shows (events.html)</option>
              <option value="studio.html">Music &amp; Dance Studio (studio.html)</option>
              <option value="production.html">Production Studio (production.html)</option>
              <option value="achievements.html">Achievements (achievements.html)</option>
              <option value="contact.html">Contact &amp; Booking (contact.html)</option>
            </select>
          </div>
          ${renderImageUploader('proj-new-img', 'images/hero-live-band.jpg', '', 'Project Photo (Upload to Supabase Storage)')}
          <div class="admin-field" style="grid-column: 1 / -1;"><label>Project Description *</label><textarea id="proj-desc" class="admin-textarea" rows="3" required></textarea></div>
          <div style="grid-column: 1 / -1;"><button type="submit" id="proj-submit-btn" class="admin-btn admin-btn-primary">Publish Project to Supabase</button></div>
        </form>
      </div>

      <div class="admin-panel">
        <div class="admin-panel-head">
          <h3>Published Projects (${projects.length})</h3>
          <a href="index.html#projects-portfolio" target="_blank" class="admin-btn admin-btn-outline admin-btn-sm">View Projects on Website &nearr;</a>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th>Image</th><th>Project Title &amp; Category</th><th>Client / Venue</th><th>Year</th><th>Actions</th></tr></thead>
            <tbody>
              ${projects.length ? projects.map((p) => `
                <tr>
                  <td><img src="${escapeHtml(p.image)}" style="width:64px;height:44px;object-fit:cover;border-radius:6px;" /></td>
                  <td><strong>${escapeHtml(p.title)}</strong><br/><span style="color:#ffde00;font-size:11px;">${escapeHtml(p.category)}</span></td>
                  <td style="color:#d4d4df;">${escapeHtml(p.client)}</td>
                  <td>${escapeHtml(p.year)}</td>
                  <td style="white-space:nowrap;display:flex;gap:8px;align-items:center;">
                    <button type="button" class="admin-btn admin-btn-outline admin-btn-sm proj-edit-btn" data-id="${escapeHtml(p.id)}">Edit</button>
                    <label class="admin-upload-label" style="padding:5px 10px;font-size:11px;">
                      Re-upload
                      <input type="file" class="proj-reupload-input" data-id="${escapeHtml(p.id)}" data-path="${escapeHtml(p.imagePath || '')}" accept="image/jpeg,image/png,image/webp" style="display:none;" />
                    </label>
                    <button type="button" class="admin-btn admin-btn-danger admin-btn-sm proj-del-btn" data-id="${escapeHtml(p.id)}" data-path="${escapeHtml(p.imagePath || '')}">Delete</button>
                  </td>
                </tr>
              `).join('') : '<tr><td colspan="5" style="text-align:center;color:#a6a6b8;padding:24px;">No projects yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>

      <div id="proj-edit-panel" class="admin-panel" style="display:none;border-color:#ffde00;">
        <div class="admin-panel-head">
          <h3>Edit Project</h3>
          <button type="button" id="proj-edit-cancel" class="admin-btn admin-btn-outline admin-btn-sm">Cancel</button>
        </div>
        <form id="edit-project-form" class="admin-form-grid">
          <input type="hidden" id="ep-id" />
          <div class="admin-field"><label>Project Title *</label><input id="ep-title" class="admin-input" required /></div>
          <div class="admin-field"><label>Category *</label><input id="ep-category" class="admin-input" required /></div>
          <div class="admin-field"><label>Client / Venue *</label><input id="ep-client" class="admin-input" required /></div>
          <div class="admin-field"><label>Year</label><input id="ep-year" class="admin-input" required /></div>
          <div class="admin-field" style="grid-column:1/-1;"><label>Description *</label><textarea id="ep-desc" class="admin-textarea" rows="3" required></textarea></div>
          <div style="grid-column:1/-1;"><button type="submit" class="admin-btn admin-btn-primary">Update Project</button></div>
        </form>
      </div>
    `;

    bindImageUploader('proj-new-img', 'project-images', 'projects');

    mount.querySelectorAll('.proj-edit-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const proj = projects.find((x) => x.id === btn.dataset.id);
        if (!proj) return;
        document.getElementById('ep-id').value = proj.id;
        document.getElementById('ep-title').value = proj.title;
        document.getElementById('ep-category').value = proj.category;
        document.getElementById('ep-client').value = proj.client;
        document.getElementById('ep-year').value = proj.year;
        document.getElementById('ep-desc').value = proj.description;
        const panel = document.getElementById('proj-edit-panel');
        panel.style.display = 'block';
        panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    document.getElementById('proj-edit-cancel')?.addEventListener('click', () => {
      document.getElementById('proj-edit-panel').style.display = 'none';
    });

    document.getElementById('edit-project-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await API.updateProject(document.getElementById('ep-id').value, {
          title: document.getElementById('ep-title').value.trim(),
          category: document.getElementById('ep-category').value.trim(),
          client: document.getElementById('ep-client').value.trim(),
          year: document.getElementById('ep-year').value.trim(),
          description: document.getElementById('ep-desc').value.trim(),
        });
        await refreshAllData();
        renderProjectsManager();
        showToast('Project updated in Supabase!');
      } catch (err) {
        showToast(err.message, true);
      }
    });

    document.getElementById('add-project-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('proj-submit-btn');
      btn.disabled = true;
      btn.textContent = 'Publishing...';
      try {
        await API.createProject({
          title: document.getElementById('proj-title').value.trim(),
          category: document.getElementById('proj-category').value,
          client: document.getElementById('proj-client').value.trim(),
          year: document.getElementById('proj-year').value.trim(),
          link: document.getElementById('proj-link').value,
          image_url: document.getElementById('proj-new-img-url').value.trim() || 'images/hero-live-band.jpg',
          image_path: document.getElementById('proj-new-img-path').value.trim() || null,
          description: document.getElementById('proj-desc').value.trim(),
        });
        await refreshAllData();
        renderProjectsManager();
        renderOverview();
        showToast('Project saved to Supabase!');
      } catch (err) {
        showToast(err.message, true);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Publish Project to Supabase';
      }
    });

    mount.querySelectorAll('.proj-del-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!confirm('Delete this project and its uploaded image?')) return;
        try {
          await API.deleteProject(btn.dataset.id, btn.dataset.path);
          await refreshAllData();
          renderProjectsManager();
          renderOverview();
          showToast('Project deleted.');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    mount.querySelectorAll('.proj-reupload-input').forEach((inp) => {
      inp.addEventListener('change', async () => {
        const file = inp.files?.[0];
        if (!file) return;
        try {
          const { publicUrl, storagePath } = await API.uploadImage('project-images', 'projects', file, inp.dataset.path);
          await API.updateProject(inp.dataset.id, { image_url: publicUrl, image_path: storagePath });
          await refreshAllData();
          renderProjectsManager();
          showToast('Project photo replaced in Supabase Storage!');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  /* ── 5. Content Manager (ALL 7 PAGES + SUPABASE STORAGE) ─────────── */
  document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentContentTab = btn.dataset.ctab;
      document.querySelectorAll('.admin-tab-btn').forEach((b) => b.classList.toggle('active', b === btn));
      renderContentEditor(currentContentTab);
    });
  });

  function renderContentEditor(tab) {
    const mount = document.getElementById('content-editor-mount');
    if (!mount || !siteData) return;
    const d = siteData;

    /* ── TAB 1: BRAND & LOGOS ── */
    if (tab === 'brand') {
      mount.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Brand Contact Details &amp; Logos</h3></div>
          <form id="brand-edit-form" class="admin-form-grid">
            <div class="admin-field"><label>Primary Phone</label><input id="ed-phone1" class="admin-input" value="${escapeHtml(d.brand.phones[0] || '')}" required /></div>
            <div class="admin-field"><label>Secondary Phone</label><input id="ed-phone2" class="admin-input" value="${escapeHtml(d.brand.phones[1] || '')}" /></div>
            <div class="admin-field"><label>Primary Email</label><input id="ed-email1" class="admin-input" type="email" value="${escapeHtml(d.brand.emails[0] || '')}" required /></div>
            <div class="admin-field"><label>Secondary Email</label><input id="ed-email2" class="admin-input" type="email" value="${escapeHtml(d.brand.emails[1] || '')}" /></div>
            <div class="admin-field"><label>Location</label><input id="ed-location" class="admin-input" value="${escapeHtml(d.brand.location)}" required /></div>
            <div class="admin-field"><label>Tagline</label><input id="ed-tagline" class="admin-input" value="${escapeHtml(d.brand.tagline)}" required /></div>
            ${renderImageUploader('logo-events', d.brand.logos.events, '', 'Main Navbar & Events Logo')}
            ${renderImageUploader('logo-soul', d.brand.logos.soulOfMusic, '', 'Soul of Music Logo')}
            ${renderImageUploader('logo-mascot', d.brand.logos.mascot, '', 'Joy Creations Mascot Emblem')}
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary">Save Brand &amp; Logos</button></div>
          </form>
        </div>
      `;
      bindImageUploader('logo-events', 'site-assets', 'logos');
      bindImageUploader('logo-soul', 'site-assets', 'logos');
      bindImageUploader('logo-mascot', 'site-assets', 'logos');

      document.getElementById('brand-edit-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await API.updateSiteSettings({
            phones: [document.getElementById('ed-phone1').value.trim(), document.getElementById('ed-phone2').value.trim()].filter(Boolean),
            emails: [document.getElementById('ed-email1').value.trim(), document.getElementById('ed-email2').value.trim()].filter(Boolean),
            location: document.getElementById('ed-location').value.trim(),
            tagline: document.getElementById('ed-tagline').value.trim(),
            logo_events_url: document.getElementById('logo-events-url').value.trim(),
            logo_soul_url: document.getElementById('logo-soul-url').value.trim(),
            logo_mascot_url: document.getElementById('logo-mascot-url').value.trim(),
          });
          await refreshAllData();
          showToast('Brand & Logos saved to Supabase!');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }

    /* ── TAB 2: HOME HERO, MARQUEE & MILESTONES ── */
    if (tab === 'hero') {
      const home = d.pages.home || {};
      mount.innerHTML = d.heroSlides.map((slide, idx) => `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Hero Slide ${idx + 1} (${escapeHtml(slide.pillLabel)})</h3></div>
          <form class="admin-form-grid hero-slide-form" data-id="${escapeHtml(slide.id)}" data-idx="${idx}">
            <div class="admin-field"><label>Pill Button Label</label><input class="admin-input h-pill" value="${escapeHtml(slide.pillLabel)}" required /></div>
            <div class="admin-field"><label>Eyebrow</label><input class="admin-input h-eyebrow" value="${escapeHtml(slide.eyebrow)}" required /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Hero Headline</label><input class="admin-input h-title" value="${escapeHtml(slide.title)}" required /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Description</label><textarea class="admin-textarea h-desc" rows="2" required>${escapeHtml(slide.description)}</textarea></div>
            <div class="admin-field"><label>CTA Button Text</label><input class="admin-input h-cta" value="${escapeHtml(slide.ctaText)}" required /></div>
            <div class="admin-field"><label>CTA Link</label><input class="admin-input h-link" value="${escapeHtml(slide.ctaLink)}" required /></div>
            ${renderImageUploader(`hero-img-${idx}`, slide.image, slide.imagePath, `Hero Slide ${idx + 1} Background Image`)}
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Slide ${idx + 1}</button></div>
          </form>
        </div>
      `).join('') + `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Scrolling Marquee Metrics (One per line)</h3></div>
          <form id="marquee-form">
            <div class="admin-field"><textarea id="marquee-lines" class="admin-textarea" rows="5">${escapeHtml(d.marqueeMetrics.join('\n'))}</textarea></div>
            <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Marquee Metrics</button>
          </form>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Home Page Headings &amp; Milestones</h3></div>
          <form id="home-extra-form" class="admin-form-grid">
            <div class="admin-field"><label>Calendar Section Title</label><input id="hh-cal" class="admin-input" value="${escapeHtml(home.calendarTitle || '')}" /></div>
            <div class="admin-field"><label>3D Divisions Title</label><input id="hh-div" class="admin-input" value="${escapeHtml(home.divisionsTitle || '')}" /></div>
            <div class="admin-field"><label>Services &amp; Awards Title</label><input id="hh-exp" class="admin-input" value="${escapeHtml(home.exploreTitle || '')}" /></div>
            <div class="admin-field"><label>Projects Section Title</label><input id="hh-proj" class="admin-input" value="${escapeHtml(home.projectsTitle || '')}" /></div>
            ${(home.milestones || []).map((m, idx) => `
              <div class="admin-field"><label>Milestone ${idx + 1} Stat</label><input class="admin-input ms-stat" data-idx="${idx}" value="${escapeHtml(m.stat)}" /></div>
              <div class="admin-field"><label>Milestone ${idx + 1} Caption</label><input class="admin-input ms-cap" data-idx="${idx}" value="${escapeHtml(m.caption)}" /></div>
              ${renderImageUploader(`ms-img-${idx}`, m.image, '', `Milestone ${idx + 1} Photo`)}
            `).join('')}
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Home Headings &amp; Milestones</button></div>
          </form>
        </div>
      `;

      d.heroSlides.forEach((_, idx) => bindImageUploader(`hero-img-${idx}`, 'site-assets', 'hero'));
      (home.milestones || []).forEach((_, idx) => bindImageUploader(`ms-img-${idx}`, 'site-assets', 'milestones'));

      mount.querySelectorAll('.hero-slide-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const i = Number(form.dataset.idx);
          try {
            await API.updateHeroSlide(form.dataset.id, {
              pill_label: form.querySelector('.h-pill').value.trim(),
              eyebrow: form.querySelector('.h-eyebrow').value.trim(),
              title: form.querySelector('.h-title').value.trim(),
              description: form.querySelector('.h-desc').value.trim(),
              cta_text: form.querySelector('.h-cta').value.trim(),
              cta_link: form.querySelector('.h-link').value.trim(),
              image_url: document.getElementById(`hero-img-${i}-url`).value.trim(),
              image_path: document.getElementById(`hero-img-${i}-path`).value.trim() || null,
            });
            await refreshAllData();
            showToast(`Slide ${i + 1} saved to Supabase!`);
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });

      document.getElementById('marquee-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await API.updateSiteSettings({
            marquee_metrics: document.getElementById('marquee-lines').value.split('\n').map((s) => s.trim()).filter(Boolean),
          });
          await refreshAllData();
          showToast('Marquee saved!');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      document.getElementById('home-extra-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const extra = Object.assign({}, home);
        extra.calendarTitle = document.getElementById('hh-cal').value.trim();
        extra.divisionsTitle = document.getElementById('hh-div').value.trim();
        extra.exploreTitle = document.getElementById('hh-exp').value.trim();
        extra.projectsTitle = document.getElementById('hh-proj').value.trim();
        document.querySelectorAll('.ms-stat').forEach((inp) => {
          const i = Number(inp.dataset.idx);
          if (extra.milestones?.[i]) {
            extra.milestones[i].stat = inp.value.trim();
            extra.milestones[i].image = document.getElementById(`ms-img-${i}-url`).value.trim();
          }
        });
        document.querySelectorAll('.ms-cap').forEach((inp) => {
          const i = Number(inp.dataset.idx);
          if (extra.milestones?.[i]) extra.milestones[i].caption = inp.value.trim();
        });
        try {
          await API.updatePageSection('home', { extra });
          await refreshAllData();
          showToast('Home sections saved to Supabase!');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }

    /* ── TAB 3: SHOWCASE CALENDAR ── */
    if (tab === 'calendar') {
      const renderRows = (groupKey) =>
        (d.showcaseCalendar[groupKey] || []).map((item) => `
          <tr>
            <td><img src="${escapeHtml(item.image)}" style="width:56px;height:40px;object-fit:cover;border-radius:6px;" /></td>
            <td><strong>${escapeHtml(item.title)}</strong><br/><span style="color:#ffde00;font-size:11px;">${escapeHtml(item.tag)}</span></td>
            <td>${escapeHtml(item.subtitle)}</td>
            <td>${escapeHtml(item.meta)}</td>
            <td style="white-space:nowrap;display:flex;gap:8px;align-items:center;">
              <label class="admin-upload-label" style="padding:5px 10px;font-size:11px;">
                Re-upload
                <input type="file" class="cal-reupload-input" data-id="${escapeHtml(item.id)}" data-path="${escapeHtml(item.imagePath || '')}" accept="image/jpeg,image/png,image/webp" style="display:none;" />
              </label>
              <button type="button" class="admin-btn admin-btn-danger admin-btn-sm cal-del-btn" data-id="${escapeHtml(item.id)}" data-path="${escapeHtml(item.imagePath || '')}">Delete</button>
            </td>
          </tr>
        `).join('');

      mount.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Add Showcase Event / Project</h3></div>
          <form id="add-cal-form" class="admin-form-grid">
            <div class="admin-field"><label>Calendar Tab</label><select id="cal-group" class="admin-select"><option value="live">Live &amp; Stage Shows</option><option value="digital">Studio &amp; Audio-Visual</option></select></div>
            <div class="admin-field"><label>Tag Badge</label><input id="cal-tag" class="admin-input" placeholder="e.g. LIVE CONCERT" required /></div>
            <div class="admin-field"><label>Title</label><input id="cal-title" class="admin-input" required /></div>
            <div class="admin-field"><label>Subtitle</label><input id="cal-sub" class="admin-input" required /></div>
            <div class="admin-field"><label>Meta Footer</label><input id="cal-meta" class="admin-input" required /></div>
            <div class="admin-field"><label>Link Page</label><input id="cal-link" class="admin-input" value="events.html" /></div>
            ${renderImageUploader('cal-new-img', 'images/hero-live-band.jpg', '', 'Showcase Card Image')}
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Description</label><textarea id="cal-desc" class="admin-textarea" rows="2" required></textarea></div>
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary">Add to Showcase Calendar</button></div>
          </form>
        </div>

        <div class="admin-panel"><div class="admin-panel-head"><h3>Live &amp; Stage Shows</h3></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Image</th><th>Title</th><th>Subtitle</th><th>Meta</th><th>Action</th></tr></thead><tbody>${renderRows('live')}</tbody></table></div></div>
        <div class="admin-panel"><div class="admin-panel-head"><h3>Studio &amp; Audio-Visual</h3></div><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Image</th><th>Title</th><th>Subtitle</th><th>Meta</th><th>Action</th></tr></thead><tbody>${renderRows('digital')}</tbody></table></div></div>
      `;

      bindImageUploader('cal-new-img', 'media-cards', 'showcase');

      document.getElementById('add-cal-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const grp = document.getElementById('cal-group').value;
        try {
          await API.createShowcaseItem({
            tab_type: grp,
            tag: document.getElementById('cal-tag').value.trim(),
            title: document.getElementById('cal-title').value.trim(),
            subtitle: document.getElementById('cal-sub').value.trim(),
            meta: document.getElementById('cal-meta').value.trim(),
            image_url: document.getElementById('cal-new-img-url').value.trim() || 'images/hero-live-band.jpg',
            image_path: document.getElementById('cal-new-img-path').value.trim() || null,
            description: document.getElementById('cal-desc').value.trim(),
            link: document.getElementById('cal-link').value.trim() || 'events.html',
            sort_order: 0,
            is_published: true,
          });
          await refreshAllData();
          renderContentEditor('calendar');
          showToast('Showcase item added!');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      mount.querySelectorAll('.cal-del-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Delete this showcase item?')) return;
          try {
            await API.deleteShowcaseItem(btn.dataset.id, btn.dataset.path);
            await refreshAllData();
            renderContentEditor('calendar');
            showToast('Showcase item deleted.');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });

      mount.querySelectorAll('.cal-reupload-input').forEach((inp) => {
        inp.addEventListener('change', async () => {
          const file = inp.files?.[0];
          if (!file) return;
          try {
            const { publicUrl, storagePath } = await API.uploadImage('media-cards', 'showcase', file, inp.dataset.path);
            await API.updateShowcaseItem(inp.dataset.id, { image_url: publicUrl, image_path: storagePath });
            await refreshAllData();
            renderContentEditor('calendar');
            showToast('Showcase image re-uploaded!');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
    }

    /* ── TAB 4: 3D DIVISIONS & SERVICES ── */
    if (tab === 'divisions') {
      mount.innerHTML = d.creativeDivisions.map((div, idx) => `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>3D Arch Card ${idx + 1}: ${escapeHtml(div.italicTitle)} ${escapeHtml(div.boldTitle)}</h3></div>
          <form class="admin-form-grid div-card-form" data-id="${escapeHtml(div.id)}" data-idx="${idx}">
            <div class="admin-field"><label>Italic Title</label><input class="admin-input d-italic" value="${escapeHtml(div.italicTitle)}" required /></div>
            <div class="admin-field"><label>Bold Title</label><input class="admin-input d-bold" value="${escapeHtml(div.boldTitle)}" required /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Back Summary</label><textarea class="admin-textarea d-sum" rows="2" required>${escapeHtml(div.backSummary)}</textarea></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Bullets (One per line)</label><textarea class="admin-textarea d-bullets" rows="4">${escapeHtml(div.bullets.join('\n'))}</textarea></div>
            ${renderImageUploader(`div-img-${idx}`, div.image, div.imagePath, `3D Arch Card ${idx + 1} Image`)}
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save 3D Card ${idx + 1}</button></div>
          </form>
        </div>
      `).join('') + `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Add Service or Award Card (Explore Grid)</h3></div>
          <form id="add-svc-form" class="admin-form-grid">
            <div class="admin-field"><label>Type</label><select id="svc-type" class="admin-select"><option value="service">Creative Service</option><option value="award">Award &amp; Record</option></select></div>
            <div class="admin-field"><label>Category Label</label><input id="svc-cat" class="admin-input" required /></div>
            <div class="admin-field"><label>Card Title</label><input id="svc-title" class="admin-input" required /></div>
            <div class="admin-field"><label>Meta Line</label><input id="svc-meta" class="admin-input" required /></div>
            ${renderImageUploader('svc-new-img', 'images/hero-live-band.jpg', '', 'Card Image')}
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Description</label><textarea id="svc-desc" class="admin-textarea" rows="2" required></textarea></div>
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary">Add Card</button></div>
          </form>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Current Explore Cards (${d.servicesAndAwards.length})</h3></div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead><tr><th>Image</th><th>Title</th><th>Type</th><th>Action</th></tr></thead>
              <tbody>
                ${d.servicesAndAwards.map((s) => `
                  <tr>
                    <td><img src="${escapeHtml(s.image)}" style="width:52px;height:38px;object-fit:cover;border-radius:6px;" /></td>
                    <td><strong>${escapeHtml(s.title)}</strong><br/><span style="color:#ffde00;font-size:11px;">${escapeHtml(s.category)}</span></td>
                    <td>${escapeHtml(s.type)}</td>
                    <td style="white-space:nowrap;display:flex;gap:8px;align-items:center;">
                      <label class="admin-upload-label" style="padding:5px 10px;font-size:11px;">
                        Re-upload
                        <input type="file" class="svc-reupload-input" data-id="${escapeHtml(s.id)}" data-path="${escapeHtml(s.imagePath || '')}" accept="image/jpeg,image/png,image/webp" style="display:none;" />
                      </label>
                      <button type="button" class="admin-btn admin-btn-danger admin-btn-sm svc-del-btn" data-id="${escapeHtml(s.id)}" data-path="${escapeHtml(s.imagePath || '')}">Delete</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      d.creativeDivisions.forEach((_, idx) => bindImageUploader(`div-img-${idx}`, 'site-assets', 'divisions'));
      bindImageUploader('svc-new-img', 'media-cards', 'services');

      mount.querySelectorAll('.div-card-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const i = Number(form.dataset.idx);
          try {
            await API.updateDivision(form.dataset.id, {
              italic_title: form.querySelector('.d-italic').value.trim(),
              bold_title: form.querySelector('.d-bold').value.trim(),
              back_summary: form.querySelector('.d-sum').value.trim(),
              bullets: form.querySelector('.d-bullets').value.split('\n').map((s) => s.trim()).filter(Boolean),
              image_url: document.getElementById(`div-img-${i}-url`).value.trim(),
              image_path: document.getElementById(`div-img-${i}-path`).value.trim() || null,
            });
            await refreshAllData();
            showToast(`3D Card ${i + 1} saved!`);
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });

      document.getElementById('add-svc-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const type = document.getElementById('svc-type').value;
        try {
          await API.createServiceOrAward({
            item_type: type,
            category: document.getElementById('svc-cat').value.trim(),
            title: document.getElementById('svc-title').value.trim(),
            meta: document.getElementById('svc-meta').value.trim(),
            description: document.getElementById('svc-desc').value.trim(),
            image_url: document.getElementById('svc-new-img-url').value.trim() || 'images/hero-live-band.jpg',
            image_path: document.getElementById('svc-new-img-path').value.trim() || null,
            link: type === 'award' ? 'achievements.html' : 'studio.html',
            sort_order: d.servicesAndAwards.length + 1,
            is_published: true,
          });
          await refreshAllData();
          renderContentEditor('divisions');
          showToast('Explore card added!');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      mount.querySelectorAll('.svc-del-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Delete this card?')) return;
          try {
            await API.deleteServiceOrAward(btn.dataset.id, btn.dataset.path);
            await refreshAllData();
            renderContentEditor('divisions');
            showToast('Card deleted.');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });

      mount.querySelectorAll('.svc-reupload-input').forEach((inp) => {
        inp.addEventListener('change', async () => {
          const file = inp.files?.[0];
          if (!file) return;
          try {
            const { publicUrl, storagePath } = await API.uploadImage('media-cards', 'services', file, inp.dataset.path);
            await API.updateServiceOrAward(inp.dataset.id, { image_url: publicUrl, image_path: storagePath });
            await refreshAllData();
            renderContentEditor('divisions');
            showToast('Card image re-uploaded!');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
    }

    /* ── TAB 5: ABOUT PAGE & QUALIFICATIONS ── */
    if (tab === 'about') {
      const p = d.pages.about || {};
      mount.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Founder &amp; About Page (about.html)</h3></div>
          <form id="about-page-form" class="admin-form-grid">
            <div class="admin-field"><label>Hero Eyebrow</label><input id="ab-eb" class="admin-input" value="${escapeHtml(p.heroEyebrow || '')}" required /></div>
            <div class="admin-field"><label>Founder Name</label><input id="ab-name" class="admin-input" value="${escapeHtml(d.founder.name)}" required /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Hero Quote Headline</label><input id="ab-htitle" class="admin-input" value="${escapeHtml(p.heroTitle || '')}" required /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Hero Subtitle</label><textarea id="ab-hdesc" class="admin-textarea" rows="2">${escapeHtml(p.heroDesc || '')}</textarea></div>
            ${renderImageUploader('founder-portrait', d.founder.portrait, '', 'Founder Portrait Photo')}
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Role Chips (One per line)</label><textarea id="ab-chips" class="admin-textarea" rows="3">${escapeHtml((d.founder.titles || []).join('\n'))}</textarea></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Bio Paragraph 1</label><textarea id="ab-bio1" class="admin-textarea" rows="3">${escapeHtml(d.founder.bioParagraphs[0] || '')}</textarea></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Bio Paragraph 2</label><textarea id="ab-bio2" class="admin-textarea" rows="3">${escapeHtml(d.founder.bioParagraphs[1] || '')}</textarea></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Bio Paragraph 3</label><textarea id="ab-bio3" class="admin-textarea" rows="2">${escapeHtml(d.founder.bioParagraphs[2] || '')}</textarea></div>
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary">Save About Page</button></div>
          </form>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Core Competencies (One per line)</h3></div>
          <form id="about-comp-form">
            <div class="admin-field"><textarea id="ab-comps" class="admin-textarea" rows="5">${escapeHtml((d.founder.competencies || []).join('\n'))}</textarea></div>
            <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Competencies</button>
          </form>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Qualifications Matrix (Home &amp; About)</h3></div>
          ${(d.founder.qualificationGroups || []).map((q, idx) => `
            <form class="admin-form-grid qual-edit-form" data-id="${escapeHtml(q.id)}" data-idx="${idx}" style="margin-bottom: 18px; padding-bottom: 18px; border-bottom: 1px solid rgba(255,255,255,0.08);">
              <div class="admin-field"><label>Card ${idx + 1} Title</label><input class="admin-input q-title" value="${escapeHtml(q.title)}" /></div>
              <div class="admin-field"><label>Subtitle</label><input class="admin-input q-sub" value="${escapeHtml(q.subtitle)}" /></div>
              <div class="admin-field" style="grid-column: 1 / -1;"><label>Items (One per line)</label><textarea class="admin-textarea q-items" rows="3">${escapeHtml((q.items || []).join('\n'))}</textarea></div>
              <div class="admin-field" style="grid-column: 1 / -1;"><label>Footer Note</label><input class="admin-input q-note" value="${escapeHtml(q.note || '')}" /></div>
              <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Qualification ${idx + 1}</button></div>
            </form>
          `).join('')}
        </div>

        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Experience Timeline (about.html)</h3></div>
          ${(p.experienceTimeline || []).map((exp, idx) => `
            <form class="admin-form-grid exp-edit-form" data-idx="${idx}" style="margin-bottom: 18px; padding-bottom: 18px; border-bottom: 1px solid rgba(255,255,255,0.08);">
              <div class="admin-field"><label>Role ${idx + 1}</label><input class="admin-input exp-role" value="${escapeHtml(exp.role)}" required /></div>
              <div class="admin-field"><label>Period</label><input class="admin-input exp-period" value="${escapeHtml(exp.period)}" required /></div>
              <div class="admin-field" style="grid-column: 1 / -1;"><label>Organization &amp; Location</label><input class="admin-input exp-org" value="${escapeHtml(exp.org)}" required /></div>
              <div class="admin-field" style="grid-column: 1 / -1;"><label>Highlights (One per line)</label><textarea class="admin-textarea exp-hl" rows="3">${escapeHtml((exp.highlights || []).join('\n'))}</textarea></div>
              <div style="grid-column: 1 / -1; display: flex; gap: 10px;">
                <button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Timeline ${idx + 1}</button>
                <button type="button" class="admin-btn admin-btn-danger admin-btn-sm exp-del-btn" data-idx="${idx}">Delete</button>
              </div>
            </form>
          `).join('')}
          <form id="add-exp-form" class="admin-form-grid" style="margin-top: 14px;">
            <div class="admin-field"><label>+ New Role</label><input id="new-exp-role" class="admin-input" placeholder="e.g. Music Director" required /></div>
            <div class="admin-field"><label>Period</label><input id="new-exp-period" class="admin-input" placeholder="e.g. 2024 – Present" required /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Organization</label><input id="new-exp-org" class="admin-input" placeholder="Joy Creations | Bengaluru" required /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Highlights (One per line)</label><textarea id="new-exp-hl" class="admin-textarea" rows="2" required></textarea></div>
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-outline admin-btn-sm">+ Add Timeline Entry</button></div>
          </form>
        </div>
      `;
      bindImageUploader('founder-portrait', 'site-assets', 'founder');

      document.getElementById('about-page-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await Promise.all([
            API.updatePageSection('about', {
              hero_eyebrow: document.getElementById('ab-eb').value.trim(),
              hero_title: document.getElementById('ab-htitle').value.trim(),
              hero_description: document.getElementById('ab-hdesc').value.trim(),
            }),
            API.updateSiteSettings({
              founder_name: document.getElementById('ab-name').value.trim(),
              founder_portrait_url: document.getElementById('founder-portrait-url').value.trim(),
              founder_titles: document.getElementById('ab-chips').value.split('\n').map((s) => s.trim()).filter(Boolean),
              founder_bio: [
                document.getElementById('ab-bio1').value.trim(),
                document.getElementById('ab-bio2').value.trim(),
                document.getElementById('ab-bio3').value.trim(),
              ].filter(Boolean),
            }),
          ]);
          await refreshAllData();
          showToast('About page saved to Supabase!');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      document.getElementById('about-comp-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await API.updateSiteSettings({
            founder_competencies: document.getElementById('ab-comps').value.split('\n').map((s) => s.trim()).filter(Boolean),
          });
          await refreshAllData();
          showToast('Competencies saved!');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      mount.querySelectorAll('.qual-edit-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          try {
            await API.updateQualification(form.dataset.id, {
              title: form.querySelector('.q-title').value.trim(),
              subtitle: form.querySelector('.q-sub').value.trim(),
              items: form.querySelector('.q-items').value.split('\n').map((s) => s.trim()).filter(Boolean),
              note: form.querySelector('.q-note').value.trim(),
            });
            await refreshAllData();
            showToast('Qualification saved!');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });

      const timelineArr = p.experienceTimeline || [];
      mount.querySelectorAll('.exp-edit-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const i = Number(form.dataset.idx);
          timelineArr[i] = {
            role: form.querySelector('.exp-role').value.trim(),
            period: form.querySelector('.exp-period').value.trim(),
            org: form.querySelector('.exp-org').value.trim(),
            highlights: form.querySelector('.exp-hl').value.split('\n').map((s) => s.trim()).filter(Boolean),
          };
          try {
            await API.updatePageSection('about', { extra: { experienceTimeline: timelineArr } });
            await refreshAllData();
            showToast(`Timeline ${i + 1} saved!`);
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });

      mount.querySelectorAll('.exp-del-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Delete this timeline entry?')) return;
          timelineArr.splice(Number(btn.dataset.idx), 1);
          try {
            await API.updatePageSection('about', { extra: { experienceTimeline: timelineArr } });
            await refreshAllData();
            renderContentEditor('about');
            showToast('Timeline entry deleted.');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });

      document.getElementById('add-exp-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        timelineArr.unshift({
          role: document.getElementById('new-exp-role').value.trim(),
          period: document.getElementById('new-exp-period').value.trim(),
          org: document.getElementById('new-exp-org').value.trim(),
          highlights: document.getElementById('new-exp-hl').value.split('\n').map((s) => s.trim()).filter(Boolean),
        });
        try {
          await API.updatePageSection('about', { extra: { experienceTimeline: timelineArr } });
          await refreshAllData();
          renderContentEditor('about');
          showToast('Timeline entry added!');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }

    /* ── TAB 6: STUDIO PAGE ── */
    if (tab === 'studio') {
      const p = d.pages.studio || { cards: [] };
      mount.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Studio Page Header (studio.html)</h3></div>
          <form id="studio-hero-form" class="admin-form-grid">
            <div class="admin-field"><label>Hero Eyebrow</label><input id="st-eb" class="admin-input" value="${escapeHtml(p.heroEyebrow || '')}" /></div>
            <div class="admin-field"><label>Hero Title</label><input id="st-title" class="admin-input" value="${escapeHtml(p.heroTitle || '')}" /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Hero Description</label><textarea id="st-desc" class="admin-textarea" rows="2">${escapeHtml(p.heroDesc || '')}</textarea></div>
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Header</button></div>
          </form>
        </div>
      ` + (p.cards || []).map((c, idx) => `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Studio Section ${idx + 1}: ${escapeHtml(c.title)}</h3></div>
          <form class="admin-form-grid studio-card-form" data-idx="${idx}">
            <div class="admin-field"><label>Eyebrow</label><input class="admin-input sc-eb" value="${escapeHtml(c.eyebrow)}" /></div>
            <div class="admin-field"><label>Title</label><input class="admin-input sc-title" value="${escapeHtml(c.title)}" /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Description</label><textarea class="admin-textarea sc-desc" rows="2">${escapeHtml(c.description)}</textarea></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Bullet Points (One per line)</label><textarea class="admin-textarea sc-pts" rows="5">${escapeHtml((c.points || []).join('\n'))}</textarea></div>
            ${renderImageUploader(`studio-img-${idx}`, c.image, '', `Studio Section ${idx + 1} Image`)}
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Section ${idx + 1}</button></div>
          </form>
        </div>
      `).join('');

      (p.cards || []).forEach((_, idx) => bindImageUploader(`studio-img-${idx}`, 'site-assets', 'studio'));

      document.getElementById('studio-hero-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await API.updatePageSection('studio', {
            hero_eyebrow: document.getElementById('st-eb').value.trim(),
            hero_title: document.getElementById('st-title').value.trim(),
            hero_description: document.getElementById('st-desc').value.trim(),
          });
          await refreshAllData();
          showToast('Studio header saved!');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      mount.querySelectorAll('.studio-card-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const i = Number(form.dataset.idx);
          p.cards[i].eyebrow = form.querySelector('.sc-eb').value.trim();
          p.cards[i].title = form.querySelector('.sc-title').value.trim();
          p.cards[i].description = form.querySelector('.sc-desc').value.trim();
          p.cards[i].points = form.querySelector('.sc-pts').value.split('\n').map((s) => s.trim()).filter(Boolean);
          p.cards[i].image = document.getElementById(`studio-img-${i}-url`).value.trim();
          try {
            await API.updatePageSection('studio', { extra: { cards: p.cards } });
            await refreshAllData();
            showToast(`Studio Section ${i + 1} saved!`);
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
    }

    /* ── TAB 7: EVENTS PAGE ── */
    if (tab === 'events') {
      const p = d.pages.events || { cards: [] };
      mount.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Events Page Header (events.html)</h3></div>
          <form id="ev-hero-form" class="admin-form-grid">
            <div class="admin-field"><label>Hero Eyebrow</label><input id="ev-eb" class="admin-input" value="${escapeHtml(p.heroEyebrow || '')}" /></div>
            <div class="admin-field"><label>Hero Title</label><input id="ev-title" class="admin-input" value="${escapeHtml(p.heroTitle || '')}" /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Hero Description</label><textarea id="ev-desc" class="admin-textarea" rows="2">${escapeHtml(p.heroDesc || '')}</textarea></div>
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Header</button></div>
          </form>
        </div>
      ` + (p.cards || []).map((c, idx) => `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Event Offering ${idx + 1}: ${escapeHtml(c.title)}</h3></div>
          <form class="admin-form-grid ev-card-form" data-idx="${idx}">
            <div class="admin-field"><label>Eyebrow</label><input class="admin-input evc-eb" value="${escapeHtml(c.eyebrow)}" /></div>
            <div class="admin-field"><label>Title</label><input class="admin-input evc-title" value="${escapeHtml(c.title)}" /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Subtitle</label><input class="admin-input evc-sub" value="${escapeHtml(c.subtitle)}" /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Description</label><textarea class="admin-textarea evc-desc" rows="2">${escapeHtml(c.description)}</textarea></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Highlights (One per line)</label><textarea class="admin-textarea evc-pts" rows="4">${escapeHtml((c.points || []).join('\n'))}</textarea></div>
            ${renderImageUploader(`ev-img-${idx}`, c.image, '', `Event ${idx + 1} Image`)}
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Event ${idx + 1}</button></div>
          </form>
        </div>
      `).join('');

      (p.cards || []).forEach((_, idx) => bindImageUploader(`ev-img-${idx}`, 'site-assets', 'events'));

      document.getElementById('ev-hero-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await API.updatePageSection('events', {
            hero_eyebrow: document.getElementById('ev-eb').value.trim(),
            hero_title: document.getElementById('ev-title').value.trim(),
            hero_description: document.getElementById('ev-desc').value.trim(),
          });
          await refreshAllData();
          showToast('Events header saved!');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      mount.querySelectorAll('.ev-card-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const i = Number(form.dataset.idx);
          p.cards[i].eyebrow = form.querySelector('.evc-eb').value.trim();
          p.cards[i].title = form.querySelector('.evc-title').value.trim();
          p.cards[i].subtitle = form.querySelector('.evc-sub').value.trim();
          p.cards[i].description = form.querySelector('.evc-desc').value.trim();
          p.cards[i].points = form.querySelector('.evc-pts').value.split('\n').map((s) => s.trim()).filter(Boolean);
          p.cards[i].image = document.getElementById(`ev-img-${i}-url`).value.trim();
          try {
            await API.updatePageSection('events', { extra: { cards: p.cards } });
            await refreshAllData();
            showToast(`Event ${i + 1} saved!`);
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
    }

    /* ── TAB 8: PRODUCTION PAGE ── */
    if (tab === 'production') {
      const p = d.pages.production || { pillars: [] };
      mount.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Production Studio Page (production.html)</h3></div>
          <form id="prod-page-form" class="admin-form-grid">
            <div class="admin-field"><label>Hero Eyebrow</label><input id="pr-eb" class="admin-input" value="${escapeHtml(p.heroEyebrow || '')}" /></div>
            <div class="admin-field"><label>Hero Title</label><input id="pr-title" class="admin-input" value="${escapeHtml(p.heroTitle || '')}" /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Hero Description</label><textarea id="pr-desc" class="admin-textarea" rows="2">${escapeHtml(p.heroDesc || '')}</textarea></div>
            <div class="admin-field"><label>Showcase Eyebrow</label><input id="pr-seb" class="admin-input" value="${escapeHtml(p.showcaseEyebrow || '')}" /></div>
            <div class="admin-field"><label>Showcase Title</label><input id="pr-stitle" class="admin-input" value="${escapeHtml(p.showcaseTitle || '')}" /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Showcase Description</label><textarea id="pr-sdesc" class="admin-textarea" rows="2">${escapeHtml(p.showcaseDesc || '')}</textarea></div>
            ${renderImageUploader('prod-main-img', p.showcaseImage, '', 'Production Studio Main Photo')}
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary">Save Production Page</button></div>
          </form>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-head"><h3>3 Engineering Pillars (production.html)</h3></div>
          ${(p.pillars || []).map((pl, idx) => `
            <form class="admin-form-grid prod-pillar-form" data-idx="${idx}" style="margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid rgba(255,255,255,0.08);">
              <div class="admin-field" style="grid-column: 1 / -1;"><label>Pillar ${idx + 1} Title</label><input class="admin-input pp-title" value="${escapeHtml(pl.title)}" /></div>
              <div class="admin-field" style="grid-column: 1 / -1;"><label>Items (One per line)</label><textarea class="admin-textarea pp-items" rows="4">${escapeHtml((pl.items || []).join('\n'))}</textarea></div>
              <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Pillar ${idx + 1}</button></div>
            </form>
          `).join('')}
        </div>
      `;
      bindImageUploader('prod-main-img', 'site-assets', 'production');

      document.getElementById('prod-page-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await API.updatePageSection('production', {
            hero_eyebrow: document.getElementById('pr-eb').value.trim(),
            hero_title: document.getElementById('pr-title').value.trim(),
            hero_description: document.getElementById('pr-desc').value.trim(),
            extra: {
              showcaseEyebrow: document.getElementById('pr-seb').value.trim(),
              showcaseTitle: document.getElementById('pr-stitle').value.trim(),
              showcaseDesc: document.getElementById('pr-sdesc').value.trim(),
              showcaseImage: document.getElementById('prod-main-img-url').value.trim(),
              pillars: p.pillars,
            },
          });
          await refreshAllData();
          showToast('Production page saved!');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      mount.querySelectorAll('.prod-pillar-form').forEach((form) => {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const i = Number(form.dataset.idx);
          p.pillars[i].title = form.querySelector('.pp-title').value.trim();
          p.pillars[i].items = form.querySelector('.pp-items').value.split('\n').map((s) => s.trim()).filter(Boolean);
          try {
            await API.updatePageSection('production', {
              extra: {
                showcaseEyebrow: p.showcaseEyebrow,
                showcaseTitle: p.showcaseTitle,
                showcaseDesc: p.showcaseDesc,
                showcaseImage: p.showcaseImage,
                pillars: p.pillars,
              },
            });
            await refreshAllData();
            showToast(`Pillar ${i + 1} saved!`);
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
    }

    /* ── TAB 9: ACHIEVEMENTS & CONTACT PAGES ── */
    if (tab === 'achievements') {
      const pa = d.pages.achievements || { metrics: [] };
      const pc = d.pages.contact || {};
      mount.innerHTML = `
        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Achievements Page Header &amp; 6 Key Metrics</h3></div>
          <form id="ach-meta-form" class="admin-form-grid">
            <div class="admin-field"><label>Hero Eyebrow</label><input id="ach-eb" class="admin-input" value="${escapeHtml(pa.heroEyebrow || '')}" /></div>
            <div class="admin-field"><label>Hero Title</label><input id="ach-title" class="admin-input" value="${escapeHtml(pa.heroTitle || '')}" /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Hero Description</label><textarea id="ach-desc" class="admin-textarea" rows="2">${escapeHtml(pa.heroDesc || '')}</textarea></div>
            ${(pa.metrics || []).map((m, idx) => `
              <div class="admin-field"><label>Metric ${idx + 1} Number</label><input class="admin-input am-num" data-idx="${idx}" value="${escapeHtml(m.metric)}" /></div>
              <div class="admin-field"><label>Metric ${idx + 1} Label</label><input class="admin-input am-lbl" data-idx="${idx}" value="${escapeHtml(m.label)}" /></div>
            `).join('')}
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Achievements Header &amp; Metrics</button></div>
          </form>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Add New Award / Record</h3></div>
          <form id="add-award-form" class="admin-form-grid">
            <div class="admin-field"><label>Year / Badge</label><input id="aw-year" class="admin-input" required /></div>
            <div class="admin-field"><label>Category</label><input id="aw-cat" class="admin-input" required /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Award Title</label><input id="aw-title" class="admin-input" required /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Details</label><textarea id="aw-detail" class="admin-textarea" rows="2" required></textarea></div>
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Add Award</button></div>
          </form>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Awards List (${d.awardsList.length})</h3></div>
          <div class="admin-table-wrap">
            <table class="admin-table">
              <thead><tr><th>Year</th><th>Title</th><th>Category</th><th>Action</th></tr></thead>
              <tbody>
                ${d.awardsList.map((a) => `
                  <tr>
                    <td><strong style="color:#ffde00;">${escapeHtml(a.year)}</strong></td>
                    <td>${escapeHtml(a.title)}</td>
                    <td>${escapeHtml(a.category || '')}</td>
                    <td><button type="button" class="admin-btn admin-btn-danger admin-btn-sm aw-del-btn" data-id="${escapeHtml(a.id)}">Delete</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="admin-panel">
          <div class="admin-panel-head"><h3>Contact Page Headings (contact.html)</h3></div>
          <form id="contact-page-form" class="admin-form-grid">
            <div class="admin-field"><label>Hero Eyebrow</label><input id="cp-eb" class="admin-input" value="${escapeHtml(pc.heroEyebrow || '')}" /></div>
            <div class="admin-field"><label>Hero Title</label><input id="cp-title" class="admin-input" value="${escapeHtml(pc.heroTitle || '')}" /></div>
            <div class="admin-field" style="grid-column: 1 / -1;"><label>Hero Description</label><textarea id="cp-desc" class="admin-textarea" rows="2">${escapeHtml(pc.heroDesc || '')}</textarea></div>
            <div class="admin-field"><label>Form Heading</label><input id="cp-ftitle" class="admin-input" value="${escapeHtml(pc.formTitle || '')}" /></div>
            <div class="admin-field"><label>Form Subtitle</label><input id="cp-fdesc" class="admin-input" value="${escapeHtml(pc.formDesc || '')}" /></div>
            <div style="grid-column: 1 / -1;"><button type="submit" class="admin-btn admin-btn-primary admin-btn-sm">Save Contact Page Text</button></div>
          </form>
        </div>
      `;

      document.getElementById('ach-meta-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const metrics = (pa.metrics || []).map((m, i) => ({
          metric: document.querySelector(`.am-num[data-idx="${i}"]`)?.value.trim() || m.metric,
          label: document.querySelector(`.am-lbl[data-idx="${i}"]`)?.value.trim() || m.label,
        }));
        try {
          await API.updatePageSection('achievements', {
            hero_eyebrow: document.getElementById('ach-eb').value.trim(),
            hero_title: document.getElementById('ach-title').value.trim(),
            hero_description: document.getElementById('ach-desc').value.trim(),
            extra: { metrics },
          });
          await refreshAllData();
          showToast('Achievements saved!');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      document.getElementById('add-award-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await API.createAward({
            year: document.getElementById('aw-year').value.trim(),
            category: document.getElementById('aw-cat').value.trim(),
            title: document.getElementById('aw-title').value.trim(),
            detail: document.getElementById('aw-detail').value.trim(),
            sort_order: 0,
            is_published: true,
          });
          await refreshAllData();
          renderContentEditor('achievements');
          showToast('Award added!');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      mount.querySelectorAll('.aw-del-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('Delete this award?')) return;
          try {
            await API.deleteAward(btn.dataset.id);
            await refreshAllData();
            renderContentEditor('achievements');
            showToast('Award deleted.');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });

      document.getElementById('contact-page-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await API.updatePageSection('contact', {
            hero_eyebrow: document.getElementById('cp-eb').value.trim(),
            hero_title: document.getElementById('cp-title').value.trim(),
            hero_description: document.getElementById('cp-desc').value.trim(),
            extra: {
              formTitle: document.getElementById('cp-ftitle').value.trim(),
              formDesc: document.getElementById('cp-fdesc').value.trim(),
            },
          });
          await refreshAllData();
          showToast('Contact page saved!');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }
  }

  /* ── 6. Settings & Export ────────────────────────────────────────── */
  function exportBackup() {
    const payload = {
      exportedAt: new Date().toISOString(),
      siteData,
      inquiries: enquiriesCache,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `joy-creations-supabase-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('JSON backup downloaded!');
  }

  document.getElementById('export-json-btn')?.addEventListener('click', exportBackup);
  document.getElementById('settings-export-btn')?.addEventListener('click', exportBackup);

  document.getElementById('change-pass-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const np  = document.getElementById('new-admin-pass').value;
    const cf  = document.getElementById('confirm-admin-pass').value;
    const err = document.getElementById('pass-change-err');

    if (np.length < 6) {
      err.textContent = 'New password must be at least 6 characters.';
      err.style.display = 'block';
      return;
    }
    if (np !== cf) {
      err.textContent = 'New password and Confirm password do not match.';
      err.style.display = 'block';
      return;
    }

    err.style.display = 'none';
    try {
      await API.updateAdminPassword(np);
      e.target.reset();
      showToast('Supabase Auth password updated!');
    } catch (errObj) {
      err.textContent = errObj.message || 'Failed to update password.';
      err.style.display = 'block';
    }
  });

  checkAuth();
})();
