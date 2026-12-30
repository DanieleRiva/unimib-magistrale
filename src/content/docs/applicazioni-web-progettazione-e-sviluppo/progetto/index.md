---
title: Progetto Facoltativo
description: Regole ufficiali, requisiti, punti, scadenza del 12 febbraio 2027, il progetto scelto (ricettario con Vite, Tailwind e Open Food Facts), piano di lavoro e checklist del progetto di Applicazioni Web.
sidebar:
  label: Regole e Piano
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

## Il Progetto Scelto: Ricettario con Prodotti Veri

:::tip[Come si fa]
La [guida passo per passo](./01-da-nextjs-a-vite/) porta il ricettario esistente da Next.js a **Vite, Tailwind e Open Food Facts**. Questa pagina spiega che cosa si fa e perché.
:::

Un ricettario in cui gli ingredienti **non si scrivono a mano**: si cercano su [Open Food Facts](https://world.openfoodfacts.org/) e si scelgono tra i prodotti veri del supermercato. Da ogni prodotto arrivano foto, marca, Nutri-Score, allergeni e calorie.

> Scrivo "farina 00", vedo quelle di Chiavazza, Parri ed Eurospin, scelgo la mia e aggiungo "300 g".

È un'idea più originale di un ricettario che mostra ricette prese da un servizio, e il servizio esterno ha un ruolo vero: senza, non si crea la ricetta.

### Come Copre i Requisiti

| Requisito | Come |
| --- | --- |
| **Servizio esterno** | Ricerca e scheda dei prodotti da Open Food Facts |
| **Elenco e card** | I risultati della ricerca, con un pulsante che alterna i due formati. Lo stesso per le ricette |
| **Dettaglio** | Pagina del **prodotto**: foto, Nutri-Score, allergeni, valori nutrizionali. Pagina della **ricetta**, con i suoi prodotti |
| **Filtri** | Ricette per tipo, difficoltà, piccantezza, stagione e tempo. Prodotti con foto e per Nutri-Score |
| **Tecnologie di contorno** | Tailwind, TypeScript, Formik. Come extra, un database e l'accesso degli utenti |

:::tip[Perché elenco e card anche per i prodotti]
Il requisito parla dei dati "che il sistema presenta", con **almeno una parte** dal servizio esterno. Se elenco, card e dettaglio esistono anche per i prodotti, il requisito è coperto senza discussioni.
:::

### Il Flusso

```text
testo + Invio → risultati (elenco o card) → scelta → scheda completa → quantità → salvata nella ricetta
                 1ª chiamata: ricerca                2ª chiamata: prodotto
```

Le chiamate sono **due** perché la ricerca non restituisce gli allergeni. Il codice, provato il 30 dicembre 2026, è nella [guida](./01-da-nextjs-a-vite/#il-servizio).

Che cosa si salva per ogni ingrediente:

```javascript
{
    text: 'Farina 00',
    quantity: '300',
    unit: 'g',
    product: { code: '8009550006342', name: 'Farina 00', brand: 'Il Molino Chiavazza', /* ... */ }
}
```

Si salva una **copia** dei dati del prodotto, non solo il codice: così la ricetta si apre anche quando Open Food Facts non risponde, e senza una chiamata per ogni ingrediente.

### Le Regole da Rispettare

:::danger[Mai scrivere "senza allergeni"]
I dati sono inseriti dagli utenti e spesso mancano. Nella prova, una **farina 00** risultava con l'elenco degli allergeni **vuoto**, benché contenga glutine. Un elenco vuoto significa "non lo so": va mostrato **"Allergeni non indicati"**. Lo stesso vale per la ricetta: accanto agli allergeni trovati va scritto quali ingredienti hanno dati incompleti.
:::

| Problema | Soluzione |
| --- | --- |
| **Limiti d'uso**: 10 ricerche e 15 schede al minuto per indirizzo IP. La documentazione **vieta** la ricerca a ogni tasto premuto | Cercare solo con **Invio** o un pulsante, e tenere in memoria le ricerche già fatte |
| **Il servizio può non rispondere** | Messaggio chiaro, pulsante "Riprova", e possibilità di continuare a scrivere la ricetta |
| **Prodotti incompleti**: senza foto, marca o Nutri-Score | Ogni campo è facoltativo: immagine sostitutiva, "Nutri-Score non disponibile" |
| **Valori sbagliati**: un prodotto "uova" indicava 535 kcal per 100 g | Presentare le calorie come **stima** |
| **Ingredienti sfusi**: basilico fresco, sale, acqua | Un'opzione di riserva, "Non lo trovo: lo scrivo io", che salva solo il testo, con `product: null` |
| **Calorie con unità diverse** | Calcolarle solo per grammi e millilitri. Per "2 uova" o "q.b." non si può |

**Dal browser o dal server?** Meglio dal **browser**: Open Food Facts lo permette ([CORS](../laboratorio/07-ajax-fetch-e-json/#cors)), e il limite vale per ogni utente. Dal server, tutti gli utenti condividerebbero lo stesso indirizzo IP. In più si usano `fetch` e lo stato di React, che servono per lo scritto.

I dati sono con licenza ODbL: va **citata la fonte** nell'app, con un link.

### Le Versioni

| Versione | Che cosa comprende |
| --- | --- |
| **1. Minima**, già consegnabile | Ricerca, elenco e card, pagina del prodotto, filtri. Ricette create con i prodotti scelti, salvate nel browser |
| **2. Completa** | Allergeni e calorie stimate della ricetta, ricavati dai prodotti |
| **3. Extra** | Accesso e ricette condivise con Supabase, oppure lista della spesa con le quantità sommate |

### Partire da un Proprio Ricettario

Il ricettario esiste già in Next.js, con Tailwind. Grafica, card, filtri e creazione guidata **si riusano**; lettura e salvataggio dei dati **si riscrivono**, perché stavano sul server; la parte dei prodotti è **nuova**. Stima: 12-16 ore, nei sette passi della [guida](./01-da-nextjs-a-vite/).

Il vecchio ricettario non si tocca: si lavora in un repository nuovo, con ricette di esempio scritte da capo.

:::caution[Riusare codice proprio]
- **Va dichiarato**: che cosa esisteva già e che cosa è nuovo. Conviene chiederlo al docente prima di iniziare.
- **In due**, entrambi devono saper spiegare **tutto** il codice, anche quello vecchio.
- Grafica, illustrazioni e testi devono essere propri: ispirarsi a un sito va bene, copiarlo no. Il plagio vale 0 punti.
- Niente dati personali o di famiglia nella versione consegnata. Se serve l'accesso, si prepara un **account di prova** per il docente.
:::

### Perché Vite

La scelta è **Vite con React Router**, gli strumenti del corso. Next.js non era escluso, e tenerlo avrebbe richiesto meno lavoro. Passare a Vite però ha due vantaggi:

- **serve per lo scritto**: `useEffect`, dipendenze, cleanup e React Router sono centrali nel corso, mentre con Next.js spesso si evitano;
- **semplifica la consegna**: niente server, niente database, niente account di prova.

| | Next.js | Vite + React Router |
| --- | --- | --- |
| **Rotte** | Dalle cartelle in `app/` | Scritte in `<Routes>` |
| **Parametri** | `[id]` | `:id`, letto con `useParams()` |
| **Link** | `<Link href>` | `<Link to>` |
| **Dati** | Anche nei Server Component | Solo nel browser: `useEffect` e `fetch` |
| **Server** | Incluso | Assente: `localStorage`, o un servizio esterno |

## Alternative

Se il progetto scelto non andasse bene, queste API rispondono, non richiedono una chiave e accettano richieste dal browser. Le ho provate il 29 dicembre 2026.

| Idea | API | Filtri possibili | Nota |
| --- | --- | --- | --- |
| **Catalogo di serie TV** | [TVmaze](https://www.tvmaze.com/api) | Genere, lingua, voto, anno | **La più semplice**: una chiamata restituisce circa 240 serie complete di immagini |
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

## Struttura Consigliata

```text
src/
├── main.tsx
├── App.tsx              # layout e rotte
├── types.ts             # Prodotto, Ingrediente, Ricetta
├── pages/               # una pagina ciascuno
├── components/          # parti riusabili
├── hooks/               # custom hook
├── services/            # Open Food Facts, ricette in localStorage
├── lib/                 # funzioni pure
└── data/                # ricette di esempio
```

Separare i **servizi** ha un vantaggio immediato: se l'API cambia, si modifica un solo file.

## Piano di Lavoro

Un piano compatibile con gli [esami di gennaio](../esami/#calendario-fino-al-19-febbraio) e con un secondo progetto, quello di [Architettura del Software](../../architettura-del-software/progetto/), in consegna **un giorno prima**, l'11 febbraio. Per questo la consegna qui è anticipata al **7**, e il tempo previsto è di circa **due ore al giorno**: Architettura è un esame, questo dà punti extra.

| Quando | Che cosa |
| --- | --- |
| **Entro il 31 dicembre** | Compilare il **form**, scegliere l'eventuale compagno |
| **20 - 22 gennaio** | Mentre si studia React: [passi 1 e 2](./01-da-nextjs-a-vite/#1-il-progetto-nuovo) della guida, cioè progetto Vite e **ricerca dei prodotti**. Vale come **esercizio per lo scritto**, ed è già l'inizio del progetto |
| **2 - 3 febbraio** | [Passi 3 e 4](./01-da-nextjs-a-vite/#3-portare-linterfaccia): interfaccia e ricette. **Primo deployment** |
| **4 - 5 febbraio** | [Passi 5 e 6](./01-da-nextjs-a-vite/#5-gli-ingredienti-dai-prodotti): ingredienti dai prodotti, allergeni, rifinitura |
| **6 febbraio** | Documentazione, pulizia del repository |
| **7 febbraio** | Prova da telefono e da un altro computer, **consegna** |
| **8 - 11 febbraio** | Solo Architettura del Software |
| **12 febbraio** | Scadenza, tenuta come margine |

Il primo deployment va fatto **presto**: gli errori di `base` e di maiuscole si risolvono meglio quando il codice è poco.

:::tip[Se il tempo non basta]
Rinuncia nell'ordine a: Supabase, calorie, preferiti, animazioni. **Non** rinunciare a filtri, aspetto e documentazione, che sono valutati esplicitamente.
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
