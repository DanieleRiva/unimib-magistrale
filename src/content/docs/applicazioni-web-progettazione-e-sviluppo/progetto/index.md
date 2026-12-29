---
title: Progetto Facoltativo
description: Regole ufficiali, requisiti, punti, scadenza del 12 febbraio 2027, idee con API verificate, piano di lavoro e checklist del progetto di Applicazioni Web.
sidebar:
  order: 1
---

:::note[Fonte]
Annuncio ufficiale di **Giuseppe Vizzari** per l'a.a. 2026/27, dicembre 2026. Ciò che è un mio consiglio è indicato come tale.
:::

## In Breve

| | |
| --- | --- |
| **È obbligatorio?** | No, è **facoltativo** |
| **Scadenza** | **12 febbraio 2027**. Deroghe solo per motivi seri |
| **Come si aderisce** | Compilando il **form** linkato nell'annuncio, con l'account `@campus.unimib.it`. Le risposte si possono modificare |
| **Gruppo** | Da soli o in **2**. In due non deve essere doppio, ma curato sotto ogni aspetto |
| **Punti** | Da **0 a 5**, sommati al voto dello scritto |
| **Frequenza ai laboratori** | L'annuncio **non la richiede** |

## I Requisiti

| Livello | Che cosa |
| --- | --- |
| **Obbligatori** | Un **servizio esterno** che fornisca almeno parte dei dati |
| | Dati visualizzati come **elenco** e come **card** |
| | Pagina di **dettaglio** del singolo elemento |
| **Opzionali, ma valutati** | Aspetto grafico almeno accettabile |
| | **Filtri**, soprattutto nell'elenco |
| | Uso ragionevole di altre tecnologie, anche non viste a lezione |

:::tip[È lo schema del Pokedex]
Griglia e tabella, dettaglio, dati da un'API: il [Pokedex](../laboratorio/13-progetto-pokedex/) copre già i tre requisiti obbligatori. Gli mancano proprio i **filtri**, che qui sono valutati.
:::

### Le Parti Avanzate

Servono a chi vuole un progetto più completo, o a chi ha nel piano di studio **2 CFU aggiuntivi** da coprire:

- altri servizi esterni, per esempio l'[autenticazione con Auth0](../laboratorio/12-deployment-e-autenticazione/#autenticazione-con-auth0)
- funzioni non banali, come una ricerca con **autocompletamento**
- dati da **DBpedia o Wikidata**, interrogati con SPARQL ([Semantic Web in Breve](../teoria/11-semantic-web/))
- un **server di supporto**, proprio o di terze parti come Supabase
- altre idee, da **concordare prima**.

## Che Cosa Si Consegna

| Elemento | Forma preferita | Alternativa |
| --- | --- | --- |
| **Applicazione** | Un **indirizzo** da cui usarla subito | Una build, con istruzioni brevi e chiare per avviarla |
| **Codice sorgente** | Repository **GitHub** o equivalente | Cartella condivisa in cloud |
| **Documentazione tecnica** | Nel repository | Allegata o in cloud |

La documentazione deve descrivere l'**organizzazione del progetto**, per facilitare la lettura del codice. Il docente sconsiglia di metterla in una pagina dell'app stessa: si tende a semplificare troppo.

Il repository è anche un **biglietto da visita**: vale la pena curarlo.

## I Punti

| Punti | Quando |
| --- | --- |
| **5** | Realizzazione fatta molto bene **e documentata** |
| **0** | Plagio, o codice generato dall'IA senza sapere che cosa si è consegnato |

L'annuncio supera i dubbi precedenti: il syllabus parlava di 4 punti, la presentazione di 5 riservati a chi aveva frequentato, con possibili punti sottratti.

