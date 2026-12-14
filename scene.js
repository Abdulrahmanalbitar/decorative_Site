/* Decorative room scene: one-point perspective majlis drawn from code.
   mode 'ink'  = architect's line drawing with dimensions
   mode 'render' = lit, coloured interior in a chosen finish palette */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const VB = { w: 1600, h: 1000 };
  const BW = { x0: 420, x1: 1180, y0: 260, y1: 720 };
  const F = (u, t) => { const xl = 420 * t, xr = 1600 - 420 * t; return [xl + (xr - xl) * u, 1000 - 280 * t]; };
  const L = (t, v) => { const top = 260 * t, bot = 1000 - 280 * t; return [420 * t, top + (bot - top) * v]; };
  const R = (t, v) => { const top = 260 * t, bot = 1000 - 280 * t; return [1600 - 420 * t, top + (bot - top) * v]; };
  const pxm = t => 128 * (1600 - 840 * t) / 760;
  const up = (p, m, t) => [p[0], p[1] - m * pxm(t)];
  const pts = a => a.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');

  const PALETTES = {
    najdi: { wall: '#D8C3A2', wallTop: '#EBDCC2', side: '#C7AF8C', ceil: '#E4D5BC', floor: '#CDB894', floorFar: '#B9A27D', vein: 'rgba(110,84,52,.18)', sofa: '#EFE6D6', sofaShade: '#D2C4AD', cushion: '#B5835E', wood: '#5E412B', woodTop: '#7A5638', top: '#E9DFCF', rug: '#8E5A40', rugIn: '#A9724F', niche: '#FFD8A1', art: '#6F4A33', glow: '#FFCF8A', metal: '#B8935A', night: 0 },
    classic: { wall: '#E6E2DB', wallTop: '#F4F1EC', side: '#D5D0C8', ceil: '#F1EEE9', floor: '#ECE9E4', floorFar: '#D9D5CF', vein: 'rgba(90,95,105,.16)', sofa: '#20304A', sofaShade: '#16233A', cushion: '#C4A56A', wood: '#25272B', woodTop: '#34373D', top: '#F4F2EF', rug: '#3A4660', rugIn: '#4A577A', niche: '#FFE4B8', art: '#2E3B55', glow: '#FFE0AA', metal: '#C4A56A', night: 0 },
    minimal: { wall: '#E7DFD3', wallTop: '#F2ECE3', side: '#D9CFC0', ceil: '#EFE9E0', floor: '#B98F66', floorFar: '#A47C55', vein: 'rgba(70,45,20,.20)', sofa: '#D6CBBB', sofaShade: '#BFB2A0', cushion: '#9E8A72', wood: '#8B6A4C', woodTop: '#A07D5C', top: '#EAE3D8', rug: '#DCD3C4', rugIn: '#E6DFD3', niche: '#FFE6C2', art: '#A89580', glow: '#FFE3B8', metal: '#9A8264', night: 0 },
    hotel: { wall: '#3B342E', wallTop: '#5A4C3E', side: '#2E2824', ceil: '#2A2521', floor: '#2C2926', floorFar: '#221F1C', vein: 'rgba(230,210,180,.10)', sofa: '#6B5544', sofaShade: '#55433A', cushion: '#B8935A', wood: '#191614', woodTop: '#2A2420', top: '#D9CFC0', rug: '#4A3B30', rugIn: '#56463A', niche: '#FFC46E', art: '#8C6A3F', glow: '#FFC064', metal: '#C9A061', night: 1 }
  };

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // realistic concept renders (AI-generated, shown with the illustrative badge)
  const PHOTOS = { hero: 'hero', najdi: 'najdi', classic: 'classic', minimal: 'minimal', hotel: 'hotel', raw: 'raw' };

  function build(svg, mode, palKey, opts) {
    opts = opts || {};
    const P = PALETTES[palKey] || PALETTES.najdi;
    const ink = mode === 'ink';
    const id = 'r' + Math.random().toString(36).slice(2, 7);
    svg.setAttribute('viewBox', `0 0 ${VB.w} ${VB.h}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    if (ink && opts.inkImg) {
      el('image', { href: 'assets/img/' + opts.inkImg, x: 0, y: 0, width: VB.w, height: VB.h, preserveAspectRatio: 'xMidYMid slice', class: 'photo' }, svg);
      return [];
    }
    const ph = !ink && PHOTOS[opts.photo || palKey];
    if (ph) {
      const big = svg.getBoundingClientRect().width > 700 || opts.big;
      el('image', { href: 'assets/img/' + ph + '-' + (big ? 2000 : 1000) + '.jpg', x: 0, y: 0, width: VB.w, height: VB.h, preserveAspectRatio: 'xMidYMid slice', class: 'photo' }, svg);
      return [];
    }
    const defs = el('defs', {}, svg);
    const g = el('g', { class: ink ? 'ink' : 'render' }, svg);
    const lines = [];

    const lin = (gid, x1, y1, x2, y2, stops) => {
      const lg = el('linearGradient', { id: id + gid, x1, y1, x2, y2 }, defs);
      stops.forEach(s => el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, lg));
      return `url(#${id + gid})`;
    };
    const rad = (gid, cx, cy, r, stops) => {
      const rg = el('radialGradient', { id: id + gid, cx, cy, r, gradientUnits: 'userSpaceOnUse' }, defs);
      stops.forEach(s => el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] == null ? 1 : s[2] }, rg));
      return `url(#${id + gid})`;
    };

    // shape helper: in ink mode -> stroke only, in render mode -> fill
    const poly = (p, fill, o) => {
      o = o || {};
      if (ink) { if (o.noInk) return null; const e = el('polygon', { points: pts(p), fill: 'none', class: 'ln' + (o.fine ? ' fine' : ''), pathLength: 1 }, g); lines.push(e); return e; }
      if (o.inkOnly) return null;
      return el('polygon', { points: pts(p), fill, ...(o.attrs || {}) }, g);
    };
    const path = (d, fill, o) => {
      o = o || {};
      if (ink) { if (o.noInk) return null; const e = el('path', { d, fill: 'none', class: 'ln' + (o.fine ? ' fine' : ''), pathLength: 1 }, g); lines.push(e); return e; }
      if (o.inkOnly) return null;
      return el('path', { d, fill, ...(o.attrs || {}) }, g);
    };
    const line = (a, b, stroke, w, o) => {
      o = o || {};
      if (ink) { if (o.noInk) return; const e = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'ln fine', pathLength: 1 }, g); lines.push(e); return; }
      if (o.inkOnly) return;
      el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke, 'stroke-width': w }, g);
    };

    // ---------- shell ----------
    const wallFill = lin('w', 0, 0, 0, 1, [[0, P.wallTop], [0.35, P.wall], [1, P.wall]]);
    const leftFill = lin('l', 0, 0, 1, 0, [[0, P.side], [1, P.wall]]);
    const rightFill = lin('rw', 1, 0, 0, 0, [[0, P.side], [1, P.wall]]);
    const floorFill = lin('f', 0, 1, 0, 0, [[0, P.floor], [1, P.floorFar]]);
    poly([[0, 0], [1600, 0], [1180, 260], [420, 260]], P.ceil);
    poly([[0, 0], [420, 260], [420, 720], [0, 1000]], leftFill);
    poly([[1600, 0], [1180, 260], [1180, 720], [1600, 1000]], rightFill);
    poly([[420, 260], [1180, 260], [1180, 720], [420, 720]], wallFill);
    poly([[0, 1000], [420, 720], [1180, 720], [1600, 1000]], floorFill);

    // ceiling cove (recessed light trough)
    const cove = [F(0.1, 0.62).map((v, i) => i ? 260 * 0.62 * 0.55 : v)];
    const c1 = [[150, 60], [1450, 60], [1120, 225], [480, 225]];
    poly(c1, P.ceil, { attrs: { opacity: 0.0 } });
    if (!ink) {
      const cg = lin('cg', 0, 0, 0, 1, [[0, P.glow, P.night ? 0.55 : 0.35], [1, P.glow, 0]]);
      el('polygon', { points: pts([[420, 260], [1180, 260], [1180, 360], [420, 360]]), fill: cg }, g);
      el('polygon', { points: pts([[150, 60], [1450, 60], [1120, 225], [480, 225]]), fill: 'none', stroke: P.glow, 'stroke-opacity': P.night ? 0.8 : 0.45, 'stroke-width': 3 }, g);
    } else {
      poly([[150, 60], [1450, 60], [1120, 225], [480, 225]], 'none', { fine: true });
    }

    // floor marble grid
    for (let i = 1; i < 10; i++) line(F(i / 10, 0), F(i / 10, 1), P.vein, 1.2);
    [0.16, 0.34, 0.5, 0.64, 0.76, 0.86, 0.94].forEach(t => line(F(0, t), F(1, t), P.vein, 1.2));

    // back wall fluted panels
    for (let x = 440; x <= 690; x += 13) line([x, 285], [x, 606], ink ? '' : 'rgba(0,0,0,.07)', 1.4, { noInk: x % 26 !== 440 % 26 });
    for (let x = 910; x <= 1160; x += 13) line([x, 285], [x, 606], ink ? '' : 'rgba(0,0,0,.07)', 1.4, { noInk: x % 26 !== 910 % 26 });

    // arched niche with backlight
    const nicheD = 'M 712 606 V 430 A 88 88 0 0 1 888 430 V 606 Z';
    const nf = rad('n', 800, 470, 260, [[0, P.niche, 1], [0.55, P.niche, 0.55], [1, P.wall, 0.2]]);
    path(nicheD, nf);
    if (!ink) path('M 712 606 V 430 A 88 88 0 0 1 888 430 V 606 Z', 'none', { attrs: { stroke: 'rgba(0,0,0,.12)', 'stroke-width': 3 } });
    // vase in niche
    path('M 784 606 C 772 590 770 566 786 552 C 790 546 790 538 788 532 L 812 532 C 810 538 810 546 814 552 C 830 566 828 590 816 606 Z', P.art);
    path('M 800 532 C 796 500 786 476 770 458 M 800 532 C 806 498 820 474 838 462', 'none', { attrs: { stroke: P.art, 'stroke-width': 2.4, fill: 'none' } });

    // left wall art + sconces
    const art = [L(0.42, 0.2), L(0.7, 0.2), L(0.7, 0.5), L(0.42, 0.5)];
    poly(art, P.metal);
    const artIn = [L(0.44, 0.235), L(0.68, 0.235), L(0.68, 0.465), L(0.44, 0.465)];
    poly(artIn, lin('a', 0, 0, 1, 1, [[0, P.art], [1, P.cushion]]));
    // right wall window
    const win = [R(0.2, 0.12), R(0.62, 0.12), R(0.62, 0.84), R(0.2, 0.84)];
    poly(win, lin('win', 0, 0, 0, 1, [[0, P.night ? '#1B2432' : '#F7F3EA'], [1, P.night ? '#2A3445' : '#EAE3D6']]));
    [0.34, 0.48].forEach(t => line(R(t, 0.12), R(t, 0.84), P.night ? '#111' : 'rgba(80,70,60,.35)', 3));
    // sheer curtain
    const cur = [R(0.13, 0.06), R(0.27, 0.06), R(0.27, 0.9), R(0.13, 0.9)];
    poly(cur, P.night ? 'rgba(200,180,150,.25)' : 'rgba(255,255,255,.55)');
    if (!ink && !P.night) {
      const beam = lin('b', 1, 0, 0, 1, [[0, '#FFF6E3', 0.55], [1, '#FFF6E3', 0]]);
      el('polygon', { points: pts([F(0.98, 0.2), F(0.98, 0.62), F(0.55, 0.66), F(0.45, 0.24)]), fill: beam }, g);
    }

    // rug
    poly([F(0.16, 0.28), F(0.84, 0.28), F(0.84, 0.86), F(0.16, 0.86)], P.rug);
    poly([F(0.2, 0.33), F(0.8, 0.33), F(0.8, 0.82), F(0.2, 0.82)], P.rugIn, { fine: true });

    if (!ink) {
      const fl = el('filter', { id: id + 'blur', x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
      el('feGaussianBlur', { stdDeviation: 14 }, fl);
      const sh = (p, o) => el('polygon', { points: pts(p), fill: '#000', opacity: o, filter: `url(#${id}blur)` }, g);
      sh([F(0.05, 0.86), F(0.95, 0.86), F(0.95, 1), F(0.05, 1)], P.night ? 0.5 : 0.22);
      sh([F(0.02, 0.3), F(0.18, 0.3), F(0.18, 0.9), F(0.02, 0.9)], P.night ? 0.5 : 0.2);
      sh([F(0.82, 0.3), F(0.98, 0.3), F(0.98, 0.9), F(0.82, 0.9)], P.night ? 0.5 : 0.2);
      sh([F(0.34, 0.47), F(0.66, 0.47), F(0.66, 0.7), F(0.34, 0.7)], P.night ? 0.45 : 0.18);
    }
    // back sofa (U-shaped majlis, back run)
    const bt = 0.9, bu0 = 0.06, bu1 = 0.94;
    const bfl = F(bu0, bt), bfr = F(bu1, bt), bwl = F(bu0, 1), bwr = F(bu1, 1);
    poly([up(bwl, 0.85, 1), up(bwr, 0.85, 1), up(bwr, 0.42, 1), up(bwl, 0.42, 1)], P.sofaShade); // backrest
    // back cushions
    for (let i = 0; i < 6; i++) {
      const a = bu0 + 0.02 + i * (bu1 - bu0 - 0.04) / 6, b = a + (bu1 - bu0 - 0.04) / 6 - 0.008;
      const p1 = up(F(a, 0.985), 0.8, 0.985), p2 = up(F(b, 0.985), 0.8, 0.985), p3 = up(F(b, 0.975), 0.44, 0.975), p4 = up(F(a, 0.975), 0.44, 0.975);
      path(`M ${p4[0]} ${p4[1]} L ${p1[0]} ${p1[1] + 6} Q ${p1[0]} ${p1[1]} ${p1[0] + 6} ${p1[1]} L ${p2[0] - 6} ${p2[1]} Q ${p2[0]} ${p2[1]} ${p2[0]} ${p2[1] + 6} L ${p3[0]} ${p3[1]} Z`, i % 3 === 1 ? P.cushion : P.sofa, { fine: true });
    }
    poly([up(bwl, 0.42, 1), up(bwr, 0.42, 1), up(bfr, 0.42, bt), up(bfl, 0.42, bt)], P.sofa); // seat top
    poly([up(bfl, 0.42, bt), up(bfr, 0.42, bt), bfr, bfl], P.sofaShade); // front face

    // side sofas
    function side(u0, u1, leftSide) {
      const t0 = 0.34, t1 = 0.88, ub = u0 + (leftSide ? 0.032 : -0.032);
      const W0 = F(u0, t0), W1 = F(u0, t1), B0 = F(ub, t0), B1 = F(ub, t1), I0 = F(u1, t0), I1 = F(u1, t1);
      // backrest block (against the wall)
      poly([up(W0, 0.86, t0), up(W1, 0.86, t1), up(B1, 0.86, t1), up(B0, 0.86, t0)], P.sofa, { fine: true });
      poly([up(B0, 0.86, t0), up(B1, 0.86, t1), up(B1, 0.42, t1), up(B0, 0.42, t0)], P.sofaShade);
      // seat block
      poly([up(B0, 0.42, t0), up(B1, 0.42, t1), up(I1, 0.42, t1), up(I0, 0.42, t0)], P.sofa);
      poly([up(I0, 0.42, t0), up(I1, 0.42, t1), I1, I0], lin(leftSide ? 'sl' : 'sr', 0, 0, 1, 0, [[0, P.sofaShade], [1, P.sofa]]));
      // end faces toward the viewer
      poly([W0, I0, up(I0, 0.42, t0), up(B0, 0.42, t0), up(B0, 0.86, t0), up(W0, 0.86, t0)], P.sofaShade);
    }
    side(0.035, 0.15, true);
    side(0.965, 0.85, false);

    // coffee table
    const ct0 = 0.5, ct1 = 0.68, cu0 = 0.36, cu1 = 0.64;
    const tA = F(cu0, ct0), tB = F(cu1, ct0), tC = F(cu1, ct1), tD = F(cu0, ct1);
    poly([up(tA, 0.36, ct0), up(tB, 0.36, ct0), F(cu1 - 0.03, ct0 + 0.02), F(cu0 + 0.03, ct0 + 0.02)], P.wood);
    poly([up(tA, 0.4, ct0), up(tB, 0.4, ct0), up(tC, 0.4, ct1), up(tD, 0.4, ct1)], P.top);
    poly([up(tA, 0.4, ct0), up(tB, 0.4, ct0), up(tB, 0.36, ct0), up(tA, 0.36, ct0)], P.woodTop);
    // tray + objects on table
    const m = up(F(0.5, 0.6), 0.4, 0.6);
    path(`M ${m[0] - 46} ${m[1]} a 46 9 0 1 0 92 0 a 46 9 0 1 0 -92 0`, P.metal);
    path(`M ${m[0] - 8} ${m[1] - 2} l 4 -30 l 8 0 l 4 30 Z`, P.art);

    // pendants
    [[0.42, 0.6], [0.5, 0.62], [0.58, 0.6]].forEach(([u, t], i) => {
      const top = [F(u, t)[0], 260 * t * 0.9];
      const drop = 318 + i % 2 * 26;
      line(top, [top[0], drop], P.night ? '#8C7A62' : '#6B5E50', 1.6);
      if (!ink) el('circle', { cx: top[0], cy: drop + 16, r: 90, fill: rad('pg' + i, top[0], drop + 16, 90, [[0, P.glow, P.night ? 0.55 : 0.35], [1, P.glow, 0]]) }, g);
      path(`M ${top[0] - 16} ${drop + 16} a 16 16 0 1 0 32 0 a 16 16 0 1 0 -32 0`, P.niche, { attrs: { opacity: 0.95 } });
    });

    // sconces
    [L(0.36, 0.33), L(0.76, 0.33)].forEach(([x, y], i) => {
      if (!ink) el('ellipse', { cx: x, cy: y + 10, rx: 50, ry: 110, fill: rad('sc' + i, x, y + 10, 110, [[0, P.glow, P.night ? 0.6 : 0.3], [1, P.glow, 0]]) }, g);
      path(`M ${x - 7} ${y - 16} h 14 v 32 h -14 Z`, P.metal);
    });

    // ambient vignette for depth
    if (!ink) {
      el('rect', { x: 0, y: 0, width: 1600, height: 1000, fill: rad('v', 800, 560, 1000, [[0, '#000', 0], [0.7, '#000', 0.08], [1, '#000', P.night ? 0.55 : 0.32]]) }, g);
    }

    // ---------- ink annotations ----------
    if (ink) {
      const ann = el('g', { class: 'ann' }, svg);
      const dim = (a, b, label, off, vertical) => {
        const lnA = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'dim', pathLength: 1 }, ann); lines.push(lnA);
        [a, b].forEach(p => el('line', vertical ? { x1: p[0] - 8, y1: p[1], x2: p[0] + 8, y2: p[1], class: 'dim' } : { x1: p[0], y1: p[1] - 8, x2: p[0], y2: p[1] + 8, class: 'dim' }, ann));
        const tx = el('text', { x: (a[0] + b[0]) / 2 + (vertical ? off : 0), y: (a[1] + b[1]) / 2 + (vertical ? 4 : off), class: 'dimt', 'text-anchor': 'middle' }, ann);
        tx.textContent = label;
      };
      const lab = opts.labels || {};
      dim([420, 240], [1180, 240], lab.width || '6.20 m', -12);
      dim([1205, 260], [1205, 720], lab.height || '3.60 m', 46, true);
      dim([712, 640], [888, 640], lab.niche || '1.40 m', 22);
      const note = el('text', { x: 440, y: 950, class: 'notet' }, ann); note.textContent = lab.note || 'MAJLIS — 1:50';
      const lv = el('text', { x: 1250, y: 735, class: 'dimt' }, ann); lv.textContent = '± 0.00';
      // north arrow / centre mark
      el('circle', { cx: 800, cy: 520, r: 5, class: 'dim' }, ann);
    }
    return lines;
  }

  window.DecoScene = { build, PALETTES };
})();
