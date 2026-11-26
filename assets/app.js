/* Monchef · manual de marca interactivo */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const D = window.MCD, RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(hover:hover) and (pointer:fine)').matches;
const C = { rojo: '#CE294A', vino: '#4D272D', verde: '#B9D096', arroz: '#DAAF7B', cacao: '#1C060A', crema: '#F8EFE5', blanco: '#FFFFFF', rosa: '#FCF4F6' };
const mono = (c) => ({ l: c, b: c, g: c });
const SC = { color: { l: C.rojo, b: C.vino, g: C.arroz }, blanco: mono(C.blanco), rojo: mono(C.rojo), vino: mono(C.vino), cacao: mono(C.cacao) };
const SCN = { color: 'Color', blanco: 'Blanco', rojo: 'Rojo', vino: 'Vino', cacao: 'Cacao' };
const SWC = { color: `linear-gradient(135deg,${C.rojo} 50%,${C.vino} 50%)`, blanco: '#fff', rojo: C.rojo, vino: C.vino, cacao: C.cacao };
const SIZES = /*SIZES*/{"logos": 7241555, "intros": 9756893, "completo": 17940248};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function logo(key, sc = 'color', attr = '') {
  const g = D.logos[key], s = typeof sc === 'string' ? SC[sc] : sc;
  return `<svg viewBox="0 0 ${g.w} ${g.h}" ${attr} aria-hidden="true" focusable="false">${g.parts.map((p, i) =>
    `<path class="pt ${p.r}" data-i="${i}" d="${p.d}" fill="${s[p.r]}"${p.eo ? ' fill-rule="evenodd"' : ''}/>`).join('')}</svg>`;
}
const bbox = (key, r) => { const ps = D.logos[key].parts.filter((p) => p.r === r); return [Math.min(...ps.map((p) => p.b[0])), Math.min(...ps.map((p) => p.b[1])), Math.max(...ps.map((p) => p.b[2])), Math.max(...ps.map((p) => p.b[3]))]; };
$$('[data-logo-k]').forEach((el) => (el.innerHTML = logo(el.dataset.logoK, el.dataset.logoS || 'color')));
$('#tgLogo').innerHTML = `<svg viewBox="0 0 ${D.tg.w} ${D.tg.h}" aria-hidden="true">${D.tg.parts.map((p) => `<path d="${p.d}" fill="${C.vino}"/>`).join('')}</svg>`;

/* ---------- contraste ---------- */
const lum = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const fmt = (n) => n.toFixed(1).replace('.', ',');

