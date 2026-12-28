---
title: Pet Survey
description: Un sondaggio con Express, in due versioni - form HTML con pagina dei risultati generata dal server, e single-page application con JSON.
sidebar:
  order: 7
---

## Consegna

Realizzare un sondaggio sull'animale domestico preferito. I voti sono conservati nel file `survey.json`.

| | Versione 1 | Versione 2 |
| --- | --- | --- |
| **Client** | Form HTML, i risultati sono **un'altra pagina** | **Single-page application** |
| **`GET /survey`** | Restituisce **HTML** generato dal server | Restituisce **JSON** |
| **`POST /survey`** | Aggiunge un voto, risponde con un messaggio | Aggiunge un voto, risponde con i **voti aggiornati** in JSON |

La versione 1 è svolta nelle slide. La **versione 2 è lasciata come esercizio**. È il confronto tra [applicazione classica e AJAX](../../teoria/08-applicazioni-web-e-ajax/#applicazioni-ajax), in pratica.

```text
pet-server/
├── index.js
├── survey.json          # creato automaticamente
└── public/
    ├── index.html
    └── stylesheets/survey.css
```

## Versione 1

**Il form** in `public/index.html`:

```html
<form action="/survey" method="POST">
    What is your favorite pet?<br>
    <input type="radio" name="animal" value="dog">Dog<br>
    <input type="radio" name="animal" value="cat">Cat<br>
    <input type="radio" name="animal" value="none" checked>None<br>
    <input type="submit" value="Send vote">
</form>
```

Le opzioni complete sono `dog`, `cat`, `bird`, `snake`, `none`. Lo stesso `name` le rende **alternative**.

**Il server**:

```javascript
const express = require('express');
const fs = require('fs');
const app = express();

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

function updateSurvey(pet) {
    const filename = 'survey.json';
    let survey = {};
    if (fs.existsSync(filename)) {
        survey = JSON.parse(fs.readFileSync(filename, 'utf8'));
    }
    survey[pet] = (survey[pet] || 0) + 1;
    fs.writeFileSync(filename, JSON.stringify(survey));
}

app.post('/survey', function (req, res) {
    updateSurvey(req.body.animal);
    res.send('Vote registered!');
});

app.get('/survey', function (req, res) {
    res.send(generateSurveyPage());
});

app.listen(8081);
```

`survey[pet] || 0` gestisce il **primo voto**: la proprietà non esiste ancora, e `undefined + 1` darebbe `NaN`.

**La pagina dei risultati** è una stringa costruita dal server:

```javascript
const total = Object.values(survey).reduce((sum, votes) => sum + votes, 0);
let rows = '';
pets.forEach(pet => {
    const votes = survey[pet] || 0;
    const percentage = total > 0 ? (votes / total * 100).toFixed(2) : '0.00';
    rows += `<tr><td>${pet}</td><td>${percentage}</td><td>${votes}</td></tr>`;
});
```

Il controllo `total > 0` evita la divisione per zero.

## Versione 2

Prova prima da solo, poi confronta.

<details>
<summary>Soluzione: il server</summary>

```javascript
const express = require('express');
const fs = require('fs');
const app = express();

const FILE = 'survey.json';
const PETS = ['dog', 'cat', 'bird', 'snake', 'none'];

app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));

function readSurvey() {
    if (!fs.existsSync(FILE)) return {};
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}

app.get('/survey', function (req, res) {
    res.json(readSurvey());
});

app.post('/survey', function (req, res) {
    const pet = req.body.animal;
    if (!PETS.includes(pet)) {
        return res.status(400).json({ error: 'Unknown animal' });
    }
    const survey = readSurvey();
    survey[pet] = (survey[pet] || 0) + 1;
    fs.writeFileSync(FILE, JSON.stringify(survey));
    res.json(survey);
});

app.listen(8081, () => console.log('http://localhost:8081'));
```

</details>

<details>
<summary>Soluzione: il client</summary>

Il form perde `action` e `method`, prende un `id`, e la pagina contiene un `<div id="results">`.

```javascript
const PETS = ['dog', 'cat', 'bird', 'snake', 'none'];

function showResults(survey) {
    const total = Object.values(survey).reduce((sum, v) => sum + v, 0);
    const rows = PETS.map((pet) => {
        const votes = survey[pet] || 0;
        const perc = total > 0 ? (votes / total * 100).toFixed(2) : '0.00';
        return `<tr><td>${pet}</td><td>${perc}</td><td>${votes}</td></tr>`;
    }).join('');
    document.getElementById('results').innerHTML =
        `<table><tr><th>Name</th><th>Percentage</th><th>Responses</th></tr>${rows}</table>
         <p>Total responses: ${total}</p>`;
}

async function vote(event) {
    event.preventDefault();                          // niente ricaricamento
    const body = new URLSearchParams(new FormData(event.target));
    try {
        const res = await fetch('/survey', { method: 'POST', body });
        if (!res.ok) throw new Error('Vote not registered');
        showResults(await res.json());
    } catch (err) {
        document.getElementById('results').textContent = err.message;
    }
}

document.getElementById('survey').addEventListener('submit', vote);
```

</details>

| Scelta | Perché |
| --- | --- |
| `event.preventDefault()` | Impedisce al browser di inviare il form e **cambiare pagina** |
| `new FormData(form)` | Raccoglie i campi del form |
| `new URLSearchParams(...)` | Li codifica come `animal=dog`, il formato atteso da `express.urlencoded` |
| `PETS.includes(pet)` | Il server **non si fida** del client: chiunque può inviare una richiesta senza passare dal form |

Le soluzioni della versione 2 sono mie. Le ho provate nel browser, con un piccolo sostituto di Express scritto per la verifica, perché Express non è installato in questo progetto.

:::note[Complemento: due voti nello stesso momento]
Leggere, modificare e riscrivere un file è fragile: se due processi lo fanno insieme, un voto si perde. Qui le funzioni **sincrone** eseguono tutto senza interruzioni in un solo processo, quindi funziona, ma bloccano il server durante la scrittura. In un'applicazione reale si usa un database.
:::

## Esercizi Aggiuntivi

**1.** Mostra i risultati già all'apertura della pagina.

<details>
<summary>Soluzione</summary>

```javascript
fetch('/survey').then((res) => res.json()).then(showResults);
```

</details>

**2.** Il voto è una POST. Perché non una GET, come `/vote?animal=dog`? E perché non PUT?

<details>
<summary>Soluzione</summary>

GET deve essere safe, mentre il voto modifica i dati. PUT è idempotente, mentre due voti uguali hanno un effetto diverso da uno solo.

</details>

**3.** Scrivi la versione React del client.

<details>
<summary>Soluzione</summary>

```jsx
function Survey() {
    const [animal, setAnimal] = useState('none');
    const [survey, setSurvey] = useState(null);

    const vote = async (event) => {
        event.preventDefault();
        const res = await fetch('/survey', {
            method: 'POST',
            body: new URLSearchParams({ animal })
        });
        if (res.ok) setSurvey(await res.json());
    };

    return (
        <form onSubmit={vote}>
            {PETS.map((pet) => (
                <label key={pet}>
                    <input type="radio" name="animal" value={pet}
                           checked={animal === pet} onChange={() => setAnimal(pet)} />
                    {pet}
                </label>
            ))}
            <button>Send vote</button>
            {survey && <Results survey={survey} />}
        </form>
    );
}
```

`Results` mostra la tabella, come `showResults`.

</details>
