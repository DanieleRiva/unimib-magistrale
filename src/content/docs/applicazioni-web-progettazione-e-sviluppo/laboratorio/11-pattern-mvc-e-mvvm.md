---
title: Pattern per Interfacce - MVC e MVVM
description: Perché organizzare il codice, Model-View-Controller, Model-View-ViewModel, MVVM in React con custom hook, la ToDo list MVVM commentata.
sidebar:
  order: 11
---

## Perché Organizzare il Codice

Un'app che rispetta le specifiche funzionali e non funzionali **funziona**. Perché allora conta com'è scritta?

1. **Siamo sicuri che funzioni bene?** Codice ben separato è più facile da verificare.
2. Se viene usata, andrà **mantenuta**, magari da qualcun altro.
3. Quando arriveranno i **cambiamenti**, una buona organizzazione permette di intervenire in **pochi punti**.

I **pattern** sono soluzioni riusabili a problemi ricorrenti. Sono indipendenti dal linguaggio, ma le tecnologie li realizzano in modo specifico e ne influenzano il successo.

| Epoca | Pattern | Linguaggi |
| --- | --- | --- |
| 1970-80 | Procedurale | C, Pascal |
| 1990 | A oggetti | Smalltalk, C++, Java |
| 2000 | **MVC** | Rails, Django, Angular |
| 2010 | **MVVM** | WPF, Knockout, Vue |
| 2020 | UI dichiarativa e gestione dello stato | React, Svelte |

## Model-View-Controller

![](../../../../assets/applicazioni-web-progettazione-e-sviluppo/pattern-mvc.png)

| Componente | Responsabilità |
| --- | --- |
| **Model** | Dati, logica di dominio e regole. Se i dati sono altrove, offre un'API stabile per leggerli e modificarli |
| **View** | Presentazione. Sensibile ai cambiamenti del Model, ma non avvia attività di business |
| **Controller** | **Orchestra** i flussi: riceve gli input, li traduce in azioni sul Model o in un aggiornamento della View |

MVC si è affermato con le pagine dinamiche generate **lato server**, per esempio con **Ruby on Rails**. Si basa sul ciclo **richiesta/risposta**:

1. Il browser invia una richiesta al **Controller**.
2. Il Controller chiede i dati al **Model**, che usa il database.
3. Il Controller sceglie la **View**, che produce l'HTML.

Il Controller è centrale, e tende a essere **sovraccaricato**.

:::note[Complemento]
Le slide dicono che MVC è *nato* nel periodo delle pagine dinamiche lato server. L'idea è più vecchia: viene da **Smalltalk**, alla fine degli anni '70, per interfacce desktop. Il Web lo ha reso popolare.
:::

## Model-View-ViewModel

![](../../../../assets/applicazioni-web-progettazione-e-sviluppo/pattern-mvvm.png)

| Componente | Responsabilità |
| --- | --- |
| **Model** | I dati nella loro interezza e le regole di dominio, come in MVC |
| **View** | Struttura, layout, rappresentazione. **Reattiva**: collega gli elementi alle funzioni ricevute dal ViewModel |
| **ViewModel** | Il **collante**. Espone i dati utili alla UI come proprietà **osservabili**, e contiene i **gestori degli eventi** e i comandi |

La parola chiave è **binding a due vie**: quando cambia lo stato si aggiorna la View, quando l'utente agisce si aggiorna lo stato.

### MVC e MVVM a Confronto

Entrambi separano **che cosa** si visualizza (Model) da **come** (View). La differenza è nel terzo elemento:

| | Controller | ViewModel |
| --- | --- | --- |
| **Ruolo** | Riceve una richiesta e ne **orchestra** la gestione | **Espone** uno stato e dei comandi |
| **Durata** | La gestione di **una richiesta** | Tutta la vita dell'**interfaccia** |
| **Stato** | Non ne ha | Persiste tra i render |
| **Chi agisce** | Il Controller è parte attiva | I comandi sono invocati **dalla View** |
| **Aggiornamento della UI** | Esplicito | Automatico, tramite **binding** |

:::tip[La risposta breve]
Il Controller **dirige**, il ViewModel **mette a disposizione**.
:::

## MVVM in React

![](../../../../assets/applicazioni-web-progettazione-e-sviluppo/mvvm-react-schema.png)

