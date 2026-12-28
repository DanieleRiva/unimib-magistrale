---
title: Applicazioni Web Lato Client e AJAX
description: Architettura delle applicazioni Web, web server e application server, CGI, applicazioni classiche e AJAX, XMLHttpRequest, callback, JSON.
sidebar:
  order: 8
---

## L'Architettura del Web

Il Web supporta l'interazione tra client e server via **HTTP**. Il client è un **browser**, il server è un **HTTP Server** o **Web Server**.

| Pro delle applicazioni Web | Contro |
| --- | --- |
| Nessun software da installare | Inutilizzabili se la rete è fuori servizio |
| Usabili da qualsiasi punto della rete | Dati sensibili e personali transitano in rete |
| Sempre aggiornate: tutti condividono la stessa installazione | Personalizzazione ridotta |
| Integrazione tra più applicazioni | |
| Collaborazione tra utenti (Web 2.0) | |

### Il Web 2.0

| | Web 1.0 | Web 2.0 |
| --- | --- | --- |
| **Chi pubblica** | Gli editori | Gli utenti, in **comunità online** |
| **Modello di comunicazione** | **Pochi a molti** (portale) | **Uno a uno** (instant messaging), **uno a molti** (blog), **molti a molti** (wiki) |

:::tip[Dov'è l'innovazione tecnologica?]
Non in una tecnologia nuova, ma nell'**assemblaggio** di tecnologie e servizi già esistenti (*Innovation in Assembly*). HTML5, CSS3, XML-JSON, DOM e JavaScript insieme realizzano nuovi paradigmi come **AJAX**, e con essi le **Rich Internet Applications (RIA)**.
:::

Un **mash-up** è una combinazione di servizi esistenti, semplice da realizzare. Esempio: Google Maps più Flickr, per vedere su una mappa le foto della zona.

## Dal Web alle Applicazioni

Il solo Web Server offre un'interazione **statica**: restituisce documenti. Per realizzare un'applicazione serve altro:

> **Web Server + Application Server = Web Application**

Il client continua a parlare solo HTTP con il Web Server. È quest'ultimo ad avvalersi dell'**Application Server**, che esegue i programmi.

| Elemento | Ruolo |
| --- | --- |
| **URL** | Dà un nome globale alle risorse in rete. Le risorse possono essere **dinamiche**, cioè il risultato di un programma |
| **HTTP** | Offre un modello di tipo **RPC** (*Remote Procedure Call*) basato su socket: i metodi di HTTP sono le procedure |
| **CGI** (*Common Gateway Interface*) | Permette al Web Server di **attivare un programma** e di scambiare dati con esso. È la specifica di riferimento |

Con CGI l'applicazione deve implementare sia il **protocollo CGI**, sia la **logica** dell'applicazione.

### Linguaggi Interpretati

Oggi l'Application Server si occupa di entrambe le parti ripetitive: il protocollo per parlare con il Web Server e l'**interprete** del linguaggio. Al programmatore resta **solo la logica dell'applicazione**.

- **Maggiore semplicità e controllo** nella realizzazione.
- **Maggiore portabilità** su macchine diverse.

| Linguaggio | Interfaccia |
| --- | --- |
| Java | Servlet |
| PHP | Interprete PHP |
| Python | **WSGI** (*Web Server Gateway Interface*) |
| Node.js | **JSGI** (*JavaScript Gateway Interface*) |

È la stessa architettura vista nel browser con JavaScript: un ambiente che ospita un interprete.

## Applicazioni Classiche

Ogni interazione produce una richiesta HTTP, e la risposta è **una pagina intera**. Ci sono due modi per attivarla.

| Modo | Codice | Richiesta |
| --- | --- | --- |
| **Link** | `<a href="http://localhost:8080/app">` | `GET /app HTTP/1.1` |
| **Form con GET** | `<form action="/app" method="GET">` | `GET /app?campo=valore HTTP/1.1` |
| **Form con POST** | `<form action="/app" method="POST">` | `POST /app HTTP/1.1`, con i dati nel **body** |

