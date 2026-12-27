/* Episodio 7 · Variabili continue (capitolo 8 del riassunto) */
{
  const { C, clamp, mix, sp, num, somma, media, devst, caso, seg, spezzata, poligono, rett, punto, cerchio, freccia, graffa, testo, scritta, didascalia, formula, grafico, tabella } = M;

  /* esempio guida: posizione x (in metri) su un rivelatore lungo 1 m, con densità f(x) = 2x */
  const f2 = x => x < 0 || x > 1 ? 0 : 2 * x, F2 = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x;
  const MU = 2 / 3, SIG = Math.sqrt(1 / 18);
  const ru = caso(11), DATI = Array.from({ length: 40000 }, () => Math.sqrt(ru()));
  /* frequenze relative dei primi N dati in K classi */
  const freq = (N, K) => { const v = Array(K).fill(0); for (let i = 0; i < N; i++) v[Math.min(K - 1, Math.floor(DATI[i] * K))]++; return v.map(n => n / N); };
  const centri = K => Array.from({ length: K }, (_, i) => (i + .5) / K);
  const ENNE = [50, 200, 1000, 5000, 40000];

  /* uniforme e triangolare simmetrica, in unità di Δ e di L */
  const tri = x => Math.max(0, 1 - Math.abs(x)), Ftri = x => x <= -1 ? 0 : x >= 1 ? 1 : x < 0 ? (x + 1) ** 2 / 2 : 1 - (x - 1) ** 2 / 2;
  const qtri = a => a <= .5 ? Math.sqrt(2 * a) - 1 : 1 - Math.sqrt(2 * (1 - a));

  /* punti (u, v) uniformi nel quadrato, per la somma di due errori */
  const rq = caso(5), COPPIE = Array.from({ length: 700 }, () => [2 * rq() - 1, 2 * rq() - 1]);

  /* esercizio d'esame: f(x) = 1/4 + x/6 su [-1, 2] */
  const fe = x => x < -1 || x > 2 ? 0 : .25 + x / 6, Fe = x => x < -1 ? 0 : x > 2 ? 1 : (x + 1) * (x + 2) / 12, SE = Math.sqrt(39 / 64);

  /* densità congiunta: f(x) = 2x, g(y) triangolare su [0, 1]; th = 0 indipendenti, th = 1 dipendenti con le stesse marginali */
  const gy = y => y < 0 || y > 1 ? 0 : y < .5 ? 4 * y : 4 * (1 - y), Gy = y => y < .5 ? 2 * y * y : 1 - 2 * (1 - y) ** 2;
  const cond = (x, y, th) => gy(y) * (1 + th * (1 - 2 * F2(x)) * (1 - 2 * Gy(y)));

  LEZIONE({
    id: 'ep07', slides: [

/* 1 */ {
      titolo: 'Quanto è probabile un valore esatto?',
      html: String.raw`
<p class="lead" data-s="0">Fai girare una lancetta e lasciala fermare a caso. Quanto è probabile che si fermi <b>esattamente</b> a \(60^\circ\)?</p>
<p data-s="0">Comincio da una domanda più facile: si ferma in questo spicchio largo \(40^\circ\)? È un nono del giro: \(P=40/360=0.111\).</p>
<p data-s="1">Stringo lo spicchio a \(10^\circ\): \(P=10/360=0.028\).</p>
<p data-s="2">Lo stringo a \(1^\circ\): \(P=1/360=0.0028\). Più lo spicchio è stretto, più la probabilità è piccola.</p>
<p data-s="3">“Esattamente \(60^\circ\)” vuol dire spicchio di larghezza zero: la probabilità è <b>zero</b>. Eppure la lancetta da qualche parte si ferma.</p>
<div data-s="4"><p>Con i valori continui bisogna quindi cambiare domanda. Alla fine dell’episodio saprai:</p><ul>
<li>che cos’è una <b>densità di probabilità</b> e perché la probabilità è un’area;</li>
<li>calcolare media, varianza, mediana e quantili con gli <b>integrali</b>;</li>
<li>dare l’incertezza di uno strumento digitale, con il famoso \(\sqrt{12}\);</li>
<li>svolgere dall’inizio alla fine l’<b>esercizio d’esame</b> sulla PDF continua.</li></ul></div>`,
      disegna(P) {
        const a = P(0), c = [8, 6.7], R = 5, w = P(3) > 0 ? mix(1, 0, P(3)) : P(2) > 0 ? mix(10, 1, P(2)) : mix(40, 10, P(1));
        const q = (g, r) => [c[0] + r * Math.cos(g * Math.PI / 180), c[1] + r * Math.sin(g * Math.PI / 180)];
        cerchio(c, R, C.muted, { al: a, w: 2 });
        for (let g = 0; g < 360; g += 10) seg(q(g, R), q(g, g % 30 ? R - .16 : R - .32), C.muted, { al: a * .8, w: 1.4 });
        for (let g = 0; g < 360; g += 30) scritta(g + '°', q(g, R + .62), g === 60 ? C.ink : C.muted, { ui: true, size: 18, al: a });
        const v = [c]; for (let i = 0; i <= 40; i++) v.push(q(60 - w / 2 + w * i / 40, R)); if (w > .01) poligono(v, C.dato, { al: a, pieno: .5 });
        /* la lancetta: fissa su un valore qualunque */
        const L = 197.3; freccia(q(L + 180, .7), q(L, R - .5), C.teoria, { al: a, w: 3.4 }); punto(c, C.teoria, { al: a, r: 7 });
        seg(c, q(60, R), C.dato, { al: P(3), w: 2, dash: [5, 5] });
        const t = P(3) > .5 ? 'larghezza 0  →  P = 0' : `larghezza ${P(2) > .5 ? 1 : P(1) > .5 ? 10 : 40}°  →  P = ${P(2) > .5 ? '0.0028' : P(1) > .5 ? '0.028' : '0.111'}`;
        didascalia(t, a);
      }
    },

/* 2 */ {
      titolo: 'Dall’istogramma alla densità',
      stato: () => ({ n: 4, k: 80 }), dur: { 1: 3, 2: 4, 3: 2, 4: 2.5 },
      html: String.raw`
<p data-s="0">Un rivelatore è lungo \(1\unit m\) e le particelle arrivano più spesso verso destra. Ecco le posizioni \(\dato x\) di \(\dato{50}\) particelle, in classi larghe \(\Delta x=0.2\unit m\). In verticale c’è la frequenza relativa \(n_i/N\).</p>
<p data-s="1">Raccolgo molti più dati, fino a \(N=40\,000\): le altezze smettono di ballare e si fermano sulle <b>probabilità</b> delle classi.</p>
<p data-s="2">Ora voglio più dettaglio: stringo le classi. Ma ogni classe cattura meno particelle e l’istogramma <b>sprofonda</b>. È il problema della lancetta: classe stretta, probabilità quasi zero.</p>
<div class="box spiega" data-s="3"><span class="tag">Il rimedio</span>Divido ogni frequenza per la larghezza della classe: \[\frac{n_i}{N\,\Delta x}\] È una probabilità <b>per ogni metro</b>. La classe si restringe e la probabilità cala, ma il loro rapporto resta fermo.</div>
<p data-s="4">Con \(N\) grande e classi sempre più strette i gradini spariscono: resta una <b>curva</b>, la densità di probabilità \(\teoria{f(x)}\). Qui è \(\teoria{f(x)=2x}\).</p>
<p data-s="5">Prova tu. Con pochi dati e classi strette il profilo diventa frastagliato: servono <b>tutt’e due</b> le cose, molti dati e classi strette.</p>
<div class="cursori" data-s="5"><label><span>dati \(N\)</span> <input type="range" data-st="n" min="0" max="4" step="1"><output data-out="n"></output></label>
<label><span>classi</span> <input type="range" data-st="k" min="5" max="100" step="5"><output data-out="k"></output></label></div>`,
      uscite: st => ({ n: ENNE[st.n], k: st.k }),
      disegna(P, st) {
        const a = P(0), p3 = P(3), io = P(5) > .5;
        const N = io ? ENNE[st.n] : P.lin(1) >= 1 ? 40000 : Math.round(50 * 800 ** P.lin(1)), K = io ? st.k : P.lin(4) > 0 ? Math.round(mix(40, 80, P.lin(4)) / 5) * 5 : P.lin(2) > 0 ? [5, 10, 20, 40][Math.min(3, Math.floor(P.lin(2) * 3.999))] : 5;
        const q = { x: [0, 1], in: [1.9, 1.9, 13.2, 10] }, g = grafico({ ...q, y: [0, .5] }), h = grafico({ ...q, y: [0, 2.8] });
        g.assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, .1, .2, .3, .4, .5], nx: 'posizione x   [m]', ny: 'frequenza relativa', al: a * clamp(1 - 2 * p3) });
        h.assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, .5, 1, 1.5, 2, 2.5], nx: 'posizione x   [m]', ny: 'frequenza relativa / Δx   [1/m]', al: a * clamp(2 * p3 - 1) });
        const fr = freq(N, K); h.isto(centri(K), fr.map(v => mix(v / .5 * 2.8, Math.min(v * K, 2.8), p3)), 1 / K, C.dato, { al: a });
        if (io && fr.some(v => v * K > 2.8)) testo('alcune barre escono dal grafico', h.p(.24, 2.68), C.muted, { ui: true, size: 18 });
        h.curva(x => 2 * x, C.teoria, { fino: P(4), w: 3.6 }); testo('f(x) = 2x', h.p(.6, 1.2), C.teoria, { al: P(4), size: 24, dx: -66, dy: -26 });
        didascalia(`N = ${N >= 10000 ? Math.floor(N / 1000) + ' ' + String(N % 1000).padStart(3, '0') : N}      ${K} classi, Δx = ${+(1 / K).toFixed(4)} m`, a);
      }
    },

/* 3 */ {
      titolo: 'La densità di probabilità (PDF)',
      dur: { 1: 4, 3: 3 },
      html: String.raw`
<p data-s="0">Cambio domanda: non “quanto è probabile \(x'\)?”, ma “quanto è probabile cadere in un <b>tratto</b> di larghezza \(\delta x\) vicino a \(x'\)?”. Questa probabilità la chiamo \(\delta p\).</p>
<p data-s="1">Prendo \(x'=0.6\unit m\) e stringo il tratto. \(\delta p\) va a zero, ma il <b>rapporto</b> \(\delta p/\delta x\) no: si avvicina a \(1.2\).</p>
<div class="box def" data-s="2"><span class="tag">Densità di probabilità, o PDF</span>\[\teoria{f(x')}=\lim_{\delta x\to0}\frac{\delta p}{\delta x}=\frac{dp}{dx}\bigg|_{x'}\] In inglese <i>probability density function</i>. Letta al contrario: in un tratto molto stretto \(\delta p\approx\teoria{f(x)}\,\delta x\).</div>
<p data-s="3">Per un tratto lungo, da \(a\) a \(b\), sommo tante strisce sottili. Nel limite la somma diventa un <b>integrale</b>: \[P(a\le x\le b)=\int_a^b\teoria{f(x)}\,dx\] Qui, da \(0.3\) a \(0.9\): \(P=0.9^2-0.3^2=0.72\).</p>
<div class="box spiega" data-s="4"><span class="tag">In parole semplici</span>Pensa a un’asta di metallo non omogenea. Un punto dell’asta ha massa zero, un tratto ha massa = densità × lunghezza. Con la probabilità è lo stesso: \(f\) dice quanta probabilità c’è <b>per ogni metro</b> in quella zona.</div>`,
      disegna(P) {
        const a = P(0), p3 = P(3), g = grafico({ x: [0, 1.04], y: [0, 2.3], in: [1.7, P(4) > 0 ? mix(1.8, 4.2, P(4)) : 1.8, 13.4, P(4) > 0 ? mix(10.6, 8.2, P(4)) : 10.6] }).assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, .5, 1, 1.5, 2], nx: 'x   [m]', ny: 'densità   [1/m]', al: a });
        const D = [.4, .2, .1, .02], t = P.lin(1) * 3, i = Math.min(2, Math.floor(t)), d = P.lin(1) >= 1 ? .02 : mix(D[i], D[i + 1], sp(t - i, .1, .8)), v = 1 - p3;
        g.area(f2, .6, .6 + d, C.dato, { al: a * v, pieno: .6 }); g.vert(.6, C.dato, { y: 1.2, al: a * v, w: 1.8 });
        /* strisce sempre più sottili fra 0.3 e 0.9 */
        if (p3 > 0) { const n = P.lin(3) < .34 ? 6 : P.lin(3) < .67 ? 15 : 60, w = .6 / n; for (let j = 0; j < n; j++) { const x = .3 + j * w, y = 2 * (x + w / 2); rett(g.X(x), g.Y(0), g.X(x + w) - g.X(x), g.Y(y) - g.Y(0), C.dato, { al: p3, pieno: .5, w: n > 20 ? .5 : 1.2 }); } testo('0.72', g.p(.68, .55), C.ink, { ui: true, size: 32, al: p3 }); }
        g.curva(x => 2 * x, C.teoria, { a: 1, al: a, w: 3.4 }); g.vert(1, C.teoria, { y: 2, al: a * .6, dash: [5, 5], w: 1.6 }); testo('f(x)', g.p(.95, 1.9), C.teoria, { al: a, size: 24, dx: -44, dy: -8 });
        testo('δp', g.p(.8, .6), C.ink, { al: a * (1 - P(1)), size: 30 }); graffa(g.X(.6), g.X(1), g.Y(0) + .1, C.ink, { al: a * (1 - P(1)), testo: 'δx' });
        testo('x′', g.p(.6, 0), C.ink, { al: a * v, dy: -14, dx: -14, size: 21 });
        /* tabella dei rapporti */
        const righe = [['δx', 'δp', 'δp/δx'], ...D.map(z => { const p = (.6 + z) ** 2 - .36; return [num(z, z < .1 ? 2 : 1), num(p, z < .1 ? 4 : 2), num(p / z, 2)]; })];
        tabella({ x: 2.4, y: P(4) > 0 ? 12.7 : 11.6, cw: [1.8, 2, 2], rh: .82, righe, al: a * (1 - P(4)), size: 20, vis: r => r < 2 ? 1 : clamp(P.lin(1) * 3 - (r - 2) - .6, 0, .4) / .4, col: (r, c) => r === 0 ? C.muted : c === 2 ? C.stima : c === 1 ? C.dato : C.ink });
        /* asta con densità crescente */
        for (let j = 0; j < 40; j++) rett(g.X(j / 40), 1.1, (g.X(1) - g.X(0)) / 40 + .02, .85, C.teoria, { al: P(4), pieno: .08 + .85 * j / 40, bordo: false });
        rett(g.X(0), 1.1, g.X(1) - g.X(0), .85, C.teoria, { al: P(4), pieno: 0, w: 1.6 }); testo('asta: poca massa a sinistra, molta a destra', [g.X(.4), 1.52], C.ink, { ui: true, al: P(4), size: 19, dx: 14 });
      }
    },

