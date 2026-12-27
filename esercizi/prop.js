/* Propagazione delle incertezze */
{
  const { cs, ris, risultato, tabella, media, devst, covar, somma, num } = E;
  const rad = g => g * Math.PI / 180, q2 = (...a) => Math.hypot(...a), rq = Math.sqrt;

  ESERCIZI('prop', [
    { id: 'prop-lineare', livello: 1, titolo: 'Una variabile, relazione lineare', lezione: 'ep09',
      genera(r) {
        const T = r.tra(18, 32, 1), s = r.tra(.2, .9, 1);
        return { dati: { T, s }, testo: `<p>Un termometro segna \\(T_C=(${num(T, 1)}\\pm${num(s, 1)})\\unit{\\gradi C}\\). La conversione in Fahrenheit è \\(T_F=1.8\\,T_C+32\\).</p>`,
          domande: [{ tipo: 'num', chiedi: 'Quanto vale l’incertezza su \\(T_F\\)?', nome: '\\sigma_{T_F}', valore: 1.8 * s, unita: '°F', errori: [{ v: 1.8 * s + 32, msg: 'La costante additiva sposta il valore ma non allarga l’incertezza: il 32 non c’entra.' }, { v: s, msg: 'Hai lasciato l’incertezza com’era: va moltiplicata per il coefficiente di \\(T_C\\).' }, { v: 3.24 * s, msg: 'Al quadrato va la varianza: \\(\\sigma^2\\) si moltiplica per \\(1.8^2\\), \\(\\sigma\\) per \\(1.8\\).' }],
            aiuti: ['Per \\(y=a+bx\\) vale \\(\\var(y)=b^2\\var(x)\\).'], soluzione: `<p>\\(\\sigma_{T_F}=|1.8|\\,\\sigma_{T_C}=1.8\\cdot${num(s, 1)}=${cs(1.8 * s)}\\unit{\\gradi F}\\). Il termine \\(+32\\) sposta tutto, non allarga.</p>` }] };
      } },

    { id: 'prop-potenza', livello: 1, titolo: 'Una variabile: volume di una sfera',
      genera(r) {
        const d = r.tra(12, 48, 1), s = r.scegli([.1, .2, .3, .5]), V = Math.PI * d ** 3 / 6, sV = Math.PI * d * d / 2 * s, R = risultato(V, sV);
        return { dati: { d, s }, testo: `<p>Il diametro di una sfera è \\(d=(${num(d, 1)}\\pm${num(s, 1)})\\unit{mm}\\). Il volume è \\(V=\\frac{\\pi}{6}d^3\\).</p>`,
          domande: [{ tipo: 'num', chiedi: 'Incertezza <b>relativa</b> sul volume, in percento.', nome: '\\sigma_V/V', unita: '%', valore: 300 * s / d, errori: [{ v: 100 * s / d, msg: 'Questa è l’incertezza relativa sul diametro. Il volume va come \\(d^3\\): l’esponente moltiplica.' }, { v: 100 * rq(3) * s / d, msg: 'Non è \\(\\sqrt3\\): i tre fattori \\(d\\) sono la <b>stessa</b> misura, non tre misure indipendenti.' }],
            aiuti: ['Per una potenza \\(z=k\\,x^n\\): \\(\\sigma_z/|z|=|n|\\,\\sigma_x/|x|\\).'], soluzione: `<p>\\[\\frac{\\sigma_V}{V}=3\\,\\frac{\\sigma_d}{d}=3\\cdot\\frac{${num(s, 1)}}{${num(d, 1)}}=${cs(300 * s / d)}\\%\\]</p>` },
          { tipo: 'num', chiedi: 'Incertezza <b>assoluta</b> sul volume.', nome: '\\sigma_V', unita: 'mm³', valore: sV, errori: [{ v: Math.PI * d ** 3 / 6 * s / d, msg: 'Manca il 3 che scende dalla derivata di \\(d^3\\).' }], aiuti: ['\\(\\dfrac{dV}{dd}=\\frac{\\pi}{2}d^2\\), oppure moltiplica l’incertezza relativa per \\(V\\).'],
            soluzione: `<p>\\(V=\\frac{\\pi}{6}(${num(d, 1)})^3=${cs(V, 4)}\\unit{mm^3}\\) e \\[\\sigma_V=\\frac{\\pi}{2}d^2\\,\\sigma_d=${cs(sV)}\\unit{mm^3}\\]</p>` }] };
      } },

    { id: 'prop-somma', livello: 1, titolo: 'Somma o differenza di due misure',
      genera(r) {
        const a = r.tra(80, 180, 1), b = r.tra(15, 60, 1), sa = r.tra(.2, 1.5, 1), sb = r.tra(.2, 1.5, 1), v = a - b, s = q2(sa, sb);
        return { dati: { a, b, sa, sb }, testo: `<p>La massa di un becher pieno è \\(m_1=(${num(a, 1)}\\pm${num(sa, 1)})\\unit{g}\\), quella del becher vuoto \\(m_2=(${num(b, 1)}\\pm${num(sb, 1)})\\unit{g}\\). Le due misure sono indipendenti.</p>`,
          domande: [{ tipo: 'ris', chiedi: 'Scrivi la massa del liquido con la sua incertezza, arrotondata bene.', nome: 'm', valore: v, inc: s, unita: 'g', erroriInc: [{ v: Math.abs(sa - sb), msg: 'Anche in una differenza le incertezze <b>non si sottraggono</b>: si sommano i quadrati.' }, { v: sa + sb, msg: 'Hai sommato le incertezze: quello è l’errore massimo. Con misure indipendenti si sommano i quadrati.' }, { v: s * s, msg: 'Manca la radice quadrata.' }],
            aiuti: ['Le derivate sono \\(+1\\) e \\(-1\\): al quadrato il segno sparisce.', '\\(\\sigma_m=\\sqrt{\\sigma_1^2+\\sigma_2^2}\\).'], soluzione: `<p>\\(m=${num(a, 1)}-${num(b, 1)}=${num(v, 1)}\\unit{g}\\) \\[\\sigma_m=\\sqrt{${num(sa, 1)}^2+${num(sb, 1)}^2}=${cs(s)}\\unit{g}\\] Quindi \\(m=${ris(v, s, 'g')}\\).</p>` }] };
      } },

    { id: 'prop-prodotto', livello: 2, titolo: 'Prodotti e quozienti: incertezze relative',
      genera(r) {
        const m = r.tra(150, 420, 0), sm = r.tra(1, 6, 0), D = r.tra(2.2, 4.6, 2), sD = r.scegli([.01, .02, .03, .05]), h = r.tra(6, 14, 1), sh = r.scegli([.1, .2]);
        const rho = 4 * m / (Math.PI * D * D * h), a = sm / m, b = 2 * sD / D, c = sh / h, rel = q2(a, b, c), nomi = ['la massa', 'il diametro', 'l’altezza'], v = [a, b, c], k = v.indexOf(Math.max(...v)), ordin = [...v].sort((x, y) => y - x);
        if (ordin[1] / ordin[0] > .9) return this.genera(r);
        return { dati: { m, sm, D, sD, h, sh }, testo: `<p>La densità di un cilindro si ottiene da \\(\\rho=\\dfrac{4m}{\\pi D^2h}\\), con misure indipendenti:</p>${tabella([['', 'massa m', 'diametro D', 'altezza h'], ['valore', m + ' g', num(D, 2) + ' cm', num(h, 1) + ' cm'], ['incertezza', sm + ' g', num(sD, 2) + ' cm', num(sh, 1) + ' cm']])}`,
          domande: [{ tipo: 'num', chiedi: 'Incertezza relativa su \\(\\rho\\), in percento.', nome: '\\sigma_\\rho/\\rho', unita: '%', valore: 100 * rel, tol: .03, errori: [{ v: 100 * q2(a, b / 2, c), msg: 'Hai dimenticato che \\(D\\) è al quadrato: il suo contributo relativo va moltiplicato per 2.' }, { v: 100 * (a + b + c), msg: 'Hai sommato i contributi: per l’incertezza vanno sommati in quadratura.' }, { v: 100 * q2(a, b / rq(2), c), msg: 'L’esponente 2 va <b>dentro</b> il quadrato: \\((2\\sigma_D/D)^2\\).' }],
            aiuti: ['È un prodotto di potenze: non servono le derivate.', '\\(\\left(\\frac{\\sigma_\\rho}{\\rho}\\right)^2=\\left(\\frac{\\sigma_m}{m}\\right)^2+\\left(2\\frac{\\sigma_D}{D}\\right)^2+\\left(\\frac{\\sigma_h}{h}\\right)^2\\)'],
            soluzione: `<p>Contributi relativi: massa \\(${cs(100 * a)}\\%\\), diametro \\(2\\cdot${cs(100 * sD / D)}\\%=${cs(100 * b)}\\%\\), altezza \\(${cs(100 * c)}\\%\\). \\[\\frac{\\sigma_\\rho}{\\rho}=\\sqrt{${cs(100 * a)}^2+${cs(100 * b)}^2+${cs(100 * c)}^2}\\,\\%=${cs(100 * rel)}\\%\\]</p>` },
          { tipo: 'ris', chiedi: 'Scrivi \\(\\rho\\) con la sua incertezza.', nome: '\\rho', unita: 'g/cm³', valore: rho, inc: rho * rel, aiuti: ['Calcola \\(\\rho\\) e moltiplica per l’incertezza relativa.'], soluzione: `<p>\\(\\rho=${cs(rho, 4)}\\unit{g/cm^3}\\), \\(\\sigma_\\rho=${cs(rho, 4)}\\cdot${cs(rel)}=${cs(rho * rel)}\\unit{g/cm^3}\\): \\(\\rho=${ris(rho, rho * rel, 'g/cm^3')}\\).</p>` },
          { tipo: 'scelta', chiedi: 'Quale misura conviene migliorare per prima?', opzioni: nomi.map((t, i) => ({ t: t[0].toUpperCase() + t.slice(1), ok: i === k, msg: i === k ? '' : 'Confronta i contributi, esponente compreso: domina il più grande.' })), soluzione: `<p>Domina ${nomi[k]}: contributo \\(${cs(100 * v[k])}\\%\\). Sommando in quadratura, ridurre gli altri cambia poco.</p>` }] };
      } },

    { id: 'prop-derivate', livello: 2, titolo: 'Somme e prodotti insieme: servono le derivate',
      genera(r) {
        const A = r.intero(2, 6), B = r.intero(1, 4), x = r.tra(1.5, 5, 1), y = r.tra(2, 7, 1), sx = r.scegli([.1, .2]), sy = r.scegli([.1, .2, .3]), fx = A * y + B, fy = A * x, f = A * x * y + B * x, s = q2(fx * sx, fy * sy);
        const bt = B === 1 ? '' : B; return { dati: { A, B, x, y, sx, sy }, testo: `<p>Due misure indipendenti: \\(x=${num(x, 1)}\\pm${num(sx, 1)}\\) e \\(y=${num(y, 1)}\\pm${num(sy, 1)}\\). La grandezza che ti serve è \\(f=${A}xy+${bt}x\\).</p>`,
          domande: [{ tipo: 'num', chiedi: 'Quanto vale \\(\\partial f/\\partial x\\) nel punto misurato?', nome: '\\partial_xf', valore: fx, errori: [{ v: A * y, msg: 'Manca il pezzo che viene dal secondo termine: anche lì c’è \\(x\\).' }, { v: A * x, msg: 'Questa è la derivata rispetto a \\(y\\).' }], aiuti: ['Tieni \\(y\\) fissa e deriva solo rispetto a \\(x\\).'], soluzione: `<p>\\(\\partial f/\\partial x=${A}y+${B}=${cs(fx)}\\)</p>` },
          { tipo: 'num', chiedi: 'Incertezza su \\(f\\).', nome: '\\sigma_f', valore: s, tol: .025, errori: [{ v: Math.abs(fx * sx) + Math.abs(fy * sy), msg: 'Hai sommato i contributi invece dei loro quadrati.' }, { v: f * q2(sx / x, sy / y), msg: 'Le incertezze relative valgono solo per i prodotti di potenze: qui c’è anche una somma, e \\(x\\) compare due volte.' }, { v: q2(A * y * sx, fy * sy), msg: 'La derivata rispetto a \\(x\\) ha due pezzi.' }],
            aiuti: ['\\(\\sigma_f^2=(\\partial_xf\\,\\sigma_x)^2+(\\partial_yf\\,\\sigma_y)^2\\)', `\\(\\partial f/\\partial y=${A}x=${cs(fy)}\\)`], soluzione: `<p>\\(\\partial_xf=${cs(fx)}\\), \\(\\partial_yf=${A}x=${cs(fy)}\\). Contributi: \\(${cs(fx * sx)}\\) e \\(${cs(fy * sy)}\\). \\[\\sigma_f=\\sqrt{${cs(fx * sx)}^2+${cs(fy * sy)}^2}=${cs(s)}\\]</p>` }] };
      } },

    { id: 'prop-seno', livello: 2, titolo: 'Angoli: attenti ai radianti',
      genera(r) {
        const d = r.tra(1.2, 3.2, 2), sd = r.scegli([.01, .02]), t = r.tra(18, 62, 1), st = r.scegli([.2, .3, .5]), y = d * Math.sin(rad(t)), a = Math.sin(rad(t)) * sd, b = d * Math.cos(rad(t)) * rad(st), s = q2(a, b);
        return { dati: { d, sd, t, st }, testo: `<p>Un raggio percorre \\(d=(${num(d, 2)}\\pm${num(sd, 2)})\\unit{m}\\) con un’inclinazione \\(\\theta=(${num(t, 1)}\\pm${num(st, 1)})\\gradi\\). La quota raggiunta è \\(h=d\\sin\\theta\\). Le due misure sono indipendenti.</p>`,
          domande: [{ tipo: 'num', chiedi: 'Incertezza su \\(h\\), in <b>metri</b>.', nome: '\\sigma_h', unita: 'm', valore: s, tol: .03, errori: [{ v: q2(a, d * Math.cos(rad(t)) * st), msg: 'Hai lasciato \\(\\sigma_\\theta\\) in gradi. La derivata del seno è il coseno <b>solo</b> con l’angolo in radianti.' }, { v: y * q2(sd / d, st / t), msg: '\\(d\\sin\\theta\\) non è un prodotto di potenze di \\(\\theta\\): la scorciatoia delle incertezze relative qui non vale.' }, { v: q2(a, d * Math.sin(rad(t)) * rad(st)), msg: 'La derivata di \\(\\sin\\theta\\) è \\(\\cos\\theta\\).' }],
            aiuti: [`Converti: \\(\\sigma_\\theta=${num(st, 1)}\\cdot\\pi/180=${cs(rad(st))}\\unit{rad}\\).`, '\\(\\partial_dh=\\sin\\theta\\), \\(\\ \\partial_\\theta h=d\\cos\\theta\\).'],
            soluzione: `<p>\\(\\sigma_\\theta=${cs(rad(st))}\\unit{rad}\\). Contributi: \\(\\sin\\theta\\,\\sigma_d=${cs(a)}\\unit{m}\\), \\(d\\cos\\theta\\,\\sigma_\\theta=${cs(b)}\\unit{m}\\). \\[\\sigma_h=\\sqrt{(${cs(a)})^2+(${cs(b)})^2}=${cs(s)}\\unit{m}\\] Risultato: \\(h=${ris(y, s, 'm')}\\).</p>` }] };
      } },

    { id: 'prop-corr', livello: 2, titolo: 'Con la correlazione',
      genera(r) {
        const x = r.tra(3, 8, 1), y = r.tra(4, 12, 1), sx = r.scegli([.1, .2, .3]), sy = r.scegli([.2, .3, .4]), ro = r.scegli([-.9, -.8, -.6, -.5, .5, .6, .8, .9]), q = r() < .5, a = q ? 1 / y * sx : y * sx, b = q ? -x / y / y * sy : x * sy, z = q ? x / y : x * y, s = rq(a * a + b * b + 2 * ro * a * b), s0 = q2(a, b), giu = s < s0;
        return { dati: { x, y, sx, sy, ro, q: +q }, testo: `<p>Hai \\(x=${num(x, 1)}\\pm${num(sx, 1)}\\) e \\(y=${num(y, 1)}\\pm${num(sy, 1)}\\), con coefficiente di correlazione \\(r_{xy}=${num(ro, 1).replace('−', '-')}\\). Ti serve \\(z=${q ? 'x/y' : 'xy'}\\).</p>`,
          domande: [{ tipo: 'scelta', chiedi: 'Prima dei conti: rispetto al caso indipendente, l’incertezza su \\(z\\)…', opzioni: [{ t: 'diminuisce', ok: giu, msg: giu ? '' : 'Guarda il segno di \\(2\\,\\partial_xz\\,\\partial_yz\\,\\cov(x,y)\\).' }, { t: 'aumenta', ok: !giu, msg: !giu ? '' : 'Guarda il segno di \\(2\\,\\partial_xz\\,\\partial_yz\\,\\cov(x,y)\\).' }], soluzione: `<p>Le derivate hanno segno ${q ? 'opposto' : 'uguale'} e \\(r\\) è ${ro > 0 ? 'positivo' : 'negativo'}: il termine di covarianza è ${giu ? 'negativo, gli errori si compensano' : 'positivo, gli errori si rinforzano'}.</p>` },
          { tipo: 'num', chiedi: 'Incertezza su \\(z\\).', nome: '\\sigma_z', valore: s, tol: .03, errori: [{ v: s0, msg: 'Questa è l’incertezza <b>senza</b> correlazione.' }, { v: rq(a * a + b * b - 2 * ro * a * b), msg: 'Il segno del termine di covarianza è sbagliato: controlla i segni delle derivate.' }, { v: rq(Math.max(0, a * a + b * b + ro * a * b)), msg: 'Nel termine di covarianza manca il fattore 2.' }],
            aiuti: ['\\(\\cov(x,y)=r\\,\\sigma_x\\sigma_y\\)', '\\(\\sigma_z^2=(\\partial_xz\\,\\sigma_x)^2+(\\partial_yz\\,\\sigma_y)^2+2\\,\\partial_xz\\,\\partial_yz\\,\\cov(x,y)\\)'],
            soluzione: `<p>Contributi con segno: \\(a=\\partial_xz\\,\\sigma_x=${cs(a)}\\), \\(b=\\partial_yz\\,\\sigma_y=${cs(b)}\\). \\[\\sigma_z=\\sqrt{a^2+b^2+2r\\,ab}=${cs(s)}\\] Senza correlazione sarebbe \\(${cs(s0)}\\).</p>` }] };
      } },

    { id: 'prop-medie', livello: 3, titolo: 'Misure ripetute, miglior stima e singola misura', sim: 1,
      genera(r) {
        const N = r.intero(5, 6), L0 = r.tra(.6, 1.4, 2), T = r.campione(N, 2 * Math.PI * rq(L0 / 9.81), .025, 2); if (devst(T) < .012 || devst(T) > .05) return this.genera(r);
        const sL = r.scegli([.002, .003, .005]), m = media(T), sT = devst(T), sm = sT / rq(N), g = 4 * Math.PI ** 2 * L0 / m ** 2, a = sL / L0, b = 2 * sm / m, sg = g * q2(a, b), c = 2 * sT / m, s1 = g * q2(a, c);
        return { dati: { L: L0, sL, T }, testo: `<p>Un pendolo ha lunghezza \\(L=(${L0.toFixed(3)}\\pm${sL.toFixed(3)})\\unit{m}\\). Con lo stesso cronometro hai misurato ${N} volte il periodo:</p>${tabella([['i', ...T.map((_, i) => i + 1)], ['T [s]', ...T.map(t => t.toFixed(2))]])}<p>Vale \\(g=4\\pi^2L/T^2\\); \\(L\\) e \\(T\\) sono indipendenti.</p>`,
          domande: [{ tipo: 'num', chiedi: 'Media dei periodi.', nome: '\\bar T', unita: 's', valore: m, tol: .001, soluzione: `<p>\\(\\bar T=\\frac{1}{${N}}\\sum T_i=${num(m, 4)}\\unit{s}\\)</p>` },
          { tipo: 'num', chiedi: 'Deviazione standard campionaria di \\(T\\).', nome: 's_T', unita: 's', valore: sT, tol: .03, errori: [{ v: sT * rq((N - 1) / N), msg: 'Hai diviso per \\(N\\): nella deviazione standard va \\(N-1\\).' }, { v: sm, msg: 'Questa è l’incertezza della media.' }, { v: sT * sT, msg: 'Manca la radice: questa è la varianza.' }], aiuti: ['\\(s_T=\\sqrt{\\frac{\\sum(T_i-\\bar T)^2}{N-1}}\\)'], soluzione: `<p>\\(\\sum(T_i-\\bar T)^2=${cs(sT * sT * (N - 1))}\\unit{s^2}\\), quindi \\(s_T=\\sqrt{${cs(sT * sT * (N - 1))}/${N - 1}}=${cs(sT)}\\unit{s}\\).</p>` },
          { tipo: 'ris', chiedi: 'Miglior stima di \\(g\\) con la sua incertezza.', nome: 'g', unita: 'm/s²', valore: g, inc: sg, erroriInc: [{ v: s1, msg: 'Hai usato \\(s_T\\): per la miglior stima serve l’incertezza <b>della media</b>, \\(s_T/\\sqrt N\\).' }, { v: g * q2(a, b / 2), msg: 'Il periodo è al quadrato: il suo contributo relativo va moltiplicato per 2.' }],
            aiuti: ['È un prodotto di potenze: usa le incertezze relative.', '\\(\\frac{s_g}{g}=\\sqrt{\\left(\\frac{\\sigma_L}{L}\\right)^2+\\left(2\\frac{s_{\\bar T}}{\\bar T}\\right)^2}\\)'], soluzione: `<p>\\(g=4\\pi^2L/\\bar T^2=${cs(g, 4)}\\unit{m/s^2}\\), \\(s_{\\bar T}=s_T/\\sqrt{${N}}=${cs(sm)}\\unit{s}\\). \\[\\frac{s_g}{g}=\\sqrt{(${cs(a)})^2+(${cs(b)})^2}=${cs(sg / g)}\\] \\(s_g=${cs(sg)}\\unit{m/s^2}\\), quindi \\(g=${ris(g, sg, 'm/s^2')}\\).</p>` },
          { tipo: 'num', chiedi: 'Che incertezza avrebbe \\(g\\) se avessi misurato \\(T\\) <b>una sola volta</b>, con lo stesso strumento?', nome: 's_g', unita: 'm/s²', valore: s1, tol: .04, errori: [{ v: sg, msg: 'Questa è quella della miglior stima. Per una singola misura il periodo ha incertezza \\(s_T\\).' }, { v: sg * rq(N), msg: 'Non basta moltiplicare tutto per \\(\\sqrt N\\): l’incertezza di \\(L\\) resta la stessa.' }], aiuti: ['Al posto di \\(s_{\\bar T}\\) va \\(s_T\\). \\(L\\) non cambia.'], soluzione: `<p>\\[s_g=g\\sqrt{\\left(\\frac{\\sigma_L}{L}\\right)^2+\\left(2\\frac{s_T}{\\bar T}\\right)^2}=${cs(s1)}\\unit{m/s^2}\\]</p>` }] };
      } },

    { id: 'prop-derivato', livello: 3, titolo: 'Campione derivato e correlazione nascosta nei dati', sim: 1,
      genera(r) {
        const N = 5, I = [], V = [], R0 = r.intero(18, 60), I0 = r.tra(.12, .3, 3); for (let i = 0; i < N; i++) { const q = r.gauss(I0, I0 * .03); I.push(+q.toFixed(4)); V.push(+(R0 * q * (1 + r.gauss(0, .008))).toFixed(3)); }
        const ro = covar(V, I) / devst(V) / devst(I); if (!(ro > .7 && ro < .995)) return this.genera(r);
        const mV = media(V), mI = media(I), sV = devst(V) / rq(N), sI = devst(I) / rq(N), Ri = V.map((v, i) => v / I[i]), mR = media(Ri), sR = devst(Ri) / rq(N), a = sV / mI, b = -mV / mI ** 2 * sI, s0 = q2(a, b), s = rq(a * a + b * b + 2 * ro * a * b);
        if (sR < .002 * mR) return this.genera(r);
        return { dati: { V, I }, testo: `<p>Per trovare una resistenza \\(R=V/I\\) misuri insieme tensione e corrente, ${N} volte:</p>${tabella([['i', 1, 2, 3, 4, 5], ['V [V]', ...V.map(x => x.toFixed(3))], ['I [A]', ...I.map(x => x.toFixed(4))]])}<p>L’alimentatore è instabile: quando la tensione sale, sale anche la corrente.</p>`,
          domande: [{ tipo: 'ris', chiedi: 'Calcola \\(R_i=V_i/I_i\\) per ogni coppia e da lì la miglior stima di \\(R\\) (campione derivato).', nome: 'R', unita: 'Ω', valore: mR, inc: sR, erroriInc: [{ v: sR * rq(N), msg: 'Questa è \\(s_R\\), l’incertezza della singola misura: per la media dividi per \\(\\sqrt N\\).' }, { v: s0, msg: 'Questa è la propagazione con \\(V\\) e \\(I\\) indipendenti: qui ti chiedo il campione derivato.' }], aiuti: ['Aggiungi una riga \\(R_i\\) alla tabella, poi media e deviazione standard.'],
            soluzione: `<p>\\(R_i=${Ri.map(x => cs(x, 4)).join(',\\ ')}\\unit{\\Omega}\\)</p><p>\\(\\bar R=${cs(mR, 4)}\\unit{\\Omega}\\), \\(s_R=${cs(sR * rq(N))}\\unit{\\Omega}\\), \\(s_{\\bar R}=s_R/\\sqrt5=${cs(sR)}\\unit{\\Omega}\\): \\(R=${ris(mR, sR, '\\Omega')}\\).</p>` },
          { tipo: 'num', chiedi: 'Ora propaga con le medie trattando \\(V\\) e \\(I\\) come <b>indipendenti</b>: che incertezza trovi?', nome: 's_{\\hat R}', unita: 'Ω', valore: s0, tol: .04, errori: [{ v: s0 * rq(N), msg: 'Usa le incertezze delle medie, non delle singole misure.' }], aiuti: ['\\(\\frac{s_R}{R}=\\sqrt{\\left(\\frac{s_{\\bar V}}{\\bar V}\\right)^2+\\left(\\frac{s_{\\bar I}}{\\bar I}\\right)^2}\\)'], soluzione: `<p>\\(s_{\\bar V}=${cs(sV)}\\unit{V}\\), \\(s_{\\bar I}=${cs(sI)}\\unit{A}\\): \\[s_{\\hat R}=${cs(mV / mI, 4)}\\sqrt{(${cs(sV / mV)})^2+(${cs(sI / mI)})^2}=${cs(s0)}\\unit{\\Omega}\\]</p>` },
          { tipo: 'scelta', chiedi: 'Perché il secondo numero è più grande?', opzioni: r.mescola([{ t: 'Perché ignora la correlazione positiva fra \\(V\\) e \\(I\\), che nel rapporto si compensa', ok: true }, { t: 'Perché il campione derivato usa più dati', msg: 'I dati sono gli stessi.' }, { t: 'Perché \\(V/I\\) non è lineare', msg: 'La non linearità sposta appena il valore centrale: qui l’effetto grande è un altro.' }]), soluzione: `<p>Qui \\(r_{VI}=${num(ro, 2)}\\) e le derivate di \\(V/I\\) hanno segni opposti: il termine di covarianza è negativo. Aggiungendolo si trova \\(${cs(s)}\\unit{\\Omega}\\), come con il campione derivato.</p>` }] };
      } }
  ]);
}
