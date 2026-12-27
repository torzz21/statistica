/* Scrivere e stimare una misura: arrotondamenti, media, s, s della media, risoluzione, bias, sistematici */
{
  const { cs, ris, risultato, tabella, media, devst, num } = E;
  const rq = Math.sqrt, q2 = (...a) => Math.hypot(...a), fx = (x, d) => x.toFixed(d), vic = (v, a) => ({ tol: Math.max(1e-9, a / Math.abs(v)) });
  const REGOLA = 'Tieni <b>una</b> cifra significativa sull’incertezza, <b>due</b> se la prima è 1.';

  /* grandezze misurate: f descrizione, y simbolo, u unità in LaTeX, ut unità in testo, m valori tipici, d decimali dello strumento, s dispersione tipica */
  const G = [
    { f: 'lo spessore di una lamina', y: 'd', u: 'mm', m: [1.2, 4.8], d: 2, s: .04 },
    { f: 'il periodo di un pendolo', y: 'T', u: 's', m: [1.1, 2.4], d: 2, s: .03 },
    { f: 'la massa di un campione di sabbia', y: 'm', u: 'g', m: [24, 90], d: 1, s: .4 },
    { f: 'la temperatura di un bagno termico', y: 'T', u: '\\gradi C', ut: '°C', m: [22, 78], d: 1, s: .3 },
    { f: 'la tensione ai capi di una pila', y: 'V', u: 'V', m: [1.35, 1.62], d: 3, s: .006 },
    { f: 'la velocità di un carrello', y: 'v', u: 'cm/s', m: [31, 84], d: 1, s: .6 },
    { f: 'la lunghezza di una molla', y: 'L', u: 'cm', m: [8, 26], d: 2, s: .06 },
    { f: 'la forza che stacca una calamita', y: 'F', u: 'N', m: [3, 9], d: 2, s: .12 },
    { f: 'il tempo di caduta di una biglia', y: 't', u: 'ms', m: [380, 640], d: 0, s: 5 }
  ].map(g => ({ ut: g.u, ...g }));
  const quad = u => /\//.test(u) ? `(${u})²` : u + '²';
  const riga = (g, x) => tabella([['i', ...x.map((_, i) => i + 1)], [`${g.y} [${g.ut}]`, ...x.map(v => fx(v, g.d))]]);
  /* campione con s non troppo lontana da quella tipica e dati non tutti uguali */
  const campione = (r, g, N, m = r.tra(...g.m, g.d)) => { let x; do x = r.campione(N, m, g.s, g.d); while (devst(x) < .6 * g.s || devst(x) > 1.6 * g.s); return x; };
  /* parte che cade lontano dalla metà: arrotondamenti senza ambiguità */
  const resto = r => r.scegli([r.tra(.08, .4, 3), r.tra(.6, .92, 3)]);
  const lungo = (r, a, b, d) => +((r.intero(Math.ceil(a * 10 ** d), Math.floor(b * 10 ** d)) + resto(r)) / 10 ** d).toFixed(d + 3);
  const alPerc = p => (p < 1 ? 'allo ' : p === 1 || p === 8 ? 'all’' : 'al ') + `\\(${p}\\%\\)`;

  ESERCIZI('basi', [
    { id: 'basi-arrotonda', livello: 1, titolo: 'Arrotondare valore e incertezza', lezione: 'ep01-17',
      genera(r) {
        const [g, h] = r.mescola(G.filter(g => g.d > 0)), a = r.intero(2, 8) + resto(r), b = r.intero(11, 18) + resto(r);
        const v1 = lungo(r, ...g.m, g.d), u1 = +(a / 10 ** g.d).toFixed(g.d + 3), v2 = lungo(r, ...h.m, h.d + 1), u2 = +(b / 10 ** (h.d + 1)).toFixed(h.d + 4);
        const R1 = risultato(v1, u1), R2 = risultato(v2, u2);
        return { dati: { v1, u1, v2, u2 }, testo: `<p>La calcolatrice restituisce troppe cifre. Scrivi i due risultati come vanno consegnati. ${REGOLA}</p>`,
          domande: [{ tipo: 'ris', chiedi: `Per ${g.f}: valore \\(${fx(v1, g.d + 3)}\\unit{${g.u}}\\), incertezza \\(${fx(u1, g.d + 3)}\\unit{${g.u}}\\).`, nome: g.y, unita: g.ut, valore: v1, inc: u1,
            aiuti: ['Prima l’incertezza: trova la sua prima cifra diversa da zero.', `La prima cifra è ${Math.floor(a)}: ne basta una. L’incertezza diventa \\(${R1.i}\\).`],
            soluzione: `<p>L’incertezza \\(${fx(u1, g.d + 3)}\\) comincia con ${Math.floor(a)}: una cifra, \\(${R1.i}\\). Il valore si ferma allo stesso decimale: \\(${fx(v1, g.d + 3)}\\to${R1.v}\\).</p><p>\\(${g.y}=(${R1.v}\\pm${R1.i})\\unit{${g.u}}\\)</p>` },
          { tipo: 'ris', chiedi: `Per ${h.f}: valore \\(${fx(v2, h.d + 4)}\\unit{${h.u}}\\), incertezza \\(${fx(u2, h.d + 4)}\\unit{${h.u}}\\).`, nome: h.y, unita: h.ut, valore: v2, inc: u2,
            aiuti: ['Guarda la prima cifra significativa dell’incertezza.', 'Comincia con 1: tenerne una sola cambierebbe troppo l’incertezza, quindi se ne tengono due.'],
            soluzione: `<p>L’incertezza \\(${fx(u2, h.d + 4)}\\) comincia con 1: due cifre, \\(${R2.i}\\). Il valore si ferma lì: \\(${R2.v}\\).</p><p>\\(${h.y}=(${R2.v}\\pm${R2.i})\\unit{${h.u}}\\)</p>` }] };
      } },

    { id: 'basi-riporto', livello: 1, titolo: 'Quando l’arrotondamento fa scattare il riporto', lezione: 'ep01-17',
      genera(r) {
        const g = r.scegli(G.filter(g => g.d > 0)), d = g.d, u = +(r.tra(9.58, 9.94, 2) / 10 ** (d + 1)).toFixed(d + 3), k = Math.ceil(g.m[0] * 10 ** d / 10) * 10, p = r.intero(0, Math.floor((g.m[1] * 10 ** d - k) / 10)) * 10 + k;
        const v = +((p + r.scegli([-1, 1]) * r.tra(.1, .4, 3)) / 10 ** d).toFixed(d + 3), i = 1 / 10 ** d, V = fx(v, d), I = fx(i, d), tr = 9 / 10 ** (d + 1);
        return { dati: { v, u, d }, testo: `<p>Hai misurato ${g.f}. I conti danno valore \\(${fx(v, d + 3)}\\unit{${g.u}}\\) e incertezza \\(${fx(u, d + 3)}\\unit{${g.u}}\\).</p>`,
          domande: [{ tipo: 'num', chiedi: 'Quale incertezza scrivi, con <b>una</b> cifra significativa?', nome: `\\sigma_{${g.y}}`, unita: g.ut, valore: i, tol: .001,
            errori: [{ v: tr, msg: 'Hai troncato: la cifra dopo il 9 è maggiore di 5, quindi si arrotonda per eccesso.' }, { v: +fx(u, d + 2), msg: 'Queste sono due cifre significative. Con prima cifra 9 ne basta una.' }],
            aiuti: ['La cifra dopo il 9 è 5 o più: il 9 sale di uno.', '9 più 1 fa 10: il riporto passa alla posizione prima.'], soluzione: `<p>\\(${fx(u, d + 3)}\\) con una cifra: il 9 sale a 10 e scatta il riporto. Si scrive \\(${I}\\unit{${g.u}}\\).</p>` },
          { tipo: 'ris', chiedi: 'Scrivi il risultato completo.', nome: g.y, unita: g.ut, valore: v, inc: u, aiuti: [`Il valore si ferma alla stessa cifra decimale di \\(${I}\\).`, 'Se l’ultima cifra del valore è 0, va scritta lo stesso.'],
            soluzione: `<p>\\(${g.y}=(${V}\\pm${I})\\unit{${g.u}}\\). Lo zero finale di \\(${V}\\) va scritto: dice fino a dove conosci il valore.</p>` }] };
      } },

    { id: 'basi-potenze', livello: 1, titolo: 'Potenze di dieci e multipli delle unità', lezione: 'ep01-17',
      genera(r) {
        const c = r.scegli([{ f: 'La lunghezza d’onda di un laser', y: 'L', u: 'm', m: [4.6, 6.8], e: -7, p: 'nm', pt: 'nm', q: 2 }, { f: 'Lo spessore di un capello', y: 'd', u: 'm', m: [5, 9], e: -5, p: '\\mu m', pt: 'µm', q: 1 }, { f: 'La capacità di un condensatore', y: 'C', u: 'F', m: [2, 9], e: -8, p: 'nF', pt: 'nF', q: 1 }, { f: 'La corrente in un diodo', y: 'I', u: 'A', m: [2, 9], e: -5, p: '\\mu A', pt: 'µA', q: 1 }, { f: 'Il modulo di Young di un acciaio', y: 'E', u: 'Pa', m: [1.9, 2.2], e: 11, p: 'GPa', pt: 'GPa', q: 2 }, { f: 'La massa di un granello', y: 'm', u: 'kg', m: [2, 8], e: -5, p: 'mg', pt: 'mg', q: 1 }]);
        const due = r() < .35, v = lungo(r, ...c.m, due ? 3 : 2), u = due ? +((r.intero(11, 18) + resto(r)) / 1000).toFixed(4) : +((r.intero(2, 8) + resto(r)) / 100).toFixed(4), R = risultato(v, u), w = v * 10 ** c.q, z = u * 10 ** c.q, S = risultato(w, z);
        const esp = String(c.e).replace('-', '⁻').replace(/\d/g, x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]), um = +(u * 100).toFixed(2);
        return { dati: { v, u100: um, e: c.e, q: c.q }, testo: `<p>${c.f} risulta \\(${fx(v, due ? 6 : 5).replace(/0+$/, '')}\\cdot10^{${c.e}}\\unit{${c.u}}\\), con incertezza \\(${fx(um, 2)}\\cdot10^{${c.e - 2}}\\unit{${c.u}}\\). ${REGOLA}</p>`,
          domande: [{ tipo: 'ris', chiedi: `Scrivi il risultato con <b>una sola</b> potenza di dieci, \\(10^{${c.e}}\\).`, nome: c.y, unita: `· 10${esp} ${c.u}`, valore: v, inc: um / 100, erroriInc: [{ v: um, msg: 'L’incertezza ha un’altra potenza di dieci: prima di scriverla accanto al valore va convertita.' }, { v: um / 10, msg: 'Controlla di quante posizioni si sposta il punto: fra le due potenze ce ne sono due.' }],
            aiuti: [`\\(10^{${c.e - 2}}=0.01\\cdot10^{${c.e}}\\).`, `L’incertezza è \\(${fx(um / 100, 4)}\\cdot10^{${c.e}}\\): ora arrotonda.`], soluzione: `<p>Stessa potenza per tutti e due: \\(${fx(um, 2)}\\cdot10^{${c.e - 2}}=${fx(um / 100, 4)}\\cdot10^{${c.e}}\\).</p><p>\\(${c.y}=(${R.v}\\pm${R.i})\\cdot10^{${c.e}}\\unit{${c.u}}\\)</p>` },
          { tipo: 'ris', chiedi: `Ora scrivilo in \\(\\unit{${c.p}}\\), senza potenze di dieci.`, nome: c.y, unita: c.pt, valore: w, inc: um / 100 * 10 ** c.q, aiuti: [`\\(1\\unit{${c.p}}=10^{${c.e - c.q}}\\unit{${c.u}}\\)`, `Quindi \\(10^{${c.e}}\\unit{${c.u}}=${10 ** c.q}\\unit{${c.p}}\\): moltiplica valore e incertezza per ${10 ** c.q}.`],
            soluzione: `<p>\\(10^{${c.e}}\\unit{${c.u}}=${10 ** c.q}\\unit{${c.p}}\\), quindi \\(${c.y}=(${S.v}\\pm${S.i})\\unit{${c.p}}\\).</p>` }] };
      } },

    { id: 'basi-scritture', livello: 1, titolo: 'Riconoscere il risultato scritto bene', lezione: 'ep01-19',
      genera(r) {
        const k = r.intero(0, 4), [g, h0] = r.mescola(G.filter(g => g.d > 1)), h = k < 4 ? h0 : r.scegli([{ f: 'la lunghezza d’onda di un laser', y: 'L', u: 'm', ut: 'm', m: [4.6, 6.8], d: 2, e: -7 }, { f: 'il diametro di un globulo rosso', y: 'D', u: 'm', ut: 'm', m: [6.5, 8.2], d: 2, e: -6 }, { f: 'il raggio della Terra', y: 'R', u: 'm', ut: 'm', m: [6.2, 6.5], d: 2, e: 6 }]), d = g.d, v = lungo(r, ...g.m, d), u = +((r.intero(2, 8) + resto(r)) / 10 ** d).toFixed(d + 2), U = `\\unit{${g.u}}`, op = (a, b, w = U) => `\\((${a}\\pm${b})${w}\\)`;
        const opz = [{ t: op(fx(v, d), fx(u, d)), ok: true }, { t: op(fx(v, d + 2), fx(u, d + 2)), msg: 'L’incertezza ha troppe cifre: quelle dopo la prima non hanno significato.' }, { t: op(fx(v, d + 1), fx(u, d)), msg: 'Il valore ha un decimale in più dell’incertezza: quella cifra non la conosci.' }, { t: op(fx(v, d - 1), fx(u, d)), msg: 'Il valore è arrotondato troppo: deve arrivare allo stesso decimale dell’incertezza.' }, { t: op(fx(v, d), fx(u, d), ''), msg: 'Le cifre vanno bene, ma manca l’unità di misura.' }];
        const D = h.d, a = lungo(r, ...h.m, D), b = +((r.intero(2, 8) + resto(r)) / 10 ** D).toFixed(D + 2), e = h.e;
        const s = k === 0 ? [fx(a, D + 2), fx(b, D + 2)] : k === 1 ? [fx(a, D + 1), fx(b, D)] : k === 2 ? [fx(a, D - 1), fx(b, D)] : k === 3 ? [fx(a, D), fx(b, D)] : [fx(a, D), fx(b, D).slice(-1)];
        const W = `\\unit{${h.u}}`, scritto = k === 4 ? `(${s[0]}\\cdot10^{${e}}\\pm${s[1]}\\cdot10^{${e - D}})${W}` : `(${s[0]}\\pm${s[1]})${k === 3 ? '' : W}`;
        const N = ['L’incertezza ha troppe cifre significative', 'Il valore ha più decimali dell’incertezza', 'Il valore ha meno decimali dell’incertezza', 'Manca l’unità di misura', 'Valore e incertezza hanno potenze di dieci diverse'], giusto = k === 4 ? `(${fx(a, D)}\\pm${fx(b, D)})\\cdot10^{${e}}${W}` : `(${fx(a, D)}\\pm${fx(b, D)})${W}`;
        return { dati: { v, u, a: s[0], b: s[1], unita: k === 3 ? '' : h.ut, ea: k === 4 ? e : 0, eb: k === 4 ? e - D : 0 }, testo: `<p>Hai misurato ${g.f}: la calcolatrice dà \\(${fx(v, d + 3)}\\unit{${g.u}}\\) con incertezza \\(${fx(u, d + 2)}\\unit{${g.u}}\\).</p>`,
          domande: [{ tipo: 'scelta', chiedi: 'Quale scrittura è corretta? (Una cifra sull’incertezza, perché la prima non è 1.)', opzioni: r.mescola(opz), aiuti: ['Controlla nell’ordine: cifre dell’incertezza, decimali del valore, unità.'], soluzione: `<p>Incertezza con una cifra: \\(${fx(u, d)}\\). Valore allo stesso decimale: \\(${fx(v, d)}\\). Poi l’unità: \\((${fx(v, d)}\\pm${fx(u, d)})${U}\\).</p>` },
          { tipo: 'scelta', chiedi: `Nella relazione di un compagno, per ${h.f}, leggi \\(${scritto}\\). Che cosa non va?`, opzioni: r.mescola(N.map((t, i) => ({ t, ok: i === k, msg: i === k ? '' : 'Non è questo: ' + ['conta le cifre significative dell’incertezza.', 'conta i decimali di valore e incertezza.', 'conta i decimali di valore e incertezza.', 'l’unità c’è.', 'le potenze di dieci non sono il problema.'][i] }))),
            soluzione: `<p>${N[k]}. Scritto bene: \\(${giusto}\\).</p>` }] };
      } },

    { id: 'basi-media', livello: 1, titolo: 'La media, e la media di due gruppi di misure', lezione: 'ep02-11',
      genera(r) {
        const g = r.scegli(G), N = r.intero(4, 6), M = r.scegli([2, 3, 9, 10, 12]), x = campione(r, g, N), m = media(x), y = +(m + r.scegli([-1, 1]) * r.tra(1.2, 2.4, 1) * g.s).toFixed(g.d + 1), t = (N * m + M * y) / (N + M), s = (m + y) / 2;
        if (Math.abs(t - s) < .25 * g.s) return this.genera(r);
        return { dati: { x, M, y }, testo: `<p>Hai misurato ${N} volte ${g.f}:</p>${riga(g, x)}`,
          domande: [{ tipo: 'num', chiedi: 'Quanto vale la media?', nome: `\\bar ${g.y}`, unita: g.ut, valore: m, ...vic(m, .06 * g.s), errori: [{ v: m * N / (N - 1), msg: 'Nella media si divide per \\(N\\). Il termine \\(N-1\\) serve solo nella deviazione standard.' }, { v: (Math.min(...x) + Math.max(...x)) / 2, msg: 'Questo è il punto medio fra il minimo e il massimo: la media usa tutti i dati.' }],
            aiuti: [`Somma i dati e dividi per \\(N=${N}\\).`], soluzione: `<p>\\[\\bar ${g.y}=\\frac{1}{${N}}\\sum_i ${g.y}_i=\\frac{${fx(m * N, g.d)}}{${N}}=${fx(m, g.d + 2)}\\unit{${g.u}}\\]</p>` },
          { tipo: 'num', chiedi: `Un compagno ha fatto altre ${M} misure con lo stesso strumento e trova la media \\(${fx(y, g.d + 1)}\\unit{${g.u}}\\). Quanto vale la media di <b>tutte</b> le ${N + M} misure?`, nome: `\\bar ${g.y}_\\text{tot}`, unita: g.ut, valore: t, ...vic(t, .06 * g.s), errori: [{ v: s, msg: 'Hai fatto la media delle due medie: vale solo se i due gruppi hanno lo stesso numero di dati.' }, { v: (N * m + y) / (N + 1), msg: `La media del compagno conta come ${M} misure, non come una sola.` }],
            aiuti: ['La somma dei dati di un gruppo è \\(N\\) per la sua media.', `Somma totale: \\(${N}\\cdot${fx(m, g.d + 2)}+${M}\\cdot${fx(y, g.d + 1)}\\).`], soluzione: `<p>\\[\\bar ${g.y}_\\text{tot}=\\frac{${N}\\cdot${fx(m, g.d + 2)}+${M}\\cdot${fx(y, g.d + 1)}}{${N}+${M}}=${fx(t, g.d + 2)}\\unit{${g.u}}\\] Il gruppo con più misure pesa di più.</p>` }] };
      } },

    { id: 'basi-devst', livello: 1, titolo: 'Deviazione standard di poche misure', lezione: 'ep02-16',
      genera(r) {
        const g = r.scegli(G), N = r.intero(4, 7), x = campione(r, g, N), m = media(x), s = devst(x), S = s * s * (N - 1);
        return { dati: { x }, testo: `<p>Hai misurato ${N} volte ${g.f}, sempre con lo stesso strumento:</p>${riga(g, x)}`,
          domande: [{ tipo: 'num', chiedi: 'Media.', nome: `\\bar ${g.y}`, unita: g.ut, valore: m, ...vic(m, .06 * g.s), errori: [{ v: m * N / (N - 1), msg: 'Nella media si divide per \\(N\\), non per \\(N-1\\).' }], soluzione: `<p>\\(\\bar ${g.y}=\\frac{${fx(m * N, g.d)}}{${N}}=${fx(m, g.d + 2)}\\unit{${g.u}}\\)</p>` },
          { tipo: 'num', chiedi: 'Deviazione standard campionaria, con la sua unità.', nome: `s_${g.y}`, unita: g.ut, scelteUnita: [g.ut, quad(g.ut), 'nessuna'], valore: s, tol: .03,
            errori: [{ v: s * rq((N - 1) / N), msg: 'Hai diviso per \\(N\\): nella deviazione standard campionaria va \\(N-1\\), perché la media è stimata dagli stessi dati.' }, { v: s * s, msg: 'Questa è la varianza: manca la radice quadrata.' }, { v: s / rq(N), msg: 'Questa è l’incertezza della media, \\(s/\\sqrt N\\): qui serve \\(s\\).' }, { v: rq(S), msg: 'Hai preso la radice della somma degli scarti quadratici senza dividere per \\(N-1\\).' }, { v: media(x.map(v => Math.abs(v - m))), msg: 'Questa è la media degli scarti in valore assoluto: gli scarti vanno al quadrato.' }],
            aiuti: ['Scrivi una riga con gli scarti dalla media e una con i loro quadrati.', `\\(s_${g.y}=\\sqrt{\\frac{\\sum_i(${g.y}_i-\\bar ${g.y})^2}{N-1}}\\)`, `La somma degli scarti al quadrato è \\(${cs(S)}\\).`],
            soluzione: `${tabella([['scarti', ...x.map(v => fx(v - m, g.d + 2))]], false)}<p>\\[s_${g.y}=\\sqrt{\\frac{${cs(S)}}{${N}-1}}=${cs(s)}\\unit{${g.u}}\\] Ha la stessa unità dei dati.</p>` }] };
      } },

    { id: 'basi-smedia', livello: 1, titolo: 'L’incertezza della media', lezione: 'ep06-14',
      genera(r) {
        const g = r.scegli(G), N = r.scegli([8, 10, 12, 15, 16, 20, 24, 25, 30, 36, 40, 50]), m = r.tra(...g.m, g.d + 2), s = +(g.s * r.tra(.7, 1.5, 2)).toPrecision(3), t = s / rq(N);
        return { dati: { N, m, s }, testo: `<p>Hai misurato ${N} volte ${g.f}. Le misure sono indipendenti; dai dati ricavi \\(\\bar ${g.y}=${fx(m, g.d + 2)}\\unit{${g.u}}\\) e \\(s_${g.y}=${cs(s)}\\unit{${g.u}}\\).</p>`,
          domande: [{ tipo: 'num', chiedi: 'Incertezza della media.', nome: `s_{\\bar ${g.y}}`, unita: g.ut, valore: t, errori: [{ v: s / N, msg: 'Si divide per \\(\\sqrt N\\), non per \\(N\\).' }, { v: s, msg: 'Questa è l’incertezza della singola misura.' }, { v: s / rq(N - 1), msg: 'Il termine \\(N-1\\) è già dentro \\(s\\): qui si divide per \\(\\sqrt N\\).' }, { v: s * rq(N), msg: 'La media è più precisa della singola misura: si divide per \\(\\sqrt N\\).' }],
            aiuti: ['La varianza della media è \\(\\sigma^2/N\\).'], soluzione: `<p>\\(s_{\\bar ${g.y}}=\\dfrac{s_${g.y}}{\\sqrt N}=\\dfrac{${cs(s)}}{\\sqrt{${N}}}=${cs(t)}\\unit{${g.u}}\\)</p>` },
          { tipo: 'ris', chiedi: 'Scrivi la miglior stima con la sua incertezza.', nome: g.y, unita: g.ut, valore: m, inc: t, erroriInc: [{ v: s, msg: 'La miglior stima è la media: la sua incertezza è \\(s/\\sqrt N\\), non \\(s\\).' }, { v: s / N, msg: 'Si divide per \\(\\sqrt N\\), non per \\(N\\).' }],
            aiuti: ['Una cifra sull’incertezza, due se la prima è 1. Poi il valore allo stesso decimale.'], soluzione: `<p>\\(${g.y}=\\bar ${g.y}\\pm s_{\\bar ${g.y}}=${ris(m, t, g.u)}\\)</p>` }] };
      } },

    { id: 'basi-dimezzare', livello: 1, titolo: 'Quante misure per ridurre l’incertezza', lezione: 'ep06-15',
      genera(r) {
        const g = r.scegli(G), N = r.intero(5, 16), k = r.scegli([2, 2, 3, 4, 5]), a = +(g.s / rq(N) * r.tra(.8, 1.3, 2)).toPrecision(2), j = r.scegli([4, 9, 16].filter(x => x !== k * k)), nome = { 2: 'dimezzarla', 3: 'ridurla a un terzo', 4: 'ridurla a un quarto', 5: 'ridurla a un quinto' }[k];
        return { dati: { N, k, a, j }, testo: `<p>Con ${N} misure indipendenti di una stessa grandezza (${g.f}) l’incertezza della media è \\(s_{\\bar ${g.y}}=${cs(a, 2)}\\unit{${g.u}}\\). La dispersione delle singole misure resta sempre la stessa.</p>`,
          domande: [{ tipo: 'num', chiedi: `Quante misure servono <b>in tutto</b> per ${nome}?`, nome: 'N', valore: k * k * N, tol: 1e-4, errori: [{ v: k * N, msg: `Con ${k} volte le misure l’incertezza scende solo di \\(\\sqrt{${k}}\\).` }, { v: (k * k - 1) * N, msg: 'Queste sono le misure da aggiungere: la domanda chiede quante in tutto.' }],
            aiuti: ['\\(s_{\\bar x}=s/\\sqrt N\\), con \\(s\\) che non cambia.', `Per dividere \\(s_{\\bar x}\\) per ${k}, \\(\\sqrt N\\) deve crescere di ${k} volte.`], soluzione: `<p>\\(\\sqrt{N'}=${k}\\sqrt{N}\\), quindi \\(N'=${k}^2\\cdot${N}=${k * k * N}\\).</p>` },
          { tipo: 'num', chiedi: 'Quante misure devi <b>aggiungere</b> a quelle già fatte?', nome: '\\Delta N', valore: (k * k - 1) * N, tol: 1e-4, errori: [{ v: k * k * N, msg: `Le prime ${N} ci sono già: vanno tolte dal totale.` }], soluzione: `<p>\\(${k * k * N}-${N}=${(k * k - 1) * N}\\).</p>` },
          { tipo: 'num', chiedi: `Se invece fai in tutto ${j * N} misure, quanto diventa l’incertezza della media?`, nome: `s_{\\bar ${g.y}}`, unita: g.ut, valore: a / rq(j), tol: .025, errori: [{ v: a / j, msg: `Le misure sono ${j} volte tante, ma l’incertezza scende di \\(\\sqrt{${j}}\\).` }, { v: a / rq(j * N), msg: `\\(${cs(a, 2)}\\) è già l’incertezza della media di ${N} misure: conta solo il rapporto fra i due \\(N\\).` }],
            aiuti: [`Le misure sono ${j} volte tante.`], soluzione: `<p>\\(${cs(a, 2)}/\\sqrt{${j}}=${cs(a / rq(j))}\\unit{${g.u}}\\)</p>` }] };
      } },

    { id: 'basi-obiettivo', livello: 2, titolo: 'Progettare l’esperimento: quante misure faccio?', lezione: 'ep06-15',
      genera(r) {
        const g = r.scegli(G), s = +(g.s * r.tra(.8, 1.6, 2)).toPrecision(2), t = +(s / r.tra(2.6, 6.4, 2)).toPrecision(1), q = (s / t) ** 2, h = q / 4, buono = x => x - Math.floor(x) > .1 && Math.ceil(x) - x > .1; if (q < 6 || q > 60 || !buono(q) || !buono(h)) return this.genera(r);
        const N = Math.ceil(q), M = Math.ceil(h), sec = r.scegli([20, 30, 40, 90]);
        return { dati: { s, t, sec }, testo: `<p>Vuoi misurare ${g.f}. Da una prova sai che le singole misure hanno deviazione standard \\(s_${g.y}=${cs(s, 2)}\\unit{${g.u}}\\). Ti serve una media con incertezza <b>non superiore</b> a \\(${cs(t, 1)}\\unit{${g.u}}\\).</p>`,
          domande: [{ tipo: 'num', chiedi: 'Qual è il numero minimo di misure?', nome: 'N', valore: N, tol: 1e-4, errori: [{ v: N - 1, msg: 'Hai arrotondato per difetto: con questo numero l’incertezza è ancora appena sopra l’obiettivo.' }, { v: Math.ceil(s / t), msg: 'Manca il quadrato: \\(N=(s/s_{\\bar x})^2\\).' }, { v: +q.toFixed(1), msg: 'Il conto è giusto, ma le misure sono un numero intero: arrotonda per eccesso.' }],
            aiuti: ['Imponi \\(s/\\sqrt N\\le\\) obiettivo e ricava \\(N\\).', '\\(N\\ge(s/s_{\\bar x})^2\\), poi si arrotonda per eccesso.'], soluzione: `<p>\\[N\\ge\\left(\\frac{${cs(s, 2)}}{${cs(t, 1)}}\\right)^2=${fx(q, 1)}\\quad\\Rightarrow\\quad N=${N}\\]</p>` },
          { tipo: 'num', chiedi: `Ogni misura richiede ${sec} secondi. Quanti minuti dura la presa dati?`, nome: 't', unita: 'min', valore: N * sec / 60, tol: .01, errori: [{ v: N * sec, msg: 'Questi sono secondi.' }], soluzione: `<p>\\(${N}\\cdot${sec}\\unit{s}=${N * sec}\\unit{s}=${cs(N * sec / 60)}\\unit{min}\\)</p>` },
          { tipo: 'num', chiedi: 'E se usi uno strumento con deviazione standard <b>dimezzata</b>, quante misure bastano?', nome: 'N', valore: M, tol: 1e-4, errori: [{ v: Math.ceil(q / 2), msg: 'Non la metà: \\(N\\) dipende da \\(s^2\\), quindi si divide per 4.' }, { v: M - 1, msg: 'Arrotonda per eccesso.' }], aiuti: ['\\(N\\) è proporzionale a \\(s^2\\).'],
            soluzione: `<p>\\(N\\ge${fx(q, 1)}/4=${fx(h, 1)}\\), quindi \\(N=${M}\\). Migliorare lo strumento rende molto più che ripetere.</p>` }] };
      } },

    { id: 'basi-unapiu', livello: 2, titolo: 'Arriva una misura in più', lezione: 'ep06-8',
      genera(r) {
        const g = r.scegli(G), N = r.intero(5, 9), x = campione(r, g, N), S1 = +x.reduce((a, b) => a + b, 0).toFixed(g.d), S2 = +x.reduce((a, b) => a + b * b, 0).toFixed(2 * g.d), y = +(media(x) + r.scegli([-1, 1]) * r.tra(1.3, 2.6, 1) * g.s).toFixed(g.d);
        const m = S1 / N, s = devst(x), X = [...x, y], M = media(X), t = devst(X), T1 = +(S1 + y).toFixed(g.d), T2 = +(S2 + y * y).toFixed(2 * g.d); if (Math.abs(t - s) < .08 * s) return this.genera(r);
        const con = (A, B, n) => `\\sqrt{\\frac{${fx(B, 2 * g.d)}-${n}\\cdot${fx(A / n, g.d + 4)}^2}{${n - 1}}}`;
        return { dati: { N, S1, S2, y }, testo: `<p>Hai misurato ${N} volte ${g.f}. Sul quaderno hai solo le somme:</p><p>\\[\\sum_i ${g.y}_i=${fx(S1, g.d)}\\unit{${g.u}},\\qquad\\sum_i ${g.y}_i^2=${fx(S2, 2 * g.d)}\\]</p><p>(la seconda nell’unità al quadrato). Nei conti tieni tutte le cifre della media.</p>`,
          domande: [{ tipo: 'num', chiedi: `Deviazione standard delle prime ${N} misure.`, nome: `s_${g.y}`, unita: g.ut, valore: s, tol: .04, errori: [{ v: s * rq((N - 1) / N), msg: 'Al denominatore va \\(N-1\\), non \\(N\\).' }, { v: s * s, msg: 'Manca la radice quadrata.' }],
            aiuti: ['Gli scarti non servono: \\(\\sum_i(x_i-\\bar x)^2=\\sum_ix_i^2-N\\bar x^2\\).', 'Se il risultato è strano, hai arrotondato la media prima di elevarla al quadrato.'], soluzione: `<p>\\(\\bar ${g.y}=${fx(S1, g.d)}/${N}=${fx(m, g.d + 4)}\\unit{${g.u}}\\) \\[s_${g.y}=${con(S1, S2, N)}=${cs(s)}\\unit{${g.u}}\\]</p>` },
          { tipo: 'num', chiedi: `Fai un’altra misura e trovi \\(${fx(y, g.d)}\\unit{${g.u}}\\). Quanto vale la nuova media?`, nome: `\\bar ${g.y}'`, unita: g.ut, valore: M, ...vic(M, .06 * g.s), errori: [{ v: (m + y) / 2, msg: `La vecchia media riassume ${N} misure: non può pesare quanto una sola.` }, { v: (S1 + y) / N, msg: `Ora le misure sono ${N + 1}.` }], aiuti: ['Aggiorna la somma, poi dividi per il nuovo numero di dati.'],
            soluzione: `<p>\\(\\bar ${g.y}'=\\dfrac{${fx(S1, g.d)}+${fx(y, g.d)}}{${N + 1}}=${fx(M, g.d + 4)}\\unit{${g.u}}\\)</p>` },
          { tipo: 'num', chiedi: 'E la nuova deviazione standard?', nome: `s_${g.y}'`, unita: g.ut, valore: t, tol: .04, errori: [{ v: s, msg: 'La nuova misura cambia anche la dispersione: rifai il conto con le somme aggiornate.' }, { v: t * rq(N / (N + 1)), msg: `Ora \\(N=${N + 1}\\): al denominatore va \\(N-1=${N}\\).` }, { v: s * rq(N) / rq(N + 1), msg: '\\(s\\) non scende con \\(\\sqrt N\\): quella è l’incertezza della media.' }],
            aiuti: [`Alla somma dei quadrati aggiungi \\(${fx(y, g.d)}^2\\).`], soluzione: `<p>\\(\\sum ${g.y}_i^2=${fx(T2, 2 * g.d)}\\) \\[s_${g.y}'=${con(T1, T2, N + 1)}=${cs(t)}\\unit{${g.u}}\\] È ${t > s ? 'aumentata: la nuova misura è lontana dalla media' : 'diminuita: la nuova misura è vicina alla media'}.</p>` }] };
      } },

    { id: 'basi-risoluzione', livello: 1, titolo: 'Dalla risoluzione all’incertezza', lezione: 'ep07-15',
      genera(r) {
        const c = r.scegli([{ f: 'Una bilancia da cucina', u: 'g', d: [1, 2, 5], v: [120, 480] }, { f: 'Un termometro digitale', u: '\\gradi C', ut: '°C', d: [.1, .2, .5], v: [18, 39] }, { f: 'Un multimetro', u: 'V', d: [.01, .02, .05], v: [2, 9] }, { f: 'Un cronometro', u: 's', d: [.01, .1, .2], v: [11, 48] }, { f: 'Un sensore di forza', u: 'N', d: [.01, .02, .05], v: [1, 6] }]), D = r.scegli(c.d), dec = D < .1 ? 2 : D < 1 ? 1 : 0, L = +(Math.round(r.tra(...c.v, 3) / D) * D).toFixed(dec), semi = r() < .4, ut = c.ut || c.u, s = D / rq(12), a = D / 2, da = dec + (D / 2 * 10 ** dec % 1 ? 1 : 0);
        return { dati: { L, D: semi ? null : D, a: semi ? a : null }, testo: semi ? `<p>${c.f} segna \\(${fx(L, dec)}\\unit{${c.u}}\\). Secondo il manuale il valore vero può stare ovunque fra \\(${fx(L - a, da)}\\) e \\(${fx(L + a, da)}\\unit{${c.u}}\\), con uguale probabilità.</p>` : `<p>${c.f} con risoluzione \\(${fx(D, dec)}\\unit{${c.u}}\\) segna \\(${fx(L, dec)}\\unit{${c.u}}\\), sempre lo stesso valore se ripeti la misura. Ogni valore vero che dà questa lettura è ugualmente probabile.</p>`,
          domande: [{ tipo: 'num', chiedi: 'Errore <b>massimo</b> di lettura.', nome: 'e_\\text{max}', unita: ut, valore: a, tol: .01, errori: [{ v: D, msg: 'Questa è la larghezza di tutto l’intervallo: l’errore massimo è la metà, da una parte e dall’altra.' }, { v: s, msg: 'Questa è già l’incertezza standard. L’errore massimo è la semi-ampiezza dell’intervallo.' }],
            aiuti: ['Di quanto può distare al massimo il valore vero dalla lettura?'], soluzione: `<p>Il valore vero sta fra \\(${fx(L - a, da)}\\) e \\(${fx(L + a, da)}\\unit{${c.u}}\\): l’errore massimo è \\(\\pm${fx(a, da)}\\unit{${c.u}}\\).</p>` },
          { tipo: 'num', chiedi: 'Incertezza <b>standard</b> dovuta alla lettura.', nome: '\\sigma', unita: ut, valore: s, errori: [{ v: a, msg: 'Questo è l’errore massimo. L’incertezza è la deviazione standard dell’uniforme, più piccola.' }, { v: D / rq(3), msg: 'La formula con \\(\\sqrt3\\) vuole la <b>semi</b>-ampiezza: \\(a/\\sqrt3\\).' }, { v: a / rq(12), msg: 'La formula con \\(\\sqrt{12}\\) vuole la larghezza <b>intera</b>: \\(\\Delta/\\sqrt{12}\\).' }, { v: D / rq(6), msg: 'Con \\(\\sqrt6\\) si calcola la triangolare: qui la distribuzione è uniforme.' }, { v: D / 12, msg: 'Manca la radice: la varianza è \\(\\Delta^2/12\\).' }],
            aiuti: ['La distribuzione è uniforme: qual è la sua deviazione standard?', `Larghezza totale \\(\\Delta=${fx(D, dec)}\\unit{${c.u}}\\), \\(\\sigma=\\Delta/\\sqrt{12}\\).`], soluzione: `<p>Distribuzione uniforme larga \\(\\Delta=${fx(D, dec)}\\unit{${c.u}}\\): \\[\\sigma=\\frac{\\Delta}{\\sqrt{12}}=\\frac{${fx(D, dec)}}{\\sqrt{12}}=${cs(s)}\\unit{${c.u}}\\] Lo stesso con la semi-ampiezza: \\(${fx(a, da)}/\\sqrt3\\).</p>` }] };
      } },

    { id: 'basi-triangolare', livello: 2, titolo: 'Differenza di due letture e triangolare', lezione: 'ep07-17',
      genera(r) {
        const diff = r() < .55, forme = k => ['Triangolare', 'Uniforme', 'Gaussiana'].map((t, i) => ({ t, ok: i === k, msg: i === k ? '' : ['', 'Per avere l’errore massimo servono due errori estremi insieme: è più raro di un errore piccolo.', 'Una gaussiana non ha un errore massimo: qui oltre un certo valore non si va.'][i] }));
        if (diff) {
          const c = r.scegli([{ f: 'La lunghezza di un’asta è la differenza fra due letture sulla stessa riga', u: 'mm', d: [1, .5], v: [30, 90], w: [240, 620] }, { f: 'La massa di un liquido è la differenza fra due pesate, a recipiente pieno e vuoto', u: 'g', d: [1, .1, .5], v: [60, 120], w: [260, 480] }, { f: 'La durata di un moto è la differenza fra due istanti letti su un orologio digitale', u: 's', d: [.1, .01, .2], v: [3, 9], w: [14, 40] }]), D = r.scegli(c.d), dec = D < .1 ? 2 : D < 1 ? 1 : 0, gr = z => +(Math.round(r.tra(...z, 3) / D) * D).toFixed(dec), a = gr(c.v), b = gr(c.w), s = D / rq(6);
          return { dati: { a, b, D }, testo: `<p>${c.f}: \\(${fx(b, dec)}\\) e \\(${fx(a, dec)}\\unit{${c.u}}\\). La risoluzione è \\(${fx(D, dec)}\\unit{${c.u}}\\); i due errori di lettura sono indipendenti e uniformi.</p>`,
            domande: [{ tipo: 'num', chiedi: 'Errore <b>massimo</b> sulla differenza.', nome: 'e_\\text{max}', unita: c.u, valore: D, tol: .01, errori: [{ v: D / 2, msg: 'Questo è l’errore massimo di <b>una</b> lettura. Nel caso peggiore i due si sommano.' }], aiuti: ['Ogni lettura sbaglia al massimo di mezza risoluzione.'], soluzione: `<p>Ogni lettura sbaglia al massimo di \\(\\Delta/2\\); nel caso peggiore i due errori si sommano: \\(\\pm\\Delta=\\pm${fx(D, dec)}\\unit{${c.u}}\\).</p>` },
            { tipo: 'scelta', chiedi: 'Che distribuzione ha l’errore sulla differenza?', opzioni: r.mescola(forme(0)), soluzione: '<p>Triangolare: gli errori piccoli si ottengono in molti modi, quelli estremi in uno solo.</p>' },
            { tipo: 'num', chiedi: 'Incertezza <b>standard</b> sulla differenza.', nome: '\\sigma', unita: c.u, valore: s, errori: [{ v: D / rq(12), msg: 'Questa è l’incertezza di una sola lettura: qui sono due.' }, { v: 2 * D / rq(12), msg: 'Le incertezze non si sommano: si sommano i quadrati.' }, { v: D, msg: 'Questo è l’errore massimo.' }], aiuti: ['Due strade: la triangolare su \\([-\\Delta,\\Delta]\\), oppure la somma in quadratura delle due uniformi.', '\\(\\sigma=\\Delta/\\sqrt6\\)'],
              soluzione: `<p>\\[\\sigma=\\sqrt{\\frac{\\Delta^2}{12}+\\frac{\\Delta^2}{12}}=\\frac{\\Delta}{\\sqrt6}=\\frac{${fx(D, dec)}}{\\sqrt6}=${cs(s)}\\unit{${c.u}}\\]</p>` }] };
        }
        const c = r.scegli([{ f: 'L’ago di un manometro', u: 'kPa', v: [140, 260], l: [2, 3, 4, 5, 6] }, { f: 'L’ago di un amperometro', u: 'mA', v: [30, 90], l: [1, 2, 3, 4] }, { f: 'La colonna di un termometro a liquido', u: '\\gradi C', ut: '°C', v: [18, 60], l: [1, 2, 3] }]), L = r.scegli(c.l), x = r.intero(...c.v), s = L / rq(6), ut = c.ut || c.u;
        return { dati: { giu: x - L, su: x + L }, testo: `<p>${c.f} trema fra \\(${x - L}\\) e \\(${x + L}\\unit{${c.u}}\\). Il valore al centro è il più probabile e la probabilità cala in linea retta fino a zero ai due estremi.</p>`,
          domande: [{ tipo: 'num', chiedi: 'Che valore riporti?', nome: 'x', unita: ut, valore: x, ...vic(x, .01), soluzione: `<p>Il centro: \\(${x}\\unit{${c.u}}\\).</p>` },
          { tipo: 'scelta', chiedi: 'Che distribuzione stai assumendo per l’errore?', opzioni: r.mescola([{ t: 'Triangolare', ok: true }, { t: 'Uniforme', msg: 'Nell’uniforme tutti i valori sono ugualmente probabili: qui il centro lo è di più.' }, { t: 'Gaussiana', msg: 'La gaussiana non arriva mai a zero: qui oltre i due estremi non si va.' }]), soluzione: '<p>Triangolare simmetrica: massimo al centro, zero agli estremi, lati rettilinei.</p>' },
          { tipo: 'num', chiedi: 'Incertezza standard.', nome: '\\sigma', unita: ut, valore: s, errori: [{ v: 2 * L / rq(6), msg: 'Nella formula va la <b>semi</b>-ampiezza \\(L\\), non la larghezza totale.' }, { v: L / rq(3), msg: 'Questa è l’uniforme sullo stesso intervallo: la triangolare è più concentrata.' }, { v: L, msg: 'Questo è l’errore massimo.' }, { v: L / 6, msg: 'Manca la radice: la varianza è \\(L^2/6\\).' }], aiuti: [`Semi-ampiezza \\(L=${L}\\unit{${c.u}}\\).`, '\\(\\sigma=L/\\sqrt6\\)'],
            soluzione: `<p>Su \\([-L,L]\\) la triangolare ha \\(\\sigma=\\dfrac{L}{\\sqrt6}=\\dfrac{${L}}{\\sqrt6}=${cs(s)}\\unit{${c.u}}\\). Con l’uniforme sarebbe \\(L/\\sqrt3=${cs(L / rq(3))}\\unit{${c.u}}\\).</p>` }] };
      } },

    { id: 'basi-bias', livello: 2, titolo: 'Trovare e correggere un errore sistematico', lezione: 'ep01-15',
      genera(r) {
        const c = r.scegli([{ f: 'una bilancia', o: 'una massa campione', q: 'un pacco', u: 'g', x: [100, 200, 500], d: 1, s: .8, y: [140, 420] }, { f: 'un calibro', o: 'un blocchetto campione', q: 'un cilindro', u: 'mm', x: [10, 20, 25], d: 2, s: .03, y: [8, 24] }, { f: 'un voltmetro', o: 'una tensione di riferimento', q: 'una batteria', u: 'V', x: [5, 10], d: 2, s: .02, y: [3, 9] }, { f: 'un termometro', o: 'una cella a temperatura nota', q: 'un bagno d’olio', u: '\\gradi C', ut: '°C', x: [25, 50], d: 1, s: .2, y: [28, 70] }]), X = r.scegli(c.x), N = r.intero(4, 9), ut = c.ut || c.u;
        const s = +(c.s * r.tra(.8, 1.3, 2)).toPrecision(2), b = +(r.scegli([-1, 1]) * r.tra(2, 5, 1) * c.s).toFixed(c.d + 1), m = +(X + b).toFixed(c.d + 1), y = r.tra(...c.y, c.d), k = y - b, t = s * rq(1 + 1 / N), B = fx(b, c.d + 1);
        return { dati: { X, N, m, s, y }, testo: `<p>Controlli ${c.f} con ${c.o} da \\(${X}\\unit{${c.u}}\\), nota con incertezza trascurabile. Con ${N} letture trovi media \\(${fx(m, c.d + 1)}\\unit{${c.u}}\\) e deviazione standard \\(s=${cs(s, 2)}\\unit{${c.u}}\\). Lo scostamento è lo stesso su tutta la scala.</p>`,
          domande: [{ tipo: 'num', chiedi: 'Stima l’errore sistematico (bias), con il segno.', nome: '\\eta', unita: ut, valore: b, tol: .03, aiuti: ['Bias = media delle letture meno valore di riferimento.'], soluzione: `<p>\\(\\eta=\\bar x-x^*=${fx(m, c.d + 1)}-${X}=${B}\\unit{${c.u}}\\): lo strumento segna ${b > 0 ? 'troppo' : 'troppo poco'}.</p>` },
          { tipo: 'num', chiedi: `Ora misuri ${c.q} <b>una volta</b> e leggi \\(${fx(y, c.d)}\\unit{${c.u}}\\). Qual è il valore corretto dal bias?`, nome: 'x_\\text{corr}', unita: ut, valore: k, ...vic(k, .12 * Math.abs(b)), errori: [{ v: y + b, msg: 'Il segno è al contrario: il bias va <b>sottratto</b> dalla lettura.' }, { v: y, msg: 'Questa è la lettura: il bias lo conosci, quindi va tolto.' }], aiuti: [b > 0 ? 'Lo strumento segna troppo: il valore vero è più piccolo della lettura.' : 'Lo strumento segna troppo poco: il valore vero è più grande della lettura.'],
            soluzione: `<p>\\(x_\\text{corr}=${fx(y, c.d)}-(${B})=${fx(k, c.d + 1)}\\unit{${c.u}}\\)</p>` },
          { tipo: 'num', chiedi: 'Incertezza del valore corretto: una singola lettura, meno un bias noto con la sua incertezza.', nome: '\\sigma', unita: ut, valore: t, tol: .015, errori: [{ v: s, msg: `Anche il bias è incerto: è una media di ${N} letture, con incertezza \\(s/\\sqrt{${N}}\\).` }, { v: s / rq(N), msg: 'Questa è solo l’incertezza del bias: manca quella della lettura.' }, { v: s + s / rq(N), msg: 'Le due incertezze si sommano in quadratura.' }, { v: s * rq(2), msg: 'Il bias viene da una media: la sua incertezza è \\(s/\\sqrt N\\), non \\(s\\).' }],
            aiuti: [`La lettura ha incertezza \\(s\\), il bias \\(s/\\sqrt{${N}}\\).`, 'È una differenza di grandezze indipendenti: somma in quadratura.'], soluzione: `<p>\\[\\sigma=\\sqrt{s^2+\\frac{s^2}{${N}}}=\\sqrt{${cs(s, 2)}^2+${cs(s / rq(N))}^2}=${cs(t)}\\unit{${c.u}}\\]</p>` }] };
      } },

    { id: 'basi-calibra', livello: 2, titolo: 'Calibrazione con due punti noti', lezione: 'ep01-15',
      genera(r) {
        const c = r.scegli([{ f: 'Un termometro senza certificato', a: 'nel ghiaccio che fonde (\\(0\\unit{\\gradi C}\\))', b: 'nell’acqua che bolle (\\(100\\unit{\\gradi C}\\))', u: '\\gradi C', ut: '°C', R: 100, d: 1, q: 'un bicchiere di tè' }, { f: 'Un dinamometro', a: 'quando è scarico', b: 'con un peso campione da \\(20\\unit{N}\\)', u: 'N', R: 20, d: 2, q: 'una borraccia' }, { f: 'Un sensore di sovrappressione', a: 'aperto all’aria (\\(0\\unit{kPa}\\))', b: 'collegato a un riferimento da \\(50\\unit{kPa}\\)', u: 'kPa', R: 50, d: 1, q: 'una camera d’aria poco gonfia' }]), ut = c.ut || c.u;
        const z = +(r.scegli([-1, 1]) * r.tra(.008, .03, 4) * c.R).toFixed(c.d), k0 = 1 + r.scegli([-1, 1]) * r.tra(.03, .08, 3), w = +(z + k0 * c.R).toFixed(c.d), y = +(z + k0 * c.R * r.tra(.4, .75, 3)).toFixed(c.d), k = (w - z) / c.R, x = (y - z) / k, a = .0022 * c.R; if ([y - z, y / k, (y - z) * k, y].some(e => Math.abs(e - x) < 2 * a)) return this.genera(r);
        return { dati: { R: c.R, z, w, y }, testo: `<p>${c.f} segna \\(${fx(z, c.d)}\\unit{${c.u}}\\) ${c.a} e \\(${fx(w, c.d)}\\unit{${c.u}}\\) ${c.b}. Fra i due punti la risposta è lineare.</p>`,
          domande: [{ tipo: 'num', chiedi: 'Di quanto cresce la lettura per ogni unità della grandezza vera?', nome: 'k', valore: k, tol: .004, errori: [{ v: w / c.R, msg: 'Prima va tolto lo zero: anche a grandezza nulla lo strumento non segna 0.' }, { v: 1 / k, msg: 'È il rapporto rovesciato: variazione della <b>lettura</b> diviso variazione della grandezza vera.' }], aiuti: ['È la pendenza della retta di calibrazione.', `\\(k=\\dfrac{${fx(w, c.d)}-(${fx(z, c.d)})}{${c.R}}\\)`],
            soluzione: `<p>\\[k=\\frac{${fx(w, c.d)}-(${fx(z, c.d)})}{${c.R}-0}=${fx(k, 4)}\\]</p>` },
          { tipo: 'num', chiedi: `Per ${c.q} lo strumento segna \\(${fx(y, c.d)}\\unit{${c.u}}\\). Quanto vale davvero la grandezza?`, nome: 'x', unita: ut, valore: x, ...vic(x, a), errori: [{ v: y - z, msg: 'Hai corretto solo lo zero: anche la pendenza della scala è sbagliata.' }, { v: y / k, msg: 'Hai corretto solo la pendenza: prima va tolto lo zero.' }, { v: (y - z) * k, msg: 'Per tornare dalla lettura al valore vero si <b>divide</b> per la pendenza.' }, { v: y, msg: 'Questa è la lettura, non ancora corretta.' }], aiuti: ['Lettura \\(=z+k\\,x\\): ricava \\(x\\).'],
            soluzione: `<p>Lettura \\(=z+kx\\), quindi \\[x=\\frac{${fx(y, c.d)}-(${fx(z, c.d)})}{${fx(k, 4)}}=${fx(x, c.d + 1)}\\unit{${c.u}}\\]</p>` }] };
      } },

    { id: 'basi-precisione', livello: 2, titolo: 'Preciso o accurato? Due strumenti a confronto', lezione: 'ep01-14',
      genera(r) {
        const c = r.scegli([{ f: 'Un blocchetto campione è lungo', y: 'L', u: 'mm', X: [20, 25, 50], d: 2, s: .02 }, { f: 'Una massa campione vale', y: 'm', u: 'g', X: [50, 100, 200], d: 1, s: .2 }, { f: 'Una sorgente di riferimento fornisce', y: 'V', u: 'V', X: [2, 5, 10], d: 3, s: .004 }]), X = r.scegli(c.X), inv = r() < .5, N = 5;
        const P = r.campione(N, X + r.scegli([-1, 1]) * r.tra(3, 5, 1) * c.s, c.s, c.d), Q = r.campione(N, X, 3 * c.s, c.d), [A, B] = inv ? [Q, P] : [P, Q], sA = devst(A), sB = devst(B), bA = media(A) - X, bB = media(B) - X;
        if (devst(P) < .5 * c.s || devst(Q) < 2 * devst(P) || Math.abs(media(P) - X) < 2.5 * Math.abs(media(Q) - X) || Math.abs(media(Q) - X) < .2 * c.s) return this.genera(r);
        const ab = (k, m) => ['A', 'B'].map((t, i) => ({ t: 'Strumento ' + t, ok: i === k, msg: i === k ? '' : m })), pr = inv ? 1 : 0, ac = 1 - pr;
        return { dati: { X, A, B }, testo: `<p>${c.f} \\(${X}\\unit{${c.u}}\\), con incertezza trascurabile. Lo misuri ${N} volte con due strumenti:</p>${tabella([['i', 1, 2, 3, 4, 5], [`A [${c.u}]`, ...A.map(v => fx(v, c.d))], [`B [${c.u}]`, ...B.map(v => fx(v, c.d))]])}`,
          domande: [{ tipo: 'num', chiedi: 'Deviazione standard delle misure di A.', nome: 's_A', unita: c.u, valore: sA, tol: .04, errori: [{ v: sA * rq(.8), msg: 'Hai diviso per \\(N\\): va \\(N-1\\).' }, { v: sA / rq(N), msg: 'Questa è l’incertezza della media.' }, { v: rq(A.reduce((t, v) => t + (v - X) ** 2, 0) / 4), msg: 'Gli scarti si prendono dalla <b>media</b> delle misure, non dal valore di riferimento.' }],
            aiuti: ['Prima la media, poi gli scarti.'], soluzione: `<p>\\(\\bar x_A=${fx(media(A), c.d + 1)}\\unit{${c.u}}\\), \\(s_A=${cs(sA)}\\unit{${c.u}}\\).</p>` },
          { tipo: 'num', chiedi: 'Bias di A, con il segno.', nome: '\\eta_A', unita: c.u, valore: bA, tol: .03, ass: .15 * c.s, aiuti: ['Media meno valore di riferimento.'], soluzione: `<p>\\(\\eta_A=${fx(media(A), c.d + 1)}-${X}=${fx(bA, c.d + 1)}\\unit{${c.u}}\\)</p>` },
          { tipo: 'scelta', chiedi: 'Quale strumento è più <b>preciso</b>?', opzioni: ab(pr, 'La precisione riguarda la dispersione: guarda quale ha la \\(s\\) più piccola.'), soluzione: `<p>\\(s_A=${cs(sA, 2)}\\unit{${c.u}}\\), \\(s_B=${cs(sB, 2)}\\unit{${c.u}}\\): è più preciso ${'AB'[pr]}, che ha la dispersione minore.</p>` },
          { tipo: 'scelta', chiedi: 'Quale strumento è più <b>accurato</b>?', opzioni: ab(ac, 'L’accuratezza riguarda la distanza della media dal valore vero.'), soluzione: `<p>\\(\\eta_A=${fx(bA, c.d + 1)}\\unit{${c.u}}\\), \\(\\eta_B=${fx(bB, c.d + 1)}\\unit{${c.u}}\\): è più accurato ${'AB'[ac]}. Con una calibrazione, però, ${'AB'[pr]} diventerebbe il migliore: un bias costante si può togliere, la dispersione no.</p>` }] };
      } },

    { id: 'basi-quale', livello: 2, titolo: 'Quale incertezza? Singola misura o media', lezione: 'ep06-14',
      genera(r) {
        const g = r.scegli(G), N = r.scegli([9, 10, 12, 16, 20, 25, 30]), s = +(g.s * r.tra(.7, 1.5, 2)).toPrecision(2), M = r.scegli([3, 4, 5, 6].filter(m => m < N / 1.8)), m = r.tra(...g.m, g.d + 1), sing = `\\(s_${g.y}\\), della singola misura`, med = `\\(s_${g.y}/\\sqrt{${N}}\\), della media di ${N}`, k = r.intero(0, 6);
        const Q = [['Domani farai <b>una sola</b> misura, con lo stesso strumento e la stessa procedura. Che incertezza avrà?', 0], ['Vuoi riportare nella relazione la <b>miglior stima</b> della grandezza. Con quale incertezza?', 1], ['Di quanto dista tipicamente <b>una misura</b> dalla media?', 0], ['Vuoi confrontare la tua miglior stima con il valore di un altro laboratorio. Quale incertezza metti nel confronto?', 1], ['Quale numero descrive la <b>larghezza dell’istogramma</b> delle tue misure?', 0], [`Un compagno rifarà l’esperimento con sole <b>${M}</b> misure e ne prenderà la media. Che incertezza avrà la sua media?`, 2], ['Devi usare la tua media in una formula per ricavare un’altra grandezza. Quale incertezza propaghi?', 1]][k], v = [s, s / rq(N), s / rq(M)];
        const msg = ['\\(s\\) descrive la singola misura.', `Dividere per \\(\\sqrt{${N}}\\) vale solo per la media delle tue ${N} misure.`, `Le misure di cui si fa la media qui non sono ${M}.`], op = [sing, med, `\\(s_${g.y}/\\sqrt{${M}}\\), della media di ${M}`];
        return { dati: { N, M, s, k }, testo: `<p>Hai misurato ${N} volte ${g.f}: \\(\\bar ${g.y}=${fx(m, g.d + 1)}\\unit{${g.u}}\\), \\(s_${g.y}=${cs(s, 2)}\\unit{${g.u}}\\).</p><p>${Q[0]}</p>`,
          domande: [{ tipo: 'scelta', chiedi: 'Quale incertezza serve?', opzioni: r.mescola(op.map((t, i) => ({ t, ok: i === Q[1], msg: i === Q[1] ? '' : msg[i] }))), aiuti: ['Chiediti: sto parlando di <b>un</b> dato o di <b>una media</b>? E di quanti dati?'], soluzione: `<p>${['Si parla di un singolo dato: la dispersione tipica è \\(s\\), qualunque sia il numero di misure fatte.', `La miglior stima è la media di ${N} misure: la sua incertezza è \\(s/\\sqrt{${N}}\\).`, `Lo strumento è lo stesso, quindi \\(s\\) non cambia, ma la media è di ${M} dati: \\(s/\\sqrt{${M}}\\).`][Q[1]]}</p>` },
          { tipo: 'num', chiedi: 'Quanto vale?', nome: '\\sigma', unita: g.ut, valore: v[Q[1]], errori: [0, 1, 2].filter(i => i !== Q[1]).map(i => ({ v: v[i], msg: msg[i] })).concat({ v: s / N, msg: 'Si divide per \\(\\sqrt N\\), non per \\(N\\).' }), soluzione: `<p>\\(${Q[1] ? `\\dfrac{${cs(s, 2)}}{\\sqrt{${Q[1] === 1 ? N : M}}}=` : `s_${g.y}=`}${Q[1] ? cs(v[Q[1]]) : cs(s, 2)}\\unit{${g.u}}\\)</p>` }] };
      } },

    { id: 'basi-sistematico', livello: 3, titolo: 'A che cosa serve ripetere: casuale e sistematico', lezione: 'ep06-19', sim: 4,
      genera(r) {
        const g = r.scegli(G), N = r.scegli([9, 16, 25, 36, 49]), s = +(g.s * r.tra(.7, 1.5, 2)).toPrecision(2), m = r.tra(...g.m, g.d + 1), a = s / rq(N), perc = r() < .5, p = perc ? +(100 * a * r.tra(.7, 2.2, 2) / m).toPrecision(1) : 0, c = perc ? p / 100 * m : +(a * r.tra(.7, 2.2, 2)).toPrecision(1), k = r.scegli([4, 9, 16, 25]), t = q2(a, c), t2 = q2(a / rq(k), c);
        if (c / a < .6 || c / a > 2.6) return this.genera(r);
        const cal = perc ? `una taratura con incertezza standard pari ${alPerc(p)} del valore misurato` : `una taratura con incertezza standard \\(${cs(c, 1)}\\unit{${g.u}}\\)`, pp = perc ? `\\(${p}\\%\\) di \\(${fx(m, g.d + 1)}\\) è \\(${cs(c)}\\unit{${g.u}}\\). ` : '';
        return { dati: { N, s, m, k, p, c: perc ? null : c }, testo: `<p>Hai misurato ${N} volte ${g.f}: \\(\\bar ${g.y}=${fx(m, g.d + 1)}\\unit{${g.u}}\\), \\(s_${g.y}=${cs(s, 2)}\\unit{${g.u}}\\). Lo strumento ha ${cal}, uguale per tutte le misure.</p>`,
          domande: [{ tipo: 'num', chiedi: 'Quante volte l’incertezza casuale della media è più piccola di quella della singola misura?', nome: `s_${g.y}/s_{\\bar ${g.y}}`, valore: rq(N), tol: .005, errori: [{ v: N, msg: 'Il fattore è \\(\\sqrt N\\), non \\(N\\).' }, { v: rq(N - 1), msg: 'Il fattore è \\(\\sqrt N\\): \\(N-1\\) sta dentro \\(s\\).' }], soluzione: `<p>\\(\\sqrt{${N}}=${rq(N)}\\) volte: \\(s_{\\bar ${g.y}}=${cs(s, 2)}/${rq(N)}=${cs(a)}\\unit{${g.u}}\\).</p>` },
          { tipo: 'num', chiedi: 'Incertezza totale della media, casuale e di taratura insieme.', nome: '\\sigma_\\text{tot}', unita: g.ut, valore: t, tol: .025, errori: [{ v: q2(a, c / rq(N)), msg: 'La taratura è comune a tutte le misure: non si riduce con \\(\\sqrt N\\).' }, { v: a + c, msg: 'Le due incertezze sono indipendenti: si sommano in quadratura.' }, { v: q2(s, c), msg: 'Per la media la parte casuale è \\(s/\\sqrt N\\), non \\(s\\).' }, { v: a, msg: 'Manca la parte sistematica.' }],
            aiuti: ['La parte casuale scende con \\(\\sqrt N\\), quella di taratura no.', '\\(\\sigma_\\text{tot}=\\sqrt{s_{\\bar x}^2+\\sigma_\\text{tar}^2}\\)'], soluzione: `<p>${pp}\\[\\sigma_\\text{tot}=\\sqrt{${cs(a)}^2+${cs(c)}^2}=${cs(t)}\\unit{${g.u}}\\]</p>` },
          { tipo: 'num', chiedi: `Quanto diventerebbe l’incertezza totale con ${k * N} misure?`, nome: '\\sigma_\\text{tot}', unita: g.ut, valore: t2, tol: .025, errori: [{ v: t / rq(k), msg: 'Solo la parte casuale scende: quella di taratura resta com’è.' }, { v: q2(a / k, c), msg: `Le misure sono ${k} volte tante: la parte casuale scende di \\(\\sqrt{${k}}\\).` }, { v: a / rq(k), msg: 'Manca la parte sistematica.' }], aiuti: [`La parte casuale diventa \\(${cs(a)}/\\sqrt{${k}}\\).`],
            soluzione: `<p>Parte casuale: \\(${cs(a)}/${rq(k)}=${cs(a / rq(k))}\\unit{${g.u}}\\). \\[\\sigma_\\text{tot}=\\sqrt{${cs(a / rq(k))}^2+${cs(c)}^2}=${cs(t2)}\\unit{${g.u}}\\] Hai fatto ${k} volte il lavoro e l’incertezza è scesa solo del \\(${fx(100 * (1 - t2 / t), 0)}\\%\\).</p>` },
          { tipo: 'scelta', chiedi: 'E con infinite misure?', opzioni: r.mescola([{ t: 'Resta l’incertezza di taratura', ok: true }, { t: 'L’incertezza totale va a zero', msg: 'Va a zero solo la parte casuale.' }, { t: 'Resta l’incertezza della singola misura', msg: 'Per la media la parte casuale è \\(s/\\sqrt N\\), che va a zero.' }]), soluzione: '<p>La parte casuale \\(s/\\sqrt N\\) va a zero, quella di taratura no. Per migliorare ancora serve una calibrazione migliore.</p>' }] };
      } },

    { id: 'basi-esame', livello: 3, titolo: 'Dai dati al risultato finale, passo per passo', lezione: 'ep01-20',
      genera(r) {
        const g = r.scegli(G), N = r.intero(5, 7), x = campione(r, g, N), m = media(x), s = devst(x), a = s / rq(N), c = +(a * r.tra(.45, .95, 2)).toPrecision(1), t = q2(a, c), q = (s / c) ** 2, M = Math.ceil(q), S = s * s * (N - 1);
        if (q - Math.floor(q) < .12 || M - q < .12 || c / a > 1.05 || c / a < .35) return this.genera(r);
        return { dati: { x, c }, testo: `<p>Hai misurato ${N} volte ${g.f}, nelle stesse condizioni:</p>${riga(g, x)}<p>Il certificato dello strumento dichiara un’incertezza standard di calibrazione \\(\\sigma_\\text{cal}=${cs(c, 1)}\\unit{${g.u}}\\), comune a tutte le misure.</p>`,
          domande: [{ tipo: 'num', chiedi: 'Media.', nome: `\\bar ${g.y}`, unita: g.ut, valore: m, ...vic(m, .06 * g.s), errori: [{ v: m * N / (N - 1), msg: 'Nella media si divide per \\(N\\), non per \\(N-1\\).' }], soluzione: `<p>\\(\\bar ${g.y}=\\dfrac{${fx(m * N, g.d)}}{${N}}=${fx(m, g.d + 2)}\\unit{${g.u}}\\)</p>` },
          { tipo: 'num', chiedi: 'Che incertezza casuale ha <b>una</b> di queste misure?', nome: `s_${g.y}`, unita: g.ut, scelteUnita: [g.ut, quad(g.ut), 'nessuna'], valore: s, tol: .03, errori: [{ v: s * rq((N - 1) / N), msg: 'Hai diviso per \\(N\\): va \\(N-1\\).' }, { v: a, msg: 'Questa è l’incertezza della media: per una singola misura vale \\(s\\).' }, { v: s * s, msg: 'Manca la radice: questa è la varianza.' }], aiuti: ['È la deviazione standard campionaria.'],
            soluzione: `<p>\\(\\sum_i(${g.y}_i-\\bar ${g.y})^2=${cs(S)}\\), quindi \\(s_${g.y}=\\sqrt{${cs(S)}/${N - 1}}=${cs(s)}\\unit{${g.u}}\\).</p>` },
          { tipo: 'num', chiedi: 'Incertezza casuale della media.', nome: `s_{\\bar ${g.y}}`, unita: g.ut, valore: a, tol: .03, errori: [{ v: s / N, msg: 'Si divide per \\(\\sqrt N\\).' }, { v: s / rq(N - 1), msg: 'Il termine \\(N-1\\) è già dentro \\(s\\): qui va \\(\\sqrt N\\).' }], soluzione: `<p>\\(s_{\\bar ${g.y}}=${cs(s)}/\\sqrt{${N}}=${cs(a)}\\unit{${g.u}}\\)</p>` },
          { tipo: 'ris', chiedi: 'Scrivi la miglior stima con l’incertezza totale, calibrazione compresa.', nome: g.y, unita: g.ut, valore: m, inc: t, erroriInc: [{ v: a, msg: 'Manca la calibrazione: va aggiunta in quadratura.' }, { v: a + c, msg: 'Somma in quadratura, non le incertezze.' }, { v: q2(s, c), msg: 'Per la miglior stima la parte casuale è \\(s/\\sqrt N\\).' }], aiuti: ['\\(\\sigma_\\text{tot}=\\sqrt{s_{\\bar x}^2+\\sigma_\\text{cal}^2}\\)', 'Poi arrotonda: una cifra sull’incertezza, due se la prima è 1.'],
            soluzione: `<p>\\[\\sigma_\\text{tot}=\\sqrt{${cs(a)}^2+${cs(c, 1)}^2}=${cs(t)}\\unit{${g.u}}\\] \\(${g.y}=${ris(m, t, g.u)}\\)</p>` },
          { tipo: 'num', chiedi: 'Quante misure servono, come minimo, perché l’incertezza casuale della media scenda sotto quella di calibrazione?', nome: 'N', valore: M, tol: 1e-4, errori: [{ v: M - 1, msg: 'Con questo numero la parte casuale è ancora appena più grande: arrotonda per eccesso.' }, { v: Math.ceil(s / c), msg: 'Manca il quadrato: \\(N>(s/\\sigma_\\text{cal})^2\\).' }], aiuti: ['Imponi \\(s/\\sqrt N<\\sigma_\\text{cal}\\).'],
            soluzione: `<p>\\[N>\\left(\\frac{${cs(s)}}{${cs(c, 1)}}\\right)^2=${fx(q, 1)}\\quad\\Rightarrow\\quad N=${M}\\] Oltre, ripetere serve sempre meno.</p>` }] };
      } }
  ]);
}
