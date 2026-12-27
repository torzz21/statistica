/* Episodio 3 · La probabilità (capitolo 3 del riassunto, esercizio 3 del parziale) */
{
  const { C, clamp, mix, sp, num, somma, caso, seg, spezzata, poligono, rett, punto, cerchio, freccia, graffa, testo, scritta, didascalia, formula, grafico } = M;

  /* ---------- aiuti per le scene ---------- */
  const pall = (p, col, al = 1, r = .13) => cerchio(p, r, col, { al, pieno: 1, bordo: false });
  const nodo = (p, t, col, al, w = 1.7, h = .86) => { rett(p[0] - w / 2, p[1] - h / 2, w, h, C.fondo, { al, pieno: 1, bordo: false, r: .2 }); rett(p[0] - w / 2, p[1] - h / 2, w, h, col, { al, pieno: .26, r: .2, w: 2 }); scritta(t, p, C.ink, { ui: true, size: 20, al, alone: false }); };
  /* ramo dell'albero: k = quanto è cresciuto, su = etichetta sopra (1) o sotto (-1), sempre staccata dalla linea */
  const ramo = (a, b, t, k, su, o = {}) => {
    spezzata([a, b], o.col || C.muted, { fino: k, al: o.al ?? 1, w: o.w || 2.4 });
    const q = o.dove ?? .5, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), v = Math.sign(su), n = [-dy / L * v, dx / L * v], d = .58 * Math.abs(n[0]) + .27 * Math.abs(n[1]) + .1;
    scritta(t, [mix(a[0], b[0], q) + n[0] * d, mix(a[1], b[1], q) + n[1] * d], C.teoria, { ui: true, size: 19, al: sp(k, .5, 1) * (o.al ?? 1) });
  };
  /* due filtri (o lamelle) in fila: q = [sopra, sotto, numeri] ; domande = dove mettere il punto interrogativo */
  const apparato = (al, nome, su, giu, num1, dom) => {
    if (!(al > .004)) return; const F = [[5, 1], [10.6, 2]], o = { ui: true, size: 19, al };
    freccia([.9, 7], [4.6, 7], C.ink, { al, w: 3 }); freccia([5.4, 7], [10.2, 7], C.due, { al, w: 3 }); freccia([11, 7], [15, 7], C.due, { al, w: 3 }); scritta('passa', [7.8, 7.5], C.due, o); scritta('passa', [13, 7.5], C.due, o);
    for (const [x, n] of F) { rett(x - .22, 4.9, .44, 4.2, C.ink, { al, pieno: .3, r: .1 }); scritta(nome + ' ' + n, [x + .5, 5.3], C.muted, { ...o, size: 18, align: 'left' }); freccia([x, 9.3], [x, 11.1], C.stima, { al, w: 3 }); freccia([x, 4.7], [x, 2.9], C.errore, { al, w: 3 }); scritta(su, [x, 11.6], C.stima, o); scritta(giu, [x, 2.4], C.errore, o); }
    num1.forEach(([t, q]) => scritta(t, q, C.teoria, { ...o, size: 20 })); dom.forEach(([t, q]) => scritta(t, q, C.ink, { ...o, size: 25, align: 'left' }));
  };
  /* faccia di un dado: angolo in basso a sinistra, lato, numero */
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const faccia = (x, y, l, n, col, al = 1, pieno = .2) => { rett(x, y, l, l, col, { al, pieno, r: l * .16, w: 2 }); for (const i of PIPS[n]) cerchio([x + l * (.26 + .24 * (i % 3)), y + l * (.26 + .24 * Math.floor(i / 3))], l * .075, C.ink, { al, pieno: 1, bordo: false }); };
  /* diagrammi di Venn */
  const giro = (c, r) => Array.from({ length: 240 }, (_, i) => [c[0] + r * Math.cos(i * Math.PI / 120), c[1] + r * Math.sin(i * Math.PI / 120)]);
  const lente = (a, ra, b, rb) => {
    const v = [...giro(a, ra).filter(p => Math.hypot(p[0] - b[0], p[1] - b[1]) <= rb), ...giro(b, rb).filter(p => Math.hypot(p[0] - a[0], p[1] - a[1]) <= ra)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < ra + rb && d > Math.abs(ra - rb)) { const q = (d * d + ra * ra - rb * rb) / (2 * d), h = Math.sqrt(Math.max(0, ra * ra - q * q)), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d; for (const s of [-1, 1]) v.push([a[0] + q * ux - s * h * uy, a[1] + q * uy + s * h * ux]); }
    if (v.length < 6) return null; const m = [somma(v.map(p => p[0])) / v.length, somma(v.map(p => p[1])) / v.length];
    return v.sort((p, q) => Math.atan2(p[1] - m[1], p[0] - m[0]) - Math.atan2(q[1] - m[1], q[0] - m[0]));
  };
  const areaLente = (d, a, b) => { if (d >= a + b) return 0; if (d <= Math.abs(a - b)) return Math.PI * Math.min(a, b) ** 2; const x = 2 * Math.acos((d * d + a * a - b * b) / (2 * d * a)), y = 2 * Math.acos((d * d + b * b - a * a) / (2 * d * b)); return .5 * a * a * (x - Math.sin(x)) + .5 * b * b * (y - Math.sin(y)); };
  /* o: colori e opacità delle tre zone, più quella di tutto lo sfondo S */
  const venn = (S, a, ra, b, rb, o) => {
    const al = o.al ?? 1, L = lente(a, ra, b, rb);
    rett(...S, C.muted, { al, pieno: o.fuori ?? 0, r: .3, w: 2 });
    for (const [c, r, col, k] of [[a, ra, C.dato, o.soloE ?? .3], [b, rb, o.colF || C.due, o.soloF ?? .3]]) { poligono(giro(c, r), C.fondo, { al, pieno: 1, bordo: false }); poligono(giro(c, r), col, { al, pieno: k, bordo: false }); }
    if (L) { poligono(L, C.fondo, { al, pieno: 1, bordo: false }); poligono(L, o.colEF || C.stima, { al, pieno: o.EF ?? .45, bordo: false }); }
    cerchio(a, ra, C.dato, { al: al * (o.bordoE ?? 1), w: 2.6 }); cerchio(b, rb, C.due, { al: al * (o.bordoF ?? 1), w: 2.6 });
  };
  /* pallini in griglia: angolo in alto a sinistra, colonne, passo */
  const griglia = (x, y, col, d) => j => [x + (j % col + .5) * d, y - (Math.floor(j / col) + .5) * d];
  /* taglia un poligono convesso tenendo la parte dove f(p) >= 0 */
  const taglia = (v, f) => { const r = []; v.forEach((p, i) => { const q = v[(i + 1) % v.length], a = f(p), b = f(q); if (a >= 0) r.push(p); if (a * b < 0) r.push(mix(p, q, a / (a - b))); }); return r; };

  /* ---------- 1. fotoni su due filtri ---------- */
  const NF = 400, rf = caso(12), NOMI = ['F1', 'D1', 'F2', 'D2', 'T'], conti = [0, 0, 0, 0, 0];
  const BIN = [griglia(2.5, 0, 24, .2), griglia(4.4, 3.75, 6, .2), griglia(9, 0, 16, .2), griglia(9.9, 3.75, 6, .2), griglia(13.4, 8, 6, .28)];
  const FOT = Array.from({ length: NF }, () => { const u = rf(), v = rf(), z = rf(); const e = u < .7 ? (z < .95 ? 0 : 1) : v < .7 ? (z < .95 ? 2 : 3) : 4, j = conti[e]++; let p = BIN[e](j); if (e === 0 || e === 2) p = [p[0], 9.9 - p[1]]; return { e, p }; });
  const contaFot = k => { const v = [0, 0, 0, 0, 0]; for (let i = 0; i < k; i++) v[FOT[i].e]++; return v; };

  /* ---------- 3. serie di lanci: frequenza di "esce 3" ---------- */
  const LOGN = Array.from({ length: 241 }, (_, i) => 1 + 3 * i / 240);
  const serie = seme => { const r = caso(seme), v = []; let n = 0, k = 0; for (const l of LOGN) { const M1 = Math.round(10 ** l); while (n < M1) { n++; if (r.intero(1, 6) === 3) k++; } v.push([l, k / n, k, n]); } return v; };
  const SERIE = Array.from({ length: 12 }, (_, i) => serie(1 + i));

  /* ---------- 7. 120 lanci di un dado ---------- */
  const rl = caso(40), LAN = Array.from({ length: 120 }, () => rl.intero(1, 6));
  const inE = n => n <= 3, inF = n => n % 2 === 1, inG = n => n === 4 || n === 6;
  const disponi = (chiave, celle) => { const c = {}; return LAN.map(n => { const k = chiave(n), j = c[k] = (c[k] ?? -1) + 1; return celle[k](j); }); };
  const quattro = { 11: griglia(2.7, 11.2, 11, .46), 10: griglia(9.3, 11.2, 11, .46), '01': griglia(2.7, 6, 11, .46), '00': griglia(9.3, 6, 11, .46) };
  const POS7 = [disponi(() => 0, { 0: griglia(3, 10.4, 15, .66) }), disponi(n => +inE(n), { 1: griglia(4.2, 11.1, 15, .5), 0: griglia(4.2, 5.9, 15, .5) }),
    disponi(n => '' + +inE(n) + +inF(n), quattro), disponi(n => '' + +inE(n) + +inG(n), quattro), disponi(n => +(n !== 3), { 0: griglia(2.2, 9.6, 5, .5), 1: griglia(6.6, 9.6, 14, .5) })];
  const nE = LAN.filter(inE).length, cont = f => LAN.filter(f).length;

  /* ---------- 12. Venn da trascinare: S ha area 1 ---------- */
  const SV = [1, 2.4, 14, 9.4], AV = SV[2] * SV[3], CE = [5.4, 7.2], RE = 2.9, RF = 2.6, PE = Math.PI * RE * RE / AV, PF = Math.PI * RF * RF / AV;
  const dInd = (() => { let a = Math.abs(RE - RF), b = RE + RF; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; areaLente(c, RE, RF) / AV > PE * PF ? a = c : b = c; } return (a + b) / 2; })();
  const pEF = f => areaLente(Math.hypot(f[0] - CE[0], f[1] - CE[1]), RE, RF) / AV;

  /* ---------- 17. fanta-assione ---------- */
  const VER = [1 / 3, 1 / 6, 1 / 2, 1 / 6, 1 / 8], PTOT = somma(VER) / 5, POST = VER.map(v => v / 5 / PTOT);

  /* ---------- 22. somma di tre dadi ---------- */
  const TRE = Array(19).fill(0); for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) for (let c = 1; c < 7; c++) TRE[a + b + c]++;

  LEZIONE({
    id: 'ep03', slides: [

/* 1 */ {
      titolo: 'Un fotone, due filtri',
      dur: { 1: 5 },
      html: String.raw`
<p class="lead" data-s="0">Un fotone colpisce un filtro. Può passare, può essere assorbito e riemesso, può sparire in calore. Che cosa farà <b>questo</b> fotone? Non lo sa nessuno.</p>
<p data-s="1">Allora ne mando \(\dato{400}\), uno alla volta. Il singolo resta imprevedibile, ma i mucchi crescono in proporzioni regolari.</p>
<p data-s="2">Le percentuali \(\teoria{\text{ocra}}\) non vengono dai mucchi: sono calcolate <b>prima</b>, con poche moltiplicazioni. È l’esercizio 3 del parziale 2026.</p>
<div data-s="3"><p>Alla fine dell’episodio saprai:</p><ul>
<li>dire che cos’è una probabilità e quali <b>nove regole</b> segue;</li>
<li>distinguere eventi <b>indipendenti</b> ed eventi <b>mutuamente esclusivi</b>;</li>
<li>usare la probabilità <b>condizionata</b> e girarla con il teorema di <b>Bayes</b>;</li>
<li>risolvere gli esercizi di <b>eventi in cascata</b> disegnando un albero.</li></ul></div>`,
      disegna(P) {
        const T = P.lin(1), a = P(0), arr = clamp(T / .88) * NF, k = Math.min(NF, Math.floor(arr)), src = [.9, 7];
        for (const [x, t] of [[5, 'filtro 1'], [10.5, 'filtro 2']]) { rett(x - .16, 4.6, .32, 4.8, C.ink, { al: a, pieno: .25, r: .08 }); scritta(t, [x + .35, 5], C.ink, { ui: true, size: 18, al: a, align: 'left' }); }
        freccia(src, [2.2, 7], C.muted, { al: a, w: 2 }); scritta('fotoni', [1.3, 6.3], C.muted, { ui: true, size: 18, al: a });
        const COL = [C.stima, C.errore, C.stima, C.errore, C.dato];
        for (let i = 0; i < k; i++) {
          const { e, p } = FOT[i], u = clamp((T - i / NF * .88) / .12), f1 = [5, 7], f2 = [10.5, 7], due = e > 1;
          let q; if (u < .35) q = mix(src, f1, u / .35); else if (due && u < .65) q = mix(f1, f2, (u - .35) / .3); else { const z = due ? (u - .65) / .35 : (u - .35) / .65; q = mix(due ? f2 : f1, p, sp(z, 0, 1)); }
          pall(q, u < .35 ? C.ink : COL[e], 1, .075);
        }
        const n = contaFot(k), p2 = P(2), et = [['fluorescenza in 1', [8.2, 9.75], .665, 'right'], ['dissipato in 1', [5.8, 3.4], .035, 'left'], ['fluorescenza in 2', [12.9, 9.75], .1995, 'right'], ['dissipato in 2', [11.3, 3.4], .0105, 'left'], ['passa entrambi', [15.4, 8.45], .09, 'right']];
        const PS = [[4.9, 13.0], [5.8, 2.1], [10.6, 11.9], [11.3, 2.1], [14.3, 5.7]];
        et.forEach(([t, q, pr, al], i) => { const w = P(1) > .001 ? 1 : 0, y0 = i === 0 || i === 2 ? 9.6 : q[1]; if (i === 0) { scritta(t, [2.5, y0], C.ink, { ui: true, size: 17, al: w, align: 'left' }); } else if (i === 2) { scritta(t, [9, y0], C.ink, { ui: true, size: 17, al: w, align: 'left' }); } else scritta(t, q, C.ink, { ui: true, size: 17, al: w, align: al });
          if (i === 0) scritta(n[i], [7.7, 10.4], COL[i], { ui: true, size: 21, al: w, align: 'left' }); if (i === 2) scritta(n[i], [12.6, 10.4], COL[i], { ui: true, size: 21, al: w, align: 'left' });
          if (i === 1 || i === 3) scritta(n[i], [q[0], 2.75], COL[i], { ui: true, size: 21, al: w, align: 'left' }); if (i === 4) scritta(n[i], [14.3, 5.85], COL[i], { ui: true, size: 21, al: w });
          const pp = i === 0 ? [7.7, 11.1] : i === 2 ? [12.6, 11.1] : i === 4 ? [14.3, 5.15] : PS[i]; scritta(num(100 * pr, i === 0 || i === 1 ? 1 : i === 4 ? 0 : 2) + '%', pp, C.teoria, { ui: true, size: 21, al: p2, align: i === 4 ? 'center' : 'left' }); });
        didascalia(`fotoni partiti: ${k}`, a);
      }
    },

/* 2 */ {
      titolo: 'Fenomeno casuale, risultati, eventi',
      dur: { 3: 2.4 },
      html: String.raw`
<p data-s="0">Fisso le condizioni iniziali e ripeto. Se <b>appoggio</b> un dado il risultato è sempre lo stesso: fenomeno <b>deterministico</b>. Se lo <b>lancio</b> può cambiare ogni volta: fenomeno <b>aleatorio</b>, cioè casuale. Anche misurare è un fenomeno aleatorio, per via dell’errore casuale.</p>
<div class="box def" data-s="1"><span class="tag">Spazio dei risultati S</span>È l’insieme di tutti i risultati possibili. Dado: \(S=\{1,2,3,4,5,6\}\). Moneta: \(S=\{\text{Testa},\text{Croce}\}\).</div>
<p data-s="2">Un <b>evento</b> è un insieme di risultati. \(\{3\}\) è un evento <b>semplice</b>: un solo risultato. \(\dato{\{1,2,3\}}\) è <b>composto</b>: “esce 1 <b>o</b> 2 <b>o</b> 3”.</p>
<div class="box def" data-s="3"><span class="tag">Spazio degli eventi</span>\(\mathcal E\) è l’insieme di <b>tutte</b> le parti di \(S\), compresi l’insieme vuoto \(\emptyset\) (non esce niente: impossibile) e \(S\) stesso (esce qualcosa: certo). Per la moneta sono 4, per il dado \(2^6=64\).</div>
<p data-s="4">Una <b>misura</b> funziona allo stesso modo. \(S\) è l’elenco dei valori \(x'_j\) che lo strumento può dare. Sono eventi “la misura cade fra \(9.8\) e \(10.0\)” oppure “la misura supera \(10.1\)”.</p>`,
      disegna(P) {
        const a0 = P(0) * (1 - P(1)), b = P(1) * (1 - P(4)), r = [5, 2, 6, 3, 1, 3, 4];
        for (let i = 0; i < 7; i++) { faccia(1.1 + 2 * i, 8.6, 1.6, 4, C.muted, a0); faccia(1.1 + 2 * i, 3.4, 1.6, r[i], C.dato, a0, .3); }
        scritta('lo appoggio 7 volte: deterministico', [1.1, 11], C.ink, { ui: true, size: 22, al: a0, align: 'left' }); scritta('lo lancio 7 volte: aleatorio', [1.1, 5.8], C.ink, { ui: true, size: 22, al: a0, align: 'left' });
        if (b > 0) {
          const p2 = P(2), p3 = P(3), X = i => 1.55 + 2.2 * i;
          rett(.6, 8.6, 14.8, 3.4, C.muted, { al: b, pieno: .06, r: .3 }); scritta('S', [15.05, 11.55], C.ink, { size: 24, al: b, align: 'right' });
          rett(1.2, 8.9, 6.6, 2.5, C.dato, { al: b * p2, pieno: .16, r: .3, w: 3 }); rett(5.75, 9.1, 1.9, 2.1, C.due, { al: b * p2, pieno: .2, r: .25, w: 3 });
          for (let i = 0; i < 6; i++) faccia(X(i), 9.4, 1.5, i + 1, C.ink, b, .12);
          testo('composto {1, 2, 3}', [3.4, 8.1], C.dato, { ui: true, size: 20, al: b * p2 }); testo('semplice {3}', [7.4, 8.1], C.due, { ui: true, size: 20, al: b * p2 });
          const ev = Array.from({ length: 64 }, (_, m) => m).sort((p, q) => { const c = m => [0, 1, 2, 3, 4, 5].reduce((s, i) => s + (m >> i & 1), 0); return c(p) - c(q) || p - q; }), t = P.lin(3) * 72;
          ev.forEach((m, j) => { const al = b * clamp((t - j) / 6), x = .75 + (j % 8) * 1.83, y = 6.55 - Math.floor(j / 8) * .68; for (let i = 0; i < 6; i++) rett(x + i * .26, y, .23, .34, C.dato, { al, pieno: m >> i & 1 ? .9 : .06, w: .8, r: .04 }); });
          scritta('∅', [1.53, 7.3], C.ink, { ui: true, size: 19, al: b * p3 }); scritta('S', [14.35, 1.3], C.ink, { size: 21, al: b * p3 });
          scritta('i 64 eventi del dado (pieno = il risultato ne fa parte)', [.75, 1.0], C.muted, { ui: true, size: 17, al: b * p3, align: 'left' });
        }
        const c = P(4); if (c > 0) {
          const g = grafico({ x: [9.45, 10.55], y: [0, 1], in: [1, 5, 14, 5] }).assi({ ty: false, tx: [9.5, 9.6, 9.7, 9.8, 9.9, 10, 10.1, 10.2, 10.3, 10.4, 10.5], dx: 1, nx: 'valori possibili dello strumento   [mm]', al: c });
          rett(g.X(9.76), 5.3, g.X(10.04) - g.X(9.76), 1.4, C.dato, { al: c, pieno: .25, r: .2 }); rett(g.X(10.16), 5.3, g.X(10.54) - g.X(10.16), 1.4, C.due, { al: c, pieno: .25, r: .2 });
          for (let i = 0; i < 11; i++) pall([g.X(9.5 + i / 10), 6], C.ink, c, .2);
          testo('E: fra 9.8 e 10.0', [g.X(9.9), 7.3], C.dato, { ui: true, size: 21, al: c }); testo('E′: maggiore di 10.1', [g.X(10.35), 7.3], C.due, { ui: true, size: 21, al: c });
          didascalia('S = 11 valori possibili', c);
        }
      }
    },

/* 3 */ {
      titolo: 'Ripetere tante volte: la frequenza si assesta',
      stato: () => ({ s: 0 }), dur: { 1: 4 },
      azioni: { rilancia: st => { st.s = (st.s + 1) % SERIE.length; } },
      html: String.raw`
<p data-s="0">Evento \(E\): “esce 3”. Lancio il dado \(N\) volte e conto quante volte succede, \(\dato{n_E}\). Il rapporto \(\dato{f_E=n_E/N}\) è la <b>frequenza</b> di \(E\).</p>
<p data-s="1">Con pochi lanci la frequenza balla. Andando avanti (l’asse è fatto di potenze di 10) si assesta vicino a \(\teoria{1/6=0.167}\).</p>
<p data-s="2">Rifaccio l’esperimento altre cinque volte. All’inizio ogni serie va per conto suo, alla fine si stringono tutte attorno allo stesso valore.</p>
<div class="box def" data-s="3"><span class="tag">Probabilità frequentista</span>\[\teoria{P(E)}:=\lim_{N\to\infty}\dato{\frac{n_E}{N}}\] È la frazione di volte in cui \(E\) succede, se ripeto la prova infinite volte.</div>
<div class="bottoni" data-s="1"><button class="btn sm" data-az="rilancia">Altri 10 000 lanci</button></div>
<p data-s="4">È la definizione che useremo per <b>ricavare</b> le regole: conto i casi su \(N\) prove, divido per \(N\), poi faccio crescere \(N\).</p>`,
      disegna(P, st) {
        const g = grafico({ x: [1, 4], y: [0, .5], in: [1.7, 1.9, 13.2, 10] }).assi({ tx: [[1, '10'], [2, '100'], [3, '1000'], [4, '10 000']], ty: [0, .1, .2, .3, .4, .5], nx: 'numero di lanci N', ny: 'frequenza di “esce 3”', al: P(0) });
        const S = SERIE[st.s], T = P.lin(1), i = Math.round(T * 240), pt = v => v.map(q => g.p(q[0], Math.min(q[1], .5)));
        for (let j = 1; j < 6; j++) spezzata(pt(SERIE[(st.s + j) % SERIE.length]), C.muted, { fino: P(2), w: 1.6, al: .7 });
        g.oriz(1 / 6, C.teoria, { al: P(0) * (.4 + .6 * P(1)), dash: [8, 6], w: 2.4 }); testo('1/6', g.p(4, 1 / 6), C.teoria, { ui: true, al: P(0), size: 22, dy: -16, dx: -14 });
        spezzata(pt(S), C.dato, { fino: T, w: 3.2 }); if (T > 0) punto(g.p(S[i][0], Math.min(S[i][1], .5)), C.dato, { r: 6 });
        didascalia(T > 0 ? `N = ${S[i][3]}      uscite del 3: ${S[i][2]}      f = ${num(S[i][1], 3)}` : 'premi Avanti per lanciare', P(0));
      }
    },

/* 4 */ {
      titolo: 'Quando non serve lanciare: contare i casi',
      html: String.raw`
<p data-s="0">Ripetere all’infinito è impossibile. Spesso parto da un <b>modello</b>: per un dado non truccato i risultati sono tutti ugualmente probabili, \(1/6\) ciascuno. Allora basta contare (definizione <b>classica</b>): \[P(E)=\frac{\text{casi favorevoli}}{\text{casi possibili}}\] Poi il modello va verificato con i dati.</p>
<p data-s="1"><b>Parziale 2022.</b> Una pedina avanza del numero uscito. Con 3 lanci, qual è la probabilità di aver fatto 7 passi? I casi possibili sono \(6^3=216\): ecco tutte le terne, un quadro per ogni valore del primo lancio.</p>
<p data-s="2">Accendo le terne con somma 7: \(5+4+3+2+1=15\). \[P=\frac{15}{216}=0.069=6.9\%\]</p>
<p data-s="3">Dopo il terzo lancio la pedina è a 7. Arriva a 12 con il quarto? Serve un 5: un caso su sei, \(P=1/6=0.167\). Il quarto lancio non dipende dai primi tre: i due eventi sono <b>indipendenti</b> (ci torneremo).</p>
<div class="box att" data-s="4"><span class="tag">Attenzione</span>La formula vale <b>solo</b> se i casi sono ugualmente probabili. “Domani piove o non piove” sono due casi, ma non per questo la probabilità è \(1/2\).</div>`,
      disegna(P) {
        const a = P(0), p1 = P(1), p2 = P(2), p3 = P(3), d = .44;
        for (let n = 1; n < 7; n++) { const x = mix(1.3 + 2.3 * (n - 1), 1.1 + ((n - 1) % 3) * 4.9, p1), y = mix(7, n < 4 ? 8.9 : 4.5, p1);
          if (p1 < 1) { faccia(x, y, 1.8, n, C.dato, a * (1 - p1), .25); scritta('1/6', [x + .9, y - .6], C.teoria, { ui: true, size: 22, al: a * (1 - sp(p1, 0, .4)) }); }
          for (let b = 1; b < 7; b++) for (let c = 1; c < 7; c++) { const si = n + b + c === 7; rett(x + (c - 1) * d, y + (b - 1) * d, d - .06, d - .06, si && p2 > .02 ? C.stima : C.muted, { al: p1, pieno: si ? .15 + .8 * p2 : .15, w: si && p2 > .5 ? 1.6 : .7, r: .05 }); }
          faccia(x + 2.85, y + .85, .85, n, C.dato, p1, .25); scritta([5, 4, 3, 2, 1, 0][n - 1], [x + 3.27, y + 2.25], C.stima, { ui: true, size: 25, al: p2 }); }
        scritta('quadro: valore del primo lancio  ·  righe e colonne: secondo e terzo', [1.1, 12.1], C.muted, { ui: true, size: 17, al: p1, align: 'left' });
        for (let i = 0; i < 14; i++) { const x = 1 + i; rett(x, 1.1, .94, .94, i === 12 ? C.stima : C.muted, { al: p3, pieno: i === 12 ? .5 : .1, r: .1, w: 1.2 }); scritta(i, [x + .47, 1.57], i === 12 ? C.ink : C.muted, { ui: true, size: 18, al: p3, alone: false }); }
        cerchio([8.47, 2.5], .27, C.dato, { al: p3, pieno: .9 }); for (let k = 1; k < 7; k++) { const x = 8.47 + k, si = k === 5, v = Array.from({ length: 21 }, (_, j) => { const u = j / 20; return [mix(8.47, x, u), 2.5 + (.35 + .2 * k) * 4 * u * (1 - u) * .8 - u * .3]; }); spezzata(v, si ? C.stima : C.muted, { fino: p3, al: si ? 1 : .45, w: si ? 3.4 : 1.4 }); }
        testo('serve un 5', [14.2, 3.6], C.stima, { ui: true, size: 19, al: p3 });
        didascalia(p3 > .5 ? 'quarto lancio, partendo da 7' : p2 > .5 ? 'terne con somma 7: 15 su 216' : p1 > .5 ? '216 terne ugualmente probabili' : 'modello: sei facce ugualmente probabili', a);
      }
    },

/* 5 */ {
      titolo: 'Tre regole e tre modi di intenderla',
      html: String.raw`
<p data-s="0">C’è un altro modo di partire: non dico <b>quanto vale</b> la probabilità, ma <b>come si comporta</b>. Immagina \(S\) come un foglio e gli eventi come zone del foglio.</p>
<div class="box def" data-s="1"><span class="tag">Probabilità assiomatica</span><b>1.</b> \(P(E)\) è un numero reale e \(P(E)\ge0\) per ogni evento.<br><b>2.</b> \(P(S)=1\): qualcosa deve succedere.</div>
<div class="box def" data-s="2"><span class="tag">Terza regola</span><b>3.</b> Se gli eventi sono <b>disgiunti</b> (non si toccano: \(E_i\cap E_j=\emptyset\)), la probabilità dell’unione è la somma: \[P(E_1\cup E_2\cup\dots)=P(E_1)+P(E_2)+\dots\]</div>
<p data-s="3">Terzo modo, <b>soggettivo</b>: la probabilità misura quanto mi fido di un’ipotesi, e la aggiorno quando arriva un dato nuovo. È la strada della statistica <b>bayesiana</b>. L’esempio nella scena lo calcoleremo più avanti.</p>
<div class="box spiega" data-s="4"><span class="tag">In parole semplici</span><b>Frequentista</b>: in che frazione delle prove succede. <b>Assiomatica</b>: qualunque assegnazione di numeri che rispetta le tre regole. <b>Bayesiana</b>: il mio grado di fiducia, aggiornato con i dati, come quando cambio idea sul meteo guardando il cielo. Noi useremo la prima; le regole di calcolo sono le stesse.</div>`,
      disegna(P) {
        const k = 1 - P(3), a = P(0) * k, p1 = P(1), p2 = P(2), v = [.1, .25, .15, .2], n = ['E₁', 'E₂', 'E₃', 'E₄'], X0 = 1.2, W = 13.6;
        const R = [[2, 9.4, 2.6, 1.9], [6.3, 6.6, 4.4, 3.1], [11.4, 9.2, 2.7, 1.9], [1.9, 5.7, 3.3, 2.1]];
        rett(X0, 5, W, 7, C.muted, { al: a, pieno: .05 + .1 * p1, r: .3, w: 2 }); scritta('S', [14.4, 5.55], C.ink, { size: 26, al: a });
        rett(X0, 1.7, W, 1.5, C.muted, { al: a * p1, pieno: .1, r: .06 }); for (const [t, x] of [['0', X0], ['0.5', X0 + W / 2], ['1', X0 + W]]) { seg([x, 1.7], [x, 1.5], C.muted, { al: a * p1 }); scritta(t, [x, 1.1], C.muted, { ui: true, size: 18, al: a * p1 }); }
        testo('P(S) = 1', [X0 + W, 3.65], C.ink, { ui: true, size: 21, al: a * p1, align: 'right' });
        let c = 0; R.forEach((r, i) => { const w = v[i] * W, q = sp(p2, i * .12, .6 + i * .12), z = mix(r, [X0 + c * W, 1.7, w, 1.5], q); rett(...r, C.dato, { al: a, pieno: .12, r: .3 }); if (q > 0) rett(...z, C.dato, { al: a, pieno: .55, r: mix(.3, .05, q) }); scritta(`${n[i]}  ${num(v[i], 2)}`, [r[0] + r[2] / 2, r[1] + r[3] / 2], C.ink, { ui: true, size: 20, al: a, alone: false }); scritta(n[i], [X0 + (c + v[i] / 2) * W, 2.45], C.ink, { ui: true, size: 19, al: a * sp(p2, .85, 1), alone: false }); c += v[i]; });
        testo('0.10 + 0.25 + 0.15 + 0.20 = 0.70', [X0, 3.65], C.dato, { ui: true, size: 21, al: a * p2, align: 'left' });
        const b = P(3), y = [8.7, 4]; [[.1, 'prima: 10%', C.teoria], [.093 / .228, 'dopo: 41%', C.stima]].forEach(([f, t, col], i) => { rett(1.4, y[i], 13.2, 1.5, C.muted, { al: b, pieno: .08, r: .1 }); rett(1.4, y[i], 13.2 * f, 1.5, col, { al: b, pieno: .6, r: .1 }); scritta(t, [1.4, y[i] + 2], C.ink, { ui: true, size: 24, al: b, align: 'left' }); });
        freccia([8, 8.3], [8, 6.1], C.ink, { al: b }); testo('dato nuovo: il test è positivo', [8.4, 7.2], C.ink, { ui: true, size: 20, al: b, align: 'left' });
        didascalia(P(3) > .5 ? 'quanto mi fido dell’ipotesi “ha il gene”' : '', b);
      }
    },

/* 6 */ {
      titolo: 'Operazioni tra eventi',
      html: String.raw`
<p data-s="0">Lancio un dado. \(\dato{E}\): esce un numero \(\le3\), cioè \(\dato{\{1,2,3\}}\). \(\due{F}\): esce un dispari, \(\due{\{1,3,5\}}\). Questo disegno si chiama <b>diagramma di Venn</b>.</p>
<p data-s="1"><b>Somma</b> \(E+F\) (unione, \(E\cup F\)): si osserva \(E\) <b>o</b> \(F\), o entrambi. Qui \(E+F=\{1,2,3,5\}\).</p>
<p data-s="2"><b>Prodotto</b> \(EF\) (intersezione, \(E\cap F\)): si osservano <b>sia</b> \(E\) <b>sia</b> \(F\). Qui \(EF=\{1,3\}\).</p>
<p data-s="3"><b>Complementare</b> \(\overline E\): <b>non</b> si osserva \(E\). Qui \(\overline E=\{4,5,6\}\).</p>
<p data-s="4"><b>Condizionato</b> \(E|F\), “\(E\) dato \(F\)”: so già che è uscito \(F\). Tutto il resto sparisce e \(F\) diventa il <b>nuovo spazio dei risultati</b>. Dentro \(\{1,3,5\}\), \(E\) si realizza con \(\{1,3\}\).</p>
<div class="box def" data-s="5"><span class="tag">Eventi mutuamente esclusivi (disgiunti)</span>Se succede uno, l’altro è impossibile: \(EG=\emptyset\). Per esempio \(E=\{1,2,3\}\) e \(G=\{4,6\}\).</div>`,
      disegna(P) {
        const a = P(0), [p1, p2, p3, p4, p5] = [1, 2, 3, 4, 5].map(P), m = (z, ...v) => v.reduce((s, x, i) => mix(s, x, [p1, p2, p3, p4, p5][i]), z);
        const A = mix([6, 7], [4.9, 7], p5), B = mix([10, 7], [11.3, 7], p5), r = mix(3.1, 2.8, p5), S = [.8, 2.2, 14.4, 9.8];
        venn(S, A, r, B, r, { al: a, fuori: m(.05, .05, .05, .45, 0, .05), soloE: m(.28, .5, .08, 0, 0, .35), soloF: m(.28, .5, .08, .45, .3, .35), EF: m(.35, .5, .75, 0, .75, .4), colF: p3 > .5 && p4 < .5 ? C.muted : C.due, bordoE: m(1, 1, 1, 1, .35, 1) });
        const q = { 1: [[8, 8.3], [4.2, 8.4]], 2: [[4.7, 7], [3.9, 5.9]], 3: [[8, 5.7], [6.1, 6.4]], 4: [[2.1, 3.3], [10.5, 7.7]], 5: [[11.3, 7], [8.1, 3.4]], 6: [[13.9, 3.3], [12.1, 6.2]] };
        const vivi = n => m(1, inE(n) || inF(n) ? 1 : .3, inE(n) && inF(n) ? 1 : .3, inE(n) ? .3 : 1, inF(n) ? 1 : 0, 1);
        for (let n = 1; n < 7; n++) scritta(n, mix(...q[n], p5), C.ink, { ui: true, size: 34, al: a * vivi(n), alone: false });
        scritta('E', [A[0] - 2.5, A[1] + 2.75], C.dato, { size: 30, al: a * m(1, 1, 1, 1, .4, 1) }); scritta(p5 > .5 ? 'G' : 'F', [B[0] + 2.5, B[1] + 2.75], C.due, { size: 30, al: a }); scritta('S', [14.6, 11.4], C.ink, { size: 26, al: a * m(1, 1, 1, 1, .25, 1) });
        didascalia(p5 > .5 ? 'E ∩ G = ∅ : mutuamente esclusivi' : p4 > .5 ? 'E | F : dentro {1, 3, 5} restano {1, 3}' : p3 > .5 ? 'non E = {4, 5, 6}' : p2 > .5 ? 'E F = {1, 3}' : p1 > .5 ? 'E + F = {1, 2, 3, 5}' : 'E = {1, 2, 3}      F = {1, 3, 5}', a);
      }
    },

/* 7 */ {
      titolo: 'Le prime tre regole, contando',
      html: String.raw`
<p data-s="0">Lancio il dado \(N=120\) volte (simulate). Ogni pallino è un lancio. Le regole escono da sole mettendo in ordine i pallini.</p>
<div class="box def" data-s="1"><span class="tag">Regola 1: complementare</span>Ogni lancio sta in \(E\) oppure in \(\overline E\), mai in tutti e due: \(n_E+n_{\overline E}=N\). Divido per \(N\) e faccio crescere \(N\): \[P(\overline E)=1-P(E)\] Con \(E=S\) trovo \(P(\emptyset)=0\).</div>
<div class="box def" data-s="2"><span class="tag">Regola 2: spezzare un evento</span>Separo anche per \(F\) (dispari). La riga di \(E\) si divide in due mucchi: \(n_E=n_{EF}+n_{E\overline F}\), quindi \[P(E)=P(EF)+P(E\overline F)\]</div>
<div class="box def" data-s="3"><span class="tag">Regola 3: eventi mutuamente esclusivi</span>Al posto di \(F\) prendo \(G=\{4,6\}\), che esclude \(E\). La casella in alto a sinistra resta <b>vuota</b>: \(P(EG)=0\).</div>
<p data-s="4"><b>Esercizio.</b> Dado non truccato: qual è la probabilità che <b>non</b> esca 3? Regola 1: \[P=1-\tfrac16=\tfrac56=0.833\] Quando l’evento ha tanti casi, guarda sempre se il complementare ne ha pochi.</p>`,
      disegna(P) {
        const a = P(0), p = [1, 2, 3, 4].map(P), dopo = p[3];
        const w = [0, 1, 2, 3, 4].map(k => (k ? p[k - 1] : 1) * (k < 4 ? 1 - p[k] : 1));
        const box = (x, y, l, h, al, col = C.muted) => rett(x, y, l, h, col, { al, pieno: .05, r: .2, w: 1.4 });
        box(3.9, 7.9, 8.2, 3.7, w[1]); box(3.9, 2.7, 8.2, 3.7, w[1]); for (const [x, y] of [[2.5, 7.9], [9.1, 7.9], [2.5, 2.7], [9.1, 2.7]]) box(x, y, 5.5, 3.7, w[2] + w[3], C.muted);
        box(1.9, 5.2, 3.1, 4.7, dopo); box(6.3, 5.2, 7.6, 4.7, dopo);
        LAN.forEach((n, i) => { let q = POS7[0][i]; for (let k = 1; k < 5; k++) q = mix(q, POS7[k][i], sp(p[k - 1], (i % 12) * .02, .78 + (i % 12) * .02)); pall(q, mix(0, 1, dopo) > .5 ? (n === 3 ? C.errore : C.stima) : inE(n) ? C.dato : C.muted, a, mix(.2, .17, p[0])); });
        const L = (t, q, al, col = C.ink, o = {}) => scritta(t, q, col, { ui: true, size: 20, al, ...o });
        L('E', [3.2, 9.8], w[1], C.dato, { size: 26 }); L('non E', [2.9, 4.5], w[1]); L(`${nE}`, [12.7, 9.8], w[1], C.dato, { size: 24, align: 'left' }); L(`${120 - nE}`, [12.7, 4.5], w[1], C.ink, { size: 24, align: 'left' });
        const r = w[2] + w[3]; L('E', [1.6, 9.8], r, C.dato, { size: 26 }); L('non E', [1.35, 4.5], r, C.ink, { size: 17 }); L('F (dispari)', [5.25, 12.05], w[2], C.due); L('non F', [11.85, 12.05], w[2]); L('G = {4, 6}', [5.25, 12.05], w[3], C.due); L('non G', [11.85, 12.05], w[3]);
        [[w[2], inF], [w[3], inG]].forEach(([al, f]) => { L(cont(n => inE(n) && f(n)), [7.6, 12.05], al, C.ink, { size: 22 }); L(cont(n => inE(n) && !f(n)), [14.2, 12.05], al, C.ink, { size: 22 }); L(cont(n => !inE(n) && f(n)), [7.6, 6.85], al, C.ink, { size: 22 }); L(cont(n => !inE(n) && !f(n)), [14.2, 6.85], al, C.ink, { size: 22 }); });
        testo('impossibile', [5.25, 9.75], C.errore, { ui: true, size: 22, al: w[3] });
        L('esce 3', [3.45, 10.5], dopo, C.errore); L('non esce 3', [10.1, 10.5], dopo, C.stima); L(`${cont(n => n === 3)} su 120`, [3.45, 4.65], dopo); L(`${cont(n => n !== 3)} su 120`, [10.1, 4.65], dopo);
        didascalia(dopo > .5 ? `frequenza di “non 3”: ${num(cont(n => n !== 3) / 120, 3)}   (previsto 0.833)` : w[3] > .5 ? 'E e G non capitano mai insieme' : w[2] > .5 ? `${nE} = ${cont(n => inE(n) && inF(n))} + ${cont(n => inE(n) && !inF(n))}` : w[1] > .5 ? `${nE} + ${120 - nE} = 120` : 'N = 120 lanci', a);
      }
    },

/* 8 */ {
      titolo: 'La regola della somma',
      html: String.raw`
<p data-s="0">Quanto vale \(P(E+F)\), cioè “\(E\) oppure \(F\)”? Riprendo \(\dato{E=\{1,2,3\}}\) e \(\due{F=\{1,3,5\}}\): ciascuno vale \(1/2\).</p>
<p data-s="1">Se li sommo e basta ottengo \(1/2+1/2=1\): vorrebbe dire che \(E+F\) è certo. Falso: il 4 e il 6 restano fuori. La parte comune \(\{1,3\}\) è stata contata <b>due volte</b>.</p>
<div class="box def" data-s="2"><span class="tag">Regola 4: probabilità totale</span>Tolgo una volta la parte comune: \[P(E+F)=P(E)+P(F)-P(EF)\] Qui \(\tfrac12+\tfrac12-\tfrac13=\tfrac23\). Controllo: \(\{1,2,3,5\}\) sono 4 facce su 6.</div>
<div class="box def" data-s="3"><span class="tag">Regola 5: eventi mutuamente esclusivi</span>Se non c’è parte comune non c’è niente da togliere: \[P(E+G)=P(E)+P(G)\] Con \(G=\{4,6\}\): \(\tfrac12+\tfrac13=\tfrac56\). Vale per quanti eventi vuoi, purché disgiunti a due a due.</div>
<p data-s="4">Se i pezzi disgiunti coprono <b>tutto</b> \(S\) formano una <b>partizione</b>, e allora \(\sum_iP(E_i)=1\). È il controllo migliore negli esercizi: la somma di tutti i casi deve fare 1.</p>`,
      disegna(P) {
        const a = P(0), [p1, p2, p3, p4] = [1, 2, 3, 4].map(P), k = a * (1 - p4), S = [.8, 5.4, 14.4, 6.9];
        const A = mix([6.3, 8.8], [4.6, 8.8], p3), B = mix([9.7, 8.8], [11.4, 8.8], p3), r = 2.6, rG = mix(r, 2.15, p3);
        venn(S, A, r, B, rG, { al: k, fuori: .04, EF: mix(.35, .85, p1 * (1 - p2)), colEF: p1 > .3 && p2 < .5 ? C.errore : C.stima });
        const q = { 1: [[8, 9.7], [3.9, 9.9]], 3: [[8, 7.9], [5.6, 8.9]], 2: [[5.1, 8.8], [3.9, 7.7]], 5: [[10.9, 8.8], [8.1, 6.2]], 4: [[1.7, 6.2], [10.8, 9.4]], 6: [[14.3, 6.2], [12, 8.1]] };
        for (const n in q) scritta(n, mix(...q[n], p3), C.ink, { ui: true, size: 27, al: k, alone: false });
        scritta('E', [A[0] - 2.3, 11.3], C.dato, { size: 27, al: k }); scritta(p3 > .5 ? 'G' : 'F', [B[0] + 2.3, 11.3], C.due, { size: 27, al: k });
        testo('contati 2 volte', [8, 5.85], C.errore, { ui: true, size: 19, al: k * p1 * (1 - p2) });
        /* barra: E da 0 a 1/2, F accostato e poi fatto scorrere sopra la parte comune */
        const X0 = 1.2, W = 13.6, y = 2, f0 = mix(mix(.5 * p1, .5 - 1 / 3, p2), .5, p3), fw = mix(.5, 1 / 3, p3), bar = p1 * k;
        rett(X0, y, W, 1.9, C.muted, { al: a, pieno: .05, r: .05 }); for (let i = 0; i <= 6; i++) { seg([X0 + W * i / 6, y], [X0 + W * i / 6, y - .18], C.muted, { al: a }); scritta(['0', '1/6', '1/3', '1/2', '2/3', '5/6', '1'][i], [X0 + W * i / 6, y - .6], C.muted, { ui: true, size: 17, al: a }); }
        rett(X0, y + .95, W * .5, .9, C.dato, { al: k, pieno: .55, r: .05 }); rett(X0 + W * f0, y + .05, W * fw, .9, C.due, { al: k, pieno: .55, r: .05 });
        scritta('P(E)', [X0 + W * .25, y + 1.4], C.ink, { ui: true, size: 18, al: k, alone: false }); scritta(p3 > .5 ? 'P(G)' : 'P(F)', [X0 + W * (f0 + fw / 2), y + .5], C.ink, { ui: true, size: 18, al: k, alone: false });
        const fin = mix(mix(1, 2 / 3, p2), 5 / 6, p3), cf = p1 > .5 && p2 < .5 ? C.errore : C.stima; seg([X0 + W * fin, y - .1], [X0 + W * fin, y + 2.35], cf, { al: bar, w: 3.4 }); testo(p3 > .5 ? '5/6' : p2 > .5 ? '2/3' : '1: troppo!', [X0 + W * fin, y + 2.35], cf, { ui: true, size: 22, al: bar, dy: -13, dx: fin > .95 ? -28 : 0 });
        if (p4 > 0) { const v = [.16, .24, .12, .28, .2], CL = [C.dato, C.due, C.teoria, C.stima, C.errore], T = [0, .2, .36, .52, .78, 1], Bm = [0, .12, .44, .52, .82, 1]; let c = 0;
          v.forEach((w, i) => { const pg = x => [S[0] + S[2] * x, 0]; poligono([[pg(Bm[i])[0], 5.4], [pg(Bm[i + 1])[0], 5.4], [pg(T[i + 1])[0], 12.3], [pg(T[i])[0], 12.3]], CL[i], { al: p4, pieno: .35, w: 2 }); scritta('E' + '₁₂₃₄₅'[i], [S[0] + S[2] * (T[i] + T[i + 1] + Bm[i] + Bm[i + 1]) / 4, 8.8], C.ink, { size: 27, al: p4, alone: false });
            const q = sp(p4, .1 * i, .5 + .1 * i), x = (T[i] + T[i + 1] + Bm[i] + Bm[i + 1]) / 4, ww = (T[i + 1] - T[i] + Bm[i + 1] - Bm[i]) / 2; rett(X0 + W * c, y + .05, W * ww * q, 1.8, CL[i], { al: p4, pieno: .55, r: .05 }); scritta('E' + '₁₂₃₄₅'[i], [X0 + W * (c + ww / 2), y + .95], C.ink, { size: 22, al: sp(p4, .8, 1), alone: false }); c += ww; }); }
        didascalia(p4 > .5 ? 'partizione di S: la somma fa 1' : '', p4);
      }
    },

/* 9 */ {
      titolo: 'Probabilità condizionata: lo spazio si restringe',
      html: String.raw`
<p data-s="0">Lancio un dado di nascosto. Qual è la probabilità di \(\dato{E}\): “numero \(\le3\)”? Tre facce su sei: \(1/2\).</p>
<p data-s="1">Ora ti do un indizio: è uscito un <b>dispari</b> (evento \(\due{F}\)). Le facce 2, 4 e 6 non sono più possibili: via.</p>
<p data-s="2">Restano \(1,3,5\) e devono di nuovo fare il \(100\%\). Lo spazio è diventato \(F\); lo <b>ingrandisco</b> finché occupa tutto. Di queste tre facce, due stanno in \(E\): \(P(E|F)=2/3\).</p>
<div class="box def" data-s="3"><span class="tag">Regola 6: probabilità condizionata</span>\[P(E|F)=\frac{P(EF)}{P(F)}\] Qui \(\tfrac13\) diviso \(\tfrac12\) fa \(\tfrac23\). Dividere per \(P(F)\) è proprio l’ingrandimento. In modo simmetrico \(P(F|E)=P(EF)/P(E)\).</div>
<div class="box spiega" data-s="4"><span class="tag">Perché</span>Guardo solo le \(n_F\) prove in cui è uscito \(F\): \[f(E|F)=\frac{n_{EF}}{n_F}=\frac{n_{EF}/N}{n_F/N}\to\frac{P(EF)}{P(F)}\]</div>
<p data-s="5"><b>Caso limite.</b> Se l’indizio è \(F=\{1,3\}\), tutto contenuto in \(E\), allora \(P(E|F)=1\): dopo \(F\), \(E\) è <b>certo</b>.</p>
<div class="box att" data-s="6"><span class="tag">Attenzione: refuso nelle slide</span>Nella slide 23 la dimostrazione “simmetrica” è scritta ancora con \(E|F\). Quella giusta è \(f(F|E)=n_{EF}/n_E\to P(F|E)\).</div>`,
      disegna(P) {
        const a = P(0), p1 = P(1), p2 = P(2), p5 = P(5), X0 = 1.2, W = 13.6;
        let x = X0; for (let n = 1; n < 7; n++) {
          const f = inF(n), g = n === 1 || n === 3, w = mix(mix(1 / 6, f ? 1 / 3 : 0, p2), g ? 1 / 2 : 0, p5), al = a * (f ? (g ? 1 : 1 - p5) : 1 - p1 * (1 - .18 * (1 - p2))), L = W * w, l = Math.min(1.7, L - .3);
          if (L > .05) { rett(x + .06, 7.2 - (f ? 0 : p1 * .8), L - .12, 3.4, inE(n) ? C.dato : C.muted, { al, pieno: inE(n) ? .42 : .1, r: .15 }); if (l > .3) faccia(x + L / 2 - l / 2, 8.05 - (f ? 0 : p1 * .8), l, n, C.ink, al, .1);
            seg([x + .1, 11], [x + L - .1, 11], C.due, { al: a * p1 * (f ? (g ? 1 : 1 - p5) : 0), w: 6 }); }
          x += L;
        }
        testo(p5 > .5 ? 'F = {1, 3}' : 'F: è uscito un dispari', [X0, 11.55], C.due, { ui: true, size: 21, al: p1, align: 'left' });
        testo('azzurro: facce di E', [X0 + W, 6.35], C.dato, { ui: true, size: 19, al: a, align: 'right' });
        /* barre: P(F) e P(EF) che si ingrandiscono insieme */
        const F = mix(mix(1 / 2, 1, p2), 1, p5), EF = mix(mix(1 / 3, 2 / 3, p2), 1, p5);
        rett(X0, 1.7, W, 2.8, C.muted, { al: p1, pieno: .05, r: .05 }); rett(X0, 3.15, W * F, 1.3, C.due, { al: p1, pieno: .5, r: .05 }); rett(X0, 1.75, W * EF, 1.3, C.dato, { al: p1, pieno: .5, r: .05 });
        const d = p2 > .5; scritta(d ? 'F diventa tutto: 1' : 'P(F) = 1/2', [X0 + .3, 3.8], C.ink, { ui: true, size: 20, al: p1, align: 'left', alone: false }); scritta(p5 > .5 ? 'P(E|F) = 1' : d ? 'P(E|F) = 2/3' : 'P(EF) = 1/3', [X0 + .3, 2.4], C.ink, { ui: true, size: 20, al: p1, align: 'left', alone: false });
        ['0', '1'].forEach((t, i) => scritta(t, [X0 + W * i, 1.15], C.muted, { ui: true, size: 18, al: p1 }));
        didascalia(p5 > .5 ? 'F sta tutto dentro E: E è certo' : p2 > .5 ? 'spazio ristretto a F, riportato a 1' : p1 > .5 ? 'indizio: dispari' : 'senza indizi: P(E) = 3/6', a);
      }
    },

/* 10 */ {
      titolo: 'Esercizio: un bastone dispari',
      html: String.raw`
<p data-s="0">Pesco una carta da un mazzo da briscola: 40 carte, 4 semi, valori da 1 a 10 (fante 8, cavallo 9, re 10). Qual è la probabilità di un <b>bastone dispari</b>? Chiamo \(\dato B\) “è un bastone” e \(\due D\) “è dispari”.</p>
<p data-s="1">Prima gli eventi da soli: \(P(B)=\frac{10}{40}=\frac14\) e \(P(D)=\frac{20}{40}=\frac12\).</p>
<p data-s="2"><b>Strada 1, regola della somma.</b> “Bastone <b>oppure</b> dispari” sono 10 bastoni più 15 dispari degli altri semi: \(P(B+D)=\frac{25}{40}=\frac58\). Quindi \[P(BD)=\tfrac14+\tfrac12-\tfrac58=\tfrac18\]</p>
<p data-s="3"><b>Strada 2, condizionata.</b> Restringo lo spazio ai bastoni: 5 dispari su 10, \(P(D|B)=\frac12\). Quindi \[P(BD)=P(D|B)\,P(B)=\tfrac12\cdot\tfrac14=\tfrac18=0.125\]</p>
<div class="box ricorda" data-s="4"><span class="tag">Controllo</span>Conto le carte: \(5\) su \(40=0.125\). Nota che \(P(D|B)=P(D)\): sapere il seme non dice niente sulla parità. È il tema della prossima slide.</div>`,
      disegna(P) {
        const a = P(0), [p1, p2, p3, p4] = [1, 2, 3, 4].map(P), semi = ['bastoni', 'coppe', 'denari', 'spade'];
        semi.forEach((s, r) => { const y = 9.1 - 2.3 * r, giu = r ? 1 - .82 * p3 : 1; scritta(s, [2.7, y + .9], r ? C.muted : C.dato, { ui: true, size: 19, al: a * giu, align: 'right' });
          for (let v = 1; v < 11; v++) { const B = r === 0, D = v % 2 === 1, x = 3 + (v - 1) * 1.23, uni = (B || D) ? 1 : .25, al = a * giu * mix(1, uni, p2 * (1 - p3)), col = B && D ? (p2 > .4 ? C.stima : p1 > .5 ? C.stima : C.muted) : B ? C.dato : D ? C.due : C.muted;
            rett(x, y, 1.08, 1.85, p1 > .02 ? col : C.muted, { al, pieno: mix(.1, B && D ? mix(.45, .8, p4) : B || D ? .35 * (1 - .7 * p4) + .02 : .06, p1), r: .12, w: B && D && p4 > .5 ? 3 : 1.5 }); scritta(v, [x + .54, y + .92], C.ink, { ui: true, size: 21, al, alone: false }); } });
        const k = p2 * (1 - p3); graffa(3, 15.18, 11.2, C.dato, { al: p3 * (1 - p4), testo: '5 dispari su 10', ui: true, size: 21 });
        didascalia(p4 > .5 ? 'bastoni dispari: 5 carte su 40' : p3 > .5 ? 'spazio ristretto: solo bastoni' : k > .5 ? 'B + D: 10 + 15 = 25 carte su 40' : p1 > .5 ? 'azzurro B      magenta D      verde B e D' : '40 carte ugualmente probabili', a);
      }
    },

/* 11 */ {
      titolo: 'Eventi indipendenti: si moltiplica',
      stato: () => ({ e: .4, a: .7, b: .2 }),
      html: String.raw`
<p data-s="0">Due lanci di dado. \(\dato E\): il primo dà 1 o 2, \(P(E)=1/3\). Disegno tutti i casi come un quadrato di area 1: \(E\) ne occupa un terzo in <b>larghezza</b>.</p>
<p data-s="1">\(\due F\): il secondo è pari, \(P(F)=1/2\). Il secondo dado non sa che cosa ha fatto il primo: \(F\) occupa <b>la stessa altezza</b> nelle due colonne. La parte comune è un rettangolo, base per altezza: \(\frac13\cdot\frac12=\frac16\). In altre parole: fra le volte in cui esce \(E\), una frazione \(P(F)\) ha anche \(F\).</p>
<div class="box def" data-s="2"><span class="tag">Regole 7 e 8: eventi indipendenti</span>\(E\) ed \(F\) sono <b>statisticamente indipendenti</b> se il verificarsi dell’uno non cambia la probabilità dell’altro: \[P(EF)=P(E)\,P(F)\] \[P(E|F)=P(E),\quad P(F|E)=P(F)\]</div>
<p data-s="3"><b>Dipendenti:</b> due cuori di fila da un mazzo di 52 carte, <b>senza rimettere</b> la prima. Se la prima è un cuori ne restano 12 su 51; se non lo è, 13 su 51. Le altezze sono diverse: \[P(\text{due cuori})=\tfrac{13}{52}\cdot\tfrac{12}{51}=0.059\]</p>
<div class="scorri" data-s="4"><table class="dati"><tr><th>Indipendenti</th><th>Dipendenti</th></tr><tr><td>lanci ripetuti di un dado</td><td>carte senza rimetterle nel mazzo</td></tr><tr><td>estrazioni del lotto di settimane diverse</td><td>numeri della stessa estrazione del lotto</td></tr><tr><td>carte, rimescolando il mazzo intero</td><td></td></tr></table></div>
<div data-s="5"><p>Prova tu. Sono indipendenti solo quando i due gradini si <b>allineano</b>.</p>
<div class="cursori">
<label><span>\(P(E)\)</span> <input type="range" data-st="e" min="0.1" max="0.9" step="0.05"><output data-out="e"></output></label>
<label><span>\(P(F|E)\)</span> <input type="range" data-st="a" min="0" max="1" step="0.05"><output data-out="a"></output></label>
<label><span>\(P(F|\overline E)\)</span> <input type="range" data-st="b" min="0" max="1" step="0.05"><output data-out="b"></output></label></div>
<div class="uscita" style="margin-top:.8em"><span data-tex="conto"></span><br><b data-out="esito"></b></div></div>`,
      uscite: st => { const f = st.e * st.a + (1 - st.e) * st.b; return { e: num(st.e, 2), a: num(st.a, 2), b: num(st.b, 2), conto: String.raw`P(EF)=${(st.e * st.a).toFixed(3)},\quad P(E)P(F)=${(st.e * f).toFixed(3)}`, esito: Math.abs(st.a - st.b) < .001 ? 'Indipendenti: i due numeri coincidono' : 'Dipendenti: sapere E cambia la probabilità di F' }; },
      disegna(P, st) {
        const a = P(0), p1 = P(1), p3 = P(3), p5 = P(5), X = 3.4, Y = 2.7, L = 9.3;
        const e = mix(mix(1 / 3, 1 / 4, p3), st.e, p5), h = mix(mix(.5, 12 / 51, p3), st.a, p5), k = mix(mix(.5, 13 / 51, p3), st.b, p5);
        rett(X, Y, L, L, C.muted, { al: a, pieno: .04, w: 2 }); rett(X, Y, L * e, L, C.dato, { al: a, pieno: .22, w: 2 });
        rett(X + L * e, Y, L * (1 - e), L * k * p1, C.due, { al: p1, pieno: .35, w: 2 }); rett(X, Y, L * e, L * h * p1, C.fondo, { al: p1, pieno: 1, bordo: false }); rett(X, Y, L * e, L * h * p1, C.stima, { al: p1, pieno: .55, w: 2 });
        graffa(X, X + L * e, Y - .12, C.dato, { verso: -1, al: a }); scritta(`P(E) = ${num(e, e === .25 || p5 > .5 || p3 > .5 ? 2 : 3)}`, [X + L * e / 2, Y - 1.1], C.dato, { ui: true, size: 20, al: a });
        const T = (t, v, x, y, al, d) => { scritta(t, [x, y + .32], C.due, { ui: true, size: 18, al: p1, align: al }); scritta(num(v, 3 - (p3 < .5 || p5 > .5 ? 1 : 0)), [x, y - .32], C.due, { ui: true, size: 20, al: p1, align: al }); };
        T('P(F|E)', h, X - .25, clamp(Y + L * h, 3.2, 11.6), 'right'); T('P(F|non E)', k, X + L + .25, clamp(Y + L * k, 3.2, 11.6), 'left');
        testo(num(e * h, 3), [X + L * e / 2, Y + Math.max(.4, L * h / 2)], C.ink, { ui: true, size: 24, al: p1 }); testo('E', [X + L * e / 2, Y + L - .6], C.dato, { size: 27, al: a }); testo('F e non E', [X + L * (1 + e) / 2, Y + Math.max(.4, L * k / 2)], C.ink, { ui: true, size: 20, al: p1 });
        didascalia(p5 > .5 ? (Math.abs(st.a - st.b) < .001 ? 'gradini allineati: indipendenti' : 'gradini diversi: dipendenti') : p3 > .5 ? 'E: prima carta cuori      F: seconda carta cuori' : p1 > .5 ? 'verde = E e F insieme: 1/3 × 1/2 = 1/6' : 'quadrato di area 1 = tutti i casi', a);
      }
    },

/* 12 */ {
      titolo: 'Esclusivi non vuol dire indipendenti',
      stato: () => ({ x: CE[0] + dInd, y: CE[1] }),
      azioni: { esc: st => { st.x = 11.6; st.y = 7.2; }, ind: st => { st.x = CE[0] + dInd; st.y = CE[1]; }, den: st => { st.x = CE[0] + .2; st.y = CE[1]; } },
      html: String.raw`
<p data-s="0">È la confusione più comune del capitolo. Qui le <b>aree</b> sono probabilità e il rettangolo \(S\) vale 1. \(\dato E\) ed \(\due F\) si sovrappongono un po’.</p>
<p data-s="1"><b>Mutuamente esclusivi</b>: nessuna sovrapposizione, \(P(EF)=0\). Se esce \(E\), \(F\) diventa impossibile. Sapere \(E\) mi dice <b>moltissimo</b> su \(F\): sono quindi <b>dipendenti</b>.</p>
<p data-s="2"><b>Indipendenti</b>: la sovrapposizione c’è, e ha la misura giusta. \(F\) occupa dentro \(E\) la stessa frazione che occupa in tutto \(S\): \(P(F|E)=P(F)\).</p>
<div class="box ricorda" data-s="3"><span class="tag">Da ricordare</span>Esclusivi: \(P(EF)=0\), si <b>sommano</b>. Indipendenti: \(P(EF)=P(E)P(F)\), si <b>moltiplicano</b>. Se \(P(E)\) e \(P(F)\) non sono zero, le due cose non possono valere insieme.</div>
<p data-s="4">Trascina il cerchio \(\due F\), oppure usa i pulsanti.</p>
<div class="bottoni" data-s="4"><button class="btn sm" data-az="esc">Esclusivi</button><button class="btn sm" data-az="ind">Indipendenti</button><button class="btn sm" data-az="den">F dentro E</button></div>`,
      maniglie: (P, st) => P(4) > .5 ? [{ p: [st.x, st.y], col: C.due, muovi: w => { st.x = clamp(w[0], SV[0] + RF, SV[0] + SV[2] - RF); st.y = clamp(w[1], SV[1] + RF, SV[1] + SV[3] - RF); } }] : [],
      disegna(P, st) {
        const a = P(0), f = mix(mix(mix([8.4, 7.2], [11.6, 7.2], P(1)), [CE[0] + dInd, CE[1]], P(2)), [st.x, st.y], P(4)), q = pEF(f), c = q / PE;
        venn(SV, CE, RE, f, RF, { al: a, fuori: .04 }); scritta('S = 1', [14.6, 11.3], C.ink, { ui: true, size: 20, al: a, align: 'right' });
        testo('E', [CE[0] - 1.9, CE[1] + 2.7], C.dato, { size: 29, al: a }); testo('F', [f[0] + 1.9, f[1] + 2.4], C.due, { size: 29, al: a });
        /* confronto: frazione di F dentro E e in tutto S */
        const X0 = 5.2, W = 9.4; [[1.25, 'P(F) in tutto S', PF, C.due], [.55, 'P(F|E) dentro E', c, C.stima]].forEach(([y, t, v, col]) => { scritta(t, [X0 - .25, y + .22], C.ink, { ui: true, size: 18, al: a, align: 'right' }); rett(X0, y, W, .46, C.muted, { al: a, pieno: .07, w: 1 }); if (v > .001) rett(X0, y, W * v, .46, col, { al: a, pieno: .65, w: 1 }); scritta(num(v, 2), [X0 + W * v + .2, y + .23], C.ink, { ui: true, size: 18, al: a, align: 'left' }); });
        const ind = Math.abs(q - PE * PF) < .0025; didascalia([`P(EF) = ${num(q, 3)}      P(E)P(F) = ${num(PE * PF, 3)}      ` + (q < 1e-6 ? 'esclusivi' : ind ? 'indipendenti' : 'dipendenti')], a);
      }
    },

/* 13 */ {
      titolo: 'L’albero: mettere in ordine i casi',
      html: String.raw`
<p data-s="0">Due misure di densità <b>indipendenti</b>, senza errore sistematico. La prima supera \(1.2\unit{kg/l}\) con probabilità \(84\%\). La seconda è <b>minore o uguale</b> con probabilità \(5\%\). Che cosa è più probabile: tutte e due sopra, tutte e due sotto, o una sopra e una sotto?</p>
<p data-s="1"><b>Prima misura.</b> Dal punto di partenza escono due rami: sopra (\(0.84\)) e sotto (\(1-0.84=0.16\)). I rami di uno stesso nodo sommano <b>sempre</b> a 1.</p>
<p data-s="2"><b>Seconda misura.</b> Da ogni nodo ripartono due rami: \(0.95\) e \(0.05\). Sono uguali in alto e in basso perché le misure sono indipendenti.</p>
<p data-s="3"><b>Lungo un percorso si moltiplica:</b> \(0.84\cdot0.95=0.798\), e così via per gli altri tre.</p>
<p data-s="4"><b>Percorsi diversi si sommano</b>, perché si escludono a vicenda. “Una sopra e una sotto” ha due percorsi: \(0.042+0.152=0.194\).</p>
<div class="box ricorda" data-s="5"><span class="tag">Risposta</span>Entrambe sopra: \(0.798\), circa l’\(80\%\). Entrambe sotto: \(0.008\). Una e una: \(0.194\). Controllo: \(0.798+0.008+0.194=1\).</div>`,
      disegna(P) {
        const a = P(0), [p1, p2, p3, p4, p5] = [1, 2, 3, 4, 5].map(P), R = [1.5, 7], N1 = [[5.3, 10], [5.3, 4]], F = [[9.6, 11.4], [9.6, 8.6], [9.6, 5.4], [9.6, 2.6]], nomi = ['sopra', 'sotto', 'sopra', 'sotto'], pr = [.798, .042, .152, .008], misto = i => i === 1 || i === 2;
        const g = i => misto(i) ? 1 : 1 - .65 * p4 * (1 - p5);
        ramo([2.35, 7], [4.45, 10], '0.84', p1, .62, { dove: .42 }); ramo([2.35, 7], [4.45, 4], '0.16', p1, -.62, { dove: .42 });
        F.forEach((f, i) => ramo([6.15, N1[i >> 1][1]], [8.75, f[1]], i % 2 ? '0.05' : '0.95', p2, i % 2 ? -.48 : .48, { al: g(i), dove: .45 }));
        const z = a * (1 - p1); [['misura 1', .84, 8.6], ['misura 2', .95, 4.6]].forEach(([t, v, y]) => { const X0 = 3.4, W = 11.6; scritta(t, [X0, y + 1.75], C.ink, { ui: true, size: 21, al: z, align: 'left' }); rett(X0, y, W * v, 1.2, C.stima, { al: z, pieno: .5, r: .05 }); rett(X0 + W * v, y, W * (1 - v), 1.2, C.errore, { al: z, pieno: .6, r: .05 }); scritta('sopra 1.2 kg/l', [X0 + W * v / 2, y + .6], C.ink, { ui: true, size: 20, al: z, alone: false }); scritta(v === .84 ? '84%' : '?', [X0 + W * v / 2, y - .5], C.teoria, { ui: true, size: 21, al: z }); scritta(v === .84 ? '?' : '5%', [X0 + W * (1 + v) / 2, y - .5], C.teoria, { ui: true, size: 21, al: z }); scritta('sotto', [X0 + W, y + 1.7], C.errore, { ui: true, size: 19, al: z, align: 'right' }); });
        nodo(R, 'inizio', C.muted, p1); nodo(N1[0], 'sopra', C.stima, p1); nodo(N1[1], 'sotto', C.errore, p1);
        scritta('misura 1', [5.3, 12.4], C.muted, { ui: true, size: 18, al: p1 }); scritta('misura 2', [9.6, 12.4], C.muted, { ui: true, size: 18, al: p2 });
        F.forEach((f, i) => { nodo(f, nomi[i], i % 2 ? C.errore : C.stima, p2 * g(i)); const col = i === 0 ? C.stima : i === 3 ? C.errore : C.teoria; rett(10.8, f[1] - .4, 4.6 * pr[i] * p3, .8, col, { al: p3 * g(i), pieno: .6, r: .05 }); scritta(num(pr[i], 3), i === 0 ? [12.6, f[1]] : [10.95 + 4.6 * pr[i], f[1]], C.ink, { ui: true, size: 21, al: p3 * g(i), align: i ? 'left' : 'center', alone: false }); });
        spezzata([[13.2, F[1][1]], [13.8, F[1][1]], [13.8, F[2][1]], [13.2, F[2][1]]], C.teoria, { al: p4, w: 2.4 }); testo('0.194', [13.8, 7], C.teoria, { ui: true, size: 24, al: p4, dx: 32 });
        didascalia(p5 > .5 ? '0.798 + 0.042 + 0.152 + 0.008 = 1' : p4 > .5 ? 'una sopra e una sotto: due percorsi' : p3 > .5 ? 'moltiplico lungo ogni percorso' : 'soglia: 1.2 kg/l', a);
      }
    },

/* 14 */ {
      titolo: 'Il lotto non ha memoria',
      html: String.raw`
<p data-s="0">Ogni settimana si estraggono 5 numeri su 90, senza rimetterli dentro. Con che probabilità esce il 90? Conviene il complementare: che <b>non</b> esca in nessuna delle 5 estrazioni.</p>
<p data-s="1">Alla prima estrazione: \(89/90\). Alla seconda, <b>dato</b> che non è uscito, restano 89 numeri: \(88/89\). E così via. Moltiplico le condizionate e quasi tutto si semplifica: \[P(\text{no }90)=\tfrac{85}{90}=\tfrac{17}{18},\quad P(90)=\tfrac1{18}=0.056\]</p>
<p data-s="2"><b>Sei settimane.</b> Ogni volta i numeri tornano dentro: le settimane sono <b>indipendenti</b> e si moltiplica. Sempre 90: \((1/18)^6=2.94\cdot10^{-8}\). Mai 90: \((17/18)^6=0.710\).</p>
<p data-s="3">Cinque volte sì, poi no: \((1/18)^5\cdot\frac{17}{18}=5.00\cdot10^{-7}\). Cinque volte no, poi sì: \((17/18)^5\cdot\frac1{18}=0.0417\).</p>
<p data-s="4">Il 90 è uscito per 5 settimane. Con che probabilità non esce alla sesta? \[\frac{(1/18)^5\cdot\frac{17}{18}}{(1/18)^5}=\frac{17}{18}=0.944\] È <b>la stessa di sempre</b>. I “numeri ritardatari” non esistono.</p>
<div class="box att" data-s="5"><span class="tag">Attenzione: refusi nelle slide</span>Slide 35: la catena è scritta con il simbolo di unione \(\cup\), ma è un’<b>intersezione</b> \(\cap\) (non esce alla prima <b>e</b> alla seconda…). Slide 36: il denominatore corretto è \(P(90)^5\), non \(P(\text{non }90)^5\).</div>`,
      disegna(P) {
        const a = P(0), [p1, p2, p3, p4] = [1, 2, 3, 4].map(P);
        for (let i = 0; i < 5; i++) { const x = 1 + i * 2.15, v = sp(p1, i * .12, .3 + i * .12); cerchio([x + .85, 11], .72, C.muted, { al: a, pieno: .12 }); scritta(i + 1 + 'ª', [x + .85, 11], C.ink, { ui: true, size: 19, al: a, alone: false });
          const s = sp(p1, .75, 1); scritta(89 - i, [x + .85, 9.45], C.ink, { ui: true, size: 23, al: v * (i < 4 ? 1 - .55 * s : 1), alone: false }); seg([x + .3, 8.95], [x + 1.4, 8.95], C.ink, { al: v, w: 2 }); scritta(90 - i, [x + .85, 8.4], C.ink, { ui: true, size: 23, al: v * (i ? 1 - .55 * s : 1), alone: false });
          if (i < 4) { seg([x + .4, 9.2], [x + 1.3, 9.75], C.errore, { al: s, w: 2.2 }); scritta('·', [x + 1.93, 8.95], C.ink, { ui: true, size: 26, al: v }); } if (i) seg([x + .4, 8.15], [x + 1.3, 8.7], C.errore, { al: s, w: 2.2 }); }
        const z = a * (1 - p2), fuori = [17, 42, 5, 71, 63]; for (let n = 1; n <= 90; n++) { const x = 1.35 + ((n - 1) % 15) * .95, y = 6.1 - Math.floor((n - 1) / 15) * .9, e = fuori.includes(n), v = n === 90; cerchio([x, y], .37, v ? C.teoria : e ? C.dato : C.muted, { al: z * (e || v ? 1 : .5), pieno: e || v ? .5 : .08, w: e || v ? 2.4 : 1 }); scritta(n, [x, y], e || v ? C.ink : C.muted, { ui: true, size: 15, al: z, alone: false }); }
        scritta('azzurro: i 5 estratti di una settimana      ocra: il 90', [1, .85], C.muted, { ui: true, size: 17, al: z, align: 'left' });
        scritta('non esce il 90 alla…', [1, 12.2], C.muted, { ui: true, size: 18, al: a, align: 'left' });
        scritta('=', [12.15, 8.95], C.ink, { ui: true, size: 26, al: sp(p1, .8, 1) }); formula(String.raw`\frac{85}{90}=\frac{17}{18}`, [13.8, 8.95], { al: sp(p1, .8, 1), size: 25, col: C.stima });
        const righe = [['sempre 90', [1, 1, 1, 1, 1, 1], String.raw`2.94\cdot10^{-8}`, p2], ['mai 90', [0, 0, 0, 0, 0, 0], '0.710', p2], ['5 sì, poi no', [1, 1, 1, 1, 1, 0], String.raw`5.00\cdot10^{-7}`, p3], ['5 no, poi sì', [0, 0, 0, 0, 0, 1], '0.0417', p3]];
        righe.forEach(([t, v, r, al], j) => { const y = 5.35 - j * 1.35, giu = j === 2 ? 1 : 1 - .75 * p4; scritta(t, [3.7, y + .5], C.ink, { ui: true, size: 19, al: al * giu, align: 'right' }); v.forEach((s, i) => { const spento = j === 2 && i < 5 ? 1 - .6 * p4 : 1, x = 4.1 + i * 1.25; rett(x, y, 1.1, 1, s ? C.stima : C.errore, { al: al * giu * spento, pieno: .4, r: .12, w: j === 2 && i === 5 && p4 > .5 ? 3.6 : 1.5 }); scritta(s ? '90' : 'no', [x + .55, y + .5], C.ink, { ui: true, size: 18, al: al * giu * spento, alone: false }); }); if (j === 2 && p4 > .5) scritta('resta 17/18', [12, y + .5], C.stima, { ui: true, size: 20, al, align: 'left' }); else if (al * giu > .004) formula(r, [12, y + .5], { col: C.teoria, size: 22, al: al * giu, align: 'left' }); });
        scritta('settimane 1 – 6', [4.1, 6.85], C.muted, { ui: true, size: 18, al: p2, align: 'left' });
      }
    },

/* 15 */ {
      titolo: 'Bayes con i pallini',
      html: String.raw`
<p data-s="0">In una scuola il \(60\%\) sono studentesse (\(\due F\)) e il \(40\%\) maschi (\(\dato M\)). Prendo 100 studenti, uno per pallino.</p>
<p data-s="1">Ha i <b>capelli corti</b> (\(C\)) il \(30\%\) delle studentesse e il \(90\%\) dei maschi. Divido i due gruppi: \(18\) corti e \(42\) lunghi da una parte, \(36\) corti e \(4\) lunghi dall’altra.</p>
<p data-s="2">Da lontano vedo uno studente con i <b>capelli corti</b>. I capelli lunghi non mi interessano più: li tolgo. È la solita mossa: <b>restringere lo spazio</b>.</p>
<p data-s="3">Fra i \(18+36=54\) rimasti, le studentesse sono 18: \(\ P(F|C)=\frac{18}{54}=\frac13\).</p>
<div class="box def" data-s="4"><span class="tag">La stessa cosa in formule</span>\[P(F|C)=\frac{P(C|F)\,P(F)}{P(C)}\] \[P(F|C)=\frac{0.3\cdot0.6}{0.3\cdot0.6+0.9\cdot0.4}=\frac{0.18}{0.54}\]</div>
<div class="box spiega" data-s="5"><span class="tag">In parole semplici</span>So quanto è probabile il <b>dato</b> (capelli corti) in ogni gruppo. Voglio sapere quanto è probabile il <b>gruppo</b>, visto il dato. Bayes gira la domanda, e nel conto entra anche quanto è numeroso ogni gruppo. Le studentesse sono la maggioranza, ma i capelli corti sono molto più tipici dei maschi.</div>`,
      disegna(P) {
        const a = P(0), [p1, p2, p3] = [1, 2, 3].map(P), d = .62, g0 = [griglia(1.2, 9.6, 10, d), griglia(9, 9.6, 8, d)], su = [griglia(1.5, 11.6, 9, d), griglia(9.2, 11.6, 9, d)], giu = [griglia(1.5, 5.9, 9, d), griglia(9.2, 5.9, 9, d)], fin = griglia(2.42, 8.6, 18, d);
        for (let i = 0; i < 100; i++) { const m = i >= 60, j = m ? i - 60 : i, nc = m ? 36 : 18, c = j < nc, g = +m; let q = mix(g0[g](j), c ? su[g](j) : giu[g](j - nc), sp(p1, (j % 9) * .03, .74 + (j % 9) * .03)); if (!c) q = [q[0], q[1] - 1.4 * p2]; else q = mix(q, fin(m ? 18 + j : j), p3); pall(q, m ? C.dato : C.due, a * (c ? 1 : 1 - p2), .24); }
        const L = (t, p, col, al, o = {}) => scritta(t, p, col, { ui: true, size: 21, al, ...o }), z = p1 * (1 - p3);
        L('60 studentesse', [1.2, 10.1], C.due, a * (1 - p1), { align: 'left' }); L('40 maschi', [9, 10.1], C.dato, a * (1 - p1), { align: 'left' });
        seg([.8, 7.2], [15.2, 7.2], C.linea, { al: z, w: 2 }); L('capelli corti', [15.2, 7.7], C.ink, z, { align: 'right', size: 18 }); L('capelli lunghi', [15.2, 6.65], C.muted, z * (1 - p2), { align: 'right', size: 18 });
        L('18', [7.6, 11], C.due, z, { size: 26 }); L('36', [15.2, 11], C.dato, z, { size: 26 }); L('42', [7.6, 4.4], C.due, z * (1 - p2), { size: 26 }); L('4', [12.3, 5.6], C.dato, z * (1 - p2), { size: 26 });
        graffa(2.42, 13.58, 8.8, C.stima, { al: p3, testo: '54 con i capelli corti', ui: true, size: 21 }); L('18 studentesse su 54:  1/3', [2.42, 6.1], C.due, p3, { align: 'left' }); L('36 maschi su 54:  2/3', [2.42, 5.2], C.dato, p3, { align: 'left' });
        rett(2.42, 2.6, 11.16 / 3, 1.3, C.due, { al: p3, pieno: .6, r: .05 }); rett(2.42 + 11.16 / 3, 2.6, 11.16 * 2 / 3, 1.3, C.dato, { al: p3, pieno: .6, r: .05 }); scritta('P(F|C) = 0.33', [2.42 + 11.16 / 6, 3.25], C.ink, { ui: true, size: 19, al: p3, alone: false }); scritta('P(M|C) = 0.67', [2.42 + 11.16 * 2 / 3, 3.25], C.ink, { ui: true, size: 19, al: p3, alone: false });
        didascalia(p3 > .5 ? 'dopo aver visto i capelli corti' : p2 > .5 ? 'tengo solo chi ha i capelli corti' : p1 > .5 ? 'corti: 30% di 60 e 90% di 40' : '100 studenti', a);
      }
    },

/* 16 */ {
      titolo: 'Il teorema di Bayes',
      html: String.raw`
<p data-s="0">La parte comune \(EF\) si può leggere in due modi: come frazione di \(F\) o come frazione di \(E\). Dalla regola 6: \[P(E|F)P(F)=P(EF)=P(F|E)P(E)\]</p>
<div class="box def" data-s="1"><span class="tag">Regola 9: Bayes, prima forma</span>Divido per \(P(F)\): \[P(E|F)=\frac{P(F|E)\,P(E)}{P(F)}\]</div>
<p data-s="2">Di solito le ipotesi in gara sono più di due. Le chiamo \(A_1,A_2,\dots\) e formano una <b>partizione</b> di \(S\): ne vale una e una sola. L’evento osservato \(E\) le attraversa.</p>
<div class="box spiega" data-s="3"><span class="tag">Quanto vale P(E)?</span>Le ipotesi tagliano \(E\) in fette disgiunte \(EA_i\). Sommo le fette (regola 5) e uso la 6 su ciascuna: \[P(E)=\sum_iP(EA_i)=\sum_iP(E|A_i)P(A_i)\]</div>
<div class="box def" data-s="4"><span class="tag">Bayes, seconda forma</span>\[P(A_i|E)=\frac{P(E|A_i)\,P(A_i)}{\sum_jP(E|A_j)\,P(A_j)}\] La fetta \(i\) divisa per tutte le fette.</div>
<p data-s="5">I nomi: \(P(A_i)\) è la probabilità <b>a priori</b>, prima del dato. \(P(A_i|E)\) è quella <b>a posteriori</b>, dopo. In mezzo c’è \(P(E|A_i)\): quanto il dato era atteso, se vale \(A_i\).</p>`,
      disegna(P) {
        const a = P(0), p1 = P(1), p2 = P(2), p3 = P(3), p4 = P(4), k = a * (1 - p2);
        if (k > 0) { venn([.8, 3.6, 14.4, 8.4], [6.2, 7.8], 3, [10, 7.8], 2.6, { al: k, fuori: .04, EF: .75 }); scritta('E', [3.7, 10.4], C.dato, { size: 29, al: k }); scritta('F', [12.4, 10.2], C.due, { size: 29, al: k }); scritta('EF', [8.3, 7.8], C.ink, { size: 26, al: k, alone: false });
          formula(String.raw`\due{P(E|F)\,P(F)}=\stima{P(EF)}=\dato{P(F|E)\,P(E)}`, [8, 2], { al: k, size: 25 }); }
        if (p2 > 0) {
          const X = [.8, 15.2], T = [0, .24, .42, .62, .84, 1], B = [0, .16, .4, .66, .8, 1], y0 = 3.4, y1 = 11.9, xl = (i, y) => X[0] + (X[1] - X[0]) * mix(B[i], T[i], (y - y0) / (y1 - y0)), CL = [C.dato, C.due, C.teoria, C.dato, C.due];
          const el = Array.from({ length: 160 }, (_, i) => { const t = i * Math.PI / 80; return [8.1 + 6 * Math.cos(t), 7.3 + 2.3 * Math.sin(t) + .1 * 6 * Math.cos(t)]; });
          for (let i = 0; i < 5; i++) { poligono([[xl(i, y0), y0], [xl(i + 1, y0), y0], [xl(i + 1, y1), y1], [xl(i, y1), y1]], C.muted, { al: p2, pieno: i % 2 ? .12 : .04, w: 1.8 }); scritta('A' + '₁₂₃₄₅'[i], [(xl(i, 11.2) + xl(i + 1, 11.2)) / 2, 11.2], C.ink, { size: 26, al: p2 }); }
          let fx = 1.2; const fette = [0, 1, 2, 3, 4].map(i => taglia(taglia(el, p => p[0] - xl(i, p[1])), p => xl(i + 1, p[1]) - p[0])), ar = v => Math.abs(somma(v.map((p, i) => { const q = v[(i + 1) % v.length]; return p[0] * q[1] - q[0] * p[1]; }))) / 2, aree = fette.map(ar), tot = somma(aree);
          fette.forEach((v, i) => { const sel = i === 2 ? 1 : 1 - .6 * p4; poligono(v, C.stima, { al: p2 * sel, pieno: mix(.35, .6, p3), w: 1 + 1.4 * p3, bordo: C.stima }); const w = 13.6 * aree[i] / tot, c = [somma(v.map(p => p[0])) / v.length, somma(v.map(p => p[1])) / v.length], q = sp(p3, .05 * i, .75 + .05 * i);
            scritta('E' + 'A' + '₁₂₃₄₅'[i], c, C.ink, { size: 22, al: p3 * sel, alone: false });
            rett(mix(c[0] - w / 2, fx, q) + .02, mix(c[1] - .5, 1.3, q), w - .04, 1, C.stima, { al: p3 > 0 ? sp(p3, .1, .5) * sel : 0, pieno: .6, r: .05 }); scritta('EA' + '₁₂₃₄₅'[i], [fx + w / 2, 1.8], C.ink, { size: 20, al: sp(p3, .8, 1) * sel, alone: false }); fx += w; });
          testo('E', [3, 9.55], C.stima, { size: 30, al: p2 * (1 - p3) }); scritta('tutte le fette insieme: P(E)', [1.2, 2.75], C.ink, { ui: true, size: 18, al: p3 * (1 - p4), align: 'left' }); scritta('P(A₃|E) = questa fetta diviso tutte', [1.2, 2.75], C.ink, { ui: true, size: 18, al: p4, align: 'left' });
        }
        didascalia(p2 > .5 ? 'A₁ … A₅: partizione di S' : '', p2);
      }
    },

/* 17 */ {
      titolo: 'Cinque teorie e un fanta-assione',
      html: String.raw`
<p data-s="0">Cinque teorie prevedono in modo diverso due grandezze fisiche. Nessuna ragione per preferirne una: <b>a priori</b> \(\teoria{P(A_i)=1/5}\), cinque colonne larghe uguali.</p>
<p data-s="1">Faccio l’esperimento e i valori cadono nella zona \(E\). Ogni teoria diceva quanto era probabile: \(P(E|A_i)=\frac13,\frac16,\frac12,\frac16,\frac18\). Riempio ogni colonna fino a quell’<b>altezza</b>.</p>
<p data-s="2">Base per altezza: l’<b>area</b> verde di ogni colonna è \(P(E|A_i)P(A_i)\). La somma è \[P(E)=\tfrac1{15}+\tfrac1{30}+\tfrac1{10}+\tfrac1{30}+\tfrac1{40}=\tfrac{31}{120}\]</p>
<p data-s="3">\(E\) è successo: butto via tutto il resto e chiedo quanta parte del verde appartiene a ogni teoria: \[P(A_3|E)=\frac{1/10}{31/120}=\frac{12}{31}=38.7\%\]</p>
<div class="box ricorda" data-s="4"><span class="tag">Prima e dopo</span>A posteriori: \(\frac8{31},\frac4{31},\frac{12}{31},\frac4{31},\frac3{31}\). La teoria 3 passa dal \(20\%\) al \(38.7\%\): è la favorita, ma <b>non</b> è dimostrata. Un nuovo esperimento può ripartire da questi numeri come nuovo a priori.</div>`,
      disegna(P) {
        const a = P(0), [p1, p2, p3] = [1, 2, 3].map(P), X0 = 2, W = 12.6, Y0 = 2.2, H = 9.4, w = W / 5, fr = ['1/3', '1/6', '1/2', '1/6', '1/8'], ar = ['1/15', '1/30', '1/10', '1/30', '1/40'], po = ['8/31', '4/31', '12/31', '4/31', '3/31'];
        /* dopo il passo 3 l'altezza diventa la probabilità a posteriori su scala 0 - 0.5 */
        const k = 1 - p3; rett(X0, Y0, W, H, C.muted, { al: a * k, pieno: .03, w: 2 });
        for (let i = 0; i < 5; i++) { const x = X0 + i * w, h = mix(VER[i], POST[i] * 2, p3) * H; rett(x + .06, Y0, w - .12, H, C.teoria, { al: a * k, pieno: .1, w: 1 }); if (p1 > 0) rett(x + .06, Y0, w - .12, h * p1, C.stima, { al: 1, pieno: .6 }); scritta('A' + '₁₂₃₄₅'[i], [x + w / 2, Y0 - .55], C.ink, { size: 26, al: a });
          scritta('1/5', [x + w / 2, Y0 - 1.25], C.teoria, { ui: true, size: 19, al: a }); testo(fr[i], [x + w / 2, Y0 + VER[i] * H + .5], C.ink, { ui: true, size: 21, al: p1 * k }); scritta(ar[i], [x + w / 2, Y0 + VER[i] * H / 2], C.ink, { ui: true, size: 22, al: p2 * k, alone: false });
          scritta(po[i], [x + w / 2, Y0 + .9], C.ink, { ui: true, size: 24, al: p3, alone: false }); testo(num(100 * POST[i], 1) + '%', [x + w / 2, Y0 + POST[i] * 2 * H + .5], C.ink, { ui: true, size: 21, al: p3 }); }
        seg([X0, Y0 + .4 * H], [X0 + W, Y0 + .4 * H], C.teoria, { al: p3, dash: [8, 6], w: 2.4 }); testo('a priori: 20%', [X0 + W, Y0 + .4 * H], C.teoria, { ui: true, size: 19, al: p3, align: 'right', dy: -14 });
        scritta('a priori', [X0 - .2, Y0 - 1.25], C.teoria, { ui: true, size: 17, al: a, align: 'right' });
        didascalia(p3 > .5 ? 'a posteriori: le cinque barre sommano a 1' : p2 > .5 ? 'area verde = P(E) = 31/120 = 0.258' : p1 > .5 ? 'altezza verde = P(E | teoria)' : 'quadrato di area 1, una colonna per teoria', a);
      }
    },

/* 18 */ {
      titolo: 'Test positivo: hai davvero il gene?',
      stato: () => ({ g: 10, a: 15, b: 7 }), dur: { 1: 1.6, 2: 2 },
      html: String.raw`
<p data-s="0"><b>Seconda prova 2026.</b> Il \(10\%\) della popolazione ha un gene RC. Ipotesi nulla \(H_0\): “il gene non c’è”. Il test sbaglia nel \(15\%\) dei casi quando il gene <b>non c’è</b>: è l’errore di <b>prima specie</b>, probabilità \(\alpha\). Sbaglia nel \(7\%\) dei casi quando <b>c’è</b>: <b>seconda specie</b>, probabilità \(\beta\).</p>
<p data-s="1">Ecco 1000 persone: \(\due{100}\) con il gene, \(\dato{900}\) senza. Li separo.</p>
<p data-s="2">Faccio il test a tutti. Con il gene: \(93\) positivi e \(7\) negativi. Senza: \(135\) positivi per errore e \(765\) negativi.</p>
<div class="scorri" data-s="3"><table class="dati"><tr><th>test</th><th>gene assente</th><th>gene presente</th></tr><tr><td>negativo</td><td>0.765</td><td>0.007 (II specie)</td></tr><tr><td>positivo</td><td>0.135 (I specie)</td><td>0.093</td></tr></table><p>Quattro casi, ognuno prodotto di due probabilità, per esempio \(0.9\cdot0.15=0.135\). La somma è 1: è il controllo che chiede l’esercizio.</p></div>
<p data-s="4">Domanda diversa: il tuo test è <b>positivo</b>. Hai il gene? Tengo solo i positivi, \(93+135=228\): \[P(\text{gene}|+)=\frac{0.093}{0.228}=0.41\] Il test riconosce il \(93\%\) di chi ha il gene, eppure più di metà dei positivi sono falsi allarmi: chi non ha il gene è molto più numeroso.</p>
<div data-s="5"><p>Prova tu con altri numeri.</p><div class="cursori">
<label><span>gene nella popolazione</span> <input type="range" data-st="g" min="1" max="50" step="1"><output data-out="g"></output></label>
<label><span>falsi positivi \(\alpha\)</span> <input type="range" data-st="a" min="0" max="30" step="1"><output data-out="a"></output></label>
<label><span>falsi negativi \(\beta\)</span> <input type="range" data-st="b" min="0" max="30" step="1"><output data-out="b"></output></label></div>
<div class="uscita" style="margin-top:.8em"><span data-tex="ppv"></span></div>
<p>Porta il gene all’\(1\%\): lo stesso test, positivo, vale appena il \(6\%\). Poi abbassa \(\alpha\): è lui che conta di più quando l’evento è raro.</p></div>`,
      uscite: st => { const g = st.g / 100, x = g * (1 - st.b / 100), y = (1 - g) * st.a / 100; return { g: st.g + '%', a: st.a + '%', b: st.b + '%', ppv: String.raw`P(\text{gene}|+)=\frac{${x.toFixed(4)}}{${(x + y).toFixed(4)}}=${(x / (x + y)).toFixed(2)}` }; },
      disegna(P, st) {
        const a = P(0), [p1, p2, , p4, p5] = [1, 2, 3, 4, 5].map(P), g = p5 > 0 ? st.g : 10, al = p5 > 0 ? st.a : 15, be = p5 > 0 ? st.b : 7, d = .19;
        const ng = g * 10, gp = Math.round(ng * (1 - be / 100)), nn = 1000 - ng, np = Math.round(nn * al / 100);
        const tutti = griglia(1, 10.2, 50, .28), sg = griglia(.9, 9.6, 22, d), sn = griglia(6.3, 9.6, 44, d), pg = griglia(.9, 11.9, 22, d), pn = griglia(6.3, 11.9, 44, d), mg = griglia(.9, 6.75, 22, d), mn = griglia(6.3, 6.75, 44, d);
        for (let i = 0; i < 1000; i++) { const G = i < ng, j = G ? i : i - ng, n = G ? gp : np, pos = j < n, u = (j % 22) * .01; let q = mix(tutti(i), (G ? sg : sn)(j), sp(p1, u, .78 + u)); q = mix(q, pos ? (G ? pg : pn)(j) : (G ? mg : mn)(j - n), sp(p2, u, .78 + u)); pall(q, G ? C.due : C.dato, a * (pos ? 1 : 1 - .85 * p4), mix(.115, .078, p1)); }
        const L = (t, p, c, v, o = {}) => scritta(t, p, c, { ui: true, size: 19, al: v, align: 'left', ...o });
        L('con il gene', [.9, mix(10.05, 12.3, p2)], C.due, p1); L('senza gene', [6.3, mix(10.05, 12.3, p2)], C.dato, p1);
        seg([.7, 7.35], [15.2, 7.35], C.linea, { al: p2, w: 2 }); L('test positivo', [15.2, 7.75], C.ink, p2, { align: 'right', size: 18 }); L('test negativo', [15.2, 6.98], C.muted, p2, { align: 'right', size: 18 });
        L(gp, [5.6, 11.6], C.due, p2, { align: 'center', size: 23 }); L(np, [15.1, 11.6], C.dato, p2, { align: 'center', size: 23 }); const s = p2 * (1 - .7 * p4); L(ng - gp, [5.6, 6.4], C.due, s, { align: 'center', size: 23 }); L(nn - np, [15.1, 6.4], C.dato, s, { align: 'center', size: 23 });
        const T = gp + np, f = T ? gp / T : 1, W = 14.3; L(`fra i ${T} positivi:`, [.9, 1.95], C.ink, p4, { size: 18 }); rett(.9, .6, W * f, .95, C.due, { al: p4, pieno: .65, r: .05 }); rett(.9 + W * f, .6, W * (1 - f), .95, C.dato, { al: p4, pieno: .5, r: .05 });
        scritta(`gene ${num(100 * f, 0)}%`, f > .17 ? [.9 + W * f / 2, 1.07] : [.9 + W * f + .2, 1.07], C.ink, { ui: true, size: 20, al: p4, align: f > .17 ? 'center' : 'left', alone: false }); if (f < .8) scritta('falsi allarmi', [.9 + W * (1 + f) / 2, 1.07], C.ink, { ui: true, size: 20, al: p4, align: 'center', alone: false });
        didascalia(p1 > .5 ? '' : '1000 persone, una per pallino', a * (1 - p1));
      }
    },

/* 19 */ {
      titolo: 'Esercizio d’esame: fotoni su due filtri',
      html: String.raw`
<p data-s="0"><b>Prima prova 2026, esercizio 3.</b> Un fotone sul filtro 1 è assorbito con probabilità \(70\%\), altrimenti passa. Se è assorbito, nel \(95\%\) dei casi viene riemesso (fluorescenza), nel resto l’energia è dissipata. <b>a)</b> Probabilità che un fotone incidente dia dissipazione nel filtro 1. Un secondo filtro identico raccoglie i fotoni trasmessi. <b>b)</b> Probabilità che un fotone incidente sul filtro 1 dia fluorescenza nel filtro 2.</p>
<p data-s="1"><b>Nomi e primo stadio.</b> \(A_1\) assorbito, \(T_1\) trasmesso: \(P(A_1)=0.70\), \(P(T_1)=1-0.70=0.30\).</p>
<p data-s="2"><b>Se assorbito:</b> \(F_1\) fluorescenza, \(D_1\) dissipazione. Sono <b>condizionate</b>: \(P(F_1|A_1)=0.95\) e \(P(D_1|A_1)=0.05\). Da \(T_1\) questi rami <b>non</b> partono.</p>
<div class="box esame" data-s="3"><span class="tag">Risposta a)</span>\[P(D_1)=P(A_1)\,P(D_1|A_1)\] \[=0.70\cdot0.05=0.035=3.5\%\]</div>
<p data-s="4"><b>Secondo filtro.</b> Ci arrivano solo i trasmessi, quindi l’albero continua da \(T_1\). Il filtro è identico: \(P(A_2|T_1)=0.70\), \(P(T_2|T_1)=0.30\).</p>
<p data-s="5">E chi è assorbito nel secondo ha di nuovo due esiti: \(F_2\) con \(0.95\), \(D_2\) con \(0.05\).</p>
<div class="box esame" data-s="6"><span class="tag">Risposta b)</span>Trasmesso <b>e poi</b> assorbito <b>e poi</b> riemesso: \[P(T_1A_2F_2)=0.30\cdot0.70\cdot0.95\] \[=0.1995\approx20\%\]</div>
<p data-s="7"><b>Controllo:</b> le cinque foglie sono tutti i casi possibili e sommano a 1. Sono le percentuali della prima slide.</p>`,
      disegna(P) {
        const a = P(0), p = [0, 1, 2, 3, 4, 5, 6, 7].map(P), R = [1.35, 7.6], A1 = [4.6, 10.2], T1 = [4.6, 5], F1 = [8.6, 11.5], D1 = [8.6, 8.9], A2 = [8, 6.4], T2 = [8, 2.6], F2 = [11.6, 7.6], D2 = [11.6, 5.2], w = 1.45;
        const via = p[3] * (1 - p[4]), vib = p[6] * (1 - p[7]), giu = (ina, inb) => 1 - .72 * (via * (ina ? 0 : 1) + vib * (inb ? 0 : 1)), h = w / 2;
        const r = (A, B, t, k, su, ia, ib, o = {}) => { const sel = (ia && via > .5) || (ib && vib > .5); ramo([A[0] + h, A[1]], [B[0] - h, B[1]], t, k, su, { al: giu(ia, ib), col: sel ? C.stima : C.muted, w: sel ? 5 : 2.4, ...o }); };
        r(R, A1, '0.70', p[1], .68, 1, 0, { dove: .4 }); r(R, T1, '0.30', p[1], -.68, 0, 1, { dove: .4 }); r(A1, F1, '0.95', p[2], .52, 0, 0, { dove: .42 }); r(A1, D1, '0.05', p[2], -.52, 1, 0, { dove: .42 });
        r(T1, A2, '0.70', p[4], .55, 0, 1, { dove: .4 }); r(T1, T2, '0.30', p[4], -.68, 0, 0, { dove: .4 }); r(A2, F2, '0.95', p[5], .52, 0, 1, { dove: .42 }); r(A2, D2, '0.05', p[5], -.52, 0, 0, { dove: .42 });
        apparato(a * (1 - p[1]), 'filtro', 'fluorescenza', 'dissipazione', [['assorbito 70%', [2.6, 7.6]], ['95%', [5.8, 10.2]]], [['a) ?', [6.7, 2.4]], ['b) ?', [12.3, 11.6]]]);
        nodo(R, 'fotone', C.muted, p[1], 1.7); nodo(A1, 'A₁', C.dato, p[1] * giu(1, 0), w); nodo(T1, 'T₁', C.due, p[1] * giu(0, 1), w); nodo(F1, 'F₁', C.stima, p[2] * giu(0, 0), w); nodo(D1, 'D₁', C.errore, p[2] * giu(1, 0), w); nodo(A2, 'A₂', C.dato, p[4] * giu(0, 1), w); nodo(T2, 'T₂', C.due, p[4] * giu(0, 0), w); nodo(F2, 'F₂', C.stima, p[5] * giu(0, 1), w); nodo(D2, 'D₂', C.errore, p[5] * giu(0, 0), w);
        const L = (t, q, al, col = C.ink, s = 21) => scritta(t, q, col, { ui: true, size: s, al, align: 'left' });
        L('0.665', [13.3, F1[1]], p[7]); L('0.035', [13.3, D1[1]], p[3] * giu(1, 0), C.stima, 24); L('0.1995', [13.3, F2[1]], p[6] , C.stima, 24); L('0.0105', [13.3, D2[1]], p[7]); L('0.09', [13.3, T2[1]], p[7]);
        for (const [n, y] of [[F1, 11.5], [D1, 8.9], [T2, 2.6], [F2, 7.6], [D2, 5.2]]) seg([n[0] + .85, y], [13.1, y], C.linea, { al: n === D1 ? p[3] * giu(1, 0) : n === F2 ? p[6] : p[7], w: 1.4, dash: [3, 5] });
        seg([13.2, 2], [15.2, 2], C.ink, { al: p[7], w: 1.6 }); L('1.0000', [13.3, 1.35], p[7], C.stima, 24);
        didascalia(p[7] > .5 ? 'somma delle foglie = 1' : vib > .5 ? 'percorso: T₁, A₂, F₂' : p[4] > .5 ? 'il filtro 2 riceve solo i trasmessi' : via > .5 ? 'percorso: A₁, D₁' : 'A assorbito   T trasmesso   F fluorescenza   D dissipato', a);
      }
    },

/* 20 */ {
      titolo: 'La ricetta per gli eventi in cascata',
      html: String.raw`
<p data-s="0">La provo su un altro testo (prima prova 2025). Un raggio X è assorbito da una lamella di ferro con probabilità \(60\%\), altrimenti passa. Se assorbito, dà fluorescenza nel \(98\%\) dei casi, se no diseccitazione non radiativa. Una seconda lamella identica raccoglie i raggi non assorbiti.</p>
<ol>
<li data-s="1"><b>Dai un nome a ogni evento</b> e separa le probabilità assolute dalle condizionate: \(P(A)=0.60\), \(P(F|A)=0.98\).</li>
<li data-s="2"><b>Disegna l’albero.</b> I rami di un nodo sommano a 1: i mancanti si trovano con il complementare, \(0.40\) e \(0.02\).</li>
<li data-s="3"><b>Lungo un percorso moltiplica.</b> Fluorescenza nella seconda: \(0.40\cdot0.60\cdot0.98=0.235\).</li>
<li data-s="4"><b>Percorsi disgiunti: somma.</b> Fluorescenza in una qualunque delle due: \(0.588+0.235=0.823\).</li>
<li data-s="5"><b>“Almeno uno”, “non succede mai”:</b> prova il complementare. Nessuna fluorescenza: \(1-0.823=0.177\).</li>
<li data-s="6"><b>Scrivi</b> la formula con i nomi, poi i numeri, poi il risultato anche in percentuale: \(P(\overline A_1A_2F_2)=23.5\%\).</li></ol>
<div class="box ricorda" data-s="7"><span class="tag">La regola del percorso</span>\[P(ABC)=P(A)\,P(B|A)\,P(C|AB)\] Ogni fattore è condizionato a <b>tutto</b> quello che è successo prima.</div>`,
      disegna(P) {
        const a = P(0), p = [0, 1, 2, 3, 4, 5, 6].map(P), w = 1.6, h = .8, x = [1.35, 4.7, 8.2, 11.7], R = [x[0], 6.8], A1 = [x[1], 9.4], N1 = [x[1], 4.2], F1 = [x[2], 10.7], D1 = [x[2], 8.1], A2 = [x[2], 5.6], N2 = [x[2], 2.2], F2 = [x[3], 6.8], D2 = [x[3], 4.4];
        const uno = p[3] * (1 - p[4]) + p[6], due = p[4] * (1 - p[5]), no = p[5] * (1 - p[6]);
        const g = t => clamp(1 - .75 * (uno * (t.includes('b') ? 0 : 1) + due * (t.includes('b') || t.includes('a') ? 0 : 1) + no * (t.includes('n') ? 0 : 1)), .2, 1), sel = t => (uno > .5 && t.includes('b')) || (due > .5 && /[ab]/.test(t)) || (no > .5 && t.includes('n'));
        const r = (A, B, v, s, t) => ramo([A[0] + h, A[1]], [B[0] - h, B[1]], v, p[2], s * (Math.abs(A[1] - B[1]) > 2 ? .68 : .52), { al: g(t), col: sel(t) ? (no > .5 ? C.errore : C.stima) : C.muted, w: sel(t) ? 4.6 : 2.4, dove: .4 });
        r(R, A1, '0.60', 1, 'an'); r(R, N1, '0.40', -1, 'bn'); r(A1, F1, '0.98', 1, 'a'); r(A1, D1, '0.02', -1, 'n'); r(N1, A2, '0.60', 1, 'bn'); r(N1, N2, '0.40', -1, 'n'); r(A2, F2, '0.98', 1, 'b'); r(A2, D2, '0.02', -1, 'n');
        apparato(a * (1 - p[1]), 'lamella', 'fluorescenza', 'non radiativa', [['assorbito 60%', [2.6, 7.6]], ['98%', [5.8, 10.2]]], [['?', [12.3, 11.6]]]); nodo(R, 'raggio', C.muted, p[2], 1.7); [[A1, 'A₁', C.dato, 'an'], [N1, 'passa', C.due, 'bn'], [F1, 'F₁', C.stima, 'a'], [D1, 'NR₁', C.errore, 'n'], [A2, 'A₂', C.dato, 'bn'], [N2, 'passa', C.due, 'n'], [F2, 'F₂', C.stima, 'b'], [D2, 'NR₂', C.errore, 'n']].forEach(([q, t, c, s]) => nodo(q, t, c, p[2] * g(s), w));
        /* legenda prima dell'albero */
        const lg = p[1] * (1 - p[2]); [['A', 'assorbito', '0.60', C.dato], ['F', 'fluorescenza, se assorbito', '0.98', C.stima], ['NR', 'non radiativa, se assorbito', '?', C.errore], ['passa', 'non assorbito', '?', C.due]].forEach(([n, t, v, c], i) => { const y = 10 - i * 1.7; nodo([2.6, y], n, c, lg, 1.8); scritta(t, [4, y], C.ink, { ui: true, size: 20, al: lg, align: 'left' }); scritta(v, [13.6, y], C.teoria, { ui: true, size: 23, al: lg, align: 'right' }); });
        const L = (t, q, al, c = C.stima) => scritta(t, q, c, { ui: true, size: 22, al, align: 'left' });
        L('0.588', [13.3, 10.7], due); L('0.235', [13.3, 6.8], clamp(uno + due)); L('0.012', [13.3, 8.1], no, C.errore); L('0.005', [13.3, 4.4], no, C.errore); L('0.160', [13.3, 2.2], no, C.errore);
        didascalia(p[6] > .5 ? 'P = 0.40 · 0.60 · 0.98 = 23.5%' : no > .5 ? 'nessuna fluorescenza: 1 − 0.823 = 0.177' : due > .5 ? 'due percorsi: 0.588 + 0.235 = 0.823' : uno > .5 ? 'un percorso: 0.40 · 0.60 · 0.98' : p[2] > .5 ? 'rami dello stesso nodo: somma 1' : p[1] > .5 ? 'eventi e probabilità del testo' : 'raggio X su due lamelle', a);
      }
    },

/* 21 */ {
      titolo: 'Tre errori tipici',
      html: String.raw`
<div class="box att" data-s="0"><span class="tag">1. Dimenticare un evento del percorso</span>Fluorescenza nel filtro 2: scrivere \(0.70\cdot0.95=0.665\) dimentica che il fotone deve prima <b>superare</b> il filtro 1. È l’errore più comune segnalato dal docente. Con il fattore \(P(T_1)=0.30\) viene \(0.1995\).</div>
<div class="box att" data-s="1"><span class="tag">2. Moltiplicare senza indipendenza</span>Due cuori di fila senza rimettere la carta: \(\frac14\cdot\frac14=0.0625\) è sbagliato. La seconda probabilità va <b>condizionata</b>: \(\frac14\cdot\frac{12}{51}=0.0588\). Il prodotto semplice vale solo se gli eventi sono indipendenti.</div>
<div class="box att" data-s="2"><span class="tag">3. Confondere P(A|B) e P(B|A)</span>“Il test riconosce il \(93\%\) dei portatori” è \(P(+|\text{gene})\). “Sono positivo, ho il gene?” è \(P(\text{gene}|+)=0.41\). Prima di fare i conti, chiediti: <b>che cosa so già?</b> Quello va a destra della barra.</div>
<p data-s="3">C’è anche l’errore opposto al primo: <b>aggiungere</b> percorsi che non c’entrano. I fotoni trasmessi non danno dissipazione nel filtro 1. Se disegni l’albero, tutti questi errori si vedono.</p>`,
      disegna(P) {
        const a = [P(0), P(1), P(2)], D = [['fluorescenza nel filtro 2', .665, .1995, '0.665', '0.1995', 'manca “trasmesso dal filtro 1”', 1], ['due cuori di fila, senza rimettere', .0625, 3 / 51, '0.0625', '0.0588', 'la seconda carta dipende dalla prima (barre ingrandite 10 volte)', .1], ['test positivo: ho il gene?', .93, .093 / .228, '0.93', '0.41', '0.93 risponde a un’altra domanda', 1]];
        D.forEach(([t, s, g, ts, tg, n, sc], i) => { const y = 9.2 - i * 4.15, X0 = 3.3, W = 10; scritta(`${i + 1}. ${t}`, [.8, y + 3], C.ink, { ui: true, size: 21, al: a[i], align: 'left' });
          [[1.55, s, ts, C.errore, 'sbagliato'], [.4, g, tg, C.stima, 'giusto']].forEach(([dy, v, tt, c, e], j) => { const k = sp(a[i], j * .4, .6 + j * .4); scritta(e, [X0 - .25, y + dy + .45], c, { ui: true, size: 18, al: a[i], align: 'right' }); rett(X0, y + dy, W, .9, C.muted, { al: a[i], pieno: .05, w: 1 }); rett(X0, y + dy, W * v / sc * k, .9, c, { al: a[i], pieno: .55, r: .05 }); scritta(tt, [X0 + W + .25, y + dy + .45], C.ink, { ui: true, size: 20, al: a[i] * k, align: 'left' }); });
          scritta(n, [X0, y - .1], C.muted, { ui: true, size: 17, al: a[i], align: 'left' }); });
      }
    },

/* 22 */ {
      titolo: 'Mettiti alla prova',
      html: String.raw`
<p data-s="0">Rispondi, poi vai avanti per la spiegazione.</p>
<div class="domanda" data-s="0"><p><b>1.</b> Lamella di ferro: assorbe il \(60\%\) dei raggi; di questi il \(98\%\) dà fluorescenza, il resto è non radiativo (NR). Probabilità che un raggio incidente dia NR?</p>
<button data-r="no">0.02</button><button data-r="si">0.012</button><button data-r="no">0.412</button></div>
<div data-s="1"><p>\(P(A)\,P(NR|A)=0.6\cdot0.02=\) <b>0.012</b>. \(0.02\) è la condizionata: vale solo per chi è già stato assorbito. \(0.412\) aggiunge i raggi che passano, che non danno NR.</p>
<div class="domanda"><p><b>2.</b> \(P(E)=0.5\), \(P(F)=0.5\), \(P(E+F)=0.75\). \(E\) ed \(F\) sono…</p>
<button data-r="no">mutuamente esclusivi</button><button data-r="si">indipendenti</button><button data-r="no">né l’uno né l’altro</button></div></div>
<div data-s="2"><p>\(P(EF)=0.5+0.5-0.75=0.25\). Non è zero, quindi non sono esclusivi. È uguale a \(0.5\cdot0.5\): sono <b>indipendenti</b>.</p>
<div class="domanda"><p><b>3.</b> Il test del gene (\(\alpha=15\%\), \(\beta=7\%\)) su una popolazione dove il gene ce l’ha l’\(1\%\). Sei positivo. Probabilità di avere il gene?</p>
<button data-r="no">circa 93%</button><button data-r="no">circa 41%</button><button data-r="si">circa 6%</button></div></div>
<p data-s="3">\[\frac{0.01\cdot0.93}{0.01\cdot0.93+0.99\cdot0.15}=\frac{0.0093}{0.1578}\] cioè <b>0.059</b>. Il test è lo stesso, è cambiata la popolazione.</p>
<div class="box ricorda" data-s="4"><span class="tag">In tre righe</span>Lungo un percorso si moltiplica, tra percorsi disgiunti si somma, e tutti i casi insieme fanno 1. Condizionare vuol dire restringere lo spazio. Bayes gira la domanda, ma vuole sapere anche quanto era probabile l’ipotesi prima del dato.</div>
<p data-s="5"><b>E adesso?</b> Associa a ogni risultato un <b>numero</b>, per esempio la somma di tre dadi, e accanto la sua probabilità (il 7 è quello di prima: \(15/216\)). Hai una <b>variabile discreta</b>: nell’episodio 4 ne calcoliamo valore di aspettazione e varianza.</p>`,
      disegna(P) {
        const p = [0, 1, 2, 3, 4, 5].map(P), a1 = p[0] * (1 - p[2]), a2 = p[2] * (1 - p[3]), a3 = p[3] * (1 - p[5]), a4 = p[5], w = 2;
        if (a1 > 0) { const R = [2.2, 7], A = [7, 9.6], N = [7, 4.4], F = [12, 11], D = [12, 8.2], s = p[1], o = al => ({ al: a1 * al, dove: .42 }); ramo([3.2, 7], [6, 9.6], '0.60', 1, .7, { ...o(1), col: s > .5 ? C.stima : C.muted, w: s > .5 ? 5 : 2.4 }); ramo([3.2, 7], [6, 4.4], '0.40', 1, -.7, o(1 - .6 * s)); ramo([8, 9.6], [11, 11], '0.98', 1, .55, o(1 - .6 * s)); ramo([8, 9.6], [11, 8.2], '0.02', 1, -.55, { ...o(1), col: s > .5 ? C.stima : C.muted, w: s > .5 ? 5 : 2.4 });
          nodo(R, 'raggio', C.muted, a1, w); nodo(A, 'A', C.dato, a1, w); nodo(N, 'passa', C.due, a1 * (1 - .6 * s), w); nodo(F, 'F', C.stima, a1 * (1 - .6 * s), w); nodo(D, 'NR', C.errore, a1, w); scritta(s > .5 ? '0.012' : '?', [14.4, 8.2], s > .5 ? C.stima : C.ink, { ui: true, size: 27, al: a1 }); }
        if (a2 > 0) { const X = 3.4, Y = 2.4, L = 9.2; rett(X, Y, L, L, C.muted, { al: a2, pieno: .05, w: 2 }); rett(X, Y, L / 2, L, C.dato, { al: a2, pieno: .3, w: 2 }); rett(X, Y, L, L / 2, C.due, { al: a2, pieno: .3, w: 2 }); rett(X, Y, L / 2, L / 2, C.stima, { al: a2, pieno: .55, w: 2 });
          for (const [t, x, y] of [['EF  0.25', .25, .25], ['solo E  0.25', .25, .75], ['solo F  0.25', .75, .25], ['nessuno  0.25', .75, .75]]) scritta(t, [X + L * x, Y + L * y], C.ink, { ui: true, size: 21, al: a2, alone: false }); didascalia('E + F copre tre quarti dello spazio', a2); }
        if (a3 > 0) { const q = griglia(1.4, 11.4, 33, .4); let n = 0; for (let i = 0; i < 1000; i++) { const G = i < 10, pos = G ? i < 9 : i < 10 + 149; if (pos) pall(q(n++), G ? C.due : C.dato, a3, .16); } scritta('su 1000 persone, i positivi (circa 158):', [1.4, 12.0], C.ink, { ui: true, size: 20, al: a3, align: 'left' });
          pall([1.7, 8.1], C.due, a3, .2); scritta('circa 9 hanno davvero il gene', [2.3, 8.1], C.ink, { ui: true, size: 20, al: a3, align: 'left' }); pall([1.7, 7.2], C.dato, a3, .2); scritta('circa 149 sono falsi allarmi', [2.3, 7.2], C.ink, { ui: true, size: 20, al: a3, align: 'left' });
          rett(1.4, 4, 13.2, 1.5, C.dato, { al: a3, pieno: .45, r: .05 }); rett(1.4, 4, 13.2 * .0093 / .1578, 1.5, C.due, { al: a3, pieno: .9, r: .05 }); scritta('6%', [1.4 + 13.2 * .0093 / .1578 / 2, 3.4], C.due, { ui: true, size: 24, al: a3 }); }
        if (a4 > 0) { const xs = Array.from({ length: 16 }, (_, i) => i + 3), g = grafico({ x: [2.3, 18.7], y: [0, .14], in: [1.8, 1.9, 13, 10] }).assi({ tx: xs, ty: [0, .05, .1], nx: 'somma di tre dadi', ny: 'probabilità', al: a4 }); g.isto(xs, xs.map(x => TRE[x] / 216), .8, C.teoria, { al: a4, cresci: i => sp(a4, i * .03, .55 + i * .03), colore: i => i === 4 ? C.stima : C.teoria }); testo('15/216', g.p(7, 15 / 216), C.stima, { ui: true, size: 21, al: a4, dy: -16 }); }
      }
    }
    ]
  });
}
