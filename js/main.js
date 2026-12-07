/**
 * Joy Creations — Pure Vanilla JavaScript Controller
 * Handles:
 *  • Shared Navbar, Footer & Search Modal injection
 *  • Hero Banner crossfade carousel & bottom pill bar
 *  • Showcase Calendar tabs & 2-card carousel
 *  • Horizontal Story Scroll (GSAP ScrollTrigger pin-scrub + Lenis smooth scroll)
 *  • 3D Arch Flip Cards
 *  • Explore Services & Awards filter tabs
 *  • Contact Page category tabs & form submission
 */
(function () {
  'use strict';

  let DATA = {
    brand: { name: 'JOY CREATIONS', location: 'Bengaluru, Karnataka, India', phones: ['8431314137', '9380563677'], emails: ['joycreationssoulofmusic@gmail.com', 'joycreationsdanceandmusicstudio@gmail.com'], logos: { events: 'images/logo-events.jpg', soulOfMusic: 'images/logo-soul-of-music.jpg', mascot: 'images/mascot-hoodie.png' } },
    founder: { name: 'Immanuel Joy Leo', portrait: 'images/founder-guitar.jpg', titles: [], bioParagraphs: [], competencies: [], experienceTimeline: [], qualificationGroups: [] },
    marqueeMetrics: [], heroSlides: [], showcaseCalendar: { live: [], digital: [] }, creativeDivisions: [], servicesAndAwards: [], projects: [], awardsList: [], pages: {}
  };
  const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const ICONS = {
    search: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    searchLg: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffde00" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    phone: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    phoneLg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    chevronDown: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    arrowRight: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    arrowUpRight: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>',
    send: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>',
    mail: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    youtube: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3v6Z"/></svg>',
    instagram: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>',
  };

  function navActive(file) {
    return currentFile === file ? 'active' : '';
  }

  function footerActive(file) {
    return currentFile === file ? 'active-footer-link' : '';
  }

  /* ── 1. Inject Navbar ────────────────────────────────────────────── */
  function renderNavbar() {
    const mount = document.getElementById('site-navbar');
    if (!mount) return;

    mount.innerHTML = `
      <header class="top-navigation">
        <div class="container">
          <div class="nav-utility-row">
            <button type="button" class="utility-btn" id="open-search-btn" aria-label="Search Joy Creations">
              ${ICONS.search}
              <span>Search</span>
            </button>
            <span class="utility-divider">|</span>
            <a href="tel:${DATA.brand.phones[0]}" class="utility-btn">
              ${ICONS.phone}
              <span>${DATA.brand.phones[0]}</span>
            </a>
            <span class="utility-divider">|</span>
            <a href="contact.html" class="utility-btn" style="color: #ffde00; font-weight: 500;">
              Enquire / Book
            </a>
          </div>

          <div class="nav-main-row">
            <a href="index.html" class="brand-logo-link">
              <img src="${DATA.brand.logos.events}" alt="Joy Creations Logo" class="brand-logo-img" />
              <div class="brand-logo-text">
                <span class="brand-logo-title">JOY CREATIONS</span>
                <span class="brand-logo-sub">Music • Dance • Events • Production</span>
              </div>
            </a>

            <button type="button" class="mobile-menu-toggle" id="mobile-menu-btn" aria-label="Toggle navigation menu">
              ${ICONS.menu}
            </button>

            <ul class="nav-links" id="nav-links-list">
              <li class="nav-link-item">
                <a href="about.html" class="nav-link-anchor ${navActive('about.html')}">Founder &amp; About</a>
              </li>
              <li class="nav-link-item">
                <a href="studio.html" class="nav-link-anchor ${navActive('studio.html')}">Music &amp; Dance Studio</a>
              </li>
              <li class="nav-link-item">
                <a href="events.html" class="nav-link-anchor ${navActive('events.html')}">Events &amp; Live Shows</a>
              </li>
              <li class="nav-link-item">
                <a href="production.html" class="nav-link-anchor ${navActive('production.html')}">Production Studio</a>
              </li>
              <li class="nav-link-item">
                <a href="achievements.html" class="nav-link-anchor ${navActive('achievements.html')}">
                  Achievements ${ICONS.chevronDown}
                </a>
                <div class="nav-dropdown">
                  <a href="achievements.html">Awards &amp; Book of Records</a>
                  <a href="about.html#qualifications">Qualifications &amp; Trinity Prep</a>
                  <a href="events.html#live-band">52-Member Live Band</a>
                  <a href="production.html#soul-of-music">Soul of Music Productions</a>
                </div>
              </li>
              <li class="nav-link-item">
                <a href="contact.html" class="nav-link-anchor ${navActive('contact.html')}">Contact</a>
              </li>
            </ul>
          </div>
        </div>
      </header>
    `;

    const menuBtn = document.getElementById('mobile-menu-btn');
    const navList = document.getElementById('nav-links-list');
    if (menuBtn && navList) {
      menuBtn.addEventListener('click', () => {
        const isOpen = navList.classList.toggle('mobile-open');
        menuBtn.innerHTML = isOpen ? ICONS.close : ICONS.menu;
      });
      navList.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          navList.classList.remove('mobile-open');
          menuBtn.innerHTML = ICONS.menu;
        });
      });
    }
  }

  /* ── 2. Inject Footer ────────────────────────────────────────────── */
  function renderFooter() {
    const mount = document.getElementById('site-footer');
    if (!mount) return;

    const year = new Date().getFullYear();
    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-subscribe-row">
            <div>
              <h2>Let’s Create Something Memorable</h2>
              <p>Reach Joy Creations for stage shows, Trinity music coaching, choreography or audio production.</p>
            </div>

            <div>
              <form class="footer-pill-form" id="footer-callback-form">
                <input
                  type="text"
                  id="footer-callback-input"
                  placeholder="Enter Email Address or Phone for Callback"
                  aria-label="Enter email address or phone number"
                />
                <button type="submit" class="footer-pill-submit" aria-label="Submit inquiry">
                  ${ICONS.send}
                </button>
              </form>
              <p id="footer-callback-msg" style="display: none; color: #ffde00; font-size: 12.5px; margin-top: 8px;">
                Thank you! Our team will reach out shortly, or call ${DATA.brand.phones.join(' / ')}.
              </p>
            </div>

            <a href="contact.html" class="btn-yellow-pill">Contact Us</a>
          </div>

          <div class="footer-sitemap-row">
            <div class="footer-col">
              <ul>
                <li><a href="index.html" class="${footerActive('index.html')}">Home</a></li>
                <li><a href="about.html" class="${footerActive('about.html')}">Founder &amp; About</a></li>
                <li><a href="achievements.html" class="${footerActive('achievements.html')}">Awards &amp; Highlights</a></li>
                <li><a href="contact.html" class="${footerActive('contact.html')}">Contact</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <ul>
                <li><a href="studio.html" class="${footerActive('studio.html')}">Music &amp; Dance Studio</a></li>
                <li><a href="events.html" class="${footerActive('events.html')}">Entertainments &amp; Events</a></li>
                <li><a href="production.html" class="${footerActive('production.html')}">Production Studio</a></li>
                <li><a href="about.html#qualifications">Trinity ATCL &amp; LTCL Prep</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>Creative Scope</h4>
              <ul>
                <li><a href="events.html#live-band">52-Member Live Band</a></li>
                <li><a href="studio.html">500+ Choreography Projects</a></li>
                <li><a href="production.html">Recording Arts &amp; Live Sound</a></li>
                <li><a href="production.html#soul-of-music">Soul of Music Productions</a></li>
              </ul>
            </div>

            <div class="footer-social-circles">
              <a href="tel:${DATA.brand.phones[0]}" class="social-circle-btn" title="Call ${DATA.brand.phones[0]}" aria-label="Call Joy Creations">${ICONS.phoneLg}</a>
              <a href="mailto:${DATA.brand.emails[0]}" class="social-circle-btn" title="${DATA.brand.emails[0]}" aria-label="Email Joy Creations">${ICONS.mail}</a>
              <a href="production.html" class="social-circle-btn" title="Soul of Music Productions" aria-label="Soul of Music Productions">${ICONS.youtube}</a>
              <a href="studio.html" class="social-circle-btn" title="Music &amp; Dance Studio" aria-label="Music and Dance Studio">${ICONS.instagram}</a>
            </div>
          </div>

          <div class="footer-legal-bar">
            <div class="footer-legal-row">
              <span>Copyright &copy; ${year} Joy Creations. All Rights Reserved.</span>
              <span style="display:inline-flex;align-items:center;gap:8px;">
                Phone: ${escapeHtml(DATA.brand.phones.join(' | '))} &bull; ${escapeHtml(DATA.brand.location)}
                <a href="jc-portal.html" title="Portal" aria-label="Portal" style="display:inline-flex;align-items:center;color:#ffffff;opacity:0.4;transition:opacity 0.2s;" onmouseover="this.style.opacity='1';this.style.color='#ffde00';" onmouseout="this.style.opacity='0.4';this.style.color='#ffffff';">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                </a>
              </span>
            </div>
            <div class="footer-legal-row footer-legal-sub">
              <span>Founder &amp; Creative Director: Immanuel Joy Leo &bull; Soul of Music Productions &bull; Dance &amp; Music Studio</span>
              <span>${DATA.brand.emails[0]} | ${DATA.brand.emails[1]}</span>
            </div>
          </div>
        </div>
      </footer>
    `;

    const form = document.getElementById('footer-callback-form');
    const input = document.getElementById('footer-callback-input');
    const msg = document.getElementById('footer-callback-msg');
    if (form && input && msg) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const val = input.value.trim();
        if (!val) return;
        const submitBtn = form.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;
        msg.style.color = '#ffde00';
        msg.textContent = 'Sending request...';
        msg.style.display = 'block';
        try {
          await window.JoyAPI.submitEnquiry({
            source: 'Quick Callback',
            category: 'Callback Request',
            name: 'Website Visitor',
            phone: val.includes('@') ? '' : val,
            email: val.includes('@') ? val : '',
            message: `Quick callback requested via footer bar: ${val}`,
          });
          msg.textContent = `Thank you! Our team will reach out shortly, or call ${DATA.brand.phones.join(' / ')}.`;
          input.value = '';
          setTimeout(() => { msg.style.display = 'none'; }, 5000);
        } catch (err) {
          msg.style.color = '#ff7c68';
          msg.textContent = err.message || 'Unable to submit right now. Please call us directly.';
        } finally {
          if (submitBtn) submitBtn.disabled = false;
        }
      });
    }

    // Inject Mobile App Bottom Navigation Dock
    if (!document.getElementById('mobile-app-dock')) {
      const dock = document.createElement('nav');
      dock.id = 'mobile-app-dock';
      dock.className = 'mobile-app-dock';
      dock.setAttribute('aria-label', 'Mobile Quick Navigation');
      const items = [
        { href: 'index.html', label: 'Home', svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' },
        { href: 'about.html', label: 'About', svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>' },
        { href: 'studio.html', label: 'Studio', svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="18" r="4"/><path d="M12 18V2l7 4"/></svg>' },
        { href: 'events.html', label: 'Events', svg: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
        { href: 'contact.html', label: 'Book', svg: ICONS.phone },
      ];
      dock.innerHTML = items.map((it) => {
        const isAct = currentFile === it.href || (currentFile === '' && it.href === 'index.html');
        return `<a href="${it.href}" class="mobile-dock-item ${isAct ? 'active' : ''}">${it.svg}<span>${it.label}</span></a>`;
      }).join('');
      document.body.appendChild(dock);
    }
  }

  /* ── 2B. Inquiry Helper (Removed localStorage; uses window.JoyAPI) ── */

  /* ── 3. Search Modal ─────────────────────────────────────────────── */
  function initSearchModal() {
    const openBtn = document.getElementById('open-search-btn');
    if (!openBtn) return;

    const entries = [];
    DATA.founder.qualificationGroups.forEach((group) => {
      group.items.forEach((item) => {
        entries.push({ title: item, category: group.title, path: 'about.html#qualifications' });
      });
    });
    DATA.creativeDivisions.forEach((div) => {
      entries.push({ title: `${div.italicTitle} ${div.boldTitle}`, category: 'Creative Division', path: div.link });
    });
    DATA.servicesAndAwards.forEach((s) => {
      entries.push({ title: s.title, category: s.category, path: s.link });
    });
    DATA.awardsList.forEach((a) => {
      entries.push({ title: a.title, category: `Award (${a.year})`, path: 'achievements.html' });
    });

    const modalEl = document.createElement('div');
    modalEl.className = 'search-overlay';
    modalEl.style.display = 'none';
    modalEl.innerHTML = `
      <div class="search-modal-box">
        <div class="search-input-wrap">
          ${ICONS.searchLg}
          <input type="text" id="global-search-input" placeholder="Search courses, Trinity ATCL/LTCL, 52-member band, awards, audio studio..." />
          <button type="button" id="close-search-btn" style="background:none;border:none;color:#ffffff;" aria-label="Close search">
            ${ICONS.close}
          </button>
        </div>
        <div class="search-results-list" id="global-search-results"></div>
      </div>
    `;
    document.body.appendChild(modalEl);

    const input = document.getElementById('global-search-input');
    const resultsBox = document.getElementById('global-search-results');
    const closeBtn = document.getElementById('close-search-btn');

    function renderResults(q) {
      const term = q.trim().toLowerCase();
      const filtered = term
        ? entries.filter((i) => i.title.toLowerCase().includes(term) || i.category.toLowerCase().includes(term))
        : entries.slice(0, 7);

      if (!filtered.length) {
        resultsBox.innerHTML = `<p style="color:#b8b8c2;font-size:14px;padding:12px 0;">No matching item found. Try searching &ldquo;Trinity&rdquo;, &ldquo;Recording Arts&rdquo;, &ldquo;Live Band&rdquo;, or &ldquo;Radhakrishna&rdquo;.</p>`;
        return;
      }

      resultsBox.innerHTML = filtered
        .map(
          (item) => `
          <a href="${escapeHtml(item.path)}" class="search-result-item" style="color:#fff;text-decoration:none;">
            <div>
              <div style="font-size:11px;color:#ffde00;text-transform:uppercase;">${escapeHtml(item.category)}</div>
              <div style="font-size:14.5px;font-weight:500;">${escapeHtml(item.title)}</div>
            </div>
            <span style="color:#ffde00;">${ICONS.arrowRight}</span>
          </a>`
        )
        .join('');
    }

    function openModal() {
      modalEl.style.display = 'flex';
      renderResults('');
      setTimeout(() => input.focus(), 50);
    }

    function closeModal() {
      modalEl.style.display = 'none';
      input.value = '';
    }

    openBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal();
    });
    input.addEventListener('input', () => renderResults(input.value));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalEl.style.display === 'flex') closeModal();
    });
  }

  /* ── 4. Hero Carousel ────────────────────────────────────────────── */
  function initHeroBanner() {
    const slides = document.querySelectorAll('.hero-slide');
    const pills = document.querySelectorAll('.hero-pill-btn');
    if (!slides.length || !pills.length) return;

    // Sync any Admin Panel hero edits
    if (Array.isArray(DATA.heroSlides)) {
      slides.forEach((slideEl, i) => {
        const d = DATA.heroSlides[i];
        if (!d) return;
        const eyebrow = slideEl.querySelector('.eyebrow');
        const title = slideEl.querySelector('.hero-title');
        const desc = slideEl.querySelector('.hero-desc');
        const cta = slideEl.querySelector('.btn-yellow-pill');
        const img = slideEl.querySelector('.hero-slide-img');
        if (img && d.image) img.src = d.image;
        if (eyebrow) eyebrow.textContent = d.eyebrow;
        if (title) title.textContent = d.title;
        if (desc) desc.textContent = d.description;
        if (cta) {
          cta.href = d.ctaLink;
          const svg = cta.querySelector('svg');
          cta.textContent = d.ctaText + ' ';
          if (svg) cta.appendChild(svg);
        }
        if (pills[i]) pills[i].textContent = d.pillLabel;
      });
    }

    let activeIndex = 0;
    function showSlide(idx) {
      activeIndex = idx;
      slides.forEach((s, i) => {
        s.classList.toggle('active', i === idx);
        s.setAttribute('aria-hidden', i !== idx ? 'true' : 'false');
      });
      pills.forEach((p, i) => p.classList.toggle('active', i === idx));
    }

    pills.forEach((btn, idx) => {
      btn.addEventListener('click', () => showSlide(idx));
    });

    setInterval(() => {
      showSlide((activeIndex + 1) % slides.length);
    }, 6500);
  }

  /* ── 5. Showcase Calendar Tabs & Carousel ────────────────────────── */
  function initShowcaseCalendar() {
    const grid = document.getElementById('calendar-grid-2');
    const tabBtns = document.querySelectorAll('.calendar-section .calendar-tab-btn');
    const prevBtn = document.getElementById('calendar-prev-btn');
    const nextBtn = document.getElementById('calendar-next-btn');
    if (!grid || !tabBtns.length) return;

    let activeTab = 'live';
    let pairStart = 0;

    function renderCards() {
      const items = DATA.showcaseCalendar?.[activeTab] || [];
      if (!items.length) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#b8b8c2;padding:32px;">No showcase items available in this category.</p>';
        return;
      }
      const visible = items.length === 1
        ? [items[0]]
        : [items[pairStart % items.length], items[(pairStart + 1) % items.length]];
      grid.innerHTML = visible
        .map(
          (item) => `
          <article class="calendar-poster-card">
            <div class="calendar-poster-media">
              <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" />
              <span class="calendar-poster-tag">${escapeHtml(item.tag)}</span>
            </div>
            <div class="calendar-poster-body">
              <div class="calendar-poster-sub">${escapeHtml(item.subtitle)}</div>
              <h3>${escapeHtml(item.title)}</h3>
              <p>${escapeHtml(item.description)}</p>
              <div class="calendar-poster-footer">
                <span>${escapeHtml(item.meta)}</span>
                <a href="${escapeHtml(item.link)}" style="color:#ffde00;font-weight:600;display:inline-flex;align-items:center;gap:4px;">
                  Explore ${ICONS.arrowUpRight}
                </a>
              </div>
            </div>
          </article>`
        )
        .join('');
    }

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        pairStart = 0;
        tabBtns.forEach((b) => {
          const isAct = b === btn;
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
        renderCards();
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const len = DATA.showcaseCalendar[activeTab].length;
        pairStart = (pairStart - 2 + len) % len;
        renderCards();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const len = DATA.showcaseCalendar[activeTab].length;
        pairStart = (pairStart + 2) % len;
        renderCards();
      });
    }

    renderCards();
  }

  /* ── 6. 3D Tilt + Parallax + Flip Cards ──────────────────────────── */
  function initFlipCards() {
    const boxes = document.querySelectorAll('.flip-box');
    boxes.forEach((box, idx) => {
      // Inject 3D glare overlay into front face
      const front = box.querySelector('.flip-box-front');
      if (front && !front.querySelector('.flip-3d-glare')) {
        const glare = document.createElement('div');
        glare.className = 'flip-3d-glare';
        front.appendChild(glare);
      }

      // Interactive 3D tilt & parallax on mousemove (desktop)
      box.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 880) return;
        const rect = box.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;   // 0..1
        const y = (e.clientY - rect.top) / rect.height;   // 0..1
        const rotY = (x - 0.5) * 14;   // -7deg .. +7deg
        const rotX = (0.5 - y) * 12;   // -6deg .. +6deg

        box.style.transition = 'transform 0.08s ease-out';
        box.style.transform = `perspective(1400px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateZ(34px) scale(1.03)`;
        box.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        box.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
        box.style.setProperty('--px', `${((0.5 - x) * 18).toFixed(1)}px`);
        box.style.setProperty('--py', `${((0.5 - y) * 18).toFixed(1)}px`);
      });

      box.addEventListener('mouseleave', () => {
        box.style.transition = 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
        if (window.innerWidth <= 880) {
          box.style.transform = '';
        } else if (idx === 0) {
          box.style.transform = 'rotateY(10deg) translateZ(-10px)';
        } else if (idx === 1) {
          box.style.transform = 'translateZ(26px) scale(1.03)';
        } else {
          box.style.transform = 'rotateY(-10deg) translateZ(-10px)';
        }
        box.style.setProperty('--px', '0px');
        box.style.setProperty('--py', '0px');
      });

      box.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        const wasFlipped = box.classList.contains('flipped');
        boxes.forEach((b) => b.classList.remove('flipped'));
        if (!wasFlipped) box.classList.add('flipped');
      });
    });
  }

  /* ── 7. Explore Services & Awards Filter ─────────────────────────── */
  function initExploreFilter() {
    const grid = document.getElementById('explore-grid');
    const filterBtns = document.querySelectorAll('.explore-filter-btn');
    if (!grid || !filterBtns.length) return;

    function renderExplore(filter) {
      const items =
        filter === 'all'
          ? (DATA.servicesAndAwards || [])
          : (DATA.servicesAndAwards || []).filter((i) => i.type === filter);

      if (!items.length) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#b8b8c2;padding:32px;">No items found for this filter.</p>';
        return;
      }

      grid.innerHTML = items
        .map((item) => {
          const logoStyle = (item.image || '').includes('logo-') ? 'style="object-fit:contain;padding:14px;"' : '';
          return `
            <a href="${escapeHtml(item.link)}" class="explore-card">
              <div class="explore-card-media" style="background-color:#000000;">
                <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" ${logoStyle} />
                <span class="explore-card-badge">JOY CREATIONS</span>
              </div>
              <div class="explore-card-body">
                <div class="explore-genre">${escapeHtml(item.category)}</div>
                <h3>${escapeHtml(item.title)}</h3>
                <p class="explore-card-desc">${escapeHtml(item.description)}</p>
                <div class="explore-meta">${escapeHtml(item.meta)}</div>
              </div>
            </a>`;
        })
        .join('');
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach((b) => {
          const isAct = b === btn;
          b.style.borderColor = isAct ? '#ffde00' : 'rgba(255,255,255,0.35)';
          b.style.background = isAct ? '#ffde00' : 'transparent';
          b.style.color = isAct ? '#000000' : '#ffffff';
        });
        renderExplore(filter);
      });
    });

    renderExplore('all');
  }

  /* ── 8. Contact Page Tabs & Form ─────────────────────────────────── */
  function initContactPage() {
    const tabs = document.querySelectorAll('.contact-cat-btn');
    const form = document.getElementById('contact-inquiry-form');
    const sentBox = document.getElementById('contact-sent-box');
    const selectedLabel = document.getElementById('contact-selected-label');
    const sentTitle = document.getElementById('contact-sent-title');
    const msgArea = document.getElementById('contact-message');
    const resetBtn = document.getElementById('contact-reset-btn');
    if (!form) return;

    let currentCategory = 'Events & Live Shows';

    tabs.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentCategory = btn.dataset.category;
        tabs.forEach((b) => {
          const isAct = b === btn;
          b.style.background = isAct ? '#5b1885' : 'transparent';
          b.style.color = isAct ? '#ffffff' : '#5b1885';
        });
        if (selectedLabel) selectedLabel.textContent = `Selected Category: ${currentCategory}`;
        if (msgArea) {
          msgArea.placeholder = `Tell us about your ${currentCategory.toLowerCase()} requirements (dates, venue, number of performers or classes)...`;
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const nameVal = document.getElementById('contact-name').value.trim();
      const phoneVal = document.getElementById('contact-phone').value.trim();
      const emailVal = document.getElementById('contact-email').value.trim();
      const msgVal = (document.getElementById('contact-message')?.value || '').trim();
      const submitBtn = form.querySelector('button[type="submit"]');

      let errEl = document.getElementById('contact-form-error');
      if (!errEl) {
        errEl = document.createElement('p');
        errEl.id = 'contact-form-error';
        errEl.style.cssText = 'color:#d93025;font-size:13px;font-weight:500;margin:0;display:none;';
        form.insertBefore(errEl, submitBtn.parentElement);
      }

      if (!nameVal || (!phoneVal && !emailVal)) {
        errEl.textContent = 'Please provide your name and at least a phone number or email address.';
        errEl.style.display = 'block';
        return;
      }

      errEl.style.display = 'none';
      const origText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      try {
        await window.JoyAPI.submitEnquiry({
          source: 'Contact Page',
          category: currentCategory,
          name: nameVal,
          phone: phoneVal,
          email: emailVal,
          message: msgVal || `Inquiry for ${currentCategory}`,
        });
        if (sentTitle) sentTitle.textContent = `Inquiry Received for ${currentCategory}`;
        form.style.display = 'none';
        sentBox.style.display = 'block';
        form.reset();
      } catch (err) {
        errEl.textContent = err.message || 'Failed to submit inquiry. Please try again or call us directly.';
        errEl.style.display = 'block';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = origText;
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        sentBox.style.display = 'none';
        form.style.display = 'grid';
      });
    }
  }

  /* ── 9. Lenis Smooth Scroll + GSAP Horizontal Pin & Reveals ──────── */
  function initScrollExperience() {
    if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    // Lenis smooth scroll (snappy on Home for horizontal pin; native instant scroll on subpages)
    const isHomePage = currentFile === 'index.html' || currentFile === '';
    if (isHomePage && typeof window.Lenis !== 'undefined') {
      const lenis = new window.Lenis({
        duration: 0.75,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        wheelMultiplier: 1.3,
        smoothTouch: false,
        touchMultiplier: 1.5,
      });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    // Horizontal Story Scroll (HCL Concerts style pin-scrub)
    const section = document.querySelector('.hss-section');
    const strip = document.querySelector('.hss-strip');
    const dots = document.querySelectorAll('.hss-dot');

    if (section && strip) {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 881px)', () => {
        const getDist = () => Math.max(0, strip.scrollWidth - section.clientWidth);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            pin: true,
            anticipatePin: 1,
            scrub: 0.4,
            start: 'top top',
            end: () => `+=${getDist()}`,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const idx = Math.min(2, Math.floor(self.progress * 3));
              dots.forEach((d, i) => d.classList.toggle('active', i === idx));
            },
          },
        });

        tl.to(strip, { x: () => -getDist(), ease: 'none' });

        // Panel 1 reveals on vertical entry
        const panel1 = strip.querySelector('.hss-panel--intro');
        if (panel1) {
          gsap.fromTo(
            panel1.querySelectorAll('.hss-reveal'),
            { y: 28, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.75,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger: section, start: 'top 78%', once: true },
            }
          );
        }

        // Panel 2 & 3 reveals during horizontal scroll
        strip.querySelectorAll('.hss-panel--stats, .hss-panel--divisions').forEach((panel) => {
          const reveals = panel.querySelectorAll('.hss-reveal');
          if (!reveals.length) return;
          gsap.fromTo(
            reveals,
            { y: 32, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.7,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: panel,
                containerAnimation: tl,
                start: 'left 85%',
                once: true,
              },
            }
          );
        });

        ScrollTrigger.refresh();
      });

      mm.add('(max-width: 880px)', () => {
        section.querySelectorAll('.hss-panel').forEach((panel) => {
          const reveals = panel.querySelectorAll('.hss-reveal');
          if (!reveals.length) return;
          gsap.fromTo(
            reveals,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              stagger: 0.08,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger: panel, start: 'top 82%', once: true },
            }
          );
        });
      });
    }

    // Site-wide scroll reveal animations (snappy, excluding .hss-section)
    document.querySelectorAll('.eyebrow').forEach((el) => {
      if (el.closest('.hss-section')) return;
      gsap.from(el, {
        y: 12,
        opacity: 0,
        duration: 0.45,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 94%', once: true },
      });
    });

    document.querySelectorAll('section h2, .subpage-hero h1').forEach((el) => {
      if (el.closest('.hss-section')) return;
      gsap.from(el, {
        y: 20,
        opacity: 0,
        duration: 0.5,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      });
    });

    const revealGroups = [
      { sel: '.calendar-poster-card', trig: '.calendar-section', stagger: 0.1 },
      { sel: '.qual-card', trig: '.qualifications-band', stagger: 0.1 },
      { sel: '.flip-box', trig: '.programs-section', stagger: 0.12 },
      { sel: '.explore-card', trig: '.explore-section', stagger: 0.08 },
      { sel: '.stacked-showcase-card', trig: '.stacked-showcase-card', stagger: 0.1 },
    ];

    revealGroups.forEach((g) => {
      if (!document.querySelector(g.sel)) return;
      gsap.from(g.sel, {
        y: 24,
        opacity: 0,
        duration: 0.5,
        stagger: g.stagger,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: g.trig, start: 'top 88%', once: true },
      });
    });

    if (document.querySelector('.hero-content')) {
      gsap.from('.hero-content', {
        y: 30,
        opacity: 0,
        duration: 1.0,
        ease: 'power3.out',
        delay: 0.2,
        clearProps: 'transform,opacity',
      });
    }
  }

  /* ── 10. Sync All Subpages & Shared Sections from Admin Data ─────── */
  function syncAllPagesFromAdmin() {
    const checkSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';

    // Sync Marquee on ALL pages that have .marquee-track
    const marqueeTrack = document.querySelector('.marquee-track');
    if (marqueeTrack && Array.isArray(DATA.marqueeMetrics) && DATA.marqueeMetrics.length) {
      const doubled = [...DATA.marqueeMetrics, ...DATA.marqueeMetrics];
      marqueeTrack.innerHTML = doubled
        .map((m) => `<span class="marquee-item">${escapeHtml(m)}<span class="marquee-dot" aria-hidden="true">&bull;</span></span>`)
        .join('');
    }

    // Sync index.html HorizontalStoryScroll + 3D Creative Divisions + Home Headings + Projects
    if (currentFile === 'index.html' || currentFile === '') {
      const h = DATA.pages?.home;
      if (h) {
        const calSec = document.getElementById('showcase-calendar');
        if (calSec) {
          if (calSec.querySelector('.eyebrow')) calSec.querySelector('.eyebrow').textContent = h.calendarEyebrow;
          if (calSec.querySelector('h2')) calSec.querySelector('h2').textContent = h.calendarTitle;
        }
        const divSec = document.getElementById('divisions');
        if (divSec) {
          if (divSec.querySelector('.eyebrow')) divSec.querySelector('.eyebrow').textContent = h.divisionsEyebrow;
          if (divSec.querySelector('h2')) divSec.querySelector('h2').textContent = h.divisionsTitle;
          if (divSec.querySelector('.section-header-centered p')) divSec.querySelector('.section-header-centered p').textContent = h.divisionsDesc;
        }
        const expSec = document.getElementById('services-awards');
        if (expSec) {
          if (expSec.querySelector('.eyebrow')) expSec.querySelector('.eyebrow').textContent = h.exploreEyebrow;
          if (expSec.querySelector('h2')) expSec.querySelector('h2').textContent = h.exploreTitle;
          if (expSec.querySelector('.section-header-centered p')) expSec.querySelector('.section-header-centered p').textContent = h.exploreDesc;
        }
        const projSec = document.getElementById('projects-portfolio');
        if (projSec) {
          if (projSec.querySelector('.eyebrow')) projSec.querySelector('.eyebrow').textContent = h.projectsEyebrow;
          if (projSec.querySelector('h2')) projSec.querySelector('h2').textContent = h.projectsTitle;
          if (projSec.querySelector('.section-header-centered p')) projSec.querySelector('.section-header-centered p').textContent = h.projectsDesc;
        }
        // HorizontalStoryScroll milestones
        if (Array.isArray(h.milestones)) {
          document.querySelectorAll('.hss-stat-col').forEach((col, i) => {
            const m = h.milestones[i];
            if (!m) return;
            const img = col.querySelector('.hss-stat-bg');
            const spans = col.querySelectorAll('.hss-stat-rotated-label span');
            const num = col.querySelector('.hss-stat-number');
            const cap = col.querySelector('.hss-stat-caption');
            if (img && m.image) img.src = m.image;
            if (spans[0]) spans[0].textContent = m.labelTop;
            if (spans[1]) spans[1].textContent = m.labelBottom;
            if (num) num.textContent = m.stat;
            if (cap) cap.textContent = m.caption;
          });
        }
      }

      // Render Projects Grid
      const projectsGrid = document.getElementById('projects-grid');
      if (projectsGrid) {
        if (!Array.isArray(DATA.projects) || !DATA.projects.length) {
          projectsGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#b8b8c2;padding:32px;">No projects published yet.</p>';
        } else {
          projectsGrid.innerHTML = DATA.projects.map((proj) => `
            <a href="${escapeHtml(proj.link || 'contact.html')}" class="explore-card">
              <div class="explore-card-media" style="background-color:#000000;">
                <img src="${escapeHtml(proj.image || 'images/hero-live-band.jpg')}" alt="${escapeHtml(proj.title)}" loading="lazy" />
                <span class="explore-card-badge">${escapeHtml(proj.year || 'PROJECT')}</span>
              </div>
              <div class="explore-card-body">
                <div class="explore-genre">${escapeHtml(proj.category)}</div>
                <h3>${escapeHtml(proj.title)}</h3>
                <p class="explore-card-desc">${escapeHtml(proj.description)}</p>
                <div class="explore-meta">${escapeHtml(proj.client)}</div>
              </div>
            </a>
          `).join('');
        }
      }

      const hssPhoto = document.querySelector('.hss-founder-photo > img');
      const hssBadge = document.querySelector('.hss-founder-photo-badge img');
      const hssName = document.querySelector('.hss-founder-copy h2');
      const hssBio = document.querySelector('.hss-founder-copy p');
      const hssMascot = document.querySelector('.hss-mascot-img');
      const hssSoul = document.querySelector('.hss-soul-logo');
      if (hssPhoto) hssPhoto.src = DATA.founder.portrait;
      if (hssBadge) hssBadge.src = DATA.brand.logos.events;
      if (hssName) hssName.textContent = DATA.founder.name;
      if (hssBio && DATA.founder.bioParagraphs[0]) hssBio.textContent = DATA.founder.bioParagraphs[0];
      if (hssMascot) hssMascot.src = DATA.brand.logos.mascot;
      if (hssSoul) hssSoul.src = DATA.brand.logos.soulOfMusic;

      const flipBoxes = document.querySelectorAll('.arch-flip-grid .flip-box');
      if (flipBoxes.length && Array.isArray(DATA.creativeDivisions)) {
        flipBoxes.forEach((box, i) => {
          const div = DATA.creativeDivisions[i];
          if (!div) return;
          const img = box.querySelector('.flip-front-bg');
          const italic = box.querySelector('.italic-line');
          const bold = box.querySelector('.bold-line');
          const backH3 = box.querySelector('.flip-box-back h3');
          const backP = box.querySelector('.flip-box-back p');
          const backUl = box.querySelector('.flip-back-bullets');
          if (img && div.image) img.src = div.image;
          if (italic) italic.textContent = div.italicTitle;
          if (bold) bold.textContent = div.boldTitle;
          if (backH3) backH3.textContent = `${div.italicTitle} ${div.boldTitle}`;
          if (backP) backP.textContent = div.backSummary;
          if (backUl && Array.isArray(div.bullets)) {
            backUl.innerHTML = div.bullets
              .map((b) => `<li><span style="color:#ffde00;">&bull;</span><span>${escapeHtml(b)}</span></li>`)
              .join('');
          }
        });
      }
    }

    // Sync about.html
    if (currentFile === 'about.html' && DATA.pages?.about) {
      const p = DATA.pages.about;
      const hero = document.querySelector('.subpage-hero');
      if (hero) {
        if (hero.querySelector('.eyebrow')) hero.querySelector('.eyebrow').textContent = p.heroEyebrow;
        if (hero.querySelector('h1')) hero.querySelector('h1').textContent = p.heroTitle;
        if (hero.querySelector('p')) hero.querySelector('p').textContent = p.heroDesc;
      }
      const grid = document.querySelector('.about-founder-grid');
      if (grid) {
        const imgs = grid.querySelectorAll('img');
        if (imgs[0]) imgs[0].src = DATA.founder.portrait;
        if (imgs[1]) imgs[1].src = DATA.brand.logos.mascot;
        const h2 = grid.querySelector('h2');
        if (h2) h2.textContent = DATA.founder.name;
        const chipsBox = grid.querySelector('.founder-role-chips');
        if (chipsBox && Array.isArray(DATA.founder.titles)) {
          chipsBox.innerHTML = DATA.founder.titles.map((t) => `<span class="founder-chip">${escapeHtml(t)}</span>`).join('');
        }
        const bioPs = grid.querySelectorAll(':scope > div:nth-child(2) > p');
        bioPs.forEach((el, idx) => {
          if (DATA.founder.bioParagraphs[idx]) el.textContent = DATA.founder.bioParagraphs[idx];
        });
        // Sync 3 Highlight Boxes on about.html from Achievements Metrics
        const statGrid = grid.querySelector(':scope > div:nth-child(2) > div[style*="repeat(3, 1fr)"]');
        const top3 = DATA.pages?.achievements?.metrics?.slice(0, 3);
        if (statGrid && Array.isArray(top3) && top3.length) {
          statGrid.innerHTML = top3.map((m) => `
            <div style="background:#0d0d12;border:1px solid rgba(255,222,0,0.35);border-radius:12px;padding:16px;">
              <div style="font-family:var(--font-serif);font-size:30px;color:#ffde00;line-height:1.1;">${escapeHtml(m.metric)}</div>
              <div style="font-size:12px;color:#cfcfe0;margin-top:6px;">${escapeHtml(m.label)}</div>
            </div>
          `).join('');
        }
      }
      // Sync Experience Timeline & Competencies on about.html
      const timelineWrap = document.querySelector('section[style*="#050507"] div[style*="max-width: 980px"]');
      if (timelineWrap && Array.isArray(DATA.founder.experienceTimeline)) {
        timelineWrap.innerHTML = DATA.founder.experienceTimeline.map((exp) => `
          <article style="background:#0d0d12;border:1px solid rgba(255,255,255,0.14);border-left:4px solid #ffde00;border-radius:14px;padding:28px 30px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px;">
              <h3 style="font-family:var(--font-serif);font-size:25px;margin:0;">${escapeHtml(exp.role)}</h3>
              <span style="font-size:12px;font-weight:600;color:#000;background:#ffde00;padding:4px 12px;border-radius:20px;">${escapeHtml(exp.period)}</span>
            </div>
            <div style="font-size:14px;color:#ffde00;margin-bottom:14px;">${escapeHtml(exp.org)}</div>
            <ul class="qual-list" style="margin-bottom:0;">
              ${(exp.highlights || []).map((h) => `<li>${checkSvg}<span>${escapeHtml(h)}</span></li>`).join('')}
            </ul>
          </article>
        `).join('');
      }
      const compBox = document.querySelector('section[style*="#050507"] div[style*="linear-gradient"] div[style*="flex-wrap"]');
      if (compBox && Array.isArray(DATA.founder.competencies)) {
        compBox.innerHTML = DATA.founder.competencies.map((c) => `
          <span style="background:rgba(0,0,0,0.55);border:1px solid rgba(255,222,0,0.4);color:#fff;font-size:13px;padding:7px 15px;border-radius:30px;">${escapeHtml(c)}</span>
        `).join('');
      }
    }

    // Sync studio.html
    if (currentFile === 'studio.html' && DATA.pages?.studio) {
      const p = DATA.pages.studio;
      const hero = document.querySelector('.subpage-hero');
      if (hero) {
        if (hero.querySelector('.eyebrow')) hero.querySelector('.eyebrow').textContent = p.heroEyebrow;
        if (hero.querySelector('h1')) hero.querySelector('h1').textContent = p.heroTitle;
        if (hero.querySelector('p')) hero.querySelector('p').textContent = p.heroDesc;
      }
      document.querySelectorAll('.stacked-showcase-card').forEach((card, i) => {
        const c = p.cards?.[i];
        if (!c) return;
        const img = card.querySelector('.stacked-showcase-media img');
        const eb = card.querySelector('.eyebrow');
        const h3 = card.querySelector('h3');
        const desc = card.querySelector('.stacked-showcase-body p');
        const ul = card.querySelector('.qual-list');
        const btn = card.querySelector('.btn-yellow-pill');
        if (img && c.image) img.src = c.image;
        if (eb) eb.textContent = c.eyebrow;
        if (h3) h3.textContent = c.title;
        if (desc) desc.textContent = c.description;
        if (btn && c.ctaText) btn.textContent = c.ctaText;
        if (ul && Array.isArray(c.points)) {
          ul.innerHTML = c.points.map((pt) => `<li>${checkSvg}<span>${escapeHtml(pt)}</span></li>`).join('');
        }
      });
    }

    // Sync events.html
    if (currentFile === 'events.html' && DATA.pages?.events) {
      const p = DATA.pages.events;
      const hero = document.querySelector('.subpage-hero');
      if (hero) {
        if (hero.querySelector('.eyebrow')) hero.querySelector('.eyebrow').textContent = p.heroEyebrow;
        if (hero.querySelector('h1')) hero.querySelector('h1').textContent = p.heroTitle;
        if (hero.querySelector('p')) hero.querySelector('p').textContent = p.heroDesc;
      }
      document.querySelectorAll('.stacked-showcase-card').forEach((card, i) => {
        const c = p.cards?.[i];
        if (!c) return;
        const img = card.querySelector('.stacked-showcase-media img');
        const eb = card.querySelector('.eyebrow');
        const h3 = card.querySelector('h3');
        const sub = card.querySelector('.stacked-showcase-body > div[style*="ffde00"]');
        const desc = card.querySelector('.stacked-showcase-body p');
        const ul = card.querySelector('.qual-list');
        if (img && c.image) img.src = c.image;
        if (eb) eb.textContent = c.eyebrow;
        if (h3) h3.textContent = c.title;
        if (sub) sub.textContent = c.subtitle;
        if (desc) desc.textContent = c.description;
        if (ul && Array.isArray(c.points)) {
          ul.innerHTML = c.points.map((pt) => `<li>${checkSvg}<span>${escapeHtml(pt)}</span></li>`).join('');
        }
      });
    }

    // Sync production.html
    if (currentFile === 'production.html' && DATA.pages?.production) {
      const p = DATA.pages.production;
      const hero = document.querySelector('.subpage-hero');
      if (hero) {
        if (hero.querySelector('.eyebrow')) hero.querySelector('.eyebrow').textContent = p.heroEyebrow;
        if (hero.querySelector('h1')) hero.querySelector('h1').textContent = p.heroTitle;
        if (hero.querySelector('p')) hero.querySelector('p').textContent = p.heroDesc;
        const logoImg = hero.querySelector('img');
        if (logoImg) logoImg.src = DATA.brand.logos.soulOfMusic;
      }
      const sc = document.querySelector('.stacked-showcase-card');
      if (sc) {
        const img = sc.querySelector('.stacked-showcase-media img');
        if (img && p.showcaseImage) img.src = p.showcaseImage;
        if (sc.querySelector('.eyebrow')) sc.querySelector('.eyebrow').textContent = p.showcaseEyebrow;
        if (sc.querySelector('h3')) sc.querySelector('h3').textContent = p.showcaseTitle;
        if (sc.querySelector('p')) sc.querySelector('p').textContent = p.showcaseDesc;
      }
      document.querySelectorAll('.qual-grid .qual-card').forEach((card, i) => {
        const pl = p.pillars?.[i];
        if (!pl) return;
        const h3 = card.querySelector('h3');
        const ul = card.querySelector('.qual-list');
        if (h3) h3.textContent = pl.title;
        if (ul && Array.isArray(pl.items)) {
          ul.innerHTML = pl.items.map((it) => `<li>${checkSvg}<span>${escapeHtml(it)}</span></li>`).join('');
        }
      });
    }

    // Sync achievements.html
    if (currentFile === 'achievements.html' && DATA.pages?.achievements) {
      const p = DATA.pages.achievements;
      const hero = document.querySelector('.subpage-hero');
      if (hero) {
        if (hero.querySelector('.eyebrow')) hero.querySelector('.eyebrow').textContent = p.heroEyebrow;
        if (hero.querySelector('h1')) hero.querySelector('h1').textContent = p.heroTitle;
        if (hero.querySelector('p')) hero.querySelector('p').textContent = p.heroDesc;
      }
      const metricsGrid = document.querySelector('.achievements-metrics-grid');
      if (metricsGrid && Array.isArray(p.metrics)) {
        metricsGrid.innerHTML = p.metrics.map((m) => `
          <div style="background:#0d0d12;border:1px solid rgba(255,222,0,0.35);border-radius:14px;padding:24px 20px;text-align:center;">
            <div style="font-family:var(--font-serif);font-size:42px;color:#ffde00;line-height:1.1;">${escapeHtml(m.metric)}</div>
            <div style="font-size:13.5px;color:#e4e4ec;margin-top:8px;">${escapeHtml(m.label)}</div>
          </div>
        `).join('');
      }
      const awardsGrid = document.querySelector('.explore-grid');
      if (awardsGrid) {
        if (!Array.isArray(DATA.awardsList) || !DATA.awardsList.length) {
          awardsGrid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#b8b8c2;padding:32px;">No awards published yet.</p>';
        } else {
          awardsGrid.innerHTML = DATA.awardsList.map((aw) => `
            <article class="explore-card" style="padding:28px 24px;min-height:240px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
                <span class="explore-genre" style="margin-bottom:0;">${escapeHtml(aw.category || 'Recognition')}</span>
              </div>
              <h3 style="font-family:var(--font-serif);font-size:24px;margin-bottom:12px;">${escapeHtml(aw.title)}</h3>
              <p class="explore-card-desc">${escapeHtml(aw.detail || '')}</p>
              <div class="explore-meta">Honour Year / Category: ${escapeHtml(aw.year)}</div>
            </article>
          `).join('');
        }
      }
    }

    // Sync Qualifications Band on index.html & about.html
    const qualGrid = document.querySelector('.qualifications-band .qual-grid');
    if (qualGrid && Array.isArray(DATA.founder?.qualificationGroups)) {
      const cards = qualGrid.querySelectorAll('.qual-card');
      DATA.founder.qualificationGroups.forEach((grp, idx) => {
        const card = cards[idx];
        if (!card) return;
        const sub = card.querySelector('.qual-card-sub');
        const h3 = card.querySelector('h3');
        const ul = card.querySelector('.qual-list');
        const note = card.querySelector('.qual-note');
        if (sub) sub.textContent = grp.subtitle;
        if (h3) h3.textContent = grp.title;
        if (ul && Array.isArray(grp.items)) {
          ul.innerHTML = grp.items.map((it) => `<li>${checkSvg}<span>${escapeHtml(it)}</span></li>`).join('');
        }
        if (note && grp.note) note.textContent = grp.note;
      });
    }

    // Sync contact.html
    if (currentFile === 'contact.html' && DATA.pages?.contact) {
      const p = DATA.pages.contact;
      const hero = document.querySelector('.subpage-hero');
      if (hero) {
        if (hero.querySelector('.eyebrow')) hero.querySelector('.eyebrow').textContent = p.heroEyebrow;
        if (hero.querySelector('h1')) hero.querySelector('h1').textContent = p.heroTitle;
        if (hero.querySelector('p')) hero.querySelector('p').textContent = p.heroDesc;
        const cols = hero.querySelectorAll('div[style*="grid-template-columns"] > div');
        if (cols[0]) {
          const locP = cols[0].querySelector('p');
          if (locP) locP.innerHTML = `Joy Creations — Music, Dance &amp; Production Studio<br />${escapeHtml(DATA.brand.location)}`;
        }
        if (cols[1]) {
          const phBox = cols[1].querySelector('div');
          if (phBox) {
            phBox.innerHTML = DATA.brand.phones.map((ph) => `<a href="tel:${escapeHtml(ph)}" style="font-size:15px;color:#ffffff;">+91 ${escapeHtml(ph)}</a>`).join('');
          }
        }
        if (cols[2]) {
          const emBox = cols[2].querySelector('div');
          if (emBox) {
            emBox.innerHTML = DATA.brand.emails.map((em) => `<a href="mailto:${escapeHtml(em)}" style="font-size:14px;color:#ffffff;word-break:break-all;">${escapeHtml(em)}</a>`).join('');
          }
        }
      }
      const formHeading = document.querySelector('section[style*="ffffff"] h2');
      const formDesc = document.querySelector('section[style*="ffffff"] p');
      if (formHeading) formHeading.textContent = p.formTitle;
      if (formDesc) formDesc.textContent = p.formDesc;
    }
  }

  /* ── Boot (Fetch live data from Supabase first) ─────────────────── */
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      if (window.JoyAPI) {
        DATA = await window.JoyAPI.loadPublicSiteData();
      }
    } catch (err) {
      console.error('Supabase load error:', err);
    }

    syncAllPagesFromAdmin();
    renderNavbar();
    renderFooter();
    initSearchModal();
    initHeroBanner();
    initShowcaseCalendar();
    initFlipCards();
    initExploreFilter();
    initContactPage();
    initScrollExperience();
  });
})();
