/* The journey: one red line from the name to the last button.
   It writes the name, runs down the page, passes through every project's timeline,
   and ends by drawing the visitor's own app with the idea they typed at the start.
   The scroll moves it, both ways. The page's own scrolling is never touched. */
(() => {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const isEn = () => root.lang === 'en';
  const say = (ar, en) => (isEn() ? en : ar);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (v, a, b) => clamp((v - a) / (b - a));
  const ease = (v) => v * v * (3 - 2 * v);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    parent?.append(n);
    return n;
  };

  const main = $('top'), open = $('open'), big = $('name-big'), foot = $('open-foot');
  const line = $('line'), dot = $('dot'), tag = $('tag');
  const end = $('end'), endPin = $('end-pin'), phone = $('phone'), endLine = $('end-line'), sketch = $('phone-sketch'), last = $('last');
  const first = $('idea'), second = $('phone-idea');

  /* ---------- the visitor's idea: stays in this tab, goes nowhere until they send the email ---------- */
  let idea = '';
  try { idea = sessionStorage.getItem('idea') || ''; } catch { /* private mode */ }
  const showIdea = (from) => {
    const text = idea.trim();
    if (from !== first) first.value = idea;
    if (from !== second) second.value = idea;
    phone.style.setProperty('--long', text.length > 34 ? 0.62 : text.length > 18 ? 0.78 : 1);
    first.placeholder = say('مثلًا: تطبيق لمقهى', 'For example: a café app');
    second.placeholder = say('فكرتك هنا', 'Your idea here');
    tag.textContent = text; tag.hidden = !text;
    $('end-title').textContent = text ? say('فكرتك بدأت تصبح تطبيقًا', 'Your idea is becoming an app') : say('المشروع القادم لك', 'The next project is yours');
    $('end-text').textContent = text ? say('بقي الزر الأخير.', 'Only the last button is left.') : say('اكتب فكرتك في الشاشة، وسنكملها معًا.', 'Write your idea on the screen and we’ll finish it together.');
    const subject = text ? say(`فكرة: ${text}`, `An idea: ${text}`) : say('مشروع جديد', 'A new project');
    const body = text ? say(`مرحبًا محمد،\n\nلدي فكرة: ${text}\n\n`, `Hi Mohammed,\n\nI have an idea: ${text}\n\n`) : say('مرحبًا محمد،\n\n', 'Hi Mohammed,\n\n');
    last.href = `mailto:alsalehmohammed620@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  for (const field of [first, second]) field.addEventListener('input', () => {
    idea = field.value.replace(/\n/g, ' ');
    try { sessionStorage.setItem('idea', idea); } catch { /* private mode */ }
    showIdea(field);
    wake();
  });
  second.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); second.blur(); } });
  $('open-form').addEventListener('submit', (e) => {
    e.preventDefault();
    first.blur();
    $('work').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
  });

  /* ---------- the name, and the way a pen would cross it ---------- */
  const MARK = { ar: { words: ['محمد', 'الصالح'], gap: 0.27, base: [0.76, 1.1], two: [0.62, 1.67, 2.02], track: 0 },
    en: { words: ['Mohammed', 'Alsaleh'], gap: 0.24, base: [0.78, 0.86], two: [0.77, 1.71, 1.8], track: -0.035 } };
  let W = 0, vh = 0, words = [], exit = null;
  const inkOf = (text) => {
    const c = document.createElement('canvas'), p = c.getContext('2d', { willReadFrequently: true });
    const font = '100px "Thmanyah Serif"';
    p.font = font;
    const m = p.measureText(text), w = Math.ceil(m.width);
    c.width = w; c.height = 220;
    p.font = font; p.fillStyle = '#000'; p.textAlign = 'left'; p.direction = 'ltr';
    p.fillText(text, 0, 120);
    const d = p.getImageData(0, 0, w, 220).data, n = 48, ys = [];
    for (let i = 0; i < n; i++) {
      const x = Math.min(w - 1, Math.round((i / (n - 1)) * (w - 1)));
      let s = 0, k = 0;
      for (let y = 0; y < 220; y++) if (d[(y * w + x) * 4 + 3] > 90) { s += y; k++; }
      ys.push(k ? s / k : null);
    }
    for (let i = 0; i < n; i++) ys[i] ??= ys.slice(0, i).reverse().find((v) => v != null) ?? ys.slice(i).find((v) => v != null) ?? 100;
    const soft = ys.map((_, i) => { let s = 0, k = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { s += ys[j]; k++; } return s / k; });
    return { w: m.width / 100, ys: soft.map((y) => (y - 120) / 100), base: (100 + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 200 };
  };
  const inks = {};
  const setName = () => {
    const rtl = root.dir === 'rtl', set = MARK[isEn() ? 'en' : 'ar'], key = isEn() ? 'en' : 'ar';
    const ink = (inks[key] ??= set.words.map(inkOf));
    const width = ink.map((k, i) => k.w + set.track * set.words[i].length);
    big.lang = key;
    const one = W >= 768, inner = big.clientWidth;
    const room = open.clientHeight - foot.offsetHeight - (big.getBoundingClientRect().top - open.getBoundingClientRect().top) - 40;
    const full = one ? width[0] + width[1] + set.gap : Math.max(...width);
    const tall = one ? set.base[1] : set.two[2];
    const s = Math.max(40, Math.min(inner / full, room / tall));
    big.style.height = `${tall * s}px`;
    const at = big.getBoundingClientRect(), o = line.getBoundingClientRect();
    words = set.words.map((text, i) => {
      const w = width[i] * s, before = one && i ? (width[0] + set.gap) * s : 0;
      const x = rtl ? inner - before - w : before, y = (one ? set.base[0] : set.two[i]) * s;
      const n = big.children[i];
      const { d } = window.NAMES[text], k = s / 100;
      n.innerHTML = `<svg viewBox="0 -85 ${w / k} 130"><path d="${d}"/></svg>`;
      n.style.cssText = `width:${w}px;height:${1.3 * s}px;transform:translate(${x}px,${y - 0.85 * s}px)`;
      const pts = ink[i].ys.map((v, j) => [at.left - o.left + x + (j / 47) * w, at.top - o.top + y + v * s]);
      if (rtl) pts.reverse();
      /* The last letter of the Arabic name ends in a long tail: the pen follows it round, and the road leaves from its tip */
      const tail = rtl && i ? [[1.5, 4], [4, 13], [12, 22], [26, 27], [44, 27], [61, 22.4]].map(([a, b]) => [at.left - o.left + x + a * k, at.top - o.top + y + b * k]) : [];
      return { n, w, x, y, d, k, pts: [...pts, ...tail], tail: tail.length, size: s };
    });
    const end = words[1], tip = end.pts.at(-1);
    exit = rtl ? { x: tip[0], y: tip[1] } : { x: at.left - o.left + end.x + end.w, y: at.top - o.top + end.y - 3 };
    if (!rtl) end.pts.push([exit.x, exit.y]);
    setLens(rtl);
  };
  /* Writes the name up to k (0 to 1) and says where the pen is */
  const writeName = (k) => {
    const rtl = root.dir === 'rtl', all = words[0].w + words[1].w;
    let from = 0, pen = null;
    for (const { n, w, pts, tail } of words) {
      const whole = span(k * all, from, from + w), head = tail ? 0.8 : 1, v = Math.min(1, whole / head);
      n.style.clipPath = v >= 1 ? '' : rtl ? `inset(-50% -10% -50% ${(1 - v) * 100}%)` : `inset(-50% ${(1 - v) * 100}% -50% -10%)`;
      if (k * all >= from || !pen) { const f = tail ? (whole < head ? v * (pts.length - 1 - tail) : pts.length - 1 - tail + ((whole - head) / (1 - head)) * tail) : v * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)); pen = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * (f - i), pts[i][1] + (pts[i + 1][1] - pts[i][1]) * (f - i)]; }
      from += w;
    }
    return pen;
  };

  /* ---------- the lens ---------- */
  const lens = $('lens');
  let opened = calm.matches ? 1 : 0;
  let glass = null, seen = null, hand = null, born = 0, gaze = 0;
  const setLens = (rtl) => {
    const s = words[0].size, id = 'lens-hole', zoom = clamp(190 / s, 1.3, 2.2), one = 1 / zoom, taken = [];
    let shapes = '', arms = '', ends = '', points = '';
    for (const { d, x, y, k } of words) {
      shapes += `<path class="lens__shape" transform="translate(${x} ${y}) scale(${k})" d="${d}"/>`;
      let px = 0, py = 0;
      for (const [, op, rest] of d.matchAll(/([MLQC])([^MLQCZ]*)/g)) {
        const n = rest.trim().split(' ').map((v, i) => +v * k + (i % 2 ? y : x)), [ex, ey] = n.slice(-2);
        if (op === 'C') for (const [ax, ay, bx, by] of [[px, py, n[0], n[1]], [ex, ey, n[2], n[3]]]) {
          if (Math.hypot(bx - ax, by - ay) < 7 * one) continue;
          arms += `M${ax} ${ay}L${bx} ${by}`; const e = 2.6 * one; ends += `M${bx - e} ${by}a${e} ${e} 0 1 0 ${2 * e} 0a${e} ${e} 0 1 0 ${-2 * e} 0`;
        }
        /* Points that fall on top of each other are shown once */
        const q = 7 * one;
        if (!taken.some(([a, b]) => Math.hypot(a - ex, b - ey) < q * 1.25)) { taken.push([ex, ey]); points += `M${ex - q / 2} ${ey - q / 2}h${q}v${q}h${-q}z`; }
        [px, py] = [ex, ey];
      }
    }
    lens.innerHTML = `<clipPath id="${id}"><circle/></clipPath><g clip-path="url(#${id})"><circle/><g class="lens__in">${shapes}<path class="lens__arms" d="${arms}"/><path class="lens__ends" d="${ends}"/><path class="lens__points" d="${points}"/></g></g>`;
    const on = (w, f, up) => ({ x: w.x + w.w * f, y: w.y - up * s });
    glass = { zoom, inside: lens.querySelector('.lens__in'), r: Math.max(s * 0.45, 50), from: on(words[0], rtl ? 0.85 : 0.1, 0.2), rest: on(words[1], rtl ? 0.62 : 0.4, 0.22), out: { x: words[1].x + (rtl ? 0.61 * s : words[1].w), y: words[1].y + (rtl ? 0.22 * s : 0) }, hole: lens.querySelectorAll('circle') };
    seen = null;
    look();
  };
  /* It opens on the first letter, glides once along the name and rests. A finger or a mouse can take it anywhere.
     On the way down it closes into the point where the road starts */
  const look = (now = performance.now()) => {
    gaze = 0;
    if (!glass) return;
    const still = calm.matches, gone = still ? 0 : ease(span(scrollY, 0, vh * 0.45));
    if (!still && opened < 0.62) return;
    born ||= still ? -1e9 : now;
    const life = now - born, glide = ease(span(life, 500, 3300)), open_ = 1 - (1 - span(life, 0, 700)) ** 3;
    const mid = { x: glass.from.x + (glass.rest.x - glass.from.x) * glide, y: glass.from.y + (glass.rest.y - glass.from.y) * glide };
    const goal = hand && gone === 0 ? hand : { x: mid.x + (glass.out.x - mid.x) * gone, y: mid.y + (glass.out.y - mid.y) * gone };
    const f = seen ? 0.16 : 1;
    seen = { x: (seen?.x ?? goal.x) + (goal.x - (seen?.x ?? goal.x)) * f, y: (seen?.y ?? goal.y) + (goal.y - (seen?.y ?? goal.y)) * f };
    for (const c of glass.hole) { c.setAttribute('cx', seen.x.toFixed(1)); c.setAttribute('cy', seen.y.toFixed(1)); c.setAttribute('r', (glass.r * open_ * (1 - gone)).toFixed(1)); }
    const near = 1 + (glass.zoom - 1) * open_;
    glass.inside.setAttribute('transform', `translate(${seen.x * (1 - near)} ${seen.y * (1 - near)}) scale(${near})`);
    if (life < 3300 || Math.hypot(goal.x - seen.x, goal.y - seen.y) > 0.3) glance();
  };
  const glance = () => { if (scrollY < vh) gaze ||= requestAnimationFrame(look); };
  for (const type of ['pointerdown', 'pointermove']) open.addEventListener(type, (e) => {
    if (!glass || (type === 'pointermove' && e.pointerType === 'mouse' && performance.now() - born < 3300)) return;
    const b = big.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, m = glass.r * 0.5;
    const over = x > -m && x < b.width + m && y > -m && y < b.height + m;
    if (over) hand = { x, y }; else if (e.pointerType === 'mouse') hand = null;
    glance();
  });
  open.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hand = null; glance(); } });
  addEventListener('scroll', () => glance(), { passive: true });

  /* ---------- the road ---------- */
  /* A route through points, with round corners. A point may also carry a detour: a loop or waves */
  const route = (pts, r) => {
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const [x, y] = pts[i], [px, py] = pts[i - 1], next = pts[i + 1], play = pts[i][2];
      const back = Math.min(r, Math.hypot(x - px, y - py) / 2), dir = Math.sign(x - px);
      if (play && dir) {
        const mid = (px + x) / 2, R = play.r;
        if (play.kind === 'waves') {
          const n = 6, step = (Math.abs(x - px) * 0.5) / n, x0 = mid - dir * step * n / 2;
          d += `L${x0} ${y}`;
          for (let k = 0; k < n; k++) d += `q${(dir * step) / 2} ${(k % 2 ? 1 : -1) * R * 1.5} ${dir * step} 0`;
        } else {
          const n = play.kind === 'loops' ? Math.max(1, Math.min(3, Math.floor((Math.abs(x - px) * 0.9) / (R * 3.2)))) : 1;
          for (let k = 0; k < n; k++) {
            /* The loop of a handwritten l */
            const cx = mid + dir * (k - (n - 1) / 2) * R * 3.2, X = (v) => cx + dir * v * R, top = y - R * 2.5;
            d += `L${X(-1.6)} ${y}C${X(0.7)} ${y} ${X(1.5)} ${top} ${X(0)} ${top}C${X(-1.5)} ${top} ${X(-0.7)} ${y} ${X(1.6)} ${y}`;
          }
        }
      }
      if (!next) { d += `L${x} ${y}`; break; }
      const on = Math.min(r, Math.hypot(next[0] - x, next[1] - y) / 2), q = Math.min(back, on);
      const a = Math.hypot(x - px, y - py) || 1, b = Math.hypot(next[0] - x, next[1] - y) || 1;
      d += `L${x - ((x - px) / a) * q} ${y - ((y - py) / a) * q}Q${x} ${y} ${x + ((next[0] - x) / b) * q} ${y + ((next[1] - y) / b) * q}`;
    }
    return d;
  };
  const PLAY = ['loop', 'waves', 'loops', 'waves', 'loop', 'loops'];

  let parts = [], rides = [], ending = null, topOfLine = 0;
  const strokeTo = (path, len, k) => {
    path.style.strokeDasharray = `${len} ${len + 20}`;
    path.style.strokeDashoffset = len * (1 - k);
    path.style.visibility = k > 0.001 ? '' : 'hidden';
  };

  const build = () => {
    W = root.clientWidth; vh = innerHeight;
    const o0 = line.getBoundingClientRect();
    topOfLine = o0.top + scrollY;
    setName();
    const rtl = root.dir === 'rtl', o = line.getBoundingClientRect();
    const Y = (n) => n.getBoundingClientRect().top - o.top;
    const M = parseFloat(getComputedStyle(foot).paddingLeft);
    const flip = (x) => (rtl ? x : W - x);         // everything below is planned right to left
    const roads = [...document.querySelectorAll('.show__road')];
    const boards = roads.map((road) => {
      const pin = road.firstElementChild, track = pin.querySelector('.making__line'), p = pin.getBoundingClientRect(), t = track.getBoundingClientRect();
      const side = Math.min(28, (W - p.width) / 4);
      return { road, pin, top: Y(road), bottom: Y(road) + road.offsetHeight, h: pin.offsetHeight, w: p.width, left: (W - p.width) / 2, side,
        ty: t.top - p.top + t.height / 2, held: road.offsetHeight - pin.offsetHeight > 60, stop: parseFloat(getComputedStyle(pin).top) || 0 };
    });
    line.replaceChildren(); parts = []; rides.forEach((r) => r.svg.remove()); rides = [];
    const add = (pts, r, from, to, extra) => {
      const path = svg('path', { d: route(pts.map(([x, y, p]) => [flip(x), y, p]), r) }, line);
      parts.push({ path, len: path.getTotalLength(), from: from + topOfLine, to: Math.max(from + 120, to) + topOfLine, now: null, ...extra });
    };
    const small = W < 768, R = small ? 17 : 30, round = small ? 26 : 44;
    const endTop = Y(end), endSide = M / 2;
    /* One leg for every gap: out of the last timeline, across, down the side to the next board */
    for (let i = 0; i <= boards.length; i++) {
      const a = boards[i - 1], b = boards[i];
      const toX = b ? b.left + b.w + b.side : W - endSide, toY = b ? b.top : endTop;
      const play = { kind: PLAY[i % PLAY.length], r: R };
      const arrive = toY - vh * (b && !b.held ? 0.75 : 0.6);
      if (!a) {
        const gap = Y($('work')) + parseFloat(getComputedStyle($('work')).paddingTop) * 0.62;
        const ex = flip(exit.x), x = Math.min(Math.max(M / 2, 9), ex - 2);
        /* Free room under the name: the line signs it with a flourish before it sets off */
        const under = Y(big) + big.offsetHeight + 0, free = Y(foot) - under;
        const turn = Math.min(free * 0.5, 130), y1 = under + (free - turn) * 0.55, far = W * (small ? 0.86 : 0.7);
        const curl = Math.min(R * 1.2, turn * 0.3, (y1 - under - 14) / 2.5);     // the loops stay clear of the name
        const sign = free > 110 && curl > 9 ? [[far, y1, { kind: 'loops', r: curl }], [far, y1 + turn], [x, y1 + turn]] : [];
        /* Arabic: on from the tip of the tail, then down. English: out from the foot of the last letter to the edge */
        const drop = exit.x + (small ? 26 : 60), low = sign.length ? y1 : under + free * 0.4;
        const lead = rtl ? [[ex, exit.y], [drop, exit.y], [drop, low], ...(sign.length ? [] : [[x, low]])] : [[ex, exit.y], [x, exit.y], ...(sign.length ? [[x, y1]] : [])];
        add([...lead, ...sign, [x, gap], [toX, gap, play], [toX, toY]], round, 0, arrive, { open: true });
        const p = parts[0], goal = open.clientHeight - 36;
        let lo = 0, hi = p.len;
        for (let k = 0; k < 16; k++) { const mid = (lo + hi) / 2; if (p.path.getPointAtLength(mid).y < goal) lo = mid; else hi = mid; }
        p.lead = lo / p.len;
      } else {
        const next = b ? b.road.closest('.show').getBoundingClientRect().top - o.top : Y($('about')) + parseFloat(getComputedStyle($('about')).paddingTop);
        const out = a.left - a.side, y = a.bottom - a.h + a.ty, gap = a.bottom + (next - a.bottom) * 0.56;
        play.r = Math.min(R, (gap - a.bottom - 8) / 2.5);      // the loops stay under the stage names
        add([[a.left + 1, y], [out, y], [out, gap], [toX, gap, play], [toX, toY]], Math.min(round, a.side), a.bottom - a.h - a.stop, arrive);
      }
    }
    /* Beside each board, from its top into the start of its timeline. It is held together with the board */
    for (const b of boards) {
      const s = svg('svg', { class: 'line line--ride', 'aria-hidden': 'true' }, b.pin), W2 = b.w, f = (x) => (rtl ? x : W2 - x);
      const path = svg('path', { d: route([[f(W2 + b.side), -110], [f(W2 + b.side), b.ty], [f(W2 - 1), b.ty]], b.side) }, s);
      /* It lands on the first stage at the moment the board stops. making.js starts the idea after that */
      rides.push({ svg: s, path, len: path.getTotalLength(), from: b.top - vh * (b.held ? 0.6 : 0.75) + topOfLine, to: b.top - (b.held ? b.stop : vh * 0.48) + topOfLine, now: null });
    }
    buildEnd(rtl, endSide);
    paint();
  };

  /* ---------- the end: the visitor's app ---------- */
  const PH = { w: 300, h: 600, r: 44 };
  const pieces = [];
  const buildEnd = (rtl, side) => {
    const p = endPin.getBoundingClientRect(), b = phone.getBoundingClientRect(), k = b.width / PH.w;
    const x0 = b.left - p.left, y0 = b.top - p.top, x1 = x0 + b.width, y1 = y0 + b.height, r = PH.r * k;
    const S = rtl ? x1 : x0, F = rtl ? x0 : x1, d = rtl ? -1 : 1, sweep = rtl ? 0 : 1;
    const from = rtl ? p.width - side : side, c = Math.min(30, Math.abs(from - S) * 0.8);
    /* In from the edge, along the top, around the phone and back to where it came in */
    endLine.setAttribute('d', `M${from} -110L${from} ${y0 - c}Q${from} ${y0} ${from + d * c} ${y0}L${F - d * r} ${y0}A${r} ${r} 0 0 ${sweep} ${F} ${y0 + r}L${F} ${y1 - r}A${r} ${r} 0 0 ${sweep} ${F - d * r} ${y1}L${S + d * r} ${y1}A${r} ${r} 0 0 ${sweep} ${S} ${y1 - r}L${S} ${y0 + r}A${r} ${r} 0 0 ${sweep} ${S + d * r} ${y0}`);
    ending = { len: endLine.getTotalLength(), k, now: ending?.now ?? null };
    if (!pieces.length) {
      const P = window.PENCIL, put = (pts, a, z, cls = '') => {
        const n = svg('path', { d: pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(''), pathLength: 1, class: cls }, sketch);
        pieces.push({ n, a, z });
      };
      put(P.line(180, 24, 120, 24, 3), 0.3, 0.34);
      put(P.box(26, 196, 248, 150, 18, 5), 0.34, 0.5);
      put(P.line(262, 208, 38, 334, 7), 0.48, 0.54); put(P.line(38, 208, 262, 334, 8), 0.52, 0.58);
      put(P.box(194, 366, 80, 66, 14, 11), 0.56, 0.63); put(P.box(110, 366, 80, 66, 14, 12), 0.6, 0.67); put(P.box(26, 366, 80, 66, 14, 13), 0.64, 0.71);
      put(P.scribble(70, 448, 204, 20, 14), 0.68, 0.75); put(P.scribble(120, 474, 154, 20, 15), 0.73, 0.79);
      put(P.box(26, 518, 248, 54, 27, 16), 0.79, 0.9, 'is-red');
    }
  };
  const paintEnd = (u) => {
    /* u: -1 to 0 on the way in, 0 to 1 while it is held */
    strokeTo(endLine, ending.len, u < 0 ? 0.3 * (u + 1) : 0.3 + 0.7 * span(u, 0, 0.42));
    for (const { n, a, z } of pieces) { const v = span(u, a, z); n.style.strokeDasharray = '1 1.1'; n.style.strokeDashoffset = 1 - v; n.style.visibility = v > 0 ? '' : 'hidden'; }
    phone.style.setProperty('--write', span(u, 0.12, 0.3));
    phone.classList.toggle('is-ready', u >= 0.12);
    phone.classList.toggle('is-done', u >= 0.9);
  };

  /* ---------- following ---------- */
  let start = 0, frame = 0, before = 0;
  const goalOfEnd = () => {
    const t = end.getBoundingClientRect().top, held = end.offsetHeight - endPin.offsetHeight, stop = parseFloat(getComputedStyle(endPin).top) || 0;
    return t > stop ? -1 + span(-t, -vh * 0.6, -stop) : span(-t, -stop, -stop + held * 0.95);
  };
  const near = (p) => p.now === null || (scrollY > p.from - vh * 1.6 && scrollY < p.to + vh * 1.6);

  function paint(now = performance.now()) {
    frame = 0;
    if (!parts.length) return;
    const dt = Math.min(50, now - before || 16), follow = 1 - Math.exp(-dt / 140);
    before = now;
    let moving = false, tip = null;
    const step = (p, goal) => {
      const v = p.now === null || Math.abs(goal - p.now) < 0.0006 ? goal : p.now + (goal - p.now) * follow;
      if (v !== goal) moving = true;
      return v;
    };
    if (opened >= 0.62 && !born) glance();
    if (opened < 1) { start ||= now; opened = clamp((now - start) / 3000); moving = true; }
    /* First the dot, then the name, then the line sets off */
    const name = ease(span(opened, 0.08, 0.55)), away = ease(span(opened, 0.53, 1));
    const pen = opened < 1 || !parts.painted ? writeName(name) : null;
    parts.painted = opened >= 1;
    for (const p of parts) {
      if (!near(p)) continue;
      let goal = calm.matches ? 1 : span(scrollY, p.from, p.to);
      if (p.open && !calm.matches) goal = p.lead * away + (1 - p.lead * away) * goal;
      const v = p.open && opened < 1 ? goal : step(p, goal);
      if (v !== p.now) { p.now = v; strokeTo(p.path, p.len, v); }
      if (v > 0 && v < 1) tip = p;
    }
    for (const p of rides) {
      if (!near(p)) continue;
      const v = step(p, calm.matches ? 1 : span(scrollY, p.from, p.to));
      if (v !== p.now) { p.now = v; strokeTo(p.path, p.len, v); }
    }
    const e = step(ending, calm.matches ? 1 : short() ? shortEnd() : goalOfEnd());
    if (e !== ending.now) { ending.now = e; paintEnd(e); }

    /* The dot at the tip, carrying the idea while it crosses the page */
    let at = null;
    if (name < 1 && !calm.matches) at = { x: pen[0], y: pen[1] };
    else if (tip) at = tip.path.getPointAtLength(tip.len * tip.now);
    dot.style.visibility = at ? 'visible' : 'hidden';
    if (at) {
      dot.style.transform = `translate(${at.x}px,${at.y}px)`;
      const w = tag.offsetWidth, x = clamp(at.x - w / 2, 12, W - w - 12);
      tag.style.transform = `translate(${x - at.x}px,${-14 - tag.offsetHeight}px)`;
      const inside = at.x > W * 0.1 && at.x < W * 0.9;
      tag.style.opacity = idea.trim() && opened >= 1 && inside && at.y > open.clientHeight ? 1 : 0;
    }
    dot.classList.toggle('is-waiting', opened >= 1 && scrollY < 8);
    if (moving) wake(); else before = 0;
  }
  const short = () => end.offsetHeight - endPin.offsetHeight < 60;
  const shortEnd = () => { const t = phone.getBoundingClientRect(); return -1 + 2 * span(-t.top, -vh * 0.9, -Math.max(64, vh * 0.98 - t.height)); };
  function wake() { frame ||= requestAnimationFrame(paint); }

  const again = () => { parts.painted = false; showIdea(); build(); };
  const begin = () => {
    if (scrollY > innerHeight * 0.5) opened = 1;     // came back to the middle of the page: no opening to sit through
    again();
    root.classList.add('is-drawn');
    addEventListener('scroll', wake, { passive: true });
    let size = '';
    new ResizeObserver(() => {
      const now = `${root.clientWidth} ${main.offsetHeight} ${open.clientHeight}`;
      if (now !== size) { size = now; build(); }
    }).observe(main);
    /* The last heading changes with the idea, which can move the phone: the line follows it */
    let spot = '';
    const moved = new ResizeObserver(() => {
      const now = [phone.offsetLeft, phone.offsetTop, phone.offsetWidth, phone.offsetHeight].join();
      if (now !== spot) { spot = now; buildEnd(root.dir === 'rtl', parseFloat(getComputedStyle(foot).paddingLeft) / 2); if (ending.now !== null) paintEnd(ending.now); }
    });
    moved.observe(phone); moved.observe(document.querySelector('.end__text'));
    addEventListener('site:language', again);
    calm.addEventListener('change', () => { opened = 1; build(); });
    wake();
  };
  Promise.all(['100px "Thmanyah Serif"', '500 28px "Thmanyah Sans"'].map((f) => document.fonts.load(f, 'مM'))).then(begin, begin);
})();
