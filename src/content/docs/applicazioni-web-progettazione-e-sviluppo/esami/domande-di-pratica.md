---
title: Domande di Pratica
description: Domande a scelta multipla, domande aperte con risposta modello ed esercizi di sviluppo su tutto il programma di Applicazioni Web.
sidebar:
  order: 2
---

:::note[Non sono domande ufficiali]
Le ho scritte per questi appunti, a partire dalle slide e dal programma. Le alternative sono volutamente **plausibili**. L'esempio ufficiale è il quiz su e-learning.
:::

**Come usarla**: scelta multipla in 35 minuti, poi una domanda aperta e un esercizio **scritti a mano** prima di leggere la soluzione.

## Scelta Multipla

Una sola risposta corretta, o la più corretta.

### JavaScript

**1.** Che cosa contiene `r`?

```javascript
const r = [1, 2, 3].map(x => { x * 2; });
```

- a. `[2, 4, 6]`
- b. `[1, 2, 3]`
- c. `[undefined, undefined, undefined]`
- d. Errore di sintassi

<details>
<summary>Soluzione</summary>

**c.** Con le graffe serve `return` esplicito. Senza, la funzione restituisce `undefined` per ogni elemento.

</details>

**2.** `button.addEventListener("click", save())` è di solito sbagliato perché:

- a. `addEventListener` accetta solo arrow function
- b. `save` viene eseguita subito, e il listener riceve il suo valore di ritorno
- c. L'evento si chiama `onclick`
- d. `save` non può accedere all'evento

<details>
<summary>Soluzione</summary>

**b.** Le parentesi **chiamano** la funzione. Va passato il riferimento: `save`.

</details>

**3.** Quale confronto è vero?

- a. `[1, 2] === [1, 2]`
- b. `"5" === 5`
- c. `null === undefined`
- d. `typeof null === "object"`

<details>
<summary>Soluzione</summary>

**d.** È un'anomalia storica del linguaggio. Due array distinti sono oggetti diversi, `===` non converte i tipi, e `null` e `undefined` sono uguali solo con `==`.

</details>

**4.** Che cosa stampa?

```javascript
console.log("A");
setTimeout(() => console.log("B"), 0);
console.log("C");
```

- a. A B C
- b. A C B
- c. B A C
- d. Dipende dalla velocità del computer

<details>
<summary>Soluzione</summary>

**b.** Anche con ritardo 0, la callback attende la fine del codice in corso.

</details>

### Reti e HTTP

**5.** Il protocollo HTTP è definito *stateless* perché:

- a. Il server non salva dati
- b. Ogni richiesta è indipendente dalle precedenti
- c. La connessione TCP si chiude dopo ogni risposta
- d. Non consente l'autenticazione

<details>
<summary>Soluzione</summary>

**b.** Il server può salvare dati, e la connessione può restare aperta: non c'entrano con lo stato della **conversazione**.

</details>

**6.** Un server TCP distingue due client che usano la stessa porta di destinazione grazie a:

- a. Il contenuto della richiesta HTTP
- b. Una porta diversa assegnata dal server a ogni connessione
- c. La combinazione di indirizzi IP e porte di origine e destinazione
- d. L'header `Host`

<details>
<summary>Soluzione</summary>

**c.** La porta del server resta la stessa. È l'errore delle slide 44-48, segnalato in [Reti e Socket](../../teoria/07-reti-http-tcp-e-socket/).

</details>

**7.** Un form con `method="POST"` rispetto a GET:

- a. Cifra i dati
- b. Mette i dati nel body della richiesta
- c. Non può contenere campi nascosti
- d. È sempre asincrono

<details>
<summary>Soluzione</summary>

**b.** La cifratura dipende da **HTTPS**, non dal metodo.

</details>

### Applicazioni Web e AJAX

**8.** Il ruolo principale di CGI è:

