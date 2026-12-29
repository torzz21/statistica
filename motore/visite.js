/* Conteggio anonimo delle visite con GoatCounter (https://www.goatcounter.com).
   Invia solo: sezione aperta, titolo, larghezza dello schermo e sito di provenienza. Niente cookie, nomi,
   risposte o punteggi, e nemmeno i parametri del link (così non si distingue chi l'ha ricevuto).
   Conta solo sul sito pubblicato: mai in locale, aperto come file o nelle prove automatiche.
   Per non contare le proprie visite: aprire una volta il sito con #non-contarmi (e #contami per tornare indietro). */
(function () {
  const CODICE = 'torzz21';               // codice dell'account: CODICE.goatcounter.com. Vuoto = contatore spento
  const SITO = 'torzz21.github.io';
  if (!CODICE || location.hostname !== SITO || !navigator.sendBeacon) return;

  const CHIAVE = 'statistica-non-contare';
  const escluso = () => { try { return localStorage.getItem(CHIAVE) === '1'; } catch (e) { return false; } };
  function scelta() {
    const h = location.hash; if (h !== '#non-contarmi' && h !== '#contami') return;
    let t = h === '#contami' ? 'Le visite da questo browser vengono contate di nuovo.' : 'Le visite da questo browser non vengono più contate.';
    try { h === '#contami' ? localStorage.removeItem(CHIAVE) : localStorage.setItem(CHIAVE, '1'); } catch (e) { t = 'Questo browser non permette di salvare la scelta.'; }
    const a = document.getElementById('avviso'); if (a) a.textContent = t;
  }

  /* Dall'indirizzo alla sezione: slide e singoli esercizi non si distinguono */
  function sezione() {
    const h = location.hash; let m;
    if ((m = /^#(ep\d+)/.exec(h))) { const e = (window.ELENCO || []).find(x => x.id === m[1]); return ['/episodi/' + m[1], 'Episodio ' + (+m[1].slice(2)) + (e ? ' · ' + e.titolo : '')]; }
    if (/^#simulazione/.test(h)) return ['/simulazione', 'Simulazione del parziale'];
    if (/^#esercizi-uno-/.test(h)) return ['/esercizi/uno', 'Un esercizio scelto'];
    if ((m = /^#esercizi-allenati(?:-(\w+))?$/.exec(h))) return ['/allenati' + (m[1] ? '/' + m[1] : ''), 'Allenati' + (m[1] ? ': ' + m[1] : '')];
    if ((m = /^#esercizi-(\w+)$/.exec(h))) return ['/esercizi/' + m[1], 'Esercizi: ' + m[1]];
    if (/^#esercizi/.test(h)) return ['/esercizi', 'Esercizi, tutti gli argomenti'];
    return ['/', 'Pagina iniziale'];
  }

  let ultima = null;
  function conta() {
    if (escluso() || document.visibilityState !== 'visible') return;
    const [p, t] = sezione(); if (p === ultima) return;
    const d = { p, t, s: screen.width, rnd: Math.random().toString(36).slice(2, 7) };
    if (ultima === null && document.referrer) { try { const o = new URL(document.referrer).origin; if (o !== location.origin) d.r = o; } catch (e) { } }
    if (navigator.webdriver) d.b = 153;   // browser automatico: GoatCounter lo scarta
    ultima = p; navigator.sendBeacon('https://' + CODICE + '.goatcounter.com/count?' + new URLSearchParams(d));
  }
  const passo = () => { scelta(); conta(); };
  window.addEventListener('hashchange', passo);
  document.addEventListener('visibilitychange', conta);
  passo();
})();
