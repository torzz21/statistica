/* Episodio 5 · Covarianza e correlazione (capitolo 6 del riassunto, più la stima di covarianza e r del capitolo 7) */
{
  const { C, clamp, mix, sp, num, somma, media, caso, seg, spezzata, rett, punto, cerchio, freccia, testo, scritta, didascalia, formula, grafico, tabella } = M;

  /* n coppie (u, v) con media 0, varianza 1 e correlazione nulla esatte: da qui ogni nuvola con il ρ voluto */
  const base = (n, seme, max = 2.4) => {
    const r = caso(seme), g = () => { let z; do z = r.gauss(); while (Math.abs(z) > max); return z; };
    const std = a => { const m = media(a), s = Math.sqrt(media(a.map(x => (x - m) ** 2))); return a.map(x => (x - m) / s); };
    const u = std(Array.from({ length: n }, g)), w = std(Array.from({ length: n }, g)), k = media(u.map((x, i) => x * w[i]));
    return { u, v: std(w.map((x, i) => x - k * u[i])) };
  };
  const nube = (b, r, sy = 1) => b.u.map((x, i) => [x, sy * (r * x + Math.sqrt(Math.max(0, 1 - r * r)) * b.v[i])]);
  const X0 = p => media(p.map(q => q[0])), Y0 = p => media(p.map(q => q[1]));
  const cv = p => { const a = X0(p), b = Y0(p); return media(p.map(q => (q[0] - a) * (q[1] - b))); };
  const coef = p => { const a = cv(p.map(q => [q[0], q[0]])), b = cv(p.map(q => [q[1], q[1]])); return a * b > 1e-12 ? clamp(cv(p) / Math.sqrt(a * b), -1, 1) : NaN; };
  const segno = v => v >= 0 ? C.stima : C.errore, piu = (x, d = 2) => (x > 0 && +x.toFixed(d) !== 0 ? '+' : '') + num(x, d);

  /* riquadro per una nuvola: cornice, linee delle medie, nomi degli assi */
  const quadro = (x0, y0, w, h, lx, ly, al, o = {}) => {
    const g = grafico({ x: [-lx, lx], y: [-ly, ly], in: [x0, y0, w, h] }); rett(x0, y0, w, h, C.muted, { al, pieno: .03, w: 1, r: .1, bordo: C.linea });
    if (o.medie !== false) { const m = o.m || [0, 0]; seg(g.p(m[0], -ly), g.p(m[0], ly), C.teoria, { al: al * .8, w: 1.5, dash: [6, 6] }); seg(g.p(-lx, m[1]), g.p(lx, m[1]), C.teoria, { al: al * .8, w: 1.5, dash: [6, 6] }); }
    if (o.nx) scritta(o.nx, [x0 + w, y0 - .42], C.ink, { ui: true, size: 18, al, align: 'right' }); if (o.ny) scritta(o.ny, [x0, y0 + h + .4], C.ink, { ui: true, size: 18, al, align: 'left' }); return g;
  };
  /* rettangolo con segno fra il centro m e il punto p */
  const area = (g, m, p, al, pieno = .18) => { const a = g.p(...m), b = g.p(...p); rett(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), segno((p[0] - m[0]) * (p[1] - m[1])), { al, pieno, w: 1.2 }); };
  const conta = (v, c, d) => c.map(x => v.filter(t => t >= x - d / 2 && t < x + d / 2).length);

  const B120 = base(120, 5), B16 = base(16, 11, 2), B12 = base(12, 10211, 1.9), B70 = base(70, 1304, 2.3), B400 = base(400, 3, 3), B8 = base(8, 40141, 1.7), B14 = base(14, 17, 1.9);

  /* vibrazione comune: scorrelata dagli errori propri dei due strumenti */
  const VIB = (() => { const r = caso(31), pr = (a, b) => media(a.map((x, i) => x * b[i])); let w = Array.from({ length: 14 }, () => r.gauss()); const m = media(w); w = w.map(x => x - m); for (const e of [B14.u, B14.v]) { const k = pr(w, e); w = w.map((x, i) => x - k * e[i]); } const s = Math.sqrt(pr(w, w)); return w.map(x => x / s); })();

  /* tabella di probabilità della slide 7, ricostruita: stessi valori di aspettazione, varianze, covarianza */
  const XS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], YS = [1, 2, 3, 4, 5, 6, 7, 8], PIJ = (() => {
    const V = 1.75, K = -1.13, D = V * V - K * K, P = XS.map(x => YS.map(y => Math.exp(-.5 * (V * (x - 6) ** 2 - 2 * K * (x - 6) * (y - 5) + V * (y - 5) ** 2) / D))), t = somma(P.map(somma)); return P.map(r => r.map(v => v / t));
  })();
  const sommaP = f => somma(PIJ.map((r, i) => somma(r.map((p, j) => p * f(XS[i], YS[j]))))), EX = sommaP(x => x), EY = sommaP((x, y) => y), CP = sommaP((x, y) => (x - EX) * (y - EY));
  const CPP = sommaP((x, y) => Math.max(0, (x - EX) * (y - EY))), CPN = sommaP((x, y) => Math.min(0, (x - EX) * (y - EY)));

  /* coppie ripetute: 300 gruppi di 9, con ρ = 0.7 */
  const rg = caso(12), GR = Array.from({ length: 300 }, () => Array.from({ length: 9 }, () => { const a = rg.gauss(), b = rg.gauss(); return [a, .7 * a + Math.sqrt(.51) * b]; })), MG = GR.map(g => [X0(g), Y0(g)]);

  /* molla e cavo */
  const MX = [10.7, 10.6, 9.7, 9.4, 9.8, 10.1, 9.5], MY = [85.0, 88.2, 81.5, 69.7, 81.5, 81.8, 73.2], mx = media(MX), my = media(MY), DX = MX.map(x => x - mx), DY = MY.map(y => y - my), PR = DX.map((d, i) => d * DY[i]);

  /* tubo di Kundt: contributi delle due variabili (m/s) */
  const KA = 2.578, KB = 3.838;

  LEZIONE({
    id: 'ep05', slides: [

/* 1 */ {
      titolo: 'Stessi errori, nuvole diverse',
      dur: { 1: 4 },
      html: String.raw`
<p class="lead" data-s="0">Misuro due grandezze insieme, \(\dato{x}\) e \(\due{y}\), e ripeto la prova \(120\) volte. Ogni prova è una <b>coppia</b> \((x_i,y_i)\): un punto nel piano.</p>
<p data-s="1">Ecco tre laboratori diversi. Nei tre casi le nuvole hanno forme molto diverse.</p>
<p data-s="2">Eppure media e deviazione standard di \(x\) sono <b>le stesse</b> nei tre casi, e anche quelle di \(y\). I numeri dell’episodio 4 non bastano a distinguerle: ne manca uno, che dica se \(x\) e \(y\) <b>sbagliano insieme</b>.</p>
<p data-s="3">La differenza conta. Se sommo le due misure, l’errore su \(\stima{x+y}\) è grande nel primo caso e piccolissimo nel terzo, dove gli errori si compensano.</p>
<div data-s="4"><p>Alla fine dell’episodio saprai:</p><ul>
<li>che cosa misurano la <b>covarianza</b> e il <b>coefficiente di correlazione</b>;</li>
<li>da dove nasce una correlazione fra due misure;</li>
<li>quando fa crescere e quando fa calare l’incertezza;</li>
<li>calcolare \(r\) da una tabella e <b>usare un \(r\) dato</b> nell’esercizio 1 del parziale.</li></ul></div>`,
      disegna(P) {
        const k = Math.round(120 * P.lin(1)), cen = Array.from({ length: 23 }, (_, i) => -5.5 + i * .5);
        [.9, 0, -.9].forEach((r, i) => {
          const x0 = .8 + i * 5.05, p = nube(B120, r), g = quadro(x0, mix(3.6, 6.9, P(3)), 4.3, mix(7.4, 4.9, P(3)), 3.2, 3.2, P(0), { nx: 'x', ny: 'y' });
          p.slice(0, k).forEach(q => punto(g.p(...q), C.dato, { r: 3.4, al: .85 }));
          const a = P(2); freccia(g.p(-1, -2.75), g.p(1, -2.75), C.ink, { al: a, doppia: true, w: 2, punta: 9 }); testo('2σ', g.p(1, -2.75), C.ink, { al: a, dx: 16, size: 18 });
          freccia(g.p(-2.75, -1), g.p(-2.75, 1), C.ink, { al: a, doppia: true, w: 2, punta: 9 }); testo('2σ', g.p(-2.75, 1), C.ink, { al: a, dy: -13, size: 18 });
          const h = grafico({ x: [-5.6, 5.6], y: [0, 64], in: [x0, 2, 4.3, 3.6] }), s = p.map(q => q[0] + q[1]); h.assi({ tx: [-4, 0, 4], ty: false, nx: 'errore di x + y', al: P(3) }); h.isto(cen, conta(s, cen, .5), .5, C.stima, { cresci: P(3), al: P(3) });
          scritta('σ = ' + num(Math.sqrt(2 + 2 * r), 2), [x0 + .1, 5.1], C.ink, { ui: true, size: 20, al: P(3), align: 'left' });
        });
        didascalia(`coppie misurate: ${k}`, P(0));
      }
    },

/* 2 */ {
      titolo: 'Uno scarto per l’altro: rettangoli con segno',
      stato: () => ({ p: [1.9, 1.7] }),
      html: String.raw`
<p data-s="0">Parto da un solo punto. Le linee tratteggiate segnano i valori di aspettazione \(\teoria{\E[x]}\) e \(\teoria{\E[y]}\), cioè il centro della nuvola.</p>
<p data-s="1">Il punto ha due <b>scarti</b> dal centro: \(\dato{x-\E[x]}\) in orizzontale e \(\due{y-\E[y]}\) in verticale. Ognuno ha un segno.</p>
<p data-s="2">Li <b>moltiplico</b>: \[(x-\E[x])\,(y-\E[y])\] È l’area del rettangolo che ha per lati i due scarti. Qui sono entrambi positivi: l’area conta con il <b>più</b>.</p>
<p data-s="3">Se \(x\) è in eccesso e \(y\) in difetto, il prodotto è <b>negativo</b>: l’area conta con il <b>meno</b>.</p>
<p data-s="4">Quindi il centro divide il piano in quattro <b>quadranti</b>: positivi quelli in alto a destra e in basso a sinistra (scarti concordi), negativi gli altri due. Trascina il punto e leggi il prodotto.</p>
<div class="uscita" data-s="4"><span data-tex="conto"></span></div>`,
      uscite: st => ({ conto: String.raw`(${st.p[0].toFixed(1)})\cdot(${st.p[1].toFixed(1)})=${(st.p[0] * st.p[1]).toFixed(2)}` }),
      maniglie(P, st) { const g = grafico({ x: [-4, 4], y: [-4, 4], in: [2.5, 1.3, 11, 11] }); return P(4) > .5 ? [{ p: g.p(...st.p), col: C.dato, muovi: w => { st.p = g.inv(w).map(v => clamp(Math.round(v * 10) / 10, -3.7, 3.7)); } }] : []; },
      disegna(P, st) {
        const g = quadro(2.5, 1.3, 11, 11, 4, 4, P(0), { nx: 'x', ny: 'y' }), p = st.p;
        for (const [a, b] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const c = segno(a * b), q = g.p(a > 0 ? 0 : -4, b > 0 ? 0 : -4); rett(q[0], q[1], 5.5, 5.5, c, { al: P(4), pieno: .09, bordo: false }); scritta(a * b > 0 ? '+' : '−', g.p(a * 3.6, b * 3.6), c, { ui: true, size: 44, al: P(4) }); }
        testo('E[x]', g.p(0, -4), C.teoria, { al: P(0), dy: -14, dx: 26 }); testo('E[y]', g.p(-4, 0), C.teoria, { al: P(0), dx: 28, dy: -14 });
        area(g, [0, 0], p, P(2), .32);
        freccia(g.p(0, p[1]), g.p(...p), C.dato, { al: P(1), w: 3.2 }); freccia(g.p(p[0], 0), g.p(...p), C.due, { al: P(1), w: 3.2 }); punto(g.p(...p), C.ink, { al: P(0), r: 7 });
        testo('x − E[x] = ' + num(p[0], 1), g.p(p[0] / 2, p[1]), C.dato, { al: P(1), dy: p[1] >= 0 ? -25 : 25, size: 21 }); testo('y − E[y] = ' + num(p[1], 1), g.p(p[0], p[1] / 2), C.due, { al: P(1), align: p[0] >= 0 ? 'left' : 'right', dx: p[0] >= 0 ? 12 : -12, size: 21 });
        testo(piu(p[0] * p[1]), g.p(p[0] / 2, p[1] / 2), C.ink, { al: P(2), ui: true, size: 26 });
        const q = [2.2, -2]; const v = P(3) * (1 - P(4)); area(g, [0, 0], q, v, .32); punto(g.p(...q), C.ink, { al: v, r: 7 }); testo('−4.40', g.p(1.1, -1), C.ink, { al: v, ui: true, size: 26 });
        testo('+2.2', g.p(1.1, -2), C.dato, { al: v, dy: 18, size: 21 }); testo('−2.0', g.p(2.2, -1), C.due, { al: v, align: 'left', dx: 12, size: 21 });
      }
    },

/* 3 */ {
      titolo: 'Sommare i rettangoli',
      dur: { 1: 5, 2: 2, 3: 2 },
      html: String.raw`
<p data-s="0">Ora una nuvola di \(16\) punti che sale da sinistra a destra. Per ogni punto disegno il suo rettangolo e tengo il conto delle aree.</p>
<p data-s="1">Quasi tutti i punti stanno nei quadranti <b>positivi</b>: le aree verdi vincono e la media è positiva. \(x\) e \(y\) tendono a sbagliare <b>dalla stessa parte</b>.</p>
<p data-s="2">Se la nuvola non ha una direzione, le aree verdi e quelle rosse si <b>compensano</b>: la media è zero. Sapere che \(x\) è in eccesso non dice nulla sul segno dell’errore di \(y\).</p>
<p data-s="3">Se la nuvola scende, vincono le aree <b>negative</b>: quando \(x\) è in eccesso, \(y\) tende a essere in difetto.</p>
<div class="box ricorda" data-s="4"><span class="tag">L’idea in una riga</span>La <b>covarianza</b> è la <b>media delle aree con segno</b>. Il segno dice se i due errori vanno insieme (\(+\)) o in versi opposti (\(-\)); vicino a zero, i contributi si annullano.</div>`,
      disegna(P) {
        const r = mix(mix(.8, 0, P(2)), -.8, P(3)), p = nube(B16, r), g = quadro(.8, 1.9, 9.6, 9.9, 2.8, 2.8, P(0), { nx: 'x', ny: 'y' }), k = 16 * P.lin(1);
        let A = 0, B = 0; p.forEach((q, i) => { const a = clamp(k - i), z = q[0] * q[1]; area(g, [0, 0], q, a); if (z > 0) A += z * a / 16; else B += z * a / 16; }); p.forEach(q => punto(g.p(...q), C.ink, { al: P(0), r: 5.5 }));
        const h = grafico({ x: [0, 3], y: [-1.1, 1.1], in: [11.3, 1.9, 4.1, 9.9] }); seg(h.p(0, 0), h.p(3, 0), C.muted, { al: P(0), w: 1.6 });
        [[A, C.stima, 'positive'], [B, C.errore, 'negative'], [A + B, C.ink, 'totale']].forEach(([v, c, t], i) => {
          const y = h.Y(v), y0 = h.Y(0);
          rett(h.X(i + .15), Math.min(y, y0), .95, Math.abs(y - y0), c, { al: P(0), pieno: .5 }); scritta(t, [h.X(i + .15) + .48, h.Y(v) + (v < -.001 ? .3 : 0) + (v < -.001 ? -.75 : .8)], c, { ui: true, size: 15, al: P(0) }); scritta(piu(v), [h.X(i + .15) + .48, h.Y(v) + (v < -.001 ? -.85 : .38)], C.ink, { ui: true, size: 18, al: P(0) });
        });
        didascalia('area media = somma delle aree diviso 16', P(0));
      }
    },

/* 4 */ {
      titolo: 'La covarianza',
      html: String.raw`
<div class="box def" data-s="0"><span class="tag">Covarianza</span>\[\cov(x,y)=\E\big[(x-\E[x])(y-\E[y])\big]\] Con \(P_{ij}\) probabilità della coppia \((x_i,y_j)\): \[\cov(x,y)=\sum_{i,j}P_{ij}(x_i-\E[x])(y_j-\E[y])\]</div>
<p data-s="0">Il valore di aspettazione \(\E\) è la media pesata con le probabilità: ogni area conta <b>quanto è probabile</b>. Nella tabella leggi \(100\,P_{ij}\), cioè le probabilità in percento (ricostruite dal grafico della slide 7).</p>
<p data-s="1">Il centro è \(\E[x]=6.0\), \(\E[y]=5.0\). La probabilità si concentra lungo una fascia che <b>scende</b>.</p>
<p data-s="2">Moltiplico ogni probabilità per la sua area con segno e sommo tutto: \[\cov(x,y)=0.08-1.17\approx-1.1\] Le varianze sono \(\var(x)=\var(y)=1.7\).</p>
<div class="box spiega" data-s="3"><span class="tag">Letta con gli errori</span>Scrivo \(x=\E[x]+\errore{\epsilon_x}\) e \(y=\E[y]+\errore{\epsilon_y}\), con errori casuali a media nulla. Gli scarti <b>sono</b> gli errori: \[\cov(x,y)=\E[\errore{\epsilon_x\epsilon_y}]\] La domanda è: quando \(x\) sbaglia in eccesso, \(y\) tende a sbagliare anch’essa in eccesso? Qui no: è un’<b>anticorrelazione</b>.</div>
<div class="box att" data-s="4"><span class="tag">Attenzione: refusi nelle slide</span>Nella slide 3 la covarianza è scritta con \((y-\E[x])\) e nella 7 la varianza di \(y\) con \((y_j-\E[x])\): ogni variabile va confrontata con la <b>propria</b> speranza. Anche nella slide 2 la seconda \(\E[x]\) è \(\E[y]\).</div>`,
      disegna(P) {
        const a = P(0), c = 1.24, x0 = 2, y0 = 2.2, p2 = P(2);
        XS.forEach((x, i) => { scritta(x, [x0 + c * (i + .5), y0 - .42], C.muted, { ui: true, size: 17, al: a }); YS.forEach((y, j) => {
          const p = PIJ[i][j], z = p * (x - EX) * (y - EY), X = x0 + c * i, Y = y0 + c * j; rett(X, Y, c, c, C.muted, { al: a, pieno: 0, w: 1, bordo: C.linea });
          rett(X, Y, c, c, C.teoria, { al: a * (1 - p2), pieno: p * 5.5, bordo: false }); rett(X, Y, c, c, segno(z), { al: p2, pieno: Math.min(.8, Math.abs(z) * 6), bordo: false });
          const u = Math.round(p * 100), w = num(z * 100, 0); if (u >= 1) scritta(u, [X + c / 2, Y + c / 2], C.ink, { ui: true, size: 18, al: a * (1 - p2) }); if (+w.replace('−', '-') !== 0) scritta(w, [X + c / 2, Y + c / 2], C.ink, { ui: true, size: 18, al: p2 });
        }); });
        YS.forEach((y, j) => scritta(y, [x0 - .35, y0 + c * (j + .5)], C.muted, { ui: true, size: 17, al: a })); scritta('x', [x0 + 10 * c, y0 - 1], C.ink, { size: 23, al: a, align: 'right' }); scritta('y', [x0 - 1, y0 + 8 * c - .3], C.ink, { size: 23, al: a });
        const g = q => x0 + c * (q - .5), h = q => y0 + c * (q - .5); seg([g(EX), y0], [g(EX), y0 + 8 * c], C.ink, { al: P(1), w: 2, dash: [7, 6] }); seg([x0, h(EY)], [x0 + 10 * c, h(EY)], C.ink, { al: P(1), w: 2, dash: [7, 6] });
        didascalia(p2 > .5 ? `contributi × 100    somma: ${piu(CPP)} ${num(CPN)} = ${num(CP, 1)}` : 'probabilità delle coppie, in %', a);
      }
    },

/* 5 */ {
      titolo: 'Togliere le unità: il coefficiente ρ',
      html: String.raw`
<p data-s="0">Quanto è “grande” una covarianza? Ha come unità il <b>prodotto</b> delle unità di \(x\) e di \(y\): qui \(\cov(x,y)=2.4\unit{mm\,\mu m}\).</p>
<p data-s="1">Riscrivo \(x\) in centimetri. La nuvola è <b>la stessa</b>, sono cambiate solo le etichette dell’asse, ma la covarianza diventa \(0.24\). Il numero da solo non dice se il legame è forte.</p>
<div class="box def" data-s="2"><span class="tag">Coefficiente di correlazione lineare</span>Divido per le due deviazioni standard: \[\rho(x,y)=\frac{\cov(x,y)}{\sigma_x\,\sigma_y}\] È un <b>numero puro</b>, sempre fra \(-1\) e \(+1\).</div>
<p data-s="3">Con questi dati: \[\rho=\frac{2.4}{0.5\cdot6.0}=\frac{0.24}{0.05\cdot6.0}=0.80\] Cambiando unità \(\rho\) <b>non cambia</b>.</p>
<p data-s="4">Nell’esempio di prima, con \(\cov=-1.1\) e varianze \(1.7\): \[\rho=\frac{-1.1}{\sqrt{1.7\cdot1.7}}=-0.65\] (la slide scrive \(-0.64\): usa le probabilità non arrotondate).</p>`,
      disegna(P) {
        const a = P(0), cm = P(1) > .5, g = grafico({ x: [8.4, 11.6], y: [60, 100], in: [1.9, 6.6, 13, 5.3] });
        rett(1.9, 6.6, 13, 5.3, C.muted, { al: a, pieno: .03, bordo: C.linea, w: 1 });
        [8.5, 9, 9.5, 10, 10.5, 11, 11.5].forEach(x => { seg(g.p(x, 60), [g.X(x), 6.46], C.muted, { al: a, w: 1.3 }); scritta(cm ? num(x / 10, 2) : num(x, 1), [g.X(x), 6.1], cm ? C.dato : C.muted, { ui: true, size: 17, al: a }); });
        [60, 70, 80, 90, 100].forEach(y => scritta(y, [1.7, g.Y(y)], C.muted, { ui: true, size: 17, al: a, align: 'right' }));
        scritta(cm ? 'x   [cm]' : 'x   [mm]', [14.9, 5.45], C.ink, { ui: true, size: 18, al: a, align: 'right' }); scritta('y   [μm]', [1.8, 12.3], C.ink, { ui: true, size: 18, al: a, align: 'left' });
        nube(B120, .8).forEach(q => punto(g.p(10 + .5 * q[0], 80 + 6 * q[1]), C.dato, { al: a * .9, r: 4.5 }));
        tabella({ x: 1.2, y: 4.7, cw: [2.2, 2.2, 2.4, 2.4, 2.5, 2], rh: 1.12, size: 21, al: a, righe: [['x in', 'y in', 'σx', 'σy', 'cov', 'ρ'], ['mm', 'μm', '0.5', '6.0', '2.4', '0.80'], ['cm', 'μm', '0.05', '6.0', '0.24', '0.80']],
          vis: (r, c) => (r < 2 ? 1 : P(1)) * (c === 5 ? P(2) : 1), evid: (r, c) => r && c === 4 && P(1) > .3 ? C.errore : r && c === 5 ? C.stima : null });
      }
    },

/* 6 */ {
      titolo: 'Perché ρ sta fra −1 e 1',
      stato: () => ({ rho: 0.5 }), dur: { 1: 2, 2: 2.4 },
      html: String.raw`
<p data-s="0">Uso solo un fatto: <b>una varianza non può essere negativa</b>. Prendo le due variabili divise per la loro \(\sigma\), così hanno entrambe varianza \(1\) e covarianza \(\rho\).</p>
<p data-s="1">Varianza della <b>somma</b>, con il teorema delle varianze dell’episodio 4: \[\var\!\Big(\frac{x}{\sigma_x}+\frac{y}{\sigma_y}\Big)=2+2\rho\ge0\] Quindi \(\rho\ge-1\).</p>
<p data-s="2">Varianza della <b>differenza</b>: \[\var\!\Big(\frac{x}{\sigma_x}-\frac{y}{\sigma_y}\Big)=2-2\rho\ge0\] Quindi \(\rho\le1\).</p>
<p data-s="3">Prova a uscire dall’intervallo: una delle due varianze scende sotto zero, e nessuna nuvola può farlo.</p>
<div class="cursori" data-s="3"><label><span>\(\rho\)</span> <input type="range" data-st="rho" min="-1.4" max="1.4" step="0.05"><output data-out="rho"></output></label></div>
<div class="box ricorda" data-s="4"><span class="tag">Gli estremi</span>Se \(\rho=\pm1\) una delle due varianze è <b>zero</b>: la combinazione non fluttua, cioè \(y\) è legata a \(x\) da una retta e tutti i punti ci stanno sopra.</div>`,
      uscite: st => ({ rho: num(st.rho, 2) }),
      disegna(P, st) {
        const r = mix(mix(mix(0, -1, P(1)), 1, P(2)), st.rho, P(3)), a = P(0), no = Math.abs(r) > 1.001;
        const h = grafico({ x: [0, 2], y: [-1, 5.4], in: [1.6, 1.4, 5.8, 10.4] }).assi({ tx: false, ty: [0, 1, 2, 3, 4], ny: 'varianza', al: a });
        [[2 + 2 * r, C.stima, 'somma', '2 + 2ρ'], [2 - 2 * r, C.dato, 'differenza', '2 − 2ρ']].forEach(([v, c, t, f], i) => {
          const y = h.Y(v), z = h.Y(0), x = h.X(i + .2); if (Math.abs(v) > .004) rett(x, Math.min(y, z), 1.75, Math.abs(y - z), v < -.001 ? C.errore : c, { al: a, pieno: .5 }); scritta(num(v, 2), [x + .87, y + (v < -.001 ? -.4 : .4)], C.ink, { ui: true, size: 21, al: a });
          scritta(t, [x + .87, 2.3], c, { ui: true, size: 17, al: a * (v < -.15 ? 0 : 1) }); scritta(f, [x + .87, 1.65], C.ink, { size: 20, al: a * (v < -.15 ? 0 : 1) });
        });
        const g = quadro(8.9, 3.6, 6.4, 6.4, 3, 3, a, { nx: 'x/σ', ny: 'y/σ' }); if (!no) nube(B120, r).forEach(q => punto(g.p(...q), C.dato, { al: a, r: 3.8 })); else { testo('nessuna nuvola', g.p(0, .9), C.errore, { ui: true, size: 24, al: a }); testo('può farlo', g.p(0, -.7), C.errore, { ui: true, size: 24, al: a }); }
        scritta('ρ = ' + num(r, 2), [12.1, 11.6], no ? C.errore : C.ink, { size: 30, al: a });
      }
    },

/* 7 */ {
      titolo: 'Prova tu: sposta i punti',
      stato: () => ({ rho: 0.6, pt: nube(B12, .6), aree: true }),
      html: String.raw`
<p data-s="0">Il cursore ricostruisce la nuvola con la correlazione che scegli. Guarda che faccia hanno \(0.3\), \(0.6\) e \(0.9\): una correlazione di \(0.3\) a occhio quasi non si vede.</p>
<div class="cursori" data-s="0"><label><span>nuvola con \(\rho\)</span> <input type="range" data-st="rho" min="-1" max="1" step="0.05"><output data-out="rho"></output></label></div>
<div class="bottoni" data-s="0"><label><input type="checkbox" data-st="aree"> mostra i rettangoli</label></div>
<div class="uscita" data-s="0">Coefficiente dei \(12\) punti disegnati: <b>\(r=\)</b> <b data-out="r"></b></div>
<p data-s="1">Ora <b>trascina i punti</b>. \(\stima{r}\) è la stessa formula di \(\rho\), calcolata sui punti che vedi: si aggiorna subito, e con lui il centro della nuvola.</p>
<p data-s="2">Prova i pulsanti. Un solo punto fuori posto può cambiare molto \(r\). Schiacciare la nuvola in verticale, invece, non lo cambia.</p>
<div class="bottoni" data-s="2"><button class="btn sm" data-az="fuori">un punto fuori posto</button><button class="btn sm" data-az="schiaccia">schiaccia y</button><button class="btn sm" data-az="retta">tutti su una retta</button><button class="btn sm" data-az="rifai">ricomincia</button></div>
<div class="box att" data-s="3"><span class="tag">Attenzione: ρ non è la pendenza</span>Una nuvola quasi piatta può avere \(\rho=0.99\) e una molto ripida \(\rho=0.3\). \(\rho\) dice <b>quanto</b> i punti stanno vicini a una retta e se la retta sale o scende, non quanto è inclinata.</div>`,
      uscite: st => ({ rho: num(st.rho, 2), r: isNaN(coef(st.pt)) ? 'non definito' : num(coef(st.pt), 2) }),
      cambia: (st, k) => { if (k === 'rho') st.pt = nube(B12, st.rho); },
      azioni: {
        fuori: st => { st.pt = nube(B12, st.rho); st.pt[0] = [2.7, st.rho >= 0 ? -2.8 : 2.8]; }, schiaccia: st => { st.pt = st.pt.map(q => [q[0], q[1] * .5]); },
        retta: st => { st.pt = st.pt.map(q => [q[0], .35 * q[0] + .4]); }, rifai: st => { st.rho = .6; st.pt = nube(B12, .6); }
      },
      maniglie(P, st) { const g = grafico({ x: [-3.2, 3.2], y: [-3.2, 3.2], in: [2.4, 1.4, 11.2, 10.8] }); return P(1) > .5 ? st.pt.map((q, i) => ({ p: g.p(...q), col: C.dato, muovi: w => { st.pt[i] = g.inv(w).map(v => clamp(v, -3, 3)); } })) : []; },
      disegna(P, st) {
        const m = [X0(st.pt), Y0(st.pt)], g = quadro(2.4, 1.4, 11.2, 10.8, 3.2, 3.2, P(0), { nx: 'x', ny: 'y', m }), r = coef(st.pt);
        if (st.aree) st.pt.forEach(q => area(g, m, q, P(0), .13)); st.pt.forEach(q => punto(g.p(...q), C.dato, { al: P(0), r: 7 }));
        didascalia('r = ' + (isNaN(r) ? 'non definito' : num(r, 2)), P(0));
      }
    },

/* 8 */ {
      titolo: 'Le proprietà, viste con i rettangoli',
      dur: { 1: 1.8, 2: 1.8, 3: 1.8, 4: 1.8 },
      html: String.raw`
<p data-s="0">La covarianza è una media di aree, quindi le sue proprietà si vedono. A destra c’è un quadrato con la stessa area della media: qui \(\cov(x,y)=0.70\).</p>
<p data-s="1"><b>Simmetrica.</b> Scambio \(x\) e \(y\): la figura si ribalta, le aree restano uguali. \[\cov(x,y)=\cov(y,x)\]</p>
<p data-s="2"><b>Con sé stessa.</b> Metto \(x\) anche in verticale: i rettangoli diventano <b>quadrati</b>, tutti positivi. È la varianza. \[\cov(x,x)=\var(x)\]</p>
<p data-s="3"><b>Con una costante.</b> Se \(y=a\) non fluttua, i rettangoli hanno altezza zero. \[\cov(x,a)=0\]</p>
<p data-s="4"><b>Lineare.</b> Torno alla nuvola di partenza e raddoppio \(x\): ogni area raddoppia. In generale, con \(a,b\) costanti e \(z\) un’altra variabile, \[\begin{aligned}\cov(ax+by,\,z)=\;&a\,\cov(x,z)\\&+b\,\cov(y,z)\end{aligned}\]</p>
<div class="box spiega" data-s="5"><span class="tag">Perché è lineare</span>Lo scarto di \(ax+by\) è \(a(x-\E[x])+b(y-\E[y])\). Lo moltiplico per \(z-\E[z]\) e uso la linearità di \(\E\): i due pezzi si separano. Sommare una costante non cambia nulla: \(\cov(x+a,y)=\cov(x,y)\).</div>`,
      disegna(P) {
        const p1 = P(1), p2 = P(2), p3 = P(3), p4 = P(4), b = nube(B12, .7);
        const p = b.map(([x, y]) => { let q = mix([x, y], [y, x], p1); q = mix(q, [x, x], p2); q = mix(q, [x, 0], p3); return mix(q, [2 * x, y], p4); });
        const n = p4 > .5 ? ['2x', 'y'] : p3 > .5 ? ['x', 'a'] : p2 > .5 ? ['x', 'x'] : p1 > .5 ? ['y', 'x'] : ['x', 'y'], g = quadro(.8, 1.7, 10.2, 10.2, 4, 4, P(0), { nx: n[0], ny: n[1] }), c = cv(p), u = 10.2 / 8;
        p.forEach(q => area(g, [0, 0], q, P(0), .16)); p.forEach(q => punto(g.p(...q), C.dato, { al: P(0), r: 5.5 }));
        const l = Math.sqrt(Math.max(0, c)) * u; if (l > .02) rett(13.4 - l / 2, 6.8 - l / 2, l, l, C.stima, { al: P(0), pieno: .45, w: 2 }); scritta('area media', [13.4, 9], C.muted, { ui: true, size: 18, al: P(0) }); scritta(num(c, 2), [13.4, 4.9], C.ink, { ui: true, size: 26, al: P(0) });
        didascalia(`cov(${n[0]}, ${n[1]}) = ${num(c, 2)}`, P(0));
      }
    },

/* 9 */ {
      titolo: 'La formula per fare i conti: il dado',
      html: String.raw`
<div class="box def" data-s="0"><span class="tag">Formula alternativa</span>\[\cov(x,y)=\E[xy]-\E[x]\,\E[y]\] Media del prodotto meno prodotto delle medie.</div>
<div class="box spiega" data-s="1"><span class="tag">Perché</span>Sviluppo il prodotto degli scarti: \[xy-x\,\E[y]-\E[x]\,y+\E[x]\E[y]\] Passando ai valori di aspettazione, gli ultimi tre termini valgono \(-\E[x]\E[y]\), \(-\E[x]\E[y]\), \(+\E[x]\E[y]\): ne resta uno, con il meno.</div>
<p data-s="2">Provo con un dado, \(x=1,\dots,6\), e con \(y=x^2\). Il prodotto è \(xy=x^3\). Le medie delle tre colonne sono \(3.5\), \(15.167\) e \(73.5\).</p>
<p data-s="3">Allora \[\cov(x,x^2)=73.5-3.5\cdot15.167=20.42\]</p>
<p data-s="4">Con \(\var(x)=2.917\) e \(\var(x^2)=149.14\): \[\rho=\frac{20.42}{\sqrt{2.917\cdot149.14}}=0.979\]</p>
<div class="box att" data-s="5"><span class="tag">Attenzione</span>\(y\) è determinata <b>esattamente</b> da \(x\), eppure \(\rho\) non arriva a \(1\). I punti stanno su una parabola, non su una retta: \(\rho\) riconosce solo la parte <b>lineare</b> del legame.</div>`,
      disegna(P) {
        const a = P(0), R = [1, 2, 3, 4, 5, 6];
        tabella({ x: .7, y: 12.4, cw: [1.5, 1.9, 1.9, 2.1], rh: 1.12, size: 22, al: a, righe: [['', 'x', 'y = x²', 'xy = x³'], ...R.map(x => ['', x, x * x, x ** 3]), ['media', '3.5', '15.167', '73.5']],
          vis: (r, c) => r === 7 ? P(2) : 1, evid: (r, c) => r === 7 && c === 3 && P(3) > .3 ? C.stima : r === 7 && c > 0 && P(3) > .3 ? C.teoria : null, col: (r, c) => r === 0 ? C.muted : c === 1 ? C.dato : c === 2 ? C.due : C.ink });
        formula(String.raw`73.5-3.5\cdot15.167=20.42`, [4.4, 2], { al: P(3), size: 22 });
        const g = grafico({ x: [0, 6.8], y: [0, 39], in: [9.6, 2.6, 5.7, 9.2] }).assi({ tx: R, ty: [0, 10, 20, 30], nx: 'x', ny: 'y = x²', al: a });
        g.curva(x => x * x, C.due, { al: a * .5, w: 2, a: 6.2 }); seg(g.p(1, 1), g.p(6, 36), C.ink, { al: P(5), w: 2, dash: [7, 6] }); testo('retta', g.p(3.4, 17.8), C.ink, { ui: true, al: P(5), dx: -30, dy: -12 });
        g.vert(3.5, C.teoria, { al: P(2), y: 38, dash: [6, 6], w: 1.5 }); g.oriz(15.167, C.teoria, { al: P(2), dash: [6, 6], w: 1.5 }); R.forEach(x => punto(g.p(x, x * x), C.dato, { al: a, r: 7 }));
        testo('ρ = 0.979', g.p(1.85, 33.5), C.ink, { al: P(4), size: 22 });
      }
    },

/* 10 */ {
      titolo: 'Errori copiati in parte',
      stato: () => ({ b: 0.8, s: 0.6 }), dur: { 1: 2 },
      html: String.raw`
<p data-s="0">Da dove viene un \(\rho\) intermedio? Costruisco \(x\) in modo che <b>copi</b> l’errore di \(y\), moltiplicato per un numero \(b\): \[x=\E[x]+\due{b\,\epsilon_y}\] I punti stanno tutti su una retta: \(\rho=+1\).</p>
<p data-s="1">Ora do a \(x\) anche un errore <b>tutto suo</b>, \(\dato{\epsilon_x}\), indipendente da \(y\): \[x=\E[x]+\dato{\epsilon_x}+\due{b\,\epsilon_y}\] I punti si staccano dalla retta e \(\rho\) scende.</p>
<div class="box spiega" data-s="2"><span class="tag">Il conto</span>Per linearità, e perché \(\cov(\epsilon_x,\epsilon_y)=0\): \[\cov(x,y)=b\,\var(\epsilon_y)\] \[\var(x)=\var(\epsilon_x)+b^2\,\var(\epsilon_y)\] Divido per \(\sigma_x\sigma_y\), con \(\sigma_y=\sigma_{\epsilon_y}\): \[\rho=\frac{b\,\sigma_{\epsilon_y}}{\sqrt{\var(\epsilon_x)+b^2\var(\epsilon_y)}}\]</div>
<p data-s="3">Prova tutti i casi. Qui \(\sigma_{\epsilon_y}=1\).</p>
<div class="cursori" data-s="3"><label><span>\(b\)</span> <input type="range" data-st="b" min="-1.5" max="1.5" step="0.1"><output data-out="b"></output></label>
<label><span>\(\sigma_{\epsilon_x}\)</span> <input type="range" data-st="s" min="0" max="1.5" step="0.1"><output data-out="s"></output></label></div>
<div class="box ricorda" data-s="4"><span class="tag">I casi da riconoscere</span><b>\(\rho=+1\)</b> o <b>\(\rho=-1\)</b>: nessun errore proprio, \(x\) è tutta spiegata da \(y\); il segno è quello di \(b\), qualunque sia il suo valore.<br><b>\(\rho=0\)</b>: nessuna copia (\(b=0\)), oppure l’errore proprio è enormemente più grande.<br><b>In mezzo</b>: correlazione parziale.</div>`,
      uscite: st => ({ b: num(st.b, 1), s: num(st.s, 1) }),
      disegna(P, st) {
        const a = P(0), b = st.b, s = st.s * P(1), d = Math.sqrt(s * s + b * b), rho = d > 1e-9 ? b / d : NaN, g = quadro(2.3, 3.6, 11.4, 8.3, 2.8, 5, a, { nx: 'errore di y', ny: 'errore di x' });
        seg(g.p(-2.6, -2.6 * b), g.p(2.6, 2.6 * b), C.due, { al: a, w: 2.6 }); 
        B70.u.forEach((u, i) => { const x = b * u + s * B70.v[i]; seg(g.p(u, b * u), g.p(u, x), C.dato, { al: P(1) * .4, w: 1.4 }); punto(g.p(u, x), C.dato, { al: a, r: 4.6 }); });
        testo('retta: b volte l’errore di y', g.p(b >= 0 ? -1.35 : 1.35, 4.2), C.due, { al: a, ui: true, size: 19 });
        testo('scarto dalla retta: errore proprio', g.p(b >= 0 ? 1.2 : -1.2, -4.4), C.dato, { al: P(1), ui: true, size: 19 });
        const X = r => 8 + 5.7 * r, y = 1.7; seg([X(-1), y], [X(1), y], C.muted, { al: a, w: 5 }); [-1, 0, 1].forEach(v => { seg([X(v), y - .2], [X(v), y + .2], C.ink, { al: a, w: 2 }); scritta(piu(v, 0), [X(v), y - .62], C.muted, { ui: true, size: 18, al: a }); });
        if (!isNaN(rho)) punto([X(rho), y], C.stima, { al: a, r: 10 });
        didascalia(isNaN(rho) ? 'x non fluttua: ρ non è definito' : `ρ = ${num(rho, 2)}`, a);
      }
    },

/* 11 */ {
      titolo: 'ρ²: la frazione di varianza spiegata',
      stato: () => ({ rho: -0.7 }),
      html: String.raw`
<p data-s="0">Nel modello di prima la varianza di \(x\) è fatta di due pezzi: \[\var(x)=\dato{\var(\epsilon_x)}+\due{b^2\,\var(\epsilon_y)}\] uno proprio di \(x\) e uno che viene da \(y\). Con \(b=-1\) e varianze degli errori uguali a \(1\) i due pezzi sono uguali.</p>
<div class="box def" data-s="1"><span class="tag">Che cosa dice ρ²</span>\[\rho^2=\frac{\due{b^2\,\var(\epsilon_y)}}{\dato{\var(\epsilon_x)}+\due{b^2\,\var(\epsilon_y)}}\] È la <b>frazione della varianza di \(x\) spiegata</b> da quella di \(y\). Qui \(\rho=-1/\sqrt2=-0.71\) e \(\rho^2=0.5\).</div>
<p data-s="2">Il quadrato inganna l’intuizione. Trascina il punto sulla curva: con \(\rho=0.5\) la parte spiegata è solo il \(25\%\); perché sia la metà, \(|\rho|\) deve valere circa \(0.7\).</p>
<div class="uscita" data-s="2">\(\rho=\) <b data-out="rho"></b>: varianza spiegata <b data-out="q"></b></div>
<div class="box spiega" data-s="3"><span class="tag">Vale nei due versi</span>\(\rho\) è simmetrico, quindi si può dire anche al contrario. Lo stesso legame si riscrive come \(y=\E[y]+\epsilon'_y+b'\epsilon'_x\), dove \(\epsilon'_x\) è tutto l’errore di \(x\) e, nell’esempio con \(b=-1\), \[b'=\frac{b\,\var(\epsilon_y)}{\var(\epsilon_x)+b^2\,\var(\epsilon_y)}=-\frac12\] Metà della varianza di \(y\) è spiegata da \(x\).</div>`,
      uscite: st => ({ rho: num(st.rho, 2), q: num(100 * st.rho ** 2, 0) + '%' }),
      maniglie(P, st) { const g = grafico({ x: [-1.08, 1.08], y: [0, 1.08], in: [2, 1.9, 12.8, 5.2] }); return P(2) > .5 ? [{ p: g.p(st.rho, st.rho ** 2), col: C.stima, muovi: w => { st.rho = clamp(Math.round(g.inv(w)[0] * 100) / 100, -1, 1); } }] : []; },
      disegna(P, st) {
        const a = P(0), p2 = P(2), x0 = 2.9, L = 11.9, f = p2 > .01 ? mix(.5, st.rho ** 2, p2) : .5, pc = v => num(100 * v, 0) + '%';
        const barra = (y, n, t1, t2, c1, c2, al) => {
          scritta(n, [x0 - .25, y + .55], C.ink, { size: 23, al, align: 'right' }); rett(x0, y, (1 - f) * L, 1.1, c1, { al, pieno: .5 }); rett(x0 + (1 - f) * L, y, f * L, 1.1, c2, { al, pieno: .5 });
          if (f < .8) scritta(t1 + ' ' + pc(1 - f), [x0 + (1 - f) * L / 2, y + .55], C.ink, { ui: true, size: 18, al, alone: false }); if (f > .2) scritta(t2 + ' ' + pc(f), [x0 + (1 - f / 2) * L, y + .55], C.ink, { ui: true, size: 18, al, alone: false }); };
        barra(11, 'var(x)', 'errore proprio', 'viene da y', C.dato, C.due, a); barra(9.3, 'var(y)', 'errore proprio', 'viene da x', C.due, C.dato, P(3));
        const v0 = a * (1 - P(1)); if (v0 > 0) { const q = quadro(3.4, 1.9, 9.6, 7.6, 2.8, 4.4, v0, { nx: 'errore di y', ny: 'errore di x' }); seg(q.p(-2.6, 2.6), q.p(2.6, -2.6), C.due, { al: v0, w: 2.6 }); B70.u.forEach((t, i) => { const x = -t + B70.v[i]; seg(q.p(t, -t), q.p(t, x), C.dato, { al: v0 * .4, w: 1.4 }); punto(q.p(t, x), C.dato, { al: v0, r: 4.4 }); }); testo('ρ = −0.71', q.p(1.75, 3.5), C.ink, { al: v0, size: 26 }); }
        const g = grafico({ x: [-1.08, 1.08], y: [0, 1.08], in: [2, 1.9, 12.8, 5.2] }).assi({ tx: [-1, -.5, 0, .5, 1], ty: [0, .25, .5, .75, 1], nx: 'ρ', ny: 'ρ² = frazione spiegata', al: P(1), dy: 2 });
        g.curva(r => r * r, C.stima, { al: P(1), da: -1, a: 1, w: 3 }); const v = P(2) > .01 ? st.rho : -.7071, q = v * v;
        seg(g.p(v, 0), g.p(v, q), C.ink, { al: P(1), dash: [5, 5], w: 1.6 }); seg(g.p(-1.08, q), g.p(v, q), C.ink, { al: P(1), dash: [5, 5], w: 1.6 }); punto(g.p(v, q), C.stima, { al: P(1), r: 8 });
        testo(`ρ = ${num(v, 2)}  →  ${num(100 * q, 0)}%`, g.p(v, q), C.ink, { al: P(1), ui: true, size: 21, dy: q < .08 ? -52 : -24, align: q < .08 ? 'center' : v < 0 ? 'left' : 'right', dx: q < .08 ? 0 : v < 0 ? 14 : -14 });
      }
    },

/* 12 */ {
      titolo: 'ρ = 0 non vuol dire indipendenti',
      dur: { 1: 2.4 },
      html: String.raw`
<p data-s="0">Torno al dado e a \(y=x^2\): \(\rho=0.979\). La parabola è percorsa solo dal lato che sale.</p>
<p data-s="1">Tolgo \(3.5\) a ogni faccia, così i valori \(\pm0.5\), \(\pm1.5\), \(\pm2.5\) sono <b>simmetrici</b> attorno a zero, e di nuovo elevo al quadrato. Metà dei punti scende, metà sale.</p>
<p data-s="2">Ogni rettangolo verde ne ha uno rosso uguale dall’altra parte: \(\cov=0\) e \(\rho=0\). Succede sempre se la distribuzione non cambia quando si cambia segno a \(\epsilon_x\): \[\E[\epsilon_x\epsilon_y]=-\E[\epsilon_x\epsilon_y]=0\]</p>
<p data-s="3">Eppure \(y\) <b>dipende</b> da \(x\). Se ti dico che \(y=6.25\), le probabilità di \(x\) cambiano: da \(1/6\) per ogni valore a \(1/2\) solo per i due estremi.</p>
<div class="box def" data-s="4"><span class="tag">Indipendenti e scorrelate</span>Sono <b>indipendenti</b> se conoscere \(y_j\) non cambia le probabilità di \(x_i\): \[P(x_i|y_j)=P(x_i)\] (a sinistra, la probabilità di \(x_i\) sapendo \(y_j\)), cioè \(P_{ij}=p_i\,q_j\), il prodotto delle due probabilità. In quel caso \(\cov=0\).<br><b>Indipendenti ⇒ \(\rho=0\). Il viceversa è falso.</b></div>`,
      disegna(P) {
        const a = P(0), s = 3.5 * P(1), X = [1, 2, 3, 4, 5, 6].map(x => x - s), pt = X.map(x => [x, x * x]), m = [X0(pt), Y0(pt)], c = cv(pt), top = mix(39, 8.2, P(1));
        const g = grafico({ x: [-3.4, 6.8], y: [0, top], in: [1.6, mix(1.9, 6, P(3)), 13.4, mix(9.9, 5.9, P(3))] }).assi({ tx: P(1) > .5 ? [-2.5, -1.5, -.5, .5, 1.5, 2.5, 4, 6] : [-2, 0, 1, 2, 3, 4, 5, 6], ty: P(1) > .5 ? [0, 2, 4, 6, 8] : [0, 10, 20, 30], dx: P(1) > .5 ? 1 : 0, ny: 'y', al: a });
        g.curva(x => x * x, C.due, { al: a * .5, w: 2, da: Math.max(-3.4, -Math.sqrt(top)), a: Math.min(6.4, Math.sqrt(top)) });
        seg(g.p(m[0], 0), g.p(m[0], top), C.teoria, { al: a, w: 1.5, dash: [6, 6] }); seg(g.p(-3.4, m[1]), g.p(6.8, m[1]), C.teoria, { al: a, w: 1.5, dash: [6, 6] });
        pt.forEach(q => area(g, m, q, P(2), .3)); pt.forEach((q, i) => punto(g.p(...q), C.dato, { al: a, r: 7 })); const e = P(3); [0, 5].forEach(i => cerchio(g.p(...pt[i]), .38, C.ink, { al: e, w: 2 })); testo('y = 6.25', g.p(4.6, 6.25), C.ink, { al: e, ui: true, size: 20, dy: -14 }); seg(g.p(-3.4, 6.25), g.p(4.2, 6.25), C.ink, { al: e * .7, w: 1.4, dash: [4, 5] });
        const h = grafico({ x: [-3.4, 6.8], y: [0, .55], in: [1.6, 1.6, 13.4, 2.6] }).assi({ tx: [-2.5, -1.5, -.5, .5, 1.5, 2.5], ty: [[1 / 6, '1/6'], [.5, '1/2']], nx: 'x', ny: P(3) > .5 ? 'probabilità di x sapendo che y = 6.25' : 'probabilità di x', al: P(3) });
        h.isto([-2.5, -1.5, -.5, .5, 1.5, 2.5], [.5, 0, 0, 0, 0, .5], .8, C.dato, { al: P(3) }); [-2.5, -1.5, -.5, .5, 1.5, 2.5].forEach(x => rett(h.X(x - .4), h.Y(0), h.X(.8) - h.X(0), h.Y(1 / 6) - h.Y(0), C.muted, { al: P(3), pieno: .1, w: 1.3 }));
        testo('prima: 1/6 ciascuno', h.p(4.8, 1 / 6), C.muted, { al: P(3), ui: true, size: 18 });
        didascalia(`cov = ${num(c, 2)}     ρ = ${num(coef(pt), 3)}`, a);
      }
    },

/* 13 */ {
      titolo: 'Da dove nasce: un errore in comune',
      stato: () => ({ w: 1.2 }), dur: { 1: 2.2 },
      html: String.raw`
<p data-s="0">Due strumenti sullo stesso banco misurano \(\dato{x}\) e \(\due{y}\), \(14\) volte. Se ogni strumento sbaglia per conto suo, i due tracciati non hanno niente in comune e la nuvola è tonda.</p>
<p data-s="1">Ora il laboratorio <b>vibra</b>. A ogni prova la stessa vibrazione \(\teoria{w}\) (linea ocra) spinge <b>entrambi</b> gli strumenti. I tracciati salgono e scendono insieme, la nuvola si allunga.</p>
<p data-s="2">Se \(x=\E[x]+\epsilon_1+w\) e \(y=\E[y]+\epsilon_2+w\), con \(\epsilon_1,\epsilon_2,w\) indipendenti, la parte comune è tutta la covarianza: \[\cov(x,y)=\var(w)\] Cambia l’intensità della vibrazione:</p>
<div class="cursori" data-s="2"><label><span>vibrazione \(\sigma_w\)</span> <input type="range" data-st="w" min="0" max="1.6" step="0.1"><output data-out="w"></output></label></div>
<div class="box def" data-s="3"><span class="tag">Le due sorgenti di covarianza</span><b>1.</b> Le due misure hanno una <b>componente di errore in comune</b>: vibrazioni, oppure una temperatura che fluttua a caso.<br><b>2.</b> Le due grandezze sono <b>calcolate</b> a partire da almeno una grandezza misurata in comune. È il caso della prossima slide.</div>`,
      uscite: st => ({ w: num(st.w, 1) }),
      disegna(P, st) {
        const a = P(0), w = st.w * P(1), W = VIB, sc = .58, xi = i => 1.5 + i * .62, riga = (y0, e, col, n) => {
          seg([1.1, y0], [10, y0], C.muted, { al: a * .6, w: 1.2 }); const v = e.map((t, i) => [xi(i), y0 + sc * (t + w * W[i])]);
          spezzata(W.map((t, i) => [xi(i), y0 + sc * w * t]), C.teoria, { al: P(1), w: 2.4, dash: [6, 5] }); spezzata(v, col, { al: a * .7, w: 1.8 }); v.forEach(q => punto(q, col, { al: a, r: 5 })); scritta(n, [1.1, y0 + 2.9], col, { ui: true, size: 18, al: a, align: 'left' }); };
        const e1 = B14.u.map(t => .7 * t), e2 = B14.v.map(t => .7 * t); riga(9.1, e1, C.dato, 'errore di x'); riga(3.6, e2, C.due, 'errore di y'); scritta('prova 1, 2, …, 14', [10, .9], C.muted, { ui: true, size: 17, al: a, align: 'right' });
        testo('vibrazione', [xi(12), 9.1 + sc * w * W[12]], C.teoria, { al: P(1), ui: true, size: 18, dy: 30 });
        const p = e1.map((t, i) => [t + w * W[i], e2[i] + w * W[i]]), g = quadro(10.9, 4, 4.5, 5.2, 4.8, 4.8, a, { nx: 'x', ny: 'y' }); p.forEach(q => punto(g.p(...q), C.ink, { al: a, r: 4.6 }));
        const s2 = .49 + w * w; scritta('ρ = ' + num(w * w / s2, 2), [13.15, 10.6], C.ink, { size: 27, al: a });
      }
    },

/* 14 */ {
      titolo: 'Grandezze calcolate con un pezzo in comune',
      html: String.raw`
<p data-s="0">Misuro tre grandezze <b>indipendenti</b>, \(u,v,w\). Con loro calcolo due grandezze <b>derivate</b>: \[\dato{x}=a_xu+b_xw,\qquad \due{y}=a_yv+b_yw\] \(w\) entra in tutte e due: se \(w\) sbaglia, sbagliano insieme.</p>
<p data-s="1">Quanto vale la covarianza? Per linearità è la somma di <b>quattro</b> pezzi, ogni termine di \(x\) con ogni termine di \(y\).</p>
<p data-s="2">Tre sono fra variabili indipendenti: valgono <b>zero</b>.</p>
<div class="box def" data-s="3"><span class="tag">Resta solo il pezzo in comune</span>\[\cov(x,y)=b_x\,b_y\,\var(\teoria{w})\] perché \(\cov(w,w)=\var(w)\).</div>
<p data-s="4"><b>Esempio.</b> \(x=2u+3w\), \(y=v-w\), tutte con \(\sigma=1\): \[\cov(x,y)=3\cdot(-1)\cdot1=-3\] \(\var(x)=4+9=13\), \(\var(y)=1+1=2\), quindi \[\rho=\frac{-3}{\sqrt{13\cdot2}}=-0.59\]</p>
<div class="box ricorda" data-s="5"><span class="tag">Con tante variabili</span>Se \(x\) e \(y\) sono combinazioni delle <b>stesse</b> \(v_1,\dots,v_N\) indipendenti, con coefficienti \(a_i\) e \(b_i\): \[\cov(x,y)=\sum_i a_i\,b_i\,\var(v_i)\] In generale <b>non è zero</b>, anche se le \(v_i\) sono indipendenti. Se non lo sono, si aggiungono i termini \(a_ib_j\cov(v_i,v_j)\) con \(i\ne j\).</div>`,
      disegna(P) {
        const a = P(0), n = P(4) > .5, h0 = -2.6 * (1 - P(1)), N = [[2.2, 12 + h0, 'u', C.ink], [8, 12 + h0, 'w', C.teoria], [13.8, 12 + h0, 'v', C.ink]], D = [[5.1, 8.4 + h0, 'x', C.dato], [10.9, 8.4 + h0, 'y', C.due]];
        const lega = (A, B, t, c, dx) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / L, (B[1] - A[1]) / L]; freccia([A[0] + u[0] * .8, A[1] + u[1] * .8], [B[0] - u[0] * .8, B[1] - u[1] * .8], c, { al: a, w: c === C.teoria ? 3.4 : 2.2 }); formula(t, [(A[0] + B[0]) / 2 + dx, (A[1] + B[1]) / 2 + .1], { al: a, size: 23 }); };
        lega(N[0], D[0], n ? '2' : 'a_x', C.muted, -.6); lega(N[1], D[0], n ? '3' : 'b_x', C.teoria, -.6); lega(N[1], D[1], n ? '-1' : 'b_y', C.teoria, .75); lega(N[2], D[1], n ? '1' : 'a_y', C.muted, .7);
        [...N, ...D].forEach(([x, y, t, c]) => { cerchio([x, y], .72, c, { al: a, pieno: .2, w: 2.4 }); scritta(t, [x, y], C.ink, { al: a, size: 27, alone: false }); });
        const x0 = 5.2, y0 = 1.1, w = 4.2, h = 1.7, R = [n ? '2u' : 'a_x\\,u', n ? '3w' : 'b_x\\,w'], K = [n ? 'v' : 'a_y\\,v', n ? '-w' : 'b_y\\,w'], p1 = P(1);
        K.forEach((t, j) => formula(t, [x0 + w * (j + .5), y0 + 2 * h + .42], { al: p1, size: 23, col: C.due })); R.forEach((t, i) => formula(t, [x0 - .35, y0 + h * (1.5 - i)], { al: p1, size: 23, align: 'right', col: C.dato }));
        [0, 1].forEach(i => [0, 1].forEach(j => { const ok = i && j, X = x0 + w * j, Y = y0 + h * (1 - i), q = ['u', 'w'][i], z = ['v', 'w'][j]; rett(X + .06, Y + .06, w - .12, h - .12, ok ? C.teoria : C.muted, { al: p1, pieno: ok ? .1 + .3 * P(3) : .05, r: .12, w: ok ? 1.5 + 1.5 * P(3) : 1, bordo: ok ? C.teoria : C.linea });
          const c = [X + w / 2, Y + h / 2]; formula(`\\operatorname{cov}(${q},${z})`, c, { al: p1 * (1 - (ok ? P(3) : P(2))), size: 21 }); if (ok) formula(n ? '3\\cdot(-1)=-3' : 'b_x\\,b_y\\operatorname{var}(w)', c, { al: P(3), size: 20 }); else scritta('0', c, C.muted, { al: P(2), size: 27, alone: false }); }));
        scritta('termini di x', [2.2, y0 + h], C.dato, { al: p1, ui: true, size: 18 }); scritta('termini di y', [x0 + w, y0 + 2 * h + 1.15], C.due, { al: p1, ui: true, size: 18 });
      }
    },

/* 15 */ {
      titolo: 'Somma e differenza: compensazione o rinforzo',
      dur: { 1: 2, 2: 2.2 },
      html: String.raw`
<p data-s="0">Perché serve la covarianza? Per l’incertezza di una grandezza <b>calcolata</b>. Teorema delle varianze: \[\begin{aligned}\var(x\pm y)=\;&\var(x)+\var(y)\\&\pm2\,\cov(x,y)\end{aligned}\] Ogni riga è una prova: la freccia \(\dato{\epsilon_x}\), poi in fila la freccia \(\due{\epsilon_y}\). Il punto verde, sotto la punta della seconda, è l’errore della somma. Se sono scorrelati, con varianze \(1.7\): \(1.7+1.7=3.4\).</p>
<p data-s="1"><b>Anticorrelati</b>, con \(\cov=-1.1\): la seconda freccia di solito torna indietro. Gli errori si <b>compensano</b>: \[\var(x+y)=3.4-2.2=1.2\]</p>
<p data-s="2">Con gli stessi dati faccio la <b>differenza</b>: la seconda freccia si ribalta e ora di solito spinge nello stesso verso della prima. Gli errori si <b>rinforzano</b>: \[\var(x-y)=3.4+2.2=5.6\]</p>
<div class="box def" data-s="3"><span class="tag">In generale</span>\[\begin{aligned}\var(ax+by)=\;&a^2\sigma_x^2+b^2\sigma_y^2\\&+2ab\,\rho\,\sigma_x\sigma_y\end{aligned}\] Decide il <b>segno del terzo termine</b>: conta quello di \(\rho\) insieme a quello dei coefficienti \(a\) e \(b\).</div>
<div class="box ricorda" data-s="4"><span class="tag">Da ricordare</span>Rispetto al caso scorrelato, con \(\rho&lt;0\) la somma è più precisa e la differenza meno; con \(\rho>0\) è il contrario. Per questo, se due strumenti hanno un errore in comune, nella <b>differenza</b> la parte comune si cancella.</div>`,
      disegna(P) {
        const a = P(0), q = Math.sqrt(1.7), r = mix(0, -1.1 / 1.7, P(1)), p = nube(B8, r).map(t => [q * t[0], q * t[1]]), s = mix(1, -1, P(2));
        const g = grafico({ x: [-5.2, 5.2], y: [0, 9], in: [.7, 1.9, 9.6, 9.9] }); g.assi({ tx: [-4, -2, 0, 2, 4], ty: false, nx: P(2) > .5 ? 'errore di x − y' : 'errore di x + y', al: a }); seg(g.p(0, 0), g.p(0, 8.8), C.muted, { al: a * .7, w: 1.3 });
        p.forEach(([x, y], i) => { const Y = 8.3 - i, f = x + s * y; freccia(g.p(0, Y + .13), g.p(x, Y + .13), C.dato, { al: a, w: 3, punta: 9 }); freccia(g.p(x, Y - .13), g.p(f, Y - .13), C.due, { al: a, w: 3, punta: 9 }); seg(g.p(f, Y - .13), g.p(f, Y - .36), C.stima, { al: a * .8, w: 1.5 }); punto(g.p(f, Y - .4), C.stima, { al: a, r: 6.5 }); });
        const h = grafico({ x: [0, 3], y: [0, 6.3], in: [11, 1.9, 4.5, 9.4] }); seg(h.p(0, 0), h.p(3, 0), C.muted, { al: a, w: 1.5 });
        [[3.4, C.muted, 'x ± y', 'scorrelati', a], [1.2, C.stima, 'x + y', 'cov −1.1', P(1)], [5.6, C.errore, 'x − y', 'cov −1.1', P(2)]].forEach(([v, c, t, n, al], i) => { rett(h.X(i + .14), h.Y(0), 1.1, (h.Y(v) - h.Y(0)) * al, c, { al, pieno: .5 }); scritta(num(v, 1), [h.X(i + .5), h.Y(v) + .4], C.ink, { ui: true, size: 22, al }); scritta(t, [h.X(i + .5), 1.45], C.ink, { size: 20, al }); scritta(n, [h.X(i + .5), .88], C.muted, { ui: true, size: 15, al }); });
        scritta('varianza', [11, 11.8], C.ink, { ui: true, size: 18, al: a, align: 'left' });
        didascalia(P(2) > .5 ? 'cov = −1.1, differenza: gli errori si rinforzano' : P(1) > .5 ? 'cov = −1.1, somma: gli errori si compensano' : 'errori scorrelati, somma', a);
      }
    },

/* 16 */ {
      titolo: 'Prova tu: x + y e x − y',
      stato: () => ({ rho: 0.6, sy: 1 }),
      html: String.raw`
<p data-s="0">\(400\) coppie. A destra gli istogrammi della somma e della differenza, calcolate su <b>ogni</b> coppia. Muovi \(\rho\) e guarda le due larghezze scambiarsi.</p>
<div class="cursori" data-s="0"><label><span>\(\rho\)</span> <input type="range" data-st="rho" min="-1" max="1" step="0.05"><output data-out="rho"></output></label>
<label><span>\(\sigma_y\)</span> <input type="range" data-st="sy" min="0.2" max="1.6" step="0.1"><output data-out="sy"></output></label></div>
<div class="uscita" data-s="0"><span data-tex="somma"></span><br><span data-tex="diff"></span></div>
<p data-s="1"><b>Prova 1.</b> Con \(\sigma_y=1\) porta \(\rho\) a \(-1\): la somma non fluttua più, i due errori sono sempre opposti.</p>
<p data-s="2"><b>Prova 2.</b> Lascia \(\rho=-1\) e metti \(\sigma_y=0.5\). La compensazione non è più completa: resta \(\sigma_{x+y}=|1-0.5|=0.5\). È il <b>quadrato perfetto</b>, che ritroverai al parziale.</p>
<p data-s="3"><b>Prova 3.</b> Con \(\sigma_y=0.2\), \(\rho\) quasi non conta: se una delle due incertezze è molto più grande dell’altra, la correlazione cambia poco il totale.</p>`,
      uscite: st => { const b = 1 + st.sy ** 2, c = 2 * st.rho * st.sy, z = v => Math.sqrt(Math.max(0, v)).toFixed(2); return { rho: num(st.rho, 2), sy: num(st.sy, 1), somma: String.raw`\sigma_{x+y}=\sqrt{${b.toFixed(2)}${c < 0 ? '-' : '+'}${Math.abs(c).toFixed(2)}}=${z(b + c)}`, diff: String.raw`\sigma_{x-y}=\sqrt{${b.toFixed(2)}${c <= 0 ? '+' : '-'}${Math.abs(c).toFixed(2)}}=${z(b - c)}` }; },
      disegna(P, st) {
        const a = P(0), p = nube(B400, st.rho, st.sy), g = quadro(.8, 2.2, 6.9, 9.4, 4, 5.45, a, { nx: 'x', ny: 'y' }); p.forEach(q => punto(g.p(...q), C.dato, { al: a * .8, r: 3 }));
        const cen = Array.from({ length: 31 }, (_, i) => -6 + i * .4), b = 1 + st.sy ** 2, c = 2 * st.rho * st.sy;
        [[8, 1, C.stima, 'x + y'], [2.2, -1, C.due, 'x − y']].forEach(([y0, s, col, t]) => {
          const h = grafico({ x: [-6.2, 6.2], y: [0, 125], in: [8.8, y0, 6.4, 3.4] }).assi({ tx: [-4, -2, 0, 2, 4], ty: false, nx: 'errore di ' + t, al: a }), n = conta(p.map(q => q[0] + s * q[1]), cen, .4), v = Math.sqrt(Math.max(0, b + s * c));
          h.isto(cen, n.map(k => Math.min(k, 125)), .4, col, { al: a }); scritta('σ = ' + num(v, 2), [8.9, y0 + 3.55], C.ink, { ui: true, size: 21, al: a, align: 'left' });
          if (Math.max(...n) > 125) testo(Math.max(...n) + ' coppie', h.p(0, 118), C.ink, { ui: true, size: 18, al: a, dx: 66, dy: 4 });
        });
      }
    },

/* 17 */ {
      titolo: 'E le medie? La covarianza cala, ρ no',
      dur: { 2: 3, 3: 2.2 },
      html: String.raw`
<p data-s="0">Un cannone spara, e misuro la distanza \(\dato{x}\) del proiettile e il rumore \(\due{y}\) dello scoppio. La polvere pesata non è mai esattamente la stessa: i due valori di <b>uno stesso sparo</b> sono in parte correlati, ma uno sparo non sa nulla degli altri.</p>
<p data-s="1">Prendo \(N=9\) spari e ne faccio la media: il punto verde \((\stima{\bar x},\stima{\bar y})\). È <b>un</b> risultato.</p>
<p data-s="2">Ripeto tutto \(300\) volte. Le medie formano una nuvola più piccola di \(\sqrt9=3\) volte, in orizzontale e in verticale.</p>
<p data-s="3">La ingrandisco \(3\) volte: ha la <b>stessa forma</b> di prima. Il legame fra le due medie è forte quanto quello fra i singoli dati.</p>
<div class="box def" data-s="4"><span class="tag">Covarianza e correlazione delle medie</span>\[\cov(\bar x,\bar y)=\frac{\cov(x,y)}{N}\] \[\rho(\bar x,\bar y)=\rho(x,y)\]</div>
<div class="box spiega" data-s="5"><span class="tag">Perché</span>Per linearità ho \(N^2\) termini, ma \(\cov(x_i,y_j)=0\) se \(i\ne j\): ne restano \(N\), tutti uguali. \[\frac{1}{N^2}\,N\,\cov(x,y)=\frac{\cov(x,y)}{N}\] In \(\rho\) divido per \(\sigma_{\bar x}\sigma_{\bar y}=\sigma_x\sigma_y/N\), e \(N\) si semplifica.</div>
<p data-s="6"><b>Esempio.</b> Con \(\cov=-1.1\), varianze \(1.7\) e \(N=100\): \(\cov(\bar x,\bar y)=-0.011\), \(\sigma_{\bar x}=\sigma_{\bar y}=0.130\) e di nuovo \(\rho=-0.65\).</p>`,
      disegna(P) {
        const a = P(0), z = P(3), L = mix(3.6, 1.2, z), g = quadro(2.4, 1.6, 11.2, 10.4, L, L, a, { nx: 'x', ny: 'y' }), si = GR.map(t => t[0]), k = 300 * P.lin(2), dentro = q => Math.abs(q[0]) < L * .98 && Math.abs(q[1]) < L * .98;
        si.forEach(q => dentro(q) && punto(g.p(...q), C.dato, { al: a * (1 - .55 * P(1)) * (1 - .6 * P(2)) * (1 - z), r: 3.6 }));
        const G = GR[4], m = MG[4], v = P(1) * (1 - P(2)); G.forEach(q => { if (!dentro(q)) return; seg(g.p(...q), g.p(...m), C.ink, { al: v * .6, w: 1.3 }); punto(g.p(...q), C.dato, { al: v, r: 6.5 }); });
        MG.forEach((q, i) => i !== 4 && dentro(q) && punto(g.p(...q), C.stima, { al: clamp(k - i), r: 3.6 })); punto(g.p(...m), C.stima, { al: P(1), r: mix(9, 3.8, P(2)) }); seg(g.p(...m), g.p(1.7, -2.2), C.stima, { al: v, w: 1.5, dash: [4, 5] }); testo('media di questi 9', g.p(1.9, -2.4), C.stima, { al: v, ui: true, size: 21, dy: 6 });
        testo('singoli spari', g.p(-2.2, 2.9), C.dato, { al: a * (1 - z), ui: true, size: 20 }); testo('medie di 9', g.p(z > .5 ? -.75 : 1.9, z > .5 ? .98 : -2.4), C.stima, { al: P(2), ui: true, size: 20 });
        didascalia(z > .5 ? 'solo le medie, scala ingrandita 3 volte' : P(2) > .5 ? 'medie: σ tre volte più piccola' : 'ogni punto è uno sparo, ρ = 0.70', a);
      }
    },

/* 18 */ {
      titolo: 'Dai dati: molla e cavo',
      html: String.raw`
<p data-s="0">Finora ho usato le probabilità, che di solito non conosco. Ho solo un <b>campione</b>. Una forza tira una molla in serie a un cavo; misuro insieme l’allungamento della molla \(\dato{x}\) (in mm) e del cavo \(\due{y}\) (in \(\mu\)m), \(N=7\) volte.</p>
<div class="box def" data-s="1"><span class="tag">Covarianza campionaria</span>\[\cov_c(x,y)=\frac{\sum_i(x_i-\stima{\bar x})(y_i-\stima{\bar y})}{N-1}\] Le medie prendono il posto di \(\E\). Si divide per \(N-1\) come nella varianza campionaria: il motivo è nell’episodio 6.</div>
<p data-s="2"><b>1.</b> Le medie: \(\bar x=69.8/7=9.971\unit{mm}\), \(\bar y=560.9/7=80.129\unit{\mu m}\).</p>
<p data-s="3"><b>2.</b> Una colonna con gli scarti di \(x\) e una con quelli di \(y\), <b>con il segno</b>.</p>
<p data-s="4"><b>3.</b> I prodotti, riga per riga. Due sono negativi: in quelle prove molla e cavo si sono scostati dalla media in versi opposti.</p>
<p data-s="5"><b>4.</b> Sommo e divido per \(6\): \[\cov_c=\frac{17.456}{6}=2.9\unit{mm\,\mu m}\]</p>
<div class="box ricorda" data-s="6"><span class="tag">Con la calcolatrice</span>Forma equivalente, senza scarti: \[\cov_c=\frac{\sum x_iy_i-N\bar x\bar y}{N-1}\] Qui \(\sum x_iy_i=5610.43\). Tieni <b>tutte le cifre</b> delle medie: è una differenza fra due numeri quasi uguali.</div>`,
      disegna(P) {
        const a = P(0), T = [['prova', 'x [mm]', 'y [μm]', 'scarto di x', 'scarto di y', 'prodotto'], ...MX.map((x, i) => [i + 1, num(x, 1), num(MY[i], 1), piu(DX[i], 3), piu(DY[i], 3), piu(PR[i], 3)]), ['media', num(mx, 3), num(my, 3), '', '', ''], ['somma', '', '', '', '', piu(somma(PR), 3)]];
        tabella({ x: .6, y: 13.1, cw: [1.8, 2.3, 2.3, 2.8, 2.8, 2.8], rh: 1.04, size: 21, al: a, righe: T, vis: (r, c) => r === 0 && c > 2 ? P(1) : r === 8 ? P(2) : r === 9 ? P(5) : c < 3 ? 1 : c < 5 ? P(3) : P(4),
          col: (r, c) => r === 0 || c === 0 ? C.muted : c === 1 ? C.dato : c === 2 ? C.due : C.ink, evid: (r, c) => r > 0 && r < 8 && c === 5 ? segno(PR[r - 1]) : r === 9 && c === 5 ? C.stima : r === 8 && c && c < 3 ? C.teoria : null });
        formula(String.raw`\operatorname{cov}_c=\frac{17.456}{7-1}=2.9\ \mathrm{mm\,\mu m}`, [8, 1.5], { al: P(5), size: 25 });
      }
    },

/* 19 */ {
      titolo: 'Dai dati: il coefficiente r',
      html: String.raw`
<p data-s="0">Gli stessi sette punti, con il centro nelle due medie. La nuvola sale: mi aspetto \(r\) positivo e non lontano da \(1\).</p>
<p data-s="1">I rettangoli della tabella: cinque positivi, quasi tutti grandi, e due negativi piccolissimi.</p>
<div class="box def" data-s="2"><span class="tag">Stima di ρ</span>\[r=\frac{\cov_c(x,y)}{s_x\,s_y}\] I fattori \(N-1\) si semplificano: \[r=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{\sqrt{\sum(x_i-\bar x)^2}\sqrt{\sum(y_i-\bar y)^2}}\]</div>
<p data-s="3">Le deviazioni standard sono \(s_x=0.52\unit{mm}\) e \(s_y=6.5\unit{\mu m}\). Per \(r\) parto dalle somme: \[r=\frac{17.456}{\sqrt{1.594}\,\sqrt{252.19}}=0.87\]</p>
<p data-s="4"><b>Che cosa significa.</b> \(r=0.87\) è una forte correlazione positiva: la stessa forza allunga molla e cavo. \(r^2=0.76\): circa il \(76\%\) della varianza di \(y\) è spiegata da \(x\). Con soli \(7\) punti, per dire <b>con quale confidenza</b> la correlazione è reale serve un test statistico, più avanti nel corso.</p>
<div class="box att" data-s="5"><span class="tag">Arrotondare troppo presto</span>Con i valori già arrotondati, \(2.9/(0.52\cdot6.5)\), la calcolatrice dà \(0.86\). Arrotonda solo il risultato finale.</div>`,
      disegna(P) {
        const a = P(0), g = grafico({ x: [9, 11.2], y: [66, 92], in: [1.9, 2.2, 13, 9.7] }), m = [mx, my]; rett(1.9, 2.2, 13, 9.7, C.muted, { al: a, pieno: .03, bordo: C.linea, w: 1 });
        [9, 9.5, 10, 10.5, 11].forEach(x => { seg(g.p(x, 66), [g.X(x), 2.06], C.muted, { al: a, w: 1.3 }); scritta(num(x, 1), [g.X(x), 1.7], C.muted, { ui: true, size: 17, al: a }); }); [70, 75, 80, 85, 90].forEach(y => scritta(y, [1.7, g.Y(y)], C.muted, { ui: true, size: 17, al: a, align: 'right' }));
        scritta('allungamento della molla x   [mm]', [14.9, 1.05], C.ink, { ui: true, size: 18, al: a, align: 'right' }); scritta('cavo y   [μm]', [1.8, 12.3], C.ink, { ui: true, size: 18, al: a, align: 'left' });
        seg(g.p(mx, 66), g.p(mx, 92), C.stima, { al: a, dash: [6, 6], w: 1.8 }); seg(g.p(9, my), g.p(11.2, my), C.stima, { al: a, dash: [6, 6], w: 1.8 }); testo('media 9.97', g.p(mx, 91), C.stima, { al: a, ui: true, size: 18, align: 'right', dx: -8 }); testo('media 80.1', g.p(11.2, my), C.stima, { al: a, ui: true, size: 18, align: 'right', dx: -8, dy: 15 });
        MX.forEach((x, i) => area(g, m, [x, MY[i]], P(1), .2)); MX.forEach((x, i) => punto(g.p(x, MY[i]), C.dato, { al: a, r: 7.5 }));
        const sx = .5155, sy = 6.483; freccia(g.p(mx, 68), g.p(mx + sx, 68), C.ink, { al: P(3), doppia: true, w: 2 }); testo('s = 0.52 mm', g.p(mx + sx / 2, 68), C.ink, { al: P(3), dy: -14, size: 20 });
        freccia(g.p(9.12, my), g.p(9.12, my + sy), C.ink, { al: P(3), doppia: true, w: 2 }); testo('s = 6.5 μm', g.p(9.12, my + sy / 2), C.ink, { al: P(3), align: 'left', dx: 10, size: 20 });
        testo('r = 0.87', g.p(10.85, 71.5), C.ink, { al: P(3), size: 32 });
      }
    },

/* 20 */ {
      titolo: 'Al parziale: usare un r dato',
      stato: () => ({ r: 1 }), dur: { 2: 2, 3: 2.4 },
      html: String.raw`
<p data-s="0">L’esercizio 1 chiede l’incertezza di una grandezza calcolata, \(z=f(x,y)\), prima con variabili indipendenti e poi con una correlazione <b>data</b>. Il termine nuovo usa la covarianza: se stai usando le <b>migliori stime</b>, \[\cov(\bar x,\bar y)=r\,s_{\bar x}\,s_{\bar y}\] Per una <b>singola</b> misura, invece, \(r\,s_x\,s_y\).</p>
<p data-s="1">Chiamo \(\dato{A}\) e \(\due{B}\) i contributi di \(x\) e di \(y\) all’errore di \(z\), con il loro segno (sono derivata per incertezza: li calcoli nell’episodio 9). Allora \[s_z=\sqrt{A^2+B^2+2\,r\,A\,B}\] In figura \(s_z\) è la lunghezza della freccia verde, e \(r\) è il coseno dell’angolo fra le altre due. Con \(r=0\) le due frecce sono perpendicolari: Pitagora.</p>
<p data-s="2"><b>\(r=-1\)</b>: sotto radice c’è un <b>quadrato perfetto</b>. \[s_z=\sqrt{(A-B)^2}=|A-B|\]</p>
<p data-s="3"><b>\(r=+1\)</b>: \(\ s_z=|A+B|\). Fra i due estremi, prova tu:</p>
<div class="cursori" data-s="3"><label><span>\(r\)</span> <input type="range" data-st="r" min="-1" max="1" step="0.05"><output data-out="r"></output></label></div>
<div class="box esame" data-s="4"><span class="tag">Il commento che il docente vuole</span>Guarda il segno di \(2\,r\,A\,B\) <b>prima</b> di fare il conto.<br>\(r&lt;0\) e contributi dello stesso segno: l’incertezza <b>diminuisce</b>. Così anche con \(r>0\) e contributi di segno opposto.<br>Negli altri due casi <b>aumenta</b>.</div>
<div class="box att" data-s="5"><span class="tag">Errori tipici</span>Mescolare \(s_{\bar x}\) con \(r\,s_xs_y\): incertezze e covarianza devono essere <b>tutte</b> delle medie o <b>tutte</b> dei singoli dati. Dimenticare il \(2\). Perdere il segno di una derivata. Con \(r=\pm1\), dimenticare il modulo.</div>
<p data-s="6">I numeri in figura sono quelli del tubo di Kundt (prima prova 2026, \(c=f\lambda\)): \(A=2.58\), \(B=3.84\unit{m/s}\). Da \(4.6\) si scende a \(1.3\unit{m/s}\) con \(r=-1\). Lo svolgimento completo è nell’episodio 9.</p>`,
      uscite: st => ({ r: num(st.r, 2) }),
      disegna(P, st) {
        const a = P(0), r = mix(mix(0, -1, P(2)), st.r, P(3)), th = Math.acos(clamp(r, -1, 1)), u = 1.55, O = [4, 5.8];
        const A = [O[0] + KA * u, O[1]], B = [A[0] + KB * u * Math.cos(th), A[1] + KB * u * Math.sin(th)], s = Math.sqrt(KA * KA + KB * KB + 2 * r * KA * KB), d = .85 * Math.max(0, 1 - Math.sin(th) / .3), piatto = d > .4;
        freccia(O, A, C.dato, { al: a, w: 4 }); freccia([A[0], A[1] + d], [B[0], B[1] + d], C.due, { al: a, w: 4 }); freccia([O[0], O[1] - d], [B[0], B[1] - d], C.stima, { al: P(1), w: 4.4 });
        testo('A = 2.58', [(O[0] + A[0]) / 2, O[1]], C.dato, { al: a, dy: piatto ? -14 : 20, size: 22 }); testo('B = 3.84', [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + d], C.due, { al: a, dx: piatto ? 0 : 56 * Math.sin(th), dy: piatto ? -14 : 26 * r, size: 22 });
        testo('s = ' + num(s, 2), [(O[0] + B[0]) / 2, (O[1] + B[1]) / 2 - d], C.stima, { al: P(1), dx: piatto ? 0 : -58 * KB * Math.sin(th) / s, dy: piatto ? 22 : -26 * (KA + KB * r) / s, size: 25 });
        const X = v => 1.6 + v * 1.95, y = 2.3; seg([X(0), y], [X(6.8), y], C.muted, { al: P(1), w: 1.5 }); [[KB - KA, '|A − B|'], [Math.hypot(KA, KB), 'indipendenti'], [KA + KB, 'A + B']].forEach(([v, t]) => { seg([X(v), y - .18], [X(v), y + .18], C.ink, { al: P(1), w: 2 }); scritta(t, [X(v), y - .6], C.muted, { ui: true, size: 17, al: P(1) }); scritta(num(v, 2), [X(v), y - 1.12], C.ink, { ui: true, size: 18, al: P(1) }); });
        rett(X(0), y + .28, s * 1.95, .5, C.stima, { al: P(1), pieno: .55 }); scritta('incertezza di z', [X(0), y + 1.25], C.stima, { al: P(1), ui: true, size: 18, align: 'left' });
        didascalia(P(1) > .5 ? `r = ${num(r, 2)}` : 'due contributi all’errore di z', a);
      }
    },

/* 21 */ {
      titolo: 'Mettiti alla prova',
      html: String.raw`
<p data-s="0">Rispondi, poi vai avanti per la spiegazione.</p>
<div class="domanda" data-s="0"><p><b>1.</b> \(\var(x)=4\), \(\var(y)=9\), \(\rho=-0.5\). Quanto vale \(\sigma_{x+y}\)?</p>
<button data-r="no">3.61</button><button data-r="si">2.65</button><button data-r="no">4.36</button></div>
<p data-s="1">\(\cov=\rho\,\sigma_x\sigma_y=-0.5\cdot2\cdot3=-3\). Allora \(\var(x+y)=4+9-6=7\) e \(\sigma=\sqrt7=\) <b>2.65</b>. \(3.61\) ignora la correlazione, \(4.36\) è la differenza \(x-y\).</p>
<div class="domanda" data-s="1"><p><b>2.</b> Da \(20\) coppie trovi \(r=0.8\). Ne raccogli altre e arrivi a \(80\). Che cosa ti aspetti?</p>
<button data-r="no">\(r\) si dimezza</button><button data-r="no">\(r\) cresce verso \(1\)</button><button data-r="si">\(r\) resta circa \(0.8\), la covarianza delle medie si riduce a un quarto</button></div>
<p data-s="2">\(r\) stima una proprietà del legame, non di quante volte misuri. A ridursi come \(1/N\) è \(\cov(\bar x,\bar y)\), insieme a \(s_{\bar x}^2\) e \(s_{\bar y}^2\).</p>
<div class="domanda" data-s="2"><p><b>3.</b> Trovi \(\rho=0\). Le due variabili sono indipendenti?</p>
<button data-r="no">sì, sempre</button><button data-r="si">non è detto</button><button data-r="no">no, mai</button></div>
<p data-s="3">\(\rho=0\) esclude solo un legame <b>lineare</b>. Il dado centrato con \(y=x^2\) ha \(\rho=0\) e dipendenza totale. È il verso opposto a essere sempre vero.</p>
<div class="domanda" data-s="3"><p><b>4.</b> \(z=x-y\) e \(r=+1\), con \(s_{\bar x}=0.3\) e \(s_{\bar y}=0.5\). Quanto vale \(s_z\)?</p>
<button data-r="si">0.2</button><button data-r="no">0.58</button><button data-r="no">0.8</button></div>
<p data-s="4">I contributi sono \(A=0.3\) e \(B=-0.5\): il segno meno viene dalla differenza. \(s_z=|0.3-0.5|=\) <b>0.2</b>. Con \(r>0\) e contributi di segno opposto l’incertezza cala.</p>
<div class="box ricorda" data-s="5"><span class="tag">In tre righe</span>La covarianza è la media dei prodotti degli scarti; \(\rho\) la rende un numero puro fra \(-1\) e \(1\). In una grandezza calcolata aggiunge un termine che compensa o rinforza, secondo il segno. Nell’episodio 6: perché si divide per \(N-1\), e quanto ci si può fidare di una stima fatta su un campione.</div>`,
      disegna(P) {
        const p1 = P(1), p2 = P(2), p3 = P(3), p4 = P(4), a1 = P(0) * (1 - p2), a2 = p2 * (1 - p3), a3 = p3 * (1 - p4);
        if (a1 > 0) { const h = grafico({ x: [0, 4], y: [-7, 15], in: [1.8, 1.4, 12.8, 10.8] }); seg(h.p(0, 0), h.p(4, 0), C.muted, { al: a1, w: 1.5 }); [[4, C.dato, 'var(x)', '4', 1], [9, C.due, 'var(y)', '9', 1], [-6, C.errore, '2 cov(x, y)', '−6', p1], [7, C.stima, 'var(x + y)', p1 > .5 ? '7' : '?', p1]].forEach(([v, c, t, n, k], i) => { const y = h.Y(v * k), z = h.Y(0); rett(h.X(i + .18), Math.min(y, z), 2, Math.abs(y - z), c, { al: a1, pieno: .5 }); scritta(k > .5 || i < 2 ? n : '?', [h.X(i + .18) + 1, y + (v < 0 && k > .5 ? -.5 : .5)], C.ink, { ui: true, size: 27, al: a1 }); scritta(t, [h.X(i + .18) + 1, z + (v < 0 ? (k > .5 ? .45 : -.5) : -.5)], C.ink, { size: 21, al: a1 }); }); }
        if (a2 > 0) { [[1.1, 1, 'N = 20'], [8.5, .5, 'N = 80']].forEach(([x0, k, t]) => { const g = quadro(x0, 4, 6.4, 6.4, 1.6, 1.6, a2, { nx: 'media di x', ny: 'media di y' }); nube(B120, .8).forEach(q => punto(g.p(q[0] * k * .55, q[1] * k * .55), C.stima, { al: a2, r: 3.6 })); scritta(t + ',  r = 0.8', [x0 + 3.2, 11.6], C.ink, { ui: true, size: 23, al: a2 }); }); testo('ogni punto è la coppia delle medie di una serie intera', [8, 2.4], C.muted, { ui: true, size: 19, al: a2 }); }
        if (a3 > 0) { const g = grafico({ x: [-3.2, 3.2], y: [0, 8], in: [1.8, 2, 12.8, 9.4] }).assi({ tx: [-2.5, -1.5, -.5, .5, 1.5, 2.5], ty: [0, 2, 4, 6, 8], nx: 'x', ny: 'y = x²', al: a3 }); g.curva(x => x * x, C.due, { al: a3 * .5, w: 2, da: -2.8, a: 2.8 }); [-2.5, -1.5, -.5, .5, 1.5, 2.5].forEach(x => { area(g, [0, 35 / 12], [x, x * x], a3, .28); punto(g.p(x, x * x), C.dato, { al: a3, r: 8 }); }); testo('ρ = 0', g.p(0, 6.6), C.ink, { al: a3, size: 32 }); }
        if (p4 > 0) { const u = 20, x0 = 6.4, y = 9.2; seg([x0, 4.4], [x0, 10.6], C.muted, { al: p4, w: 1.4, dash: [5, 6] }); freccia([x0, y], [x0 + .3 * u, y], C.dato, { al: p4, w: 5 }); freccia([x0 + .3 * u, y - 1.8], [x0 - .2 * u, y - 1.8], C.due, { al: p4, w: 5 }); freccia([x0, y - 3.6], [x0 - .2 * u, y - 3.6], C.stima, { al: p4, w: 5 }); testo('A = 0.3', [x0 + .15 * u, y], C.dato, { al: p4, dy: -20, size: 25 }); testo('B = −0.5', [x0 + .05 * u, y - 1.8], C.due, { al: p4, dy: -20, dx: 60, size: 25 }); testo('lunghezza 0.2', [x0 - .1 * u, y - 3.6], C.stima, { al: p4, dy: 24, size: 25 }); }
      }
    }
    ]
  });
}