/* ---------- toast + descargas ---------- */
const toastEl = $('#toast'); let tT;
function toast(msg) { $('span', toastEl).textContent = msg; toastEl.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => toastEl.classList.remove('on'), 2400); }
let DLP = null;
if (window.claude && typeof window.claude.use === 'function') DLP = window.claude.use('downloads').catch(() => null);
const REMAP = /*REMAP*/{};
async function download(url, name) {
  name = name || url.split('/').pop(); url = REMAP[url] || url;
  try {
    const dl = DLP ? await DLP : null;
    toast('Preparando ' + name + '…');
    const r = await fetch(url); if (!r.ok) throw new Error('fetch');
    const blob = await r.blob();
    if (dl) {
      try { await dl.save({ filename: name, data: blob }); toast('Listo: ' + name); }
      catch (e) { toast(e && e.code === 'declined' ? 'Descarga cancelada' : e && e.code === 'host_unavailable' ? 'Abre el manual en un navegador para descargar' : 'No se pudo descargar aquí'); }
      return;
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Descargando ' + name);
  } catch (e) { toast('No se pudo preparar el archivo'); }
}
async function copy(text, label) {
  try { await navigator.clipboard.writeText(text); toast(label + ' copiado: ' + text); } catch (e) { toast(label + ': ' + text); }
}

/* ---------- títulos: las letras suben desde una máscara (sin solaparse) ---------- */
$$('.tt').forEach((h) => {
  const txt = h.textContent.trim(); h.setAttribute('aria-label', txt); let i = 0;
  h.innerHTML = txt.split(' ').map((w) => `<span class="w" aria-hidden="true">${[...w].map((ch) => `<span class="ch" style="--i:${i++}">${esc(ch)}</span>`).join('')}</span>`).join(' ');
});

/* ════════ DECK: una lámina por giro de perilla ════════ */
const slides = $$('.slide'), N = slides.length, html = document.documentElement, body = document.body;
const CH = { A: ['Capítulo 1', 'Entradas', C.verde, C.vino], B: ['Capítulo 2', 'Platos fuertes', C.rojo, '#fff'], C: ['Capítulo 3', 'Postres', C.vino, C.crema], D: ['Capítulo 4', 'Para llevar', C.arroz, C.vino], Z: ['Fin', 'Buen provecho', C.verde, C.vino] };
const grp = (s) => s.dataset.chap || '0';
const MOB = () => innerWidth <= 760;
let cur = 0;
const pfill = $('.pbowl .fill');
function setCur(i) {
  if (i === cur && body.dataset.ready) return; cur = i; body.dataset.ready = 1; const s = slides[i], g = grp(s);
  $('#count').innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b> / ${N}`;
  $('#where').textContent = (CH[g] && g !== 'Z' ? CH[g][1] + ' · ' : '') + s.dataset.t;
  body.classList.toggle('dk', s.classList.contains('dk')); body.classList.toggle('first', i === 0); body.classList.toggle('last', i === N - 1);
  $$('#ticks button').forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
  pfill.setAttribute('y', (20 - 17 * (i / (N - 1))).toFixed(2));
  if (location.hash.slice(1) !== s.id) { try { history.replaceState(null, '', '#' + s.id); } catch (e) {} }
}
const vio = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting && (e.intersectionRatio >= 0.35 || e.intersectionRect.height > innerHeight * 0.45)) e.target.classList.add('in');
  else if (!e.isIntersecting) e.target.classList.remove('in');
}), { threshold: [0, 0.2, 0.35, 0.6] });
const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && (e.intersectionRatio >= 0.5 || e.intersectionRect.height > innerHeight * 0.5)) setCur(slides.indexOf(e.target)); }), { threshold: [0, 0.25, 0.5, 0.75] });
slides.forEach((s) => { vio.observe(s); cio.observe(s); });
let anim = false, lockUntil = 0;
const ez = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
function scrollToY(y, dur) {
  anim = true; const s0 = scrollY, d = y - s0, t0 = performance.now();
  const done = () => { anim = false; lockUntil = performance.now() + 180; };
  if (Math.abs(d) < 2 || dur === 0) { scrollTo(0, y); done(); return; }
  (function f(now) { const p = Math.min(1, (now - t0) / dur); scrollTo(0, s0 + d * ez(p)); if (p < 1) requestAnimationFrame(f); else done(); })(t0);
}
function idx() { const y = scrollY + innerHeight * 0.45; let k = 0; slides.forEach((s, i) => { if (s.offsetTop <= y) k = i; }); return k; }
function go(i) {
  i = Math.max(0, Math.min(N - 1, i)); const t = slides[i], from = slides[idx()];
  if (RM || from === t || grp(from) === grp(t) || !CH[grp(t)]) { scrollToY(t.offsetTop, RM ? 0 : Math.min(1000, 720 + Math.abs(i - idx()) * 30)); return; }
  const c = CH[grp(t)], tx = $('#tx'); tx.style.setProperty('--txc', c[2]); tx.style.setProperty('--txf', c[3]); $('#txc').textContent = c[0]; $('#txt').textContent = c[1];
  tx.classList.remove('go'); void tx.offsetWidth; tx.classList.add('go'); anim = true;
  setTimeout(() => { t.classList.remove('in'); scrollTo(0, t.offsetTop); }, 600);
  setTimeout(() => { anim = false; lockUntil = performance.now() + 220; }, 1250); setTimeout(() => tx.classList.remove('go'), 1350);
}
const byId = (id) => slides.findIndex((s) => s.id === id);
document.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); if (carta.classList.contains('open')) setCarta(false); go(byId(g.dataset.go)); } });
$('#prev').addEventListener('click', () => go(idx() - 1)); $('#next').addEventListener('click', () => go(idx() + 1));
const canScroll = (el, dir) => { const sc = el && el.closest('[data-scroll]'); if (!sc || getComputedStyle(sc).overflowY === 'visible') return false; return dir > 0 ? sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2 : sc.scrollTop > 0; };
let lastWheel = 0, lastD = 0, armed = true;
addEventListener('wheel', (e) => {
  if (e.ctrlKey || carta.classList.contains('open')) return;
  const now = performance.now(), gap = now - lastWheel, dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1), pd = lastD; lastWheel = now; lastD = dy;
  const Aa = Math.abs(dy), P = Math.abs(pd); if (Math.abs(e.deltaX) > Aa) return;
  if (canScroll(e.target, Math.sign(dy))) return;
  if (!anim && now > lockUntil && gap > 200 && (gap > 550 || Math.sign(dy) !== Math.sign(pd) || Aa >= Math.max(40, P * 1.6))) armed = true;
  e.preventDefault(); if (Aa < 1) return;
  const dir = dy > 0 ? 1 : -1, i = idx(), r = slides[i].getBoundingClientRect();
  if (anim || now < lockUntil || !armed) return; armed = false;
  if (dir > 0 && r.bottom > innerHeight + 24) { scrollToY(scrollY + Math.min(r.bottom - innerHeight, innerHeight * 0.85), 620); return; }
  if (dir < 0 && r.top < -24) { scrollToY(Math.max(slides[i].offsetTop, scrollY - innerHeight * 0.85), 620); return; }
  go(i + dir);
}, { passive: false });
{
  let sy = 0, sx = 0, mode = null; const skip = (t) => t.closest('input,textarea,[data-noswipe],.carta,.chips,.sw,.mx-box');
  addEventListener('touchstart', (e) => { if (e.touches.length !== 1 || skip(e.target)) { mode = 'skip'; return; } sy = e.touches[0].clientY; sx = e.touches[0].clientX; mode = null; }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (mode === 'skip' || mode === 'native') return; if (anim) { e.preventDefault(); return; }
    const dy = sy - e.touches[0].clientY, dx = sx - e.touches[0].clientX;
    if (mode === null) {
      if (Math.abs(dy) < 8 && Math.abs(dx) < 8) return; if (Math.abs(dx) > Math.abs(dy)) { mode = 'native'; return; }
      const dir = dy > 0 ? 1 : -1, i = idx(), r = slides[i].getBoundingClientRect();
      if ((dir > 0 && r.bottom > innerHeight + 24) || (dir < 0 && r.top < -24) || canScroll(e.target, dir)) { mode = 'native'; return; }
      mode = 'page';
    }
    if (mode === 'page') e.preventDefault();
  }, { passive: false });
  addEventListener('touchend', (e) => { if (mode === 'page') { const dy = sy - e.changedTouches[0].clientY; go(Math.abs(dy) > 40 ? idx() + (dy > 0 ? 1 : -1) : idx()); } mode = null; }, { passive: true });
}
addEventListener('keydown', (e) => {
  if (e.target.closest('input,textarea,[contenteditable]') || carta.classList.contains('open')) return;
  const k = e.key; if (['ArrowDown', 'PageDown', ' '].includes(k)) { e.preventDefault(); go(idx() + 1); } else if (['ArrowUp', 'PageUp'].includes(k)) { e.preventDefault(); go(idx() - 1); } else if (k === 'Home') { e.preventDefault(); go(0); } else if (k === 'End') { e.preventDefault(); go(N - 1); }
});
let rT; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (!anim && !MOB()) scrollTo(0, slides[idx()].offsetTop); }, 150); });
$('#ticks').innerHTML = slides.map((s, i) => `<button type="button" data-i="${i}" class="${i && grp(s) !== grp(slides[i - 1]) ? 'cap' : ''}" aria-label="${esc(s.dataset.t)}"><i></i><span>${String(i + 1).padStart(2, '0')} · ${esc(s.dataset.t)}</span></button>`).join('');
$('#ticks').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
if (location.hash && byId(location.hash.slice(1)) > 0) requestAnimationFrame(() => scrollTo(0, slides[byId(location.hash.slice(1))].offsetTop));
setCur(0);

/* ---------- la carta (overlay e índice) ---------- */
const MENU = [['Entradas', ['imagotipo', 'marca']], ['Platos fuertes', ['iconos', 'color', 'combinaciones', 'tipo-titulo', 'tipo-parrafo']], ['Postres', ['usos-incorrectos', 'quiz', 'patron']], ['Para llevar', ['aplicaciones', 'aplicaciones-2', 'intros', 'descargas']]];
const menuHTML = MENU.map(([g, ids]) => `<h3>${g}</h3>` + ids.map((id) => { const i = byId(id); return `<a href="#${id}" data-go="${id}"><span>${esc(slides[i].dataset.t)}</span><span class="dots"></span><span class="pg">${String(i + 1).padStart(2, '0')}</span></a>`; }).join('')).join('');
$('#cartaList').innerHTML = menuHTML; $('#menuSlide').innerHTML = menuHTML;
const carta = $('#carta'), cBtn = $('#cartaBtn');
function setCarta(o) { carta.classList.toggle('open', o); cBtn.setAttribute('aria-expanded', o); if (o) setTimeout(() => $('.x', carta).focus(), 300); else cBtn.focus({ preventScroll: true }); }
cBtn.addEventListener('click', () => setCarta(true));
$('.x', carta).addEventListener('click', () => setCarta(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && carta.classList.contains('open')) setCarta(false); });
const hero = $('#inicio');

/* ---------- helper: canvas DPR ---------- */
function fitCanvas(cv, w, h) { const d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); return d; }

/* ---------- loader ---------- */
let heroReady = () => {};
(function loader() {
  const el = $('#loader'); let seen = null;
  try { seen = sessionStorage.getItem('mc-intro'); } catch (e) {}
  const deep = location.hash && location.hash !== '#inicio';
  if (RM || seen || deep) { el.remove(); setTimeout(() => heroReady(), 200); return; }
  try { sessionStorage.setItem('mc-intro', '1'); } catch (e) {}
  document.body.style.overflow = 'hidden';
  const cv = $('canvas', el), ctx = cv.getContext('2d'); let t0 = 0, done = false, d = 1;
  const size = () => { d = fitCanvas(cv, innerWidth, innerHeight); };
  size(); addEventListener('resize', size);
  const end = () => { if (done) return; done = true; el.classList.add('out'); document.body.style.overflow = ''; setTimeout(() => { el.remove(); removeEventListener('resize', size); }, 700); heroReady(); };
  $('.skip', el).addEventListener('click', end);
  const loop = (ts) => {
    if (done) return; if (!t0) t0 = ts;
    const t = ((ts - t0) / 1000) * 1.2;
    ctx.setTransform(d, 0, 0, d, 0, 0); MCIntros.draw(ctx, innerWidth, innerHeight, t, 'salteado', 'verde');
    if (t > 3.4) end(); else requestAnimationFrame(loop);
  };
  document.fonts.ready.then(() => requestAnimationFrame(loop));
})();

/* ---------- portada: logo vivo + granos con física ---------- */
(function heroFx() {
  const box = $('#heroLogo'); box.innerHTML = logo('principal');
  const svg = $('svg', box), pts = $$('.pt.l, .pt.g', svg);
  const jig = (p, delay = 0) => setTimeout(() => { p.classList.remove('jig'); void p.getBBox(); p.classList.add('jig'); }, delay);
  pts.forEach((p) => { p.addEventListener('animationend', () => p.classList.remove('jig')); if (FINE) p.addEventListener('pointerenter', () => jig(p)); });
  const wave = () => pts.forEach((p, i) => jig(p, i * 45));
  const cv = $('#grains'), ctx = cv.getContext('2d'); let W = 0, H = 0, d = 1, run = false, vis = true, last = 0;
  const G = []; const COLS = [C.crema, C.arroz, C.blanco, C.crema];
  const size = () => { const r = hero.getBoundingClientRect(); W = r.width; H = r.height; d = fitCanvas(cv, W, H); };
  size(); addEventListener('resize', size);
  const L = D.logos.principal, bowlB = bbox('principal', 'b');
  function bowlPos() {
    const r = svg.getBoundingClientRect(), hr = hero.getBoundingClientRect(), s = r.width / L.w;
    return { x: r.left - hr.left + ((bowlB[0] + bowlB[2]) / 2) * s, y: r.top - hr.top + bowlB[1] * s, w: (bowlB[2] - bowlB[0]) * s };
  }
  function spawn(x, y, n, up = 1, spread = 1) {
    for (let i = 0; i < n && G.length < 320; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6 * spread, v = (380 + Math.random() * 520) * up;
      G.push({ x: x + (Math.random() - 0.5) * 30 * spread, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, s: 4 + Math.random() * 4, c: COLS[i % 4], life: 0, max: 3.2 + Math.random() * 1.6 });
    }
    if (!run && vis) { run = true; last = 0; requestAnimationFrame(tick); }
  }
  function tick(ts) {
    const dt = last ? Math.min(0.033, (ts - last) / 1000) : 0.016; last = ts;
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H);
    for (let i = G.length - 1; i >= 0; i--) {
      const g = G[i]; g.life += dt; g.vy += 1500 * dt; g.vx *= 0.995; g.x += g.vx * dt; g.y += g.vy * dt; g.r += g.vr * dt;
      if (g.y > H - 8) { g.y = H - 8; g.vy *= -0.38; g.vx *= 0.7; g.vr *= 0.6; }
      if (g.life > g.max) { G.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, (g.max - g.life) * 2);
      ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.r); ctx.fillStyle = g.c; ctx.beginPath(); ctx.ellipse(0, 0, g.s, g.s * 0.38, 0, 0, 7); ctx.fill(); ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (G.length && vis) requestAnimationFrame(tick); else { run = false; ctx.clearRect(0, 0, W, H); }
  }
  new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis && G.length && !run) { run = true; last = 0; requestAnimationFrame(tick); } }).observe(hero);
  if (!RM) {
    hero.addEventListener('pointerdown', (e) => {
      if (e.target.closest('a,button')) return;
      const hr = hero.getBoundingClientRect(), onLogo = e.target.closest('#heroLogo');
      if (onLogo) { const b = bowlPos(); spawn(b.x, b.y, 34, 1.05, 1); wave(); }
      else spawn(e.clientX - hr.left, e.clientY - hr.top, 18, 0.8, 1.4);
    });
    let lx = 0, ly = 0, lt = 0;
    if (FINE) hero.addEventListener('pointermove', (e) => {
      const hr = hero.getBoundingClientRect(), x = e.clientX - hr.left, y = e.clientY - hr.top, now = performance.now();
      if (now - lt > 50 && Math.hypot(x - lx, y - ly) > 18) { spawn(x, y, 1, 0.25, 2); lt = now; lx = x; ly = y; }
    });
  } else box.addEventListener('click', wave);
  heroReady = () => { if (RM) return; setTimeout(() => { const b = bowlPos(); spawn(b.x, b.y, 46, 1.1, 1); wave(); }, 250); };
})();

/* ---------- imagotipo: despiece con botones (y automático al entrar) ---------- */
(function explode() {
  const fig = $('#exFig'), L = D.logos.principal, lb = bbox('principal', 'l'), gb = bbox('principal', 'g'), bb = bbox('principal', 'b');
  const VB = [-20, -150, 720, 590], OFF = { l: -120, g: -52, b: 78 };
  const grp = (r) => L.parts.filter((p) => p.r === r).map((p) => `<path d="${p.d}" fill="${SC.color[r]}"${p.eo ? ' fill-rule="evenodd"' : ''}/>`).join('');
  const guide = (y, id) => `<line id="${id}" x1="-20" x2="700" y1="${y}" y2="${y}" stroke="${C.vino}" stroke-width="1.2" stroke-dasharray="5 7" opacity="0"/>`;
  fig.innerHTML = `<svg viewBox="${VB.join(' ')}" aria-label="Despiece del imagotipo: tipografía, granos y bowl" role="img">
    ${guide(lb[3], 'gl')}${guide(gb[3], 'gg')}${guide(bb[1], 'gb')}
    <ellipse id="gr" cx="${(bb[0] + bb[2]) / 2}" cy="${bb[1] + 6}" rx="${(bb[2] - bb[0]) / 2}" ry="18" fill="none" stroke="${C.rojo}" stroke-width="1.5" stroke-dasharray="4 6" opacity="0"/>
    <g id="xb">${grp('b')}</g><g id="xg">${grp('g')}</g><g id="xl">${grp('l')}</g></svg>
    <span class="lab" data-k="l" style="color:${C.rojo}"><i style="background:${C.rojo}"></i><span>Tipografía dinámica<small>Letras con movimiento propio</small></span></span>
    <span class="lab" data-k="g" style="color:#8a5c27"><i style="background:${C.arroz}"></i><span>Granos de arroz<small>El detalle que sirve el plato</small></span></span>
    <span class="lab" data-k="b" style="color:${C.vino}"><i style="background:${C.vino}"></i><span>El bowl<small>Símbolo de la experiencia</small></span></span>`;
  const xs = { l: $('#xl', fig), g: $('#xg', fig), b: $('#xb', fig) }, labs = $$('.lab', fig), btns = $$('#exSteps button');
  const pos = { l: [lb[0] + 4, lb[1] - 28], g: [gb[2] + 24, (gb[1] + gb[3]) / 2], b: [bb[2] + 24, (bb[1] + bb[3]) / 2] };
  let e = 0, target = 0, raf = 0;
  function draw() {
    const k = e < 0.5 ? 4 * e ** 3 : 1 - (-2 * e + 2) ** 3 / 2;
    for (const r in xs) xs[r].setAttribute('transform', `translate(0 ${(OFF[r] * k).toFixed(2)})`);
    ['gl', 'gg', 'gb'].forEach((id, i) => { const el = $('#' + id, fig); el.setAttribute('opacity', (Math.max(0, k - 0.35) * 0.9).toFixed(2)); el.setAttribute('transform', `translate(0 ${(OFF['lgb'[i]] * k).toFixed(2)})`); });
    const gr = $('#gr', fig); gr.setAttribute('opacity', Math.max(0, (k - 0.6) * 1.5).toFixed(2)); gr.setAttribute('transform', `translate(0 ${(OFF.b * k).toFixed(2)})`);
    labs.forEach((l) => { const r = l.dataset.k, [x, y] = pos[r], yy = y + OFF[r] * k; l.style.left = (((x - VB[0]) / VB[2]) * 100).toFixed(2) + '%'; l.style.top = (((yy - VB[1]) / VB[3]) * 100).toFixed(2) + '%'; l.style.opacity = Math.min(1, Math.max(0, (k - 0.35) * 3)); });
  }
  function tween() { e += (target - e) * 0.085; if (Math.abs(target - e) < 0.002) e = target; draw(); raf = e !== target ? requestAnimationFrame(tween) : 0; }
  function set(t, btn) { target = t; btns.forEach((b) => b.classList.toggle('on', b === btn)); if (RM) { e = t; draw(); } else if (!raf) raf = requestAnimationFrame(tween); }
  $('#exSteps').addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (b) set(+b.dataset.e, b); });
  const sl = $('#imagotipo'); let tA, tB;
  new IntersectionObserver((es) => { if (es[0].isIntersecting && es[0].intersectionRatio > 0.5) { clearTimeout(tA); clearTimeout(tB); set(0, btns[0]); tA = setTimeout(() => set(0.55, btns[1]), 1300); tB = setTimeout(() => set(1, btns[2]), 2600); } else if (!es[0].isIntersecting) { clearTimeout(tA); clearTimeout(tB); } }, { threshold: [0, 0.5, 0.8] }).observe(sl);
  draw();
})();

/* ---------- marca: playground ---------- */
(function playground() {
  const BG = [['crema', C.crema, 'color'], ['blanco', C.blanco, 'color'], ['verde', C.verde, 'color'], ['rosa', C.rosa, 'color'], ['arroz', C.arroz, 'color'], ['rojo', C.rojo, 'blanco'], ['vino', C.vino, 'blanco'], ['cacao', C.cacao, 'blanco']];
  const BGN = { crema: 'Crema', blanco: 'Blanco', verde: 'Verde hoja', rosa: 'Rosa', arroz: 'Arroz tostado', rojo: 'Rojo Monchef', vino: 'Vino', cacao: 'Cacao' };
  const st = { v: 'principal', bg: 'crema', col: 'auto', pz: false, min: false };
  $('#pgBg').innerHTML = BG.map(([k, h]) => `<button type="button" data-k="${k}" style="--c:${h}" class="${k === st.bg ? 'on' : ''}" title="${BGN[k]}"><span>${BGN[k]}</span></button>`).join('');
  $('#pgCol').innerHTML = [['auto', 'Recomendado', 'conic-gradient(#CE294A 0 33%,#4D272D 0 66%,#DAAF7B 0)'], ...Object.keys(SC).map((k) => [k, SCN[k], SWC[k]])].map(([k, n, c]) => `<button type="button" class="chip ${k === 'auto' ? 'on' : ''}" data-k="${k}"><span class="dot" style="--c:${c}"></span>${n}</button>`).join('');
  const stage = $('#pgStage'), lg = $('#pgLogo'), pz = $('#pgPzBox');
  const ok = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#3f7d2c"/><path d="M4.5 8.2l2.2 2.2 4.8-4.8" fill="none" stroke="#fff" stroke-width="1.8"/></svg>';
  const no = '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="8" fill="#CE294A"/><path d="M5.2 5.2l5.6 5.6M10.8 5.2l-5.6 5.6" stroke="#fff" stroke-width="1.8"/></svg>';
  function render() {
    const bg = BG.find((b) => b[0] === st.bg), rec = bg[2], col = st.col === 'auto' ? rec : st.col, sc = SC[col];
    stage.style.background = bg[1];
    $$('svg', lg).forEach((s) => s.remove()); lg.insertAdjacentHTML('afterbegin', logo(st.v, col));
    const max = Math.min(stage.clientWidth * 0.62, (stage.clientHeight - 120) * D.logos[st.v].w / D.logos[st.v].h), w = st.min ? 120 : Math.max(140, max); lg.style.width = w + 'px';
    const g = D.logos[st.v], bb = bbox(st.v, 'b'), X = ((bb[3] - bb[1]) / 2) * (w / g.w);
    pz.style.inset = `${-X}px`; pz.classList.toggle('on', st.pz);
    pz.style.setProperty('--pzc', lum(bg[1]) < 0.3 ? '#fff' : C.cacao);
    const rl = ratio(sc.l, bg[1]), rb = ratio(sc.b, bg[1]), worst = Math.min(rl, col === 'color' ? rb : rl);
    const cr = $('#pgCr'); cr.className = 'badge ' + (worst >= 3 ? 'ok' : 'warn');
    cr.innerHTML = `${worst >= 3 ? ok : no}<span>Contraste <b>${fmt(rl)}:1</b>${col === 'color' ? ` · bowl <b>${fmt(rb)}:1</b>` : ''}</span>`;
    const rc = $('#pgRec'); rc.className = 'badge ' + (col === rec ? 'ok' : 'warn');
    rc.innerHTML = `${col === rec ? ok : no}<span>${col === rec ? 'Versión recomendada' : 'Sobre este fondo usa <b>' + SCN[rec] + '</b>'}</span>`;
    $('#pgPz').checked = st.pz; $('#pgMin').checked = st.min;
  }
  $('#pgVer').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.v = b.dataset.v; $$('#pgVer button').forEach((x) => x.classList.toggle('on', x === b)); render(); });
  $('#pgBg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.bg = b.dataset.k; $$('#pgBg button').forEach((x) => x.classList.toggle('on', x === b)); render(); });
  $('#pgCol').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.col = b.dataset.k; $$('#pgCol button').forEach((x) => x.classList.toggle('on', x === b)); render(); });
  $('#pgPz').addEventListener('change', (e) => { st.pz = e.target.checked; render(); });
  $('#pgMin').addEventListener('change', (e) => { st.min = e.target.checked; render(); if (st.min) toast('Tamaño mínimo digital: 120 px de ancho. Más pequeño, usa un ícono.'); });
  new ResizeObserver(() => render()).observe(stage); render();
})();

/* ---------- íconos + bowl 3D ---------- */
(function iconos() {
  const ICO = [['icono1', 'MON en bowl', 'Ícono principal: avatar, favicon y app.'], ['icono2', 'MON servido', 'Granos integrados a las letras, versión secundaria.'], ['icono3', 'MON CHEF', 'Sello: el nombre completo dentro del bowl.']];
  $('#icoCards').innerHTML = ICO.map(([k, n, d], i) => `<button type="button" class="ico-card ${i ? '' : 'on'}" data-k="${k}"><span class="th">${logo(k)}</span><span><b><span class="n">${i + 1}</span>${n}</b><small>${d}</small></span></button>`).join('');
  const fb = $('#threeFb'); fb.innerHTML = logo('icono1');
  const COMBOS = [['clasico', 'Clásico', C.rojo, C.vino], ['verde', 'Verde hoja', C.rojo, C.verde], ['arroz', 'Arroz', C.vino, C.arroz], ['cacao', 'Cacao', C.rojo, C.cacao]];
  $('#threeCol').innerHTML = COMBOS.map(([k, n, l, b], i) => `<button type="button" class="chip ${i ? '' : 'on'}" data-k="${k}"><span class="dot" style="--c:linear-gradient(135deg,${l} 50%,${b} 50%)"></span>${n}</button>`).join('');
  let api = null, cur = 'icono1', combo = COMBOS[0];
  $('#icoCards').addEventListener('click', (e) => { const b = e.target.closest('.ico-card'); if (!b) return; cur = b.dataset.k; $$('.ico-card').forEach((x) => x.classList.toggle('on', x === b)); fb.innerHTML = logo(cur); api && api.set(cur, combo); });
  $('#threeCol').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; combo = COMBOS.find((c) => c[0] === b.dataset.k); $$('#threeCol .chip').forEach((x) => x.classList.toggle('on', x === b)); api && api.set(cur, combo); });
  $('#jump').addEventListener('click', () => { if (api) api.jump(); else { fb.animate([{ transform: 'none' }, { transform: 'translateY(-30px) rotate(-8deg)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.34,1.56,.64,1)' }); } });
  const box = $('#three');
  const load = new IntersectionObserver((es) => {
    if (!es[0].isIntersecting) return; load.disconnect();
    const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    s.onload = () => { try { api = build3D(box, cur, combo); fb.style.display = 'none'; } catch (err) { console.warn(err); } };
    document.head.appendChild(s);
  }, { rootMargin: '400px' });
  load.observe(box);
})();

function build3D(box, key, combo) {
  const T = window.THREE, cv = document.createElement('canvas'); box.prepend(cv);
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 100);
  scene.add(new T.HemisphereLight(0xfff8ef, 0xc9a77f, 0.62));
  const sun = new T.DirectionalLight(0xffffff, 0.82); sun.position.set(3, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); scene.add(sun);
  const rim = new T.DirectionalLight(0xffe2c8, 0.45); rim.position.set(-4, 3, -3); scene.add(rim);
  const ground = new T.Mesh(new T.PlaneGeometry(20, 20), new T.ShadowMaterial({ opacity: 0.16 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const root = new T.Group(); scene.add(root);
  const col = (h) => new T.Color(h);
  const mat = (h, r = 0.55) => new T.MeshStandardMaterial({ color: col(h), roughness: r, metalness: 0.02 });

  function pathsFrom(d) {
    const sp = new T.ShapePath(), re = /([MLCHVZ])([^MLCHVZ]*)/g; let m, x = 0, y = 0;
    while ((m = re.exec(d))) {
      const n = m[2].trim() ? m[2].trim().split(/[\s,]+/).map(Number) : [];
      if (m[1] === 'M') { x = n[0]; y = n[1]; sp.moveTo(x, -y); }
      else if (m[1] === 'L') { x = n[0]; y = n[1]; sp.lineTo(x, -y); }
      else if (m[1] === 'H') { x = n[0]; sp.lineTo(x, -y); }
      else if (m[1] === 'V') { y = n[0]; sp.lineTo(x, -y); }
      else if (m[1] === 'C') { sp.bezierCurveTo(n[0], -n[1], n[2], -n[3], n[4], -n[5]); x = n[4]; y = n[5]; }
    }
    return sp.subPaths.map((p) => p.getPoints(10));
  }
  const area = (pts) => { let a = 0; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += (pts[j].x + pts[i].x) * (pts[j].y - pts[i].y); return a / 2; };
  const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < ((b.x - a.x) * (pt.y - a.y)) / (b.y - a.y) + a.x) c = !c; } return c; };
  function shapes(d) {
    const subs = pathsFrom(d).filter((p) => p.length > 2).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a))), outs = [];
    subs.forEach((p) => { const o = outs.find((o) => inside(p[0], o.pts)); if (o) o.s.holes.push(new T.Path(p)); else outs.push({ pts: p, s: new T.Shape(p) }); });
    return outs.map((o) => o.s);
  }
  const extrude = (d, depth, bevel = 2.5) => new T.ExtrudeGeometry(shapes(d), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 2, curveSegments: 6 });

  const S = 1 / 100; let parts = { letters: [], grains: [], bowl: null, rice: null }, materials = {};
  function clear() { while (root.children.length) { const o = root.children.pop(); o.traverse((c) => { if (c.geometry) c.geometry.dispose(); }); } parts = { letters: [], grains: [], bowl: null, rice: null }; }
  function set(k, cb) {
    clear(); const g = window.MCD.logos[k], L = cb[2], B = cb[3];
    materials = { l: mat(L, 0.45), b: mat(B, 0.5), g: mat(C.arroz, 0.7), rice: mat('#FBF6EE', 0.95) };
    const bp = g.parts.find((p) => p.r === 'b'), bowlB = k === 'icono3' ? g.parts.filter((p) => p.r === 'b').reduce((a, p) => [Math.min(a[0], p.b[0]), Math.min(a[1], p.b[1]), Math.max(a[2], p.b[2]), Math.max(a[3], p.b[3])], [1e9, 1e9, -1e9, -1e9]) : bp.b;
    const cx = (bowlB[0] + bowlB[2]) / 2, Rr = ((bowlB[2] - bowlB[0]) / 2) * S, h = (bowlB[3] - bowlB[1]) * S * 0.95;
    const add = (geo, m, x, y, z) => { const me = new T.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; me.position.set(x, y, z); root.add(me); return me; };
    if (k !== 'icono3') {
      const pts = [], N = 22, foot = 0.42;
      pts.push(new T.Vector2(0, 0), new T.Vector2(Rr * foot, 0), new T.Vector2(Rr * foot + 0.02, 0.05));
      for (let i = 1; i <= N; i++) { const a = (i / N) * Math.PI / 2; pts.push(new T.Vector2(Rr * foot + 0.02 + (Rr - Rr * foot - 0.02) * Math.sin(a), 0.05 + (h - 0.05) * (1 - Math.cos(a)))); }
      pts.push(new T.Vector2(Rr - 0.025, h + 0.03), new T.Vector2(Rr - 0.06, h));
      for (let i = N; i >= 0; i--) { const a = (i / N) * Math.PI / 2, ri = Rr * foot + (Rr - 0.06 - Rr * foot) * Math.sin(a); pts.push(new T.Vector2(Math.max(0, ri - 0.02), 0.1 + (h - 0.1) * (1 - Math.cos(a)))); }
      pts.push(new T.Vector2(0, 0.1));
      const lm = mat(B, 0.5); lm.side = T.DoubleSide; materials.b = lm;
      parts.bowl = add(new T.LatheGeometry(pts, 96), lm, 0, 0, 0);
      const dome = new T.SphereGeometry(Rr - 0.07, 48, 18, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(1, 0.32, 1);
      parts.rice = add(dome, materials.rice, 0, h - 0.06, 0);
      for (let i = 0; i < 70; i++) {
        const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * (Rr - 0.16), yy = h - 0.06 + 0.32 * (Rr - 0.07) * Math.sqrt(Math.max(0, 1 - (rr / (Rr - 0.07)) ** 2));
        const gg = new T.SphereGeometry(0.03, 8, 6); gg.scale(1.9, 0.75, 0.75);
        const m = add(gg, i % 3 ? materials.rice : materials.g, Math.cos(a) * rr, yy, Math.sin(a) * rr); m.rotation.set(Math.random(), Math.random() * 6, Math.random()); m.castShadow = false;
      }
      g.parts.filter((p) => p.r === 'g').forEach((p, i) => {
        const gx = ((p.b[0] + p.b[2]) / 2 - cx) * S * 1.05, gg = new T.SphereGeometry(0.05, 10, 8); gg.scale(1.9, 0.8, 0.8);
        const m = add(gg, materials.g, gx, h + 0.08, 0.25 + (i % 2) * 0.12); m.rotation.set(0.3, 0.4 * i, (i % 2 ? 1 : -1) * 0.6); parts.grains.push({ m, y: m.position.y });
      });
      const lb = g.parts.filter((p) => p.r === 'l');
      const top = Math.min(...lb.map((p) => p.b[1])), bot = Math.max(...lb.map((p) => p.b[3]));
      lb.forEach((p) => {
        const geo = extrude(p.d, 34); geo.translate(-cx, bot, -17); geo.scale(S * 0.92, S * 0.92, S * 0.92);
        const m = add(geo, materials.l, 0, h - 0.16, -0.12); parts.letters.push({ m, y: m.position.y, t: -1, k: 0 });
      });
      root.userData.cy = (h + (bot - top) * S * 0.92) / 2;
    } else {
      const all = g.parts, top = Math.min(...all.map((p) => p.b[1])), bot = Math.max(...all.map((p) => p.b[3]));
      all.forEach((p) => {
        const geo = extrude(p.d, p.r === 'g' ? 22 : 40, p.r === 'g' ? 1.5 : 3); geo.translate(-cx, bot, p.r === 'g' ? -11 : -20); geo.scale(S * 1.25, S * 1.25, S * 1.25);
        const m = add(geo, materials[p.r], 0, 0.02, 0);
        if (p.r === 'l') parts.letters.push({ m, y: m.position.y, t: -1, k: 0 }); else if (p.r === 'g') parts.grains.push({ m, y: m.position.y });
      });
      root.userData.cy = ((bot - top) * S * 1.25) / 2;
    }
    fit();
  }
  let W = 0, H = 0;
  function fit() {
    W = box.clientWidth; H = box.clientHeight; R.setSize(W, H, false); cam.aspect = W / H;
    const cy = root.userData.cy || 1, dist = (W / H < 0.9 ? 8.4 : 6.4) * (cy > 1.1 ? 1.12 : 1);
    cam.position.set(0, cy + 1.7, dist); cam.lookAt(0, cy * 0.92, 0); cam.updateProjectionMatrix();
  }
  let rotY = -0.5, rotX = 0, vy = 0.004, drag = false, px = 0, py = 0, idle = 0, vis = true, jumpT = -1;
  box.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; drag = true; px = e.clientX; py = e.clientY; vy = 0; box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; rotY += dx * 0.01; vy = dx * 0.0016; rotX = Math.max(-0.35, Math.min(0.35, rotX + dy * 0.004)); idle = 0; });
  const up = () => { drag = false; }; box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(loop); }).observe(box);
  new ResizeObserver(fit).observe(box);
  let lt = 0;
  function loop(ts) {
    if (!vis) return; const dt = lt ? Math.min(0.05, (ts - lt) / 1000) : 0.016; lt = ts; idle += dt;
    if (!drag) { vy *= 0.95; if (idle > 1.6 && !RM) vy += (0.0045 - vy) * 0.02; rotY += vy; rotX *= 0.97; }
    root.rotation.y = rotY; root.rotation.x = rotX;
    if (jumpT >= 0) {
      jumpT += dt; let any = false;
      parts.letters.forEach((l, i) => { const k = (jumpT - i * 0.09) / 0.8; if (k <= 0) { any = true; return; } if (k >= 1) { l.m.position.y = l.y; l.m.rotation.x = 0; return; } any = true; l.m.position.y = l.y + Math.sin(Math.PI * k) * 1.25; l.m.rotation.x = -Math.PI * 2 * (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2); });
      parts.grains.forEach((g, i) => { const k = (jumpT - 0.2 - i * 0.05) / 0.55; g.m.position.y = k > 0 && k < 1 ? g.y + Math.sin(Math.PI * k) * 0.55 : g.y; if (k > 0 && k < 1) any = true; });
      if (parts.bowl) { const k = jumpT; parts.bowl.scale.y = 1 - Math.exp(-6 * k) * Math.sin(16 * k) * 0.06; }
      if (!any && jumpT > 1.4) { jumpT = -1; if (parts.bowl) parts.bowl.scale.y = 1; }
    }
    R.render(scene, cam); requestAnimationFrame(loop);
  }
  set(key, combo); requestAnimationFrame(loop);
  return { set, jump() { jumpT = 0; idle = 0; vy += 0.06; } };
}

/* ---------- color ---------- */
(function color() {
  const PAL = [['Rojo Monchef', 'Primario', C.rojo, '206, 41, 74', '13, 94, 59, 3', '#fff'], ['Vino', 'Primario', C.vino, '77, 39, 45', '45, 76, 52, 66', C.crema], ['Verde hoja', 'Primario', C.verde, '185, 208, 150', '34, 5, 51, 0', C.cacao], ['Arroz tostado', 'Secundario', C.arroz, '218, 175, 123', '14, 32, 55, 3', C.cacao], ['Cacao', 'Secundario', C.cacao, '28, 6, 10', '68, 83, 58, 90', C.crema]];
  $('#swatches').innerHTML = PAL.map(([n, g, h, rgb, cmyk, fg]) => `<div class="swc" data-hex="${h}" style="--c:${h};--fg2:${fg}"><span class="nm">${n}</span><span class="grp">${g}</span><code>HEX ${h}</code><code>RGB ${rgb}</code><code>CMYK ${cmyk}</code>
    <span class="copybar"><button type="button" data-c="${h}" data-l="HEX">HEX</button><button type="button" data-c="rgb(${rgb})" data-l="RGB">RGB</button><button type="button" data-c="${cmyk}" data-l="CMYK">CMYK</button></span></div>`).join('');
  $('#swatches').addEventListener('click', (e) => { const b = e.target.closest('button[data-c]'); if (b) return copy(b.dataset.c, b.dataset.l); const s = e.target.closest('.swc'); if (s) copy(s.dataset.hex, 'HEX'); });
  const BGs = [['Crema', C.crema], ['Blanco', C.blanco], ['Verde', C.verde], ['Arroz', C.arroz], ['Rojo', C.rojo], ['Vino', C.vino], ['Cacao', C.cacao]];
  const FGs = [['Rojo', C.rojo], ['Vino', C.vino], ['Cacao', C.cacao], ['Blanco', C.blanco], ['Crema', C.crema], ['Verde', C.verde], ['Arroz', C.arroz]];
  const mx = $('#mx');
  mx.innerHTML = `<thead><tr><th><span class="nmx">Fondo \\ texto</span></th>${FGs.map(([n, h]) => `<th title="${n}"><span class="d" style="--c:${h}"></span><span class="nmx">${n}</span></th>`).join('')}</tr></thead><tbody>${BGs.map(([bn, bh]) => `<tr><th style="text-align:left" title="${bn}"><span class="d" style="--c:${bh}"></span><span class="nmx">${bn}</span></th>${FGs.map(([fn, fh]) => {
    if (fh === bh) return '<td><button type="button" disabled aria-label="Mismo color">—</button></td>';
    const r = ratio(fh, bh); return `<td><button type="button" class="${r < 3 ? 'no' : ''}" data-bg="${bh}" data-fg="${fh}" data-n="${fn} sobre ${bn}" style="--b:${bh};--f:${fh}" aria-label="${fn} sobre ${bn}, ${fmt(r)} a 1">${fmt(r)}<small>${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA+' : ''}</small></button></td>`;
  }).join('')}</tr>`).join('')}</tbody>`;
  function sample(bg, fg, n) {
    const s = $('#sample'), r = ratio(fg, bg); s.style.setProperty('--sb', bg); s.style.setProperty('--sf', fg);
    $('#sampleR').innerHTML = `<span>${esc(n)} · ${fmt(r)}:1</span>` + [['Texto normal AA', 4.5], ['Texto grande AA', 3], ['AAA', 7]].map(([l, v]) => `<span class="${r >= v ? '' : 'x'}">${l}</span>`).join('');
    $$('#mx button').forEach((b) => b.classList.toggle('on', b.dataset.bg === bg && b.dataset.fg === fg));
  }
  mx.addEventListener('click', (e) => { const b = e.target.closest('button[data-bg]'); if (b) sample(b.dataset.bg, b.dataset.fg, b.dataset.n); });
  sample(C.crema, C.vino, 'Vino sobre Crema');
})();

