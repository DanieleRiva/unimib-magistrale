---
title: Applicazioni Lato Server con Node.js ed Express
description: Node.js, npm, modello asincrono, Single Event Loop, moduli fs, http e URL, un web server, routing, Express, parametri di GET e POST.
sidebar:
  order: 9
---

## Node.js

**Node.js** è una piattaforma costruita su **V8**, il motore JavaScript di Chrome, che permette di eseguire JavaScript **fuori dal browser** e di realizzare applicazioni Web veloci e scalabili.

- V8 è open source, molto efficiente e usa poche risorse.
- Il modello di I/O è **non bloccante** e **a eventi**.
- Il framework è **modulare**.

**npm** (*Node Package Manager*) è il gestore dei moduli:

| Compito | Come |
| --- | --- |
| **Installare** i package | `npm install express` |
| Gestire le **dipendenze** e le versioni | File **`package.json`** |
| **Condividere** software | Grande libreria open source, con una vasta comunità |

Il riuso semplifica le applicazioni e ne alza la qualità: un package usato in molti contesti è più collaudato.

## Sincrono e Asincrono

![](../../../../assets/applicazioni-web-progettazione-e-sviluppo/chiamata-sincrona-asincrona.png)

| | Sincrono | Asincrono |
| --- | --- | --- |
| **Il chiamante** | Si **blocca** in attesa del risultato | **Prosegue** |
| **Il risultato** | È il valore restituito | Arriva più tardi: genera un **evento**, che esegue la **callback** |

```javascript
// sincrono: a chiamata di procedura
const dato = getRepresentationSync(url);
alert(dato);                                  // la funzione ha completato

// asincrono: a eventi, con callback
getRepresentationAsync(url, function (dato) {
    alert(dato);                              // eseguita quando il dato arriva
});
// qui la funzione non ha ancora completato
```

### Esempio: Leggere un File

```javascript
const fs = require('fs');

// lettura sincrona
const nome = fs.readFileSync('file.txt', 'utf8');
console.log('Dopo la funzione - ' + nome);
```

```javascript
const fs = require('fs');
let nome;

// lettura asincrona
fs.readFile('file.txt', 'utf8', function (err, nome) {
    if (err) throw err;
    console.log('Nella callback - ' + nome);
});
console.log('Dopo la funzione - ' + nome);
```

Se il file contiene `Mario Rossi`, la seconda versione stampa:

```text
Dopo la funzione - undefined
Nella callback - Mario Rossi
```

:::tip[Un classico da esame]
L'ultima riga del programma viene eseguita **prima** della callback. Inoltre il parametro `nome` della callback è una variabile **diversa** da quella esterna, che resta sempre `undefined`.
:::

Il modulo **`fs`** legge, crea, aggiorna, cancella e rinomina i file.

## Il Single Event Loop

![](../../../../assets/applicazioni-web-progettazione-e-sviluppo/event-loop.png)

L'esecuzione in Node si basa su un **Single Event Loop**, che:

1. **preleva** un evento da una **singola coda**
2. lo **serve** eseguendo le operazioni previste: callback, accesso a file, alla rete.

:::caution[È logico, non fisico]
Le operazioni sono eseguite **logicamente in sequenza**. A livello fisico, quelle di I/O sono affidate a **thread** autonomi, che lavorano in parallelo. Il modello:

- si basa su operazioni **stateless**
- **disaccoppia** la programmazione dall'esecuzione, e favorisce la **scalabilità**.
:::

La lettura di un file, passo per passo:

| # | Chi | Cosa fa |
| --- | --- | --- |
| 1 | **App** | Inserisce nella coda la richiesta "leggi il file ed esegui la callback" |
| 2 | **Loop** | Estrae la richiesta |
| 3 | **Loop** | La assegna a un esecutore (thread) |
| 4 | **Esecutore** | Legge il file, e al termine inserisce in coda l'evento della callback |
| 5 | **Loop** | Estrae l'evento della callback |
| 6 | **Loop** | Fa eseguire la callback |
| 7 | **App** | Vede l'effetto della richiesta originale |

:::caution[Slide 6 e 7]
La slide dice che *ogni* operazione, callback comprese, è eseguita da un thread autonomo. Il **codice JavaScript**, e quindi le callback, gira su **un solo thread**, quello del loop. Solo l'I/O e pochi lavori pesanti usano altri thread. La conseguenza pratica: un ciclo lungo in una callback **blocca tutto il server**.
:::

## Un Server HTTP

Il modulo `http` è predefinito, non va installato.