```html
<form action="http://localhost:8080/app" method="POST">
    What is your favorite pet?<br>
    <input type="radio" name="animal" value="dog">Dog<br>
    <input type="radio" name="animal" value="cat">Cat<br>
    <input type="radio" name="animal" value="none" checked>None<br>
    <input type="submit" value="Submit">
    <input type="reset">
</form>
```

L'attributo `action` indica la risorsa attiva da chiamare. I dati inviati sono coppie **`name`=`value`**: senza `name`, un campo non viene inviato.

:::caution[Slide 15]
Il testo dice che "il parametro action di un form" indica la risorsa, ma l'esempio è un link: lì l'indirizzo è nell'attributo **`href`**. `action` riguarda le slide 16 e 17.
:::

## Applicazioni AJAX

![](../../../../assets/applicazioni-web-progettazione-e-sviluppo/ajax-vs-classico.png)

Tra l'interfaccia e il server si inserisce un **motore AJAX**, scritto in JavaScript. L'interfaccia chiama il motore, che dialoga con il server e aggiorna **solo la parte di pagina che cambia**.

| | Classica | AJAX |
| --- | --- | --- |
| **Chi invia la richiesta** | Il browser | Il codice JavaScript |
| **Risposta** | HTML + CSS | **Dati** in XML o JSON |
| **Aggiornamento** | Tutta la pagina | Una parte |
| **Comunicazione** | **Sincrona**: l'utente aspetta | **Asincrona**: l'utente continua a lavorare |

![](../../../../assets/applicazioni-web-progettazione-e-sviluppo/comunicazione-sincrona-asincrona.png)

Nel modello classico l'attività dell'utente si **interrompe** a ogni richiesta. In quello AJAX è **continua**: le richieste partono in background.

### Architetture Multilivello

![](../../../../assets/applicazioni-web-progettazione-e-sviluppo/architetture-multilivello.png)

Un'applicazione ha tre livelli: **interfaccia**, **applicazione** e **database**. Le alternative da (a) a (e) dipendono da dove passa il confine tra client e server.

| Tipo | Sul client |
| --- | --- |
| **(a)** | Parte dell'interfaccia |
| **(b)** | Tutta l'interfaccia |
| **(c)** | Interfaccia e parte dell'applicazione |
| **(d)** | Interfaccia e tutta l'applicazione |
| **(e)** | Anche parte del database |

:::tip[Da sapere]
Le applicazioni Web sono di tipo **(a), (b) e (c)**. Il motivo: client e server comunicano via HTTP, e **HTTP non permette l'accesso diretto ai database**.
:::

### Perché Ripartire l'Esecuzione

- **Prestazioni**: si alleggerisce il server da computazioni elementari (controllo ortografico, ordinamento) e si riduce il traffico di rete.
- **Personalizzazione**: l'utente sceglie colori, dati visualizzati, ordine delle finestre.
- **Single-page application**: caricamento incrementale dei soli dati che servono.

## Le Tecnologie di AJAX

**AJAX** = *Asynchronous JavaScript And XML*.

| Tecnologia | Ruolo |
| --- | --- |
| **Asynchronous** | La comunicazione tra browser e web server è asincrona |
| **JavaScript** | È il programma nella pagina: definisce il funzionamento e comunica con il server |
| **XML** | Trasferisce i dati. Oggi prevale **JSON** |
| **DOM** | Usato da JavaScript per modificare la pagina, e per navigare le risposte XML |

### I Problemi

| Problema | Perché |
| --- | --- |
| Il pulsante **indietro** non funziona | Il browser registra le visite alle pagine, non i cambi fatti da JavaScript |
| Parti di pagina cambiano **in modo inatteso** | Dovrebbe avvenire solo in zone ben definite |
| Difficile salvare uno **stato** nei preferiti | La pagina è generata da JavaScript, non dal server: l'URL non cambia |
| Più codice nel browser | Il tempo di risposta ne risente |
| Difficile da **debuggare** | La logica è divisa tra client e server |
| **Sorgente visibile** | Esposto ad attacchi e plagio |
| Carico sul server | Le richieste asincrone possono essere molte |