- a. Definire il formato delle pagine dinamiche
- b. Permettere al web server di attivare un programma e scambiare dati con esso
- c. Permettere al browser di eseguire programmi del server
- d. Sostituire HTTP tra client e server

<details>
<summary>Soluzione</summary>

**b.** Il client continua a usare HTTP: CGI sta tra il web server e il programma.

</details>

**9.** Le applicazioni Web non sono di tipo (d), con tutta l'applicazione sul client e il solo database sul server, perché:

- a. Il browser non ha abbastanza potenza
- b. JavaScript non può gestire molti dati
- c. HTTP non permette l'accesso diretto al database
- d. Il codice sorgente sarebbe visibile

<details>
<summary>Soluzione</summary>

**c.** Le altre possono essere problemi reali, ma non sono il motivo strutturale indicato nel corso.

</details>

**10.** Con `XMLHttpRequest`, `readyState` vale 4 e `status` vale 404. Significa che:

- a. La risposta non è ancora arrivata
- b. La risposta è arrivata, e la risorsa non esiste
- c. La rete non funziona
- d. La richiesta va inviata di nuovo

<details>
<summary>Soluzione</summary>

**b.** Lo stato 4 indica che l'operazione è conclusa. L'esito è nello `status`.

</details>

**11.** `const data = fetch("/students");` Che cosa contiene `data`?

- a. L'elenco degli studenti
- b. Il testo JSON della risposta
- c. Una promise
- d. `undefined`, finché non arriva la risposta

<details>
<summary>Soluzione</summary>

**c.** Per avere i dati servono `await fetch(...)` e poi `await res.json()`.

</details>

**12.** Il vantaggio principale di un'applicazione AJAX è:

- a. Le risposte del server sono più veloci
- b. L'utente può continuare a usare la pagina mentre arrivano i dati
- c. Non serve più un server
- d. Il codice è più facile da correggere

<details>
<summary>Soluzione</summary>

**b.** Il server non diventa più veloce. Il debug, anzi, è più difficile.

</details>

**13.** Quale di questi è un documento JSON valido?

- a. `{ name: "Anna", age: 20 }`
- b. `{ 'name': 'Anna', 'age': 20 }`
- c. `{ "name": "Anna", "age": 20, }`
- d. `{ "name": "Anna", "age": 20 }`

<details>
<summary>Soluzione</summary>

**d.** Chiavi e stringhe tra virgolette **doppie**, nessuna virgola finale.

</details>

### Node.js e REST

**14.** Node.js gestisce molte richieste contemporanee perché:

- a. Crea un thread per ogni richiesta
- b. L'I/O è non bloccante, e un event loop serve gli eventi
- c. V8 esegue JavaScript in parallelo su tutti i core
- d. Ogni richiesta viene eseguita in un processo separato

<details>
<summary>Soluzione</summary>

**b.** a descrive il modello classico dei web server multi-thread.

</details>

**15.** In Express, con la rotta `/students/:id` e la richiesta `/students/12?full=true`:

- a. `req.params.id` è `12` e `req.query.full` è `true`, entrambi stringhe
- b. `req.query.id` è `12`
- c. `req.body.full` è `true`
- d. La rotta non corrisponde, per via del punto interrogativo

<details>
<summary>Soluzione</summary>

**a.** La query string non fa parte del percorso.

</details>

**16.** Quale metodo è idempotente ma **non** safe?

- a. GET
- b. POST
- c. PUT
- d. HEAD

<details>
<summary>Soluzione</summary>

**c.** Modifica la risorsa, ma ripeterlo dà lo stesso risultato.

</details>

**17.** Una POST crea correttamente un elemento. Il codice più adatto è:

- a. `200 OK`
- b. `201 Created`
- c. `202 Accepted`
- d. `204 No Content`

<details>
<summary>Soluzione</summary>

**b.** `200` non è sbagliato in assoluto, ma `201` è specifico, e può indicare l'indirizzo in `Location`. `202` significa che l'elaborazione avverrà dopo.

</details>