/* ---------- tipografía ---------- */
(function tipo() {
  const GL = [...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789&@?!$%'];
  $('#glyphs').innerHTML = GL.map((g) => `<button type="button" aria-label="Ver ${g}">${g}</button>`).join('');
  const big = $('#glBig');
  $('#glyphs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('#glyphs button').forEach((x) => x.classList.toggle('on', x === b)); const g = b.textContent; big.textContent = g; big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop');
    $('#glInfo').textContent = `«${g}» · U+${g.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')} · ${/[A-ZÑ]/.test(g) ? 'Letra' : /\d/.test(g) ? 'Número' : 'Signo'}`; });
  const mo = $('#tMo');
  $('#tMoS').addEventListener('input', (e) => { mo.style.setProperty('--ts', e.target.value + 'px'); $('#tMoSo').textContent = e.target.value + ' px'; });
  mo.style.setProperty('--ts', '48px');
  const PAIRS = [['Vino · crema', C.vino, C.crema], ['Rojo · crema', C.rojo, C.crema], ['Crema · vino', C.crema, C.vino], ['Blanco · rojo', C.blanco, C.rojo], ['Cacao · verde', C.cacao, C.verde]];
  $('#tMoC').innerHTML = PAIRS.map(([n, f, b], i) => `<button type="button" class="chip ${i ? '' : 'on'}" data-i="${i}" title="${n} · ${fmt(ratio(f, b))}:1"><span class="dot" style="--c:linear-gradient(135deg,${f} 50%,${b} 50%)"></span>${n.split(' · ')[0]}</button>`).join('');
  $('#tMoC').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const [, f, bg] = PAIRS[+b.dataset.i]; mo.style.setProperty('--tfg', f); mo.style.setProperty('--tbg', bg); $$('#tMoC .chip').forEach((x) => x.classList.toggle('on', x === b)); });
  const W = [[100, 'Thin'], [200, 'ExtraLight'], [300, 'Light'], [400, 'Regular'], [500, 'Medium'], [600, 'SemiBold'], [700, 'Bold'], [800, 'ExtraBold'], [900, 'Black']];
  const it = $('#tMtI'), mt = $('#tMt'), nm = $('#mName'), wr = $('#tMtW');
  $('#weights').innerHTML = W.map(([w, n]) => `<button type="button" data-w="${w}" style="font-weight:${w}">${n}</button>`).join('');
  function setW(w) { wr.value = w; $('#tMtWo').textContent = w; mt.style.setProperty('--tw', w); nm.style.fontWeight = w; $$('#weights button').forEach((b) => b.classList.toggle('on', +b.dataset.w === Math.round(w / 100) * 100)); }
  $('#weights').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setW(+b.dataset.w); });
  wr.addEventListener('input', () => setW(+wr.value));
  it.addEventListener('change', () => { const v = it.checked ? 'italic' : 'normal'; mt.style.setProperty('--ti', v); nm.style.fontStyle = v; $$('#weights button').forEach((b) => (b.style.fontStyle = v)); });
  setW(600);
})();