:::note[Complemento: come si risolvono oggi]
Il primo e il terzo problema si risolvono con la **History API**, che permette a JavaScript di cambiare l'URL senza ricaricare la pagina. È quello che fa [React Router](../../laboratorio/09-routing-in-react/).
:::

## XMLHttpRequest

L'oggetto `XMLHttpRequest` scambia dati con un server "dietro le quinte". Un bottone sostituisce il testo di un `div` con il contenuto di un file del server:

```html
<div id="demo"><p>Click on the button to change this text.</p></div>
<button type="button" onclick="loadDoc()">Replace Text</button>

<script>
    function loadDoc() {
        const xhttp = new XMLHttpRequest();              // 1. crea l'oggetto
        xhttp.onreadystatechange = function () {         // 2. cosa fare alla risposta
            if (xhttp.readyState == 4 && xhttp.status == 200) {
                document.getElementById("demo").innerHTML = xhttp.responseText;
            }
        };
        xhttp.open("GET", "ajax_text.txt", true);        // 3. prepara la richiesta
        xhttp.send();                                    // 4. la invia
    }
</script>
```

### Dove Sono le Socket?

Le funzioni **nascondono** le chiamate alla API di sistema viste in [Reti, HTTP e Socket](../07-reti-http-tcp-e-socket/#le-socket).

| Istruzione | Cosa accade, dal punto di vista logico |
| --- | --- |
| `new XMLHttpRequest()` | Predispone l'ambiente e crea la `socket()` |
| `open(...)` | Apre la connessione con la `connect()` e crea la **prima riga** della richiesta HTTP |
| `setRequestHeader(...)` | Popola gli **header**. Quelli di default sono automatici |
| `send()` | Chiude il messaggio, lo invia con `write()` e avvia la lettura con `read()`. Con una GET, senza body |
| `onreadystatechange` | Segnala ogni nuovo stato del ciclo di scrittura e lettura |

:::note[Complemento]
È uno schema **logico**. In realtà `open` non apre la connessione: la richiesta parte con `send`, e il browser può riusare connessioni già aperte.
:::

### I Metodi

| Metodo | Descrizione |
| --- | --- |
| `open(method, url, async)` | Tipo di richiesta (`GET` o `POST`), indirizzo, `true` se asincrona |
| `setRequestHeader(header, value)` | Aggiunge un header. Serve per inviare dati in POST come un form |
| `send()` | Invia la richiesta (GET) |
| `send(string)` | Invia la richiesta con un body (POST) |

```javascript
xhttp.open("POST", "/survey", true);
xhttp.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
xhttp.send("animal=dog");
```

### Le Proprietà

| Proprietà | Descrizione |
| --- | --- |
| `onreadystatechange` | La funzione chiamata **a ogni cambio** di `readyState` |
| `readyState` | Lo stato della richiesta, da 0 a 4 |
| `status` | Il codice HTTP: `200`, `404` |
| `responseText` | La risposta come **stringa** |
| `responseXML` | La risposta come documento XML |

| `readyState` | Nome | Significato |
| --- | --- | --- |
| **0** | UNSENT | Oggetto creato, `open()` non ancora chiamata |
| **1** | OPENED | `open()` è stata chiamata |
| **2** | HEADERS_RECEIVED | `send()` chiamata, header e status disponibili |
| **3** | LOADING | In scaricamento, `responseText` è parziale |
| **4** | DONE | Operazione completata |

:::tip[Due condizioni, non una]
`readyState == 4` dice che la risposta è **arrivata**. `status == 200` dice che è **andata bene**. Un errore 404 arriva comunque allo stato 4.
:::

### Sincrona o Asincrona

| `async` | Comportamento |
| --- | --- |
| **`true`** | Il programma prosegue. La risposta si gestisce in `onreadystatechange` |
| **`false`** | JavaScript si **ferma** fino alla risposta: se il server è lento, l'applicazione si blocca. Sconsigliato. Il codice va scritto dopo `send()`, senza `onreadystatechange` |

### Si Può Cambiare l'Ordine delle Istruzioni?

```javascript
const xhttp = new XMLHttpRequest();
xhttp.open("GET", "ajax_text.txt", true);
xhttp.send();
xhttp.onreadystatechange = function () { /* ... */ };   // dopo la send: sbagliato
```

**La risposta delle slide è no.** La richiesta parte con `send()`: se la risposta arrivasse prima di assegnare la funzione, nessuno la gestirebbe. La regola è: **prima si registra il gestore, poi si avvia l'operazione**.

:::note[Complemento: eppure provandolo funziona]
Se provi questo codice, di solito funziona. JavaScript esegue una cosa alla volta: gli eventi della risposta aspettano la fine della funzione in corso, e a quel punto il gestore è assegnato. Si perde solo l'evento dello stato 1. Con `async = false`, invece, la funzione **non** verrebbe mai chiamata. Resta quindi un ordine da evitare.
:::

### Una Funzione Riutilizzabile

Una **callback** è una funzione passata come parametro a un'altra funzione. Se ci sono più richieste AJAX, conviene scrivere **una sola** funzione che crea la richiesta, e passarle cosa fare con la risposta:

```javascript
function loadDoc(url, cFunc) {
    const xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function () {
        if (xhttp.readyState == 4 && xhttp.status == 200) {
            cFunc(xhttp);
        }
    };
    xhttp.open("GET", url, true);
    xhttp.send();
}

loadDoc("ajax_text.txt", function (xhttp) {
    document.getElementById("demo").innerHTML = xhttp.responseText;
});
```

L'esempio dei suggerimenti, che interroga il server mentre l'utente digita, è svolto nell'[esercizio dedicato](../../esercizi/04-suggerimenti-dal-server/).

## JSON

**JSON** (*JavaScript Object Notation*) è un formato per lo **scambio di dati**. Deriva da JavaScript, ma è usato da quasi tutti i linguaggi.

- Leggibile sia dalle persone sia dalle macchine.
- Supporta **Unicode**.
- Si **autodocumenta**: descrive struttura e nomi dei campi, oltre ai valori.
- Sintassi rigida, quindi algoritmi di parsing semplici ed efficienti.
- Rappresenta le strutture dati più generali: record, liste, alberi.

| Tipo | Esempio |
| --- | --- |
| Number | `35`, `4.5` |
| String | `"testo"`, **solo virgolette doppie** |
| Boolean | `true`, `false` |
| Array | `["Sunday", "Monday"]` |
| Object | `{ "name": "Mario", "age": 35 }` |
| null | `null` |

### JSON e Oggetti JavaScript

| | Testo JSON | Oggetto JavaScript |
| --- | --- | --- |
| **Che cos'è** | Una **stringa** | Una struttura in memoria |
| **Chiavi** | **Stringhe**, sempre tra virgolette | Nomi, virgolette facoltative |
| **Si può inviare o stampare?** | Sì | **No**: `innerHTML = obj` mostra `[object Object]` |
| **Conversione** | `JSON.parse(testo)` → oggetto | `JSON.stringify(oggetto)` → testo |

```javascript
const text = '{ "employees": [ { "firstName": "Anna", "lastName": "Smith" } ] }';
const obj = JSON.parse(text);
obj.employees[0].firstName;          // "Anna"
JSON.stringify(obj);                 // di nuovo testo
```

:::caution[Cosa si perde]
`JSON.stringify` **scarta** le funzioni e i valori `undefined`, trasforma le date in stringhe e `NaN` in `null`.
:::

### Dal JSON alla Tabella

```javascript
function mostraClienti(xhttp) {
    const clienti = JSON.parse(xhttp.responseText);
    let out = "<table><tr><th>Name</th><th>City</th><th>Country</th></tr>";
    for (const c of clienti) {
        out += "<tr><td>" + c.Name + "</td><td>" + c.City + "</td><td>" + c.Country + "</td></tr>";
    }
    document.getElementById("id01").innerHTML = out + "</table>";
}

loadDoc("Customers.json", mostraClienti);
```

Rispetto alla slide 50 ci sono i miglioramenti che suggerisce: la riga di intestazione, il `for...of` e la funzione `loadDoc` riutilizzabile.

:::note[Complemento: attenzione a innerHTML]
Se i dati vengono da altri utenti, inserirli con `innerHTML` permette di iniettare codice nella pagina (**XSS**). Per un testo semplice usa `textContent`.
:::

## Autotest

**1.** Che ruolo ha un Application Server?

<details>
<summary>Soluzione</summary>

Esegue i programmi che generano le risposte dinamiche. Implementa il protocollo per parlare con il Web Server e l'interprete del linguaggio, così il programmatore scrive solo la logica.

</details>

**2.** Che cosa permette di fare CGI?

<details>
<summary>Soluzione</summary>

Permette al Web Server di attivare ed eseguire un programma, e di scambiare dati con esso.

</details>

**3.** Che cosa cambia tra applicazione classica e AJAX?

<details>
<summary>Soluzione</summary>

Nella classica ogni richiesta restituisce una pagina HTML intera, e l'utente aspetta. In AJAX un motore JavaScript invia richieste asincrone, riceve dati e aggiorna solo una parte della pagina.

</details>

**4.** Perché le applicazioni Web non sono di tipo (d) o (e)?

<details>
<summary>Soluzione</summary>

Perché nel tipo (d) il client dialoga direttamente con il database, e nel tipo (e) ne contiene una parte. Client e server Web comunicano via HTTP, che non permette l'accesso diretto ai database.

</details>

**5.** Che cosa vale `readyState` dopo `open()`? E quando la risposta è completa?

<details>
<summary>Soluzione</summary>

1 (OPENED), e 4 (DONE).

</details>

**6.** Perché si controllano sia `readyState` sia `status`?

<details>
<summary>Soluzione</summary>

Il primo indica che l'operazione è terminata, il secondo che è riuscita. Un 404 termina comunque con `readyState` 4.

</details>

**7.** Perché il gestore va assegnato prima di `send()`?

<details>
<summary>Soluzione</summary>

Perché `send()` avvia la comunicazione. Se la risposta arrivasse prima dell'assegnazione, non ci sarebbe una funzione da eseguire.

</details>

**8.** Che differenza c'è tra `{ name: "Mario" }` e `{ "name": "Mario" }`?

<details>
<summary>Soluzione</summary>

Come oggetti JavaScript sono equivalenti. Come testo JSON è valido solo il secondo, perché le chiavi devono essere tra virgolette doppie.

</details>

**9.** Quali problemi di usabilità porta AJAX, e perché?

<details>
<summary>Soluzione</summary>

Il pulsante indietro e i preferiti non funzionano come ci si aspetta: la pagina cambia per opera di JavaScript, ma l'URL resta lo stesso.

</details>

## Glossario

- **Web Server** - Risponde alle richieste HTTP.
- **Application Server** - Esegue i programmi che generano risposte dinamiche.
- **CGI** - Specifica per il dialogo tra Web Server e programmi.
- **WSGI**, **JSGI** - Equivalenti per Python e JavaScript.
- **Mash-up** - Combinazione di servizi esistenti.
- **RIA** - Rich Internet Application.
- **AJAX** - Asynchronous JavaScript And XML.
- **SPA** - Single-Page Application.
- **`XMLHttpRequest`** - Oggetto per inviare richieste HTTP da JavaScript.
- **`readyState`** - Stato della richiesta, da 0 a 4.
- **Callback** - Funzione passata a un'altra funzione, che la chiamerà.
- **JSON** - Formato testuale per lo scambio di dati.