**18.** Quale URI rispetta meglio lo stile REST per cancellare lo studente 5?

- a. `POST /students/5/delete`
- b. `GET /deleteStudent?id=5`
- c. `DELETE /students/5`
- d. `DELETE /students?action=remove&id=5`

<details>
<summary>Soluzione</summary>

**c.** Il nome nell'URI, il verbo nel metodo.

</details>

### React

**19.** In React lo stato non si modifica direttamente perché:

- a. JavaScript lo impedisce
- b. React non si accorge del cambiamento e non ridisegna
- c. Lo stato è condiviso tra tutti i componenti
- d. Il Virtual DOM è in sola lettura

<details>
<summary>Soluzione</summary>

**b.** JavaScript lo permette eccome: è proprio questo il problema.

</details>

**20.** `useEffect(() => { ... }, [])` viene eseguito:

- a. A ogni render
- b. Dopo il primo render
- c. Prima del primo render
- d. Quando cambia una qualsiasi variabile di stato

<details>
<summary>Soluzione</summary>

**b.** Con `[]` non ci sono dipendenze che possano farlo ripartire. In sviluppo, lo StrictMode lo esegue due volte apposta.

</details>

**21.** Per passare la lingua scelta a molti componenti, a profondità diverse, è più adatto:

- a. Le props
- b. Un Context
- c. Una variabile globale
- d. Uno stato in ogni componente

<details>
<summary>Soluzione</summary>

**b.** Le props funzionano, ma causano prop drilling. Una variabile globale non provoca il ridisegno. Stati separati non restano allineati.

</details>

**22.** Un `<Link to="/about">` rispetto a `<a href="/about">`:

- a. Carica la pagina più velocemente dal server
- b. Cambia l'URL senza ricaricare l'applicazione
- c. Funziona solo per link esterni
- d. Aggiunge la classe `active`

<details>
<summary>Soluzione</summary>

**b.** La classe `active` la aggiunge `NavLink`.

</details>

**23.** Rispetto a un Controller, un ViewModel:

- a. Contiene le regole di dominio
- b. Espone stato e comandi alla View, e vive quanto l'interfaccia
- c. Gestisce una singola richiesta HTTP
- d. Produce l'HTML

<details>
<summary>Soluzione</summary>

**b.** a è il Model, c il Controller, d la View.

</details>

**24.** Una chiave API in un file `.env` con prefisso `VITE_`:

- a. È segreta, perché `.env` non è nel repository
- b. È segreta, perché la build la cifra
- c. È leggibile da chiunque apra il JavaScript pubblicato
- d. Non è accessibile dal codice React

<details>
<summary>Soluzione</summary>

**c.** Durante la build viene copiata nel bundle.

</details>

## Domande Aperte

**A.** Confronta il modello classico di un'applicazione Web con quello AJAX.

<details>
<summary>Risposta modello</summary>

Nel modello **classico** ogni interazione provoca una richiesta HTTP inviata dal browser, e il server risponde con una **pagina HTML intera**. La comunicazione è sincrona: l'utente aspetta, e la pagina viene ricaricata.

Nel modello **AJAX** tra interfaccia e server c'è un motore JavaScript. Un evento chiama una funzione, che invia una richiesta **asincrona** con `XMLHttpRequest` o `fetch`. Il server risponde con **dati**, in JSON o XML, e JavaScript aggiorna tramite il DOM solo la parte interessata.

Vantaggi: interazione continua, meno traffico, parte dell'elaborazione sul client. Svantaggi: pulsante indietro e preferiti non funzionano da soli, più codice nel browser, debug più difficile.

Esempio: i suggerimenti mentre si digita in un motore di ricerca.

</details>

**B.** Che cos'è REST? Descrivi i vincoli principali.

<details>
<summary>Risposta modello</summary>

REST è uno **stile architetturale** per sistemi distribuiti, non un protocollo. Le informazioni sono **risorse** identificate da URI, manipolate attraverso le loro **rappresentazioni**, per esempio in JSON.