:::caution[Restano due dubbi]
- **Discussione**: il [syllabus](https://elearning.unimib.it/course/info.php?id=69139) prevede una discussione **individuale**, la presentazione la vuole in presenza. L'annuncio non dice quando.
- **Informatica**: il form è intitolato *TTC*. L'annuncio non esclude gli altri corsi di laurea, ma chi è di Informatica può chiedere una conferma rispondendo allo stesso thread.
:::

## Idee

Ho provato queste API il 29 dicembre 2026: rispondono, non richiedono una chiave e accettano richieste dal browser ([CORS](../laboratorio/07-ajax-fetch-e-json/#cors)).

| Idea | API | Filtri possibili | Nota |
| --- | --- | --- | --- |
| **Catalogo di serie TV** | [TVmaze](https://www.tvmaze.com/api) | Genere, lingua, voto, anno | **La più semplice**: una chiamata restituisce circa 240 serie complete di immagini |
| **Dispensa e ricette** | [Open Food Facts](https://world.openfoodfacts.org/) | Categoria, allergeni, Nutri-Score | **La più originale**: [spiegata sotto](#esempio-dispensa-e-ricette) |
| **Ricettario** | [TheMealDB](https://www.themealdb.com/api.php) | Categoria, cucina, ingrediente | Un filtro alla volta sul server, gli altri sul client |
| **Libreria** | [Open Library](https://openlibrary.org/developers/api) | Autore, anno | Catalogo enorme: ricerca e paginazione. Copertine a volte mancanti |
| **Galleria d'arte** | [Art Institute of Chicago](https://api.artic.edu/docs/) | Artista, periodo | Molto visiva. Da verificare il caricamento delle immagini |

OMDb e TMDB vanno bene, ma richiedono una chiave, che in un'app pubblicata [resta visibile](../laboratorio/12-deployment-e-autenticazione/#i-segreti). **REST Countries** è da evitare: l'indirizzo usato in molti tutorial ora rimanda a un vecchio file.

### Esempio: Serie TV

| Requisito | Come |
| --- | --- |
| Servizio esterno | `https://api.tvmaze.com/shows?page=0` |
| Card ed elenco | Pulsante che alterna griglia e tabella, con gli **stessi dati** |
| Dettaglio | Rotta `/shows/:id`, con `https://api.tvmaze.com/shows/{id}?embed=cast` |
| Filtri | Genere, lingua, voto minimo, testo nel titolo |
| Un tocco in più | Preferiti in `localStorage` |
| Extra avanzato | Ideatori della serie da **Wikidata** |

I filtri sono **stato derivato**: non serve un'altra variabile di stato per l'elenco filtrato.

```jsx
const visible = shows.filter((s) =>
    (genre === '' || s.genres.includes(genre)) &&
    (s.rating.average ?? 0) >= minRating &&
    s.name.toLowerCase().includes(query.toLowerCase())
);
```

Per l'extra, TVmaze fornisce il codice IMDb di ogni serie, e Wikidata permette di cercarlo (proprietà `P345`; `P170` è l'autore):

```sparql
SELECT ?creatorLabel WHERE {
  ?item wdt:P345 "tt0411008" .
  ?item wdt:P170 ?creator .
  SERVICE wikibase:label { bd:serviceParam wikibase:language "it,en". }
}
```

Per *Lost* restituisce J. J. Abrams, Damon Lindelof e Jeffrey Lieber. È un buon rapporto tra lavoro e risultato: poche righe, e un'opzione avanzata citata nell'annuncio.

I dati di TVmaze sono con licenza CC BY-SA: va **citata la fonte** nell'app.

### Esempio: Dispensa e Ricette

Un'app che sa **che cosa hai in casa** e ti dice che cosa puoi cucinare. A differenza di un ricettario, i dati esterni non sono ricette già pronte, ma **prodotti veri del supermercato**, da [Open Food Facts](https://world.openfoodfacts.org/).

| Requisito | Come |
| --- | --- |
| Servizio esterno | Codice a barre o ricerca, e arrivano nome, marca, foto, Nutri-Score, allergeni, calorie |
| Elenco e card | La **dispensa**: i prodotti che hai in casa |
| Dettaglio | Valori nutrizionali, allergeni, scadenza, ricette che lo usano |
| Filtri | Categoria, allergeni, Nutri-Score, in scadenza |
| Funzione distintiva | Le **tue ricette**, ordinate per ingredienti già in casa, e la **lista della spesa** con quelli mancanti |

| Versione | Che cosa comprende |
| --- | --- |
| **1. Minima**, già consegnabile | Ricerca del prodotto, dispensa in elenco e card, dettaglio, filtri |
| **2. Completa** | Ricette proprie, "che cosa posso cucinare", lista della spesa |
| **3. Extra** | Scansione con la fotocamera, dispensa condivisa in famiglia con Supabase |

Le due chiamate che servono:

```javascript
const FIELDS = 'code,product_name,brands,quantity,image_front_small_url,' +
               'nutriscore_grade,allergens_tags,categories_tags,nutriments';

// un prodotto, dal codice a barre
const byCode = (code) =>
    `https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${FIELDS}`;

// ricerca per nome
const byName = (text) =>
    `https://search.openfoodfacts.org/search?q=${encodeURIComponent(text)}&langs=it&page_size=20`;
```

Provate il 29 dicembre 2026 con prodotti italiani: funzionano senza chiave e dal browser. Per esempio, `8076800195057` sono gli Spaghetti n. 5 Barilla.

:::caution[Che cosa può andare storto]
- **I dati sono inseriti dagli utenti**: nomi in altre lingue, campi mancanti. Ogni campo va considerato facoltativo.
- **La ricerca a volte non risponde**: un altro indirizzo di ricerca, `/api/v2/search`, ha dato un errore 503 in una prova su tre. Servono un messaggio chiaro, e il salvataggio dei prodotti già scaricati.
- **Collegare prodotti e ingredienti** è la parte difficile. "Spaghetti n. 5" non è "pasta": la soluzione semplice è far scegliere all'utente l'ingrediente, quando aggiunge il prodotto.
- **La fotocamera**: l'API `BarcodeDetector` non è disponibile in tutti i browser, quindi serve una libreria. L'inserimento a mano del codice va previsto comunque.
:::

I dati sono con licenza ODbL: va **citata la fonte**.

### Next.js o Vite?

L'annuncio ammette tecnologie non viste a lezione, quindi Next.js non è escluso. La scelta dipende da dove si parte:

- **da zero**: conviene **Vite con React Router**, quello usato nel corso;
- **da un proprio progetto in Next.js** già funzionante: conviene **tenere Next.js**. Riscriverlo costa giorni e non dà punti.

Le differenze sono poche:

| | Next.js | Vite + React Router |
| --- | --- | --- |
| **Rotte** | Dalle cartelle in `app/` | Scritte in `<Routes>` |
| **Parametri** | `[id]` | `:id`, letto con `useParams()` |
| **Link** | `<Link href>` | `<Link to>` |
| **Dati** | Anche nei Server Component | Solo nel browser: `useEffect` e `fetch` |
| **Server** | Incluso | Assente: serve un servizio esterno |

Il punto da ripassare è la riga **Dati**: `useEffect`, dipendenze e cleanup sono centrali nel corso, mentre con Next.js spesso si evitano.

### Partire da un Proprio Ricettario

Un ricettario personale ha di solito già elenco, card, dettaglio e filtri. Quello che gli manca è l'unico requisito che non si può saltare: il **servizio esterno**. Il lavoro da fare, in ordine:

| Passo | Che cosa | Perché |
| --- | --- | --- |
| **1** | **Strutturare gli ingredienti**: nome, quantità, unità, al posto di un testo libero | Senza, non si possono sommare quantità né collegare prodotti |
| **2** | **Collegare Open Food Facts**: l'utente associa un ingrediente a un prodotto, da cui arrivano foto, Nutri-Score, allergeni e calorie | È il requisito obbligatorio |
| **3** | **Lista della spesa** dalle ricette scelte, con le quantità sommate | Funzione distintiva, e motiva i passi 1 e 2 |
| **4** | **Filtri** su allergeni e Nutri-Score, ricerca per testo | Valutati esplicitamente |
| **5** | **Documentazione tecnica** e pulizia del codice | Necessaria per i 5 punti |

I passi 1, 2 e 5 bastano per consegnare. La chiamata a Open Food Facts va fatta dal **server**, con i risultati salvati: così l'app funziona anche quando il servizio non risponde.

:::caution[Riusare codice proprio]
- **Va dichiarato**: che cosa esisteva già e che cosa è nuovo. Conviene chiederlo al docente prima di iniziare, e lavorare in un repository nuovo.
- **In due**, entrambi devono saper spiegare **tutto** il codice, anche quello vecchio.
- Grafica, illustrazioni e testi devono essere propri: ispirarsi a un sito va bene, copiarlo no. Il plagio vale 0 punti.
- Niente dati personali o di famiglia nella versione consegnata. Se serve l'accesso, si prepara un **account di prova** per il docente.
:::

## Struttura Consigliata

```text
src/
├── main.jsx
├── App.jsx              # layout e rotte
├── views/               # una pagina ciascuno
├── components/          # parti riusabili
├── viewmodels/          # custom hook con stato e comandi
├── services/            # chiamate alle API, localStorage
└── assets/
```

Separare i **servizi** ha un vantaggio immediato: se l'API cambia, si modifica un solo file.

## Piano di Lavoro

Un piano compatibile con gli [esami di gennaio](../esami/#calendario-fino-al-19-febbraio) e con un secondo progetto, quello di [Architettura del Software](../../architettura-del-software/progetto/), in consegna **un giorno prima**, l'11 febbraio. Per questo la consegna qui è anticipata al **7**, e il tempo previsto è di circa **due ore al giorno**: Architettura è un esame, questo dà punti extra.

| Quando | Che cosa |
| --- | --- |
| **Entro il 31 dicembre** | Compilare il **form**, scegliere l'idea e l'eventuale compagno |
| **20 - 22 gennaio** | Mentre si studia React: scheletro con Vite, rotte, elenco dall'API. Vale come **esercizio per lo scritto** |
| **2 - 3 febbraio** | Card, elenco, dettaglio, filtri. **Primo deployment** |
| **4 - 5 febbraio** | Caricamento ed errori, stile. La funzione distintiva **solo se** il resto è finito |
| **6 febbraio** | Documentazione, pulizia del repository |
| **7 febbraio** | Prova da telefono e da un altro computer, **consegna** |
| **8 - 11 febbraio** | Solo Architettura del Software |
| **12 febbraio** | Scadenza, tenuta come margine |

Il primo deployment va fatto **presto**: gli errori di `base` e di maiuscole si risolvono meglio quando il codice è poco.

:::tip[Se il tempo non basta]
Rinuncia nell'ordine a: extra avanzato, preferiti o altre funzioni distintive, animazioni. **Non** rinunciare a filtri, aspetto e documentazione, che sono valutati esplicitamente.
:::

## Prepararsi alla Discussione

Queste domande riguardano il **tuo** codice. Devi saper rispondere senza cercare:

1. Perché questo dato è uno **stato**, e quest'altro no?
2. Perché lo stato sta in **questo** componente?
3. Che cosa succede, passo per passo, quando clicco qui?
4. Quali sono le **dipendenze** di questo `useEffect`, e che cosa succede se le tolgo?
5. Che cosa vede l'utente se la rete non funziona?
6. Perché hai scelto questa API, questa libreria, questa struttura?
7. Che cosa cambieresti con più tempo?

:::tip[Se usi l'IA]
Per ogni parte generata: leggila, **riscrivila con parole tue** in un commento o a voce, poi prova a modificarla senza aiuto. Se non ci riesci, non è pronta per la discussione.
:::

## Prima di Consegnare

- [ ] Elenco, card e dettaglio funzionano, con dati dal servizio esterno
- [ ] I filtri si combinano, e un elenco vuoto mostra un messaggio
- [ ] Il sito pubblicato funziona, anche ricaricando una pagina interna e da telefono
- [ ] Il repository si scarica e parte con `npm install` e `npm run dev`
- [ ] README con descrizione, indirizzo dell'app, avvio, autori
- [ ] Documentazione tecnica: cartelle, componenti, flusso dei dati, scelte motivate
- [ ] Nessuna chiave segreta nel repository, nemmeno nei commit vecchi
- [ ] Nessun errore nella console del browser
- [ ] Fonte dei dati citata
- [ ] Se siete in due, ognuno sa spiegare **tutto** il codice
