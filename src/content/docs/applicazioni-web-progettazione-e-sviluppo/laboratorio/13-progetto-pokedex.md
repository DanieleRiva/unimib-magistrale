---
title: Il Progetto Pokedex
description: Lettura guidata del progetto di riferimento del laboratorio - struttura, rotte, autenticazione, dati locali e REST, rendering condizionale e purezza.
sidebar:
  order: 13
---

Il **Pokedex** è l'applicazione React completa commentata a fine laboratorio. Riunisce quasi tutti gli argomenti, ed è il miglior **modello per il proprio [progetto](../../progetto/)**.

Codice: [GiuseppeVizzari/pokedex2022-applicazioni-web](https://github.com/GiuseppeVizzari/pokedex2022-applicazioni-web). Il file di accompagnamento consiglia la versione **0.1.6**; la 0.1.4 è quella senza autenticazione.

**Tecnologie**: React 19, Vite 7, React Router 7, Bootstrap 5.3 con reactstrap, Auth0.

## La Struttura

| Cartella in `src/` | Contenuto |
| --- | --- |
| **`views/`** | Le pagine: `App`, `Home`, `Pokedex`, `PokemonDetail`, `Info`, `NotFound` |
| **`components/`** | Parti riusabili: `Header`, `Footer`, `MainTemplate`, `PokemonCard`, `PokemonCardsGrid`, `PokemonTable`, `PokemonType`, `LoginButton`, `LogoutButton`, `UserProfile` |
| **`auth/`** | `Auth0ProviderWithNavigate`, `ProtectedRoute` |
| **`utility/`** | Piccole funzioni pure: `zeroPad`, `cleanText`, `getPokemonImage` |
| **`assets/`** | `data/pokedex.json` e immagini |

`public/` contiene i file statici, `main.jsx` monta il componente radice.

## Le Rotte

| Percorso | View | Accesso |
| --- | --- | --- |
| `/` | `Home` | Pubblica |
| `/info` | `Info` | Pubblica |
| `/pokedex` | `Pokedex` | **Protetta** |
| `/pokedex/:number` | `PokemonDetail` | **Protetta** |
| `*` | `NotFound` | Pubblica |

- `MainTemplate` mette `Header` in alto, i `children` al centro e `Footer` in basso.
- L'array `nav` in `App.jsx` contiene le voci del menu, passate a `Header`: per aggiungerne una si modificano i **dati**, non il componente.
- Protezione e login sono spiegati in [Deployment e Autenticazione](../12-deployment-e-autenticazione/#autenticazione-con-auth0).

## La Vista Pokedex

Un **solo stato** decide che cosa mostrare:

```jsx
const [displayGrid, setDisplayGrid] = useState(true);

return displayGrid
    ? <PokemonCardsGrid pokemonList={data} col={{ xs: 1, md: 3, xl: 5 }} />
    : <PokemonTable pokemonList={data} />;
```

Griglia e tabella ricevono **gli stessi dati**: cambia solo la presentazione.

`PokemonCardsGrid` è usato sia in `Pokedex`, con tutta la lista, sia in `Home`, con tre Pokémon. È la **riusabilità tramite props**.

:::note[Complemento]
Nel progetto il valore iniziale è la **stringa** `'true'`. Funziona, perché una stringa non vuota è vera, ma è un errore in attesa: anche `'false'` sarebbe vera. Meglio il booleano.
:::

## Dati Locali o REST?

Il progetto usa entrambe le strategie, ed è una scelta da saper motivare.

| | JSON locale (lista) | PokeAPI (dettaglio) |
| --- | --- | --- |
| **Come** | `import` del file: entra nel bundle | `fetch` in un `useEffect` |
| **Pro** | Nessuna attesa di rete, niente paginazione | Dati ricchi e aggiornati, scaricati solo se servono |
| **Contro** | **+287 KB** per 809 voci, dati fermi alla build | Attesa, errori da gestire |

Una chiamata REST per l'intera lista restituirebbe un payload lento. Le alternative sono la **paginazione** e la **ricerca** lato server: buone idee per un progetto proprio. Le immagini sono comunque caricate solo quando servono, con il *lazy loading*.

## PokemonDetail

Dall'URL ai dati, in quattro passi:

1. `useParams()` legge `:number`.
2. Un'espressione regolare verifica che sia un numero, altrimenti si va a `/404`.
3. `useEffect` esegue **due chiamate**: `/pokemon/{id}` e `/pokemon-species/{id}`.
4. I risultati finiscono in due variabili di stato.

```jsx
useEffect(() => {
    let isMounted = true;
    fetch(`https://pokeapi.co/api/v2/pokemon/${id}`)
        .then((res) => res.json())                   // interpreta la risposta
        .then((data) => { if (isMounted) setPokemonData(data); })
        .catch(() => { if (isMounted) navigate('/404'); });
    return () => { isMounted = false; };             // cleanup
}, [id]);
```

| Dettaglio | Perché |
| --- | --- |
| `[id]` tra le dipendenze | Passando al Pokémon successivo il componente resta montato: cambia solo l'`id` |
| `isMounted` | Se l'utente cambia pagina durante la richiesta, la risposta va **ignorata** |

Il codice riassume la struttura del progetto, non lo riporta alla lettera.

## Il Rendering Condizionale

| Pattern | Esempio | Quando |
| --- | --- | --- |
| **Ternario** | `grid ? <Grid /> : <Table />` | Due alternative |
| **Guardia `&&`** | `{data.stats && <div>...</div>}` | Mostrare qualcosa **o niente** |
| **Early return** | `if (isAuthenticated) return null;` | Tutto il componente dipende dalla condizione |

:::caution[Il tranello dello zero]
`{list.length && <Lista />}` con una lista vuota stampa **`0`** sulla pagina: React non mostra `false` e `null`, ma i numeri sì. Scrivi `list.length > 0 &&`.
:::

## UI = f(state)

> L'interfaccia è una **funzione dello stato**.

Il render deve essere una **funzione pura**: a parità di props, stato e context, restituisce sempre lo stesso JSX. Le condizioni non rompono la purezza, sono solo degli `if`.

| Puro, va bene nel render | Impuro, è un **side effect** |
| --- | --- |
| Leggere props, stato, context | Chiamare `fetch` |
| Fare calcoli | Chiamare `setState` |
| Trasformare liste con `map` | Interrogare il DOM |
| | Modificare variabili esterne |

I side effect vanno nei **gestori di eventi** o in **`useEffect`**.

## Autotest

**1.** Perché la lista è un file locale e il dettaglio arriva da un'API?

<details>
<summary>Soluzione</summary>

La lista serve subito e intera: scaricarla sarebbe lento. Il dettaglio contiene molti più dati, e serve per un solo Pokémon alla volta.

</details>

**2.** A che cosa serve il cleanup con `isMounted`?

<details>
<summary>Soluzione</summary>

A ignorare una risposta arrivata quando l'utente ha già cambiato pagina o Pokémon.

</details>

**3.** Che cosa succede se le dipendenze di `useEffect` sono `[]` invece di `[id]`?

<details>
<summary>Soluzione</summary>

Cliccando su *Next* l'URL cambia, ma i dati restano quelli del primo Pokémon: l'effetto viene eseguito solo al montaggio.

</details>

**4.** Perché non si può chiamare `setState` direttamente nel corpo del componente?

<details>
<summary>Soluzione</summary>

È un side effect: provoca un nuovo render, che richiama `setState`, in un ciclo infinito. E il render deve essere puro.

</details>

**5.** Come aggiungeresti una ricerca per nome?

<details>
<summary>Soluzione</summary>

Uno stato `query` legato a un input controllato in `Pokedex`, e una lista derivata: `data.filter(p => p.name.english.toLowerCase().includes(query.toLowerCase()))`, passata alla griglia o alla tabella. Il nome esatto dei campi dipende dal JSON.

</details>

## Glossario

- **View** - Componente che corrisponde a una pagina.
- **Bundle** - File prodotti dalla build.
- **Lazy loading** - Caricamento solo quando serve.
- **Paginazione** - Scaricare i dati a blocchi.
- **Funzione pura** - Stesso input, stesso output, nessun effetto collaterale.
- **Side effect** - Azione che coinvolge qualcosa di esterno al render.
- **Early return** - Uscita anticipata da una funzione.
