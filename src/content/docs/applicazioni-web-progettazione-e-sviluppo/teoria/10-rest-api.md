---
title: REST API
description: REST come stile architetturale, risorse e rappresentazioni, metodi HTTP safe, idempotenti e cacheable, codici di stato, vincoli REST e HATEOAS.
sidebar:
  order: 10
---

## Che Cos'è REST

:::tip[Definizione]
**REST** (*REpresentational State Transfer*) è uno **stile architetturale** per sistemi distribuiti.
:::

Non è un protocollo né una libreria. È un insieme di **vincoli**, che si adattano bene ai componenti del Web: **URI** e **HTTP**. Per questo si parla di *HTTP come protocollo applicativo*: i suoi metodi hanno già un significato, non serve inventarne altri.

| Principio | Significato |
| --- | --- |
| Le risorse sono definite da **URI** | Ogni cosa importante ha un indirizzo |
| Si manipolano attraverso le loro **rappresentazioni** | Non si tocca la risorsa, si scambiano documenti che la descrivono |
| Una risorsa può avere **più rappresentazioni** | JSON, HTML, XML |
| I messaggi sono **autodescrittivi e stateless** | Contengono tutto ciò che serve per capirli |
| Lo stato dell'applicazione avanza manipolando le risorse | |
| L'**ipermedia** controlla il comportamento dell'applicazione | Il client segue i link |

## Risorse e Rappresentazioni

Una **risorsa** è qualunque informazione a cui si può dare un nome: documenti, immagini, servizi, persone, collezioni.

- Ha uno **stato**, che può cambiare nel tempo.
- Ha un **identificatore**: è una risorsa tutto ciò che è abbastanza importante da essere citato.
- Espone un'**interfaccia uniforme**: l'architettura si semplifica, e le implementazioni possono evolvere in modo indipendente.

| Direzione | Cosa viene trasferito |
| --- | --- |
| Server → client | Una **rappresentazione dello stato** della risorsa |
| Client → server | Una rappresentazione **proposta** |

Da qui il nome: si *trasferisce* la *rappresentazione* di uno *stato*.

## I Metodi HTTP

HTTP ha un insieme fisso di operazioni. Tutte le risorse dovrebbero supportare **GET**.

| Metodo | Significato | Operazione |
| --- | --- | --- |
| **GET** | Recupera la rappresentazione della risorsa | Lettura |
| **HEAD** | Come GET, ma senza body nella risposta | Solo gli header |
| **POST** | Chiede al server di accettare un nuovo elemento, **subordinato** alla risorsa | Creazione |
| **PUT** | Chiede di memorizzare l'entità **all'URI indicato** | Creazione o sostituzione |
| **DELETE** | Chiede di cancellare la risorsa | Cancellazione |
| **OPTIONS** | Chiede le opzioni di comunicazione disponibili | |
| **TRACE** | Chiede di rispedire indietro il messaggio ricevuto | Diagnosi |

### Safe, Idempotente, Cacheable

| Proprietà | Definizione |
| --- | --- |
| **Safe** | Non ha altro significato che il **recupero** di informazioni: non modifica nulla |
| **Idempotente** | L'effetto di **N richieste identiche** (N > 0) è lo stesso di **una sola** |
| **Cacheable** | La risposta si può conservare e riusare |

| Metodo | Safe | Idempotente | Cacheable |
| --- | --- | --- | --- |
| **GET** | ✓ | ✓ | ✓ |
| **HEAD** | ✓ | ✓ | ✓ |
| **OPTIONS** | ✓ | ✓ | |
| **TRACE** | ✓ | ✓ | |
| **PUT** | | ✓ | |
| **DELETE** | | ✓ | |
| **POST** | | | Di norma no |