/* 4 */ {
      titolo: 'Le regole di una PDF',
      html: String.raw`
<div class="box def" data-s="0"><span class="tag">Due condizioni</span>\[\teoria{f(x)}\ge0,\qquad\int_{D_x}\teoria{f(x)}\,dx=1\] \(D_x\) è il <b>dominio</b>: tutti i valori possibili di \(x\). La seconda è la <b>normalizzazione</b>: in qualche punto del dominio si cade di sicuro.</div>
<p data-s="1">Controllo \(f(x)=2x\) su \([0,1]\): è un triangolo di base \(1\) e altezza \(2\), area \(\frac12\cdot1\cdot2=1\). Va bene.</p>
<div class="box att" data-s="2"><span class="tag">Può superare 1</span>L’altezza arriva a \(2\), e non è un errore: \(f\) <b>non è una probabilità</b>. Le probabilità sono aree. L’ultimo tratto, da \(0.9\) a \(1\), è alto quasi \(2\) ma vale \(1-0.81=0.19\).</div>
<p data-s="3">Inoltre \(f\) ha un’<b>unità di misura</b>, l’inverso di quella di \(x\): qui \(\mathrm{m^{-1}}\). Se misuro \(x\) in centimetri la base diventa \(100\) e l’altezza \(0.02\unit{cm^{-1}}\). L’area resta \(1\).</p>
<div class="box ricorda" data-s="4"><span class="tag">Da ricordare</span>L’altezza dipende dalle unità, l’area no. Controlla sempre le unità: \(f\,dx\) deve essere un numero puro.</div>`,
      disegna(P) {
        const a = P(0), p3 = P(3), al1 = a * clamp(1 - 2 * p3), al2 = a * clamp(2 * p3 - 1), q = { x: [0, 1.15], y: [0, 2.35], in: [1.9, 1.9, 13, 10.2] }, g = grafico(q);
        g.assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, .5, 1, 1.5, 2], nx: 'x   [m]', ny: 'f(x)   [1/m]', al: al1 });
        g.assi({ tx: [0, .2, .4, .6, .8, 1].map(v => [v, num(100 * v, 0)]), ty: [0, .5, 1, 1.5, 2].map(v => [v, num(v / 100, 3)]), nx: 'x   [cm]', ny: 'f(x)   [1/cm]', al: al2 });
        g.area(f2, 0, 1, C.teoria, { al: a, pieno: .28 }); g.curva(x => 2 * x, C.teoria, { a: 1, al: a, w: 3.4 }); g.vert(1, C.teoria, { y: 2, al: a, w: 3.4 });
        testo('area = 1', g.p(.66, .5), C.ink, { ui: true, size: 32, al: a });
        const e = P(1) * (1 - P(2)); graffa(g.X(0) + .05, g.X(1) - .05, g.Y(0) + .12, C.ink, { al: e, testo: 'base 1', ui: true, size: 20 }); freccia(g.p(1.05, 0), g.p(1.05, 2), C.ink, { al: e, doppia: true, w: 2 }); testo('altezza 2', g.p(1.05, 2), C.ink, { al: e, ui: true, dy: -14, size: 20 });
        const s = P(2) * (1 - p3); g.oriz(1, C.errore, { al: s, dash: [7, 6], w: 2 }); testo('altezza 1', g.p(.12, 1), C.errore, { ui: true, al: s, dy: -14 });
        g.area(f2, .9, 1, C.dato, { al: s, pieno: .7 }); testo('P = 0.19', g.p(1, 1.45), C.dato, { al: s, ui: true, size: 22, align: 'left', dx: 12 });
        formula(p3 > .5 ? String.raw`\frac12\cdot100\unit{cm}\cdot0.02\unit{cm^{-1}}=1` : String.raw`\frac12\cdot1\unit{m}\cdot2\unit{m^{-1}}=1`, [6.3, 10.6], { al: a * Math.max(e, al2), size: 25 });
      }
    },

/* 5 */ {
      titolo: 'Prova tu: la probabilità è un’area',
      stato: () => ({ a: .4, b: .8 }),
      html: String.raw`
<p data-s="0">Trascina i due punti sull’asse e guarda come cambia la probabilità di cadere fra \(a\) e \(b\).</p>
<div class="uscita" data-s="0"><span data-tex="conto"></span></div>
<p data-s="1">Le due strisce verdi sono larghe uguali, \(0.2\unit m\), ma valgono \(0.08\) e \(0.36\): a destra la densità è più alta. A parità di larghezza conta <b>quanto è alta</b> la curva.</p>
<p data-s="2">Stringo la striscia di destra fino a un punto solo, \(x_0=0.9\): l’area sparisce. \(a\) e \(b\) fanno lo stesso, se li avvicini. \[P(x=x_0)=\int_{x_0}^{x_0}f(x)\,dx=0\] Era il risultato della lancetta.</p>
<div class="box ricorda" data-s="3"><span class="tag">Comodo negli esercizi</span>Siccome un punto non pesa, per una variabile continua \(P(x\le b)\) e \(P(x&lt;b)\) sono <b>uguali</b>. Nel discreto, invece, facevano differenza.</div>`,
      uscite: st => { const a = Math.min(st.a, st.b), b = Math.max(st.a, st.b); return { conto: String.raw`P=\int_{${a.toFixed(2)}}^{${b.toFixed(2)}}2x\,dx=${(b * b).toFixed(4)}-${(a * a).toFixed(4)}=${(b * b - a * a).toFixed(4)}` }; },
      maniglie(P, st) { const g = grafico({ x: [0, 1.04], y: [0, 2.3], in: [1.7, 2.4, 13.4, 9.8] }), m = k => w => { st[k] = clamp(Math.round(g.inv(w)[0] * 50) / 50, 0, 1); }; return [{ p: g.p(st.a, 0), col: C.dato, muovi: m('a') }, { p: g.p(st.b, 0), col: C.dato, muovi: m('b') }]; },
      disegna(P, st) {
        const al = P(0), a = Math.min(st.a, st.b), b = Math.max(st.a, st.b), g = grafico({ x: [0, 1.04], y: [0, 2.3], in: [1.7, 2.4, 13.4, 9.8] }).assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, .5, 1, 1.5, 2], ny: 'f(x)   [1/m]', nx: 'x   [m]', al });
        g.area(f2, a, b, C.dato, { al, pieno: .55 }); g.curva(x => 2 * x, C.teoria, { a: 1, al, w: 3.4 }); g.vert(1, C.teoria, { y: 2, al: al * .6, dash: [5, 5], w: 1.6 });
        g.vert(a, C.dato, { y: 2 * a, al, w: 2.4 }); g.vert(b, C.dato, { y: 2 * b, al, w: 2.4 });
        testo(b - a < .005 ? 'a = b' : 'a', g.p(a, 0), C.ink, { al, dy: -18, dx: -16, size: 22 }); if (b - a >= .005) testo('b', g.p(b, 0), C.ink, { al, dy: -18, dx: 16, size: 22 });
        testo('P = ' + num(b * b - a * a, 4), g.p(clamp((a + b) / 2, .2, .8), 2 * Math.max(b, .3)), C.ink, { al, ui: true, size: 28, dy: -34, dx: -60 });
        /* confronto a parità di larghezza */
        const p1 = P(1), p2 = P(2), w = .1 * (1 - p2); g.area(f2, .1, .3, C.stima, { al: p1 * (1 - p2), pieno: .45 }); testo('0.08', g.p(.2, .4), C.stima, { al: p1 * (1 - p2), ui: true, size: 24, dy: -26, dx: -26 });
        g.area(f2, .9 - w, .9 + w, C.stima, { al: p1, pieno: .45 }); testo('0.36', g.p(.9, .9), C.ink, { al: p1 * (1 - p2), ui: true, size: 24 }); g.vert(.9, C.stima, { y: 1.8, al: p2, w: 2.6 }); testo('P(x = 0.9) = 0', g.p(.9, 1.8), C.stima, { al: p2, ui: true, size: 23, align: 'right', dx: 6, dy: -26 });
      }
    },

/* 6 */ {
      titolo: 'La funzione cumulativa',
      dur: { 1: 4 },
      html: String.raw`
<p data-s="0">Rifare l’integrale ogni volta è scomodo. Lo faccio <b>una volta sola</b>, lasciando libero l’estremo di destra.</p>
<p data-s="1">Parto dall’inizio del dominio e mi sposto verso destra, accumulando area. In basso segno quanta ne ho raccolta: esce la curva azzurra, che sale da \(0\) a \(1\).</p>
<div class="box def" data-s="2"><span class="tag">Funzione cumulativa</span>\[\dato{F(x')}=\int_{\min D_x}^{x'}\teoria{f(x)}\,dx=P(x\le x')\] È la probabilità di cadere <b>a sinistra</b> di \(x'\). Non scende mai, e alla fine del dominio vale \(1\).</div>
<p data-s="3">Nell’esempio: \(\ \dato{F(x)}=\int_0^x2t\,dt=x^2\). Fuori dal dominio va scritta lo stesso: \[\dato{F(x)}=\begin{cases}0&x\lt0\\x^2&0\le x\le1\\1&x\gt1\end{cases}\]</p>
<div class="box att" data-s="4"><span class="tag">Attenzione al nome nelle slide</span>Le slide la chiamano “MDF, <i>mass density function</i>”. Nei libri si trova quasi sempre come <b>CDF</b>, <i>cumulative distribution function</i>. È lo stesso oggetto, \(F(x')=P(x\le x')\).</div>`,
      disegna(P) {
        const a = P(0), X = [-.25, 1.3], g = grafico({ x: X, y: [0, 2.2], in: [1.7, 7.9, 13, 4.3] }).assi({ tx: [0, .5, 1], ty: [0, 1, 2], al: a }), h = grafico({ x: X, y: [0, 1.1], in: [1.7, 1.8, 13, 4.5] }).assi({ tx: [0, .5, 1], ty: [0, .5, 1], nx: 'x   [m]', al: a });
        const z = P.lin(1) < 1 ? mix(-.25, 1.3, P.lin(1)) : P(3) > 0 ? mix(1.3, .7, P(3)) : 1.3, v = P.lin(1) > 0 ? 1 : 0;
        g.area(f2, 0, clamp(z), C.dato, { al: v, pieno: .5 }); spezzata([g.p(-.25, 0), g.p(0, 0), g.p(1, 2), g.p(1, 0), g.p(1.3, 0)], C.teoria, { al: a, w: 3.2 });
        h.curva(F2, C.dato, { a: Math.max(z, -.249), al: v, w: 3.2, n: 300 }); if (P(3) > 0) h.curva(F2, C.dato, { al: .4 * P(3), w: 3.2, n: 300 });
        if (v) { seg(g.p(z, f2(z)), h.p(z, F2(z)), C.dato, { dash: [4, 5], w: 1.5, al: .8 }); punto(h.p(z, F2(z)), C.dato, { r: 7 }); }
        testo('densità f', g.p(.38, .95), C.teoria, { ui: true, al: a, size: 21, dx: -40 }); testo('cumulativa F', h.p(.5, .3), C.dato, { ui: true, al: v, size: 21, dx: -74, dy: -10 });
        testo('area 0.49', g.p(.5, .4), C.ink, { ui: true, al: P(3), size: 21, dx: 14 }); testo('F(0.7) = 0.49', h.p(.7, .49), C.ink, { ui: true, al: P(3), size: 21, dx: 76, dy: 14 });
        const s = P(2) * (1 - P(3)); testo('tutto a sinistra: F = 1', h.p(1.15, 1), C.ink, { ui: true, al: s, size: 19, dy: 26 }); testo('niente a sinistra: F = 0', h.p(-.12, 0), C.ink, { ui: true, al: s, size: 19, dy: -20, dx: 46 });
      }
    },

/* 7 */ {
      titolo: 'Densità e cumulativa: pendenza e area',
      stato: () => ({ x: .4 }),
      html: String.raw`
<p data-s="0">Trascina il punto. In basso c’è la cumulativa con la sua <b>tangente</b>, in alto la densità. Confronta la pendenza della tangente con l’altezza di \(\teoria f\).</p>
<div class="uscita" data-s="0"><span data-tex="conto"></span></div>
<div class="box def" data-s="1"><span class="tag">Il legame</span>\[\teoria{f(x)}=\frac{d\dato F}{dx}\] La densità è la <b>derivata</b> della cumulativa; la cumulativa è l’<b>integrale</b> della densità.</div>
<div class="box spiega" data-s="2"><span class="tag">Perché</span>Se mi sposto di \(\delta x\), l’area aggiunta è \(\delta p=F(x+\delta x)-F(x)\). Divido per \(\delta x\) e faccio tendere \(\delta x\) a zero: a sinistra ottengo \(f\), a destra la derivata di \(F\). Dove \(f\) è alta, \(F\) sale ripida.</div>
<p data-s="3">Per una probabilità basta una <b>sottrazione</b>: \[P(a\le x\le b)=\dato{F(b)}-\dato{F(a)}\] In alto è un’area, in basso è un dislivello. Da \(0.5\) a \(0.8\): \(0.64-0.25=0.39\).</p>`,
      uscite: st => ({ conto: String.raw`x=${st.x.toFixed(2)}:\quad \dato{F=${(st.x ** 2).toFixed(3)}},\quad \text{pendenza}=\teoria{${(2 * st.x).toFixed(2)}}` }),
      maniglie(P, st) { const h = grafico({ x: [0, 1.15], y: [0, 1.1], in: [1.7, 1.8, 13, 5] }); return P(3) > .5 ? [] : [{ p: h.p(st.x, st.x ** 2), col: C.dato, muovi: w => { st.x = clamp(Math.round(h.inv(w)[0] * 50) / 50, .02, 1); } }]; },
      disegna(P, st) {
        const a = P(0), p3 = P(3), k = a * (1 - p3), x = st.x, X = [0, 1.15], g = grafico({ x: X, y: [0, 2.2], in: [1.7, 8.4, 13, 4.1] }).assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, 1, 2], al: a, ny: 'densità f' }), h = grafico({ x: X, y: [0, 1.1], in: [1.7, 1.8, 13, 5] }).assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, .5, 1], nx: 'x   [m]', al: a });
        testo('cumulativa F', h.p(.16, .85), C.dato, { al: a, ui: true, size: 21 });
        g.area(f2, .5, .8, C.stima, { al: p3, pieno: .5 }); testo('0.39', g.p(.66, .55), C.ink, { ui: true, size: 26, al: p3 });
        spezzata([g.p(0, 0), g.p(1, 2), g.p(1, 0), g.p(1.15, 0)], C.teoria, { al: a, w: 3.2 }); h.curva(F2, C.dato, { al: a, w: 3.2 });
        g.vert(x, C.teoria, { y: 2 * x, al: k, w: 3 }); testo('f = ' + num(2 * x, 2), g.p(x, 2 * x), C.teoria, { al: k, ui: true, size: 22, dx: x > .6 ? -56 : 58, dy: x > .6 ? -6 : x < .2 ? -30 : 8 });
        seg(g.p(x, 0), h.p(x, x * x), C.muted, { al: .7 * k, dash: [4, 5], w: 1.4 });
        const d = .16, t = z => x * x + 2 * x * (z - x), z0 = Math.max(0, x - d), z1 = Math.min(1.12, x + d); seg(h.p(z0, Math.max(t(z0), -.02)), h.p(z1, Math.min(t(z1), 1.25)), C.teoria, { al: k, w: 2.6 });
        testo('pendenza ' + num(2 * x, 2), h.p(x, x * x), C.teoria, { al: k, ui: true, size: 22, dx: x > .75 ? -100 : 96, dy: x > .75 ? -4 : x < .3 ? -34 : 24 });
        for (const [z, n] of [[.5, 'F(0.5) = 0.25'], [.8, 'F(0.8) = 0.64']]) { h.vert(z, C.stima, { y: z * z, al: p3, dash: [5, 5] }); h.oriz(z * z, C.stima, { da: z, a: 1.02, al: p3, dash: [5, 5], w: 1.6 }); punto(h.p(z, z * z), C.stima, { al: p3, r: 6 }); testo(n, h.p(z, z * z), C.ink, { al: p3, ui: true, size: 20, align: 'right', dx: -10, dy: -12 }); }
        freccia(h.p(1.02, .25), h.p(1.02, .64), C.stima, { al: p3, doppia: true, w: 2.6 }); testo('0.39', h.p(1.02, .445), C.ink, { al: p3, ui: true, size: 24, align: 'left', dx: 12 });
      }
    },

