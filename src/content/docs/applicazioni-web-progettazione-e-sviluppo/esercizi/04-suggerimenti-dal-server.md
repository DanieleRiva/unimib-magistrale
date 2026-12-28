---
title: Suggerimenti dal Server
description: Suggerimenti mentre l'utente digita, con i nomi caricati da un file JSON sul server tramite XMLHttpRequest e callback.
sidebar:
  order: 4
---

## Consegna

La pagina `hintLocal.html` suggerisce nomi mentre l'utente digita. I nomi sono in un array scritto nel codice. Modificare `hintServer.html` in modo che siano **caricati dal server**, dal file `names.json`:

1. Caricare i nomi con `XMLHttpRequest`.
2. Definire una funzione `loadDoc()` per gestire la richiesta.
3. Elaborare la risposta e memorizzare i nomi in un array.
4. Usare quei nomi per i suggerimenti.

L'archivio `hint-server-2026` contiene anche il server: è il [Web Server 1.0](../../teoria/09-nodejs-ed-express/#un-semplice-web-server) della teoria, con le pagine in `public`. Si avvia con `node index.js` e risponde su `http://localhost:8080`.

:::caution[Aprire la pagina dal server]
Con un doppio click sul file l'indirizzo inizia con `file://`, e la richiesta di `names.json` fallisce. Bisogna passare da `http://localhost:8080/hintServer.html`.
:::

## Da Dove si Parte

```html
First name: <input type="text" id="txt1">
<p>Suggestions: <span id="txtHint"></span></p>
```

```javascript
const names = ["Anna", "Brittany", "Cinderella"];   // array locale, più lungo

input.addEventListener("input", showHint);

function showHint() {
    const str = input.value;
    if (str.length === 0) {
        txtHint.textContent = "";
        return;
    }
    const hints = names.filter(name => name.startsWith(str));
    txtHint.textContent = hints.join(", ");
}
```

L'evento **`input`** scatta a ogni modifica del campo, anche incollando del testo.

## Soluzione

<details>
<summary>Mostra la soluzione</summary>

```javascript
let names = [];                                     // ora parte vuoto
const input = document.getElementById("txt1");
const txtHint = document.getElementById("txtHint");

function loadDoc(url, callback) {
    const xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function () {
        if (xhttp.readyState !== 4) return;
        if (xhttp.status === 200) {
            callback(JSON.parse(xhttp.responseText));
        } else {
            txtHint.textContent = "Names not available";
        }
    };
    xhttp.open("GET", url, true);
    xhttp.send();
}

function showHint() {
    const str = input.value.trim().toLowerCase();
    if (str.length === 0) {
        txtHint.textContent = "";
        return;
    }
    const hints = names.filter((name) => name.toLowerCase().startsWith(str));
    txtHint.textContent = hints.length > 0 ? hints.join(", ") : "no suggestion";
}

input.addEventListener("input", showHint);
loadDoc("/names.json", (data) => { names = data; });
```

</details>

| Scelta | Perché |
| --- | --- |
| `let names` | Il valore viene assegnato più tardi |
| L'assegnazione è **nella callback** | Solo lì i dati ci sono. Subito dopo `loadDoc(...)`, `names` è ancora vuoto |
| `loadDoc` chiamata **una volta sola** | Il file contiene tutti i nomi: non serve richiederlo a ogni tasto |
| `toLowerCase()` | Un miglioramento: la versione originale distingue le maiuscole, quindi `a` non trova `Anna` |

La soluzione è mia, non è quella ufficiale. L'ho provata nel browser con il `names.json` dell'archivio.

## Client o Server?

Con molti nomi, scaricarli tutti sarebbe lento. L'alternativa, usata nelle slide sulle applicazioni AJAX, è inviare al server **il testo digitato** e ricevere solo i suggerimenti:

```javascript
loadDoc("/hint?q=" + encodeURIComponent(input.value), showResults);
```

| | Filtro sul client | Filtro sul server |
| --- | --- | --- |
| **Richieste** | Una sola | Una **per ogni tasto** |
| **Dati trasferiti** | Tutti | Solo quelli utili |
| **Risposta all'utente** | Immediata | Dipende dalla rete |
| **Adatto a** | Elenchi piccoli | Elenchi grandi |

## Esercizi Aggiuntivi

**1.** Scrivi in Express la rotta `GET /hint?q=...`.

<details>
<summary>Soluzione</summary>

```javascript
const names = JSON.parse(fs.readFileSync('./public/names.json', 'utf8'));

app.get('/hint', function (req, res) {
    const q = String(req.query.q || '').toLowerCase();
    if (!q) return res.json([]);
    res.json(names.filter((name) => name.toLowerCase().startsWith(q)));
});
```

</details>

**2.** Riscrivi `loadDoc` con `fetch`.

<details>
<summary>Soluzione</summary>

```javascript
async function loadNames() {
    try {
        const res = await fetch("/names.json");
        if (!res.ok) throw new Error(res.status);
        names = await res.json();
    } catch (err) {
        txtHint.textContent = "Names not available";
    }
}
loadNames();
```

</details>

**3.** Con il filtro sul server, l'utente digita `an`. Può vedere i suggerimenti di `a`? Come si evita?

<details>
<summary>Soluzione</summary>

Sì. Le risposte possono arrivare in ordine diverso dalle richieste: se quella di `a` arriva per ultima, sovrascrive l'altra. Si evita confrontando, nella callback, il testo richiesto con quello attuale del campo, e scartando le risposte vecchie.

</details>