:::caution[Slide 30: la tabella è incompleta]
La slide segna GET e HEAD come *safe* ma **non** come idempotenti, e OPTIONS e TRACE come idempotenti ma non *safe*. Secondo lo standard HTTP (RFC 7231, segnalato anche su e-learning, oggi sostituito da RFC 9110), **tutti i metodi safe sono anche idempotenti**: se una richiesta non modifica nulla, ripeterla non modifica nulla. OPTIONS e TRACE sono anche safe. La tabella qui sopra segue lo standard.
:::

**Perché contano?** Se la rete cade prima della risposta, il client non sa se la richiesta è stata eseguita. Con un metodo **idempotente** può semplicemente **riprovare**. Con POST rischia di creare due volte lo stesso elemento.

:::note[Idempotente riguarda l'effetto, non la risposta]
La prima `DELETE /students/1` può rispondere `200`, la seconda `404`. È comunque idempotente: lo stato del server è lo stesso.
:::

### POST o PUT?

| | POST | PUT |
| --- | --- | --- |
| **URI** | Della **collezione**: `/students` | Dell'**elemento**: `/students/54321` |
| **Chi sceglie l'identificatore** | Il **server** | Il **client** |
| **Ripetuta** | Crea più elementi | Stesso risultato |

## I Codici di Stato

Scegliere il codice giusto è una **decisione cruciale** nello sviluppo REST: è così che il server comunica l'esito.

| Classe | Significato |
| --- | --- |
| **1xx** Informational | Richiesta ricevuta, elaborazione in corso |
| **2xx** Success | Ricevuta, compresa, accettata |
| **3xx** Redirection | Servono altre azioni per completarla |
| **4xx** Client Error | Sintassi errata o richiesta che non può essere soddisfatta |
| **5xx** Server Error | Il server non è riuscito a eseguire una richiesta **apparentemente valida** |

| Codice | Quando usarlo in un'API |
| --- | --- |
| `200 OK` | Lettura, modifica o cancellazione riuscita |
| `201 Created` | Nuovo elemento creato, con il suo indirizzo nell'header `Location` |
| `204 No Content` | Riuscita, senza nulla da restituire |
| `400 Bad Request` | Dati mancanti o errati |
| `401` / `403` | Non autenticato / senza permesso |
| `404 Not Found` | La risorsa non esiste |
| `405 Method Not Allowed` | Metodo non previsto per quella risorsa |
| `500 Internal Server Error` | Errore del server |

## Progettare un'API

Si parte da una **tabella delle operazioni**, come nell'esempio della [gestione studenti](../../esercizi/08-gestione-studenti/):

| URI | Metodo | Operazione | Codici |
| --- | --- | --- | --- |
| `/students` | GET | Elenco degli studenti | `200` |
| `/students` | POST | Aggiunge uno studente | `201` |
| `/students/{id}` | GET | Uno studente | `200`, `404` |
| `/students/{id}` | DELETE | Cancella uno studente | `200` |

:::tip[La regola pratica]
Nell'URI ci vanno **nomi**, i **verbi** sono i metodi HTTP. `DELETE /students/54321`, non `GET /deleteStudent?id=54321`. Il secondo è anche pericoloso: GET deve essere safe, e un motore di ricerca che segue i link cancellerebbe i dati.
:::

## I Vincoli REST

| Vincolo | Significato | Proprietà ottenute |
| --- | --- | --- |
| **Client-Server** | Interfaccia e dati separati | Semplicità, scalabilità, evolvibilità |
| **Stateless** | Ogni richiesta contiene **tutte** le informazioni necessarie. Il server non conserva il contesto del client | Scalabilità, affidabilità, visibilità |
| **Cacheable** | Le risposte dichiarano se si possono conservare | Scalabilità, prestazioni |
| **Uniform Interface** | Stessa interfaccia per tutte le risorse | Semplicità, evolvibilità, visibilità |
| **Layered System** | Tra client e server ci possono essere intermediari | Scalabilità, sicurezza, integrazione di sistemi legacy |

L'**interfaccia uniforme** richiede a sua volta quattro cose:

| Vincolo | Significato |
| --- | --- |
| **Identificazione delle risorse** | Ogni risorsa ha un URI |
| **Manipolazione tramite rappresentazioni** | Si inviano rappresentazioni, non comandi |
| **Messaggi autodescrittivi** | Media type standard, metadati e dati di controllo |
| **HATEOAS** | *Hypermedia as the engine of application state* |

Sono collegati tra loro: *stateless* richiede messaggi autodescrittivi. **Interfaccia uniforme + stateless + messaggi autodescrittivi = cacheable**. E la cache presuppone un sistema a livelli.

:::note[Stateless non vuol dire senza dati]
Lo **stato delle risorse** sta sul server, per esempio nel database. A non essere conservato è lo **stato della conversazione** con il singolo client. Così ogni server può rispondere a ogni richiesta, e aggiungerne altri è facile.
:::

### HATEOAS

Le rappresentazioni restituite dal server contengono **link** verso gli stati successivi. Il client li segue, senza conoscere in anticipo gli indirizzi. È come navigare un sito: si parte dalla home e si seguono i link.

```json
{
  "studentID": 54321,
  "firstName": "Mario",
  "links": {
    "self": "/students/54321",
    "all": "/students"
  }
}
```

:::note[Complemento: quanto è REST la tua API?]
Molte API dette REST usano bene URI, metodi e codici, ma non i link. Il **modello di maturità di Richardson** misura questi gradi, da 0 a 3. È descritto negli [appunti di Cloud Computing](../../../cloud-computing/teoria/10-microservices-patterns/).
:::

## Autotest

**1.** REST è un protocollo?

<details>
<summary>Soluzione</summary>

No, è uno stile architetturale: un insieme di vincoli. HTTP è il protocollo con cui di solito si realizza.

</details>

**2.** Differenza tra risorsa e rappresentazione?

<details>
<summary>Soluzione</summary>

La risorsa è l'informazione identificata da un URI. La rappresentazione è un documento che ne descrive lo stato, per esempio in JSON o in HTML. La stessa risorsa può averne più di una.

</details>

**3.** Quali tra GET, POST, PUT e DELETE sono idempotenti? E safe?

<details>
<summary>Soluzione</summary>

Idempotenti: GET, PUT e DELETE. Safe: solo GET.

</details>

**4.** Un client invia una richiesta e non riceve risposta. In quali casi può ripeterla tranquillamente?

<details>
<summary>Soluzione</summary>

Se il metodo è idempotente. Con POST potrebbe creare un duplicato.

</details>

**5.** Perché il vincolo stateless favorisce la scalabilità?

<details>
<summary>Soluzione</summary>

Ogni richiesta contiene tutto ciò che serve. Può quindi essere servita da qualsiasi server, senza condividere informazioni di sessione.

</details>

**6.** Correggi: `POST /getStudent?id=5`, `GET /removeStudent/5`.

<details>
<summary>Soluzione</summary>

`GET /students/5` e `DELETE /students/5`.

</details>

**7.** Quale codice restituisci se: lo studente non esiste, è stato creato, mancano dati, il database non risponde?

<details>
<summary>Soluzione</summary>

`404`, `201`, `400`, `500` (o `503`, servizio non disponibile).

</details>

**8.** Che cosa significa HATEOAS?

<details>
<summary>Soluzione</summary>

Il client scopre le azioni possibili seguendo i link contenuti nelle rappresentazioni, invece di conoscere gli indirizzi in anticipo.

</details>

## Glossario

- **REST** - Stile architetturale basato su risorse e rappresentazioni.
- **Risorsa** - Informazione identificata da un URI.
- **Rappresentazione** - Documento che descrive lo stato di una risorsa.
- **Safe** - Metodo che non modifica nulla.
- **Idempotente** - Metodo con lo stesso effetto, eseguito una o più volte.
- **Cacheable** - Risposta che si può conservare e riusare.
- **Stateless** - Il server non conserva il contesto del client.
- **Interfaccia uniforme** - Stesse operazioni per tutte le risorse.
- **HATEOAS** - I link guidano lo stato dell'applicazione.