/* 8 */ {
      titolo: 'Quantili e mediana si leggono su F',
      stato: () => ({ a: .3 }),
      html: String.raw`
<p data-s="0">Domanda al contrario: <b>sotto quale valore</b> cade metà della probabilità? Entro nel grafico di \(\dato F\) dall’asse verticale, a \(0.5\), arrivo alla curva e scendo.</p>
<p data-s="0">Trovo \(q_{0.5}=1/\sqrt2=0.707\unit m\): è la <b>mediana</b>.</p>
<div class="box def" data-s="1"><span class="tag">Quantile</span>\(q_\alpha\) è il valore sotto il quale cade una frazione \(\alpha\) della probabilità: \[\dato F(q_\alpha)=\alpha\] Qui \(q_\alpha^2=\alpha\), cioè \(q_\alpha=\sqrt\alpha\). La radice negativa sta fuori dal dominio.</div>
<p data-s="2">I <b>quartili</b> tagliano la probabilità in quattro parti uguali: \(q_{0.25}=0.5\), \(q_{0.5}=0.707\), \(q_{0.75}=0.866\) e \(q_1=1\).</p>
<div class="box att" data-s="3"><span class="tag">Parti uguali di che cosa?</span>Di <b>probabilità</b>, non di asse \(x\). In generale i quantili non sono equispaziati: sono fitti dove la densità è alta, radi dove è bassa.</div>
<p data-s="4">Dividendo in \(n\) parti si parla di \(n\)-quantili: 4 quartili, 5 <b>quintili</b>, 10 decili, 20 ventili, 100 percentili. Le slide chiamano \(\alpha\) anche questo numero \(n\). Scegli tu la frazione \(\alpha\):</p>
<div class="cursori" data-s="4"><label><span>\(\alpha\)</span> <input type="range" data-st="a" min="0.01" max="1" step="0.01"><output data-out="a"></output></label></div>`,
      uscite: st => ({ a: num(st.a, 2) }),
      disegna(P, st) {
        const a = P(0), X = [0, 1.08], g = grafico({ x: X, y: [0, 2.2], in: [1.9, 8.8, 13, 3.6] }).assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, 1, 2], al: a, ny: 'densità f' }), h = grafico({ x: X, y: [0, 1.05], in: [1.9, 1.8, 13, 5.7] }).assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, .25, .5, .75, 1], nx: 'x   [m]', al: a });
        testo('cumulativa F', h.p(.14, .87), C.dato, { al: a, ui: true, size: 21 });
        const p2 = P(2) * (1 - P(4)), q = [0, .5, Math.SQRT1_2, Math.sqrt(.75), 1];
        g.area(f2, 0, q[2], C.dato, { al: a * (1 - P(2)), pieno: .5 }); testo('50%', g.p(.52, .4), C.ink, { ui: true, al: a * (1 - P(2)), size: 24 });
        for (let i = 0; i < 4; i++) { g.area(f2, q[i], q[i + 1], C.dato, { al: p2, pieno: i % 2 ? .65 : .32 }); testo('25%', g.p([.37, .615, .787, .934][i], .35), C.ink, { ui: true, al: p2, size: 19 }); }
        g.curva(z => 2 * z, C.teoria, { a: 1, al: a, w: 3.2 }); h.curva(F2, C.dato, { al: a, w: 3.2 });
        const leggi = (al, x, t, col, dx) => { if (al <= .004) return; const L = h.p(0, al2), A = h.p(x, al2), B = h.p(x, 0); spezzata([L, A, B], col, { al: t, w: 2.2, dash: [6, 5] }); punto(A, col, { al: t, r: 6 }); seg(g.p(x, 0), g.p(x, 2 * x), col, { al: t, w: 2.2 }); if (dx) testo(num(x, 3), A, C.ink, { al: t, ui: true, size: 21, align: 'right', dx: -10, dy: -14 }); };
        let al2 = .5; leggi(.5, q[2], a * (1 - P(4)), C.stima, true);
        for (const i of [1, 3]) { al2 = i / 4; leggi(al2, q[i], p2, C.stima, true); }
        al2 = st.a; g.area(f2, 0, Math.sqrt(st.a), C.dato, { al: P(4), pieno: .5 }); if (P(4) > 0) { leggi(st.a, Math.sqrt(st.a), P(4), C.stima, false); testo('q = ' + num(Math.sqrt(st.a), 3) + ' m', h.p(Math.sqrt(st.a), st.a), C.ink, { al: P(4), ui: true, size: 24, align: st.a > .35 ? 'right' : 'left', dx: st.a > .35 ? -12 : 14, dy: st.a > .35 ? -16 : st.a < .12 ? -24 : 18 }); }
      }
    },

/* 9 */ {
      titolo: 'Il valore di aspettazione è un baricentro',
      stato: () => ({ p: MU }),
      html: String.raw`
<p data-s="0">Nel discreto \(\E[x]=\sum x_i\,p_i\). Qui divido il dominio in strisce: ognuna ha probabilità \(\delta p_i=f(x_i)\,\delta x_i\) e la somma \(\sum x_i\,\delta p_i\) si fa allo stesso modo. Con 10 strisce viene \(0.665\).</p>
<div class="box def" data-s="1"><span class="tag">Valore di aspettazione</span>Strisce infinitamente sottili: \[\teoria\mu=\E[x]=\int_{D_x}x\,\teoria{f(x)}\,dx\] E per una funzione di \(x\): \(\ \E[W(x)]=\int W(x)\,f(x)\,dx\).</div>
<p data-s="2">Nell’esempio: \[\E[x]=\int_0^1x\cdot2x\,dx=\frac23x^3\bigg|_0^1=\frac23\unit m\] Se ritagli la figura nel cartone, è il punto in cui resta <b>in equilibrio</b>.</p>
<p data-s="3">Trascina il perno: appena esci da \(0.667\) la figura si ribalta dalla parte che pesa di più.</p>
<div class="uscita" data-s="3">Perno in \(x=\) <span data-out="p"></span> m: <b data-out="esito"></b></div>
<div class="box spiega" data-s="4"><span class="tag">Media e mediana</span>La media (\(0.667\)) è a sinistra della mediana (\(0.707\)): la coda verso zero, poco probabile ma lontana, <b>tira</b> il baricentro. La mediana guarda solo quanta probabilità c’è da una parte e dall’altra, non quanto è lontana.</div>`,
      uscite: st => ({ p: num(st.p, 3), esito: Math.abs(st.p - MU) < .006 ? 'in equilibrio' : st.p < MU ? 'cade a destra' : 'cade a sinistra' }),
      maniglie(P, st) { return P(3) > .5 && P(4) < .5 ? [{ p: [2.6 + 10.8 * st.p, 4.42], col: C.stima, muovi: w => { const v = (w[0] - 2.6) / 10.8; st.p = Math.abs(v - MU) < .012 ? MU : clamp(v, .05, .95); } }] : []; },
      disegna(P, st) {
        const a = P(0), X = x => 2.6 + 10.8 * x, yb = 5, lim = d => Math.min(.2, Math.asin(Math.min(1, .86 / (10.8 * d)))), p = mix(mix(mix(.5, MU, P(2)), st.p, P(3)), MU, P(4)), an = -clamp((MU - p) * .75, -lim(p), lim(1 - p)) * mix(0, 1, P(2) > 0 || P(1) > 0 ? 1 : 0) * (P(2) > 0 ? 1 : P(1)), co = Math.cos(an), si = Math.sin(an), piv = [X(p), yb];
        const r = (x, y) => { const u = X(x) - piv[0], v = y * 3.1; return [piv[0] + u * co - v * si, piv[1] + u * si + v * co]; };
        const s = 1 - P(1); poligono([r(0, 0), r(1, 0), r(1, 2)], C.teoria, { al: a, pieno: .3, w: 3 });
        for (let i = 0; i < 10; i++) { const x = i / 10, y = 2 * (x + .05); poligono([r(x, 0), r(x + .1, 0), r(x + .1, y), r(x, y)], C.dato, { al: a * s, pieno: .35, w: 1.2 }); }
        testo('strisce δp', r(.45, .9), C.dato, { al: a * s, ui: true, size: 21, dx: -76, dy: -20 });
        /* perno e righello */
        const m = P(1); poligono([piv, [piv[0] - .5, yb - .9], [piv[0] + .5, yb - .9]], C.stima, { al: m, pieno: .7 }); seg([X(0) - .9, yb - .92], [X(1) + .9, yb - .92], C.muted, { al: m, w: 2 });
        const R = grafico({ x: [0, 1], y: [0, 1], in: [2.6, 2.5, 10.8, 1] }).assi({ tx: [0, .2, .4, .6, .8, 1], ty: false, nx: 'x   [m]', al: a });
        const e = Math.abs(p - MU) < .006; testo(P(4) > .5 ? 'media 0.667' : P(2) > .5 ? 'perno in ' + num(p, 3) : 'perno', [piv[0], yb - .9], C.stima, { al: m, ui: true, size: 21, dy: 20, dx: P(4) > .5 ? -52 : 0 });
        const mm = X(Math.SQRT1_2); seg([mm, yb], [mm, yb + 3.1 * Math.SQRT2], C.dato, { al: P(4), w: 2.6 }); testo('mediana 0.707', [mm, yb - .9], C.dato, { al: P(4), ui: true, size: 21, dy: 18, dx: 74 });
        testo('50%', [X(.52), yb + .8], C.ink, { al: P(4), ui: true, size: 24 }); testo('50%', [X(.86), yb + .8], C.ink, { al: P(4), ui: true, size: 24 });
        didascalia(P(2) > .5 ? (e ? 'in equilibrio: il perno è nel baricentro' : p < MU ? 'pesa di più la parte a destra' : 'pesa di più la parte a sinistra') : P(1) > .5 ? 'perno a metà: la figura si ribalta' : 'somma sulle strisce: 0.665', a);
      }
    },

/* 10 */ {
      titolo: 'La varianza con gli integrali',
      html: String.raw`
<p data-s="0">Ogni posizione \(x\) ha uno scarto dalla media, \(x-\mu\). Lo elevo al quadrato: è la parabola rossa, nulla in \(\mu\).</p>
<div class="box def" data-s="1"><span class="tag">Varianza</span>Peso gli scarti quadratici con la densità e sommo tutto: \[\sigma^2=\var(x)=\int_{D_x}\errore{(x-\mu)^2}\,\teoria{f(x)}\,dx\] È l’area della curva in basso. Le unità sono quelle di \(x^2\).</div>
<div class="box spiega" data-s="2"><span class="tag">La scorciatoia</span>Sviluppo il quadrato e uso la linearità di \(\E\): \[\begin{aligned}\E[(x-\mu)^2]&=\E[x^2]-2\mu\,\E[x]+\mu^2\\&=\E[x^2]-\E[x]^2\end{aligned}\]</div>
<p data-s="3">Con la scorciatoia: \(\E[x^2]=\int_0^1x^2\cdot2x\,dx=\frac12\). Quindi \[\sigma^2=\tfrac12-\tfrac49=\tfrac1{18}\unit{m^2},\quad\sigma=0.236\unit m\]</p>
<div class="box ricorda" data-s="4"><span class="tag">Tutto il resto vale ancora</span>Basta scambiare \(\sum\) con \(\int\): \(\E[ax+by]=a\E[x]+b\E[y]\) sempre, e \[\begin{aligned}\var(ax+by)&=a^2\var(x)+b^2\var(y)\\&\quad+2ab\cov(x,y)\end{aligned}\] Per variabili indipendenti la covarianza è zero e le varianze si sommano.</div>`,
      disegna(P) {
        const a = P(0), X = [0, 1.06], g = grafico({ x: X, y: [0, 2.2], in: [1.9, mix(2.4, 7.7, P(1)), 13, mix(9.4, 4.7, P(1))] }).assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, 1, 2], al: a, nx: P(1) < .5 ? 'x   [m]' : '' }), h = grafico({ x: X, y: [0, .26], in: [1.9, 1.8, 13, 4.5] }), sc = x => (x - MU) ** 2, pr = x => sc(x) * f2(x);
        g.area(f2, MU - SIG, MU + SIG, C.stima, { al: P(3), pieno: .4 }); g.curva(x => 2 * x, C.teoria, { a: 1, al: a, w: 3.2 }); g.vert(1, C.teoria, { y: 2, al: a * .6, w: 1.6, dash: [5, 5] }); testo('f(x)', g.p(.86, 1.72), C.teoria, { al: a, size: 23, dx: -36, dy: -10 });
        g.curva(x => 2 * sc(x), C.errore, { a: 1, al: a, w: 3 }); testo('(x − μ)², ingrandita', g.p(.03, 1.12), C.errore, { al: a, size: 21, align: 'left' });
        g.vert(MU, C.ink, { y: 1.95, al: a, w: 1.6, dash: [5, 5], testo: 'μ = 2/3', size: 21 });
        const k = P(1); h.assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, .1, .2], nx: 'x   [m]', al: k }); h.area(pr, 0, 1, C.errore, { al: k, pieno: .45 }); h.curva(pr, C.errore, { a: 1, al: k, w: 3 }); h.vert(1, C.errore, { y: pr(1), al: k, w: 3 });
        testo('(x − μ)² f(x)', h.p(.22, .12), C.errore, { al: k, size: 23, dy: -6 }); testo(P(3) > .5 ? 'area = 1/18' : 'area = varianza', h.p(.55, .15), C.ink, { al: k, ui: true, size: 24 });
        freccia(g.p(MU, .5), g.p(MU + SIG, .5), C.ink, { al: P(3), w: 2.2, doppia: true, testo: 'σ', dy: 15, size: 22 }); freccia(g.p(MU - SIG, .5), g.p(MU, .5), C.ink, { al: P(3), w: 2.2, doppia: true, testo: 'σ', dy: 15, size: 22 });
      }
    },

