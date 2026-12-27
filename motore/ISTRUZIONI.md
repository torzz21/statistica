# Come si scrive un episodio

Un episodio è un solo file, `lezioni/episodi/epNN.js`. **Leggi per intero `episodi/ep08.js`: è il modello** per
struttura, tono, densità e qualità delle scene. Le primitive sono in `motore/motore.js` (leggilo se un dettaglio
non è chiaro). Non modificare `motore/`, `index.html` né gli altri episodi.

Non c'è voce né video: è una **presentazione**. Tutto ciò che serve a capire sta nel testo e nella scena.

## Struttura

```js
{
  const { C, clamp, mix, sp, num, grafico, testo, freccia /* ... */ } = M;
  /* dati dell'episodio, calcolati qui nel codice quando si può */
  LEZIONE({ id: 'ep05', slides: [ {
    titolo: 'Titolo breve',
    html: String.raw`<p data-s="0">…</p><p data-s="1">…</p>`,
    disegna(P, st, t) { … },
    // facoltativi:
    stato: () => ({ mu: 0 }),              // variabili dei cursori e delle maniglie; azzerate entrando nella slide
    dur: { 2: 3 },                         // durata in secondi dell'animazione del passo 2 (default 1.25)
    uscite: st => ({ nome: 'testo', formula: '\\lambda=1' }),  // riempie data-out="nome" (testo) e data-tex="formula" (LaTeX)
    maniglie: (P, st) => [{ p: [x, y], col: C.dato, muovi: w => { st.mu = … } }],   // punti da trascinare, coordinate logiche
    azioni: { rilancia: st => { … } },     // pulsanti <button class="btn sm" data-az="rilancia">
    cambia: (st, chiave) => { … },         // dopo un movimento di cursore
    vivo: true                             // ridisegna sempre: usa t (secondi). Solo se serve davvero.
  } ] });
}
```

- Un **passo** = un'idea: un'animazione più un paragrafo (`data-s="k"`; il numero di passi è il `data-s` più alto,
  senza buchi). `data-s="0"` è visibile subito.
- `P(k)` va da 0 a 1 quando si raggiunge il passo k (con easing); `P.lin(k)` senza easing, per accumulare dati.
  `P(0)` è la dissolvenza d'ingresso. **`disegna` dipende solo da `P`, `st` e `t`**: niente variabili modificate fra un fotogramma
  e l'altro, altrimenti tornando indietro si rompe. Il caso si genera prima, con `caso(seme)`.
- Un elemento che compare al passo k ha `al: P(k)`; uno che sparisce `al: 1 - P(k)`; una trasformazione è `mix(a, b, P(k))`.

## Scena

