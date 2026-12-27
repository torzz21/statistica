/* Episodio 1 · Che cosa vuol dire misurare (capitoli 0 e 1 del riassunto) */
{
  const { C, clamp, ease, mix, sp, num, media, devst, pdfN, caso, seg, spezzata, poligono, rett, punto, cerchio, freccia, graffa, testo, scritta, didascalia, formula, grafico, tabella } = M;
  /* etichetta con il carattere dell'interfaccia */
  const ui = (s, p, col, o = {}) => testo(s, p, col, { ui: true, ...o });

  /* misure che cadono su un asse e si impilano: posizioni calcolate una volta sola */
  const pila = (xs, q) => { const c = {}; return xs.map(x => { const j = Math.round(x / q); c[j] = (c[j] || 0) + 1; return [j * q, c[j] - 1]; }); };
  /* fr 0..1: quante sono già arrivate; y0 = quota della prima, dy = distanza fra due impilate */
  const cade = (g, pos, fr, y0, dy, col, o = {}) => { const w = o.scia || 4, k = fr * (pos.length + w); pos.forEach(([x, h], i) => { const u = clamp((k - i) / w); if (u <= 0) return; punto([g.X(x), mix(y0 + dy * h + (o.alto || 3), y0 + dy * h, ease(u))], col, { r: o.r || 5, al: (o.al ?? 1) * Math.min(1, u * 3) }); }); };

  /* dati veri del cubo di Rubik, in mm */
  const COR = Array(8).fill(56), CAL = [56.25, 56.20, 56.25, 56.00, 56.15, 56.20, 56.05, 55.95];
  const MIC = [56.06, 56.04, 56.04, 56.06, 56.06, 56.06, 56.06, 56.03, 56.02, 56.01, 56.04, 56.05, 56.05];
  const mC = media(CAL), sC = devst(CAL), mM = media(MIC), sM = devst(MIC);

  /* misure simulate */
  const r7 = caso(1187), NUV = Array.from({ length: 130 }, () => clamp(r7.gauss(50, .5), 48.6, 51.4)), sN = devst(NUV);
  const r8 = caso(21), ERR = Array.from({ length: 91 }, () => [r8.gauss(0, .3), r8.gauss(0, .22), r8.gauss(0, .26)]); ERR[0] = [.55, -.3, .4];
  const ZZ = [5, 6, 7, 8, 9, 10].map(k => { const r = caso(k); return Array.from({ length: 300 }, () => clamp(r.gauss(), -2.6, 2.6)); });
  const r13 = caso(33), S13 = Array.from({ length: 14 }, () => Math.round(r13.gauss(50.8, .42) * 100) / 100), M13 = media(S13);
  const r14 = caso(3), COLPI = Array.from({ length: 24 }, () => [clamp(r14.gauss(), -2.1, 2.1), clamp(r14.gauss(), -2.1, 2.1)]);
  { const a = media(COLPI.map(c => c[0])), b = media(COLPI.map(c => c[1])); COLPI.forEach(c => { c[0] -= a; c[1] -= b; }); }
  const r11 = caso(8), PAR = Array.from({ length: 20 }, () => r11.gauss(0, .26));
  const r23 = caso(14), TANTE = Array.from({ length: 200 }, () => clamp(r23.gauss(56.13, .12), 55.76, 56.49));

  /* arrotonda valore v e incertezza u tenendo c cifre significative su u */
  const arrot = (v, u, c) => { let e = Math.floor(Math.log10(u) + 1e-9), d = c - 1 - e, w = +u.toFixed(Math.max(0, d)); const e2 = Math.floor(Math.log10(w) + 1e-9); if (e2 > e) { d = c - 1 - e2; w = +u.toFixed(Math.max(0, d)); } d = Math.max(0, d); return { d, u: w.toFixed(d), v: v.toFixed(d) }; };

  /* geometrie usate sia dal disegno sia dalle maniglie */
  const gScala = () => grafico({ x: [0, 12], y: [0, 12], in: [1.9, 2, 12.6, 10] });
  const lettura = (x, r) => x < 2 - 1e-9 || x > 10 + 1e-9 ? null : 2 + Math.round((x - 2) / r) * r;
  const cal = x => .42 * x + .0008 * x * x, calInv = y => (-.42 + Math.sqrt(.42 * .42 + 4 * .0008 * y)) / (2 * .0008);
  const gCal = () => grafico({ x: [0, 105], y: [0, 55], in: [1.8, 1.9, 13.2, 9.8] });
  const CB = [8, 6.7], DIRB = [.8, .6];

  LEZIONE({
    id: 'ep01', slides: [

/* 1 */ {
      titolo: 'Un numero da solo non basta',
      dur: { 2: 2.4 },
      html: String.raw`
<p class="lead" data-s="0">Con un pendolo misuri l’accelerazione di gravità e trovi \(\dato{g=9.83\unit{m/s^2}}\). Il valore standard di riferimento è \(\teoria{g_\mathrm{n}=9.80665\unit{m/s^2}}\). Hai trovato un valore <b>più grande</b>?</p>
<p data-s="0">Non si può dire: non sai di quanto può “tremare” la tua misura.</p>
<p data-s="1">Metti che sia \(\dato{9.83\pm0.55\unit{m/s^2}}\). La differenza dal riferimento è \(0.023\): si perde nel tremolio, che è più di venti volte più grande. La risposta è <b>no</b>.</p>
<p data-s="2">Con uno strumento migliore trovi \(\dato{9.83\pm0.01\unit{m/s^2}}\). Il numero è <b>lo stesso</b>, ma ora la differenza vale \(2.3\) volte l’incertezza. Adesso l’affermazione “è più grande” ha un fondamento.</p>
<div class="box ricorda" data-s="3"><span class="tag">L’idea di tutto il corso</span>Incertezza ⇔ probabilità ⇔ livello di confidenza. L’incertezza dice quanto trema una misura; la probabilità dice quanto fidarsi di un’affermazione. Quanto pesa davvero un \(2.3\) lo calcolerai nell’episodio 8.</div>
<div data-s="4"><p>Alla fine di questo episodio saprai:</p><ul><li>distinguere <b>errore</b> e <b>incertezza</b>, errore <b>casuale</b> e <b>sistematico</b>;</li><li>dire che cosa migliora ripetendo la misura e che cosa no;</li><li><b>scrivere un risultato</b> senza perdere punti al parziale.</li></ul></div>`,
      disegna(P) {
        const p1 = P(1), p2 = P(2), a = mix(9.1, 9.785, p2), b = mix(10.5, 9.855, p2), g = grafico({ x: [a, b], y: [0, 1], in: [1.4, 2.4, 13.2, 9] });
        const u = p2 > 0 ? mix(.55, .01, p2) : .55 * p1, T = p2 > .5 ? [9.79, 9.80, 9.81, 9.82, 9.83, 9.84, 9.85] : [9.2, 9.4, 9.6, 9.8, 10, 10.2, 10.4];
        g.assi({ tx: T.filter(x => x >= a && x <= b), ty: false, dx: p2 > .5 ? 2 : 1, nx: 'accelerazione di gravità   [m/s²]', al: P(0) });
        const x0 = Math.max(a, 9.83 - u), x1 = Math.min(b, 9.83 + u);
        rett(g.X(x0), g.Y(0), g.X(x1) - g.X(x0), g.Y(.62) - g.Y(0), C.dato, { al: p1, pieno: .16, bordo: false });
        g.vert(9.80665, C.teoria, { al: P(0), y: .95, w: 3 }); ui('riferimento 9.80665', g.p(9.80665, .95), C.teoria, { al: P(0), dy: -15, size: 21, align: p2 > .5 ? 'center' : 'right', dx: p2 > .5 ? 0 : 20 });
        if (u > .003) seg([g.X(x0), g.Y(.62)], [g.X(x1), g.Y(.62)], C.dato, { al: P(0), w: 3 }); if (p1 > .1) for (const q of [x0, x1]) seg([g.X(q), g.Y(.62) - .2], [g.X(q), g.Y(.62) + .2], C.dato, { w: 3, al: p1 });
        punto(g.p(9.83, .62), C.dato, { al: P(0), r: 8 });
        ui(p2 > .5 ? '9.83 ± 0.01' : p1 > .5 ? '9.83 ± 0.55' : '9.83 ± ?', g.p(9.83, .62), C.dato, { al: P(0), dy: -24, dx: p2 > .5 ? 0 : 66, size: 24 });
        freccia(g.p(9.80665, .3), g.p(9.83, .3), C.errore, { al: p2, doppia: true, w: 2.4 }); ui('0.023', g.p(9.8183, .3), C.ink, { al: p2, dy: 18, size: 21 });
        didascalia(['È più grande del riferimento?', p2 > .5 ? 'la differenza è 2.3 volte l’incertezza' : p1 > .5 ? 'no: la differenza si perde nell’incertezza' : 'senza incertezza non si può dire'], P(0));
      }
    },

/* 2 */ {
      titolo: 'Misurare è confrontare con un’unità',
      dur: { 1: 2.4, 2: 2 },
      html: String.raw`
<p data-s="0">Devo misurare il lato di un cubo di Rubik. Che cosa faccio, in pratica? Lo <b>confronto</b> con qualcosa della stessa specie, scelto da tutti come riferimento: l’<b>unità di misura</b>.</p>
<p data-s="1">Appoggio l’unità tante volte quante ci sta: \(5.6\) volte il centimetro. La <b>misura</b> è questo rapporto: \[\text{misura}=\frac{\text{grandezza}}{\text{unità}}\]</p>
<p data-s="2">Se cambio unità, il numero cambia (\(2.20\) pollici) ma <b>il cubo è sempre quello</b>. Un numero senza unità non vuol dire niente. Per intendersi si usano le sette unità del Sistema Internazionale: metro, chilogrammo, secondo, ampere, kelvin, mole, candela.</p>
<div class="box def" data-s="3"><span class="tag">Le parole giuste</span><b>Grandezza</b>: proprietà esprimibile con un numero e un riferimento (un’unità, una procedura o un materiale, come nella scala di durezza di Mohs).<br><b>Misurando</b>: l’oggetto specifico della misura, qui il lato di <i>questo</i> cubo.<br><b>Misurazione</b>: il processo sperimentale che porta al valore.</div>
<div class="box def" data-s="4"><span class="tag">Il risultato ha tre pezzi</span>Valore, incertezza, unità. Ogni misura è una stima: senza incertezza il risultato non è completo.</div>`,
      disegna(P) {
        const x0 = 1.4, k = .22, L = 56 * k, a = P(0);
        rett(x0, 10.2, L, 1.5, C.teoria, { al: a, pieno: .28, r: .08, w: 2.4 }); ui('lato del cubo', [x0 + L / 2, 10.95], C.ink, { al: a, size: 22 });
        ui('misurando', [x0 + L / 2, 11.7], C.teoria, { al: P(3), dy: -22, size: 22 });
        for (const q of [0, L]) seg([x0 + q, 10.1], [x0 + q, 4.7], C.muted, { al: a * .5, w: 1.3, dash: [4, 6] });
        const riga = (y, un, tot, pr, col, nome, valore) => { const w = un * k, f = pr * tot; for (let i = 0; i < tot; i++) { const u = clamp(f - i, 0, Math.min(1, tot - i)); if (u > .01) { rett(x0 + i * w, y, w * u, .95, col, { pieno: .3, w: 1.6, r: .05 }); if (u > .95 || (pr > .99 && u > .15)) ui(i + 1 <= tot ? i + 1 : '+' + num(tot - i, 1), [x0 + (i + u / 2) * w, y + .47], C.ink, { size: 20 }); } } ui(nome, [x0, y - .5], C.muted, { al: Math.min(1, pr * 4), align: 'left', size: 20 }); ui(valore, [x0 + L, y - .5], col, { al: sp(pr, .85, 1), align: 'right', size: 24 }); };
        riga(8, 10, 5.6, P.lin(1), C.dato, 'unità: centimetro', '5.6 cm'); riga(5.4, 25.4, 56 / 25.4, P.lin(2), C.due, 'unità: pollice', '2.20 pollici');
        formula(String.raw`\underbrace{\vphantom{0}56.00}_{\text{valore}}\;\pm\;\underbrace{\vphantom{0}0.25}_{\text{incertezza}}\;\underbrace{\vphantom{0}\mathrm{mm}}_{\text{unità}}`, [8, 2.4], { al: P(4), size: 34, col: C.stima });
      }
    },

/* 3 */ {
      titolo: 'Metodo e procedura',
      dur: { 1: 2.4, 2: 2.4 },
      html: String.raw`
<p data-s="0">Voglio sapere da che altezza \(h\) cade una pallina. Prima strada: appoggio una riga verticale e leggo \(h=1.00\unit{m}\). È un metodo <b>diretto</b>: confronto con l’unità.</p>
<p data-s="1">Seconda strada: la lascio cadere e misuro il <b>tempo</b>, \(\dato{t_c=0.452\unit{s}}\). Poi uso una legge fisica: \[h=\tfrac12\,g\,t_c^2=\tfrac12\cdot9.80665\cdot0.452^2=1.00\unit{m}\] È un metodo <b>indiretto</b>: misuro una cosa e ne calcolo un’altra. (L’impatto avviene a \(v_c=\sqrt{2gh}=4.43\unit{m/s}\).)</p>
<div class="box def" data-s="2"><span class="tag">Metodo e procedura</span><b>Metodo</b>: l’organizzazione logica della misura, descritta in generale.<br><b>Procedura</b>: la descrizione dettagliata, passo per passo, compresi i calcoli.</div>
<p data-s="3">Un altro esempio, la temperatura corporea. Metodo: termometro elettronico a contatto. Procedura: accendilo, mettilo sotto l’ascella, tieni il braccio aderente, aspetta il segnale, leggi.</p>
<div class="box spiega" data-s="3"><span class="tag">A che cosa serve</span>Con la procedura in mano, un’altra persona deve poter <b>replicare</b> la tua misura. È quello che si scrive in una relazione di laboratorio.</div>`,
      disegna(P) {
        const a = P(0), y0 = 1.8, H = 9.4, x = 4.6, tc = Math.sqrt(2 / 9.80665), f = P.lin(1), yb = u => y0 + H * (1 - u * u);
        seg([2, y0], [7.6, y0], C.muted, { al: a, w: 2.4 }); rett(2, y0, .8, H, C.teoria, { al: a, pieno: .18, w: 1.6 });
        for (let i = 0; i <= 20; i++) seg([2, y0 + H * i / 20], [2 + (i % 2 ? .22 : .42), y0 + H * i / 20], C.teoria, { al: a, w: 1.4 });
        for (const q of [0, .5, 1]) scritta(num(q, 1) + ' m', [1.85, y0 + H * q], C.muted, { ui: true, size: 18, align: 'right', al: a });
        freccia([3.4, y0], [3.4, y0 + H], C.ink, { al: a, doppia: true, w: 2 }); testo('h', [3.4, y0 + H * .52], C.ink, { al: a, dx: 14, size: 26 });
        for (let i = 0; i < 6; i++) if (f > i / 6) cerchio([x, yb(i / 6)], .28, C.dato, { al: .35, w: 1.4 });
        cerchio([x, yb(f)], .28, C.dato, { al: a, pieno: .8 });
        /* cronometro */
        rett(9.6, 10.2, 4.6, 1.9, C.dato, { al: P(1), pieno: .1, r: .25, w: 2 }); ui(num(tc * f, 3) + ' s', [11.9, 11.15], C.ink, { al: P(1), size: 36, ferma: true }); 
        formula(String.raw`h=\tfrac12\,g\,t_c^2`, [11.9, 8.9], { al: P(1), size: 30 });
        /* procedura, un punto alla volta */
        const pr = ['porta la pallina a 1 m', 'lasciala cadere da ferma', 'leggi il cronometro', 'calcola h con la formula'], anc = [[x + .6, y0 + H], [x + .6, yb(.62)], [14.2, 12.1], [14.9, 8.9]];
        ui('procedura', [8.6, 7.2], C.stima, { al: P(2), align: 'left', size: 22 });
        pr.forEach((t, i) => { const q = sp(P.lin(2), i * .22, i * .22 + .3); for (const c of [anc[i], [8.95, 6.1 - i * 1.15]]) { cerchio(c, .32, C.stima, { al: q, pieno: .3, w: 1.6 }); scritta(i + 1, c, C.ink, { ui: true, size: 19, al: q, alone: false }); } ui(t, [9.6, 6.1 - i * 1.15], C.ink, { al: q, align: 'left', size: 21 }); });
      }
    },

/* 4 */ {
      titolo: 'Dentro uno strumento',
      stato: () => ({ T: 20 }),
      html: String.raw`
<p data-s="0">Uno strumento non “vede” la temperatura: vede qualcosa che <b>cambia</b> con la temperatura. Muovi il cursore e guarda la colonna di mercurio.</p>
<div class="cursori" data-s="0"><label><span>temperatura</span> <input type="range" data-st="T" min="0" max="50" step="0.5"><output data-out="T"></output></label></div>
<p data-s="1"><b>Sonda o sensore</b>: l’elemento che varia insieme alla grandezza da misurare. Qui è il mercurio, che si dilata.</p>
<p data-s="2"><b>Trasduttore</b>: traduce quella variazione in un’altra grandezza, con una relazione precisa fra ingresso e uscita. Qui “caldo” diventa <b>altezza della colonna</b>.</p>
<p data-s="3"><b>Indicatore</b>: l’elemento che presenta il risultato. Qui è la scala graduata; altrove è un display, un grafico, una foto.</p>
<div class="box spiega" data-s="4"><span class="tag">Stessa struttura, altro strumento</span>Nel termometro elettronico il sensore cambia una grandezza elettrica, il trasduttore la converte in un numero, l’indicatore è il display. Gli errori possono nascere in <b>ognuno</b> dei tre pezzi.</div>`,
      uscite: st => ({ T: num(st.T, 1) + ' °C' }),
      disegna(P, st) {
        const a = P(0), x = 3.6, y = t => 3.8 + t / 50 * 8, h = y(st.T);
        rett(x - .34, 2.4, .68, 10.4, C.ink, { al: a, pieno: .05, r: .34, w: 1.8 }); cerchio([x, 2.3], .95, C.ink, { al: a, pieno: .05, w: 1.8 });
        rett(x - .15, 2.4, .3, h - 2.4, C.errore, { al: a, pieno: .95, bordo: false }); cerchio([x, 2.3], .74, C.errore, { al: a, pieno: .95, bordo: false });
        for (let t = 0; t <= 50; t += 2) seg([x + .34, y(t)], [x + (t % 10 ? .6 : .85), y(t)], C.muted, { al: a, w: 1.4 });
        for (let t = 0; t <= 50; t += 10) scritta(t, [x + 1.05, y(t)], C.ink, { ui: true, size: 19, al: a, align: 'left' });
        scritta('°C', [x + 1.05, y(50) + .75], C.muted, { ui: true, size: 18, al: a, align: 'left' });
        cerchio([x, 2.3], 1.2, C.dato, { al: P(1), w: 3 }); ui('sensore', [x - 1.35, 2.3], C.dato, { al: P(1), align: 'right', size: 22 });
        freccia([x - .75, y(0)], [x - .75, h], C.stima, { al: P(2), w: 3 }); ui('altezza', [x - 1.05, (y(0) + Math.max(h, y(8))) / 2], C.stima, { al: P(2), align: 'right', size: 22 });
        rett(x + .3, y(0) - .35, 1.75, y(50) - y(0) + .7, C.teoria, { al: P(3), pieno: .06, r: .12, w: 2.4 }); ui('scala', [x + 2.2, y(25)], C.teoria, { al: P(3), align: 'left', size: 22 });
        /* la stessa catena, in generale */
        const B = [[10.6, C.dato, 'sensore', 'cambia con la grandezza'], [7.1, C.stima, 'trasduttore', 'traduce in altra grandezza'], [3.6, C.teoria, 'indicatore', 'mostra il risultato']];
        B.forEach(([yb, c, t, s], i) => { rett(8.2, yb, 6.9, 2, c, { al: P(i + 1), pieno: .12, r: .2, w: 2 }); ui(t, [11.65, yb + 1.35], c, { al: P(i + 1), size: 25 }); if (i < 2) freccia([11.65, yb - .1], [11.65, yb - 1.4], C.muted, { al: P(i + 2), w: 2.4 }); ui(s, [11.65, yb + .6], C.ink, { al: P(i + 1), size: 20 }); });
        freccia([11.65, 3.5], [11.65, 2.55], C.muted, { al: P(4), w: 2.4 }); rett(9.8, .75, 3.7, 1.65, C.ink, { al: P(4), pieno: .06, r: .2, w: 2 }); ui(num(st.T, 1) + ' °C', [11.65, 1.57], C.ink, { al: P(4), size: 32, ferma: true });
      }
    },

/* 5 */ {
      titolo: 'Soglia, portata, risoluzione',
      stato: () => ({ x: 6.3, r: 1 }),
      html: String.raw`
<p data-s="0">Il valore vero può essere qualsiasi numero; l’indicatore no: va <b>a scatti</b>. Trascina il punto ocra lungo l’asse e guarda la lettura.</p>
<div class="uscita" data-s="0">valore vero: <span data-out="vero" class="c-teoria"></span><br>lettura: <b data-out="let" class="c-dato"></b></div>
<p data-s="1"><b>Soglia</b>: il valore minimo della scala, qui \(2\). <b>Portata</b>: il valore massimo, qui \(10\). Fuori da lì lo strumento non misura.</p>
<p data-s="2"><b>Intervallo d’uso</b>: tutti i valori fra soglia e portata.</p>
<p data-s="3"><b>Risoluzione</b>: la più piccola variazione che produce un cambiamento percettibile dell’indicatore. È la larghezza del gradino. Cambiala:</p>
<div class="cursori" data-s="3"><label><span>risoluzione</span> <input type="range" data-st="r" min="0.5" max="2" step="0.5" list="ris"><output data-out="r"></output></label></div>
<div class="box att" data-s="4"><span class="tag">Attenzione</span>Risoluzione e distanza fra due tacche non sono sempre uguali: su un righello puoi apprezzare anche mezza divisione. Quindi la risoluzione può dipendere da chi misura e da come, non solo dallo strumento.</div>`,
      cambia: st => { if (st.r === 1.5) st.r = 1; },
      uscite: st => { const l = lettura(st.x, st.r); return { vero: num(st.x, 2), let: l == null ? 'fuori scala' : num(l, 1), r: num(st.r, 1) }; },
      maniglie: (P, st) => { const g = gScala(); return [{ p: g.p(st.x, 0), col: C.teoria, muovi: w => { st.x = clamp(Math.round(g.inv(w)[0] * 20) / 20, .5, 11.5); } }]; },
      disegna(P, st) {
        const a = P(0), g = gScala().assi({ tx: [0, 2, 4, 6, 8, 10, 12], ty: [2, 4, 6, 8, 10], nx: 'valore vero', ny: 'lettura dello strumento', al: a }), r = st.r;
        rett(g.X(2), g.Y(0), g.X(10) - g.X(2), g.Y(11) - g.Y(0), C.stima, { al: P(2), pieno: .08, bordo: false });
        seg(g.p(0, 0), g.p(11.6, 11.6), C.muted, { al: a * .5, dash: [6, 7], w: 1.6 });
        for (let l = 2, prima = null; l <= 10 + 1e-9; l += r) { const x0 = Math.max(2, l - r / 2), x1 = Math.min(10, l + r / 2); seg(g.p(x0, l), g.p(x1, l), C.dato, { al: a, w: 4 }); if (prima != null) seg(g.p(x0, prima), g.p(x0, l), C.dato, { al: a * .4, w: 1.4, dash: [3, 5] }); prima = l; }
        g.vert(2, C.ink, { al: P(1), y: 8.2, dash: [5, 5] }); ui('soglia', g.p(2, 8.2), C.ink, { al: P(1), dy: -14, size: 22 }); g.vert(10, C.ink, { al: P(1), y: 11, dash: [5, 5] }); ui('portata', g.p(10, 11), C.ink, { al: P(1), dy: -14, size: 22 });
        freccia(g.p(2, 1), g.p(10, 1), C.stima, { al: P(2), doppia: true, w: 2.4 }); ui('intervallo d’uso', g.p(7.6, 1), C.stima, { al: P(2), dy: -16, size: 21 });
        const l = lettura(st.x, r);
        if (l != null) { seg(g.p(st.x, 0), g.p(st.x, l), C.teoria, { al: a, w: 2 }); freccia(g.p(st.x, l), g.p(0, l), C.dato, { al: a, w: 2 }); punto(g.p(st.x, l), C.dato, { al: a, r: 7 }); ui(num(l, 1), g.p(0, l), C.dato, { al: a, align: 'left', dx: 22, dy: -17, size: 25 }); }
        else { seg(g.p(st.x, 0), g.p(st.x, 3), C.errore, { al: a, w: 2 }); ui('fuori scala', g.p(st.x, 3), C.errore, { al: a, dy: -14, size: 22 }); }
        const c = r > 1.4 ? 4 : 3, x0 = c - r / 2, yr = c - (r < .9 ? .95 : .55); freccia(g.p(x0, yr), g.p(x0 + r, yr), C.ink, { al: P(3), doppia: true, w: 2.4, punta: 9 }); ui('risoluzione', g.p(x0 + r, yr), C.ink, { al: P(3), align: 'left', dx: 10, size: 21 });
      }
    },

/* 6 */ {
      titolo: 'Errore di lettura',
      stato: () => ({ T: 37.02 }),
      html: String.raw`
<p data-s="0">Il termometro segna \(\dato{37.0\unit{°C}}\). La temperatura vera è proprio quella? Muovi il cursore: il display <b>non cambia</b> finché non esci da un certo intervallo.</p>
<div class="cursori" data-s="0"><label><span>valore vero</span> <input type="range" data-st="T" min="36.9" max="37.1" step="0.005"><output data-out="T"></output></label></div>
<div class="box def" data-s="1"><span class="tag">Errore (massimo) di lettura</span>\[\pm\,\frac{\text{risoluzione}}{2}\] È metà dell’intervallo di valori che danno la stessa lettura. Con risoluzione \(0.1\unit{°C}\): \(\pm0.05\unit{°C}\), cioè il valore vero sta in \([36.95;\,37.05]\unit{°C}\).</div>
<p data-s="2">Sul righello c’è una tacca ogni \(2\unit{mm}\), ma a occhio distinguo anche il punto a metà: la risoluzione è \(1\unit{mm}\). Leggo \(\dato{26.0\pm0.5\unit{mm}}\): il valore vero è fra \(25.5\) e \(26.5\).</p>
<p data-s="3">Altra lettura, a metà fra due tacche: \(\dato{29.0\pm0.5\unit{mm}}\), cioè fra \(28.5\) e \(29.5\).</p>
<div class="box att" data-s="4"><span class="tag">Errore massimo non è incertezza</span>L’errore massimo è un <b>estremo</b>: oltre non si va. L’incertezza è un valore <b>tipico</b>. Inoltre l’errore massimo non è sempre definibile. Per passare dall’uno all’altra servirà una distribuzione (episodio 7).</div>`,
      uscite: st => ({ T: num(st.T, 3) + ' °C' }),
      disegna(P, st) {
        const a = P(0), oy = -2.6 * (1 - P(2)), g = grafico({ x: [36.89, 37.11], y: [0, 1], in: [1.6, 8.2 + oy, 12.8, 2] }).assi({ tx: [36.9, 36.95, 37, 37.05, 37.1], ty: false, nx: 'temperatura vera   [°C]', al: a }), let1 = Math.round(st.T * 10 + 1e-6) / 10, dentro = Math.abs(let1 - 37) < .01;
        rett(5.6, 11.5 + oy, 4.8, 1.7, C.dato, { al: a, pieno: .1, r: .25, w: 2 }); ui(num(let1, 1) + ' °C', [8, 12.35 + oy], C.ink, { al: a, size: 38, ferma: true });
        rett(g.X(36.95), g.Y(0), g.X(37.05) - g.X(36.95), 1.1, C.dato, { al: P(1), pieno: .3, bordo: false }); graffa(g.X(36.95), g.X(37.05), g.Y(0) + 1.25, C.dato, { al: P(1), testo: 'tutti questi danno 37.0', ui: true, size: 20 });
        g.vert(st.T, C.teoria, { al: a, y: .55, w: 3 }); punto(g.p(st.T, 0), C.teoria, { al: a, r: 7 }); if (P(1) < .5) ui(dentro ? 'il display segna 37.0' : 'il display è scattato', g.p(st.T, .55), dentro ? C.teoria : C.errore, { al: a * (1 - P(1)), dy: -14, size: 21 });
        /* righello: tacche ogni 2 mm */
        const b = P(2), X = v => 1.6 + (v - 20) / 14 * 12.8, yr = 1.1;
        rett(X(19.5), yr, X(34.5) - X(19.5), 1.6, C.ink, { al: b, pieno: .06, w: 1.6, r: .06 });
        for (let v = 20; v <= 34; v += 2) { seg([X(v), yr + 1.6], [X(v), yr + 1.05], C.ink, { al: b, w: 1.8 }); scritta(v, [X(v), yr + .55], C.muted, { ui: true, size: 18, al: b }); }
        const misura = (v, y, al, sc = 1) => { rett(X(19.5), y, X(v) - X(19.5), .7, C.teoria, { al, pieno: .3, w: 1.6 }); rett(X(v - .5), yr + 1.6, X(v + .5) - X(v - .5), y + .95 - yr - 1.6, C.dato, { al, pieno: .3, w: 1.2 }); ui(num(v, 1) + ' ± 0.5 mm', [X(v + .5), y + .4], C.dato, { al: al * sc, align: 'left', dx: 10, size: 22 }); };
        misura(26, 3, b * (1 - .75 * P(3)), 1 - P(3)); misura(29, 4.35, P(3));
      }
    },

/* 7 */ {
      titolo: 'Errore e incertezza non sono la stessa cosa',
      dur: { 3: 4 },
      html: String.raw`
<p data-s="0">In una simulazione posso fare una cosa impossibile in laboratorio: <b>conoscere il valore vero</b> \(\teoria{x^*}\), quello che il misurando ha davvero. Qui \(\teoria{x^*=50\unit{mm}}\), e la prima misura dà \(\dato{x=50.7\unit{mm}}\).</p>
<div class="box def" data-s="1"><span class="tag">Errore</span>\[\errore{\text{errore}}=\dato{x}-\teoria{x^*}\] È <b>una differenza, con il suo segno</b>. Qui vale \(+0.7\unit{mm}\).</div>
<p data-s="2">Rifaccio la misura: \(\dato{49.4\unit{mm}}\), errore \(-0.6\unit{mm}\). Ogni misura ha il <b>suo</b> errore.</p>
<div class="box def" data-s="3"><span class="tag">Incertezza</span>Ripetendo tante volte, gli errori formano una nuvola. L’<b>incertezza</b> è un parametro <b>positivo</b> che dice quanto è larga: di quanto ti puoi <i>tipicamente</i> sbagliare, considerate tutte le sorgenti di errore.</div>
<p data-s="4">In laboratorio la riga ocra <b>non c’è</b>. Quindi l’errore della singola misura non lo conoscerai mai; l’incertezza invece la puoi stimare, perché la nuvola la vedi.</p>
<div class="box ricorda" data-s="5"><span class="tag">In una riga</span>Errore: di quanto ho sbagliato <b>questa volta</b> (ignoto). Incertezza: di quanto posso sbagliare <b>di solito</b> (stimata). Il valore vero non si ottiene mai: se ne dà una stima.</div>`,
      disegna(P) {
        const a = P(0), g = grafico({ x: [48.2, 51.8], y: [0, 1], in: [1.4, 2, 13.2, 9.6] }).assi({ tx: [48.5, 49, 49.5, 50, 50.5, 51, 51.5], ty: false, nx: 'x   [mm]', al: a }), v = a * (1 - P(4));
        g.vert(50, C.teoria, { al: v, y: .97, w: 3 }); ui('valore vero x* = 50', g.p(50, .97), C.teoria, { al: v, dy: -15, size: 22 });
        const q = 1 - P(3);
        punto(g.p(50.7, .62), C.dato, { al: a * q, r: 8 }); ui('50.7', g.p(50.7, .62), C.dato, { al: a * q, dx: 38, size: 23 }); freccia(g.p(50, .62), g.p(50.7, .62), C.errore, { al: P(1) * q, w: 3.4 }); ui('errore +0.7', g.p(50.35, .62), C.errore, { al: P(1) * q, dy: -18, size: 22 });
        punto(g.p(49.4, .36), C.dato, { al: P(2) * q, r: 8 }); ui('49.4', g.p(49.4, .36), C.dato, { al: P(2) * q, dx: -38, size: 23 }); freccia(g.p(50, .36), g.p(49.4, .36), C.errore, { al: P(2) * q, w: 3.4 }); ui('errore −0.6', g.p(49.7, .36), C.errore, { al: P(2) * q, dy: -18, size: 22 });
        cade(g, pila([50.7, 49.4, ...NUV], .1), P.lin(3), g.Y(0) + .25, .38, C.dato, { r: 6, scia: 8 });
        const m = media(NUV), y = .72; freccia(g.p(m - sN, y), g.p(m + sN, y), C.ink, { al: P(3), doppia: true, w: 3 }); for (const s of [-1, 1]) seg(g.p(m + s * sN, 0), g.p(m + s * sN, y + .03), C.muted, { al: P(3) * .7, dash: [4, 6], w: 1.5 });
        ui('incertezza', g.p(m - .28, y), C.ink, { al: P(3), dy: -17, size: 23 }); ui('dov’è il valore vero?', g.p(50, .92), C.teoria, { al: P(4), size: 24 });
      }
    },

/* 8 */ {
      titolo: 'L’errore ha due facce',
      stato: () => ({ k: 0, zero: false }), dur: { 1: 2, 2: 2, 4: 3 },
      html: String.raw`
<p data-s="0">Da dove viene un errore? Quasi mai da una causa sola. Seguo una misura: parto dal valore vero \(\teoria{x^*=50}\) e arrivo a \(\dato{x}\).</p>
<p data-s="1">Alcuni contributi cambiano <b>a caso</b> ogni volta: una vibrazione, una corrente d’aria, la mano che trema. Sono gli <b>errori casuali</b> \(\dato{\epsilon_1,\epsilon_2,\dots}\)</p>
<p data-s="2">Altri sono <b>sempre gli stessi</b>: uno zero spostato, una formula approssimata. Sono gli <b>errori sistematici</b> \(\errore{\eta_1,\eta_2,\dots}\)</p>
<div class="box def" data-s="3"><span class="tag">Come è fatta una misura</span>\[x=\teoria{x^*}+\dato{\epsilon_1+\epsilon_2+\cdots}\] \[\qquad\;+\,\errore{\eta_1+\eta_2+\cdots}\]</div>
<p data-s="3">Ora ripeti. Le frecce azzurre cambiano, le rosse <b>no</b>.</p>
<div class="bottoni" data-s="3"><button class="btn sm" data-az="una">Misura di nuovo</button><button class="btn sm" data-az="dieci">Altre 10</button><button class="btn sm" data-az="zero">Ricomincia</button></div>
<p data-s="4">Le misure si raccolgono attorno alla riga tratteggiata, <b>non</b> attorno al valore vero. La nuvola la fa il casuale; lo spostamento lo fa il sistematico.</p>`,
      azioni: { una: st => { st.k = Math.min(60, st.k + 1); }, dieci: st => { st.k = Math.min(60, st.k + 10); }, zero: st => { st.k = 0; st.zero = true; } },
      disegna(P, st) {
        const a = P(0), g = grafico({ x: [48.6, 53], y: [0, 1], in: [1.2, 1.9, 13.6, 10] }).assi({ tx: [49, 50, 51, 52, 53], ty: false, nx: 'x   [mm]', al: a }), k = st.k + (st.zero ? 0 : Math.round(30 * P.lin(4))), e = ERR[k], eta = [.8, .5];
        g.vert(50, C.teoria, { al: a, y: 1, w: 3 }); ui('valore vero', g.p(50, 1), C.teoria, { al: a, dy: -15, size: 22 });
        const nomi = ['vibrazione', 'aria', 'mano che trema', 'zero spostato', 'formula approssimata'], F = [...e, ...eta]; let x = 50, y = 11.2;
        F.forEach((d, i) => { const s = i < 3 ? 1 : 2, j = i < 3 ? i : i - 3, q = sp(P.lin(s), j * .28, j * .28 + .4), c = i < 3 ? C.dato : C.errore, x1 = x + d * q; freccia([g.X(x), y], [g.X(x1), y], c, { al: q, w: 4, punta: 13 }); ui((i < 3 ? 'ε' + '₁₂₃'[i] : 'η' + '₁₂'[i - 3]) + ' ' + nomi[i], [g.X(Math.max(x, x1)), y], c, { al: q, align: 'left', dx: 12, size: 20 }); if (i < 2 || P(2) > 0) seg([g.X(x1), y], [g.X(x1), y - 1.05], C.muted, { al: q * .7, w: 1.3, dash: [3, 5] }); x = x1; y -= 1.05; });
        const tutte = ERR.slice(0, k + 1).map(v => 50 + v[0] + v[1] + v[2] + 1.3), fin = 50 + e[0] + e[1] + e[2] + 1.3;
        if (P(2) > .95) seg([g.X(fin), y], [g.X(fin), 2.2], C.muted, { al: .6, w: 1.3, dash: [3, 5] });
        const pos = pila(tutte, .1); pos.forEach(([u, h], i) => punto([g.X(i === k ? fin : u), g.Y(0) + .22 + .36 * h], i === k ? C.ink : C.dato, { al: a, r: i === k ? 7 : 6 })); if (k === 0) ui('x', [g.X(fin), g.Y(0) + .22], C.ink, { al: a, dy: -22, size: 24 });
        g.vert(51.3, C.errore, { al: P(4), y: .42, dash: [7, 6], w: 2.4 }); freccia(g.p(50, .4), g.p(51.3, .4), C.errore, { al: P(4), w: 3 }); ui('spostamento', g.p(50, .4), C.errore, { al: P(4), align: 'right', dx: -10, size: 22 });
        didascalia(`misura numero ${k + 1}:   x = ${num(fin, 2)} mm`, P(2));
      }
    },

/* 9 */ {
      titolo: 'Ripetibile, riproducibile',
      dur: { 0: 2, 1: 3 },
      html: String.raw`
<p data-s="0">Dati veri: il lato del cubo misurato otto volte con una <b>cordella metrica</b>. Esce sempre \(\due{56.0\unit{mm}}\).</p>
<p data-s="1">Ora otto volte con il <b>calibro</b>, più fine: \(56.25\), \(56.20\), \(56.25\), \(56.00\), \(56.15\), \(56.20\), \(56.05\), \(55.95\). I valori ballano.</p>
<div class="box def" data-s="2"><span class="tag">Ripetibilità</span>Accordo fra misure ripetute <b>nelle stesse condizioni</b>: stesso strumento, stesso operatore, stessa procedura, in un tempo breve.</div>
<p data-s="3">La cordella è perfettamente ripetibile. È quindi senza errore? <b>No</b>: apprezza solo il mezzo millimetro, e ha un errore di lettura di \(\pm0.25\unit{mm}\). Variazioni più piccole semplicemente non le vede. Il calibro legge a \(\pm0.025\unit{mm}\), e così scopre che la misura balla di circa \(0.1\unit{mm}\).</p>
<div class="box def" data-s="4"><span class="tag">Riproducibilità</span>Accordo fra misure della stessa grandezza <b>in condizioni diverse</b>: altro strumento, metodo, operatore, laboratorio. Qui i due intervalli si sovrappongono: il risultato è riprodotto.</div>`,
      disegna(P) {
        const T = [55.7, 55.8, 55.9, 56, 56.1, 56.2, 56.3, 56.4], X = [55.62, 56.48], g = grafico({ x: X, y: [0, 1], in: [1.2, 8.3, 13.6, 4] }), h = grafico({ x: X, y: [0, 1], in: [1.2, 2, 13.6, 4] });
        const p4 = P(4); g.assi({ tx: T, ty: false, al: P(0) }); h.assi({ tx: T, ty: false, nx: 'lato del cubo   [mm]', al: P(1) });
        rett(g.X(55.75), g.Y(0), g.X(56.25) - g.X(55.75), 3.4, C.due, { al: P(3), pieno: .16, bordo: false });
        rett(h.X(mC - sC), h.Y(0), h.X(mC + sC) - h.X(mC - sC), 2.2, C.dato, { al: P(3), pieno: .16, bordo: false });
        cade(g, pila(COR, .05), P.lin(0), g.Y(0) + .24, .4, C.due, { r: 7, alto: 2 }); cade(h, pila(CAL, .05), P.lin(1), h.Y(0) + .24, .44, C.dato, { r: 7, scia: 2 });
        ui('cordella', [.7, 10.6], C.due, { al: P(0), align: 'left', size: 24 }); ui('calibro', [.7, 4], C.dato, { al: P(1), align: 'left', size: 24 });
        freccia([g.X(55.75), 11.9], [g.X(56.25), 11.9], C.due, { al: P(3), doppia: true, w: 2.4 }); ui('lettura ± 0.25', [g.X(56), 11.9], C.ink, { al: P(3), dy: -17, size: 21 });
        ui('i valori ballano di circa 0.1', [h.X(mC), h.Y(0) + 2.2], C.ink, { al: P(3) * (1 - p4), dy: -16, size: 21 });
        g.errore(56, -.34, .25, 0, C.due, { al: 0 }); const riga = (x, s, y, c, t) => { seg([g.X(x - s), y], [g.X(x + s), y], c, { al: p4, w: 4 }); for (const q of [-1, 1]) seg([g.X(x + q * s), y - .16], [g.X(x + q * s), y + .16], c, { al: p4, w: 3 }); punto([g.X(x), y], c, { al: p4, r: 7 }); ui(t, [g.X(56.27), y], c, { al: p4, align: 'left', size: 20 }); };
        rett(g.X(mC - sC), 5.35, g.X(56.25) - g.X(mC - sC), 1.7, C.stima, { al: p4, pieno: .2, bordo: false }); riga(56, .25, 6.65, C.due, '56.00 ± 0.25'); riga(mC, sC, 5.75, C.dato, '56.13 ± 0.12');
      }
    },

/* 10 */ {
      titolo: 'L’errore casuale si misura con la deviazione standard',
      html: String.raw`
<p data-s="0">Ecco le otto misure del calibro, in ordine. L’<b>errore casuale</b> è la parte che cambia in modo imprevedibile: a volte in più, a volte in meno, e <b>in media zero</b>.</p>
<p data-s="1">Se è zero in media, il centro è un buon riferimento. Come stima uso la <b>media</b>: \[\stima{\bar x}=\frac1N\sum_{i=1}^N x_i=56.131\unit{mm}\]</p>
<p data-s="2">Per ogni misura guardo lo <b>scarto</b> \(\errore{x_i-\bar x}\). Sommarli non serve: positivi e negativi si annullano sempre. Allora li elevo al quadrato: \[\sum(x_i-\bar x)^2=0.0947\unit{mm^2}\]</p>
<div class="box def" data-s="3"><span class="tag">Stima dell’incertezza casuale</span>\[\stima{s}=\sqrt{\frac{\sum(x_i-\bar x)^2}{N-1}}\] Qui \(s=\sqrt{0.0947/7}=0.116\approx0.12\unit{mm}\). È lo scarto <b>tipico</b> dalla media: la <b>deviazione standard</b> del campione.</div>
<div class="box att" data-s="4"><span class="tag">Attenzione al denominatore</span>\(N\) nella media, \(N-1\) in \(s\): scambiarli è un errore segnalato dal docente. Le slide scrivono \(0.11\), che si ottiene dividendo per \(N\); con la formula giusta viene \(0.12\). Il perché di \(N-1\) è nell’episodio 6.</div>`,
      disegna(P) {
        const g = grafico({ x: [.4, 8.9], y: [55.88, 56.34], in: [2.1, 2, 12.9, 9.9] });
        g.assi({ tx: false, ty: [55.9, 56, 56.1, 56.2, 56.3], dy: 1, ny: 'lato del cubo   [mm]', assey: true, al: P(0), griglia: true }); for (let i = 1; i <= 8; i++) scritta(i, [g.X(i), 1.55], C.muted, { ui: true, size: 18, al: P(0) }); scritta('misura numero', [15, .85], C.ink, { ui: true, size: 18, al: P(0), align: 'right' });
        seg([2.1, 2], [15, 2], C.muted, { w: 1.4, al: .8 * P(0) });
        rett(g.X(.4), g.Y(mC - sC), g.X(8.9) - g.X(.4), g.Y(mC + sC) - g.Y(mC - sC), C.stima, { al: P(3), pieno: .16, bordo: false });
        g.oriz(mC, C.stima, { al: P(1), w: 3 }); ui('media 56.131', g.p(5.6, mC), C.stima, { al: P(1), dy: 22, size: 22 });
        CAL.forEach((v, i) => { const q = sp(P.lin(2), i * .08, i * .08 + .4); seg(g.p(i + 1, mC), g.p(i + 1, mix(mC, v, q)), C.errore, { al: q * (1 - .4 * P(3)), w: 3.4 }); ui((v > mC ? '+' : '') + num(v - mC, 3), g.p(i + 1, v), C.errore, { al: q, dy: v > mC ? -20 : 20, size: 19 }); punto(g.p(i + 1, v), C.dato, { al: sp(P(0), i * .08, i * .08 + .4), r: 8 }); });
        for (const q of [-1, 1]) g.oriz(mC + q * sC, C.stima, { al: P(3), w: 1.8, dash: [7, 6] }); freccia(g.p(8.65, mC), g.p(8.65, mC + sC), C.stima, { al: P(3), doppia: true, w: 2.6 }); ui('s = 0.116', g.p(8.65, mC + sC), C.stima, { al: P(3), dy: -17, dx: -22, size: 22 });
      }
    },

/* 11 */ {
      titolo: 'L’errore sistematico non si fa vedere',
      stato: () => ({ e: 4.2 }), dur: { 1: 2, 2: 3 },
      html: String.raw`
<p data-s="0">La lancetta sta un po’ <b>sopra</b> la scala. Se la guardo esattamente dall’alto, leggo il valore giusto: \(\teoria{5.0}\).</p>
<p data-s="1">Se sposto l’occhio di lato, la linea dello sguardo tocca la scala in un altro punto. È l’<b>errore di parallasse</b>. Trascina l’occhio.</p>
<div class="uscita" data-s="1">lettura: <b data-out="let" class="c-dato"></b>, errore: <span data-out="err" class="c-errore"></span></div>
<p data-s="2">Ripeto venti volte <b>dallo stesso posto</b>: letture tutte vicine, tutte sbagliate dalla stessa parte. Guardando solo i dati non me ne accorgo.</p>
<div class="box def" data-s="3"><span class="tag">Errore sistematico</span>La parte dell’errore che <b>resta costante</b>, o varia in modo calcolabile, quando si replica la misura. Porta sempre a sovrastimare, o sempre a sottostimare. La sua stima si chiama <b>bias</b>.</div>
<div data-s="4"><p>Le cause più comuni:</p><ul><li>zero dello strumento spostato;</li><li>strumento difettoso, o usato fuori dal suo intervallo;</li><li>operatore che legge male (parallasse);</li><li>formula errata, incompleta o approssimata;</li><li>calibrazione sbagliata.</li></ul></div>
<div class="box spiega" data-s="5"><span class="tag">In parole semplici</span>Una bilancia parte da \(+50\unit{g}\). Pesi cento volte lo stesso oggetto: cento valori quasi uguali, tutti sbagliati di \(50\unit{g}\). Ripetere non aiuta; serve un <b>riferimento noto</b>.</div>`,
      uscite: st => { const l = 5 + (8 - st.e) * .28; return { let: num(l, 1), err: (l - 5 > .04 ? '+' : '') + num(l - 5, 1) }; },
      maniglie: (P, st) => P(1) > .5 ? [{ p: [mix(8, st.e, P(1)), 11.6], col: C.ink, muovi: w => { st.e = clamp(w[0], 3, 13); } }] : [],
      disegna(P, st) {
        const a = P(0), ys = 5, yp = 6.711, ye = 11.6, X = v => 8 + (v - 5) * 1.25, e = mix(8, st.e, P(1)), l = 5 + (8 - e) * .28, t = (ye - yp) / (ye - ys), xl = e + (8 - e) / t;
        rett(X(0) - .4, ys - 1.25, X(10) - X(0) + .8, 1.25, C.ink, { al: a, pieno: .06, w: 1.6, r: .06 }); for (let v = 0; v <= 10; v += .5) seg([X(v), ys], [X(v), ys - (v % 1 ? .25 : .45)], C.muted, { al: a, w: 1.5 }); for (let v = 0; v <= 10; v++) scritta(v, [X(v), ys - .85], C.ink, { ui: true, size: 19, al: a });
        seg([8, ys], [8, yp], C.teoria, { al: a * .6, dash: [4, 6], w: 1.8 }); punto([8, yp], C.teoria, { al: a, r: 9 }); ui('lancetta', [8, yp], C.teoria, { al: a, align: e < 8 ? 'right' : 'left', dx: e < 8 ? -16 : 16, dy: 14, size: 21 });
        seg([e, ye - .35], [xl, ys], C.dato, { al: a, w: 2.4 }); punto([xl, ys], C.dato, { al: a, r: 7 });
        /* occhio */
        poligono([[-1, 0], [-.6, .38], [0, .52], [.6, .38], [1, 0], [.6, -.38], [0, -.52], [-.6, -.38]].map(q => [e + q[0], ye + q[1]]), C.ink, { al: a, pieno: .1, w: 2 }); if (P(1) <= .5) cerchio([e, ye], .3, C.ink, { al: a, pieno: .3 }); ui('occhio', [e, ye + .5], C.ink, { al: a, dy: -14, size: 21 });
        const pos = pila(PAR.map(z => l + z), .2); pos.forEach(([v, h], i) => { const q = clamp(P.lin(2) * 23 - i); punto([X(v), ys - 1.6 - .36 * h], C.dato, { al: q, r: 6 }); });
        if (Math.abs(l - 5) > .1) { freccia([8, ys + .45], [xl, ys + .45], C.errore, { al: P(1), w: 3.2 }); } ui('errore ' + (l > 5.04 ? '+' : '') + num(l - 5, 1), [Math.max(8, xl), ys + .5], C.errore, { al: P(1), align: 'left', dx: 14, dy: -6, size: 22 });
        seg([8, ys - 1.35], [8, 1.1], C.teoria, { al: P(2), w: 2.6 }); ui('valore giusto', [8, 1.1], C.teoria, { al: P(2), dy: 14, size: 21 });
      }
    },

/* 12 */ {
      titolo: 'Più misure: che cosa migliora e che cosa no',
      stato: () => ({ b: .8, s: 1, N: 300, k: 0 }), dur: { 1: 3, 2: 6 },
      html: String.raw`
<p data-s="0">La domanda più importante dell’episodio. Il valore vero è \(\teoria{x^*=50}\), ma lo strumento ha un errore sistematico di \(\errore{+0.8}\). Se misuro tante volte e faccio la <b>media</b>, arrivo a \(50\)?</p>
<p data-s="1">Prime \(10\) misure. I punti azzurri sono le misure, la linea verde è la <b>media di quelle raccolte fin lì</b>: all’inizio sobbalza.</p>
<p data-s="2">Continuo fino a \(300\). La linea verde <b>si calma</b>: gli errori casuali, in più e in meno, si compensano.</p>
<p data-s="3">Ma si calma sul valore <b>sbagliato</b>: \(\errore{50.8}\), non \(50\). Lo spostamento non si è ridotto per niente.</p>
<div class="box ricorda" data-s="4"><span class="tag">Da ricordare</span>Aumentare \(N\) riduce l’effetto dell’errore <b>casuale</b> sulla media. L’errore <b>sistematico resta tutto</b>. Con infinite misure e soli errori casuali la media tenderebbe al valore vero.</div>
<p data-s="5">Prova tu. Con \(\errore{\eta}=0\) la linea va a \(50\); con \(\errore{\eta}\ne0\) nessun \(N\) ti salva.</p>
<div class="cursori" data-s="5"><label><span>numero di misure \(N\)</span> <input type="range" data-st="N" min="2" max="300" step="1"><output data-out="N"></output></label>
<label><span>sistematico \(\eta\)</span> <input type="range" data-st="b" min="-1.2" max="1.2" step="0.1"><output data-out="b"></output></label>
<label><span>dispersione</span> <input type="range" data-st="s" min="0.2" max="1" step="0.1"><output data-out="s"></output></label></div>
<div class="bottoni" data-s="5"><button class="btn sm" data-az="altro">Altro campione</button></div>
<div class="box esame" data-s="6"><span class="tag">Al parziale</span>È una domanda concettuale tipica: prendere più dati riduce solo l’incertezza casuale (della media, come \(1/\sqrt N\): episodio 6). Taratura, errore di zero, risoluzione e definizione del misurando <b>non migliorano</b> con \(N\).</div>`,
      azioni: { altro: st => { st.k = (st.k + 1) % ZZ.length; } },
      uscite: st => ({ N: String(st.N), b: (st.b > .04 ? '+' : '') + num(st.b, 1), s: num(st.s, 1) }),
      disegna(P, st) {
        const a = P(0), xm = mix(14, 330, P.lin(2)), g = grafico({ x: [0, xm], y: [46, 54], in: [1.7, 1.8, 13.2, 9.9] }).assi({ ty: [47, 48, 49, 50, 51, 52, 53], dx: 0, nx: 'numero di misure N', ny: 'x   [mm]', assey: true, al: a });
        seg(g.p(0, 46), g.p(xm, 46), C.muted, { w: 1.4, al: .8 * a });
        const n = Math.round(10 * P.lin(1) + (st.N - 10) * P.lin(2)), z = ZZ[st.k], c = 50 + st.b, L = []; let S = 0;
        for (let i = 0; i < n; i++) { const x = c + st.s * z[i]; S += x; punto(g.p(i + 1, x), C.dato, { r: mix(6, 3.4, P(2)), al: .6, anello: false }); L.push(g.p(i + 1, S / (i + 1))); }
        g.oriz(50, C.teoria, { al: a, w: 3 }); ui('valore vero', g.p(xm * .994, 50), C.teoria, { al: a, dy: st.b >= 0 ? 17 : -17, size: 21, align: 'right' });
        g.oriz(c, C.errore, { al: P(3), w: 2, dash: [8, 7] }); spezzata(L, C.stima, { w: 4 }); if (n) punto(L[n - 1], C.stima, { r: 7 });
        if (Math.abs(st.b) > .05) freccia(g.p(xm * .955, 50), g.p(xm * .955, c), C.errore, { al: P(3), w: 3 }); ui('sistematico ' + (st.b > .04 ? '+' : '') + num(st.b, 1), g.p(xm * .994, c), C.errore, { al: P(3), dy: st.b >= 0 ? -17 : 17, size: 21, align: 'right' });
        didascalia(n ? `N = ${n}      media = ${num(S / n, 2)}` : 'nessuna misura', a);
      }
    },

/* 13 */ {
      titolo: 'Separare i due errori',
      stato: () => ({ i: 5 }),
      html: String.raw`
<p data-s="0">Mettiamo tutto in formule. Ho \(N\) misure \(\dato{x_1,\dots,x_N}\) della stessa grandezza. Ne scelgo una, la \(i\)-esima; puoi cambiarla:</p>
<div class="cursori" data-s="0"><label><span>misura \(i\)</span> <input type="range" data-st="i" min="1" max="14" step="1"><output data-out="i"></output></label></div>
<p data-s="1">Il suo <b>errore complessivo</b> è la distanza dal valore vero: \(\varepsilon_i=x_i-x^*\).</p>
<p data-s="2">Aggiungo il centro delle misure, il <b>centroide</b> \(\stima{\langle x\rangle}\). Di solito è la media: \(\langle x\rangle\approx\bar x\).</p>
<div class="box def" data-s="3"><span class="tag">Le due definizioni</span>Aggiungo e tolgo il centroide: \[\varepsilon_i=\dato{\underbrace{(x_i-\langle x\rangle)}_{\epsilon_i\ \text{casuale}}}+\errore{\underbrace{(\langle x\rangle-x^*)}_{\eta\ \text{sistematico}}}\]</div>
<div class="uscita" data-s="3"><span data-tex="conto"></span></div>
<p data-s="4">Cambia misura: la freccia azzurra cambia lunghezza e verso, quella rossa è <b>uguale per tutte</b>. Per questo \(s\), che usa solo gli scarti da \(\bar x\), del sistematico non sa <b>nulla</b>.</p>`,
      uscite: st => { const x = S13[st.i - 1], q = v => (v < 0 ? '-' : '+') + Math.abs(v).toFixed(2), e = +(x - M13).toFixed(2), h = +(M13 - 50).toFixed(2); return { i: String(st.i), conto: String.raw`\underbrace{${q(e + h)}}_{\varepsilon_{${st.i}}}=\dato{${q(e)}}\;\errore{${q(h)}}` }; },
      disegna(P, st) {
        const a = P(0), g = grafico({ x: [49.5, 52], y: [0, 1], in: [1.4, 2.2, 13.2, 10] }).assi({ tx: [49.5, 50, 50.5, 51, 51.5, 52], ty: false, nx: 'x   [mm]', al: a }), x = S13[st.i - 1], pos = pila(S13, .08);
        g.vert(50, C.teoria, { al: a, y: .97, w: 3 }); ui('x*', g.p(50, .97), C.teoria, { al: a, dy: -15, size: 24 });
        S13.forEach((v, i) => punto([g.X(v), g.Y(0) + .25 + .42 * pos[i][1]], i === st.i - 1 ? C.ink : C.dato, { al: a, r: i === st.i - 1 ? 9 : 7 }));
        seg([g.X(x), g.Y(0) + .25 + .42 * pos[st.i - 1][1]], g.p(x, .84), C.muted, { al: a, dash: [4, 6], w: 1.6 }); ui('x' + String(st.i).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]), g.p(x, .84), C.ink, { al: a, dy: -15, size: 24 });
        g.vert(M13, C.stima, { al: P(2), y: .6, w: 3 }); ui('centroide', g.p(M13, .6), C.stima, { al: P(2), dy: -15, dx: x > M13 ? -34 : 34, size: 22 });
        freccia(g.p(50, .74), g.p(x, .74), C.ink, { al: P(1), w: 3.4 }); ui('errore complessivo', g.p(50, .74), C.ink, { al: P(1), align: 'left', dx: 12, dy: -17, size: 21 });
        freccia(g.p(50, .46), g.p(M13, .46), C.errore, { al: P(3), w: 4 }); ui('sistematico', g.p((50 + M13) / 2, .46), C.errore, { al: P(3), dy: -17, size: 22 });
        freccia(g.p(M13, .32), g.p(x, .32), C.dato, { al: P(3), w: 4 }); ui('casuale', g.p(x > M13 ? Math.max(x, M13) : M13, .32), C.dato, { al: P(3), align: 'left', dx: 14, size: 22 });
      }
    },

/* 14 */ {
      titolo: 'Precisione e accuratezza',
      stato: () => ({ b: 3, d: 1.5, nas: false }),
      html: String.raw`
<p data-s="0">Ogni colpo è una misura, il centro è il valore vero. Colpi vicini fra loro <b>e</b> vicini al centro: misura <b>precisa e accurata</b>.</p>
<p data-s="1">Colpi vicini fra loro ma lontani dal centro: <b>precisa ma non accurata</b>. C’è un errore sistematico.</p>
<p data-s="2">Colpi sparsi attorno al centro: <b>accurata ma non precisa</b>. Domina l’errore casuale.</p>
<p data-s="3">Sparsi e lontani: <b>né precisa né accurata</b>.</p>
<div class="box def" data-s="4"><span class="tag">Due parole da non scambiare</span><b>Precisione</b>: accordo delle misure <b>fra loro</b>; legata all’errore casuale.<br><b>Accuratezza</b>: accordo con il <b>valore vero</b>; legata all’errore sistematico.<br>Sono concetti qualitativi.</div>
<p data-s="5">Prova tu. Poi <b>nascondi il centro</b>: è quello che vedi in laboratorio. La precisione si riconosce ancora, l’accuratezza no.</p>
<div class="cursori" data-s="5"><label><span>sistematico</span> <input type="range" data-st="b" min="0" max="3.4" step="0.1"><output data-out="b"></output></label>
<label><span>dispersione</span> <input type="range" data-st="d" min="0.2" max="1.8" step="0.1"><output data-out="d"></output></label>
<label><span>nascondi centro</span> <input type="checkbox" data-st="nas"><output data-out="giu"></output></label></div>`,
      uscite: st => ({ b: num(st.b, 1), d: num(st.d, 1), giu: '' }),
      disegna(P, st) {
        const a = P(0), p5 = P(5), b = mix(mix(mix(mix(0, 3, P(1)), 0, P(2)), 3, P(3)), st.b, p5), d = mix(mix(mix(.4, .4, P(1)), 1.5, P(2)), st.d, p5), v = a * (st.nas && p5 > .5 ? 0 : 1);
        [5.4, 4.05, 2.7, 1.35].forEach((r, i) => cerchio(CB, r, C.teoria, { al: v * .75, pieno: .05 + .03 * i, w: 1.6 })); punto(CB, C.teoria, { al: v, r: 8 }); ui('valore vero', CB, C.teoria, { al: v * (b > 1.2 ? 1 : 0), dy: 24, size: 21 });
        const G = [CB[0] + DIRB[0] * b, CB[1] + DIRB[1] * b];
        if (b > .3) freccia(CB, G, C.errore, { al: v, w: 3.4 }); if (b > 1.6) ui('sistematico', [CB[0] - .3, CB[1] + DIRB[1] * b * .5 + .35], C.errore, { al: v, align: 'right', size: 21 });
        COLPI.forEach((c, i) => { const q = clamp(P.lin(0) * 28 - i); punto([G[0] + d * c[0], G[1] + d * c[1]], C.dato, { al: q, r: 6 }); });
        cerchio(G, 1.35 * d, C.dato, { al: a * .9, dash: [6, 6], w: 2 }); ui('dispersione', [G[0], G[1] - 1.35 * d], C.dato, { al: a, dy: 26, size: 21 });
        const pr = d < .85, ac = b < 1; didascalia(st.nas && p5 > .5 ? [pr ? 'precisa' : 'non precisa', 'accurata? non si può sapere'] : [pr ? 'precisa' : 'non precisa', ac ? 'accurata' : 'non accurata'], a);
      }
    },

/* 15 */ {
      titolo: 'Calibrare: la cura per il sistematico',
      stato: () => ({ y: 28 }), dur: { 1: 2.4 },
      html: String.raw`
<p data-s="0">Una molla si allunga quando ci appendo qualcosa. L’indicatore è l’allungamento; io voglio la <b>massa</b>. Come passo dall’uno all’altra? (Dati inventati per l’esempio.)</p>
<p data-s="1">Appendo dei <b>campioni di riferimento</b>, di massa già nota, e segno l’indicazione per ciascuno, con la sua incertezza.</p>
<p data-s="2">Faccio passare una curva: è la <b>funzione di calibrazione</b>. Può anche essere una tabella. La fascia è il suo margine di incertezza.</p>
<p data-s="3">Ora la uso <b>al contrario</b>. Appendo un oggetto ignoto, leggo l’allungamento (trascina il punto azzurro) e dalla curva ricavo la massa, <b>con la sua incertezza</b>.</p>
<div class="uscita" data-s="3"><span data-out="ris"></span></div>
<div class="box def" data-s="4"><span class="tag">Calibrazione</span>Prima si stabilisce, con standard di misura, la relazione fra valori della quantità e indicazioni, incertezze comprese. Poi si usa la relazione per ottenere un risultato da un’indicazione.</div>
<div class="box spiega" data-s="5"><span class="tag">E l’errore sistematico?</span>Dopo la calibrazione lo strumento è accurato <b>quanto la calibrazione</b>. Negli strumenti semplici e ben fatti questa incertezza è spesso minore dell’errore di lettura. In quelli sofisticati la dà il manuale: un voltmetro con \(\pm(0.012\%\) della lettura \(+\,300\unit{\mu V})\), leggendo \(1\unit{V}\), è accurato entro \(120+300=420\unit{\mu V}\).</div>`,
      uscite: st => { const m = calInv(st.y), u = (calInv(st.y + 1.5) - calInv(st.y - 1.5)) / 2, r = arrot(m, u, 1); return { ris: `allungamento ${num(st.y, 1)} mm  →  massa <b>(${r.v} ± ${r.u}) g</b>` }; },
      maniglie: (P, st) => P(3) > .5 ? [{ p: gCal().p(0, st.y), col: C.dato, muovi: w => { st.y = clamp(Math.round(gCal().inv(w)[1] * 2) / 2, 5, 48); } }] : [],
      disegna(P, st) {
        const a = P(1), g = gCal().assi({ tx: [0, 20, 40, 60, 80, 100], ty: [0, 10, 20, 30, 40, 50], nx: 'massa   [g]', ny: 'allungamento   [mm]', assey: true, al: a }), p2 = P(2), p3 = P(3);
        const m0a = P(0) * (1 - sp(P(1), 0, .5)); if (m0a > 0) { const yb = 6.2, Z = [[8, 12.2], [8, 11.8]]; for (let i = 0; i < 15; i++) Z.push([8 + (i % 2 ? -.7 : .7), 11.6 - i * (11.4 - yb) / 15]); Z.push([8, yb + .1], [8, yb - .5]);
          seg([5.4, 12.2], [10.6, 12.2], C.muted, { al: m0a, w: 4 }); spezzata(Z, C.ink, { al: m0a, w: 2.6 }); rett(6.8, yb - 2.5, 2.4, 2, C.stima, { al: m0a, pieno: .25, r: .15, w: 2.2 }); ui('massa?', [8, yb - 1.5], C.ink, { al: m0a, size: 26 });
          for (const q of [8.2, yb - .5]) seg([9.4, q], [12.4, q], C.muted, { al: m0a * .8, w: 1.4, dash: [4, 6] }); ui('senza peso', [12.4, 8.2], C.muted, { al: m0a, align: 'left', dx: 6, size: 20 }); freccia([11.4, 8.2], [11.4, yb - .5], C.dato, { al: m0a, w: 3.4 }); ui('allungamento', [11.4, 7], C.dato, { al: m0a, align: 'left', dx: 12, size: 23 }); }
        if (p2 > 0) { const V = []; for (let x = 0; x <= 103; x += 2) V.push(g.p(x, cal(x) + 1.5)); for (let x = 102; x >= 0; x -= 2) V.push(g.p(x, Math.max(0, cal(x) - 1.5))); poligono(V, C.teoria, { al: p2, pieno: .16, bordo: false }); }
        g.curva(cal, C.teoria, { fino: p2, a: 103, w: 3 }); ui('funzione di calibrazione', g.p(68, cal(68)), C.teoria, { al: p2, dx: -16, dy: -30, align: 'right', size: 21 });
        const res = [.6, -.7, .5, .8, -.6]; [20, 40, 60, 80, 100].forEach((x, i) => { const q = sp(P.lin(1), i * .17, i * .17 + .3); g.errore(x, (cal(x) + res[i]) * q, 0, 1.5, C.due, { al: q * (1 - .45 * p3) }); });
        ui('campioni noti', g.p(60, cal(60)), C.due, { al: sp(P(1), .5, 1) * (1 - p3), dx: 24, dy: 34, align: 'left', size: 21 });
        const y = st.y, m = calInv(y), m0 = calInv(y - 1.5), m1 = calInv(y + 1.5);
        freccia(g.p(0, y), g.p(m, y), C.dato, { al: p3, w: 2.8 }); rett(g.X(m0), g.Y(0), g.X(m1) - g.X(m0), g.Y(y) - g.Y(0), C.stima, { al: p3, pieno: .2, bordo: false }); freccia(g.p(m, y), g.p(m, 0), C.stima, { al: p3, w: 2.8 });
        ui('leggo ' + num(y, 1), g.p(0, y), C.dato, { al: p3, align: 'left', dx: 24, dy: -17, size: 22 }); const r = arrot(m, (m1 - m0) / 2, 1); ui(r.v + ' ± ' + r.u + ' g', g.p(m1, 3), C.stima, { al: p3, align: 'left', dx: 10, size: 23 });
      }
    },

/* 16 */ {
      titolo: 'Le cifre significative',
      html: String.raw`
<p data-s="0">Le cifre che scrivi sono una <b>dichiarazione di quanto sai</b>. Prima bisogna saperle contare. Regola uno: tutte le cifre <b>diverse da zero</b> contano.</p>
<p data-s="1">Gli zeri <b>in mezzo</b> contano: \(102.2\) ne ha quattro.</p>
<p data-s="2">Gli zeri <b>a sinistra</b> non contano mai: servono solo a mettere la virgola al posto giusto.</p>
<p data-s="3">Gli zeri <b>a destra</b> contano solo se c’è il separatore decimale. \(250.00\) ne ha cinque; \(250\) solo due, ed è ambiguo. Meglio la potenza di dieci: \(2.50\cdot10^2\) ne ha tre.</p>
<p data-s="4">Se l’incertezza non è scritta, per convenzione si sottintende <b>metà dell’ultima cifra significativa</b>. Così \(10\unit{m}\) vorrebbe dire <span style='white-space:nowrap'>\(10\pm5\unit{m}\),</span> mentre \(1.0\cdot10^1\unit{m}\) vorrebbe dire <span style='white-space:nowrap'>\(10.0\pm0.5\unit{m}\).</span></p>
<div class="box att" data-s="5"><span class="tag">Attenzione</span>Un fisico non usa mai l’incertezza sottintesa: la <b>scrive sempre</b>.</div>`,
      disegna(P) {
        const R = [['112.2', '1111', 4, 0], ['102.2', '1111', 4, 1], ['00.4123', '001111', 4, 2], ['250.00', '11111', 5, 3], ['250', '110', 2, 3], ['2.50·10²', '111', 3, 3]], w = .82;
        ui('cifre significative', [15.2, 13.1], C.muted, { al: P(0), align: 'right', size: 20 });
        R.forEach(([s, m, n, k], r) => { const al = P(k), y = 12.1 - r * 1.18; let c = 0, x = 1.6; for (const ch of s) { const cifra = /\d/.test(ch) && c < m.length, on = cifra && m[c] === '1'; if (cifra) c++; if (ch === '·') { scritta('·10²', [x + .1, y], C.muted, { ui: true, size: 29, al, align: 'left', alone: false }); break; } const l = cifra ? w : .34; if (cifra) rett(x + .04, y - .46, w - .08, .92, on ? C.stima : C.muted, { al, pieno: on ? .28 : .05, w: on ? 1.8 : 1, r: .1 }); scritta(ch, [x + l / 2, y], on ? C.ink : C.muted, { ui: true, size: 29, al, alone: false }); x += l; } ui(n, [13.7, y], C.stima, { al, size: 32 }); });
        const a = P(4), g = grafico({ x: [0, 20], y: [0, 1], in: [2, 1.7, 12.6, 2] }).assi({ tx: [0, 5, 10, 15, 20], ty: false, nx: 'lunghezza   [m]', al: a });
        const b = (u, y, c, t) => { seg([g.X(10 - u), y], [g.X(10 + u), y], c, { al: a, w: 5 }); for (const q of [-1, 1]) seg([g.X(10 + q * u), y - .18], [g.X(10 + q * u), y + .18], c, { al: a, w: 3 }); ui(t, [2, y], c, { al: a, align: 'left', size: 23 }); };
        b(5, 3.9, C.errore, '10'); b(.5, 2.8, C.dato, '1.0·10¹'); seg([1, 5.1], [15.2, 5.1], C.linea, { al: a, w: 1.4 });
      }
    },

/* 17 */ {
      titolo: 'Scrivere un risultato, passo per passo',
      html: String.raw`
<p data-s="0">La calcolatrice dà \(0.47805858\unit{s^{-1}}\) con incertezza \(0.00334028\unit{s^{-1}}\). Così <b>non si scrive</b>: se la terza cifra decimale balla di 3, tutte quelle in fondo sono rumore.</p>
<p data-s="1"><b>1. Unità ed esponente.</b> Scegli una forma leggibile, uguale per valore e incertezza. \(0.478\unit{s^{-1}}\) va bene, \(478\cdot10^{-3}\unit{s^{-1}}\) anche. \(0.000478\unit{ms^{-1}}\) no: costringe a contare gli zeri.</p>
<p data-s="2"><b>2. Prima l’incertezza.</b> Al massimo <b>due cifre significative</b>: quasi mai è nota meglio di così. \(0.00334028\to\dato{0.0033}\).</p>
<p data-s="3"><b>3. Poi il valore</b>, tagliato <b>nella stessa colonna</b>. La prima cifra che cade è un \(5\), quindi arrotondo in su: \(0.4780|5858\to\dato{0.4781}\).</p>
<div class="box ricorda" data-s="4"><span class="tag">Risultato</span>\[(0.4781\pm0.0033)\unit{s^{-1}}\] oppure, con una cifra sola, \[(478\pm3)\cdot10^{-3}\unit{s^{-1}}\]</div>
<div class="box att" data-s="5"><span class="tag">Refuso nelle slide</span>La slide scrive \(0.4780\): ha tagliato senza arrotondare. Il valore giusto è \(0.4781\).</div>
<div class="box esame" data-s="6"><span class="tag">Una cifra o due?</span>Con pochi dati anche l’incertezza è nota male: al parziale tieni <b>una cifra</b>. Due solo se la prima cifra è \(1\) (come \(0.12\)) o se hai almeno una cinquantina di dati. E arrotonda <b>solo alla fine</b>, mai nei passaggi intermedi.</div>`,
      disegna(P) {
        const V = '0.47805858', U = '0.00334028', x0 = 3, w = 1.12, p2 = P(2), p3 = P(3), p4 = P(4), a = P(0), X = i => x0 + (i + .5) * w;
        const riga = (s, y, p, col, k = 6) => [...s].forEach((c, i) => { const via = i >= k; if (via && p > 0) rett(x0 + i * w + .06, y - .62, w - .12, 1.24, C.errore, { al: p * (1 - .6 * p4), pieno: .16, bordo: false, r: .1 }); scritta(c, [X(i), y], via && p > .5 ? C.errore : col, { ui: true, size: 40, al: a * (via ? 1 - .55 * p : 1), alone: false }); });
        ui('valore', [2.6, 11.2], C.muted, { al: a, align: 'right', size: 21 }); ui('incertezza', [2.75, 9.2], C.muted, { al: a, align: 'right', size: 21 }); riga(V, 11.2, p3, C.ink); riga(U, 9.2, p2, C.ink);
        const xc = x0 + 6 * w; seg([xc, 8.2], [xc, mix(8.2, 12.3, sp(p2, .3, 1))], C.stima, { al: p2, w: 3, dash: [8, 6] }); ui('taglio qui', [xc, 12.3], C.stima, { al: p2, dy: -15, size: 21 });
        const b = P(1) * (1 - p2); [['0.478 s⁻¹', 'si legge bene', C.stima], ['478·10⁻³ s⁻¹', 'si legge bene', C.stima], ['0.000478 ms⁻¹', 'bisogna contare gli zeri', C.errore]].forEach(([s, t, c], i) => { ui(s, [2.4, 6.4 - i * 1.4], C.ink, { al: b, align: 'left', size: 28 }); ui(t, [8.2, 6.4 - i * 1.4], c, { al: b, align: 'left', size: 23 }); });
        const giu = (s, y, p) => [...s].forEach((c, i) => { rett(x0 + i * w + .06, y - .66, w - .12, 1.32, C.dato, { al: p, pieno: .2, w: 1.4, r: .1 }); scritta(c, [X(i), y], C.ink, { ui: true, size: 40, al: p, alone: false }); });
        giu('0.4781', 6.2, p3); giu('0.0033', 4.5, p2); ui('±', [2.5, 4.5], C.ink, { al: p3, size: 34 });
        ui('0.4780|5…  sale a 0.4781', [xc + .25, 6.2], C.dato, { al: p3 * (1 - p4), align: 'left', size: 21 });
        formula(String.raw`(0.4781\pm0.0033)\,\mathrm{s^{-1}}`, [8, 2.2], { al: p4, size: 38, col: C.stima });
      }
    },

/* 18 */ {
      titolo: 'Prova tu: l’arrotondatore',
      stato: () => ({ v: 56.13127, lu: -.9345, c: 1 }),
      html: String.raw`
<p data-s="0">Muovi valore e incertezza. In rosso le cifre da buttare, in azzurro quelle che restano. <b>Prova a prevedere</b> il risultato prima di guardarlo.</p>
<div class="cursori" data-s="0"><label><span>valore</span> <input type="range" data-st="v" min="10.00317" max="99" step="0.12347"><output data-out="v"></output></label>
<label><span>incertezza</span> <input type="range" data-st="lu" min="-3" max="0.95" step="0.01137"><output data-out="u"></output></label>
<label><span>cifre tenute</span> <input type="range" data-st="c" min="1" max="2" step="1"><output data-out="c"></output></label></div>
<div class="uscita" data-s="0">Si scrive: <b data-out="ris" class="c-stima"></b><br><span class="small" data-out="cons"></span></div>
<p data-s="1">Allarga l’incertezza: il valore <b>perde cifre</b>, perché è lei che decide dove tagliare. Il valore, da solo, non sa quante cifre merita.</p>
<p data-s="2">Guarda l’asse in basso: arrotondare sposta il valore al massimo di mezza unità dell’ultima cifra tenuta, quindi resta <b>ben dentro la fascia</b>. Se però l’incertezza comincia per \(1\) lo spostamento si nota: per questo lì conviene tenere due cifre.</p>
<div class="box ricorda" data-s="3"><span class="tag">Il controllo in due secondi</span>Valore e incertezza devono avere <b>lo stesso numero di decimali</b>, la stessa unità e lo stesso esponente.</div>`,
      uscite: st => { const u = 10 ** st.lu, r = arrot(st.v, u, st.c), pr = String(+u.toPrecision(3)).replace(/[0.]/g, '')[0]; return { v: num(st.v, 5), u: num(u, 5), c: String(st.c), ris: `(${r.v} ± ${r.u}) mm`, cons: pr === '1' ? 'La prima cifra dell’incertezza è 1: qui conviene tenerne due.' : `La prima cifra dell’incertezza è ${pr}: di solito ne basta una.` }; },
      disegna(P, st) {
        const a = P(0), u = 10 ** st.lu, r = arrot(st.v, u, st.c), V = st.v.toFixed(5), U = u.toFixed(5).padStart(8, ' '), k = r.d ? 3 + r.d : 2, x0 = 4.2, w = 1.2;
        const riga = (s, y) => [...s].forEach((c, i) => { if (c === ' ') return; const via = i >= k; if (c !== '.' || !via) rett(x0 + i * w + .06, y - .66, w - .12, 1.32, via ? C.errore : C.dato, { al: a, pieno: via ? .12 : .2, bordo: false, r: .1 }); scritta(c, [x0 + (i + .5) * w, y], via ? C.errore : C.ink, { ui: true, size: 40, al: a * (via ? .55 : 1), alone: false }); });
        ui('valore', [3.7, 11.6], C.muted, { al: a, align: 'right', size: 22 }); ui('incertezza', [3.7, 9.8], C.muted, { al: a, align: 'right', size: 22 }); riga(V, 11.6); riga(U, 9.8); seg([x0 + k * w, 8.9], [x0 + k * w, 12.5], C.stima, { al: a, w: 3, dash: [8, 6] });
        ui(`(${r.v} ± ${r.u}) mm`, [8, 7.3], C.stima, { al: a, size: 44, ferma: true });
        const vr = +r.v, ur = +r.u, g = grafico({ x: [vr - 2.4 * ur, vr + 2.4 * ur], y: [0, 1], in: [1.6, 2.2, 12.8, 3] }).assi({ tx: [[vr - ur, (vr - ur).toFixed(r.d)], [vr, r.v], [vr + ur, (vr + ur).toFixed(r.d)]], ty: false, nx: '[mm]', al: a });
        rett(g.X(vr - ur), g.Y(0), g.X(vr + ur) - g.X(vr - ur), 2.1, C.stima, { al: a, pieno: .2, bordo: false }); g.vert(vr, C.stima, { al: a, y: .7, w: 3 });
        g.vert(st.v, C.dato, { al: a, y: .42, w: 3 }); punto(g.p(st.v, .42), C.dato, { al: a, r: 7 }); ui('prima di arrotondare', g.p(st.v, .42), C.dato, { al: a, align: st.v >= vr ? 'left' : 'right', dx: st.v >= vr ? 12 : -12, size: 20 }); ui('arrotondato', g.p(vr, .7), C.stima, { al: a, dy: -15, size: 20 });
      }
    },

/* 19 */ {
      titolo: 'Le scritture che costano punti',
      dur: { 1: 1 },
      html: String.raw`
<p data-s="0">Nelle correzioni il docente ha segnalato <b>unità dimenticate</b> e <b>troppe cifre</b>. Per ogni riga chiediti che cosa non va, poi vai avanti.</p>
<p data-s="1"><b>Troppe cifre.</b> Svolgo il primo: \(v=12.3456\), \(u=0.0789\unit{m/s}\). Una cifra sull’incertezza: \(0.08\), secondo decimale. Valore al secondo decimale: \(12.35\). (Con due cifre: \(12.346\pm0.079\), corretto anche questo.)</p>
<p data-s="2"><b>Decimali diversi.</b> Se l’incertezza arriva ai decimi, anche il valore si ferma ai decimi.</p>
<p data-s="3"><b>Niente unità.</b> Vale anche per le deviazioni standard e per i parametri di una retta.</p>
<p data-s="4"><b>Esponenti diversi.</b> Costringi chi legge a fare i conti. Raccogli lo stesso \(10^n\).</p>
<p data-s="5"><b>Niente incertezza.</b> Senza, il risultato non si può confrontare con nulla: è il problema della prima slide.</p>
<div class="box esame" data-s="6"><span class="tag">Al parziale</span>Scrivi sempre formula, numeri dentro la formula, risultato con incertezza e unità. Un risultato solo numerico viene penalizzato.</div>`,
      disegna(P) {
        const R = [['12.3456 ± 0.0789 m/s', 'troppe cifre', '(12.35 ± 0.08) m/s'], ['(56.13 ± 0.1) mm', 'decimali diversi', '(56.1 ± 0.1) mm'], ['56.13 ± 0.12', 'manca l’unità', '(56.13 ± 0.12) mm'], ['(1.53·10⁻¹⁰ ± 2·10⁻¹³) pm', 'esponenti diversi', '(1.530 ± 0.002)·10⁻¹⁰ pm'], ['g = 9.83 m/s²', 'manca l’incertezza', '(9.83 ± 0.01) m/s²']];
        ui('scritto così', [4.1, 13], C.muted, { al: P(0), size: 21 }); ui('corretto', [11.9, 13], C.muted, { al: P(1), size: 21 });
        R.forEach(([s, e, g], i) => { const y = 11.4 - i * 2.35, q = P(i + 1); rett(.6, y - .8, 7, 1.6, q > .5 ? C.errore : C.ink, { al: P(0), pieno: .05 + .08 * q, r: .15, w: 1.6 }); scritta(s, [4.1, y + .25 * q], C.ink, { ui: true, size: 21, al: P(0), alone: false }); scritta(e, [4.1, y - .42], C.errore, { ui: true, size: 18, al: q, alone: false });
          freccia([7.75, y], [8.35, y], C.muted, { al: q, w: 2.4 }); rett(8.5, y - .8, 6.9, 1.6, C.stima, { al: q, pieno: .14, r: .15, w: 1.8 }); scritta(g, [11.95, y], C.ink, { ui: true, size: 23, al: q, alone: false }); });
      }
    },

/* 20 */ {
      titolo: 'Esempio completo: calibro contro micrometro',
      dur: { 1: 3 },
      html: String.raw`
<p data-s="0">Torniamo al cubo. Il <b>calibro</b> dà \(\dato{56.13}\), con \(0.12\unit{mm}\) di incertezza casuale e \(0.025\unit{mm}\) di errore di lettura.</p>
<p data-s="1">Il <b>micrometro</b> legge più fine e ha una frizione che rende la stretta più regolare. Tredici misure, tutte fra \(\due{56.01}\) e \(\due{56.06}\).</p>
<p data-s="2">Media e deviazione standard: \[\bar x=56.0446,\quad s=0.0166\unit{mm}\] Balla sette volte meno del calibro: è molto più <b>preciso</b>.</p>
<div class="box ricorda" data-s="3"><span class="tag">I risultati</span>\[\dato{x_\text{cal}=56.13\pm0.12\pm0.025}\] \[\due{x_\text{mic}=56.045\pm0.017\pm0.005}\] in mm: prima l’incertezza casuale, poi l’errore di lettura.</div>
<p data-s="4">Ma i due centri distano \(0.087\unit{mm}\). Il calibro sta quasi sempre <b>più in alto</b>. Più preciso non vuol dire più accurato: chi dei due ha ragione?</p>
<div class="box att" data-s="5"><span class="tag">Refusi nelle slide</span>La media del micrometro è scritta \(56.044\); da \(56.0446\) si arrotonda a \(56.045\). Per il calibro c’è \(s=0.11\) invece di \(0.12\) e, in una slide, \(\pm0.03\) per la lettura invece di \(\pm0.025\).</div>`,
      disegna(P) {
        const T = [55.95, 56, 56.05, 56.1, 56.15, 56.2, 56.25], X = [55.92, 56.29], g = grafico({ x: X, y: [0, 1], in: [1.3, 8.2, 13.4, 4] }).assi({ tx: T, ty: false, dx: 2, al: P(0) }), h = grafico({ x: X, y: [0, 1], in: [1.3, 2.2, 13.4, 4] }).assi({ tx: T, ty: false, dx: 2, nx: 'lato del cubo   [mm]', al: P(1) });
        const fascia = (k, m, s, y, c, al) => { rett(k.X(m - s), k.Y(0), k.X(m + s) - k.X(m - s), y, c, { al, pieno: .16, bordo: false }); seg([k.X(m), k.Y(0)], [k.X(m), k.Y(0) + y], c, { al, w: 3 }); };
        fascia(g, mC, sC, 2.2, C.dato, P(2)); fascia(h, mM, sM, 2.9, C.due, P(2));
        cade(g, pila(CAL, .05), P(0), g.Y(0) + .26, .46, C.dato, { r: 7, scia: 2, alto: 2 }); cade(h, pila(MIC, .01), P.lin(1), h.Y(0) + .26, .46, C.due, { r: 7, scia: 2 });
        ui('calibro', [1.3, 12], C.dato, { al: P(0), align: 'left', size: 24 }); ui('micrometro', [14.7, 5.4], C.due, { al: P(1), align: 'right', size: 24 });
        ui('56.13 ± 0.12', [g.X(mC), g.Y(0) + 2.2], C.ink, { al: P(2), dy: -17, size: 23 }); ui('56.045 ± 0.017', [h.X(mM + sM), h.Y(0) + 2.4], C.ink, { al: P(2), align: 'left', dx: 14, size: 23 });
        const p4 = P(4), yy = 6.35; seg([g.X(mC), 8.2], [g.X(mC), 6], C.dato, { al: p4, w: 1.8, dash: [5, 6] }); seg([h.X(mM), 5.1], [h.X(mM), 6.7], C.due, { al: p4, w: 1.8, dash: [5, 6] }); freccia([h.X(mM), yy], [g.X(mC), yy], C.errore, { al: p4, doppia: true, w: 3 }); ui('0.087', [(h.X(mM) + g.X(mC)) / 2, yy], C.errore, { al: p4, dy: 18, size: 23 });
      }
    },

/* 21 */ {
      titolo: 'Smascherare un errore sistematico',
      stato: () => ({ F: .75 }), dur: { 1: 1.8 },
      html: String.raw`
<p data-s="0">Un sospetto: il cubo è di plastica, e quando lo stringo <b>si comprime</b>. Né il calibro né il micrometro mi dicono quanta forza sto usando.</p>
<p data-s="1">Più stringo, più la lettura <b>scende</b>: la misura è una <b>sottostima</b>. Prova (disegno qualitativo, deformazione esagerata).</p>
<div class="cursori" data-s="1"><label><span>forza</span> <input type="range" data-st="F" min="0" max="1" step="0.01"><output data-out="F"></output></label></div>
<p data-s="2">È un puro errore sistematico? <b>No</b>. La forza non è controllata: sposta tutte le letture dalla stessa parte (sistematico), ma ogni volta di una quantità diversa (casuale). Rimedio: definire meglio il <b>misurando</b>, per esempio “lato del cubo non sottoposto a forze”.</p>
<p data-s="3">Se è così, \(56.25\unit{mm}\) è la lettura con <b>meno forza</b>, la più vicina al vero. Stimo il bias del micrometro: \[\errore{\eta}=56.04-56.25=-0.21\approx-0.2\unit{mm}\] Negativo: sottostima. È una stima grossolana, dipende dall’ipotesi.</p>
<p data-s="4"><b>La prova del nove</b>: un oggetto <b>rigido</b>. Calibro \(52.750\pm0.025\), micrometro \(52.780\pm0.005\unit{mm}\). Ora i due strumenti concordano entro l’errore di lettura: il problema era la compressione. (La slide scrive “m” al posto di “mm”.)</p>
<div class="box ricorda" data-s="5"><span class="tag">Conclusione</span>\[\langle x\rangle=56.04\pm0.02\unit{mm}\] \[\eta_\text{compressione}\approx-0.2\unit{mm}\] Il sistematico è <b>dieci volte</b> l’incertezza casuale. Senza cambiare esperimento non l’avremmo mai visto.</div>`,
      uscite: st => ({ F: st.F < .1 ? 'nulla' : st.F < .4 ? 'debole' : st.F < .75 ? 'media' : 'forte' }),
      disegna(P, st) {
        const a = P(0), p4 = P(4), F = st.F * P(1), L = 5.4 - 1.2 * F * (1 - p4), xs = 3.6, y = 8 - 2.6 * (1 - P(1)), xd = xs + L, hc = 3.3;
        rett(xs, y, L, hc, C.teoria, { al: a, pieno: .26, r: .15, w: 2.2 }); for (const q of [1, 2]) { seg([xs + L * q / 3, y], [xs + L * q / 3, y + hc], C.teoria, { al: a * .5, w: 1.4 }); seg([xs, y + hc * q / 3], [xd, y + hc * q / 3], C.teoria, { al: a * .5, w: 1.4 }); }
        rett(xs - .6, y - .3, .6, hc + 1.7, C.ink, { al: a, pieno: .14, w: 1.8, r: .06 }); rett(xd, y - .3, .6, hc + 1.7, C.ink, { al: a, pieno: .14, w: 1.8, r: .06 }); rett(xs - .6, y + hc + 1, 11, .55, C.ink, { al: a, pieno: .1, w: 1.8, r: .06 });
        if (F > .03) { freccia([xd + .75 + 2.6 * F, y + 1.6], [xd + .72, y + 1.6], C.errore, { al: P(1), w: 4 }); freccia([xs - .75 - 2.2 * F, y + 1.6], [xs - .72, y + 1.6], C.errore, { al: P(1), w: 4 }); } ui('forza', [xd + 1, y + 1.6], C.errore, { al: P(1), align: 'left', dy: 24, size: 22 });
        for (const q of [xs, xs + 5.4]) seg([q, y - .4], [q, 7.2], C.muted, { al: P(1) * .8, w: 1.4, dash: [4, 5] }); ui(p4 > .5 ? 'oggetto rigido: non cede' : 'lato a riposo', [xs + 2.7, 7.35], p4 > .5 ? C.ink : C.muted, { al: P(1), size: 20 });
        /* asse delle letture */
        const b = P(1) * (1 - p4), g = grafico({ x: [55.92, 56.29], y: [0, 1], in: [1.3, 2.1, 13.4, 3.4] }).assi({ tx: [55.95, 56, 56.05, 56.1, 56.15, 56.2, 56.25], dx: 2, ty: false, nx: 'lettura   [mm]', al: b });
        const l = 56.25 - .3 * F; pila(CAL, .05).forEach(([x, h]) => punto([g.X(x), g.Y(0) + .26 + .44 * h], C.dato, { al: b * P(2), r: 7 })); ui('letture del calibro', [g.X(56.15), g.Y(0) + 1.1], C.dato, { al: b * P(2) * (1 - P(3)), dy: -18, size: 21 });
        seg([g.X(l), 2.1], [g.X(l), 4.5], C.teoria, { al: b * (1 - P(3)), w: 3 }); ui('lettura', [g.X(l), 4.5], C.teoria, { al: b * (1 - P(3)), dy: -14, size: 22 });
        const p3 = P(3) * (1 - p4); g.vert(56.25, C.teoria, { al: p3, y: .85, w: 3 }); g.vert(56.04, C.due, { al: p3, y: .85, w: 3 }); ui('56.25 poca forza', g.p(56.25, .85), C.teoria, { al: p3, dy: -15, dx: -20, size: 21 }); ui('56.04 micrometro', g.p(56.04, .85), C.due, { al: p3, dy: -15, size: 21 }); freccia(g.p(56.25, .6), g.p(56.04, .6), C.errore, { al: p3, w: 3.4 }); ui('η ≈ −0.2', g.p(56.145, .6), C.errore, { al: p3, dy: 19, size: 23 });
        const k = grafico({ x: [52.71, 52.8], y: [0, 1], in: [1.3, 2.1, 13.4, 3.4] }).assi({ tx: [52.72, 52.74, 52.76, 52.78, 52.8], dx: 2, ty: false, nx: 'oggetto rigido   [mm]', al: p4 }); k.errore(52.75, .62, .025, 0, C.dato, { al: p4 }); k.errore(52.78, .28, .005, 0, C.due, { al: p4 }); ui('calibro', k.p(52.75, .62), C.dato, { al: p4, dy: -18, size: 22 }); ui('micrometro', k.p(52.774, .28), C.due, { al: p4, align: 'right', size: 22 }); seg(k.p(52.775, 0), k.p(52.775, .85), C.stima, { al: p4, w: 1.8, dash: [5, 6] }); ui('si toccano', k.p(52.775, .85), C.stima, { al: p4, dy: -13, size: 21 });
      }
    },

/* 22 */ {
      titolo: 'E se lo strumento si scalda?',
      stato: () => ({ dT: 16 }), dur: { 1: 2 },
      html: String.raw`
<p data-s="0">Altro sospetto: la mia mano è a \(36\unit{°C}\), il laboratorio a \(20\unit{°C}\). L’acciaio scaldato <b>si allunga</b>, e con lui la scala. Di quanto sbaglio?</p>
<p data-s="1">Scaldo la scala: le tacche si allontanano, quindi lo stesso oggetto copre <b>meno tacche</b>. Leggo un valore <b>più piccolo</b> del vero. (Disegno esagerato 500 volte.)</p>
<div class="cursori" data-s="1"><label><span>\(\Delta T\)</span> <input type="range" data-st="dT" min="0" max="30" step="1"><output data-out="dT"></output></label></div>
<div class="uscita" data-s="1">lettura reale, senza esagerare: <b data-out="let"></b></div>
<div class="box def" data-s="2"><span class="tag">Dilatazione termica</span>\[\frac{\Delta L}{L}=\alpha\,\Delta T\] \(L\): lunghezza; \(\Delta T\): variazione di temperatura; \(\alpha\): coefficiente di dilatazione, per l’acciaio \(1.2\cdot10^{-5}\unit{°C^{-1}}\).</div>
<p data-s="3">Caso peggiore, \(\Delta T=36-20=16\unit{°C}\) e \(L=56\unit{mm}\): \[\Delta L=1.2\cdot10^{-5}\cdot16\cdot56\approx0.01\unit{mm}\] cioè \(\errore{\eta_\text{max}}\approx-0.01\unit{mm}\), una sottostima.</p>
<p data-s="4"><b>Conta o no?</b> È il doppio dell’errore di lettura del micrometro, ma venti volte meno della compressione. Prima di correggere un effetto, <b>confronta gli ordini di grandezza</b>.</p>
<div class="box spiega" data-s="5"><span class="tag">In laboratorio</span>La temperatura influisce sugli strumenti meccanici e ancora di più su quelli elettronici: nel protocollo va scritto il suo intervallo. Un diffrattometro ad alta risoluzione (incertezza sistematica massima \(\pm0.002°\)) lavora in una stanza tenuta a \(23.0\pm0.1\unit{°C}\).</div>`,
      uscite: st => ({ dT: st.dT + ' °C', let: (56 / (1 + 1.2e-5 * st.dT)).toFixed(4) + ' mm' }),
      disegna(P, st) {
        const a = P(0), x0 = 1.1, k = .168, dT = st.dT * P(1), oy = -2.4 * (1 - P(4)), f = 1 + 1.2e-5 * dT * 500, X = (v, m) => x0 + v * k * m, p4 = P(4);
        rett(x0, 11.2 + oy, 56 * k, 1, C.teoria, { al: a, pieno: .3, w: 2, r: .06 }); ui('oggetto: 56 mm', [x0 + 28 * k, 11.7 + oy], C.ink, { al: a, size: 22 });
        const scala = (y, m, c, al, t) => { rett(x0, y, 71 * k * m, 1.25, c, { al, pieno: .12, w: 1.8, r: .06 }); for (let v = 0; v <= 70; v += 2) seg([X(v, m), y + 1.25], [X(v, m), y + 1.25 - (v % 10 ? .25 : .45)], c, { al, w: 1.5 }); for (let v = 0; v <= 70; v += 10) scritta(v, [X(v, m) + (v ? 0 : .2), y + .42], C.ink, { ui: true, size: 18, al }); ui(t, [15.1, y - .42], c, { al, align: 'right', size: 21 }); };
        scala(9 + oy, 1, C.dato, a, 'scala a 20 °C'); scala(6.1 + oy, f, C.errore, P(1), `scala a ${num(20 + dT, 0)} °C`);
        const xe = x0 + 56 * k; seg([xe, 11.2 + oy], [xe, (P(1) > .3 ? 7.35 : 10.25) + oy], C.teoria, { al: a, w: 2, dash: [5, 5] }); punto([xe, 10.25 + oy], C.dato, { al: a, r: 6 }); punto([xe, 7.35 + oy], C.errore, { al: P(1), r: 6 });
        ui('qui il bordo segna meno', [xe, 7.35 + oy], C.errore, { al: P(1) * (dT > 3 ? 1 : 0), dy: -20, dx: -14, align: 'right', size: 21 });
        const B = [[.005, 'lettura del micrometro 0.005', C.dato], [.01075, 'dilatazione 0.011', C.errore], [.21, 'compressione 0.21', C.teoria]]; B.forEach(([v, t, c], i) => { const y = 3.9 - i * 1.25, q = sp(p4, i * .2, i * .2 + .6); rett(x0, y, 60 * v * q, .8, c, { al: p4, pieno: .5, w: 1.4, r: .05 }); ui(t, [x0 + 60 * v * (i < 2 ? 1 : 0) + (i < 2 ? .3 : 6.3), y + .4], C.ink, { al: p4, align: i < 2 ? 'left' : 'center', size: 21 }); });
        ui('errori a confronto   [mm]', [15.1, 4.3], C.muted, { al: p4, align: 'right', size: 20 });
      }
    },

/* 23 */ {
      titolo: 'Otto misure non bastano a vedere la forma',
      dur: { 1: 5, 2: 1.6 },
      html: String.raw`
<p data-s="0">Ultima domanda sul calibro: gli errori casuali sono distribuiti <b>come</b>? Con otto punti non si capisce niente.</p>
<p data-s="1">Aggiungo misure simulate, con la stessa media e la stessa dispersione, fino a \(\dato{200}\). Cadono, si impilano, e una <b>forma</b> comincia a uscire.</p>
<p data-s="2">Chiudo ogni pila in un rettangolo alto quanto il numero di misure: è un <b>istogramma</b>. Come si costruisce e che cosa si legge è il tema dell’<b>episodio 2</b>.</p>
<p data-s="3">La curva ocra è la forma verso cui tende: la <b>gaussiana</b>, che incontrerai nell’episodio 8.</p>
<div data-s="4"><p>La strada del corso, da qui in poi:</p><ol start="0"><li><b>Metrologia</b>: il vocabolario di oggi;</li><li><b>Probabilità</b>: definizioni e teoremi;</li><li><b>Statistica descrittiva</b>: le distribuzioni, come se conoscessimo <i>tutte</i> le misure possibili (la <b>popolazione</b>);</li><li><b>Stime</b>: ho solo un <b>campione</b>, che cosa posso dire?</li><li><b>Test</b>: i dati sono compatibili con un valore o con una legge? Con che livello di confidenza?</li></ol></div>
<p data-s="4">La statistica gestisce gli errori casuali. Per i sistematici servono analisi dello strumento, senso fisico e buone procedure.</p>`,
      disegna(P) {
        const a = P(0), g = grafico({ x: [55.7, 56.55], y: [0, 40], in: [1.4, 2, 13.2, 10] }).assi({ tx: [55.7, 55.8, 55.9, 56, 56.1, 56.2, 56.3, 56.4, 56.5], ty: false, nx: 'lato del cubo   [mm]', al: a }), q = .05, dy = .25;
        const T = [...CAL, ...TANTE.slice(8)], pos = pila(T, q), f = P.lin(1), n = 8 + f * 208, cont = {}; pos.forEach(([x]) => { const j = Math.round(x / q); cont[j] = (cont[j] || 0) + 1; });
        const ks = Object.keys(cont).map(Number); ks.forEach(j => rett(g.X((j - .5) * q) + .02, 2, g.X(q) - g.X(0) - .04, (cont[j] * dy + .02) * P(2), C.dato, { al: P(2), pieno: .42, w: 1.6, r: .04 }));
        pos.forEach(([x, h], i) => { const u = i < 8 ? 1 : clamp((n - i) / 8); if (u > 0) punto([g.X(x), mix(2.14 + dy * h + 3, 2.14 + dy * h, ease(u))], C.dato, { r: 5, al: a * Math.min(1, u * 3) * (1 - .55 * P(2)), anello: false }); });
        const G = []; for (let i = 0; i <= 160; i++) { const x = 55.72 + i * .005; G.push([g.X(x), 2 + 200 * q * dy * pdfN(x, 56.13, .12)]); } spezzata(G, C.teoria, { fino: P(3), w: 3.6 });
        ui('gaussiana', [g.X(56.29), 2 + 200 * q * dy * pdfN(56.27, 56.13, .12)], C.teoria, { al: P(3), align: 'left', dx: 10, size: 23 });
        didascalia(`misure: ${Math.min(200, Math.max(8, Math.floor(n)))}`, a);
      }
    },

/* 24 */ {
      titolo: 'Mettiti alla prova',
      html: String.raw`
<p data-s="0">Rispondi, poi vai avanti per la spiegazione.</p>
<div class="domanda" data-s="0"><p><b>1.</b> Una bilancia ha lo zero spostato di \(+50\unit{g}\). Peso cento volte un oggetto da \(200\unit{g}\) e faccio la media. Che cosa ottengo?</p>
<button data-r="no">Circa 200 g: gli errori si compensano</button><button data-r="si">Circa 250 g</button><button data-r="no">Circa 205 g: l’errore si divide per √100</button></div>
<p data-s="1">Circa \(250\unit{g}\). A compensarsi, e a ridursi come \(1/\sqrt N\), sono solo gli errori <b>casuali</b>. Quello sistematico è uguale in tutte le pesate, quindi resta identico nella media.</p>
<div class="domanda" data-s="1"><p><b>2.</b> Con poche misure trovi \(4.5678\unit{s}\) con incertezza \(0.0321\unit{s}\). Come lo scrivi?</p>
<button data-r="no">(4.568 ± 0.03) s</button><button data-r="si">(4.57 ± 0.03) s</button><button data-r="no">4.57 ± 0.03</button></div>
<p data-s="2">\(0.0321\to0.03\): ci si ferma al secondo decimale. Lì si taglia anche il valore: \(4.57\). La prima risposta ha decimali diversi, l’ultima non ha l’unità.</p>
<div class="domanda" data-s="2"><p><b>3.</b> Un cronometro digitale, che arrotonda al decimo, segna \(12.3\unit{s}\). Per il solo errore di lettura, il valore vero sta…</p>
<button data-r="no">fra 12.2 e 12.4 s</button><button data-r="si">fra 12.25 e 12.35 s</button><button data-r="no">è 12.3 s esatti</button></div>
<p data-s="3">La risoluzione è \(0.1\unit{s}\), quindi l’errore massimo di lettura è <b>metà</b>: \(\pm0.05\unit{s}\).</p>
<div class="domanda" data-s="3"><p><b>4.</b> Ripeti otto volte e trovi otto valori <b>identici</b>. Quindi la misura…</p>
<button data-r="no">è senza errore</button><button data-r="no">è accurata</button><button data-r="si">è ripetibile, e basta</button></div>
<p data-s="4">È il caso della cordella: sempre \(56.0\), ma con \(\pm0.25\unit{mm}\) di lettura. E un eventuale sistematico, dai soli dati, non si vedrebbe.</p>
<div class="box ricorda" data-s="4"><span class="tag">In tre righe</span>Un risultato è valore, incertezza e unità, con gli stessi decimali. Ripetere riduce il casuale, mai il sistematico: per quello servono riferimenti e metodi diversi. Prossimo passo: raccogliere tante misure e guardarne la forma, con gli <b>istogrammi</b> (episodio 2).</div>`,
      disegna(P) {
        const p = [0, 1, 2, 3, 4].map(k => P(k)), a1 = p[0] * (1 - p[2]);
        /* 1: bilancia */
        const A = p[0] * (1 - sp(p[1], .9, 1) * 0) * (1 - p[2]); if (A > 0) { const g = grafico({ x: [180, 280], y: [0, 1], in: [1.4, 2.4, 13.2, 8.6] }).assi({ tx: [180, 200, 220, 240, 260, 280], ty: false, nx: 'massa   [g]', al: A }); g.vert(200, C.teoria, { al: A, y: .9, w: 3 }); ui('massa vera 200', g.p(200, .9), C.teoria, { al: A, dy: -15, size: 22 }); pila(ZZ[0].slice(0, 100).map(z => 250 + 5 * z), 2).forEach(([x, h]) => punto([g.X(x), g.Y(0) + .24 + .34 * h], C.dato, { al: A * p[1], r: 6 })); ui('?', g.p(238, .45), C.ink, { al: A * (1 - p[1]), size: 60 }); freccia(g.p(200, .72), g.p(250, .72), C.errore, { al: A * p[1], w: 3.4 }); ui('+50 in ogni pesata', g.p(225, .72), C.errore, { al: A * p[1], dy: -18, size: 22 }); }
        /* 2: cifre */
        const B = p[2] * (1 - p[3]); if (B > 0) { const x0 = 4.6, w = 1.25; [['4.5678', 11], ['0.0321', 9]].forEach(([s, y]) => [...s].forEach((c, i) => { const via = i >= 4; rett(x0 + i * w + .06, y - .68, w - .12, 1.36, via ? C.errore : C.dato, { al: B, pieno: via ? .12 : .2, bordo: false, r: .1 }); scritta(c, [x0 + (i + .5) * w, y], via ? C.errore : C.ink, { ui: true, size: 42, al: B * (via ? .55 : 1), alone: false }); })); seg([x0 + 4 * w, 8], [x0 + 4 * w, 12], C.stima, { al: B, w: 3, dash: [8, 6] }); ui('valore', [4.2, 11], C.muted, { al: B, align: 'right', size: 22 }); ui('incertezza', [4.2, 9], C.muted, { al: B, align: 'right', size: 22 }); freccia([8, 7.4], [8, 6], C.muted, { al: B, w: 2.6 }); ui('(4.57 ± 0.03) s', [8, 4.6], C.stima, { al: B, size: 46 }); }
        /* 3: cronometro */
        const D = p[3] * (1 - p[4]); if (D > 0) { const g = grafico({ x: [12.18, 12.42], y: [0, 1], in: [1.4, 3.6, 13.2, 3.4] }).assi({ tx: [12.2, 12.25, 12.3, 12.35, 12.4], dx: 2, ty: false, nx: 'tempo vero   [s]', al: D }); rett(5.4, 9.4, 5.2, 2.2, C.dato, { al: D, pieno: .1, r: .25, w: 2 }); ui('12.3 s', [8, 10.5], C.ink, { al: D, size: 46, ferma: true }); rett(g.X(12.25), g.Y(0), g.X(12.35) - g.X(12.25), 1.7, C.dato, { al: D, pieno: .3, w: 1.6 }); graffa(g.X(12.25), g.X(12.35), 5.6, C.dato, { al: D, testo: 'tutti questi segnano 12.3', ui: true, size: 22 }); }
        /* 4: cordella */
        const E = p[4]; if (E > 0) { const g = grafico({ x: [55.62, 56.48], y: [0, 1], in: [1.4, 2.8, 13.2, 7.6] }).assi({ tx: [55.7, 55.8, 55.9, 56, 56.1, 56.2, 56.3, 56.4], ty: false, nx: 'lato del cubo   [mm]', al: E }); rett(g.X(55.75), g.Y(0), g.X(56.25) - g.X(55.75), 5.4, C.due, { al: E, pieno: .16, bordo: false }); pila(COR, .05).forEach(([x, h]) => punto([g.X(x), g.Y(0) + .3 + .56 * h], C.due, { al: E, r: 9 })); freccia([g.X(55.75), 8.6], [g.X(56.25), 8.6], C.ink, { al: E, doppia: true, w: 2.6 }); ui('errore di lettura ± 0.25', [g.X(56), 8.6], C.ink, { al: E, dy: -18, size: 23 }); ui('8 valori identici', [g.X(56.02), 5], C.due, { al: E, align: 'left', dx: 12, size: 22 }); }
      }
    }
    ]
  });
}
