/* Esercitazioni: generatori con numeri sempre nuovi, correzione, aiuti, allenamento adattivo e simulazione.
   Per aggiungere esercizi vedi esercizi/ISTRUZIONI.md. */
{
  const { caso } = M;
  /* ---------- tipi di esercizio, nell'ordine in cui conviene impararli ---------- */
  /* esame: dove esce al parziale (pesa di più nell'allenamento); nota: solo un'etichetta */
  const TIPI = [
    { id: 'basi', nome: 'Scrivere e stimare una misura', testo: 'Cifre significative, media, deviazione standard, incertezza della media.', ep: 'ep01', nota: 'serve in tutti gli esercizi' },
    { id: 'istogrammi', nome: 'Istogramma e gaussiana sui dati', testo: 'Moda, mediana, media e s da una tabella, gaussiana sovrapposta, quartili.', ep: 'ep02', esame: 'esercizio 2 del parziale' },
    { id: 'gauss', nome: 'Gaussiana e compatibilità', testo: 'Tavola, intervalli, quantili, λ, p-value e giudizio.', ep: 'ep08', esame: 'esercizio 2 del parziale' },
    { id: 'prob', nome: 'Probabilità', testo: 'Eventi in cascata, condizionate, Bayes, dadi ed estrazioni.', ep: 'ep03', esame: 'esercizio 3 del parziale' },
    { id: 'discrete', nome: 'Speranza e varianza', testo: 'Distribuzioni discrete, proprietà di speranza e varianza, somme e medie.', ep: 'ep04', nota: 'base per gli altri esercizi' },
    { id: 'cov', nome: 'Covarianza e correlazione', testo: 'cov e r dai dati, varianza di somme e differenze.', ep: 'ep05', esame: 'dentro l’esercizio 1' },
    { id: 'pdf', nome: 'Densità continue', testo: 'Costante, probabilità, media, varianza, mediana, uniforme e triangolare.', ep: 'ep07', esame: 'uscito nel parziale 2022' },
    { id: 'prop', nome: 'Propagazione delle incertezze', testo: 'Derivate, incertezze relative, correlazione, termine che domina.', ep: 'ep09', esame: 'esercizio 1 di ogni parziale' },
    { id: 'concetti', nome: 'Domande di concetto', testo: 'Le frasi che si sbagliano: s o s della media, p-value, errori sistematici.', ep: 'ep06', esame: 'domande facoltative' },
    { id: 'esame', nome: 'Esercizi interi da parziale', testo: 'Più domande a catena, come nelle prove passate.', ep: 'ep10', esame: 'come all’esame' }
  ];
  const LIV = { 1: 'base', 2: 'medio', 3: 'da esame' };

  /* ---------- strumenti per i generatori (anche in window.E) ---------- */
  const meno = s => String(s).replace('-', '−');
  /* n cifre significative; con esponente in LaTeX se serve */
  function cs(x, n = 3) {
    if (x === 0) return '0'; x *= 1 + 1e-12; const e = Math.floor(Math.log10(Math.abs(x)) + 1e-12);
    if (e < -3 || e > 5) { const m = (x / 10 ** e).toFixed(n - 1); return Math.abs(+m) >= 10 ? (x / 10 ** (e + 1)).toFixed(n - 1) + '\\cdot10^{' + (e + 1) + '}' : m + '\\cdot10^{' + e + '}'; }
    return x.toFixed(Math.max(0, n - 1 - e));
  }
  /* arrotonda valore e incertezza: 1 cifra, oppure 2 se la prima è 1 */
  function risultato(v, i, cifre) {
    const e = Math.floor(Math.log10(i) + 1e-12); let k = cifre || (Math.floor(i / 10 ** e + 1e-9) === 1 ? 2 : 1), d = k - 1 - e, a = Math.round(i * 10 ** d) / 10 ** d;
    if (!cifre && k === 2 && a >= 2 * 10 ** e * (1 - 1e-9)) { k = 1; d = -e; a = 2 * 10 ** e; }
    if (!cifre && k === 1 && Math.floor(Math.log10(a) + 1e-12) > e) { d = -e - 1; a = 10 ** (e + 1); }
    const f = x => (x *= 1 + 1e-12, d >= 0 ? x.toFixed(d) : String(Math.round(x * 10 ** d) / 10 ** d)); return { v: f(v), i: f(a), dec: Math.max(0, d), d };
  }
  const potenza = (e, u) => (e ? '\\cdot10^{' + e + '}' : '') + (u ? '\\unit{' + u + '}' : '');
  const ris = (v, i, u, cifre) => { /* valori molto grandi o piccoli: (2.0 ± 0.5)·10^11 */
    const e = v ? Math.floor(Math.log10(Math.abs(v)) + 1e-12) : 0, k = e > 4 || e < -3 ? e : 0, r = risultato(v / 10 ** k, i / 10 ** k, cifre); return `(${r.v}\\pm${r.i})${potenza(k, u)}`; };
  function casoEs(seme) {
    const r = caso(seme); for (let i = 0; i < 5; i++) r();
    r.scegli = a => a[Math.floor(r() * a.length)];
    r.tra = (a, b, dec = 0) => +(a + (b - a) * r()).toFixed(dec);
    r.mescola = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    r.campione = (n, m, s, dec) => Array.from({ length: n }, () => +r.gauss(m, s).toFixed(dec));
    return r;
  }
  const tabella = (righe, testa = true) => '<div class="scorri"><table class="dati">' + righe.map((R, i) => '<tr>' + R.map((c, j) => (testa && i === 0) || j === 0 ? `<th>${meno(c)}</th>` : `<td>${meno(c)}</td>`).join('') + '</tr>').join('') + '</table></div>';
  /* domande ricorrenti: media, s, e propagazione con contributi [nome LaTeX, derivata, incertezza] */
  const qMedia = (x, n, u, ut, d) => { const m = M.media(x); return { tipo: 'num', chiedi: `Media di \\(${n}\\).`, nome: `\\bar{${n}}`, unita: u, valore: m, tol: 0, ass: .06 * M.devst(x), soluzione: `<p>\\(\\bar{${n}}=\\frac{1}{${x.length}}\\sum ${n}_i=${m.toFixed(d + 1)}\\unit{${ut}}\\)</p>` }; };
  const qDev = (x, n, u, ut) => { const N = x.length, s = M.devst(x); return { tipo: 'num', chiedi: `Deviazione standard campionaria di \\(${n}\\) (singola misura).`, nome: `s_{${n}}`, unita: u, valore: s, tol: .03, errori: [{ v: s / Math.sqrt(N), msg: 'Questa è l’incertezza della media.' }, { v: s * Math.sqrt((N - 1) / N), msg: 'Hai diviso per \\(N\\): va \\(N-1\\).' }, { v: s * s, msg: 'Manca la radice: questa è la varianza.' }], aiuti: ['\\(s=\\sqrt{\\frac{\\sum(x_i-\\bar x)^2}{N-1}}\\)'], soluzione: `<p>\\(s_{${n}}=\\sqrt{\\frac{${cs(s * s * (N - 1))}}{${N - 1}}}=${cs(s)}\\unit{${ut}}\\)</p>` }; };
  const quadra = c => Math.sqrt(c.reduce((a, [, d, s]) => a + (d * s) ** 2, 0));
  const passi = (c, z, ut) => `<p>Contributi (derivata per incertezza):</p>${tabella([['', 'derivata', 'incertezza', 'contributo'], ...c.map(([n, d, s]) => [`\\(${n}\\)`, `\\(${cs(d)}\\)`, `\\(${cs(s)}\\)`, `\\(${cs(Math.abs(d * s))}\\)`])])}<p>\\[s_{${z}}=\\sqrt{${c.map(([, d, s]) => `(${cs(Math.abs(d * s))})^2`).join('+')}}=${cs(quadra(c))}\\unit{${ut}}\\]</p>`;
  const qDomina = (r, c) => { const v = c.map(([, d, s]) => Math.abs(d * s)), k = v.indexOf(Math.max(...v)); return { tipo: 'scelta', chiedi: 'Quale misura domina l’incertezza?', opzioni: r.mescola(c.map(([n], i) => ({ t: `\\(${n}\\)`, ok: i === k, msg: i === k ? '' : 'Confronta i contributi \\(|\\partial f/\\partial x_i|\\,s_i\\), non le sole incertezze.' }))), soluzione: `<p>Il contributo più grande è quello di \\(${c[k][0]}\\): ${c.map(([n], i) => `\\(${n}\\to${cs(v[i])}\\)`).join(', ')}.</p>` }; };
  const netto = c => { const v = c.map(([, d, s]) => Math.abs(d * s)).sort((a, b) => b - a); return v[0] / v[1] > 1.25; };
  window.E = { ...M, cs, risultato, ris, potenza, tabella, meno, qMedia, qDev, quadra, passi, qDomina, netto };

  const LISTA = []; window.ESERCIZI = (tipo, elenco) => elenco.forEach(e => LISTA.push({ ...e, tipo }));
  const crea = (es, seme) => { const g = es.genera(casoEs(seme)); g.es = es; g.seme = seme; return g; };
  window.PROVA_ES = { LISTA, crea: (id, seme) => crea(LISTA.find(e => e.id === id), seme), giudica };

  /* ---------- correzione ---------- */
  /* accetta 1.5  1,5  -2  3e-4  3*10^-4  3x10^-4 */
  function leggi(t) {
    t = String(t).trim().replace(/−/g, '-').replace(/\s+/g, '').replace(',', '.').replace(/%$/, '');
    const m = /^([+-]?\d*\.?\d+|[+-]?\d+\.)(?:(?:e|(?:[*x·×]|\\cdot)?10\^?)\(?([+-]?\d+)\)?)?$/i.exec(t); if (!m) return null;
    const f = /^([+-]?\d+)\/(\d+)$/.exec(t); if (f) return f[1] / f[2];
    return { v: +m[1] * 10 ** (+(m[2] || 0)), dec: (m[1].split('.')[1] || '').length, exp: +(m[2] || 0), m: m[1] };
  }
  const vicino = (x, v, q) => Math.abs(x - v) <= Math.max((q.tol ?? .02) * Math.abs(v), q.ass ?? 0, v ? .6 * 10 ** (Math.floor(Math.log10(Math.abs(v))) - 3) : 0, 1e-12); /* 4 cifre giuste bastano sempre */
  /* -> { ok, msg, vuoto } */
  function giudica(q, r) {
    if (q.tipo === 'scelta') { if (r.i == null) return { vuoto: true, msg: 'Scegli una risposta.' }; const o = q.opzioni[r.i]; return { ok: !!o.ok, msg: o.msg || '' }; }
    const a = leggi(r.v || ''), fr = /^\s*([+-]?\d+)\s*\/\s*(\d+)\s*$/.exec(r.v || ''); const val = fr ? { v: fr[1] / fr[2], dec: 9, exp: 0 } : a;
    if (!val || !isFinite(val.v)) return { vuoto: true, msg: (r.v || '').trim() ? 'Non riesco a leggere il numero. Scrivi per esempio 0.0123 oppure 1.23e-2.' : 'Scrivi un numero.' };
    if (q.unita && q.scelteUnita && !r.u) return { vuoto: true, msg: 'Scegli anche l’unità di misura.' };
    if (q.tipo === 'ris') {
      const b = leggi(r.i || ''); if (!b) return { vuoto: true, msg: 'Scrivi anche l’incertezza.' };
      zeri = x => x.dec ? 0 : /0*$/.exec(x.m || '')[0].length, passo = 10 ** (Math.min(zeri(val), zeri(b)) - (val.dec - val.exp)), una = +risultato(q.valore, q.inc, 1).i;
      if (Math.abs(b.v - q.inc) > .13 * q.inc && Math.abs(b.v - una) > 1e-6 * una) { const e = (q.erroriInc || []).find(e => Math.abs(b.v - e.v) <= .1 * Math.abs(e.v)); return { ok: false, msg: e ? e.msg : Math.abs(val.v - q.valore) < 1.1 * q.inc ? 'Il valore va bene, ma l’incertezza no.' : 'Né il valore né l’incertezza tornano.' }; }
      if (Math.abs(val.v - q.valore) > Math.max(Math.min(.6 * passo, .6 * q.inc), .35 * q.inc)) { const e = (q.errori || []).find(e => Math.abs(val.v - e.v) <= .005 * Math.abs(e.v)); return { ok: false, msg: e ? e.msg : 'L’incertezza va bene, ma il valore no.' }; }
      const sig = b.m.replace(/^[+-]?0*\.?0*/, '').replace('.', '').length, da2 = Math.floor(b.v / 10 ** Math.floor(Math.log10(b.v) + 1e-9) + 1e-9) === 1;
      if (sig > (da2 || q.dueCifre ? 2 : 1) && !(b.dec === 0 && /0$/.test(b.m))) return { ok: false, forma: true, msg: 'I conti sono giusti, ma l’incertezza ha troppe cifre: una sola cifra significativa (due se la prima è 1).' };
      if (b.dec !== val.dec || b.exp !== val.exp) return { ok: false, forma: true, msg: 'I conti sono giusti, ma valore e incertezza devono fermarsi alla stessa cifra decimale.' };
    } else if (!vicino(val.v, q.valore, q)) {
      const e = (q.errori || []).find(e => isFinite(e.v) && !vicino(e.v, q.valore, q) && vicino(val.v, e.v, { tol: Math.min(q.tol ?? .02, .02), ass: 0 }));
      if (e) return { ok: false, msg: e.msg };
      if (vicino(-val.v, q.valore, q)) return { ok: false, msg: 'Il numero è giusto, ma il segno no.' };
      if (q.percento && vicino(val.v / 100, q.valore, q)) return { ok: true, msg: '' };
      for (const k of [10, 100, 1000, 1e4, 1e6]) if (vicino(val.v * k, q.valore, q) || vicino(val.v / k, q.valore, q)) return { ok: false, msg: 'Le cifre sono giuste, ma sbagli di una potenza di 10: controlla le unità di misura.' };
      const d = Math.abs(val.v - q.valore) / Math.abs(q.valore || 1); return { ok: false, msg: d < .08 ? 'Ci sei quasi: forse hai arrotondato troppo presto nei passaggi intermedi.' : 'Non torna. Riguarda l’impostazione, oppure chiedi un aiuto.' };
    }
    if (q.scelteUnita && r.u !== q.unita) return { ok: false, msg: 'Il numero è giusto, ma l’unità di misura no.' };
    return { ok: true, msg: '' };
  }

  /* ---------- progressi (solo in questo browser) ---------- */
  const CH = 'statistica.esercizi.v1'; let D = { es: {}, n: 0, sim: [] };
  try { D = { ...D, ...JSON.parse(localStorage.getItem(CH) || '{}') }; } catch (e) { }
  const salva = () => { try { localStorage.setItem(CH, JSON.stringify(D)); } catch (e) { } };
  /* voto: 1 giusto da solo, 0.5 con aiuti o al secondo tentativo, 0 sbagliato. "g" è il gradino 0..4 */
  function registra(id, voto) {
    const e = D.es[id] || (D.es[id] = { g: 0, fatti: 0, ok: 0, tocca: 0 }); D.n++; e.fatti++; e.ok += voto;
    e.g = voto >= .99 ? Math.min(4, e.g + 1) : voto >= .5 ? Math.max(1, e.g) : Math.max(0, e.g - 2); e.tocca = D.n + [2, 5, 14, 35, 80][e.g]; salva();
  }
  const padr = t => { const L = LISTA.filter(e => e.tipo === t); return L.length ? L.reduce((s, e) => s + Math.min(3, (D.es[e.id] || {}).g || 0) / 3, 0) / L.length : 0; };
  const giudizio = p => p >= .95 ? 'pronto' : p >= .6 ? 'quasi pronto' : p > 0 ? 'in corso' : 'da iniziare';
  /* prossimo esercizio: prima ciò che è da ripassare, poi le novità in ordine di livello, alternando i tipi */
  let recenti = [];
  function prossimo(tipo) {
    const L = LISTA.filter(e => (!tipo || e.tipo === tipo)), peso = e => {
      const s = D.es[e.id], i = recenti.lastIndexOf(e.id), t = recenti.length - 1; let w;
      if (!s) { const prima = L.filter(x => x.tipo === e.tipo && x.livello < e.livello), viste = prima.filter(x => (D.es[x.id] || {}).g >= 1).length; w = prima.length && viste < prima.length * .6 ? .05 : 3 - .4 * e.livello; }
      else if (s.tocca <= D.n) w = 5 - s.g; else w = .12 / (1 + s.g);
      if (TIPI.find(x => x.id === e.tipo).esame) w *= 1.35;
      if (i >= 0 && t - i < Math.min(6, L.length - 1)) w *= .01; const u = LISTA.find(x => x.id === recenti[t]); if (!tipo && u && u.tipo === e.tipo) w *= .35;
      return w;
    }; const P = L.map(peso), tot = P.reduce((a, b) => a + b, 0); let x = Math.random() * tot, i = 0; while (i < L.length - 1 && (x -= P[i]) > 0) i++; return L[i];
  }

  /* ---------- pagina ---------- */
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  /* sul telefono le formule lunghe si rimpiccioliscono (fino al 68%); oltre, si scorrono */
  const adatta = e => e.querySelectorAll('mjx-container[display="true"]').forEach(m => { m.style.fontSize = ''; const l = m.clientWidth, w = m.scrollWidth; if (l && w > l + 1) m.style.fontSize = Math.max(68, Math.floor(97 * l / w)) + '%'; });
  const comp = async e => { unisci(e); if (window.MathJax && MathJax.typesetPromise) try { await MathJax.typesetPromise([e]); } catch (x) { console.error(x); } adatta(e); };
  const barra = p => `<div class="barra"><i style="width:${Math.round(p * 100)}%"></i></div>`;
  let orologio = null;

  /* una domanda: campo, controllo, aiuti, soluzione. esito(voto) viene chiamato quando è chiusa. sim = simulazione */
  function domanda(q, n, tot, esito, sim) {
    const b = el('div', 'quesito'), r = { v: '', i: q.tipo === 'scelta' ? null : '', u: '' }; let prove = 0, aiuti = 0, chiusa = false;
    b.appendChild(el('div', 'chiede', (tot > 1 ? `<b>${'abcdefghij'[n]})</b> ` : '') + q.chiedi));
    const f = el('form', 'risposta'), msg = el('p', 'esito'), sol = el('div', 'soluzione'), aiu = el('div', 'aiuti'); msg.setAttribute('role', 'status'); sol.hidden = true;
    const campo = (k, lab, larg) => { const i = el('input'); i.type = 'text'; i.inputMode = 'text'; i.autocomplete = 'off'; i.setAttribute('autocapitalize', 'off'); i.spellcheck = false; i.setAttribute('aria-label', lab); i.style.width = larg; i.oninput = () => { r[k] = i.value; msg.textContent = ''; }; return i; };
    if (q.tipo === 'scelta') q.opzioni.forEach((o, i) => { const c = el('button', 'opz', o.t); c.type = 'button'; c.onclick = () => { if (chiusa) return; r.i = i; f.querySelectorAll('.opz').forEach((x, j) => x.classList.toggle('scelta', j === i)); if (!sim) verifica(); }; f.appendChild(c); });
    else {
      if (q.nome) f.appendChild(el('span', '', `\\(${q.nome}=\\)`)); f.appendChild(campo('v', 'valore', '8.5em'));
      if (q.tipo === 'ris') { f.appendChild(el('span', '', '±')); f.appendChild(campo('i', 'incertezza', '6em')); }
      if (q.scelteUnita) { const s = el('select'); s.setAttribute('aria-label', 'unità'); s.innerHTML = '<option value="">unità…</option>' + q.scelteUnita.map(u => `<option>${u}</option>`).join(''); s.onchange = () => r.u = s.value; f.appendChild(s); } else if (q.unita) f.appendChild(el('span', '', q.unita));
    }
    const chiudi = voto => { chiusa = true; f.querySelectorAll('input,select,button').forEach(x => x.disabled = true); sol.hidden = false; adatta(sol); bot.remove(); if (q.tipo === 'scelta') f.querySelectorAll('.opz').forEach((x, i) => q.opzioni[i].ok && x.classList.add('giusta')); esito(voto); };
    function verifica() {
      if (chiusa) return; const g = giudica(q, r); if (g.vuoto) { msg.className = 'esito'; msg.textContent = g.msg; return; }
      prove++; msg.className = 'esito ' + (g.ok ? 'bene' : 'male'); msg.innerHTML = g.ok ? 'Giusto.' + (g.msg ? ' ' + g.msg : '') : g.msg || 'Non è questa.'; if (/\\\(/.test(msg.innerHTML)) comp(msg);
      if (g.ok) return chiudi(prove === 1 && !aiuti ? 1 : prove <= 2 && aiuti <= 1 ? .5 : .5 * (aiuti < 3));
      if (q.tipo === 'scelta') { const x = f.querySelectorAll('.opz')[r.i]; x.classList.add('sbagliata'); x.classList.remove('scelta'); if (q.opzioni.length <= 2 || prove >= 2) chiudi(0); }
      else if (prove >= 4) { msg.innerHTML += ' Guarda la soluzione qui sotto.'; chiudi(0); }
    }
    const bot = el('div', 'bottoni'); f.onsubmit = e => { e.preventDefault(); if (!sim) verifica(); };
    if (!sim) {
      if (q.tipo !== 'scelta') { const c = el('button', 'btn primary', 'Controlla'); c.type = 'button'; c.onclick = verifica; bot.appendChild(c); }
      if (q.aiuti && q.aiuti.length) { const a = el('button', 'btn', 'Aiuto'); a.type = 'button'; a.onclick = () => { const p = el('p', '', q.aiuti[aiuti++]); aiu.appendChild(p); comp(p); if (aiuti >= q.aiuti.length) a.remove(); else a.textContent = 'Un altro aiuto'; }; bot.appendChild(a); }
      const s = el('button', 'btn', 'Mostra la soluzione'); s.type = 'button'; s.onclick = () => { msg.className = 'esito'; msg.textContent = 'Rifallo da capo su carta fra qualche esercizio.'; chiudi(0); }; bot.appendChild(s);
    }
    sol.innerHTML = '<span class="tag">Soluzione</span>' + q.soluzione; b.append(f, aiu, bot, msg, sol);
    b.stato = () => ({ ...r }); /* per salvare e riprendere una simulazione */
    b.riprendi = x => { Object.assign(r, x); f.querySelectorAll('input').forEach((c, k) => c.value = r[k ? 'i' : 'v']); const u = f.querySelector('select'); if (u) u.value = r.u; if (q.tipo === 'scelta') f.querySelectorAll('.opz').forEach((c, j) => c.classList.toggle('scelta', j === r.i)); };
    b.consegna = () => { const g = giudica(q, r); msg.className = 'esito ' + (g.ok ? 'bene' : 'male'); msg.innerHTML = g.ok ? 'Giusto.' : g.vuoto ? 'Non hai risposto.' : g.msg; const v = g.ok ? 1 : g.forma ? .5 : 0; chiudi(v); return v; };
    return b;
  }
  function scheda(g, fine, sim) {
    const c = el('article', 'esercizio'), voti = [];
    c.appendChild(el('div', 'consegna', g.testo)); g.domande.forEach((q, i) => c.appendChild(domanda(q, i, g.domande.length, v => { voti[i] = v; if (voti.filter(x => x != null).length === g.domande.length) fine && fine(voti.reduce((a, b) => a + b, 0) / voti.length); }, sim)));
    return c;
  }

  const R = () => document.getElementById('ese'); const testata = (t, s) => `<p class="sopra"><a href="#indice">Indice</a>${s || ''}</p><h1>${t}</h1>`;
  function indice() {
    const e = R(), n = LISTA.length, tot = TIPI.filter(t => LISTA.some(x => x.tipo === t.id)); const p = tot.reduce((s, t) => s + padr(t.id), 0) / (tot.length || 1);
    e.innerHTML = testata('Esercitazioni') + `<div class="alto"><div><p>${n} esercizi diversi, con numeri nuovi ogni volta. Risolvi su carta, scrivi il risultato e guarda che cosa non va. Quelli che sbagli tornano dopo poco, quelli che sai si fanno più rari.</p>
      <div class="bottoni"><a class="btn primary grande" href="#esercizi-allenati">Allenati</a><a class="btn" href="#simulazione">${D.corso ? 'Riprendi la simulazione' : 'Simula il parziale'}</a></div></div>
      <div class="tot"><strong>${Math.round(p * 100)}%</strong><span>preparazione al parziale</span>${barra(p)}<span class="small">${D.n} esercizi fatti</span></div></div>
      <h2>Per argomento</h2><ol class="episodi">${tot.map(t => { const q = padr(t.id), L = LISTA.filter(x => x.tipo === t.id); return `<li><a href="#esercizi-${t.id}"><span class="num">${L.length}</span><div><h3>${t.nome}</h3><p>${t.testo}</p></div><div class="lato">${t.esame || t.nota ? (t.esame || t.nota) + '<br>' : ''}<span class="${q >= .95 ? 'fatto' : ''}">${giudizio(q)}</span>${barra(q)}</div></a></li>`; }).join('')}</ol>
      ${D.sim.length ? '<h2>Le tue simulazioni</h2><p>' + D.sim.slice(-6).map(s => `${s.data}: <b>${s.voto}/30</b>`).join(' · ') + '</p>' : ''}
      <p class="small">I progressi restano in questo browser. “Pronto” vuol dire: ogni esercizio di quel tipo risolto da solo almeno tre volte, distanziate.</p>`;
  }
  function tipo(id) {
    const t = TIPI.find(x => x.id === id), L = LISTA.filter(x => x.tipo === id).sort((a, b) => a.livello - b.livello);
    R().innerHTML = testata(t.nome, ' · <a href="#esercizi">Esercitazioni</a>') + `<p>${t.testo}${(n => n ? ' <b>' + n[0].toUpperCase() + n.slice(1) + '.</b>' : '')(t.esame || t.nota)}</p>
      <div class="bottoni"><a class="btn primary grande" href="#esercizi-allenati-${id}">Allenati su questo</a><a class="btn" href="#${t.ep}">Ripassa la lezione</a></div>
      <ol class="episodi corti">${L.map(e => { const s = D.es[e.id], g = Math.min(3, (s || {}).g || 0); return `<li><a href="#esercizi-uno-${e.id}"><span class="num gradi" aria-label="${g} su 3">${[0, 1, 2].map(i => `<i class="${i < g ? 'si' : ''}"></i>`).join('')}</span><div><h3>${e.titolo}</h3></div><div class="lato">${LIV[e.livello]}${s ? ' · fatto ' + s.fatti + (s.fatti === 1 ? ' volta' : ' volte') : ''}</div></a></li>`; }).join('')}</ol>`;
    comp(R());
  }
  function allena(scegli, dietro) {
    const es = scegli(), t = TIPI.find(x => x.id === es.tipo), g = crea(es, 1 + Math.floor(Math.random() * 2e9)); recenti.push(es.id); recenti = recenti.slice(-12);
    const e = R(); e.innerHTML = testata(es.titolo, ` · <a href="#esercizi">Esercitazioni</a> · <a href="#esercizi-${t.id}">${t.nome}</a> · ${LIV[es.livello]}`);
    const piede = el('div', 'piede'); const avanti = el('button', 'btn primary', 'Salta'); avanti.type = 'button'; avanti.onclick = () => allena(scegli, dietro);
    const c = scheda(g, voto => { registra(es.id, voto); avanti.textContent = 'Prossimo esercizio →'; avanti.classList.add('grande'); const s = D.es[es.id]; piede.querySelector('span').textContent = voto >= .99 ? (s.g >= 3 ? 'Questo lo sai fare.' : 'Bene, risolto da solo.') : 'Tornerà fra pochi esercizi.'; });
    const ep = es.lezione || t.ep; piede.append(avanti, el('span', ''), el('a', '', 'Rivedi la lezione')); piede.lastChild.href = '#' + ep; e.append(c, piede); comp(e); window.scrollTo(0, 0);
    if (matchMedia('(pointer:fine)').matches) { const i = c.querySelector('input'); if (i) i.focus({ preventScroll: true }); }
  }
  /* la simulazione in corso è salvata a ogni risposta: se il telefono chiude la pagina, si riprende */
  function simula() {
    const e = R(), r = casoEs(Math.floor(Math.random() * 2e9)), pesca = n => { const L = LISTA.filter(x => x.sim === n); return L.length ? [r.scegli(L).id, 1 + Math.floor(r() * 2e9)] : null; };
    if (D.corso && !D.corso.es.every(x => LISTA.some(y => y.id === x[0]))) delete D.corso;
    const c = D.corso, min = c && Math.ceil((c.fine - Date.now()) / 6e4);
    e.innerHTML = testata('Simulazione del parziale', ' · <a href="#esercizi">Esercitazioni</a>') + (c ? `<p>Hai una simulazione in corso: ${min > 0 ? (min === 1 ? 'manca <b>un minuto</b>' : `mancano <b>${min} minuti</b>`) : 'il tempo è <b>finito</b>'}. Le risposte che avevi scritto ci sono ancora.</p>`
      : '<p>Come la prova vera: propagazione, istogramma, probabilità e una domanda in più, in <b>2 ore e 15 minuti</b>. Carta, calcolatrice, tavola della normale. Niente aiuti: correggi tutto alla consegna.</p><p class="small">Se chiudi la pagina le risposte restano salvate, ma il tempo continua a scorrere.</p>')
      + `<div class="bottoni">${c ? `<button class="btn primary grande" id="via" type="button">${min > 0 ? 'Riprendi' : 'Vedi la correzione'}</button><button class="btn" id="nuova" type="button">Buttala e ricomincia</button>` : '<button class="btn primary grande" id="via" type="button">Comincia</button>'}</div>`;
    if (c) document.getElementById('nuova').onclick = () => { delete D.corso; salva(); simula(); };
    document.getElementById('via').onclick = () => { if (!D.corso) { D.corso = { fine: Date.now() + 135 * 6e4, es: [1, 2, 3, 4].map(pesca).filter(Boolean), r: [] }; salva(); } prova(e, D.corso); };
  }
  function prova(e, S) {
    e.innerHTML = testata('Simulazione del parziale', '') + '<p class="tempo" id="tempo" role="timer"></p>';
    const B = S.es.map(([id, seme], i) => { const es = LISTA.find(x => x.id === id), h = el('h2', '', `Esercizio ${i + 1}${es.sim === 4 ? ' (facoltativo)' : ''}`), c = scheda(crea(es, seme), null, true), q = [...c.querySelectorAll('.quesito')]; q.forEach((x, k) => { const y = (S.r[i] || [])[k]; if (y) x.riprendi(y); }); e.append(h, c); return { es, c, q }; });
    const b = el('button', 'btn primary grande', 'Consegna'); b.type = 'button'; const out = el('div', 'box ricorda'); out.hidden = true; e.append(b, out); comp(e); window.scrollTo(0, 0);
    const ricorda = () => { if (!b.disabled) { S.r = B.map(x => x.q.map(y => y.stato())); salva(); } }; B.forEach(({ c }) => ['input', 'change', 'click'].forEach(t => c.addEventListener(t, ricorda)));
    const consegna = () => {
      if (b.disabled) return; b.disabled = true; clearInterval(orologio); delete D.corso; const pesi = { 1: 13, 2: 11, 3: 6, 4: 3 }; let tot = 0; const righe = [];
      B.forEach(({ es, q }) => { const v = q.map(x => x.consegna()), m = v.reduce((x, y) => x + y, 0) / v.length; tot += m * pesi[es.sim]; registra(es.id, m >= .99 ? 1 : m >= .6 ? .5 : 0); righe.push(`<li>${es.titolo}: ${v.filter(x => x === 1).length} su ${v.length}</li>`); });
      const voto = Math.min(30, Math.round(tot)); D.sim.push({ data: new Date().toLocaleDateString('it-IT'), voto }); salva(); b.textContent = 'Consegnato';
      out.hidden = false; out.innerHTML = `<span class="tag">Risultato: ${voto}/30</span><ul>${righe.join('')}</ul><p>È una stima sui soli risultati numerici: all’esame contano anche formule e passaggi. Ogni soluzione è sotto la sua domanda.</p><p><a href="#esercizi">Torna alle esercitazioni</a></p>`; document.getElementById('tempo').textContent = 'Consegnato'; comp(e); out.scrollIntoView({ block: 'center' });
    };
    b.onclick = () => { const v = B.flatMap(x => x.q).filter(x => { const y = x.stato(); return y.i == null || !(x.querySelector('input') ? y.v.trim() : true); }).length; if (v && b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = v === 1 ? 'Manca una risposta: consegna lo stesso' : `Mancano ${v} risposte: consegna lo stesso`; return; } consegna(); };
    const tic = () => { const s = Math.max(0, Math.round((S.fine - Date.now()) / 1000)), t = document.getElementById('tempo'); if (!t) return clearInterval(orologio); t.textContent = `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; if (!s) consegna(); };
    clearInterval(orologio); orologio = setInterval(tic, 500); tic();
  }

  /* i file degli esercizi si caricano la prima volta che si apre la sezione */
  let pronti; const carica = () => pronti || (pronti = Promise.all(TIPI.map(t => new Promise(si => { const s = document.createElement('script'); s.src = 'esercizi/' + t.id + '.js'; s.onload = s.onerror = si; document.body.appendChild(s); }))));
  window.PROVA_ES.carica = carica;
  window.apriEsercizi = async h => {
    clearInterval(orologio); document.title = 'Esercitazioni di Statistica'; await carica(); let m;
    if (h === '#simulazione') return simula(); if (h === '#esercizi-allenati') return allena(() => prossimo());
    if ((m = /^#esercizi-allenati-(\w+)$/.exec(h))) return allena(() => prossimo(m[1]));
    if ((m = /^#esercizi-uno-([\w-]+)$/.exec(h))) { const e = LISTA.find(x => x.id === m[1]); if (e) return allena(() => e); }
    if ((m = /^#esercizi-(\w+)$/.exec(h)) && TIPI.some(t => t.id === m[1])) return tipo(m[1]); indice();
  };
}