Vincoli: **client-server**, che separa interfaccia e dati; **stateless**, ogni richiesta contiene tutto il necessario, così ogni server può rispondere e il sistema scala; **cacheable**; **interfaccia uniforme**, con gli stessi metodi per tutte le risorse; **sistema a livelli**. L'interfaccia uniforme comprende **HATEOAS**: le risposte contengono link verso gli stati successivi.

Esempio: `GET /students` elenca, `POST /students` crea, `DELETE /students/5` cancella.

</details>

**C.** Spiega il Single Event Loop di Node.js.

<details>
<summary>Risposta modello</summary>

Node esegue il codice JavaScript su un **solo thread**, con un ciclo che preleva eventi da una coda e li serve. Quando incontra un'operazione di I/O, come la lettura di un file, la **affida** a un altro esecutore e prosegue: l'I/O è **non bloccante**. Al termine, l'evento di completamento entra nella coda e il ciclo esegue la **callback**.

Così un solo processo serve molte richieste, perché non resta fermo ad aspettare. Il limite: un calcolo lungo in JavaScript occupa il ciclo e blocca tutti. Va bene per applicazioni con molto I/O, meno per quelle con molti calcoli.

</details>

**D.** Che cosa sono props e state? Come comunica un figlio con il padre?

<details>
<summary>Risposta modello</summary>

Le **props** sono i parametri che un componente riceve dal padre, in **sola lettura**. Lo **state** sono i dati propri del componente, che cambiano nel tempo attraverso la funzione di `useState`. Quando cambia lo stato, React ridisegna il componente e i suoi figli.

I dati scendono dal padre ai figli. Per comunicare verso l'alto, il padre passa come prop una **funzione**, e il figlio la chiama. Se due componenti condividono un dato, lo stato si sposta nel loro antenato comune (*lifting state up*).

</details>

**E.** Descrivi MVVM e come si realizza in React.

<details>
<summary>Risposta modello</summary>

MVVM separa **Model**, dati e regole di dominio, **View**, presentazione, e **ViewModel**, che espone alla View uno stato osservabile e dei comandi. Il collegamento è un **binding**: se cambia lo stato la View si aggiorna da sola.

In React il Model è JavaScript puro, le View sono componenti senza logica, e il ViewModel è un **custom hook** come `useTodoViewModel`. `useState` provoca l'aggiornamento della View, `useEffect` salva i dati quando cambiano.

A differenza del Controller di MVC, il ViewModel non orchestra una richiesta: ha uno stato, e vive quanto l'interfaccia. Vantaggi: codice manutenibile e testabile senza interfaccia.

</details>

**F.** Che cosa succede quando si digita `http://www.unimib.it/index.html` nel browser?

<details>
<summary>Risposta modello</summary>

Il browser scompone l'URL in protocollo, host e percorso. Chiede al **DNS** l'indirizzo IP dell'host. Apre una **connessione TCP** con la porta 80, attraverso una socket. Invia la richiesta `GET /index.html HTTP/1.1` con l'header `Host`. Il server trova la risorsa e risponde con riga di stato, header, tra cui `Content-Type`, e body. Il browser interpreta l'HTML, costruisce il **DOM**, e ripete la richiesta per ogni risorsa collegata: CSS, JavaScript, immagini.

</details>

**G.** Che cos'è il prop drilling, e come si risolve?

<details>
<summary>Risposta modello</summary>

È il passaggio di una prop attraverso componenti intermedi che non la usano, solo per raggiungerne uno profondo. Rende il codice più difficile da leggere e modificare.

Si risolve con la **Context API**: `createContext` crea il contesto, un **Provider** in alto fornisce il valore, e i discendenti lo leggono con `useContext`. È adatto a dati globali che cambiano di rado, come tema, lingua e utente. Per un passaggio di uno o due livelli bastano le props.

</details>

## Esercizi di Sviluppo