/* 11 */ {
      titolo: 'Due variabili insieme: densità congiunta',
      stato: () => ({ x: .25 }),
      html: String.raw`
<p data-s="0">Misuro due grandezze \(\dato x\) e \(\due y\) insieme. Ora la probabilità sta su un <b>piano</b>: dove il colore è intenso, le coppie \((x,y)\) escono più spesso.</p>
<div class="box def" data-s="0"><span class="tag">Densità congiunta</span>\[\teoria{h(x,y)}=\lim_{\delta x,\,\delta y\to0}\frac{\delta P}{\delta x\,\delta y}\] La probabilità è il <b>volume</b> sotto la superficie \(h\).</div>
<p data-s="1">Se di \(y\) non mi importa, sommo lungo ogni colonna: ottengo la densità <b>marginale</b> di \(x\), \(\ \dato{f(x)}=\int h(x,y)\,dy\).</p>
<p data-s="2">Sommando lungo ogni riga ottengo quella di \(y\): \(\ \due{g(y)}=\int h(x,y)\,dx\).</p>
<div class="box def" data-s="3"><span class="tag">Indipendenza</span>\(x\) e \(y\) sono indipendenti se \[\teoria{h(x,y)}=\dato{f(x)}\,\due{g(y)}\] Il profilo di \(y\) è allora lo stesso in <b>ogni</b> colonna: trascina il punto e controlla.</div>
<p data-s="4">Qui invece \(x\) e \(y\) sono <b>dipendenti</b>: spostando la colonna, il profilo cambia. Le marginali però sono identiche a prima: da sole non bastano a ricostruire \(h\).</p>
<p data-s="5">La covarianza se ne accorge: \[\cov(x,y)=\iint(x-\mu_x)(y-\mu_y)\,h\,dx\,dy\] È \(0\) nel primo caso, \(0.016\) nel secondo (con \(r=0.32\)).</p>`,
      maniglie(P, st) { const g = grafico({ x: [0, 1], y: [0, 1], in: [1.7, 1.9, 8, 7.6] }); return P(3) > .5 ? [{ p: g.p(st.x, 0), col: C.dato, muovi: w => { st.x = clamp(Math.round(g.inv(w)[0] * 50) / 50, .04, .96); } }] : []; },
      disegna(P, st) {
        const a = P(0), th = P(4), n = 22, g = grafico({ x: [0, 1], y: [0, 1], in: [1.7, 1.9, 8, 7.6] });
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + .5) / n, y = (j + .5) / n, v = f2(x) * cond(x, y, th) / 5.2; if (v > .01) rett(g.X(i / n), g.Y(j / n), 8 / n - .03, 7.6 / n - .03, C.teoria, { al: a, pieno: Math.min(1, v), bordo: false }); }
        g.assi({ tx: [0, .5, 1], ty: [0, .5, 1], griglia: false, al: a, nx: 'x' }); scritta('y', [1.15, 7.8], C.ink, { size: 21, al: a }); seg(g.p(0, 1), g.p(1, 1), C.muted, { al: .4 * a, w: 1 }); seg(g.p(1, 0), g.p(1, 1), C.muted, { al: .4 * a, w: 1 });
        const m = grafico({ x: [0, 1], y: [0, 2.1], in: [1.7, 9.9, 8, 2.3] }); m.area(f2, 0, 1, C.dato, { al: P(1), pieno: .45 }); m.curva(x => 2 * x, C.dato, { al: P(1), w: 2.8 }); m.assi({ tx: false, ty: false, al: P(1) }); testo('f(x)', m.p(.4, .9), C.dato, { al: P(1), size: 23, dx: -30, dy: -12 });
        const s0 = a * (1 - P(1)), ci = 15 / n, cj = 12 / n; rett(g.X(ci), g.Y(cj), 8 / n, 7.6 / n, C.ink, { al: s0, pieno: 0, w: 2.4 }); freccia([10.6, 8.2], [g.X(ci) + 8 / n + .1, g.Y(cj) + 7.6 / n], C.ink, { al: s0, w: 2 }); testo('casella δx per δy', [12.6, 8.9], C.ink, { al: s0, ui: true, size: 20 }); testo('δP ≈ h(x, y) δx δy', [12.6, 8.1], C.teoria, { al: s0, size: 23, dy: 4 });
        const Y = grafico({ x: [0, 2.6], y: [0, 1], in: [10.1, 1.9, 5, 7.6] }), prof = (F, col, al, o) => { const v = []; for (let i = 0; i <= 80; i++) v.push(Y.p(F(i / 80), i / 80)); if (o) poligono([Y.p(0, 0), ...v, Y.p(0, 1)], col, { al, pieno: .35, bordo: false }); spezzata(v, col, { al, w: o ? 2.8 : 3, dash: o ? null : [7, 6] }); };
        prof(gy, C.due, P(2), true); seg(Y.p(0, 0), Y.p(0, 1), C.muted, { al: P(2), w: 1.4 }); testo('g(y)', Y.p(.62, .5), C.due, { al: P(2), size: 24 });
        const k = P(3); rett(g.X(st.x) - 4 / n, g.Y(0), 8 / n, 7.6, C.ink, { al: k, pieno: .06, w: 2 }); prof(y => cond(st.x, y, th), C.ink, k, false);
        testo('profilo nella colonna x = ' + num(st.x, 2), [12.6, 10.3], C.ink, { al: k, ui: true, size: 18 });
        testo(th > .5 ? 'dipendenti' : 'indipendenti', [12.6, 11.4], th > .5 ? C.errore : C.stima, { al: k, ui: true, size: 25 });
      }
    },

/* 12 */ {
      titolo: 'Dal campione alle stime',
      stato: () => ({ s: 4 }), dur: { 1: 4 },
      html: String.raw`
<p data-s="0">In laboratorio \(\teoria{f(x)}\) non la conosci: hai solo un <b>campione</b> di \(\dato N\) misure. Le stime sono le stesse dell’episodio 6, anche se la popolazione è continua.</p>
<p data-s="1">Estraggo \(\dato{N=100}\) posizioni dalla densità \(2x\). La media del campione \(\stima{\bar x}\) si avvicina a \(\teoria{\mu=0.667}\): in circa due casi su tre sta dentro la fascia \(\pm\sigma/\sqrt n\), che si stringe.</p>
<div class="bottoni" data-s="1"><button class="btn sm" data-az="nuovo">Nuovo campione</button></div>
<div class="uscita" data-s="1"><span data-tex="conto"></span></div>
<div class="box def" data-s="2"><span class="tag">Le stime</span>\[\stima{\bar x}=\frac1N\sum_ix_i,\qquad\stima{s^2}=\frac{\sum_i(x_i-\bar x)^2}{N-1}\] \[\stima{s_{\bar x}}=\frac{s}{\sqrt N},\quad\stima{\cov_c}=\frac{\sum_i(x_i-\bar x)(y_i-\bar y)}{N-1}\]</div>
<div class="box ricorda" data-s="3"><span class="tag">Non confonderle</span>\(\teoria{\mu,\ \sigma}\) si calcolano dalla densità con un <b>integrale</b> e sono numeri fissi. \(\stima{\bar x,\ s}\) si calcolano dai dati con una <b>somma</b> e cambiano a ogni campione.</div>`,
      azioni: { nuovo: st => { st.s++; } },
      uscite: st => { const r = caso(st.s), v = Array.from({ length: 100 }, () => Math.sqrt(r())), s = devst(v); return { conto: String.raw`\stima{\bar x=${media(v).toFixed(3)}},\quad\stima{s=${s.toFixed(3)}},\quad\stima{s_{\bar x}=${(s / 10).toFixed(3)}}` }; },
      disegna(P, st) {
        const a = P(0), r = caso(st.s), v = Array.from({ length: 100 }, () => Math.sqrt(r())), k = Math.round(100 * P.lin(1));
        const g = grafico({ x: [0, 1.04], y: [0, 2.9], in: [1.9, mix(2.4, 8.6, P(1)), 13, mix(9.4, 3.9, P(1))] }).assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, 1, 2], al: a, nx: 'x   [m]' });
        g.curva(x => 2 * x, C.teoria, { a: 1, al: a, w: 3 }); testo('f(x)', g.p(.5, 1), C.teoria, { al: a, size: 23, dx: -30, dy: -14 });
        const K = 10, n = Array(K).fill(0); v.slice(0, k).forEach(x => n[Math.min(K - 1, Math.floor(x * K))]++); if (k > 0) g.isto(centri(K), n.map(z => z / k * K), 1 / K, C.dato, { al: clamp(k / 12) });
        const p = P(1), h = grafico({ x: [0, 100], y: [.4, .95], in: [1.9, 1.9, 13, 4.6] }), b = q => { const L = []; for (let i = 1; i <= 100; i++) L.push([h.X(i), h.Y(clamp(MU + q * SIG / Math.sqrt(i), .4, .95))]); return L; };
        poligono([...b(1), ...b(-1).reverse()], C.teoria, { al: p, pieno: .16, bordo: false }); h.oriz(MU, C.teoria, { al: p, w: 2, dash: [7, 6] });
        seg([h.X(0), h.Y(.4)], [h.X(100), h.Y(.4)], C.muted, { al: p, w: 1.4 }); for (const t of [20, 40, 60, 80, 100]) scritta(t, [h.X(t), h.Y(.4) - .45], C.muted, { ui: true, size: 17, al: p }); for (const t of [.4, .6, .8]) scritta(num(t, 1), [h.X(0) - .18, h.Y(t)], C.muted, { ui: true, size: 17, al: p, align: 'right' });
        scritta('numero di misure n', [h.X(100), h.Y(.4) - 1.05], C.ink, { ui: true, size: 18, al: p, align: 'right' });
        if (k > 1) { let s = 0; const L = v.slice(0, k).map((x, i) => { s += x; return h.p(i + 1, clamp(s / (i + 1), .4, .95)); }); spezzata(L, C.stima, { w: 3 }); punto(L[L.length - 1], C.stima, { r: 6 }); }
        testo('media dei primi n dati', h.p(74, .86), C.stima, { al: p, ui: true, size: 20 }); testo('μ = 0.667', h.p(88, MU), C.teoria, { al: p, size: 21, dy: 26 });
      }
    },

/* 13 */ {
      titolo: 'La distribuzione uniforme',
      stato: () => ({ a: 2, b: 4 }),
      html: String.raw`
<p data-s="0">So solo che \(x\) sta <b>di sicuro</b> fra \(a\) e \(b\), e non ho motivo di preferire una zona all’altra. Allora la densità è piatta: \(\teoria{f(x)=c}\) fra \(a\) e \(b\), zero fuori.</p>
<p data-s="1"><b>Normalizzazione.</b> È un rettangolo, quindi \(c\,(b-a)=1\): \[\teoria{f(x)=\frac{1}{b-a}}\] Più largo è l’intervallo, più bassa è la densità.</p>
<p data-s="2"><b>Aspettazione.</b> È il centro, come dice la simmetria: \[\E[x]=\int_a^b\frac{x}{b-a}\,dx=\frac{b^2-a^2}{2(b-a)}=\frac{a+b}{2}\]</p>
<p data-s="3"><b>Cumulativa.</b> L’area cresce in modo costante: \(F\) è una <b>retta</b>. \[\dato{F(x)=\frac{x-a}{b-a}}\quad(a\le x\le b)\]</p>
<p data-s="4">Trascina \(a\) e \(b\): il rettangolo cambia forma, l’area no.</p>
<div class="uscita" data-s="4"><span data-tex="conto"></span></div>`,
      uscite: st => { const w = st.b - st.a; return { conto: String.raw`c=\frac{1}{${w.toFixed(1)}}=${(1 / w).toFixed(3)},\quad \E[x]=${((st.a + st.b) / 2).toFixed(2)}` }; },
      maniglie(P, st) { const g = grafico({ x: [0, 6], y: [0, 1.15], in: [1.9, 8, 13, 4.4] }); return P(4) > .5 ? [{ p: g.p(st.a, 0), col: C.dato, muovi: w => { st.a = clamp(Math.round(g.inv(w)[0] * 10) / 10, .3, st.b - 1); } }, { p: g.p(st.b, 0), col: C.dato, muovi: w => { st.b = clamp(Math.round(g.inv(w)[0] * 10) / 10, st.a + 1, 5.7); } }] : []; },
      disegna(P, st) {
        const al = P(0), a = st.a, b = st.b, c = 1 / (b - a), p4 = P(4), TX = p4 > .5 ? [0, 1, 2, 3, 4, 5, 6] : [[a, 'a'], [b, 'b']];
        const g = grafico({ x: [0, 6], y: [0, mix(.8, 1.15, P(3))], in: [1.9, mix(2.4, 8, P(3)), 13, mix(9.4, 4.4, P(3))] }).assi({ nx: P(3) < .5 ? 'x' : '', tx: TX, ty: p4 > .5 ? [0, .5, 1] : [[0, '0'], [c, 'c']], al, ny: 'densità f' }), h = grafico({ x: [0, 6], y: [0, 1.1], in: [1.9, 1.8, 13, 4] });
        rett(g.X(a), g.Y(0), g.X(b) - g.X(a), g.Y(c) - g.Y(0), C.teoria, { al, pieno: .3, bordo: false }); spezzata([g.p(0, 0), g.p(a, 0), g.p(a, c), g.p(b, c), g.p(b, 0), g.p(6, 0)], C.teoria, { al, w: 3.4 });
        const lato = P(2) < .5 ? 0 : b < 4.6 ? 1 : a > 1.5 ? -1 : 0; testo('area = 1', g.p(lato ? (lato > 0 ? b : a) : (a + b) / 2, c / 2), C.ink, { ui: true, size: 26, al: P(1), align: ['right', 'center', 'left'][lato + 1], dx: 14 * lato, dy: P(2) > .5 && !lato ? -52 : 0 }); freccia(g.p(a, c), g.p(b, c), C.ink, { al: P(1), doppia: true, w: 2 }); testo('b − a', g.p((a + b) / 2, c), C.ink, { al: P(1), dy: -18, size: 22, dx: P(2) > .5 ? 50 : 0 });
        const m = (a + b) / 2; g.vert(m, C.stima, { y: c, al: P(2), w: 2.6 }); testo('E[x]', g.p(m, c), C.stima, { al: P(2), dy: -18, dx: -34, size: 22 });
        const k = P(3); h.assi({ tx: TX, ty: [0, .5, 1], al: k, nx: 'x' }); spezzata([h.p(0, 0), h.p(a, 0), h.p(b, 1), h.p(6, 1)], C.dato, { al: k, w: 3.4 }); testo('cumulativa F', a > 1.4 ? h.p(a, .5) : h.p(4.7, .3), C.dato, { al: k, ui: true, size: 21, dx: a > 1.4 ? -62 : 0, dy: -10 });
        seg(h.p(m, 0), h.p(m, .5), C.stima, { al: k, dash: [5, 5], w: 1.8 }); punto(h.p(m, .5), C.stima, { al: k, r: 6 });
      }
    },