/* ---------- usos incorrectos + quiz ---------- */
const lowRes = new Promise((res) => {
  const img = new Image(); img.onload = () => { const c = document.createElement('canvas'); c.width = 46; c.height = Math.round(46 * D.logos.principal.h / D.logos.principal.w); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL()); }; img.onerror = () => res('');
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(logo('principal').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
});
const XI = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
const VI = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.4l3.2 3.2L13 4.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
(function usos() {
  const U = [['color', 'Cambiar los colores', 'Solo los colores corporativos, sin modificarlos.'], ['dist', 'Cambiar la distribución', 'El bowl siempre va debajo de las letras.'], ['tipo', 'Cambiar la tipografía', 'Las letras del logo no se reescriben con otra fuente.'], ['prop', 'Distorsionar proporciones', 'Escala siempre de forma proporcional.'], ['res', 'Usar en baja resolución', 'Usa SVG o PNG de 2400 px de las descargas.'], ['fx', 'Aplicar efectos', 'Sin sombras, brillos, contornos ni degradados.']];
  $('#usGrid').innerHTML = U.map(([k, t, d]) => `<article class="us" data-k="${k}"><div class="vis">${logo('principal')}${k === 'tipo' ? '<span class="fake" aria-hidden="true">MONCHEF</span>' : ''}${k === 'res' ? '<img alt="" data-lr>' : ''}<span class="mk">${XI}</span></div>
    <div><h4>${t}</h4><p>${d}</p></div><div class="foot"><span class="note" style="margin:0">Incorrecto</span><button type="button" class="btn">Corregir</button></div></article>`).join('');
  lowRes.then((u) => $$('img[data-lr]').forEach((i) => (i.src = u)));
  $('#usGrid').addEventListener('click', (e) => { const b = e.target.closest('.btn'); if (!b) return; const c = b.closest('.us'), f = c.classList.toggle('fixed');
    b.textContent = f ? 'Ver el error' : 'Corregir'; $('.mk', c).innerHTML = f ? VI : XI; $('.note', c).textContent = f ? 'Correcto' : 'Incorrecto'; });
  // quiz
  const POOL = [['ok', 'principal', 'Marca principal en sus colores.'], ['ok', 'secundaria', 'Marca secundaria, para publicidad y redes.'], ['ok', 'icono3', 'Ícono alternativo 3, sello MON CHEF.'], ['color', '', 'Los colores fueron cambiados.'], ['prop', '', 'Está deformada: no se escala de forma proporcional.'], ['fx', '', 'Tiene sombras y brillo: sin efectos.'], ['dist', '', 'El bowl no va encima de las letras.'], ['tipo', '', 'Las letras se reescribieron con otra fuente.']];
  let rounds = [], i = 0, score = 0, lock = false;
  const stage = $('#qzStage');
  function shuffle(a) { for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; }
  function start() { const oks = shuffle(POOL.filter((p) => p[0] === 'ok')).slice(0, 2), bad = shuffle(POOL.filter((p) => p[0] !== 'ok')).slice(0, 4); rounds = shuffle([...oks, ...bad]); i = 0; score = 0; show(); $('#qzYes').hidden = $('#qzNo').hidden = false; $('#qzYes').textContent = 'Se sirve'; }
  function show() {
    const [k, key] = rounds[i]; let html = '';
    if (k === 'ok') html = logo(key);
    else if (k === 'color') html = logo('principal', { l: '#F2B705', b: C.rojo, g: '#F2B705' });
    else if (k === 'prop') html = logo('principal', 'color', 'style="transform:scale(1.4,.66)"');
    else if (k === 'fx') html = logo('principal', 'color', 'style="filter:drop-shadow(5px 7px 2px rgba(28,6,10,.6)) drop-shadow(0 0 7px rgba(242,183,5,.9))"');
    else if (k === 'dist') { const g = D.logos.principal; html = `<svg viewBox="0 -130 ${g.w} ${g.h + 130}" aria-hidden="true">${g.parts.map((p) => p.r === 'g' ? '' : `<path d="${p.d}" fill="${SC.color[p.r]}" transform="${p.r === 'b' ? `translate(0 ${-g.h * 0.61})` : `translate(0 ${g.h * 0.12})`}"/>`).join('')}</svg>`; }
    else if (k === 'tipo') html = logo('principal', { l: 'transparent', b: C.vino, g: C.arroz }) + '<span class="fake">MONCHEF</span>';
    stage.innerHTML = html + '<div class="qz-fb" id="qzFb"></div>';
    $('#qzScore').textContent = `${i + 1} / ${rounds.length} · ${score} aciertos`; lock = false;
  }
  function answer(yes) {
    if (lock) return; lock = true; const [k, , why] = rounds[i], right = (k === 'ok') === yes; if (right) score++;
    const fb = $('#qzFb'); fb.style.background = right ? 'rgba(63,125,44,.92)' : 'rgba(206,41,74,.94)';
    fb.innerHTML = `${right ? '¡Bien!' : 'Uy, no'}<small>${esc(why)}</small>`; fb.classList.add('on');
    setTimeout(() => { i++; if (i < rounds.length) show(); else { stage.innerHTML = `<div class="qz-fb on" style="background:var(--rojo)">${score} de ${rounds.length}<small>${score === rounds.length ? 'Chef de marca: todo bien servido.' : 'Revisa las tarjetas de arriba y vuelve a intentarlo.'}</small></div>`; $('#qzNo').hidden = true; $('#qzYes').textContent = 'Jugar otra vez'; $('#qzScore').textContent = `${score} aciertos`; } }, 1500);
  }
  $('#qzYes').addEventListener('click', () => { if (i >= rounds.length) start(); else answer(true); });
  $('#qzNo').addEventListener('click', () => answer(false));
  start();
})();

