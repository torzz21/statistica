/* Episodio 2 · Dai dati all'istogramma (capitolo 2 del riassunto) */
{
  const { C, clamp, mix, sp, num, somma, media, caso, seg, spezzata, poligono, rett, punto, cerchio, freccia, graffa, testo, scritta, didascalia, formula, grafico, tabella } = M;

  /* conti su una tabella di frequenze: N, media, somma dei quadrati, s, cumulate, mediana (dato centrale) */
  const conti = (x, n) => {
    const N = somma(n), m = somma(x.map((v, j) => v * n[j])) / N, Q = somma(x.map((v, j) => n[j] * (v - m) ** 2)), L = x.flatMap((v, j) => Array(n[j]).fill(v)); let c = 0;
    return { N, m, Q, s: Math.sqrt(Q / (N - 1)), cum: n.map(k => c += k), med: (L[Math.floor((N - 1) / 2)] + L[Math.floor(N / 2)]) / 2 };
  };
  const mescola = (v, seme) => { const r = caso(seme), a = v.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* posto di ogni dato nella sua colonna: [colonna, piano] */
  const impila = (v, x) => { const h = x.map(() => 0); return v.map(a => { const j = x.indexOf(a); return [j, h[j]++]; }); };
  const PEDICI = '₀₁₂₃₄₅₆₇₈₉', ped = k => String(k).split('').map(c => PEDICI[+c]).join('');

  /* esempio guida: 14 tempi in secondi (slide 7 e 12 della lezione) */
  const XT = [2.02, 2.03, 2.04, 2.05, 2.06], NT = [1, 3, 5, 3, 2], T = conti(XT, NT);
  const TEMPI = [2.04, 2.03, 2.05, 2.04, 2.06, 2.04, 2.02, 2.03, 2.05, 2.04, 2.03, 2.06, 2.05, 2.04], PT = impila(TEMPI, XT);
  /* esercizio: raggi X, prima prova 2025 */
  const XR = [149, 151, 153, 155, 157], NR = [4, 22, 41, 27, 6], RX = conti(XR, NR);
  const RAGGI = mescola(XR.flatMap((v, j) => Array(NR[j]).fill(v)), 5), PR = impila(RAGGI, XR);

  /* popolazione simulata e campioni di 14 misure */
  const rp = caso(21), POP = []; while (POP.length < 420) { const x = rp.gauss(9, 2.1), y = 8.2 + 4 * rp(); if (x > 3 && x < 15.2) POP.push([x, y]); }
  const CAMP = Array.from({ length: 12 }, (_, k) => mescola(POP.map((_, i) => i), 60 + k).slice(0, 14));

  /* re-binning: 100 misure con risoluzione 0.01, fra 7.5 e 12; conti in centesimi */
  const rb = caso(8), REB = []; while (REB.length < 100) { const u = Math.round(rb.gauss(9.8, .85) * 100); if (u >= 750 && u < 1200) REB.push(u); }
  const LARGH = [1, 2, 5, 10, 25, 50, 75, 150, 225], REBIN = LARGH.map(w => { const n = Array(450 / w).fill(0); REB.forEach(u => n[Math.floor((u - 750) / w)]++); return { w: w / 100, x: n.map((_, k) => 7.495 + (k + .5) * w / 100), n, max: Math.max(...n) }; });

  /* dieci lunghezze (slide 13) */
  const DIECI = [9.50, 9.73, 9.99, 10.04, 10.24, 10.72, 10.78, 11.10, 11.14, 11.50];
  /* istogramma della slide 16 e uno simmetrico con lo stesso N = 28 */
  const X16 = [15, 25, 35, 45, 55, 65, 75, 85, 95], N16 = [1, 1, 2, 3, 4, 6, 7, 3, 1], NSI = [1, 2, 3, 5, 6, 5, 3, 2, 1], A16 = conti(X16, N16), ASI = conti(X16, NSI);
  /* tre istogrammi con la stessa moda e la stessa mediana (slide 21) */
  const XV = [-13, -11, -9, -7, -5, -3, -1, 1, 3, 5, 7], TRE = [[0, 0, 0, 1, 0, 4, 5, 4, 3, 2, 1], [0, 1, 1, 1, 0, 2, 5, 4, 3, 2, 1], [1, 1, 1, 1, 0, 1, 5, 4, 4, 2, 0]];
  /* cinque misure per gli scarti */
  const CINQUE = [4, 7, 5, 9, 5], SC = CINQUE.map(v => v - 6);
  /* frequenza relativa di un valore al crescere di N */
  const rc = caso(14), CONV = []; { let k = 0; for (let i = 1; i <= 1000; i++) { if (rc() < .35) k++; if (i % 5 === 0 || i < 40) CONV.push([i, k / i]); } }

  LEZIONE({
    id: 'ep02', slides: [

/* 1 */ {
      titolo: 'Cento numeri non dicono niente',
      dur: { 1: 5 },
      html: String.raw`
<p class="lead" data-s="0">Un rivelatore di raggi X ha misurato \(\dato{100}\) volte una lunghezza d’onda, in picometri. Ecco i numeri, in ordine sparso. Che cosa ci vedi? Quasi niente.</p>
<p data-s="1">Adesso ogni numero diventa un <b>mattoncino</b> e va a impilarsi sopra il proprio valore. Gli stessi 100 dati, ma ora hanno una forma: è un <b>istogramma</b>.</p>
<p data-s="2">Con la forma davanti vengono due domande naturali: <b>dove</b> stanno i dati, e <b>quanto</b> sono sparsi? Tutto l’episodio serve a rispondere con due numeri.</p>
<div data-s="3"><p>Alla fine saprai:</p><ul>
<li>costruire e leggere un istogramma, scegliendo bene le <b>classi</b>;</li>
<li>trovare <b>moda, mediana e media</b> da una tabella, e dire perché sono diverse;</li>
<li>calcolare la <b>deviazione standard</b> \(\stima{s}\) senza dimenticare le frequenze;</li>
<li>svolgere la prima metà dell’esercizio 2 del parziale, proprio su questi 100 dati.</li></ul></div>`,
      disegna(P) {
        const g = grafico({ x: [147.5, 158.5], y: [0, 46], in: [1.7, 1.9, 13.3, 10.1] }).assi({ tx: XR, nx: 'lunghezza d’onda   [pm]', ny: 'numero di misure', al: P(1) });
        const w = g.X(150) - g.X(148), h = g.Y(1) - g.Y(0), t = P.lin(1);
        RAGGI.forEach((v, i) => {
          const q = sp(t, .8 * i / 100, .8 * i / 100 + .2), [j, k] = PR[i], c = [1.1 + 1.4 * (i % 10), 12.1 - 1.2 * Math.floor(i / 10), 1.2, .9];
          const r = mix(c, [g.X(XR[j] - 1) + .03, g.Y(k), w - .06, h], q); rett(...r, C.dato, { al: P(0), pieno: mix(.1, .55, q), w: 1, r: .05 });
          scritta(v, [r[0] + r[2] / 2, r[1] + r[3] / 2], C.ink, { ui: true, size: 18, al: P(0) * clamp(1 - 2 * q), alone: false });
        });
        g.vert(RX.m, C.stima, { al: P(2), da: 17, y: 43.5, w: 3, testo: 'dove?', ui: true, size: 24 });
        freccia(g.p(RX.m - RX.s, 12), g.p(RX.m + RX.s, 12), C.ink, { al: P(2), doppia: true, w: 3 }); testo('quanto sparsi?', g.p(RX.m, 12), C.ink, { al: P(2), ui: true, size: 24, dy: -20 });
      }
    },

/* 2 */ {
      titolo: 'Campione e popolazione',
      stato: () => ({ k: 1 }), dur: { 1: 3 },
      html: String.raw`
<p data-s="0">Immagina di ripetere la stessa misura <b>all’infinito</b>. L’insieme di tutte le misure possibili si chiama <b>popolazione</b>. Nella realtà non la vedrai mai per intero: qui è la nuvola \(\teoria{\text{ocra}}\).</p>
<p data-s="1">Tu fai solo \(\dato{N}\) misure, per esempio 14: ne peschi alcune a caso. È il tuo <b>campione</b>.</p>
<div class="box def" data-s="2"><span class="tag">Campione e popolazione</span>Il <b>campione</b> è l’insieme di \(N\) misure ripetute \[\dato{\{x_i\}_{i=1}^{N}}=\dato{x_1,x_2,\dots,x_N}\] L’indice \(i\) conta le <b>misure</b>, nell’ordine in cui le fai. La <b>popolazione</b> è il caso ideale \(\teoria{N\to\infty}\).</div>
<p data-s="3">Se rifai le 14 misure trovi numeri <b>diversi</b>, anche se la popolazione è la stessa. Prova più volte.</p>
<div class="bottoni" data-s="3"><button class="btn sm" data-az="altro">Rifai le 14 misure</button></div>
<div class="box ricorda" data-s="4"><span class="tag">L’idea che regge tutto il corso</span>Conosco il campione, ma mi interessa la popolazione. Quello che calcolo dai dati è una <b>stima</b>: cambia un po’ da un campione all’altro.</div>`,
      azioni: { altro: st => { st.k = st.k % 11 + 1; } },
      disegna(P, st) {
        POP.forEach(p => punto(p, C.teoria, { al: P(0) * .5, r: 3.2, anello: false }));
        testo('popolazione: tutte le misure possibili', [.7, 13.1], C.teoria, { ui: true, size: 21, align: 'left', al: P(0) });
        const riga = (idx, y, al, t, col, et) => {
          seg([1, y], [15.4, y], C.muted, { al: .5 * al, w: 1.4 }); testo(et, [1, y + .95], col, { ui: true, size: 20, align: 'left', al });
          idx.forEach((i, n) => { const q = sp(t, .75 * n / 14, .75 * n / 14 + .25), p = POP[i]; if (t > 0) cerchio(p, .16, C.ink, { al: al * .8, w: 1.4 }); punto(mix(p, [p[0], y], q), col, { al: t > 0 ? 1 : 0, r: 6 }); });
        };
        riga(CAMP[0], 5.3, P(1), P.lin(1), C.dato, 'il tuo campione: N = 14'); riga(CAMP[st.k], 2.2, P(3), P.lin(3), C.due, 'un altro campione: N = 14');
        [0, 1, 13].forEach(n => testo('x' + ped(n + 1), [POP[CAMP[0][n]][0], 5.3], C.ink, { size: 23, al: P(2), dy: 24 }));
      }
    },

/* 3 */ {
      titolo: 'Le caselle dello strumento',
      stato: () => ({ t: 2.0435 }),
      html: String.raw`
<p data-s="0">Un cronometro al centesimo non può mostrare qualsiasi numero: fra 2.02 e 2.06 secondi ha solo 5 <b>caselle</b>. È la <b>lista dei valori possibili</b> \(\{x'_j\}\), con \(j=1,\dots,M\): qui \(M=5\).</p>
<p data-s="1">La durata vera varia con continuità, ma la lettura salta da una casella all’altra. <b>Trascina il punto</b> e guarda il display.</p>
<div class="box def" data-s="2"><span class="tag">Classe di frequenza</span>Nella casella \(x'_j\) finisce tutto ciò che cade nell’intervallo \[\left[x'_j-\frac{\delta x}{2}\,;\;x'_j+\frac{\delta x}{2}\right[\] \(\delta x\) è la <b>risoluzione</b>: qui \(0.01\unit{s}\). Il valore \(x'_j\) è il <b>centro</b> della classe, non il bordo.</div>
<p data-s="3"><b>E se un dato cade esattamente sul bordo?</b> Serve una regola: qui il bordo sinistro è compreso e il destro escluso, quindi \(2.045\) va in \(2.05\). Si può scegliere anche il contrario; l’importante è che ogni dato sia contato <b>una volta sola</b>.</p>
<div class="box att" data-s="4"><span class="tag">Due indici da non confondere</span>\(\dato{x_i}\) è la misura numero \(i\): sono \(N\), e si ripetono. \(x'_j\) è la casella numero \(j\): sono \(M\) e sono tutte diverse, in ordine. La lista può coprire tutto lo strumento, dalla soglia alla portata, oppure solo dal minimo al massimo del campione.</div>`,
      maniglie: (P, st) => P(1) > .5 ? [{ p: [1 + (st.t - 2.015) * 280, 8.1], col: C.dato, muovi: w => { st.t = clamp(Math.round((2.015 + (w[0] - 1) / 280) * 2000), 4030, 4129) / 2000; } }] : [],
      disegna(P, st) {
        const a = P(0), X = v => 1 + (v - 2.015) * 280, j = clamp(Math.floor((Math.round(st.t * 2000) - 4030) / 20), 0, 4), x = X(st.t);
        XT.forEach((v, k) => { const on = k === j ? P(1) : 0; rett(X(v) - 1.4 + .05, 3.4, 2.7, 1.9, C.dato, { al: a, pieno: .12 + .4 * on, r: .15, w: 1.5 + on }); scritta(num(v), [X(v), 4.35], C.ink, { ui: true, size: 27, al: a, alone: false }); testo('x′' + ped(k + 1), [X(v), 2.8], C.muted, { size: 22, al: a }); });
        rett(5.2, 10.6, 5.6, 2, C.pannello, { al: a, pieno: 1, bordo: C.linea, r: .3, w: 2 }); scritta(P(1) > .5 ? num(XT[j]) + ' s' : '2.0 ?', [8, 11.6], C.dato, { ui: true, size: 44, al: a, alone: false }); scritta('display', [4.9, 11.6], C.muted, { ui: true, size: 18, al: a, align: 'right' });
        seg([1, 8.1], [15, 8.1], C.muted, { al: P(1), w: 2 }); testo('durata vera (continua)', [1, 9.75], C.muted, { ui: true, size: 18, align: 'left', al: P(1) });
        rett(X(XT[j]) - 1.4, 7.85, 2.8, .5, C.dato, { al: P(1), pieno: .35, bordo: false }); punto([x, 8.1], C.dato, { al: P(1), r: 7 });
        freccia([x, 7.6], [X(XT[j]), 5.5], C.dato, { al: P(1), w: 2.2 });
        for (let k = 0; k <= 5; k++) { const b = 1 + 2.8 * k; seg([b, 7.8], [b, 8.4], C.ink, { al: P(2), w: 2 }); scritta(num(2.015 + .01 * k, 3), [b, 7.3], C.ink, { ui: true, size: 16, al: P(2) });
          if (k < 5) punto([b + .13, 8.75], C.stima, { al: P(3), r: 5 }); if (k > 0) cerchio([b - .15, 8.75], .1, C.errore, { al: P(3), w: 2 }); }
        freccia([X(2.045), 6.6], [X(2.055), 6.6], C.ink, { al: P(2) * (1 - P(3)), doppia: true, w: 2 }); testo('δx = 0.01 s', [X(2.05), 6.6], C.ink, { al: P(2) * (1 - P(3)), size: 21, dy: 15 });
        testo('pieno = compreso', [8.6, 9.75], C.stima, { ui: true, size: 18, al: P(3), align: 'left' }); testo('vuoto = escluso', [12.4, 9.75], C.errore, { ui: true, size: 18, al: P(3), align: 'left' });
      }
    },

/* 4 */ {
      titolo: 'Contare: la frequenza assoluta',
      dur: { 1: 9 },
      html: String.raw`
<p data-s="0">Questo è l’<b>esempio guida</b>: \(\dato{N=14}\) misure di un tempo, in secondi, nell’ordine in cui sono arrivate.</p>
<p data-s="1">Le faccio cadere una alla volta, ognuna nella sua casella. L’ordine di arrivo si perde; resta <b>quante volte</b> è uscito ogni valore.</p>
<p data-s="2">L’altezza di ogni colonna è un conteggio: \(\dato{n_1=1}\), \(\dato{n_2=3}\), \(\dato{n_3=5}\), \(\dato{n_4=3}\), \(\dato{n_5=2}\).</p>
<div class="box def" data-s="3"><span class="tag">Frequenza assoluta e istogramma</span>\(\dato{n_j}\) è il <b>numero di volte</b> in cui compare il valore \(x'_j\). L’<b>istogramma</b> è il grafico delle \(\dato{n_j}\): colonne di altezza \(n_j\) e larghezza \(\delta x\), <b>centrate</b> in \(x'_j\).</div>
<p data-s="4">Ogni misura sta in una sola colonna, quindi sommando le colonne ritrovo tutte le misure: \[\sum_{j}\dato{n_j}=1+3+5+3+2=14=\dato{N}\] È il primo controllo da fare in ogni esercizio.</p>`,
      disegna(P) {
        const g = grafico({ x: [2.01, 2.07], y: [0, 6], in: [1.7, 1.8, 13.3, 7.6] }).assi({ tx: XT, ty: [0, 1, 2, 3, 4, 5], dx: 2, nx: 'tempo   [s]', ny: 'numero di misure', al: P(0) });
        const w = g.X(2.03) - g.X(2.02) - .06, h = g.Y(1) - g.Y(0) - .04, t = P.lin(1) * 14;
        TEMPI.forEach((v, i) => {
          const c = [2.2 + 2 * (i % 7), i < 7 ? 12.95 : 11.95], q = clamp(t - i), [j, k] = PT[i];
          scritta(num(v), c, q > 0 ? C.linea : C.ink, { ui: true, size: 23, al: P(0) });
          if (q > 0) { const W = mix(1.3, w, sp(q, 0, .5)), H = mix(.7, h, sp(q, 0, .5)), x = mix(c[0], g.X(XT[j]), sp(q, 0, .5)), y = mix(c[1] - .35, g.Y(k) + .02, sp(q, .15, 1)); rett(x - W / 2, y, W, H, C.dato, { pieno: .5, w: 1.4, r: .08 }); if (q < 1 || P(2) < 1) scritta(num(v), [x, y + H / 2], C.ink, { ui: true, size: 19, al: 1 - P(2), alone: false }); }
        });
        XT.forEach((v, j) => testo('n' + ped(j + 1) + ' = ' + NT[j], g.p(v, NT[j]), C.ink, { size: 25, al: P(2), dy: -18 }));
        freccia(g.p(2.035, 2.5), g.p(2.045, 2.5), C.stima, { al: P(3) * (1 - P(4)), doppia: true, w: 2.6 }); testo('larghezza δx', g.p(2.04, 2.5), C.ink, { ui: true, al: P(3) * (1 - P(4)), size: 20, dy: 18 });
        freccia(g.p(2.0535, 0), g.p(2.0535, 3), C.stima, { al: P(3) * (1 - P(4)), doppia: true, w: 2.6 }); testo('altezza n₄', g.p(2.0535, 1.5), C.ink, { ui: true, al: P(3) * (1 - P(4)), size: 20, dx: -48 });
        testo('1 + 3 + 5 + 3 + 2 = 14', [8.4, 10.6], C.ink, { ui: true, size: 31, al: P(4) });
      }
    },

/* 5 */ {
      titolo: 'Quanto larghe le classi? Il re-binning',
      stato: () => ({ k: 5 }),
      html: String.raw`
<p data-s="0">Ora \(\dato{100}\) misure (simulate) fra 7.5 e 12, con uno strumento molto sensibile: \(\delta x=0.01\). Una colonna per ogni valore possibile: quasi tutte sono vuote o alte 1. <b>Troppo stretto</b>, la forma non si vede.</p>
<p data-s="1">Posso raggruppare le caselle in classi più larghe, dette <b>BIN</b>, di larghezza \(\Delta x>\delta x\). Con \(\Delta x=0.1\) qualcosa emerge, ma il profilo è ancora a denti di sega.</p>
<p data-s="2">Con \(\Delta x=0.5\) la forma è chiara: un massimo e due code. <b>Giusto.</b></p>
<p data-s="3">Con \(\Delta x=2.25\) restano due blocchi: <b>troppo largo</b>. Ho buttato via la forma insieme al rumore.</p>
<p data-s="4">Prova tu: i dati sono sempre gli stessi 100.</p>
<div class="cursori" data-s="4"><label><span>larghezza \(\Delta x\)</span> <input type="range" data-st="k" min="0" max="8" step="1"><output data-out="largh"></output></label></div>
<div class="uscita" data-s="4">Classi: <span data-out="classi"></span> · errore di lettura aggiunto: fino a <span data-out="err"></span><br><b data-out="esito"></b></div>
<div class="box ricorda" data-s="5"><span class="tag">Pro e contro del re-binning</span><b>Pro:</b> l’istogramma si legge meglio e i dati sono più sintetici. <b>Contro:</b> ogni dato viene riassunto dal centro della sua classe, e questo introduce un errore di lettura artificiale, al massimo \(\pm\Delta x/2\).</div>`,
      uscite: st => { const r = REBIN[st.k]; return { largh: String(r.w), classi: String(r.n.length), err: '±' + String(r.w / 2), esito: st.k < 4 ? 'Troppo stretto: domina il caso' : st.k < 7 ? 'Leggibile: la forma si vede' : 'Troppo largo: la forma è sparita' }; },
      disegna(P, st) {
        const G = (r, al) => { if (al < .004) return; const g = grafico({ x: [7.3, 12.2], y: [0, r.max * 1.14], in: [1.7, 1.8, 13.3, 9.9] }).assi({ tx: [8, 9, 10, 11, 12], ty: r.max < 6 ? Array.from({ length: r.max + 1 }, (_, i) => i) : undefined, nx: 'x', ny: 'numero di misure', al }); g.isto(r.x, r.n, r.w, C.dato, { al }); };
        const p1 = P(1), p2 = P(2), p3 = P(3), p4 = P(4), fin = p4 >= 1 ? st.k : 5;
        G(REBIN[0], P(0) * (1 - p1)); G(REBIN[3], p1 * (1 - p2)); G(REBIN[5], p2 * (1 - p3)); G(REBIN[8], p3 * (1 - p4)); G(REBIN[fin], p4);
        const r = p4 > .5 ? REBIN[fin] : p3 > .5 ? REBIN[8] : p2 > .5 ? REBIN[5] : p1 > .5 ? REBIN[3] : REBIN[0];
        didascalia(`Δx = ${r.w}     ${r.n.length} classi per 100 misure`, P(0));
      }
    },

/* 6 */ {
      titolo: 'Accumulare: la frequenza cumulativa',
      dur: { 1: 4.5 },
      html: String.raw`
<p data-s="0">Torno ai 14 tempi. Una domanda utile: <b>quante misure ho incontrato</b>, partendo da sinistra, quando arrivo a una certa classe?</p>
<p data-s="1">Metto ogni colonna <b>in cima a tutte quelle precedenti</b>. I conteggi si accumulano: \(1,\ 4,\ 9,\ 12,\ 14\).</p>
<div class="box def" data-s="2"><span class="tag">Frequenza assoluta cumulativa</span>\[n_{\mathrm{cum},k}=\dato{n_1}+\dots+\dato{n_k}=\sum_{j=1}^{k}\dato{n_j}\] Il gradino fra un punto e il successivo è di nuovo \(\dato{n_k}\).</div>
<p data-s="3">Perché il punto sta sul <b>bordo destro</b> della classe? Perché solo lì li ho contati tutti: \(9\) è il numero di misure con \(x<2.045\), cioè \[n_{\mathrm{cum}}\!\left(x'_k+\frac{\Delta x}{2}\right)=9,\quad x'_k=2.04.\]</p>
<p data-s="4">L’ultimo punto vale sempre \(\dato{N}\): è un altro controllo gratuito.</p>`,
      disegna(P) {
        const g = grafico({ x: [2.01, 2.07], y: [0, 15], in: [1.7, 1.8, 13.3, 10.4] }).assi({ tx: XT, ty: [0, 2, 4, 6, 8, 10, 12, 14], dx: 2, nx: 'tempo   [s]', ny: 'numero di misure', al: P(0) });
        const t = P.lin(1) * 5, w = g.X(2.03) - g.X(2.02);
        XT.forEach((v, k) => { const q = sp(t, k, k + 1), prima = k ? T.cum[k - 1] : 0, x = g.X(v - .005) + .03, u = g.Y(1) - g.Y(0);
          if (prima && q > 0) rett(x, g.Y(0), w - .06, prima * u * q, C.dato, { pieno: .13, w: 1, al: .8 }); rett(x, g.Y(0) + prima * u * q, w - .06, NT[k] * u, C.dato, { al: P(0), pieno: .55, w: 1.4, r: .05 });
          scritta(NT[k], [g.X(v), g.Y(prima * q + NT[k] / 2)], C.ink, { ui: true, size: 21, al: P(0), alone: false });
          const b = g.p(v + .005, T.cum[k]); punto(b, C.stima, { al: sp(t, k + .6, k + 1), r: 8 }); testo(T.cum[k], b, C.stima, { ui: true, size: 26, al: sp(t, k + .6, k + 1), dy: -17, dx: -11, align: 'right' }); });
        const f = P(3) * (1 - P(4)); g.vert(2.045, C.stima, { al: f, y: 9, dash: [6, 5], w: 2.4 }); freccia(g.p(2.045, 10.8), g.p(2.0155, 10.8), C.stima, { al: f, w: 2.4 }); testo('qui ci sono 9 misure', g.p(2.03, 10.8), C.ink, { ui: true, al: f, size: 21, dy: -16 });
        g.oriz(14, C.stima, { al: P(4), dash: [6, 5] }); testo('N = 14', g.p(2.02, 14), C.ink, { size: 24, al: P(4), dy: -17 });
      }
    },

/* 7 */ {
      titolo: 'Frequenze relative: confrontare campioni diversi',
      html: String.raw`
<p data-s="0">Un’altra persona ha misurato lo stesso tempo \(\due{70}\) volte. Le sue colonne sono molto più alte delle tue. Ma i dati sono <b>distribuiti</b> in modo diverso? Così non si capisce.</p>
<p data-s="1">Divido ogni conteggio per il numero totale di misure. Le due forme diventano confrontabili, e sono quasi uguali.</p>
<div class="box def" data-s="2"><span class="tag">Frequenza relativa</span>\[f_j=\frac{\dato{n_j}}{\dato{N}},\qquad 0\le f_j\le1\] È la <b>frazione</b> delle misure cadute nella classe \(j\). Nella classe 2.04: \(5/14=0.357\) e \(25/70=0.357\).</div>
<p data-s="3">Messe in fila, le frazioni riempiono sempre un segmento lungo \(1\): \[\sum_j f_j=\frac{n_1+n_2+\dots}{N}=\frac{N}{N}=1\]</p>
<p data-s="4">I punti di giunzione del segmento sono la <b>cumulativa relativa</b> \(f_{\mathrm{cum},k}=n_{\mathrm{cum},k}/N\). Per i tuoi dati: \(0.07,\ 0.29,\ 0.64,\ 0.86,\ 1\). Non scende mai, e finisce sempre a \(1\).</p>`,
      disegna(P) {
        const p = P(1), al = P(0), pan = [[NT, 14, 1.6, C.dato, 'tu: N = 14'], [[6, 16, 25, 15, 8], 70, 9.1, C.due, 'altra persona: N = 70']];
        pan.forEach(([n, N, x0, col, et], q) => {
          const g = grafico({ x: [2.012, 2.068], y: [0, 1], in: [x0, 1.8, 6.1, 6.7] }), rel = p > .5;
          g.assi({ tx: XT, ty: rel ? [0, .1, .2, .3, .4].map(v => [v / .4, num(v, 1)]) : [0, 5, 10, 15, 20, 25].map(v => [v / 28, String(v)]), dx: 2, size: 15, ny: q ? '' : rel ? 'frequenza relativa' : 'frequenza assoluta', al });
          const y = n.map(k => mix(k / 28, k / N / .4, p)); g.isto(XT, y, .01, col, { al });
          n.forEach((k, j) => scritta(rel ? num(k / N) : k, [g.X(XT[j]), g.Y(y[j]) + .3], C.ink, { ui: true, size: 17, al }));
          testo(et, [x0 + 3.05, 9.75], col, { ui: true, size: 21, al });
          let c = 0; n.forEach((k, j) => { rett(x0 + 6.1 * c / N, 11, 6.1 * k / N, .9, col, { al: P(3), pieno: j % 2 ? .3 : .6, w: 1.2 }); c += k; if (q === 0) { seg([x0 + 6.1 * c / N, 10.85], [x0 + 6.1 * c / N, 12.1], C.stima, { al: P(4), w: 2.4 }); scritta(num(c / N, j === 4 ? 0 : 2), [x0 + 6.1 * c / N, 12.45], C.stima, { ui: true, size: 18, al: P(4) }); } });
          testo('somma = 1', [x0 + 3.05, 10.55], C.ink, { ui: true, size: 18, al: P(3) });
        });
      }
    },

/* 8 */ {
      titolo: 'Dove stanno i dati? Primo modo: la moda',
      html: String.raw`
<p data-s="0">Cerco <b>un solo numero</b> che dica dove si trovano i dati. Ci sono tre modi classici, e il primo si legge a occhio.</p>
<div class="box def" data-s="1"><span class="tag">Moda</span>\(\stima{\hat x}\) è il valore centrale della classe con la <b>frequenza più alta</b>. Per i 14 tempi \(\stima{\hat x}=2.04\unit{s}\), uscito 5 volte.</div>
<p data-s="2"><b>Può non essere unica.</b> Due massimi separati: la distribuzione si dice <b>bimodale</b> (con più massimi, multimodale). Può essere il segno che si sono mescolati due fenomeni diversi.</p>
<p data-s="3"><b>Massimo largo.</b> Se due classi <b>vicine</b> hanno la stessa frequenza massima, prendo la media dei centri: \(\stima{\hat x}=(\hat x_1+\hat x_2)/2\).</p>
<p data-s="4"><b>Massimo al bordo.</b> Se la classe più alta è la prima o l’ultima, la moda <b>non è definita</b>: il vero massimo potrebbe essere oltre i dati raccolti.</p>
<div class="box att" data-s="5"><span class="tag">Attenzione</span>La moda è un <b>valore</b> \(x'_j\), non un conteggio: qui è \(2.04\unit{s}\), non 5.</div>`,
      disegna(P) {
        const g = grafico({ x: [2.01, 2.07], y: [0, 6], in: [1.7, 7.9, 13.3, 4.4] }).assi({ tx: XT, ty: [0, 2, 4], dx: 2, ny: 'numero di misure', al: P(0) });
        g.isto(XT, NT, .01, C.dato, { al: P(0), colore: j => j === 2 && P(1) > .5 ? C.stima : C.dato }); testo('moda = 2.04 s', g.p(2.04, 5), C.ink, { ui: true, size: 24, al: P(1), dy: -16 });
        freccia(g.p(2.0445, 0), g.p(2.0445, 5), C.errore, { al: P(5), w: 2.4, doppia: true }); testo('5 è l’altezza, non la moda', g.p(2.0455, 4.3), C.errore, { ui: true, size: 19, al: P(5), align: 'left' });
        [[[5, 7, 9, 6, 9, 5], [2, 4], 'due mode', 2], [[5, 7, 9, 9, 7, 5], [2, 3], 'massimo largo', 3], [[1, 2, 3, 5, 7, 9], [5], 'non definita', 4]].forEach(([n, m, et, k], i) => {
          const h = grafico({ x: [0, 7], y: [0, 11.5], in: [.9 + 5 * i, 1.3, 4.2, 4.2] }), x = [1, 2, 3, 4, 5, 6], al = P(k); h.assi({ tx: false, ty: false, al }); h.isto(x, n, 1, C.dato, { al, colore: j => m.includes(j) ? (k === 4 ? C.errore : C.stima) : C.dato });
          scritta(et, [3 + 5 * i, .75], C.ink, { ui: true, size: 20, al });
          if (k === 3) { h.vert(3.5, C.stima, { al, y: 10.1, dash: [5, 4], w: 2.6 }); testo('moda', h.p(3.5, 10.1), C.stima, { ui: true, size: 18, al, dy: -10 }); } else if (k === 2) m.forEach(j => freccia(h.p(x[j], 11.4), h.p(x[j], 9.3), C.stima, { al, w: 2.4 })); else testo('?', h.p(6.75, 10), C.errore, { ui: true, size: 28, al });
        });
      }
    },

/* 9 */ {
      titolo: 'Secondo modo: la mediana',
      dur: { 1: 4 },
      html: String.raw`
<p data-s="0">La <b>mediana</b> \(\stima{\tilde x}\) è il valore che <b>divide a metà</b> il campione: metà dei dati sotto, metà sopra. Ecco 10 lunghezze in metri, già messe <b>in ordine crescente</b>.</p>
<p data-s="1">Tolgo il più piccolo insieme al più grande, e ripeto. Con \(N=10\), un numero <b>pari</b>, alla fine ne restano due: \(x_a=10.24\) e \(x_b=10.72\).</p>
<p data-s="2">Prendo il punto di mezzo: \[\stima{\tilde x}=\frac{x_a+x_b}{2}=\frac{10.24+10.72}{2}=\stima{10.48\unit{m}}\]</p>
<p data-s="3">Con \(N\) <b>dispari</b> è ancora più facile. Senza l’ultimo dato restano 9 misure: quella centrale è una sola, la quinta, e \(\stima{\tilde x}=10.24\unit{m}\).</p>
<div class="box ricorda" data-s="4"><span class="tag">La regola del posto</span>Dati in ordine. <b>\(N\) dispari:</b> il dato di posto \((N+1)/2\). <b>\(N\) pari:</b> la media fra il dato di posto \(N/2\) e il successivo. Attenzione: \(N/2\) è un <b>posto</b>, non il risultato.</div>`,
      disegna(P) {
        const p1 = P.lin(1), p3 = P(3), al = P(0), g = grafico({ x: [9.3, 11.7], y: [0, 1], in: [1, 3.6, 14, 1] });
        g.assi({ tx: [9.5, 10, 10.5, 11, 11.5], ty: false, nx: 'lunghezza   [m]', al });
        const md = mix(10.48, 10.24, p3), X = i => 1.75 + 1.39 * i;
        rett(g.X(9.3), 3.6, g.X(md) - g.X(9.3), 1.1, C.dato, { al: P(2), pieno: .13, bordo: false }); rett(g.X(md), 3.6, g.X(11.7) - g.X(md), 1.1, C.due, { al: P(2), pieno: .13, bordo: false });
        DIECI.forEach((v, i) => {
          const coppia = Math.min(i, 9 - i), via = i === 4 ? 0 : i === 5 ? p3 : sp(p1, coppia / 4, coppia / 4 + .22), via9 = i === 9 ? p3 : 0, a = al * (1 - .72 * via) * (1 - .8 * via9), centro = (i === 4) || (i === 5);
          const col = centro && via < .5 && p1 > .9 ? C.stima : C.dato;
          rett(X(i) - .63, 9.4, 1.26, 1.25, col, { al: a, pieno: centro && p1 > .9 && via < .5 ? .4 : .2, r: .12, w: 1.8 }); scritta(num(v), [X(i), 10.02], C.ink, { ui: true, size: 20, al: a, alone: false }); scritta((i + 1) + '°', [X(i), 11.15], C.muted, { ui: true, size: 17, al: a });
          seg([X(i), 9.35], g.p(v, .25), col, { al: a * .45, w: 1.3 }); punto(g.p(v, .12), col, { al: al * (1 - via9), r: 6.5 });
        });
        formula('x_a', [X(4), 12], { size: 22, col: C.stima, al: sp(p1, .9, 1) * (1 - p3) }); formula('x_b', [X(5), 12], { size: 22, col: C.stima, al: sp(p1, .9, 1) * (1 - p3) });
        g.vert(md, C.stima, { al: P(2), y: 2.1, w: 3.2 }); testo('mediana ' + num(p3 > .5 ? 10.24 : 10.48), g.p(md, 2.1), C.ink, { ui: true, size: 24, al: P(2), dy: -16 });
        testo(p3 > .5 ? '4 dati sotto' : '5 dati sotto', [g.X(9.3) + .1, 1.6], C.dato, { ui: true, size: 21, align: 'left', al: P(2) }); testo(p3 > .5 ? '4 dati sopra' : '5 dati sopra', [9.6, 1.6], C.due, { ui: true, size: 21, align: 'left', al: P(2) });
        if (p3 > .5) testo('N = 9: il 5° è nel mezzo', [X(4), 12.2], C.stima, { ui: true, size: 21, al: p3 });
      }
    },

/* 10 */ {
      titolo: 'La mediana dalla tabella: servono le cumulate',
      dur: { 1: 3 },
      html: String.raw`
<p data-s="0">Al parziale i dati arrivano già contati: valori \(x'_j\) e frequenze \(\dato{n_j}\). Per mettere in fila le misure senza riscriverle tutte si usano le <b>cumulate</b>.</p>
<p data-s="1">Numero i mattoncini da sinistra a destra. La cumulata dice <b>a quale posto finisce</b> ogni classe: la 2.03 finisce al 4° posto, la 2.04 al 9°.</p>
<p data-s="2">\(N=14\) è pari: mi servono i posti <b>7 e 8</b>. Vengono dopo il 4° e non oltre il 9°, quindi stanno tutti e due nella classe \(2.04\): \(\stima{\tilde x}=2.04\unit{s}\).</p>
<p data-s="3">In breve: la mediana è nella <b>prima classe in cui la cumulata supera \(N/2\)</b>, cioè \(f_{\mathrm{cum}}\) supera \(0.5\).</p>
<p data-s="4">Caso particolare, con \(N=20\): la cumulata vale <b>esattamente</b> \(10\) alla classe \(-1\). Il 10° dato è \(-1\), l’11° è \(1\): la mediana è \((-1+1)/2=\stima{0}\).</p>
<div class="box att" data-s="5"><span class="tag">Errore tipico</span>Prendere il valore in mezzo alla <b>lista dei valori</b> invece che in mezzo ai <b>dati</b>. Ogni valore conta tante volte quante è uscito.</div>`,
      disegna(P) {
        const p4 = P(4), scena = (x, n, dx, al, lista, xr, dec) => {
          if (al < .004) return; const c = conti(x, n), g = grafico({ x: xr, y: [0, 5.6], in: [2.9, 4.7, 12.3, 8] }).assi({ tx: x, ty: false, dx: dec, al }), w = g.X(x[0] + dx) - g.X(x[0]), h = g.Y(1) - g.Y(0);
          let k = 0; x.forEach((v, j) => { for (let i = 0; i < n[j]; i++) { k++; const on = lista.includes(k), q = clamp(P.lin(1) * (c.N + 3) - k); rett(g.X(v - dx / 2) + .04, g.Y(i) + .03, w - .08, h - .06, on && P(2) > .5 ? C.stima : C.dato, { al, pieno: on ? mix(.4, .75, P(2)) : .4, w: on ? 1.4 + 1.4 * P(2) : 1.2, r: .08 }); scritta(k, [g.X(v), g.Y(i + .5)], C.ink, { ui: true, size: 23, al: al * q, alone: false }); }
            scritta(n[j], [g.X(v), 3.15], C.dato, { ui: true, size: 23, al }); const on = c.cum[j] > c.N / 2 - .1 && (j === 0 || c.cum[j - 1] < c.N / 2 - .1); if (on) rett(g.X(v) - .5, 1.63, 1, .85, C.stima, { al: al * P(3), pieno: .3, r: .12 }); scritta(c.cum[j], [g.X(v), 2.05], C.stima, { ui: true, size: 23, al: al * sp(P.lin(1), .8 * j / x.length, .8 * j / x.length + .2), alone: false }); });
        };
        scritta('frequenze', [.5, 3.15], C.dato, { ui: true, size: 18, align: 'left', al: P(0) }); scritta('cumulate', [.5, 2.05], C.stima, { ui: true, size: 18, align: 'left', al: P(1) });
        scena(XT, NT, .01, P(0) * (1 - p4), [7, 8], [2.013, 2.067], 2); scena([-7, -5, -3, -1, 1, 3, 5, 7], [1, 0, 4, 5, 4, 3, 2, 1], 2, p4, [10, 11], [-8.4, 8.4], 0);
        didascalia(p4 > .5 ? 'N = 20: posti 10 e 11, in due classi diverse' : P(2) > .5 ? 'N = 14: posti 7 e 8' : 'N = 14 misure in ordine', P(0));
      }
    },

/* 11 */ {
      titolo: 'Terzo modo: la media, punto di equilibrio',
      stato: () => ({ c: 2.03 }),
      html: String.raw`
<p data-s="0">Metti i 14 mattoncini su un’<b>altalena</b>, ognuno sopra il suo valore. Dove devi appoggiarla perché stia in piano? <b>Trascina il triangolo.</b></p>
<div class="uscita" data-s="0">Il tuo tentativo: appoggio in <span data-out="c"></span> s, <b data-out="esito"></b></div>
<p data-s="1">C’è un solo punto di equilibrio: \(2.0414\unit{s}\). È la <b>media aritmetica</b>.</p>
<div class="box def" data-s="2"><span class="tag">Media, dai dati</span>\[\stima{\bar x}=\frac{\dato{x_1}+\dots+\dato{x_N}}{N}=\frac1N\sum_{i=1}^{N}\dato{x_i}\]</div>
<div class="box def" data-s="3"><span class="tag">Media, dalla tabella</span>Invece di sommare \(2.04\) cinque volte scrivo \(5\cdot2.04\): \[\stima{\bar x}=\frac1N\sum_{j=1}^{M}\dato{n_j}\,x'_j=\sum_{j=1}^{M}f_j\,x'_j\] Qui: \(28.58/14=2.0414\unit{s}\).</div>
<div class="box att" data-s="4"><span class="tag">Errore tipico</span>Fare la media dei cinque valori \(x'_j\) senza le frequenze: verrebbe \(2.04\), come se fossero usciti tutti lo stesso numero di volte. Si divide per \(N=14\), <b>non</b> per il numero di classi.</div>`,
      uscite: st => { const d = T.m - st.c; return { c: num(st.c, 4), esito: Math.abs(d) < 2e-4 ? 'in equilibrio!' : d > 0 ? 'pende a destra' : 'pende a sinistra' }; },
      maniglie: (P, st) => P(1) < .5 ? [{ p: [1 + (st.c - 2.015) * 280, 2.9], col: C.stima, muovi: w => { st.c = clamp(Math.round((2.015 + (w[0] - 1) / 280) * 5000) / 5000, 2.017, 2.063); } }] : [],
      disegna(P, st) {
        const al = P(0), c = mix(st.c, T.m, P(1)), X = v => 1 + (v - 2.015) * 280, F = [X(c), 3.7], th = clamp((T.m - c) * 9, -.13, .13), s = Math.sin(th), k = Math.cos(th);
        const R = p => { const a = p[0] - F[0], b = p[1] - F[1]; return [F[0] + a * k + b * s, F[1] - a * s + b * k]; }, quad = (x, y, w, h, col, o) => poligono([[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(R), col, o);
        seg([.6, 1.7], [15.4, 1.7], C.muted, { al, w: 2 }); poligono([F, [F[0] - .85, 1.72], [F[0] + .85, 1.72]], C.stima, { al, pieno: .4, w: 2 });
        quad(1, 3.7, 14, .16, C.ink, { al, pieno: .7, bordo: false });
        XT.forEach((v, j) => { for (let i = 0; i < NT[j]; i++) quad(X(v) - 1.33, 3.9 + 1.05 * i, 2.66, .98, C.dato, { al, pieno: .45 }); testo(num(v), R([X(v), 3.9 + 1.05 * NT[j] + .4]), C.ink, { ui: true, size: 21, al }); scritta('peso ' + NT[j], R([X(v), 4.38]), C.ink, { ui: true, size: 18, al: P(3), alone: false }); });
        testo(P(1) > .5 ? 'media 2.0414 s' : 'appoggio', [F[0], 1.72], C.ink, { ui: true, size: 21, al, dy: 17 });
        formula(String.raw`\bar x=\frac{x_1+x_2+\dots+x_{14}}{14}`, [8, 11.9], { al: P(2) * (1 - P(3)), size: 25 });
        scritta('1·2.02 + 3·2.03 + 5·2.04 + 3·2.05 + 2·2.06 = 28.58', [8, 12.75], C.ink, { ui: true, size: 20, al: P(3) }); formula(String.raw`\bar x=\frac{28.58}{14}=2.0414`, [8, 11.2], { al: P(3), size: 24 });
      }
    },

/* 12 */ {
      titolo: 'Un dato anomalo: chi si sposta?',
      stato: () => ({ x: 28 }), dur: { 1: 3 },
      html: String.raw`
<p data-s="0">Sette misure: \(3, 4, 5, 5, 5, 6, 7\). L’insieme è simmetrico e media, mediana e moda coincidono: valgono tutte \(5\).</p>
<p data-s="1">Ora sbaglio a trascrivere l’ultima: \(\errore{28}\) al posto di \(7\). La <b>media</b> scappa da \(5\) a \(8\). Mediana e moda non si muovono.</p>
<p data-s="2">Trascina tu il dato rosso.</p>
<div class="uscita" data-s="2">media <b data-out="media"></b> · mediana <b data-out="mediana"></b></div>
<div class="box spiega" data-s="3"><span class="tag">Perché</span>La media sente <b>quanto è lontano</b> un dato: se uno solo si sposta di \(d\), lei si sposta di \(d/N\). Qui \(21/7=3\). La mediana guarda solo <b>quanti dati</b> ci sono da ogni parte: che l’ultimo valga 7 o 28, il quarto resta il quarto.</div>
<div class="box ricorda" data-s="4"><span class="tag">Da ricordare</span>La media usa tutta l’informazione, ma è <b>sensibile</b> ai dati estremi. Se media e mediana sono molto lontane, guarda l’istogramma: c’è una coda, oppure un dato da ricontrollare.</div>`,
      uscite: st => { const v = [3, 4, 5, 5, 5, 6, st.x].sort((a, b) => a - b); return { media: num(media(v)), mediana: num(v[3], 1) }; },
      maniglie(P, st) { const g = grafico({ x: [0, 31], y: [0, 10], in: [1, 5.4, 14, 5] }); const su = [3, 4, 5, 5, 5, 6].filter(v => v === st.x).length; return P(2) > .5 ? [{ p: [g.X(st.x), 5.85 + .5 * su], col: C.errore, muovi: w => { st.x = clamp(Math.round(g.inv(w)[0] * 2) / 2, 0, 30); } }] : []; },
      disegna(P, st) {
        const al = P(0), g = grafico({ x: [0, 31], y: [0, 10], in: [1, 5.4, 14, 5] }).assi({ tx: [0, 5, 10, 15, 20, 25, 30], ty: false, al }), x = mix(7, st.x, P(1)), v = [3, 4, 5, 5, 5, 6, x], m = media(v), md = v.slice().sort((a, b) => a - b)[3];
        const alt = {}; v.forEach((a, i) => { const k = alt[a] || 0; alt[a] = k + 1; cerchio([g.X(a), 5.85 + .5 * k], .21, i === 6 ? C.errore : C.dato, { al, pieno: .7 }); });
        seg([g.X(5), 5.5], [g.X(5), 11.4], C.muted, { al: al * .7, dash: [3, 6], w: 2 }); testo('moda 5', [g.X(5), 11.5], C.muted, { ui: true, size: 22, al, dy: -10 });
        seg([g.X(md), 5.4], [g.X(md), 9.3], C.stima, { al, w: 3 }); testo('mediana ' + num(md, md % 1 ? 1 : 0), [g.X(md), 9.3], C.stima, { ui: true, size: 24, al, align: 'left', dx: 12, dy: -4 });
        const X = g.X(m); seg([X, 5.4], [X, 3.9], C.ink, { al: al * .8, dash: [4, 4], w: 1.6 }); poligono([[X, 4], [X - .5, 3.1], [X + .5, 3.1]], C.stima, { al, pieno: .5 }); testo('media ' + num(m, 1), [X, 3.1], C.stima, { ui: true, size: 24, al, dy: 18 });
        freccia([g.X(5), 1.7], [X, 1.7], C.errore, { al: P(3), w: 2.6 }); testo('si è spostata di ' + num(m - 5, 1), [Math.max(X, g.X(5)), 1.7], C.ink, { ui: true, size: 20, al: P(3), align: 'left', dx: 14 });
      }
    },

/* 13 */ {
      titolo: 'Perché media, mediana e moda sono diverse',
      html: String.raw`
<p data-s="0">Un istogramma <b>simmetrico</b> con un solo massimo, \(N=28\). Media, mediana e moda cadono nello stesso punto: \(55\).</p>
<p data-s="1">Ora sposto dei dati: la gobba va a destra e resta una <b>coda</b> a sinistra. I tre valori si separano: \[\stima{\bar x}=61.8,\quad\stima{\tilde x}=65,\quad\stima{\hat x}=75.\]</p>
<div class="box spiega" data-s="2"><span class="tag">In parole semplici</span>La moda sta sotto la gobba. La mediana si sposta quanto basta per lasciare metà dei dati per parte. La media è tirata ancora più in là, perché i dati lontani della coda hanno un braccio di leva lungo.</div>
<p data-s="3">Attento però a non farne una legge. Questi tre istogrammi hanno la <b>stessa moda</b> (\(-1\)) e la <b>stessa mediana</b> (\(0\)), ma medie \(+0.3\), \(-0.4\) e \(-1.1\). L’ordine cambia ogni volta.</p>
<div class="box ricorda" data-s="4"><span class="tag">Da ricordare</span>Simmetrico e con un solo massimo: coincidono. Asimmetrico: in genere no, e <b>qualsiasi ordine</b> è possibile. Al parziale vanno calcolate tutte e tre, senza indovinarne una dalle altre.</div>`,
      disegna(P) {
        const p1 = P(1), p3 = P(3), al = P(0) * (1 - p3), g = grafico({ x: [5, 105], y: [0, 10.4], in: [1.7, 1.8, 13.3, 10.2] });
        if (al > .004) {
          g.assi({ tx: X16, ty: [0, 2, 4, 6], nx: 'x', ny: 'numero di misure', al }); g.isto(X16, NSI.map((n, j) => mix(n, N16[j], p1)), 10, C.dato, { al });
          [['moda', 55, 75, 7.55, '75'], ['mediana', 55, 65, 8.55, '65'], ['media', 55, A16.m, 9.55, '61.8']].forEach(([t, a, b, y, v], i) => { const x = mix(a, b, p1); g.vert(x, C.stima, { al, y, w: i === 2 ? 3.4 : 2.2, dash: [null, [8, 5], null][i] }); testo(t + ' ' + (p1 > .5 ? v : '55'), g.p(x, y), i === 2 ? C.stima : C.ink, { ui: true, size: 22, al, align: i === 2 ? 'right' : 'left', dx: i === 2 ? -10 : 10, dy: 2 }); });
          freccia(g.p(38, 5.2), g.p(14, 2.2), C.errore, { al: P(2) * al, w: 2.4 }); testo('coda', g.p(26, 3.8), C.errore, { ui: true, size: 22, al: P(2) * al, dx: -26, dy: -16 });
        }
        if (p3 > .004) TRE.forEach((n, i) => {
          const h = grafico({ x: [-14.5, 8.5], y: [0, 5.6], in: [1.2, 9.9 - 4.15 * i, 9.6, 3.1] }).assi({ tx: [-13, -9, -5, -1, 3, 7], ty: false, size: 16, al: p3 }), c = conti(XV, n), y = 9.9 - 4.15 * i;
          h.isto(XV, n, 2, C.dato, { al: p3 }); h.vert(0, C.ink, { al: p3, y: 5.6, dash: [6, 5], w: 2 }); h.vert(c.m, C.stima, { al: p3, y: 5.6, w: 3.4 });
          scritta('media ' + (c.m > 0 ? '+' : '') + num(c.m, 1), [11.3, y + 2.4], C.stima, { ui: true, size: 25, al: p3, align: 'left' }); scritta('mediana 0, moda −1', [11.3, y + 1.5], C.ink, { ui: true, size: 18, al: p3, align: 'left' });
          scritta(['moda < mediana < media', 'moda < media < mediana', 'media < moda < mediana'][i], [11.3, y + .7], C.muted, { ui: true, size: 15, al: P(4), align: 'left' });
        });
        if (p3 > .5) scritta('verde = media     tratteggio = mediana', [1.2, 13.45], C.muted, { ui: true, size: 17, al: p3, align: 'left' });
      }
    },

/* 14 */ {
      titolo: 'Altre medie che puoi incontrare',
      stato: () => ({ a: 2 }),
      html: String.raw`
<p data-s="0">Quando non si dice altro, “media” è quella <b>aritmetica</b>. Ne esistono altre, e si vedono tutte in un semicerchio. Metto in fila due numeri, \(a=2\) e \(b=8\): il <b>raggio</b> è \((a+b)/2=\stima{5}\).</p>
<p data-s="1">L’<b>altezza</b> sopra il punto di giunzione è la media <b>geometrica</b>: \(\sqrt{ab}=\sqrt{16}=\stima{4}\). In generale è la radice \(N\)-esima del prodotto.</p>
<p data-s="2">La sua <b>proiezione sul raggio</b> è la media <b>armonica</b>, il reciproco della media dei reciproci: qui \(2/(1/2+1/8)=\stima{3.2}\).</p>
<p data-s="3">Trascina il punto di giunzione: per dati positivi l’ordine non cambia mai, armonica \(\le\) geometrica \(\le\) aritmetica. Sono uguali solo se i dati sono tutti uguali.</p>
<div class="uscita" data-s="3">\(a\) = <span data-out="a"></span>, \(b\) = <span data-out="b"></span></div>
<div class="scorri" data-s="4"><table class="dati"><tr><th>media</th><th>formula</th><th>10 lunghezze</th></tr>
<tr><td>aritmetica</td><td>\((\sum x_i)/N\)</td><td>10.474 m</td></tr><tr><td>geometrica</td><td>\((\prod x_i)^{1/N}\)</td><td>10.455 m</td></tr><tr><td>armonica</td><td>\(N/\sum(1/x_i)\)</td><td>10.436 m</td></tr></table></div>
<p data-s="4">Le 10 lunghezze sono quelle della slide sulla mediana. C’è poi la media <b>pesata</b>, \(\sum w_ix_i\) con \(\sum w_i=1\): la media dalla tabella ne è un esempio, con pesi \(w_j=f_j\).</p>`,
      uscite: st => ({ a: num(st.a, 1), b: num(10 - st.a, 1) }),
      maniglie: (P, st) => P(3) > .5 ? [{ p: [1.5 + 1.3 * st.a, 3.3], col: C.dato, muovi: w => { st.a = clamp(Math.round((w[0] - 1.5) / .13) / 10, .5, 9.5); } }] : [],
      disegna(P, st) {
        const al = P(0), u = 1.3, y0 = 3.3, O = [8, y0], a = st.a, b = 10 - a, G = Math.sqrt(a * b), H = G * G / 5, D = [1.5 + u * a, y0], Q = [D[0], y0 + u * G], K = [Q[0] + (O[0] - Q[0]) * H / 5, Q[1] + (O[1] - Q[1]) * H / 5];
        spezzata(Array.from({ length: 91 }, (_, i) => { const t = Math.PI * i / 90; return [8 - 6.5 * Math.cos(t), y0 + 6.5 * Math.sin(t)]; }), C.muted, { al, w: 2 });
        seg([1.5, y0], D, C.dato, { al, w: 5 }); seg(D, [14.5, y0], C.due, { al, w: 5 }); graffa(1.5, D[0] - .05, y0 - .3, C.dato, { verso: -1, al, testo: 'a = ' + num(a, a % 1 ? 1 : 0), size: 23 }); graffa(D[0] + .05, 14.5, y0 - .3, C.due, { verso: -1, al, testo: 'b = ' + num(b, b % 1 ? 1 : 0), size: 23 });
        seg(O, [8, y0 + 6.5], C.stima, { al, w: 3.4 }); testo('aritmetica ' + num(5, 0), [8, y0 + 4.9], C.stima, { ui: true, size: 22, al, align: 'left', dx: 12 });
        seg(O, Q, C.muted, { al: P(2), w: 1.6, dash: [5, 5] }); seg(D, Q, C.stima, { al: P(1), w: 3.4 }); punto(Q, C.stima, { al: P(1) }); testo('geometrica ' + num(G, G % 1 ? 2 : 0), a > 5 ? [Math.min(Q[0], 12.6), Q[1]] : [Math.max(Q[0], 3.4), Q[1]], C.stima, { ui: true, size: 22, al: P(1), align: a > 5 ? 'left' : 'right', dy: -18 });
        seg(D, K, C.muted, { al: P(2) * .8, w: 1.4, dash: [3, 4] }); seg(Q, K, C.stima, { al: P(2), w: 6 }); testo('armonica ' + num(H, 2), mix(Q, K, .5), C.stima, { ui: true, size: 22, al: P(2), dy: -30, dx: a > 5 ? -66 : 66 });
        punto(D, C.dato, { al, r: 6 }); didascalia('a + b = 10', al);
      }
    },

/* 15 */ {
      titolo: 'Quanto sono sparsi? Gli scarti',
      html: String.raw`
<p data-s="0">Seconda domanda: quanto sono <b>sparsi</b> i dati? Cinque misure con numeri comodi, \(4, 7, 5, 9, 5\). La media è \(30/5=\stima{6}\).</p>
<p data-s="1">Per ogni misura guardo lo <b>scarto</b>, cioè la distanza <b>con segno</b> dalla media: \[\errore{\epsilon_i}=\dato{x_i}-\stima{\bar x}\] Sono \(-2,\ +1,\ -1,\ +3,\ -1\).</p>
<p data-s="2">Idea: prendo la media degli scarti. Metto in fila le frecce verso destra e quelle verso sinistra: <b>4 contro 4</b>. La somma è zero, e non è un caso.</p>
<div class="box spiega" data-s="3"><span class="tag">Perché la somma è sempre zero</span>\[\sum_{i=1}^{N}(x_i-\bar x)=\sum_{i=1}^{N}x_i-N\bar x\] \[=N\bar x-N\bar x=0\] perché dalla definizione di media \(\sum x_i=N\bar x\). È l’equilibrio dell’altalena, scritto in formula.</div>
<p data-s="4">Gli scarti sono un’ottima stima degli <b>errori casuali</b>: un po’ in eccesso, un po’ in difetto. Ma se c’è un errore <b>sistematico</b>, tutta la nuvola è spostata rispetto al valore vero \(\teoria{x^*}\), e gli scarti dalla media <b>non se ne accorgono</b>.</p>`,
      disegna(P) {
        const al = P(0), g = grafico({ x: [1.5, 10.5], y: [0, 1], in: [2.4, 2, 12.6, 1] }).assi({ tx: [2, 3, 4, 5, 6, 7, 8, 9, 10], ty: false, nx: 'x', al }), y = i => 12.2 - 1.25 * i, X = g.X;
        seg([X(6), 2], [X(6), 12.9], C.stima, { al, w: 2.6 }); testo('media 6', [X(6), 12.9], C.stima, { ui: true, size: 22, al, dy: -14 });
        CINQUE.forEach((v, i) => { seg([X(1.5), y(i)], [X(10.5), y(i)], C.linea, { al: al * .6, w: 1 }); scritta('x' + ped(i + 1) + ' = ' + v, [.4, y(i)], C.dato, { size: 22, al, align: 'left' }); freccia([X(6), y(i)], [X(v), y(i)], C.errore, { al: P(1), w: 3 }); testo((SC[i] > 0 ? '+' : '−') + Math.abs(SC[i]), [X((6 + v) / 2), y(i)], C.ink, { ui: true, size: 20, al: P(1), dy: -15 }); punto([X(v), y(i)], C.dato, { al, r: 7 }); });
        let d = 6, s = 6; SC.forEach((e, i) => { const su = e > 0, a = su ? d : s, b = a + e; if (su) d = b; else s = b; const Y = 4.4, p = sp(P(2), .1 * i, .1 * i + .6), q = mix([X(6), y(i)], [X(a), Y], p), r = mix([X(6 + e), y(i)], [X(b), Y], p); freccia(q, r, C.errore, { al: P(2) * (1 - P(4)), w: 4 }); testo((su ? '+' : '−') + Math.abs(e), mix(q, r, .5), C.ink, { ui: true, size: 19, al: P(2) * (1 - P(4)), dy: -16 }); });
        testo('totale −4', [X(4), 3.45], C.ink, { ui: true, size: 21, al: P(2) * (1 - P(4)) }); testo('totale +4', [X(8), 3.45], C.ink, { ui: true, size: 21, al: P(2) * (1 - P(4)) });
        seg([X(2.5), 2], [X(2.5), 12.9], C.teoria, { al: P(4), w: 2.6, dash: [8, 5] }); testo('valore vero x*', [X(2.5), 12.9], C.teoria, { ui: true, size: 21, al: P(4), dy: -14 }); freccia([X(2.5), 4.2], [X(6), 4.2], C.teoria, { al: P(4), w: 3 }); testo('errore sistematico (circa)', [X(4.25), 4.2], C.ink, { ui: true, size: 19, al: P(4), dy: 15 });
      }
    },

/* 16 */ {
      titolo: 'La deviazione standard',
      html: String.raw`
<p data-s="0">Gli scarti si cancellano per colpa dei segni. Il rimedio: li elevo al <b>quadrato</b>. Ogni scarto diventa il lato di un quadrato, e un’area non è mai negativa.</p>
<p data-s="1">Le aree sono \(4,\ 1,\ 1,\ 9,\ 1\): in tutto \(\errore{16}\). Chi è lontano pesa molto di più: lo scarto 3 da solo fa più di metà del totale.</p>
<p data-s="2">Faccio la “media” delle aree, dividendo per \(N-1=4\): ottengo un quadrato di area \(16/4=4\).</p>
<div class="box def" data-s="3"><span class="tag">Deviazione standard campionaria</span>Il <b>lato</b> del quadrato medio: \[\stima{s}=\sqrt{\frac{\sum_{i=1}^{N}(\dato{x_i}-\stima{\bar x})^2}{N-1}}\] Qui \(\stima{s}=\sqrt4=2\). La radice riporta alle <b>stesse unità</b> dei dati.</div>
<div class="box spiega" data-s="4"><span class="tag">In parole semplici</span>\(\stima{s}\) è lo <b>scarto tipico</b>: di quanto, più o meno, una misura si allontana dalla media. Piccola: dati vicini fra loro. Grande: dati sparpagliati.</div>
<p data-s="5">Perché \(N-1\) e non \(N\)? In due parole: la media è calcolata dagli stessi dati e sta un po’ troppo vicina a loro. La dimostrazione è nell’<b>episodio 6</b>; per ora usa sempre \(N-1\).</p>`,
      disegna(P) {
        const al = P(0), u = 1.22; let x = .75;
        SC.forEach((e, i) => { const l = Math.abs(e) * u, w = Math.max(l, 2), c = x + w / 2, p = sp(P(0), .1 * i, .1 * i + .5); rett(c - l / 2, 8.9, l, l * p, C.errore, { al, pieno: .32, w: 2 }); scritta((e > 0 ? '+' : '−') + Math.abs(e), [c, 8.45], C.ink, { ui: true, size: 21, al }); scritta('area ' + e * e, [c, 7.75], C.errore, { ui: true, size: 20, al: P(1) }); x += w + .42; });
        testo('totale 16', [1, 6.7], C.errore, { ui: true, size: 24, al: P(1), align: 'left' }); testo('16 / (5 − 1) = 4', [1, 5.75], C.ink, { ui: true, size: 24, al: P(2), align: 'left' });
        const L = 2 * u; rett(1.2, 2.3, L, L * P(2), C.stima, { al: P(2), pieno: .35, w: 2.4 }); testo('area 4', [1.2 + L / 2, 2.3 + L / 2], C.ink, { ui: true, size: 21, al: P(2) }); freccia([1.2, 1.95], [1.2 + L, 1.95], C.ink, { al: P(3), doppia: true, w: 2.4 }); testo('lato: s = 2', [1.2 + L / 2, 1.95], C.ink, { ui: true, size: 22, al: P(3), dy: 20 });
        const g = grafico({ x: [2, 10.5], y: [0, 5], in: [6.6, 2.3, 8.6, 3.6] }).assi({ tx: [2, 4, 6, 8, 10], ty: false, al: P(4) });
        rett(g.X(4), g.Y(0), g.X(8) - g.X(4), 3, C.stima, { al: P(4), pieno: .18, bordo: false }); g.vert(6, C.stima, { al: P(4), y: 4.2, w: 2.6 }); freccia(g.p(6, 3.3), g.p(8, 3.3), C.ink, { al: P(4), doppia: true, w: 2.2 }); testo('s', g.p(7, 3.3), C.ink, { al: P(4), size: 25, dy: -15 }); testo('media', g.p(6, 4.2), C.stima, { ui: true, size: 20, al: P(4), dy: -13 });
        [[4, 0], [5, 0], [5, 1], [7, 0], [9, 0]].forEach(([v, k]) => punto([g.X(v), g.Y(0) + .25 + .42 * k], C.dato, { al: P(4), r: 7 }));
      }
    },

/* 17 */ {
      titolo: 's dalla tabella: ogni scarto per la sua frequenza',
      stato: () => ({ n: [1, 2, 8, 2, 1] }),
      html: String.raw`
<p data-s="0">Due campioni di 14 misure, con gli <b>stessi cinque valori</b> e la stessa media \(3\). A sinistra i dati stanno quasi tutti al centro, a destra agli estremi. La deviazione standard deve vedere la differenza.</p>
<div class="box def" data-s="1"><span class="tag">Deviazione standard dalle frequenze</span>Il quadrato di uno scarto va contato <b>tante volte quante è uscito il valore</b>: \[\stima{s}=\sqrt{\frac{\sum_{j}\dato{n_j}\,(x'_j-\stima{\bar x})^2}{N-1}}\] A sinistra \(\sqrt{12/13}=0.96\), a destra \(\sqrt{36/13}=1.66\).</div>
<div class="box att" data-s="2"><span class="tag">L’errore che costa di più</span>Senza \(n_j\) i due campioni diventano indistinguibili: \(\sqrt{10/4}=1.58\) per tutti e due. E al denominatore va \(N-1=13\), con \(N\) numero delle <b>misure</b>, non delle classi.</div>
<p data-s="3">Ora <b>trascina le cime</b> delle colonne a sinistra: rendi \(\stima{s}\) più grande, poi più piccola che puoi.</p>
<div class="uscita" data-s="3">\(N\) = <span data-out="N"></span> · media <span data-out="m"></span> · mediana <span data-out="med"></span> · \(s\) = <b data-out="s"></b></div>
<p data-s="4"><b>Formula equivalente.</b> Sviluppo il quadrato e uso \(\sum n_jx'_j=N\bar x\): \[\sum_j n_j(x'_j-\bar x)^2=\sum_j n_j{x'_j}^2-N\bar x^2\] Campione iniziale di sinistra: \(138-14\cdot3^2=12\). Torna.</p>
<div class="box att" data-s="5"><span class="tag">Attento agli arrotondamenti</span>La formula equivalente sottrae due numeri quasi uguali. Con i 14 tempi e \(\bar x\) arrotondata a \(2.04\) darebbe \(s=0.080\unit{s}\), mentre il valore giusto è \(0.0117\unit{s}\). Tieni <b>tutte le cifre</b> della media fino alla fine.</div>`,
      uscite: st => { const c = conti([1, 2, 3, 4, 5], st.n); return { N: String(c.N), m: num(c.m), med: num(c.med, 1), s: num(c.s) }; },
      maniglie(P, st) { const g = grafico({ x: [.4, 5.6], y: [0, 9.6], in: [1.1, 4.6, 6.3, 7.4] }); return P(3) > .5 ? st.n.map((n, j) => ({ p: g.p(j + 1, n), col: C.ink, muovi: w => { const v = st.n.slice(); v[j] = clamp(Math.round(g.inv(w)[1]), 0, 9); if (somma(v) >= 2) st.n = v; } })) : []; },
      disegna(P, st) {
        const x = [1, 2, 3, 4, 5];
        [[st.n, 1.1, 'dati concentrati'], [[4, 2, 2, 2, 4], 8.8, 'dati sparsi']].forEach(([n, x0, et], q) => {
          const al = P(0), c = conti(x, n), g = grafico({ x: [.4, 5.6], y: [0, 9.6], in: [x0, 4.6, 6.3, 7.4] }).assi({ tx: x, ty: false, al }); g.isto(x, n, 1, C.dato, { al });
          n.forEach((k, j) => { const a = al * (1 - P(1)); if (k) scritta('n = ' + k, [g.X(j + 1), 4.98], C.ink, { ui: true, size: 16, al: P(1), alone: false }); testo(k, g.p(j + 1, k), C.ink, { ui: true, size: 21, al: a, dy: -14 }); testo(num(k * (j + 1 - c.m) ** 2, P(3) > .5 && q === 0 && c.m % 1 ? 1 : 0), g.p(j + 1, k), C.errore, { ui: true, size: 22, al: P(1), dy: P(3) > .5 && q === 0 ? -28 : -15 }); });
          const m = g.X(c.m), l = Math.min(c.s, 3) * 6.3 / 5.2; punto([m, 3.35], C.stima, { al: P(1), r: 6 }); freccia([m - l, 3.35], [m + l, 3.35], C.stima, { al: P(1), doppia: true, w: 3 });
          testo('somma ' + num(c.Q, c.Q % 1 > .001 && c.Q % 1 < .999 ? 1 : 0) + '     s = ' + num(c.s), [x0 + 3.15, 2.45], C.ink, { ui: true, size: 23, al: P(1) });
          testo('senza frequenze: 1.58', [x0 + 3.15, 1.4], C.errore, { ui: true, size: 20, al: P(2) * (1 - P(3)) });
          scritta(q === 0 && P(3) > .5 ? 'il tuo istogramma' : et, [x0 + 3.15, 12.7], C.ink, { ui: true, size: 23, al });
        });
        testo('in rosso: frequenza × scarto²', [8.1, 13.4], C.errore, { ui: true, size: 18, al: P(1) });
      }
    },

/* 18 */ {
      titolo: 'Una mediana più fine: interpolare',
      html: String.raw`
<p data-s="0">Con i 14 tempi la cumulata vale \(4\) al bordo \(2.035\) e \(9\) al bordo \(2.045\). La metà, \(N/2=7\), è superata <b>dentro</b> la classe. A rigore posso dire solo \(\stima{\tilde x}\approx2.04\pm0.005\unit{s}\).</p>
<p data-s="1">Per fare meglio immagino che le 5 misure della classe siano sparse in modo <b>uniforme</b> al suo interno: unisco i punti con segmenti.</p>
<p data-s="2">Dal bordo sinistro devo salire di \(7-4=3\) gradini sui \(5\) della classe: percorro i \(3/5\) della sua larghezza. \[\stima{\tilde x}=2.035+0.01\cdot\frac{3}{5}=\stima{2.041\unit{s}}\]</p>
<div class="box def" data-s="3"><span class="tag">Mediana interpolata</span>\(k\) è la classe in cui \(f_{\mathrm{cum}}\) supera \(0.5\), \(x_-=x'_k-\Delta x/2\) è il suo bordo sinistro: \[\stima{\tilde x}=x_-+\frac{\Delta x}{f_k}\,\big[0.5-f_{\mathrm{cum}}(x_-)\big]\] È la stessa cosa scritta con le frequenze relative.</div>
<div class="box att" data-s="4"><span class="tag">Refuso nelle slide</span>La slide 19 scrive \(\delta x\) (risoluzione) dove serve \(\Delta x\) (larghezza della classe). Coincidono solo se non hai fatto re-binning.</div>`,
      disegna(P) {
        const al = P(0), g = grafico({ x: [2.013, 2.067], y: [0, 15], in: [1.7, 1.8, 13.3, 10.4] }).assi({ tx: [2.015, 2.025, 2.035, 2.045, 2.055, 2.065], ty: [0, 2, 4, 6, 8, 10, 12, 14], dx: 3, nx: 'tempo   [s]', ny: 'frequenza cumulativa', al });
        g.isto(XT, NT, .01, C.dato, { al: al * mix(.7, .3, P(2)) }); rett(g.X(2.035), g.Y(0), g.X(2.045) - g.X(2.035), g.Y(14.6) - g.Y(0), C.stima, { al, pieno: .08, bordo: false });
        const B = [[2.015, 0], ...XT.map((v, k) => [v + .005, T.cum[k]])].map(p => g.p(...p)); spezzata(B, C.dato, { fino: P(1), w: 3 }); B.forEach(p => punto(p, C.dato, { al, r: 7 }));
        g.oriz(7, C.stima, { al, dash: [7, 5], w: 2.2 }); testo('N/2 = 7', g.p(2.0165, 7), C.ink, { size: 23, al, dy: -17 }); testo('9', g.p(2.045, 9), C.ink, { ui: true, size: 23, al, dy: -20 }); testo('4', g.p(2.035, 4), C.ink, { ui: true, size: 23, al, dy: 20, dx: -12 });
        const p2 = P(2); freccia(g.p(2.035, 4), g.p(2.045, 4), C.muted, { al: p2, w: 2 }); freccia(g.p(2.045, 4), g.p(2.045, 9), C.muted, { al: p2, w: 2 }); testo('Δx = 0.01', g.p(2.0425, 4), C.muted, { al: p2, size: 20, dy: 16 }); testo('5 gradini', g.p(2.045, 6.2), C.muted, { ui: true, al: p2, size: 19, align: 'left', dx: 10 });
        freccia(g.p(2.035, 4), g.p(2.035, 7), C.errore, { al: p2, w: 3.4 }); testo('3 gradini', g.p(2.035, 5.5), C.errore, { ui: true, al: p2, size: 20, align: 'right', dx: -10 });
        g.vert(2.041, C.stima, { al: p2, y: 7, w: 3.2 }); punto(g.p(2.041, 7), C.stima, { al: p2, r: 8 }); testo('mediana 2.041 s', g.p(2.041, 7), C.ink, { ui: true, size: 23, al: p2, align: 'right', dx: -4, dy: -52 });
      }
    },

/* 19 */ {
      titolo: 'Esercizio svolto: la tabella, colonna per colonna',
      html: String.raw`
<p data-s="0">Riprendo i 100 raggi X dell’inizio: è l’esercizio della prima prova 2025. Ti danno solo le prime <b>due colonne</b>. Trova moda, mediana, media e deviazione standard.</p>
<p data-s="1"><b>1. Conta.</b> \(\dato{N}=4+22+41+27+6=\dato{100}\); la larghezza delle classi è la distanza fra due centri vicini, \(\Delta x=2\unit{pm}\). La frequenza più alta è 41: <b>moda</b> \(\stima{\hat x}=153\unit{pm}\).</p>
<p data-s="2"><b>2. Cumulate.</b> \(4, 26, 67, 94, 100\). \(N\) è pari: servono il 50° e il 51° dato, tutti e due fra il 27° e il 67°. <b>Mediana</b> \(\stima{\tilde x}=153\unit{pm}\). (Interpolata: \(152+2\cdot24/41=153.17\unit{pm}\), dove \(24=50-26\).)</p>
<p data-s="3"><b>3. Colonna \(n_jx_j\).</b> La somma è \(15318\): \[\stima{\bar x}=\frac{15318}{100}=\stima{153.18\unit{pm}}\]</p>
<p data-s="4"><b>4. Scarti.</b> Tolgo la media a ogni valore, con il segno. Controllo: \(\sum n_j(x_j-\bar x)=0\).</p>
<p data-s="5"><b>5. Quadrati per frequenze.</b> Per esempio \(4\cdot(-4.18)^2=69.9\). La somma è \(352.8\unit{pm^2}\): \[\stima{s}=\sqrt{\frac{352.8}{99}}=\stima{1.89\unit{pm}}\]</p>
<div class="box esame" data-s="6"><span class="tag">Che cosa scrivere sul foglio</span>La tabella completa, le formule con i numeri dentro e i risultati <b>con le unità</b>. L’esercizio poi continua con la miglior stima, la gaussiana sopra i dati e i suoi quartili: li trovi nell’episodio 8.</div>`,
      disegna(P) {
        const righe = [['x  [pm]', 'n', 'cumulate', 'n · x', 'x − media', 'n · scarto²'], ...XR.map((x, j) => [x, NR[j], RX.cum[j], x * NR[j], num(x - RX.m), num(NR[j] * (x - RX.m) ** 2, 1)]), ['somma', '100', '', '15318', '', num(RX.Q, 1)]];
        const passo = [0, 0, 2, 3, 4, 5]; tabella({ x: .6, y: 13.5, cw: [2, 1.6, 2.4, 2.4, 2.9, 3.4], rh: .8, righe, size: 21, al: P(0), vis: (r, c) => r === 6 ? P(c < 2 ? 1 : passo[c]) : P(passo[c]),
          evid: (r, c) => r === 6 && (c === 3 || c === 5) ? C.stima : r === 3 && ((c === 1 && P(1) > .5 && P(2) < .5) || (c === 2 && P(2) > .5)) ? C.stima : null, col: (r, c) => r === 0 ? C.muted : c === 4 || c === 5 ? C.errore : c === 1 ? C.dato : C.ink });
        const g = grafico({ x: [147.4, 158.6], y: [0, 52], in: [1.7, 1.8, 13.3, 5] }).assi({ tx: XR, ty: [0, 20, 40], nx: 'lunghezza d’onda   [pm]', al: P(0) });
        g.isto(XR, NR, 2, C.dato, { al: P(0), colore: j => j === 2 && P(1) > .5 && P(3) < .5 ? C.stima : C.dato });
        testo(P(2) > .5 ? 'moda e mediana 153' : 'moda 153', g.p(153, 41), C.ink, { ui: true, size: 20, al: P(1) * (1 - P(3)), dy: -14 });
        g.vert(RX.m, C.stima, { al: P(3), da: 21 * P(5), y: 46, w: 3 }); testo('media 153.18', g.p(RX.m, 46), C.ink, { ui: true, size: 20, al: P(3), dy: -11 });
        XR.forEach((x, j) => { if (j !== 2) freccia(g.p(RX.m, 33 - 6 * (j === 0 || j === 4 ? 1 : 0)), g.p(x, 33 - 6 * (j === 0 || j === 4 ? 1 : 0)), C.errore, { al: P(4) * (1 - P(5)), w: 2.2 }); });
        freccia(g.p(RX.m - RX.s, 12), g.p(RX.m + RX.s, 12), C.ink, { al: P(5), doppia: true, w: 2.8 }); testo('media ± s: ± 1.89', g.p(RX.m, 12), C.ink, { ui: true, size: 20, al: P(5), dy: -18 });
      }
    },

/* 20 */ {
      titolo: 'Accorgersi degli errori: il controllo a occhio',
      html: String.raw`
<p data-s="0">Stesso esercizio. Il risultato giusto, \(\stima{s=1.89\unit{pm}}\), si riconosce: il tratto \(\stima{\bar x}\pm\stima{s}\) copre la <b>parte alta</b> dell’istogramma e lascia fuori le code.</p>
<p data-s="1"><b>Ho dimenticato le frequenze:</b> \(\sqrt{40/4}=\errore{3.16}\). Il tratto arriva fino alle classi estreme, dove i dati sono pochissimi. Sospetto.</p>
<p data-s="2"><b>Ho diviso per il numero di classi meno uno:</b> \(\sqrt{352.8/4}=\errore{9.39}\). Più largo di tutto l’istogramma: impossibile che sia uno scarto <b>tipico</b>.</p>
<div class="box att" data-s="3"><span class="tag">Gli altri scivoloni</span>Mediana: rispondere “50”, che è il posto e non il valore. Moda: rispondere “41”, che è il conteggio. Classi: usare il bordo invece del centro. Media: arrotondarla prima di calcolare gli scarti. Unità: \(s\) ha quelle dei dati, \(s^2\) le ha al quadrato.</div>
<div class="box ricorda" data-s="4"><span class="tag">Quattro controlli in dieci secondi</span>\(\sum n_j=N\). L’ultima cumulata è \(N\). La media cade dentro l’istogramma, vicino alla gobba. Con tante misure, \(\stima{s}\) è più piccola di metà della larghezza totale, di solito parecchio.</div>`,
      disegna(P) {
        const g = grafico({ x: [142.5, 164], y: [0, 46], in: [.9, 1.8, 14.2, 6.6] }).assi({ tx: [145, 149, 153, 157, 161], ty: false, nx: 'lunghezza d’onda   [pm]', al: P(0) });
        g.isto(XR, NR, 2, C.dato, { al: P(0), colore: () => C.dato }); g.vert(RX.m, C.stima, { al: P(0), da: 9 * P(4), y: 44, w: 2.6 });
        [[RX.s, 9.3, C.stima, 'giusto: ± 1.89', 0], [Math.sqrt(10), 10.8, C.errore, 'senza frequenze: ± 3.16', 1], [Math.sqrt(RX.Q / 4), 12.3, C.errore, 'diviso per classi − 1: ± 9.39', 2]].forEach(([s, y, col, t, k]) => {
          const a = g.X(RX.m - s), b = g.X(RX.m + s); freccia([a, y], [b, y], col, { al: P(k), doppia: true, w: 3.4 }); punto([g.X(RX.m), y], col, { al: P(k) }); testo(t, [g.X(RX.m), y], C.ink, { ui: true, size: 22, al: P(k), dy: -20 }); for (const q of [a, b]) seg([q, 1.8], [q, y], col, { al: .5 * P(k), w: 1.5, dash: [4, 5] }); });
        freccia(g.p(148, 3.2), g.p(158, 3.2), C.ink, { al: P(4), doppia: true, w: 2.4 }); testo('larghezza totale 10, metà 5', g.p(153.1, 3.2), C.ink, { ui: true, size: 20, al: P(4), dy: -17 });
      }
    },

/* 21 */ {
      titolo: 'Mettiti alla prova',
      dur: { 4: 4 },
      html: String.raw`
<p data-s="0">Rispondi, poi vai avanti per la spiegazione.</p>
<div class="domanda" data-s="0"><p><b>1.</b> I valori \(1,2,3,4,5\) escono \(3,6,2,1,1\) volte. Quanto vale la mediana?</p>
<button data-r="no">3</button><button data-r="si">2</button><button data-r="no">2.31</button></div>
<p data-s="1">\(N=13\) è dispari: serve il 7° dato. Le cumulate sono \(3, 9, 11, 12, 13\), quindi il 7° è un <b>2</b>. Rispondere 3 vuol dire guardare la lista dei valori invece dei dati; \(30/13=2.31\) è la media.</p>
<div class="domanda" data-s="1"><p><b>2.</b> Calcoli la media con tutte le cifre e trovi \(\sum(x_i-\bar x)=0.8\unit{mm}\). Che cosa concludi?</p>
<button data-r="no">c’è un errore sistematico</button><button data-r="no">i dati sono pochi</button><button data-r="si">ho sbagliato un conto</button></div>
<p data-s="2">La somma degli scarti dalla media è zero <b>sempre</b>, con qualsiasi campione e anche con un errore sistematico. Un resto minuscolo può venire dagli arrotondamenti, \(0.8\) no: c’è un conto sbagliato.</p>
<div class="domanda" data-s="2"><p><b>3.</b> Lo strumento era tarato male: devi aggiungere \(5\) a tutte le misure. Che cosa succede?</p>
<button data-r="si">la media cresce di 5, \(s\) non cambia</button><button data-r="no">crescono di 5 sia la media sia \(s\)</button><button data-r="no">la media cresce di 5, \(s\) di \(\sqrt5\)</button></div>
<p data-s="3">L’istogramma <b>trasla</b> senza deformarsi: la media lo segue, gli scarti restano identici e quindi anche \(\stima{s}\). Per questo \(s\) non può rivelare un errore sistematico.</p>
<p data-s="4"><b>E adesso?</b> Con poche misure la frequenza relativa di una classe balla molto; con tante si assesta. Il numero verso cui tende per \(N\to\infty\) è la \(\teoria{\text{probabilità}}\): comincia da qui l’<b>episodio 3</b>.</p>
<div class="box ricorda" data-s="5"><span class="tag">In tre righe</span>L’istogramma conta quante volte esce ogni valore. Media, mediana e moda dicono dove stanno i dati, \(\stima{s}\) quanto sono sparsi. Da una tabella, ogni valore e ogni scarto al quadrato va moltiplicato per la sua frequenza.</div>`,
      disegna(P) {
        const p1 = P(1), p2 = P(2), p3 = P(3), p4 = P(4), a1 = P(0) * (1 - p2), a2 = p2 * (1 - p3), a3 = p3 * (1 - p4);
        if (a1 > .004) { const x = [1, 2, 3, 4, 5], n = [3, 6, 2, 1, 1], g = grafico({ x: [.3, 5.7], y: [0, 6.8], in: [1.2, 1.9, 13.6, 10.4] }).assi({ tx: x, ty: false, nx: 'valore', al: a1 }); let k = 0; x.forEach((v, j) => { for (let i = 0; i < n[j]; i++) { k++; const on = k === 7 && p1 > .5; rett(g.X(v - .5) + .05, g.Y(i) + .04, g.X(1) - g.X(0) - .1, g.Y(1) - g.Y(0) - .08, on ? C.stima : C.dato, { al: a1, pieno: on ? .8 : .4, r: .08 }); scritta(k, g.p(v, i + .5), C.ink, { ui: true, size: 24, al: a1 * p1, alone: false }); } }); testo('il 7° dato è un 2', g.p(3.3, 4.6), C.ink, { ui: true, size: 26, al: a1 * p1, align: 'left' }); freccia(g.p(3.25, 4.55), g.p(2.55, 3.6), C.stima, { al: a1 * p1, w: 2.6 }); }
        if (a2 > .004) { const g = grafico({ x: [1.5, 10.5], y: [0, 1], in: [1.2, 2.6, 13.6, 1] }).assi({ tx: [2, 3, 4, 5, 6, 7, 8, 9, 10], ty: false, nx: 'x', al: a2 }), X = g.X; seg([X(6), 2.6], [X(6), 11.2], C.stima, { al: a2, w: 2.6 }); testo('media', [X(6), 11.2], C.stima, { ui: true, size: 23, al: a2, dy: -14 }); [[-1, 0], [-1, -1], [-2, -2]].forEach(([e, s]) => { freccia([X(6 + s), 8.6], [X(6 + s + e), 8.6], C.errore, { al: a2, w: 4 }); }); [[1, 0], [3, 1]].forEach(([e, s]) => freccia([X(6 + s), 6.8], [X(6 + s + e), 6.8], C.errore, { al: a2, w: 4 })); testo('scarti negativi: −4', [X(4), 8.6], C.ink, { ui: true, size: 22, al: a2, dy: -20 }); testo('scarti positivi: +4', [X(8), 6.8], C.ink, { ui: true, size: 22, al: a2, dy: -20 }); CINQUE.forEach((v, i) => punto([X(v), 2.95 + (i === 4 ? .45 : 0)], C.dato, { al: a2, r: 7 })); testo('somma 0, sempre', [X(8), 4.9], C.ink, { ui: true, size: 26, al: a2 }); }
        if (a3 > .004) { const g = grafico({ x: [0, 13], y: [0, 7.4], in: [1.2, 1.9, 13.6, 10.2] }).assi({ tx: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], ty: false, nx: 'x', al: a3 }), d = 5 * sp(p3, .4, 1), x = [2, 3, 4, 5, 6], n = [1, 3, 5, 3, 1]; g.isto(x, n, 1, C.muted, { al: a3 * .4 }); g.isto(x.map(v => v + d), n, 1, C.dato, { al: a3 });
          const s = conti(x, n).s; for (const [c, col] of [[4, C.muted], [4 + d, C.stima]]) { g.vert(c, col, { al: a3, y: 5.5, w: 2.4 }); freccia(g.p(c - s, 5.9), g.p(c + s, 5.9), col, { al: a3, doppia: true, w: 2.6 }); testo('stessa s', g.p(c, 5.9), C.ink, { ui: true, size: 21, al: a3, dy: -18 }); } freccia(g.p(4, 7.1), g.p(9, 7.1), C.ink, { al: a3, w: 2.6 }); testo('+5', g.p(6.5, 7.1), C.ink, { ui: true, size: 24, al: a3, dy: 18 }); }
        if (p4 > .004) { const g = grafico({ x: [0, 1000], y: [0, .8], in: [1.8, 1.9, 13, 10] }).assi({ tx: [0, 200, 400, 600, 800, 1000], ty: [0, .2, .4, .6, .8], nx: 'numero di misure N', ny: 'frequenza relativa di una classe', al: p4 }); g.oriz(.35, C.teoria, { al: p4, dash: [8, 6], w: 2.6 }); spezzata(CONV.map(p => g.p(...p)), C.dato, { al: p4, w: 2.8, fino: P.lin(4) }); testo('probabilità', g.p(870, .35), C.teoria, { ui: true, size: 23, al: p4, dy: 28 }); testo('frequenza relativa nei dati (simulati)', g.p(420, .47), C.dato, { ui: true, size: 21, al: p4 }); }
      }
    }
    ]
  });
}
