/* Episodio 10 · La prova d'esame, svolta (prima prova in itinere del 16 gennaio 2026) */
{
  const { C, clamp, mix, sp, num, somma, media, devst, covar, pdfN, cdfN, invN, caso, seg, spezzata, poligono, rett, punto, cerchio, freccia, graffa, testo, scritta, didascalia, formula, grafico, tabella } = M;

  /* ---------- dati della prova ---------- */
  /* esercizio 1: tubo di Kundt */
  const F = [510, 495, 505, 500, 490, 515], L = [.66, .69, .67, .68, .70, .65], N1 = 6;
  const FM = media(F), LM = media(L), SF = devst(F), SL = devst(L), SFM = SF / Math.sqrt(N1), SLM = SL / Math.sqrt(N1);
  const CA = LM * SFM, CB = FM * SLM, C1 = FM * LM;              /* contributi di f e di lambda, miglior stima */
  const sR = r => Math.sqrt(Math.max(0, CA * CA + CB * CB + 2 * r * CA * CB));
  const CI = F.map((f, i) => f * L[i]), CM = media(CI), SC = devst(CI), SCM = SC / Math.sqrt(N1);
  /* esercizio 2: tempo di volo, in m/s */
  const V = [334, 336, 338, 340, 342], NV = [2, 4, 7, 5, 2], NT = somma(NV), VM = somma(V.map((v, i) => v * NV[i])) / NT;
  const QV = V.map((v, i) => NV[i] * (v - VM) ** 2), SV = Math.sqrt(somma(QV) / (NT - 1)), SVM = SV / Math.sqrt(NT), KV = NT * 2 / (Math.sqrt(2 * Math.PI) * SV);
  const CUM = NV.map((_, i) => somma(NV.slice(0, i + 1))), gV = x => NT * 2 * pdfN(x, VM, SV);
  /* esercizio 3: due filtri */
  const PF1 = .7 * .95, PD1 = .7 * .05, PF2 = .3 * .7 * .95, PD2 = .3 * .7 * .05, PTT = .3 * .3;

  /* ---------- pezzi riusati ---------- */
  const r1 = caso(21), ARIA = Array.from({ length: 460 }, (_, i) => [(i + r1()) * 13.6 / 460, 9.5 + 2.6 * r1()]);
  const r2 = caso(8), NUBE = Array.from({ length: 170 }, () => [r2.gauss(0, 1), r2.gauss(0, 1)]);
  const r3 = caso(5), FOT = Array.from({ length: 84 }, (_, i) => { const a = r3() < .7, f = r3() < .95; const b = r3() < .7, g = r3() < .95; return { y: 5.6 + 4.2 * r3(), a, f, b, g, ang: (r3() < .5 ? 1 : -1) * (Math.PI * (.3 + .4 * r3())), fase: i * 10 / 84 }; });
  const lanci = {}, conta3 = (seme, n) => { const k = seme + '-' + n; if (!lanci[k]) { const r = caso(seme * 37 + 5), c = [0, 0, 0, 0, 0]; for (let i = 0; i < n; i++) { const a = r(), b = r(), d = r(), e = r(); c[a < .7 ? (b < .95 ? 0 : 1) : d < .7 ? (e < .95 ? 2 : 3) : 4]++; } lanci[k] = c; } return lanci[k]; };

  /* foglio di bella copia: righe = [quota, etichetta, LaTeX, passo, dimensione] */
  /* attesa = [quota, etichetta, domanda, passo]: segnaposto che sparisce quando arriva la risposta */
  const foglio = (P, righe, attesa = [], x = 1.95) => {
    rett(.6, .6, 14.8, 12.8, C.pannello, { al: P(0), pieno: 1, bordo: C.linea, r: .22 }); seg([1.75, .8], [1.75, 13.2], C.errore, { al: .35 * P(0), w: 1.4 });
    attesa.forEach(([y, e, t, k]) => { scritta(e, [1.2, y], C.muted, { al: P(0), ui: true, size: 20 }); scritta(t, [x, y], C.muted, { al: .75 * P(0) * clamp(1 - 2 * P(k)), ui: true, size: 20, align: 'left', alone: false }); });
    righe.forEach(([y, e, tex, k, size]) => { if (e) scritta(e, [1.2, y], C.muted, { al: P(k), ui: true, size: 20 }); formula(tex, [x, y], { al: P(k), size: size || 20, align: 'left' }); });
  };

  /* miniature per la prima slide e per il formulario: riquadro (x, y, w, h) */
  const mini = {
    onda: (x, y, w, h, a) => { const g = grafico({ x: [0, 2], y: [-1.2, 1.2], in: [x, y, w, h] }); g.oriz(0, C.muted, { al: .5 * a, w: 1 }); g.curva(u => Math.cos(2 * Math.PI * u), C.dato, { al: a }); g.curva(u => -Math.cos(2 * Math.PI * u), C.dato, { al: .4 * a, dash: [5, 5], w: 1.8 }); },
    isto: (x, y, w, h, a, curva = true) => { const g = grafico({ x: [332.6, 343.4], y: [0, 8], in: [x, y, w, h] }); g.oriz(0, C.muted, { al: .7 * a, w: 1.2 }); g.isto(V, NV, 2, C.dato, { al: a }); if (curva) g.curva(gV, C.teoria, { al: a }); },
    albero: (x, y, w, h, a) => { const n = (u, v) => [x + u * w, y + v * h], R = [[0, .5, .4, .8], [0, .5, .4, .25], [.4, .8, .85, .95], [.4, .8, .85, .65], [.4, .25, .85, .4], [.4, .25, .85, .08]]; R.forEach(([p, q, r, s], i) => seg(n(p, q), n(r, s), i === 1 || i === 4 ? C.stima : C.muted, { al: a, w: i === 1 || i === 4 ? 3.2 : 1.8 })); [[0, .5], [.4, .8], [.4, .25], [.85, .95], [.85, .65], [.85, .4], [.85, .08]].forEach(q => punto(n(...q), C.ink, { al: a, r: 4.5 })); },
    media: (x, y, w, h, a) => { const g = grafico({ x: [-3, 3], y: [0, 2.1], in: [x, y, w, h] }); g.oriz(0, C.muted, { al: .7 * a, w: 1.2 }); g.area(u => pdfN(u), -3, 3, C.dato, { al: a, pieno: .3 }); g.curva(u => pdfN(u), C.dato, { al: a, w: 2 }); g.curva(u => pdfN(u, 0, .2), C.stima, { al: a, n: 300 }); },
    bersaglio: (x, y, w, h, a) => { const c = [x + w / 2, y + h / 2], q = Math.min(w, h) / 2; [1, .66, .33].forEach(k => cerchio(c, q * k, C.teoria, { al: .7 * a, w: 1.6 })); NUBE.slice(0, 14).forEach(([u, v]) => punto([c[0] + q * (.36 + .13 * u), c[1] + q * (.28 + .13 * v)], C.dato, { al: a, r: 4 })); },
    attesa: (x, y, w, h, a) => { const p = [.1, .2, .4, .2, .1], g = grafico({ x: [0, 6], y: [0, .45], in: [x, y + .5, w, h - .5] }); g.oriz(0, C.muted, { al: a, w: 1.6 }); p.forEach((v, i) => { seg(g.p(i + 1, 0), g.p(i + 1, v), C.teoria, { al: a, w: 3 }); punto(g.p(i + 1, v), C.teoria, { al: a }); }); const m = g.p(3, 0); poligono([m, [m[0] - .26, m[1] - .45], [m[0] + .26, m[1] - .45]], C.stima, { al: a, pieno: .6 }); },
    varia: (x, y, w, h, a) => { const g = grafico({ x: [-3, 3], y: [0, .45], in: [x, y, w, h] }); g.oriz(0, C.muted, { al: .7 * a, w: 1.2 }); g.curva(u => pdfN(u), C.teoria, { al: a }); g.vert(0, C.muted, { y: pdfN(0), dash: [4, 4], al: a, w: 1.3 }); freccia(g.p(0, pdfN(1)), g.p(1, pdfN(1)), C.ink, { al: a, doppia: true, w: 2, punta: 9 }); testo('σ', g.p(.5, pdfN(1)), C.ink, { al: a, dy: 14 }); },
    nuvola: (x, y, w, h, a) => { const g = grafico({ x: [-2.8, 2.8], y: [-2.8, 2.8], in: [x, y, w, h] }); g.oriz(0, C.muted, { al: .5 * a, w: 1 }); seg(g.p(0, -2.8), g.p(0, 2.8), C.muted, { al: .5 * a, w: 1 }); NUBE.slice(0, 60).forEach(([u, v]) => punto(g.p(clamp(u, -2.6, 2.6), clamp(-.85 * u + .53 * v, -2.6, 2.6)), C.dato, { al: a, r: 3.4 })); },
    stime: (x, y, w, h, a) => { const g = grafico({ x: [-2, 2], y: [0, 6], in: [x, y, w, h] }); g.vert(0, C.teoria, { al: a, dash: [5, 5], w: 1.8 }); NUBE.slice(20, 25).forEach(([u], i) => g.errore(.45 * u, i + 1, .55, 0, C.stima, { al: a })); },
    densita: (x, y, w, h, a) => { const f = u => u < 0 ? 1 + u : 1 - u, g = grafico({ x: [-1.15, 1.15], y: [0, 1.1], in: [x, y, w, h] }); g.oriz(0, C.muted, { al: .7 * a, w: 1.2 }); g.area(f, -1, .4, C.dato, { al: a, pieno: .45 }); g.curva(f, C.teoria, { al: a, da: -1, a: 1 }); },
    vettori: (x, y, w, h, a) => { const k = Math.min(w / CA, h / CB) * .92, o = [x + (w - k * CA) / 2, y + .1], p = [o[0] + k * CA, o[1]], q = [p[0], p[1] + k * CB]; freccia(o, p, C.dato, { al: a }); freccia(p, q, C.due, { al: a }); freccia(o, q, C.stima, { al: a, w: 3 }); }
  };
  const carta = (x, y, w, h, tit, al, nome) => { rett(x, y, w, h, C.pannello, { al, pieno: .9, bordo: C.linea, r: .2 }); scritta(tit, [x + .3, y + h - .5], C.ink, { al, ui: true, size: 20, align: 'left', alone: false }); mini[nome](x + .5, y + .5, w - 1, h - 1.75, al); };

  LEZIONE({
    id: 'ep10', slides: [

/* 1 */ {
      titolo: 'Com’è fatta la prova',
      html: String.raw`
<p class="lead" data-s="0">Prima prova in itinere del 16 gennaio 2026: <b>2 ore e 15 minuti</b>, tre esercizi e uno facoltativo. In questo episodio la svolgiamo tutta, domanda per domanda.</p>
<p data-s="1"><b>Esercizio 1: propagazione.</b> Misure ripetute di due grandezze, derivate, correlazione. Quattro domande.</p>
<p data-s="2"><b>Esercizio 2: istogramma e gaussiana.</b> Sei domande. L’ultima confronta il risultato con quello dell’esercizio 1: i due sono <b>collegati</b>.</p>
<p data-s="3"><b>Esercizio 3: probabilità</b> con eventi in cascata, due domande. <b>Facoltativo:</b> tre domande brevi sul significato di \(\sigma\) e dell’incertezza della media.</p>
<div class="box esame" data-s="4"><span class="tag">Che cosa aspettarsi</span>Propagazione, istogramma e probabilità sono uscite in tutte le prime prove che abbiamo: 2022, 2025 e 2026. Nel 2022 c’era anche una densità continua. Sul foglio trovi già la tabella di \(\Erf\), quella della cumulativa \(F_{0,1}\) e la derivata di \(x^n\): non serve ricordarle, serve saperle <b>usare</b>.</div>`,
      disegna(P) {
        const W = 6.3, T = [['1 · propagazione', 'onda', .6, 7.2, 1], ['2 · istogramma', 'isto', 9.1, 7.2, 2], ['3 · probabilità', 'albero', .6, .7, 3], ['facoltativo', 'media', 9.1, .7, 3]];
        T.forEach(([t, m, x, y, k]) => { rett(x, y, W, 6.1, C.pannello, { al: P(0) * (1 - .5 * P(k)), pieno: .4, bordo: C.linea, r: .2 }); carta(x, y, W, 6.1, t, P(k), m); });
        T.forEach(([, , x, y, k]) => testo('?', [x + W / 2, y + 3], C.muted, { al: P(0) * (1 - P(k)), size: 44 }));
        freccia([7.05, 10.2], [8.95, 10.2], C.stima, { al: P(2), w: 3.4 }); testo('serve c', [8, 10.8], C.stima, { al: P(2), ui: true, size: 19 });
      }
    },

/* 2 */ {
      titolo: 'Come si scrive una risposta',
      html: String.raw`
<p data-s="0">In cima al compito ci sono le regole: scrivere <b>formule, procedimento e risultato</b> nel formato giusto, <b>numerare</b> le risposte e consegnare <b>solo la bella copia</b>. Il solo numero finale non basta. Ogni risposta ha quattro pezzi.</p>
<p data-s="1"><b>1. La formula</b>, con i simboli. Se poi sbagli un conto, si vede che il metodo è giusto.</p>
<p data-s="2"><b>2. I numeri</b> al posto dei simboli. Nei passaggi tieni tutte le cifre: si arrotonda solo alla fine.</p>
<p data-s="3"><b>3. Il risultato</b>: valore, incertezza, <b>unità</b>.</p>
<p data-s="4"><b>4. Una frase</b> che risponde alla domanda.</p>
<div class="box ricorda" data-s="5"><span class="tag">Arrotondare</span>Prima l’incertezza: <b>una</b> cifra significativa (due se la prima è \(1\)). Poi il valore, <b>alla stessa posizione decimale</b>: \[339.1875\pm4.6232\;\to\;339\pm5\] \[339.1875\pm1.2602\;\to\;339.2\pm1.3\]</div>`,
      disegna(P) {
        foglio(P, [
          [11.9, '', String.raw`s_{\hat c}=\sqrt{\left(\frac{\partial c}{\partial f}\right)^2 s_{\bar f}^2+\left(\frac{\partial c}{\partial\lambda}\right)^2 s_{\bar\lambda}^2}`, 1, 20],
          [9.5, '', String.raw`=\sqrt{(0.675\cdot3.82)^2+(502.5\cdot0.00764)^2}\ \mathrm{m/s}`, 2, 18],
          [8.2, '', String.raw`=4.6232\ \mathrm{m/s}`, 2, 18],
          [6.3, '', String.raw`\boxed{\,c=(339\pm5)\ \mathrm{m/s}\,}`, 3, 24],
        ]);
        const riga = (y, k, t, c) => { rett(11.7, y - .42, 3.4, .84, c, { al: .3 * P(0) + .7 * P(k), pieno: .22 * P(k), r: .15 }); scritta(t, [13.4, y], C.ink, { al: .4 * P(0) + .6 * P(k), ui: true, size: 20, alone: false }); }; scritta('1b)', [1.2, 11.9], C.muted, { al: P(0), ui: true, size: 20 }); scritta('miglior stima di c e incertezza?', [1.95, 11.9], C.muted, { al: .75 * P(0) * clamp(1 - 2 * P(1)), ui: true, size: 20, align: 'left', alone: false });
        riga(11.9, 1, 'formula', C.teoria); riga(8.2, 2, 'numeri', C.dato); riga(6.3, 3, 'risultato', C.stima); riga(4.05, 4, 'frase', C.due);
        scritta('La miglior stima della velocità del suono,', [1.95, 4.4], C.ink, { al: P(4), ui: true, size: 19, align: 'left', alone: false });
        scritta('con f e λ indipendenti, è 339 ± 5 m/s.', [1.95, 3.7], C.ink, { al: P(4), ui: true, size: 19, align: 'left', alone: false });
        formula(String.raw`339.\errore{1875}\ \pm\ 4.\errore{6232}\quad\to\quad\stima{339\pm5}`, [1.95, 1.75], { al: P(5), size: 21, align: 'left' });
      }
    },

/* 3 */ {
      titolo: 'Esercizio 1, prova tu: il tubo di Kundt',
      vivo: true,
      html: String.raw`
<p data-s="0">Un altoparlante fa vibrare l’aria chiusa in un tubo e si forma un’<b>onda stazionaria</b>: in certi punti la pressione oscilla molto, in altri resta ferma. In ogni prova si sceglie la frequenza \(\dato{f}\), si misura la lunghezza d’onda \(\due{\lambda}\) dalle posizioni dei massimi e si ricava la velocità del suono: \[c=\dato{f}\,\due{\lambda}\]</p>
<p data-s="1">I “massimi” sono i punti in cui la pressione oscilla di più (linee verticali). Fra due vicini c’è <b>mezza</b> lunghezza d’onda.</p>
<p data-s="2">I dati: \(N=6\) prove con lo stesso strumento e la stessa procedura.</p>
<div data-s="3"><p><b>Le domande</b></p><ul>
<li><b>a)</b> Medie e deviazioni standard di \(f\) e \(\lambda\).</li>
<li><b>b)</b> Miglior stima di \(c\) e incertezza, trattando \(f\) e \(\lambda\) come indipendenti. Scrivi le derivate.</li>
<li><b>c)</b> Dal campione \(c_i=f_i\lambda_i\): incertezza di una singola misura di \(c\) e della miglior stima.</li>
<li><b>d)</b> Si scopre che la correlazione fra \(f\) e \(\lambda\) vale \(-1\): rifai l’incertezza di b) e commenta b), c), d).</li></ul></div>
<div class="box esame" data-s="4"><span class="tag">Fermati qui e prova</span>Prendi carta e calcolatrice. Il tipo si riconosce subito: una grandezza <b>calcolata</b> da altre misurate, cioè propagazione. Quando hai finito, vai avanti e confronta.</div>`,
      disegna(P, st, t) {
        const a = P(0), k = 2 * Math.PI / 6.8, w = Math.cos(2.1 * t);
        rett(1.2, 9.3, 13.6, 3, C.muted, { al: a, pieno: .05, w: 2, bordo: C.muted }); rett(.55, 9.75, .6, 2.1, C.teoria, { al: a, pieno: .45, r: .08 });
        ARIA.forEach(([x, y]) => punto([1.2 + x - .5 * Math.sin(k * x) * w, y], C.dato, { r: 2.1, anello: false, al: .85 * a }));
        scritta('altoparlante', [.55, 12.8], C.teoria, { ui: true, size: 18, al: a, align: 'left' }); scritta('aria nel tubo', [14.8, 12.8], C.dato, { ui: true, size: 18, al: a, align: 'right' });
        const g = grafico({ x: [0, 13.6], y: [-1.2, 1.2], in: [1.2, 5, 13.6, 3.5] }), f = x => Math.cos(k * x);
        g.oriz(0, C.muted, { al: .6 * a, w: 1.2 }); g.curva(f, C.muted, { al: .6 * a, dash: [5, 6], w: 1.5 }); g.curva(x => -f(x), C.muted, { al: .6 * a, dash: [5, 6], w: 1.5 }); g.curva(x => w * f(x), C.stima, { al: a, w: 3.2 });
        scritta('pressione', [1.3, 8.85], C.stima, { ui: true, size: 18, al: a, align: 'left' });
        for (const x of [3.4, 6.8, 10.2]) seg(g.p(x, -1.1), [g.X(x), 9.2], C.ink, { al: .55 * P(1), dash: [4, 5], w: 1.4 });
        freccia(g.p(3.4, -1.2), g.p(6.8, -1.2), C.ink, { al: P(1), doppia: true, w: 2, testo: 'λ/2', dy: 17 }); freccia([g.X(3.4), 8.8], [g.X(10.2), 8.8], C.due, { al: P(1), doppia: true, w: 2.4 }); testo('λ', [g.X(8.5), 8.8], C.due, { al: P(1), dy: 18, size: 24 });
        tabella({ x: 1.2, y: 3.5, cw: [2.5, 1.85, 1.85, 1.85, 1.85, 1.85, 1.85], rh: .95, size: 21, al: P(2), testa: false, righe: [['f  [Hz]', ...F], ['λ  [m]', ...L.map(v => v.toFixed(2))]], col: (r, c) => c ? C.ink : r ? C.due : C.dato });
      }
    },

/* 4 */ {
      titolo: '1a · Medie e deviazioni standard',
      dur: { 2: 2, 3: 2 },
      html: String.raw`
<p data-s="0">Prima di tutto una tabella ordinata: serve a quasi tutte le domande successive.</p>
<p data-s="1"><b>Medie.</b> Si divide per \(N\): \[\dato{\bar f}=\frac{3015}{6}=502.5\unit{Hz}\] \[\due{\bar\lambda}=\frac{4.05}{6}=0.675\unit{m}\]</p>
<p data-s="2"><b>Scarti</b> dalla media, dato per dato. Controllo gratis: la loro somma deve fare \(0\).</p>
<p data-s="3"><b>Quadrati</b> degli scarti, poi la somma in fondo.</p>
<p data-s="4"><b>Deviazioni standard.</b> Si divide per \(N-1=5\): \[s_f=\sqrt{\frac{437.5}{5}}=9.35\unit{Hz}\] \[s_\lambda=\sqrt{\frac{17.5\cdot10^{-4}}{5}}=0.0187\unit{m}\] Le frecce mostrano \(s\): è lo scarto tipico di <b>un</b> dato.</p>
<div class="box att" data-s="5"><span class="tag">Qui si perdono punti</span>Dividere la <b>media</b> per \(N-1\): no, quella va divisa per \(N\). E dimenticare l’unità di \(s\): è la stessa dei dati.</div>`,
      disegna(P) {
        const p2 = P.lin(2), p3 = P.lin(3), df = F.map(v => v - FM), dl = L.map(v => v - LM);
        const righe = [['i', 'f [Hz]', 'λ [m]', 'scarto f', 'scarto λ', 'quadr. f', 'quadr. λ · 10⁴'], ...F.map((f, i) => [i + 1, f, L[i].toFixed(2), num(df[i], 1), num(dl[i], 3), num(df[i] ** 2, 2), num(dl[i] ** 2 * 1e4, 2)]), ['somma', num(somma(F), 0), num(somma(L), 2), '0', '0', num(somma(df.map(x => x * x)), 1), num(somma(dl.map(x => x * x)) * 1e4, 1)]];
        tabella({ x: .5, y: 13.3, cw: [1.7, 1.8, 1.7, 2.2, 2.2, 2.3, 3.1], rh: .84, size: 19, al: P(0), righe,
          vis: (r, c) => { const k = c < 3 ? 1 : c < 5 ? sp(p2, r / 9, r / 9 + .15) : sp(p3, r / 9, r / 9 + .15); return r === 0 ? (c < 3 ? 1 : c < 5 ? P(2) : P(3)) : r === 7 && c < 3 ? P(1) : k; },
          col: (r, c) => r === 0 ? C.muted : r === 7 ? C.stima : [C.muted, C.dato, C.due, C.dato, C.due, C.dato, C.due][c] });
        [[F, FM, SF, C.dato, [484, 521], 1.1, 'f [Hz]', '502.5', '9.35', [490, 500, 510, 520]], [L, LM, SL, C.due, [.638, .712], 8.7, 'λ [m]', '0.675', '0.0187', [.64, .66, .68, .7]]].forEach(([d, m, s, c, x, x0, n, tm, ts, tx]) => {
          const g = grafico({ x, y: [0, 1], in: [x0, 2, 6.2, 3.3] }).assi({ tx, ty: false, nx: n, al: P(0) });
          d.forEach(v => punto(g.p(v, .16), c, { al: P(0), r: 7 })); g.vert(m, C.stima, { al: P(1), y: .92, w: 2.6, testo: tm, ui: true, size: 21 });
          freccia(g.p(m, .5), g.p(m + s, .5), C.ink, { al: P(4), w: 2.4, doppia: true, testo: 's = ' + ts, dx: 26, size: 19 });
        });
      }
    },

/* 5 */ {
      titolo: '1b · Miglior stima, derivate, contributi',
      html: String.raw`
<p data-s="0">Un prodotto è l’<b>area</b> di un rettangolo di base \(\dato{\bar f}\) e altezza \(\due{\bar\lambda}\). Quest’area è la miglior stima: \[\stima{\hat c}=\bar f\,\bar\lambda=502.5\cdot0.675=339.19\unit{m/s}\]</p>
<p data-s="1">Cerco l’incertezza della <b>miglior stima</b>, quindi uso le incertezze <b>delle medie</b>: \[s_{\bar f}=\frac{9.35}{\sqrt6}=3.82\unit{Hz}\] \[s_{\bar\lambda}=\frac{0.0187}{\sqrt6}=0.00764\unit{m}\]</p>
<p data-s="2"><b>Derivata rispetto a \(f\):</b> \(\partial c/\partial f=\bar\lambda=0.675\unit{m}\). Se la base si allunga di \(s_{\bar f}\), l’area cresce della striscia blu: \(0.675\cdot3.82=\dato{2.58\unit{m/s}}\).</p>
<p data-s="3"><b>Derivata rispetto a \(\lambda\):</b> \(\partial c/\partial\lambda=\bar f=502.5\unit{Hz}\). Striscia magenta: \(502.5\cdot0.00764=\due{3.84\unit{m/s}}\).</p>
<p data-s="4">Se gli errori sono <b>indipendenti</b> i due contributi si sommano in quadratura, come i cateti di un triangolo rettangolo: \[s_{\hat c}=\sqrt{2.58^2+3.84^2}=4.62\unit{m/s}\] \[c=(339\pm5)\unit{m/s}\]</p>
<div class="box esame" data-s="5"><span class="tag">Se chiedono quale incertezza domina</span>Confronta i <b>contributi</b>: \(3.84>2.58\), domina \(\lambda\). Non basta dire “è evidente”, né guardare solo le derivate. Più rapido, per un prodotto: le incertezze relative sono \(0.76\%\) per \(f\) e \(1.13\%\) per \(\lambda\); in quadratura danno \(1.36\%\) di \(339.19\), cioè ancora \(4.62\).</div>`,
      disegna(P) {
        const a = P(0), x0 = 1.7, y0 = 2.2, W = 7, H = 7, wv = .0076 * 15 * W * P(2), hh = .01132 * 15 * H * P(3);
        rett(x0, y0, W, H, C.stima, { al: a, pieno: .22, w: 2 });
        formula(String.raw`\bar f\,\bar\lambda=339.19\ \mathrm{m/s}`, [x0 + W / 2, y0 + H / 2], { al: a, size: 25, col: C.ink });
        freccia([x0, y0 - .4], [x0 + W, y0 - .4], C.dato, { al: a, doppia: true, w: 2 }); scritta('502.5 Hz', [x0 + W / 2, y0 - .95], C.dato, { al: a, ui: true, size: 21 });
        freccia([x0 - .4, y0 + .05], [x0 - .4, y0 + H], C.due, { al: a, doppia: true, w: 2 }); scritta('0.675 m', [1.25, y0 - .95], C.due, { al: a, ui: true, size: 21 });
        if (wv > .02) rett(x0 + W, y0, wv, H, C.dato, { al: P(2), pieno: .6, w: 2 }); if (hh > .02) rett(x0, y0 + H, W, hh, C.due, { al: P(3), pieno: .6, w: 2 });
        testo('2.58', [x0 + W + wv, y0 + 2.2], C.dato, { al: P(2), ui: true, size: 24, dx: 34 }); testo('3.84', [x0 + W / 2, y0 + H + hh], C.due, { al: P(3), ui: true, size: 24, dy: -16 });
        scritta('+ 3.82 Hz', [x0 + W + .4, y0 - .95], C.dato, { al: P(2), ui: true, size: 18 }); scritta('+ 0.00764 m', [x0 + W + 1.05, y0 + H + .65], C.due, { al: P(3), ui: true, size: 18, align: 'left' });
        scritta('strisce ingrandite 15 volte', [x0 + W / 2, .55], C.muted, { al: P(2), ui: true, size: 17 });
        const k = 1.08, o = [11.4, 3.3], b = [o[0] + k * CA, o[1]], c = [b[0], b[1] + k * CB];
        freccia(o, b, C.dato, { al: P(4), w: 3 }); freccia(b, c, C.due, { al: P(4), w: 3 }); freccia(o, c, C.stima, { al: P(4), w: 3.6 });
        testo('2.58', [(o[0] + b[0]) / 2, o[1]], C.dato, { al: P(4), ui: true, size: 21, dy: 17 }); testo('3.84', [b[0], (b[1] + c[1]) / 2], C.due, { al: P(4), ui: true, size: 21, dx: 29 }); testo('4.62', [(o[0] + c[0]) / 2, (o[1] + c[1]) / 2], C.stima, { al: P(4), ui: true, size: 25, dx: -32, dy: -10 });
      }
    },

/* 6 */ {
      titolo: '1c · Il campione derivato',
      dur: { 1: 2.6 },
      html: String.raw`
<p data-s="0">Seconda strada: \(f\) e \(\lambda\) sono misurate <b>in coppia</b>, quindi ogni prova dà già una velocità.</p>
<p data-s="1">Aggiungo una colonna alla tabella: \(c_i=f_i\lambda_i\). Ora ho sei misure di \(c\), e le tratto come un campione qualsiasi.</p>
<p data-s="2">Media: \(\stima{\bar c}=339.04\unit{m/s}\). Non è uguale a \(\bar f\bar\lambda=339.19\) perché il prodotto non è lineare. La differenza, \(0.15\), è trascurabile rispetto all’incertezza.</p>
<p data-s="3"><b>Una singola misura</b> di \(c\) è incerta di \[s_c=\sqrt{\frac{\sum(c_i-\bar c)^2}{N-1}}=\sqrt{\frac{47.74}{5}}=3.09\unit{m/s}\]</p>
<p data-s="4"><b>La miglior stima</b> è la media, più precisa di \(\sqrt6\): \[s_{\bar c}=\frac{3.09}{\sqrt6}=1.26\unit{m/s}\] \[c=(339.0\pm1.3)\unit{m/s}\]</p>
<p data-s="5">Ma in b) avevo trovato \(\errore{\pm4.6}\)! Stessi dati, stessa grandezza, incertezza quasi <b>quattro volte</b> più grande. Una delle due è sbagliata: vediamo quale.</p>`,
      disegna(P) {
        const p = P.lin(1), v = i => sp(p, i / 7, i / 7 + .2);
        tabella({ x: .6, y: 11.6, cw: [1.9, 1.9, 2.6], rh: 1.05, size: 21, al: P(0), righe: [['f [Hz]', 'λ [m]', 'c [m/s]'], ...F.map((f, i) => [f, L[i].toFixed(2), CI[i].toFixed(2)])], vis: (r, c) => c < 2 ? 1 : r === 0 ? P(1) : v(r - 1), col: (r, c) => r === 0 ? C.muted : [C.dato, C.due, C.stima][c] });
        const g = grafico({ x: [0, 10], y: [332, 346], in: [8.9, 1.5, 6.4, 11] }).assi({ tx: false, ty: [334, 336, 338, 340, 342, 344], ny: 'c [m/s]', al: P(0) }), b = (x, w, s, k, c, t, m = CM) => { rett(g.X(x), g.Y(m - s), g.X(x + w) - g.X(x), g.Y(m + s) - g.Y(m - s), c, { al: P(k), pieno: .35, w: 2, r: .08 }); testo(t, g.p(x + w / 2, m + s), C.ink, { al: P(k), ui: true, size: 19, dy: -13 }); };
        CI.forEach((c, i) => punto(g.p(.7 + .35 * i, c), C.stima, { al: v(i), r: 7 }));
        g.oriz(CM, C.stima, { al: P(2), dash: [6, 5] }); testo('339.04', g.p(8.8, CM), C.stima, { al: P(2) * (1 - P(5)), ui: true, size: 20, dy: -13 });
        b(3.3, 1.7, SC, 3, C.dato, '± 3.09'); b(5.5, 1.7, SCM, 4, C.stima, '± 1.26'); b(7.8, 1.7, sR(0), 5, C.errore, 'b) ± 4.62', C1);
        scritta('singola', g.p(4.15, 332), C.dato, { al: P(3), ui: true, size: 17, dy: 14 }); scritta('media', g.p(6.35, 332), C.stima, { al: P(4), ui: true, size: 17, dy: 14 });
      }
    },

/* 7 */ {
      titolo: '1d · Guardare i dati: la compensazione',
      dur: { 0: 1.4 },
      html: String.raw`
<p data-s="0">Metto le sei prove su un piano: \(f\) in orizzontale, \(\lambda\) in verticale. Le linee tratteggiate sono le medie.</p>
<p data-s="1">Quando \(f\) è <b>sopra</b> la media, \(\lambda\) è sempre <b>sotto</b>, e viceversa. I punti sono allineati: \[\cov(f,\lambda)=-0.175\unit{Hz\,m}\] \[r=\frac{-0.175}{9.354\cdot0.01871}=-1.00\]</p>
<p data-s="2">Le curve ocra sono i luoghi dove \(c=f\lambda\) <b>non cambia</b>. Se un punto si muove lungo una di queste curve, \(c\) resta la stessa.</p>
<p data-s="3">I dati si muovono <b>quasi lungo la curva</b>: \(f\) sale, \(\lambda\) scende, e nel prodotto gli errori si <b>compensano</b>. Per questo le \(c_i\) sono così vicine fra loro.</p>
<p data-s="4">Se \(f\) e \(\lambda\) fossero indipendenti, con le stesse \(s_f\) e \(s_\lambda\), le prove riempirebbero la nuvola grigia, che <b>attraversa</b> le curve. È questo che immaginava la formula di b).</p>
<div class="box spiega" data-s="5"><span class="tag">In parole semplici</span>La domanda b) ha supposto una cosa falsa: che \(f\) e \(\lambda\) sbaglino ognuna per conto suo. Il campione derivato di c), invece, “vede” la compensazione da solo, perché moltiplica ogni \(f_i\) per la <b>sua</b> \(\lambda_i\).</div>`,
      disegna(P) {
        const g = grafico({ x: [476, 529], y: [.622, .728], in: [2, 1.9, 11.5, 10.6] }).assi({ tx: [480, 490, 500, 510, 520], ty: [.64, .66, .68, .70, .72], nx: 'f  [Hz]', ny: 'λ  [m]', al: P(0), griglia: false });
        const fuori = ([u, v]) => Math.abs(u) > 2.6 || Math.abs(v) > 2.6;
        NUBE.forEach(q => { if (!fuori(q)) punto(g.p(FM + SF * q[0], LM + SL * q[1]), C.muted, { al: .6 * P(4), r: 3.6 }); });
        for (const c of [319.19, 329.19, C1, 349.19, 359.19]) { const f = x => c / x, a = Math.max(476, c / .728), b = Math.min(529, c / .622); g.curva(f, C.teoria, { da: a, a: b, al: P(2) * (c === C1 ? 1 : .55), w: c === C1 ? 3 : 1.8 }); }
        [['c = 339', C1], ['c = 349', 349.19], ['c = 359', 359.19]].forEach(([t, c]) => scritta(t, g.p(529, c / 529), C.teoria, { al: P(2), ui: true, size: 19, dx: 9, align: 'left' }));
        g.oriz(LM, C.muted, { al: P(0), dash: [6, 6], w: 1.5 }); g.vert(FM, C.muted, { al: P(0), y: .728, da: .622, dash: [6, 6], w: 1.5 });
        const rt = x => LM - .002 * (x - FM); g.curva(rt, C.dato, { al: P(1), da: 485, a: 520, w: 2.2 });
        F.forEach((f, i) => punto(g.p(f, L[i]), C.dato, { al: sp(P(0), i / 9, i / 9 + .3), r: 8.5 }));
        testo('f bassa, λ alta', g.p(490, .70), C.ink, { al: P(1) * (1 - P(2)), ui: true, size: 19, dx: 84, dy: -14 }); testo('f alta, λ bassa', g.p(515, .65), C.ink, { al: P(1) * (1 - P(2)), ui: true, size: 19, dx: -84, dy: 14 });
      }
    },

/* 8 */ {
      titolo: '1d · Il termine di covarianza',
      stato: () => ({ r: -1 }), dur: { 1: 2.4 },
      html: String.raw`
<p data-s="0">Con variabili correlate, sotto la radice c’è un termine <b>in più</b>: \[s_{\hat c}^2=(\dato{\bar\lambda s_{\bar f}})^2+(\due{\bar fs_{\bar\lambda}})^2+2r\,\dato{\bar\lambda s_{\bar f}}\,\due{\bar fs_{\bar\lambda}}\] Sulla scena \(r\) fa da snodo fra i due contributi. Con \(r=0\) l’angolo è retto: è il triangolo di b).</p>
<p data-s="1">Porto \(r\) da \(0\) a \(-1\): i due contributi si mettono uno <b>contro</b> l’altro e resta solo la differenza. La campana di \(c\) si stringe; quella tratteggiata è la stima di b).</p>
<p data-s="2">Con \(r=-1\) sotto la radice c’è un quadrato perfetto, e la radice diventa un modulo: \[s_{\hat c}=|\bar\lambda s_{\bar f}-\bar fs_{\bar\lambda}|=|2.58-3.84|=1.26\unit{m/s}\] \[c=(339.2\pm1.3)\unit{m/s}\]</p>
<div class="box def" data-s="3"><span class="tag">Che segno aspettarsi</span>L’incertezza <b>diminuisce</b> se \(r<0\) e le derivate hanno lo stesso segno (qui sono entrambe positive), oppure se \(r>0\) e le derivate hanno segno opposto, come in un rapporto.</div>
<div class="cursori" data-s="3"><label><span>prova: \(r\)</span> <input type="range" data-st="r" min="-1" max="1" step="0.05"><output data-out="r"></output></label></div>
<div class="uscita" data-s="3">\(s_{\hat c}=\) <span data-out="s"></span> m/s</div>
<div data-s="4"><p><b>Il commento richiesto</b></p><div class="scorri"><table class="dati"><tr><th></th><th>metodo</th><th>correlazione</th><th>\(s\) [m/s]</th></tr>
<tr><td>b</td><td>propagazione</td><td>ignorata</td><td>4.6</td></tr><tr><td>c</td><td>campione \(c_i\)</td><td>inclusa da sola</td><td>1.3</td></tr><tr><td>d</td><td>propagazione</td><td>inclusa con \(r=-1\)</td><td>1.3</td></tr></table></div>
<p>c) e d) coincidono perché contengono la stessa informazione; b) <b>sovrastima</b> l’incertezza.</p></div>`,
      uscite: st => ({ r: num(st.r, 2), s: num(sR(st.r), 2) }),
      disegna(P, st) {
        const a = P(0), r = P(3) > .001 ? st.r : -P(1), k = 1.2, th = Math.acos(clamp(r, -1, 1)), sn = Math.sin(th), cs = Math.abs(Math.cos(th)), o = [4.6, 7.9], b = [o[0] + k * CA, o[1]], giu = 1 - sn, d1 = .75 * giu, d2 = 1.5 * giu;
        const b1 = [b[0], b[1] - d1], c = [b[0] + k * CB * Math.cos(th), b[1] + k * CB * sn];
        spezzata(Array.from({ length: 60 }, (_, i) => [b[0] + k * CB * Math.cos(Math.PI * i / 59), b[1] + k * CB * Math.sin(Math.PI * i / 59)]), C.muted, { al: .35 * a, dash: [4, 6], w: 1.4 });
        freccia(o, b, C.dato, { al: a, w: 4 }); freccia(b1, [c[0], c[1] - d1], C.due, { al: a, w: 4 }); freccia([o[0], o[1] - d2], [c[0], c[1] - d2], C.stima, { al: a, w: 4.4 }); punto(b, C.ink, { al: a, r: 5 });
        testo('2.58', [(o[0] + b[0]) / 2, o[1]], C.dato, { al: a, ui: true, size: 21, dy: cs > .5 ? -16 : 17 }); testo('3.84', [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2 - d1], C.due, { al: a, ui: true, size: 21, dx: 30 * sn, dy: 17 * cs });
        testo(num(sR(r), 2), [(o[0] + c[0]) / 2, (o[1] + c[1]) / 2 - d2], C.stima, { al: a, ui: true, size: 26, dx: -34 * sn, dy: 21 * cs - 10 * sn });
        const g = grafico({ x: [325, 353.4], y: [0, .34], in: [1.2, 1.7, 13.6, 3.7] }).assi({ ty: false, tx: [325, 330, 335, 340, 345, 350], nx: 'c  [m/s]', al: a });
        g.area(x => pdfN(x, C1, sR(r)), 325, 353.4, C.stima, { al: a, pieno: .3, n: 300 }); g.curva(x => pdfN(x, C1, sR(r)), C.stima, { al: a, n: 400, w: 3 });
        g.curva(x => pdfN(x, C1, sR(0)), C.errore, { al: P(1), dash: [6, 6], w: 2.2, n: 300 }); testo('b)  ± 4.62', g.p(C1 + 5, pdfN(5, 0, sR(0))), C.errore, { al: P(1), ui: true, size: 20, dx: 44, dy: -14 });
        didascalia(`r = ${num(r, 2)}     s = ${num(sR(r), 2)} m/s`, a);
      }
    },

/* 9 */ {
      titolo: 'Esercizio 1 in bella copia',
      html: String.raw`
<p data-s="0">Ecco come può apparire il foglio che consegni. Guarda che cosa contiene ogni risposta.</p>
<p data-s="1"><b>1a.</b> La formula scritta una volta sola, poi i quattro numeri con le unità.</p>
<p data-s="2"><b>1b.</b> Le derivate sono chieste esplicitamente: vanno <b>scritte</b>, con il loro valore. Poi formula, numeri, risultato.</p>
<p data-s="3"><b>1c.</b> Due incertezze diverse, ognuna con il suo nome: “singola misura” e “miglior stima”. Se non dici quale è quale, la risposta è ambigua.</p>
<p data-s="4"><b>1d.</b> La formula con il termine di covarianza, poi il modulo.</p>
<p data-s="5"><b>Il commento</b> è chiesto dal testo, quindi è una risposta come le altre. Bastano due righe: chi sovrastima, chi coincide e perché.</p>
<div class="box ricorda" data-s="5"><span class="tag">Il risultato da portare avanti</span>Per l’esercizio 2 serve la stima <b>corretta</b>, quella con la correlazione: \(c_1=(339.2\pm1.3)\unit{m/s}\).</div>`,
      disegna(P) {
        foglio(P, [
          [12.5, '', String.raw`\bar f=\tfrac1N\sum f_i=502.5\,\mathrm{Hz},\ \ s_f=\sqrt{\tfrac{\sum(f_i-\bar f)^2}{N-1}}=9.4\,\mathrm{Hz}`, 1],
          [11.35, '', String.raw`\bar\lambda=0.675\,\mathrm{m},\quad s_\lambda=0.019\,\mathrm{m}`, 1],
          [10.15, '', String.raw`\hat c=\bar f\,\bar\lambda=339.19\,\mathrm{m/s};\ \ s_{\bar f}=3.82\,\mathrm{Hz},\ s_{\bar\lambda}=0.00764\,\mathrm m`, 2],
          [9.15, '', String.raw`\partial c/\partial f=\bar\lambda=0.675\,\mathrm m,\ \ \partial c/\partial\lambda=\bar f=502.5\,\mathrm{Hz}`, 2],
          [8.05, '', String.raw`s_{\hat c}=\sqrt{(\bar\lambda s_{\bar f})^2+(\bar fs_{\bar\lambda})^2}=4.6\,\mathrm{m/s}\,\Rightarrow\,\stima{c=(339\pm5)\,\mathrm{m/s}}`, 2],
          [6.8, '', String.raw`c_i=f_i\lambda_i:\ \ s_c=3.1\,\mathrm{m/s}\ \text{(singola misura)}`, 3],
          [5.8, '', String.raw`s_{\bar c}=s_c/\sqrt6=1.3\,\mathrm{m/s}\ \Rightarrow\ \stima{c=(339.0\pm1.3)\,\mathrm{m/s}}`, 3],
          [4.55, '', String.raw`s_{\hat c}^2=(\bar\lambda s_{\bar f})^2+(\bar fs_{\bar\lambda})^2+2r\,\bar\lambda\bar f\,s_{\bar f}s_{\bar\lambda},\ \ r=-1`, 4],
          [3.5, '', String.raw`s_{\hat c}=|\bar\lambda s_{\bar f}-\bar fs_{\bar\lambda}|=1.3\,\mathrm{m/s}\,\Rightarrow\,\stima{c=(339.2\pm1.3)\,\mathrm{m/s}}`, 4]
        ], [[12.5, '1a)', 'medie e deviazioni standard', 1], [10.15, '1b)', 'miglior stima, derivate, incertezza', 2], [6.8, '1c)', 'campione derivato', 3], [4.55, '1d)', 'con la correlazione, e commento', 4]]);
        ['b) sovrastima l’incertezza perché ignora la correlazione.', 'c) la include nei dati, d) nella formula: danno lo stesso valore.'].forEach((t, i) => scritta(t, [1.95, 2.3 - .75 * i], C.ink, { al: P(5), ui: true, size: 19, align: 'left', alone: false }));
      }
    },

/* 10 */ {
      titolo: 'Esercizio 2, prova tu: il tempo di volo',
      vivo: true,
      html: String.raw`
<p data-s="0">Stessa grandezza, altra tecnica. Un impulso sonoro passa davanti a due microfoni a distanza \(L\); misuro il tempo di volo \(t\) e ricavo \[c=\frac{L}{t}\] La misura è ripetuta molte volte.</p>
<p data-s="1">I risultati sono raccolti in una tabella di <b>conteggi</b>. Nel testo i valori sono in unità di \(10^2\unit{m/s}\): \(3.38\) vuol dire \(338\unit{m/s}\).</p>
<div data-s="2"><p><b>Le domande</b></p><ul>
<li><b>a)</b> Moda, mediana e media.</li>
<li><b>b)</b> Deviazione standard \(s_c\).</li>
<li><b>c)</b> Miglior stima e incertezza, dicendo quale incertezza usi.</li>
<li><b>d)</b> La gaussiana che descrive i dati, con i numeri in unità SI.</li>
<li><b>e)</b> I quartili di quella gaussiana, con le tavole.</li>
<li><b>f)</b> Confronto con l’esercizio 1: scarto, incertezza dello scarto, rapporto.</li></ul></div>
<div class="box esame" data-s="3"><span class="tag">Fermati qui e prova</span>Tipo: istogramma e gaussiana, la ricetta dell’episodio 8. Prima di calcolare annota \(N\) e la larghezza delle classi \(\Delta c\): ti serviranno al punto d).</div>`,
      disegna(P, st, t) {
        const a = P(0), y = 9.7, x1 = 4.4, x2 = 12.6, u = ((t + .2) % 4) / 4, xf = 1.4 + u * 14;
        rett(.6, y - .7, .7, 1.4, C.teoria, { al: a, pieno: .45, r: .1 }); scritta('sorgente', [.6, y + 1.3], C.teoria, { al: a, ui: true, size: 18, align: 'left' });
        for (let i = 0; i < 4; i++) { const q = xf - .32 * i; if (q > 1.6 && q < 15.3) spezzata(Array.from({ length: 17 }, (_, j) => { const h = (j / 16 - .5) * 1.5; return [q - .55 * h * h, y + 1.25 * h]; }), C.dato, { al: a * (1 - .22 * i) * clamp((15.3 - q) / 1), w: 3 }); }
        for (const [x, n] of [[x1, 'microfono 1'], [x2, 'microfono 2']]) { const v = xf > x ? clamp(1 - (xf - x) / 1.6) : 0; seg([x, y - 1.9], [x, y - .45], C.muted, { al: a, w: 3 }); cerchio([x, y], .42, C.due, { al: a, pieno: .25 + .7 * v, w: 2.4 }); testo(n, [x, y + 1.4], C.due, { al: a, ui: true, size: 18 }); }
        freccia([x1, y - 2.3], [x2, y - 2.3], C.ink, { al: a, doppia: true, w: 2, testo: 'distanza L, tempo t', dy: 17, size: 21 });
        tabella({ x: 1, y: 4.6, cw: [4, 2, 2, 2, 2, 2], rh: 1.05, size: 21, al: P(1), testa: false, righe: [['c  [10² m/s]', ...V.map(v => (v / 100).toFixed(2))], ['c  [m/s]', ...V], ['conteggi', ...NV]], col: (r, c) => c === 0 ? C.muted : r === 2 ? C.dato : r ? C.ink : C.muted });
      }
    },

/* 11 */ {
      titolo: '2a · Moda, mediana, media',
      dur: { 0: 2.4 },
      html: String.raw`
<p data-s="0">Ogni quadretto è una misura. Conto: \[\dato{N}=2+4+7+5+2=20\] Il valore in tabella è il <b>centro</b> della classe, non il suo inizio.</p>
<p data-s="1"><b>Moda:</b> la classe con più conteggi. Sono 7, in \(\stima{338\unit{m/s}}\).</p>
<p data-s="2"><b>Mediana:</b> numero le misure in ordine crescente. Con \(N=20\), pari, stanno in mezzo la \(10^\text{a}\) e la \(11^\text{a}\). Le <b>cumulate</b> dicono dove cadono: fino a \(336\) ne ho 6, fino a \(338\) ne ho 13. Quindi sono entrambe nella classe \(\stima{338\unit{m/s}}\).</p>
<p data-s="3"><b>Media:</b> ogni valore pesa quanto i suoi conteggi: \[\bar c=\frac{1}{N}\sum_j n_jc_j=\frac{6762}{20}=\stima{338.1\unit{m/s}}\] È il punto in cui l’istogramma starebbe in equilibrio.</p>
<div class="box spiega" data-s="4"><span class="tag">Che cosa ci dicono insieme</span>I tre valori quasi coincidono: l’istogramma è quasi <b>simmetrico</b>. È un buon segno per la gaussiana del punto d).</div>`,
      disegna(P) {
        const a = clamp(3 * P(0)), q = P.lin(0), g = grafico({ x: [332.6, 343.4], y: [0, 7.6], in: [1.5, 4.8, 13.2, 7.4] }).assi({ tx: V, ty: false, al: a }); let n = 0;
        V.forEach((v, j) => { for (let i = 0; i < NV[j]; i++) { n++; const k = sp(q, n / 26, n / 26 + .2), c = P(2) > .3 && (n === 10 || n === 11) ? C.stima : C.dato, y = g.Y(i) + (1 - k) * 5; rett(g.X(v - 1) + .04, y + .04, g.X(v + 1) - g.X(v - 1) - .08, g.Y(1) - g.Y(0) - .08, c, { al: k, pieno: c === C.stima ? .7 : .4, r: .08 }); scritta(n, [g.X(v - 1) + .55, y + (g.Y(1) - g.Y(0)) / 2], C.ink, { al: P(2) * k, ui: true, size: 20, alone: false }); } });
        rett(g.X(337) - .08, g.Y(0) - .02, g.X(339) - g.X(337) + .16, g.Y(7) - g.Y(0) + .1, C.ink, { al: P(1), pieno: 0, w: 2.6, r: .1 }); testo('moda: 7 conteggi', g.p(338, 7), C.ink, { al: P(1), ui: true, size: 21, dy: -18 });
        scritta('cumulate', [.5, 3.2], C.muted, { al: P(2), ui: true, size: 18, align: 'left' }); V.forEach((v, j) => scritta(CUM[j], [g.X(v), 3.2], j === 2 ? C.stima : C.muted, { al: P(2), ui: true, size: 22 }));
        const m = [g.X(VM), 2.6]; seg([m[0], g.Y(0)], [m[0], g.Y(7)], C.teoria, { al: P(3), w: 2.6 }); poligono([m, [m[0] - .4, m[1] - .75], [m[0] + .4, m[1] - .75]], C.teoria, { al: P(3), pieno: .7 }); testo('media 338.1', [m[0], 1.4], C.teoria, { al: P(3), ui: true, size: 23 });
        scritta('c  [m/s]', [14.9, 3.55], C.ink, { al: a, ui: true, size: 18, align: 'right' });
      }
    },

/* 12 */ {
      titolo: '2b, 2c · Quale incertezza?',
      dur: { 1: 2, 2: 2 },
      html: String.raw`
<p data-s="0">La formula con le frequenze: ogni scarto al quadrato va <b>moltiplicato per i suoi conteggi</b>. \[s_c=\sqrt{\frac{\sum_j n_j(c_j-\bar c)^2}{N-1}}\]</p>
<p data-s="1">Colonna degli scarti da \(338.1\) e colonna dei quadrati.</p>
<p data-s="2">Moltiplico per \(n_j\) e sommo: \(99.80\unit{(m/s)^2}\).</p>
<p data-s="3"><b>2b.</b> Divido per \(N-1=19\) e faccio la radice: \[s_c=\sqrt{\frac{99.80}{19}}=2.29\unit{m/s}\] È la larghezza dell’istogramma: quanto è incerta <b>una</b> misura.</p>
<p data-s="4"><b>2c.</b> La miglior stima è la media, e la sua incertezza è quella <b>della media</b>: \[s_{\bar c}=\frac{2.29}{\sqrt{20}}=0.51\unit{m/s}\] \[c=(338.1\pm0.5)\unit{m/s}\]</p>
<div class="box att" data-s="5"><span class="tag">Refuso nella soluzione pubblicata</span>Nella tabella ufficiale gli scarti sono \(-0.042,-0.022,\dots\), cioè calcolati da \(3.382\) invece che da \(3.381\), e la somma è \(0.00994\) invece di \(0.00998\). Il risultato è lo stesso: \(2.29\unit{m/s}\).</div>`,
      disegna(P) {
        const p1 = P.lin(1), p2 = P.lin(2);
        tabella({ x: 1, y: 13.3, cw: [2.5, 1.8, 2.8, 3, 3.6], rh: .84, size: 20, al: P(0), righe: [['c [m/s]', 'n', 'scarto', 'scarto²', 'n · scarto²'], ...V.map((v, i) => [v, NV[i], num(v - VM, 1), num((v - VM) ** 2, 2), num(QV[i], 2)]), ['', NT, '', 'somma', num(somma(QV), 2)]],
          vis: (r, c) => c < 2 ? 1 : c < 4 && r < 6 ? (r ? sp(p1, r / 8, r / 8 + .25) : P(1)) : c < 4 ? P(2) : r ? sp(p2, r / 8, r / 8 + .25) : P(2), col: (r, c) => r === 0 ? C.muted : r === 6 ? C.stima : c === 4 ? C.dato : C.ink });
        const g = grafico({ x: [331.4, 344.6], y: [0, 9.6], in: [1.2, 1.7, 13.6, 5] }).assi({ tx: V, ty: false, nx: 'c  [m/s]', al: P(0) });
        g.isto(V, NV, 2, C.dato, { al: P(0) * (1 - .45 * P(3)) });
        g.vert(VM, C.stima, { al: P(0), y: 8.6, w: 2 });
        freccia(g.p(VM - SV, 4), g.p(VM + SV, 4), C.ink, { al: P(3), doppia: true, w: 3 }); testo('± 2.29: una misura', g.p(VM + SV, 4), C.ink, { al: P(3), ui: true, size: 20, align: 'left', dx: 10 });
        rett(g.X(VM - SVM), g.Y(0), g.X(VM + SVM) - g.X(VM - SVM), g.Y(8.6) - g.Y(0), C.stima, { al: P(4), pieno: .5, w: 1.5 }); testo('± 0.51: la media', g.p(VM + SVM, 8), C.stima, { al: P(4), ui: true, size: 20, align: 'left', dx: 10 });
      }
    },

/* 13 */ {
      titolo: '2d · La gaussiana che descrive i dati',
      stato: () => ({ v: 0 }), dur: { 1: 1.8 },
      html: String.raw`
<p data-s="0">Il testo ricorda la densità normale, che ha area \(1\). L’istogramma ha area \(N\,\Delta c=20\cdot2\unit{m/s}=40\unit{m/s}\). Per sovrapporla ai conteggi va moltiplicata per \(\dato{N\,\Delta c}\).</p>
<p data-s="1">Come centro uso \(\stima{\bar c}=338.1\unit{m/s}\), come larghezza \(\stima{s_c}=2.29\unit{m/s}\): \[\frac{N\,\Delta c}{\sqrt{2\pi}\,s_c}=\frac{20\cdot2}{\sqrt{2\pi}\cdot2.29}=\stima{6.96}\] \[f(c)=\stima{6.96}\,\exp\!\left[-\frac{(c-338.1)^2}{2\,(2.29)^2}\right]\] con \(c\) in \(\mathrm{m/s}\).</p>
<p data-s="2"><b>Controllo:</b> al centro \(f\) vale \(6.96\), la classe più alta ha \(7\) conteggi. Torna. Anche le unità tornano: \(N\Delta c/s_c\) è \(\mathrm{m/s}\) su \(\mathrm{m/s}\), quindi \(f\) è un numero puro, come i conteggi.</p>
<p data-s="3">Che cosa sarebbe successo con gli errori più comuni? Prova.</p>
<div class="bottoni" data-s="3"><button class="btn sm" data-az="ok">giusta</button><button class="btn sm" data-az="senza">senza N Δc</button><button class="btn sm" data-az="media">con s della media</button></div>
<div class="uscita" data-s="3"><span data-out="dico"></span></div>
<div class="box ricorda" data-s="4"><span class="tag">Da ricordare</span>Nella campana va \(s_c\), la larghezza <b>delle misure</b>. L’incertezza della media, \(0.51\), dice solo quanto è sicuro il centro.</div>`,
      uscite: st => ({ dico: ['Picco 6.96: la curva segue i conteggi.', 'Picco 0.17: la curva è schiacciata sull’asse. Manca il fattore 40.', 'Picco 31.1: la curva è alta e strettissima, e fuori dal centro prevede zero misure.'][st.v] }),
      azioni: { ok: st => { st.v = 0; }, senza: st => { st.v = 1; }, media: st => { st.v = 2; } },
      disegna(P, st) {
        const v = P(3) > .5 ? st.v : 0, s = v === 2 ? SVM : SV, k = v === 1 ? 1 : 40, top = v === 2 ? 34 : 8.6;
        const g = grafico({ x: [330, 346], y: [0, top], in: [1.7, 1.9, 13.3, 9.7] }).assi({ tx: [332, ...V, 344], nx: 'c  [m/s]', ny: 'conteggi', al: P(0) }), f = x => k * pdfN(x, VM, s);
        g.isto(V, NV, 2, C.dato, { cresci: P(0) }); g.curva(f, v ? C.errore : C.teoria, { fino: P(1), w: 3.4, n: 500 });
        const pk = f(VM), col = v ? C.errore : C.ink; g.oriz(pk, col, { da: VM, a: 342.4, al: P(2), dash: [5, 5], w: 1.5 }); testo('picco ' + num(pk, v === 2 ? 1 : 2), g.p(342.4, pk), col, { al: P(2), ui: true, size: 22, dx: 48, dy: v === 1 ? -14 : 0 });
        if (!v) V.forEach((x, i) => punto(g.p(x, f(x)), C.teoria, { al: P(2) * P(1), r: 6 }));
        didascalia(v === 1 ? 'errore: manca N Δc' : v === 2 ? 'errore: s della media al posto di s' : 'N = 20,   Δc = 2 m/s,   s = 2.29 m/s', P(0));
      }
    },

/* 14 */ {
      titolo: '2e · I quartili della gaussiana',
      html: String.raw`
<p data-s="0">I quartili dividono l’area della campana in quattro parti da \(25\%\). \(Q_2\) è la mediana, che per una gaussiana coincide con la media: \(\stima{Q_2=338.1\unit{m/s}}\).</p>
<p data-s="1"><b>\(Q_3\): cerco dove la cumulativa vale \(0.75\).</b> Nella tabella allegata trovo \(F(0.65)=0.7422\) e \(F(0.70)=0.7580\). Interpolando: \[z=0.65+0.05\cdot\frac{0.7500-0.7422}{0.7580-0.7422}=0.675\]</p>
<p data-s="2"><b>Dalla \(z\) alla velocità.</b> \(z=(c-\mu)/\sigma\), quindi \(c=\mu+z\,\sigma\). Il valore noto a tre cifre è \(z=0.674\): \[Q_3=338.1+0.674\cdot2.29=339.6\unit{m/s}\]</p>
<p data-s="3"><b>\(Q_1\) per simmetria:</b> \(z=-0.674\) e \[Q_1=338.1-0.674\cdot2.29=336.6\unit{m/s}\]</p>
<p data-s="4"><b>Con la tabella di \(\Erf\):</b> cerco \(\Erf(u)=0.5\). Fra \(\Erf(0.45)=0.4755\) ed \(\Erf(0.50)=0.5205\) trovo \(u=0.477\), e \(z=\sqrt2\,u=0.675\). Stesso risultato.</p>
<div class="box att" data-s="5"><span class="tag">Tre attenzioni</span>Scrivi <b>da dove</b> prendi \(0.674\): tavola, \(\Erf\) o calcolatrice. Non prendere i quartili dai dati della tabella: sono chiesti quelli della <b>gaussiana</b>. E se servono \(Q_0\) e \(Q_4\), sono \(-\infty\) e \(+\infty\), non \(334\) e \(342\).</div>`,
      disegna(P) {
        const z = invN(.75), q = [VM - z * SV, VM, VM + z * SV], T = [['z', '0.00', '0.05'], ...[.5, .6, .7, .8].map(r => [r.toFixed(1), cdfN(r).toFixed(4), cdfN(r + .05).toFixed(4)])], a4 = P(4);
        tabella({ x: 1, y: 13.3, cw: [1.5, 2.4, 2.4], rh: .84, size: 20, al: P(0), righe: T, evid: (r, c) => P(1) > .4 && ((r === 2 && c === 2) || (r === 3 && c === 1)) ? C.stima : null, col: (r, c) => r === 0 || c === 0 ? C.muted : C.ink });
        tabella({ x: 9.2, y: 13.3, cw: [2.4, 2.8], rh: .84, size: 20, al: a4, righe: [['u', 'Erf(u)'], ...[.4, .45, .5, .55].map(u => [u.toFixed(2), M.erf(u).toFixed(4)])], evid: (r, c) => c === 1 && (r === 2 || r === 3) ? C.due : null });
        const g = grafico({ x: [330, 346.2], y: [0, 8.4], in: [1.2, 1.8, 13.6, 6.2] }).assi({ tx: [332, 334, 336, 338, 340, 342, 344], ty: false, nx: 'c  [m/s]', al: P(0) }), l = [330, ...q, 346.2], vis = [P(3), P(3), P(2), P(2)];
        for (let i = 0; i < 4; i++) { g.area(gV, l[i], l[i + 1], C.dato, { al: vis[i], pieno: i % 2 ? .6 : .3 }); testo('25%', g.p([335.5, 337.35, 338.85, 340.7][i], 1.1), C.ink, { al: vis[i], ui: true, size: 20 }); }
        g.curva(gV, C.teoria, { al: P(0), w: 3.2 }); g.vert(q[1], C.ink, { al: P(0), y: gV(VM), testo: 'Q₂ = 338.1', ui: true, size: 21 });
        g.vert(q[2], C.ink, { al: P(2), y: gV(q[2]) }); testo('Q₃ = 339.6', g.p(q[2], gV(q[2])), C.ink, { al: P(2), ui: true, size: 21, align: 'left', dx: 10, dy: -8 });
        g.vert(q[0], C.ink, { al: P(3), y: gV(q[0]) }); testo('Q₁ = 336.6', g.p(q[0], gV(q[0])), C.ink, { al: P(3), ui: true, size: 21, align: 'right', dx: -10, dy: -8 });
      }
    },

/* 15 */ {
      titolo: '2f · Le due misure sono compatibili?',
      stato: () => ({ s: 1.26 }),
      html: String.raw`
<p data-s="0">Due stime della stessa velocità: \[\dato{c_1=(339.2\pm1.3)\unit{m/s}}\] \[\due{c_2=(338.1\pm0.5)\unit{m/s}}\] Il testo chiede <b>quale</b> incertezza usi per \(c_1\). Risposta: quella della <b>media</b>, e fra le versioni dell’esercizio 1 quella che tiene conto della <b>correlazione</b>.</p>
<p data-s="1"><b>Scarto:</b> \(\Delta c=c_2-c_1=-1.1\unit{m/s}\).</p>
<p data-s="2"><b>Incertezza dello scarto:</b> le due misure sono indipendenti, le varianze si sommano. \[\sigma_{\Delta c}=\sqrt{1.3^2+0.5^2}=1.39\unit{m/s}\] (Senza arrotondare prima le due incertezze viene \(1.36\), come sulla scena.)</p>
<p data-s="3"><b>Rapporto:</b> \[\frac{|\Delta c|}{\sigma_{\Delta c}}=\frac{1.1}{1.39}=0.8<1\] Accordo <b>ottimo</b>: le due tecniche sono compatibili entro una deviazione standard.</p>
<p data-s="4">Cambia l’incertezza di \(c_1\) e guarda la campana degli scarti attesi. Con \(4.62\), la stima b), viene \(0.23\): sempre compatibile, ma il confronto dice molto meno.</p>
<div class="cursori" data-s="4"><label><span>\(s_1\) [m/s]</span> <input type="range" data-st="s" min="0.3" max="5" step="0.02"><output data-out="s"></output></label></div>
<div class="uscita" data-s="4"><span data-tex="conto"></span></div>
<div class="box att" data-s="5"><span class="tag">Refuso nella soluzione pubblicata</span>Al punto f) la media diventa \(338.2\) (era \(338.1\)) e lo scarto \(-0.9\), poi \(1.0\). Con i valori giusti lo scarto è \(-1.1\) e il rapporto resta \(0.8\): la conclusione non cambia.</div>`,
      uscite: st => { const q = Math.hypot(st.s, SVM); return { s: num(st.s, 2), conto: String.raw`\frac{|\Delta c|}{\sigma_{\Delta c}}=\frac{${(C1 - VM).toFixed(2)}}{${q.toFixed(2)}}=${((C1 - VM) / q).toFixed(2)}` }; },
      disegna(P, st) {
        const q = Math.hypot(st.s, SVM), d = VM - C1, a = P(0);
        const g = grafico({ x: [332.4, 346], y: [0, 4], in: [1.2, 8.3, 13.6, 4.8] }).assi({ tx: [334, 336, 338, 340, 342, 344], ty: false, nx: 'c  [m/s]', al: a });
        g.errore(C1, 2.9, st.s, 0, C.dato, { al: a }); testo('c₁, tubo di Kundt', g.p(C1, 2.9), C.dato, { al: a, ui: true, size: 20, dy: -20 }); g.errore(VM, .9, SVM, 0, C.due, { al: a }); testo('c₂, tempo di volo', g.p(VM, .9), C.due, { al: a, ui: true, size: 20, dy: 20 });
        seg(g.p(C1, 2.9), g.p(C1, 1.7), C.muted, { al: P(1), dash: [4, 5], w: 1.4 }); seg(g.p(VM, .9), g.p(VM, 1.9), C.muted, { al: P(1), dash: [4, 5], w: 1.4 }); freccia(g.p(C1, 1.8), g.p(VM, 1.8), C.stima, { al: P(1), w: 3 }); testo('−1.1', g.p(VM, 1.8), C.stima, { al: P(1), ui: true, size: 22, dx: -30 });
        const h = grafico({ x: [-8, 8], y: [0, .33], in: [1.2, 1.7, 13.6, 4.5] }).assi({ tx: [-8, -6, -4, -2, 0, 2, 4, 6, 8], ty: false, nx: 'scarto c₂ − c₁  [m/s]', al: P(2) }), f = x => pdfN(x, 0, q);
        h.area(f, -8, d, C.errore, { al: P(3), pieno: .4, n: 240 }); h.area(f, -d, 8, C.errore, { al: P(3), pieno: .4, n: 240 }); h.curva(f, C.teoria, { al: P(2), n: 400, w: 3 });
        const y = f(q); if (y < .33) { freccia(h.p(0, y), h.p(q, y), C.ink, { al: P(2), doppia: true, w: 2 }); testo('σ = ' + num(q, 2), h.p(q, y), C.ink, { al: P(2), size: 21, align: 'left', dx: 10 }); }
        h.vert(d, C.stima, { al: P(2), y: Math.max(f(d), .06), w: 3 }); testo(`${num(-d / q, 2)} σ`, h.p(d, Math.max(f(d), .06)), C.stima, { al: P(3), ui: true, size: 24, align: 'right', dx: -12, dy: -8 });
      }
    },

/* 16 */ {
      titolo: 'Esercizio 2 in bella copia',
      html: String.raw`
<p data-s="0">Sei risposte, sei etichette. Se una domanda chiede “quale incertezza”, la risposta va scritta <b>a parole</b>.</p>
<p data-s="1"><b>2a.</b> Per la mediana scrivi le cumulate: è il procedimento.</p>
<p data-s="2"><b>2b, 2c.</b> Consegna anche la tabella con gli scarti. Accanto al risultato: “incertezza della media”.</p>
<p data-s="3"><b>2d.</b> La formula con i numeri dentro e \(c\) in \(\mathrm{m/s}\). Una riga di controllo sul picco.</p>
<p data-s="4"><b>2e.</b> Si vede il passaggio \(z\to c\) e c’è scritto da dove viene \(0.674\).</p>
<p data-s="5"><b>2f.</b> Scarto, incertezza dello scarto, rapporto, frase finale. L’unità c’è ovunque, tranne nel rapporto, che è un numero puro.</p>`,
      disegna(P) {
        foglio(P, [
          [12.6, '', String.raw`\text{moda }338\,\mathrm{m/s}\ (n=7);\ \ \text{cumulate }2,6,13,18,20`, 1],
          [11.6, '', String.raw`\Rightarrow\text{mediana }338\,\mathrm{m/s};\ \ \bar c=\tfrac1N\sum n_jc_j=338.1\,\mathrm{m/s}`, 1],
          [10.35, '', String.raw`s_c=\sqrt{\sum n_j(c_j-\bar c)^2/(N-1)}=\sqrt{99.80/19}=2.3\,\mathrm{m/s}`, 2],
          [9.15, '', String.raw`s_{\bar c}=2.29/\sqrt{20}=0.51\,\mathrm{m/s}\ \Rightarrow\ \stima{c=(338.1\pm0.5)\,\mathrm{m/s}}`, 2],
          [7.55, '', String.raw`\tfrac{N\Delta c}{\sqrt{2\pi}\,s_c}=6.96:\ \ \stima{f(c)=6.96\,\exp\!\left[-\frac{(c-338.1)^2}{2\,(2.29)^2}\right]}`, 3],
          [5.9, '', String.raw`z=(c-\mu)/\sigma,\quad F_{0,1}(0.674)=0.75\ \text{(tavola)}`, 4],
          [4.9, '', String.raw`\stima{Q_1=336.6,\ \ Q_2=338.1,\ \ Q_3=339.6}\ \ \mathrm{m/s}`, 4],
          [3.35, '', String.raw`\frac{|\Delta c|}{\sigma_{\Delta c}}=\frac{|338.1-339.2|}{\sqrt{0.5^2+1.3^2}}=\frac{1.1}{1.39}=\stima{0.8<1}`, 5]
        ], [[12.6, '2a)', 'moda, mediana, media', 1], [10.35, '2b)', 'deviazione standard', 2], [9.15, '2c)', 'miglior stima: quale incertezza?', 2], [7.55, '2d)', 'gaussiana con i numeri', 3], [5.9, '2e)', 'quartili', 4], [3.35, '2f)', 'confronto con l’esercizio 1', 5]]);
        scritta('Incertezze delle medie. Le due stime sono compatibili.', [1.95, 1.65], C.ink, { al: P(5), ui: true, size: 19, align: 'left', alone: false });
      }
    },

/* 17 */ {
      titolo: 'Esercizio 3, prova tu: fotoni e filtri',
      vivo: true,
      html: String.raw`
<p data-s="0">Un fotone arriva su un filtro. Due possibilità: viene <b>assorbito</b> (evento \(A_1\), probabilità \(70\%\)) oppure <b>passa</b> (evento \(T_1\), \(30\%\)).</p>
<p data-s="1">Se è assorbito, nel \(95\%\) dei casi il filtro riemette un fotone <b>fluorescente</b>, evento \(F_1\). Nel restante \(5\%\) l’energia si <b>dissipa</b> in calore, evento \(D_1\).</p>
<p data-s="2">Dietro c’è un <b>secondo filtro identico</b>, che riceve tutti e soli i fotoni passati dal primo: \(A_2\), \(T_2\), \(F_2\), \(D_2\) con le stesse probabilità.</p>
<div data-s="3"><p><b>Le domande</b></p><ul><li><b>a)</b> Probabilità che un fotone incidente dia dissipazione \(D_1\).</li><li><b>b)</b> Probabilità che un fotone incidente sul filtro 1 produca fluorescenza \(F_2\) nel filtro 2.</li></ul></div>
<div class="box esame" data-s="4"><span class="tag">Fermati qui e prova</span>Eventi uno dopo l’altro, con probabilità del tipo “<b>se</b> è assorbito, allora…”: si disegna un <b>albero</b>. È l’esercizio più corto dei tre.</div>`,
      disegna(P, st, t) {
        const a = P(0), v = 2.6, f1 = 5.2, f2 = 10.8, a2 = P(2);
        for (const [x, n, al] of [[f1, 'filtro 1', a], [f2, 'filtro 2', a2]]) { rett(x - .28, 4.4, .56, 6.6, C.teoria, { al, pieno: .3, r: .1, w: 2 }); testo(n, [x, 11.5], C.teoria, { al, ui: true, size: 21 }); }
        FOT.forEach(q => {
          const u = ((t - q.fase) % 10 + 10) % 10, u1 = (f1 - .6) / v, u2 = (f2 - .6) / v, esce = (x, u0, fl, al) => { const e = u - u0; if (fl) { if (e < 2.2) { const p = [x + 2.1 * e * Math.cos(q.ang), q.y + 2.1 * e * Math.sin(q.ang)]; if (p[1] > 1.9 && p[1] < 12.9) punto(p, C.stima, { al: al * clamp(2.2 - e), r: 6 }); } } else if (e < 1.6) cerchio([x, q.y], .25 + .5 * e, C.errore, { al: al * clamp(1.6 - e), pieno: .6 }); };
          if (u < u1 || (!q.a && (P(2) < .5 || u < u2) && .6 + v * u < 15.4)) punto([.6 + v * u, q.y], C.dato, { al: a, r: 5 });
          else if (q.a) esce(f1, u1, q.f, P(1)); else if (P(2) >= .5) { if (q.b) esce(f2, u2, q.g, a2); else if (.6 + v * u < 15.4) punto([.6 + v * u, q.y], C.dato, { al: a, r: 5 }); }
        });
        const L3 = [['fotone', C.dato, .9, a], ['fluorescenza', C.stima, 4.2, P(1)], ['dissipazione', C.errore, 9, P(1)]]; L3.forEach(([n, c, x, al]) => { punto([x, 1.2], c, { al, r: 7 }); scritta(n, [x + .4, 1.2], C.ink, { al, ui: true, size: 20, align: 'left' }); });
        didascalia(P(2) > .5 ? 'al filtro 2 arrivano solo i fotoni passati dal primo' : 'su 100 fotoni, in media 70 assorbiti e 30 passati', a);
      }
    },

/* 18 */ {
      titolo: '3a, 3b · L’albero, ramo per ramo',
      html: String.raw`
<p data-s="0"><b>Primo bivio:</b> assorbito o passato. Da ogni nodo partono eventi che si escludono, e le loro probabilità sommano a \(1\): \(0.70+0.30\).</p>
<p data-s="1"><b>Secondo bivio</b>, solo per chi è stato assorbito. Queste sono probabilità <b>condizionate</b>: \(P(F_1|A_1)=0.95\) e \(P(D_1|A_1)=0.05\).</p>
<p data-s="2"><b>3a.</b> \(D_1\) è un solo percorso: assorbito <b>e poi</b> dissipato. Lungo un percorso si moltiplica: \[P(D_1)=P(A_1)\,P(D_1|A_1)\] \[=0.70\cdot0.05=\stima{0.035=3.5\%}\]</p>
<p data-s="3"><b>Secondo filtro:</b> il ramo \(T_1\) continua. Il filtro è identico, quindi \(P(A_2|T_1)=0.70\).</p>
<p data-s="4">Chi è assorbito lì può dare fluorescenza \(F_2\) o dissipazione \(D_2\).</p>
<p data-s="5"><b>3b.</b> Il percorso è passato, <b>poi</b> assorbito, <b>poi</b> riemesso: \[P(T_1\cap A_2\cap F_2)=\] \[=P(T_1)\,P(A_2|T_1)\,P(F_2|A_2)\] \[=0.30\cdot0.70\cdot0.95=\stima{0.1995\approx20\%}\]</p>
<div class="box ricorda" data-s="6"><span class="tag">Controllo in dieci secondi</span>Le foglie sono tutti i finali possibili, quindi sommano a \(1\): \[0.665+0.035+0.1995+0.0105+0.09=1\]</div>`,
      disegna(P) {
        const n = { r: [.9, 7], A1: [4.7, 10.3], T1: [4.7, 4.2], F1: [8.6, 12.3], D1: [8.6, 8.9], A2: [8.6, 5.7], T2: [8.6, 1.9], F2: [12.4, 7.1], D2: [12.4, 4.1] };
        const R = [['r', 'A1', '0.70', 0, 0], ['r', 'T1', '0.30', 0, 0], ['A1', 'F1', '0.95', 1, 0], ['A1', 'D1', '0.05', 1, 0], ['T1', 'A2', '0.70', 3, 0], ['T1', 'T2', '0.30', 3, 0], ['A2', 'F2', '0.95', 4, 0], ['A2', 'D2', '0.05', 4, 0]];
        const pa = P(2) * (1 - P(3)), pb = P(5) * (1 - P(6)), inA = k => k === 'rA1' || k === 'A1D1', inB = k => k === 'rT1' || k === 'T1A2' || k === 'A2F2';
        R.forEach(([p, q, t, k]) => { const A = n[p], B = n[q], e = P(k), key = p + q, luce = inA(key) ? pa : inB(key) ? pb : 0; seg(A, mix(A, B, e), C.muted, { al: e, w: 2.2 }); seg(A, B, C.stima, { al: luce, w: 6 }); testo(t, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], luce > .5 ? C.stima : C.teoria, { al: sp(e, .4, 1), ui: true, size: 21, dy: B[1] > A[1] ? -20 : 20, dx: B[1] > A[1] ? -8 : -8 }); });
        const nodo = (q, t, k, c) => { cerchio(n[q], .56, C.fondo, { al: P(k), pieno: 1, bordo: c || C.muted, w: 2.2 }); scritta(t, n[q], C.ink, { al: P(k), size: 23, alone: false }); };
        punto(n.r, C.dato, { al: P(0), r: 10 }); testo('fotone', n.r, C.dato, { al: P(0), ui: true, size: 19, dy: -26, dx: 2 });
        nodo('A1', 'A₁', 0); nodo('T1', 'T₁', 0); nodo('F1', 'F₁', 1, C.stima); nodo('D1', 'D₁', 1, C.errore); nodo('A2', 'A₂', 3); nodo('T2', 'T₂', 3); nodo('F2', 'F₂', 4, C.stima); nodo('D2', 'D₂', 4, C.errore);
        const fo = (q, t, k, forte) => testo(t, [n[q][0] + .85, n[q][1]], forte ? C.stima : C.ink, { al: P(k), ui: true, size: forte ? 25 : 21, align: 'left' });
        fo('D1', '0.035', 2, true); fo('F2', '0.1995', 5, true); fo('F1', '0.665', 6); fo('D2', '0.0105', 6); fo('T2', '0.09', 6);
      }
    },

/* 19 */ {
      titolo: 'Esercizio 3: la verifica e l’errore tipico',
      stato: () => ({ seme: 2 }), dur: { 1: 3 },
      html: String.raw`
<p data-s="0">Il calcolo dice che cosa aspettarsi <b>in media</b>. Su \(2000\) fotoni: \(2000\cdot0.035=70\) dissipati nel filtro 1 e \(2000\cdot0.1995=399\) fluorescenti nel filtro 2. Sono le lineette ocra.</p>
<p data-s="1">Simulo i \(2000\) fotoni, uno alla volta, seguendo l’albero. I conteggi finiscono vicino alle lineette, non esattamente sopra.</p>
<div class="bottoni" data-s="1"><button class="btn sm" data-az="rilancia">altri 2000 fotoni</button></div>
<div class="box att" data-s="2"><span class="tag">L’errore segnalato dal docente</span>Scrivere \(P(F_2)=0.70\cdot0.95=0.665\), dimenticando \(P(T_1)\). Il filtro 2 lavora <b>solo se</b> il fotone non è stato assorbito dal primo.</div>
<p data-s="3">Te ne accorgi senza rifare il conto: al filtro 2 arriva solo il \(30\%\) dei fotoni, quindi \(P(F_2)\) <b>non può superare</b> \(0.30\). Il valore \(0.665\) è impossibile, \(0.1995\) è plausibile.</p>
<div class="box spiega" data-s="4"><span class="tag">Quando si moltiplica, quando si somma</span><b>Lungo</b> un percorso si moltiplica (“e poi”). Fra percorsi <b>diversi</b> che danno lo stesso evento si somma (“oppure”). Esempio: fluorescenza in un filtro qualsiasi, \(0.665+0.1995=0.8645\).</div>`,
      azioni: { rilancia: st => { st.seme = st.seme % 40 + 1; } },
      disegna(P, st) {
        const p = [PF1, PD1, PF2, PD2, PTT], nomi = ['F₁', 'D₁', 'F₂', 'D₂', 'passa tutto'], n = Math.round(2000 * P.lin(1)), c = conta3(st.seme, n), hi = P(4) > .5 ? [0, 2] : P(2) > .5 ? [2] : [1, 2];
        const g = grafico({ x: [.4, 5.6], y: [0, 1500], in: [1.9, 1.9, 13.2, 10] }).assi({ tx: nomi.map((t, i) => [i + 1, t]), ty: [0, 300, 600, 900, 1200, 1500], ny: 'numero di fotoni', al: P(0), size: 20 });
        g.isto([1, 2, 3, 4, 5], c, .62, C.dato, { al: P(0), colore: i => hi.includes(i) ? C.stima : C.dato });
        p.forEach((q, i) => { g.oriz(2000 * q, C.teoria, { da: i + .58, a: i + 1.42, al: P(0), w: 3.4 }); if (P(1) > .5) testo(c[i], g.p(i + 1, Math.max(c[i], 2000 * q)), C.ink, { al: sp(P(1), .5, 1), ui: true, size: 22, dy: -17 }); else testo(num(2000 * q, 0), g.p(i + 1, 2000 * q), C.teoria, { al: P(0) * (1 - 2 * P(1)), ui: true, size: 20, dy: -15 }); });
        const e = P(2) * (1 - P(4)); g.oriz(600, C.muted, { da: 2.5, a: 5.5, al: P(3) * (1 - P(4)), dash: [6, 6], w: 1.8 }); testo('arrivano al filtro 2: 600', g.p(4.6, 600), C.muted, { al: P(3) * (1 - P(4)), ui: true, size: 19, dy: -14 });
        rett(g.X(2.69), g.Y(0), g.X(3.31) - g.X(2.69), g.Y(1330) - g.Y(0), C.errore, { al: e, pieno: .1, w: 2.4 }); testo('senza P(T₁): 1330', g.p(3, 1330), C.errore, { al: e, ui: true, size: 21, dy: -16 });
        didascalia(`fotoni simulati: ${n}`, P(1));
      }
    },

/* 20 */ {
      titolo: 'Esercizio 3 in bella copia',
      html: String.raw`
<p data-s="0">Due domande brevi. Il testo chiede di <b>costruire la sequenza</b> degli eventi: prima dei numeri vanno scritti i nomi.</p>
<p data-s="1"><b>I dati</b>, distinguendo le probabilità condizionate da quelle che non lo sono. L’albero è il modo più rapido per farlo vedere.</p>
<p data-s="2"><b>3a.</b> Formula con gli eventi, numeri, risultato anche in percentuale.</p>
<p data-s="3"><b>3b.</b> La sequenza detta a parole, poi il prodotto di tre fattori.</p>
<div class="box att" data-s="4"><span class="tag">Attenzione</span>Una probabilità è un numero puro: niente unità, niente \(\pm\). E non aggiungere percorsi che non c’entrano: per \(D_1\) i fotoni passati non contano, perché non dissipano nulla nel filtro 1.</div>`,
      disegna(P) {
        foglio(P, [
          [12.3, '', String.raw`P(A_1)=0.70,\quad P(T_1)=0.30`, 1, 21],
          [11.2, '', String.raw`P(F_1|A_1)=0.95,\quad P(D_1|A_1)=0.05`, 1, 21],
          [8.6, '', String.raw`P(D_1)=P(A_1\cap D_1)=P(A_1)\,P(D_1|A_1)`, 2, 21],
          [7.5, '', String.raw`=0.70\cdot0.05=\stima{0.035=3.5\%}`, 2, 21],
          [4.4, '', String.raw`P(T_1\cap A_2\cap F_2)=P(T_1)\,P(A_2|T_1)\,P(F_2|A_2)`, 3, 21],
          [3.3, '', String.raw`=0.30\cdot0.70\cdot0.95=\stima{0.1995\approx20\%}`, 3, 21]
        ], [[12.3, '3)', 'nomi degli eventi e dati', 1], [8.6, '3a)', 'probabilità di D₁', 2], [5.7, '3b)', 'probabilità di F₂ nel filtro 2', 3]]);
        scritta('passa il filtro 1, poi assorbito nel 2, poi riemesso:', [1.95, 5.7], C.ink, { al: P(3), ui: true, size: 18, align: 'left', alone: false });
        mini.albero(11.3, 9.3, 3.5, 3.7, P(1));
        scritta('Probabilità: numeri puri, fra 0 e 1.', [1.95, 1.7], C.muted, { al: P(4), ui: true, size: 18, align: 'left', alone: false });
      }
    },

/* 21 */ {
      titolo: 'Facoltativo: a che cosa serve ripetere',
      stato: () => ({ n: 25 }), dur: { 1: 3 },
      html: String.raw`
<p data-s="0">Una grandezza è misurata \(N\) volte e i risultati seguono una gaussiana di media \(\mu\) e deviazione standard \(\sigma\). <b>Prova tu:</b> a) che cosa significano \(\sigma\) e l’incertezza della media? b) con \(N=25\), di quanto si riduce l’incertezza? c) con \(N\) enorme l’incertezza sparisce?</p>
<p data-s="1"><b>a)</b> \(\dato{\sigma}\) è la dispersione tipica di <b>una singola misura</b>: circa il \(68\%\) dei valori cade in \(\mu\pm\sigma\). Anche la media è una variabile casuale; la sua deviazione standard, \(\stima{\sigma/\sqrt N}\), è l’incertezza <b>statistica</b> sulla stima di \(\mu\). Sulla scena \(N\) cresce da 1 a 25 e la campana verde, quella della media, si stringe.</p>
<div class="cursori" data-s="2"><label><span>misure \(N\)</span> <input type="range" data-st="n" min="1" max="25" step="1"><output data-out="n"></output></label></div>
<p data-s="2"><b>b)</b> Con \(N=25\): \[\frac{\sigma_{\bar x}}{\sigma}=\frac{1}{\sqrt{25}}=\frac15=0.2\] L’incertezza è <b>5 volte</b> più piccola, cioè il \(20\%\) di quella di una misura. Con il cursore provi altri \(N\).</p>
<p data-s="3"><b>c)</b> No. Se lo strumento ha un errore <b>sistematico</b> \(\errore{\eta}\) (per esempio di taratura), tutte le misure sono spostate allo stesso modo: la media si stringe attorno a \(\mu+\errore{\eta}\), non a \(\mu\).</p>
<div class="box ricorda" data-s="4"><span class="tag">In bella copia, punto c)</span>Aumentare \(N\) riduce solo l’incertezza casuale. Restano gli errori <b>sistematici</b>, il limite di <b>risoluzione</b> dello strumento e gli effetti di dati <b>correlati</b> o di condizioni che cambiano nel tempo: in quei casi \(\sigma/\sqrt N\) può essere una sottostima.</div>`,
      uscite: st => ({ n: st.n }),
      disegna(P, st) {
        const n = P(2) > .001 ? st.n : Math.round(1 + 24 * P.lin(1)), e = .9 * P(3), s = 1 / Math.sqrt(n), g = grafico({ x: [-3.2, 4], y: [0, 2.35], in: [1.3, 2, 13.4, 9.9] }).assi({ ty: false, tx: [[-3, 'μ−3σ'], [-2, 'μ−2σ'], [-1, 'μ−σ'], [0, 'μ'], [1, 'μ+σ'], [2, 'μ+2σ'], [3, 'μ+3σ']], al: P(0) });
        const f = x => pdfN(x, e, 1), h = x => pdfN(x, e, s), a1 = P(1);
        g.area(f, -3.2, 4, C.dato, { al: P(0), pieno: .3 }); g.curva(f, C.dato, { al: P(0), w: 3 });
        g.curva(h, C.stima, { al: a1, w: 3.2, n: 500 }); g.area(h, -3.2, 4, C.stima, { al: a1, pieno: .22, n: 400 });
        g.vert(0, C.teoria, { al: P(0), y: 2.2, dash: [6, 5], testo: 'valore vero μ', ui: true, size: 20 });
        testo('una misura: larga σ', g.p(e - 1.5, f(e - 1.5)), C.dato, { al: P(0), ui: true, size: 20, align: 'right', dx: -12, dy: -14 });
        testo(`media di ${n}: larga ${num(s, 2)} σ`, g.p(e + 1.1 * s, h(e + 1.1 * s)), C.stima, { al: a1, ui: true, size: 20, align: 'left', dx: 14, dy: -12 });
        g.vert(e, C.errore, { al: P(3), y: 2.02, w: 2 }); freccia(g.p(0, 2.08), g.p(e, 2.08), C.errore, { al: P(3), w: 3 }); testo('η', g.p(e, 2.08), C.errore, { al: P(3), size: 25, dx: 18 });
      }
    },

/* 22 */ {
      titolo: 'Gli errori che sono costati punti',
      html: String.raw`
<p data-s="0">Vengono dalle note del docente nelle correzioni pubblicate. A sinistra ci sono risposte sbagliate costruite sui dati di questa prova: <b>trova l’errore in ognuna</b>, poi vai avanti.</p>
<p data-s="1"><b>Forma.</b> Prima riga: manca l’<b>unità</b>, che serve anche sulle deviazioni standard. Seconda: troppe <b>cifre</b>.</p>
<p data-s="2"><b>Quale divisore, quale \(s\).</b> La media si divide per \(N\), non per \(N-1\) (e \(603\) è fuori dai dati!). La miglior stima vuole \(s/\sqrt N\), non \(s\).</p>
<p data-s="3"><b>Gaussiana.</b> Sull’istogramma serve \(N\Delta c\). I quartili sono quelli della <b>gaussiana</b>, non quelli letti nel campione.</p>
<p data-s="4"><b>Ragionamento.</b> Negli alberi non si dimenticano eventi. E la compatibilità si dichiara con un <b>numero</b>, non a occhio.</p>
<div class="box att" data-s="5"><span class="tag">Altri quattro, dalle altre prove</span><ul>
<li><b>Angoli in gradi</b>: la derivata di \(\sin\theta\) è \(\cos\theta\) solo in radianti.</li>
<li><b>Formula relativa fuori posto</b>: vale per i prodotti di potenze. Per \(2d\sin\theta\) servono le derivate.</li>
<li><b>“È evidente”</b> che domini una certa incertezza: vanno confrontati i termini \(|\partial f/\partial x_i|\,\sigma_i\).</li>
<li><b>Conti lunghissimi</b>: in un prodotto di potenze le incertezze relative fanno risparmiare molto tempo.</li></ul></div>`,
      disegna(P) {
        rett(.6, .6, 14.8, 12.8, C.pannello, { al: P(0), pieno: 1, bordo: C.linea, r: .22 }); seg([8.7, .9], [8.7, 13.1], C.linea, { al: P(0) }); 
        scritta('risposta sbagliata', [1.7, 12.85], C.muted, { al: P(0), ui: true, size: 19, align: 'left' }); scritta('corretto', [9.2, 12.85], C.stima, { al: P(1), ui: true, size: 19, align: 'left' });
        const R = [[1, String.raw`s_f=9.35`, String.raw`s_f=9.4\ \stima{\mathrm{Hz}}`], [1, String.raw`c=(339.1875\pm4.6232)\,\mathrm{m/s}`, String.raw`c=\stima{(339\pm5)}\,\mathrm{m/s}`],
          [2, String.raw`\bar f=3015/5=603\,\mathrm{Hz}`, String.raw`3015/\stima{6}=502.5\,\mathrm{Hz}`], [2, String.raw`\text{miglior stima: }338.1\pm2.3\,\mathrm{m/s}`, String.raw`338.1\pm\stima{0.5}\,\mathrm{m/s}`],
          [3, String.raw`f(c)=\tfrac{1}{\sqrt{2\pi}\cdot2.29}\,e^{-(c-338.1)^2/2\cdot2.29^2}`, String.raw`\stima{6.96}\,e^{-(c-338.1)^2/2\cdot2.29^2}`], [3, String.raw`Q_1=336\,\mathrm{m/s}\ \text{(dai dati)}`, String.raw`\stima{338.1-0.674\cdot2.29}=336.6`],
          [4, String.raw`P(F_2)=0.70\cdot0.95`, String.raw`\stima{0.30}\cdot0.70\cdot0.95`], [4, String.raw`\text{338.1 e 339.2: sono vicine}`, String.raw`\stima{|\Delta c|/\sigma_{\Delta c}=0.8<1}`]];
        R.forEach(([k, s, g], i) => { const y = 11.75 - 1.48 * i; if (i) seg([1, y + .74], [15, y + .74], C.linea, { al: .7 * P(0), w: 1 }); formula(s, [1.7, y], { al: P(0), size: 18, align: 'left' }); formula(g, [9.2, y], { al: P(k), size: 18, align: 'left' });
          const q = .17, x = 1.17, a = P(k); seg([x - q, y - q], [x + q, y + q], C.errore, { al: a, w: 3 }); seg([x - q, y + q], [x + q, y - q], C.errore, { al: a, w: 3 }); });
      }
    },

/* 23 */ {
      titolo: 'Formulario 1: dai dati alla varianza (capitoli 0–5)',
      html: String.raw`
<p data-s="0">Una pagina da ripassare. Prova a <b>dire la formula prima</b> di andare avanti.</p>
<div class="box def" data-s="1"><span class="tag">Misura (cap. 0–1)</span>Risultato = valore \(\pm\) incertezza, con l’unità. Il valore vero \(x^*\) non si conosce mai. \[x=x^*+\errore{\epsilon}+\errore{\eta}\] \(\epsilon\) casuale (precisione), \(\eta\) sistematico (accuratezza). Errore di lettura massimo: metà risoluzione.</div>
<div class="box def" data-s="2"><span class="tag">Istogramma (cap. 2)</span>\[\bar x=\frac1N\sum_jn_jx_j\] \[s=\sqrt{\frac{\sum_jn_j(x_j-\bar x)^2}{N-1}}\] Moda: classe più alta. Mediana: dove la cumulata arriva a metà.</div>
<div class="box def" data-s="3"><span class="tag">Probabilità (cap. 3)</span>\[P(\bar E)=1-P(E)\] \[P(E\cup F)=P(E)+P(F)-P(E\cap F)\] \[P(E\cap F)=P(F)\,P(E|F)\] Indipendenti: \(P(E\cap F)=P(E)P(F)\). Bayes: \[P(E|F)=\frac{P(F|E)\,P(E)}{P(F)}\] “Almeno uno” \(=1-\) “nessuno”.</div>
<div class="box def" data-s="4"><span class="tag">Aspettazione (cap. 4)</span>\[\E[x]=\sum_jp_jx_j\] \[\E[ax+by]=a\,\E[x]+b\,\E[y]\] La seconda vale sempre, anche se \(x\) e \(y\) sono dipendenti.</div>
<div class="box def" data-s="5"><span class="tag">Varianza (cap. 5)</span>\[\var(x)=\E[x^2]-\E[x]^2,\quad\sigma=\sqrt{\var(x)}\] \[\var(a+bx)=b^2\var(x)\] Dati indipendenti: \(\sigma_{\bar x}=\sigma/\sqrt N\).</div>`,
      disegna(P) {
        const T = [['0–1 · misura', 'bersaglio', .5, 7.1], ['2 · istogramma', 'isto', 5.65, 7.1], ['3 · probabilità', 'albero', 10.8, 7.1], ['4 · aspettazione', 'attesa', 3.05, .6], ['5 · varianza', 'varia', 8.25, .6]];
        T.forEach(([t, m, x, y], i) => { rett(x, y, 4.7, 6.1, C.pannello, { al: P(0), pieno: .35, bordo: C.linea, r: .2 }); scritta(t.split(' · ')[0], [x + 2.35, y + 3], C.muted, { al: P(0) * (1 - P(i + 1)), ui: true, size: 34, alone: false }); carta(x, y, 4.7, 6.1, t, P(i + 1), m); });
      }
    },

/* 24 */ {
      titolo: 'Formulario 2: dalla covarianza alla propagazione (capitoli 6–10)',
      html: String.raw`
<p data-s="0">Seconda metà del programma. Quasi tutte le formule degli esercizi 1 e 2 sono in questa pagina.</p>
<div class="box def" data-s="1"><span class="tag">Covarianza (cap. 6)</span>\[\cov(x,y)=\E[xy]-\E[x]\,\E[y]\] \[\rho=\frac{\cov(x,y)}{\sigma_x\sigma_y}\in[-1,1]\] \[\var(ax+by)=\] \[a^2\sigma_x^2+b^2\sigma_y^2+2ab\cov(x,y)\] Indipendenti \(\Rightarrow\rho=0\), non viceversa.</div>
<div class="box def" data-s="2"><span class="tag">Stime (cap. 7)</span>\[s^2=\frac{\sum(x_i-\bar x)^2}{N-1},\quad s_{\bar x}=\frac{s}{\sqrt N}\] \[r=\frac{\sum(x_i-\bar x)(y_i-\bar y)}{(N-1)\,s_xs_y}\] Per le medie: \(\cov(\bar x,\bar y)=r\,s_{\bar x}s_{\bar y}\).</div>
<div class="box def" data-s="3"><span class="tag">Densità (cap. 8)</span>\[\int f\,dx=1,\qquad\E[x]=\int x\,f\,dx\] \[\var(x)=\int x^2f\,dx-\E[x]^2\] \[F(x)=\int_{-\infty}^xf(t)\,dt,\quad F(q_\alpha)=\alpha\] Uniforme larga \(\Delta\): \(\sigma=\Delta/\sqrt{12}\). Triangolare su \([-L,L]\): \(\sigma=L/\sqrt6\).</div>
<div class="box def" data-s="4"><span class="tag">Gaussiana (cap. 9)</span>\[z=\frac{x-\mu}{\sigma},\quad F_{0,1}(-z)=1-F_{0,1}(z)\] \[F_{0,1}(z)=\tfrac12\left[1+\Erf(z/\sqrt2)\right]\] \[f(x)=\frac{N\Delta x}{\sqrt{2\pi}\,s_x}\exp\!\left[-\frac{(x-\bar x)^2}{2s_x^2}\right]\] Quartili: \(\mu\pm0.674\,\sigma\). Entro 1, 2, 3 \(\sigma\): 68.3%, 95.4%, 99.7%. \[\lambda=\frac{x-y}{\sqrt{\sigma_x^2+\sigma_y^2}}\] \(|\lambda|\le1\) ottimo, \(\le2\) buono, \(\le3\) dubbio, oltre non compatibile.</div>
<div class="box def" data-s="5"><span class="tag">Propagazione (cap. 10)</span>\[s_z^2=\left(\frac{\partial f}{\partial x}\right)^2s_{\bar x}^2+\left(\frac{\partial f}{\partial y}\right)^2s_{\bar y}^2\] \[+\;2\,\frac{\partial f}{\partial x}\frac{\partial f}{\partial y}\,r\,s_{\bar x}s_{\bar y}\] Prodotto di potenze \(z=kx^ay^b\), variabili indipendenti: \[\frac{s_z}{|z|}=\sqrt{\left(a\frac{s_x}{x}\right)^2+\left(b\frac{s_y}{y}\right)^2}\]</div>`,
      disegna(P) {
        const T = [['6 · covarianza', 'nuvola', .5, 7.1], ['7 · stime', 'stime', 5.65, 7.1], ['8 · densità', 'densita', 10.8, 7.1], ['9 · gaussiana', 'isto', 3.05, .6], ['10 · propagazione', 'vettori', 8.25, .6]];
        T.forEach(([t, m, x, y], i) => { rett(x, y, 4.7, 6.1, C.pannello, { al: P(0), pieno: .35, bordo: C.linea, r: .2 }); scritta(t.split(' · ')[0], [x + 2.35, y + 3], C.muted, { al: P(0) * (1 - P(i + 1)), ui: true, size: 34, alone: false }); carta(x, y, 4.7, 6.1, t, P(i + 1), m); });
      }
    },

/* 25 */ {
      titolo: 'In che ordine, e con quanto tempo',
      stato: () => ({ a: 10, b: 45, c: 45, d: 15, e: 10 }),
      html: String.raw`
<p data-s="0">Hai \(135\) minuti. Questa è una <b>proposta</b>, non una regola del corso: adattala a te facendo una prova intera con l’orologio.</p>
<p data-s="1"><b>Prima leggi tutto</b> (circa 10 minuti). Accanto a ogni esercizio scrivi il tipo e la ricetta. Spesso una domanda più avanti chiarisce quella prima.</p>
<p data-s="2"><b>Guarda i collegamenti.</b> Il punto 2f usa il risultato di 1d: l’esercizio 1 va prima del 2. L’esercizio 3 è indipendente e breve: va bene all’inizio per scaldarsi, o quando ti blocchi.</p>
<p data-s="3"><b>Il facoltativo solo dopo</b> aver chiuso gli obbligatori. E tieni gli ultimi minuti per rileggere: unità, cifre, numerazione.</p>
<p data-s="4">Prova la tua divisione. Se superi \(135\), la barra diventa rossa.</p>
<div class="cursori" data-s="4">
<label><span>lettura</span> <input type="range" data-st="a" min="0" max="30" step="5"><output data-out="a"></output></label>
<label><span>esercizio 1</span> <input type="range" data-st="b" min="10" max="80" step="5"><output data-out="b"></output></label>
<label><span>esercizio 2</span> <input type="range" data-st="c" min="10" max="80" step="5"><output data-out="c"></output></label>
<label><span>esercizio 3</span> <input type="range" data-st="d" min="5" max="40" step="5"><output data-out="d"></output></label>
<label><span>facoltativo</span> <input type="range" data-st="e" min="0" max="30" step="5"><output data-out="e"></output></label></div>
<div class="uscita" data-s="4"><span data-out="resto"></span></div>
<div class="box ricorda" data-s="5"><span class="tag">Se ti blocchi</span>Scrivi la formula, segna dove sei arrivato e passa oltre. Se un numero ti serve dopo e non ne sei sicuro, usa quello che hai e <b>scrivilo</b>: si vede che il metodo è giusto.</div>`,
      uscite: st => { const r = 135 - st.a - st.b - st.c - st.d - st.e; return { resto: r >= 0 ? `Restano ${r} minuti per rileggere.` : `Sei fuori di ${-r} minuti.` }; },
      disegna(P, st) {
        const g = grafico({ x: [0, 160], y: [0, 6], in: [1, 2, 14.2, 9.2] }).assi({ tx: [0, 30, 60, 90, 120, 150], ty: false, nx: 'minuti', al: P(0) });
        const R = [['lettura', st.a, C.muted, 1], ['esercizio 1', st.b, C.dato, 2], ['esercizio 2', st.c, C.dato, 2], ['esercizio 3', st.d, C.dato, 2], ['facoltativo', st.e, C.teoria, 3]], tot = somma(R.map(r => r[1])); let x = 0;
        R.push(['rileggere', Math.max(0, 135 - tot), C.stima, 3]); const pos = [];
        R.forEach(([n, d, c, k], i) => { const y = 5.12 - i; pos.push([x, x + d, y]); const w = g.X(x + d) - g.X(x); if (d > 0) { rett(g.X(x), g.Y(y), w, .95, x + d > 135 ? C.errore : c, { al: .2 * P(0) + .8 * P(k), pieno: .5, r: .1, w: 2 }); const fuori = w < 3.1, sin = x > 55; scritta(`${n}, ${d}′`, fuori && sin ? [g.X(x) - .2, g.Y(y) + .48] : fuori ? [g.X(x + d) + .2, g.Y(y) + .48] : [g.X(x) + w / 2, g.Y(y) + .48], C.ink, { al: P(k), ui: true, size: 19, align: fuori ? (sin ? 'right' : 'left') : 'center', alone: false }); } x += d; });
        g.vert(135, tot > 135 ? C.errore : C.ink, { al: P(0), y: 6.4, dash: [6, 5], testo: 'consegna: 135′', ui: true, size: 20 });
        const [p, q] = [pos[1], pos[2]]; freccia([g.X(p[1]) + .3, g.Y(p[2]) + .48], [g.X(p[1]) + .3, g.Y(q[2]) + 1.05], C.stima, { al: P(2) * (g.X(p[1]) < 13 ? 1 : 0), w: 3 }); testo('c₁ serve in 2f', [g.X(p[1]) + .3, g.Y(p[2]) + .48], C.stima, { al: P(2), ui: true, size: 19, align: 'left', dx: 12 });
      }
    },

/* 26 */ {
      titolo: 'Controlli di plausibilità',
      stato: () => ({ v: 0 }),
      html: String.raw`
<p data-s="0">Quattro controlli da dieci secondi l’uno. Trovano gli errori grossi senza rifare i conti. Con il pulsante confronti un risultato <b>plausibile</b> con uno <b>impossibile</b>.</p>
<div class="bottoni" data-s="0"><button class="btn sm" data-az="cambia">scambia plausibile / impossibile</button></div>
<div class="uscita" data-s="0"><span data-out="ora"></span></div>
<p data-s="1"><b>Media e \(s\).</b> La media sta fra il minimo e il massimo dei dati. \(s\) non può superare la larghezza dell’intervallo dei dati. Qui i dati vanno da \(334\) a \(342\): \(s=22.9\) vuol dire virgola sbagliata.</p>
<p data-s="2"><b>Gaussiana.</b> Il picco deve somigliare alla classe più alta: \(6.96\) contro \(7\). Se la curva è schiacciata sull’asse, manca \(N\Delta c\).</p>
<p data-s="3"><b>Probabilità.</b> Sta fra \(0\) e \(1\), e un percorso non può essere più probabile del suo primo ramo: \(P(F_2)\le P(T_1)=0.30\).</p>
<p data-s="4"><b>Propagazione.</b> Qualunque sia \(r\), l’incertezza sta fra la differenza e la somma dei contributi: \[|2.58-3.84|\le s_{\hat c}\le2.58+3.84\] cioè fra \(1.26\) e \(6.42\unit{m/s}\). Fuori da lì c’è un errore di conto.</p>
<div class="box ricorda" data-s="5"><span class="tag">E le unità</span>Ogni contributo \(|\partial f/\partial x|\,s_x\) deve avere le unità del risultato: \(\mathrm{m\cdot Hz=m/s}\). Se non tornano, la derivata è sbagliata.</div>`,
      uscite: st => ({ ora: st.v ? 'Sulla scena: valori impossibili.' : 'Sulla scena: valori plausibili.' }), azioni: { cambia: st => { st.v = 1 - st.v; } },
      disegna(P, st) {
        const no = st.v === 1, col = no ? C.errore : C.stima, Q = [[.5, 7.2], [8.1, 7.2], [.5, .6], [8.1, .6]], t = ['media e s', 'picco', 'probabilità', 'incertezza di c'];
        Q.forEach(([x, y], i) => { rett(x, y, 7.4, 6.2, C.pannello, { al: P(0), pieno: .3 + .5 * P(i + 1), bordo: C.linea, r: .2 }); scritta(t[i], [x + .35, y + 5.6], P(i + 1) > .5 ? C.ink : C.muted, { al: P(0), ui: true, size: 20, align: 'left', alone: false }); });
        { const a = P(1), g = grafico({ x: [312, 364], y: [0, 1], in: [.9, 8.6, 6.6, 3.4] }).assi({ tx: [320, 338, 356], ty: false, al: a }), s = no ? 22.9 : SV; let k = 0; V.forEach((v, j) => { for (let i = 0; i < NV[j]; i++) punto(g.p(v, .09 + .075 * i), C.dato, { al: a, r: 3.4, anello: false, k: k++ }); }); freccia(g.p(VM - s, .74), g.p(VM + s, .74), col, { al: a, doppia: true, w: 3 }); testo('± ' + num(s, 1), g.p(VM, .74), col, { al: a, ui: true, size: 21, dy: -15 }); }
        { const a = P(2), g = grafico({ x: [331, 345], y: [0, 9], in: [8.7, 8.4, 6.2, 3.9] }); g.oriz(0, C.muted, { al: a, w: 1.3 }); g.isto(V, NV, 2, C.dato, { al: a }); g.curva(x => (no ? 1 : 40) * pdfN(x, VM, SV), col, { al: a, w: 3.2 }); testo(no ? 'picco 0.17' : 'picco 6.96', g.p(342, 6), col, { al: a, ui: true, size: 21 }); }
        { const a = P(3), g = grafico({ x: [0, 1], y: [0, 1], in: [1.2, 2.2, 6, 3] }).assi({ tx: [[0, '0'], [.3, '0.3'], [1, '1']], ty: false, al: a }), v = no ? PF1 : PF2; rett(g.X(0), g.Y(.12), g.X(.3) - g.X(0), 1, C.dato, { al: a, pieno: .3 }); testo('P(T₁) = 0.30', g.p(.3, .29), C.dato, { al: a, ui: true, size: 19, align: 'left', dx: 8 }); rett(g.X(0), g.Y(.56), g.X(v) - g.X(0), 1, col, { al: a, pieno: .55 }); testo('P(F₂) = ' + (no ? '0.665' : '0.1995'), g.p(v, .73), col, { al: a, ui: true, size: 19, align: 'left', dx: 8 }); }
        { const a = P(4), g = grafico({ x: [0, 10], y: [0, 1], in: [8.6, 2.2, 6.4, 3] }).assi({ tx: [[CB - CA, '1.26'], [CA + CB, '6.42']], ty: false, al: a }), v = no ? 9.1 : sR(0); rett(g.X(CB - CA), g.Y(0), g.X(CA + CB) - g.X(CB - CA), 1.7, C.teoria, { al: a, pieno: .28 }); scritta('possibile', [g.X(CB - CA), g.Y(0) + 2.05], C.teoria, { al: a, ui: true, size: 19, align: 'left' }); g.vert(v, col, { al: a, y: .78, w: 3.4 }); testo(num(v, 1), g.p(v, .78), col, { al: a, ui: true, size: 22, dy: -15 }); }
      }
    },

/* 27 */ {
      titolo: 'Simulazione finale: cinque domande',
      html: String.raw`
<p data-s="0">Tutto il programma, senza guardare il formulario. Rispondi, poi vai avanti per la spiegazione.</p>
<div class="domanda" data-s="0"><p><b>1.</b> Otto misure di tensione. La calcolatrice dà media \(24.638\) e incertezza della media \(0.0437\), in volt. Che cosa scrivi?</p>
<button data-r="no">\((24.638\pm0.044)\) V</button><button data-r="si">\((24.64\pm0.04)\) V</button><button data-r="no">\((24.6\pm0.04)\) V</button></div>
<p data-s="1">Una cifra sull’incertezza, \(0.04\); il valore alla stessa posizione, i centesimi: <b>24.64</b>. Con otto misure la seconda cifra dell’incertezza non ha significato.</p>
<div class="domanda" data-s="1"><p><b>2.</b> Torniamo ai due filtri. Vedi un fotone fluorescente ma non sai da quale filtro viene. Con che probabilità viene dal filtro 2?</p>
<button data-r="no">circa 20%</button><button data-r="si">circa 23%</button><button data-r="no">50%</button></div>
<p data-s="2">È Bayes: fra i <b>soli</b> fotoni fluorescenti, la parte del filtro 2 è \[\frac{0.1995}{0.665+0.1995}=0.231\] Il \(20\%\) è riferito a tutti i fotoni incidenti, non a quelli che hai visto.</p>
<div class="domanda" data-s="2"><p><b>3.</b> \(f(x)=kx\) fra \(0\) e \(3\), zero fuori. Quanto vale \(P(x<1.5)\)?</p>
<button data-r="no">1/2</button><button data-r="no">2/9</button><button data-r="si">1/4</button></div>
<p data-s="3">Normalizzo: \(k\cdot9/2=1\), quindi \(k=2/9\). La cumulativa è \(F(x)=x^2/9\) e \(F(1.5)=2.25/9=\) <b>1/4</b>. Metà intervallo non vuol dire metà probabilità: la densità cresce.</p>
<div class="domanda" data-s="3"><p><b>4.</b> \(d=x-y\), con \(\sigma_x=3\unit{mm}\), \(\sigma_y=4\unit{mm}\) e correlazione \(r=+1\). Quanto vale \(\sigma_d\)?</p>
<button data-r="no">5 mm</button><button data-r="no">7 mm</button><button data-r="si">1 mm</button></div>
<p data-s="4">Le derivate hanno segno opposto, \(+1\) e \(-1\): \[\sigma_d^2=9+16-2\cdot3\cdot4=1\] \(\sigma_d=\) <b>1 mm</b>. Gli errori vanno insieme e nella differenza si cancellano quasi del tutto. \(5\) è il caso indipendente, \(7\) il caso \(r=-1\).</p>
<div class="domanda" data-s="4"><p><b>5.</b> Da \(25\) misure gaussiane: media \(50.0\unit{mm}\), \(s=2.0\unit{mm}\). Faccio <b>una</b> misura nuova. Con che probabilità dista più di \(4\unit{mm}\) da \(50\)?</p>
<button data-r="si">circa 5%</button><button data-r="no">praticamente zero</button><button data-r="no">circa 32%</button></div>
<p data-s="5">Una singola misura ha larghezza \(s\), non \(s/\sqrt{25}=0.4\). Quindi \(4\unit{mm}\) sono \(2\sigma\): \(2\,[1-F_{0,1}(2)]=2\,(1-0.9772)=\) <b>4.6%</b>. “Praticamente zero” sarebbe la risposta per la <b>media</b> di altre 25 misure.</p>
<div class="box ricorda" data-s="6"><span class="tag">In tre righe</span>Riconosci il tipo e segui la ricetta: stima, incertezza, confronto, frase. Chiediti sempre quale incertezza serve: \(s\) per una misura, \(s/\sqrt N\) per la media. Formula, numeri, unità, controllo: poi passa alla domanda dopo.</div>`,
      disegna(P) {
        const f = k => P(k) * (1 - P(k + 1)), a1 = P(0) * (1 - P(2));
        if (a1 > .004) { const g = grafico({ x: [24.55, 24.73], y: [0, 4], in: [1.2, 3, 13.6, 8] }).assi({ tx: [24.56, 24.6, 24.64, 24.68, 24.72], ty: false, nx: 'tensione  [V]', al: a1 }); g.errore(24.638, 2.9, .0437, 0, C.dato, { al: a1 }); testo('24.638 ± 0.0437', g.p(24.638, 2.9), C.dato, { al: a1, ui: true, size: 22, dy: -24 }); g.errore(24.64, 1.4, .04, 0, C.stima, { al: a1 * P(1) }); testo(P(1) > .5 ? '24.64 ± 0.04' : 'e in bella copia?', g.p(24.64, 1.4), P(1) > .5 ? C.stima : C.muted, { al: a1, ui: true, size: 24, dy: -24 }); }
        const a2 = f(2); if (a2 > .004) { const x = 1.2, w = 13.6, u = PF1 * w, v = PF2 * w; rett(x, 8.2, u, 2, C.dato, { al: a2, pieno: .45 }); rett(x + u, 8.2, v, 2, C.stima, { al: a2, pieno: .65 }); rett(x + u + v, 8.2, w - u - v, 2, C.muted, { al: a2, pieno: .12 }); testo('F₁: 0.665', [x + u / 2, 9.2], C.ink, { al: a2, ui: true, size: 23 }); testo('F₂: 0.1995', [x + u + v / 2, 9.2], C.ink, { al: a2, ui: true, size: 21 }); testo('non fluorescenti', [x + w, 10.75], C.muted, { al: a2, ui: true, size: 18, align: 'right' }); scritta('tutti i fotoni', [x, 11.3], C.muted, { al: a2, ui: true, size: 20, align: 'left' });
          const z = w * PF2 / (PF1 + PF2); seg([x, 8.1], [x, 5.6], C.muted, { al: a2, dash: [4, 5], w: 1.4 }); seg([x + u + v, 8.1], [x + w, 5.6], C.muted, { al: a2, dash: [4, 5], w: 1.4 }); rett(x, 3.5, w - z, 2, C.dato, { al: a2, pieno: .45 }); rett(x + w - z, 3.5, z, 2, C.stima, { al: a2, pieno: .65 }); testo('76.9%', [x + (w - z) / 2, 4.5], C.ink, { al: a2, ui: true, size: 23 }); testo('23.1%', [x + w - z / 2, 4.5], C.ink, { al: a2, ui: true, size: 26 }); scritta('solo i fluorescenti', [x, 2.7], C.muted, { al: a2, ui: true, size: 20, align: 'left' }); }
        const a3 = f(3); if (a3 > .004) { const g = grafico({ x: [-.3, 3.4], y: [0, .75], in: [1.8, 2, 13, 9.6] }).assi({ tx: [0, 1.5, 3], ty: [0, .2, .4, .6], nx: 'x', ny: 'densità f(x)', al: a3 }), h = x => 2 * x / 9; g.area(h, 0, 1.5, C.stima, { al: a3, pieno: .55 }); g.area(h, 1.5, 3, C.dato, { al: a3, pieno: .25 }); g.curva(h, C.teoria, { al: a3, da: 0, a: 3, w: 3.2 }); testo('1/4', g.p(1.08, .085), C.ink, { al: a3, size: 27 }); testo('3/4', g.p(2.4, .22), C.ink, { al: a3, size: 30 }); }
        const a4 = f(4); if (a4 > .004) { const k = 1.5, x = 3.2, s = (y, r, t, b) => { freccia([x, y], [x + 4 * k, y], C.due, { al: a4, w: 4 }); testo('4', [x + 2 * k, y], C.due, { al: a4, ui: true, size: 21, dy: -16 }); b(y); scritta(t, [x, y + 1.35], C.ink, { al: a4, ui: true, size: 20, align: 'left' }); };
          s(10.6, 1, 'r = +1: si tolgono', y => { freccia([x + 4 * k, y - .55], [x + k, y - .55], C.dato, { al: a4, w: 4 }); testo('3', [x + 3 * k, y - .55], C.dato, { al: a4, ui: true, size: 21, dy: 17 }); freccia([x, y - 1.5], [x + k, y - 1.5], C.stima, { al: a4, w: 5 }); testo('1 mm', [x + k, y - 1.5], C.stima, { al: a4, ui: true, size: 26, align: 'left', dx: 12 }); });
          s(3.6, -1, 'r = −1: si sommano', y => { freccia([x + 4 * k, y], [x + 7 * k, y], C.dato, { al: a4, w: 4 }); testo('3', [x + 5.5 * k, y], C.dato, { al: a4, ui: true, size: 21, dy: -16 }); freccia([x, y - .8], [x + 7 * k, y - .8], C.errore, { al: a4, w: 4 }); testo('7 mm', [x + 3.5 * k, y - .8], C.errore, { al: a4, ui: true, size: 23, dy: 19 }); }); }
        const a5 = P(5); if (a5 > .004) { const g = grafico({ x: [42.5, 57.5], y: [0, 1.08], in: [1.3, 2, 13.4, 9.8] }).assi({ tx: [44, 46, 48, 50, 52, 54, 56], ty: false, nx: 'x  [mm]', al: a5 }), h = x => pdfN(x, 50, 2); g.area(h, 42.5, 46, C.errore, { al: a5, pieno: .65 }); g.area(h, 54, 57.5, C.errore, { al: a5, pieno: .65 }); g.curva(h, C.dato, { al: a5, w: 3.2 }); g.curva(x => pdfN(x, 50, .4), C.stima, { al: a5, w: 2.4, n: 500 }); testo('una misura: s = 2', g.p(51.9, .13), C.dato, { al: a5, ui: true, size: 20, align: 'left', dx: 14 }); testo('media di 25: 0.4', g.p(50.45, .6), C.stima, { al: a5, ui: true, size: 20, align: 'left', dx: 12 }); testo('2.3%', g.p(45, .07), C.ink, { al: a5, ui: true, size: 21 }); testo('2.3%', g.p(55, .07), C.ink, { al: a5, ui: true, size: 21 }); }
      }
    }
    ]
  });
}
