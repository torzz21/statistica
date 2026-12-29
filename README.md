# Statistica: lezioni animate ed esercitazioni

Web app per preparare la prima prova in itinere di Statistica (corso di Fisica): capitoli 0–10,
dalla misura alla propagazione delle incertezze.

**Apri il sito: https://torzz21.github.io/statistica/**

## Che cosa contiene

**10 lezioni animate**, da scorrere un passo alla volta, con grafici da muovere:

1. Che cosa vuol dire misurare
2. Dai dati all'istogramma
3. La probabilità
4. Variabili discrete e varianza
5. Covarianza e correlazione
6. Stimare da un campione
7. Variabili continue
8. La gaussiana
9. Propagare l'incertezza
10. La prova d'esame, svolta

**191 esercizi in 10 gruppi**, con numeri nuovi ogni volta, aiuti e soluzione completa:

| Gruppo | Esercizi |
|---|---|
| Scrivere e stimare una misura | 18 |
| Istogramma e gaussiana sui dati | 16 |
| Gaussiana e compatibilità | 17 |
| Probabilità | 27 |
| Speranza e varianza | 14 |
| Covarianza e correlazione | 18 |
| Densità continue | 14 |
| Propagazione delle incertezze | 24 |
| Domande di concetto | 34 |
| Esercizi interi da parziale | 9 |

## Come si usa

- **Allenati** ripropone presto gli esercizi sbagliati e più di rado quelli che sai già fare.
- **Simula il parziale** dà quattro esercizi in 2 ore e 15 minuti. Se la pagina si chiude, si riprende da dove eri.
- I progressi restano nel browser del dispositivo: non vengono inviati da nessuna parte.
- Il sito conta le visite in forma anonima con [GoatCounter](https://www.goatcounter.com): sezione aperta, tipo di browser e
  sistema, lingua, larghezza dello schermo, zona e sito di provenienza. Niente cookie, nomi, risposte o punteggi.
  Per non essere contati: aprire una volta https://torzz21.github.io/statistica/#non-contarmi (`#contami` per tornare indietro).

**Sul telefono:** apri il sito e scegli *Aggiungi alla schermata Home* (dal menu Condividi su iPhone,
dal menu ⋮ di Chrome su Android). Dopo la prima apertura funziona anche senza rete.

## Com'è fatto

Pagine statiche in HTML, CSS e JavaScript, senza niente da compilare. Le formule usano
[MathJax](https://www.mathjax.org/).

| Percorso | Contenuto |
|---|---|
| `index.html` | la pagina, unica per tutto il sito |
| `motore/` | presentazioni, esercizi, stile e icone |
| `episodi/` | una lezione per file |
| `esercizi/` | un gruppo di esercizi per file |
| `motore/visite.js` | conteggio anonimo delle visite |
| `sw.js` | copia salvata per l'uso senza rete |

Ogni modifica al ramo `main` aggiorna il sito da sola, di solito in un paio di minuti.

Progetto personale di studio, non materiale ufficiale del corso.