```javascript
const http = require('http');
const hostname = 'localhost';
const port = 3000;

const server = http.createServer((req, res) => {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Hello World\n');
});

server.listen(port, hostname, () => {
    console.log(`Server running at http://${hostname}:${port}/`);
});
```

| Elemento | Che cos'è |
| --- | --- |
| `createServer(callback)` | Registra la funzione eseguita **a ogni richiesta** |
| `req` | `IncomingMessage`: la richiesta (`req.url`, `req.method`) |
| `res` | `ServerResponse`: la risposta da costruire |
| `listen(port, hostname, callback)` | Mette il server in ascolto |
| `res.end()` | **Chiude** la risposta. Se manca, il browser resta in attesa |

:::caution[Slide 10]
La slide scrive il messaggio tra **apici singoli**: `'Server running at http://${hostname}...'`. Così `${hostname}` viene stampato alla lettera. Servono i **backtick**.
:::

## Il Modulo URL

La classe `URL` scompone un indirizzo:

```javascript
const q = new URL('http://localhost:8080/default.htm?year=2017&month=february');
q.host;                          // 'localhost:8080'
q.pathname;                      // '/default.htm'
q.search;                        // '?year=2017&month=february'
q.searchParams.get('month');     // 'february'
```

`req.url` contiene solo il percorso, quindi serve una **base**: `new URL(req.url, 'http://localhost:8080')`.

:::caution[Slide 13]
La slide usa `q.query.month`. La proprietà `query` esiste solo nella vecchia funzione `url.parse()`: con `new URL()` è `undefined`, e il codice dà errore. Si usa **`q.searchParams.get('month')`**.
:::

## Un Semplice Web Server

Un file server **riceve** una richiesta, **estrae** il nome della risorsa e **restituisce** la sua rappresentazione. Questo serve i file della cartella `public`:

```javascript
const http = require('http');
const fs = require('fs');

http.createServer(function (req, res) {
    const q = new URL(req.url, 'http://localhost:8080');
    const pathname = q.pathname === "/" ? "/index.html" : q.pathname;
    const filename = "./public" + pathname;

    fs.readFile(filename, function (err, data) {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/html' });
            return res.end("404 Not Found");
        }
        const contentType = filename.endsWith('.json') ? 'application/json' : 'text/html';
        res.writeHead(200, { 'Content-Type': contentType });
        res.write(data);
        return res.end();
    });
}).listen(8080);
```

| Scelta | Perché |
| --- | --- |
| `"/"` diventa `/index.html` | È la pagina di default |
| Cartella `public` | Separa i file **pubblici** dal codice. Leggendo dalla cartella corrente, come nella versione precedente delle slide, chiunque potrebbe scaricare il **sorgente del server** |
| `Content-Type` | Dice al browser come interpretare i dati |
| `return` dopo il 404 | Senza, il codice proseguirebbe e scriverebbe una seconda risposta |

**Esercizio delle slide**: gestire anche gli altri formati.

<details>
<summary>Soluzione</summary>

```javascript
const path = require('path');

const TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg'
};
const contentType = TYPES[path.extname(filename)] || 'application/octet-stream';
```

</details>

### Il Routing

Il **routing** associa a ciascun **endpoint e metodo HTTP** la funzione che lo gestisce.

```javascript
http.createServer(function (req, res) {
    if (req.method === 'GET') {
        doGET(req, res);
    } else if (req.method === 'POST') {
        doPOST(req, res);
    } else {
        res.writeHead(405, { 'Content-Type': 'text/plain' });
        res.end('Method Not Allowed');
    }
}).listen(8080);
```

`405 Method Not Allowed` significa che la risorsa esiste, ma non accetta quel metodo.

## Express

Scrivere tutto a mano è faticoso. **Express** è un framework che offre gli strumenti per realizzare un server con **risorse statiche** e **rappresentazioni dinamiche**.

```bash
mkdir ttc
cd ttc
npm install express
```

```javascript
const express = require('express');
const app = express();                      // nome convenzionale

app.use(express.static('public'));          // risorse statiche

app.get('/', function (req, res) {
    res.send('Hello World');
});

const server = app.listen(8081, function () {
    console.log(`Listening on port ${server.address().port}`);
});
```

La forma generale è **`app.METHOD(PATH, HANDLER)`**:

| Parte | Significato |
| --- | --- |
| `METHOD` | Il metodo HTTP: `get`, `post`, `put`, `delete` |
| `PATH` | La **rotta**. Può contenere parametri ed espressioni regolari |
| `HANDLER` | La funzione eseguita quando la rotta corrisponde, con `req` e `res` |

Con `express.static('public')`, il file `public/index.html` è disponibile su `localhost:8081/index.html`: il nome della cartella **non** compare nell'URL.

:::note[Complemento: chi vince su "/"?]
Express esamina middleware e rotte **nell'ordine in cui sono scritti**. Se esiste `public/index.html`, la richiesta di `/` riceve quel file, e `Hello World` non compare mai.
:::

### Le Rotte

```javascript
app.get('/users', function (req, res) { res.send('Page Listing'); });
app.delete('/users/:id', function (req, res) { res.send('Deleted ' + req.params.id); });
```

Il carattere `:` introduce una **variabile**, che si legge in `req.params`.

:::caution[Slide 26: con Express 5 è cambiato]
La slide usa `'/ab*cd'` per far corrispondere `abcd`, `abxcd`, `ab123cd`. Valeva in Express 4. In **Express 5**, la versione che si installa oggi, dopo `*` va il **nome** di un parametro: la rotta avrebbe un altro significato. Usa un'espressione regolare: `app.get(/^\/ab.*cd$/, ...)`.
:::

## Ricevere Parametri

| | GET | POST |
| --- | --- | --- |
| **Dove sono i dati** | In coda alla **URL**: `?chiave=valore&chiave=valore` | Nel **body**, un documento autonomo |
| **Uso tipico** | Leggere: "dammi gli ordini di marzo" | Modificare: "aggiorna i codici" |
| **In Express** | `req.query` | `req.body`, **dopo** aver attivato un parser |

```text
GET /myCompany/orders?item=Q2345&date=2022-03 HTTP/1.1

