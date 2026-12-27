/* Episodio 8 · La gaussiana (capitolo 9 del riassunto) */
{
  const { C, clamp, mix, sp, num, somma, pdfN, cdfN, invN, caso, seg, spezzata, poligono, rett, punto, cerchio, freccia, graffa, testo, scritta, didascalia, formula, grafico, tabella } = M;

  /* densità della somma di n variabili uniformi, standardizzata (media 0, varianza 1) */
  const fatt = n => n < 2 ? 1 : n * fatt(n - 1), bin = (n, k) => fatt(n) / fatt(k) / fatt(n - k);
  const sommaUnif = n => { const q = Math.sqrt(n / 12); return z => { const x = z * q + n / 2; if (x <= 0 || x >= n) return 0; if (n === 1) return q; let t = 0; for (let k = 0; k <= Math.floor(x); k++) t += (k % 2 ? -1 : 1) * bin(n, k) * (x - k) ** (n - 1); return Math.max(0, t / fatt(n - 1) * q); }; };
  /* misure simulate: ognuna è la somma di 12 piccoli errori uniformi */
  const rs = caso(4), MIS = Array.from({ length: 600 }, () => somma(Array.from({ length: 12 }, () => rs() - .5)));
  const conta = (k, lim) => { const v = Array(lim * 4).fill(0); for (let i = 0; i < k; i++) { const j = Math.floor((MIS[i] + lim) * 2); if (j >= 0 && j < v.length) v[j]++; } return v; };
  const CENTRI = Array.from({ length: 16 }, (_, i) => -3.75 + i * .5);

  /* istogramma delle slide 17-21: N = 70 */
  const XI = [1, 2, 3, 4, 5, 6, 7], NI = [4, 8, 14, 25, 13, 4, 2], N = somma(NI), XM = somma(XI.map((x, i) => x * NI[i])) / N;
  const SX = Math.sqrt(somma(XI.map((x, i) => NI[i] * (x - XM) ** 2)) / (N - 1));

  /* pezzo della tavola della normale usato sulla scena */
  const COLT = [0, 1, 2, 3, 4, 5], tavola = righe => [['z', ...COLT.map(c => '0.0' + c)], ...righe.map(r => [r.toFixed(1), ...COLT.map(c => cdfN(r + c / 100).toFixed(4))])];

  LEZIONE({
    id: 'ep08', slides: [

/* 1 */ {
      titolo: 'Perché la campana è dappertutto',
      dur: { 1: 5 },
      html: String.raw`
<p class="lead" data-s="0">Ripeti cento volte la stessa misura e fai l’istogramma. Il periodo di un pendolo, la lunghezza di un cubo, la velocità del suono: quasi sempre esce la stessa forma.</p>
<p data-s="1">Guarda \(\dato{600}\) misure simulate che arrivano una alla volta. All’inizio sembrano messe a caso, poi l’istogramma prende la forma di una <b>campana</b>.</p>
<p data-s="2">La curva \(\teoria{\text{ocra}}\) è la <b>gaussiana</b>. Non l’ho adattata a mano: è quella che la teoria prevede per queste misure.</p>
<div data-s="3"><p>Alla fine dell’episodio saprai:</p><ul>
<li>perché la gaussiana compare quando si sommano tanti piccoli errori;</li>
<li>calcolare una probabilità con la <b>tavola</b>, oppure con la tabella di \(\Erf\);</li>
<li>disegnare la gaussiana <b>sopra un istogramma</b> e trovarne i quartili (esercizio 2 del parziale);</li>
<li>dire se due misure sono <b>compatibili</b>, con un numero e non a occhio.</li></ul></div>`,
      disegna(P) {
        const g = grafico({ x: [-4, 4], y: [0, 140], in: [1.6, 1.8, 13.4, 10] }).assi({ nx: 'errore della misura', ny: 'numero di misure', al: P(0) });
        const k = Math.round(12 + 588 * P.lin(1));
        g.isto(CENTRI, conta(k, 4), .5, C.dato);
        g.curva(x => 600 * .5 * pdfN(x), C.teoria, { fino: P(2), w: 3.4 });
        didascalia(`misure raccolte: ${k}`, P(0));
      }
    },

/* 2 */ {
      titolo: 'Il teorema del limite centrale',
      html: String.raw`
<p data-s="0">Scrivo una misura come valore vero più errore: \(x=\teoria{\mu}+\errore{\epsilon}\). Di solito l’errore non ha una causa sola: vibrazioni, riflessi, corrente d’aria, lettura della scala…
\[\errore{\epsilon}=\errore{\epsilon_1}+\errore{\epsilon_2}+\dots+\errore{\epsilon_K}\]
Parto dal caso peggiore: \(K=1\), un solo errore <b>uniforme</b>, piatto come una tavola. Niente campana.</p>
<p data-s="1">Sommo <b>due</b> errori uniformi: la distribuzione diventa un <b>triangolo</b>. Per finire all’estremo servono due errori estremi insieme, ed è raro.</p>
<p data-s="2">Con <b>tre</b> si vede già la curva a campana.</p>
<p data-s="3">Con <b>dodici</b> la differenza dalla gaussiana (linea tratteggiata) non si distingue più a occhio.</p>
<div class="box def" data-s="4"><span class="tag">Teorema del limite centrale</span>Se l’errore è somma di <b>numerose</b> componenti <b>indipendenti</b> con varianza finita (e code limitate), la variabile \[\lambda=\frac{x-\teoria{\mu}}{\teoria{\sigma}},\qquad \teoria{\sigma}^2=\sum_k\sigma_k^2\] tende, per \(K\to\infty\), alla densità normale \[\Nor(\lambda)=\frac{1}{\sqrt{2\pi}}\,e^{-\lambda^2/2}\] <b>qualunque</b> sia la forma delle singole componenti.</div>`,
      disegna(P) {
        const g = grafico({ x: [-3.6, 3.6], y: [0, .45], in: [1.6, 1.8, 13.4, 9.6] }).assi({ tx: [-3, -2, -1, 0, 1, 2, 3], ty: [0, .1, .2, .3, .4], nx: 'λ = (x − μ)/σ', ny: 'densità di probabilità', al: P(0) });
        const f = [1, 2, 3, 12].map(sommaUnif), h = z => { let y = f[0](z); for (let k = 1; k < 4; k++) y = mix(y, f[k](z), P(k)); return y; };
        g.area(h, -3.6, 3.6, C.errore, { al: P(0), pieno: .22, n: 260 }); g.curva(h, C.errore, { al: P(0), n: 400 });
        g.curva(z => pdfN(z), C.teoria, { al: .35 * P(0) + .65 * P(3), dash: [8, 7], w: 2.4 });
        const K = P(3) > .5 ? 12 : P(2) > .5 ? 3 : P(1) > .5 ? 2 : 1;
        didascalia(`somma di K = ${K} error${K > 1 ? 'i uniformi indipendenti' : 'e uniforme'}`, P(0));
        testo('gaussiana', g.p(-2.35, .13), C.teoria, { ui: true, al: P(0) });
      }
    },

/* 3 */ {
      titolo: 'In parole semplici: contare i modi',
      html: String.raw`
<p data-s="0">Perché il centro vince sempre? Immagina che l’errore sia fatto di <b>10 colpetti</b> uguali, ognuno a caso in avanti (\(+1\)) o indietro (\(-1\)).</p>
<p data-s="1">Per finire in \(+10\) c’è <b>un solo modo</b>: tutti e dieci in avanti.</p>
<p data-s="2">Per finire in \(0\) bastano cinque avanti e cinque indietro, <b>in qualsiasi ordine</b>: i modi sono \(\binom{10}{5}=252\).</p>
<p data-s="3">Se conto i modi per ogni arrivo ottengo \(1, 10, 45, 120, 210, 252, 210,\dots\): la campana è già qui.</p>
<div class="box spiega" data-s="4"><span class="tag">In parole semplici</span>Il centro non è “preferito” da nessuna forza. È solo il posto che si può raggiungere <b>in più modi</b>; per arrivare lontano gli errori devono mettersi tutti d’accordo.</div>`,
      disegna(P) {
        const g = grafico({ x: [-11, 11], y: [0, 290], in: [1.2, 1.8, 13.8, 5.4] }).assi({ tx: [-10, -8, -6, -4, -2, 0, 2, 4, 6, 8, 10], ty: false, nx: 'posizione dopo 10 colpetti', al: P(0) });
        const xs = Array.from({ length: 11 }, (_, k) => -10 + 2 * k), n = xs.map((_, k) => bin(10, k));
        const vis = i => i === 10 ? P(1) : i === 5 ? P(2) : P(3);
        g.isto(xs, n, 2, C.dato, { cresci: vis, colore: i => i === 5 ? C.teoria : i === 10 ? C.errore : C.dato });
        xs.forEach((x, i) => scritta(n[i], g.p(x, n[i] + 13), C.ink, { ui: true, size: 18, al: vis(i) }));
        /* un esempio di percorso */
        const y0 = 12.1, dy = .42, perc = (v, al, col) => { let x = 0; const pt = [[g.X(0), y0]]; v.forEach((d, i) => { x += d; pt.push([g.X(x), y0 - dy * (i + 1)]); }); spezzata(pt, col, { fino: al, w: 3 }); punto(pt[Math.round(al * 10)], col, { al: al > .01 ? 1 : 0, r: 6 }); };
        punto([g.X(0), y0], C.ink, { al: P(0) }); testo('partenza', [g.X(0), y0], C.ink, { ui: true, al: P(0), dx: -62 });
        perc(Array(10).fill(1), P(1), C.errore);
        perc([1, -1, -1, 1, 1, -1, -1, -1, 1, 1], P(2), C.teoria);
        perc([-1, -1, 1, -1, 1, 1, 1, -1, 1, -1], P(2), C.teoria);
        testo('1 modo', [g.X(9), 11], C.errore, { ui: true, al: P(1) }); testo('252 modi', [g.X(-5.4), 9.4], C.teoria, { ui: true, al: P(2) });
      }
    },

/* 4 */ {
      titolo: 'Standardizzare: contare in sigma',
      html: String.raw`
<p data-s="0">Una variabile gaussiana \(x\) ha due parametri: il centro \(\teoria{\mu}\) e la larghezza \(\teoria{\sigma}\). Qui \(\teoria{\mu}=50\unit{mm}\) e \(\teoria{\sigma}=2\unit{mm}\).</p>
<p data-s="1"><b>Primo passo:</b> tolgo la media. \(x-\teoria{\mu}\) è centrata in zero, con la stessa forma.</p>
<p data-s="2"><b>Secondo passo:</b> divido per \(\teoria{\sigma}\). La curva si stringe a larghezza \(1\) e si alza, perché l’area deve restare \(1\).</p>
<div class="box def" data-s="3"><span class="tag">Variabile standardizzata</span>\[\lambda=\frac{x-\teoria{\mu}}{\teoria{\sigma}}\] dice <b>di quante deviazioni standard</b> \(x\) dista dalla media. È un numero puro. Un valore \(x=53\unit{mm}\) ha \(\lambda=\frac{53-50}{2}=1.5\).</div>
<div class="box def" data-s="4"><span class="tag">Gaussiana di x</span>Tornando indietro con \(x=\mu+\sigma\lambda\) devo moltiplicare per \(|d\lambda/dx|=1/\sigma\): \[\Nor(x;\mu,\sigma)=\frac{1}{\sqrt{2\pi}\,\teoria{\sigma}}\;e^{-\frac12\left(\frac{x-\teoria{\mu}}{\teoria{\sigma}}\right)^2}\] Ha le unità di \(1/x\): qui \(\mathrm{mm}^{-1}\).</div>`,
      disegna(P) {
        /* asse unico da -5 a 58: mostro la curva che si sposta e si stringe, con l'asse che cambia etichette */
        const p1 = P(1), p2 = P(2), sig = mix(2, 1, p2), al = P(0);
        const g = grafico({ x: [-6.6, 6.6], y: [0, .46], in: [1.2, 2.2, 13.8, 8.2] });
        const et = p2 > .5 ? [-6, -4, -2, 0, 2, 4, 6].map(v => [v, num(v, 0)]) : p1 > .5 ? [-6, -4, -2, 0, 2, 4, 6].map(v => [v, num(v, 0)]) : [-6, -4, -2, 0, 2, 4, 6].map(v => [v, String(50 + v)]);
        g.assi({ tx: et, ty: false, nx: p2 > .5 ? 'λ = (x − μ)/σ' : p1 > .5 ? 'x − μ   [mm]' : 'x   [mm]', al });
        g.area(x => pdfN(x, 0, sig), -6.6, 6.6, C.teoria, { al, pieno: .2 }); g.curva(x => pdfN(x, 0, sig), C.teoria, { al, w: 3.2 });
        g.vert(0, C.teoria, { al, y: pdfN(0, 0, sig), dash: [5, 5], testo: p1 > .5 ? '0' : 'μ = 50', size: 22 });
        const y = pdfN(sig, 0, sig); freccia(g.p(0, y), g.p(sig, y), C.ink, { al, doppia: true, w: 2 }); testo(p2 > .5 ? '1' : 'σ = 2', g.p(sig / 2, y), C.ink, { al, dy: 16, size: 21 });
        const xv = 3 / 2 * sig; punto(g.p(xv, 0), C.dato, { al: P(3), r: 7 }); testo(p2 > .5 ? 'x = 53 mm  →  λ = 1.5' : 'x = 53 mm', g.p(xv, 0), C.dato, { al: P(3), dy: -24, dx: 86, ui: true, size: 21 });
        formula(String.raw`\Nor(x;\mu,\sigma)=\frac{1}{\sqrt{2\pi}\,\sigma}\,e^{-\frac12\left(\frac{x-\mu}{\sigma}\right)^2}`, [8, 12.1], { al: P(4), size: 25 });
        didascalia(p2 > .5 ? 'divido per σ: larghezza 1' : p1 > .5 ? 'tolgo μ: centro in 0' : 'μ = 50 mm, σ = 2 mm', al * (1 - P(4)));
      }
    },

/* 5 */ {
      titolo: 'Prova tu: che cosa fanno μ e σ',
      stato: () => ({ mu: 0, sig: 1 }),
      html: String.raw`
<p data-s="0">Muovi i due cursori. La curva tratteggiata è quella di partenza (\(\mu=0,\ \sigma=1\)).</p>
<div class="cursori" data-s="0">
<label><span>centro \(\mu\)</span> <input type="range" data-st="mu" min="-3" max="3" step="0.1"><output data-out="mu"></output></label>
<label><span>larghezza \(\sigma\)</span> <input type="range" data-st="sig" min="0.4" max="2.5" step="0.05"><output data-out="sig"></output></label></div>
<div class="uscita" data-s="0">Altezza del picco, \(1/(\sqrt{2\pi}\,\sigma)\): <span data-out="picco"></span></div>
<p data-s="1"><b>\(\mu\) sposta</b> la curva senza deformarla. <b>\(\sigma\) la allarga</b> e, insieme, la abbassa: l’area sotto la curva deve restare \(1\).</p>
<div class="box ricorda" data-s="2"><span class="tag">Da ricordare</span>\[\E[x]=\mu,\qquad \var(x)=\sigma^2,\qquad \text{picco}=\frac{1}{\sqrt{2\pi}\,\sigma}\approx\frac{0.4}{\sigma}\] Se raddoppi \(\sigma\), il picco si dimezza.</div>`,
      uscite: st => ({ mu: num(st.mu, 1), sig: num(st.sig, 2), picco: num(pdfN(0, 0, st.sig), 3) }),
      disegna(P, st) {
        const g = grafico({ x: [-6, 6], y: [0, 1.05], in: [1.7, 1.8, 13.2, 10.6] }).assi({ nx: 'x', ny: 'densità di probabilità', al: P(0) });
        g.curva(x => pdfN(x), C.muted, { dash: [7, 6], w: 2, al: P(0) });
        g.area(x => pdfN(x, st.mu, st.sig), -6, 6, C.teoria, { al: P(0), pieno: .24, n: 240 }); g.curva(x => pdfN(x, st.mu, st.sig), C.teoria, { al: P(0), w: 3.2, n: 400 });
        const k = pdfN(0, 0, st.sig); g.vert(st.mu, C.teoria, { y: k, dash: [5, 5], al: P(0), testo: 'μ', size: 23 });
        freccia(g.p(st.mu, k * .607), g.p(st.mu + st.sig, k * .607), C.ink, { doppia: true, al: P(0), w: 2, testo: 'σ', dy: 15 });
      }
    },

/* 6 */ {
      titolo: 'Flessi e larghezza a mezza altezza',
      html: String.raw`
<p data-s="0">Su una gaussiana disegnata, come leggo \(\sigma\)? Ci sono due modi.</p>
<p data-s="1"><b>I flessi.</b> Nei punti \(\mu\pm\sigma\) la curva smette di piegarsi verso il basso e comincia a piegarsi verso l’alto.</p>
<div class="box spiega" data-s="2"><span class="tag">Perché</span>Derivo due volte: \(\Nor'(\lambda)=-\lambda\,\Nor\) e \(\Nor''(\lambda)=(\lambda^2-1)\,\Nor\). Poiché \(\Nor>0\), il segno cambia solo in \(\lambda=\pm1\).</div>
<p data-s="3"><b>La FWHM</b> (<i>full width at half maximum</i>): la larghezza misurata a metà del picco.</p>
<div class="box spiega" data-s="4"><span class="tag">Perché 2.35</span>A metà altezza \(e^{-\lambda^2/2}=\frac12\), cioè \(\lambda=\pm\sqrt{2\ln2}=\pm1.177\). La larghezza totale è \[\mathrm{FWHM}=2\sqrt{2\ln2}\;\sigma\approx2.35\,\sigma.\]</div>`,
      disegna(P) {
        const g = grafico({ x: [-3.6, 3.6], y: [0, .45], in: [1.4, 1.9, 13.4, 10.2] }).assi({ tx: [[-3, 'μ−3σ'], [-2, 'μ−2σ'], [-1, 'μ−σ'], [0, 'μ'], [1, 'μ+σ'], [2, 'μ+2σ'], [3, 'μ+3σ']], ty: false, al: P(0) });
        g.curva(x => pdfN(x), C.teoria, { al: P(0), w: 3.4 });
        const y1 = pdfN(1), t = -y1; /* tangente nel flesso: pendenza ∓N(1) */
        for (const q of [-1, 1]) { g.vert(q, C.dato, { y: y1, dash: [5, 5], al: P(1) }); seg(g.p(q - 1, y1 + q * t * -1), g.p(q + 1, y1 + q * t * 1), C.dato, { al: P(1) * .8, w: 1.8 }); punto(g.p(q, y1), C.dato, { al: P(1), r: 7 }); }
        testo('flesso', g.p(1, y1), C.dato, { ui: true, al: P(1), dx: 44, dy: -8 }); testo('flesso', g.p(-1, y1), C.dato, { ui: true, al: P(1), dx: -44, dy: -8 });
        const h = pdfN(0) / 2, z = Math.sqrt(2 * Math.LN2);
        g.oriz(pdfN(0), C.muted, { da: -.9, a: .9, dash: [4, 5], al: P(3), w: 1.5 }); testo('picco', g.p(.9, pdfN(0)), C.muted, { ui: true, al: P(3), dx: 26 });
        freccia(g.p(-z, h), g.p(z, h), C.stima, { doppia: true, al: P(3), w: 3 }); testo(P(4) > .5 ? 'FWHM = 2.35 σ' : 'FWHM', g.p(0, h), C.stima, { al: P(3), dy: 18, ui: true, size: 23 });
      }
    },

/* 7 */ {
      titolo: 'Probabilità = area: la cumulativa',
      stato: () => ({ z: 1 }), dur: { 1: 3 },
      html: String.raw`
<p data-s="0">Per una variabile continua la probabilità è un’<b>area sotto la densità</b>. Il singolo punto ha probabilità zero.</p>
<p data-s="1">Definisco \(F_{0,1}(z)\) come tutta l’area <b>a sinistra</b> di \(z\). Mentre \(z\) va da sinistra a destra l’area cresce da \(0\) a \(1\) e disegna, sotto, la curva a “S”.</p>
<div class="box def" data-s="2"><span class="tag">Cumulativa della normale standardizzata</span>\[F_{0,1}(z)=P(Z\le z)=\int_{-\infty}^{z}\frac{1}{\sqrt{2\pi}}\,e^{-t^2/2}\,dt\] Questo integrale <b>non si risolve</b> con funzioni elementari: per questo esiste la tavola.</div>
<p data-s="3">Trascina il punto blu (o usa il cursore) e leggi l’area.</p>
<div class="cursori" data-s="3"><label><span>\(z\)</span> <input type="range" data-st="z" min="-3" max="3" step="0.05"><output data-out="z"></output></label></div>`,
      uscite: st => ({ z: num(st.z, 2) }),
      maniglie(P, st) { const g = grafico({ x: [-3.6, 3.6], y: [0, .44], in: [1.7, 7.9, 13, 4.3] }); return P(3) > .5 ? [{ p: g.p(st.z, 0), col: C.dato, muovi: w => { st.z = clamp(Math.round(g.inv(w)[0] * 20) / 20, -3, 3); } }] : []; },
      disegna(P, st) {
        const z = P(1) < 1 ? mix(-3.6, 1, P.lin(1)) : st.z, v = P(1) > .001;
        const g = grafico({ x: [-3.6, 3.6], y: [0, .44], in: [1.7, 7.9, 13, 4.3] }).assi({ ty: false, tx: [-3, -2, -1, 0, 1, 2, 3], al: P(0) });
        const h = grafico({ x: [-3.6, 3.6], y: [0, 1.05], in: [1.7, 1.7, 13, 4.5] }).assi({ tx: [-3, -2, -1, 0, 1, 2, 3], ty: [0, .5, 1], nx: 'z', al: P(0) });
        g.area(x => pdfN(x), -3.6, z, C.dato, { al: v ? 1 : 0, pieno: .5 }); g.curva(x => pdfN(x), C.teoria, { al: P(0), w: 3 });
        h.curva(x => cdfN(x), C.dato, { a: Math.max(z, -3.59), al: v ? 1 : 0, w: 3 }); if (P(1) >= 1) h.curva(x => cdfN(x), C.dato, { al: .35 });
        if (v) { seg(g.p(z, pdfN(z)), h.p(z, cdfN(z)), C.dato, { dash: [4, 5], w: 1.5, al: .7 }); punto(h.p(z, cdfN(z)), C.dato, { r: 7 }); testo(`F(${num(z, 2)}) = ${num(cdfN(z), 4)}`, h.p(z, cdfN(z)), C.ink, { ui: true, size: 22, dy: z > .2 ? 26 : -16, dx: z > .2 ? 84 : -84 }); }
        testo('densità', g.p(-2.9, .3), C.teoria, { ui: true, al: P(0) }); testo('cumulativa', h.p(-2.8, .75), C.dato, { ui: true, al: v ? 1 : 0 });
      }
    },

/* 8 */ {
      titolo: 'Leggere la tavola',
      html: String.raw`
<p data-s="0">La tavola allegata al compito dà \(F_{0,1}(z)\), l’area <b>a sinistra</b> di \(z\). Cerchiamo \(P(1.35\le Z\le2.03)\).</p>
<p data-s="1">\(1.35=1.3+0.05\): <b>riga</b> \(1.3\), <b>colonna</b> \(0.05\). Leggo \(0.9115\).</p>
<p data-s="2">\(2.03=2.0+0.03\): riga \(2.0\), colonna \(0.03\). Leggo \(0.9788\).</p>
<p data-s="3">L’area fra i due è la <b>differenza</b> delle due aree a sinistra: \[P(1.35\le Z\le2.03)=0.9788-0.9115=0.0673=6.73\%.\]</p>
<div class="box ricorda" data-s="4"><span class="tag">Regola</span>\(P(a\le Z\le b)=F_{0,1}(b)-F_{0,1}(a)\). Prima di leggere la tavola, disegna sempre la campana e colora l’area che ti serve: evita quasi tutti gli errori.</div>`,
      disegna(P) {
        const righe = [1.2, 1.3, 1.4, 1.9, 2.0, 2.1], T = tavola(righe);
        const e = (r, c) => (r === 2 && c === 6) || (r === 5 && c === 4);
        tabella({ x: 1.1, y: 13.2, cw: [1.6, 2, 2, 2, 2, 2, 2], rh: .84, righe: T, al: P(0), size: 21,
          evid: (r, c) => P(1) > .3 && ((r === 2 && c < 7) || (c === 6 && r < 3)) && P(2) < .3 ? C.dato : P(2) > .3 && P(3) < .3 && ((r === 5 && c < 5) || (c === 4 && r < 6)) ? C.stima : P(3) > .3 && r === 2 && c === 6 ? C.dato : P(3) > .3 && r === 5 && c === 4 ? C.stima : null,
          col: (r, c) => (r === 0 || c === 0) ? C.muted : e(r, c) ? C.ink : C.muted });
        const g = grafico({ x: [-3.4, 3.4], y: [0, .43], in: [1.4, 1.4, 13.2, 5] }).assi({ ty: false, tx: [-3, -2, -1, 0, 1, 2, 3], al: P(0) }), p3 = P(3);
        g.area(x => pdfN(x), -3.4, 2.03, C.stima, { al: P(2), pieno: .38 }); g.area(x => pdfN(x), -3.4, 1.35, C.dato, { al: P(1) * (1 - p3), pieno: .55 }); g.area(x => pdfN(x), -3.4, 1.35, C.fondo, { al: p3, pieno: .85 });
        g.curva(x => pdfN(x), C.teoria, { al: P(0), w: 3 });
        g.vert(1.35, C.dato, { y: .2, al: P(1), testo: '1.35', ui: true }); g.vert(2.03, C.stima, { y: .14, al: P(2), testo: '2.03', ui: true });
        testo('6.73%', g.p(1.7, .03), C.ink, { al: p3, ui: true, size: 23, dx: 92, dy: -24 });
      }
    },

/* 9 */ {
      titolo: 'Valori negativi: usare lo specchio',
      html: String.raw`
<p data-s="0">La tavola parte da \(z=0\). E se mi serve \(F_{0,1}(-0.55)\)? È l’area a sinistra di \(-0.55\).</p>
<p data-s="1">La campana è simmetrica: quell’area è <b>uguale</b> all’area a <b>destra</b> di \(+0.55\).</p>
<div class="box def" data-s="2"><span class="tag">Simmetria</span>\[F_{0,1}(-z)=1-F_{0,1}(z)\] Quindi \(F_{0,1}(-0.55)=1-0.7088=0.2912\).</div>
<p data-s="3">Ora calcolo \(P(-0.55\le Z\le1.12)\): \[0.8686-0.2912=0.5774\approx57.7\%.\]</p>
<div class="box att" data-s="4"><span class="tag">Attenzione: refuso nelle slide</span>Nella slide 10 della lezione c’è \(0.8665\) al posto di \(0.8686\): è il valore di \(1.11\), non di \(1.12\) (colonna sbagliata). Il risultato giusto è \(57.7\%\), non \(57.53\%\).</div>`,
      disegna(P) {
        const g = grafico({ x: [-3.4, 3.4], y: [0, .45], in: [1.4, 1.9, 13.2, 10] }).assi({ ty: false, tx: [-3, -2, -1, 0, 1, 2, 3], nx: 'z', al: P(0) }), f = x => pdfN(x), k = 1 - P(3);
        g.area(f, -3.4, -.55, C.errore, { al: P(0) * k, pieno: .5 }); g.area(f, .55, 3.4, C.errore, { al: P(1) * k, pieno: .5 }); g.area(f, -.55, 1.12, C.stima, { al: P(3), pieno: .5 });
        g.curva(f, C.teoria, { al: P(0), w: 3.2 }); g.vert(0, C.muted, { y: .42, dash: [4, 6], al: P(1) * k, w: 1.5 });
        g.vert(-.55, C.ink, { y: f(.55), al: P(0), testo: '−0.55', ui: true }); g.vert(.55, C.ink, { y: f(.55), al: P(1) * k, testo: '0.55', ui: true }); g.vert(1.12, C.ink, { y: f(1.12), al: P(3), testo: '1.12', ui: true });
        testo('0.2912', g.p(-1.1, .07), C.ink, { ui: true, size: 24, al: P(2) * k }); testo('0.2912', g.p(1.1, .07), C.ink, { ui: true, size: 24, al: P(2) * k }); testo('57.7%', g.p(.25, .16), C.ink, { ui: true, size: 30, al: P(3) });
      }
    },

/* 10 */ {
      titolo: 'Se ti danno la tabella di Erf',
      html: String.raw`
<p data-s="0">In alcune prove è allegata la tabella della <b>funzione d’errore</b>: \[\Erf(x)=\frac{2}{\sqrt\pi}\int_0^x e^{-y^2}dy.\] Non è la cumulativa: parte da \(0\) invece che da \(-\infty\) e ha un altro esponente. È dispari, da \(-1\) a \(1\).</p>
<div class="box def" data-s="1"><span class="tag">Come passare da una all’altra</span>\[F_{0,1}(z)=\frac12\left[1+\Erf\!\left(\frac{z}{\sqrt2}\right)\right]\]</div>
<div class="box spiega" data-s="2"><span class="tag">Perché</span>Spezzo l’area in \(0\): la metà sinistra vale \(\frac12\). Nella parte da \(0\) a \(z\) pongo \(y=t/\sqrt2\), così \(e^{-t^2/2}\) diventa \(e^{-y^2}\) e l’estremo diventa \(z/\sqrt2\).</div>
<div class="box att" data-s="3"><span class="tag">Attenzione</span>L’argomento è \(z/\sqrt2\), <b>non</b> \(z\). Esempio: \[P(|x-\mu|\le\sigma)=\Erf\!\left(\tfrac{1}{\sqrt2}\right)=\Erf(0.707)=0.683.\]</div>`,
      disegna(P) {
        const a = P(0), g = grafico({ x: [-3, 3], y: [-1.15, 1.15], in: [1.9, 1.5, 12.8, 10.8] }).assi({ tx: [-3, -2, -1, 0, 1, 2, 3], ty: [-1, -.5, 0, .5, 1], al: a });
        g.curva(x => M.erf(x), C.due, { al: a, w: 3.2 }); testo('Erf(x)', g.p(1.25, M.erf(1.25)), C.due, { al: a, dy: 30, dx: 34, size: 23 });
        g.curva(x => cdfN(x), C.dato, { al: P(1), w: 3.2 }); testo('F(z)', g.p(-1.3, cdfN(-1.3)), C.dato, { al: P(1), dy: -26, dx: -22, size: 23 });
        const z = 1, u = 1 / Math.SQRT2;
        g.vert(u, C.due, { y: M.erf(u), dash: [5, 5], al: P(3) }); punto(g.p(u, M.erf(u)), C.due, { al: P(3), r: 7 }); testo('Erf(0.707) = 0.683', g.p(u, M.erf(u)), C.ink, { al: P(3), ui: true, dx: 104, dy: 12 });
        g.vert(z, C.dato, { y: cdfN(z), dash: [5, 5], al: P(3) }); punto(g.p(z, cdfN(z)), C.dato, { al: P(3), r: 7 }); testo('F(1) = 0.841', g.p(z, cdfN(z)), C.ink, { al: P(3), ui: true, dy: -34, dx: -40 });
      }
    },

/* 11 */ {
      titolo: 'La regola 68 – 95 – 99.7',
      html: String.raw`
<p data-s="0">Quanto spesso una misura gaussiana cade lontano dalla media? Si calcola una volta per tutte: \(P(|x-\mu|\le k\sigma)=2F_{0,1}(k)-1\).</p>
<p data-s="1">Entro \(\pm1\sigma\): \(\ 2\cdot0.8413-1=\) <b>68.3%</b>. Fuori ne resta quasi un terzo.</p>
<p data-s="2">Entro \(\pm2\sigma\): <b>95.4%</b>. Fuori ne resta una su venti circa.</p>
<p data-s="3">Entro \(\pm3\sigma\): <b>99.7%</b>. Fuori restano tre misure su mille.</p>
<div class="box spiega" data-s="4"><span class="tag">In parole semplici</span>Sbagliare di più di \(1\sigma\) è normalissimo: capita una volta su tre. Oltre \(2\sigma\) comincia a essere sospetto. Oltre \(3\sigma\) è più probabile che ci sia un errore sistematico, o un’ipotesi sbagliata, che non pura sfortuna.</div>`,
      disegna(P) {
        const g = grafico({ x: [-3.7, 3.7], y: [0, .55], in: [1.2, 1.9, 13.6, 10.8] }).assi({ ty: false, tx: [[-3, 'μ−3σ'], [-2, 'μ−2σ'], [-1, 'μ−σ'], [0, 'μ'], [1, 'μ+σ'], [2, 'μ+2σ'], [3, 'μ+3σ']], al: P(0) }), f = x => pdfN(x);
        for (const [k, o] of [[3, .22], [2, .4], [1, .62]]) { const h = k * P(k); g.area(f, -h, h, C.dato, { al: P(k), pieno: o }); }
        g.curva(f, C.teoria, { al: P(0), w: 3.2 });
        [[1, .43, '68.3%'], [2, .475, '95.4%'], [3, .52, '99.7%']].forEach(([k, y, t]) => { freccia(g.p(-k, y), g.p(k, y), C.ink, { doppia: true, al: P(k), w: 1.8 }); testo(t, g.p(0, y), C.ink, { al: P(k), ui: true, size: 24 }); for (const q of [-k, k]) seg(g.p(q, 0), g.p(q, y), C.muted, { al: .5 * P(k), w: 1.2, dash: [4, 5] }); });
      }
    },

/* 12 */ {
      titolo: 'Al contrario: quantili e quartili',
      html: String.raw`
<p data-s="0">Finora: dato \(z\), trovo l’area. Al parziale chiedono spesso <b>il contrario</b>: data l’area \(p\), trovare il valore. Quel valore si chiama <b>quantile</b>.</p>
<p data-s="1">Per il 75% cerco \(0.75\) <b>dentro</b> la tavola: \(F(0.67)=0.7486\) e \(F(0.68)=0.7517\). Interpolando, \(z_{0.75}=0.674\).</p>
<p data-s="2">Poi torno a \(x\): \[x_p=\teoria{\mu}+z_p\,\teoria{\sigma}\]</p>
<div class="box ricorda" data-s="3"><span class="tag">I quartili della gaussiana</span>\[Q_1=\mu-0.674\,\sigma,\quad Q_2=\mu,\quad Q_3=\mu+0.674\,\sigma\] Dividono l’area in quattro parti uguali, da \(25\%\).</div>
<div class="box esame" data-s="4"><span class="tag">Al parziale</span>“Calcola i quartili della distribuzione gaussiana che descrive i dati” vuol dire <b>questi</b>, con \(\mu\to\stima{\bar x}\) e \(\sigma\to\stima{s_x}\). Non i quartili letti dalla tabella dei dati: è un errore segnalato dal docente. Se hai la tabella di \(\Erf\), cerca \(\Erf(u)=0.5\Rightarrow u=0.477\) e \(z=\sqrt2\,u=0.674\).</div>`,
      disegna(P) {
        const g = grafico({ x: [-3.4, 3.4], y: [0, .45], in: [1.4, 2.1, 13.2, 9.8] }), f = x => pdfN(x), q = invN(.75), p3 = P(3);
        g.assi({ ty: false, tx: P(2) > .5 ? [[-3, 'μ−3σ'], [-2, 'μ−2σ'], [0, 'μ'], [2, 'μ+2σ'], [3, 'μ+3σ']] : [-3, -2, -1, 0, 1, 2, 3], al: P(0) });
        g.area(f, -3.4, q, C.dato, { al: P(0) * (1 - p3), pieno: .45 });
        const lim = [-3.4, -q, 0, q, 3.4]; for (let i = 0; i < 4; i++) { g.area(f, lim[i], lim[i + 1], C.dato, { al: p3, pieno: i % 2 ? .6 : .3 }); testo('25%', g.p([-1.15, -.33, .33, 1.15][i], .1), C.ink, { ui: true, al: p3, size: 22 }); }
        g.curva(f, C.teoria, { al: P(0), w: 3.2 });
        testo('area = 0.75', g.p(-.35, .15), C.ink, { ui: true, size: 24, al: P(0) * (1 - p3) });
        g.vert(q, C.ink, { y: f(q), al: P(0) }); testo(P(2) > .5 ? 'Q₃ = μ + 0.674 σ' : P(1) > .5 ? 'z = 0.674' : 'z = ?', g.p(q, f(q)), C.ink, { ui: true, size: 21, dy: -14, align: 'left', dx: 10 });
        g.vert(-q, C.ink, { y: f(q), al: p3 }); testo('Q₁ = μ − 0.674 σ', g.p(-q, f(q)), C.ink, { ui: true, size: 21, dy: -14, align: 'right', dx: -10, al: p3 }); g.vert(0, C.ink, { y: f(0), al: p3, testo: 'Q₂ = μ', ui: true });
      }
    },

/* 13 */ {
      titolo: 'La gaussiana sopra l’istogramma',
      dur: { 2: 2.2 },
      html: String.raw`
<p data-s="0">Ecco \(\dato{N=70}\) misure raccolte in classi larghe \(\dato{\Delta x=1}\). Quale gaussiana le descrive? Uso le stime dai dati: \[\stima{\bar x}=\frac{\sum n_ix_i}{N}=3.786,\qquad \stima{s_x}=\sqrt{\frac{\sum n_i(x_i-\bar x)^2}{N-1}}=1.350.\]</p>
<p data-s="1">Disegno \(\Nor(x;\stima{\bar x},\stima{s_x})\)… ed è <b>schiacciata sull’asse</b>. Che cosa è andato storto? La densità ha area \(1\), l’istogramma ha area \(\sum n_i\,\Delta x=N\,\Delta x=70\).</p>
<p data-s="2">Basta moltiplicare per \(\dato{N\,\Delta x}\): ora le due aree coincidono. \[f(x)=\frac{\dato{N\,\Delta x}}{\sqrt{2\pi}\,\stima{s_x}}\;e^{-\frac12\left(\frac{x-\stima{\bar x}}{\stima{s_x}}\right)^2}\]</p>
<p data-s="3"><b>Controllo sempre il picco:</b> \[f(\bar x)=\frac{70\cdot1}{2.507\cdot1.350}=20.7\] La classe più alta ha 25 conteggi: l’ordine di grandezza è giusto.</p>
<div class="box spiega" data-s="4"><span class="tag">Da dove viene N Δx</span>La probabilità di cadere in una classe stretta è circa \(\Nor(x_i)\,\Delta x\). Su \(N\) misure me ne aspetto \(N\cdot\Nor(x_i)\,\Delta x\): è proprio \(f(x_i)\), il <b>numero atteso</b> in quella classe. Con le frequenze relative \(n_i/N\) basta \(\Delta x\).</div>
<div class="box att" data-s="5"><span class="tag">Tre errori che costano punti</span>Dimenticare \(N\Delta x\). Usare \(s_{\bar x}=s_x/\sqrt N\) al posto di \(s_x\): la campana descrive le <b>singole misure</b>, non la media. Prendere \(\Delta x\) sbagliato: è la distanza fra due centri vicini.</div>`,
      disegna(P) {
        const g = grafico({ x: [-.5, 8.5], y: [0, 28], in: [1.7, 1.8, 13.3, 10.4] }).assi({ tx: XI, nx: 'x', ny: 'frequenza assoluta', al: P(0) });
        g.isto(XI, NI, 1, C.dato, { cresci: P(0) }); XI.forEach((x, i) => scritta(NI[i], g.p(x, 0), C.ink, { ui: true, size: 18, al: P(0) * (1 - P(1)), dy: -14, alone: false }));
        const k = mix(1, N, P(2)), f = x => k * pdfN(x, XM, SX); g.curva(f, C.teoria, { fino: P(1), w: 3.4 });
        testo('area 1', g.p(6.6, f(6.6)), C.teoria, { ui: true, al: P(1) * (1 - P(2)), dy: -30, size: 22 }); testo('area N Δx = 70', g.p(5.9, f(5.4)), C.teoria, { ui: true, al: P(2), size: 22, align: 'left', dx: 0 });
        g.oriz(f(XM), C.ink, { da: XM, a: 7.2, al: P(3), dash: [5, 5], w: 1.5 }); testo('picco 20.7', g.p(7.2, f(XM)), C.ink, { ui: true, al: P(3), dy: -14, size: 22 });
        const i = 4; rett(g.X(4.5), g.Y(0), g.X(5.5) - g.X(4.5), g.Y(N * pdfN(5, XM, SX)) - g.Y(0), C.teoria, { al: P(4), pieno: .15, w: 2.5 }); testo('attese 13.8', g.p(5, 0), C.ink, { ui: true, al: P(4), dy: -32, size: 18 }); testo('osservate 13', g.p(5, 0), C.ink, { ui: true, al: P(4), dy: -12, size: 18 });
      }
    },

/* 14 */ {
      titolo: 'Compatibilità: il p-value',
      html: String.raw`
<p data-s="0">Il valore di riferimento è \(\teoria{\mu=10\unit{nm}}\), l’incertezza della misura è \(\teoria{\sigma=0.5\unit{nm}}\). Ho misurato \(\dato{x=9.1\unit{nm}}\). È <b>compatibile</b> con il riferimento?</p>
<p data-s="1"><b>1.</b> Conto le sigma: \[\lambda=\frac{x-\mu}{\sigma}=\frac{9.1-10}{0.5}=-1.8\]</p>
<p data-s="2"><b>2.</b> Mi chiedo: <i>se l’ipotesi è vera</i>, quanto spesso otterrei uno scarto <b>grande almeno così</b>, da una parte o dall’altra? È l’area delle <b>due code</b>.</p>
<div class="box def" data-s="3"><span class="tag">p-value (significatività sperimentale)</span>\[\alpha=P\big(|X-\mu|\ge|x-\mu|\big)=2\,\big[1-F_{0,1}(|\lambda|)\big]\] Qui \(\alpha=2\,(1-0.9641)=0.0718=7.2\%\).</div>
<p data-s="4">Un accordo peggiore di questo capita 7 volte su 100 per puro caso. Non è abbastanza raro per bocciare l’ipotesi: \(1<|\lambda|\le2\), accordo <b>buono</b>.</p>
<div class="box att" data-s="5"><span class="tag">Che cosa il p-value non è</span>Non è la probabilità che l’ipotesi sia vera. È la probabilità di un accordo peggiore <b>supponendo</b> vera l’ipotesi; quindi è anche il rischio che corri di sbagliare se la rigetti.</div>`,
      disegna(P) {
        const g = grafico({ x: [8.2, 11.8], y: [0, .92], in: [1.4, 2, 13.2, 10] }).assi({ ty: false, tx: [8.5, 9, 9.5, 10, 10.5, 11, 11.5], nx: 'x   [nm]', al: P(0) }), f = x => pdfN(x, 10, .5);
        g.area(f, 8.2, 9.1, C.errore, { al: P(2), pieno: .65 }); g.area(f, 10.9, 11.8, C.errore, { al: P(2), pieno: .65 });
        g.curva(f, C.teoria, { al: P(0), w: 3.2 }); g.vert(10, C.teoria, { al: P(0), y: .8, dash: [5, 5], testo: 'μ = 10' });
        g.vert(9.1, C.dato, { al: P(0), y: .4 }); testo('x = 9.1', g.p(9.1, .4), C.dato, { al: P(0), dy: -13, dx: -22, size: 22 });
        freccia(g.p(10, .32), g.p(9.1, .32), C.ink, { al: P(1), w: 2, testo: 'λ = −1.8', dy: 16 });
        g.vert(10.9, C.muted, { al: P(2), y: .2, dash: [4, 5], testo: '10.9', ui: true });
        testo('3.6%', g.p(8.8, .1), C.ink, { ui: true, al: P(3), size: 23, dx: -14, dy: -8 }); testo('3.6%', g.p(11.2, .1), C.ink, { ui: true, al: P(3), size: 23, dx: 14, dy: -8 });
        didascalia(P(3) > .5 ? 'p-value = 3.6% + 3.6% = 7.2%' : 'ipotesi: x viene da una gaussiana con μ = 10, σ = 0.5', P(0));
      }
    },

/* 15 */ {
      titolo: 'La scala della compatibilità',
      stato: () => ({ x: 9.1 }),
      html: String.raw`
<p data-s="0">Il docente usa sempre questa scala. Trascina la misura blu e guarda come cambia il giudizio.</p>
<div class="uscita" data-s="0"><span data-tex="conto"></span><br><b data-out="giudizio"></b></div>
<div class="scorri" data-s="1"><table class="dati"><tr><th>\(|\lambda|\)</th><th>accordo</th><th>p-value</th></tr>
<tr><td>\(\le1\)</td><td>ottimo</td><td>\(\ge0.317\)</td></tr><tr><td>da 1 a 2</td><td>buono</td><td>da 0.045 a 0.317</td></tr>
<tr><td>da 2 a 3</td><td>sufficiente, dubbio</td><td>da 0.003 a 0.045</td></tr><tr><td>\(>3\)</td><td>non compatibile</td><td>\(<0.003\)</td></tr></table></div>
<p data-s="2">Un’incertezza <b>enorme</b> rende tutto compatibile. Una misura \(g=9.83\pm0.55\unit{m/s^2}\) dà \(\lambda=0.04\) con il valore di Padova \(9.80652\): accordo ottimo, ma non dice quasi nulla. Con \(\pm0.01\) viene \(\lambda=2.35\) e \(\alpha=1.9\%\): dubbio, e molto più interessante.</p>
<div class="box att" data-s="3"><span class="tag">Attenzione</span>Il test gaussiano vuole \(\sigma\) <b>nota</b>. Se la stimi dai dati (\(s\)) va bene come approssimazione solo con almeno una decina di misure. Con pochi dati servirà la \(t\) di Student, nella seconda parte del corso.</div>`,
      uscite: st => { const l = (st.x - 10) / .5, a = Math.abs(l); return { conto: String.raw`\lambda=\frac{${st.x.toFixed(2)}-10}{0.5}=${l.toFixed(2)},\quad \alpha=${(200 * (1 - cdfN(a))).toFixed(a > 2.8 ? 2 : 1)}\%`, giudizio: a <= 1 + 1e-9 ? 'Accordo ottimo' : a <= 2 + 1e-9 ? 'Accordo buono' : a <= 3 + 1e-9 ? 'Accordo sufficiente, dubbio' : 'Non compatibile' }; },
      maniglie(P, st) { const g = grafico({ x: [8, 12], y: [0, .92], in: [1.3, 2.8, 13.4, 9.2] }); return [{ p: g.p(st.x, 0), col: C.dato, muovi: w => { st.x = clamp(Math.round(g.inv(w)[0] * 20) / 20, 8.1, 11.9); } }]; },
      disegna(P, st) {
        const g = grafico({ x: [8, 12], y: [0, .92], in: [1.3, 2.8, 13.4, 9.2] }), f = x => pdfN(x, 10, .5), d = Math.abs(st.x - 10);
        const F = [[0, .5, C.stima, 'ottimo'], [.5, 1, C.dato, 'buono'], [1, 1.5, C.teoria, 'dubbio'], [1.5, 2, C.errore, 'no']];
        F.forEach(([a, b, c, t]) => { for (const q of [-1, 1]) { const x0 = 10 + q * (q > 0 ? a : b), x1 = 10 + q * (q > 0 ? b : a); rett(g.X(x0), 1.35, g.X(x1) - g.X(x0), .75, c, { al: P(0), pieno: .4, w: 1, r: .06 }); scritta(t, [(g.X(x0) + g.X(x1)) / 2, 1.72], C.ink, { ui: true, size: 18, al: P(0), alone: false }); } });
        g.assi({ ty: false, tx: [[8.5, '−3σ'], [9, '−2σ'], [9.5, '−σ'], [10, 'μ'], [10.5, '+σ'], [11, '+2σ'], [11.5, '+3σ']], al: P(0) });
        g.area(f, 8, 10 - d, C.errore, { al: P(0), pieno: .6 }); g.area(f, 10 + d, 12, C.errore, { al: P(0), pieno: .6 }); g.curva(f, C.teoria, { al: P(0), w: 3.2 });
        g.vert(st.x, C.dato, { y: Math.max(f(st.x), .1) + .05, al: P(0), testo: 'x = ' + num(st.x, 2), ui: true, size: 21 });
      }
    },

/* 16 */ {
      titolo: 'Confrontare due misure',
      html: String.raw`
<p data-s="0">Stesso cubo, due strumenti: calibro \(\dato{\bar x=56.131\pm0.041\unit{mm}}\), micrometro \(\due{\bar y=56.045\pm0.005\unit{mm}}\). Sono compatibili <b>fra loro</b>?</p>
<p data-s="1">Guardo la <b>differenza</b> \(\bar x-\bar y=0.087\unit{mm}\). Se misurano la stessa cosa, la differenza vera è \(0\).</p>
<p data-s="2">Quanto è incerta la differenza? Le due misure sono indipendenti, quindi le <b>varianze si sommano</b> (anche se sto facendo una sottrazione): \(\sigma_{x-y}=\sqrt{\sigma_x^2+\sigma_y^2}=0.041\unit{mm}\).</p>
<div class="box def" data-s="3"><span class="tag">Compatibilità fra due dati</span>\[\lambda=\frac{x-y}{\sqrt{\sigma_x^2+\sigma_y^2}}\] Qui \(\lambda=0.0866/0.0414=2.09\) e \(\alpha=3.7\%\): accordo <b>dubbio</b>. C’è da sospettare un errore sistematico, per esempio la compressione del cubo.</div>
<div class="box esame" data-s="4"><span class="tag">Al parziale</span>Se confronti due <b>migliori stime</b>, usa le incertezze <b>delle medie</b>: \[\lambda=\frac{\bar x-\bar y}{\sqrt{s_x^2/N+s_y^2/M}}\] E chiudi sempre con una frase: valore di \(|\lambda|\), confronto con la scala, conclusione.</div>`,
      disegna(P) {
        const p1 = P(1), a = P(0) * (1 - p1);
        const g = grafico({ x: [55.95, 56.27], y: [0, 100], in: [1.4, 2.2, 13.2, 9.4] });
        if (a > 0) { g.assi({ ty: false, tx: [55.95, 56, 56.05, 56.1, 56.15, 56.2, 56.25], dx: 2, nx: 'lunghezza   [mm]', al: a });
          for (const [m, s, c, t, d] of [[56.0446, .0046, C.due, 'micrometro', 62], [56.1312, .0411, C.dato, 'calibro', 0]]) { const f = x => pdfN(x, m, s); g.area(f, 55.95, 56.27, c, { al: a, pieno: .3, n: 500 }); g.curva(f, c, { al: a, n: 800 }); testo(t, g.p(m, f(m)), c, { al: a, ui: true, size: 22, dy: d ? 0 : -16, dx: d }); } }
        const h = grafico({ x: [-.15, .15], y: [0, 10.6], in: [1.4, 2.2, 13.2, 9.4] }), f = x => pdfN(x, 0, .0414);
        h.assi({ ty: false, tx: [-.12, -.08, -.04, 0, .04, .08, .12], nx: 'differenza x − y   [mm]', al: p1 });
        h.area(f, -.15, -.0866, C.errore, { al: P(3), pieno: .65 }); h.area(f, .0866, .15, C.errore, { al: P(3), pieno: .65 }); h.curva(f, C.teoria, { al: P(2), w: 3.2 });
        h.vert(0, C.muted, { y: 9.9, al: p1, dash: [5, 5], testo: 'se misurano la stessa cosa', ui: true }); h.vert(.0866, C.stima, { y: 4, al: p1, w: 3, testo: '0.087', ui: true, size: 23 });
        const y = pdfN(.0414, 0, .0414); freccia(h.p(0, y), h.p(.0414, y), C.ink, { doppia: true, al: P(2), w: 2, testo: '0.041', dy: 16 });
        testo('λ = 2.09', h.p(.0866, 4), C.ink, { al: P(3), dy: -46, dx: 22, size: 25 });
      }
    },

/* 17 */ {
      titolo: 'Perché la media è (quasi) sempre gaussiana',
      html: String.raw`
<p data-s="0">Una singola misura può non essere gaussiana. Qui le \(x_i\) sono <b>uniformi</b> fra \(-1\) e \(1\): piatte, con \(\sigma_x=1/\sqrt3=0.577\).</p>
<p data-s="1">Ma la <b>media</b> \(\bar x=\frac1N\sum x_i\) è una somma di tanti piccoli errori indipendenti, \(\epsilon_i/N\): è esattamente la situazione del limite centrale. Con \(N=2\) è un triangolo…</p>
<p data-s="2">…con \(N=4\) è quasi una campana…</p>
<p data-s="3">…con \(N=8\) è in pratica gaussiana, e si è pure ristretta: \[\sigma_{\bar x}=\frac{\sigma_x}{\sqrt N}=\frac{0.577}{\sqrt8}=0.204\]</p>
<div class="box ricorda" data-s="4"><span class="tag">Da ricordare</span>La media è <b>più precisa</b> (\(\sigma/\sqrt N\)) e <b>più gaussiana</b> dei singoli dati. Per questo il test di compatibilità sulle medie funziona anche se i dati non sono gaussiani.</div>`,
      disegna(P) {
        const g = grafico({ x: [-1.25, 1.25], y: [0, 2.15], in: [1.7, 1.8, 13.2, 9.8] }).assi({ tx: [-1, -.5, 0, .5, 1], ty: [0, .5, 1, 1.5, 2], nx: 'media di N dati', ny: 'densità di probabilità', al: P(0) });
        const f = [1, 2, 4, 8].map(n => { const h = sommaUnif(n), sg = 1 / Math.sqrt(3 * n); return x => h(x / sg) / sg; }), F = x => { let y = f[0](x); for (let k = 1; k < 4; k++) y = mix(y, f[k](x), P(k)); return y; };
        g.area(F, -1.25, 1.25, C.stima, { al: P(0), pieno: .25, n: 400 }); g.curva(F, C.stima, { al: P(0), n: 600, w: 3 });
        const n = P(3) > .5 ? 8 : P(2) > .5 ? 4 : P(1) > .5 ? 2 : 1, sg = 1 / Math.sqrt(3 * n); g.curva(x => pdfN(x, 0, sg), C.teoria, { al: P(1), dash: [8, 7], w: 2.2, n: 300 });
        formula(String.raw`\text{gaussiana con }\sigma_x/\sqrt N`, g.p(.9, n > 4 ? .9 : 1.25), { col: C.teoria, al: P(1), size: 19 });
        didascalia(`N = ${n}      σ della media = ${num(sg, 3)}`, P(0));
      }
    },

/* 18 */ {
      titolo: 'Ricetta per l’esercizio 2 del parziale',
      html: String.raw`
<p data-s="0">Ti danno una tabella: valori e numero di volte che sono usciti. I passi sono sempre questi.</p>
<ol>
<li data-s="1"><b>Conta e centra:</b> \(N=\sum n_j\), \(\Delta x\) = distanza fra centri vicini, moda, mediana, \(\stima{\bar x}=\frac1N\sum n_jx_j\).</li>
<li data-s="2"><b>Larghezza:</b> \[\stima{s_x}=\sqrt{\frac{\sum n_j(x_j-\bar x)^2}{N-1}}\] Ogni scarto va moltiplicato per la sua frequenza.</li>
<li data-s="3"><b>Miglior stima:</b> \(x=\bar x\pm s_x/\sqrt N\), con le unità e una cifra significativa.</li>
<li data-s="4"><b>Gaussiana sui dati:</b> \[f(x)=\frac{N\Delta x}{\sqrt{2\pi}\,s_x}\,e^{-(x-\bar x)^2/2s_x^2}\] con i numeri dentro. Controlla il picco.</li>
<li data-s="5"><b>Quartili:</b> \(\bar x\pm0.674\,s_x\), scrivendo da dove viene \(0.674\).</li>
<li data-s="6"><b>Compatibilità:</b> \(\lambda\) con le incertezze delle medie, e una frase di conclusione.</li></ol>
<div class="box ricorda" data-s="7"><span class="tag">La distinzione che vale di più</span>\(\stima{s_x}\) = quanto è larga la campana (una singola misura). \(\stima{s_{\bar x}}=s_x/\sqrt N\) = quanto è incerto il suo centro (la miglior stima).</div>`,
      disegna(P) {
        const g = grafico({ x: [-.5, 8.5], y: [0, 28], in: [1.7, 2, 13.3, 9.9] }).assi({ tx: XI, nx: 'x', ny: 'frequenza assoluta', al: P(0) }), f = x => N * pdfN(x, XM, SX), q = .6745 * SX;
        g.isto(XI, NI, 1, C.dato, { al: P(0) * (1 - .45 * P(5)) });
        g.area(f, XM - q, XM + q, C.teoria, { al: P(5), pieno: .4 }); g.curva(f, C.teoria, { fino: P(4), w: 3.2 });
        g.vert(XM, C.stima, { al: P(1), y: 26, w: 2.4, testo: 'media 3.79', ui: true, size: 20 });
        freccia(g.p(XM, 12.55), g.p(XM + SX, 12.55), C.ink, { al: P(2), doppia: true, w: 2.4 }); testo('s = 1.35', g.p(XM + SX, 12.55), C.ink, { al: P(2), align: 'left', dx: 10, size: 22 });
        rett(g.X(XM - .16), g.Y(0), g.X(XM + .16) - g.X(XM - .16), g.Y(26) - g.Y(0), C.stima, { al: P(3), pieno: .4, bordo: false }); testo('± 0.16', g.p(XM + .16, 23.5), C.stima, { al: P(3), align: 'left', dx: 8, size: 22 });
        g.vert(XM - q, C.teoria, { al: P(5), y: f(XM - q), }); g.vert(XM + q, C.teoria, { al: P(5), y: f(XM + q) }); testo('Q₁ = 2.88', g.p(XM - q, f(XM - q)), C.ink, { ui: true, al: P(5), align: 'right', dx: -9, dy: -9 }); testo('Q₃ = 4.70', g.p(XM + q, f(XM + q)), C.ink, { ui: true, al: P(5), align: 'left', dx: 9, dy: -9 });
        g.errore(6.2, 20, .9, 0, C.due, { al: P(6) }); testo('un’altra misura', g.p(6.2, 20), C.due, { al: P(6), dy: -18, ui: true, size: 18 });
      }
    },

/* 19 */ {
      titolo: 'Mettiti alla prova',
      html: String.raw`
<p data-s="0">Rispondi, poi vai avanti per la spiegazione.</p>
<div class="domanda" data-s="0"><p><b>1.</b> \(x\) è gaussiana con media \(20\) e <b>varianza</b> \(4\). Quanto vale \(P(18\le x\le24)\)?</p>
<button data-r="no">0.683</button><button data-r="si">0.819</button><button data-r="no">0.954</button></div>
<p data-s="1">La varianza è \(\sigma^2=4\), quindi \(\sigma=2\). Allora \(z\) va da \(-1\) a \(2\): \(F(2)-F(-1)=0.9772-0.1587=\) <b>0.8186</b>. È una domanda della prova del 2022.</p>
<div class="domanda" data-s="1"><p><b>2.</b> Raccogli il quadruplo delle misure con lo stesso strumento. La campana sull’istogramma…</p>
<button data-r="no">diventa larga la metà</button><button data-r="si">resta larga uguale, ma quattro volte più alta</button><button data-r="no">resta identica</button></div>
<p data-s="2">\(s_x\) descrive lo strumento, non quante volte lo usi: <b>non cambia</b>. L’altezza \(N\Delta x/(\sqrt{2\pi}s_x)\) cresce con \(N\). A dimezzarsi è \(s_{\bar x}\), l’incertezza del centro.</p>
<div class="domanda" data-s="2"><p><b>3.</b> Trovi \(|\lambda|=0.3\). Quindi l’ipotesi è vera al…</p>
<button data-r="no">76%</button><button data-r="no">30%</button><button data-r="si">non si può dire così</button></div>
<p data-s="3">Il p-value è \(76\%\), ma <b>non</b> è la probabilità che l’ipotesi sia vera. Dice solo che uno scarto maggiore sarebbe normalissimo: i dati non danno motivo di rigettarla.</p>
<div class="box ricorda" data-s="4"><span class="tag">In tre righe</span>Tanti piccoli errori sommati danno una gaussiana. Per ogni probabilità: disegna l’area, conta in sigma, leggi la tavola. Per ogni confronto: differenza diviso incertezza della differenza.</div>`,
      disegna(P) {
        const p1 = P(1), p2 = P(2), p3 = P(3), g = grafico({ x: [13, 27], y: [0, .23], in: [1.4, 2, 13.2, 9.6] }), a1 = P(0) * (1 - p2);
        if (a1 > 0) { g.assi({ ty: false, tx: [14, 16, 18, 20, 22, 24, 26], nx: 'x', al: a1 }); const f = x => pdfN(x, 20, 2); g.area(f, 18, 24, C.dato, { al: a1, pieno: .5 }); g.curva(f, C.teoria, { al: a1, w: 3.2 }); testo(p1 > .5 ? '0.819' : '?', g.p(20.4, .08), C.ink, { al: a1, ui: true, size: 34 }); }
        const a2 = p2 * (1 - p3), h = grafico({ x: [-.5, 8.5], y: [0, 100], in: [1.7, 1.9, 13.2, 9.8] });
        if (a2 > 0) { h.assi({ tx: XI, ny: 'frequenza assoluta', al: a2 }); h.curva(x => 280 * pdfN(x, XM, SX), C.teoria, { al: a2, w: 3.2 }); h.curva(x => 70 * pdfN(x, XM, SX), C.dato, { al: a2, w: 3.2 }); testo('4N misure', h.p(5.2, 60), C.teoria, { al: a2, ui: true, size: 22, align: 'left' }); testo('N misure', h.p(5.6, 15), C.dato, { al: a2, ui: true, size: 22, align: 'left' }); }
        if (p3 > 0) { const k = grafico({ x: [-3.4, 3.4], y: [0, .45], in: [1.4, 2, 13.2, 9.6] }).assi({ ty: false, tx: [-3, -2, -1, 0, 1, 2, 3], nx: 'λ', al: p3 }), f = x => pdfN(x); k.area(f, -3.4, -.3, C.errore, { al: p3, pieno: .5 }); k.area(f, .3, 3.4, C.errore, { al: p3, pieno: .5 }); k.curva(f, C.teoria, { al: p3, w: 3.2 }); testo('scarti più grandi: 76%', k.p(0, .44), C.ink, { al: p3, ui: true, size: 24 }); }
      }
    }
    ]
  });
}