| Elemento | In React |
| --- | --- |
| **Model** | File `.js` senza React: struttura dei dati, validazione, logica di business |
| **View** | File `.jsx`: componenti di **sola visualizzazione** |
| **ViewModel** | File `.js` con un **custom hook**: stato, comandi, side effect. **Nessuna visualizzazione** |
| **Servizio di accesso ai dati** | File `.js` separato, usato da Model e ViewModel. In app semplici può stare nel Model |

### Il ViewModel È un Custom Hook

Un **custom hook** è una funzione che usa altri hook al suo interno. Per convenzione il nome inizia con **`use`**. È ciò che realizza il binding nelle due direzioni:

| Direzione | Meccanismo |
| --- | --- |
| **Stato → View** | **`useState`**: quando lo stato cambia, la View viene ridisegnata |
| **Stato → memoria** | **`useEffect`**: quando lo stato cambia, viene salvato |

## La ToDo List MVVM

```text
src/
├── App.jsx                          # View principale
├── components/                      # View
│   ├── TodoForm.jsx
│   ├── TodoList.jsx
│   └── TodoStats.jsx
├── viewmodels/useTodoViewModel.js   # ViewModel
├── models/TodoModel.js              # Model
└── services/BrowserStorageService.js
```

**Il servizio** nasconde *come* i dati vengono salvati:

```javascript
const STORAGE_KEY = 'mvvm_react_todos_v1';

export const BrowserStorageService = {
    loadTodos() {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    },
    saveTodos(todos) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    }
};
```

**Il Model** è JavaScript puro, senza alcun import da React:

```javascript
export const TodoModel = {
    validateTitle(title) {
        const trimmed = (title ?? '').trim();
        if (!trimmed) return { valid: false, error: 'Please enter a task title.' };
        return { valid: true, error: null };
    },
    createTodo(title, priority) {
        return { id: crypto.randomUUID(), title: title.trim(), priority, completed: false,
                 createdAt: new Date().toISOString() };
    },
    getSuggestedTodo(todos) {                 // logica di business
        const pending = todos.filter((t) => !t.completed);
        if (pending.length === 0) return null;
        return [...pending].sort((a, b) =>
            PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
            || new Date(a.createdAt) - new Date(b.createdAt))[0];
    }
};
```

`getSuggestedTodo` propone il task incompleto più prioritario, e a parità il più vecchio. Copia l'array con `[...pending]` perché `sort` modifica l'originale.

**Il ViewModel**:

```javascript
export function useTodoViewModel() {
    // 1. stato iniziale dal servizio
    const [todos, setTodos] = useState(() => BrowserStorageService.loadTodos());
    const [filter, setFilter] = useState('all');
    const [error, setError] = useState(null);

    // 2. side effect: salva a ogni cambio
    useEffect(() => {
        BrowserStorageService.saveTodos(todos);
    }, [todos]);

    // 3. stato derivato
    const filteredTodos = useMemo(() => {
        if (filter === 'active') return todos.filter((t) => !t.completed);
        if (filter === 'completed') return todos.filter((t) => t.completed);
        return todos;
    }, [todos, filter]);
    const suggestedTodo = useMemo(() => TodoModel.getSuggestedTodo(todos), [todos]);

    // 4. comandi
    const addTodo = (title, priority) => {
        const check = TodoModel.validateTitle(title);
        if (!check.valid) { setError(check.error); return false; }
        setTodos((prev) => [TodoModel.createTodo(title, priority), ...prev]);
        setError(null);
        return true;
    };
    const toggleTodo = (id) => setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
    const deleteTodo = (id) => setTodos((prev) => prev.filter((t) => t.id !== id));

    return { todos: filteredTodos, filter, error, suggestedTodo,
             addTodo, toggleTodo, deleteTodo, setFilter };
}
```

**La View** collega i due, senza logica:

```jsx
export default function App() {
    const { todos, error, suggestedTodo, addTodo, toggleTodo, deleteTodo } = useTodoViewModel();
    return (
        <Container>
            {suggestedTodo && <Alert color="info">Suggested focus: {suggestedTodo.title}</Alert>}
            <TodoForm onAdd={addTodo} error={error} />
            <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
        </Container>
    );
}
```

### Dettagli da Saper Spiegare

