/* From idea to final. Each project draws itself: the idea, a pencil sketch, a wireframe,
   then the real design built one element at a time, page by page, ending on its cover.
   One number, t from 0 to 1, decides the whole picture, and the scroll sets it: down builds,
   up takes it back to the idea. Scrolling itself is never touched. */
(() => {
  const DATA = window.MAKING || {};
  const STOPS = [0, 0.11, 0.36, 0.46, 1];      // where each stage starts; the last one is the end
  const BUILT = 0.92;
  /* How the held scroll is shared: a breath for the line to land on the timeline, then the idea, then the rest */
  const LAND = 0.03, SAID = 0.2, END = 0.93;
  const NAMES = [['الفكرة', 'Idea'], ['الرسم', 'Sketch'], ['المخطط', 'Wireframe'], ['البناء', 'Build'], ['النهائي', 'Final']];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const say = (ar, en) => (document.documentElement.lang === 'en' ? en : ar);
  const RED = '#ff4b2b', ICE = '#b4d0f0';
  const CLEAN = { card: '#29292e', photo: '#3a4048', image: '#4b5563', text: '#6d6d76', icon: '#7d7d87', button: '#4a4a52' };

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (v) => v * v * (3 - 2 * v);
  const out = (v) => 1 - (1 - v) ** 3;
  const mix = (a, b, k) => a + (b - a) * k;

  /* ---- Pencil lines, always the same wobble for the same shape ---- */
  const wobbly = (seed) => {
    const a = (seed * 12.9898) % 6.28, b = (seed * 78.233) % 6.28;
    return (d) => Math.sin(d * 0.045 + a) * 1.1 + Math.sin(d * 0.13 + b) * 0.5;
  };
  const line = (x1, y1, x2, y2, seed) => {
    const len = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.round(len / 7)), w = wobbly(seed), pts = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, o = w(k * len);
      pts.push([mix(x1, x2, k) - ((y2 - y1) / len) * o, mix(y1, y2, k) + ((x2 - x1) / len) * o]);
    }
    return pts;
  };
  const box = (x, y, w, h, r, seed) => {
    r = Math.min(r, w / 2, h / 2);
    const pts = [], wob = wobbly(seed);
    let d = 0;
    const put = (px, py) => { const o = wob(d); pts.push([px + o, py + o * 0.7]); d += 6; };
    const side = (x1, y1, x2, y2) => { const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 8)); for (let i = 0; i <= n; i++) put(mix(x1, x2, i / n), mix(y1, y2, i / n)); };
    const turn = (cx, cy, from) => { if (r > 2) for (let i = 1; i < 5; i++) { const a = from + (i / 5) * Math.PI / 2; put(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } };
    side(x + w - r, y, x + r, y); if (r > 2) for (let i = 1; i < 5; i++) { const a = -Math.PI / 2 - (i / 5) * Math.PI / 2; put(x + r + Math.cos(a) * r, y + r + Math.sin(a) * r); }
    side(x, y + r, x, y + h - r); if (r > 2) for (let i = 1; i < 5; i++) { const a = Math.PI - (i / 5) * Math.PI / 2; put(x + r + Math.cos(a) * r, y + h - r + Math.sin(a) * r); }
    side(x + r, y + h, x + w - r, y + h); if (r > 2) for (let i = 1; i < 5; i++) { const a = Math.PI / 2 - (i / 5) * Math.PI / 2; put(x + w - r + Math.cos(a) * r, y + h - r + Math.sin(a) * r); }
    side(x + w, y + h - r, x + w, y + r); if (r > 2) for (let i = 1; i < 5; i++) { const a = -(i / 5) * Math.PI / 2; put(x + w - r + Math.cos(a) * r, y + r + Math.sin(a) * r); }
    pts.push([pts[0][0] - 5, pts[0][1] + 1]);
    return pts;
  };
  /* Writing nobody has to read: a loose zigzag, right to left like the designs */
  const scribble = (x, y, w, h, seed) => {
    const pts = [], a = Math.min(7, h * 0.26), n = Math.max(3, Math.round(w / 4.5));
    for (let i = 0; i <= n; i++) pts.push([x + w - (i / n) * w, y + h / 2 + (i % 2 ? a : -a) * (0.55 + 0.45 * Math.sin(i * 1.7 + seed))]);
    return pts;
  };
  window.PENCIL = { line, box, scribble };      // the end of the journey is drawn with the same hand
  const strokesOf = ([kind, x, y, w, h, q, main], seed) => {
    if (kind === 'text') return Array.from({ length: q || 1 }, (_, i) => scribble(x + (i ? w * 0.12 : 0), y + (h / (q || 1)) * i, w - (i ? w * 0.24 : 0), h / (q || 1), seed + i));
    if (kind === 'image' || kind === 'photo') return [box(x, y, w, h, q, seed), line(x + w * 0.9, y + h * 0.1, x + w * 0.1, y + h * 0.9, seed + 1), line(x + w * 0.1, y + h * 0.1, x + w * 0.9, y + h * 0.9, seed + 2)];
    if (kind === 'button') {
      if (h < 12) return [line(x + w, y + h / 2, x, y + h / 2, seed)];
      return w > 60 ? [box(x, y, w, h, q, seed), scribble(x + w * (main ? 0.32 : 0.25), y + h * 0.2, w * (main ? 0.36 : 0.5), h * 0.6, seed)] : [box(x, y, w, h, q, seed)];
    }
    return [box(x, y, w, h, q, seed)];
  };
  const pathOf = (strokes) => {
    const p = new Path2D();
    for (const s of strokes) s.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    return p;
  };

  const prepare = (page, n) => {
    const seed = n * 40 + 3;
    page.frame = [box(0, 0, page.w, page.h, 46, seed)];
    page.items = page.parts.map((part, i) => {
      const strokes = strokesOf(part, seed + i * 3.7);
      return { part, strokes, path: pathOf(strokes), total: strokes.reduce((a, s) => a + s.length, 0) };
    });
    page.real = page.items.filter(({ part }) => part[0] !== 'card' && part[0] !== 'photo');
    page.framePath = pathOf(page.frame);
    page.ready = true;
  };
  const image = (src) => { const i = new Image(); i.src = src; return i.decode().then(() => i); };

  const mount = (media) => {
    const key = media.dataset.making, pages = DATA[key];
    if (!pages || media.querySelector('.making')) return;
    pages.forEach((p, i) => p.ready || prepare(p, i));
    const state = { t: calm.matches ? 1 : 0 };
    const rtl = document.documentElement.dir === 'rtl';

    const layer = document.createElement('div');
    layer.className = 'making';
    layer.setAttribute('aria-hidden', 'true');
    const canvas = document.createElement('canvas');
    const pen = canvas.getContext('2d');
    const idea = document.createElement('p');
    idea.className = 'making__idea';
    const words = media.dataset.idea.split(' ').map((w) => { const s = document.createElement('span'); s.textContent = w; return s; });
    const sentence = document.createElement('span');
    words.forEach((w, i) => sentence.append(...(i ? [' ', w] : [w])));
    idea.append(sentence);
    layer.append(canvas, idea);

    const bar = document.createElement('div');
    bar.className = 'making__bar';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', say('من الفكرة إلى التصميم النهائي', 'From idea to final design'));
    bar.innerHTML = '<div class="making__track"><div class="making__line"><i></i></div><input class="making__range" type="range" min="0" max="4" step="0.01"><div class="making__stages"></div></div>';
    const range = bar.querySelector('input'), track = bar.querySelector('.making__track');
    range.setAttribute('aria-label', say('مراحل المشروع', 'Project stages'));
    const stages = NAMES.map((n, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = say(...n); b.style.setProperty('--k', k);
      b.addEventListener('click', () => moveTo([0.085, 0.352, 0.455, 0.7, 1][k], 'smooth'));
      return b;
    });
    bar.querySelector('.making__stages').append(...stages);
    media.append(layer);
    /* The board and its timeline stay in view while the scroll works through them */
    const pin = document.createElement('div'), road = document.createElement('div');
    road.className = 'show__road'; pin.className = 'show__pin';
    media.before(road); road.append(pin); pin.append(media, bar);

    /* The slider gives each stage the same length, whatever time it takes */
    const toSlider = (t) => { if (t < STOPS[1]) return t / STOPS[1]; let k = 0; while (k < 3 && t >= STOPS[k + 1]) k++; return k + (t - STOPS[k]) / (STOPS[k + 1] - STOPS[k]); };
    const toTime = (s) => { if (s < 1) return s * STOPS[1]; const k = Math.min(3, Math.floor(s)); return mix(STOPS[k], STOPS[k + 1], s - k); };

    let W = 0, H = 0, dpr = 1, pics = null, shown = null, frame = 0, last = 0, failed = false;
    const measure = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = layer.clientWidth; H = layer.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    };

    /* ---- The board: pages in a row; a small screen looks at one page at a time ---- */
    const place = (t) => {
      const { w, h } = pages[0], gap = w * 0.16, n = pages.length;
      const xs = pages.map((_, i) => (rtl ? n - 1 - i : i) * (w + gap));
      const total = n * w + (n - 1) * gap;
      const all = { x: total / 2, s: Math.min((W * 0.92) / total, (H * 0.9) / h) };
      const near = Math.min((H * 0.9) / h, (W * 0.8) / w);
      let cam = all;
      if (near > all.s * 1.25) {
        const at = (i) => ({ x: xs[i] + w / 2, s: near });
        const keys = [[0, at(0)]];
        const visit = (a, b) => { for (let i = 0; i < n; i++) keys.push([mix(a, b, i / n), at(i)]); };
        visit(STOPS[1], STOPS[2]); keys.push([STOPS[2] - 0.005, all]); visit(STOPS[3], BUILT - 0.03); keys.push([BUILT - 0.03, all]);
        let i = 0; while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
        const from = keys[Math.max(0, i - 1)][1], to = keys[i][1], k = ease(span(t, keys[i][0], keys[i][0] + 0.045));
        cam = { x: mix(from.x, to.x, k), s: mix(from.s, to.s, k) };
      }
      return { xs, h, cam };
    };

    const rounded = (x, y, w, h, r) => { pen.beginPath(); pen.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); };
    const partial = (strokes, count) => {
      let left = count, tip = null;
      pen.beginPath();
      for (const s of strokes) {
        const n = Math.min(s.length, Math.floor(left));
        if (n > 0) { for (let i = 0; i < n; i++) i ? pen.lineTo(...s[i]) : pen.moveTo(...s[i]); tip = s[n - 1]; }
        left -= s.length;
        if (left <= 0) break;
      }
      pen.stroke();
      return tip;
    };
    const clean = ([kind, x, y, w, h, q, main]) => {
      pen.fillStyle = main ? RED : CLEAN[kind];
      if (kind === 'text') {
        const n = q || 1, lh = h / n;
        for (let i = 0; i < n; i++) { const c = i ? 0.12 : 0; rounded(x + w * c, y + lh * (i + 0.28), w * (1 - 2 * c), lh * 0.44, 4); pen.fill(); }
      } else { rounded(x, y, w, h, q); pen.fill(); }
    };
    const windowOf = (u, i, n, a, b, len) => span(u, mix(a, b - len, n > 1 ? i / (n - 1) : 0), mix(a, b - len, n > 1 ? i / (n - 1) : 0) + len);

    const render = () => {
      const t = state.t;
      const s = toSlider(t), stage = t >= BUILT + 0.04 ? 4 : Math.floor(s);
      range.value = s; track.style.setProperty('--p', s / 4);
      range.setAttribute('aria-valuetext', say(...NAMES[stage]));
      stages.forEach((b, k) => (k === stage ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current')));
      layer.classList.toggle('is-done', t >= 1);
      if (t >= 1 || !W) return;

      /* Final: the drawing board lifts off the finished cover */
      layer.style.clipPath = t > BUILT + 0.02 ? `inset(0 0 ${(ease(span(t, BUILT + 0.02, 0.995)) * 100).toFixed(2)}% 0)` : '';

      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, W, H);

      /* Idea */
      const gone = ease(span(t, 0.095, 0.115));
      idea.style.opacity = 1 - gone;
      idea.style.transform = `translateY(${-gone * 40}px)`;
      words.forEach((w, i) => { w.style.opacity = 0.16 + 0.84 * windowOf(t, i, words.length, 0, 0.055, 0.02); });
      const under = span(t, 0.055, 0.08);
      if (under > 0 && gone < 1) {
        const w = Math.min(W * 0.6, sentence.offsetWidth * 0.7), y = H / 2 + idea.firstChild.getBoundingClientRect().height / 2 + 16;
        pen.globalAlpha = 1 - gone; pen.strokeStyle = RED; pen.lineWidth = 4; pen.lineCap = 'round';
        const l = line(W / 2 + (rtl ? w : -w) / 2, y, W / 2 - (rtl ? w : -w) / 2, y + 5, 5);
        partial([l], l.length * out(under)); pen.globalAlpha = 1;
      }
      if (t < STOPS[1] - 0.01) return;

      const { xs, h, cam } = place(t), n = pages.length;
      const wire = span(t, STOPS[2], STOPS[3]);
      let pencil = null, picked = null;
      pages.forEach((page, p) => {
        const sk = span(t, mix(STOPS[1], STOPS[2], p / n), mix(STOPS[1], STOPS[2], (p + 1) / n) - 0.006);
        const bu = span(t, mix(STOPS[3], BUILT - 0.03, p / n), mix(STOPS[3], BUILT - 0.03, (p + 1) / n));
        const ox = W / 2 + (xs[p] - cam.x) * cam.s, oy = H / 2 - (h / 2) * cam.s;
        pen.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * ox, dpr * oy);
        pen.lineCap = pen.lineJoin = 'round';

        /* All the empty screens are there from the start, so the board is never blank */
        const ghost = span(t, STOPS[1] - 0.01, STOPS[1] + 0.012) * (1 - span(sk, 0.1, 0.14));
        if (ghost > 0) { pen.globalAlpha = 0.34 * ghost; pen.strokeStyle = '#fff'; pen.lineWidth = Math.max(1.7, 1.1 / cam.s); pen.stroke(page.framePath); pen.globalAlpha = 1; }
        if (sk <= 0) return;
        const N = page.items.length, solid = ease(span(wire, 0, 0.35));
        if (solid > 0) { pen.globalAlpha = solid; pen.fillStyle = '#1e1e22'; rounded(0, 0, page.w, page.h, 46); pen.fill(); pen.globalAlpha = 1; }
        /* The page's own background arrives before anything is put on it */
        const plate = pics ? ease(span(bu, 0, 0.1)) : 0;
        if (plate > 0) {
          pen.save(); rounded(0, 0, page.w, page.h, 46); pen.clip(); pen.globalAlpha = plate;
          pen.drawImage(pics[p].plate, 0, 0, page.w, page.h); pen.restore();
        }

        /* Sketch, then the same shapes made exact */
        pen.strokeStyle = '#fff';
        pen.lineWidth = Math.max(2.4, 1.6 / cam.s);
        if (solid < 1) {
          pen.globalAlpha = 0.9 * (1 - solid);
          const f = span(sk, 0, 0.14);
          if (f >= 1) pen.stroke(page.framePath); else { const tip = partial(page.frame, page.frame[0].length * f); if (tip) pencil = [tip, ox, oy]; }
        }
        page.items.forEach((it, i) => {
          const drawn = windowOf(sk, i, N, 0.12, 1, Math.max(0.05, 2 / N));
          const exact = ease(windowOf(wire, i, N, 0.1, 1, 0.3));
          if (drawn <= 0) return;
          const isBack = it.part[0] === 'card' || it.part[0] === 'photo';
          if (exact < 1) {
            pen.globalAlpha = (it.part[0] === 'card' ? 0.6 : 0.95) * (1 - exact);
            pen.strokeStyle = it.part[6] ? RED : '#fff';
            if (drawn >= 1) pen.stroke(it.path);
            else { const tip = partial(it.strokes, it.total * drawn); if (tip) pencil = [tip, ox, oy]; }
          }
          if (exact > 0 && (!isBack || plate < 1)) {
            const k = isBack ? 0 : page.real.indexOf(it);
            const placed = isBack ? plate : pics ? windowOf(bu, k, page.real.length, 0.1, 0.95, 0.07) : 0;
            if (placed < 1) { pen.globalAlpha = exact * (1 - placed) * (plate > 0 && !isBack ? 0.82 : 1); clean(it.part); }
          }
        });
        pen.globalAlpha = 1;

        /* Build: one real element at a time, each one picked and set down */
        if (pics && bu > 0) {
          const pic = pics[p].full, k = pic.naturalWidth / page.w, R = page.real.length;
          page.real.forEach(({ part }, i) => {
            const v = windowOf(bu, i, R, 0.1, 0.95, 0.07);
            if (v <= 0) return;
            const [, x, y, w, hh] = part, e = out(v), z = mix(0.86, 1, e), lift = (1 - e) * 14;
            pen.globalAlpha = Math.min(1, v * 1.8);
            pen.drawImage(pic, x * k, y * k, w * k, hh * k, x + (w * (1 - z)) / 2, y + (hh * (1 - z)) / 2 + lift, w * z, hh * z);
          });
          const whole = span(bu, 0.95, 1);
          if (whole > 0) { pen.save(); rounded(0, 0, page.w, page.h, 46); pen.clip(); pen.globalAlpha = whole; pen.drawImage(pic, 0, 0, page.w, page.h); pen.restore(); }
          pen.globalAlpha = 1;
          if (bu > 0.1 && bu < 0.97) {
            const f = ((bu - 0.1) / 0.78) * (R - 1), i = Math.min(R - 1, Math.floor(f)), a = page.real[i].part, b = page.real[Math.min(R - 1, i + 1)].part, m = ease(span(f - i, 0.45, 1));
            picked = { r: [1, 2, 3, 4].map((q) => mix(a[q], b[q], m)), ox, oy };
          }
        }
      });

      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (picked) {
        const [x, y, w, hh] = picked.r.map((v) => v * cam.s), X = picked.ox + x - 4, Y = picked.oy + y - 4, w2 = w + 8, h2 = hh + 8;
        pen.strokeStyle = RED; pen.lineWidth = 2; pen.strokeRect(X, Y, w2, h2);
        pen.fillStyle = '#fff';
        for (const [cx, cy] of [[X, Y], [X + w2, Y], [X, Y + h2], [X + w2, Y + h2]]) pen.fillRect(cx - 3.5, cy - 3.5, 7, 7);
        pen.translate(X + w2 * 0.5, Y + h2 - 2);
        pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(0, 22); pen.lineTo(6, 17); pen.lineTo(10, 25); pen.lineTo(14, 23); pen.lineTo(10.500, 15); pen.lineTo(17, 15); pen.closePath();
        pen.fillStyle = '#fff'; pen.strokeStyle = '#0b0b0c'; pen.lineWidth = 1.5; pen.fill(); pen.stroke();
      } else if (pencil && wire <= 0) {
        const [[x, y], ox, oy] = pencil;
        pen.translate(ox + x * cam.s, oy + y * cam.s); pen.rotate(Math.PI / 5);
        pen.fillStyle = '#fff'; pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(-5, -12); pen.lineTo(5, -12); pen.fill();
        pen.fillStyle = ICE; pen.fillRect(-5, -44, 10, 32);
        pen.fillStyle = RED; pen.fillRect(-5, -51, 10, 7);
      }
    };

    /* ---- Following the scroll: nothing starts before the board is held and the line has landed ---- */
    const travel = () => {
      const top = road.getBoundingClientRect().top, held = road.offsetHeight - pin.offsetHeight;
      const stop = parseFloat(getComputedStyle(pin).top) || 0, enter = innerHeight * 0.8;
      return held > 60 ? { top, stop, held } : { top, stop: enter * 0.6, held: enter * 0.6 + pin.offsetHeight * 0.35 };
    };
    const target = () => {
      if (failed) return 1;
      const { top, stop, held } = travel();
      const k = (stop - top) / held;
      return k < SAID ? STOPS[1] * span(k, LAND, SAID) : mix(STOPS[1], 1, span(k, SAID, END));
    };
    const moveTo = (t, behavior) => {
      load();
      if (calm.matches) { state.t = t; render(); return; }
      const { top, stop, held } = travel();
      const at = -stop + held * (t < STOPS[1] ? mix(LAND, SAID, t / STOPS[1]) : mix(SAID, END, span(t, STOPS[1], 1)) + (t >= 1 ? 0.02 : 0));
      scrollTo({ top: scrollY + top + at, behavior });
    };
    const follow = (now) => {
      frame = 0;
      if (!layer.isConnected || calm.matches) return;
      const goal = target(), dt = Math.min(50, now - last || 16);
      last = now;
      shown = shown === null || Math.abs(goal - shown) < 0.0008 ? goal : mix(shown, goal, 1 - Math.exp(-dt / 140));
      if (shown !== state.t) { state.t = shown; render(); }
      if (shown !== goal) wake(); else last = 0;
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(follow); };
    const onScroll = () => { if (!layer.isConnected) { removeEventListener('scroll', onScroll); return; } if (near) wake(); };
    let near = false, loading = null;
    const load = () => (loading ??= Promise.all(pages.map(async (p) => ({ plate: await image(p.plate), full: await image(p.src) })))
      .then((all) => { pics = all; render(); })
      .catch(() => { failed = true; wake(); }));      // no pictures: show the finished cover

    range.addEventListener('input', () => moveTo(toTime(+range.value), 'instant'));
    addEventListener('scroll', onScroll, { passive: true });
    new ResizeObserver(() => { measure(); wake(); render(); }).observe(layer);
    new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near) load(); wake(); }, { rootMargin: '900px' }).observe(road);
    calm.addEventListener('change', () => { state.t = 1; shown = null; render(); wake(); });
    measure(); render(); wake();
  };

  const mountAll = () => document.querySelectorAll('.show__media[data-making]').forEach(mount);
  mountAll();
  document.addEventListener('site:language', mountAll);
  addEventListener('site:language', mountAll);
})();