/* ---------- patrón (defs globales + generador) ---------- */
const PATS = { arroz: ['Arroz · brandbook', C.arroz, C.rojo, C.verde], rojo: ['Rojo · brandbook', C.rojo, C.blanco, C.verde], vino: ['Vino', C.vino, C.rojo, C.arroz], crema: ['Crema', C.crema, C.vino, C.verde] };
const PG = D.pattern.grid, TW = PG.colW * 2, TH = PG.rowH * 2;
function tile(m, c) {
  let o = '';
  for (let r = -1; r < 3; r++) { const odd = ((r % 2) + 2) % 2, y = Math.floor(r / 2) * TH + (odd ? PG.row1 : 0);
    for (let k = -1; k < 4; k++) { o += `<use href="#m${(((k + r) % 2) + 2) % 2 === 0 ? 'B' : 'A'}" x="${(k * PG.colW + (odd ? PG.rowOffX : 0)).toFixed(1)}" y="${y}" fill="${m}"/><use href="#mC" x="${(k * PG.colW + (odd ? PG.c1x : PG.cx)).toFixed(1)}" y="${y + PG.cy}" fill="${c}"/>`; } }
  return o;
}
(function defs() {
  const sym = (k) => { const m = D.pattern[k]; return `<g id="m${k}" transform="translate(${m.x} ${m.y})">${m.parts.map((p) => `<path d="${p.d}"${p.eo ? ' fill-rule="evenodd"' : ''}/>`).join('')}</g>`; };
  const pats = Object.entries(PATS).map(([k, [, bg, m, c]]) => `<pattern id="pt-${k}" patternUnits="userSpaceOnUse" width="${TW}" height="${TH}" patternTransform="scale(.16)"><rect width="${TW}" height="${TH}" fill="${bg}"/>${tile(m, c)}</pattern>`).join('');
  document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${sym('A')}${sym('B')}${sym('C')}${pats}</defs></svg>`);
})();
(function patron() {
  const svg = $('#patSvg'), st = { k: 'arroz', s: 42, r: 0, m: !RM }; let off = 0, vis = false, lt = 0;
  $('#patSch').innerHTML = Object.entries(PATS).map(([k, [n, bg, m]], i) => `<button type="button" class="chip ${i ? '' : 'on'}" data-k="${k}"><span class="dot" style="--c:linear-gradient(135deg,${bg} 50%,${m} 50%)"></span>${n}</button>`).join('');
  function build() { const [, bg, m, c] = PATS[st.k]; svg.innerHTML = `<defs><pattern id="pt-live" patternUnits="userSpaceOnUse" width="${TW}" height="${TH}">${tile(m, c)}</pattern></defs><rect width="100%" height="100%" fill="${bg}"/><rect width="100%" height="100%" fill="url(#pt-live)"/>`; xf(); }
  function xf() { const p = $('#pt-live', svg); if (p) p.setAttribute('patternTransform', `rotate(${st.r}) scale(${(st.s / 100).toFixed(3)}) translate(${(off % TW).toFixed(1)} ${((off * 0.42) % TH).toFixed(1)})`); }
  function loop(ts) { if (!vis || !st.m) { lt = 0; return; } const dt = lt ? Math.min(0.05, (ts - lt) / 1000) : 0; lt = ts; off += dt * 60; xf(); requestAnimationFrame(loop); }
  new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) requestAnimationFrame(loop); }).observe(svg.parentElement);
  $('#patSch').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.k = b.dataset.k; $$('#patSch .chip').forEach((x) => x.classList.toggle('on', x === b)); build(); });
  $('#patS').addEventListener('input', (e) => { st.s = +e.target.value; $('#patSo').textContent = st.s + ' %'; xf(); });
  $('#patR').addEventListener('input', (e) => { st.r = +e.target.value; $('#patRo').textContent = st.r + '°'; xf(); });
  $('#patM').checked = st.m; $('#patM').addEventListener('change', (e) => { st.m = e.target.checked; if (st.m) requestAnimationFrame(loop); });
  $('#patSvgDl').addEventListener('click', () => download(`descargas/patron/monchef_patron_${st.k}.svg`));
  $('#patPngDl').addEventListener('click', () => download(`descargas/patron/monchef_patron_${st.k}.png`));
  build();
})();

/* ---------- aplicaciones ---------- */
(function apps() {
  const lg = (key, sc, x, y, w) => { const g = D.logos[key], s = typeof sc === 'string' ? SC[sc] : sc; return `<g transform="translate(${x} ${y}) scale(${(w / g.w).toFixed(4)})">${g.parts.map((p) => `<path d="${p.d}" fill="${s[p.r]}"${p.eo ? ' fill-rule="evenodd"' : ''}/>`).join('')}</g>`; };
  const TH = {
    clasica: { n: 'Clásica', pat: 'arroz', solid: C.verde, on: 'color', apron: C.vino, band: C.vino, ink: C.rojo },
    roja: { n: 'Roja', pat: 'rojo', solid: C.rojo, on: 'blanco', apron: C.rojo, band: C.rojo, ink: C.blanco },
    vino: { n: 'Vino', pat: 'vino', solid: C.vino, on: 'blanco', apron: C.cacao, band: C.vino, ink: C.blanco },
  };
  $$('.apth').forEach((el) => (el.innerHTML = Object.entries(TH).map(([k, t], i) => `<button type="button" class="chip ${i ? '' : 'on'}" data-k="${k}" aria-pressed="${!i}"><span class="dot" style="--c:${t.solid}"></span>${t.n}</button>`).join('')));
  const sh = (cx, cy, rx, ry, o = 0.18) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.cacao}" opacity="${o}" filter="url(#ablur)"/>`;
  const defs = `<defs><filter id="ablur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
    <linearGradient id="kraft" x1="0" x2="1"><stop offset="0" stop-color="#D4AE7E"/><stop offset=".55" stop-color="#C79F6E"/><stop offset="1" stop-color="#B98F5E"/></linearGradient>
    <linearGradient id="paper" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#F7F1EA"/><stop offset="1" stop-color="#E9DFD3"/></linearGradient>
    <linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".2" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>`;
  function render(k) {
    const t = TH[k], P = `url(#pt-${t.pat})`;
    const bag = `<svg viewBox="0 0 600 700" preserveAspectRatio="xMidYMid slice">${defs}<rect width="600" height="700" fill="${k === 'clasica' ? C.crema : t.solid}"/><rect y="560" width="600" height="140" fill="#000" opacity=".06"/>
      ${sh(320, 632, 190, 18, 0.28)}<g class="float">
      <path d="M245 222C245 130 355 130 355 222" fill="none" stroke="#9C7547" stroke-width="11" stroke-linecap="round"/>
      <path d="M432 214L486 236L488 604L440 626Z" fill="#A98153"/><path d="M432 214L486 236L470 258L440 232Z" fill="#94703F"/>
      <path d="M160 214H440L446 626H154Z" fill="url(#kraft)"/>
      <clipPath id="bagc"><path d="M160 214H440L446 626H154Z"/></clipPath>
      <rect x="150" y="488" width="300" height="140" fill="${P}" clip-path="url(#bagc)"/>
      <path d="M160 214H440L446 626H154Z" fill="url(#shade)"/>
      <path d="M232 226C232 120 368 120 368 226" fill="none" stroke="#B48A58" stroke-width="11" stroke-linecap="round"/>
      ${lg('principal', 'color', 196, 300, 208)}</g></svg>`;
    const bowl = `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice">${defs}<rect width="600" height="300" fill="#F3E7D6"/>
      ${sh(300, 262, 150, 12, 0.25)}
      <path d="M182 128H418L392 238Q300 268 208 238Z" fill="url(#paper)"/>
      <path d="M182 128H418L413 152H187Z" fill="${t.band}"/>
      ${lg('icono1', t.pat === 'arroz' ? 'color' : t.pat === 'rojo' ? 'rojo' : 'vino', 262, 166, 76)}
      <ellipse cx="300" cy="128" rx="118" ry="16" fill="#fff"/>
      <path d="M188 128Q300 40 412 128" fill="#FBF6EE"/><circle cx="252" cy="104" r="12" fill="#E86A5A"/><circle cx="276" cy="94" r="11" fill="#F08A6E"/><path d="M318 92q14-14 30 0q-8 14-30 0z" fill="${C.verde}"/><path d="M340 108q12-10 26 2q-10 10-26-2z" fill="#7FA35A"/>
      <path d="M180 128Q300 22 420 128" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-opacity=".8" stroke-width="2"/>
      <rect x="430" y="70" width="10" height="190" rx="5" fill="#9C7547" transform="rotate(22 435 165)"/><rect x="452" y="74" width="10" height="190" rx="5" fill="#B48A58" transform="rotate(26 457 169)"/></svg>`;
    const post = `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice"><rect width="400" height="400" fill="${P}"/>
      <rect x="62" y="62" width="276" height="276" rx="34" fill="${C.crema}"/>
      ${lg('icono3', 'color', 142, 92, 116)}
      <text x="200" y="268" text-anchor="middle" font-family="Mosean,Montserrat" font-size="34" fill="${C.vino}">BOWL DEL DÍA</text>
      <text x="200" y="296" text-anchor="middle" font-family="Montserrat" font-weight="600" font-size="15" fill="${C.rojo}">Teriyaki de salmón</text></svg>`;
    const story = `<svg viewBox="0 0 225 400" preserveAspectRatio="xMidYMid meet"><rect width="225" height="400" fill="${t.solid}"/>
      ${[0, 1, 2].map((i) => `<rect x="${14 + i * 67}" y="14" width="63" height="3" rx="1.5" fill="#fff" opacity="${i ? 0.45 : 0.95}"/>`).join('')}
      ${lg('principal', t.on, 32, 120, 161)}
      <text x="112" y="268" text-anchor="middle" font-family="Mosean,Montserrat" font-size="40" fill="${t.on === 'color' ? C.vino : C.blanco}">PIDE YA</text>
      <rect x="52" y="300" width="121" height="38" rx="19" fill="${t.on === 'color' ? C.vino : C.blanco}"/><text x="112" y="324" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="13" fill="${t.on === 'color' ? C.crema : t.solid}">Domicilios</text></svg>`;
    const apron = `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice">${defs}<rect width="600" height="300" fill="#EFE2D2"/>
      <path d="M248 46Q300 -40 352 46" fill="none" stroke="${t.apron}" stroke-width="9"/>
      <path d="M160 138L60 150M440 138L540 150" stroke="${t.apron}" stroke-width="9" stroke-linecap="round"/>
      <path d="M246 40H354V112Q400 118 440 136L452 310H148L160 136Q200 118 246 112Z" fill="${t.apron}"/>
      <path d="M246 40H354V112Q400 118 440 136L452 310H148L160 136Q200 118 246 112Z" fill="url(#shade)"/>
      <rect x="250" y="206" width="100" height="62" rx="6" fill="#000" opacity=".12"/><rect x="250" y="206" width="100" height="62" rx="6" fill="none" stroke="#fff" stroke-opacity=".35" stroke-dasharray="4 4"/>
      ${lg('principal', 'blanco', 256, 58, 88)}</svg>`;
    const cards = `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice">${defs}<rect width="600" height="300" fill="${t.solid}"/>
      ${sh(250, 250, 170, 14, 0.3)}
      <g transform="rotate(-9 230 150)"><rect x="80" y="62" width="300" height="172" rx="10" fill="${P}"/>${lg('icono1', t.pat === 'rojo' ? 'blanco' : t.pat === 'vino' ? 'rojo' : 'color', 300, 180, 54)}</g>
      <g transform="rotate(5 380 160)"><rect x="232" y="78" width="300" height="172" rx="10" fill="${C.crema}"/>${lg('principal', 'color', 298, 120, 168)}</g></svg>`;
    const fig = ([c, s, n]) => `<figure class="app ${c}">${s}<figcaption>${n}</figcaption></figure>`;
    $('#appGrid1').innerHTML = [['a1 tall', bag, 'Bolsa kraft'], ['a2', bowl, 'Bowl para llevar'], ['a6', cards, 'Tarjetas']].map(fig).join('');
    $('#appGrid2').innerHTML = [['a3', post, 'Post · redes'], ['a4 story', story, 'Historia 9:16'], ['a5', apron, 'Delantal']].map(fig).join(''); $('#appGrid2 .story').style.background = t.solid;
    $$('#appGrid1,#appGrid2').forEach((g) => g.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 450 }));
  }
  $$('.apth').forEach((el) => el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('.apth .chip').forEach((x) => { const on = x.dataset.k === b.dataset.k; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); }); render(b.dataset.k); }));
  render('clasica');
})();

