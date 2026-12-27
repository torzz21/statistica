/* Episodio 6 · Stimare da un campione (capitolo 7 del riassunto) */
{
  const { C, clamp, mix, sp, num, somma, media, devst, pdfN, caso, seg, spezzata, poligono, rett, punto, cerchio, freccia, graffa, testo, scritta, didascalia, formula, grafico, tabella } = M;
  const memo = f => { const m = new Map(); return (...a) => { const k = a.join(); if (!m.has(k)) m.set(k, f(...a)); return m.get(k); }; };

  /* popolazione del pendolo (capitoli 4, 5 e 7): periodo in secondi */
  const VAL = [10.1, 10.2, 10.3, 10.4, 10.5], PR = [.10, .25, .30, .25, .10], MU = 10.3, VAR = .013, SIG = Math.sqrt(VAR);
  const estrai = r => { const u = r(); return VAL[u < .1 ? 0 : u < .35 ? 1 : u < .65 ? 2 : u < .9 ? 3 : 4]; };
  const campioni = memo((seme, m, n) => { const r = caso(seme); return Array.from({ length: m }, () => Array.from({ length: n }, () => estrai(r))); });
  const scq = (a, c) => somma(a.map(x => (x - c) ** 2)); /* somma dei quadrati degli scarti da c */
  const PRIMO = campioni(8, 1, 10)[0];
  /* conta valori in classi larghe dx centrate sui multipli di dx */
  const classi = (v, x0, dx, n) => { const c = Array(n).fill(0); v.forEach(x => { const j = Math.round((x - x0) / dx); if (j >= 0 && j < n) c[j]++; }); return c; };

  /* campione piccolo usato per varianza campionaria, parabola e dimostrazione */
  const B = [10.3, 10.5, 10.2, 10.5, 10.5], XB = 10.4, SB = .08;

  /* medie progressive delle due stime della varianza: 4000 campioni di N dati */
  const corsa = memo(N => { const K = campioni(100 + N, 4000, N), a = []; let t = 0; K.forEach((c, i) => { t += scq(c, media(c)); if ((i + 1) % 20 === 0) a.push(t / (i + 1)); }); return a; });

  /* s in funzione del numero di dati: un campione che cresce */
  const cresce = memo(seme => { const r = caso(seme), v = Array.from({ length: 100 }, () => r.gauss(MU, SIG)), s = []; for (let n = 2; n <= 100; n++) s.push(devst(v.slice(0, n))); return s; });

  /* le due stime dell'esempio della lezione (theta* = 100) */
  const rt = caso(12), NN = Array.from({ length: 14 }, (_, k) => 2 ** k), EB = n => 100 - 50 * n ** -.4;
  const TA = NN.map(n => 100 + 38 * rt.gauss() / Math.sqrt(n)), TB = NN.map(n => EB(n) + 24 * rt.gauss() / Math.sqrt(n));
  const RA = Array.from({ length: 20 }, () => 100 + 38 * rt.gauss() / 4), RB = Array.from({ length: 20 }, () => EB(16) + 24 * rt.gauss() / 4);

  /* frecce sui bersagli */
  const rf = caso(21), FR = Array.from({ length: 14 }, () => [rf.gauss(), rf.gauss()]), fm = [media(FR.map(f => f[0])), media(FR.map(f => f[1]))];
  FR.forEach(f => { f[0] -= fm[0]; f[1] -= fm[1]; });

  /* molla e cavo */
  const MX = [10.7, 10.6, 9.7, 9.4, 9.8, 10.1, 9.5], MY = [85, 88.2, 81.5, 69.7, 81.5, 81.8, 73.2], MXM = media(MX), MYM = media(MY);

  /* esercizi */
  const X1 = [-1, 0, 1, 2, 3], N1 = [1, 2, 3, 4, 2], M1 = 16 / 12, S1 = 1.2309;
  const X2 = [15, 25, 35, 45, 55, 65, 75, 85, 95], N2 = [1, 1, 2, 3, 4, 6, 7, 3, 1], M2 = 1730 / 28, S2 = 19.2553;
  const cum = n => n.map((_, i) => somma(n.slice(0, i + 1)));

  const camp = (x, m, s) => Math.exp(-.5 * ((x - m) / s) ** 2); /* campana con picco 1: per confrontare le larghezze */

  LEZIONE({
    id: 'ep06', slides: [

/* 1 */ {
      titolo: 'Vedo il campione, voglio la popolazione',
      dur: { 1: 3.5 },
      html: String.raw`
<p class="lead" data-s="0">Misuri il periodo di un pendolo. La <b class="c-teoria">popolazione</b>, cioè tutte le misure possibili, non la vedi mai.</p>
<p data-s="1">Quello che hai è un <b class="c-dato">campione</b>: qui \(\dato{N=10}\) misure, una dopo l’altra. La <b>statistica inferenziale</b> usa il campione per <i>stimare</i> le proprietà della popolazione.</p>
<p data-s="2">Questa volta la popolazione la scopro, perché l’ho costruita io: \(\teoria{\E[x]=10.30\unit{s}}\), \(\teoria{\sigma=0.114\unit{s}}\). Il campione le somiglia, ma <b>non è uguale</b>. In laboratorio questo confronto non si può fare.</p>
<div data-s="3"><p>Alla fine dell’episodio saprai:</p><ul>
<li>dire che cosa rende <b>buona</b> una stima;</li>
<li>spiegare <b>perché si divide per \(N-1\)</b>, a parole e con la dimostrazione;</li>
<li>scegliere fra \(s_x\) e \(s_{\bar x}=s_x/\sqrt N\) senza esitare;</li>
<li>ricavare tutto da un istogramma, con una tabella ordinata.</li></ul></div>`,
      disegna(P) {
        const T = [10.1, 10.2, 10.3, 10.4, 10.5], a = P(0), p2 = P(2);
        const g = grafico({ x: [9.95, 10.65], y: [0, .36], in: [2.2, 8.3, 11.6, 3.7] }).assi({ tx: T, ty: false, dx: 1, al: a });
        g.isto(VAL, PR, .1, C.teoria, { al: p2 }); VAL.forEach((x, i) => scritta(num(PR[i], 2), g.p(x, PR[i]), C.ink, { ui: true, size: 18, al: p2, dy: -12 }));
        rett(g.X(10.05), g.Y(0), g.X(10.55) - g.X(10.05), 3.3, C.teoria, { al: a * (1 - p2), pieno: .1, r: .15, bordo: C.linea }); testo('?', g.p(10.3, .16), C.teoria, { al: a * (1 - p2), size: 60, ui: true });
        testo('popolazione: tutte le misure possibili', [8, 12.75], C.teoria, { ui: true, al: a, size: 21, dx: 40 });
        const h = grafico({ x: [9.95, 10.65], y: [0, 5.4], in: [2.2, 1.9, 11.6, 3.7] }).assi({ tx: T, ty: false, dx: 1, nx: 'periodo   [s]', al: a });
        const k = PRIMO.length * P.lin(1), q = {};
        PRIMO.forEach((x, i) => { const f = clamp(k - i), j = q[x] = (q[x] || 0) + 1; if (f <= 0) return; const y = mix(h.Y(5.6), h.Y(j - 1), sp(f, 0, 1)); rett(h.X(x) - .72, y + .03, 1.44, h.Y(1) - h.Y(0) - .06, C.dato, { al: Math.min(1, f * 3), pieno: .55, r: .06 }); });
        testo('campione: ' + Math.floor(k + 1e-6) + (Math.floor(k + 1e-6) === 1 ? ' misura' : ' misure'), [8, 6.35], C.dato, { ui: true, al: a, size: 21 });
        freccia([15, 7.6], [15, 5], C.dato, { al: P(1), w: 3 }); testo('estraggo', [14.6, 8.1], C.dato, { ui: true, al: P(1), size: 18 });
        freccia([1, 5], [1, 7.6], C.stima, { al: P(3), w: 3 }); testo('stimo', [1.2, 8.1], C.stima, { ui: true, al: P(3), size: 18 });
      }
    },

/* 2 */ {
      titolo: 'Che cos’è una stima',
      html: String.raw`
<p data-s="0">Ho cinque misure e voglio <b>un numero</b> che dica dove sta il centro della popolazione. Mi serve una regola precisa: entrano i dati, esce un numero.</p>
<p data-s="1">La regola più usata è la <b>media</b>: \[\stima{\bar x}=\frac1N\sum_{i=1}^{N}\dato{x_i}=\frac{52.0}{5}=10.40\unit{s}\]</p>
<p data-s="2">Altre cinque misure, <b>stessa regola</b>: esce \(\stima{10.26\unit{s}}\). La regola è fissa, il numero no.</p>
<div class="box def" data-s="3"><span class="tag">Stima e stimatore</span>Dato un campione \(\dato{x_1,\dots,x_N}\), una <b>stima</b> è una funzione matematica del campione, \[\stima{\Theta}(\dato{x_1},\dato{x_2},\dots,\dato{x_N}),\] che serve a stimare una proprietà \(\teoria{\Theta^*}\) della popolazione. A rigore la funzione si chiama <b>stimatore</b> e il numero che esce <b>stima</b>; nel corso si usa spesso “stima” per entrambi.</div>
<p data-s="4">Per la media \(\teoria{\Theta^*=\E[x]}\), il valore di aspettazione. Se non ci sono errori sistematici, \(\E[x]\) è anche il <b>valore vero</b>.</p>`,
      disegna(P) {
        const A2 = [10.2, 10.3, 10.3, 10.1, 10.4], a = P(0), p2 = P(2), Y = i => 11.3 - i * 1.95;
        testo('campione', [2.4, 12.9], C.dato, { ui: true, al: a, size: 21 });
        B.forEach((x, i) => {
          rett(1.2, Y(i) - .6, 2.4, 1.2, C.dato, { al: a, pieno: .22, r: .2 });
          scritta(num(x, 1), [2.4, Y(i)], C.ink, { ui: true, size: 25, al: a * clamp(1 - 2 * p2), alone: false }); scritta(num(A2[i], 1), [2.4, Y(i)], C.ink, { ui: true, size: 25, al: clamp(2 * p2 - 1), alone: false });
          freccia([3.8, Y(i)], [6, mix(Y(i), 7.4, .75)], C.dato, { al: a * .8, w: 2 });
        });
        rett(6.2, 5.2, 4, 4.4, C.ink, { al: a, pieno: .07, r: .35, w: 2, bordo: C.muted });
        testo('la regola', [8.2, 10.15], C.ink, { ui: true, al: a, size: 21 });
        formula(String.raw`\Theta(x_1,\dots,x_N)`, [8.2, 7.4], { al: a * (1 - P(1)), size: 22 }); formula(String.raw`\bar x=\frac{1}{N}\sum_{i=1}^{N}x_i`, [8.2, 7.4], { al: P(1), size: 24 });
        freccia([10.4, 7.4], [12, 7.4], C.stima, { al: a, w: 3 });
        rett(12.2, 6.5, 3, 1.8, C.stima, { al: a, pieno: .22, r: .25, w: 2 }); testo('stima', [13.7, 8.95], C.stima, { ui: true, al: a, size: 21 });
        scritta('?', [13.7, 7.4], C.stima, { ui: true, size: 32, al: a * (1 - P(1)), alone: false }); scritta('10.40', [13.7, 7.4], C.ink, { ui: true, size: 30, al: P(1) * clamp(1 - 2 * p2), alone: false }); scritta('10.26', [13.7, 7.4], C.ink, { ui: true, size: 30, al: clamp(2 * p2 - 1), alone: false });
        testo('valore da stimare: 10.30', [13.2, 4.3], C.teoria, { ui: true, al: P(4), size: 20 }); freccia([13.7, 4.8], [13.7, 6.3], C.teoria, { al: P(4), w: 2, doppia: true });
      }
    },

/* 3 */ {
      titolo: 'Tanti campioni, tante stime',
      dur: { 1: 3, 3: 4 }, stato: () => ({ s: 40 }),
      html: String.raw`
<p data-s="0">Immagina 12 gruppi in laboratorio. Ognuno fa le <b>sue</b> \(\dato{N=10}\) misure dello stesso pendolo.</p>
<p data-s="1">Ogni riga è un campione (punti azzurri), con la sua <b>media</b> (punto verde). Le medie non coincidono, ma ballano molto meno dei singoli dati.</p>
<p data-s="2">Lascio cadere le 12 medie sullo stesso asse.</p>
<p data-s="3">Con 400 campioni l’istogramma delle medie prende forma: è <b>la distribuzione della stima</b>.</p>
<div class="box def" data-s="4"><span class="tag">La stima è una variabile casuale</span>È funzione di variabili casuali, quindi cambia da campione a campione. Come ogni variabile casuale ha un valore di aspettazione \(\E[\stima\Theta]\) e una varianza \(\var(\stima\Theta)\). Le qualità di una stima si leggono da questi due numeri.</div>
<div class="bottoni" data-s="4"><button class="btn sm" data-az="altri">Altri 400 campioni</button></div>`,
      azioni: { altri: st => { st.s++; } },
      disegna(P, st) {
        const K = campioni(st.s, 400, 10), me = K.map(media), a = P(0), nx = 'periodo   [s]';
        const g = grafico({ x: [9.95, 10.65], y: [0, 58], in: [1.4, 1.8, 13.2, 4.2] }).assi({ tx: [10, 10.1, 10.2, 10.3, 10.4, 10.5, 10.6], ty: false, nx, al: a });
        seg([g.X(MU), 1.8], [g.X(MU), 12.7], C.teoria, { al: a * .8, dash: [6, 6], w: 1.8 }); testo('valore vero 10.30', [g.X(MU), 13.1], C.teoria, { ui: true, al: a, size: 19 });
        const Y = i => 12.2 - i * .47, pila = {};
        for (let i = 0; i < 12; i++) {
          const v = clamp(12 * P.lin(1) - i), q = {}, tot = {}; K[i].forEach(x => tot[x] = (tot[x] || 0) + 1);
          scritta(String(i + 1), [1.1, Y(i)], C.muted, { ui: true, size: 15, al: a });
          seg([1.6, Y(i)], [14.4, Y(i)], C.linea, { w: 1, al: a * .7 });
          K[i].forEach(x => { q[x] = (q[x] || 0) + 1; punto([g.X(x) + (q[x] - (tot[x] + 1) / 2) * .25, Y(i)], C.dato, { r: 4, al: v * .85 }); });
          const j = Math.round(me[i] * 100); pila[j] = (pila[j] || 0) + 1; const yb = 1.98 + (pila[j] - 1) * .36;
          punto([g.X(me[i]), Y(i)], C.stima, { r: 6.5, al: v }); punto([g.X(me[i]), mix(Y(i), yb, P(2))], C.stima, { r: 6.5, al: P(2) * (1 - P(3)) });
        }
        const n = Math.round(12 + 388 * P.lin(3)), x0 = 10.1, c = classi(me.slice(0, n), x0, .01, 41);
        if (P(3) > 0) g.isto(c.map((_, i) => x0 + i * .01), c, .01, C.stima, { al: clamp(4 * P(3)) });
        testo(`medie di ${n} campioni`, g.p(10.55, 42), C.stima, { ui: true, al: P(3), size: 20 });
      }
    },

/* 4 */ {
      titolo: 'Ripasso: quanto balla la media',
      stato: () => ({ N: 4 }),
      html: String.raw`
<p data-s="0">Quanto è larga quella distribuzione? La media è una <b>combinazione lineare</b> dei dati, con coefficienti tutti uguali a \(1/N\). Per una somma la varianza contiene <b>tutte le coppie</b>: \[\var(\bar x)=\sum_{i=1}^{N}\sum_{j=1}^{N}\frac{1}{N^2}\cov(x_i,x_j)\] Ogni coppia è una casella; il quadrato intero vale \(\teoria{\sigma^2}\).</p>
<p data-s="1">Se le misure sono <b>indipendenti</b>, \(\cov(x_i,x_j)=0\) per \(i\ne j\). Restano solo le caselle sulla diagonale, che valgono \(\teoria{\sigma^2}/N^2\).</p>
<p data-s="2">Sono \(N\) caselle. Le metto in colonna: occupano \(1/N\) del quadrato. \[\var(\bar x)=N\cdot\frac{\teoria{\sigma^2}}{N^2}=\frac{\teoria{\sigma^2}}{N}\]</p>
<div class="cursori" data-s="3"><label><span>dati \(N\)</span> <input type="range" data-st="N" min="1" max="12" step="1"><output data-out="N"></output></label></div>
<div class="uscita" data-s="3"><span data-tex="v"></span></div>
<div class="box ricorda" data-s="3"><span class="tag">Incertezza della media</span>\[\sigma_{\bar x}=\frac{\sigma_x}{\sqrt N}\] Con \(N=10\) e \(\sigma_x=0.114\unit{s}\) viene \(0.036\unit{s}\).</div>
<div class="box att" data-s="4"><span class="tag">Attenzione</span>Vale solo per dati <b>indipendenti</b>. Se le misure sono correlate, le caselle fuori diagonale non sono zero e la media migliora molto meno (qui le ho disegnate positive, il caso tipico di un errore comune a più misure).</div>`,
      uscite: st => ({ v: String.raw`\var(\bar x)=\frac{\sigma^2}{${st.N}}=${(1 / st.N).toFixed(3)}\,\sigma^2,\quad \sigma_{\bar x}=${(1 / Math.sqrt(st.N)).toFixed(3)}\,\sigma` }),
      disegna(P, st) {
        const N = st.N, L = 10, x0 = 1.4, y0 = 1.7, c = L / N, a = P(0), p1 = P(1), p2 = P(2), p4 = P(4);
        rett(x0, y0, L, L, C.teoria, { al: a, pieno: .05, w: 2 });
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const X = x0 + j * c, Y = y0 + L - (i + 1) * c;
          if (i !== j) { rett(X + .04, Y + .04, c - .08, c - .08, C.muted, { al: a * (1 - .75 * p1), pieno: .3 * (1 - p1), w: 1 }); if (N <= 6) scritta('0', [X + c / 2, Y + c / 2], C.muted, { ui: true, size: 24, al: p1 * (1 - .4 * p2) * (1 - p4) * (j ? 1 : 1 - p2), alone: false }); rett(X + .08, Y + .08, c - .16, c - .16, C.errore, { al: p4, pieno: .3, w: 1.2 }); }
        }
        for (let i = 0; i < N; i++) { const X = x0 + mix(i, 0, p2 * (1 - p4)) * c, Y = y0 + L - (i + 1) * c; rett(X + .04, Y + .04, c - .08, c - .08, C.dato, { al: a, pieno: .3 + .35 * p1, w: 1.6 }); }
        if (N === 4) { scritta('cov(x₁, x₂)', [x0 + 1.5 * c, y0 + L - .5 * c], C.ink, { ui: true, size: 17, al: a * (1 - p1), alone: false }); scritta('var(x₁)', [x0 + .5 * c, y0 + L - .5 * c], C.ink, { ui: true, size: 17, al: a * (1 - p2), alone: false }); }
        testo('quadrato intero = σ²', [x0 + L / 2, 12.3], C.teoria, { ui: true, al: a, size: 21 });
        testo(`una casella = σ²/${N * N}`, [11.8, 9.4], C.ink, { ui: true, al: a, size: 19, align: 'left' });
        testo(`diagonale: ${N} casell${N > 1 ? 'e' : 'a'}`, [11.8, 7.9], C.dato, { ui: true, al: a, size: 19, align: 'left' });
        testo(p4 > .5 ? 'fuori: covarianze ≠ 0' : p1 > .5 ? 'fuori: tutte zero' : 'fuori: covarianze', [11.8, 6.4], p4 > .5 ? C.errore : C.muted, { ui: true, al: a, size: 19, align: 'left' });
        formula(p4 > .5 ? String.raw`\var(\bar x)>\sigma^2/` + N : String.raw`\var(\bar x)=\sigma^2/` + N, [11.8, 4.6], { col: C.stima, al: p2, size: 23, align: 'left' });
      }
    },

/* 5 */ {
      titolo: 'Consistente e indistorta',
      dur: { 1: 2.5, 3: 2.5 },
      html: String.raw`
<p data-s="0">Voglio stimare una proprietà che nella popolazione vale \(\teoria{\Theta^*=100}\). Che cosa pretendo da una buona stima? Provo due regole diverse.</p>
<p data-s="1">Prima regola, punti <b class="c-stima">verdi</b>: più dati raccolgo, più la stima si avvicina a 100. Si dice <b>consistente</b>, o statisticamente convergente.</p>
<p data-s="2">Ora tengo <b>fisso</b> \(N=16\) e ripeto venti volte. Le stime cadono sopra e sotto, ma <b>in media</b> danno \(100\). Si dice <b>indistorta</b>.</p>
<p data-s="3">Seconda regola, punti <b class="c-errore">rossi</b>: anche questa converge a \(100\), però a \(N\) fissato sta in media <b>troppo in basso</b>. È consistente ma <b>distorta</b>.</p>
<div class="box def" data-s="4"><span class="tag">Due proprietà diverse</span><b>Consistente:</b> \(\ \stima\Theta(x_1,\dots,x_N)\to\teoria{\Theta^*}\) per \(N\to\infty\).<br><b>Indistorta:</b> per ogni \(N\) fissato, \[\E[\stima\Theta(x_1,\dots,x_N)]=\teoria{\Theta^*}.\] La prima parla di infiniti dati, la seconda dei pochi dati che hai davvero.</div>`,
      disegna(P) {
        const g = grafico({ x: [-.15, 4.1], y: [0, 150], in: [1.8, 1.9, 13, 9.9] }).assi({ tx: [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10000']], ty: [0, 25, 50, 75, 100, 125], nx: 'numero di dati N', ny: 'valore della stima', al: P(0) });
        const X = n => Math.log10(n), fis = X(16), p2 = P(2), p3 = P(3);
        g.oriz(100, C.teoria, { al: P(0), w: 2.6 }); testo('Θ* = 100', g.p(3.75, 100), C.teoria, { al: P(0), dy: -20, size: 23 });
        g.curva(x => EB(10 ** x), C.errore, { da: 0, a: 4, fino: p3, w: 2.4 });
        rett(g.X(fis) - .42, g.Y(50), .84, g.Y(134) - g.Y(50), C.ink, { al: p2, pieno: .05, r: .2, w: 1.2, bordo: C.muted }); testo('N = 16, ripetuto', g.p(fis, 134), C.ink, { ui: true, al: p2, size: 18, dy: -14 });
        NN.forEach((n, k) => { if (n === 16 && p2 > .5) return; punto(g.p(X(n), TA[k]), C.stima, { r: 6, al: clamp(14 * P.lin(1) - k) * (1 - .45 * p3) }); });
        NN.forEach((n, k) => { if (n === 16) return; punto(g.p(X(n), TB[k]), C.errore, { r: 6, al: clamp(14 * P.lin(3) - k) }); });
        RA.forEach((v, k) => punto([g.X(fis) - .17, g.Y(v)], C.stima, { r: 4.5, al: clamp(20 * p2 - k) })); RB.forEach((v, k) => punto([g.X(fis) + .17, g.Y(v)], C.errore, { r: 4.5, al: clamp(20 * p3 - k) }));
        testo('distorta: il valore atteso sta sotto', g.p(2.2, EB(160)), C.errore, { ui: true, al: p3, size: 20, dy: 40, dx: 30 });
        testo('indistorta: il valore atteso è sempre 100', g.p(2.55, 122), C.stima, { ui: true, al: p2, size: 20 });
      }
    },

/* 6 */ {
      titolo: 'Efficiente: quattro bersagli',
      html: String.raw`
<p data-s="0">Il centro del bersaglio è il valore da stimare \(\teoria{\Theta^*}\). Ogni freccia è la stima ottenuta da un campione diverso, sempre con lo stesso \(N\).</p>
<p data-s="1"><b>Indistorta.</b> I colpi sono sparsi, ma il loro centro (croce) cade nel centro del bersaglio.</p>
<p data-s="2"><b>Distorta.</b> La mira è spostata: anche facendo la media di molti colpi resto fuori.</p>
<p data-s="3">Sotto ci sono due arcieri con la mano più ferma: la rosata è <b>più stretta</b>. La loro stima è <b>più efficiente</b>.</p>
<div class="box def" data-s="4"><span class="tag">Efficienza</span>\(\Theta\) è <b>più efficiente</b> di \(\Theta'\) se, con gli stessi dati, fluttua di meno: \[\var[\Theta(x_1,\dots,x_N)]&lt;\var[\Theta'(x_1,\dots,x_N)]\] Essere efficiente <b>non</b> vuol dire essere indistorta: guarda il bersaglio in basso a destra.</div>
<p data-s="5"><b>Consistente</b> vuol dire che al crescere di \(N\) la rosata si stringe <b>sul centro</b>. Può farlo anche una stima che a \(N\) fissato è distorta.</p>`,
      disegna(P) {
        const T = [[4.2, 9.75, 0, .95, 1, 'indistorta, poco efficiente'], [11.8, 9.75, 1, .95, 2, 'distorta, poco efficiente'], [4.2, 3.2, 0, .36, 3, 'indistorta, efficiente'], [11.8, 3.2, 1, .36, 3, 'distorta, efficiente']];
        T.forEach(([x, y, d, s, k, nome], i) => {
          const a = P(0), v = P(k), m = 1 - .88 * P(5);
          [2.6, 1.95, 1.3, .65].forEach((r, j) => cerchio([x, y], r, C.linea, { al: a, pieno: j % 2 ? .1 : .28, w: 1.4 })); punto([x, y], C.teoria, { al: a, r: 6 });
          const cx = x + d * .95 * m, cy = y + d * .75 * m;
          FR.forEach((f, j) => punto([cx + f[0] * s * m, cy + f[1] * s * m], C.stima, { r: 4.5, al: clamp(14 * v - j) }));
          for (const q of [-1, 1]) seg([cx - .24, cy - .24 * q], [cx + .24, cy + .24 * q], d ? C.errore : C.ink, { al: v * (1 - P(5)), w: 3.4 });
          testo(nome, [x, y + 3.05], v > .5 ? C.ink : C.muted, { ui: true, al: a * (.35 + .65 * v), size: 19 });
        });
        testo('Θ*', [4.2, 9.75], C.teoria, { al: P(0) * (1 - P(1)), size: 24, dx: 24, dy: -8 });
      }
    },

/* 7 */ {
      titolo: 'La media è la scelta migliore',
      dur: { 1: 2.5, 2: 2.5 },
      html: String.raw`
<p data-s="0">La stima <b>non è unica</b>. Con dieci misure posso usare la media di tutte, oppure, per esempio, la media delle sole misure con <b>indice dispari</b>: \(x_1,x_3,x_5,x_7,x_9\).</p>
<p data-s="1">Media di <b>tutte e dieci</b>, su 1000 campioni: istogramma centrato in \(10.30\) e stretto.</p>
<p data-s="2">Media delle <b>cinque dispari</b>, sugli stessi 1000 campioni: è centrata anche lei, ma è più larga.</p>
<p data-s="3">Sono tutte e due <b>indistorte</b>. Cambia l’efficienza: \[\frac{\sigma_x}{\sqrt{10}}=0.036\unit{s},\qquad\frac{\sigma_x}{\sqrt5}=0.051\unit{s}\] Buttare via metà dei dati costa un fattore \(\sqrt2\).</p>
<div class="box ricorda" data-s="4"><span class="tag">Proprietà della media</span><ul><li>è una variabile casuale;</li><li>è consistente: \(\bar x\to\E[x]\) per \(N\to\infty\);</li><li>è indistorta: \(\E[\bar x]=\E[x]\);</li><li>non è l’unica stima del centro, ma è la <b>più efficiente</b>: \(\var(\bar x)=\sigma^2/N\) è il minimo possibile. Si dimostra con la <i>Maximum Likelihood</i>, l’anno prossimo.</li></ul></div>`,
      disegna(P) {
        const K = campioni(77, 1000, 10), a = P(0), T = [10.1, 10.2, 10.3, 10.4, 10.5], c0 = K[0];
        c0.forEach((x, i) => { const X = 1.7 + i * 1.4, d = i % 2 === 0; rett(X - .6, 11.7, 1.2, .95, C.dato, { al: a, pieno: d ? .5 : .14, r: .14, w: d ? 2 : 1 }); scritta(num(x, 1), [X, 12.17], C.ink, { ui: true, size: 19, al: a, alone: false }); scritta(String(i + 1), [X, 13.05], d ? C.dato : C.muted, { ui: true, size: 16, al: a }); });
        const disegno = (y0, v, dx, col, k, s, nome) => {
          const g = grafico({ x: [10.05, 10.55], y: [0, 12], in: [1.6, y0, 12.8, 3.6] }).assi({ tx: T, ty: false, dx: 1, al: a, nx: y0 < 3 ? 'stima del periodo   [s]' : '' }), m = Math.round(1000 * P.lin(k)), n = Math.round(.52 / dx) + 1;
          if (m) { const c = classi(v.slice(0, m), 10.04, dx, n); g.isto(c.map((_, i) => 10.04 + i * dx), c.map(q => q / (1000 * dx)), dx, col, { al: 1 }); }
          g.vert(MU, C.teoria, { al: a, y: 12, dash: [6, 6] }); testo(nome, g.p(10.46, 9.6), col, { ui: true, al: a, size: 20 });
          const h = pdfN(s, 0, s); freccia(g.p(MU - s, h), g.p(MU + s, h), C.ink, { al: P(3), doppia: true, w: 2.4 }); testo(`larghezza ± ${num(s, 3)}`, g.p(10.46, 7), C.ink, { al: P(3), ui: true, size: 20 });
        };
        disegno(7, K.map(media), .01, C.stima, 1, SIG / Math.sqrt(10), 'media di tutti'); disegno(1.9, K.map(c => media(c.filter((_, i) => i % 2 === 0))), .02, C.stima, 2, SIG / Math.sqrt(5), 'media dei dispari');
      }
    },

/* 8 */ {
      titolo: 'La varianza campionaria',
      html: String.raw`
<p data-s="0">Dopo il centro, la larghezza. Riprendo le cinque misure \(10.3,\ 10.5,\ 10.2,\ 10.5,\ 10.5\unit{s}\), con media \(\stima{\bar x}=10.4\unit{s}\). Quanto sono sparse?</p>
<p data-s="1">La somma degli <b>scarti</b> \(\dato{x_i-\bar x}\) non serve: \(-0.1+0.1-0.2+0.1+0.1=0\). È zero per <b>qualunque</b> campione, perché \(\sum x_i=N\bar x\).</p>
<p data-s="2">Allora li elevo al quadrato. Ogni scarto diventa un quadrato vero e proprio e le aree sono tutte positive: \[\sum(x_i-\bar x)^2=0.08\unit{s^2}\]</p>
<p data-s="3">Divido l’area totale per \(N-1=4\). Il risultato è \(\stima{s^2}=0.02\unit{s^2}\); il lato di quel quadrato è \(\stima{s}=0.14\unit{s}\).</p>
<div class="box def" data-s="4"><span class="tag">Varianza e deviazione standard campionarie</span>\[\stima{s^2}=\frac{\sum_{i=1}^N(x_i-\bar x)^2}{N-1},\qquad \stima{s}=\sqrt{\stima{s^2}}\] \(s^2\) stima la varianza \(\teoria{\sigma^2}\); \(s\) stima \(\teoria{\sigma}\), cioè l’incertezza casuale delle misure.</div>
<p data-s="5">È <b>consistente</b>: per \(N\to\infty\) le frequenze \(n_j/N\) tendono alle probabilità \(p_j\), \(\bar x\to\E[x]\) e \(N/(N-1)\to1\). Resta \(\sum_jp_j(x_j-\E[x])^2=\sigma^2\). Ma con <b>pochi</b> dati, perché proprio \(N-1\) e non \(N\)?</p>`,
      disegna(P) {
        const g = grafico({ x: [10.15, 10.65], y: [0, 1], in: [1.6, 2.3, 13, 9.6] }), a = P(0), u = 2.6, y0 = 2.3; g.assi({ tx: [10.2, 10.3, 10.4, 10.5, 10.6], ty: false, dx: 1, nx: 'periodo   [s]', al: a });
        const Q = [[10.3, 5.2, 1], [10.5, 0, 1], [10.2, 0, 2], [10.5, 2.6, 1], [10.5, 5.2, 1]], xm = g.X(XB); /* valore, quota, lato in unità di 0.1 s */
        Q.forEach(([x, y, l], i) => {
          const L = l * u, X = x < XB ? xm - L : xm; rett(X + .03, y0 + y + .03, L - .06, L * P(2) - .06 * P(2), C.dato, { al: P(2), pieno: .3, r: .04 });
          const yy = y0 + y + L * mix(.5, 0, 0); freccia([xm, yy], [g.X(x), yy], C.dato, { al: P(1) * (1 - .55 * P(2)), w: 2.6 }); punto([g.X(x), yy], C.dato, { al: a, r: 7 });
          testo(num(x - XB, 1), [(xm + g.X(x)) / 2, yy], C.ink, { ui: true, size: 19, al: P(1) * (1 - P(2)), dy: -15 }); testo(num(l * l / 100, 2), [X + L / 2, yy], C.ink, { ui: true, size: 21, al: P(2), dy: -18 });
        });
        g.vert(XB, C.stima, { al: a, y: .93, w: 2.6 }); testo('media 10.4', g.p(XB, .93), C.stima, { ui: true, al: a, size: 21, dy: -14 });
        const l = Math.SQRT2 * u; rett(11.3, y0 + 1.6, l * P(3), l * P(3), C.stima, { al: P(3), pieno: .35, w: 2.4, r: .04 }); testo('s² = 0.02', [11.3 + l / 2, y0 + 1.6 + l / 2], C.ink, { ui: true, al: P(3), size: 23 });
        freccia([11.3, y0 + 1.2], [11.3 + l, y0 + 1.2], C.stima, { al: P(3), doppia: true, w: 2 }); testo('s = 0.14', [11.3 + l / 2, y0 + .65], C.stima, { ui: true, al: P(3), size: 21 });
        testo('area totale 0.08', [13.1, 9.6], C.ink, { ui: true, al: P(3), size: 19 }); testo('divisa per 4', [13.1, 8.8], C.ink, { ui: true, al: P(3), size: 19 });
      }
    },

/* 9 */ {
      titolo: 'Perché N − 1: gli scarti sono troppo piccoli',
      stato: () => ({ c: 10.55 }),
      html: String.raw`
<p data-s="0">Stesse cinque misure. Invece di \(\bar x\) scelgo un punto \(c\) <b>qualsiasi</b> e calcolo la somma dei quadrati degli scarti da \(c\): \[S(c)=\sum_{i=1}^{N}(\dato{x_i}-c)^2\] <b>Trascina il punto \(c\)</b> (o usa il cursore) e cerca il valore più piccolo.</p>
<div class="cursori" data-s="0"><label><span>punto \(c\)</span> <input type="range" data-st="c" min="10.2" max="10.6" step="0.01"><output data-out="c"></output></label></div>
<div class="uscita" data-s="0"><span data-tex="S"></span></div>
<p data-s="1">\(S(c)\) è una <b>parabola</b> e il suo minimo è in \(c=\stima{\bar x}\): la derivata \(-2\sum(x_i-c)\) si annulla quando \(c\) è la media. Qui \(S(\bar x)=0.08\).</p>
<p data-s="2">Gli scarti che <b>vorrei</b> sono quelli dal valore vero \(\teoria{\mu=\E[x]=10.3}\). Danno \(S(\mu)=0.13\), di più.</p>
<div class="box spiega" data-s="3"><span class="tag">In parole semplici</span>\(\bar x\) è il punto più comodo <b>per quei dati</b>: è calcolato proprio da loro. Il valore vero non può fare meglio: \(S(\bar x)\le S(\mu)\) <b>sempre</b>, e sono uguali solo se per caso \(\bar x=\mu\).</div>
<p data-s="4">Quindi \(\sum(x_i-\bar x)^2/N\) è <b>in media troppo piccola</b>. Dividere per \(N-1\) la ingrandisce del fattore giusto: un dato è già stato “speso” per calcolare \(\bar x\).</p>`,
      uscite: st => ({ c: num(st.c, 2), S: String.raw`S(${st.c.toFixed(2)})=${scq(B, st.c).toFixed(4)}\ \mathrm{s^2}` }),
      maniglie(P, st) { const g = grafico({ x: [10.15, 10.65], y: [0, .36], in: [1.8, 5.8, 13, 6.4] }); return [{ p: g.p(st.c, 0), col: C.ink, muovi: w => { st.c = clamp(Math.round(g.inv(w)[0] * 100) / 100, 10.2, 10.6); } }]; },
      disegna(P, st) {
        const g = grafico({ x: [10.15, 10.65], y: [0, .36], in: [1.8, 5.8, 13, 6.4] }).assi({ tx: [10.2, 10.3, 10.4, 10.5, 10.6], ty: [0, .1, .2, .3], dx: 1, ny: 'somma dei quadrati S(c)   [s²]', al: P(0) }), c = st.c, S = x => scq(B, x);
        g.curva(S, C.muted, { da: 10.2, a: 10.6, al: P(0) * (.35 + .65 * P(1)), w: 2.6, dash: P(1) > .5 ? null : [5, 7] });
        g.vert(XB, C.stima, { al: P(1), y: S(XB) }); punto(g.p(XB, S(XB)), C.stima, { al: P(1), r: 8 }); testo('minimo: 0.08', g.p(XB, .04), C.stima, { ui: true, al: P(1), size: 20, align: 'left', dx: 10 });
        g.vert(MU, C.teoria, { al: P(2), y: S(MU) }); punto(g.p(MU, S(MU)), C.teoria, { al: P(2), r: 8 }); testo('da μ: 0.13', g.p(MU, .04), C.teoria, { ui: true, al: P(2), size: 20, align: 'left', dx: 10 });
        seg(g.p(c, 0), g.p(c, S(c)), C.ink, { al: P(0), w: 1.8, dash: [4, 5] }); punto(g.p(c, S(c)), C.ink, { al: P(0), r: 7 }); testo('S(c)', g.p(c, S(c)), C.ink, { al: P(0), size: 23, dx: c > 10.4 ? 34 : -34 });
        /* scarti da c, uno per riga */
        B.forEach((x, i) => { const y = 4.35 - i * .78; seg([1.8, y], [14.8, y], C.linea, { al: P(0) * .7, w: 1 }); seg([g.X(c), y], [g.X(x), y], C.errore, { al: P(0), w: 4 }); punto([g.X(x), y], C.dato, { al: P(0), r: 7 }); });
        seg([g.X(c), 5.1], [g.X(c), .9], C.ink, { al: P(0) * .7, w: 1.6, dash: [4, 5] }); testo('i cinque dati e i loro scarti da c', [3.9, .75], C.muted, { ui: true, al: P(0), size: 17 });
      }
    },

/* 10 */ {
      titolo: 'La simulazione: 1/N contro 1/(N − 1)',
      dur: { 1: 3, 2: 3 }, stato: () => ({ N: 5 }),
      html: String.raw`
<p data-s="0">Verifico con una simulazione. Estraggo tanti campioni di \(N=5\) misure dal pendolo, dove so che \(\teoria{\sigma^2=0.0130\unit{s^2}}\). Per ogni campione calcolo una stima della varianza, poi faccio la <b>media delle stime</b>.</p>
<p data-s="1">Dividendo per \(\errore{N}\) la media si ferma <b>sotto</b> \(\teoria{\sigma^2}\), a circa \(0.0104\). Aggiungere campioni non la fa salire: non è sfortuna, è una distorsione.</p>
<p data-s="2">Dividendo per \(\stima{N-1}\), con gli stessi campioni, la media si assesta <b>su</b> \(\teoria{\sigma^2}\).</p>
<div class="cursori" data-s="3"><label><span>dati \(N\)</span> <input type="range" data-st="N" min="2" max="20" step="1"><output data-out="N"></output></label></div>
<div class="uscita" data-s="3">Media dopo 4000 campioni:<br>con \(1/N\): <b data-out="d"></b> &nbsp; con \(1/(N-1)\): <b data-out="i"></b><br>rapporto previsto \((N-1)/N\): <b data-out="r"></b></div>
<p data-s="3">Cambia \(N\): la linea verde resta al suo posto, quella rossa risale solo quando \(N\) cresce.</p>
<div class="box ricorda" data-s="4"><span class="tag">Quanto si sbaglia dividendo per N</span>La stima vale in media \(\frac{N-1}{N}\,\sigma^2\).<div class="scorri"><table class="dati"><tr><th>\(N\)</th><td>2</td><td>5</td><td>10</td><td>25</td><td>100</td></tr><tr><th>in meno</th><td>50%</td><td>20%</td><td>10%</td><td>4%</td><td>1%</td></tr></table></div></div>`,
      uscite: st => { const q = corsa(st.N), f = q[q.length - 1]; return { N: String(st.N), d: num(f / st.N, 4) + ' s²', i: num(f / (st.N - 1), 4) + ' s²', r: num((st.N - 1) / st.N, 3) }; },
      disegna(P, st) {
        const N = st.N, c = corsa(N), g = grafico({ x: [0, 4000], y: [0, .02], in: [2, 1.9, 12.8, 9.9] }).assi({ tx: [0, 1000, 2000, 3000, 4000], ty: [0, .005, .01, .015, .02], nx: 'numero di campioni', ny: 'media delle stime   [s²]', al: P(0) });
        const L = d => c.map((v, i) => g.p(20 * (i + 1), Math.min(v / d, .0199)));
        g.oriz(VAR, C.teoria, { al: P(0), w: 2.4, dash: [9, 7] }); testo('valore vero σ² = 0.0130', g.p(3150, VAR), C.teoria, { ui: true, al: P(0), size: 20, dy: -24 });
        g.oriz(VAR * (N - 1) / N, C.errore, { al: P(3) * .7, w: 1.6, dash: [4, 6] });
        spezzata(L(N), C.errore, { fino: P.lin(1), w: 3 }); spezzata(L(N - 1), C.stima, { fino: P.lin(2), w: 3 });
        testo('dividendo per N', g.p(3200, VAR * (N - 1) / N), C.errore, { ui: true, al: P(1), size: 20, dy: 26 }); testo('dividendo per N − 1', g.p(1100, VAR), C.stima, { ui: true, al: P(2), size: 20, dy: -34 });
        didascalia(`campioni di N = ${N} misure`, P(0));
      }
    },

/* 11 */ {
      titolo: 'Dimostrazione, prima parte: spezzo lo scarto',
      html: String.raw`
<p data-s="0">Chiamo \(\teoria{\mu=\E[x]}\). Se lo conoscessi non ci sarebbe problema: \(\frac1N\sum(x_i-\mu)^2\) è <b>indistorta</b>, perché ogni termine ha aspettazione \(\teoria{\sigma^2}\): \[\E\Big[\frac1N\sum_i(x_i-\teoria\mu)^2\Big]=\frac{N\sigma^2}{N}=\teoria{\sigma^2}\]</p>
<p data-s="1">Però \(\mu\) non lo so. Allora <b>aggiungo e tolgo</b> \(\stima{\bar x}\) dentro lo scarto: \[x_i-\mu=\dato{(x_i-\bar x)}+\errore{(\bar x-\mu)}\] La freccia grigia diventa rossa più azzurra. Quella rossa è <b>la stessa</b> per tutti i dati.</p>
<p data-s="2">Elevo al quadrato. Tre pezzi per ogni dato: due quadrati e un <b>doppio prodotto</b> \[2\,\errore{(\bar x-\mu)}\,\dato{(x_i-\bar x)}\]</p>
<p data-s="3">Sommo in colonna. Il doppio prodotto fa <b>zero</b>: \(2(\bar x-\mu)\) si porta fuori e resta \(\sum(x_i-\bar x)=0\).</p>
<div class="box def" data-s="4"><span class="tag">Vale per qualunque campione</span>\[\sum_i(x_i-\teoria\mu)^2=\dato{\sum_i(x_i-\bar x)^2}+\errore{N(\bar x-\mu)^2}\] Nell’esempio \(0.13=0.08+0.05\). Il pezzo rosso è proprio quello che <b>perdo</b> usando \(\bar x\) al posto di \(\mu\).</div>`,
      disegna(P) {
        const a = P(0), g = grafico({ x: [10.14, 10.56], y: [0, 1], in: [.6, 1.9, 6.6, 9.4] }).assi({ tx: [10.2, 10.3, 10.4, 10.5], ty: false, dx: 1, al: a }), Y = i => 9.95 - i * 1.4, p1 = P(1), xm = g.X(MU), xb = g.X(XB);
        seg([xm, 1.9], [xm, 11.2], C.teoria, { al: a, w: 2.4 }); testo('μ', [xm, 11.55], C.teoria, { al: a, size: 25 }); seg([xb, 1.9], [xb, 11.2], C.stima, { al: p1, w: 2.4 }); testo('x̄', [xb, 11.6], C.stima, { al: p1, size: 25 });
        B.forEach((x, i) => {
          const y = Y(i), X = g.X(x); freccia([xm, y], [X, y], C.muted, { al: a * (1 - .6 * p1), w: 3 });
          freccia([xm, y - .26], [xb, y - .26], C.errore, { al: p1, w: 3 }); freccia([xb, y - .52], [X, y - .52], C.dato, { al: p1, w: 3 }); punto([X, y], C.dato, { al: a, r: 7 });
        });
        const cx = [8.7, 10.7, 12.6, 14.6], H = [[String.raw`(x_i-\mu)^2`, C.muted], [String.raw`(x_i-\bar x)^2`, C.dato], [String.raw`(\bar x-\mu)^2`, C.errore], [String.raw`\text{doppio pr.}`, C.ink]], al = c => c ? P(2) : a;
        H.forEach(([t, c], j) => formula(t, [cx[j], 11.6], { al: al(j), size: 18, col: c }));
        [9.7, 11.65, 13.6].forEach((x, j) => { for (let i = 0; i < 6; i++) scritta(j ? '+' : '=', [x, i < 5 ? Y(i) - .1 : 2.4], C.muted, { ui: true, size: 18, al: i < 5 ? P(2) : P(3) }); });
        const righe = B.map(x => [(x - MU) ** 2, (x - XB) ** 2, .01, 2 * .1 * (x - XB)]), tot = [0, 1, 2, 3].map(j => somma(righe.map(r => r[j])));
        righe.forEach((r, i) => r.forEach((v, j) => scritta(num(v, 2), [cx[j], Y(i) - .1], j === 3 ? (v < 0 ? C.errore : C.stima) : C.ink, { ui: true, size: 21, al: al(j) })));
        seg([7.9, 3.25], [15.4, 3.25], C.muted, { al: P(3), w: 1.6 }); rett(13.85, 1.95, 1.5, .9, C.stima, { al: P(3), pieno: .2, r: .12 });
        tot.forEach((v, j) => scritta(j === 3 ? '0' : num(v, 2), [cx[j], 2.4], j === 1 ? C.dato : j === 2 ? C.errore : C.ink, { ui: true, size: 24, al: P(3), alone: false }));
        testo('somme', [11.65, 1.2], C.muted, { ui: true, al: P(3), size: 18 });
      }
    },

/* 12 */ {
      titolo: 'Dimostrazione, seconda parte: faccio la media',
      html: String.raw`
<p data-s="0">Divido per \(N\) l’uguaglianza appena trovata e la disegno per 12 campioni di \(N=5\) dati. Ogni colonna è \(\frac1N\sum(x_i-\mu)^2\): la parte <b class="c-dato">azzurra</b> è \(\frac1N\sum(x_i-\bar x)^2\), quella <b class="c-errore">rossa</b> è \((\bar x-\mu)^2\). Ogni campione ha le sue proporzioni, ma il rosso non è mai negativo.</p>
<p data-s="1">Prendo le <b>aspettazioni</b>, cioè le medie su tutti i campioni possibili (questi 12 li ho scelti in modo che la loro media sia già quella giusta). La colonna intera vale \(\teoria{\sigma^2}\): \[\teoria{\sigma^2}=\E\Big[\dato{\frac1N\sum(x_i-\bar x)^2}\Big]+\E\big[\errore{(\bar x-\mu)^2}\big]\]</p>
<p data-s="2">Il pezzo rosso lo conosco: è la definizione di varianza della media, \[\E[\errore{(\bar x-\mu)^2}]=\var(\bar x)=\errore{\frac{\sigma^2}{N}}\] Vale per dati indipendenti; qui \(0.0130/5=0.0026\unit{s^2}\).</p>
<p data-s="3">Lo porto di là: \[\E\Big[\dato{\frac1N\sum(x_i-\bar x)^2}\Big]=\sigma^2-\frac{\sigma^2}{N}=\frac{N-1}{N}\,\sigma^2\] Con \(1/N\) la stima è <b>distorta per difetto</b>.</p>
<p data-s="4">Moltiplico per la costante \(N/(N-1)\): la colonna azzurra si allunga fino a \(\sigma^2\). \[\E[\stima{s^2}]=\E\Big[\frac{\sum(x_i-\bar x)^2}{N-1}\Big]=\teoria{\sigma^2}\] Fine: \(s^2\) è <b>indistorta</b>.</p>
<div class="box ricorda" data-s="5"><span class="tag">La dimostrazione in tre mosse</span>1. Aggiungi e togli \(\bar x\). 2. Il doppio prodotto è zero. 3. L’altro pezzo è \(\var(\bar x)=\sigma^2/N\), ed è quello che manca. Non ho mai usato la forma della distribuzione: vale per qualunque popolazione con varianza finita.</div>`,
      disegna(P) {
        const K = campioni(67, 12, 5), a = P(0), g = grafico({ x: [0, 17.6], y: [0, .0235], in: [2, 1.9, 13, 9.7] }).assi({ tx: K.map((_, i) => [i + 1, String(i + 1)]), ty: [0, .005, .01, .015, .02], nx: '', ny: 'contributi alla varianza   [s²]', al: a });
        scritta('campione', g.p(6.5, 0), C.ink, { ui: true, size: 18, al: a, dy: 56 });
        const col = (x, w, b, r, al, pb = .55) => { rett(g.X(x - w / 2), g.Y(0), g.X(w) - g.X(0), g.Y(b) - g.Y(0), C.dato, { al, pieno: pb, w: 1.4 }); if (r > 1e-6) rett(g.X(x - w / 2), g.Y(b), g.X(w) - g.X(0), g.Y(r) - g.Y(0), C.errore, { al, pieno: .55, w: 1.4 }); };
        K.forEach((c, i) => { const m = media(c), v = clamp(12 * P(0) - i); col(i + 1, .72, scq(c, m) / 5, (m - MU) ** 2, v * (1 - .55 * P(1))); });
        const p4 = P(4); g.oriz(VAR, C.teoria, { al: P(1), dash: [8, 6], w: 2.2 }); testo('σ² = 0.0130', g.p(15.3, VAR), C.teoria, { ui: true, al: P(1), size: 20, dy: -18 });
        col(15.3, 2.1, mix(.0104, VAR, p4), .0026 * (1 - p4), P(1), .65); scritta(p4 > .5 ? 'valore atteso di s²' : 'valore atteso', g.p(15.3, 0), C.ink, { ui: true, size: 18, al: P(1), dy: 24 });
        testo('0.0026', g.p(15.3, .0117), C.ink, { ui: true, al: P(2) * (1 - p4), size: 20 }); testo(p4 > .5 ? '0.0130' : '0.0104', g.p(15.3, .0052), C.ink, { ui: true, al: P(3), size: 23 });
        testo(p4 > .5 ? '× 5/4' : '4/5 di σ²', g.p(15.3, .0052), C.ink, { ui: true, al: P(3), size: 19, dy: 30 });
      }
    },

/* 13 */ {
      titolo: 'Efficienza di s² e scelta standard',
      dur: { 0: 2, 1: 2 },
      html: String.raw`
<p data-s="0">Rimetto a confronto le due stime su 4000 campioni di \(\dato{N=10}\). Con \(\errore{1/N}\) l’istogramma è centrato in \(0.0117\unit{s^2}\), cioè il 10% sotto \(\teoria{\sigma^2}\).</p>
<p data-s="1">Con \(\stima{1/(N-1)}\) è centrato giusto, in \(0.0130\unit{s^2}\). Però guarda le larghezze.</p>
<p data-s="2">La stima indistorta <b>fluttua di più</b>: \[\var(\stima{s^2})=\Big(\frac{N}{N-1}\Big)^2\var\Big(\errore{\frac{\sum(x_i-\bar x)^2}{N}}\Big)\] Qui il fattore è \(1.23\): le varianze sono \(2.39\cdot10^{-5}\) e \(1.93\cdot10^{-5}\unit{s^4}\).</p>
<div class="box spiega" data-s="3"><span class="tag">Perché fluttua di meno</span>Quella con \(1/N\) è <b>la stessa variabile</b> moltiplicata per \((N-1)/N\), un numero minore di 1. Fluttua di meno solo perché è più piccola, e fluttua attorno al valore sbagliato.</div>
<div class="scorri" data-s="4"><table class="dati"><tr><th>che cosa chiedo</th><th>divido per</th></tr><tr><td>non distorsione</td><td>\(N-1\)</td></tr><tr><td>efficienza (dati gaussiani)</td><td>\(N\)</td></tr><tr><td><b>scelta standard</b></td><td>\(\boldsymbol{N-1}\)</td></tr></table></div>
<p class="small" data-s="4">Che \(1/N\) sia la più efficiente viene dalla Maximum Likelihood: per ora si accetta. Se la popolazione è <b>finita</b> e la conosci tutta, non devi stimare nulla: usi \(\E[x]\) e dividi per \(N\).</p>`,
      disegna(P) {
        const K = campioni(110, 4000, 10), Q = K.map(c => scq(c, media(c))), a = P(0), dx = .002;
        const pan = (y0, d, col, k, m, s, nome) => {
          const g = grafico({ x: [0, .034], y: [0, 740], in: [1.6, y0, 13, 4.1] }).assi({ tx: [0, .005, .01, .015, .02, .025, .03], ty: false, al: a, nx: y0 < 3 ? 'stima della varianza   [s²]' : '' });
          const c = Array(17).fill(0); Q.slice(0, Math.round(4000 * P.lin(k))).forEach(q => { const j = Math.floor(q / d / dx + 1e-6); if (j < 17) c[j]++; });
          g.isto(c.map((_, i) => (i + .5) * dx), c, dx, col, { al: 1 }); g.vert(VAR, C.teoria, { al: a, y: 740, dash: [6, 6] }); g.vert(m, C.ink, { al: P(k), y: 690, w: 2.4 });
          testo(nome, g.p(.0275, 620), col, { ui: true, al: a, size: 20 }); testo(`centro ${num(m, 4)}`, g.p(.0275, 455), C.ink, { ui: true, al: P(k), size: 19 });
          freccia(g.p(m - s, 250), g.p(m + s, 250), C.ink, { al: P(2), doppia: true, w: 2.6 }); testo(`larghezza ± ${num(s, 4)}`, g.p(.0275, 290), C.ink, { ui: true, al: P(2), size: 19 });
          return g;
        };
        const g = pan(7.8, 10, C.errore, 0, .0117, .0043958, 'dividendo per N'); pan(2, 9, C.stima, 1, .0130, .0048842, 'dividendo per N − 1');
        testo('σ²', g.p(VAR, 740), C.teoria, { al: a, size: 24, dy: -14 });
      }
    },

/* 14 */ {
      titolo: 'Singolo dato o media? Due campane',
      stato: () => ({ N: 10 }),
      html: String.raw`
<p data-s="0">Questa è la distinzione che al parziale serve sempre. La campana <b class="c-dato">azzurra</b> è una <b>singola misura</b>: ogni volta che ne faccio una sbaglio tipicamente di \(\dato{s_x}\).</p>
<p data-s="1">La campana <b class="c-stima">verde</b> è la <b>media di \(N\) misure</b>. È centrata nello stesso punto, ma è più stretta di un fattore \(\sqrt N\).</p>
<div class="cursori" data-s="1"><label><span>dati \(N\)</span> <input type="range" data-st="N" min="1" max="100" step="1"><output data-out="N"></output></label></div>
<div class="uscita" data-s="1"><span data-tex="v"></span></div>
<div class="box def" data-s="2"><span class="tag">Incertezza della media</span>Per dati indipendenti \(\sigma_{\bar x}^2=\sigma_x^2/N\). Metto la stima al posto di \(\sigma_x\): \[\stima{s_{\bar x}}=\frac{\dato{s_x}}{\sqrt N}=\sqrt{\frac{\sum(x_i-\bar x)^2}{N(N-1)}}\]</div>
<div class="scorri" data-s="3"><table class="dati"><tr><th></th><th>\(\dato{s_x}\)</th><th>\(\stima{s_{\bar x}}\)</th></tr><tr><td>di chi è</td><td>di <b>una</b> misura</td><td>della <b>miglior stima</b></td></tr><tr><td>se \(N\) cresce</td><td>resta circa uguale</td><td>scende come \(1/\sqrt N\)</td></tr><tr><td>dipende da</td><td>strumento e metodo</td><td>anche da quanti dati ho</td></tr></table></div>
<div class="box esame" data-s="4"><span class="tag">Al parziale</span>“Quale incertezza avrebbe <b>una sola misura</b> fatta con lo stesso strumento?” → \(s_x\). “Riporta la <b>miglior stima</b>”, propagazioni e confronti di compatibilità → \(\bar x\pm s_{\bar x}\).</div>`,
      uscite: st => ({ N: String(st.N), v: String.raw`s_x=0.114\ \mathrm{s},\qquad s_{\bar x}=\frac{0.114}{\sqrt{${st.N}}}=${(SIG / Math.sqrt(st.N)).toFixed(3)}\ \mathrm{s}` }),
      disegna(P, st) {
        const a = P(0), N = mix(1, st.N, P(1)), s = SIG / Math.sqrt(N), g = grafico({ x: [9.9, 10.7], y: [0, 1.15], in: [1.3, 2, 13.4, 9.7] }).assi({ tx: [10, 10.1, 10.2, 10.3, 10.4, 10.5, 10.6], ty: false, nx: 'periodo   [s]', al: a });
        const f = x => .78 * camp(x, MU, SIG), h = x => camp(x, MU, s);
        g.area(f, 9.9, 10.7, C.dato, { al: a, pieno: .28 }); g.curva(f, C.dato, { al: a, w: 3.2 }); g.area(h, 9.9, 10.7, C.stima, { al: P(1), pieno: .4, n: 500 }); g.curva(h, C.stima, { al: P(1), w: 3.2, n: 700 });
        g.vert(MU, C.teoria, { al: a, y: 1.06, dash: [6, 6], w: 1.8 });
        const y1 = .78 * Math.exp(-.5); freccia(g.p(MU, y1), g.p(MU + SIG, y1), C.ink, { al: a, doppia: true, w: 2.4 }); testo('sₓ = 0.114', g.p(MU + SIG, y1), C.dato, { al: a, align: 'left', dx: 14, size: 24 });
        const y2 = Math.exp(-.5) + .28; seg(g.p(MU + s, 0), g.p(MU + s, y2), C.stima, { al: P(1), w: 1.4, dash: [4, 5] }); seg(g.p(MU - s, 0), g.p(MU - s, y2), C.stima, { al: P(1), w: 1.4, dash: [4, 5] });
        testo(`media: ± ${num(s, 3)}`, g.p(MU + s, y2), C.stima, { al: P(1), ui: true, size: 21, align: 'left', dx: 12 });
        testo('una singola misura', g.p(10.02, .3), C.dato, { ui: true, al: a, size: 20 });
        didascalia('altezze riscalate: conta la larghezza', a);
      }
    },

/* 15 */ {
      titolo: 'Raccolgo altri dati: che cosa migliora',
      dur: { 1: 3, 2: 3 }, stato: () => ({ s: 90 }),
      html: String.raw`
<p data-s="0">Continuo a misurare lo stesso pendolo e, a ogni nuova misura, ricalcolo \(\dato{s_x}\) e \(\stima{s_{\bar x}}\). La riga ocra è il valore della popolazione, \(\teoria{\sigma=0.114\unit{s}}\).</p>
<p data-s="1">\(\dato{s_x}\) all’inizio oscilla, poi si <b>assesta</b> su \(\teoria{\sigma}\). Non tende a zero: lo strumento è sempre quello.</p>
<p data-s="2">\(\stima{s_{\bar x}}=s_x/\sqrt N\) invece <b>scende</b>, veloce all’inizio e poi sempre più piano.</p>
<div class="box ricorda" data-s="3"><span class="tag">Quanto costa migliorare</span>Per dimezzare \(s_{\bar x}\) servono <b>4 volte</b> i dati; per dividerlo per 10 ne servono <b>100 volte</b> tanti.</div>
<p data-s="4">Ecco altri nove campioni. Con pochi dati le curve azzurre sono sparpagliate: anche \(s_x\) <b>è una stima</b> e ha la sua incertezza. Per dati gaussiani quella relativa è circa \[\frac{1}{\sqrt{2(N-1)}}\] cioè 35% con \(N=5\) e 10% con \(N=50\). La formula si dimostra nella seconda parte del corso.</p>
<div class="bottoni" data-s="4"><button class="btn sm" data-az="altri">Altri dieci campioni</button></div>
<div class="box att" data-s="5"><span class="tag">Conseguenza pratica</span>Scrivi l’incertezza con <b>una</b> cifra significativa. La seconda ha senso solo se \(s\) viene da almeno una cinquantina di dati, oppure se la prima cifra è 1.</div>`,
      azioni: { altri: st => { st.s += 10; } },
      disegna(P, st) {
        const g = grafico({ x: [0, 100], y: [0, .24], in: [2, 1.9, 12.9, 9.9] }).assi({ tx: [0, 20, 40, 60, 80, 100], ty: [0, .05, .1, .15, .2], nx: 'numero di misure N', ny: 'incertezza   [s]', al: P(0) });
        const L = (v, q) => v.map((s, i) => g.p(i + 2, Math.min(.238, q ? s / Math.sqrt(i + 2) : s)));
        if (P(4) > 0) { const f = (n, k) => SIG * (1 + k / Math.sqrt(2 * (n - 1))), R = Array.from({ length: 97 }, (_, i) => i + 4); poligono([...R.map(n => g.p(n, f(n, 1))), ...R.reverse().map(n => g.p(n, f(n, -1)))], C.teoria, { al: P(4), pieno: .2, bordo: false }); }
        for (let i = 1; i < 10; i++) spezzata(L(cresce(st.s + i)), C.dato, { fino: P(4), al: .5, w: 1.6 });
        g.oriz(SIG, C.teoria, { al: P(0), w: 2.2, dash: [9, 7] }); testo('σ = 0.114', g.p(94, SIG), C.teoria, { al: P(0), size: 23, dy: -50 });
        const v = cresce(st.s); spezzata(L(v), C.dato, { fino: P.lin(1), w: 3.2 }); spezzata(L(v, 1), C.stima, { fino: P.lin(2), w: 3.2 });
        testo('singola misura: si assesta', g.p(56, .155), C.dato, { ui: true, al: P(1), size: 20, dy: P(4) > .5 ? -26 : 0 }); testo('media: scende sempre più piano', g.p(62, .045), C.stima, { ui: true, al: P(2), size: 20 });
        const y = n => SIG / Math.sqrt(n), p3 = P(3) * (1 - P(4)); [[20, '20 dati: 0.025'], [80, '80 dati: 0.013']].forEach(([n, t]) => { punto(g.p(n, y(n)), C.ink, { al: p3, r: 7 }); testo(t, g.p(n, y(n)), C.ink, { ui: true, al: p3, size: 19, dy: -22, dx: n < 50 ? 46 : 0 }); });
      }
    },

/* 16 */ {
      titolo: 'Con due grandezze: covarianza e r',
      html: String.raw`
<p data-s="0">Una forza tira una molla e un cavo in serie. In 7 prove misuro l’allungamento della molla \(\dato{x}\) (mm) e quello del cavo \(\due{y}\) (µm). Le stesse idee valgono per le <b>coppie</b> di dati.</p>
<p data-s="1">Traccio le due medie. Ogni punto forma con esse un rettangolo di area \((x_i-\bar x)(y_i-\bar y)\): <b class="c-stima">positiva</b> se i due scarti hanno lo stesso segno, <b class="c-errore">negativa</b> altrimenti. Qui vincono le positive.</p>
<div class="box def" data-s="2"><span class="tag">Covarianza campionaria</span>\[\stima{\cov_c}(x,y)=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{N-1}\] Anche qui \(N-1\), per la stessa ragione: è consistente e indistorta. Per i conti: \[\stima{\cov_c}=\frac{\sum x_iy_i-N\bar x\bar y}{N-1}\] Qui vale \(2.9\unit{mm\,\mu m}\).</div>
<div class="box def" data-s="3"><span class="tag">Coefficiente di correlazione stimato</span>\[\stima r=\frac{\cov_c(x,y)}{s_x\,s_y}=\frac{2.91}{0.515\cdot6.48}=0.87\] Gli \(N-1\) si semplificano. Vicino a \(+1\): forte correlazione lineare positiva.</div>
<p class="small" data-s="4">Significato, casi limite e uso nella varianza di una somma sono nell’episodio 5. Con soli 7 punti, dire quanto è sicura la correlazione richiede un test, nella seconda parte del corso.</p>`,
      disegna(P) {
        const g = grafico({ x: [9.2, 10.9], y: [66, 92], in: [2, 2, 12.8, 9.8] }), a = P(0), y0 = 2;
        for (const t of [70, 75, 80, 85, 90]) { seg([2, g.Y(t)], [14.8, g.Y(t)], C.muted, { w: 1, al: .16 * a }); scritta(String(t), [1.82, g.Y(t)], C.muted, { ui: true, size: 17, al: a, align: 'right' }); }
        seg([2, y0], [14.8, y0], C.muted, { w: 1.4, al: .8 * a }); seg([2, y0], [2, 11.8], C.muted, { w: 1.4, al: .5 * a });
        for (const t of [9.4, 9.6, 9.8, 10, 10.2, 10.4, 10.6, 10.8]) { seg([g.X(t), y0], [g.X(t), y0 - .14], C.muted, { w: 1.3, al: .8 * a }); scritta(num(t, 1), [g.X(t), y0 - .48], C.muted, { ui: true, size: 17, al: a }); }
        scritta('molla x   [mm]', [14.8, .92], C.dato, { ui: true, size: 18, al: a, align: 'right' }); scritta('cavo y   [µm]', [1.9, 12.22], C.due, { ui: true, size: 18, al: a, align: 'left' });
        const X0 = g.X(MXM), Y0 = g.Y(MYM), p1 = P(1);
        MX.forEach((x, i) => { const X = g.X(x), Y = g.Y(MY[i]), pos = (x - MXM) * (MY[i] - MYM) > 0; rett(Math.min(X, X0), Math.min(Y, Y0), Math.abs(X - X0), Math.abs(Y - Y0), pos ? C.stima : C.errore, { al: p1, pieno: .2, w: 1.3 }); });
        seg([X0, 2], [X0, 11.8], C.ink, { al: p1, w: 1.6, dash: [6, 6] }); seg([2, Y0], [14.8, Y0], C.ink, { al: p1, w: 1.6, dash: [6, 6] });
        testo('media 9.97', [X0, 11.8], C.ink, { ui: true, al: p1, size: 18, dy: -13 }); testo('media 80.1', [13.8, Y0], C.ink, { ui: true, al: p1, size: 18, dy: 16 });
        MX.forEach((x, i) => punto(g.p(x, MY[i]), C.dato, { al: a, r: 8 }));
        testo('+', [(g.X(10.6) + X0) / 2, g.Y(84)], C.stima, { ui: true, al: p1, size: 34 }); testo('+', [(g.X(9.4) + X0) / 2, g.Y(75.5)], C.stima, { ui: true, al: p1, size: 34 }); testo('−', [g.X(9.78), g.Y(82.9)], C.errore, { ui: true, al: p1, size: 30 });
        testo('covarianza = 2.9 mm µm', g.p(10.45, 75.5), C.ink, { ui: true, al: P(2), size: 21 }); testo('r = 0.87', g.p(10.45, 71.5), C.ink, { ui: true, al: P(3), size: 32 });
      }
    },

/* 17 */ {
      titolo: 'Esercizio 1: un istogramma piccolo',
      html: String.raw`
<p data-s="0">Classi di larghezza 1 con centri \(-1,0,1,2,3\) e frequenze \(1,2,3,4,2\). Trova media, mediana, moda e le due incertezze. Il valore di una classe è il suo <b>centro</b>.</p>
<p data-s="1"><b>Media.</b> Colonna \(n_jx_j\), poi le somme: \[\stima{\bar x}=\frac{\sum n_jx_j}{N}=\frac{16}{12}=1.33\]</p>
<p data-s="2"><b>Moda:</b> \(2\), la classe con più dati (4). <b>Mediana:</b> \(N=12\) è pari, quindi guardo il 6° e il 7° dato. La cumulata arriva a 6 proprio in \(x=1\), il 7° dato è in \(x=2\): mediana \(=1.5\).</p>
<div class="box spiega" data-s="3"><span class="tag">Formula comoda per s</span>Sviluppando il quadrato, \(\sum(x_i-\bar x)^2=\sum x_i^2-N\bar x^2\). Con le frequenze: \[\stima{s_x}=\sqrt{\frac{\sum n_jx_j^2-N\bar x^2}{N-1}}\]</div>
<p data-s="4"><b>Singolo dato.</b> \[\stima{s_x^2}=\frac{38-12\cdot1.333^2}{11}=1.52,\quad \stima{s_x}=1.23\]</p>
<p data-s="5"><b>Media.</b> \[\stima{s_{\bar x}}=\frac{1.23}{\sqrt{12}}=0.36\] Con una cifra sull’incertezza: \(x=1.3\pm0.4\).</p>`,
      disegna(P) {
        const c = cum(N1), a = P(0), vis = [a, a, P(2), P(1), P(3)], R = [['x', 'n', 'cumulata', 'n · x', 'n · x²'], ...X1.map((x, i) => [num(x, 0), String(N1[i]), String(c[i]), num(N1[i] * x, 0), String(N1[i] * x * x)]), ['somma', '12', '', '16', '38']];
        tabella({ x: 2.2, y: 13.3, cw: [2.3, 2.1, 2.6, 2.3, 2.3], rh: .77, righe: R, size: 21, vis: (r, k) => r === 6 && k < 2 ? P(1) : vis[k], col: (r, k) => r === 0 ? C.muted : r === 6 ? C.stima : k < 2 ? C.dato : C.ink, evid: (r, k) => P(2) > .5 && P(3) < .5 && ((k === 2 && (r === 3 || r === 4)) || (k === 1 && r === 4)) ? C.dato : r === 6 && ((k === 3 && P(1) > .5) || (k === 4 && P(3) > .5)) ? C.stima : null });
        const g = grafico({ x: [-2, 4], y: [0, 5.6], in: [2.4, 1.6, 11.2, 5.3] }).assi({ tx: X1, ty: [0, 2, 4], nx: 'x', al: a }); g.isto(X1, N1, 1, C.dato, { cresci: a });
        g.vert(M1, C.stima, { al: P(1), y: 4.6, w: 2.8 }); testo('media 1.33', g.p(M1, 4.6), C.stima, { ui: true, al: P(1), size: 19, align: 'right', dx: P(5) > .5 ? -40 : -7, dy: -2 });
        const b = P(2) * (1 - P(4)); g.vert(1.5, C.ink, { al: b, y: 5.1, w: 2.2, dash: [5, 5] }); testo('mediana 1.5', g.p(1.5, 5.1), C.ink, { ui: true, al: b, size: 19, align: 'left', dx: 7, dy: -4 }); testo('moda 2', g.p(2, 4), C.dato, { ui: true, al: b, size: 19, dy: -11, dx: 40 });
        freccia(g.p(M1, 2.55), g.p(M1 + S1, 2.55), C.ink, { al: P(4), doppia: true, w: 2.6 }); testo('sₓ = 1.23', g.p(M1 + S1, 2.55), C.ink, { al: P(4), size: 23, align: 'left', dx: 12 });
        rett(g.X(M1 - .355), g.Y(0), g.X(.71) - g.X(0), g.Y(4.6) - g.Y(0), C.stima, { al: P(5), pieno: .35, bordo: false }); testo('± 0.36', g.p(M1 + .355, 4.4), C.stima, { ui: true, al: P(5), size: 20, align: 'left', dx: 8 });
      }
    },

/* 18 */ {
      titolo: 'Esercizio 2: nove classi, con la tabella',
      html: String.raw`
<p data-s="0">Ora l’istogramma a 9 classi: centri \(15,25,\dots,95\) e frequenze \(1,1,2,3,4,6,7,3,1\). Lavora per colonne: è il modo più sicuro per non perdere pezzi.</p>
<p data-s="1"><b>Conta:</b> \(N=28\). <b>Media:</b> \[\stima{\bar x}=\frac{1730}{28}=61.8\]</p>
<p data-s="2"><b>Moda</b> \(75\). <b>Mediana:</b> il 14° e il 15° dato cadono entrambi nella classe di centro \(65\), perché la cumulata passa da 11 a 17. Quindi mediana \(=65\).</p>
<p data-s="3"><b>Scarti:</b> calcolo \(x_j-\bar x\) e riempio l’ultima colonna. Ogni scarto al quadrato è <b>moltiplicato per la sua frequenza</b>. \[\stima{s_x}=\sqrt{\frac{10010.7}{27}}=\sqrt{370.8}=19.3\]</p>
<p data-s="4"><b>Incertezza della media:</b> \[\stima{s_{\bar x}}=\frac{19.26}{\sqrt{28}}=3.6\] La miglior stima è \(61.8\pm3.6\), cioè \(62\pm4\) con una cifra. Una singola misura avrebbe incertezza \(19\).</p>
<div class="box att" data-s="5"><span class="tag">Tre errori tipici</span><ul><li>Dimenticare le frequenze \(n_j\): qui verrebbe \(28.3\) invece di \(19.3\).</li><li>Usare il numero di <b>classi</b> (9) al posto di \(N=28\).</li><li>Arrotondare \(\bar x\) a metà conto: tieni tutte le cifre fino alla fine.</li></ul></div>`,
      disegna(P) {
        const c = cum(N2), a = P(0), q = X2.map((x, i) => N2[i] * (x - M2) ** 2), vis = [a, a, P(2), P(1), P(3), P(3)];
        const R = [['x', 'n', 'cumulata', 'n · x', 'scarto', 'n · scarto²'], ...X2.map((x, i) => [String(x), String(N2[i]), String(c[i]), String(N2[i] * x), num(x - M2, 1), num(q[i], 1)]), ['somma', '28', '', '1730', '', num(somma(q), 1)]];
        tabella({ x: 1, y: 13.4, cw: [1.9, 1.7, 2.5, 2.2, 2.4, 3.3], rh: .67, righe: R, size: 19, vis: (r, k) => r === 10 && k < 2 ? P(1) : vis[k], col: (r, k) => r === 0 ? C.muted : r === 10 ? C.stima : k < 2 ? C.dato : C.ink, evid: (r, k) => P(2) > .5 && P(3) < .5 && ((k === 2 && (r === 5 || r === 6)) || (k === 1 && r === 7)) ? C.dato : r === 10 && ((k === 3 && P(1) > .5) || (k === 5 && P(3) > .5)) ? C.stima : null });
        const g = grafico({ x: [5, 105], y: [0, 8.4], in: [1.8, 1.5, 12.8, 3.7] }).assi({ tx: X2, ty: [0, 4, 8], al: a }); g.isto(X2, N2, 10, C.dato, { cresci: a });
        rett(g.X(M2 - 3.64), g.Y(0), g.X(7.28) - g.X(0), g.Y(8.2) - g.Y(0), C.stima, { al: P(4), pieno: .4, bordo: false });
        g.vert(M2, C.stima, { al: P(1), y: 8.2, w: 2.8 }); testo(P(4) > .5 ? 'media 61.8 ± 3.6' : 'media 61.8', g.p(M2, 7.9), C.stima, { ui: true, al: P(1), size: 19, align: 'right', dx: P(4) > .5 ? -26 : -8 });
        const b = P(2) * (1 - P(3)); g.vert(65, C.ink, { al: b, y: 7, w: 2.2, dash: [5, 5] }); testo('mediana 65, moda 75', g.p(80.5, 7.9), C.ink, { ui: true, al: b, size: 18, align: 'left' });
        freccia(g.p(M2, 2), g.p(M2 + S2, 2), C.ink, { al: P(3), doppia: true, w: 2.6 }); testo('sₓ = 19.3', g.p(M2 + S2, 4.6), C.ink, { al: P(3), size: 22, align: 'left', dx: 16 });
      }
    },

/* 19 */ {
      titolo: 'Domanda d’esame: N = 25 e il sistematico',
      stato: () => ({ N: 25 }),
      html: String.raw`
<p data-s="0">Prima prova del 2026, domanda facoltativa. Con \(\dato{N=25}\) misure, quanto è più piccola l’incertezza della media rispetto a quella della singola misura?</p>
<p data-s="1">\[\frac{s_x}{s_{\bar x}}=\sqrt N=\sqrt{25}=5\] <b>Cinque volte</b>, non venticinque: nella barra lunga ce ne stanno cinque corte.</p>
<p data-s="2">E se aumento ancora \(N\), arrivo dove voglio? No. Metti che il cronometro parta sempre in anticipo e aggiunga \(\errore{+0.15\unit{s}}\) a ogni misura. Muovi \(N\): la campana si stringe, ma <b>attorno al valore sbagliato</b>.</p>
<div class="cursori" data-s="2"><label><span>dati \(N\)</span> <input type="range" data-st="N" min="1" max="400" step="1"><output data-out="N"></output></label></div>
<div class="uscita" data-s="2"><span data-tex="v"></span></div>
<div class="box esame" data-s="3"><span class="tag">Come rispondere</span>“Aumentare \(N\) riduce solo l’incertezza <b>casuale</b> della media, come \(1/\sqrt N\). Le incertezze <b>sistematiche</b> (taratura, errore di zero, risoluzione dello strumento, definizione del misurando) sono uguali in tutte le misure e non scendono con \(N\).”</div>
<p data-s="4">Quindi, quando \(s_{\bar x}\) è già molto più piccola del sistematico, altre misure non servono. Conviene <b>tarare meglio</b> lo strumento o cambiare metodo.</p>`,
      uscite: st => ({ N: String(st.N), v: String.raw`s_{\bar x}=\frac{0.114}{\sqrt{${st.N}}}=${(SIG / Math.sqrt(st.N)).toFixed(3)}\ \mathrm{s},\qquad \text{sistematico}=0.150\ \mathrm{s}` }),
      disegna(P, st) {
        const a = P(0), L = 9, x0 = 4.6, y = 12.4;
        rett(x0, y - .3, L, .6, C.dato, { al: a, pieno: .5, r: .06 }); scritta('singola misura', [x0 - .3, y], C.dato, { ui: true, size: 19, al: a, align: 'right' }); scritta('sₓ', [x0 + L + .5, y], C.dato, { size: 26, al: a });
        for (let i = 0; i < 5; i++) rett(x0 + i * L / 5 + .04, y - 1.5, L / 5 - .08, .6, C.stima, { al: i ? P(1) * .75 : a, pieno: i ? .14 : .55, r: .06, w: i ? 1.2 : 2 });
        scritta('media di 25', [x0 - .3, y - 1.2], C.stima, { ui: true, size: 19, al: a, align: 'right' }); testo('5 volte', [x0 + L + .9, y - 1.2], C.ink, { ui: true, size: 21, al: P(1) });
        const p2 = P(2), m = 10.45, s = SIG / Math.sqrt(st.N), g = grafico({ x: [10, 10.8], y: [0, 1.15], in: [1.3, 1.9, 13.4, 7] }); g.assi({ tx: [10, 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8], ty: false, dx: 1, nx: 'periodo   [s]', al: a });
        const mm = mix(MU, m, p2), sf = x => .7 * camp(x, mm, SIG), h = x => camp(x, mm, s);
        g.area(sf, 10, 10.8, C.dato, { al: a, pieno: .2 }); g.curva(sf, C.dato, { al: a, w: 2.6 }); g.area(h, 10, 10.8, C.stima, { al: a, pieno: .4, n: 600 }); g.curva(h, C.stima, { al: a, w: 3, n: 900 });
        g.vert(MU, C.teoria, { al: a, y: 1.08, w: 2.4 }); testo('valore vero', g.p(MU, 1.08), C.teoria, { ui: true, al: a, size: 19, dy: -13, dx: -30 });
        freccia(g.p(MU, .86), g.p(mm, .86), C.errore, { al: p2, w: 3 }); testo('sistematico', g.p(MU, .86), C.errore, { ui: true, al: p2, size: 19, align: 'right', dx: -10 });
        testo(`media di ${st.N}: ± ${num(s, 3)}`, g.p(mm, .95), C.stima, { ui: true, al: a, size: 19, align: 'left', dx: 60 });
      }
    },

/* 20 */ {
      titolo: 'Mettiti alla prova',
      html: String.raw`
<p data-s="0">Rispondi, poi vai avanti per la spiegazione.</p>
<div class="domanda" data-s="0"><p><b>1.</b> Hai \(N=4\) misure e dividi la somma dei quadrati per \(4\) invece che per \(3\). In media di quanto sottostimi la <b>varianza</b>?</p>
<button data-r="no">4%</button><button data-r="si">25%</button><button data-r="no">33%</button></div>
<p data-s="1">La stima vale in media \(\frac{N-1}{N}\sigma^2=\frac34\sigma^2\): manca <b>un quarto</b>, cioè proprio \(\var(\bar x)=\sigma^2/4\).</p>
<div class="domanda" data-s="1"><p><b>2.</b> Passi da 10 a 40 misure con lo stesso strumento. Che cosa succede?</p>
<button data-r="no">\(s_x\) e \(s_{\bar x}\) si dimezzano</button><button data-r="si">\(s_x\) resta circa uguale, \(s_{\bar x}\) si dimezza</button><button data-r="no">\(s_{\bar x}\) diventa un quarto</button></div>
<p data-s="2">\(s_x\) descrive lo strumento. Il fattore sulla media è \(\sqrt{40/10}=2\): da \(0.036\) a \(0.018\unit{s}\) per il nostro pendolo.</p>
<div class="domanda" data-s="2"><p><b>3.</b> Con \(N=9\) misure trovi \(\sum(x_i-\bar x)^2=0.72\unit{mm^2}\). Quale incertezza scrivi accanto alla miglior stima?</p>
<button data-r="no">0.30 mm</button><button data-r="si">0.10 mm</button><button data-r="no">0.08 mm</button></div>
<p data-s="3">\(s_x=\sqrt{0.72/8}=0.30\unit{mm}\) è di una singola misura. Per la media \(s_{\bar x}=0.30/\sqrt9=\) <b>0.10 mm</b>.</p>
<div class="domanda" data-s="3"><p><b>4.</b> Una bilancia non tarata segna sempre \(2\unit{g}\) in più. Mille pesate della stessa massa risolvono il problema?</p>
<button data-r="no">Sì, la media tende al valore vero</button><button data-r="si">No, la media tende a un valore sbagliato</button></div>
<p data-s="4">La media tende a \(\E[x]\), che qui <b>non</b> è il valore vero ma \(2\unit{g}\) più in là. Serve la taratura, non altri dati.</p>
<div class="box ricorda" data-s="5"><span class="tag">In tre righe</span>Una stima è una variabile casuale: la vorrei consistente, indistorta, efficiente. Si divide per \(N-1\) perché \(\bar x\) sta troppo vicina ai suoi dati: con \(1/N\) la varianza viene in media più piccola di \(\sigma^2/N\). \(s_x\) è l’incertezza di una misura, \(s_x/\sqrt N\) quella della media.</div>
<p data-s="6">Finora i valori possibili erano pochi e separati. Ma un periodo può valere anche \(10.2837\dots\unit{s}\): che cosa diventa la probabilità quando i valori sono infiniti? È l’<b>episodio 7, Variabili continue</b>.</p>`,
      disegna(P) {
        const p = [P(0), P(1), P(2), P(3), P(4), P(6)], f = k => p[k] * (1 - (p[k + 1] ?? 0));
        /* 1: quattro parti di sigma^2 */
        const a1 = p[0] * (1 - p[2]); if (a1 > 0) {
          for (let i = 0; i < 4; i++) { const manca = i === 3; rett(3 + i * 2.6, 5.4, 2.4, 3.2, manca ? C.errore : C.dato, { al: a1 * (manca ? 1 : 1), pieno: manca ? mix(.45, .08, p[1]) : .5, r: .1, w: 2 }); if (manca) scritta('?', [3 + i * 2.6 + 1.2, 7], C.ink, { ui: true, size: 34, al: a1 * (1 - p[1]), alone: false }); }
          testo('varianza vera σ², divisa in 4 parti', [8.1, 10.2], C.teoria, { ui: true, al: a1, size: 22 }); graffa(3, 10.6, 5, C.dato, { al: a1 * p[1], verso: -1 }); testo('dividendo per N ottengo 3/4', [6.8, 3.4], C.dato, { ui: true, al: a1 * p[1], size: 21 }); testo('σ²/4', [12, 7], C.errore, { al: a1 * p[1], size: 28 });
        }
        /* 2: barre per N = 10 e N = 40 */
        const a2 = f(2); if (a2 > 0) {
          const u = 62; [[10, 9.3], [40, 4.3]].forEach(([n, y]) => { const s = SIG * u, m = s / Math.sqrt(n); testo(`N = ${n}`, [1.7, y - .4], C.ink, { ui: true, al: a2, size: 24 });
            rett(3.6, y, s, .9, C.dato, { al: a2, pieno: .5, r: .06 }); testo('sₓ = 0.114', [3.6 + s, y + .45], C.dato, { al: a2, size: 23, align: 'left', dx: 12 }); rett(3.6, y - 1.7, m, .9, C.stima, { al: a2, pieno: .55, r: .06 }); testo(`media: ${num(SIG / Math.sqrt(n), 3)}`, [3.6 + m, y - 1.25], C.stima, { ui: true, al: a2, size: 21, align: 'left', dx: 12 }); });
          didascalia('stesso strumento, quadruplo dei dati', a2);
        }
        /* 3: catena del conto */
        const a3 = f(3); if (a3 > 0) {
          const g = grafico({ x: [-1, 1], y: [0, 1.15], in: [1.4, 2.2, 13.2, 9.4] }).assi({ tx: [-.9, -.6, -.3, 0, .3, .6, .9], ty: false, dx: 1, nx: 'distanza dalla media   [mm]', al: a3 });
          const q = x => .75 * camp(x, 0, .3), h = x => camp(x, 0, .1); g.area(q, -1, 1, C.dato, { al: a3, pieno: .28 }); g.curva(q, C.dato, { al: a3, w: 3 }); g.area(h, -1, 1, C.stima, { al: a3, pieno: .4, n: 300 }); g.curva(h, C.stima, { al: a3, w: 3, n: 400 });
          testo('singola misura: ± 0.30', g.p(.3, .455), C.dato, { ui: true, al: a3, size: 21, align: 'left', dx: 16 }); testo('media di 9: ± 0.10', g.p(.1, .85), C.stima, { ui: true, al: a3, size: 21, align: 'left', dx: 14 });
        }
        /* 4: bilancia */
        const a4 = f(4); if (a4 > 0) {
          const g = grafico({ x: [-2, 5], y: [0, 1.2], in: [1.4, 2.2, 13.2, 9.2] }).assi({ tx: [-2, -1, 0, 1, 2, 3, 4, 5], ty: false, nx: 'lettura − valore vero   [g]', al: a4 }), h = x => camp(x, 2, .07);
          g.vert(0, C.teoria, { al: a4, y: 1.1, w: 2.8, testo: 'valore vero', ui: true, size: 20 }); g.area(h, 1.6, 2.4, C.stima, { al: a4, pieno: .5, n: 200 }); g.curva(h, C.stima, { al: a4, n: 1200, w: 3 }); testo('media di 1000 pesate', g.p(2.2, .75), C.stima, { ui: true, al: a4, size: 21, align: 'left' });
          freccia(g.p(0, .4), g.p(2, .4), C.errore, { al: a4, doppia: true, w: 3 }); testo('+2 g', g.p(1, .4), C.errore, { ui: true, al: a4, size: 23, dy: -18 });
        }
        /* 5: classi sempre più strette, verso il continuo */
        const a5 = p[5]; if (a5 > 0) {
          const pan = (x0, n) => { const g = grafico({ x: [-3, 3], y: [0, .46], in: [x0, 3.4, 4.1, 5.6] }).assi({ tx: false, ty: false, al: a5 }), d = 6 / n, xs = Array.from({ length: n }, (_, i) => -3 + (i + .5) * d); g.isto(xs, xs.map(x => pdfN(x)), d, C.dato, { al: a5 }); return g; };
          pan(.9, 6); pan(5.95, 18); const g = grafico({ x: [-3, 3], y: [0, .46], in: [11, 3.4, 4.1, 5.6] }).assi({ tx: false, ty: false, al: a5 }); g.area(x => pdfN(x), -3, 3, C.teoria, { al: a5, pieno: .35 }); g.curva(x => pdfN(x), C.teoria, { al: a5, w: 3.2 });
          freccia([5.1, 5.6], [5.85, 5.6], C.muted, { al: a5, w: 2 }); freccia([10.15, 5.6], [10.9, 5.6], C.muted, { al: a5, w: 2 });
          ['pochi valori', 'valori più fitti', 'infiniti valori'].forEach((t, i) => testo(t, [[2.95, 8, 13.05][i], 2.6], i === 2 ? C.teoria : C.dato, { ui: true, al: a5, size: 20 })); testo('verso l’episodio 7', [8, 10.6], C.ink, { ui: true, al: a5, size: 23 });
        }
      }
    }
    ]
  });
}
