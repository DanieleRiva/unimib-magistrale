---
title: AJAX, Fetch e JSON
description: Lo stesso esempio con XMLHttpRequest e con fetch, callback, promise, async e await, JSON Schema, ricerca di film in React con fetch.
sidebar:
  order: 7
---

L'architettura e l'oggetto `XMLHttpRequest` sono spiegati in [Applicazioni Web e AJAX](../../teoria/08-applicazioni-web-e-ajax/). Qui vediamo lo **stesso esempio** realizzato in due modi, e poi la versione in React.

## L'Esempio

Al click di un bottone la pagina chiede l'ora attuale a un server (`timeapi.io`), e cambia un testo quando arriva la risposta.

```html
<h1>Current Time Demo</h1>
<p id="time">Click the button to fetch the current time.</p>
<button id="loadBtn">Show current time</button>
```

### Con XMLHttpRequest

```javascript
document.getElementById('loadBtn').addEventListener('click', () => {
    const timeEl = document.getElementById('time');
    timeEl.textContent = 'Fetching…';

    const xhr = new XMLHttpRequest();
    xhr.open('GET', 'https://timeapi.io/api/Time/current/zone?timeZone=CET', true);
    xhr.onreadystatechange = function () {
        if (xhr.readyState !== XMLHttpRequest.DONE) return;   // non ancora finito
        if (xhr.status === 200) {
            const data = JSON.parse(xhr.responseText);
            timeEl.textContent = `Date: ${data.date}, time: ${data.time}`;
        } else {
            timeEl.textContent = 'Failed to fetch time. Try again.';
        }
    };
    xhr.send();
});
```

### Con fetch

```javascript
document.getElementById('loadBtn').addEventListener('click', async () => {
    const timeEl = document.getElementById('time');
    timeEl.textContent = 'Fetching…';

    try {
        const res = await fetch('https://timeapi.io/api/Time/current/zone?timeZone=CET');
        if (!res.ok) throw new Error('Network response was not ok');
        const data = await res.json();
        timeEl.textContent = `Date: ${data.date}, time: ${data.time}`;
    } catch (err) {
        console.error(err);
        timeEl.textContent = 'Failed to fetch time. Try again.';
    }
});
```

| | `XMLHttpRequest` | `fetch` |
| --- | --- | --- |
| **Basato su** | Eventi e callback | **Promise** |
| **Fine della richiesta** | `readyState === 4` | La promise si risolve |
| **Controllo dell'esito** | `status === 200` | `res.ok` (status tra 200 e 299) |
| **Lettura del JSON** | `JSON.parse(xhr.responseText)` | `await res.json()` |
| **Errori** | Ramo `else` | `try / catch` |

:::caution[fetch non fallisce con un 404]
La promise di `fetch` viene rifiutata solo se la **rete** fallisce. Un 404 o un 500 sono risposte arrivate regolarmente: per questo serve il controllo di **`res.ok`**.
:::

:::note[Imprecisioni nelle slide]
Il testo iniziale parla di ora **UTC**, ma la richiesta usa `timeZone=CET`. Il commento *synchronous callback* nella versione con XHR è errato: la callback è **asincrona**.
:::

## Le Callback

Una **callback** è una funzione passata come argomento a un altro codice, che la chiamerà **in un secondo momento**.

| Aspetto | Spiegazione |
| --- | --- |
| **Valore di prima classe** | In JavaScript le funzioni sono oggetti: si salvano in variabili, si passano, si invocano |
| **Esecuzione differita** | Non viene eseguita subito, ma quando decide il chiamante |
| **Contesto di esecuzione** | Il valore di `this` è fornito da chi la invoca, non dalla callback |
| **Asincrona o sincrona** | Asincrona con eventi e timer. **Sincrona** con `map`, `filter`, `reduce` |