/* 14 */ {
      titolo: 'Uniforme: da dove viene il 12',
      html: String.raw`
<p data-s="0">Quanto è larga, in media, la dispersione? Uso la scorciatoia \(\var(x)=\E[x^2]-\E[x]^2\). Primo pezzo: \[\E[x^2]=\frac{b^3-a^3}{3(b-a)}=\frac{a^2+ab+b^2}{3}\]</p>
<div class="box spiega" data-s="1"><span class="tag">Secondo pezzo: sottraggo</span>\[\begin{aligned}\var(x)&=\frac{a^2+ab+b^2}{3}-\frac{(a+b)^2}{4}\\&=\frac{a^2-2ab+b^2}{12}=\frac{(b-a)^2}{12}\end{aligned}\]</div>
<div class="box def" data-s="2"><span class="tag">Deviazione standard dell’uniforme</span>\[\sigma=\frac{b-a}{\sqrt{12}}=\frac{b-a}{2\sqrt3}=\frac{\Delta}{\sqrt3}\] \(\Delta=(b-a)/2\) è l’<b>errore massimo</b>: metà della larghezza totale.</div>
<p data-s="3">Entro \(\pm\sigma\) dal centro cade \(2\sigma/(b-a)=1/\sqrt3=\) <b>58%</b> della probabilità. Fuori resta il \(42\%\).</p>
<div class="box spiega" data-s="4"><span class="tag">In parole semplici</span>L’errore massimo dice “il valore è sicuramente qui dentro”. La deviazione standard dice “di quanto sbaglio tipicamente”: è più piccola, perché solo pochi valori cadono proprio al bordo: tutti gli altri sbagliano di meno.</div>`,
      disegna(P) {
        const a = P(0), s = 1 / Math.sqrt(3), g = grafico({ x: [-1.35, 1.35], y: [0, .92], in: [1.4, 2, 13.2, 10.2] }).assi({ tx: [[-1, 'a'], [0, '(a+b)/2'], [1, 'b']], ty: false, al: a, size: 20, nx: 'x' }), u = x => Math.abs(x) <= 1 ? .5 : 0;
        const k = a * (1 - P(3)); rett(g.X(-1), g.Y(0), g.X(1) - g.X(-1), g.Y(.5) - g.Y(0), C.teoria, { al: a, pieno: .2, bordo: false });
        g.area(x => x * x * .5, -1, 1, C.errore, { al: k, pieno: .5 }); g.curva(x => x * x * .5, C.errore, { da: -1, a: 1, al: k, w: 3 });
        testo('scarto² × densità', g.p(0, .16), C.errore, { al: k, ui: true, size: 20 }); testo(P(2) > .5 ? 'area = varianza = Δ²/3' : P(1) > .5 ? 'area = varianza = (b − a)²/12' : 'area = varianza', g.p(0, .3), C.ink, { al: k, ui: true, size: 23 });
        rett(g.X(-s), g.Y(0), g.X(s) - g.X(-s), g.Y(.5) - g.Y(0), C.stima, { al: P(3), pieno: .45, bordo: false }); testo('58%', g.p(0, .25), C.ink, { al: P(3), ui: true, size: 36 }); for (const q of [-.79, .79]) testo('21%', g.p(q, .25), C.ink, { al: P(3), ui: true, size: 24 });
        spezzata([g.p(-1.35, 0), g.p(-1, 0), g.p(-1, .5), g.p(1, .5), g.p(1, 0), g.p(1.35, 0)], C.teoria, { al: a, w: 3.4 });
        testo('f(x)', g.p(1, .5), C.teoria, { al: a, size: 23, dx: 28, dy: 10 });
        const m = P(2); for (const [q, y, c] of [[1, .8, C.ink], [s, .64, C.stima]]) { seg(g.p(-q, y > .7 ? .5 : 0), g.p(-q, y + .02), c, { al: .6 * m, dash: [4, 5], w: 1.5 }); seg(g.p(q, y > .7 ? .5 : 0), g.p(q, y + .02), c, { al: .6 * m, dash: [4, 5], w: 1.5 }); freccia(g.p(-q, y), g.p(q, y), c, { al: m, doppia: true, w: 2.6 }); }
        testo('± Δ   errore massimo', g.p(0, .8), C.ink, { al: m, ui: true, size: 22, dy: -17 }); testo('± σ = ± Δ/√3', g.p(0, .64), C.stima, { al: m, ui: true, size: 22, dy: -17 });
      }
    },

/* 15 */ {
      titolo: 'Quanto sbaglia uno strumento digitale',
      stato: () => ({ t: 37.02 }),
      html: String.raw`
<p data-s="0">Un termometro digitale ha risoluzione \(\delta x=0.1\gradi\mathrm C\). Trascina la temperatura vera: il display cambia <b>a scatti</b>.</p>
<p data-s="1">Se leggo \(\dato{37.0}\), la temperatura vera può essere ovunque fra \(36.95\) e \(37.05\). Non ho motivo di preferire un punto: dentro l’intervallo la densità è <b>uniforme</b>.</p>
<div class="box def" data-s="2"><span class="tag">Incertezza standard di lettura</span>Errore massimo \(\Delta=\delta x/2\), quindi \[\stima{\sigma_L=\frac{\delta x}{2\sqrt3}=\frac{\delta x}{\sqrt{12}}}\] Per il termometro \(\sigma_L=0.05/\sqrt3=0.029\approx0.03\gradi\mathrm C\).</div>
<div class="scorri" data-s="3"><table class="dati"><tr><th>strumento</th><th>\(\delta x\)</th><th>\(\Delta\)</th><th>\(\sigma_L\)</th></tr>
<tr><td>termometro</td><td>0.1 °C</td><td>0.05 °C</td><td>0.029 °C</td></tr><tr><td>righello</td><td>1 mm</td><td>0.5 mm</td><td>0.29 mm</td></tr></table></div>
<div class="box att" data-s="4"><span class="tag">L’errore da non fare</span>Dividere per \(\sqrt3\) la risoluzione intera. \(\sqrt3\) va sotto l’errore <b>massimo</b> \(\Delta\); sotto la larghezza totale \(\delta x\) va \(\sqrt{12}\). Se sbagli, l’incertezza raddoppia.</div>`,
      maniglie(P, st) { const g = grafico({ x: [36.78, 37.22], y: [0, 15], in: [1.3, 2.2, 13.4, 5.4] }); return [{ p: g.p(st.t, 0), col: C.teoria, muovi: w => { st.t = clamp(Math.round(g.inv(w)[0] * 200) / 200, 36.855, 37.145); } }]; },
      disegna(P, st) {
        const a = P(0), L = Math.round(st.t * 10 + 1e-7) / 10, s = .05 / Math.sqrt(3), g = grafico({ x: [36.78, 37.22], y: [0, 15], in: [1.3, 2.2, 13.4, 5.4] });
        rett(4.6, 9.3, 6.8, 3.4, C.linea, { al: a, pieno: .5, r: .35, w: 2, bordo: C.muted }); rett(5, 9.7, 6, 2.6, C.stima, { al: a, pieno: .12, r: .15, bordo: false }); scritta(num(L, 1) + ' °C', [8, 11], C.ink, { ui: true, size: 62, al: a, alone: false });
        g.assi({ tx: [36.8, 36.9, 37, 37.1, 37.2], ty: false, dx: 1, nx: 'temperatura vera   [°C]', al: a });
        for (let i = 0; i < 4; i++) { const x = 36.85 + .1 * i; seg(g.p(x, 0), g.p(x, 1.4), C.muted, { al: a * .8, dash: [4, 4], w: 1.6 }); }
        const A = clamp(L - .05, 36.78, 37.22), B = clamp(L + .05, 36.78, 37.22), w = P(1);
        rett(g.X(A), g.Y(0), g.X(B) - g.X(A), mix(.12, g.Y(10) - g.Y(0), w), C.teoria, { al: a, pieno: .32, bordo: false }); spezzata([g.p(A, 0), g.p(A, 10), g.p(B, 10), g.p(B, 0)], C.teoria, { al: w, w: 3 });
        const sx = Math.max(36.78, L - s), dx = Math.min(37.22, L + s); rett(g.X(sx), g.Y(0), g.X(dx) - g.X(sx), g.Y(10) - g.Y(0), C.stima, { al: P(2), pieno: .4, bordo: false });
        freccia(g.p(sx, 6), g.p(dx, 6), C.ink, { al: P(2), doppia: true, w: 2 }); testo('± σ = ± 0.029', g.p((sx + dx) / 2, 6), C.ink, { al: P(2), ui: true, size: 20, dy: -16 }); testo('densità uniforme', g.p((A + B) / 2, 10), C.teoria, { al: w, ui: true, size: 21, dy: -36 });
        testo(num(L - .05, 2), g.p(A, 10), C.ink, { al: w, ui: true, size: 19, dx: -34, dy: 6 }); testo(num(L + .05, 2), g.p(B, 10), C.ink, { al: w, ui: true, size: 19, dx: 34, dy: 6 });
        freccia(g.p(st.t, 14.2), [mix(g.X(st.t), 8, .25), 9.15], C.muted, { al: a * (1 - w), w: 1.8, dash: [5, 5] }); g.vert(st.t, C.teoria, { y: w > .5 ? 1.5 : 12.5, al: a, w: 2 }); testo('vera ' + num(st.t, 3), g.p(st.t, 13.2), C.teoria, { al: a * (1 - w), ui: true, size: 21, dx: 62 });
      }
    },

/* 16 */ {
      titolo: 'Due uniformi sommate fanno un triangolo',
      stato: () => ({ s: .6 }), dur: { 1: 5 },
      html: String.raw`
<p data-s="0">Misuro una lunghezza come differenza di due letture. Ho <b>due</b> errori di lettura indipendenti, \(\dato u\) e \(\due v\), ognuno uniforme fra \(-\Delta\) e \(+\Delta\). Ogni coppia \((u,v)\) è un punto del quadrato, tutti equiprobabili.</p>
<p data-s="1">Quanto vale la somma \(\stima{s=u+v}\)? I punti con la stessa somma stanno su una <b>diagonale</b>. La faccio scorrere e conto i punti: le diagonali al centro sono lunghe, quelle agli angoli cortissime. Esce un <b>triangolo</b>.</p>
<div class="box spiega" data-s="2"><span class="tag">Come con due dadi</span>Il 7 esce più spesso del 12 perché si fa in sei modi invece di uno. Per avere \(s=2\Delta\) servono due errori estremi insieme; per avere \(s\approx0\) basta che si compensino. Trascina il punto e guarda la diagonale.</div>
<p data-s="3">Le varianze si sommano: \[\sigma_s^2=\frac{\Delta^2}{3}+\frac{\Delta^2}{3}=\frac{2\Delta^2}{3}=\frac{L^2}{6}\] perché l’errore massimo è \(L=2\Delta\). È la varianza della <b>triangolare</b>, che ricavo tra un attimo in un altro modo.</p>
<p data-s="4">E la differenza \(u-v\)? Stesso triangolo: \(-v\) è uniforme come \(v\). Se poi sommi tre, quattro, dodici errori, il triangolo si arrotonda in una campana: è l’episodio 8.</p>`,
      maniglie(P, st) { const h = grafico({ x: [-2.2, 2.2], y: [0, .6], in: [1.6, 1.8, 13, 3.6] }); return P(2) > .5 ? [{ p: h.p(st.s, 0), col: C.stima, muovi: w => { st.s = clamp(Math.round(h.inv(w)[0] * 20) / 20, -1.9, 1.9); } }] : []; },
      disegna(P, st) {
        const a = P(0), t = P.lin(1), s = t < 1 ? mix(-2.1, 2.1, t) : mix(2.1, st.s, P(2)), v = t > 0 && (t < 1 || P(2) > 0) ? 1 : 0, dw = .1;
        const q = grafico({ x: [-1, 1], y: [-1, 1], in: [5.2, 7, 5.6, 5.6] }), h = grafico({ x: [-2.2, 2.2], y: [0, .6], in: [1.6, 1.8, 13, 3.6] });
        rett(5.2, 7, 5.6, 5.6, C.muted, { al: a, pieno: .06, w: 1.6 });
        if (v) { const y = (x, k) => clamp(k - x, -1, 1), A = [], B = []; for (let i = 0; i <= 60; i++) { const x = mix(-1, 1, i / 60); if (s - dw - x < 1 && s + dw - x > -1) { A.push(q.p(x, y(x, s + dw))); B.push(q.p(x, y(x, s - dw))); } } if (A.length > 1) poligono([...A, ...B.reverse()], C.stima, { pieno: .3, bordo: false }); }
        COPPIE.forEach(([x, y]) => { const d = v && Math.abs(x + y - s) < dw; punto(q.p(x, y), d ? C.stima : C.dato, { al: a * (d ? 1 : .55), r: d ? 3.6 : 2.4, anello: false }); });
        for (const [z, n] of [[-1, '−Δ'], [0, '0'], [1, '+Δ']]) { scritta(n, [q.X(z), 6.58], C.muted, { ui: true, size: 18, al: a }); scritta(n, [4.98, q.Y(z)], C.muted, { ui: true, size: 18, al: a, align: 'right' }); }
        testo('u', [11.3, 6.6], C.dato, { al: a, size: 24 }); testo('v', [4.4, 12.9], C.due, { al: a, size: 24 });
        h.assi({ tx: [[-2, '−2Δ'], [-1, '−Δ'], [0, '0'], [1, '+Δ'], [2, '+2Δ']], ty: false, nx: 's = u + v', al: a });
        const K = 20, n = Array(K).fill(0); COPPIE.forEach(([x, y]) => n[Math.min(K - 1, Math.floor((x + y + 2) * 5))]++); const X = n.map((_, i) => -1.9 + .2 * i), lim = t < 1 ? s : 3;
        h.isto(X, n.map(z => z / 700 / .2), .2, C.dato, { cresci: i => t > 0 ? clamp((lim - X[i] + .1) / .2) : 0, colore: i => v && t >= 1 && Math.abs(X[i] - s) < .1 ? C.stima : C.dato });
        h.curva(x => tri(x / 2) / 2, C.teoria, { da: -2, a: clamp(lim, -1.99, 2), al: t > 0 ? 1 : 0, w: 3.2 }); if (v) h.vert(s, C.stima, { y: tri(s / 2) / 2, w: 2.6 });
        const w = P(3); freccia(h.p(-.816, .16), h.p(.816, .16), C.ink, { al: w, doppia: true, w: 2.2 }); testo('± σ = ± 0.82 Δ', h.p(0, .16), C.ink, { al: w, ui: true, size: 20, dy: -16 });
        if (v) testo('s = ' + num(s, 2) + ' Δ', [13.2, 9.8], C.stima, { ui: true, size: 24 });
      }
    },

