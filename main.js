(() => {
  const $ = (id) => document.getElementById(id);
  /* Only projects with a picture are shown */
  const projects = (window.PROJECTS || []).filter((p) => p.cover || p.images?.length);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- Language: Arabic is the page itself, English is kept in data-en ---- */
  const root = document.documentElement;
  const isEn = () => root.lang === 'en';
  const say = (ar, en) => (isEn() ? en : ar);
  /* A text in projects.js is { ar, en }, or one string used for both */
  const t = (v) => (v && typeof v === 'object' ? (isEn() ? v.en : v.ar) || v.ar || v.en : v) || '';
  const arabicTitle = document.title;
  const translate = () => {
    for (const n of document.querySelectorAll('[data-en]')) {
      n.dataset.ar ??= n.textContent;
      n.textContent = say(n.dataset.ar, n.dataset.en);
    }
    for (const n of document.querySelectorAll('[data-en-label]')) {
      n.dataset.arLabel ??= n.getAttribute('aria-label');
      n.setAttribute('aria-label', say(n.dataset.arLabel, n.dataset.enLabel));
    }
    document.title = say(arabicTitle, 'Mohammed Alsaleh, UI/UX designer');
  };
  translate();

  /* Small element builder: text goes in as text, never as HTML */
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null) continue;
      if (k in n && k !== 'style') n[k] = v; else n.setAttribute(k, v);
    }
    n.append(...kids.filter(Boolean));
    return n;
  };

  projects.forEach((p, i) => { p.id = `project-${i + 1}`; });
  const coverOf = (p) => p.cover || p.images?.[0];

  const screensOf = (p) => (p.screens || []).map((x) => typeof x === 'string' ? { src: x, alt: p.title } : x);

  /* ---- Work: every project is shown the same way ----
     name and description, then the cover with a phone beside it. The phone steps through
     the real screens as the project passes by; on small screens they are a row to swipe. */
  const list = $('work-list');
  const renderWork = () => list.replaceChildren(...projects.map((p) => {
    const screens = screensOf(p);
    const href = `#${p.id}`;
    const phone = screens.length ? el('div', { className: 'show__phone', tabIndex: 0, role: 'group', 'aria-label': say(`شاشات ${t(p.title)}`, `${t(p.title)} screens`) },
      el('div', { className: 'show__reel' }, ...screens.map((x) => el('img', { src: x.src, alt: t(x.alt), width: 900, height: 1951, loading: 'lazy', decoding: 'async' })))) : null;
    phone?.addEventListener('click', () => { location.hash = href; });
    return el('article', { className: `show${phone ? '' : ' show--solo'}${p.shape === 'wide' ? ' show--wide' : ''}`, 'data-reveal': '' },
      el('div', { className: 'show__head' },
        el('h3', { className: 'show__title' }, el('bdi', {}, t(p.title))),
        el('div', { className: 'show__about' },
          el('p', {}, t(p.text)),
          el('a', { className: 'button', href, 'aria-label': say(`شاهد المشروع: ${t(p.title)}`, `See the project: ${t(p.title)}`) }, say('شاهد المشروع', 'See the project')))),
      el('div', { className: 'show__media', 'data-making': p.making, 'data-idea': t(p.idea) },
        el('a', { className: 'show__cover', href, tabIndex: -1, 'aria-hidden': 'true' },
          el('img', { src: coverOf(p), alt: '', loading: 'lazy', decoding: 'async' })),
        phone));
  }));
  renderWork();

  const stepScreens = () => {
    for (const phone of list.querySelectorAll('.show__phone')) {
      const r = phone.getBoundingClientRect();
      const n = phone.firstChild.children.length;
      const k = (innerHeight * 0.55 - r.top) / (innerHeight * 0.55 + r.height * 0.3);
      phone.style.setProperty('--at', calm.matches ? 0 : Math.min(n - 1, Math.max(0, Math.floor(k * n))));
    }
  };
  addEventListener('scroll', stepScreens, { passive: true });
  addEventListener('resize', stepScreens);
  stepScreens();

  /* ---- Reveals, once ---- */
  let reveal = (n) => n.classList.add('is-in');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    reveal = (n) => io.observe(n);
  }
  document.querySelectorAll('[data-reveal]').forEach(reveal);

  /* ---- About: the screen grows while it passes. Every piece is [x, y, w, h] in % of the screen,
     on a phone, a tablet and a desktop, and moves between the three ---- */
  const grow = $('grow'), screen = grow.firstElementChild, sizeTag = screen.querySelector('.grow__size'), ask = screen.querySelector('.grow__ask');
  const SPOTS = [
    [screen.querySelector('.grow__photo'), [[8, 37, 84, 41], [8, 32, 84, 40], [50, 10, 42, 48]]],
    [screen.querySelectorAll('.grow__more')[0], [[8, 83, 84, 10], [53, 78, 39, 13], [50, 64, 19.5, 26]]],
    [screen.querySelectorAll('.grow__more')[1], [[8, 83, 84, 10], [53, 78, 39, 13], [72.5, 64, 19.5, 26]]],
    [screen.querySelector('.grow__button'), [[8, 83, 84, 10], [8, 78, 42, 13], [8, 70, 24, 20]]],
  ];
  const REAL = [[390, 844], [820, 1180], [1440, 900]];
  let grown = null;
  const growTo = (g) => {
    /* The size rests at each device, so all three are seen */
    const soft = (v) => { const k = Math.min(1, Math.max(0, v)); return k * k * (3 - 2 * k); };
    const s = soft((g - 0.2) / 0.24) + soft((g - 0.6) / 0.3), i = s < 1 ? 0 : 1, k = s - i;
    const at = (list) => { const a = list[i], b = list[i + 1]; return typeof a === 'number' ? a + (b - a) * k : a.map((v, n) => v + (b[n] - v) * k); };
    const W = grow.clientWidth, H = grow.clientHeight - 44;
    const [w, h] = at(REAL.map(([a, b]) => { const z = Math.min(W / a, H / b); return [a * z, b * z]; }));
    screen.style.width = `${w}px`; screen.style.height = `${h}px`;
    screen.style.borderRadius = `${at([0.1 * w, 0.05 * w, 0.014 * w])}px`;
    for (const [n, spots] of SPOTS) {
      /* Towards the desktop a piece first makes room sideways, then moves up, so nothing crosses the words */
      const [a, b] = [spots[i], spots[i + 1]], go = (n, v) => a[n] + (b[n] - a[n]) * (i ? soft(v) : k);
      const x = go(0, k * 2), sw = go(2, k * 2), y = go(1, k * 2 - 1), sh = go(3, k * 2 - 1);
      n.style.cssText = `inset-inline-start:${x}%;top:${y}%;width:${sw}%;height:${sh}%;border-radius:${at([0.05 * w, 0.03 * w, 0.01 * w])}px;font-size:${Math.min(28, sh * h * 0.0042)}px`;
    }
    ask.style.cssText = `inset-inline-start:8%;top:${at([9, 9, 14])}%;font-size:${at(isEn() ? [0.17, 0.11, 0.075] : [0.19, 0.115, 0.085]) * w}px`;
    const real = at(REAL);
    sizeTag.textContent = `${Math.round(real[0])} × ${Math.round(real[1])}`;
  };
  const growing = () => {
    const r = grow.getBoundingClientRect();
    const from = innerHeight - r.height * 0.5;      // starts once half of it is in view
    const g = calm.matches ? 1 : Math.min(1, Math.max(0, (from - r.top) / (from - Math.max(80, (innerHeight - r.height) * 0.3))));
    const key = `${g.toFixed(4)} ${grow.clientWidth} ${grow.clientHeight}`;
    if (key !== grown) { grown = key; growTo(g); }
  };
  addEventListener('scroll', growing, { passive: true });
  new ResizeObserver(growing).observe(grow);
  growing();

  /* ---- Project viewer. The address changes, so a project can be shared and Back closes it ---- */
  const viewer = $('viewer');
  const body = $('viewer-body');
  const show = (p) => {
    const at = projects.indexOf(p);
    const next = projects[(at + 1) % projects.length];
    const screens = screensOf(p);
    const shots = p.images?.length ? p.images : [p.cover];
    const web = /^https?:\/\//.test(p.link || '') ? p.link : null;
    body.replaceChildren(
      el('div', { className: 'viewer__intro' },
        el('h2', { className: 'head', id: 'viewer-title' }, t(p.title)),
        el('p', {}, t(p.about) || t(p.text)),
        web && el('a', { className: 'link-plain', href: web, target: '_blank', rel: 'noopener' }, say('افتح المشروع', 'Open the live project'))),
      el('div', { className: `viewer__shots${p.shape === 'tall' ? ' is-tall' : ''}` },
        ...shots.map((src, i) => el('img', { src, alt: say(`${t(p.title)}، صورة ${i + 1} من ${shots.length}`, `${t(p.title)}, image ${i + 1} of ${shots.length}`), decoding: 'async' }))),
      screens.length ? el('div', { className: 'viewer__screens', tabIndex: 0, role: 'group', 'aria-label': say(`شاشات ${t(p.title)}، تُمرَّر أفقيًا`, `${t(p.title)} screens, scrolls sideways`) },
        ...screens.map((s) => el('img', { src: s.src, alt: t(s.alt), decoding: 'async' }))) : '',
      next !== p && el('a', { className: 'viewer__next', href: `#${next.id}` }, say('التالي: ', 'Next: '), el('bdi', {}, t(next.title))) || ''
    );
    viewer.dataset.at = at;
    if (!viewer.open) viewer.showModal();
    viewer.scrollTop = 0;
    document.documentElement.classList.add('is-locked');
  };
  const route = () => {
    const p = projects.find((x) => `#${x.id}` === location.hash);
    if (p) show(p);
    else if (viewer.open) viewer.close();
  };
  $('viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => {
    document.documentElement.classList.remove('is-locked');
    if (/^#project-/.test(location.hash)) history.pushState(null, '', location.pathname + location.search);
  });
  addEventListener('hashchange', route);
  addEventListener('popstate', route);
  route();

  /* ---- Contact ---- */
  const copy = $('copy');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      let said = say('تم النسخ', 'Copied');
      try { await navigator.clipboard.writeText('alsalehmohammed620@gmail.com'); } catch { said = say('تعذّر النسخ', 'Couldn’t copy'); }
      copy.textContent = said;
      $('copy-status').textContent = said;
      setTimeout(() => { copy.textContent = say(copy.dataset.ar, copy.dataset.en); $('copy-status').textContent = ''; }, 2000);
    });
  }
  $('year').textContent = new Date().getFullYear();

  /* ---- Language switch ---- */
  const lang = $('lang');
  const label = () => {
    lang.textContent = say('EN', 'ع');
    lang.lang = say('en', 'ar');
    lang.setAttribute('aria-label', say('English', 'العربية'));
  };
  label();
  lang.hidden = false;
  lang.addEventListener('click', () => {
    root.lang = isEn() ? 'ar' : 'en';
    root.dir = isEn() ? 'ltr' : 'rtl';
    try { localStorage.setItem('lang', root.lang); } catch { /* private mode: the choice just isn't kept */ }
    if (new URLSearchParams(location.search).has('lang')) history.replaceState(null, '', location.pathname + location.hash);
    translate();
    label();
    renderWork();
    stepScreens();
    list.querySelectorAll('[data-reveal]').forEach(reveal);
    dispatchEvent(new Event('site:language'));
  });

  /* Smooth jumps only for people who are fine with motion */
  if (!calm.matches) document.documentElement.classList.add('smooth');
})();