:::note[Complemento: lo scope non cambia]
La tabella delle slide mette insieme `this` e *scope chain*. Solo `this` dipende da chi chiama. Lo **scope** è quello del punto in cui la funzione è **scritta** (*closure*). Le arrow function prendono da lì anche `this`.
:::

## Promise, async e await

Una **promise** è un oggetto che rappresenta il **risultato finale di un'operazione asincrona**.

| Stato | Significato |
| --- | --- |
| **pending** | In corso |
| **fulfilled** | Riuscita, con un valore |
| **rejected** | Fallita, con un errore |

```javascript
promise
    .then(result => console.log('Got', result))      // se riesce
    .catch(err => console.error('Oops', err))        // se fallisce
    .finally(() => console.log('Done'));             // in ogni caso
```

Il vantaggio rispetto alle callback è evitare l'**annidamento**: i `.then` si mettono in fila.

**`await`** sospende la funzione finché la promise non è risolta, e ne restituisce il valore.

- Si usa dentro a una funzione dichiarata **`async`**.
- Il codice **sembra** sincrono, ed è più leggibile.
- Si ferma **solo quella funzione**: il browser continua a rispondere all'utente.

```javascript
// con then
fetch(url)
    .then(res => res.json())
    .then(data => mostra(data));

// con await: equivalente
const res = await fetch(url);
const data = await res.json();
mostra(data);
```

Servono **due** `await`: il primo aspetta gli header della risposta, il secondo aspetta e interpreta il body.

## JSON e JSON Schema