/* 17 */ {
      titolo: 'La triangolare simmetrica',
      html: String.raw`
<p data-s="0">Si usa quando \(x\) cade di sicuro entro \(\pm L\), <b>preferisce il centro</b> e ai bordi non arriva quasi mai. Con \(c\) costante: \[\teoria{f(x)=\begin{cases}c\,(x+L)&-L\le x\lt0\\c\,(L-x)&0\le x\le L\end{cases}}\]</p>
<p data-s="1"><b>Normalizzazione.</b> Due triangoli di base \(L\) e altezza \(cL\): area totale \(cL^2=1\). Quindi \(c=1/L^2\) e il picco vale \(f(0)=1/L\).</p>
<p data-s="2"><b>Aspettazione.</b> \(x\) è dispari, \(f\) è pari, il prodotto \(\errore{x\,f(x)}\) è dispari: l’area negativa a sinistra cancella quella positiva a destra. \(\E[x]=0\).</p>
<p data-s="3"><b>Varianza.</b> \(\errore{x^2f(x)}\) è pari: calcolo metà e raddoppio. \[\begin{aligned}\var(x)&=2\int_0^Lx^2\,\frac{L-x}{L^2}\,dx\\&=\frac{2}{L^2}\Big(\frac{L^4}{3}-\frac{L^4}{4}\Big)=\frac{L^2}{6}\end{aligned}\] Quindi \(\stima{\sigma=L/\sqrt6}\).</p>
<div class="scorri" data-s="4"><p>A parità di errore massimo la varianza è la <b>metà</b> di quella dell’uniforme:</p><table class="dati"><tr><th></th><th>uniforme \(\pm L\)</th><th>triangolare \(\pm L\)</th></tr>
<tr><td>varianza</td><td>\(L^2/3\)</td><td>\(L^2/6\)</td></tr><tr><td>\(\sigma\)</td><td>\(L/\sqrt3=0.577L\)</td><td>\(L/\sqrt6=0.408L\)</td></tr><tr><td>entro \(\pm\sigma\)</td><td>58%</td><td>65%</td></tr></table></div>
<div class="box esame" data-s="5"><span class="tag">Al parziale</span>Una PDF di questa forma era nella prima prova del 2022. Domanda tipica: \(P(0\le x\le L/2)\). Metà area meno il triangolino in coda: \[\tfrac12-\tfrac18=\tfrac38=0.375\]</div>`,
      disegna(P) {
        const a = P(0), g = grafico({ x: [-1.2, 1.2], y: [-.32, 1.2], in: [1.4, 1.2, 13.2, 11.4] }).assi({ tx: [[-1, '−L'], [1, '+L']], ty: false, al: a, size: 21, nx: 'x' }), v = P(2) * (1 - P(3)), w = P(3) * (1 - P(4)), p5 = P(5), s4 = P(4) * (1 - p5);
        scritta('0', g.p(0, 0), C.muted, { ui: true, size: 21, al: a * (1 - v), dy: 20 });
        g.area(tri, -1, 1, C.teoria, { al: a, pieno: .18 }); g.area(tri, 0, .5, C.stima, { al: p5, pieno: .55 }); g.area(tri, .5, 1, C.errore, { al: p5, pieno: .45 });
        const u = 1 / Math.sqrt(3), t = 1 / Math.sqrt(6); g.area(tri, -t, t, C.teoria, { al: s4, pieno: .4 });
        spezzata([g.p(-1, 0), g.p(-1, .5), g.p(1, .5), g.p(1, 0)], C.dato, { al: s4, w: 3 }); testo('uniforme', g.p(-1, .5), C.dato, { al: s4, ui: true, size: 21, dx: 48, dy: -16 }); testo('triangolare', g.p(.36, .7), C.teoria, { al: s4, ui: true, size: 21, dx: 62 });
        freccia(g.p(-t, .3), g.p(t, .3), C.teoria, { al: s4, doppia: true, w: 2.6 }); testo('± 0.408 L', g.p(0, .3), C.ink, { al: s4, ui: true, size: 20, dy: -15 }); freccia(g.p(-u, .12), g.p(u, .12), C.dato, { al: s4, doppia: true, w: 2.6 }); testo('± 0.577 L', g.p(0, .12), C.ink, { al: s4, ui: true, size: 20, dy: -15 });
        g.curva(tri, C.teoria, { da: -1, a: 1, al: a, w: 3.4, n: 200 }); punto(g.p(0, 1), C.teoria, { al: a, r: 6 }); testo(P(1) > .5 ? 'f(0) = 1/L' : 'f(0) = cL', g.p(0, 1), C.ink, { al: a, size: 23, dy: -20 });
        const e = P(1) * (1 - P(2)); testo('cL²/2', g.p(-.3, .3), C.ink, { al: e, size: 24 }); testo('cL²/2', g.p(.3, .3), C.ink, { al: e, size: 24 }); seg(g.p(0, 0), g.p(0, 1), C.teoria, { al: e, dash: [5, 5], w: 1.8 });
        const xf = x => x * tri(x); for (const q of [-1, 1]) g.area(xf, q < 0 ? -1 : 0, q < 0 ? 0 : 1, C.errore, { al: v, pieno: .6 }); g.curva(xf, C.errore, { da: -1, a: 1, al: v, w: 3 }); testo('+', g.p(.45, .12), C.ink, { al: v, ui: true, size: 30 }); testo('−', g.p(-.45, -.12), C.ink, { al: v, ui: true, size: 30 }); testo('x f(x)', g.p(1, .24), C.errore, { al: v, size: 22 });
        const x2 = x => x * x * tri(x); g.area(x2, -1, 1, C.errore, { al: w, pieno: .6 }); g.curva(x2, C.errore, { da: -1, a: 1, al: w, w: 3 }); testo('x² f(x)', g.p(0, .1), C.errore, { al: w, size: 22 }); testo('area = L²/6', g.p(0, .26), C.ink, { al: w, ui: true, size: 24 });
        testo('3/8', g.p(.24, .36), C.ink, { al: p5, ui: true, size: 32 }); testo('1/8', g.p(.64, .12), C.ink, { al: p5, ui: true, size: 24 }); testo('1/2', g.p(-.3, .3), C.ink, { al: p5, ui: true, size: 32 }); testo('L/2', g.p(.5, 0), C.ink, { al: p5, size: 21, dy: 20 }); g.vert(.5, C.ink, { y: .5, al: p5, w: 1.6, dash: [5, 5] });
      }
    },

/* 18 */ {
      titolo: 'Spostare una distribuzione',
      stato: () => ({ x0: 4 }), dur: { 0: 2 },
      html: String.raw`
<p data-s="0">La triangolare è centrata in \(0\). Una massa però non vale zero! Aggiungo una costante a ogni valore: \(\due{x'=x+x_0}\). Il grafico <b>scivola</b> di \(x_0\) senza deformarsi.</p>
<div class="box def" data-s="1"><span class="tag">Regola della traslazione</span>La striscia attorno a \(x\) finisce attorno a \(x+x_0\), con la stessa larghezza e la stessa area. Quindi la densità di \(x'\) è \[\due{f'(x')}=\teoria f(x'-x_0)\] Qui \(f'\) è il nome di un’altra funzione, non una derivata.</div>
<p data-s="2">Il <b>meno</b> è giusto: per sapere quanto vale la nuova densità in \(x'\) torno indietro di \(x_0\) e leggo quella vecchia.</p>
<div class="box ricorda" data-s="3"><span class="tag">Che cosa cambia</span>\[\E[x']=\E[x]+x_0,\qquad\var(x')=\var(x)\] La posizione cambia, la larghezza no: una costante ha varianza zero.</div>
<div class="cursori" data-s="3"><label><span>spostamento \(x_0\)</span> <input type="range" data-st="x0" min="-1" max="5" step="0.1"><output data-out="x0"></output></label></div>
<div class="uscita" data-s="3">Con \(L=1\): \(\E[x']=\) <span data-out="e"></span>, \(\ \sigma=\) 0.408</div>`,
      uscite: st => ({ x0: num(st.x0, 1), e: num(st.x0, 1) }),
      disegna(P, st) {
        const a = P(0), d = st.x0 * a, m = P(1), t = 1 / Math.sqrt(6), g = grafico({ x: [-2.2, 6.2], y: [0, 1.3], in: [1.2, 2.2, 13.6, 10] }).assi({ tx: [-2, -1, 0, 1, 2, 3, 4, 5, 6], ty: false, nx: 'x  e  x′', al: a });
        const T = (z, c, al, o) => { g.area(x => tri(x - z), z - 1, z + 1, c, { al, pieno: o }); spezzata([g.p(z - 1, 0), g.p(z, 1), g.p(z + 1, 0)], c, { al, w: 3.2 }); };
        T(0, C.teoria, a, .28); T(d, C.due, a, .28);
        testo('f(x)', g.p(0, .8), C.teoria, { al: a, size: 24, dx: d < 0 ? 50 : -46 }); testo('f′(x′)', g.p(d, .8), C.due, { al: a, size: 24, dx: d < 0 ? -56 : 58 });
        if (Math.abs(d) > .15) freccia(g.p(0, 1.12), g.p(d, 1.12), C.ink, { al: a, w: 2.4, testo: 'x₀', dy: -16, size: 23 });
        const z = .3, w = .12, s = m * (1 - P(3)); g.area(tri, z - w, z + w, C.teoria, { al: s, pieno: .75 }); g.area(x => tri(x - d), d + z - w, d + z + w, C.due, { al: s, pieno: .75 });
        if (Math.abs(d) > .5) freccia(g.p(d + z - w, .35), g.p(z + w, .35), C.ink, { al: P(2) * (1 - P(3)), w: 2.2, dash: [6, 5], testo: 'indietro di x₀', dy: -16, dx: -6, size: 20 });
        for (const [q, c] of [[0, C.teoria], [d, C.due]]) { freccia(g.p(q - t, .22), g.p(q + t, .22), c, { al: P(3), doppia: true, w: 2.4 }); testo('± σ', g.p(q, .22), C.ink, { al: P(3), dy: -16, size: 21 }); }
      }
    },

/* 19 */ {
      titolo: 'Esercizio: i quintili di una massa',
      html: String.raw`
<p data-s="0">Una massa ha valore di aspettazione \(112\unit g\) ed errore massimo \(\pm1\unit g\), con distribuzione <b>triangolare</b>. Trovare i quintili e \(P(112-\sigma\le m\le112+\sigma)\).</p>
<p data-s="1"><b>Cumulativa</b>, con \(x\) misurata dal centro e \(L=1\unit g\): \[\dato{F(x)=\begin{cases}\dfrac{(x+L)^2}{2L^2}&-L\le x\lt0\\[3mm]1-\dfrac{(x-L)^2}{2L^2}&0\le x\le L\end{cases}}\] Il secondo ramo è l’area totale meno il triangolo che manca a destra.</p>
<p data-s="2"><b>Primo quintile:</b> \((x+L)^2/2L^2=0.2\), da cui \[q_{0.2}=L\,(\sqrt{0.4}-1)=-0.368\unit g\] Aggiungo il centro: \(112-0.368=\stima{111.632\unit g}\).</p>
<p data-s="3">Nello stesso modo \(q_{0.4}=111.894\). Gli altri per <b>simmetria</b>: \(112.106\) e \(112.368\). Agli estremi ci sono \(111\) e \(113\unit g\).</p>
<p data-s="4"><b>Probabilità entro \(\sigma\):</b> \(\sigma=1/\sqrt6=0.408\unit g\). Fuori restano due triangoli: \[P=1-\frac{(L-\sigma)^2}{L^2}=1-0.592^2=0.65\]</p>
<div class="box ricorda" data-s="5"><span class="tag">Confronto</span>Entro \(\pm\sigma\): uniforme 58%, triangolare <b>65%</b>, gaussiana 68%. Più la distribuzione è concentrata al centro, più probabilità cade entro \(\pm\sigma\).</div>`,
      disegna(P) {
        const a = P(0), X = [110.85, 113.15], tx = [111, 111.5, 112, 112.5, 113], g = grafico({ x: X, y: [0, 1.12], in: [1.9, mix(2.4, 8.2, P(1)), 13, mix(9.6, 4.4, P(1))] }).assi({ tx, ty: [0, .5, 1], al: a, ny: 'densità   [1/g]', nx: P(1) < .5 ? 'm   [g]' : '' }), h = grafico({ x: X, y: [0, 1.06], in: [1.9, 1.8, 13, 5] });
        const f = x => tri(x - 112), F = x => Ftri(x - 112), Q = [.2, .4, .6, .8].map(q => 112 + qtri(q)), b = [111, ...Q, 113], p4 = P(4), k = 1 - p4, s = 1 / Math.sqrt(6);
        for (let i = 0; i < 5; i++) { const v = i === 0 ? P(2) : P(3); g.area(f, b[i], b[i + 1], C.dato, { al: v * k, pieno: i % 2 ? .3 : .6 }); testo('20%', g.p([111.42, 111.77, 112, 112.23, 112.58][i], .18), C.ink, { al: v * k, ui: true, size: 18 }); }
        g.area(f, 112 - s, 112 + s, C.stima, { al: p4, pieno: .5 }); testo('65%', g.p(112, .4), C.ink, { al: p4, ui: true, size: 32 }); g.curva(f, C.teoria, { da: 111, a: 113, al: a, w: 3.2 });
        h.assi({ tx, ty: [0, .2, .4, .6, .8, 1], al: P(1), nx: 'm   [g]' }); h.curva(F, C.dato, { al: P(1), w: 3.2 }); testo('cumulativa F', h.p(112.78, .5), C.dato, { al: P(1), ui: true, size: 21 });
        Q.forEach((q, i) => { const v = (i === 0 ? P(2) : P(3)) * k; spezzata([h.p(110.85, .2 * (i + 1)), h.p(q, .2 * (i + 1)), h.p(q, 0)], C.stima, { al: v, w: 2, dash: [6, 5] }); punto(h.p(q, .2 * (i + 1)), C.stima, { al: v, r: 6 }); testo(num(q, 3), h.p(q, .2 * (i + 1)), C.ink, { al: v, ui: true, size: 20, align: 'right', dx: -12, dy: -12 }); });
        for (const [q, t, d] of [[112 - s, 'F = 0.175', 1], [112 + s, 'F = 0.825', 1]]) { punto(h.p(q, F(q)), C.stima, { al: p4, r: 6 }); h.vert(q, C.stima, { y: F(q), al: p4, dash: [5, 5] }); testo(t, h.p(q, F(q)), C.ink, { al: p4, ui: true, size: 20, align: 'left', dx: 12, dy: 10 }); }
        freccia(g.p(112 - s, .14), g.p(112 + s, .14), C.ink, { al: p4, doppia: true, w: 2 });
      }
    },

