/* Monchef · intros animadas (canvas, deterministas por tiempo: se usan en la web y para exportar MP4) */
(function () {
  const D = window.MCD, L = D.logos.principal, P = D.pattern;
  const C = { rojo: '#CE294A', vino: '#4D272D', verde: '#B9D096', arroz: '#DAAF7B', cacao: '#1C060A', crema: '#F8EFE5', blanco: '#FFFFFF' };
  const BGS = {
    verde: { bg: C.verde, l: C.rojo, b: C.vino, g: C.arroz, rain: [C.crema, C.arroz], pm: C.rojo, pc: C.crema },
    rojo: { bg: C.rojo, l: C.blanco, b: C.blanco, g: C.blanco, rain: [C.blanco, C.arroz], pm: C.blanco, pc: C.verde },
    crema: { bg: C.crema, l: C.rojo, b: C.vino, g: C.arroz, rain: [C.arroz, C.verde], pm: C.rojo, pc: C.verde },
  };
  const LIST = [
    { id: 'salteado', name: 'Salteado', desc: 'Las letras saltan del bowl como en un wok y caen en su sitio.' },
    { id: 'lluvia', name: 'Lluvia de arroz', desc: 'Llueve arroz, el bowl lo atrapa y la marca se sirve.' },
    { id: 'patron', name: 'Del patrón a la marca', desc: 'El patrón se desliza y un bowl lo recoge hasta dejar el logo.' },
  ];
  const DUR = 5;
  const path = {};
  const P2 = (d) => path[d] || (path[d] = new Path2D(d));
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const seg = (t, a, b) => cl((t - a) / (b - a));
  const eo3 = (x) => 1 - (1 - x) ** 3;
  const eio = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  const back = (x, s = 1.70158) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;
  const spring = (x) => (x <= 0 ? 0 : 1 - Math.exp(-7 * x) * Math.cos(15 * x));
  const lerp = (a, b, k) => a + (b - a) * k;
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  const parts = L.parts.map((p, i) => ({ ...p, i, cx: (p.b[0] + p.b[2]) / 2, cy: (p.b[1] + p.b[3]) / 2 }));
  const letters = parts.filter((p) => p.r === 'l'), bowl = parts.find((p) => p.r === 'b'), grains = parts.filter((p) => p.r === 'g');

  function drawPart(ctx, p, col, tx = 0, ty = 0, rot = 0, sx = 1, sy = 1, a = 1) {
    if (a <= 0 || sx <= 0 || sy <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.translate(p.cx + tx, p.cy + ty); ctx.rotate(rot); ctx.scale(sx, sy); ctx.translate(-p.cx, -p.cy);
    ctx.fillStyle = col; ctx.fill(P2(p.d), p.eo ? 'evenodd' : 'nonzero'); ctx.restore();
  }
  function frameLogo(ctx, W, H) {
    const s = Math.min((W * (W > H ? 0.46 : 0.74)) / L.w, (H * 0.42) / L.h);
    ctx.translate(W / 2 - (L.w * s) / 2, H / 2 - (L.h * s) / 2 - H * 0.01); ctx.scale(s, s); return s;
  }
  function grainShape(ctx, x, y, r, len, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(0, 0, len, len * 0.36, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function shadow(ctx, k, col) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = 0.16 * k; ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(bowl.cx, bowl.b[3] + 16, (bowl.b[2] - bowl.b[0]) * 0.42 * k, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  /* ---------- 1 · Salteado ---------- */
  function salteado(ctx, W, H, t, S) {
    frameLogo(ctx, W, H);
    const bt = seg(t, 0.05, 0.75), by = (1 - back(bt, 1.4)) * (H * 0.9);
    const thump = t > 2.45 ? Math.exp(-6 * (t - 2.45)) * Math.sin(18 * (t - 2.45)) * 0.035 : 0;
    shadow(ctx, eo3(bt), C.cacao);
    const ox = bowl.cx, oy = bowl.b[1] + 8;
    letters.forEach((p, i) => {
      const t0 = 0.62 + i * 0.13, k = seg(t, t0, t0 + 0.78);
      if (k <= 0) return;
      const e = eio(k), dir = i % 2 ? 1 : -1;
      const x = lerp(ox, p.cx, e) - p.cx, y = lerp(oy, p.cy, e) - p.cy - Math.sin(Math.PI * e) * (190 + (i % 3) * 40);
      const land = t - (t0 + 0.78), sq = land > 0 ? Math.exp(-8 * land) * Math.sin(20 * land) * 0.16 : 0;
      drawPart(ctx, p, S.l, x, y + sq * 20, (1 - e) * dir * Math.PI * 2.2, lerp(0.35, 1, e) * (1 + sq * 0.5), lerp(0.35, 1, e) * (1 - sq), 1);
    });
    grains.forEach((p, i) => {
      const t0 = 1.85 + i * 0.07, k = seg(t, t0, t0 + 0.5);
      if (k <= 0) return;
      const e = eo3(k);
      drawPart(ctx, p, S.g, lerp(ox, p.cx, e) - p.cx, lerp(oy, p.cy, e) - p.cy - Math.sin(Math.PI * e) * 60, (1 - e) * 4, e, e, 1);
    });
    drawPart(ctx, bowl, S.b, 0, by, (1 - bt) * 0.25, 1 + thump, 1 - thump, 1);
  }

  /* ---------- 2 · Lluvia de arroz ---------- */
  const RAIN = (() => { const r = rng(7); return Array.from({ length: 110 }, () => ({ x: r(), d: r() * 1.6, v: 0.7 + r() * 0.6, rot: r() * 6, spin: (r() - 0.5) * 8, s: 0.6 + r() * 0.9, c: r() > 0.5 ? 1 : 0 })); })();
  function lluvia(ctx, W, H, t, S) {
    ctx.save();
    RAIN.forEach((g) => {
      const tt = t - g.d; if (tt <= 0) return;
      const y = -40 + tt * tt * H * 0.55 * g.v + tt * H * 0.15;
      if (y > H + 40) return;
      grainShape(ctx, g.x * W, y, g.rot + g.spin * tt, 11 * g.s * (W / 1920 + H / 1920), S.rain[g.c]);
    });
    ctx.restore();
    frameLogo(ctx, W, H);
    const bt = seg(t, 0.35, 1.15);
    shadow(ctx, eo3(bt), C.cacao);
    letters.forEach((p, i) => {
      const t0 = 1.15 + i * 0.1, k = seg(t, t0, t0 + 0.42);
      if (k <= 0) return;
      const fall = (1 - k * k) * -620, b = t - (t0 + 0.42), bo = b > 0 ? -Math.abs(Math.sin(b * 14)) * Math.exp(-6 * b) * 26 : 0;
      drawPart(ctx, p, S.l, 0, fall + bo, 0, 1, 1, 1);
    });
    grains.forEach((p, i) => {
      const t0 = 1.95 + i * 0.09, k = seg(t, t0, t0 + 0.55);
      if (k <= 0) return;
      drawPart(ctx, p, S.g, 0, (1 - eo3(k)) * -520, (1 - k) * 5, 1, 1, 1);
    });
    drawPart(ctx, bowl, S.b, 0, (1 - back(bt, 1.6)) * H * 0.85, 0, 1, 1, 1);
  }

  /* ---------- 3 · Del patrón a la marca ---------- */
  const G = P.grid, TW = G.colW * 2, TH = G.rowH * 2;
  function motif(ctx, k, x, y, col) {
    const m = P[k]; ctx.save(); ctx.translate(x + m.x, y + m.y); ctx.fillStyle = col;
    m.parts.forEach((p) => ctx.fill(P2(p.d), p.eo ? 'evenodd' : 'nonzero')); ctx.restore();
  }
  function patternFill(ctx, W, H, s, ox, oy, S) {
    ctx.save(); ctx.scale(s, s);
    const w = W / s, h = H / s, sx = ((ox % TW) + TW) % TW, sy = ((oy % TH) + TH) % TH;
    for (let r = -2; r * G.rowH < h + TH; r++) {
      const odd = ((r % 2) + 2) % 2, base = Math.floor(r / 2) * TH + (odd ? G.row1 : 0) - sy;
      for (let c = -2; c * G.colW < w + TW; c++) {
        const x = c * G.colW + (odd ? G.rowOffX : 0) - sx;
        motif(ctx, ((c + r) % 2 + 2) % 2 === 0 ? 'B' : 'A', x, base, S.pm);
        motif(ctx, 'C', c * G.colW + (odd ? G.c1x : G.cx) - sx, base + G.cy, S.pc);
      }
    }
    ctx.restore();
  }
  function patron(ctx, W, H, t, S) {
    const s = (Math.max(W, H) / 1920) * lerp(0.62, 0.5, eio(seg(t, 0, 2.4)));
    const pan = eio(seg(t, 0, 2.6));
    patternFill(ctx, W, H, s, pan * 900, pan * 380, S);
    const k = seg(t, 1.2, 2.3), e = eio(k);
    if (k > 0) {
      const bh = bowl.b[3] - bowl.b[1], sc = (e * Math.hypot(W, H) * 1.5) / bh;
      ctx.save(); ctx.translate(W / 2, H * 0.42); ctx.scale(sc, sc); ctx.translate(-bowl.cx, -bowl.b[1]);
      ctx.fillStyle = S.bg; ctx.fill(P2(bowl.d)); ctx.restore();
      const f = seg(t, 1.75, 2.3);
      if (f > 0) { ctx.save(); ctx.globalAlpha = eio(f); ctx.fillStyle = S.bg; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    }
    ctx.save(); frameLogo(ctx, W, H);
    const lk = seg(t, 2.05, 2.85);
    if (lk > 0) {
      shadow(ctx, lk, C.cacao);
      const sc = back(lk, 2);
      ctx.translate(L.w / 2, L.h / 2); ctx.scale(sc, sc); ctx.translate(-L.w / 2, -L.h / 2);
      drawPart(ctx, bowl, S.b);
      letters.forEach((p, i) => { const q = seg(t, 2.1 + i * 0.06, 2.6 + i * 0.06); drawPart(ctx, p, S.l, 0, (1 - back(q, 2.2)) * 70, 0, 1, 1, q > 0 ? 1 : 0); });
      grains.forEach((p, i) => { const q = seg(t, 2.6 + i * 0.05, 2.95 + i * 0.05); drawPart(ctx, p, S.g, 0, 0, 0, q, q, q > 0 ? 1 : 0); });
    }
    ctx.restore();
  }

  const FN = { salteado, lluvia, patron };
  function draw(ctx, W, H, t, id, bgKey) {
    const S = BGS[bgKey] || BGS.verde;
    ctx.save(); ctx.fillStyle = S.bg; ctx.fillRect(0, 0, W, H);
    FN[id](ctx, W, H, Math.min(t, DUR), S); ctx.restore();
  }
  window.MCIntros = { LIST, BGS, DUR, draw };
})();