Sintassi e tipi di JSON sono nella pagina di [teoria](../../teoria/08-applicazioni-web-e-ajax/#json). Chi conosce Python lo può pensare come un dizionario, con tre differenze: `true` e `false` minuscoli, `null` al posto di `None`, solo virgolette doppie.

**JSON Schema** permette di specificare i **vincoli** che un file JSON deve rispettare, e di validarlo.

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "TimeResponse",
  "type": "object",
  "properties": {
    "date": {
      "type": "string",
      "format": "date",
      "description": "ISO-8601 date part (YYYY-MM-DD)"
    },
    "time": {
      "type": "string",
      "pattern": "^\\d{2}:\\d{2}:\\d{2}$",
      "description": "HH:MM:SS (24-hour)"
    }
  },
  "required": ["date", "time"],
  "additionalProperties": false
}
```

| Parola chiave | Significato |
| --- | --- |
| `type` | Tipo del valore |
| `properties` | I campi previsti, ognuno con il suo schema |
| `pattern` | Espressione regolare che la stringa deve rispettare |
| `required` | Campi obbligatori |
| `additionalProperties: false` | Nessun altro campo è ammesso |

Si può provare su [jsonschemavalidator.net](https://www.jsonschemavalidator.net/).

:::caution[Slide 25]
L'esempio della slide **non è JSON valido**: c'è una virgola dopo l'ultima proprietà, e una virgoletta tipografica in `description`. Qui è corretto.
:::

## In React: Ricerca di un Film

L'archivio *React IMDB Search* cerca un film per titolo con l'API di [OMDb](https://www.omdbapi.com/). La parte centrale:

```jsx
function App() {
    const [title, setTitle] = useState('');
    const [movieData, setMovieData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const searchMovie = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const url = `https://www.omdbapi.com/?t=${encodeURIComponent(title)}&apikey=${API_KEY}`;
            const response = await fetch(url);
            const data = await response.json();
            if (data.Response === 'False') {      // errore segnalato dall'API
                setError(data.Error);
                setMovieData(null);
            } else {
                setMovieData(data);
            }
        } catch (err) {                           // errore di rete
            setError('Failed to fetch movie data. Please try again.');
        } finally {
            setIsLoading(false);                  // sempre
        }
    };

    return (
        <div>
            <input value={title} onChange={(e) => setTitle(e.target.value)} />
            <button onClick={searchMovie} disabled={isLoading}>Search</button>
            {isLoading && <p>Loading...</p>}
            {error && <p>{error}</p>}
            {movieData && <h2>{movieData.Title}</h2>}
        </div>
    );
}
```

:::tip[Le quattro variabili di stato]
È uno schema da ricordare per ogni chiamata di rete: **input**, **dati**, **caricamento**, **errore**. La funzione non tocca la pagina: cambia lo stato, ed è React a ridisegnare.
:::

### useEffect o Gestore di Evento?

| Quando servono i dati | Dove va la `fetch` |
| --- | --- |
| In risposta a un'**azione** dell'utente | Nel **gestore** dell'evento, come qui |
| Al **primo caricamento** del componente | In **`useEffect`** con `[]` |
| Quando cambia un valore, come un id | In `useEffect` con quel valore tra le dipendenze |

```jsx
useEffect(() => {
    let mounted = true;
    fetch(`/students/${id}`)
        .then(res => res.json())
        .then(data => { if (mounted) setStudent(data); });
    return () => { mounted = false; };
}, [id]);
```

La callback di `useEffect` **non può** essere `async`: restituirebbe una promise, mentre React si aspetta una funzione di cleanup. Si usa `.then`, oppure una funzione `async` definita all'interno.

:::note[La chiave dell'API]
Nell'archivio la chiave è scritta nel codice. In un tuo progetto usa una variabile d'ambiente, ma ricorda che nel browser resta comunque visibile: vedi [Deployment](../12-deployment-e-autenticazione/#i-segreti).
:::

### CORS

:::note[Complemento]
Per sicurezza, il browser impedisce a una pagina di leggere risposte da un'**origine** diversa (protocollo, dominio o porta), a meno che il server lo autorizzi con l'header `Access-Control-Allow-Origin`. È il meccanismo **CORS**. L'errore compare in console, la richiesta funziona con altri strumenti, e si risolve **sul server**, o passando da un server proprio.
:::

## Autotest

**1.** Che cos'è una promise? Quali stati ha?

<details>
<summary>Soluzione</summary>

Un oggetto che rappresenta il risultato finale di un'operazione asincrona. Stati: pending, fulfilled, rejected.

</details>

**2.** `await` blocca il browser?

<details>
<summary>Soluzione</summary>

No, sospende solo la funzione `async` in cui si trova.

</details>

**3.** Il server risponde 404. `fetch` entra nel `catch`?

<details>
<summary>Soluzione</summary>

No, da sola no. La promise è rifiutata solo per errori di rete. Bisogna controllare `res.ok` e lanciare un errore.

</details>

**4.** Riscrivi con `await`: `fetch(u).then(r => r.json()).then(d => console.log(d.name))`.

<details>
<summary>Soluzione</summary>

```javascript
const r = await fetch(u);
const d = await r.json();
console.log(d.name);
```

</details>

**5.** Fai un esempio di callback sincrona e uno di callback asincrona.

<details>
<summary>Soluzione</summary>

Sincrona: la funzione passata a `map`. Asincrona: quella passata ad `addEventListener` o a `setTimeout`.

</details>

**6.** Che cosa succede qui?

```javascript
const data = fetch('/names.json');
console.log(data.length);
```

<details>
<summary>Soluzione</summary>

Stampa `undefined`. Manca `await`: `data` è una promise, non i dati. Manca anche la lettura con `.json()`.

</details>

**7.** Perché la `fetch` del film non sta in `useEffect`?

<details>
<summary>Soluzione</summary>

Perché deve partire quando l'utente clicca, non automaticamente dopo un render.

</details>

## Glossario

- **`fetch`** - Funzione del browser per richieste HTTP, basata su promise.
- **Promise** - Risultato futuro di un'operazione asincrona.
- **`async`** - Dichiara una funzione che restituisce una promise.
- **`await`** - Sospende la funzione fino al risultato.
- **`res.ok`** - Vero se lo status è tra 200 e 299.
- **JSON Schema** - Descrive i vincoli di un documento JSON.
- **CORS** - Meccanismo che regola le richieste verso altre origini.