/* 20 */ {
      titolo: 'Cambio di variabile: l’area si conserva',
      stato: () => ({ x: .7 }), dur: { 1: 2.5, 4: 2.5 },
      html: String.raw`
<p data-s="0">Conosco la densità \(\dato{g(x)}\), ma mi interessa un’altra grandezza \(\due{z=f(x)}\), che cresce con \(x\). Qual è la densità \(\due{h(z)}\)? (Qui \(f\) è la trasformazione, non una PDF.) Esempio: \(\dato{g(x)=2x}\) su \([0,1]\) e \(\due{z=x^2}\).</p>
<p data-s="1">Prendo una striscia su \(x\), la porto sulla curva e poi sull’asse \(z\). Le particelle sono <b>le stesse</b>: se \(x\) è nella prima striscia, \(z\) è nella seconda. Le due aree sono uguali.</p>
<div class="box def" data-s="2"><span class="tag">Conservazione della probabilità</span>\[\dato{g(x)\,dx}=\due{h(z)\,dz}\ \Rightarrow\ \due{h(z)}=\dato{g(x)}\,\left|\frac{dx}{dz}\right|\] Alla fine \(x\) va scritta in funzione di \(z\): \(x=f^{-1}(z)\).</div>
<div class="box spiega" data-s="3"><span class="tag">A che cosa serve il fattore</span>\(|dx/dz|\) corregge la larghezza. Se la striscia arriva <b>allargata</b>, per avere la stessa area deve essere <b>più bassa</b>; se arriva ristretta, più alta. Il modulo tiene \(h\ge0\) anche quando \(z\) decresce.</div>
<p data-s="4">Nell’esempio \(x=\sqrt z\) e \(dx/dz=1/(2\sqrt z)\): \[\due{h(z)}=2\sqrt z\cdot\frac{1}{2\sqrt z}=1\] \(z\) è <b>uniforme</b> fra \(0\) e \(1\). Trascina la striscia: a sinistra larghezza e area cambiano insieme, l’altezza no.</p>`,
      maniglie(P, st) { const g = grafico({ x: [0, 1.05], y: [0, 2.2], in: [6.4, 1.8, 8.8, 3.7] }); return P(4) > .5 ? [{ p: g.p(st.x, 0), col: C.dato, muovi: w => { st.x = clamp(Math.round(g.inv(w)[0] * 50) / 50, .06, .94); } }] : []; },
      disegna(P, st) {
        const a = P(0), x = P(4) > 0 ? mix(.7, st.x, P(4)) : .7, d = .05, g = grafico({ x: [0, 1.05], y: [0, 2.2], in: [6.4, 1.8, 8.8, 3.7] }).assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, 1, 2], al: a, nx: 'x' }), c = grafico({ x: [0, 1.05], y: [0, 1.05], in: [6.4, 6.6, 8.8, 5.9] }).assi({ tx: false, ty: false, assey: true, al: a });
        const y0 = c.Y(0), H = v => 5 - v * 2.2, sx = (z1, z2, al, pieno) => rett(H(1), c.Y(z1), H(0) - H(1), c.Y(z2) - c.Y(z1), C.due, { al, pieno, bordo: false });
        /* pannello di sinistra: h(z) sdraiata */
        seg([H(0), y0], [H(0), c.Y(1.05)], C.muted, { al: a, w: 1.4 }); for (const z of [0, .2, .4, .6, .8, 1]) { seg([H(0), c.Y(z)], [H(0) + .12, c.Y(z)], C.muted, { al: a, w: 1.3 }); scritta(num(z, 1), [H(0) + .55, c.Y(z)], C.muted, { ui: true, size: 17, al: a }); }
        g.area(z => 2 * z, 0, 1, C.dato, { al: a, pieno: .2 }); g.curva(z => 2 * z, C.dato, { a: 1, al: a, w: 3 }); testo('g(x)', g.p(.4, .8), C.dato, { al: a, size: 23, dx: -30, dy: -14 });
        c.curva(z => z * z, C.teoria, { a: 1, al: a, w: 3.2 }); testo('z = x²', c.p(.86, .74), C.teoria, { al: a, size: 24, dx: 48, dy: 8 });
        testo('z', [H(0) + .55, c.Y(1.05) + .2], C.due, { al: a, size: 24 });
        const x1 = x - d, x2 = x + d, u = P.lin(1), p1 = sp(u, 0, .3), p2 = sp(u, .3, .65), p3 = sp(u, .65, 1);
        g.area(z => 2 * z, x1, x2, C.dato, { al: p1, pieno: .75 });
        for (const v of [x1, x2]) { spezzata([g.p(v, 2 * v), c.p(v, v * v)], C.dato, { al: .8, fino: p2, w: 1.6, dash: [5, 5] }); spezzata([c.p(v, v * v), [H(0) + 1, c.Y(v * v)]], C.due, { al: .8, fino: p3, w: 1.6, dash: [5, 5] }); }
        sx(x1 * x1, x2 * x2, p3, .75); sx(0, 1, P(4), .25); spezzata([[H(0), c.Y(0)], [H(1), c.Y(0)], [H(1), c.Y(1)], [H(0), c.Y(1)]], C.due, { al: P(4), w: 3 }); testo('h(z)', [H(1), c.Y(.25)], C.due, { al: P(1), size: 24, dx: -34 });
        const A = x2 * x2 - x1 * x1; testo('area ' + num(A, 2), g.p(x2, x < .3 ? 1.1 : .45), C.ink, { al: p1, ui: true, size: 21, align: x > .72 ? 'right' : 'left', dx: x > .72 ? -78 : 10 }); testo('area ' + num(A, 2), [1.6, c.Y(x * x)], C.ink, { al: p3, ui: true, size: 20 });
        const m = P(3) * (1 - P(4)); testo('dx = 0.10', g.p(x, 0), C.ink, { al: m, size: 21, dy: 48 }); testo('dz = 0.14', [8.4, c.Y((x1 * x1 + x2 * x2) / 2)], C.ink, { al: m, size: 21 });
      }
    },

/* 21 */ {
      titolo: 'Il caso lineare: posizione di un corpo',
      html: String.raw`
<p data-s="0">Un corpo parte da \(a=1\unit m\) con velocità \(b=-1.5\unit{m/s}\). Il tempo trascorso \(\dato x\) ha distribuzione triangolare con \(\E[x]=10.00\unit s\) e \(\sigma=0.41\unit s\). Come è distribuita la posizione finale \(\due{z=a+bx}\)?</p>
<p data-s="1"><b>Il tempo.</b> \(L=\sigma\sqrt6=1.0\unit s\): il dominio va da \(9\) a \(11\unit s\) e il picco è \(1/L=1.00\unit{s^{-1}}\).</p>
<p data-s="2"><b>Gli estremi.</b> \(9\unit s\) va in \(-12.5\unit m\), \(11\unit s\) in \(-15.5\unit m\), il centro in \(1-15=-14\unit m\). Con \(b\lt0\) l’ordine si <b>rovescia</b>.</p>
<div class="box def" data-s="3"><span class="tag">Cambio lineare</span>Da \(x=(z-a)/b\) segue \(|dx/dz|=1/|b|\): \[\due{h(z)}=\frac{1}{|b|}\;\dato g\!\left(\frac{z-a}{b}\right)\] Il picco è \(1.00/1.5=0.67\unit{m^{-1}}\). Le basi si allungano di \(1.5\), le altezze calano di \(1.5\): l’area resta \(1\).</div>
<p data-s="4">Per la larghezza non serve altro: \[\sigma_z=|b|\,\sigma_x=1.5\cdot0.41=0.62\unit m\]</p>
<div class="box att" data-s="5"><span class="tag">Attenzione: refusi nelle slide</span>Nella slide 43 la formula ha \(1/b\) senza modulo. Con \(b=-1.5\) darebbe una densità <b>negativa</b> (curva rossa), impossibile. La slide 44 usa poi il valore giusto, \(0.67\). Sempre nella 43, \(f(y)=a+bx\) va letta \(f(x)=a+bx\).</div>`,
      disegna(P) {
        const a = P(0), g = grafico({ x: [8.2, 11.8], y: [0, 1.15], in: [1.9, mix(2.6, 8.7, P(2)), 13, mix(9.2, 3.8, P(2))] }).assi({ tx: P(1) > .5 ? [8.5, 9, 9.5, 10, 10.5, 11, 11.5] : [10], dx: 1, ty: [0, .5, 1], al: a, ny: 'g(x)   [1/s]', nx: 'x   [s]' }), p5 = P(5);
        const h = grafico({ x: [-16.7, -11.3], y: [mix(0, -.75, p5), .8], in: [1.9, 1.8, 13, 4.6] }), f = x => tri(x - 10), H = z => tri((z + 14) / 1.5) / 1.5, al = P(2);
        h.assi({ tx: [-15.5, -14, -12.5], dx: 1, ty: p5 > .5 ? [-.67, 0, .67] : [0, .33, .67], dy: 2, al, nx: p5 > .5 ? '' : 'z   [m]' });
        g.area(f, 9, 11, C.dato, { al: a, pieno: .25 }); g.curva(f, C.dato, { da: 9, a: 11, al: a, w: 3.2 });
        const ks = P(3) * (1 - P(4)); freccia(g.p(10 - .408, .3), g.p(10 + .408, .3), C.ink, { al: a * (1 - ks), doppia: true, w: 2 }); testo('σ = 0.41 s', g.p(10, .3), C.ink, { al: a * (1 - ks), ui: true, size: 20, dy: -15 });
        const k = P(3); h.area(H, -15.5, -12.5, C.due, { al: k, pieno: .28 }); h.curva(H, C.due, { da: -15.5, a: -12.5, al: k, w: 3.2 }); testo('h(z)   [1/m]', h.p(-12.9, .45), C.due, { al: k, size: 22, dx: 50 });
        /* corrispondenza fra i punti: le linee si incrociano */
        for (const [x, c] of [[9, C.muted], [10, C.muted], [11, C.muted]]) freccia([g.X(x), g.Y(0) - .75], [h.X(1 - 1.5 * x), h.Y(0) + (x === 10 && k > .5 ? (h.Y(.667) - h.Y(0)) * k + .12 : .1)], C.ink, { al: al * (.75 - .4 * k) * (1 - p5), w: 1.8, dash: [6, 5] });
        g.area(f, 10.4, 10.6, C.teoria, { al: ks, pieno: .8 }); h.area(H, -14.9, -14.6, C.teoria, { al: ks, pieno: .8 }); testo('area 0.10', g.p(10.6, .4), C.teoria, { al: ks, ui: true, size: 20, align: 'left', dx: 22, dy: -4 }); testo('area 0.10', h.p(-14.9, .27), C.teoria, { al: ks, ui: true, size: 20, align: 'right', dx: -40, dy: -6 });
        const q = P(4); freccia(h.p(-14.615, .14), h.p(-13.385, .14), C.ink, { al: q * (1 - p5), doppia: true, w: 2 }); testo('± 0.62 m', h.p(-14, .14), C.ink, { al: q * (1 - p5), ui: true, size: 20, dy: -15 });
        h.area(z => -H(z), -15.5, -12.5, C.errore, { al: p5, pieno: .25 }); h.curva(z => -H(z), C.errore, { da: -15.5, a: -12.5, al: p5, w: 2.6, dash: [7, 6] }); testo('senza modulo: impossibile', h.p(-12.25, -.58), C.errore, { al: p5, ui: true, size: 20 });
      }
    },

/* 22 */ {
      titolo: 'Esercizio d’esame, prima parte',
      dur: { 1: 3 },
      html: String.raw`
<p data-s="0">Appello di giugno 2025: \(\teoria{f(x)=k+x/6}\) in \([-1,2]\) e zero altrove. Trovare \(k\), media, moda, deviazione standard, \(P(x\lt0)\) e la cumulativa.</p>
<p data-s="1"><b>1. La costante.</b> L’area deve valere \(1\). Abbasso la retta finché ci arriva: \[\int_{-1}^{2}\Big(k+\frac x6\Big)dx=3k+\frac14=1\ \Rightarrow\ \stima{k=\frac14}\]</p>
<p data-s="2"><b>2. È una vera PDF?</b> Controllo gli estremi: \[f(-1)=\frac14-\frac16=\frac1{12},\quad f(2)=\frac14+\frac13=\frac7{12}\] È una retta, quindi è positiva su <b>tutto</b> il dominio. Va scritto.</p>
<p data-s="3"><b>3. La media.</b> \[\begin{aligned}\mu&=\int_{-1}^{2}x\Big(\frac14+\frac x6\Big)dx\\&=\frac14\cdot\frac{4-1}{2}+\frac16\cdot\frac{8+1}{3}\\&=\frac38+\frac12=\stima{\frac78=0.875}\end{aligned}\]</p>
<p data-s="4"><b>4. La moda.</b> \(f\) cresce sempre: il massimo è all’estremo, \(x=2\). A rigore la moda non è definita, perché non è un massimo interno: conviene scrivere tutt’e due le cose.</p>`,
      disegna(P) {
        const a = P(0), k = P.lin(1) > 0 ? mix(.45, .25, sp(P.lin(1), .05, .9)) : .45, f = x => k + x / 6, g = grafico({ x: [-1.5, 2.5], y: [0, .88], in: [1.7, 1.9, 13.2, 10.2] }), p2 = P(2);
        g.assi({ tx: [-1, 0, 1, 2], ty: [0, .2, .4, .6, .8], al: a, nx: 'x', ny: 'f(x)' });
        g.area(f, -1, 2, C.teoria, { al: a, pieno: .28 }); g.curva(f, C.teoria, { da: -1, a: 2, al: a, w: 3.4 }); g.vert(-1, C.teoria, { y: f(-1), al: a, w: 2.4 }); g.vert(2, C.teoria, { y: f(2), al: a, w: 2.4 });
        testo(P.lin(1) <= 0 ? 'area = ?' : 'area = ' + num(3 * k + .25, 2), g.p(1.05, .16), C.ink, { al: a * (1 - P(3)), ui: true, size: 32 });
        testo(P.lin(1) <= 0 ? 'k = ?' : 'k = ' + num(k, 2), g.p(0, f(0)), C.stima, { al: a, ui: true, size: 24, dx: -44, dy: -18 }); punto(g.p(0, f(0)), C.stima, { al: a, r: 6 });
        punto(g.p(-1, 1 / 12), C.ink, { al: p2, r: 6 }); punto(g.p(2, 7 / 12), C.ink, { al: p2, r: 6 }); testo('1/12', g.p(-1, 1 / 12), C.ink, { al: p2, ui: true, size: 23, dx: -30, dy: -10 }); testo('7/12', g.p(2, 7 / 12), C.ink, { al: p2, ui: true, size: 23, dx: 34 });
        const m = P(3); g.vert(.875, C.stima, { y: f(.875), al: m, w: 3 }); testo('μ = 0.875', g.p(.875, .16), C.stima, { al: m, ui: true, size: 24, dx: -70 });
        const q = P(4); testo('massimo all’estremo', g.p(2, 7 / 12), C.errore, { al: q, ui: true, size: 21, dy: -42, dx: -40 });
      }
    },

/* 23 */ {
      titolo: 'Esercizio d’esame, seconda parte',
      html: String.raw`
<p data-s="0"><b>5. La deviazione standard.</b> Prima \(\E[x^2]\), poi la scorciatoia: \[\E[x^2]=\int_{-1}^{2}x^2\Big(\frac14+\frac x6\Big)dx=\frac34+\frac58=\frac{11}8\] \[\sigma^2=\frac{11}8-\frac{49}{64}=\frac{39}{64}=0.609,\quad\stima{\sigma=0.78}\]</p>
<p data-s="1"><b>6. Probabilità di un valore negativo.</b> \[P(x\lt0)=\int_{-1}^{0}\Big(\frac14+\frac x6\Big)dx=\frac14-\frac1{12}=\stima{\frac16=0.17}\]</p>
<p data-s="2"><b>7. La cumulativa</b>, a tratti su tutto l’asse: \[\dato{F(x)=\begin{cases}0&x\lt-1\\\dfrac{x^2+3x+2}{12}&-1\le x\le2\\1&x\gt2\end{cases}}\] Controlli: \(F(-1)=0\), \(F(2)=12/12=1\), \(F(0)=2/12=1/6\) come al punto 6.</p>
<p data-s="3"><b>8. La mediana</b> (se la chiedono). \(F(x)=0.5\) dà \[x^2+3x-4=0\ \Rightarrow\ x=1\ \text{ oppure }\ x=-4\] \(-4\) è <b>fuori dal dominio</b>: si scarta, dicendolo. \(\stima{\text{Mediana}=1}\).</p>
<div class="box spiega" data-s="4"><span class="tag">Controllo di buon senso</span>La densità cresce verso destra, la coda è a sinistra: la media (\(0.875\)) deve stare a sinistra della mediana (\(1\)). E \(\sigma=0.78\) è minore di metà dominio, \(1.5\).</div>`,
      disegna(P) {
        const a = P(0), X = [-1.5, 2.5], g = grafico({ x: X, y: [0, .72], in: [1.9, mix(2.4, 7.9, P(2)), 13, mix(9.4, 4.5, P(2))] }).assi({ nx: P(2) < .5 ? 'x' : '', tx: [-1, 0, 1, 2], ty: [0, .2, .4, .6], al: a, ny: 'densità f' }), h = grafico({ x: X, y: [0, 1.08], in: [1.9, 1.8, 13, 4.7] }), p1 = P(1) * (1 - P(3)), k0 = a * (1 - P(1)), p3 = P(3);
        g.area(fe, -1, 2, C.teoria, { al: a, pieno: .2 }); g.area(fe, .875 - SE, .875 + SE, C.stima, { al: k0, pieno: .4 }); g.area(fe, -1, 0, C.dato, { al: p1, pieno: .7 }); g.area(fe, -1, 1, C.dato, { al: p3, pieno: .6 });
        spezzata([g.p(-1.5, 0), g.p(-1, 0), g.p(-1, 1 / 12), g.p(2, 7 / 12), g.p(2, 0), g.p(2.5, 0)], C.teoria, { al: a, w: 3.2 });
        const mu = clamp(k0 + P(4)); g.vert(.875, C.stima, { y: fe(.875), al: mu, w: 2.6 }); testo('μ', g.p(.875, fe(.875)), C.stima, { al: mu, dy: -18, size: 23, dx: -4 });
        freccia(g.p(.875 - SE, .13), g.p(.875 + SE, .13), C.ink, { al: k0, doppia: true, w: 2.2 }); testo('σ = 0.78', g.p(1.27, .13), C.ink, { al: k0, ui: true, size: 21, dy: -16 });
        testo('1/6', g.p(-.38, .08), C.ink, { al: p1, ui: true, size: 24 }); testo('50%', g.p(.45, .12), C.ink, { al: p3, ui: true, size: 26 }); testo('50%', g.p(1.5, .2), C.ink, { al: p3, ui: true, size: 26 });
        const k = P(2); h.assi({ tx: [-1, 0, 1, 2], ty: [0, .5, 1], al: k, nx: 'x' }); h.curva(Fe, C.dato, { al: k, w: 3.2, n: 320 }); testo('cumulativa F', h.p(-.55, .72), C.dato, { al: k, ui: true, size: 21 });
        const q = k * (1 - p3); punto(h.p(0, 1 / 6), C.dato, { al: q, r: 7 }); testo('F(0) = 1/6', h.p(0, 1 / 6), C.ink, { al: q, ui: true, size: 21, dx: 62, dy: 10 }); seg(g.p(0, 0), h.p(0, 1 / 6), C.dato, { al: q * .7, dash: [4, 5], w: 1.5 });
        spezzata([h.p(-1.5, .5), h.p(1, .5), h.p(1, 0)], C.stima, { al: p3, w: 2.2, dash: [6, 5] }); punto(h.p(1, .5), C.stima, { al: p3, r: 7 }); testo('mediana = 1', h.p(1, .5), C.ink, { al: p3, ui: true, size: 22, dx: 72, dy: 12 }); g.vert(1, C.dato, { y: fe(1), al: p3, w: 2.4 });
      }
    },

