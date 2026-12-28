---
title: Cinema - Dati da Server Diversi
description: Un mash-up con XMLHttpRequest - elenco di film, dettagli e locandina da OMDb, recensioni dal New York Times.
sidebar:
  order: 5
---

## Consegna

Costruire una pagina che, dato un elenco di film, mostri:

- **Dettagli**: regista, sceneggiatore, attori, trama.
- **Locandina**.
- **Recensione**, se disponibile: autore, sintesi e link alla pagina originale.

È un esempio di [mash-up](../../teoria/08-applicazioni-web-e-ajax/#il-web-20): le informazioni arrivano da **server diversi**, attraverso le loro API. L'elenco è predefinito, nel file `woodyAllenMovies.js`.

```javascript
const woodyAllenMovies = [
    { year: 2005, title: "Match Point" },
    { year: 2006, title: "Scoop" }
    // ...
];
```

## La Pagina

```html
<h2>Woody Allen's movies</h2>
<div class="container">
    <div class="movie"></div>                 <!-- l'elenco -->
    <div class="detail">
        <p id="details"></p>
        <p id="review"></p>
    </div>
    <div class="image"><span id="img"></span></div>
</div>
<script src="woodyAllenMovies.js"></script>
```

Al click su un film si caricano le altre sezioni, **senza cambiare pagina**.

## La Funzione loadDoc

Le API da chiamare sono due, quindi una sola funzione generica con **callback**:

```javascript
function loadDoc(url, resType, callback) {
    const xhttp = new XMLHttpRequest();
    xhttp.responseType = resType;
    xhttp.onreadystatechange = function () {
        if (xhttp.readyState == 4 && xhttp.status == 200) {
            callback(xhttp.response);
        }
    };
    xhttp.open("GET", url, true);
    xhttp.send();
}
```

**`responseType`** dice al browser come trattare la risposta, che si legge da `xhttp.response`:

| Valore | `response` contiene |
| --- | --- |
| `""` o `"text"` | Una stringa, il valore predefinito |
| `"json"` | Un **oggetto** già convertito: non serve `JSON.parse` |
| `"document"` | Un documento HTML o XML, navigabile come il DOM |
| `"blob"`, `"arraybuffer"` | Dati binari, come un'immagine |

## I Dettagli del Film

```javascript
function getMovieInfo(title) {
    document.getElementById("details").innerHTML = "";
    document.getElementById("review").innerHTML = "";
    document.getElementById("img").innerHTML = "";
    const url = "https://www.omdbapi.com/?apikey=" + OMDB_KEY +
                "&plot=full&t=" + encodeURIComponent(title);
    loadDoc(url, "json", showMovieDetails);
}

function showMovieDetails(movie) {
    document.getElementById("details").innerHTML =
        "<h3>" + movie.Title + "</h3>" +
        "<p><strong>Director</strong>: " + movie.Director + "<br>" +
        "<strong>Writer</strong>: " + movie.Writer + "<br>" +
        "<strong>Actors</strong>: " + movie.Actors + "</p>" +
        "<p>" + movie.Plot + "</p>";
    document.getElementById("img").innerHTML = '<img src="' + movie.Poster + '" alt="poster">';
    getReview(movie.Title, movie.Director);
}
```

- Prima si **svuotano** le sezioni, così non restano i dati del film precedente.
- **`encodeURIComponent`** codifica i caratteri speciali: senza, il titolo *What's Up, Tiger Lily?* o un titolo con `&` romperebbe l'URL.
- La recensione si chiede **dopo** i dettagli, perché serve il regista: sono richieste **in cascata**.

## La Recensione

```javascript
function getReview(title, director) {
    const q = encodeURIComponent(title + " " + director);
    const url = "https://api.nytimes.com/svc/search/v2/articlesearch.json?q=" + q +
                "&fq=typeOfMaterials:Review AND section.name:Movies&api-key=" + NYT_KEY;
    loadDoc(url, "json", showReviewDetails);
}

function showReviewDetails(res) {
    let review = "<p><strong>Review</strong>";
    if (res && res.response && res.response.docs && res.response.docs.length > 0) {
        const doc = res.response.docs[0];
        review += " by " + doc.byline.original +
                  " (" + doc.pub_date.substring(0, 10) + ")<br>" + doc.abstract +
                  '<br><a href="' + doc.web_url + '">Get the review</a></p>';
    } else {
        review += " not available.</p>";
    }
    document.getElementById("review").innerHTML = review;
}
```

La lunga condizione controlla **ogni livello** dell'oggetto: non tutti i film sono stati recensiti, e leggere una proprietà di `undefined` darebbe errore. In forma moderna: `if (res?.response?.docs?.length > 0)`.

:::note[Le chiavi]
Servono due chiavi gratuite: da [OMDb](https://www.omdbapi.com/) e da [NYT Developer](https://developer.nytimes.com/apis). Senza chiavi non ho potuto eseguire le chiamate reali.
:::

## L'Elenco

La soluzione delle slide usa un link con `href="javascript:void(0)"`, che non porta da nessuna parte, e un attributo `onclick`. Più semplice un bottone per film, con un listener:

```javascript
const list = document.getElementsByClassName("movie")[0];
for (const movie of woodyAllenMovies) {
    const button = document.createElement("button");
    button.textContent = movie.title + " (" + movie.year + ")";
    button.addEventListener("click", () => getMovieInfo(movie.title));
    list.appendChild(button);
}
```

Così l'apostrofo in un titolo non crea problemi con le virgolette, e il controllo si usa anche da tastiera.

:::caution[Errori nel materiale]
- Slide 10: `href="href="javascript:void(0)"` è ripetuto.
- Nel CSS dell'archivio, `div. image` ha uno spazio: il selettore non è valido, e la regola viene ignorata. Corretto: `div.image`.
- Il titolo del film non viene codificato nell'URL.
:::

## Le Evoluzioni Proposte

**Versione 2** - Estrarre l'elenco dalla pagina [Wikipedia](https://en.wikipedia.org/wiki/Woody_Allen_filmography): si cerca la tabella con classe `wikitable`, e da ogni riga si leggono anno e titolo.

**Versione 3** - Un server Node con una pagina di registi: cliccandone uno, il server crea il JSON con i film e restituisce la pagina.

## Esercizi Aggiuntivi

**1.** Dato il documento della pagina, estrai i film dalla prima `wikitable`, con l'anno nella prima cella e il titolo nella seconda.

<details>
<summary>Soluzione</summary>

```javascript
function extractMovies(doc) {
    const movies = [];
    for (const row of doc.querySelectorAll("table.wikitable tr")) {
        const cells = row.querySelectorAll("th, td");
        const year = parseInt(cells[0]?.textContent);
        if (!isNaN(year) && cells[1]) {
            movies.push({ year, title: cells[1].textContent.trim() });
        }
    }
    return movies;
}
```

Il controllo su `year` salta l'intestazione. Su Wikipedia c'è una difficoltà in più: una cella dell'anno può valere per più righe (`rowspan`), e nelle righe seguenti manca.

</details>

**2.** Perché la versione 3 sposta l'estrazione sul server?

<details>
<summary>Soluzione</summary>

Il browser può bloccare la lettura di pagine di altri siti (CORS), mentre un server non ha questo limite. Inoltre il risultato si può salvare e riusare per tutti i client, e le chiavi delle API restano nascoste.

</details>

**3.** L'utente clicca in fretta due film. Che cosa può andare storto?

<details>
<summary>Soluzione</summary>

Le risposte possono arrivare in ordine inverso, e la pagina mostra il film sbagliato, o i dettagli di uno con la recensione dell'altro. Bisogna ricordare l'ultimo film richiesto e ignorare le altre risposte.

</details>
