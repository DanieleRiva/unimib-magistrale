---
title: Gestione Studenti - una REST API
description: API REST con Express per elencare, leggere, inserire e cancellare studenti, con codici di stato e correzioni alla bozza delle slide.
sidebar:
  order: 8
---

## Consegna

Gestire un elenco di studenti, con inserimento e cancellazione del singolo studente. I dati sono nel file `/private/students.json`.

```json
[
  { "firstName": "Mario", "lastName": "Rossi", "degree": "LM-INF", "studentID": 54321 },
  { "firstName": "Maria", "lastName": "Bianchi", "degree": "LM-TTC", "studentID": 54322 },
  { "firstName": "Rosa", "lastName": "Verdi", "degree": "LM-TTC", "studentID": 54323 }
]
```

| URI | Metodo | Operazione | Codici |
| --- | --- | --- | --- |
| `/students` | GET | Restituisce l'elenco | `200` |
| `/students` | POST | Aggiunge uno studente | `201` |
| `/students/{id}` | GET | Restituisce uno studente | `200`, `404` |
| `/students/{id}` | DELETE | Cancella uno studente | `200` |

**Dove vanno i file?** `students.json` in **`private`**, che non è servita da `express.static`: si raggiunge solo attraverso l'API. La pagina di collaudo `students.html` in **`public`**.

Le slide danno una **bozza da completare**. Prova a partire dalla tabella.

## Soluzione

<details>
<summary>Mostra la soluzione completa</summary>

```javascript
const express = require('express');
const fs = require('fs');
const app = express();

const FILE = './private/students.json';

app.use(express.static('public'));
app.use(express.urlencoded({ extended: false }));

const readStudents = () => JSON.parse(fs.readFileSync(FILE, 'utf8'));
const writeStudents = (list) => fs.writeFileSync(FILE, JSON.stringify(list, null, 2));

function getNewID(list) {
    return list.reduce((max, s) => Math.max(max, s.studentID), 0) + 1;
}

// GET /students   e   GET /students?studentID=54321
app.get('/students', function (req, res) {
    const list = readStudents();
    const id = req.query.studentID;
    if (!id) return res.json(list);
    res.json(list.filter(s => s.studentID === Number(id)));
});

app.get('/students/:id', function (req, res) {
    const student = readStudents().find(s => s.studentID === Number(req.params.id));
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json(student);
});

app.post('/students', function (req, res) {
    const { firstName, lastName, degree } = req.body;
    if (!firstName || !lastName || !degree) {
        return res.status(400).json({ error: 'Missing data' });
    }
    const list = readStudents();
    const student = { firstName, lastName, degree, studentID: getNewID(list) };
    list.push(student);
    writeStudents(list);
    res.status(201).location('/students/' + student.studentID).json(student);
});

app.delete('/students/:id', function (req, res) {
    const list = readStudents();
    const rest = list.filter(s => s.studentID !== Number(req.params.id));
    if (rest.length === list.length) {
        return res.status(404).json({ error: 'Student not found' });
    }
    writeStudents(rest);
    res.json(rest);
});

app.listen(8081, () => console.log('http://localhost:8081'));
```

</details>

| Scelta | Perché |
| --- | --- |
| `Number(req.params.id)` | I parametri dell'URL sono **stringhe**, `studentID` è un numero: con `===` non sarebbero mai uguali |
| `getNewID` = massimo + 1 | La matricola la sceglie il **server**. Usare la lunghezza della lista creerebbe duplicati dopo una cancellazione |
| `find` / `filter` | Il primo restituisce un elemento, il secondo un array |
| `201` e `Location` | Dicono che la risorsa è stata creata, e dove |

Ho verificato tutte le operazioni con richieste reali, usando un piccolo sostituto di Express scritto per la prova, perché Express non è installato in questo progetto.

## Collaudo

Con i form HTML si possono fare solo GET e POST:

```html
<form action="/students" method="POST">
    firstName <input type="text" name="firstName" placeholder="Gina"><br>
    lastName <input type="text" name="lastName" placeholder="Baldi"><br>
    degree <select name="degree">
        <option value="LM-INF">LM in INFORMATICA</option>
        <option value="LM-TTC">LM in Teoria e Tecnologia della Comunicazione</option>
    </select><br>
    <input type="submit" value="Submit POST">
</form>
```

Il corso di studio è una **scelta vincolata**: migliora sia l'interazione sia la qualità dei dati. Per la DELETE serve JavaScript:

```javascript
await fetch('/students/54322', { method: 'DELETE' });
```

oppure, dal terminale:

```bash
curl -i http://localhost:8081/students
curl -i -X POST -d "firstName=Gina&lastName=Baldi&degree=LM-INF" http://localhost:8081/students
curl -i -X DELETE http://localhost:8081/students/54322
```

## Cosa Non Funziona nella Bozza

:::caution[Errori nel codice delle slide 50-54]
| Dove | Problema | Correzione |
| --- | --- | --- |
| POST | Legge `students.json`, ma scrive **`output.json`**: il nuovo studente non compare mai nell'elenco | Scrivere lo stesso file |
| POST | Restituisce `200` | `201`, come nella tabella |
| `getNewID` | Restituisce sempre `54324` | Massimo + 1, come chiede il commento |
| GET per id | Se non trova nulla restituisce `{}` con `200` | `404` |
| DELETE | `delete(data, id)` non è una funzione: `delete` è un **operatore**, e il risultato è `true` | `filter` |
| DELETE | Legge `users.json` e scrive `studentList`, che non esistono | `students.json`, `rest` |
| `for (x of students)` | `x` è una variabile **globale** | `for (const x of students)` |
:::

## Esercizi Aggiuntivi

**1.** Aggiungi `PUT /students/{id}`, che sostituisce i dati di uno studente.

<details>
<summary>Soluzione</summary>

```javascript
app.put('/students/:id', function (req, res) {
    const { firstName, lastName, degree } = req.body;
    if (!firstName || !lastName || !degree) {
        return res.status(400).json({ error: 'Missing data' });
    }
    const list = readStudents();
    const index = list.findIndex(s => s.studentID === Number(req.params.id));
    if (index === -1) return res.status(404).json({ error: 'Student not found' });
    list[index] = { firstName, lastName, degree, studentID: list[index].studentID };
    writeStudents(list);
    res.json(list[index]);
});
```

È idempotente: ripetendo la stessa richiesta, lo studente resta uguale.

</details>

**2.** Aggiungi il filtro `GET /students?degree=LM-TTC`.

<details>
<summary>Soluzione</summary>

```javascript
app.get('/students', function (req, res) {
    let list = readStudents();
    const { studentID, degree } = req.query;
    if (studentID) list = list.filter(s => s.studentID === Number(studentID));
    if (degree) list = list.filter(s => s.degree === degree);
    res.json(list);
});
```

</details>

**3.** Scrivi un componente React che mostra l'elenco e cancella uno studente con un bottone.

<details>
<summary>Soluzione</summary>

```jsx
function Students() {
    const [students, setStudents] = useState([]);

    useEffect(() => {
        fetch('/students').then((res) => res.json()).then(setStudents);
    }, []);

    const remove = async (id) => {
        const res = await fetch(`/students/${id}`, { method: 'DELETE' });
        if (res.ok) setStudents((prev) => prev.filter((s) => s.studentID !== id));
    };

    return (
        <ul>
            {students.map((s) => (
                <li key={s.studentID}>
                    {s.firstName} {s.lastName}
                    <button onClick={() => remove(s.studentID)}>Delete</button>
                </li>
            ))}
        </ul>
    );
}
```

</details>

**4.** Perché usare i metodi HTTP invece di `/addStudent` e `/deleteStudent`?

<details>
<summary>Soluzione</summary>

È il principio dell'[interfaccia uniforme](../../teoria/10-rest-api/#i-vincoli-rest): gli stessi metodi valgono per ogni risorsa, con un significato noto a client, cache e proxy.

</details>
