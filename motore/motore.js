/* Motore delle lezioni animate di Statistica.
   Derivato dalle presentazioni di Geometria: ogni slide è una funzione pura del passo raggiunto,
   quindi avanti e indietro funzionano sempre. Vedi ISTRUZIONI.md per scrivere un episodio. */
(() => {
  'use strict';

  /* ---------- colori: il significato è fisso in tutti gli episodi ---------- */
  const C = {
    dato: '#4C9FEA', teoria: '#CC9317', due: '#D36BC0', stima: '#1BA881', errore: '#E8605A',
    ink: '#E8E6E1', muted: '#98A2B1', linea: '#34435A', fondo: '#0A0E14', pannello: '#131A25'
  };
  const FMATH = '"STIX Two Text", "Times New Roman", serif';
  const FUI = '"Space Grotesk", system-ui, sans-serif';

  /* ---------- matematica ---------- */
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const mix = (a, b, t) => typeof a === 'number' ? a + (b - a) * t : a.map((x, i) => mix(x, b[i], t));
  const sp = (p, a, b) => ease(clamp((p - a) / (b - a)));
  const num = (x, d = 2) => { let s = x.toFixed(d); if (+s === 0) s = s.replace('-', ''); return s.replace('-', '−'); };
  const somma = a => a.reduce((s, x) => s + x, 0);
  const media = a => somma(a) / a.length;
  const devst = a => { const m = media(a); return Math.sqrt(somma(a.map(x => (x - m) ** 2)) / (a.length - 1)); };
  const covar = (a, b) => { const p = media(a), q = media(b); return somma(a.map((x, i) => (x - p) * (b[i] - q))) / (a.length - 1); };
  const pdfN = (x, m = 0, s = 1) => Math.exp(-.5 * ((x - m) / s) ** 2) / (s * Math.sqrt(2 * Math.PI));
  function erf(x) {
    const a = Math.abs(x); if (a > 6) return Math.sign(x);
    let t = a, sum = a, n = 0;
    if (a < 3) { while (Math.abs(t) > 1e-16 * Math.abs(sum) && n < 200) { n++; t *= -a * a / n; sum += t / (2 * n + 1); } return Math.sign(x) * sum * 2 / Math.sqrt(Math.PI); }
    let f = 0; for (let k = 60; k > 0; k--) f = k / 2 / (a + f);
    return Math.sign(x) * (1 - Math.exp(-a * a) / (Math.sqrt(Math.PI) * (a + f)));
  }
  const cdfN = (x, m = 0, s = 1) => .5 * (1 + erf((x - m) / (s * Math.SQRT2)));
  function invN(p) { let a = -9, b = 9; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; cdfN(c) < p ? a = c : b = c; } return (a + b) / 2; }
  /* generatore ripetibile: stesso seme, stessa simulazione */
  function caso(seme = 1) {
    let a = seme >>> 0;
    const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    r.gauss = (m = 0, s = 1) => m + s * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    r.intero = (a, b) => a + Math.floor(r() * (b - a + 1));
    return r;
  }

  /* ---------- scena: coordinate logiche fisse 16 x 14, y verso l'alto ---------- */
  const LW = 16, LH = 14;
  let cv, ctx, strato, W = 0, H = 0, dpr = 1, s = 1, ox = 0, oy = 0, fk = 1, sporco = true;
  const S = p => [ox + p[0] * s, oy - p[1] * s];
  const inv = (X, Y) => [(X - ox) / s, (oy - Y) / s];
  function misura() {
    const r = document.getElementById('stage').getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr));
    W = cv.width; H = cv.height;
    s = Math.min(W / LW, H / LH); ox = (W - LW * s) / 2; oy = H - (H - LH * s) / 2;
    fk = clamp(s / dpr / 50, .56, 1.4) * dpr; sporco = true;
  }
  const px = n => n * fk;

  function traccia(al, col, w, dash, fn) {
    if (!(al > .004)) return;
    ctx.save(); ctx.globalAlpha = Math.min(1, al); ctx.strokeStyle = col; ctx.lineWidth = px(w); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash.map(px));
    ctx.beginPath(); fn(); ctx.stroke(); ctx.restore();
  }
  /* o = { al, w, dash } in tutte le primitive */
  function seg(a, b, col = C.ink, o = {}) { const A = S(a), B = S(b); traccia(o.al ?? 1, col, o.w ?? 2, o.dash, () => { ctx.moveTo(...A); ctx.lineTo(...B); }); }
  function spezzata(pts, col = C.ink, o = {}) {
    const n = pts.length, f = clamp(o.fino ?? 1) * (n - 1); if (n < 2 || f <= 0) return;
    traccia(o.al ?? 1, col, o.w ?? 2.5, o.dash, () => {
      ctx.moveTo(...S(pts[0])); const k = Math.floor(f);
      for (let i = 1; i <= k; i++) ctx.lineTo(...S(pts[i]));
      if (k < n - 1) ctx.lineTo(...S(mix(pts[k], pts[k + 1], f - k)));
    });
  }
  function poligono(pts, col, o = {}) {
    const al = o.al ?? 1; if (!(al > .004) || pts.length < 3) return;
    ctx.save(); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...S(p)) : ctx.moveTo(...S(p))); ctx.closePath();
    ctx.globalAlpha = Math.min(1, al * (o.pieno ?? .3)); ctx.fillStyle = col; ctx.fill();
    if (o.bordo !== false) { ctx.globalAlpha = Math.min(1, al); ctx.strokeStyle = o.bordo || col; ctx.lineWidth = px(o.w ?? 1.5); ctx.lineJoin = 'round'; ctx.stroke(); }
    ctx.restore();
  }
  /* rettangolo: angolo in basso a sinistra, larghezza, altezza; o.r = raggio (unità logiche) */
  function rett(x, y, w, h, col, o = {}) {
    const al = o.al ?? 1; if (!(al > .004)) return;
    const [X, Y] = S([x, y + h]); ctx.save(); ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(X, Y, w * s, h * s, Math.max(0, Math.min((o.r ?? 0), Math.abs(w) / 2, Math.abs(h) / 2)) * s) : ctx.rect(X, Y, w * s, h * s);
    ctx.globalAlpha = Math.min(1, al * (o.pieno ?? .3)); ctx.fillStyle = col; ctx.fill();
    if (o.bordo !== false) { ctx.globalAlpha = Math.min(1, al); ctx.strokeStyle = o.bordo || col; ctx.lineWidth = px(o.w ?? 1.5); ctx.stroke(); }
    ctx.restore();
  }
  function punto(p, col = C.dato, o = {}) {
    const al = o.al ?? 1; if (!(al > .004)) return; const A = S(p);
    ctx.save(); ctx.globalAlpha = Math.min(1, al); ctx.fillStyle = col; ctx.strokeStyle = C.fondo; ctx.lineWidth = px(1.5);
    ctx.beginPath(); ctx.arc(A[0], A[1], px(o.r ?? 5), 0, 7); ctx.fill(); if (o.anello !== false) ctx.stroke(); ctx.restore();
  }
  /* cerchio con raggio in unità logiche */
  function cerchio(p, r, col, o = {}) {
    const al = o.al ?? 1; if (!(al > .004)) return; const A = S(p);
    ctx.save(); ctx.beginPath(); ctx.arc(A[0], A[1], Math.max(0, r * s), 0, 7);
    if (o.pieno) { ctx.globalAlpha = Math.min(1, al * o.pieno); ctx.fillStyle = col; ctx.fill(); }
    if (o.dash) ctx.setLineDash(o.dash.map(px));
    if (o.bordo !== false) { ctx.globalAlpha = Math.min(1, al); ctx.strokeStyle = o.bordo || col; ctx.lineWidth = px(o.w ?? 2); ctx.stroke(); }
    ctx.restore();
  }
  function freccia(a, b, col = C.ink, o = {}) {
    const al = o.al ?? 1; if (!(al > .004)) return;
    const A = S(a), B = S(b), dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); if (L < 1.5 * dpr) return;
    const ux = dx / L, uy = dy / L, h = Math.min(px(o.punta ?? 12), L * .5), hw = h * .55, w = px(o.w ?? 2.6);
    ctx.save(); ctx.globalAlpha = Math.min(1, al); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
    if (o.dash) ctx.setLineDash(o.dash.map(px));
    const testa = (X, Y, vx, vy) => { ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - vx * h - vy * hw, Y - vy * h + vx * hw); ctx.lineTo(X - vx * h + vy * hw, Y - vy * h - vx * hw); ctx.closePath(); ctx.fill(); };
    const q = o.doppia ? h * .8 : 0;
    ctx.beginPath(); ctx.moveTo(A[0] + ux * q, A[1] + uy * q); ctx.lineTo(B[0] - ux * h * .8, B[1] - uy * h * .8); ctx.stroke(); ctx.setLineDash([]);
    testa(B[0], B[1], ux, uy); if (o.doppia) testa(A[0], A[1], -ux, -uy); ctx.restore();
    if (o.testo) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; testo(o.testo, m, o.colTesto || C.ink, { al, dy: o.dy ?? -13, dx: o.dx ?? 0, size: o.size }); }
  }
  /* graffa orizzontale fra x1 e x2, alla quota y; verso = 1 apre in alto, -1 in basso */
  function graffa(x1, x2, y, col, o = {}) {
    const v = o.verso ?? 1, h = .28 * v, m = (x1 + x2) / 2;
    spezzata([[x1, y], [x1, y + h], [m, y + h], [m, y + 2 * h], [m, y + h], [x2, y + h], [x2, y]], col, { w: 2, al: o.al });
    if (o.testo) testo(o.testo, [m, y + 3.4 * h], o.colTesto || C.ink, { al: o.al, size: o.size, ui: o.ui });
  }

  /* ---------- etichette ---------- */
  let coda = [], ostacoli = [], problemi = [], prova = false;
  const font = o => { const z = px(o.size || 19); return o.ui ? `${o.peso || 500} ${z * .78}px ${FUI}` : `${o.dritto ? '' : 'italic '}500 ${z}px ${FMATH}`; };
  /* etichetta che si sposta da sola se ne coprirebbe un'altra. o: { al, size, ui, align, base, dx, dy, ferma } */
  function testo(str, p, col = C.ink, o = {}) {
    const al = o.al ?? 1; if (!(al > .004) || str === '' || str == null) return; const A = S(p);
    coda.push({ str: String(str), col, o, al: Math.min(1, al), x: A[0] + px(o.dx || 0), y: A[1] + px(o.dy || 0) });
  }
  /* scritta fissa: non si sposta mai (numeri degli assi, tabelle) */
  const scritta = (str, p, col, o = {}) => testo(str, p, col, { ...o, ferma: true });
  function scatola(L) {
    ctx.font = font(L.o); const w = ctx.measureText(L.str).width, h = px(L.o.size || 19) * (L.o.ui ? .95 : 1.1), a = L.o.align || 'center', b = L.o.base || 'middle';
    return [a === 'left' ? L.x : a === 'right' ? L.x - w : L.x - w / 2, b === 'top' ? L.y : b === 'bottom' ? L.y - h : L.y - h / 2, w, h];
  }
  const tocca = (a, b, m) => a[0] < b[0] + b[2] + m && b[0] < a[0] + a[2] + m && a[1] < b[1] + b[3] + m && b[1] < a[1] + a[3] + m;
  const DIR = [[0, -1], [0, 1], [1, 0], [-1, 0], [.71, -.71], [-.71, -.71], [.71, .71], [-.71, .71]];
  function etichette() {
    const messi = ostacoli.slice(), m = 1.5 * dpr, nota = (t, L) => { if (prova && L.al > .5) problemi.push(t + ': "' + L.str + '"'); };
    coda.sort((a, b) => (b.o.ferma ? 1 : 0) - (a.o.ferma ? 1 : 0));
    for (const L of coda) {
      const b = scatola(L), h = b[3]; let ok = null;
      if (L.o.ferma) {
        ok = { dx: 0, dy: 0, box: b };
        if (messi.some(q => tocca(b, q, -2 * dpr))) nota('scritta sovrapposta', L);
      } else cerca: for (const r of [0, .4, .8, 1.3, 1.9, 2.6, 3.4]) for (const [ux, uy] of r ? DIR : [[0, 0]]) {
        const c = [b[0] + ux * r * h, b[1] + uy * r * h, b[2], h];
        if (c[0] < 2 || c[1] < 2 || c[0] + c[2] > W - 2 || c[1] + c[3] > H - 2 || messi.some(q => tocca(c, q, m))) continue;
        ok = { dx: ux * r * h, dy: uy * r * h, box: c }; break cerca;
      }
      if (!ok) { ok = { dx: 0, dy: 0, box: b }; nota('etichetta senza posto', L); }
      const c = ok.box; if (c[0] < -1 || c[1] < -1 || c[0] + c[2] > W + 1 || c[1] + c[3] > H + 1) nota('fuori dalla scena', L);
      if (L.al > .3) messi.push(ok.box);
      ctx.save(); ctx.globalAlpha = L.al; ctx.font = font(L.o); ctx.textAlign = L.o.align || 'center'; ctx.textBaseline = L.o.base || 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = px(4.5); ctx.strokeStyle = L.o.alone || C.fondo; if (L.o.alone !== false) ctx.strokeText(L.str, L.x + ok.dx, L.y + ok.dy);
      ctx.fillStyle = L.col; ctx.fillText(L.str, L.x + ok.dx, L.y + ok.dy); ctx.restore();
    }
    coda = []; ostacoli = [];
  }
  /* riquadro in alto a sinistra della scena: una o due righe */
  function didascalia(righe, al = 1) {
    if (!Array.isArray(righe)) righe = [righe]; righe = righe.filter(Boolean); if (!(al > .004) || !righe.length) return;
    let fs = px(14.5); const pad = px(9); ctx.save(); ctx.globalAlpha = al; ctx.font = `500 ${fs}px ${FUI}`;
    let wm = Math.max(...righe.map(r => ctx.measureText(r).width)); const max = W - px(24) - 2 * pad;
    if (wm > max) { fs *= max / wm; wm = max; ctx.font = `500 ${fs}px ${FUI}`; if (prova && fs < px(11)) problemi.push('didascalia troppo lunga: "' + righe.join(' / ') + '"'); }
    const lh = fs * 1.45, x = px(12), y = px(12), w = wm + 2 * pad, h = righe.length * lh + pad * 1.2;
    ctx.fillStyle = 'rgba(19,26,37,.92)'; ctx.strokeStyle = C.linea; ctx.lineWidth = dpr; ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, px(8)) : ctx.rect(x, y, w, h); ctx.fill(); ctx.stroke(); ostacoli.push([x, y, w, h]);
    ctx.fillStyle = C.ink; ctx.textBaseline = 'middle'; righe.forEach((r, i) => ctx.fillText(r, x + pad, y + pad * .6 + lh * (i + .5))); ctx.restore();
  }

  /* ---------- formule LaTeX sulla scena ---------- */
  const cache = new Map(); let usate = new Map();
  /* formula(tex, [x,y], { al, size, col, align: 'left'|'right'|'center' }) */
  function formula(tex, p, o = {}) {
    const al = o.al ?? 1; if (!(al > .004) || !window.MathJax || !MathJax.tex2svg) return;
    const n = (usate.get(tex) || 0) + 1; usate.set(tex, n); const key = tex + '\u0001' + n;
    let F = cache.get(key);
    if (!F) {
      const el = document.createElement('div'); el.style.fontSize = '40px';
      try { el.appendChild(MathJax.tex2svg(tex, { display: true })); } catch (e) { el.textContent = tex; }
      const mc = el.querySelector('mjx-container'); if (mc) { mc.removeAttribute('display'); mc.style.display = 'inline-block'; }
      if (el.querySelector('[data-mml-node="merror"]') || !mc) problemi.push('formula sbagliata: ' + tex);
      strato.appendChild(el); const r = el.getBoundingClientRect(); F = { el, w: r.width / 40, h: r.height / 40 }; cache.set(key, F);
    }
    const f = px(o.size || 22) / dpr, w = F.w * f, h = F.h * f, A = S(p).map(v => v / dpr);
    const x = o.align === 'left' ? A[0] : o.align === 'right' ? A[0] - w : A[0] - w / 2, y = A[1] - h / 2;
    F.el.style.cssText = `font-size:${f}px;transform:translate(${x}px,${y}px);opacity:${Math.min(1, al)};color:${o.col || C.ink}`;
    if (al > .3) {
      const b = [x * dpr, y * dpr, w * dpr, h * dpr];
      if (prova && al > .5) {
        if (b[0] < -1 || b[1] < -1 || b[0] + b[2] > W + 1 || b[1] + b[3] > H + 1) problemi.push('formula fuori dalla scena: ' + tex);
        if (ostacoli.some(q => tocca(b, q, -2 * dpr))) problemi.push('formula sovrapposta: ' + tex);
      }
      ostacoli.push(b);
    }
  }
  function chiudiFormule() { for (const [k, F] of cache) { const [tex, n] = k.split('\u0001'); if ((usate.get(tex) || 0) < +n) F.el.style.opacity = 0; } usate = new Map(); }

  /* ---------- grafici ---------- */
  const passo = (a, b, n = 6) => { const g = (b - a) / n, e = 10 ** Math.floor(Math.log10(g)), m = g / e; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * e; };
  /* grafico({ x:[a,b], y:[c,d], in:[x0,y0,largh,alt] }) -> oggetto con i metodi qui sotto */
  function grafico(o) {
    const [bx, by, bw, bh] = o.in || [1.6, 1.6, 13.4, 10.4], [xa, xb] = o.x, [ya, yb] = o.y || [0, 1], g = { o };
    const X = x => bx + (x - xa) / (xb - xa) * bw, Y = y => by + (y - ya) / (yb - ya) * bh;
    g.p = (x, y) => [X(x), Y(y)]; g.X = X; g.Y = Y;
    g.inv = p => [xa + (p[0] - bx) / bw * (xb - xa), ya + (p[1] - by) / bh * (yb - ya)];
    /* assi({ tx, ty, nx, ny, dx, dy, griglia, al }): tx/ty = tacche (array, [valore,'testo'] o false); nx/ny = nomi; dx/dy = decimali */
    g.assi = (a = {}) => {
      const al = a.al ?? 1, auto = (p, q, n) => { const st = passo(p, q, n), r = []; for (let v = Math.ceil(p / st - 1e-9) * st; v <= q + 1e-9 * Math.abs(st); v += st) r.push(v); return r; };
      const tx = a.tx === false ? [] : a.tx || auto(xa, xb, 7), ty = a.ty === false ? [] : a.ty || auto(ya, yb, 5);
      const dec = L => { const v = L.filter(t => typeof t === 'number'); for (let d = 0; d < 6; d++) if (v.every(t => Math.abs(t * 10 ** d - Math.round(t * 10 ** d)) < 1e-6 * 10 ** d + 1e-9)) return d; return 6; };
      const y0 = Y(clamp(0, ya, yb)), dX = a.dx ?? dec(tx), dY = a.dy ?? dec(ty);
      if (a.griglia !== false) ty.forEach(t => { const v = Array.isArray(t) ? t[0] : t; seg([bx, Y(v)], [bx + bw, Y(v)], C.muted, { w: 1, al: .16 * al }); });
      seg([bx, y0], [bx + bw, y0], C.muted, { w: 1.4, al: .8 * al });
      if (ty.length || a.assey) seg([bx, by], [bx, by + bh], C.muted, { w: 1.4, al: .5 * al });
      tx.forEach(t => { const [v, q] = Array.isArray(t) ? t : [t, num(t, dX)]; seg([X(v), y0], [X(v), y0 - .14], C.muted, { w: 1.3, al: .8 * al }); scritta(q, [X(v), y0 - .48], C.muted, { ui: true, size: a.size || 17, al }); });
      ty.forEach(t => { const [v, q] = Array.isArray(t) ? t : [t, num(t, dY)]; scritta(q, [bx - .18, Y(v)], C.muted, { ui: true, size: a.size || 17, al, align: 'right' }); });
      if (a.nx) scritta(a.nx, [bx + bw, y0 - 1.08], C.ink, { ui: true, size: 18, al, align: 'right' });
      if (a.ny) scritta(a.ny, [bx - .1, by + bh + .42], C.ink, { ui: true, size: 18, al, align: 'left' });
      return g;
    };
    /* curva(f, colore, { da, a, fino, al, w, dash }) ; fino 0..1 la disegna progressivamente */
    g.curva = (f, col = C.teoria, c = {}) => {
      const a = c.da ?? xa, b = c.a ?? xb, n = c.n || 220, v = []; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; v.push([X(x), Y(f(x))]); }
      spezzata(v, col, { w: 2.8, ...c }); return g;
    };
    /* area(f, a, b, colore, { al, pieno }) sotto la curva, da y = 0 */
    g.area = (f, a, b, col = C.teoria, c = {}) => {
      if (b <= a) return g; const n = c.n || 120, v = [[X(a), Y(0)]]; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; v.push([X(x), Y(f(x))]); } v.push([X(b), Y(0)]);
      poligono(v, col, { pieno: .38, bordo: false, ...c }); return g;
    };
    /* isto([x...], [n...], larghezza, colore, { al, cresci, col: i => colore }) */
    g.isto = (xs, ns, dx, col = C.dato, c = {}) => {
      const gap = Math.min(.05, dx / (xb - xa) * bw * .06);
      xs.forEach((x, i) => { const k = typeof c.cresci === 'function' ? c.cresci(i) : c.cresci ?? 1, h = (Y(ns[i]) - Y(0)) * k; if (h > .002) rett(X(x - dx / 2) + gap / 2, Y(0), X(x + dx / 2) - X(x - dx / 2) - gap, h, c.colore ? c.colore(i) : col, { pieno: .55, w: 1.2, r: .06, al: c.al }); }); return g;
    };
    /* linea verticale / orizzontale con etichetta in cima */
    g.vert = (x, col = C.ink, c = {}) => { const y1 = c.y ?? yb; seg([X(x), Y(c.da ?? 0)], [X(x), Y(y1)], col, { w: 2, ...c }); if (c.testo) testo(c.testo, [X(x), Y(y1)], c.colTesto || C.ink, { al: c.al, dy: -13, size: c.size, ui: c.ui }); return g; };
    g.oriz = (y, col = C.ink, c = {}) => { seg([X(c.da ?? xa), Y(y)], [X(c.a ?? xb), Y(y)], col, { w: 2, ...c }); if (c.testo) testo(c.testo, [X(c.a ?? xb), Y(y)], c.colTesto || C.ink, { al: c.al, dy: -13, align: 'right', size: c.size, ui: c.ui }); return g; };
    g.punto = (x, y, col, c) => { punto([X(x), Y(y)], col, c); return g; };
    /* punto con barra d'errore verticale (ey) e/o orizzontale (ex) */
    g.errore = (x, y, ex, ey, col = C.dato, c = {}) => {
      const k = .13, z = { w: 2, al: c.al };
      if (ey) { seg([X(x), Y(y - ey)], [X(x), Y(y + ey)], col, z); for (const q of [y - ey, y + ey]) seg([X(x) - k, Y(q)], [X(x) + k, Y(q)], col, z); }
      if (ex) { seg([X(x - ex), Y(y)], [X(x + ex), Y(y)], col, z); for (const q of [x - ex, x + ex]) seg([X(q), Y(y) - k], [X(q), Y(y) + k], col, z); }
      punto([X(x), Y(y)], col, { al: c.al }); return g;
    };
    return g;
  }
  /* tabella({ x, y, cw:[...], rh, righe:[[...]], al, vis:(r,c)=>alfa, col:(r,c)=>colore, evid:(r,c)=>colore|null, size }) ; (x,y) = angolo in alto a sinistra */
  function tabella(o) {
    const rh = o.rh || .8, al = o.al ?? 1, tot = somma(o.cw);
    o.righe.forEach((R, r) => {
      let x = o.x; const y = o.y - rh * r;
      R.forEach((v, c) => {
        const a = al * (o.vis ? o.vis(r, c) : 1), e = o.evid && o.evid(r, c); if (e) rett(x + .04, y - rh + .04, o.cw[c] - .08, rh - .08, e, { pieno: .24, bordo: false, r: .1, al: a });
        scritta(v, [x + o.cw[c] / 2, y - rh / 2], (o.col && o.col(r, c)) || (r === 0 && o.testa !== false ? C.muted : C.ink), { ui: true, size: o.size || 19, al: a, alone: false }); x += o.cw[c];
      });
      if (r < o.righe.length - 1) seg([o.x, y - rh], [o.x + tot, y - rh], C.linea, { w: r === 0 && o.testa !== false ? 1.6 : 1, al: al * (o.vis ? Math.max(...R.map((_, c) => o.vis(r, c))) : 1) });
    });
  }

  /* ---------- stato della lezione ---------- */
  const $ = i => document.getElementById(i);
  let LEZ = null, slides = [], sezioni = [], cur = 0, step = 0, prog = [], target = [], st = {}, t0 = 0;
  const calmo = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const P = k => k > slides[cur]._n ? 0 : ease(clamp(prog[k] ?? 0));
  P.lin = k => k > slides[cur]._n ? 0 : clamp(prog[k] ?? 0); /* senza easing: per accumulare dati */

  /* progressi: solo in questo browser */
  const CHIAVE = 'statistica.lezioni.v1';
  const leggi = () => { try { return JSON.parse(localStorage.getItem(CHIAVE)) || {}; } catch (e) { return {}; } };
  function salva() { if (prova) return; try { const d = leggi(), e = d[LEZ.id] || {}; e.slide = cur; e.tot = slides.length; e.max = Math.max(e.max || 0, cur + (step === slides[cur]._n ? 1 : 0)); d[LEZ.id] = e; localStorage.setItem(CHIAVE, JSON.stringify(d)); } catch (e) { } }

  function disegna(t) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = C.fondo; ctx.fillRect(0, 0, W, H); coda = []; ostacoli = [];
    const sl = slides[cur];
    try {
      sl.disegna(P, st, t);
      if (sl.maniglie) sl.maniglie(P, st).forEach(h => { cerchio(h.p, .3, h.col || C.ink, { w: 2 }); punto(h.p, h.col || C.ink, { r: 3.5 }); });
    } catch (e) { const m = 'errore nel disegno, slide ' + (cur + 1) + ' passo ' + step + ': ' + e.message; if (!disegna.visti.has(m)) { disegna.visti.add(m); console.error(m, e); problemi.push(m); } }
    etichette(); chiudiFormule();
  }
  disegna.visti = new Set();

  let ultimo = 0;
  function fotogramma(t) {
    requestAnimationFrame(fotogramma); if (!LEZ || $('app').hidden) return;
    const dt = Math.min(.05, (t - ultimo) / 1000); ultimo = t; const sl = slides[cur]; let anim = false;
    for (let k = 0; k < prog.length; k++) if (prog[k] !== target[k]) {
      const d = dt / (calmo ? .2 : (sl.dur && sl.dur[k]) || (k === 0 ? .7 : 1.25));
      prog[k] = target[k] > prog[k] ? Math.min(target[k], prog[k] + d) : Math.max(target[k], prog[k] - (sl.dur && sl.dur[k] > 2 ? dt / 1.25 : d)); anim = true;
    }
    const vivo = sl.vivo && !prova && (typeof sl.vivo === 'function' ? sl.vivo(P, st) : true);
    if ((anim || sporco || vivo) && W > 1) { sporco = false; disegna((t - t0) / 1000); }
  }

  function entra(i, fine, passoIniziale) {
    cur = i; const sl = slides[i]; st = sl.stato ? sl.stato() : {};
    step = fine ? sl._n : clamp(passoIniziale || 0, 0, sl._n); prog = Array(sl._n + 1).fill(0); target = prog.map((_, k) => k <= step ? 1 : 0);
    if (fine || passoIniziale) for (let k = fine ? 1 : 0; k <= step; k++) prog[k] = 1;
    sezioni.forEach((e, j) => e.hidden = j !== i); $('panel').scrollTop = 0; t0 = performance.now();
    sezioni[i].querySelectorAll('[data-st]').forEach(e => { if (e.type === 'checkbox') e.checked = !!st[e.dataset.st]; else e.value = st[e.dataset.st]; });
    uscite(); aggiorna(); sporco = true; salva();
    try { history.replaceState(null, '', '#' + LEZ.id + '-' + (i + 1)); } catch (e) { }
  }
  function avanti() {
    const sl = slides[cur];
    if (step < sl._n) { step++; target[step] = 1; aggiorna(); salva(); return true; }
    if (cur < slides.length - 1) { entra(cur + 1); return true; } return false;
  }
  function indietro() { if (step > 0) { target[step] = 0; step--; aggiorna(); } else if (cur > 0) entra(cur - 1, true); }

  function tex(el, str) { el.innerHTML = ''; if (window.MathJax && MathJax.tex2svg) try { el.appendChild(MathJax.tex2svg(str, { display: el.dataset.display !== undefined })); } catch (e) { el.textContent = str; } }
  function uscite() {
    const sl = slides[cur], v = sl.uscite ? sl.uscite(st) : {};
    sezioni[cur].querySelectorAll('[data-out]').forEach(e => { const k = e.dataset.out, x = v[k] ?? st[k]; const t = typeof x === 'number' ? String(+x.toFixed(4)).replace('-', '−') : x ?? ''; if (e.innerHTML !== t) e.innerHTML = t; });
    sezioni[cur].querySelectorAll('[data-tex]').forEach(e => { const x = v[e.dataset.tex]; if (x != null && e._t !== x + !!window.MathJax?.tex2svg) { e._t = x + !!window.MathJax?.tex2svg; tex(e, x); } });
  }
  function aggiorna() {
    const sl = slides[cur], sec = sezioni[cur], pan = $('panel'); let ora = null;
    sec.querySelectorAll('[data-s]').forEach(e => { const k = +e.dataset.s; e.classList.toggle('on', k <= step); e.classList.toggle('past', k < step && !e.querySelector('[data-st],[data-az],[data-r]') && !e.matches('.cursori,.bottoni,.uscita,.domanda')); const q = k === step && step > 0; if (q && !e.classList.contains('now')) { e.classList.add('now'); ora = ora || e; } else if (!q) e.classList.remove('now'); });
    if (ora) requestAnimationFrame(() => { const r = ora.getBoundingClientRect(), q = pan.getBoundingClientRect(); const d = r.bottom > q.bottom - 8 ? Math.min(r.bottom - q.bottom + 28, r.top - q.top - 12) : r.top < q.top ? r.top - q.top - 12 : 0; if (d) pan.scrollBy({ top: d, behavior: calmo || prova ? 'auto' : 'smooth' }); });
    $('titolo').textContent = sl.titolo; $('count').textContent = (cur + 1) + ' / ' + slides.length; $('menu').value = cur;
    $('dots').innerHTML = Array.from({ length: sl._n + 1 }, (_, k) => `<span class="dot${k < step ? ' on' : k === step ? ' now' : ''}"></span>`).join('');
    $('riemp').style.width = ((cur + (sl._n ? step / sl._n : 1)) / slides.length * 100).toFixed(2) + '%';
    $('prev').disabled = cur === 0 && step === 0;
    const fine = cur === slides.length - 1 && step === sl._n, dopo = successivo();
    $('next').textContent = fine ? (dopo ? 'Prossimo episodio →' : 'Torna all’indice') : step === sl._n ? 'Slide successiva →' : 'Avanti →';
  }
  const successivo = () => { const i = ELENCO.findIndex(e => e.id === LEZ.id); return ELENCO[i + 1]; };
  function premiAvanti() { if (!avanti()) { const d = successivo(); location.hash = d ? d.id : 'indice'; } }

  /* ---------- interazione ---------- */
  function collega() {
    cv = $('cv'); ctx = cv.getContext('2d'); strato = $('strato'); new ResizeObserver(misura).observe($('stage'));
    let presa = null; const sxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr]; };
    const colpo = e => { const sl = slides[cur]; if (!sl || !sl.maniglie) return -1; const [x, y] = sxy(e); let m = -1, d = 30 * dpr; sl.maniglie(P, st).forEach((h, i) => { const A = S(h.p), q = Math.hypot(A[0] - x, A[1] - y); if (q < d) { d = q; m = i; } }); return m; };
    cv.addEventListener('pointerdown', e => { const i = colpo(e); if (i >= 0) { presa = i; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; e.preventDefault(); } });
    cv.addEventListener('pointermove', e => { if (presa !== null) { const h = slides[cur].maniglie(P, st)[presa]; if (h) h.muovi(inv(...sxy(e))); uscite(); sporco = true; } else if (slides[cur]) cv.style.cursor = colpo(e) >= 0 ? 'grab' : 'default'; });
    const lascia = () => { presa = null; cv.style.cursor = 'default'; }; cv.addEventListener('pointerup', lascia); cv.addEventListener('pointercancel', lascia);
    cv.addEventListener('touchstart', e => { if (presa !== null) e.preventDefault(); }, { passive: false }); cv.addEventListener('touchmove', e => { if (presa !== null) e.preventDefault(); }, { passive: false });
    window.addEventListener('keydown', e => {
      const q = (e.target && e.target.tagName) || ''; if ($('app').hidden || /INPUT|SELECT|TEXTAREA/.test(q) || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key;
      if ((k === ' ' || k === 'Enter') && /BUTTON|^A$/.test(q)) return;
      if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(k)) { e.preventDefault(); premiAvanti(); } else if (['ArrowLeft', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); indietro(); }
    });
    $('next').onclick = premiAvanti; $('prev').onclick = indietro;
    $('menu').onchange = () => { entra(+$('menu').value); $('menu').blur(); };
    $('fs').onclick = () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { }); } catch (e) { } };
    const pan = $('panel');
    const cambia = e => { const k = e.target.dataset && e.target.dataset.st; if (!k) return; st[k] = e.target.type === 'checkbox' ? e.target.checked : +e.target.value; const sl = slides[cur]; if (sl.cambia) sl.cambia(st, k); uscite(); sporco = true; };
    pan.addEventListener('input', cambia); pan.addEventListener('change', cambia);
    pan.addEventListener('click', e => {
      const r = e.target.closest('[data-r]'); if (r) { r.classList.add(r.dataset.r === 'si' ? 'giusta' : 'sbagliata'); return; }
      const b = e.target.closest('[data-az]'); if (!b) return; const sl = slides[cur]; if (sl.azioni && sl.azioni[b.dataset.az]) sl.azioni[b.dataset.az](st); b.blur();
      sezioni[cur].querySelectorAll('[data-st]').forEach(x => { if (x.type === 'checkbox') x.checked = !!st[x.dataset.st]; else x.value = st[x.dataset.st]; }); uscite(); sporco = true;
    });
  }

  /* ---------- caricamento di un episodio ---------- */
  const registrati = {};
  window.LEZIONE = def => { registrati[def.id] = def; };
  const pronti = {};
  function carica(id) { return pronti[id] || (pronti[id] = new Promise((si, no) => { if (registrati[id]) return si(); const e = document.createElement('script'); e.src = 'episodi/' + id + '.js'; e.onload = () => registrati[id] ? si() : no(new Error('episodio vuoto')); e.onerror = () => { delete pronti[id]; no(new Error('non trovato')); }; document.body.appendChild(e); })); }
  /* la punteggiatura dopo una formula non deve andare a capo da sola */
  window.unisci = r => {
    const w = document.createTreeWalker(r, 4), L = []; while (w.nextNode()) if (/\\\)[.,;:!?)”]/.test(w.currentNode.data)) L.push(w.currentNode);
    L.forEach(n => {
      const f = document.createDocumentFragment(), t = n.data; let i = 0;
      t.replace(/\\\((?:(?!\\\))[^])*\\\)[.,;:!?)”]+/g, (m, k) => { const s = document.createElement('span'); s.className = 'uni'; s.textContent = m; f.append(t.slice(i, k), s); i = k + m.length; });
      f.append(t.slice(i)); n.replaceWith(f);
    });
  };
  let matePronta; const mate = new Promise(r => matePronta = r); window.onMathReady = () => matePronta(); setTimeout(() => matePronta(), 6000); if (window.MathJax && MathJax.typesetPromise) matePronta();
  async function apri(id, slide, passoN) {
    await carica(id); LEZ = registrati[id]; slides = LEZ.slides; const info = ELENCO.find(e => e.id === id) || { titolo: id, cap: '' };
    $('casa').hidden = true; $('ese').hidden = true; $('app').hidden = false; document.title = info.titolo + ' · Statistica'; $('sopra').textContent = 'Episodio ' + (+id.slice(2)) + ' · ' + info.titolo + ' · ' + info.cap;
    const pan = $('panel'); pan.innerHTML = ''; $('menu').innerHTML = ''; cache.forEach(F => F.el.remove()); cache.clear();
    sezioni = slides.map((sl, i) => {
      const e = document.createElement('section'); e.className = 'testo'; e.hidden = true; e.innerHTML = sl.html; pan.appendChild(e); let n = 0; e.querySelectorAll('[data-s]').forEach(x => n = Math.max(n, +x.dataset.s)); sl._n = n;
      const o = document.createElement('option'); o.value = i; o.textContent = (i + 1) + '. ' + sl.titolo; $('menu').appendChild(o); return e;
    });
    misura(); entra(clamp((slide || 1) - 1, 0, slides.length - 1), false, passoN); await mate;
    if (window.MathJax && MathJax.typesetPromise) { MathJax.typesetClear && MathJax.typesetClear(); unisci(pan); await MathJax.typesetPromise([pan]).catch(e => problemi.push('MathJax: ' + e.message)); }
    uscite(); sporco = true;
  }
  function casa() { $('app').hidden = true; $('ese').hidden = true; $('casa').hidden = false; document.title = 'Lezioni animate di Statistica'; if (window.disegnaIndice) window.disegnaIndice(leggi()); }
  function rotta() {
    if (/^#(esercizi|simulazione)/.test(location.hash) && window.apriEsercizi) { $('app').hidden = true; $('casa').hidden = true; $('ese').hidden = false; window.scrollTo(0, 0); return window.apriEsercizi(location.hash); }
    const m = /^#(ep\d+)(?:-(\d+))?(?:-(\d+))?$/.exec(location.hash || ''); if (!m) return casa();
    if (LEZ && LEZ.id === m[1] && !$('app').hidden) { if (m[2]) entra(clamp(+m[2] - 1, 0, slides.length - 1), false, +m[3] || 0); else entra(0); return; }
    const r = leggi()[m[1]]; const ripresa = !m[2] && r && r.slide < r.tot - 1 ? r.slide + 1 : 1;
    apri(m[1], +m[2] || ripresa, +m[3] || 0).catch(e => { casa(); const a = $('avviso'); if (a) a.textContent = 'Questo episodio non si è caricato (' + e.message + ').'; });
  }

  window.M = { C, clamp, ease, mix, sp, num, somma, media, devst, covar, pdfN, cdfN, invN, erf, caso, seg, spezzata, poligono, rett, punto, cerchio, freccia, graffa, testo, scritta, didascalia, formula, grafico, tabella };
  /* appiglio per strumenti/prova_lezioni.py */
  window.PROVA = {
    async apri(id) { prova = true; await apri(id, 1); await (document.fonts ? document.fonts.ready : 0); return slides.map(x => ({ titolo: x.titolo, passi: x._n })); },
    vai(i, k) { problemi = []; cur = i; entra(i, false, k); prog = prog.map((_, j) => j <= k ? 1 : 0); disegna(3); sporco = false; const p = problemi; problemi = []; if (sezioni[i].querySelector('[data-mml-node="merror"]')) p.push('formula sbagliata nel testo'); if (/\\\(|\\\[|\$\{/.test(sezioni[i].innerText)) p.push('LaTeX non composto nel testo'); return [...new Set(p)]; }
  };
  window.addEventListener('DOMContentLoaded', () => { collega(); requestAnimationFrame(fotogramma); window.addEventListener('hashchange', () => { if (!prova) rotta(); }); if (document.fonts) document.fonts.ready.then(() => sporco = true); rotta(); });
})();
