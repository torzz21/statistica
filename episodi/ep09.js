/* Episodio 9 · Propagare l'incertezza (capitolo 10 del riassunto, tipo A del manuale d'esame) */
{
  const { C, clamp, mix, num, somma, media, devst, covar, pdfN, caso, seg, spezzata, poligono, rett, punto, cerchio, freccia, testo, scritta, didascalia, formula, grafico, tabella } = M;
  const q4 = v => String(+v.toFixed(4));
  const rad = g => g * Math.PI / 180, ip = Math.hypot;

  /* apertura: 600 coppie simulate (x, t) indipendenti */
  const r1 = caso(21), COP = Array.from({ length: 600 }, () => { const x = r1.gauss(11, .3), t = r1.gauss(3.68, .06); return [x, t, x / t]; });
  const conta = (j, k, a, b, n) => { const v = Array(n).fill(0); for (let i = 0; i < k; i++) { const q = Math.floor((COP[i][j] - a) / (b - a) * n); if (q >= 0 && q < n) v[q]++; } return v; };
  const centri = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + .5) / n);

  /* velocità di caduta, esempio 1: campione completo */
  const XC = [10.9, 11.2, 10.6, 11.2, 11.2, 10.8, 11.2, 10.8, 11.3, 10.6], TC = [3.63, 3.66, 3.60, 3.72, 3.71, 3.70, 3.79, 3.63, 3.71, 3.50], VC = XC.map((x, i) => x / TC[i]);
  const XM = media(XC), TM = media(TC), VM = media(VC), SV = devst(VC), Q10 = Math.sqrt(10), RXT = covar(XC, TC) / devst(XC) / devst(TC);
  const CX = devst(XC) / Q10 / TM, CT = XM / TM ** 2 * devst(TC) / Q10, SENZA = ip(CX, CT), CON = Math.sqrt(CX ** 2 + CT ** 2 - 2 * RXT * CX * CT);
  /* esempi 2 e 3: x misurata una volta sola */
  const T2 = [3.65, 3.70, 3.63, 3.69, 3.71, 3.78, 3.64, 3.57, 3.77, 3.68], T2M = media(T2), KT = 11 / T2M ** 2 * devst(T2);
  /* Bragg, prova 2025 */
  const TH = [34.55, 34.56, 34.53, 34.52, 34.58].map(rad), THM = media(TH), DB = 135.71, BD = 2 * Math.sin(THM) * .08, B1 = 2 * DB * Math.cos(THM) * devst(TH), BM = B1 / Math.sqrt(5);
  /* giostra, appello 2026 */
  const AG = [4.8, 5.2, 4.9, 5.5, 5.1, 5.0], WG = [1.55, 1.60, 1.57, 1.65, 1.62, 1.58], AM = media(AG), WM = media(WG), RG = covar(AG, WG) / devst(AG) / devst(WG);
  const GA = devst(AG) / Math.sqrt(6) / WM ** 2, GW = 2 * AM / WM ** 3 * devst(WG) / Math.sqrt(6);
  /* moli di gas */
  const PG = [99.98, 100.06, 100.13, 100, 99.97, 100.09], VG = [.5001, .4999, .5008, .4992, .4997, .5003], KG = [300.3, 300.1, 300.3, 300.1, 300.2, 299.8], NG = PG.map((p, i) => p * 1000 * VG[i] / 8.314 / KG[i]), NM = media(NG);
  /* nuvola di errori: due normali indipendenti */
  const r7 = caso(8), NUV = Array.from({ length: 260 }, () => [r7.gauss(), r7.gauss()]);

  /* densità della somma di n uniformi standardizzata */
  const fatt = n => n < 2 ? 1 : n * fatt(n - 1), bin = (n, k) => fatt(n) / fatt(k) / fatt(n - k);
  const sommaUnif = n => { const q = Math.sqrt(n / 12); return z => { const x = z * q + n / 2; if (x < 0 || x > n) return 0; if (n === 1) return q; let t = 0; for (let k = 0; k <= Math.floor(x); k++) t += (k % 2 ? -1 : 1) * bin(n, k) * (x - k) ** (n - 1); return Math.max(0, t / fatt(n - 1) * q); }; };

  /* barra con valore in cima e nome sotto */
  const barra = (g, x, v, col, nome, o = {}) => { const al = o.al ?? 1, w = o.w ?? .32, a = Math.min(g.Y(0), g.Y(v)), h = Math.abs(g.Y(v) - g.Y(0)); if (h > .01) rett(g.X(x - w), a, g.X(x + w) - g.X(x - w), h, col, { al, pieno: .5, r: .06 }); testo(o.val ?? num(v, o.dec ?? 3), g.p(x, v), C.ink, { ui: true, al, size: o.size || 22, dy: v < 0 ? 15 : -15 }); if (nome) scritta(nome, [g.X(x), (o.yn ?? g.Y(0)) - .5], col, { ui: true, al, size: 18 }); };
  /* densità disegnata in verticale, a sinistra di un grafico: base in x0, h(z) = 1 larga k */
  const dilato = (g, h, x0, k, da, a, col, al) => { const v = Array.from({ length: 161 }, (_, i) => { const z = da + (a - da) * i / 160; return [x0 - h(z) * k, g.Y(z)]; }); poligono([[x0, g.Y(da)], ...v, [x0, g.Y(a)]], col, { al, pieno: .3, bordo: false }); spezzata(v, col, { al, w: 2.6 }); };
  /* due contributi come frecce: l'angolo fra loro ha coseno rho */
  const VO = [9.9, 4.9], VU = 2.55, punta = r => { const f = Math.acos(clamp(r, -1, 1)); return [VO[0] + VU * (1.05 + .75 * Math.cos(f)), VO[1] + VU * .75 * Math.sin(f)]; };
  const sig = r => Math.sqrt(1.05 ** 2 + .75 ** 2 + 2 * 1.05 * .75 * r);

  LEZIONE({
    id: 'ep09', slides: [

/* 1 */ {
      titolo: 'Una grandezza che non misuri direttamente',
      dur: { 1: 5 },
      html: String.raw`
<p class="lead" data-s="0">Una pallina cade in un liquido. Vuoi la sua velocità, ma non hai un “velocimetro”: misuri una distanza \(\dato{x}\), un tempo \(\due{t}\), e poi <b>calcoli</b> \(\stima{v}=\dato{x}/\due{t}\).</p>
<p data-s="1">Ogni volta che ripeti, \(\dato{x}\) e \(\due{t}\) escono un po’ diversi. Quindi oscilla anche \(\stima{v}\), che è una <b>grandezza derivata</b>.</p>
<p data-s="2">Conosco l’incertezza di \(\dato{x}\) e quella di \(\due{t}\). Quanto è larga la distribuzione di \(\stima{v}\)? È la domanda di tutto l’episodio.</p>
<div data-s="3"><p>Alla fine saprai:</p><ul>
<li>usare le <b>derivate</b> per trasportare un’incertezza da una variabile all’altra;</li>
<li>combinare più incertezze, anche quando le variabili sono <b>correlate</b>;</li>
<li>dire quale misura conviene migliorare, con un confronto di numeri;</li>
<li>svolgere l’<b>esercizio 1</b> di ogni prima prova.</li></ul></div>`,
      disegna(P) {
        const k = Math.round(8 + 592 * P.lin(1)), a = P(0), p2 = P(2);
        const G = [[0, 10.1, 11.9, 12, [1.2, 8.3, 5.4, 3.5], 'x   [mm]', C.dato, [10.5, 11, 11.5], 11, .3, '± 0.3'], [1, 3.5, 3.86, 12, [1.2, 2, 5.4, 3.5], 't   [s]', C.due, [3.56, 3.68, 3.8], 3.68, .06, '± 0.06'], [2, 2.7, 3.3, 15, [9, 2, 6, 8.6], 'v = x/t   [mm/s]', C.stima, [2.8, 2.9, 3, 3.1, 3.2], 11 / 3.68, .095, '± ?']];
        for (const [j, p, q, n, riq, nome, col, tx, m, s, e] of G) {
          const g = grafico({ x: [p, q], y: [0, 155], in: riq }).assi({ tx, ty: false, nx: nome, al: a }); g.isto(centri(p, q, n), conta(j, k, p, q, n), (q - p) / n, col, { al: a });
          const y = 144; freccia(g.p(m - s, y), g.p(m + s, y), C.ink, { doppia: true, w: 2, al: p2 }); testo(e, g.p(m + s, y), C.ink, { al: p2, ui: true, size: j === 2 ? 28 : 21, align: 'left', dx: 10 });
        }
        freccia([7.1, 9.6], [8.5, 7.6], C.muted, { al: a }); freccia([7.1, 4.2], [8.5, 5.6], C.muted, { al: a });
        formula(String.raw`v=\frac{x}{t}`, [12, 12.2], { al: a, size: 28 });
      }
    },

/* 2 */ {
      titolo: 'La derivata è una lente',
      stato: () => ({ x: 8.3, s: .5 }),
      html: String.raw`
<p data-s="0">Parto da una sola variabile: \(\stima{z}=f(\dato{x})\). La striscia azzurra è la zona in cui \(\dato{x}\) oscilla, larga \(\sigma_x\) da ogni parte.</p>
<p data-s="1">La curva la trasforma in una striscia su \(\stima{z}\). Dove la curva è <b>ripida</b> la striscia si <b>allarga</b>: qui la pendenza è \(1.73\).</p>
<p data-s="2">Sposto \(x\) dove la curva è quasi <b>piatta</b>. Stessa incertezza su \(\dato{x}\), ma \(\stima{z}\) quasi non si muove: pendenza \(0.15\).</p>
<p data-s="3">Prova tu: trascina il punto sulla curva, o cambia la larghezza.</p>
<div class="cursori" data-s="3"><label><span>\(\sigma_x\)</span> <input type="range" data-st="s" min="0.1" max="1" step="0.05"><output data-out="s"></output></label></div>
<div class="uscita" data-s="3">Pendenza \(|f'(x)|\): <b data-out="d"></b>. Striscia su \(z\): circa <b data-out="sz"></b></div>
<div class="box spiega" data-s="4"><span class="tag">In parole semplici</span>La derivata dice <b>quante volte</b> un piccolo spostamento di \(x\) viene ingrandito quando arriva su \(z\). È l’ingrandimento della lente: \[\stima{\sigma_z}\approx|f'(x)|\;\dato{\sigma_x}\]</div>`,
      f: x => 1 + 6 / (1 + Math.exp(-1.15 * (x - 5))),
      uscite(st) { const e = Math.exp(-1.15 * (st.x - 5)), d = 6.9 * e / (1 + e) ** 2; return { s: num(st.s, 2), d: num(d, 2), sz: num(d * st.s, 2) }; },
      maniglie(P, st) { const g = grafico({ x: [0, 10], y: [0, 8], in: [1.9, 1.9, 13, 10.6] }); return P(3) > .5 ? [{ p: g.p(st.x, this.f(st.x)), col: C.ink, muovi: w => { st.x = clamp(Math.round(g.inv(w)[0] * 20) / 20, 1.1, 8.9); } }] : []; },
      disegna(P, st) {
        const f = this.f, a = P(0), p1 = P(1), x = mix(5, st.x, P(2)), s = st.s, g = grafico({ x: [0, 10], y: [0, 8], in: [1.9, 1.9, 13, 10.6] }).assi({ nx: 'x', ny: 'z = f(x)', al: a });
        g.area(f, x - s, x + s, C.dato, { al: a, pieno: .3 });
        const A = f(x - s), B = f(x + s), xl = mix(x - s, 0, p1), bordo = Array.from({ length: 31 }, (_, i) => { const u = x - s + 2 * s * i / 30; return g.p(u, f(u)); });
        poligono([g.p(xl, A), ...bordo, g.p(xl, B)], C.stima, { al: p1, pieno: .3, bordo: false });
        for (const q of [-1, 1]) { seg(g.p(x + q * s, 0), g.p(x + q * s, f(x + q * s)), C.dato, { al: a, w: 1.6, dash: [5, 5] }); seg(g.p(x + q * s, f(x + q * s)), g.p(mix(x + q * s, 0, p1), f(x + q * s)), C.stima, { al: p1, w: 1.6, dash: [5, 5] }); }
        g.curva(f, C.teoria, { al: a, w: 3.4 }); punto(g.p(x, f(x)), C.ink, { al: a, r: 6 });
        freccia(g.p(x - s, .28), g.p(x + s, .28), C.dato, { al: a, doppia: true, w: 2.6 }); formula(String.raw`\pm\sigma_x`, g.p(x + s + .12, .42), { al: a, col: C.dato, align: 'left', size: 21 });
        freccia(g.p(.25, A), g.p(.25, B), C.stima, { al: p1, doppia: true, w: 2.6 }); testo('su z: ± ' + num((B - A) / 2, 2), g.p(.2, B), C.stima, { al: p1, ui: true, align: 'left', size: 20, dy: -14 });
      }
    },

/* 3 */ {
      titolo: 'Il caso lineare: conto esatto',
      stato: () => ({ a: 0, b: 1.5, k: 1 }),
      html: String.raw`
<p data-s="0">Il caso più semplice è una retta: \(z=a+b\,x\). Muovi \(a\): la campana di \(\stima{z}\) si <b>sposta</b>, ma resta larga uguale. Sommare una costante non cambia l’incertezza.</p>
<div class="cursori" data-s="0"><label><span>costante \(a\)</span> <input type="range" data-st="a" min="-2" max="2" step="0.1"><output data-out="a"></output></label>
<label><span>pendenza \(|b|\)</span> <input type="range" data-st="b" min="0.3" max="2" step="0.05"><output data-out="b"></output></label></div>
<div class="bottoni" data-s="0"><button class="btn sm" data-az="segno">Cambia segno a b</button></div>
<p data-s="1">Ora muovi \(|b|\): la campana di \(\stima{z}\) si allarga o si stringe <b>in proporzione</b>.</p>
<div class="uscita" data-s="1"><span data-tex="conto"></span></div>
<div class="box def" data-s="2"><span class="tag">Caso lineare (esatto)</span>Se \(z=a+bx\), allora \(\var(z)=b^2\var(x)\) e \[\stima{\sigma_z}=|b|\,\dato{\sigma_x}\] È il teorema delle varianze. Serve il modulo: se \(b<0\) la retta scende, ma una larghezza è sempre positiva.</div>
<p data-s="3">Se \(\dato{x}\) è gaussiana, anche \(\stima{z}\) è <b>gaussiana</b>: una retta stira la campana senza deformarla.</p>
<p data-s="4">Un dettaglio che fra poco sarà utile: qui \(\sigma_z\) è <b>uguale</b> allo spostamento di \(z\) quando \(x\) cresce di \(\sigma_x\), cioè \(|f(x^*+\sigma_x)-f(x^*)|\). L’asterisco indica il valore vero.</p>`,
      azioni: { segno: st => { st.k *= -1; } },
      uscite: st => ({ a: num(st.a, 1), b: num(st.b, 2), conto: String.raw`\sigma_z=|${(st.k * st.b).toFixed(2)}|\cdot0.80=${(st.b * .8).toFixed(2)}` }),
      disegna(P, st) {
        const al = P(0), b = st.b * st.k, z = x => st.a + b * x, m = 3, s = .8;
        const g = grafico({ x: [0, 6], y: [-11, 11], in: [5.6, 4.6, 9.8, 8.2] }).assi({ tx: false, ty: [-10, -5, 0, 5, 10], ny: 'z', al }), h = grafico({ x: [0, 6], y: [0, .55], in: [5.6, 1.9, 9.8, 2.2] }).assi({ ty: false, tx: [0, 1, 2, 3, 4, 5, 6], nx: 'x', al });
        h.area(x => pdfN(x, m, s), 0, 6, C.dato, { al, pieno: .3 }); h.curva(x => pdfN(x, m, s), C.dato, { al });
        const ds = st.b * s, zm = z(m); dilato(g, v => pdfN(v, zm, ds), 4.5, 1.7, Math.max(-11, zm - 4.5 * ds), Math.min(11, zm + 4.5 * ds), C.stima, al); seg([4.5, g.Y(-11)], [4.5, g.Y(11)], C.muted, { w: 1.2, al: .5 * al });
        g.curva(z, C.teoria, { al, w: 3.2 });
        for (const q of [-1, 0, 1]) { const x = m + q * s, o = { al: al * (q ? .8 : .5), w: 1.5, dash: [4, 5] }; seg(h.p(x, 0), g.p(x, z(x)), C.dato, o); seg(g.p(x, z(x)), [4.5, g.Y(z(x))], C.stima, o); }
        const lx = [h.X(m + 2 * s), h.Y(.42)], lz = g.Y(zm) + (zm > 0 ? -1 : 1) * (.3727 * 4.2 * ds + .45); freccia(h.p(m, .3), h.p(m + s, .3), C.dato, { al, w: 2.4 }); formula(String.raw`\sigma_x`, lx, { al, col: C.dato, size: 25 }); freccia([4.35, g.Y(zm)], [4.35, g.Y(zm + ds)], C.stima, { al, w: 2.4 }); formula(String.raw`\sigma_z`, [3.7, lz], { al, col: C.stima, size: 25 });
        testo('z = ' + (Math.abs(st.a) > .01 ? num(st.a, 1) + (b < 0 ? ' − ' : ' + ') : b < 0 ? '−' : '') + num(st.b, 2) + ' x', g.p(5.9, b > 0 ? -7 : 7), C.teoria, { al, size: 23, align: 'right' });
        freccia(g.p(m, z(m)), g.p(m + s, z(m)), C.ink, { al: P(4), w: 2.2 }); freccia(g.p(m + s, z(m)), g.p(m + s, z(m + s)), C.ink, { al: P(4), w: 2.2 });
      }
    },

/* 4 */ {
      titolo: 'Da vicino, ogni curva è una retta',
      stato: () => ({ s: 1 }), dur: { 1: 2.4 },
      html: String.raw`
<p data-s="0">E se \(f\) è curva? Prendo \(f(x)=x^2/4\) attorno a \(x^*=3\).</p>
<p data-s="1">Mi avvicino al punto. La curva diventa indistinguibile dalla sua <b>tangente</b>: se l’errore è piccolo, sono tornato al caso lineare.</p>
<div class="box def" data-s="2"><span class="tag">Propagazione, una variabile</span>\[f(x)\approx f(x^*)+f'(x^*)\,(x-x^*)\] La pendenza della retta è \(f'(x^*)\), quindi \[\stima{\sigma_z}\approx|f'(x^*)|\;\dato{\sigma_x}\] La derivata si calcola <b>nel punto</b> \(x^*\).</div>
<p data-s="3">Quanto deve essere piccolo l’errore? Confronto la <b>curva vera</b> con la <b>tangente</b>. Con \(\sigma_x=0.2\): \[|f(3.2)-f(3)|=0.31\quad\text{e}\quad1.5\cdot0.2=0.30\] Differenza del \(3\%\): va bene.</p>
<p data-s="4">Con \(\sigma_x=1\) la curva scappa dalla tangente e la campana di \(\stima{z}\) si deforma: ha la coda più lunga da una parte.</p>
<div class="cursori" data-s="4"><label><span>\(\sigma_x\)</span> <input type="range" data-st="s" min="0.1" max="1" step="0.05"><output data-out="s"></output></label></div>
<div class="uscita" data-s="4">Curva: <b data-out="c"></b>. Tangente: <b data-out="t"></b>. Differenza: <b data-out="d"></b></div>
<div class="box ricorda" data-s="5"><span class="tag">Regola pratica</span>Se \(|f(x^*+\sigma_x)-f(x^*)|\) e \(|f'(x^*)|\,\sigma_x\) differiscono <b>meno del 10%</b>, nella maggior parte dei casi l’approssimazione è buona. Nell’esempio delle slide, con pendenza \(0.28\): \(0.058\) contro \(0.056\) va bene (\(\sigma_x=0.2\)); \(0.38\) contro \(0.28\) no (\(\sigma_x=1\)).</div>
<p class="small" data-s="5">Il metodo esatto esiste: si trasforma tutta la densità con la regola del cambio di variabile (episodio 7). Con più variabili diventa scomodo e si usa di rado.</p>`,
      uscite: st => { const c = ((3 + st.s) ** 2 - 9) / 4, t = 1.5 * st.s; return { s: num(st.s, 2), c: num(c, 2), t: num(t, 2), d: num((c / t - 1) * 100, 0) + '%' }; },
      disegna(P, st) {
        const f = x => x * x / 4, tg = x => 2.25 + 1.5 * (x - 3), k0 = q => 1 - q / 6, p3 = P(3), a = P(0) * (1 - p3), l = mix(3, .15, P(1));
        if (a > .004) {
          const g = grafico({ x: [3 - l, 3 + l], y: [f(3 - l), f(3 + l)], in: [2.1, 1.9, 12.8, 10] }); g.assi({ nx: 'x', ny: 'z', al: a, tx: P(1) > .5 ? [2.9, 3, 3.1] : [0, 1, 2, 3, 4, 5, 6], ty: P(1) > .5 ? [2.1, 2.2, 2.3, 2.4] : [0, 2, 4, 6, 8] });
          seg(g.p(3 - l * k0(l), tg(3 - l * k0(l))), g.p(3 + l, tg(3 + l)), C.dato, { al: a * mix(.75, 1, P(1)), dash: [8, 7], w: 2.4 }); g.curva(f, C.teoria, { al: a, w: 3.4 }); punto(g.p(3, 2.25), C.ink, { al: a, r: 7 });
          testo('curva', g.p(3 + l * .55, f(3 + l * .55)), C.teoria, { al: a, ui: true, size: 21, dx: -46, dy: -14 }); testo('tangente', g.p(3 + l * .6, tg(3 + l * .6)), C.dato, { al: a, ui: true, size: 21, dx: 62, dy: 16 });
          didascalia(P(1) > .5 ? 'ingrandimento 20 volte attorno a x = 3' : 'f(x) = x²/4', a);
        }
        if (p3 > .004) {
          const s = mix(.2, st.s, P(4)), g = grafico({ x: [0, 6], y: [0, 7], in: [5.4, 4.8, 10, 7.6] }).assi({ tx: false, ty: [0, 2, 4, 6], al: p3 }), h = grafico({ x: [0, 6], y: [0, 1], in: [5.4, 1.9, 10, 2.1] }).assi({ ty: false, tx: [0, 1, 2, 3, 4, 5, 6], nx: 'x', al: p3 });
          const k = Math.min(1, 2.1 * s), gx = x => pdfN(x, 3, s) * k; h.area(gx, 0, 6, C.dato, { al: p3, pieno: .3, n: 240 }); h.curva(gx, C.dato, { al: p3, n: 300 });
          const hz = z => z < .02 ? 0 : pdfN(2 * Math.sqrt(z), 3, s) / Math.sqrt(z), za = Math.max(.02, f(Math.max(0, 3 - 4 * s))), zb = Math.min(7, f(3 + 4 * s)); dilato(g, hz, 4.4, 2.6 * Math.min(1, s * 3.2) / Math.max(.8, 1), za, zb, C.stima, p3); seg([4.4, g.Y(0)], [4.4, g.Y(7)], C.muted, { w: 1.2, al: .5 * p3 });
          seg(g.p(1.5, 0), g.p(6, tg(6)), C.dato, { al: p3, dash: [8, 7], w: 2.2 }); g.curva(f, C.teoria, { al: p3, a: Math.sqrt(28), w: 3.2 });
          seg(h.p(3, 0), g.p(3, 2.25), C.muted, { al: p3 * .7, w: 1.4, dash: [4, 5] }); seg(h.p(3 + s, 0), g.p(3 + s, f(3 + s)), C.muted, { al: p3 * .7, w: 1.4, dash: [4, 5] });
          seg(g.p(3, 2.25), [4.4, g.Y(2.25)], C.muted, { al: p3 * .7, w: 1.4, dash: [4, 5] }); seg(g.p(3 + s, f(3 + s)), [4.4, g.Y(f(3 + s))], C.teoria, { al: p3, w: 1.8, dash: [5, 5] }); seg(g.p(3 + s, tg(3 + s)), [4.4, g.Y(tg(3 + s))], C.dato, { al: p3, w: 1.8, dash: [5, 5] });
          punto(g.p(3 + s, f(3 + s)), C.teoria, { al: p3 }); punto(g.p(3 + s, tg(3 + s)), C.dato, { al: p3 });
          testo('curva: ' + num(f(3 + s) - 2.25, 2), g.p(.35, 6.2), C.teoria, { al: p3, ui: true, size: 21, align: 'left' }); testo('tangente: ' + num(1.5 * s, 2), g.p(.35, 5.4), C.dato, { al: p3, ui: true, size: 21, align: 'left' });
          scritta('densità di z', [2.9, g.Y(7) + .3], C.stima, { al: p3, ui: true, size: 18 }); testo('densità di x', h.p(4.9, .62), C.dato, { al: p3, ui: true, size: 18 });
        }
      }
    },

/* 5 */ {
      titolo: 'Più variabili: muoverne una alla volta',
      html: String.raw`
<p data-s="0">Ora \(z\) dipende da due misure. Esempio guida: \[z=5\,x_1x_2+x_1=\dato{x_1}\cdot\due{(5x_2+1)}\] È l’<b>area di un rettangolo</b>. Con \(\dato{x_1^*=10}\) e \(\due{x_2^*=0.50}\) i lati sono \(10\) e \(3.5\): \(z^*=35\).</p>
<p data-s="1">Sbaglio solo \(\dato{x_1}\), di \(\epsilon_1=+0.2\). Si aggiunge una striscia alta \(3.5\): \[3.5\cdot0.2=+0.70\]</p>
<p data-s="2">Sbaglio solo \(\due{x_2}\), di \(\epsilon_2=-0.01\). Il lato cala di \(0.05\) e sparisce una striscia lunga \(10\): \[50\cdot(-0.01)=-0.50\]</p>
<div class="box def" data-s="3"><span class="tag">Derivata parziale</span>\(\partial f/\partial x_1\) è la derivata rispetto a \(x_1\) <b>tenendo ferme le altre variabili</b>. Qui: \[\dato{\frac{\partial f}{\partial x_1}}=5x_2^*+1=3.5\] \[\due{\frac{\partial f}{\partial x_2}}=5x_1^*=50\]</div>
<p data-s="4">Insieme: \(\epsilon_z\approx0.70-0.50=0.20\). Il conto esatto dà \(35.19-35=0.19\). La differenza è l’<b>angolino</b>: \(0.2\cdot0.05=0.01\), il prodotto di due errori piccoli, trascurabile.</p>
<div class="box ricorda" data-s="5"><span class="tag">L’idea</span>L’errore di \(z\) è, in prima approssimazione, la <b>somma dei contributi</b> delle singole variabili: \[\epsilon_z\approx\frac{\partial f}{\partial x_1}\,\epsilon_1+\frac{\partial f}{\partial x_2}\,\epsilon_2+\dots\] Qui i due contributi hanno segno opposto e in parte si compensano.</div>`,
      disegna(P) {
        const a = P(0), x = 2.3, y = 2.9, L = 9.6, H = 7.6, dx = 1.7, dy = 1.25, p1 = P(1), p2 = P(2), p4 = P(4);
        rett(x, y, L, H, C.stima, { al: a, pieno: .16, w: 2 }); if (p1 > 0) rett(x + L, y, dx * p1, H, C.dato, { al: p1, pieno: .5 }); if (p2 > 0) rett(x, y + H - dy * p2, L, dy * p2, C.errore, { al: p2, pieno: .45 });
        rett(x + L, y + H - dy, dx, dy, C.ink, { al: p4, pieno: .55, w: 2.4 }); testo('angolino: 0.01', [x + L + dx / 2, y + H], C.ink, { al: p4, ui: true, size: 20, dy: -18 });
        spezzata([[x, y], [x + L + dx, y], [x + L + dx, y + H - dy], [x, y + H - dy], [x, y]], C.ink, { al: p4, w: 2.6 });
        freccia([x, y - .55], [x + L, y - .55], C.dato, { al: a, doppia: true, w: 2 }); formula('x_1=10', [x + L / 2, y - 1.15], { al: a, col: C.dato, size: 23 });
        freccia([x - .5, y], [x - .5, y + H], C.due, { al: a, doppia: true, w: 2 }); testo('3.5', [x - .5, y + H / 2], C.due, { al: a, dx: -28, size: 23 });
        testo('+0.2', [x + L + dx / 2, y - .55], C.dato, { al: p1, ui: true, size: 20 }); testo('+0.70', [x + L + dx / 2, y + H * .4], C.ink, { al: p1, ui: true, size: 24 });
        testo('−0.05', [x - .5, y + H - dy / 2], C.due, { al: p2, ui: true, size: 20, dx: -34 }); testo('−0.50', [x + L / 2, y + H - dy / 2], C.ink, { al: p2, ui: true, size: 24 });
        testo('area z = 35', [x + L / 2, y + H * .4], C.stima, { al: a, size: 32 });
        didascalia(p4 > .5 ? 'esatto: 35.19 (bordo bianco); le strisce danno 35.20' : 'strisce ingrandite: non sono in scala', p1);
      }
    },

/* 6 */ {
      titolo: 'Le incertezze si sommano con Pitagora',
      stato: () => ({ a: .3, b: .015 }),
      html: String.raw`
<p data-s="0">Di solito non conosco gli errori, ma solo la loro ampiezza tipica: \(\dato{\sigma_{x_1}=0.3}\) e \(\due{\sigma_{x_2}=0.015}\). I contributi all’incertezza di \(z\) sono \[\dato{3.5\cdot0.3=1.05}\qquad\due{50\cdot0.015=0.75}\]</p>
<p data-s="0">Li sommo e basta? Verrebbe \(1.80\).</p>
<p data-s="1">No: vorrebbe dire che i due errori vanno sempre dalla stessa parte. Se sono <b>indipendenti</b>, a volte si aggiungono e a volte si compensano. Si sommano come i <b>cateti</b> di un triangolo rettangolo.</p>
<p data-s="2">A sommarsi sono i <b>quadrati</b>, cioè le varianze: \[\stima{\sigma_z}=\sqrt{1.05^2+0.75^2}=1.29\] Più di ciascun contributo, meno della somma.</p>
<div class="box def" data-s="3"><span class="tag">Propagazione, variabili indipendenti</span>\[\stima{\sigma_z^2}\approx\sum_{i=1}^{N}\left(\frac{\partial f}{\partial x_i}\right)^2\sigma_{x_i}^2\] con le derivate calcolate in \((x_1^*,\dots,x_N^*)\). Si dice <b>somma in quadratura</b>.</div>
<p data-s="4">Muovi i cursori. Se un cateto è molto più corto, l’ipotenusa quasi non se ne accorge: quella componente è <b>trascurabile</b>.</p>
<div class="cursori" data-s="4"><label><span>\(\dato{\sigma_{x_1}}\)</span> <input type="range" data-st="a" min="0.02" max="0.32" step="0.01"><output data-out="a"></output></label>
<label><span>\(\due{\sigma_{x_2}}\)</span> <input type="range" data-st="b" min="0.001" max="0.02" step="0.001"><output data-out="b"></output></label></div>
<p data-s="5"><b>Controllo rapido</b>, una variabile alla volta: \(|f(10.3,\,0.5)-f(10,\,0.5)|=1.05\) e \(|f(10,\,0.515)-f(10,\,0.5)|=0.75\). Se tornano, le derivate sono giuste.</p>
<div class="box att" data-s="5"><span class="tag">Refuso nelle slide</span>Nella slide 13 la derivata che vale \(50\) è scritta \(\partial f/\partial x_1\): è quella rispetto a \(x_2\).</div>`,
      uscite: st => ({ a: num(st.a, 2), b: num(st.b, 3) }),
      disegna(P, st) {
        const al = P(0), u = 3.5, a = 3.5 * st.a * u, b = 50 * st.b * u, O = [5.2, 4.75], p1 = P(1), p2 = P(2), f = p1 * Math.PI / 2, A = [O[0] + a, O[1]], B = [A[0] + b * Math.cos(f), A[1] + b * Math.sin(f)], q = (p, v) => [p[0] + v[0], p[1] + v[1]];
        if (p2 > 0) { rett(O[0], O[1] - a, a, a, C.dato, { al: p2, pieno: .22 }); rett(A[0], A[1], b, b, C.due, { al: p2, pieno: .22 }); poligono([O, B, q(B, [-b, a]), q(O, [-b, a])], C.stima, { al: p2, pieno: .2 });
          const z = (v, p) => testo(q4(v), p, C.ink, { al: p2 * (v > .08 ? 1 : 0), ui: true, size: 23 }); z((a / u) ** 2, [O[0] + a / 2, O[1] - a / 2]); z((b / u) ** 2, [A[0] + b / 2, A[1] + b / 2]); z((a * a + b * b) / u / u, [O[0] + (a - b) / 2, O[1] + (a + b) / 2]); }
        freccia(O, A, C.dato, { al, w: 4.5 }); freccia(A, B, C.due, { al, w: 4.5 }); freccia(O, B, C.stima, { al: p1, w: 4.5 });
        testo(num(a / u, 2), [O[0] + a / 2, O[1]], C.dato, { al, ui: true, size: 23, dy: p1 > .5 ? 17 : 24 }); testo(num(b / u, 2), mix(A, B, .5), C.due, { al, ui: true, size: 23, dx: mix(32 * p1, -30, p2), dy: 24 * (1 - p1) });
        testo(num(ip(a, b) / u, 2), mix(O, B, .5), C.stima, { al: p1, ui: true, size: 26, dx: -24, dy: -22 });
        didascalia(p2 > .5 ? `aree dei quadrati: ${q4((a / u) ** 2)} + ${q4((b / u) ** 2)} = ${q4((a * a + b * b) / u / u)}` : p1 > .5 ? 'errori indipendenti: angolo retto' : 'uno dietro l’altro: 1.05 + 0.75 = 1.80', al);
      }
    },

/* 7 */ {
      titolo: 'Se le variabili si muovono insieme',
      stato: () => ({ r: .7 }),
      html: String.raw`
<p data-s="0">Ogni punto è una ripetizione: in orizzontale il contributo di \(\dato{x_1}\), in verticale quello di \(\due{x_2}\). Qui sono indipendenti e la nuvola non pende. Entro la fascia verde la somma dei due non supera \(\stima{\sigma_z}\) in valore assoluto.</p>
<p data-s="1"><b>Correlazione negativa</b>, \(\rho=-0.7\): quando uno è alto l’altro è basso. Gli errori si <b>compensano</b> e \(\stima{\sigma_z}\) scende da \(1.29\) a \(0.75\).</p>
<p data-s="2"><b>Correlazione positiva</b>, \(\rho=+0.7\): sbagliano dalla stessa parte e si <b>rinforzano</b>. Ora \(\stima{\sigma_z}=1.66\).</p>
<div class="box def" data-s="3"><span class="tag">Caso generale, due variabili</span>Alla formula di prima si <b>aggiunge</b> un termine: \[\stima{\sigma_z^2}\approx\left(\frac{\partial f}{\partial x_1}\right)^2\!\sigma_{x_1}^2+\left(\frac{\partial f}{\partial x_2}\right)^2\!\sigma_{x_2}^2\] \[{}+\errore{2\,\frac{\partial f}{\partial x_1}\frac{\partial f}{\partial x_2}\cov(x_1,x_2)}\] dove \(\cov(x_1,x_2)=\rho\,\sigma_{x_1}\sigma_{x_2}\). Con più variabili c’è un termine così <b>per ogni coppia</b>.</div>
<p data-s="4">Con le frecce si vede bene: \(\rho\) è il <b>coseno dell’angolo</b> fra i due contributi. Trascina la punta, o usa il cursore.</p>
<div class="cursori" data-s="4"><label><span>\(\rho\)</span> <input type="range" data-st="r" min="-1" max="1" step="0.05"><output data-out="r"></output></label></div>
<div class="uscita" data-s="4">\(\sigma_z=\) <b data-out="s"></b></div>
<p data-s="5">Agli estremi la radice sparisce: \(\rho=+1\) dà \(1.05+0.75=1.80\), \(\rho=-1\) dà \(|1.05-0.75|=0.30\).</p>
<div class="box att" data-s="6"><span class="tag">Attenzione al segno</span>Conta il segno di <b>tutto</b> il termine, derivate comprese. Se le derivate hanno segno <b>opposto</b> (come in \(x/t\)), è la correlazione <b>positiva</b> a compensare. Se \(f\) è già lineare, la formula è esatta.</div>`,
      uscite: st => ({ r: num(st.r, 2), s: num(sig(st.r), 2) }),
      maniglie: (P, st) => P(4) > .5 ? [{ p: punta(st.r), col: C.due, muovi: w => { const f = Math.atan2(w[1] - VO[1], w[0] - VO[0] - VU * 1.05); st.r = f < 0 ? (Math.abs(f) > Math.PI / 2 ? -1 : 1) : clamp(Math.round(Math.cos(f) * 20) / 20, -1, 1); } }] : [],
      disegna(P, st) {
        const al = P(0), r = mix(mix(mix(0, -.7, P(1)), .7, P(2)), st.r, P(4)), s = sig(r), m = 3.4, g = grafico({ x: [-m, m], y: [-m, m], in: [.9, 3.2, 7.6, 7.6] });
        poligono([[s - m, m], [-m, m], [-m, m - s], [m - s, -m], [m, -m], [m, s - m]].map(p => g.p(...p)), C.stima, { al, pieno: .18, bordo: false });
        for (const q of [-1, 1]) seg(g.p(Math.max(-m, q * s - m), Math.min(m, q * s + m)), g.p(Math.min(m, q * s + m), Math.max(-m, q * s - m)), C.stima, { al, w: 1.6, dash: [6, 5] });
        seg(g.p(-m, 0), g.p(m, 0), C.muted, { al: .6 * al, w: 1.3 }); seg(g.p(0, -m), g.p(0, m), C.muted, { al: .6 * al, w: 1.3 });
        for (const [u, v] of NUV) { const X = 1.05 * u, Y = .75 * (r * u + Math.sqrt(1 - r * r) * v); if (Math.abs(X) < m && Math.abs(Y) < m) punto(g.p(X, Y), C.ink, { al: al * .7, r: 2.6, anello: false }); }
        scritta('contributo di x₁', [8.5, 2.7], C.dato, { al, ui: true, size: 18, align: 'right' }); scritta('contributo di x₂', [.9, 11.25], C.due, { al, ui: true, size: 18, align: 'left' });
        const T = [VO[0] + VU * 1.05, VO[1]], B = punta(r), f = Math.acos(clamp(r, -1, 1));
        seg(T, [T[0] + 1.6, T[1]], C.muted, { al: al * .8, w: 1.4, dash: [4, 5] }); spezzata(Array.from({ length: 25 }, (_, i) => [T[0] + .6 * Math.cos(f * i / 24), T[1] + .6 * Math.sin(f * i / 24)]), C.ink, { al, w: 1.8 });
        freccia(VO, T, C.dato, { al, w: 4.5 }); freccia(T, B, C.due, { al, w: 4.5 }); freccia(VO, B, C.stima, { al, w: 4.5 });
        testo('1.05', mix(VO, T, .5), C.dato, { al, ui: true, size: 21, dy: 18 }); testo('0.75', mix(T, B, .6), C.due, { al, ui: true, size: 21, dx: 30 }); testo(num(s, 2), mix(VO, B, .5), C.stima, { al, ui: true, size: 24, dy: -24, dx: -12 });
        testo('ρ = ' + num(r, 2), [12.3, 10.2], C.ink, { al, size: 29 }); testo('σ di z = ' + num(s, 2), [12.3, 9.1], C.stima, { al, size: 27 });
      }
    },

/* 8 */ {
      titolo: 'Con i dati veri: il campione derivato',
      dur: { 1: 4 },
      html: String.raw`
<p data-s="0">Torno alla pallina. Per <b>10 volte</b> rimetto i traguardi a circa \(11\unit{mm}\), misuro la distanza \(\dato{x_i}\) col calibro e cronometro il tempo \(\due{t_i}\). I dati arrivano a coppie: è un <b>campione completo</b>.</p>
<p data-s="1">La via più semplice: calcolo la velocità <b>riga per riga</b>, \(\stima{v_i}=x_i/t_i\). È il <b>campione derivato</b>.</p>
<p data-s="2">Adesso \(\stima{v}\) è una lista di numeri come tutte le altre. Media e deviazione standard: \[\stima{\bar v=2.996\unit{mm/s}},\quad \stima{s_v=0.046\unit{mm/s}}\]</p>
<p data-s="3">Incertezza della media: \(s_{\bar v}=s_v/\sqrt{10}=0.015\unit{mm/s}\). Quindi \[v=(2.996\pm0.015)\unit{mm/s}\]</p>
<div class="box def" data-s="4"><span class="tag">Stime sul campione derivato</span>Con \(z_i=f(x_i,y_i)\): \[\bar z=\frac1N\sum z_i,\qquad s_z^2=\frac{\sum(z_i-\bar z)^2}{N-1},\] \[s_{\bar z}=\frac{s_z}{\sqrt N}\]</div>
<div class="box ricorda" data-s="5"><span class="tag">Perché conviene</span>Niente derivate, niente approssimazioni su \(f\). E se \(x_i\) e \(t_i\) sono <b>correlati</b>, l’effetto è già dentro ogni \(v_i\). Serve però che <b>tutte</b> le grandezze siano misurate a ogni ripetizione.</div>`,
      disegna(P) {
        const a = P(0), k = P.lin(1) * 10, vis = i => clamp(k - i);
        tabella({ x: .7, y: 12.9, cw: [1, 1.9, 1.9, 2.1], rh: 1, size: 21, al: a, righe: [['i', 'x [mm]', 't [s]', 'v [mm/s]'], ...XC.map((x, i) => [i + 1, num(x, 1), num(TC[i], 2), num(VC[i], 3)])], vis: (r, c) => c < 3 ? 1 : r ? vis(r - 1) : Math.min(1, k), col: (r, c) => !r || !c ? C.muted : c === 1 ? C.dato : c === 2 ? C.due : C.stima });
        const g = grafico({ x: [0, 11], y: [2.88, 3.12], in: [9.4, 2.6, 5.9, 9.4] }).assi({ tx: [2, 4, 6, 8, 10], ty: [2.9, 2.95, 3, 3.05, 3.1], nx: 'ripetizione', al: a }); scritta('v   [mm/s]', [9.3, 12.45], C.ink, { ui: true, size: 18, al: a, align: 'left' });
        const f = (d, o, al) => rett(g.X(0), g.Y(VM - d), g.X(11) - g.X(0), g.Y(VM + d) - g.Y(VM - d), C.stima, { al, pieno: o, bordo: false });
        f(SV, .18, P(2)); f(SV / Q10, .45, P(3)); g.oriz(VM, C.stima, { al: P(2), w: 2.6 }); VC.forEach((v, i) => punto(g.p(i + 1, v), C.stima, { al: vis(i), r: 6 }));
        testo('± 0.046 (una misura)', g.p(10.8, VM - SV), C.ink, { ui: true, al: P(2), size: 19, align: 'right', dy: 15 }); testo('± 0.015 (la media)', g.p(10.8, VM), C.ink, { ui: true, al: P(3), size: 19, align: 'right', dy: 13 });
      }
    },

/* 9 */ {
      titolo: 'Gli stessi dati con la formula',
      html: String.raw`
<p data-s="0">Seconda strada: parto dalle <b>medie</b>. \(\dato{\bar x=10.98\unit{mm}}\), \(\due{\bar t=3.665\unit{s}}\), quindi \(\stima{\hat v}=\bar x/\bar t=2.996\unit{mm/s}\).</p>
<p data-s="1">Incertezze delle medie: \(s_{\bar x}=0.085\unit{mm}\), \(s_{\bar t}=0.025\unit{s}\). Le derivate sono \(1/\bar t\) e \(-\bar x/\bar t^2\). I contributi, in \(\mathrm{mm/s}\): \[\dato{\frac{s_{\bar x}}{\bar t}=0.023}\qquad\due{\frac{\bar x}{\bar t^2}\,s_{\bar t}=0.021}\]</p>
<p data-s="2">In quadratura viene \(0.031\): il <b>doppio</b> di \(0.015\), il risultato del campione derivato. Chi sbaglia?</p>
<p data-s="3">Guarda la nuvola: dove \(x\) è grande, anche \(t\) è grande. Il coefficiente di correlazione è \(r=0.79\), e i punti si allungano <b>lungo la retta</b> a velocità costante.</p>
<div class="box def" data-s="4"><span class="tag">Con la covarianza stimata dai dati</span>\[s_{\hat v}^2\approx\left(\frac{s_{\bar x}}{\bar t}\right)^2+\left(\frac{\bar x\,s_{\bar t}}{\bar t^2}\right)^2\errore{-\,2\,\frac{\bar x}{\bar t^3}\,r\,s_{\bar x}s_{\bar t}}\] Il segno meno viene dalla derivata rispetto a \(t\). Risultato: \(s_{\hat v}=0.015\unit{mm/s}\). Ora le due strade concordano.</div>
<p data-s="5">Per le medie \(\cov(\bar x,\bar t)=\cov(x,t)/N\), perciò \(r\) è <b>lo stesso</b> dei dati singoli.</p>
<div class="box att" data-s="5"><span class="tag">Refuso nelle slide</span>Nelle slide 35–36 è scritto \(r(x,y)\): qui le variabili sono \(x\) e \(t\).</div>`,
      disegna(P) {
        const a = P(0), g = grafico({ x: [3.45, 3.85], y: [10.4, 11.6], in: [1.9, 2, 7.6, 10] }).assi({ tx: [3.5, 3.6, 3.7, 3.8], ty: [10.5, 11, 11.5], nx: 't   [s]', ny: 'x   [mm]', al: a }), v = q => t => q * t;
        const lim = (q, o) => { const t1 = Math.max(3.45, 10.4 / q), t2 = Math.min(3.85, 11.6 / q); g.curva(v(q), C.stima, { da: t1, a: t2, ...o }); };
        const p3 = P(3); if (p3 > 0) { const A = VM - SV, B = VM + SV; poligono([[11.6 / B, 11.6], [3.85, 11.6], [3.85, A * 3.85], [10.4 / A, 10.4], [3.45, 10.4], [3.45, 3.45 * B]].map(p => g.p(...p)), C.stima, { al: p3, pieno: .16, bordo: false }); lim(VM, { al: p3, w: 2.6 }); lim(A, { al: p3 * .7, w: 1.4, dash: [6, 5] }); lim(B, { al: p3 * .7, w: 1.4, dash: [6, 5] }); }
        XC.forEach((x, i) => punto(g.p(TC[i], x), C.dato, { al: a, r: 6 })); punto(g.p(TM, XM), C.ink, { al: a, r: 7 }); testo('medie', g.p(TM, XM), C.ink, { al: a, ui: true, size: 20, dx: 36, dy: 16 });
        testo('retta: v costante', g.p(3.84, 10.62), C.stima, { al: p3, ui: true, size: 19, align: 'right' }); testo('r = 0.79', g.p(3.5, 11.45), C.ink, { al: p3, size: 25, align: 'left' });
        const h = grafico({ x: [0, 4], y: [0, .037], in: [10.4, 2, 5.2, 10] }).assi({ tx: false, ty: false, al: P(1) }); scritta('contributi [mm/s]', [10.4, 12.42], C.ink, { al: P(1), ui: true, size: 18, align: 'left' });
        barra(h, .5, CX, C.dato, 'x', { al: P(1), w: .36, size: 20 }); barra(h, 1.5, CT, C.due, 't', { al: P(1), w: .36, size: 20 }); barra(h, 2.5, SENZA, C.errore, 'senza r', { al: P(2), w: .36, size: 20 }); barra(h, 3.5, CON, C.stima, 'con r', { al: P(4), w: .36, size: 20 });
        h.oriz(SV / Q10, C.ink, { al: P(2), w: 1.6, dash: [5, 5] }); ['derivato', 'campione'].forEach((w, i) => testo(w, h.p(3.5, SV / Q10), C.ink, { al: P(2) * (1 - P(4)), ui: true, size: 17, dy: -30 + 17 * i }));
      }
    },

/* 10 */ {
      titolo: 'Perché l’errore si cancella',
      stato: () => ({ p: .8, c: .4 }), vivo: true,
      html: String.raw`
<p data-s="0">La correlazione ha un motivo fisico. Ogni volta metto il secondo traguardo a mano, un po’ più su o un po’ più giù. Nella scena la pallina scende davvero a \(3\unit{mm/s}\).</p>
<p data-s="1">Se il traguardo è <b>più lontano</b> di \(\epsilon_p\), crescono la distanza <b>e</b> il tempo, nella stessa percentuale. Il rapporto \(\stima{v}\) non cambia: questo errore <b>si cancella da solo</b>.</p>
<div class="cursori" data-s="1"><label><span>posizione \(\epsilon_p\)</span> <input type="range" data-st="p" min="-1" max="1" step="0.1"><output data-out="p"></output></label></div>
<p data-s="2">Se invece sbaglia il <b>calibro</b>, di \(\epsilon_c\), cambia solo la distanza <b>letta</b>. La pallina non lo sa: il tempo resta uguale e \(\stima{v}\) si sposta.</p>
<div class="cursori" data-s="2"><label><span>calibro \(\epsilon_c\)</span> <input type="range" data-st="c" min="-0.5" max="0.5" step="0.1"><output data-out="c"></output></label></div>
<div class="box spiega" data-s="3"><span class="tag">Il conto</span>Con anche l’errore \(\epsilon_o\) del cronometro: \[v_i=\frac{x^*+\epsilon_p+\epsilon_c}{t^*+\epsilon_p/v^*+\epsilon_o}\] Al primo ordine i due termini con \(\epsilon_p\) sono uguali e opposti, e resta \[v_i\approx\frac{x^*}{t^*}+\frac{\epsilon_c}{t^*}-\frac{x^*}{t^{*2}}\,\epsilon_o\]</div>
<p data-s="4">Quindi \(\var(\epsilon_p)\) è dentro \(\var(x)\) e dentro \(\var(t)\), ma <b>non</b> dentro \(\var(v)\): \[\var(v_i)=\frac{\var(\epsilon_c)}{t^{*2}}+\frac{x^{*2}}{t^{*4}}\var(\epsilon_o)\] Il termine di covarianza serve proprio a toglierla.</p>
<div class="box att" data-s="4"><span class="tag">Refuso nelle slide</span>Nelle slide 37–38 il primo termine è diviso per \(t^*\): la derivata va al quadrato, quindi è \(t^{*2}\).</div>`,
      uscite: st => ({ p: num(st.p, 1) + ' mm', c: num(st.c, 1) + ' mm' }),
      disegna(P, st, t) {
        const a = P(0), ep = st.p * P(1), ec = st.c * P(2), u = .7, Y = d => 12 - d * u, D = 11 + ep, T = D / 3, tau = (t % (T + .8)) - .25;
        rett(1.6, 1.6, 3, 11.4, C.dato, { al: a * .8, pieno: .08, r: .3, w: 2 });
        seg([1.2, Y(0)], [5, Y(0)], C.ink, { al: a, w: 2.6 }); seg([1.2, Y(D)], [5, Y(D)], C.ink, { al: a, w: 2.6 }); seg([1.2, Y(11)], [5, Y(11)], C.muted, { al: P(1) * .8, w: 1.4, dash: [4, 5] });
        punto([3.1, Y(3 * tau)], C.teoria, { al: a, r: 11 }); testo('t = ' + num(clamp(tau, 0, T), 2) + ' s', [3.1, 13.45], C.due, { al: a, ui: true, size: 20 });
        freccia([5.9, Y(0)], [5.9, Y(D + ec)], C.dato, { al: a, doppia: true, w: 2.6 }); testo('x letta', [6.05, Y(5)], C.dato, { al: a, ui: true, size: 19, align: 'left' }); testo(num(D + ec, 1) + ' mm', [6.05, Y(6.1)], C.dato, { al: a, ui: true, size: 21, align: 'left' });
        const g = grafico({ x: [0, 3], y: [-15, 15], in: [10, 2.4, 5.4, 8.9] }).assi({ tx: false, ty: [[-10, '−10%'], [0, '0'], [10, '+10%']], al: a }); scritta('variazione di…', [10, 12.3], C.ink, { al: a, ui: true, size: 18, align: 'left' });
        const pc = v => (v > .0005 ? '+' : '') + num(v * 100, 1) + '%', B = (x, v, c, n) => barra(g, x, v * 100, c, n, { al: a, val: pc(v), yn: g.Y(-15) + .3, size: 20, w: .34 });
        B(.5, (ep + ec) / 11, C.dato, 'x'); B(1.5, ep / 11, C.due, 't'); B(2.5, (D + ec) / D - 1, C.stima, 'v = x/t');
      }
    },

/* 11 */ {
      titolo: 'Media dei risultati o risultato delle medie?',
      stato: () => ({ h: 1 }),
      html: String.raw`
<p data-s="0">Con la pallina: la media delle velocità è \(\bar v=2.9961\), il rapporto delle medie è \(\hat v=2.9959\). Quasi uguali, ma non identici. Perché?</p>
<p data-s="1">Prendo una funzione curva, \(f(x)=x^2/4\), e due misure <b>simmetriche</b> attorno a \(3\): \(2\) e \(4\). I risultati sono \(1\) e \(4\), con media \(\stima{\bar z=2.5}\). Ma \(f(3)=\teoria{2.25}\).</p>
<p data-s="2">La media dei risultati sta sulla <b>corda</b>, il risultato della media sta sulla <b>curva</b>. Muovi la distanza: la differenza cresce col quadrato.</p>
<div class="cursori" data-s="2"><label><span>distanza</span> <input type="range" data-st="h" min="0.1" max="2" step="0.1"><output data-out="h"></output></label></div>
<div class="uscita" data-s="2">\(\bar z-f(\bar x)=\) <b data-out="b"></b></div>
<div class="box def" data-s="3"><span class="tag">Bias di non linearità</span>\[\beta=\E[f(x)]-f(\E[x])\approx\tfrac12 f''\,\sigma_x^2\] Si stima con \(b=\bar z-f(\bar x)\). Se \(f\) è una retta vale zero.</div>
<div class="box ricorda" data-s="4"><span class="tag">Che cosa uso</span>La miglior stima di \(z^*\) è \(\stima{\hat z=f(\bar x,\bar y)}\), la funzione calcolata nelle medie. \(\bar z\) stima invece \(\E[z]\). Se differiscono di poco è normale: scrivilo nel commento.</div>
<p data-s="5">Sull’incertezza l’effetto è quasi sempre trascurabile. Rispetto a \(z^*\) la varianza è \(\sigma_z^2+\beta^2\), e nell’esempio delle slide si passa solo da \(0.389\) a \(0.395\). Per \(\hat z\) la stima corretta è \(s_z^2/N+b^2/N^2\) (con \(f\) di secondo grado ed errore gaussiano).</p>`,
      uscite: st => ({ h: num(st.h, 1), b: num(st.h ** 2 / 4, 3) }),
      disegna(P, st) {
        const a = P(0), p1 = P(1), h = st.h, f = x => x * x / 4, g = grafico({ x: [0, 5.6], y: [0, 7], in: [1.9, 1.9, 13, 10.6] }).assi({ tx: [0, 1, 2, 3, 4, 5], nx: 'x', ny: 'z', al: a }), A = [3 - h, f(3 - h)], B = [3 + h, f(3 + h)], zm = (A[1] + B[1]) / 2;
        g.curva(f, C.teoria, { al: a, w: 3.4, a: Math.sqrt(28) });
        for (const p of [A, B]) { seg(g.p(p[0], 0), g.p(...p), C.dato, { al: p1, w: 1.6, dash: [5, 5] }); seg(g.p(...p), g.p(0, p[1]), C.stima, { al: p1, w: 1.6, dash: [5, 5] }); punto(g.p(p[0], 0), C.dato, { al: p1, r: 6 }); punto(g.p(...p), C.ink, { al: p1, r: 6 }); punto(g.p(0, p[1]), C.stima, { al: p1, r: 6 }); }
        seg(g.p(...A), g.p(...B), C.stima, { al: P(2), w: 2.4 }); seg(g.p(3, 0), g.p(3, 2.25), C.teoria, { al: p1, w: 1.6, dash: [5, 5] });
        g.oriz(zm, C.stima, { al: p1, a: 3, w: 2.6 }); g.oriz(2.25, C.teoria, { al: p1, a: 3, w: 2.6 }); punto(g.p(3, zm), C.stima, { al: p1, r: 7 }); punto(g.p(3, 2.25), C.teoria, { al: a, r: 7 });
        testo('media dei risultati ' + num(zm, 2), g.p(3, zm), C.stima, { al: p1, ui: true, size: 20, align: 'right', dx: -14, dy: -16 }); testo('f(3) = 2.25', g.p(3, 2.25), C.teoria, { al: a, ui: true, size: 20, align: 'left', dx: 16, dy: 14 });
        testo('f(x) = x²/4', g.p(4.95, f(4.95)), C.teoria, { al: a, size: 24, align: 'right', dx: -18, dy: -8 });
      }
    },

/* 12 */ {
      titolo: 'Quale termine domina',
      stato: () => ({ n: 10, s: .3 }),
      html: String.raw`
<p data-s="0">Cambio procedura: metto i traguardi <b>una volta sola</b>, \(\dato{x=11.0\pm0.3\unit{mm}}\), e lancio 10 volte misurando solo \(\due{t}\): \(\due{\bar t=3.682\unit{s}}\), \(\due{s_{\bar t}=0.020\unit{s}}\).</p>
<p data-s="1">Se calcolassi \(v_i=11.0/t_i\) e la loro dispersione, vedrei solo l’incertezza del tempo. L’errore su \(\dato{x}\) è <b>sempre lo stesso</b> in tutti i lanci: nella lista delle \(v_i\) non si vede. Qui serve la <b>formula</b>.</p>
<p data-s="2">\(\stima{\hat v}=11.0/3.682=2.988\unit{mm/s}\). I contributi: \[\dato{\frac{s_x}{\bar t}=0.081}\qquad\due{\frac{x}{\bar t^2}\,s_{\bar t}=0.016}\] \[\stima{s_{\hat v}}=\sqrt{0.081^2+0.016^2}=0.083\] \[v=(2.99\pm0.08)\unit{mm/s}\]</p>
<p data-s="3">Domina \(\dato{x}\): da solo fa il \(96\%\) della varianza. Prova a migliorare la misura: conviene fare più lanci o posizionare meglio i traguardi?</p>
<div class="cursori" data-s="3"><label><span>lanci \(N\)</span> <input type="range" data-st="n" min="2" max="100" step="1"><output data-out="n"></output></label>
<label><span>\(\dato{s_x}\) [mm]</span> <input type="range" data-st="s" min="0.02" max="0.4" step="0.02"><output data-out="s"></output></label></div>
<div class="box esame" data-s="4"><span class="tag">Al parziale: “quale incertezza domina?”</span>Confronta i <b>termini interi</b> \(\left|\partial f/\partial x_i\right|\sigma_i\), che hanno tutti le unità di \(z\). Non bastano le sole derivate, né le sole incertezze. “È evidente” non è una risposta: è una nota del docente.</div>
<p data-s="5">Qui \(x\) e \(t\) sono indipendenti? Con una sola misura di \(x\) non si può stimare la covarianza. Si assume nulla <b>fino a prova contraria</b>: strumenti diversi, momenti diversi. E il traguardo resta fermo fra un lancio e l’altro: qui non c’è niente che si compensi.</p>
<p data-s="6"><b>Caso misto.</b> Coppie \((x_i,t_i)\) ripetute <b>più</b> una grandezza data, come il diametro in \(z=x/(\pi D\,t)\) con \(D=2.00\pm0.01\unit{mm}\). Campione derivato per la parte ripetuta (\(0.0026\)), contributo di \(D\) a parte (\(0.0024\)), poi quadratura: \(0.0035\unit{s^{-1}}\).</p>
<div class="box att" data-s="6"><span class="tag">Refuso nelle slide</span>Nella slide 31 la derivata \(1/t\) è attribuita a \(t\): è quella rispetto a \(x\).</div>`,
      uscite: st => ({ n: String(st.n), s: num(st.s, 2) }),
      disegna(P, st) {
        const a = P(0), p1 = P(1), p2 = P(2), n = st.n, cx = st.s / T2M, ct = KT / Math.sqrt(n), tot = ip(cx, ct);
        /* sopra: la distanza (una sola, sempre la stessa) e i dieci tempi */
        const g = grafico({ x: [3.5, 3.85], y: [0, 1], in: [8.4, 10.4, 6.9, 2.2] }).assi({ tx: [3.5, 3.6, 3.7, 3.8], ty: false, al: a }), y = i => g.Y(.25 + .17 * (i % 5)); T2.forEach((t, i) => punto([g.X(t), y(i)], C.due, { al: a, r: 5 })); testo('10 tempi [s]', [8.4, 13.1], C.due, { al: a, ui: true, size: 19, align: 'left' });
        const q = grafico({ x: [10.4, 11.6], y: [0, 1], in: [1.2, 10.4, 5.6, 2.2] }).assi({ tx: [10.5, 11, 11.5], ty: false, al: a }); q.errore(11, .5, .3, 0, C.dato, { al: a }); testo('una sola distanza [mm]', [1.2, 13.1], C.dato, { al: a, ui: true, size: 19, align: 'left' });
        const h = grafico({ x: [0, 3], y: [0, .125], in: [2.2, 1.6, 12.8, 6.6] }).assi({ tx: false, ty: [0, .05, .1], al: a }); scritta('contributi a v   [mm/s]', [2.1, 8.65], C.ink, { al: a, ui: true, size: 18, align: 'left' });
        barra(h, .5, cx, C.dato, 'da x', { al: p2 }); barra(h, 1.5, ct, C.due, 'da t', { al: p1 }); barra(h, 2.5, tot, C.stima, 'totale', { al: p2 });
        testo(num(100 * cx * cx / tot / tot, 0) + '% della varianza', h.p(.5, cx / 2), C.ink, { al: P(3), ui: true, size: 18 }); testo(num(100 * ct * ct / tot / tot, 0) + '%', h.p(1.5, ct), C.muted, { al: P(3), ui: true, size: 18, dy: -38 });
      }
    },

/* 13 */ {
      titolo: 'La miglior stima o una singola misura?',
      stato: () => ({ n: 10 }),
      html: String.raw`
<p data-s="0">All’esame chiedono spesso <b>due</b> incertezze diverse. Quanto è incerta la <b>miglior stima</b>? E quanto è incerta la procedura fatta <b>una volta sola</b>?</p>
<p data-s="1"><b>Singola misura.</b> Con il campione completo (primo esperimento) è \(\dato{s_v=0.046\unit{mm/s}}\). Descrive la procedura e <b>non dipende da \(N\)</b>.</p>
<p data-s="2"><b>Miglior stima.</b> È \(\dato{s_v/\sqrt N}\): scende quanto vuoi, se ripeti. Con \(N=10\) vale \(0.015\).</p>
<p data-s="3">Nel secondo esperimento \(x\) è misurata una volta sola. La curva \(\stima{\text{verde}}\) scende solo fino a \(0.081\): è un <b>pavimento</b> che i lanci non abbassano. Trascina il punto.</p>
<div class="uscita" data-s="3">\(N=\) <b data-out="n"></b>. Primo esperimento: <b data-out="a"></b>. Secondo: <b data-out="b"></b> \(\mathrm{mm/s}\)</div>
<div class="box def" data-s="4"><span class="tag">Che cosa mettere nella formula</span>Variabili <b>ripetute</b>: \(s_{\bar x}=s_x/\sqrt N\) per la miglior stima, \(s_x\) per la singola misura. Grandezze <b>date</b> con la loro incertezza: sempre quella, in tutti e due i casi. Se c’è covarianza: \(r\,s_{\bar x}s_{\bar y}\) oppure \(r\,s_xs_y\).</div>
<p data-s="5">Controllo sul primo esperimento con \(s_x=0.27\), \(s_t=0.080\) e \(r=0.79\): la formula dà \(0.046\unit{mm/s}\), come il campione derivato.</p>
<p data-s="6">Se sospetti che le ripetizioni siano <b>correlate fra loro</b>, dividere per \(\sqrt N\) è troppo ottimista. In quel caso l’incertezza della singola misura si usa come stima, molto grossolana, di quella della media.</p>
<div class="box att" data-s="6"><span class="tag">Refuso nelle slide</span>Nelle slide 40–41 l’ultimo termine della singola misura è \(r\,s_xs_x\): è \(r\,s_xs_y\).</div>`,
      uscite: st => ({ n: String(st.n), a: num(SV / Math.sqrt(st.n), 3), b: num(ip(.3 / T2M, KT / Math.sqrt(st.n)), 3) }),
      maniglie(P, st) { const g = grafico({ x: [0, 50], y: [0, .12], in: [2.1, 2, 13, 10.2] }); return P(3) > .5 ? [{ p: g.p(st.n, ip(.3 / T2M, KT / Math.sqrt(st.n))), col: C.stima, muovi: w => { st.n = clamp(Math.round(g.inv(w)[0]), 1, 50); } }] : []; },
      disegna(P, st) {
        const a = P(0), n = st.n, F = N => ip(.3 / T2M, KT / Math.sqrt(N)), G = N => SV / Math.sqrt(N), g = grafico({ x: [0, 50], y: [0, .12], in: [2.1, 2, 13, 10.2] }).assi({ tx: [1, 10, 20, 30, 40, 50], ty: [0, .02, .04, .06, .08, .1], nx: 'numero di ripetizioni N', ny: 'incertezza di v   [mm/s]', al: a });
        g.oriz(SV, C.dato, { al: P(1), da: 1, w: 2.2, dash: [8, 6] }); testo('una singola misura: 0.046', g.p(50, SV), C.dato, { al: P(1), ui: true, size: 20, align: 'right', dy: -15 });
        g.curva(G, C.dato, { fino: P(2), da: 1, n: 400, w: 3.4 }); testo('miglior stima, tutto ripetuto', g.p(50, .008), C.dato, { al: P(2), ui: true, size: 20, align: 'right', dy: -24 });
        g.area(() => .3 / T2M, 1, 50, C.stima, { al: P(3), pieno: .1 }); g.oriz(.3 / T2M, C.stima, { al: P(3) * .8, da: 1, w: 1.6, dash: [5, 5] }); g.curva(F, C.stima, { fino: P(3), da: 1, n: 400, w: 3.4 });
        testo('miglior stima, x misurata una volta', g.p(50, F(50)), C.stima, { al: P(3), ui: true, size: 20, align: 'right', dy: -22 }); testo('pavimento 0.081', g.p(50, .3 / T2M), C.ink, { al: P(3), ui: true, size: 18, align: 'right', dy: 16 });
        punto(g.p(n, G(n)), C.dato, { al: P(2), r: 7 }); testo(num(G(n), 3), g.p(n, G(n)), C.ink, { al: P(2), ui: true, size: 20, dx: 16, dy: -18 }); testo(num(F(n), 3), g.p(n, F(n)), C.ink, { al: P(3), ui: true, size: 20, dy: -34 });
      }
    },

/* 14 */ {
      titolo: 'Prodotti di potenze: la via veloce',
      html: String.raw`
<p data-s="0">Misuro un lato con incertezza dell’\(1\%\). È un’<b>incertezza relativa</b>: \(\sigma_x/x\), un numero senza unità.</p>
<p data-s="1">Il quadrato \(x^2\) guadagna <b>due</b> strisce, ognuna dell’\(1\%\): incertezza \(2\%\).</p>
<p data-s="2">Il cubo \(x^3\) guadagna <b>tre</b> lastre: \(3\%\). L’esponente <b>moltiplica</b> l’incertezza relativa.</p>
<div class="box def" data-s="3"><span class="tag">Prodotto di potenze, variabili indipendenti</span>Se \(z=k\,x^\alpha y^\beta\): \[\frac{\stima{\sigma_z}}{|z|}=\sqrt{\left(\alpha\,\frac{\sigma_x}{x}\right)^2+\left(\beta\,\frac{\sigma_y}{y}\right)^2}\] Vale anche per le divisioni: \(1/y\) ha esponente \(-1\), e il segno sparisce nel quadrato.</div>
<p data-s="4"><b>Si fa a mente.</b> Un tavolo ha lati \(\dato{70\pm0.7\unit{cm}}\) cioè l’\(1\%\), e \(\due{100\pm0.1\unit{cm}}\), cioè lo \(0.1\%\). Il secondo in quadratura è trascurabile: \(A=7000\unit{cm^2}\) con l’\(1\%\), cioè \(\pm70\unit{cm^2}\).</p>
<div class="box esame" data-s="5"><span class="tag">Dal docente</span>“In molti hanno perso tempo usando le derivate”, scrive nella correzione di giugno 2025. Se la formula è un prodotto di potenze, usa le relative. Per dire chi domina confronta \(|\alpha|\,\sigma_x/x\): <b>l’esponente conta</b>.</div>`,
      disegna(P) {
        const k = 1 - P(4), a = P(0) * k, e = .34, g = .08, y0 = 5.2, L = 2.9;
        if (a > .004) {
          const q = P(1), X0 = mix(2.6, 1, q), Y1 = mix(7, y0, q), L1 = mix(9.6, L, q), e1 = mix(1.1, e, q); seg([X0, Y1], [X0 + L1, Y1], C.dato, { al: a, w: mix(10, 6, q) }); seg([X0 + L1 + g, Y1], [X0 + L1 + g + e1, Y1], C.errore, { al: a, w: mix(12, 8, q) }); testo('x', [X0 + L1 / 2, Y1], C.dato, { al: a, size: mix(34, 26, q), dy: mix(34, 26, q) }); testo('1%', [X0 + L1 + e1 / 2 + .1, Y1], C.ink, { al: a, ui: true, size: mix(30, 25, q), dy: mix(-32, -26, q) }); didascalia('pezzi rossi ingranditi, non in scala', a);
          const b = P(1) * k, x1 = 5.6; rett(x1, y0, L, L, C.dato, { al: b, pieno: .25 }); rett(x1 + L + g, y0, e, L, C.errore, { al: b, pieno: .6 }); rett(x1, y0 + L + g, L, e, C.errore, { al: b, pieno: .6 }); testo('x²', [x1 + L / 2, y0], C.dato, { al: b, size: 26, dy: 26 }); testo('1% + 1% = 2%', [x1 + L / 2, y0 + L + 1.1], C.ink, { al: b, ui: true, size: 23 });
          const c = P(2) * k, X = 11, pr = (x, y, z) => [X + x + .42 * z, y0 + y + .36 * z];
          const scat = (x, y, z, w, h, d, col, o) => { poligono([pr(x, y + h, z), pr(x + w, y + h, z), pr(x + w, y + h, z + d), pr(x, y + h, z + d)], col, { al: c, pieno: o * .8 }); poligono([pr(x + w, y, z), pr(x + w, y + h, z), pr(x + w, y + h, z + d), pr(x + w, y, z + d)], col, { al: c, pieno: o * .6 }); poligono([pr(x, y, z), pr(x + w, y, z), pr(x + w, y + h, z), pr(x, y + h, z)], col, { al: c, pieno: o }); };
          scat(0, 0, 0, L, L, L, C.dato, .28); scat(L + g, 0, 0, e, L, L, C.errore, .6); scat(0, L + g, 0, L, e, L, C.errore, .6); scat(0, 0, -.95, L, L, .6, C.errore, .22);
          testo('x³', [X + L / 2, y0], C.dato, { al: c, size: 26, dy: 40 }); testo('3 volte 1% = 3%', [X + L / 2 + .3, y0 + L + 2.3], C.ink, { al: c, ui: true, size: 23 });
          formula(String.raw`\frac{\sigma_z}{|z|}=\sqrt{\Big(\alpha\,\frac{\sigma_x}{x}\Big)^2+\Big(\beta\,\frac{\sigma_y}{y}\Big)^2}`, [8, 2.3], { al: P(3) * k, size: 25 });
        }
        const p = P(4); if (p > .004) {
          rett(2.6, 3.2, 10, 7, C.stima, { al: p, pieno: .16, w: 2 }); rett(2.6, 10.2, 10, .7, C.dato, { al: p, pieno: .6 }); rett(12.6, 3.2, .1, 7, C.due, { al: p, pieno: .9 });
          testo('100 ± 0.1 cm', [7.6, 3.2], C.due, { al: p, ui: true, size: 22, dy: 26 }); testo('70 ± 0.7 cm', [2.6, 6.7], C.dato, { al: p, ui: true, size: 22, dx: 12, align: 'left' }); testo('striscia: 1%', [7.6, 11.2], C.dato, { al: p, ui: true, size: 21, dy: -14 }); testo('0.1%', [12.7, 6.7], C.due, { al: p, ui: true, size: 21, dx: 36 });
          testo('A = 7000 ± 70 cm²', [8.6, 6.7], C.stima, { al: p, size: 31 }); didascalia('strisce ingrandite 10 volte', p);
        }
      }
    },

/* 15 */ {
      titolo: 'Quando la scorciatoia non vale',
      stato: () => ({ x: 90 }),
      html: String.raw`
<p data-s="0">Le incertezze relative vanno in quadratura <b>solo nei prodotti di potenze</b>. In una differenza succede altro: \(\dato{100\pm1}\) meno \(\due{90\pm1}\) fa \(\stima{10\pm1.4}\). Gli errori relativi erano dell’\(1\%\), il risultato ha il \(14\%\).</p>
<div class="cursori" data-s="0"><label><span>\(\due{x_2}\)</span> <input type="range" data-st="x" min="20" max="96" step="1"><output data-out="x"></output></label></div>
<div class="uscita" data-s="0">Differenza: <b data-out="d"></b> \(\pm\,1.4\). Incertezza relativa: <b data-out="r"></b></div>
<div class="box ricorda" data-s="1"><span class="tag">Il trucco</span>Propaga prima la somma o la differenza (incertezze <b>assolute</b> in quadratura), poi trattala come una variabile sola. Appello di giugno 2025, con \(L=L_\text{tot}-L_0\): \[s_L=\sqrt{0.05^2+0.05^2}=0.07\unit{cm}\] \(L=10.00\unit{cm}\), quindi \(s_L/L=0.7\%\), e in \(L^3\) pesa \(3\cdot0.7\%=2.1\%\).</div>
<div class="box att" data-s="2"><span class="tag">Neanche con seno ed esponenziale</span>Per \(\lambda=2d\sin\theta\) è <b>sbagliato</b> scrivere \(\sigma_\theta/\theta\) nella radice: \(\sin\theta\) non è una potenza di \(\theta\). È un errore segnalato dal docente. Lì servono le derivate.</div>
<p data-s="3"><b>Variabili in comune.</b> In \(z=(x_1-x_2)/(x_3+x_2)\) sopra e sotto c’è la <b>stessa</b> \(x_2\): i due pezzi sono covarianti, non puoi trattarli come indipendenti. Fai le derivate rispetto alle variabili di partenza.</p>
<p data-s="4"><b>Correlazioni nascoste.</b> Sempre a giugno 2025 si calcola \(E=4L^3k/(w\,t^3)\), ma lo spessore viene dalla massa: \(t'=m/(\rho\,w\,L_\text{tot})\). Allora \(w\) e \(L_\text{tot}\) entrano in \(E\) da <b>due strade</b>.</p>
<div class="box esame" data-s="5"><span class="tag">Come se ne esce</span>Riscrivi tutto con le sole grandezze <b>primarie</b>, poi propaga: \[E'=\frac{4\,(L_\text{tot}-L_0)^3L_\text{tot}^3\,w^2\rho^3k}{m^3}\] Viene \(s_{E'}/E'=4.2\%\). Prima di dire “indipendenti”, controlla se una lettera compare in due posti.</div>`,
      uscite: st => ({ x: String(st.x), d: num(100 - st.x, 0), r: num(141.42 / (100 - st.x), 1) + '%' }),
      disegna(P, st) {
        const p3 = P(3), a = P(0) * (1 - p3), x2 = st.x, X = v => 1.4 + v * .125;
        if (a > .004) {
          const R = (v0, v1, y, c, t, e) => { rett(X(v0), y, X(v1) - X(v0), 1.3, c, { al: a, pieno: .35, r: .05 }); rett(X(v1 - e), y - .15, 2 * e * .125, 1.6, C.errore, { al: a, pieno: .7, bordo: false }); testo(t, [X(0), y + 1.3], c, { al: a, ui: true, size: 21, align: 'left', dy: -15 }); };
          R(0, 100, 9.6, C.dato, 'x₁ = 100 ± 1', 1); R(0, x2, 6.7, C.due, `x₂ = ${x2} ± 1`, 1); R(x2, 100, 3.8, C.stima, `differenza = ${100 - x2} ± 1.4`, 1.414);
          seg([X(100), 11.2], [X(100), 3.3], C.muted, { al: a * .7, w: 1.4, dash: [4, 5] }); seg([X(x2), 8.3], [X(x2), 3.3], C.muted, { al: a * .7, w: 1.4, dash: [4, 5] });
          testo('incertezza relativa: 1%  →  ' + num(141.42 / (100 - x2), 1) + '%', [8, 2], C.ink, { al: a, ui: true, size: 24 });
        }
        if (p3 > .004) { /* grafo delle dipendenze */
          const p4 = P(4), N = (t, p, c, al, r = .8) => { cerchio(p, r, c, { al, pieno: .2, w: 2.4 }); scritta(t, p, C.ink, { al, size: 25, alone: false }); }, F = (A, B, c, al, rA, rB) => { const d = ip(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / d, (B[1] - A[1]) / d]; freccia([A[0] + u[0] * rA, A[1] + u[1] * rA], [B[0] - u[0] * rB, B[1] - u[1] * rB], c, { al, w: 2.6 }); };
          const q = p3 * (1 - p4); if (q > .004) { const V = [[2.6, 10.6], [2.6, 7], [2.6, 3.4]], S1 = [7.7, 9], S2 = [7.7, 5], Z = [13, 7]; ['x₁', 'x₂', 'x₃'].forEach((t, i) => N(t, V[i], i === 1 ? C.errore : C.dato, q)); N('x₁ − x₂', S1, C.muted, q, 1.15); N('x₃ + x₂', S2, C.muted, q, 1.15); N('z', Z, C.stima, q); F(V[0], S1, C.muted, q, .9, 1.25); F(V[2], S2, C.muted, q, .9, 1.25); F(V[1], S1, C.errore, q, .9, 1.25); F(V[1], S2, C.errore, q, .9, 1.25); F(S1, Z, C.muted, q, 1.25, .9); F(S2, Z, C.muted, q, 1.25, .9); testo('x₂ passa da due strade', [5, 1.7], C.errore, { al: q, ui: true, size: 22 }); }
          if (p4 > .004) { const V = [['m', 11.8, C.dato], ['ρ', 9.4, C.dato], ['w', 7, C.errore], ['L', 4.6, C.errore], ['k, L₀', 2.2, C.dato]], T = [7.4, 9.6], E = [13.2, 7]; V.forEach(([t, y, c], i) => { N(t, [2.4, y], c, p4, .85); if (i < 4) F([2.4, y], T, c, p4, .95, 1.05); if (i > 1) F([2.4, y], E, c, p4, .95, 1.05); }); scritta('tot', [2.75, 4.35], C.ink, { al: p4, size: 14, alone: false }); N('t′', T, C.due, p4, .95); N('E', E, C.stima, p4, .95); F(T, E, C.due, p4, 1.05, 1.05); testo('due strade: non indipendenti', [10.4, 3.2], C.errore, { al: p4, ui: true, size: 21 }); }
        }
      }
    },

/* 16 */ {
      titolo: 'Angoli: sempre in radianti',
      stato: () => ({ th: 34.55 }),
      html: String.raw`
<p data-s="0">“La derivata di \(\sin\theta\) è \(\cos\theta\)”. Vero, ma <b>solo se \(\theta\) è in radianti</b>. Vediamo perché.</p>
<p data-s="1">Su un cerchio di raggio \(1\) l’angolo <b>in radianti</b> è la lunghezza dell’arco. Se \(\theta\) cresce di \(\dato{\epsilon_\theta}\), il punto percorre un arco lungo proprio \(\dato{\epsilon_\theta}\).</p>
<p data-s="2">Quanto sale? \(\sin\theta\) è l’altezza. Nel triangolino l’ipotenusa è l’arco e il cateto verticale è \(\stima{\cos\theta\cdot\epsilon_\theta}\).</p>
<p data-s="3">Trascina il punto: vicino a \(90\gradi\) l’altezza quasi non cambia, e l’errore sull’angolo pesa pochissimo. Vicino a \(0\gradi\) passa tutto.</p>
<div class="uscita" data-s="3">\(\theta=\) <b data-out="g"></b> = <b data-out="r"></b>. Derivata \(\cos\theta=\) <b data-out="c"></b></div>
<div class="box att" data-s="4"><span class="tag">Che cosa succede in gradi</span>In gradi il numero è \(180/\pi=57.3\) volte più grande della lunghezza dell’arco, e così diventa l’incertezza. Nella prova del 2025: contributo giusto \(0.042\unit{pm}\), con i gradi \(2.4\unit{pm}\).</div>
<div class="box ricorda" data-s="5"><span class="tag">Da fare sempre</span>Converti <b>valore e incertezza</b> e scrivi il passaggio, con le stesse cifre significative: \[34.548\gradi\cdot\frac{\pi}{180}=0.60298\unit{rad}\]</div>`,
      uscite: st => ({ g: num(st.th, 1) + '°', r: num(rad(st.th), 3) + ' rad', c: num(Math.cos(rad(st.th)), 2) }),
      maniglie: (P, st) => P(3) > .5 ? [{ p: [3.2 + 9.8 * Math.cos(rad(st.th)), 2.2 + 9.8 * Math.sin(rad(st.th))], col: C.ink, muovi: w => { st.th = clamp(Math.atan2(w[1] - 2.2, w[0] - 3.2) * 180 / Math.PI, 3, 76); } }] : [],
      disegna(P, st) {
        const a = P(0), O = [3.2, 2.2], R = 9.8, t = rad(st.th), d = .2, K = (f, r = R) => [O[0] + r * Math.cos(f), O[1] + r * Math.sin(f)], arco = (p, q, r) => Array.from({ length: 61 }, (_, i) => K(mix(p, q, i / 60), r)), A = K(t), B = K(t + d);
        seg(O, [14, O[1]], C.muted, { al: a, w: 1.5 }); seg(O, [O[0], 12.9], C.muted, { al: a, w: 1.5 }); spezzata(arco(0, Math.PI / 2, R), C.muted, { al: a, w: 2 });
        seg(O, A, C.ink, { al: a, w: 2.6 }); spezzata(arco(0, t, 1.5), C.teoria, { al: a, w: 2.6 }); testo('θ', K(t / 2, 2.05), C.teoria, { al: a, size: 26 }); testo('raggio 1', K(t, R * .55), C.ink, { al: a, ui: true, size: 19, dx: 30, dy: 20 });
        seg(A, [O[0], A[1]], C.stima, { al: a, w: 1.5, dash: [5, 5] }); seg(O, [O[0], A[1]], C.stima, { al: a, w: 5 }); testo('sin θ', [O[0], (O[1] + A[1]) / 2], C.stima, { al: a, size: 23, dx: -36 });
        const p1 = P(1), p2 = P(2); seg(O, B, C.dato, { al: p1, w: 1.8, dash: [6, 5] }); spezzata(arco(t, t + d, R), C.dato, { fino: p1, w: 6 }); { formula(String.raw`\epsilon_\theta`, [A[0] + .55, (A[1] + B[1]) / 2], { al: p1, col: C.dato, size: 27 }); }
        poligono([A, B, [A[0], B[1]]], C.stima, { al: p2, pieno: .3, w: 1.5 }); seg(A, [A[0], B[1]], C.stima, { al: p2, w: 4 }); seg(B, [O[0], B[1]], C.stima, { al: p2, w: 1.5, dash: [5, 5] }); seg([O[0], A[1]], [O[0], B[1]], C.errore, { al: p2, w: 7 });
        formula(String.raw`\cos\theta\cdot\epsilon_\theta`, [O[0] + .3, (A[1] + B[1]) / 2], { al: p2, col: C.ink, size: 21, align: 'left' });
        didascalia('arco ingrandito: 0.2 rad', p1);
      }
    },

/* 17 */ {
      titolo: 'Errore massimo: quando diventa inutile',
      stato: () => ({ n: 12 }), dur: { 2: 1.6 },
      html: String.raw`
<p data-s="0">Spesso di uno strumento conosci solo l’<b>errore massimo</b> \(\Delta x\): il valore vero sta di sicuro entro \(x\pm\Delta x\). Se non hai motivo di preferire un punto, la densità è piatta, con \(\sigma_x=\Delta x/\sqrt3\).</p>
<div class="box def" data-s="1"><span class="tag">Propagazione dell’errore massimo</span>\[\errore{\Delta z}\approx\left|\frac{\partial z}{\partial x}\right|\Delta x+\left|\frac{\partial z}{\partial y}\right|\Delta y\] Somma <b>lineare</b>, con i moduli: suppone tutti gli errori al massimo e tutti dalla stessa parte. Le costanti sommate non contano, quelle che moltiplicano entrano col modulo.</div>
<p data-s="2">Sommo \(N\) grandezze uguali. L’errore massimo cresce come \(N\), l’incertezza solo come \(\sqrt N\): \[\errore{\Delta z=N\,\Delta x}\qquad\stima{\sigma_z=\sqrt{N/3}\,\Delta x}\] Per \(N=12\): \(12\,\Delta x\) contro \(2\,\Delta x\).</p>
<div class="cursori" data-s="2"><label><span>\(N\)</span> <input type="range" data-st="n" min="1" max="12" step="1"><output data-out="n"></output></label></div>
<p data-s="3">Vicino a \(\pm\Delta z\) non capita quasi mai niente: servirebbero tutti gli errori estremi insieme. E la forma tende alla gaussiana, per il limite centrale.</p>
<div class="box att" data-s="4"><span class="tag">Compatibilità con l’errore massimo</span>Il test è \(|x-y|\le\Delta x+\Delta y\). Sembra dare certezze, ma con molte variabili accetta quasi tutto, anche ipotesi <b>false</b> (errore di seconda specie). Esempio: due somme di \(12\) lunghezze con \(\Delta x=0.5\unit{mm}\) differiscono di \(4\unit{mm}\). Con il massimo: \(4<12\), “compatibili”. Con le \(\sigma\): \(4/1.41=2.8\), accordo dubbio.</div>
<div class="box ricorda" data-s="5"><span class="tag">Che cosa fare</span>Confronto di <b>grandezze misurate direttamente</b>, con il loro errore massimo: usalo pure. <b>Poche</b> variabili: ti puoi fidare di un rifiuto, meno di un’accettazione. <b>Molte</b> variabili: trasforma tutto in deviazioni standard (\(\Delta/\sqrt3\) se la densità è piatta) e somma in quadratura.</div>`,
      uscite: st => ({ n: String(st.n) }),
      disegna(P, st) {
        const a = P(0), n = P(2) > .5 ? st.n : 1, s = Math.sqrt(n / 3), F = sommaUnif(n), f = z => F(z / s) / s, top = f(0) * 1.62, g = grafico({ x: [-n * 1.12, n * 1.12], y: [0, top], in: [1.2, 2.2, 13.6, 9.4] });
        g.assi({ ty: false, tx: [[-n, n > 1 ? `−${n} Δx` : '−Δx'], [0, '0'], [n, n > 1 ? `+${n} Δx` : '+Δx']], nx: 'errore della somma', al: a });
        g.area(f, -n, n, C.teoria, { al: a, pieno: .22, n: 300 }); g.area(f, -s, s, C.stima, { al: a, pieno: .35, n: 200 }); g.curva(f, C.teoria, { al: a, w: 3.2, n: 600 });
        for (const q of [-1, 1]) g.vert(q * n, C.errore, { al: a, y: top * .93, w: 2.4 });
        freccia(g.p(0, top * .85), g.p(n, top * .85), C.errore, { al: a, w: 2.8 }); testo(`errore massimo: ${n > 1 ? n + ' ' : ''}Δx`, g.p(n / 2, top * .85), C.errore, { al: a, ui: true, size: 21, dy: -17 });
        freccia(g.p(0, top * .71), g.p(s, top * .71), C.stima, { al: a, w: 2.8 }); testo(`σ = ${num(s, 2)} Δx`, g.p(0, top * .71), C.stima, { al: a, ui: true, size: 21, align: 'right', dx: -12 });
        testo('quasi mai', g.p(n * .8, 0), C.ink, { al: P(3) * (n > 3 ? 1 : 0), ui: true, size: 20, dy: -34 }); testo('quasi mai', g.p(-n * .8, 0), C.ink, { al: P(3) * (n > 3 ? 1 : 0), ui: true, size: 20, dy: -34 });
        didascalia(n > 1 ? `somma di ${n} grandezze: errore massimo / σ = ${num(n / s, 1)}` : 'una sola grandezza, densità piatta', a);
      }
    },

/* 18 */ {
      titolo: 'E l’errore sistematico?',
      stato: () => ({ b: .8 }),
      html: String.raw`
<p data-s="0">Moli di un gas: \(n=PV/(RT)\). Misuro sei volte pressione, volume e temperatura e calcolo sei \(\dato{n_i}\). Media \(\bar n=20.045\unit{mol}\), incertezza <b>casuale</b> \(0.014\unit{mol}\).</p>
<p data-s="1">Ma gli strumenti possono essere <b>tarati male</b>. In quel caso tutte le misure si spostano <b>insieme</b>: la dispersione resta uguale e nessuna ripetizione te ne avvisa.</p>
<div class="cursori" data-s="1"><label><span>taratura</span> <input type="range" data-st="b" min="-1" max="1" step="0.1"><output data-out="b"></output></label></div>
<p data-s="2">Ogni strumento ha errore massimo di taratura dell’\(1\%\). Due modi di propagarlo:
\[\errore{\frac{\Delta n}{n}=3\%\ \Rightarrow\ 0.60\unit{mol}}\] \[\teoria{\frac{\sigma_n}{n}=\sqrt{3\left(\frac{1\%}{\sqrt3}\right)^2}=1\%\ \Rightarrow\ 0.20\unit{mol}}\] Niente \(\sqrt N\): l’errore sistematico <b>non cala ripetendo</b>. Si propaga come per una singola misura.</p>
<div class="box def" data-s="3"><span class="tag">Come si riporta: doppia incertezza</span>\[n=20.045\pm0.014\pm0.200\unit{mol}\] spiegando che la prima è casuale e la seconda sistematica (standard). Se sono indipendenti, puoi dare <b>anche</b> la complessiva, in quadratura: \(20.05\pm0.20\unit{mol}\).</div>
<p data-s="4">Un altro laboratorio trova \(\due{20.15\pm0.02\unit{mol}}\). Con la <b>complessiva</b>: \(|\lambda|=0.10/0.20=0.5\), accordo ottimo. Con la sola casuale verrebbe \(|\lambda|=4.1\): un falso allarme.</p>
<div class="box ricorda" data-s="5"><span class="tag">Due situazioni diverse</span>Se conosci il valore di riferimento, l’errore sistematico \(\eta=f(\bar x,\bar y)-f(x^*,y^*)\) si calcola e si riporta <b>con il segno</b>: positivo è una sovrastima, negativo una sottostima. Se conosci solo un intervallo possibile, riporti la sua <b>incertezza</b>.</div>`,
      uscite: st => ({ b: (st.b > 0 ? '+' : '') + num(st.b, 1) + '%' }),
      disegna(P, st) {
        const a = P(0), sh = 1 + st.b / 100 * P(1) * (1 - P(2)), g = grafico({ x: [19.7, 20.42], y: [0, 10], in: [1.2, 2, 13.6, 10.4] }).assi({ ty: false, tx: [19.7, 19.8, 19.9, 20, 20.1, 20.2, 20.3, 20.4], nx: 'n   [mol]', al: a }), p2 = P(2), M0 = NM * sh;
        rett(g.X(NM - .2), g.Y(0), g.X(NM + .2) - g.X(NM - .2), 9.4, C.teoria, { al: p2, pieno: .13, bordo: false });
        seg(g.p(NM, 0), g.p(NM, 9.1), C.muted, { al: P(1) * (1 - p2), w: 1.4, dash: [5, 5] });
        NG.forEach((n, i) => punto(g.p(n * sh, 8.2 - .3 * i), C.dato, { al: a, r: 6 })); testo('sei misure', g.p(20.1 * sh, 7.5), C.dato, { al: a, ui: true, size: 20, align: 'left', dx: 14 });
        g.errore(M0, 5.4, .0144, 0, C.stima, { al: a }); testo('casuale ± 0.014', g.p(M0 + (M0 > NM + .02 ? -.02 : .02), 5.4), C.stima, { al: a, ui: true, size: 20, align: M0 > NM + .02 ? 'right' : 'left', dx: M0 > NM + .02 ? -14 : 14 });
        g.errore(NM, 3.9, .2, 0, C.teoria, { al: p2 }); testo('sistematica ± 0.20', g.p(NM - .1, 3.9), C.teoria, { al: p2, ui: true, size: 20, dy: -17 });
        g.errore(20.15, 1.9, .02, 0, C.due, { al: P(4) }); testo('altro laboratorio 20.15 ± 0.02', g.p(20.13, 1.9), C.due, { al: P(4), ui: true, size: 20, align: 'right', dx: -14 });
        freccia(g.p(NM, 9.1), g.p(M0, 9.1), C.errore, { al: P(1) * (1 - p2), w: 3 }); didascalia(p2 > .5 ? 'fascia ocra: incertezza di taratura, ± 1%' : P(1) > .5 ? 'tutte le misure si spostano insieme' : '', Math.max(P(1), p2));
      }
    },

/* 19 */ {
      titolo: 'Scrivere il dato finale',
      html: String.raw`
<p data-s="0">Il conto è finito e la calcolatrice mostra questo. Quante cifre scrivo?</p>
<p data-s="1"><b>1.</b> Guardo prima l’<b>incertezza</b>: tengo una cifra significativa, al massimo <b>due</b>. Quasi mai la conosci meglio del \(10\%\). Qui \(\errore{0.0033}\).</p>
<p data-s="2"><b>2.</b> Taglio il valore alla <b>stessa cifra decimale</b>, arrotondando. Dopo \(0.4780\) c’è un \(5\): diventa \(\stima{0.4781}\).</p>
<p data-s="3"><b>3.</b> Stessa unità e stesso esponente per i due numeri, con una sola parentesi: \[(0.4781\pm0.0033)\unit{s^{-1}}\] Con una cifra sola: \((478\pm3)\cdot10^{-3}\unit{s^{-1}}\).</p>
<div class="box att" data-s="4"><span class="tag">Costano punti</span><p>\(0.4780\pm0.0033403\unit{s^{-1}}\): troppe cifre e decimali diversi.</p><p>\((1.53\cdot10^{-10}\pm2\cdot10^{-13})\unit{pm}\): due esponenti diversi, non si legge.</p><p>\(0.478\pm0.003\): <b>manca l’unità</b>. È la prima nota nell’elenco delle correzioni.</p></div>
<p class="small" data-s="5">Refuso nelle slide: nella 43 il valore corretto è scritto \(0.4780\); arrotondando \(0.47805858\) viene \(0.4781\). Nei conti intermedi tieni più cifre: si arrotonda solo alla fine.</p>`,
      disegna(P) {
        const a = P(0), A = '0.47805858', B = '0.00334028', w = 1.24, x0 = 3.05, p1 = P(1), p2 = P(2), p3 = P(3), y1 = 9.8, y2 = 7.2;
        const riga = (S, y, col, taglio, p, nuova) => [...S].forEach((c, i) => { const x = x0 + w * (i + .5), via = i > taglio; if (!via) rett(x - w / 2 + .06, y - .85, w - .12, 1.7, col, { al: p, pieno: .2, r: .1, bordo: false }); const al = a * (via ? 1 - .82 * p : 1), camb = nuova && i === taglio; scritta(c, [x, y], C.ink, { al: camb ? a * (1 - p) : al, ui: true, size: 44, alone: false }); if (camb) scritta(nuova, [x, y], C.ink, { al: a * p, ui: true, size: 44, alone: false }); });
        scritta('valore', [2.6, y1], C.stima, { al: a, ui: true, size: 21, align: 'right' }); scritta('incertezza', [2.6, y2], C.errore, { al: a, ui: true, size: 21, align: 'right' });
        riga(A, y1, C.stima, 5, p2, '1'); riga(B, y2, C.errore, 5, p1);
        seg([x0 + 6 * w, 11.1], [x0 + 6 * w, 5.9], C.ink, { al: p1, w: 2.4, dash: [7, 6] }); testo('si taglia qui', [x0 + 6 * w, 11.1], C.ink, { al: p1, ui: true, size: 20, dy: -14 });
        formula(String.raw`(0.4781\pm0.0033)\,\mathrm{s^{-1}}`, [8, 3.6], { al: p3, size: 40, col: C.stima });
      }
    },

/* 20 */ {
      titolo: 'Esercizio d’esame: la legge di Bragg',
      html: String.raw`
<p data-s="0"><b>Prima prova 2025.</b> \(2d\sin\theta=\lambda\), con \(\dato{d=(135.71\pm0.08)\unit{pm}}\) e cinque angoli: \(34.55\gradi,\ 34.56\gradi,\ 34.53\gradi,\ 34.52\gradi,\ 34.58\gradi\). Qui \(\lambda\) è una lunghezza d’onda.</p>
<p data-s="1"><b>Le stime, in radianti.</b> \[\due{\bar\theta=34.548\gradi=0.60298\unit{rad}}\] \(s_\theta=4.2\cdot10^{-4}\unit{rad}\), \(\ s_{\bar\theta}=s_\theta/\sqrt5=1.9\cdot10^{-4}\unit{rad}\).<br>Miglior stima: \(\hat\lambda=2d\sin\bar\theta=153.92\unit{pm}\).</p>
<p data-s="2"><b>Le derivate, poi i contributi.</b> \[\dato{\frac{\partial\lambda}{\partial d}=2\sin\bar\theta=1.134}\] \[\due{\frac{\partial\lambda}{\partial\theta}=2d\cos\bar\theta=223.6\unit{pm/rad}}\] \(\dato{1.134\cdot0.08=0.091\unit{pm}}\); \(\due{223.6\cdot1.86\cdot10^{-4}=0.042\unit{pm}}\).</p>
<p data-s="3"><b>a) e b)</b> \(s_{\hat\lambda}=\sqrt{0.091^2+0.042^2}=0.10\unit{pm}\), quindi \[\lambda=(153.9\pm0.1)\unit{pm}\] Domina \(d\), perché \(0.091>0.042\).</p>
<p data-s="4"><b>c) Una sola misura di angolo.</b> Al posto di \(s_{\bar\theta}\) va \(s_\theta\): il termine diventa \(0.093\). Quello di \(d\) <b>non cambia</b>. \[s_\lambda=\sqrt{0.091^2+0.093^2}=0.13\unit{pm}\]</p>
<p data-s="5"><b>d) Con \(r_{\theta d}=-0.9\).</b> Aggiungo il termine in più sotto la radice: \[\sqrt{0.091^2+0.042^2-2\cdot0.9\cdot0.091\cdot0.042}\] Risultato: \(0.056\unit{pm}\), cioè \(\lambda=(153.92\pm0.06)\unit{pm}\). Diminuisce: derivate positive, correlazione negativa.</p>
<div class="box att" data-s="6"><span class="tag">Se confronti con la correzione ufficiale</span>Riporta \(0.123\) al punto c) e \(0.0617\) al punto d). Ricalcolando dai dati del testo vengono \(0.130\) e \(0.056\): il metodo è lo stesso, cambiano solo i numeri.</div>`,
      disegna(P) {
        const a = P(0), p2 = P(2), p4 = P(4), p5 = P(5), th = THM;
        /* piani cristallini e raggi */
        const y = 11.3, d = 2, xc = 7.6, L = 5.2, co = Math.cos(th), si = Math.sin(th), A = [xc, y], B = [xc, y - d];
        for (const q of [y, y - d]) { seg([1.5, q], [13.7, q], C.muted, { al: a * .7, w: 1.4 }); for (let i = 0; i < 9; i++) punto([1.6 + 1.5 * i, q], C.muted, { al: a, r: 5 }); }
        const lun = 3.35; for (const [p, l] of [[A, lun], [B, L]]) { freccia([p[0] - l * co, p[1] + l * si], p, C.stima, { al: a, w: 2.4 }); freccia(p, [p[0] + l * co, p[1] + l * si], C.stima, { al: a, w: 2.4 }); }
        const h = d * si; for (const q of [-1, 1]) { const F = [B[0] + q * h * co, B[1] + h * si]; seg(A, F, C.muted, { al: a, w: 1.6, dash: [4, 4] }); seg(B, F, C.errore, { al: a, w: 5 }); }
        freccia([13.95, y - d], [13.95, y], C.dato, { al: a, doppia: true, w: 2 }); testo('d', [13.95, y - d / 2], C.dato, { al: a, size: 24, dx: 18 });
        spezzata(Array.from({ length: 21 }, (_, i) => [A[0] + 1.5 * Math.cos(th * i / 20), A[1] + 1.5 * Math.sin(th * i / 20)]), C.due, { al: a, w: 2.4 }); testo('θ', [A[0] + 2 * Math.cos(th / 2), A[1] + 2 * Math.sin(th / 2)], C.due, { al: a, size: 24 });
        testo('cammino in più: 2d sin θ', [xc, y - d], C.errore, { al: a, ui: true, size: 20, dy: 22 });
        const g = grafico({ x: [0, 3], y: [0, .16], in: [2.2, 1.6, 12.6, 5.2] }).assi({ tx: false, ty: [0, .05, .1, .15], al: p2 }); scritta('contributi a λ   [pm]', [2.1, 7.25], C.ink, { al: p2, ui: true, size: 18, align: 'left' });
        const k = grafico({ x: [34.5, 34.6], y: [0, 1], in: [2.2, 2.6, 11.6, 3.6] }), b = a * (1 - p2), GR = [34.55, 34.56, 34.53, 34.52, 34.58]; if (b > .004) { k.assi({ tx: [34.5, 34.52, 34.54, 34.56, 34.58, 34.6], ty: false, nx: 'θ   [gradi]', al: b }); GR.forEach(v => punto(k.p(v, .3), C.due, { al: b, r: 7 })); testo('cinque misure', [2.2, 6.6], C.due, { al: b, ui: true, size: 20, align: 'left' }); k.vert(media(GR), C.stima, { al: b * P(1), y: .72, w: 2.4 }); k.errore(media(GR), .72, devst(GR) / Math.sqrt(5), 0, C.stima, { al: b * P(1) }); testo('media 34.548°', k.p(media(GR), .72), C.stima, { al: b * P(1), ui: true, size: 20, dy: -20 }); }
        const bt = mix(mix(BM, B1, p4), BM, p5), tot = mix(mix(ip(BD, BM), ip(BD, B1), p4), Math.sqrt(BD ** 2 + BM ** 2 - 1.8 * BD * BM), p5);
        barra(g, .5, BD, C.dato, 'da d', { al: p2 }); barra(g, 1.5, bt, C.due, p4 > .5 && p5 < .5 ? 'da θ, una misura' : 'da θ, media', { al: p2 }); barra(g, 2.5, tot, C.stima, p5 > .5 ? 'totale, r = −0.9' : 'totale', { al: P(3) });
      }
    },

/* 21 */ {
      titolo: 'La ricetta, sulla giostra',
      html: String.raw`
<p data-s="0"><b>Appello di febbraio 2026.</b> Sei coppie di accelerazione \(\dato{a}\) e velocità angolare \(\due{\omega}\). Quanto vale il raggio \(\stima{R}=a/\omega^2\)? Seguo i passi che valgono per ogni esercizio.</p>
<ol>
<li data-s="1"><b>Stime:</b> \(\dato{\bar a=5.08\unit{m/s^2}}\), \(\dato{s_{\bar a}=0.101\unit{m/s^2}}\); \(\due{\bar\omega=1.595\unit{rad/s}}\), \(\due{s_{\bar\omega}=0.0148\unit{rad/s}}\).</li>
<li data-s="2"><b>Miglior stima</b> nelle medie: \(\stima{\hat R}=\bar a/\bar\omega^2=1.998\unit{m}\).</li>
<li data-s="3"><b>Derivate</b>, prima in simboli e poi in numeri: \[\frac{\partial R}{\partial a}=\frac1{\bar\omega^2}=0.393\unit{s^2}\] \[\frac{\partial R}{\partial\omega}=-\frac{2\bar a}{\bar\omega^3}=-2.51\unit{m\,s}\] Contributi: \(\dato{0.040\unit{m}}\) e \(\due{0.037\unit{m}}\).</li>
<li data-s="4"><b>Quadratura:</b> \(\sqrt{0.040^2+0.037^2}=0.054\unit{m}\).</li>
<li data-s="5"><b>Correlazione:</b> \(r=0.946\), derivate di segno opposto, quindi il termine è <b>negativo</b>: \(s_{\hat R}=0.013\unit{m}\). Trascurandola avrei un’incertezza <b>4 volte</b> troppo grande.</li>
<li data-s="6"><b>Risultato e controllo:</b> \(R=(2.00\pm0.01)\unit{m}\). Il campione derivato \(R_i=a_i/\omega_i^2\) dà \(1.997\pm0.013\unit{m}\): concorda, perché contiene già la correlazione.</li></ol>
<div class="box att" data-s="7"><span class="tag">Errori segnalati dal docente</span><ul>
<li>unità di misura dimenticate, anche sulle deviazioni standard;</li>
<li>troppe cifre, o decimali diversi fra valore e incertezza;</li>
<li>angoli in gradi nelle derivate;</li>
<li>incertezze relative usate dove non c’è un prodotto di potenze, o derivate lunghissime dove c’è;</li>
<li>\(N-1\) nella media: va solo nella deviazione standard;</li>
<li>\(s_x\) al posto di \(s_{\bar x}\), o viceversa;</li>
<li>solo numeri, senza la formula: è penalizzato.</li></ul></div>`,
      disegna(P) {
        const a = P(0), g = grafico({ x: [1.53, 1.67], y: [4.6, 5.7], in: [1.8, 2, 6.9, 10] }).assi({ tx: [1.55, 1.6, 1.65], ty: [4.8, 5, 5.2, 5.4, 5.6], nx: 'ω   [rad/s]', ny: 'a   [m/s²]', al: a }), R0 = AM / WM ** 2, f = w => R0 * w * w;
        g.curva(f, C.stima, { fino: P(2), da: 1.53, a: 1.67, w: 2.8 }); testo('a = 1.998 ω²', g.p(1.645, f(1.645)), C.stima, { al: P(2), size: 22, align: 'right', dx: -22, dy: -14 });
        AG.forEach((v, i) => punto(g.p(WG[i], v), C.dato, { al: a, r: 6 }));
        seg(g.p(1.53, AM), g.p(WM, AM), C.dato, { al: P(1), w: 1.6, dash: [5, 5] }); seg(g.p(WM, 4.6), g.p(WM, AM), C.due, { al: P(1), w: 1.6, dash: [5, 5] }); g.errore(WM, AM, devst(WG) / Math.sqrt(6), devst(AG) / Math.sqrt(6), C.ink, { al: P(1) }); testo('medie', g.p(WM, AM), C.ink, { al: P(1), ui: true, size: 19, align: 'left', dx: 16, dy: 26 });
        const h = grafico({ x: [0, 4], y: [0, .064], in: [9.9, 2, 5.7, 10] }).assi({ tx: false, ty: false, al: P(3) }); scritta('contributi a R   [m]', [9.9, 12.42], C.ink, { al: P(3), ui: true, size: 18, align: 'left' });
        barra(h, .5, GA, C.dato, 'da a', { al: P(3), w: .37, size: 20 }); barra(h, 1.5, GW, C.due, 'da ω', { al: P(3), w: .37, size: 20 }); barra(h, 2.5, ip(GA, GW), C.errore, 'senza r', { al: P(4), w: .37, size: 20 }); barra(h, 3.5, Math.sqrt(GA ** 2 + GW ** 2 - 2 * RG * GA * GW), C.stima, 'con r', { al: P(5), w: .37, size: 20 });
        const s = devst(AG.map((v, i) => v / WG[i] ** 2)) / Math.sqrt(6); h.oriz(s, C.ink, { al: P(6), w: 1.6, dash: [5, 5] }); ['derivato', 'campione'].forEach((w, i) => testo(w, h.p(3.5, s), C.ink, { al: P(6), ui: true, size: 17, dy: -56 + 17 * i }));
      }
    },

/* 22 */ {
      titolo: 'Mettiti alla prova',
      html: String.raw`
<p data-s="0">Rispondi, poi vai avanti per la spiegazione.</p>
<div class="domanda" data-s="0"><p><b>1.</b> \(z=x^3/y\), con \(x\) nota all’\(1\%\) e \(y\) al \(2\%\), indipendenti. Incertezza relativa di \(z\)?</p>
<button data-r="no">2.2%</button><button data-r="si">3.6%</button><button data-r="no">5%</button></div>
<p data-s="1">L’esponente moltiplica: \(3\cdot1\%=3\%\). In quadratura \(\sqrt{3^2+2^2}\,\%=\) <b>3.6%</b>. Con \(2.2\%\) hai dimenticato l’esponente, con \(5\%\) hai sommato linearmente.</p>
<div class="domanda" data-s="1"><p><b>2.</b> \(c=f\lambda\), con \(f\) e \(\lambda\) correlate <b>negativamente</b>. Se ignori la correlazione, l’incertezza di \(c\) viene…</p>
<button data-r="si">troppo grande</button><button data-r="no">troppo piccola</button><button data-r="no">uguale</button></div>
<p data-s="2">Le derivate \(\partial c/\partial f=\lambda\) e \(\partial c/\partial\lambda=f\) sono positive e la covarianza è negativa: il termine in più è <b>negativo</b>. Gli errori si compensano, e senza quel termine <b>sovrastimi</b>.</p>
<div class="domanda" data-s="2"><p><b>3.</b> Contributi: \(0.081\) dalla distanza, misurata una volta, e \(0.016\) dal tempo, 10 lanci. Fai 160 lanci. L’incertezza di \(v\)…</p>
<button data-r="no">diventa un quarto</button><button data-r="si">resta quasi uguale</button><button data-r="no">si dimezza</button></div>
<p data-s="3">Cala solo il termine del tempo, da \(0.016\) a \(0.004\). Il totale passa da \(0.083\) a <b>0.082</b>. Prima si riduce il termine che domina.</p>
<div class="domanda" data-s="3"><p><b>4.</b> \(\theta=30.0\gradi\pm0.5\gradi\). Quanto vale l’incertezza di \(\sin\theta\)?</p>
<button data-r="no">0.43</button><button data-r="no">0.0083</button><button data-r="si">0.0076</button></div>
<p data-s="4">\(0.5\gradi=0.00873\unit{rad}\), e \(\cos30\gradi\cdot0.00873=\) <b>0.0076</b>. Con \(0.43\) hai lasciato i gradi; \(0.0083\) viene dalle incertezze relative, che con il seno non valgono.</p>
<div class="box ricorda" data-s="5"><span class="tag">In tre righe</span>Ogni contributo è derivata per incertezza. Se le variabili sono indipendenti si sommano i quadrati; se sono correlate si aggiunge il termine di covarianza, con il suo segno. Il termine più grande dice che cosa migliorare.</div>
<p data-s="5">Nell’<b>episodio 10</b> usi tutto questo su una prova vera: il parziale di gennaio 2026, che si apre proprio con una propagazione, svolto dall’inizio alla fine.</p>`,
      disegna(P) {
        const q = [P(0) * (1 - P(2)), P(2) * (1 - P(3)), P(3) * (1 - P(4)), P(4)];
        if (q[0] > .004) { const a = q[0], O = [2.9, 3.6], A = [11.9, 3.6], B = [11.9, 9.6], r = P(1); freccia(O, A, C.dato, { al: a, w: 5 }); freccia(A, B, C.due, { al: a, w: 5 }); freccia(O, B, C.stima, { al: a, w: 5 }); spezzata([[11.4, 3.6], [11.4, 4.1], [11.9, 4.1]], C.muted, { al: a }); testo(r > .5 ? 'da x: 3 · 1% = 3%' : 'da x: ?', [7.4, 3.6], C.dato, { al: a, ui: true, size: 25, dy: 28 }); testo(r > .5 ? 'da y: 2%' : 'da y: ?', [11.9, 6.6], C.due, { al: a, ui: true, size: 25, dx: 18, align: 'left' }); testo(r > .5 ? '3.6%' : '?', [7.4, 6.6], C.stima, { al: a, ui: true, size: 34, dx: -26, dy: -34 }); }
        if (q[1] > .004) { const a = q[1], O = [2.2, 5], u = 4.6, r = -.7, T = [O[0] + u * 1.5, O[1]], f = Math.acos(r), B = [T[0] + u * 1.2 * Math.cos(f), T[1] + u * 1.2 * Math.sin(f)], B0 = [T[0], T[1] + u * 1.2]; freccia(T, B0, C.muted, { al: a, w: 2.4, dash: [6, 6] }); freccia(O, B0, C.errore, { al: a, w: 2.6, dash: [6, 6] }); freccia(O, T, C.dato, { al: a, w: 5 }); freccia(T, B, C.due, { al: a, w: 5 }); freccia(O, B, C.stima, { al: a, w: 5 }); testo('contributo di f', mix(O, T, .5), C.dato, { al: a, ui: true, size: 22, dy: 24 }); testo('contributo di λ', [T[0] + .35, 6.6], C.due, { al: a, ui: true, size: 22, align: 'left' }); testo('con la correlazione', B, C.stima, { al: a, ui: true, size: 21, dy: -18 }); testo('senza: più lunga', B0, C.errore, { al: a, ui: true, size: 21, dy: -18 }); }
        if (q[2] > .004) { const a = q[2], g = grafico({ x: [0, 4], y: [0, .1], in: [2.2, 2.4, 12.6, 9.4] }).assi({ tx: false, ty: [0, .02, .04, .06, .08], ny: 'contributi a v   [mm/s]', al: a }), c = .3 / T2M, t1 = KT / Q10, t2 = KT / Math.sqrt(160); barra(g, .5, t1, C.due, 'tempo, N = 10', { al: a }); barra(g, 1.5, ip(c, t1), C.stima, 'totale, N = 10', { al: a }); barra(g, 2.5, t2, C.due, 'tempo, N = 160', { al: a }); barra(g, 3.5, ip(c, t2), C.stima, 'totale, N = 160', { al: a }); g.oriz(c, C.dato, { al: a, w: 2, dash: [6, 5] }); testo('distanza: 0.081', g.p(.1, c), C.dato, { al: a, ui: true, size: 20, align: 'left', dy: -16 }); }
        if (q[3] > .004) { const a = q[3], g = grafico({ x: [26, 34], y: [.43, .57], in: [2.4, 2.2, 12.4, 9.8] }), f = x => Math.sin(rad(x)), d = .5; const Y0 = .43; g.assi({ tx: false, ty: [.44, .46, .48, .5, .52, .54, .56], ny: 'sin θ', al: a }); [27, 28, 29, 30, 31, 32, 33].forEach(v => scritta(v + '°', [g.X(v), g.Y(Y0) - .48], C.muted, { ui: true, size: 17, al: a })); scritta('θ', [g.X(34), g.Y(Y0) - .48], C.ink, { size: 22, al: a });
          rett(g.X(30 - d), g.Y(Y0), g.X(30 + d) - g.X(30 - d), g.Y(f(30)) - g.Y(Y0), C.dato, { al: a, pieno: .3, bordo: false }); rett(g.X(26), g.Y(f(30 - d)), g.X(30) - g.X(26), g.Y(f(30 + d)) - g.Y(f(30 - d)), C.stima, { al: a, pieno: .3, bordo: false }); g.curva(f, C.teoria, { al: a, w: 3.2 }); punto(g.p(30, .5), C.ink, { al: a, r: 7 }); testo('± 0.5° = ± 0.00873 rad', g.p(30 + d, .45), C.dato, { al: a, ui: true, size: 21, align: 'left', dx: 14 }); testo('0.5000 ± 0.0076', g.p(26.2, f(30 + d)), C.stima, { al: a, ui: true, size: 22, align: 'left', dy: -18 }); }
      }
    }
    ]
  });
}
