/* Episodio 4 · Variabili discrete e varianza (capitoli 4 e 5 del riassunto) */
{
  const { C, clamp, mix, num, somma, media, devst, pdfN, caso, seg, spezzata, poligono, rett, punto, freccia, testo, scritta, didascalia, formula, grafico, tabella } = M;

  /* ---------- il dado ---------- */
  const FACCE = [1, 2, 3, 4, 5, 6], ED = 3.5, VD = 35 / 12, SD = Math.sqrt(VD);
  /* faccia di dado: centro (x,y), lato l, valore v */
  const PUNTINI = { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, 1], [1, 1], [-1, -1], [1, -1]], 5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]], 6: [[-1, 1], [1, 1], [-1, 0], [1, 0], [-1, -1], [1, -1]] };
  const dado = (x, y, l, v, al) => { rett(x - l / 2, y - l / 2, l, l, C.dato, { al, pieno: .16, r: l * .18, w: 1.8 }); PUNTINI[v].forEach(q => punto([x + q[0] * l * .27, y + q[1] * l * .27], C.ink, { al, r: 3.4 * l, anello: false })); };

  /* ---------- il pendolo: popolazione e tre campioni da 10 misure ---------- */
  const XP = [10.1, 10.2, 10.3, 10.4, 10.5], PP = [.10, .25, .30, .25, .10], EP = 10.3, SP = Math.sqrt(.013);
  const CAMP = [[10.2, 10.2, 10.2, 10.4, 10.3, 10.2, 10.2, 10.3, 10.1, 10.2], [10.3, 10.3, 10.3, 10.2, 10.5, 10.4, 10.3, 10.2, 10.3, 10.4], [10.3, 10.4, 10.1, 10.4, 10.1, 10.3, 10.4, 10.2, 10.2, 10.3]];
  const estrai = r => { let u = r(), j = 0; while (j < 4 && u >= PP[j]) { u -= PP[j]; j++; } return XP[j]; };

  /* ---------- simulazioni (tutte generate prima) ---------- */
  /* 8 serie da 10000 lanci */
  const LANCI = Array.from({ length: 8 }, (_, k) => { const r = caso(3 + k); return Array.from({ length: 10000 }, () => r.intero(1, 6)); });
  const QN = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
  const freq = (k, n) => { const v = Array(6).fill(0); for (let i = 0; i < n; i++) v[LANCI[k][i] - 1]++; return v.map(q => q / n); };
  /* media corrente, campionata a passo costante in log N */
  const LOGN = Array.from({ length: 161 }, (_, i) => i / 40), CORR = LANCI.map(L => { let s = 0; const su = new Set(LOGN.map(q => Math.round(10 ** q))), m = []; L.forEach((x, i) => { s += x; if (su.has(i + 1)) m.push([Math.log10(i + 1), s / (i + 1)]); }); return m; });
  /* 4 gruppi da 1000 campioni di 10 misure del pendolo: medie in centesimi di secondo */
  const GRUPPI = Array.from({ length: 4 }, (_, k) => { const r = caso(40 + k); return Array.from({ length: 1000 }, () => Array.from({ length: 10 }, () => estrai(r))); });
  const MEDIE = GRUPPI.map(G => G.map(c => Math.round(somma(c) * 10) / 100));
  /* 1500 medie di N misure, con N fino a 100 */
  const NL = [1, 2, 4, 10, 25, 50, 100], DXL = [.1, .05, .025, .02, .012, .01, .005];
  const rM = caso(77), SERIE = Array.from({ length: 1500 }, () => { let s = 0; const v = {}; for (let i = 1; i <= 100; i++) { s += estrai(rM); if (NL.includes(i)) v[i] = s / i; } return v; });
  const DISTR = NL.map((n, q) => { const m = SERIE.map(v => v[n]), d = DXL[q], h = {}; m.forEach(x => { const j = Math.floor((x - EP) / d + .5 + 1e-6); h[j] = (h[j] || 0) + 1; }); const j = Object.keys(h).map(Number), mx = Math.max(...j.map(i => h[i])); return { x: j.map(i => EP + i * d), y: j.map(i => h[i] / mx), d, s: devst(m) }; });
  /* una popolazione con code: semi-intervallo e deviazione standard al crescere del campione */
  const CODE = (() => { const r = caso(8), a = [], b = []; let lo = 9, hi = -9, s = 0, q = 0, j = 0; for (let i = 1; i <= 20000; i++) { const x = r.gauss(); lo = Math.min(lo, x); hi = Math.max(hi, x); s += x; q += x * x; if (i >= 10 && i >= 10 ** (1 + j / 40)) { a.push([Math.log10(i), (hi - lo) / 2]); b.push([Math.log10(i), Math.sqrt(q / i - (s / i) ** 2)]); j++; } } return [a, b]; })();
  /* 80 campioni da 100 dati, scorrelati e correlati a blocchi di 50; il primo ha il blocco iniziale basso e l'altro alto */
  const h5 = Math.SQRT1_2;
  const COPPIE = Array.from({ length: 80 }, (_, k) => { const r = caso(300 + k), sc = Array.from({ length: 100 }, () => r.gauss(10, 1)), b = k ? [r.gauss(0, h5), r.gauss(0, h5)] : [-.75, 1.05], co = Array.from({ length: 100 }, (_, i) => 10 + r.gauss(0, h5) + b[i < 50 ? 0 : 1]); return { sc, co, b, ms: media(sc), mc: media(co) }; });

  LEZIONE({
    id: 'ep04', slides: [

/* 1 */ {
      titolo: 'Tre campioni, tre medie diverse',
      dur: { 0: 2.6, 1: 3.5 },
      html: String.raw`
<p class="lead" data-s="0">Misuri \(\dato{10}\) volte il periodo di un pendolo e fai la media. Il giorno dopo rifai tutto allo stesso modo. Otterrai la stessa media?</p>
<p data-s="0">Ogni pallino è una misura. Il cronometro ha risoluzione \(0.1\unit{s}\).</p>
<p data-s="1">Ecco altri due campioni da \(\dato{10}\), presi con lo stesso cronometro. Le forme sono diverse.</p>
<div data-s="2"><p>Le stime <b>cambiano</b> da un campione all’altro:</p>
<div class="scorri"><table class="dati"><tr><th>[s]</th><th>media</th><th>mediana</th><th>moda</th></tr>
<tr><td>C1</td><td>10.23</td><td>10.2</td><td>10.2</td></tr><tr><td>C2</td><td>10.32</td><td>10.3</td><td>10.3</td></tr><tr><td>C3</td><td>10.27</td><td>10.3</td><td>10.35</td></tr></table></div>
<p class="small">In C3 le classi vicine 10.3 e 10.4 sono alla pari: la moda è il loro punto medio.</p></div>
<p data-s="3">Dietro ai tre campioni c’è <b>una sola</b> distribuzione, quella in \(\teoria{\text{ocra}}\): è la <b>popolazione</b>, cioè tutte le misure che potresti fare. Lei non cambia mai.</p>
<div data-s="4"><p>Alla fine dell’episodio saprai:</p><ul>
<li>descrivere la popolazione con due numeri: la <b>speranza matematica</b> e la <b>deviazione standard</b>;</li>
<li>calcolarli a mano, per il pendolo e per un dado;</li>
<li>combinare le varianze di più grandezze;</li>
<li>dire <b>quanto balla una media</b>: \(\sigma/\sqrt N\), e quando questa formula non vale.</li></ul></div>`,
      disegna(P) {
        const a0 = clamp(P.lin(0) * 4);
        CAMP.forEach((c, k) => {
          const t = P.lin(k ? 1 : 0) * 10;
          const g = grafico({ x: [10.03, 10.57], y: [0, 7], in: [1, 9.7 - 3.95 * k, 10.4, 2.9] }).assi({ tx: XP, ty: false, al: a0, nx: k === 2 ? 'periodo   [s]' : '' });
          XP.forEach((x, j) => rett(g.X(x - .045), g.Y(0), g.X(x + .045) - g.X(x - .045), g.Y(10 * PP[j]) - g.Y(0), C.teoria, { al: P(3), pieno: .2, w: 2 }));
          const alt = {}; c.forEach((x, i) => { const n = alt[x] = (alt[x] || 0) + 1, q = clamp(t - i); punto(g.p(x, mix(7.5, n - .45, q * q)), C.dato, { al: q > 0 ? 1 : 0, r: 7.5 }); });
          const m = media(c); g.vert(m, C.stima, { al: P(2), y: 7, w: 2.6 });
          testo('campione ' + (k + 1), [13.6, g.Y(4.6)], C.dato, { ui: true, al: k ? P(1) : a0, size: 21 }); testo('media ' + num(m, 2) + ' s', [13.6, g.Y(2.4)], C.stima, { ui: true, al: P(2), size: 23 });
        });
      }
    },

/* 2 */ {
      titolo: 'Variabile casuale e distribuzione',
      html: String.raw`
<p data-s="0">Un dado: sei esiti possibili. Associo a ogni faccia un <b>numero</b>, il suo punteggio. Ora il risultato del lancio è una variabile \(x\).</p>
<p data-s="1">A ogni valore associo la sua <b>probabilità</b>: se il dado è equo, \(\teoria{p_j}=1/6\) per tutti.</p>
<div class="box def" data-s="2"><span class="tag">Variabile casuale discreta</span>Una <b>variabile casuale</b> \(x\) rappresenta con un numero i possibili risultati di un evento casuale. È <b>discreta</b> se i suoi valori \(x'_1,x'_2,\dots,x'_M\) si possono elencare (\(M\) finito o infinito).<br>L’insieme delle \(\teoria{p_j}=p(x'_j)\) è la <b>distribuzione discreta di probabilità</b>.</div>
<p data-s="3">Impilo le probabilità da sinistra a destra. Ottengo la <b>probabilità cumulativa</b>, cioè la probabilità di avere al massimo \(x'_k\): \[P_k=\sum_{j=1}^{k}\teoria{p_j}\]</p>
<p data-s="4">L’ultimo gradino arriva sempre a \(1\): qualche valore deve pur uscire. \[P_M=\sum_{j=1}^{M}\teoria{p_j}=1\]</p>
<p class="small" data-s="4">L’apice in \(x'_j\) ricorda che è un valore <b>possibile</b>, non la \(j\)-esima misura. Quando è chiaro lo tolgo.</p>`,
      disegna(P) {
        const p3 = P(3), top = mix(.26, 1.08, p3), g = grafico({ x: [.4, 6.6], y: [0, top], in: [1.9, 4.6, 12.9, 7.7] });
        g.assi({ tx: FACCE, ty: p3 > .5 ? [0, .5, 1] : [0, 1 / 12, 1 / 6].map((v, i) => [v, ['0', '1/12', '1/6'][i]]), ny: p3 > .5 ? 'probabilità cumulativa' : 'probabilità', al: P(0) });
        FACCE.forEach((x, j) => {
          const b = p3 * j / 6, h = P(1) / 6; dado(g.X(x), 2.3, 1.35, x, P(0)); freccia([g.X(x), 3.1], [g.X(x), 3.75], C.muted, { al: P(0), w: 1.8, punta: 9 });
          if (h > 0) rett(g.X(x - .36), g.Y(b), g.X(x + .36) - g.X(x - .36), g.Y(b + h) - g.Y(b), C.teoria, { pieno: .5, r: .06 });
          rett(g.X(x - .36), g.Y(0), g.X(x + .36) - g.X(x - .36), g.Y(b) - g.Y(0), C.teoria, { al: p3 * (j ? 1 : 0), pieno: .12, bordo: false });
          testo(p3 > .5 ? (j === 5 ? '1' : (j + 1) + '/6') : '1/6', g.p(x, b + h), C.ink, { ui: true, al: P(1), dy: -14, size: 21 });
        });
        g.oriz(1, C.stima, { al: P(4), dash: [7, 6] });
      }
    },

/* 3 */ {
      titolo: 'Dal campione alla popolazione',
      dur: { 1: 5 }, stato: () => ({ q: 9, k: 0 }),
      html: String.raw`
<p data-s="0">Da dove viene quel \(1/6\)? Lancio il dado \(\dato{N=10}\) volte e conto. La <b>frequenza relativa</b> \(\dato{f_j=n_j/N}\) è molto irregolare.</p>
<p data-s="1">Continuo a lanciare. Le barre si agitano sempre meno e si assestano sulla linea ocra: la <b>distribuzione di probabilità</b>.</p>
<div class="cursori" data-s="2"><label><span>lanci \(N\)</span> <input type="range" data-st="q" min="0" max="9" step="1"><output data-out="n"></output></label></div>
<div class="bottoni" data-s="2"><button class="btn sm" data-az="rilancia">Rilancia tutto</button></div>
<div class="uscita" data-s="2">Scarto più grande da \(1/6\): <span data-out="sc"></span></div>
<p data-s="2">Con \(N\) piccolo ogni rilancio cambia tutto. Con \(N\) grande non cambia quasi nulla.</p>
<div class="box def" data-s="3"><span class="tag">Dal campione alla popolazione</span>\[\dato{f_j=\frac{n_j}{N}}\;\longrightarrow\;\teoria{p_j=\lim_{N\to\infty}\frac{n_j}{N}}\] Il <b>campione</b> sono le misure che hai fatto. La <b>popolazione</b> sono tutte quelle possibili, infinite.</div>
<div class="box spiega" data-s="4"><span class="tag">E per una misura vera?</span>È lo stesso. Uno strumento ha risoluzione non nulla e un intervallo di valori limitato: i risultati possibili sono in numero finito. Le loro \(p_j\) contengono <b>tutte</b> le proprietà dell’errore casuale.</div>`,
      uscite: st => ({ n: QN[st.q], sc: num(Math.max(...freq(st.k, QN[st.q]).map(f => Math.abs(f - 1 / 6))), 3) }),
      azioni: { rilancia: st => { st.k = (st.k + 1) % 8; } },
      disegna(P, st) {
        const n = P(1) < 1 ? Math.round(10 ** (1 + 3 * P.lin(1))) : QN[st.q], f = freq(st.k, n);
        const g = grafico({ x: [.4, 7], y: [0, .45], in: [1.8, 1.8, 13, 10.3] }).assi({ tx: FACCE, ty: [0, .1, .2, .3, .4], nx: 'punteggio', al: P(0) });
        g.isto(FACCE, f, .78, C.dato, { al: P(0) }); FACCE.forEach((x, j) => testo(num(f[j], 3), g.p(x, P(1) > .3 && f[j] > .12 ? Math.max(f[j], 1 / 6) : f[j]), C.dato, { ui: true, al: P(0), dy: -15, size: 20 }));
        g.oriz(1 / 6, C.teoria, { al: P(1), w: 3, dash: [9, 6] }); testo('1/6', g.p(6.72, 1 / 6), C.teoria, { al: P(1), dy: -15, size: 23 });
        didascalia(`frequenze relative su N = ${n} lanci`, P(0));
      }
    },

/* 4 */ {
      titolo: 'Moda e mediana della popolazione',
      html: String.raw`
<p data-s="0">Torno al pendolo. Questa è la distribuzione da cui venivano i tre campioni: \(0.10,\ 0.25,\ 0.30,\ 0.25,\ 0.10\).</p>
<p data-s="1">La <b>moda</b> della popolazione è il valore con la probabilità più alta: \(10.3\unit{s}\).</p>
<p data-s="2">Per la <b>mediana</b> sommo le probabilità da sinistra: \(0.10,\ 0.35,\ 0.65,\ 0.90,\ 1\).</p>
<p data-s="3">La <b>mediana</b> è il valore a cui la cumulativa vale \(1/2\). Nessun gradino vale proprio \(0.5\): lo si supera nella classe \(10.3\). Interpolo dentro la classe: \[10.25+0.1\cdot\frac{0.5-0.35}{0.30}=10.30\unit{s}\]</p>
<div class="box att" data-s="4"><span class="tag">Attenzione: numero o variabile?</span>Moda e mediana <b>del campione</b> cambiano se rifai le misure: sono variabili casuali. Moda e mediana <b>della popolazione</b> sono <b>numeri fissi</b>, caratteristici di quella misura.</div>`,
      disegna(P) {
        const o = { x: [10.03, 10.57], in: [1.9, mix(3.2, 8, P(2)), 13, mix(8.6, 4.7, P(2))] }, g = grafico({ ...o, y: [0, .36] }).assi({ tx: XP, ty: [0, .1, .2, .3], al: P(0), ny: 'probabilità', nx: P(2) < .02 ? 'periodo   [s]' : '' });
        g.isto(XP, PP, .1, C.teoria, { cresci: P(0), colore: j => j === 2 && P(1) > .5 ? C.stima : C.teoria });
        XP.forEach((x, j) => scritta(num(PP[j], 2), g.p(x, PP[j]), C.ink, { ui: true, al: P(0), dy: 17, size: 20, alone: false })); testo('moda', g.p(10.3, .3), C.stima, { ui: true, al: P(1), dy: -14, size: 22 });
        const h = grafico({ ...o, in: [1.9, 1.8, 13, 4.5], y: [0, 1.08] }).assi({ tx: XP, ty: [0, .5, 1], nx: 'periodo   [s]', al: P(2) }); let s = 0;
        XP.forEach((x, j) => { const a = s; s += PP[j]; const Y0 = h.Y(a * P(2)); rett(h.X(x - .05) + .03, Y0, h.X(x + .05) - h.X(x - .05) - .06, h.Y(s) - h.Y(a), C.teoria, { al: P(2), pieno: .5, r: .05 }); rett(h.X(x - .05) + .03, h.Y(0), h.X(x + .05) - h.X(x - .05) - .06, Y0 - h.Y(0), C.teoria, { al: P(2), pieno: .12, bordo: false }); testo(num(s, 2), h.p(x, s), C.ink, { ui: true, al: P(2), dy: -13, dx: j < 3 ? -30 : 0, size: 19 }); });
        testo('cumulativa', h.p(10.1, .75), C.teoria, { ui: true, al: P(2), size: 20 });
        spezzata([[10.05, 0], [10.15, .1], [10.25, .35], [10.35, .65], [10.45, .9], [10.55, 1]].map(q => h.p(...q)), C.ink, { al: P(3) * .8, w: 1.8, fino: P(3) });
        h.oriz(.5, C.stima, { al: P(3), a: 10.3, dash: [6, 5] }); h.vert(10.3, C.stima, { al: P(3), y: .5, dash: [6, 5] }); punto(h.p(10.3, .5), C.stima, { al: P(3), r: 7 }); testo('mediana 10.30', h.p(10.3, .5), C.stima, { ui: true, al: P(3), align: 'left', dx: 60, dy: 34, size: 21 });
      }
    },

/* 5 */ {
      titolo: 'La speranza matematica è un baricentro',
      stato: () => ({ f: null, k: 0 }), dur: { 1: 1.8, 3: 1.8 },
      html: String.raw`
<p data-s="0">Metti su un’asta un peso per ogni valore del dado, grande quanto la sua probabilità \(\teoria{p_j}\). Dove devi mettere il perno perché stia in equilibrio? <b>Trascina il perno.</b></p>
<div class="box def" data-s="1"><span class="tag">Speranza matematica (valore di aspettazione)</span>\[\E[x]=\sum_{j=1}^{M}\teoria{p_j}\,x'_j\] È il <b>baricentro</b> della distribuzione. Per il dado: \[\E[x]=\frac{1+2+\dots+6}{6}=\frac{21}{6}=3.5\]</div>
<p data-s="2">Ora <b>trucco</b> il dado: il \(6\) esce metà delle volte, gli altri valori hanno probabilità \(0.1\) ciascuno. L’asta si inclina.</p>
<p data-s="3">Il nuovo equilibrio è più a destra: \[\E[x]=0.1\,(1+2+3+4+5)+0.5\cdot6=4.5\]</p>
<div class="box ricorda" data-s="4"><span class="tag">Che cosa non è</span>Non è il valore più probabile: quello è la <b>moda</b> (qui \(6\)). Non è nemmeno per forza un valore possibile: nessun dado fa \(3.5\) o \(4.5\).</div>`,
      maniglie(P, st) { const q = this._f(P, st); return [{ p: [2.2 * q + .3, 4.35], col: C.stima, muovi: w => { st.f = clamp(Math.round((w[0] - .3) / 2.2 * 20) / 20, 1, 6); st.k = [4, 3, 2, 1, 0].find(i => P(i) > .5 || i === 0); } }]; },
      _f(P, st) { const k = [4, 3, 2, 1, 0].find(i => P(i) > .5 || i === 0); return st.f != null && st.k === k ? st.f : mix(mix(2.5, 3.5, P(1)), 4.5, P(3)); },
      disegna(P, st) {
        const q = this._f(P, st), X = x => 2.2 * x + .3, p = FACCE.map(x => mix(1 / 6, x === 6 ? .5 : .1, P(2))), E = somma(p.map((v, i) => v * FACCE[i]));
        const lim = Math.min(.17, 1.35 / (E > q ? X(6.6) - X(q) : X(q) - X(.5))), th = -clamp((E - q) * .13, -lim, lim), c = Math.cos(th), s = Math.sin(th), O = [X(q), 5.2], R = (x, y) => [O[0] + (x - O[0]) * c - y * s, O[1] + (x - O[0]) * s + y * c], a = P(0);
        FACCE.forEach((x, i) => { const h = p[i] * 11; poligono([R(X(x) - .5, .1), R(X(x) + .5, .1), R(X(x) + .5, .1 + h), R(X(x) - .5, .1 + h)], C.teoria, { al: a, pieno: .5 }); testo(P(2) > .5 ? num(p[i], 1) : '1/6', R(X(x), h + .5), C.ink, { ui: true, al: a, size: 20 }); });
        seg(R(X(.5), 0), R(X(6.6), 0), C.ink, { al: a, w: 5 });
        poligono([O, [O[0] - .75, 3.7], [O[0] + .75, 3.7]], C.stima, { al: a, pieno: .3, w: 2 }); seg([1, 3.7], [15.2, 3.7], C.muted, { al: a, w: 1.6 });
        FACCE.forEach(x => { seg([X(x), 3.7], [X(x), 3.52], C.muted, { al: a }); scritta(x, [X(x), 3.15], C.muted, { ui: true, al: a, size: 20 }); });
        const eq = Math.abs(E - q) < .026; testo('perno in ' + num(q, 2), [X(q), 2.2], eq ? C.stima : C.ink, { ui: true, al: a, size: 23 });
        didascalia(eq ? 'in equilibrio: il perno è in E[x]' : E > q ? 'pende a destra: sposta il perno a destra' : 'pende a sinistra: sposta il perno a sinistra', a);
      }
    },

/* 6 */ {
      titolo: 'È la media di infinite misure',
      html: String.raw`
<p data-s="0">Metto insieme i tre campioni del pendolo: \(\dato{N=30}\) misure. La media si può scrivere con le frequenze relative: \[\dato{\bar x=\sum_j f_j\,x'_j}=10.273\unit{s}\]</p>
<p data-s="1">Se \(N\) cresce, ogni \(\dato{f_j}\) tende alla sua \(\teoria{p_j}\). Quindi la media tende a \(\sum_j\teoria{p_j}x'_j\).</p>
<div class="box def" data-s="2"><span class="tag">La speranza è la media della popolazione</span>\[\lim_{N\to\infty}\dato{\bar x}=\lim_{N\to\infty}\sum_j\dato{f_j}x'_j=\sum_j\teoria{p_j}x'_j=\E[x]\]</div>
<p data-s="3">Per il pendolo moltiplico ogni valore per la sua probabilità e sommo: \[1.01+2.55+3.09+2.60+1.05\] \[\E[x]=10.30\unit{s}\]</p>
<div class="box att" data-s="4"><span class="tag">Attenzione</span>\(\dato{\bar x}\) è una <b>variabile casuale</b>: con altre 30 misure viene diversa. \(\E[x]\) è un <b>numero</b>: non è una stima e non cambia mai.</div>`,
      disegna(P) {
        const n = [3, 10, 10, 6, 1], T = [['valore', 'conteggio', 'f', 'p', 'p · valore'], ...XP.map((x, j) => [num(x, 1), n[j], num(n[j] / 30, 3), num(PP[j], 2), num(PP[j] * x, 2)]), ['somma', '30', '1', '1', '10.30']];
        tabella({ x: 1.5, y: 13.3, cw: [2.4, 2.7, 2.6, 2.4, 2.9], rh: .8, righe: T, al: P(0), size: 20, vis: (r, c) => c < 3 ? 1 : c === 3 ? P(1) : P(3), col: (r, c) => c === 1 || c === 2 ? C.dato : c === 3 ? C.teoria : r === 6 && c === 4 ? C.stima : r === 0 ? C.muted : C.ink, evid: (r, c) => r === 6 && c === 4 ? C.stima : null });
        const g = grafico({ x: [10.03, 10.57], y: [0, .46], in: [1.7, 1.8, 13.2, 4.8] }).assi({ tx: XP, ty: [0, .2, .4], nx: 'periodo   [s]', al: P(0) });
        g.isto(XP, n.map(v => v / 30), .09, C.dato, { al: P(0) });
        XP.forEach((x, j) => rett(g.X(x - .045), g.Y(0), g.X(x + .045) - g.X(x - .045), g.Y(PP[j]) - g.Y(0), C.teoria, { al: P(1), pieno: .12, w: 2.8 }));
        testo('f (30 misure)', g.p(10.1, .3), C.dato, { ui: true, al: P(0), size: 20 }); testo('p (popolazione)', g.p(10.48, .34), C.teoria, { ui: true, al: P(1), size: 20 });
        g.vert(10.2733, C.dato, { al: P(0), y: .4, w: 2.6 }); testo('media 10.273', g.p(10.2733, .4), C.dato, { ui: true, al: P(0), align: 'right', dx: 4, dy: -12, size: 20 });
        g.vert(10.3, C.teoria, { al: P(3), y: .4, w: 2.6 }); testo('E[x] = 10.30', g.p(10.3, .4), C.teoria, { ui: true, al: P(3), align: 'left', dx: 2, dy: -12, size: 20 });
      }
    },

/* 7 */ {
      titolo: 'Speranza di una funzione',
      dur: { 3: 1.8 },
      html: String.raw`
<p data-s="0">Spesso non interessa \(x\), ma una sua funzione \(W(x)\). Se \(x_i\) esce con probabilità \(\teoria{p_i}\), anche \(W(x_i)\) esce con la <b>stessa</b> probabilità: \[\E[W(x)]=\sum_i\teoria{p_i}\,W(x_i)\]</p>
<p data-s="1">Per il dado e \(W(x)=x^2\) i valori si spostano, i pesi restano \(1/6\): \[\E[x^2]=\frac{1+4+9+16+25+36}{6}=\frac{91}{6}=15.17\]</p>
<div class="box att" data-s="2"><span class="tag">Attenzione</span>Non è il quadrato della speranza: \(\E[x]^2=3.5^2=12.25\). In generale \(\E[W(x)]\ne W(\E[x])\).</div>
<p data-s="3">Con una funzione <b>lineare</b> invece funziona. Per \(W=2x+3\): \[\E[2x+3]=2\cdot3.5+3=10\]</p>
<div class="box def" data-s="4"><span class="tag">Costanti e speranza</span>\[\E[a]=a,\qquad \E[ax]=a\,\E[x]\] \[\E[a+bx]=a+b\,\E[x]\]</div>
<div class="box spiega" data-s="5"><span class="tag">Perché</span>\[\sum_i p_i(a+bx_i)=a\underbrace{\sum_i p_i}_{1}+b\underbrace{\sum_i p_ix_i}_{\E[x]}\] Le costanti escono dalla somma, e le probabilità sommano a \(1\).</div>`,
      disegna(P) {
        const g = grafico({ x: [0, 7], y: [0, .25], in: [1.4, 9.3, 13.4, 2.9] }).assi({ tx: FACCE, ty: false, al: P(0) }), h = grafico({ x: [0, 38], y: [0, .25], in: [1.4, 2.2, 13.4, 3.6] });
        const k = P(3), W = x => mix(x * x, 2 * x + 3, k), a = P(1), EW = mix(91 / 6, 10, k);
        h.assi({ tx: [0, 5, 10, 15, 20, 25, 30, 35], ty: false, nx: k > .5 ? 'W = 2x + 3' : a > .5 ? 'W = x²' : 'W(x)', al: P(0) });
        FACCE.forEach(x => { seg(g.p(x, 0), g.p(x, 1 / 6), C.teoria, { al: P(0), w: 7 }); testo('1/6', g.p(x, 1 / 6), C.ink, { ui: true, al: P(0), dy: -14, size: 18 }); const q = h.p(W(x), 1 / 6); freccia([g.X(x), 8.45], [q[0], q[1] + .12], C.muted, { al: .6 * a, w: 1.6, punta: 9 }); { const u = mix(g.p(x, 0), h.p(W(x), 0), a); seg(u, [u[0], u[1] + mix(g.Y(1 / 6) - g.Y(0), q[1] - h.Y(0), a)], C.teoria, { al: clamp(a * 5), w: 7 }); } });
        testo('x', g.p(6.85, 0), C.ink, { al: P(0), dy: -16, size: 23 });
        g.vert(3.5, C.stima, { al: P(1), y: .21, w: 2.6 }); testo('E[x] = 3.5', g.p(3.5, .21), C.stima, { ui: true, al: P(1), dy: -14, size: 20 });
        h.vert(EW, C.stima, { al: a, y: .12, w: 3 }); testo('E[W] = ' + (k > .5 ? '10' : '15.17'), [h.X(EW), 1.02], C.stima, { ui: true, al: a, size: 21, dx: k > .5 ? 0 : 34 });
        h.vert(12.25, C.errore, { al: P(2) * (1 - k), y: .12, dash: [5, 5] }); testo('3.5² = 12.25', [h.X(12.25), 1.02], C.errore, { ui: true, al: P(2) * (1 - k), size: 20, dx: -50 });
      }
    },

/* 8 */ {
      titolo: 'La speranza di una somma',
      dur: { 3: 1.8 },
      html: String.raw`
<p data-s="0">Due dadi, \(\dato{x}\) e \(\due{y}\). Ogni casella è una coppia \((x_i,y_j)\) con la sua probabilità \(\teoria{P_{ij}}=1/36\); dentro c’è la somma \(x_i+y_j\). \[\E[x+y]=\sum_i\sum_j\teoria{P_{ij}}\,(x_i+y_j)\]</p>
<p data-s="1">Sommo le caselle di una <b>colonna</b>: ottengo la probabilità di \(\dato{x_i}\), qualunque sia \(y\). Cioè \(\sum_j\teoria{P_{ij}}=\dato{p_i}\). Per <b>riga</b>: \(\sum_i\teoria{P_{ij}}=\due{q_j}\).</p>
<p data-s="2">Allora la doppia somma si spezza in due: \[\E[x+y]=\sum_i \dato{p_ix_i}+\sum_j\due{q_jy_j}\] \[=\dato{\E[x]}+\due{\E[y]}=3.5+3.5=7\]</p>
<p data-s="3">E se i dadi fossero <b>legati</b>? Caso estremo: \(y=7-x\). Restano solo le caselle in diagonale, con probabilità \(1/6\). La somma è sempre \(7\), e la speranza è ancora \(3.5+3.5\).</p>
<div class="box def" data-s="4"><span class="tag">Linearità della speranza matematica</span>\[\E[ax+by]=a\,\E[x]+b\,\E[y]\] \[\E\Big[\sum_k a_kx_k\Big]=\sum_k a_k\,\E[x_k]\] Vale <b>sempre</b>, anche per variabili dipendenti.</div>
<div class="box att" data-s="5"><span class="tag">Attenzione al prodotto</span>\(\E[xy]=\E[x]\,\E[y]\) è garantito solo per variabili <b>indipendenti</b>. Con \(y=7-x\) viene \(\E[xy]=9.33\), non \(3.5\cdot3.5=12.25\).</div>`,
      disegna(P) {
        const l = 1.32, x0 = 2.6, y0 = 3.1, k = P(3), a = P(0);
        FACCE.forEach((x, i) => FACCE.forEach((y, j) => { const d = x + y === 7, o = mix(.2, d ? .75 : 0, k); rett(x0 + i * l + .04, y0 + j * l + .04, l - .08, l - .08, C.teoria, { al: a, pieno: o, r: .1, w: 1, bordo: k > .5 && d ? C.teoria : C.linea }); scritta(x + y, [x0 + (i + .5) * l, y0 + (j + .5) * l], C.ink, { ui: true, al: a * (d ? 1 : 1 - .8 * k), size: 21, alone: false }); }));
        FACCE.forEach((v, i) => { scritta(v, [x0 + (i + .5) * l, y0 - .38], C.dato, { ui: true, al: a, size: 21 }); scritta(v, [x0 - .38, y0 + (i + .5) * l], C.due, { ui: true, al: a, size: 21 });
          const Yt = y0 + 6 * l; rett(x0 + i * l + .04, Yt + .15, l - .08, .75, C.dato, { al: P(1), pieno: .3, r: .1, w: 1.2 }); scritta('1/6', [x0 + (i + .5) * l, Yt + .53], C.ink, { ui: true, al: P(1), size: 19, alone: false });
          const Xt = x0 + 6 * l; rett(Xt + .15, y0 + i * l + .04, 1.05, l - .08, C.due, { al: P(1), pieno: .3, r: .1, w: 1.2 }); scritta('1/6', [Xt + .68, y0 + (i + .5) * l], C.ink, { ui: true, al: P(1), size: 19, alone: false }); });
        testo('primo dado x', [x0 + 3 * l, y0 - 1.05], C.dato, { ui: true, al: a, size: 20 }); testo('y', [x0 - 1.15, y0 + 3 * l], C.due, { al: a, size: 26 });
        testo('somma per colonna: probabilità di x', [x0 + 3 * l, y0 + 6 * l + 1.3], C.dato, { ui: true, al: P(1), size: 19 }); ['somma', 'per riga:', 'probabilità', 'di y'].forEach((t, i) => testo(t, [13.55, y0 + (3.75 - .5 * i) * l], C.due, { ui: true, al: P(1), size: 19 }));
        rett(x0 + 2 * l, y0, l, 6 * l + .95, C.dato, { al: P(1) * (1 - P(2)), pieno: 0, w: 3.2, r: .1 });
        testo('E[x + y] = 7', [7, 1.1], C.stima, { ui: true, al: P(2), size: 26 });
        testo(k > .5 ? 'y = 7 − x: ogni casella accesa vale 1/6' : 'indipendenti: ogni casella vale 1/36', [7, 13.25], C.teoria, { ui: true, al: a, size: 20 });
      }
    },

/* 9 */ {
      titolo: 'L’errore casuale ha media zero',
      html: String.raw`
<p data-s="0">Prendo \(\teoria{\E[x]}\) come centro della popolazione. L’<b>errore casuale</b> di una misura è la sua distanza da quel centro: \(\errore{\epsilon=x-\E[x]}\).</p>
<p data-s="1">Per il pendolo gli errori possibili sono \(-0.2,\,-0.1,\,0,\,+0.1,\,+0.2\unit{s}\), con le stesse probabilità di prima.</p>
<p data-s="2">Peso ogni errore con la sua probabilità. I contributi a sinistra e a destra si <b>cancellano</b>: \[-0.020-0.025+0+0.025+0.020=0\]</p>
<div class="box def" data-s="3"><span class="tag">Vale per ogni distribuzione</span>\[\E\big[x-\E[x]\big]=\E[x]-\E[x]=0\] Uso la linearità, e il fatto che \(\E[x]\) è una costante: la speranza di una costante è lei stessa.</div>
<p data-s="4">E l’<b>errore sistematico</b>? È la distanza fra il centro della popolazione e il valore vero \(x^*\): \[\E[x]-x^*\] Se per esempio fosse \(x^*=10.2\unit{s}\), varrebbe \(+0.1\unit{s}\) in <b>tutte</b> le misure: mediare non lo toglie. Senza errore sistematico \(\E[x]=x^*\).</p>`,
      disegna(P) {
        const o = { x: [10.03, 10.57] }, g = grafico({ ...o, y: [0, .4], in: [1.7, 7.6, 13.2, 4.6] }).assi({ tx: XP, ty: [0, .1, .2, .3], nx: 'periodo   [s]', al: P(0) });
        g.isto(XP, PP, .09, C.teoria, { al: P(0) }); g.vert(EP, C.teoria, { al: P(0), y: .37, w: 2.6 }); testo('E[x] = 10.3', g.p(EP, .37), C.teoria, { ui: true, al: P(0), dy: -13, size: 21 });
        const h = grafico({ ...o, y: [-.03, .03], in: [1.7, 1.5, 13.2, 4.2] }), a = P(1);
        seg(h.p(10.03, 0), h.p(10.57, 0), C.muted, { al: .8 * P(0), w: 1.4 }); punto(h.p(EP, 0), C.teoria, { al: P(0) * (1 - P(2)), r: 6 });
        XP.forEach((x, j) => { const c = PP[j] * (x - EP), v = c * P(2); testo((x > EP + .01 ? '+' : '') + num(x - EP, 1), h.p(x, 0), C.errore, { ui: true, al: a, dy: j > 1 ? 16 : mix(16, -16, P(2)), size: 21 });
          if (Math.abs(v) > 1e-5) rett(h.X(x - .035), Math.min(h.Y(0), h.Y(v)), h.X(x + .035) - h.X(x - .035), Math.abs(h.Y(v) - h.Y(0)), C.errore, { pieno: .5, r: .05 });
          if (j !== 2) testo((c > 0 ? '+' : '') + num(c, 3), h.p(x, c), C.ink, { ui: true, al: P(2), dy: c > 0 ? -14 : 14, size: 20 }); });
        XP.forEach((x, j) => { if (j !== 2) { const y = j === 0 || j === 4 ? .016 : .008; freccia(h.p(EP, y), h.p(EP + (x - EP) * a, y), C.errore, { al: a * (1 - P(2)), w: 2.6 }); } }); seg(h.p(EP, 0), h.p(EP, .021), C.teoria, { al: P(0) * (1 - P(2)), w: 2.2 }); testo('errore casuale = distanza da E[x]', h.p(10.3, .021), C.errore, { ui: true, al: P(0) * (1 - P(2)), dy: -15, size: 20 }); testo('probabilità · errore', h.p(10.3, .021), C.muted, { ui: true, al: P(2), size: 19, dx: -40 }); testo('somma = 0', h.p(10.3, -.02), C.stima, { ui: true, al: P(2), size: 24, dx: 60 });
        g.vert(10.2, C.stima, { al: P(4), y: .345, dash: [7, 5], w: 2.6 }); testo('valore vero x* (esempio)', g.p(10.2, .345), C.stima, { ui: true, al: P(4), align: 'right', dx: 30, dy: -12, size: 19 });
        freccia(g.p(10.2, .323), g.p(10.3, .323), C.errore, { al: P(4), doppia: true, w: 2.6 }); 
      }
    },

/* 10 */ {
      titolo: 'Stima consistente: più dati, più vicino',
      dur: { 1: 5, 2: 3 },
      html: String.raw`
<p data-s="0">\(\E[x]\) è un numero della popolazione, che di solito non conosci. La media \(\dato{\bar x}\) è la sua <b>stima</b>. È una buona stima? Controllo due qualità. La prima: migliora aggiungendo dati?</p>
<p data-s="1">Lancio un dado e dopo ogni lancio ricalcolo la media. All’inizio sbanda, poi si stringe attorno a \(\teoria{3.5}\).</p>
<p data-s="2">Altre cinque serie di lanci partono da punti diversi e finiscono tutte lì.</p>
<div class="box def" data-s="3"><span class="tag">Stima asintoticamente consistente</span>Una stima è <b>asintoticamente consistente</b> se tende al valore esatto quando il campione tende a infinito. Per la media: \[\lim_{N\to\infty}\dato{\bar x}=\E[x]\]</div>
<p data-s="4">Per la media è vero per costruzione: \(\bar x=\sum_j \dato{f_j}x'_j\), ogni \(\dato{f_j}\) tende a \(\teoria{p_j}\), e \(\sum_j\teoria{p_j}x'_j\) è proprio la definizione di \(\E[x]\). Ogni buona stima deve avere questa proprietà.</p>`,
      disegna(P) {
        const g = grafico({ x: [0, 4], y: [1, 6], in: [1.6, 2, 13.3, 10] }).assi({ tx: [[0, '1'], [1, '10'], [2, '100'], [3, '1000'], [4, '10000']], ty: [1, 2, 3, 4, 5, 6], nx: 'numero di lanci N (ogni tacca vale 10 volte la precedente)', al: P(0) });
        for (let k = 1; k < 6; k++) spezzata(CORR[k].map(q => g.p(...q)), C.dato, { fino: P.lin(2), al: .5, w: 1.8 });
        spezzata(CORR[0].map(q => g.p(...q)), C.dato, { fino: P.lin(1), w: 3.2 });
        g.oriz(3.5, C.teoria, { al: P(0), w: 2.6, dash: [9, 6] }); testo('E[x] = 3.5', g.p(4, 3.5), C.teoria, { ui: true, al: P(0), align: 'right', dy: -20, size: 22 });
        testo('media dopo N lanci', g.p(.75, 5.5), C.dato, { ui: true, al: P(1), size: 21 });
        const i = Math.round(P.lin(1) * (CORR[0].length - 1)); punto(g.p(...CORR[0][i]), C.dato, { al: P(0), r: 7 });
        didascalia(`N = ${Math.round(10 ** CORR[0][i][0])}    media = ${num(CORR[0][i][1], 3)}`, P(0));
      }
    },

/* 11 */ {
      titolo: 'Stima indistorta: né alta né bassa',
      dur: { 2: 5 }, stato: () => ({ k: 0 }),
      html: String.raw`
<p data-s="0">Seconda qualità. Con \(N\) <b>fissato</b>, la media sbaglia sempre dalla stessa parte? Riparto dalla popolazione del pendolo.</p>
<p data-s="1">Estraggo un campione di \(\dato{10}\) misure e ne faccio la media \(\stima{\bar x}\). La segno in basso.</p>
<p data-s="2">Ripeto mille volte. Le medie cadono un po’ sopra e un po’ sotto, ma si ammucchiano attorno a \(\teoria{\E[x]=10.30}\).</p>
<div class="bottoni" data-s="2"><button class="btn sm" data-az="nuovo">Altri 1000 campioni</button></div>
<div class="uscita" data-s="2">Media delle 1000 medie: <span data-out="mm"></span> s</div>
<div class="box def" data-s="3"><span class="tag">Stima indistorta</span>La media non è mediamente in eccesso né in difetto: \[\E[\stima{\bar x}]=\teoria{\E[x]}\]</div>
<div class="box spiega" data-s="4"><span class="tag">Perché</span>Per linearità: \[\E[\bar x]=\E\Big[\sum_{i=1}^{N}\frac{x_i}{N}\Big]=\sum_{i=1}^{N}\frac{\E[x_i]}{N}\] \[=\frac{N\,\E[x]}{N}=\E[x]\]</div>
<p data-s="5">Ho usato \(\E[x_i]=\E[x]\). Che cosa vuol dire \(\E[x_i]\)? Prendi tantissimi campioni e media, per esempio, tutte le <b>terze</b> misure: percorri comunque l’intera popolazione. Sembra ovvio, ma vedrai che <b>non tutte</b> le stime sono indistorte.</p>`,
      azioni: { nuovo: st => { st.k = (st.k + 1) % 4; } }, uscite: st => ({ mm: num(media(MEDIE[st.k]), 4) }),
      disegna(P, st) {
        const o = { x: [10.03, 10.57] }, g = grafico({ ...o, y: [0, .34], in: [1.4, 8.9, 13.4, 3.5] }).assi({ tx: XP, ty: false, al: P(0) }), k = Math.max(1, Math.round(1000 ** P.lin(2)));
        g.isto(XP, PP, .09, C.teoria, { al: P(0) }); testo('popolazione: le singole misure', [14.8, 13], C.teoria, { ui: true, al: P(0), align: 'right', size: 20 });
        const c = GRUPPI[st.k][k - 1], alt = {}, p1 = P(1); c.forEach(x => { const n = alt[x] = (alt[x] || 0) + 1, tot = c.filter(z => z === x).length; punto([g.X(x) + (n - 1 - (tot - 1) / 2) * .3, mix(9.6, 7.75, p1)], C.dato, { al: p1, r: 5.5 }); });
        testo('un campione di 10', [1.4, 7.2], C.dato, { ui: true, al: p1, align: 'left', size: 19 });
        const M0 = MEDIE[st.k].slice(0, k), v = {}; M0.forEach(m => { const q = Math.round(m * 100); v[q] = (v[q] || 0) + 1; }); const q = Object.keys(v).map(Number), mx = Math.max(4, ...q.map(i => v[i]));
        const h = grafico({ ...o, y: [0, mx * 1.12], in: [1.4, 1.9, 13.4, 4.7] }).assi({ tx: XP, ty: false, nx: 'periodo   [s]', al: P(0) });
        h.isto(q.map(i => i / 100), q.map(i => v[i]), .01, C.stima, { al: p1 });
        freccia([g.X(M0[k - 1]), 7.35], [g.X(M0[k - 1]), h.Y(v[Math.round(M0[k - 1] * 100)]) + .12], C.stima, { al: p1 * (1 - P(2)), w: 2 });
        seg(h.p(EP, 0), [h.X(EP), 7.2], C.teoria, { al: P(2), w: 2.2, dash: [7, 6] }); seg(g.p(EP, 0), g.p(EP, .33), C.teoria, { al: P(2), w: 2.2, dash: [7, 6] }); testo('E[x] = 10.30', g.p(EP, .33), C.teoria, { ui: true, al: P(2), dy: -12, size: 19 });
        testo('medie dei campioni', [14.8, 5.9], C.stima, { ui: true, al: p1, align: 'right', size: 20 }); testo(k === 1 ? '1 campione' : k + ' campioni', [14.8, 5.2], C.stima, { ui: true, al: p1, align: 'right', size: 20 });
      }
    },

/* 12 */ {
      titolo: 'Quale numero per la dispersione?',
      dur: { 1: 3 },
      html: String.raw`
<p data-s="0">Il centro c’è. Ora voglio un numero che dica <b>quanto sono sparse</b> le misure: l’incertezza casuale. Primo tentativo: la media degli errori. Nel dado \(-2.5,-1.5,\dots,+2.5\) si cancellano: fa sempre \(\errore{0}\). Inutile.</p>
<p data-s="1"><b>L’errore massimo</b>, \((\max-\min)/2\)? Se la popolazione ha valori rari ma lontani, più misuri e più ne trovi: il numero <b>continua a crescere</b> (grafico in basso). Alla fine coincide con l’intervallo dello strumento, e non dice nulla.</p>
<p data-s="2"><b>Il valore assoluto</b>, \(\E\big[|x-\E[x]|\big]\)? Ribalto gli errori negativi: per il dado la media è \(1.5\). Come idea funziona, ma \(|x|\) non ha proprietà analitiche utili: niente regole semplici per somme e prodotti.</p>
<p data-s="3"><b>I quadrati.</b> Sono tutti positivi, quindi niente cancellazioni, e un quadrato si sviluppa con l’algebra. La loro radice, in basso, resta <b>stabile</b> quando i dati aumentano.</p>
<div class="box ricorda" data-s="4"><span class="tag">La scelta</span>Quadrato di ogni errore, media dei quadrati, radice. Tutto il resto dell’episodio viene da qui.</div>`,
      disegna(P) {
        const g = grafico({ x: [.4, 6.6], y: [-3, 7], in: [1.6, mix(2.2, 6.9, P(1)), 13.2, mix(10, 5.9, P(1))] }), a = P(0), p2 = P(2), p3 = P(3);
        [-2, 0, 2, 4, 6].forEach(v => { seg(g.p(.4, v), g.p(6.6, v), C.muted, { al: (v ? .16 : .8) * a, w: v ? 1 : 1.4 }); scritta(num(v, 0), [1.4, g.Y(v)], C.muted, { ui: true, al: a, size: 17, align: 'right' }); });
        FACCE.forEach(x => { const d = x - ED, v = d < 0 ? mix(d, -d, p2) : d, z = mix(v, d * d, p3), col = p3 > .5 ? C.stima : C.errore; if (Math.abs(z) > .01) rett(g.X(x - .3), Math.min(g.Y(0), g.Y(z)), g.X(x + .3) - g.X(x - .3), Math.abs(g.Y(z) - g.Y(0)), col, { al: a, pieno: .5, r: .05 });
          testo(p3 > .5 ? num(d * d, 2) : num(p2 > .5 ? Math.abs(d) : d, 1), g.p(x, z), C.ink, { ui: true, al: a, dy: z < 0 ? 14 : Math.abs(d) === 1.5 && p2 > .5 ? (p3 > .5 ? 24 : 18) : -14, size: 20 }); testo('faccia ' + x, g.p(x, 0), C.muted, { ui: true, al: a, dy: d < 0 && p2 < .5 ? -14 : 14, size: 17 }); });
        const md = mix(mix(0, 1.5, p2), VD, p3); g.oriz(md, C.ink, { al: a, dash: [7, 6], w: 2 });
        testo(p3 > .5 ? 'media dei quadrati: 2.92' : p2 > .5 ? 'media dei valori assoluti: 1.5' : 'media degli errori: 0', [8.2, 12.95], C.ink, { ui: true, al: a, size: 22 });
        const h = grafico({ x: [1, 4.31], y: [0, 4.6], in: [1.8, 1.8, 12.9, 3.9] }).assi({ tx: [[1, '10'], [2, '100'], [3, '1000'], [4, '10000']], ty: [0, 2, 4], nx: 'numero di misure (simulate)', al: P(1) });
        spezzata(CODE[0].map(q => h.p(...q)), C.errore, { fino: P.lin(1), w: 3 }); testo('(max − min)/2', h.p(3.3, 4), C.errore, { ui: true, al: P(1), size: 20, dx: -110, dy: -4 });
        spezzata(CODE[1].map(q => h.p(...q)), C.stima, { fino: P(3), w: 3 }); testo('radice della media dei quadrati', h.p(3.2, 1), C.stima, { ui: true, al: p3, size: 20, dy: 16 });
      }
    },

/* 13 */ {
      titolo: 'Varianza e deviazione standard',
      html: String.raw`
<p data-s="0">Ecco i sei errori del dado, come distanze da \(\teoria{\E[x]=3.5}\).</p>
<p data-s="1">Su ogni distanza costruisco un <b>quadrato</b>: l’area è l’errore al quadrato.</p>
<div class="box def" data-s="2"><span class="tag">Varianza</span>L’area <b>media</b>, pesata con le probabilità: \[\teoria{\sigma^2}=\var(x)=\E\big[(x-\E[x])^2\big]\] \[=\sum_i p_i\,(x_i-\E[x])^2\] Per il dado: \(17.5/6=2.917\).</div>
<div class="box def" data-s="3"><span class="tag">Deviazione standard</span>Il <b>lato</b> del quadrato medio: \[\teoria{\sigma}=\sqrt{\var(x)}\] Per il dado \(\sigma=\sqrt{2.917}=1.708\), cioè \(x\approx3.5\pm1.7\).</div>
<p data-s="4"><b>Le unità.</b> Se \(x\) è in metri, \(\sigma^2\) è in \(\mathrm{m^2}\) e \(\sigma\) in \(\mathrm{m}\). Per questo l’<b>incertezza</b> che scrivi dopo il \(\pm\) è \(\sigma\), non la varianza.</p>
<div class="box spiega" data-s="5"><span class="tag">In parole semplici</span>Se \(\E[x]\) è il baricentro, la varianza è il momento d’inerzia attorno al baricentro: dice quanto la probabilità sta lontana dal centro. Le facce \(1\) e \(6\) contano da sole \(12.5\) dei \(17.5\) totali.</div>`,
      disegna(P) {
        const X = x => 2.1 * x + .65, a = P(0), c = X(ED), y0 = mix(6, 8.6, P(1));
        seg([1.4, y0], [14.6, y0], C.muted, { al: a, w: 1.5 }); FACCE.forEach(x => { punto([X(x), y0], C.dato, { al: a, r: 7 }); scritta(x, [X(x), y0 - .5], C.dato, { ui: true, al: a, size: 22 }); });
        seg([c, y0 - .25], [c, y0 + 4], C.teoria, { al: a, w: 2.4, dash: [7, 5] }); testo('3.5', [c, y0 + 4], C.teoria, { ui: true, al: a, dy: -14, size: 22 });
        FACCE.forEach(x => { const d = x - ED, y = y0 + .75 + (Math.abs(d) - .5) * 1.25; freccia([c, y], [X(x), y], C.errore, { al: a, w: 2.4 }); testo(num(d, 1), [mix(c, X(x), Math.abs(d) < 1 ? .5 : .55), y], C.errore, { ui: true, al: a, dy: -13, size: 19 }); });
        rett(X(ED - SD), y0 - .13, X(ED + SD) - X(ED - SD), .26, C.stima, { al: P(3), pieno: .55, r: .1 }); testo('3.5 ± 1.7', [c, y0 - .5], C.stima, { ui: true, al: P(3), dy: 0, size: 21 });
        const k = 1.12; let x0 = .6; const b = 2.9;
        FACCE.forEach(x => { const d = Math.abs(x - ED), l = d * k, q = P(1); rett(x0, b, l, Math.max(.01, l * q), C.errore, { al: q, pieno: .4 }); testo(num(d * d, 2), [x0 + l / 2, b + l / 2], C.ink, { ui: true, al: q, size: 20, dy: d < 1 ? -26 : 0 }); scritta(x, [x0 + l / 2, b - .42], C.dato, { ui: true, al: q, size: 20 }); x0 += l + (d < 1 ? .5 : .32); });
        testo('quadrato dell’errore, faccia per faccia', [6.3, b - 1.25], C.muted, { ui: true, al: P(1), size: 18 });
        const l = SD * k; rett(13.2, b, l, l, C.stima, { al: P(2), pieno: .5, w: 2.4 }); testo('2.92', [13.2 + l / 2, b + l / 2], C.ink, { ui: true, al: P(2), size: 22 }); testo('area media', [13.2 + l / 2, b + l], C.stima, { ui: true, al: P(2), dy: -14, size: 19 });
        testo('lato σ = 1.71', [13.2 + l / 2 - .1, b - .42], C.stima, { ui: true, al: P(3), size: 19 });
      }
    },

/* 14 */ {
      titolo: 'La formula comoda: E[x²] − E[x]²',
      html: String.raw`
<p data-s="0">Calcolare tutti gli scarti è noioso. Sviluppo il quadrato, ricordando che \(\E[x]\) è un numero: \[(x-\E[x])^2=x^2-2x\,\E[x]+\E[x]^2\] Con le aree, per la faccia \(6\): dal quadrato \(x^2\) tolgo due strisce \(6\cdot3.5\). L’angolo in comune è stato tolto due volte, quindi lo rimetto una volta.</p>
<p data-s="1">Prendo la speranza, un termine alla volta. \(2\,\E[x]\) è una costante ed esce: \[\E[x^2]-2\,\E[x]\,\E[x]+\E[x]^2\] Per il dado: \(15.167-24.5+12.25\).</p>
<div class="box def" data-s="2"><span class="tag">Calcolo alternativo della varianza</span>I due termini con \(\E[x]^2\) si sommano in \(-\E[x]^2\): \[\var(x)=\E[x^2]-\E[x]^2\] “Speranza del quadrato meno quadrato della speranza.”</div>
<p data-s="3"><b>Esercizio svolto, il dado.</b> Bastano due somme: \[\sigma^2=\frac{91}{6}-\Big(\frac{21}{6}\Big)^2=15.167-12.25=2.917\] Lo stesso valore dei quadrati, e \(\sigma=1.708\).</p>
<div class="box att" data-s="4"><span class="tag">Errori tipici</span>Se ti viene <b>negativa</b> hai scambiato i due termini: la varianza è una media di quadrati, non può esserlo. E tieni le cifre: è una differenza fra numeri vicini. Nel pendolo \(106.103-106.090=0.013\): arrotondando a \(106.1\) perdi tutto.</div>`,
      disegna(P) {
        const g = grafico({ x: [-11, 17], y: [0, 4], in: [1, 1.7, 14, 5.4] }).assi({ tx: [-10, -5, 0, 5, 10, 15], ty: false, al: P(1) }), p2 = P(2), b = (u, v, y, col, al, t) => { rett(Math.min(g.X(u), g.X(v)), g.Y(y), Math.abs(g.X(v) - g.X(u)), .95, col, { al, pieno: .5, r: .08 }); testo(t, [(g.X(u) + g.X(v)) / 2, g.Y(y) + .48], C.ink, { ui: true, al, size: 21 }); };
        const E2 = 91 / 6, m = E2 - 24.5; g.vert(0, C.muted, { al: P(1) * .7, w: 1.4 });
        b(0, mix(.01, E2, P(1)), 3, C.dato, P(1), 'E[x²] = 15.167'); b(E2, mix(m, E2 - 12.25, p2), 2, C.errore, P(1), p2 > .5 ? '−12.25' : '−2 E[x]² = −24.5');
        b(m, E2 - 12.25, 1, C.teoria, P(1) * (1 - p2), '+12.25'); b(0, E2 - 12.25, .75, C.stima, p2, ''); testo('varianza 2.917', g.p(E2 - 12.25, .75), C.stima, { ui: true, al: p2, align: 'left', dx: 12, dy: -23, size: 22 });
        const q = P(0) * (1 - P(3)), q0 = P(0) * (1 - P(1)); formula(String.raw`\var(x)=\E\big[(x-\E[x])^2\big]`, [8, 12.3], { al: q, size: 27 }); formula(String.raw`=\E\big[x^2-2x\,\E[x]+\E[x]^2\big]`, [8, 10.9], { al: q, size: 27 }); formula(String.raw`=\E[x^2]-2\,\E[x]^2+\E[x]^2`, [8, 9.6], { al: Math.min(q, P(1)), size: 27 }); formula(String.raw`=\E[x^2]-\E[x]^2`, [8, 8.35], { al: Math.min(q, p2), size: 27, col: C.stima });
        /* passo 0: lo stesso sviluppo con le aree, per la faccia 6 (x = 6, E = 3.5, scarto 2.5) */
        if (q0 > .004) { const l = 1.12, X0 = 2.2, Y0 = 1.5, L = 6 * l, e = ED * l, m2 = L - e; rett(X0, Y0, L, L, C.dato, { al: q0, pieno: .08, w: 2.4 }); rett(X0, Y0, e, L, C.errore, { al: q0, pieno: .2, w: 1.4 }); rett(X0, Y0, L, e, C.errore, { al: q0, pieno: .2, w: 1.4 }); rett(X0 + e, Y0 + e, m2, m2, C.stima, { al: q0, pieno: .5, w: 2.4 });
          testo('6.25', [X0 + e + m2 / 2, Y0 + e + m2 / 2], C.ink, { ui: true, al: q0, size: 24 }); testo('12.25', [X0 + e / 2, Y0 + e / 2 - .2], C.ink, { ui: true, al: q0, size: 21 }); testo('tolto due volte', [X0 + e / 2, Y0 + e / 2 + .45], C.muted, { ui: true, al: q0, size: 17 });
          testo('3.5', [X0 + e / 2, Y0 - .4], C.teoria, { ui: true, al: q0, size: 20 }); testo('2.5', [X0 + e + m2 / 2, Y0 - .4], C.stima, { ui: true, al: q0, size: 20 }); testo('x = 6', [X0 - .75, Y0 + L / 2], C.dato, { ui: true, al: q0, size: 20 });
          [['x²', '36', C.dato], ['− 2 · 6 · 3.5', '−42', C.errore], ['+ 3.5²', '+12.25', C.teoria], ['quadrato verde', '6.25', C.stima]].forEach(([t, v, c], i) => { testo(t, [10, 6.7 - 1.15 * i], c, { ui: true, al: q0, align: 'left', size: 20 }); testo(v, [15.2, 6.7 - 1.15 * i], C.ink, { ui: true, al: q0, align: 'right', size: 21 }); }); seg([10, 3.85], [15.2, 3.85], C.muted, { al: q0, w: 1.5 }); }
        const T = [['', '', '', '', '', '', '', 'somma', 'diviso 6'], ['x', ...FACCE, 21, '3.5'], ['x²', ...FACCE.map(x => x * x), 91, '15.167']];
        formula(String.raw`\sigma^2=15.167-3.5^2=2.917`, [8, 8.6], { al: P(3), size: 26, col: C.stima });
        tabella({ x: .7, y: 13, cw: [1.6, 1.35, 1.35, 1.35, 1.8, 1.6, 1.35, 1.9, 2.2], rh: 1.05, righe: T, al: P(3), size: 20, col: (r, c) => r === 0 ? C.muted : c === 8 ? (r === 1 ? C.teoria : C.dato) : C.ink });
      }
    },

/* 15 */ {
      titolo: 'Spostare e allargare: var(a + bx)',
      stato: () => ({ a: 2, b: 2 }),
      html: String.raw`
<p data-s="0">Trasformo il punteggio del dado in \(\stima{u=a+bx}\). Muovi i cursori: che cosa succede al centro e alla larghezza?</p>
<div class="cursori" data-s="0"><label><span>sposto di \(a\)</span> <input type="range" data-st="a" min="-4" max="4" step="0.5"><output data-out="a"></output></label>
<label><span>moltiplico per \(b\)</span> <input type="range" data-st="b" min="-2" max="2" step="0.5"><output data-out="b"></output></label></div>
<div class="uscita" data-s="0"><span data-tex="m"></span><br><span data-tex="v"></span><br><span data-tex="s"></span></div>
<p data-s="1"><b>\(a\) sposta e basta.</b> Tutti i valori si muovono insieme, le distanze dal centro restano uguali: \(\var(a+x)=\var(x)\).</p>
<p data-s="2"><b>\(b\) allarga.</b> Ogni distanza dal centro si moltiplica per \(b\), quindi ogni quadrato per \(b^2\). Prova \(b=-2\): larga come con \(+2\).</p>
<div class="box def" data-s="3"><span class="tag">Varianza e costanti</span>\[\var(a+bx)=b^2\,\var(x)\] \[\sigma(a+bx)=|b|\,\sigma(x)\]</div>
<div class="box spiega" data-s="4"><span class="tag">Perché</span>\(\E[a+bx]=a+b\,\E[x]\), quindi nello scarto \(a\) sparisce: \[\E\big[(bx-b\,\E[x])^2\big]=b^2\,\E\big[(x-\E[x])^2\big]\]</div>
<p data-s="5">Metti \(b=0\): resta una costante, e \(\var(a)=0\). Inoltre \(\var(x)=\var(\errore{\epsilon})\): la misura e il suo errore casuale hanno la stessa varianza, perché differiscono solo per la costante \(\E[x]\).</p>`,
      uscite: st => ({ a: num(st.a, 1), b: num(st.b, 1), m: String.raw`\E[u]=${st.a}+(${st.b})\cdot3.5=${+(st.a + st.b * 3.5).toFixed(2)}`, v: String.raw`\var(u)=(${st.b})^2\cdot2.917=${(st.b ** 2 * VD).toFixed(2)}`, s: String.raw`\sigma(u)=${(Math.abs(st.b) * SD).toFixed(2)}` }),
      disegna(P, st) {
        const o = { x: [-17, 17], y: [0, .24] }, g = grafico({ ...o, in: [1, 8.3, 14, 3.5] }).assi({ tx: [-15, -10, -5, 0, 5, 10, 15], ty: false, nx: 'x', al: P(0) }), h = grafico({ ...o, in: [1, 2, 14, 3.7] }).assi({ tx: [-15, -10, -5, 0, 5, 10, 15], ty: false, nx: 'u = a + b x', al: P(0) });
        const al = P(0), U = x => st.a + st.b * x, m = U(ED), s = Math.abs(st.b) * SD;
        FACCE.forEach(x => { seg(g.p(x, 0), g.p(x, 1 / 6), C.dato, { al, w: 7 }); seg(h.p(U(x), 0), h.p(U(x), 1 / 6), C.stima, { al, w: 7 }); seg(g.p(x, -.075), h.p(U(x), .175), C.muted, { al: .3 * al, w: 1.4 }); });
        g.vert(ED, C.teoria, { al, y: .2, w: 2.4 }); testo('E[x] = 3.5', g.p(ED, .2), C.teoria, { ui: true, al, dy: -13, size: 20 }); freccia(g.p(ED, .187), g.p(ED + SD, .187), C.ink, { al, w: 2.2 }); testo('σ = 1.71', g.p(ED + SD, .187), C.ink, { ui: true, al, align: 'left', dx: 8, size: 19 });
        h.vert(m, C.teoria, { al, y: .215, w: 2.4 }); testo('E[u] = ' + num(m, 2), [h.X(m), .62], C.teoria, { ui: true, al, size: 21 });
        if (s > .1) freccia(h.p(m, .2), h.p(m + s, .2), C.ink, { al, w: 2.2 }); testo('σ = ' + num(s, 2), h.p(m + s, .2), C.ink, { ui: true, al, align: 'left', dx: 8, size: 19 });
        didascalia(st.b === 0 ? 'b = 0: un solo valore, varianza zero' : 'ogni barra ha probabilità 1/6', al);
      }
    },

/* 16 */ {
      titolo: 'Il teorema delle varianze',
      stato: () => ({ sx: 3, sy: 2 }),
      html: String.raw`
<p data-s="0">Sommo due grandezze casuali \(\dato{x}\) e \(\due{y}\), indipendenti. Quanto è incerta la somma? Non \(\sigma_x+\sigma_y\): capita di rado che i due errori siano grandi insieme e nello stesso verso. <b>Si sommano i quadrati</b>, come in Pitagora.</p>
<div class="uscita" data-s="0"><span data-tex="q"></span><br><span data-tex="r"></span></div>
<p data-s="0">Trascina i vertici per cambiare \(\sigma_x\) e \(\sigma_y\).</p>
<div class="box spiega" data-s="1"><span class="tag">Dimostrazione, 1: lo scarto</span>Per linearità lo scarto di \(ax+by\) è la somma degli scarti. Li chiamo \(\errore{\epsilon_x}=x-\E[x]\) e \(\errore{\epsilon_y}=y-\E[y]\): \[\var(ax+by)=\E\big[(a\errore{\epsilon_x}+b\errore{\epsilon_y})^2\big]\]</div>
<div class="box spiega" data-s="2"><span class="tag">Dimostrazione, 2: il quadrato</span>\[a^2\E[\errore{\epsilon_x^2}]+b^2\E[\errore{\epsilon_y^2}]+2ab\,\E[\errore{\epsilon_x\epsilon_y}]\] I primi due sono le varianze. Il terzo è nuovo.</div>
<div class="box def" data-s="3"><span class="tag">Teorema delle varianze</span>\[\var(ax+by)=a^2\var(x)+b^2\var(y)\] \[\qquad+\;2ab\,\cov(x,y)\] con la <b>covarianza</b> \(\cov(x,y)=\E\big[\errore{\epsilon_x}\errore{\epsilon_y}\big]\).</div>
<p data-s="4">Se \(x\) e \(y\) sono <b>indipendenti</b> la covarianza è \(0\): la speranza del prodotto si spezza, \(\E[\errore{\epsilon_x}]\cdot\E[\errore{\epsilon_y}]=0\cdot0\). Restano solo i quadrati.</p>
<p data-s="5">Se sono <b>legate</b>, il quadrato grande può essere più grande (\(\cov>0\)) o più piccolo (\(\cov<0\)) di quello di Pitagora: i bordi tratteggiati. Ne parla l’episodio 5.</p>`,
      uscite: st => ({ q: String.raw`\stima{\sigma_{x+y}^2}=\dato{${st.sx.toFixed(1)}^2}+\due{${st.sy.toFixed(1)}^2}=\stima{${(st.sx ** 2 + st.sy ** 2).toFixed(2)}}`, r: String.raw`\stima{\sigma_{x+y}=${Math.hypot(st.sx, st.sy).toFixed(2)}}\;<\;${st.sx.toFixed(1)}+${st.sy.toFixed(1)}` }),
      maniglie: (P, st) => [{ p: [6.3 + st.sx, 4.9], col: C.dato, muovi: w => { st.sx = clamp(Math.round((w[0] - 6.3) * 10) / 10, 1.3, 3.8); } }, { p: [6.3, 4.9 + st.sy], col: C.due, muovi: w => { st.sy = clamp(Math.round((w[1] - 4.9) * 10) / 10, 1.3, 3.8); } }],
      disegna(P, st) {
        const a = st.sx, b = st.sy, O = [6.3, 4.9], al = P(0), p = (x, y) => [O[0] + x, O[1] + y], h = Math.hypot(a, b), n = [b / h, a / h];
        poligono([p(0, 0), p(a, 0), p(a, -a), p(0, -a)], C.dato, { al, pieno: .35, w: 2 }); poligono([p(0, 0), p(0, b), p(-b, b), p(-b, 0)], C.due, { al, pieno: .35, w: 2 });
        const Q = (l, col, o) => poligono([p(a, 0), p(a + n[0] * l, n[1] * l), p(n[0] * l, b + n[1] * l), p(0, b)], col, o); Q(h, C.stima, { al, pieno: .32, w: 2.4 });
        for (const f of [1.18, .82]) { const v = [p(a, 0), p(a + n[0] * h * f, n[1] * h * f), p(n[0] * h * f, b + n[1] * h * f), p(0, b)]; spezzata(v, C.teoria, { al: P(5), w: 2.4, dash: [7, 6] }); }
        const due = (q, t, v, l) => { if (l > 1.6) testo(t, q, C.ink, { ui: true, al, size: 19, dy: -12 }); testo(num(v, 2), q, C.ink, { ui: true, al, size: l < 1.2 ? 16 : 22, dy: l > 1.6 ? 13 : 0 }); };
        due(p(a / 2, -a / 2), 'var(x)', a * a, a); due(p(-b / 2, b / 2), 'var(y)', b * b, b); due(p((a + n[0] * h * .8) / 2, (b + n[1] * h * .8) / 2), h > 2.6 ? 'var(x + y)' : 'somma', a * a + b * b, h);
        testo('area grande = somma delle altre due', [8, 13.3], C.stima, { ui: true, al: al * (1 - P(5)), size: 20 }); testo('cov > 0', p(a / 2 + n[0] * h * 1.18, b / 2 + n[1] * h * 1.18), C.teoria, { al: P(5), ui: true, size: 20, dx: 34, dy: -14 }); testo('cov < 0', p(a / 2 + n[0] * h * .82, b / 2 + n[1] * h * .82), C.teoria, { al: P(5), ui: true, size: 20, dx: -30, dy: 16 });
        formula(String.raw`\sigma_x`, p(a * .4, .42), { al, size: 22, col: C.dato }); formula(String.raw`\sigma_y`, p(.36, b * .5), { al, size: 22, col: C.due });
      }
    },

/* 17 */ {
      titolo: 'Somma, differenza, doppio',
      html: String.raw`
<p data-s="0">In alto un dado solo: varianza \(2.917\). Sotto, la <b>somma</b> di due dadi indipendenti: \[\var(x+y)=2.917+2.917=5.83\] \[\sigma=\sqrt{5.83}=2.42\]</p>
<p data-s="1">Per la <b>differenza</b> \(b=-1\), ma nel teorema entra \(b^2=1\): \[\var(x-y)=\var(x)+\var(y)=5.83\] Il centro va da \(7\) a \(0\), la larghezza è <b>identica</b>.</p>
<div class="box att" data-s="2"><span class="tag">Errore tipico</span>Le varianze non si sottraggono <b>mai</b>. Anche in una differenza le incertezze si accumulano: pesare un recipiente pieno e poi vuoto dà un risultato più incerto di ciascuna pesata.</div>
<p data-s="3">Il <b>doppio</b> di un dado (in alto) è un’altra cosa: \(\var(2x)=4\cdot2.917=11.67\) e \(\sigma=3.42\). È più largo di \(x+y\), a parità di centro: con due dadi diversi gli errori si compensano un po’, con lo stesso dado no.</p>
<div class="box spiega" data-s="4"><span class="tag">Torna con il teorema?</span>Sì. \(2x=x+x\) è la somma di due variabili legatissime, e \(\cov(x,x)=\E[\epsilon_x\epsilon_x]=\var(x)\): \[\var(x)+\var(x)+2\,\var(x)=4\,\var(x)\]</div>
<div class="box ricorda" data-s="5"><span class="tag">Casi particolari (indipendenti)</span>\[\var(x\pm y)=\var(x)+\var(y)\] \[\sigma_{x\pm y}=\sqrt{\sigma_x^2+\sigma_y^2}\]</div>`,
      disegna(P) {
        const k3 = P(3), D = [[k3 > .5 ? '2x' : 'x', mix(3.5, 7, k3), SD * (1 + k3), C.dato, null, P(0), k3 > .5 ? 'doppio' : 'un dado'], ['x + y', 7, Math.sqrt(2 * VD), C.stima, s => { const k = 6 - Math.abs(s - 7); return k > 0 ? k / 36 : 0; }, P(0), 'somma'], ['x − y', 0, Math.sqrt(2 * VD), C.due, s => { const k = 6 - Math.abs(s); return k > 0 ? k / 36 : 0; }, P(1), 'differenza']];
        D.forEach(([t, m, s, col, f, al, nome], i) => {
          const g = grafico({ x: [-6.5, 14.5], y: [0, .235], in: [.9, 9.8 - 4.05 * i, 14.2, 2.95] }).assi({ tx: [-5, 0, 5, 10], ty: false, al }), xs = f ? [] : FACCE.map(x => x * (1 + k3)); if (f) for (let v = -5; v <= 12; v++) if (f(v) > 0) xs.push(v);
          g.isto(xs, xs.map(f || (() => 1 / 6)), 1, col, { al }); g.vert(m, C.teoria, { al, y: .215, w: 2.4 }); freccia(g.p(m, .197), g.p(m + s, .197), C.ink, { al, w: 2.4 }); testo('σ = ' + num(s, 2), g.p(m + s, .197), C.ink, { ui: true, al, align: 'left', dx: 8, size: 20 });
          testo(nome + '  ' + t, i === 2 ? g.p(11.6, .1) : g.p(-3.2, .1), col, { ui: true, al, size: 23 }); testo('centro ' + num(m, m % 1 ? 1 : 0), g.p(m, .215), C.teoria, { ui: true, al, align: 'right', dx: -8, dy: 4, size: 18 });
        });
      }
    },

/* 18 */ {
      titolo: 'La varianza della media, a passi',
      html: String.raw`
<p data-s="0">Con \(N\) variabili \(v_1,\dots,v_N\) e \(u=\sum_i a_iv_i\) il quadrato produce <b>tutte le coppie</b>. Le metto in una tabella \(N\times N\): \[\var(u)=\sum_{i=1}^{N}\sum_{j=1}^{N}a_ia_j\,\cov(v_i,v_j)\] Qui \(N=8\).</p>
<p data-s="1">Sulla <b>diagonale</b> \(\cov(v_i,v_i)=\var(v_i)\). Fuori, le covarianze: \(\cov(v_i,v_j)=\cov(v_j,v_i)\), quindi ogni coppia compare <b>due volte</b>: \[\sum_i a_i^2\,\var(v_i)+2\sum_{i&lt;j}a_ia_j\cov(v_i,v_j)\]</p>
<p data-s="2">Applico tutto alla <b>media</b>, \(\bar x=\sum_i x_i/N\): ogni \(a_i\) vale \(1/N\), ogni casella pesa \(1/N^2\). E ogni misura viene dalla stessa popolazione: \(\var(x_i)=\teoria{\sigma_x^2}\).</p>
<p data-s="3">Se le misure sono <b>indipendenti</b> tutte le covarianze sono zero. Le caselle fuori diagonale si spengono.</p>
<div class="box def" data-s="4"><span class="tag">Incertezza della media</span>Restano \(N\) caselle da \(\teoria{\sigma_x^2}/N^2\): \[\var(\bar x)=N\cdot\frac{\teoria{\sigma_x^2}}{N^2}=\frac{\teoria{\sigma_x^2}}{N}\] \[\stima{\sigma_{\bar x}}=\frac{\teoria{\sigma_x}}{\sqrt N}\]</div>
<div class="box spiega" data-s="5"><span class="tag">In parole semplici</span>Un singolo dato balla di \(\sigma_x\). Mediando \(N\) dati indipendenti gli errori positivi e negativi si compensano in parte, e il ballo si riduce di \(\sqrt N\).</div>`,
      disegna(P) {
        const n = 8, l = 1.12, x0 = 1.5, y1 = 11.8, a = P(0), p1 = P(1), p3 = P(3);
        for (let i = 0; i < n; i++) { scritta(i + 1, [x0 + (i + .5) * l, y1 + .35], C.muted, { ui: true, al: a, size: 17 }); scritta(i + 1, [x0 - .35, y1 - (i + .5) * l], C.muted, { ui: true, al: a, size: 17 });
          for (let j = 0; j < n; j++) { const d = i === j, col = d ? C.teoria : C.due, o = d ? mix(.18, .7, p1) : mix(.18, mix(.28, 0, p3), p1); rett(x0 + j * l + .04, y1 - (i + 1) * l + .04, l - .08, l - .08, p1 > .4 ? col : C.muted, { al: a, pieno: o, r: .08, w: 1, bordo: d && p1 > .4 ? C.teoria : C.linea }); const t = P(2) > .5 ? (d ? 'σ²' : p3 > .5 ? '0' : 'cov') : d ? 'var' : 'cov'; scritta(t, [x0 + (j + .5) * l, y1 - (i + .5) * l], d ? C.ink : C.muted, { ui: true, al: a * (d ? 1 : 1 - .45 * p3), size: 17, alone: false }); } }
        testo('coppie (i, j)', [x0 + 4 * l, y1 + 1.05], C.muted, { ui: true, al: a, size: 19 });
        const X = 13.2; formula(String.raw`u=\sum_i a_i v_i`, [X, 10.9], { al: a * (1 - P(2)), size: 23 }); formula(String.raw`\bar x=\sum_i\frac{x_i}{N}`, [X, 10.9], { al: P(2), size: 23 });
        testo('N caselle', [X, 9], C.teoria, { ui: true, al: p1, size: 21 }); testo('di varianza', [X, 8.4], C.teoria, { ui: true, al: p1, size: 21 }); testo('N² − N caselle', [X, 7], C.due, { ui: true, al: p1 * (1 - .6 * p3), size: 21 }); testo('di covarianza', [X, 6.4], C.due, { ui: true, al: p1 * (1 - .6 * p3), size: 21 });
        testo('ognuna per 1/N²', [X, 5], C.ink, { ui: true, al: P(2), size: 21 });
        formula(String.raw`\var(\bar x)=N\cdot\frac{\sigma_x^2}{N^2}=\frac{\sigma_x^2}{N}`, [6, 1.45], { al: P(4), size: 25, col: C.stima });
      }
    },

/* 19 */ {
      titolo: 'Prova tu: quanto balla la media',
      stato: () => ({ q: 3 }),
      html: String.raw`
<p data-s="0">In alto le singole misure del pendolo: \(\teoria{\sigma_x=0.114\unit{s}}\). In basso \(1500\) medie simulate, ognuna di \(N\) misure. Cambia \(N\).</p>
<div class="cursori" data-s="0"><label><span>misure \(N\)</span> <input type="range" data-st="q" min="0" max="6" step="1"><output data-out="n"></output></label></div>
<div class="uscita" data-s="0"><span data-tex="f"></span><br>Dispersione delle 1500 medie: <span data-out="s"></span> s</div>
<p data-s="1">La formula e la simulazione coincidono, a meno delle fluttuazioni. L’istogramma delle medie si <b>stringe</b> attorno a \(\E[x]\).</p>
<div class="box ricorda" data-s="2"><span class="tag">La radice costa cara</span>Per <b>dimezzare</b> l’incertezza servono \(4\) volte i dati. Per dividerla per \(10\) ne servono \(100\) volte tanti. Controlla: da \(N=1\) a \(N=100\) si passa da \(0.114\) a \(0.011\unit{s}\).</div>
<div class="box att" data-s="3"><span class="tag">Non confondere i due σ</span>L’istogramma in alto <b>non si stringe mai</b>: \(\sigma_x\) è una proprietà della misura. A stringersi è \(\sigma_{\bar x}\), l’incertezza della media.</div>
<p data-s="4">Se \(N\to\infty\) la media diventa un numero senza incertezza: la speranza matematica. È la consistenza vista prima. Gli errori sistematici però restano tutti.</p>`,
      uscite: st => { const n = NL[st.q]; return { n, f: String.raw`\stima{\sigma_{\bar x}}=0.114/\sqrt{${n}}=${(SP / Math.sqrt(n)).toFixed(3)}\unit{s}`, s: num(DISTR[st.q].s, 3) }; },
      disegna(P, st) {
        const o = { x: [10.03, 10.57] }, n = NL[st.q], D = DISTR[st.q], s = SP / Math.sqrt(n), a = P(0);
        const g = grafico({ ...o, y: [0, .4], in: [1.2, 8.4, 13.6, 4] }).assi({ tx: XP, ty: false, al: a }), h = grafico({ ...o, y: [0, 1.3], in: [1.2, 1.9, 13.6, 4.7] }).assi({ tx: XP, ty: false, nx: 'periodo   [s]', al: a });
        rett(h.X(EP - s), h.Y(0), h.X(EP + s) - h.X(EP - s), h.Y(1.12) - h.Y(0), C.teoria, { al: a, pieno: .16, bordo: false });
        g.isto(XP, PP, .1, C.dato, { al: a }); h.isto(D.x, D.y, D.d, C.stima, { al: a });
        g.vert(EP, C.teoria, { al: a, y: .37, dash: [6, 5] }); freccia(g.p(EP, .34), g.p(EP + SP, .34), C.ink, { al: a, w: 2.4 }); testo('σ = 0.114', g.p(EP + SP, .34), C.ink, { ui: true, al: a, align: 'left', dx: 8, size: 21 });
        h.vert(EP, C.teoria, { al: a, y: 1.22, dash: [6, 5] }); freccia(h.p(EP, 1.12), h.p(EP + s, 1.12), C.ink, { al: a, w: 2.4 }); testo('σ/√N = ' + num(s, 3), h.p(EP + s, 1.12), C.ink, { ui: true, al: a, align: 'left', dx: 8, size: 21 });
        testo('singole misure', g.p(10.06, .3), C.dato, { ui: true, al: a, align: 'left', size: 21 }); testo('medie di N = ' + n, h.p(10.05, 1.16), C.stima, { ui: true, al: a, align: 'left', size: 21 });
      }
    },

/* 20 */ {
      titolo: 'Quando √N non vale: dati correlati',
      stato: () => ({ k: 0 }), dur: { 0: 1, 1: 1.6 },
      html: String.raw`
<p data-s="0">Cento misure con \(\teoria{\E[x]=10}\) e \(\teoria{\sigma_x=1}\), tutte <b>indipendenti</b> (scorrelate). Ci si aspetta \(\sigma_{\bar x}=1/\sqrt{100}=0.1\).</p>
<p data-s="1">Altre cento, con gli stessi \(\E[x]\) e \(\sigma_x\). Qui però i primi 50 dati stanno quasi tutti sotto e gli altri sopra: dentro ogni blocco sono <b>correlati</b>.</p>
<p data-s="2">Ripeto tutto \(80\) volte e segno a destra le medie. Quelle dei dati correlati sono sparse circa <b>cinque volte di più</b>.</p>
<div class="bottoni" data-s="2"><button class="btn sm" data-az="altro">Altro campione</button></div>
<p data-s="3"><b>Com’è fatto il trucco.</b> Ogni dato è \(x=10+\dato{\epsilon_a}+\errore{\epsilon_b}\), con varianze \(0.5\) e \(0.5\) (totale \(1\)). \(\dato{\epsilon_a}\) cambia a ogni misura; \(\errore{\epsilon_b}\) cambia <b>solo ogni 50</b> (le linee rosse).</p>
<div class="box spiega" data-s="4"><span class="tag">Il conto</span>Nella media \(\epsilon_a\) ha \(100\) valori indipendenti, \(\epsilon_b\) soltanto \(2\): \[\var(\bar x)=\frac{0.5}{100}+\frac{0.5}{2}=0.255\] \[\sigma_{\bar x}=\sqrt{0.255}=0.505\] Lo stesso con la tabella delle coppie: per \(\epsilon_b\) sono accese \(2\cdot50^2\) caselle su \(100^2\), cioè metà.</div>
<div class="box att" data-s="5"><span class="tag">Quando fidarsi di √N</span>\(\sigma_x/\sqrt N\) vale solo se i dati sono <b>indipendenti</b>. Ogni pezzo di varianza cala con il numero di campionamenti <b>realmente indipendenti</b>. Qui 100 dati correlati valgono come circa \(1/0.255\approx4\) dati buoni.</div>`,
      azioni: { altro: st => { st.k = (st.k + 1) % 80; } },
      disegna(P, st) {
        const D = COPPIE[st.k];
        [[D.sc, D.ms, mix(5, 8.2, P(1)), P(0), 'scorrelati', 'ms', .1], [D.co, D.mc, 2, P(1), 'correlati a blocchi di 50', 'mc', .505]].forEach(([v, m, y0, al, nome, ch, s], r) => {
          const g = grafico({ x: [0, 101], y: [5.8, 14], in: [1.4, y0, 9.9, 4.4] }).assi({ tx: false, ty: [8, 10, 12], al });
          v.forEach((y, i) => punto(g.p(i + 1, y), C.dato, { al: al * clamp(P.lin(r) * 100 - i), r: 3.6, anello: false })); g.oriz(10, C.teoria, { al: al * .9, dash: [7, 5], w: 1.8 });
          g.oriz(m, C.stima, { al: P(2), w: 2.8 }); testo('media ' + num(m, 2), g.p(4, 6.5), C.stima, { ui: true, al: P(2), align: 'left', size: 19 }); testo('100 dati ' + nome, [6.3, y0 + 4.85], C.ink, { ui: true, al, size: 20 });
          if (r) [0, 1].forEach(q => seg(g.p(1 + 50 * q, 10 + D.b[q]), g.p(50 + 50 * q, 10 + D.b[q]), C.errore, { al: P(3), w: 4 }));
          const h = grafico({ x: [0, 1], y: [8.3, 11.7], in: [12.4, y0, 2.9, 4.4] }).assi({ tx: false, ty: [9, 10, 11], al: P(2) }), cas = caso(5); rett(h.X(0), h.Y(10 - s), 2.9, h.Y(10 + s) - h.Y(10 - s), C.teoria, { al: P(2), pieno: .22, bordo: false });
          COPPIE.forEach((c, i) => punto(h.p(.08 + .84 * cas(), c[ch]), C.stima, { al: P(2) * (i === st.k ? 1 : .55), r: i === st.k ? 7 : 3.6, anello: i === st.k }));
          testo('80 medie', [13.85, y0 + 4.85], C.stima, { ui: true, al: P(2), size: 19 }); testo('± ' + (r ? '0.505' : '0.1'), [13.85, y0 - .45], C.teoria, { ui: true, al: P(2), size: 21 });
        });
        testo('ordine di misura  →', [11.3, 1.5], C.muted, { ui: true, al: P(1), align: 'right', size: 18 });
      }
    },

/* 21 */ {
      titolo: 'Esercizi svolti: pendolo e caduta',
      html: String.raw`
<p data-s="0"><b>Il pendolo.</b> Popolazione: \(10.1,\dots,10.5\unit{s}\) con probabilità \(0.10,\,0.25,\,0.30,\,0.25,\,0.10\), e \(\E[x]=10.30\unit{s}\). Trova \(\sigma_x\) e l’incertezza della media di \(10\) misure.</p>
<p data-s="1">Sommo probabilità per scarto al quadrato; i due lati sono uguali: \[\sigma_x^2=2\,(0.10\cdot0.04+0.25\cdot0.01)\] \[=0.013\unit{s^2},\quad \sigma_x=0.114\unit{s}\]</p>
<p data-s="2">Poi divido per \(\sqrt{10}\): \[\sigma_{\bar x}=\frac{0.114}{3.162}=0.036\unit{s}\] Le medie dei tre campioni distano \(0.07,\ 0.02,\ 0.03\unit{s}\) da \(10.30\): fra mezza e due \(\sigma_{\bar x}\), del tutto normale.</p>
<p data-s="3"><b>La caduta.</b> \(\dato{v_0=10\pm1\unit{m/s}}\), \(\due{t=6.0\pm0.5\unit{s}}\), indipendenti; \(g=9.806\unit{m/s^2}\) è nota. Quanto vale \(v=v_0+gt\)? \[v=10+9.806\cdot6.0=68.836\unit{m/s}\]</p>
<p data-s="4">È una combinazione lineare con \(a=1\) e \(b=g\). Il teorema dice: \[\sigma_v^2=\dato{\sigma_{v_0}^2}+g^2\due{\sigma_t^2}=1+24.04=25.04\] \[\sigma_v=5.0\unit{m/s}\]</p>
<div class="box ricorda" data-s="5"><span class="tag">Risultato e lettura</span>\(v=(69\pm5)\unit{m/s}\). Il cateto lungo decide quasi da solo: \(g\,\sigma_t=4.9\) contro \(1\unit{m/s}\). Per migliorare \(v\) devi misurare meglio il <b>tempo</b>; affinare \(v_0\) non serve quasi a nulla.</div>`,
      disegna(P) {
        const p3 = P(3), a = P(0) * (1 - p3);
        if (a > .004) {
          const o = { x: [10.03, 10.57] }, g = grafico({ ...o, y: [0, .4], in: [1.2, 8, 13.6, 4.6] }).assi({ tx: XP, ty: false, al: a }), A = k => Math.min(a, P(k));
          g.isto(XP, PP, .1, C.teoria, { al: a }); XP.forEach((x, j) => scritta(num(PP[j], 2), g.p(x, PP[j]), C.ink, { ui: true, al: a, dy: 17, size: 19, alone: false }));
          freccia(g.p(EP, .34), g.p(EP + SP, .34), C.ink, { al: A(1), w: 2.4 }); testo('σ = 0.114', g.p(EP + SP, .34), C.ink, { ui: true, al: A(1), align: 'left', dx: 8, size: 21 }); g.vert(EP, C.teoria, { al: a, da: .3, y: .37, w: 2.4 });
          const h = grafico({ ...o, y: [0, 4], in: [1.2, 1.9, 13.6, 4.5] }).assi({ tx: XP, ty: false, nx: 'periodo   [s]', al: a }), s = SP / Math.sqrt(10);
          rett(h.X(EP - s), h.Y(0), h.X(EP + s) - h.X(EP - s), 4.3, C.teoria, { al: A(2), pieno: .25, bordo: false }); h.vert(EP, C.teoria, { al: A(2), y: 3.8, dash: [6, 5] }); testo('10.30 ± 0.036', h.p(EP, 3.82), C.teoria, { ui: true, al: A(2), dy: -13, size: 20 });
          CAMP.forEach((c, k) => { const m = media(c), y = 3.1 - 1.05 * k; punto(h.p(m, y), C.stima, { al: a, r: 8 }); testo('media di C' + (k + 1) + ': ' + num(m, 2), h.p(k === 1 ? 10.36 : 10.22, y), C.stima, { ui: true, al: a, align: k === 1 ? 'left' : 'right', size: 20 }); });
        }
        if (p3 > .004) {
          const k = 2.3, O = [1.4, 2.6], L = .5 * 9.806 * k, A = [O[0] + L, O[1]], B = [O[0] + L, O[1] + k], q = Math.min(p3, P(4));
          freccia(O, A, C.due, { al: p3, w: 4.5, punta: 16 }); freccia(A, B, C.dato, { al: p3, w: 4.5, punta: 16 }); freccia(O, B, C.stima, { al: q, w: 4.5, punta: 16 });
          formula(String.raw`g\,\sigma_t=4.9\unit{m/s}`, [O[0] + L / 2, O[1] - .65], { al: p3, size: 23, col: C.due }); formula(String.raw`\sigma_{v_0}=1\unit{m/s}`, [A[0] + .2, O[1] + k / 2], { al: p3, size: 20, col: C.dato, align: 'left' });
          formula(String.raw`\sigma_v=5.0\unit{m/s}`, [O[0] + L * .4, O[1] + k * .4 + .9], { al: q, size: 23, col: C.stima }); testo('le due incertezze come cateti, quella di v come ipotenusa', [8, 6.6], C.muted, { ui: true, al: p3, size: 19 });
          const g = grafico({ x: [56, 82], y: [0, 3], in: [1.2, 9.2, 13.6, 3.2] }).assi({ tx: [60, 65, 70, 75, 80], ty: false, nx: 'velocità   [m/s]', al: p3 }); g.errore(68.836, 1.3, q > .02 ? 5.004 * q : 0, 0, C.stima, { al: p3 }); punto(g.p(68.836, 1.3), C.stima, { al: p3, r: 7 }); testo(q > .5 ? 'v = 68.8 ± 5.0' : 'v = 68.8', g.p(68.836, 1.3), C.ink, { ui: true, al: p3, dy: -24, size: 24 });
        }
      }
    },

/* 22 */ {
      titolo: 'Mettiti alla prova',
      html: String.raw`
<p data-s="0">Rispondi, poi vai avanti per la spiegazione.</p>
<div class="domanda" data-s="0"><p><b>1.</b> Per un dado \(\E[x]=3.5\). Che cosa vuol dire?</p>
<button data-r="no">che 3.5 è il risultato più probabile</button><button data-r="si">che la media di moltissimi lanci tende a 3.5</button><button data-r="no">che la media di 10 lanci è 3.5</button></div>
<div data-s="1"><p>\(\E[x]\) è il baricentro della distribuzione, cioè la media di <b>infiniti</b> lanci. Con \(10\) lanci la media balla ancora di \(1.708/\sqrt{10}=0.54\).</p>
<div class="domanda"><p><b>2.</b> \(\var(x)=4\). Quanto vale \(\var(3-2x)\)?</p>
<button data-r="no">\(-8\)</button><button data-r="no">\(-5\)</button><button data-r="si">\(16\)</button><button data-r="no">\(19\)</button></div></div>
<div data-s="2"><p>Il \(3\) sposta soltanto; il \(-2\) esce al <b>quadrato</b>: \(4\cdot4=16\). La deviazione standard passa da \(2\) a \(4\).</p>
<div class="domanda"><p><b>3.</b> \(x\) e \(y\) sono indipendenti, con \(\sigma_x=3\) e \(\sigma_y=4\). Quanto vale \(\sigma\) di \(x-y\)?</p>
<button data-r="no">1</button><button data-r="si">5</button><button data-r="no">7</button></div></div>
<div data-s="3"><p>Le varianze si sommano anche in una differenza: \(\sqrt{9+16}=5\).</p>
<div class="domanda"><p><b>4.</b> La tua media ha incertezza \(0.4\unit{s}\). La vuoi di \(0.1\unit{s}\), con misure indipendenti. Quanti dati ti servono?</p>
<button data-r="no">2 volte quelli che hai</button><button data-r="no">4 volte</button><button data-r="si">16 volte</button></div></div>
<p data-s="4">Devo dividere l’incertezza per \(4\), quindi moltiplicare \(N\) per \(4^2=16\).</p>
<div class="box ricorda" data-s="5"><span class="tag">In tre righe</span>\(\E[x]\) è il centro della popolazione, \(\sigma\) la sua larghezza. Per grandezze indipendenti si sommano le <b>varianze</b>, mai le \(\sigma\). La media di \(N\) dati indipendenti balla di \(\sigma/\sqrt N\).</div>
<p data-s="6">E se due grandezze <b>non</b> sono indipendenti? Il termine \(2ab\,\cov(x,y)\) non sparisce. Nell’<b>episodio 5</b> impari a calcolarlo e a leggerlo: covarianza e correlazione.</p>`,
      disegna(P) {
        const p1 = P(1), p2 = P(2), p3 = P(3), p5 = P(5), a1 = P(0) * (1 - p1), a2 = p1 * (1 - p2), a3 = p2 * (1 - p3), a4 = p3 * (1 - p5);
        if (a1 > .004) { const g = grafico({ x: [.4, 6.6], y: [0, .22], in: [1.5, 3, 13, 8.5] }).assi({ tx: FACCE, ty: false, nx: 'punteggio', al: a1 }); g.isto(FACCE, Array(6).fill(1 / 6), .8, C.teoria, { al: a1 }); g.vert(3.5, C.stima, { al: a1, y: .2, w: 3, testo: '3.5', ui: true, size: 26 }); }
        if (a2 > .004) { const g = grafico({ x: [0, 14], y: [0, 3], in: [1.2, 3, 13.6, 8.6] }), c = [[2.2, 2, 'x', C.dato, 2.35, 'σ = 2'], [2.2, 4, '3 − 2x', C.stima, 1, 'σ = ?']];
          c.forEach(([, s, t, col, y, e]) => { const l = 1.3 * s; freccia([8 - l, g.Y(y)], [8 + l, g.Y(y)], col, { al: s > 2 ? 0 : a2, doppia: true, w: 4 }); punto([8, g.Y(y)], col, { al: a2, r: 8 }); testo(t, [8, g.Y(y)], col, { al: a2, dy: -28, size: 28 }); testo(e, [8, g.Y(y)], C.ink, { ui: true, al: a2, dy: 28, size: 24 }); }); }
        if (a3 > .004) { const O = [3.2, 3], k = 2.1, A = [O[0] + 4 * k, O[1]], B = [A[0], O[1] + 3 * k]; poligono([O, A, B], C.stima, { al: a3, pieno: .1, bordo: false }); seg(O, A, C.due, { al: a3, w: 5 }); seg(A, B, C.dato, { al: a3, w: 5 }); seg(O, B, C.stima, { al: a3, w: 5 }); formula(String.raw`\sigma_y=4`, [O[0] + 2 * k, O[1] - .7], { al: a3, size: 27, col: C.due }); formula(String.raw`\sigma_x=3`, [A[0] + .3, O[1] + 1.5 * k], { al: a3, size: 27, col: C.dato, align: 'left' }); testo('?', [O[0] + 2 * k, O[1] + 1.5 * k], C.stima, { al: a3, dx: -24, dy: -26, size: 34 }); }
        if (a4 > .004) { const g = grafico({ x: [0, 17], y: [0, .46], in: [1.7, 2, 13, 9.8] }).assi({ tx: [1, 4, 8, 12, 16], ty: [0, .1, .2, .3, .4], nx: 'quante volte i dati di partenza', ny: 'incertezza della media [s]', al: a4 }), f = x => .4 / Math.sqrt(x); g.curva(f, C.stima, { da: .8, al: a4, w: 3.2 }); [[1, '0.4'], [4, '0.2'], [16, '0.1']].forEach(([x, t], i) => { const q = i ? Math.min(a4, P(4)) : a4; punto(g.p(x, f(x)), C.dato, { al: q, r: 8 }); testo(t, g.p(x, f(x)), C.ink, { ui: true, al: q, dy: -20, dx: 14, size: 23 }); }); }
        if (p5 > .004) { const g = grafico({ x: [-4, 4], y: [0, .92], in: [1.2, 2, 13.6, 10.2] }).assi({ tx: [[-2, 'E − 2σ'], [-1, 'E − σ'], [0, 'E[x]'], [1, 'E + σ'], [2, 'E + 2σ']], ty: false, al: p5 }); const xs = [-3, -2, -1, 0, 1, 2, 3], w = xs.map(x => pdfN(x)); g.isto(xs, w, 1, C.dato, { al: p5 }); g.isto([-1, -.5, 0, .5, 1], [-1, -.5, 0, .5, 1].map(x => pdfN(x, 0, .5)), .5, C.stima, { al: p5 * .85 });
          testo('singole misure: σ', g.p(-2.7, .2), C.dato, { ui: true, al: p5, size: 21 }); testo('medie di 4 misure: σ/√4', g.p(1.9, .62), C.stima, { ui: true, al: p5, size: 21 }); }
      }
    }
    ]
  });
}