/* 24 */ {
      titolo: 'La ricetta, applicata a f(x) = x/2',
      html: String.raw`
<p data-s="0">Appello di febbraio 2026: \(\teoria{f(x)=x/2}\) in \([0,2]\), zero altrove. Prova da solo a ogni passo, poi controlla il risultato.</p>
<ol>
<li data-s="1"><b>Normalizza</b> e scrivi che \(f\ge0\): \[\int_0^2\frac x2\,dx=\frac{x^2}4\bigg|_0^2=1\]</li>
<li data-s="2"><b>Media e moda:</b> \[\mu=\int_0^2x\cdot\frac x2\,dx=\frac{x^3}6\bigg|_0^2=\frac43=1.33\] Moda all’estremo \(x=2\), a rigore non definita.</li>
<li data-s="3"><b>Varianza:</b> \(\E[x^2]=2\), quindi \(\sigma^2=2-16/9=2/9\) e \(\sigma=0.47\).</li>
<li data-s="4"><b>Cumulativa</b> a tratti: \(0\) per \(x\lt0\), \(F=x^2/4\) fra \(0\) e \(2\), \(1\) per \(x\gt2\).</li>
<li data-s="5"><b>Probabilità:</b> \(P(x\lt1)=F(1)-F(0)=0.25\).</li>
<li data-s="6"><b>Mediana e quantili:</b> \(F=0.5\) dà \(\sqrt2=1.41\); il terzo decile, \(F=0.3\), dà \(\sqrt{1.2}=1.10\).</li></ol>
<div class="box att" data-s="7"><span class="tag">Errori che costano punti</span><ul><li>Dare \(F\) solo dentro il dominio, senza i tratti \(0\) e \(1\).</li><li>Tenere la radice che cade fuori dal dominio.</li><li>Con una PDF a tratti, far ripartire \(F\) da zero nel secondo tratto: deve partire dal valore già accumulato.</li><li>Dimenticare di sottrarre \(\mu^2\) nella varianza.</li></ul></div>`,
      disegna(P) {
        const a = P(0), X = [-.35, 2.5], f = x => x < 0 || x > 2 ? 0 : x / 2, F = x => x <= 0 ? 0 : x >= 2 ? 1 : x * x / 4, s = Math.sqrt(2) / 3, m = 4 / 3, g = grafico({ x: X, y: [0, 1.15], in: [1.9, mix(2.4, 7.9, P(4)), 13, mix(9.4, 4.5, P(4))] }).assi({ nx: P(4) < .5 ? 'x' : '', tx: [0, .5, 1, 1.5, 2], ty: [0, .5, 1], al: a, ny: 'densità f' }), h = grafico({ x: X, y: [0, 1.08], in: [1.9, 1.8, 13, 4.7] });
        g.area(f, 0, 2, C.teoria, { al: P(1), pieno: .25 }); testo('area = 1', g.p(1.35, .24), C.ink, { al: P(1) * (1 - P(2)), ui: true, size: 26 });
        g.area(f, m - s, m + s, C.stima, { al: P(3) * (1 - P(5)), pieno: .35 }); g.area(f, 0, 1, C.dato, { al: P(5), pieno: .65 }); testo('1/4', g.p(.7, .13), C.ink, { al: P(5), ui: true, size: 24 });
        spezzata([g.p(-.35, 0), g.p(0, 0), g.p(2, 1), g.p(2, 0), g.p(2.5, 0)], C.teoria, { al: a, w: 3.2 });
        g.vert(m, C.stima, { y: f(m), al: P(2), w: 2.8 }); testo('μ = 1.33', g.p(m, f(m)), C.stima, { al: P(2), ui: true, size: 22, dy: -14, dx: -48 }); punto(g.p(2, 1), C.errore, { al: P(2), r: 6 }); testo('moda (all’estremo)', g.p(2, 1), C.errore, { al: P(2), ui: true, size: 19, dy: -18, dx: -20 });
        freccia(g.p(m - s, .14), g.p(m + s, .14), C.ink, { al: P(3) * (1 - P(5)), doppia: true, w: 2.2 }); testo('σ = 0.47', g.p(m + s / 2, .14), C.ink, { al: P(3) * (1 - P(5)), ui: true, size: 20, dy: -16 });
        const k = P(4); h.assi({ tx: [0, .5, 1, 1.5, 2], ty: [0, .5, 1], al: k, nx: 'x' }); h.curva(F, C.dato, { al: k, w: 3.2, n: 320 }); testo('cumulativa F', h.p(.3, .72), C.dato, { al: k, ui: true, size: 21 });
        punto(h.p(1, .25), C.dato, { al: P(5), r: 7 }); testo('F(1) = 0.25', h.p(1, .25), C.ink, { al: P(5) * (1 - P(6)), ui: true, size: 20, align: 'left', dx: 16, dy: 14 });
        const q = P(6); for (const [p, x, t] of [[.5, Math.SQRT2, '1.41'], [.3, Math.sqrt(1.2), '1.10']]) { spezzata([h.p(-.35, p), h.p(x, p), h.p(x, 0)], C.stima, { al: q, w: 2, dash: [6, 5] }); punto(h.p(x, p), C.stima, { al: q, r: 6 }); testo(t, h.p(x, p), C.ink, { al: q, ui: true, size: 21, align: 'right', dx: -10, dy: -13 }); }
      }
    },

/* 25 */ {
      titolo: 'Mettiti alla prova',
      html: String.raw`
<p data-s="0">Rispondi, poi vai avanti per la spiegazione.</p>
<div class="domanda" data-s="0"><p><b>1.</b> \(f(x)=x/8\) in \([0,4]\). Quanto vale \(P(x=2)\)?</p>
<button data-r="no">0.25</button><button data-r="si">0</button><button data-r="no">0.5</button></div>
<p data-s="1">Un punto non ha area: <b>zero</b>. \(0.25\) è il valore della <b>densità</b> in \(2\), e per coincidenza anche \(P(x\lt2)=F(2)=2^2/16=0.25\). Tieni distinte le due cose.</p>
<div class="domanda" data-s="1"><p><b>2.</b> Un calibro digitale segna \(0.02\unit{mm}\) di risoluzione. L’incertezza standard di lettura è…</p>
<button data-r="no">0.010 mm</button><button data-r="no">0.012 mm</button><button data-r="si">0.006 mm</button></div>
<p data-s="2">Errore massimo \(\Delta=0.01\unit{mm}\), quindi \(\sigma_L=0.01/\sqrt3=\) <b>0.0058 mm</b>. Con \(0.012\) hai diviso per \(\sqrt3\) la larghezza intera.</p>
<div class="domanda" data-s="2"><p><b>3.</b> Raddoppi una variabile: \(z=2x\). Il picco della densità…</p>
<button data-r="no">raddoppia</button><button data-r="no">resta uguale</button><button data-r="si">si dimezza</button></div>
<p data-s="3">Le strisce diventano larghe il doppio e l’area non cambia: \(h(z)=g(z/2)/2\). Il picco si <b>dimezza</b>, \(\sigma\) raddoppia.</p>
<div class="domanda" data-s="3"><p><b>4.</b> \(f(x)=2x\) in \([0,1]\). La media è \(0.667\), la mediana \(0.707\). Dove cade più probabilità?</p>
<button data-r="si">a destra della media</button><button data-r="no">a sinistra della media</button><button data-r="no">metà e metà</button></div>
<p data-s="4">\(F(2/3)=4/9=0.444\): a sinistra della media c’è il \(44\%\), a destra il <b>56%</b>. Metà e metà vale per la mediana.</p>
<p data-s="5">Sommando due errori uniformi hai trovato un triangolo. Sommandone tanti arriva la distribuzione più importante di tutte: la <b>gaussiana</b>, nel prossimo episodio.</p>
<div class="box ricorda" data-s="6"><span class="tag">In tre righe</span>La probabilità è un’area sotto la densità; un punto vale zero. La cumulativa trasforma ogni domanda in una sottrazione, o in un’equazione da risolvere. Cambiando variabile, l’area di ogni striscia si conserva.</div>`,
      disegna(P) {
        const p1 = P(1), a1 = P(0) * (1 - P(2)), a2 = P(2) * (1 - P(3)), a3 = P(3) * (1 - P(4)), a4 = P(4) * (1 - P(5)), a5 = P(5), Z = [1.7, 2, 13.2, 9.8];
        if (a1 > 0) { const g = grafico({ x: [0, 4.4], y: [0, .58], in: Z }).assi({ tx: [0, 1, 2, 3, 4], nx: 'x', ny: 'f(x)', al: a1 }); g.area(x => x / 8, 0, 2, C.dato, { al: a1 * p1, pieno: .4 }); g.curva(x => x / 8, C.teoria, { a: 4, al: a1, w: 3.4 }); g.vert(4, C.teoria, { y: .5, al: a1, w: 3 }); g.vert(2, C.dato, { y: .25, al: a1, w: 3 }); testo(p1 > .5 ? 'altezza 0.25, area 0' : 'P(x = 2) = ?', g.p(2, .25), C.ink, { al: a1, ui: true, size: 24, dy: -26, align: 'right', dx: 0 }); testo('area 0.25', g.p(1.4, .06), C.ink, { al: a1 * p1, ui: true, size: 24 }); }
        if (a2 > 0) { const g = grafico({ x: [-.016, .016], y: [0, 68], in: Z }).assi({ tx: [-.01, 0, .01], ty: false, dx: 2, nx: 'errore di lettura   [mm]', al: a2 }), s = .01 / Math.sqrt(3); g.area(() => 50, -.01, .01, C.teoria, { al: a2, pieno: .25 }); g.area(() => 50, -s, s, C.stima, { al: a2, pieno: .4 }); spezzata([g.p(-.016, 0), g.p(-.01, 0), g.p(-.01, 50), g.p(.01, 50), g.p(.01, 0), g.p(.016, 0)], C.teoria, { al: a2, w: 3.4 }); freccia(g.p(-s, 25), g.p(s, 25), C.ink, { al: a2, doppia: true, w: 2.4 }); testo('± 0.0058', g.p(0, 25), C.ink, { al: a2, ui: true, size: 25, dy: -20 }); freccia(g.p(-.01, 57), g.p(.01, 57), C.ink, { al: a2, doppia: true, w: 2 }); testo('risoluzione 0.02', g.p(0, 57), C.ink, { al: a2, ui: true, size: 22, dy: -18 }); }
        if (a3 > 0) { const g = grafico({ x: [0, 6.4], y: [0, 1.15], in: Z }).assi({ tx: [0, 1, 2, 3, 4, 5, 6], ty: [0, .5, 1], nx: 'x  e  z', ny: 'densità', al: a3 }), f = x => tri(x - 2), h = z => tri(z / 2 - 2) / 2; g.area(f, 1, 3, C.dato, { al: a3, pieno: .35 }); g.curva(f, C.dato, { da: 1, a: 3, al: a3, w: 3.4 }); g.area(h, 2, 6, C.due, { al: a3, pieno: .3 }); g.curva(h, C.due, { da: 2, a: 6, al: a3, w: 3.4 }); testo('x', g.p(2, 1), C.dato, { al: a3, size: 26, dy: -20 }); testo('z = 2x', g.p(4, .5), C.due, { al: a3, size: 26, dy: -22, dx: 14 }); }
        if (a4 > 0) { const g = grafico({ x: [0, 1.08], y: [0, 2.25], in: Z }).assi({ tx: [0, .2, .4, .6, .8, 1], ty: [0, 1, 2], nx: 'x', ny: 'f(x)', al: a4 }); g.area(f2, 0, MU, C.dato, { al: a4, pieno: .35 }); g.area(f2, MU, 1, C.stima, { al: a4, pieno: .5 }); g.curva(x => 2 * x, C.teoria, { a: 1, al: a4, w: 3.4 }); g.vert(MU, C.ink, { y: 4 / 3, al: a4 }); testo('media', g.p(MU, 4 / 3), C.ink, { al: a4, ui: true, size: 22, dy: -14, dx: -34 }); testo('44%', g.p(.48, .4), C.ink, { al: a4, ui: true, size: 30 }); testo('56%', g.p(.84, .6), C.ink, { al: a4, ui: true, size: 30 }); }
        if (a5 > 0) { /* somma di 1, 2 e 8 uniformi, tutte con la stessa σ */
          const g = grafico({ x: [-3, 3], y: [0, .46], in: Z }).assi({ tx: [[-2, '−2σ'], [-1, '−σ'], [0, '0'], [1, '+σ'], [2, '+2σ']], ty: false, al: a5 }), q = Math.sqrt(3), r = Math.sqrt(6);
          g.area(x => M.pdfN(x), -3, 3, C.teoria, { al: a5, pieno: .2 }); spezzata([g.p(-q, 0), g.p(-q, 1 / (2 * q)), g.p(q, 1 / (2 * q)), g.p(q, 0)], C.errore, { al: a5, w: 2.6 }); g.curva(x => tri(x / r) / r, C.dato, { da: -r, a: r, al: a5, w: 2.6 }); g.curva(x => M.pdfN(x), C.teoria, { al: a5, w: 3.8 });
          testo('un errore', g.p(-q, .22), C.errore, { al: a5, ui: true, size: 21, dx: -52 }); testo('due errori', g.p(0, .41), C.dato, { al: a5, ui: true, size: 21, dy: -14 }); testo('tanti errori:', g.p(2.42, .2), C.teoria, { al: a5, ui: true, size: 21 }); testo('gaussiana', g.p(2.42, .172), C.teoria, { al: a5, ui: true, size: 21 }); }
      }
    }
    ]
  });
}