Coordinate logiche fisse: x da 0 a 16, y da 0 a 14 **verso l'alto**. Tieni tutto fra x 0.4–15.6 e y 0.5–13.5; se usi
`didascalia` (riquadro in alto a sinistra) lascia libera la fascia y > 12.6 a sinistra (compreso il nome dell'asse y, che sta 0.42 sopra il grafico).

| Primitiva | Uso |
|---|---|
| `seg(a,b,col,{al,w,dash})`, `freccia(a,b,col,{al,w,doppia,testo,dy})`, `spezzata(punti,col,{fino})` | linee; `fino` 0..1 le disegna man mano |
| `rett(x,y,w,h,col,{al,pieno,r,bordo})`, `poligono`, `cerchio(p,raggio,col,{pieno})`, `punto(p,col,{r})` | forme; `pieno` = opacità del riempimento |
| `graffa(x1,x2,y,col,{verso,testo})` | graffa orizzontale |
| `testo(str,p,col,{al,size,ui,align,dx,dy})` | etichetta che si sposta da sola se ne copre un'altra; `ui:true` = carattere dell'interfaccia, altrimenti corsivo matematico; dx, dy in pixel, y verso il basso |
| `scritta(...)` | uguale ma ferma (tabelle, assi) |
| `formula(tex,p,{al,size,col,align})` | LaTeX vero sulla scena |
| `didascalia(righe, al)` | riquadro in alto a sinistra |
| `tabella({x,y,cw,rh,righe,al,vis,col,evid,size})` | tabella animabile cella per cella |
| `grafico({x:[a,b],y:[c,d],in:[x0,y0,larg,alt]})` | assi; metodi `.assi({tx,ty,nx,ny,al,dx,dy})`, `.curva(f,col,{fino})`, `.area(f,a,b,col)`, `.isto(x[],n[],dx,col,{cresci,colore})`, `.vert`, `.oriz`, `.punto`, `.errore(x,y,ex,ey,col)`, `.p(x,y)`, `.inv(p)` |
| `pdfN cdfN invN erf caso(seme) somma media devst covar num(x,dec)` | conti; `caso(3)()` uniforme in [0,1), `.gauss(m,s)`, `.intero(a,b)` |

**Colori con significato fisso** (scena e formule): `C.dato` azzurro = dati, misure, campione; `C.teoria` ocra = valori veri,
parametri, densità, modello; `C.stima` verde = stime dal campione, risultati, esito positivo; `C.errore` rosso = errori, scarti,
code, esito negativo; `C.due` magenta = seconda variabile. `C.ink` testo, `C.muted` secondario. Nelle formule: `\dato{}` `\teoria{}`
`\stima{}` `\errore{}` `\due{}`; nel testo `class="c-dato"` ecc. Mai distinguere due cose solo per colore: etichettale sempre.
Altre macro: `\E` (aspettazione, come nel corso), `\var`, `\cov`, `\Nor`, `\Erf`, `\unit{mm}`, `\gradi`.

Le scene devono **far vedere l'idea**, non decorare: niente scene di solo testo o che ripetono il paragrafo. Preferisci dati che
arrivano uno alla volta, aree che si riempiono, oggetti che si trasformano, confronti affiancati, cose da trascinare. In un episodio servono almeno
2–3 slide interattive (cursori, maniglie o pulsanti).

## Testo

- Italiano, si dà del tu, frasi brevi, tono chiaro e rigoroso, per uno studente del primo anno di Fisica che parte da zero. Prima
  l'idea, poi la formula. Ogni simbolo va definito la prima volta. Niente frasi a effetto, niente emoji.
- Riquadri: `<div class="box def|spiega|att|ricorda|esame" data-s="k"><span class="tag">Titolo</span>…</div>`:
  `def` definizione o teorema, `spiega` perché/dimostrazione/in parole semplici, `att` errori tipici e refusi delle slide,
  `ricorda` sintesi, `esame` che cosa chiede il parziale.
- Tabelle: `<div class="scorri"><table class="dati">…</table></div>`. Domande: vedi l'ultima slide di ep08 (`.domanda`, `data-r="si|no"`, risposta spiegata al passo dopo).
- Cursori: `<div class="cursori" data-s="0"><label><span>nome \(x\)</span> <input type="range" data-st="x" min max step><output data-out="x"></output></label></div>` (il testo va in uno `<span>`).
- Formule: `\( \)` in linea, `\[ \]` centrate. **Mai `\dfrac` o frazioni alte in linea** (si sovrappongono alle righe vicine): usa `a/b` oppure
  una formula centrata. Decimali con il punto. Formule centrate corte: sul telefono ci stanno circa 32 caratteri; spezza quelle lunghe.
- In `String.raw` niente `${` e niente backtick. Nell'HTML scrivi `&lt;` se `<` è seguito da una lettera. Apostrofo tipografico ’.

## Contenuto

- Copri **tutto** il contenuto dei capitoli assegnati (sono la fonte, già verificata: rispetta notazione, esempi e correzioni dei refusi),
  con più spazio a ciò che esce al parziale. Dimostrazioni: solo quelle dei capitoli, spezzate in passi brevi. Non inventare affermazioni sul docente o sulle prove.
- Struttura: apertura che mostra il problema e che cosa si saprà fare → idee una alla volta con un esempio guida → errori tipici → esercizio svolto
  o ricetta → "Mettiti alla prova" con 3–4 domande → tre righe finali. Circa 15–20 slide, 3–6 passi ciascuna.
- **Ogni numero va ricalcolato con Python** prima di scriverlo, anche quelli presi dai capitoli.

## Controlli prima di consegnare (dalla cartella del progetto)

1. `python3 strumenti/prova_lezioni.py controlla epNN` deve dire "nessun problema" (prova ogni passo, schermo largo e telefono).
2. `python3 strumenti/prova_lezioni.py foto epNN CARTELLA --tutti` e **guarda tutte le immagini**: il controllo automatico non vede etichette sopra una curva,
   scene vuote o sbilanciate, disegni che non corrispondono al testo. Poi `--stretto` per il telefono (senza `--tutti` basta).
3. Correggi e ripeti finché ogni scena è pulita e leggibile.