| Codice | Perché |
| --- | --- |
| `useState(() => loadTodos())` | **Inizializzazione lazy**: la funzione viene eseguita solo al primo render. Con `useState(loadTodos())` leggerebbe la memoria **a ogni render** |
| `setTodos((prev) => ...)` | Parte sempre dallo stato più recente |
| `map`, `filter`, `{ ...t }` | Creano **nuovi** array e oggetti. Modificando quelli esistenti, React non si accorgerebbe del cambiamento |
| `useMemo(calcolo, [dipendenze])` | Memorizza un risultato, e lo ricalcola **solo se cambiano** le dipendenze |
| `todos: filteredTodos` | La View riceve solo ciò che deve mostrare |
| `useState` in `TodoForm` | Il testo che si sta scrivendo è stato **locale della View**: non riguarda il resto dell'app |

`suggestedTodo` è **stato derivato**: si calcola da `todos`, quindi non va messo in un altro `useState`. Per liste piccole `useMemo` è un'ottimizzazione facoltativa.

### Il Flusso Completo

Un click sulla checkbox:

1. `TodoList` chiama `onToggle(id)`, cioè `toggleTodo` del ViewModel.
2. `setTodos` crea una nuova lista.
3. React **ridisegna** la View con il nuovo stato.
4. `useEffect` vede che `todos` è cambiato, e **salva** nel `localStorage`.

Nessuno ha detto esplicitamente alla View di aggiornarsi, né al servizio di salvare.

## I Vantaggi

- **Re-rendering automatico** e **persistenza trasparente**.
- **Manutenibilità**: per passare da `localStorage` a un'API REST si modifica soprattutto il servizio.
- **Testabilità**: si possono scrivere **test di unità** su Model e ViewModel, senza interfaccia né server. I test si possono automatizzare prima di ogni rilascio.

:::note[Complemento: con un'API REST cambia anche il ViewModel]
Le slide dicono che basta modificare il servizio. Le chiamate di rete sono però **asincrone**: `loadTodos` restituirebbe una promise. Il ViewModel dovrebbe caricare i dati in un `useEffect`, e gestire caricamento ed errori. View e Model restano invariati, ed è comunque un grande vantaggio.
:::

## Autotest

**1.** Quali sono le responsabilità di Model, View e Controller?

<details>
<summary>Soluzione</summary>

Model: dati e logica di dominio. View: presentazione. Controller: riceve gli input e coordina gli altri due.

</details>

**2.** Tre differenze tra Controller e ViewModel?

<details>
<summary>Soluzione</summary>

Il Controller orchestra la gestione di una richiesta, vive quanto la richiesta e non ha stato. Il ViewModel espone stato e comandi, vive quanto l'interfaccia, e l'aggiornamento avviene per binding.

</details>

**3.** Che cos'è un custom hook?

<details>
<summary>Soluzione</summary>

Una funzione che usa altri hook al suo interno, con il nome che inizia per `use`. Permette di riusare la logica con stato.

</details>

**4.** Dove metti: la regola "il titolo ha almeno 2 caratteri", la chiamata a `localStorage`, il colore di un badge, la funzione che elimina un task dalla lista?

<details>
<summary>Soluzione</summary>

Model, servizio di accesso ai dati, View, ViewModel.

</details>

**5.** Perché questo codice non aggiorna la pagina?

```javascript
const toggle = (id) => {
    const t = todos.find((t) => t.id === id);
    t.completed = !t.completed;
    setTodos(todos);
};
```

<details>
<summary>Soluzione</summary>

Modifica l'oggetto esistente e passa lo **stesso** array: per React lo stato non è cambiato. Serve un nuovo array, con un nuovo oggetto: `todos.map(...)` e `{ ...t }`.

</details>

**6.** In che senso il binding è a due vie nella ToDo list?

<details>
<summary>Soluzione</summary>

`useState` aggiorna la View quando cambia lo stato, `useEffect` aggiorna i dati salvati quando cambia lo stato, che a sua volta cambia per le azioni dell'utente.

</details>

## Glossario

- **Pattern** - Soluzione riusabile a un problema ricorrente.
- **MVC** - Model-View-Controller.
- **MVVM** - Model-View-ViewModel.
- **Binding** - Collegamento automatico tra stato e interfaccia.
- **Custom hook** - Funzione che usa hook, con nome `useQualcosa`.
- **Stato derivato** - Valore calcolabile da altro stato.
- **`useMemo`** - Hook che memorizza il risultato di un calcolo.
- **Test di unità** - Verifica di una singola parte isolata.