/* ---------- intros ---------- */
(function intros() {
  const pl = $('#player'), pc = $('#pc'), ctx = pc.getContext('2d'), I = window.MCIntros;
  const st = { id: 'salteado', bg: 'verde', fmt: '16x9', t: 0, play: !RM }; let d = 1, cw = 0, ch = 0, vis = false, lt = 0;
  $('#inList').innerHTML = I.LIST.map((x, i) => `<button type="button" class="in-item ${i ? '' : 'on'}" data-id="${x.id}"><b>${x.name}</b><small>${x.desc}</small></button>`).join('');
  const PLAY = '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z" fill="#fff"/></svg>', PAUSE = '<svg viewBox="0 0 16 16"><path d="M4 2h3v12H4zM9 2h3v12H9z" fill="#fff"/></svg>';
  function size() { const pw = pl.clientWidth, ph = pl.clientHeight; let W, H; if (st.fmt === '16x9') { W = Math.min(pw, (ph * 16) / 9); H = (W * 9) / 16; } else { H = Math.min(ph, (pw * 16) / 9); W = (H * 9) / 16; } W = Math.round(W); H = Math.round(H); d = fitCanvas(pc, W, H); pc.style.width = W + 'px'; pc.style.height = H + 'px'; cw = W; ch = H; draw(); }
  function draw() { if (!cw) return; ctx.setTransform(d, 0, 0, d, 0, 0); I.draw(ctx, cw, ch, st.t, st.id, st.bg); $('#scrub').value = Math.round(Math.min(st.t, I.DUR) * 1000); $('#ptime').textContent = fmt(Math.min(st.t, I.DUR)) + ' s'; }
  function ui() { const b = $('#pp'); b.innerHTML = st.play ? PAUSE : PLAY; b.setAttribute('aria-label', st.play ? 'Pausar' : 'Reproducir'); }
  function loop(ts) { if (!vis || !st.play) { lt = 0; return; } const dt = lt ? Math.min(0.05, (ts - lt) / 1000) : 0; lt = ts; st.t += dt; if (st.t > I.DUR + 1.2) st.t = 0; draw(); requestAnimationFrame(loop); }
  const go = () => { if (vis && st.play) requestAnimationFrame(loop); };
  new IntersectionObserver((es) => { vis = es[0].isIntersecting; go(); }).observe(pl);
  new ResizeObserver(size).observe(pl);
  $('#pp').addEventListener('click', () => { st.play = !st.play; if (st.play && st.t >= I.DUR) st.t = 0; ui(); go(); });
  $('#scrub').addEventListener('input', (e) => { st.play = false; ui(); st.t = +e.target.value / 1000; draw(); });
  $('#inList').addEventListener('click', (e) => { const b = e.target.closest('.in-item'); if (!b) return; st.id = b.dataset.id; st.t = 0; st.play = true; $$('.in-item').forEach((x) => x.classList.toggle('on', x === b)); ui(); draw(); go(); });
  const seg = (id, key) => $(id).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st[key] = b.dataset.v; $$(id + ' button').forEach((x) => x.classList.toggle('on', x === b)); st.t = 0; key === 'fmt' ? size() : draw(); });
  seg('#inBg', 'bg'); seg('#inFmt', 'fmt');
  $('#inDl').addEventListener('click', () => download(`descargas/intros/monchef_intro_${st.id}_${st.bg}_${st.fmt}.mp4`));
  document.fonts.ready.then(size); ui();
})();

