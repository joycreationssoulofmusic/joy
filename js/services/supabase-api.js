/**
 * Joy Creations — Central Data Access & Storage Service Layer
 * All database queries, auth checks, and Storage uploads go through window.JoyAPI.
 */
(function () {
  'use strict';

  const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
  const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

  function sb() {
    if (!window.sbClient) throw new Error('Supabase client is not initialized.');
    return window.sbClient;
  }

  function slugify(text) {
    return String(text || 'item')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'item';
  }

  /* ── Public Site Bootstrap (Parallel Read) ──────────────────────── */
  async function loadPublicSiteData() {
    const client = sb();
    const [
      settingsRes,
      pagesRes,
      heroRes,
      showcaseRes,
      divisionsRes,
      servicesRes,
      projectsRes,
      awardsRes,
      qualsRes,
    ] = await Promise.all([
      client.from('site_settings').select('*').eq('key', 'default').maybeSingle(),
      client.from('page_sections').select('page_slug, hero_eyebrow, hero_title, hero_description, extra'),
      client.from('hero_slides').select('id, sort_order, pill_label, eyebrow, title, description, image_url, image_path, cta_text, cta_link').eq('is_active', true).order('sort_order', { ascending: true }),
      client.from('showcase_items').select('id, tab_type, tag, title, subtitle, description, meta, image_url, image_path, link, sort_order').eq('is_published', true).order('sort_order', { ascending: true }),
      client.from('creative_divisions').select('id, slug, italic_title, bold_title, arch_color, image_url, image_path, back_summary, bullets, link, cta_text, sort_order').eq('is_active', true).order('sort_order', { ascending: true }),
      client.from('services_and_awards').select('id, item_type, category, title, meta, description, image_url, image_path, link, sort_order').eq('is_published', true).order('sort_order', { ascending: true }),
      client.from('projects').select('id, slug, title, category, client, year, description, image_url, image_path, link, status, featured, created_at').eq('status', 'published').is('deleted_at', null).order('created_at', { ascending: false }),
      client.from('awards').select('id, year, title, category, detail, sort_order').eq('is_published', true).order('sort_order', { ascending: true }),
      client.from('qualifications').select('id, slug, title, subtitle, accent, items, note, sort_order').order('sort_order', { ascending: true }),
    ]);

    const firstErr = [settingsRes, pagesRes, heroRes, showcaseRes, divisionsRes, servicesRes, projectsRes, awardsRes, qualsRes].find((r) => r.error);
    if (firstErr?.error) throw firstErr.error;

    const s = settingsRes.data || {};
    const pagesMap = {};
    (pagesRes.data || []).forEach((row) => {
      pagesMap[row.page_slug] = {
        heroEyebrow: row.hero_eyebrow,
        heroTitle: row.hero_title,
        heroDesc: row.hero_description,
        ...(row.extra || {}),
      };
    });

    const liveItems = (showcaseRes.data || []).filter((i) => i.tab_type === 'live');
    const digitalItems = (showcaseRes.data || []).filter((i) => i.tab_type === 'digital');

    return {
      brand: {
        name: s.brand_name || 'JOY CREATIONS',
        subtitle: s.subtitle || '',
        tagline: s.tagline || '',
        location: s.location || 'Bengaluru, Karnataka, India',
        phones: s.phones || [],
        emails: s.emails || [],
        logos: {
          events: s.logo_events_url || 'images/logo-events.jpg',
          soulOfMusic: s.logo_soul_url || 'images/logo-soul-of-music.jpg',
          mascot: s.logo_mascot_url || 'images/mascot-hoodie.png',
        },
      },
      founder: {
        name: s.founder_name || 'Immanuel Joy Leo',
        role: s.founder_role || 'Founder & Creative Director',
        portrait: s.founder_portrait_url || 'images/founder-guitar.jpg',
        titles: s.founder_titles || [],
        bioParagraphs: s.founder_bio || [],
        competencies: s.founder_competencies || [],
        experienceTimeline: pagesMap.about?.experienceTimeline || [],
        qualificationGroups: qualsRes.data || [],
      },
      marqueeMetrics: s.marquee_metrics || [],
      heroSlides: (heroRes.data || []).map((h) => ({
        id: h.id,
        sortOrder: h.sort_order,
        pillLabel: h.pill_label,
        eyebrow: h.eyebrow,
        title: h.title,
        description: h.description,
        image: h.image_url,
        imagePath: h.image_path,
        ctaText: h.cta_text,
        ctaLink: h.cta_link,
      })),
      showcaseCalendar: {
        live: liveItems.map((c) => ({
          id: c.id, tabType: c.tab_type, tag: c.tag, title: c.title, subtitle: c.subtitle,
          description: c.description, meta: c.meta, image: c.image_url, imagePath: c.image_path, link: c.link,
        })),
        digital: digitalItems.map((c) => ({
          id: c.id, tabType: c.tab_type, tag: c.tag, title: c.title, subtitle: c.subtitle,
          description: c.description, meta: c.meta, image: c.image_url, imagePath: c.image_path, link: c.link,
        })),
      },
      creativeDivisions: (divisionsRes.data || []).map((d) => ({
        id: d.id, slug: d.slug, italicTitle: d.italic_title, boldTitle: d.bold_title,
        archColor: d.arch_color, image: d.image_url, imagePath: d.image_path,
        backSummary: d.back_summary, bullets: d.bullets || [], link: d.link, cta: d.cta_text,
      })),
      servicesAndAwards: (servicesRes.data || []).map((sa) => ({
        id: sa.id, type: sa.item_type, category: sa.category, title: sa.title,
        meta: sa.meta, description: sa.description, image: sa.image_url, imagePath: sa.image_path, link: sa.link,
      })),
      projects: (projectsRes.data || []).map((p) => ({
        id: p.id, slug: p.slug, title: p.title, category: p.category, client: p.client,
        year: p.year, description: p.description, image: p.image_url, imagePath: p.image_path,
        link: p.link, status: p.status, featured: p.featured,
      })),
      awardsList: awardsRes.data || [],
      pages: pagesMap,
    };
  }

  /* ── Public Enquiries ───────────────────────────────────────────── */
  async function submitEnquiry({ source, category, name, phone, email, message }) {
    const cleanName = String(name || '').trim();
    const cleanMsg = String(message || '').trim();
    const cleanPhone = String(phone || '').trim();
    const cleanEmail = String(email || '').trim();

    if (cleanName.length < 2) throw new Error('Please enter your name.');
    if (!cleanPhone && !cleanEmail) throw new Error('Please provide a phone number or email address.');
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Please enter a valid email address.');
    if (cleanMsg.length < 2) throw new Error('Please enter a brief message.');

    const { error } = await sb().from('enquiries').insert([{
      source: source || 'Contact Page',
      category: category || 'General Enquiry',
      name: cleanName,
      phone: cleanPhone || null,
      email: cleanEmail || null,
      message: cleanMsg,
      status: 'New',
    }]);
    if (error) throw error;
    return true;
  }

  /* ── Admin Authentication & Role Verification ───────────────────── */
  async function signInAdmin(email, password) {
    const { data, error } = await sb().auth.signInWithPassword({ email, password });
    if (error) throw error;
    const profile = await getAdminProfile(data.user.id);
    if (!profile || profile.role !== 'admin') {
      await sb().auth.signOut();
      throw new Error('Access denied: This account does not have Admin privileges.');
    }
    return { user: data.user, profile };
  }

  async function getCurrentAdminSession() {
    const { data: { session }, error } = await sb().auth.getSession();
    if (error || !session) return null;
    const profile = await getAdminProfile(session.user.id);
    if (!profile || profile.role !== 'admin') return null;
    return { session, user: session.user, profile };
  }

  async function getAdminProfile(userId) {
    const { data, error } = await sb().from('profiles').select('id, email, full_name, role').eq('id', userId).maybeSingle();
    if (error) return null;
    return data;
  }

  async function signOutAdmin() {
    const { error } = await sb().auth.signOut();
    if (error) throw error;
  }

  async function updateAdminPassword(newPassword) {
    const { error } = await sb().auth.updateUser({ password: newPassword });
    if (error) throw error;
  }

  /* ── Supabase Storage Upload & Cleanup ──────────────────────────── */
  function extractStoragePath(publicUrl, bucket) {
    if (!publicUrl || typeof publicUrl !== 'string') return null;
    const marker = `/storage/v1/object/public/${bucket}/`;
    const idx = publicUrl.indexOf(marker);
    if (idx === -1) return null;
    return decodeURIComponent(publicUrl.slice(idx + marker.length).split('?')[0]);
  }

  async function uploadImage(bucket, folder, file, oldPathOrUrl) {
    if (!file) throw new Error('No file selected.');
    if (!ALLOWED_MIMES.includes(file.type)) {
      throw new Error('Only JPEG, PNG, or WEBP images are allowed.');
    }
    if (file.size > MAX_FILE_BYTES) {
      throw new Error('Image size must be 5 MB or smaller.');
    }

    const ext = file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;

    const { error: upErr } = await sb().storage.from(bucket).upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });
    if (upErr) throw upErr;

    const resolvedOldPath = oldPathOrUrl && oldPathOrUrl.includes('/storage/v1/object/public/')
      ? extractStoragePath(oldPathOrUrl, bucket)
      : oldPathOrUrl;
    if (resolvedOldPath) {
      await sb().storage.from(bucket).remove([resolvedOldPath]).catch(() => {});
    }

    const { data: urlData } = sb().storage.from(bucket).getPublicUrl(filePath);
    return { publicUrl: urlData.publicUrl, storagePath: filePath };
  }

  async function deleteStorageFile(bucket, storagePath) {
    if (!storagePath) return;
    await sb().storage.from(bucket).remove([storagePath]).catch(() => {});
  }

  /* ── Admin CRUD Operations ──────────────────────────────────────── */
  async function listEnquiries() {
    const { data, error } = await sb()
      .from('enquiries')
      .select('id, source, category, name, phone, email, message, status, created_at')
      .is('deleted_at', null)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }

  async function updateEnquiryStatus(id, status) {
    const { error } = await sb().from('enquiries').update({ status }).eq('id', id);
    if (error) throw error;
  }

  async function softDeleteEnquiry(id) {
    const { error } = await sb().from('enquiries').update({ deleted_at: new Date().toISOString() }).eq('id', id);
    if (error) throw error;
  }

  async function updateSiteSettings(patch) {
    const { error } = await sb().from('site_settings').update(patch).eq('key', 'default');
    if (error) throw error;
  }

  async function updatePageSection(pageSlug, { hero_eyebrow, hero_title, hero_description, extra }) {
    const payload = { page_slug: pageSlug };
    if (hero_eyebrow !== undefined) payload.hero_eyebrow = hero_eyebrow;
    if (hero_title !== undefined) payload.hero_title = hero_title;
    if (hero_description !== undefined) payload.hero_description = hero_description;
    if (extra !== undefined) payload.extra = extra;
    const { error } = await sb().from('page_sections').upsert(payload, { onConflict: 'page_slug' });
    if (error) throw error;
  }

  async function updateHeroSlide(id, patch) {
    const { error } = await sb().from('hero_slides').update(patch).eq('id', id);
    if (error) throw error;
  }

  async function createProject(proj) {
    const slug = `${slugify(proj.title)}-${Date.now().toString(36)}`;
    const { data, error } = await sb().from('projects').insert([{
      slug,
      title: proj.title,
      category: proj.category,
      client: proj.client,
      year: proj.year,
      description: proj.description,
      image_url: proj.image_url,
      image_path: proj.image_path || null,
      link: proj.link || 'events.html',
      status: 'published',
      featured: true,
    }]).select().single();
    if (error) throw error;
    return data;
  }

  async function updateProject(id, patch) {
    const { error } = await sb().from('projects').update(patch).eq('id', id);
    if (error) throw error;
  }

  async function deleteProject(id, imagePath) {
    const { error } = await sb().from('projects').update({ deleted_at: new Date().toISOString(), status: 'archived' }).eq('id', id);
    if (error) throw error;
    if (imagePath) await deleteStorageFile('project-images', imagePath);
  }

  async function createShowcaseItem(item) {
    const { data, error } = await sb().from('showcase_items').insert([item]).select().single();
    if (error) throw error;
    return data;
  }

  async function updateShowcaseItem(id, patch) {
    const { error } = await sb().from('showcase_items').update(patch).eq('id', id);
    if (error) throw error;
  }

  async function deleteShowcaseItem(id, imagePath) {
    const { error } = await sb().from('showcase_items').delete().eq('id', id);
    if (error) throw error;
    if (imagePath) await deleteStorageFile('media-cards', imagePath);
  }

  async function updateDivision(id, patch) {
    const { error } = await sb().from('creative_divisions').update(patch).eq('id', id);
    if (error) throw error;
  }

  async function createServiceOrAward(item) {
    const { data, error } = await sb().from('services_and_awards').insert([item]).select().single();
    if (error) throw error;
    return data;
  }

  async function updateServiceOrAward(id, patch) {
    const { error } = await sb().from('services_and_awards').update(patch).eq('id', id);
    if (error) throw error;
  }

  async function deleteServiceOrAward(id, imagePath) {
    const { error } = await sb().from('services_and_awards').delete().eq('id', id);
    if (error) throw error;
    if (imagePath) await deleteStorageFile('media-cards', imagePath);
  }

  async function createAward(award) {
    const { data, error } = await sb().from('awards').insert([award]).select().single();
    if (error) throw error;
    return data;
  }

  async function deleteAward(id) {
    const { error } = await sb().from('awards').delete().eq('id', id);
    if (error) throw error;
  }

  async function updateQualification(id, patch) {
    const { error } = await sb().from('qualifications').update(patch).eq('id', id);
    if (error) throw error;
  }

  window.JoyAPI = {
    loadPublicSiteData,
    submitEnquiry,
    signInAdmin,
    getCurrentAdminSession,
    signOutAdmin,
    updateAdminPassword,
    uploadImage,
    listEnquiries,
    updateEnquiryStatus,
    softDeleteEnquiry,
    updateSiteSettings,
    updatePageSection,
    updateHeroSlide,
    createProject,
    updateProject,
    deleteProject,
    createShowcaseItem,
    updateShowcaseItem,
    deleteShowcaseItem,
    updateDivision,
    createServiceOrAward,
    updateServiceOrAward,
    deleteServiceOrAward,
    createAward,
    deleteAward,
    updateQualification,
  };
})();
