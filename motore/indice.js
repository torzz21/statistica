/* Pagina iniziale: elenco degli episodi con i progressi e tavola di Galton animata. */
{
  const { C, caso, pdfN } = M;
  window.disegnaIndice = dati => {
    const ol = document.getElementById('episodi');
    ol.innerHTML = ELENCO.map(e => {
      const d = dati[e.id], q = d && d.tot ? Math.min(1, (d.max || 0) / d.tot) : 0;
      const stato = q >= 1 ? '<span class="fatto">completato</span>' : d ? `slide ${d.slide + 1} di ${d.tot}` : e.cap;
      return `<li><a href="#${e.id}"><span class="num">${+e.id.slice(2)}</span><div><h3>${e.titolo}</h3><p>${e.testo}</p></div><div class="lato">${stato}${d ? `<div class="barra"><i style="width:${(q * 100).toFixed(0)}%"></i></div>` : ''}</div></a></li>`;
    }).join('');
    const aperto = ELENCO.find(e => dati[e.id] && (dati[e.id].max || 0) < dati[e.id].tot), b = document.getElementById('riprendi');
    if (aperto) { b.href = '#' + aperto.id; b.textContent = `Riprendi: episodio ${+aperto.id.slice(2)}`; }
  };

  /* tavola di Galton: ogni chiodo spinge a destra o a sinistra con probabilità 1/2 */
  const cv = document.getElementById('galton'), ctx = cv.getContext('2d'), R = 10, r = caso(7), conta = Array(R + 1).fill(0);
  const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches; let palle = [], tot = 0, prima = 0, attesa = 0;
  const nuova = () => { const v = []; let k = 0; for (let i = 0; i < R; i++) { const d = r() < .5 ? 0 : 1; k += d; v.push(k); } return { v, t: 0 }; };
  for (let i = 0; i < (fermo ? 400 : 60); i++) { const p = nuova(); conta[p.v[R - 1]]++; tot++; }
  function scena(t) {
    requestAnimationFrame(scena); if (document.getElementById('casa').hidden) { prima = t; return; }
    const dt = Math.min(.05, (t - prima) / 1000); prima = t; const b = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2);
    if (cv.width !== Math.round(b.width * k)) { cv.width = Math.round(b.width * k); cv.height = Math.round(b.height * k); }
    if (!fermo) { attesa -= dt; if (attesa <= 0 && tot < 1200) { palle.push(nuova()); attesa = .11; } palle.forEach(p => p.t += dt * 5.2); palle = palle.filter(p => p.t < R + 1 ? true : (conta[p.v[R - 1]]++, tot++, false)); if (tot >= 1200 && !palle.length) { conta.fill(0); tot = 0; } }
    const W = cv.width, H = cv.height, u = W / 14, cx = W / 2, top = H * .07, dy = H * .043, base = H * .955, alt = H * .36;
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = C.linea;
    for (let i = 0; i < R; i++) for (let j = 0; j <= i; j++) { ctx.beginPath(); ctx.arc(cx + (j - i / 2) * u, top + (i + 1) * dy, u * .075, 0, 7); ctx.fill(); }
    const sig = Math.sqrt(R) / 2, picco = Math.max(...conta.map(n => n / Math.max(tot, 1)), pdfN(0, 0, sig)) * 1.05;
    conta.forEach((n, j) => { const h = n / Math.max(tot, 1) / picco * alt, x = cx + (j - R / 2) * u; ctx.globalAlpha = .75; ctx.fillStyle = C.dato; ctx.fillRect(x - u * .45, base - h, u * .9, h); ctx.globalAlpha = 1; });
    ctx.strokeStyle = C.teoria; ctx.lineWidth = 2.6 * k; ctx.beginPath(); for (let i = 0; i <= 120; i++) { const z = -6 + 12 * i / 120, X = cx + z * u, Y = base - pdfN(z, 0, sig) / picco * alt; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.stroke();
    ctx.fillStyle = C.ink; palle.forEach(p => { const i = Math.floor(p.t), f = p.t - i, pos = q => q <= 0 ? 0 : p.v[Math.min(q, R) - 1] - Math.min(q, R) / 2, x = pos(i) + (pos(i + 1) - pos(i)) * f; ctx.beginPath(); ctx.arc(cx + x * u, top + (i + f) * dy + dy * .3 - Math.sin(f * Math.PI) * dy * .25, u * .15, 0, 7); ctx.fill(); });
  }
  requestAnimationFrame(scena);
}
