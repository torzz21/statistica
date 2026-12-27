# Come si scrive un gruppo di esercizi

Ogni tipo è un file `lezioni/esercizi/TIPO.js` che chiama `ESERCIZI('TIPO', [ ... ])`. **`prop.js` è il modello**: leggilo per intero.
Il motore è `lezioni/motore/esercizi.js` (non modificarlo). Lo scopo: chi fa molti di questi esercizi deve arrivare **pronto al parziale**.

## Un esercizio

```js
{ id: 'gauss-intervallo',        // TIPO-nome, unico e stabile (i progressi si salvano con questo id)
  livello: 1,                    // 1 base (una tecnica), 2 medio (due o tre passaggi), 3 da esame (più domande a catena)
  titolo: 'Probabilità in un intervallo',
  lezione: 'ep08-8',             // facoltativo: episodio o slide da rivedere (default: l'episodio del tipo)
  sim: 1,                        // solo se può uscire nella simulazione: 1 propagazione, 2 istogramma/gaussiana, 3 probabilità, 4 domanda facoltativa
  genera(r) { return { dati, testo, domande: [ … ] }; } }
```

- `genera(r)` crea una variante nuova: **tutto il caso passa da `r`** (mai `Math.random`): `r()`, `r.intero(a,b)`, `r.tra(a,b,decimali)`, `r.scegli([..])`,
  `r.mescola([..])`, `r.gauss(m,s)`, `r.campione(n,m,s,decimali)`. Se escono numeri brutti o ambigui: `return this.genera(r)`.
- `dati`: i soli dati grezzi che compaiono nel testo (servono al ricalcolo in Python).
- **Calcola sempre dai dati arrotondati mostrati nel testo**, non da quelli prima dell'arrotondamento.
- Cambiano i numeri e, quando si può, anche il **contesto** (grandezza, storia, unità) e la **richiesta**: chi lo rifà dieci volte non deve impararlo a memoria.
  Contesti di fisica o di vita reale, plausibili negli ordini di grandezza.

## Le domande

| tipo | campi |
|---|---|
| `num` | `valore`, `unita`, `tol` (relativa, default 0.02), `ass` (tolleranza assoluta, utile per valori vicini a 0 o letti dalla tavola a 4 cifre), `percento: true` se `valore` è una frazione e si accetta anche in % |
| `ris` | `valore`, `inc`: chiede valore ± incertezza e controlla l'arrotondamento; `erroriInc: [{v,msg}]` |
| `scelta` | `opzioni: [{ t, ok: true, msg }]`, una sola giusta, mescolate con `r.mescola`; `msg` spiega perché è sbagliata |

Comuni: `chiedi` (HTML), `nome` (LaTeX del simbolo prima del campo), `aiuti: [..]` (dal più leggero al più esplicito, 1–3), `soluzione` (HTML: formula → numeri → risultato,
come in bella copia), `errori: [{ v, msg }]` = **risultati che si ottengono sbagliando in modo tipico**, con la spiegazione dell'errore. Sono la parte che insegna di più: mettine 1–4 per ogni
domanda numerica (N invece di N−1, s invece di s della media, radice dimenticata, gradi, segno della covarianza, coda sbagliata, tavola letta con z invece di z/√2…).
`scelteUnita: ['m/s','m','s']` fa scegliere l'unità (usalo in qualche esercizio: dimenticarla costa punti).
La tolleranza deve accettare chi arrotonda in modo ragionevole o usa la tavola, ma non un metodo sbagliato.

Strumenti in `E`: `cs(x,n)` n cifre significative in LaTeX, `num(x,dec)`, `ris(v,i,unità)`, `tabella(righe)`, `media devst covar somma pdfN cdfN invN erf`.
`num` scrive il meno tipografico `−`: dentro le formule usa `x.toFixed(d)`. Stringhe con apici e doppia barra (`\\(`, `\\frac`), oppure template con doppia barra: vedi `prop.js`.
Unità nel campo: testo normale (`m/s²`); nelle formule `\\unit{m/s^2}`.

## Testo

Italiano, dando del tu; frasi brevi; notazione di `capitoli/` e `manuale/` (\\bar x, s_x, s_{\\bar x}, \\sigma, \\lambda per la compatibilità, F_{0,1}, \\Erf, macro `\\E \\var \\cov`).
Decimali con il punto. Nel testo deve esserci tutto ciò che serve, senza ambiguità: indipendenti o no, singola misura o media, con quale unità rispondere. Niente emoji.
Non inventare che un esercizio "è uscito all'esame": se riprende una prova vera, cambia numeri e storia e non dirlo.

## Verifica (obbligatoria)

1. Scrivi `strumenti/ricalcolo/TIPO.py`: una funzione per esercizio (`-` diventa `_`) che riceve `dati` e restituisce la lista delle risposte, **ricalcolate da zero e
   possibilmente per una strada diversa** (derivate numeriche, enumerazione di tutti i casi con `fractions`, integrazione numerica, simulazione delle combinazioni…); per `scelta` un pezzo del testo
   della risposta giusta, o `None` se è una domanda di concetto senza conti; per `ris` la coppia (valore, incertezza). Modello: `strumenti/ricalcolo/prop.py`. Libreria standard di Python (`statistics.NormalDist` per la gaussiana).
2. `python3 strumenti/verifica_esercizi.py TIPO` deve finire con "tutti a posto" (300 varianti per esercizio).
3. Guarda gli esercizi nella pagina vera: `python3 strumenti/prova_lezioni.py esercizi TIPO CARTELLA` salva una foto per esercizio con tutte le soluzioni aperte. **Leggile una per una** come se fossi
   lo studente: testo chiaro, formule composte, numeri coerenti fra testo e soluzione, niente formule tagliate.