**1.** Una pagina ha un bottone *Carica* e una lista vuota `<ul id="lista">`. Al click, carica `/products` (un array di oggetti `{ name, price }`) e mostra solo i prodotti sotto i 20 euro, dal più economico.

<details>
<summary>Soluzione</summary>

```javascript
async function load() {
    const list = document.getElementById("lista");
    try {
        const res = await fetch("/products");
        if (!res.ok) throw new Error("HTTP " + res.status);
        const products = await res.json();
        list.innerHTML = "";
        products
            .filter((p) => p.price < 20)
            .sort((a, b) => a.price - b.price)
            .forEach((p) => {
                const li = document.createElement("li");
                li.textContent = `${p.name}: ${p.price} €`;
                list.appendChild(li);
            });
    } catch (err) {
        list.textContent = "Errore nel caricamento";
    }
}
document.getElementById("carica").addEventListener("click", load);
```

`sort` senza funzione di confronto ordinerebbe i valori come testo. `list.innerHTML = ""` evita duplicati al secondo click.

</details>

**2.** Progetta l'API REST di una biblioteca: elenco dei libri, filtro per autore, dettaglio, inserimento, prestito e restituzione. Indica URI, metodi e codici.

<details>
<summary>Soluzione</summary>

| URI | Metodo | Operazione | Codici |
| --- | --- | --- | --- |
| `/books` | GET | Elenco, con filtro `?author=` | `200` |
| `/books` | POST | Nuovo libro | `201`, `400` |
| `/books/{id}` | GET | Dettaglio | `200`, `404` |
| `/loans` | POST | Prestito, con `bookId` e `userId` | `201`, `400`, `409` se già in prestito |
| `/loans/{id}` | DELETE | Restituzione | `204`, `404` |

Il passaggio chiave è trattare il **prestito come una risorsa**, invece di usare verbi come `/books/5/borrow`.

</details>

**3.** Scrivi un componente React `Counter` con valore, bottoni + e -, minimo 0, e un messaggio quando raggiunge `max`, ricevuto come prop.

<details>
<summary>Soluzione</summary>

```jsx
import { useState } from 'react';

function Counter({ max }) {
    const [value, setValue] = useState(0);
    return (
        <div>
            <button onClick={() => setValue((v) => v - 1)} disabled={value === 0}>-</button>
            <span>{value}</span>
            <button onClick={() => setValue((v) => v + 1)} disabled={value >= max}>+</button>
            {value >= max && <p>Massimo raggiunto</p>}
        </div>
    );
}
```

Il messaggio **non** è uno stato: si ricava da `value` e `max`.

</details>

**4.** Trova gli errori:

```jsx
function List({ items }) {
    const [selected, setSelected] = useState([]);
    const add = (item) => {
        selected.push(item);
        setSelected(selected);
    };
    return (
        <ul>
            {items.map((item) => { <li onClick={add(item)}>{item.name}</li> })}
        </ul>
    );
}
```

<details>
<summary>Soluzione</summary>

1. `push` modifica lo stato, e `setSelected` riceve lo stesso array: nessun ridisegno. Corretto: `setSelected([...selected, item])`.
2. Le graffe nella `map` senza `return`: la lista è vuota. Usare le tonde.
3. `onClick={add(item)}` esegue `add` durante il render. Corretto: `onClick={() => add(item)}`.
4. Manca la `key` su `<li>`.

</details>

**5.** Scrivi in Express una rotta `GET /sum?a=3&b=4` che restituisce `{ "sum": 7 }`, e `400` se i parametri non sono numeri.

<details>
<summary>Soluzione</summary>

```javascript
app.get('/sum', function (req, res) {
    const a = parseFloat(req.query.a);
    const b = parseFloat(req.query.b);
    if (isNaN(a) || isNaN(b)) {
        return res.status(400).json({ error: 'a and b must be numbers' });
    }
    res.json({ sum: a + b });
});
```

Senza conversione, `"3" + "4"` darebbe `"34"`.

</details>