/* ---------- descargas ---------- */
(function descargas() {
  const LV = Object.keys(SC).map((k) => ({ k, n: SCN[k], sw: SWC[k] }));
  const MK = [['principal', 'principal', 'Marca principal', 'Uso corporativo', 'logos'], ['secundaria', 'secundaria', 'Marca secundaria', 'Publicidad y redes', 'logos'], ['icono1', 'icono-1', 'Ícono 1 · MON en bowl', 'Avatar, favicon, app', 'iconos'], ['icono2', 'icono-2', 'Ícono 2 · MON servido', 'Variante secundaria', 'iconos'], ['icono3', 'icono-3', 'Ícono 3 · MON CHEF', 'Sello', 'iconos']];
  const kb = (n) => (n > 1048576 ? fmt(n / 1048576) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  const items = [
    ...MK.map(([key, slug, t, s, cat]) => ({ cat, t, s, key, vars: LV, fm: ['svg', 'pdf', 'png', 'jpg'], url: (v, f) => `descargas/logos/${slug}/monchef_${slug}_${v}.${f}` })),
    { cat: 'patron', t: 'Patrón', s: 'Módulo repetible · SVG vectorial y PNG', vars: Object.entries(PATS).map(([k, [n, bg, m]]) => ({ k, n, sw: `linear-gradient(135deg,${bg} 50%,${m} 50%)` })), fm: ['svg', 'png'], url: (v, f) => `descargas/patron/monchef_patron_${v}.${f}`, pat: 1 },
    { cat: 'sistema', t: 'Paleta de color', s: 'Adobe ASE · CSS · JSON · Design tokens', vars: [], fm: ['ase', 'css', 'json', 'tokens'], url: (v, f) => f === 'tokens' ? 'descargas/paleta/monchef_tokens.json' : `descargas/paleta/monchef_paleta.${f}`, pal: 1 },
    { cat: 'sistema', t: 'Tipografías', s: 'Montserrat 18 estilos TTF · OFL', vars: [], fm: ['zip'], url: () => 'descargas/tipografias/monchef_tipografias.zip', font: 1 },
    ...window.MCIntros.LIST.map((x) => ({ cat: 'intros', t: 'Intro · ' + x.name, s: 'MP4 · 5 s · 1080p', vars: [{ k: 'verde', n: 'Fondo verde', sw: C.verde }, { k: 'rojo', n: 'Fondo rojo', sw: C.rojo }], fm: ['16:9', '9:16'], url: (v, f) => `descargas/intros/monchef_intro_${x.id}_${v}_${f.replace(':', 'x')}.mp4`, anim: 1 })),
    { cat: 'kits', t: 'Kit de logos e íconos', s: '5 marcas × 5 colores × 4 formatos' + (SIZES.logos ? ' · ' + kb(SIZES.logos) : ''), vars: [], fm: ['zip'], url: () => 'descargas/kits/monchef-kit-logos.zip', kit: 1 },
  ];
  if (SIZES.completo) $('#kitInfo').textContent = `Logos, íconos, patrón, paleta, tipografías e intros en un solo ZIP · ${kb(SIZES.completo)}`;
  $('#kitBtn').addEventListener('click', () => download('descargas/kits/monchef-kit-completo.zip'));
  const CATS = [['marcas', 'Logos e íconos'], ['patron', 'Patrón'], ['sistema', 'Color y tipografía'], ['intros', 'Intros'], ['kits', 'Kits']];
  let cat = 'marcas';
  $('#dlF').innerHTML = CATS.map(([k, n], i) => `<button type="button" class="chip ${i ? '' : 'on'}" data-c="${k}">${n}</button>`).join('');
  const DLI = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1v7M3 5.5L6 8.5 9 5.5M1.5 11h9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
  function thumb(it, v) {
    if (it.key) { const bg = v === 'blanco' ? C.rojo : v === 'cacao' ? C.blanco : C.crema; return [bg, logo(it.key, v)]; }
    if (it.pat) return [C.crema, `<svg viewBox="0 0 72 56" style="max-height:none;width:100%;height:100%"><rect width="72" height="56" fill="url(#pt-${v})" transform="scale(.6)" style="transform-box:fill-box"/></svg>`];
    if (it.pal) return ['#fff', `<svg viewBox="0 0 60 40" style="max-height:none;width:100%;height:100%">${[C.rojo, C.vino, C.verde, C.arroz, C.cacao].map((c, i) => `<rect x="${i * 12}" width="12" height="40" fill="${c}"/>`).join('')}</svg>`];
    if (it.font) return [C.vino, `<span style="font:400 28px/1 var(--title);color:${C.crema}">Aa</span>`];
    if (it.anim) return [v === 'rojo' ? C.rojo : C.verde, `<svg viewBox="0 0 16 16" style="width:22px;height:22px"><circle cx="8" cy="8" r="8" fill="${C.cacao}"/><path d="M6 4.5v7l5.5-3.5z" fill="#fff"/></svg>`];
    return [C.rojo, `<span style="font:400 20px/1 var(--title);color:#fff">ZIP</span>`];
  }
  function row(it, id) {
    const v = it.vars[0] ? it.vars[0].k : '', [bg, th] = thumb(it, v);
    return `<div class="dl-r" data-id="${id}" data-v="${v}"><span class="th" style="background:${bg}">${th}</span><span class="nm"><b>${esc(it.t)}</b><small>${esc(it.s)}</small></span>
      <span class="cs">${it.vars.map((x, j) => `<button type="button" class="${j ? '' : 'on'}" data-v="${x.k}" style="--c:${x.sw}" title="${esc(x.n)}" aria-label="${esc(x.n)}"></button>`).join('')}${it.vars.length ? `<span class="lbl">${esc(it.vars[0].n)}</span>` : ''}</span>
      <span class="fm">${it.fm.map((f) => `<button type="button" data-f="${f}">${DLI}${f.toUpperCase()}</button>`).join('')}</span></div>`;
  }
  function render() { $('#dlT').innerHTML = items.map((it, i) => (it.cat === cat || (cat === 'marcas' && (it.cat === 'logos' || it.cat === 'iconos')) ? row(it, i) : '')).join(''); $('#dlT').scrollTop = 0; }
  $('#dlF').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; cat = b.dataset.c; $$('#dlF .chip').forEach((x) => x.classList.toggle('on', x === b)); render(); });
  $('#dlT').addEventListener('click', (e) => {
    const r = e.target.closest('.dl-r'); if (!r) return; const it = items[+r.dataset.id];
    const vb = e.target.closest('.cs button');
    if (vb) { r.dataset.v = vb.dataset.v; $$('.cs button', r).forEach((x) => x.classList.toggle('on', x === vb)); $('.lbl', r).textContent = vb.title; const [bg, th] = thumb(it, vb.dataset.v); const t = $('.th', r); t.style.background = bg; t.innerHTML = th; return; }
    const fb = e.target.closest('.fm button'); if (fb) download(it.url(r.dataset.v, fb.dataset.f));
  });
  render();
})();
}