POST /myCompany/orders HTTP/1.1
Content-Type: application/x-www-form-urlencoded

update=true&oldItem=Q2345&newItem=Q68254&date=2022-04
```

**Con GET**:

```javascript
app.get('/process_get', function (req, res) {
    const response = {
        first_name: req.query.first_name,
        last_name: req.query.last_name
    };
    res.json(response);
});
```

**Con POST**:

```javascript
app.use(express.urlencoded({ extended: false }));

app.post('/process_post', function (req, res) {
    console.log(req.body.first_name + ' - ' + req.body.last_name);
    res.json(req.body);
});
```

I nomi `first_name` e `last_name` sono gli attributi `name` dei campi del form.

`express.urlencoded` è un **middleware**, una funzione eseguita tra l'arrivo della richiesta e la rotta:

1. intercetta le richieste con dati `application/x-www-form-urlencoded`
2. analizza il body
3. lo trasforma in un oggetto JavaScript
4. lo rende disponibile in `req.body`.

| `extended` | Parser | Adatto a |
| --- | --- | --- |
| `false` | `querystring` di Node.js | Dati semplici |
| `true` | `qs` | Oggetti e array annidati |

:::note[body-parser]
Alcune slide usano il modulo separato `body-parser`. Oggi è già incluso: `express.urlencoded()` per i form ed `express.json()` per il JSON.
:::

:::caution[Slide 23]
`response = { ... }` senza `const` crea una variabile **globale**, condivisa tra tutte le richieste. Inoltre `res.end(JSON.stringify(...))` non imposta il `Content-Type`: `res.json(...)` lo fa.
:::

## Autotest

**1.** Che cosa sono V8 e npm?

<details>
<summary>Soluzione</summary>

V8 è il motore che esegue JavaScript, lo stesso di Chrome. npm è il gestore dei moduli: installa i package e gestisce le dipendenze scritte in `package.json`.

</details>

**2.** Che cosa stampa questo codice?

```javascript
fs.readFile('file.txt', 'utf8', () => console.log('A'));
console.log('B');
```

<details>
<summary>Soluzione</summary>

Prima `B`, poi `A`. `readFile` è asincrona: la callback viene eseguita dopo il codice in corso.

</details>

**3.** Come può Node gestire molte richieste con un solo event loop?

<details>
<summary>Soluzione</summary>

L'I/O è non bloccante: viene affidato ad altri esecutori, e il loop nel frattempo serve altri eventi. Quando l'operazione finisce, la sua callback entra nella coda.

</details>

**4.** Quando il modello di Node è poco adatto?

<details>
<summary>Soluzione</summary>

Con calcoli lunghi in JavaScript: occupano l'unico thread, e bloccano tutte le altre richieste.

</details>

**5.** Perché i file statici stanno in `public`?

<details>
<summary>Soluzione</summary>

Per esporre solo quelli. Il codice del server e i dati privati restano fuori, e non si possono scaricare.

</details>

**6.** Dove si leggono i dati di `/students?degree=LM-INF`, di `/students/54321` e di un form inviato in POST?

<details>
<summary>Soluzione</summary>

In `req.query.degree`, in `req.params.id` (con rotta `/students/:id`) e in `req.body`.

</details>

**7.** `req.body` è `undefined`. Qual è la causa più probabile?

<details>
<summary>Soluzione</summary>

Manca il middleware che analizza il body, oppure è registrato dopo la rotta, oppure il `Content-Type` della richiesta è di un altro tipo.

</details>

## Glossario

- **Node.js** - Piattaforma per eseguire JavaScript fuori dal browser.
- **V8** - Motore JavaScript di Chrome.
- **npm** - Gestore dei package.
- **`package.json`** - Descrive il progetto e le sue dipendenze.
- **I/O non bloccante** - Le operazioni non fermano il programma.
- **Event Loop** - Ciclo che estrae gli eventi dalla coda e li serve.
- **Routing** - Associazione tra metodo, URL e funzione.
- **Express** - Framework Web per Node.js.
- **Middleware** - Funzione eseguita tra la richiesta e la rotta.
- **`req.query`**, **`req.params`**, **`req.body`** - Parametri nella query string, nel percorso e nel body.
