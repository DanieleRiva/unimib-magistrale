---
title: Routing in React
description: Client-side routing con React Router v7, BrowserRouter, Routes, Route, Link e NavLink, layout persistente, parametri e pagina 404.
sidebar:
  order: 9
---

## Che Cos'è il Routing

:::tip[Definizione]
Il **routing** è la capacità di **riconfigurare il contenuto della pagina**, attivando componenti diversi, quando l'utente inserisce un URL o clicca su un link.
:::

| | Server-side | Client-side (SPA) |
| --- | --- | --- |
| **Al cambio di URL** | Nuova richiesta HTTP | Nessuna richiesta della pagina |
| **Effetto** | **Ricaricamento completo** | React sostituisce solo i componenti necessari |
| **Stato dell'applicazione** | Perso | **Conservato** |
| **Chi cambia l'URL** | Il browser | La **History API** |

Il client-side routing risolve i problemi di [AJAX](../../teoria/08-applicazioni-web-e-ajax/#i-problemi) con il pulsante indietro e i preferiti: ogni schermata torna ad avere il suo URL.

## React Router

React **non include** un sistema di routing. Lo standard è **`react-router-dom`**, qui alla versione 7:

```bash
npm install react-router-dom
```

| Componente | Ruolo |
| --- | --- |
| **`<BrowserRouter>`** | Sincronizza l'interfaccia con l'URL, usando la History API. **Avvolge** tutta l'app |
| **`<Routes>`** | Esamina le `<Route>` figlie e mostra quella che corrisponde all'URL |
| **`<Route>`** | Associa un `path` a un `element`. Supporta percorsi statici, parametri (`:param`) e wildcard (`*`) |

## Il Progetto my-router-app

```text
src/
├── main.jsx            # punto di ingresso
├── App.jsx             # BrowserRouter e Routes
├── index.css           # Bootstrap e layout
├── Components/         # elementi condivisi
│   ├── MainNavbar.jsx
│   └── Footer.jsx
└── pages/              # una schermata ciascuno
    ├── Home.jsx
    ├── About.jsx
    ├── Services.jsx
    └── Contact.jsx
```

Le pagine sono normali componenti funzione. `App.jsx` fa da layout e associa gli URL ai componenti:

```jsx
function App() {
    return (
        <BrowserRouter>
            <MainNavbar />
            <main className="content-area container">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/services" element={<Services />} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="*" element={<h1>404 - Page Not Found</h1>} />
                </Routes>
            </main>
            <AppFooter />
        </BrowserRouter>
    );
}
```

- `MainNavbar` e `AppFooter` sono **fuori** da `<Routes>`: restano visibili su ogni pagina.
- Solo ciò che è **dentro** `<Routes>` cambia con l'URL.
- `path="*"` intercetta gli URL non previsti. Senza, un URL errato mostrerebbe un'area vuota.

:::caution[Slide 7: non è "la prima"]
La slide dice che `<Routes>` sceglie la *prima* route che corrisponde. Era così fino alla versione 5, con `<Switch>`. Dalla versione 6 sceglie la **più specifica**, indipendentemente dall'ordine: `path="*"` può stare anche in cima.
:::

:::caution[Un errore nell'archivio]
`App.jsx` importa `./components/Footer`, ma la cartella si chiama `Components`. Su macOS e Windows funziona, perché di norma ignorano le maiuscole. Su **Linux**, e quindi nella build con GitHub Actions, dà errore. Usa sempre lo stesso nome.
:::

## Navigare

| Elemento | Effetto | Uso |
| --- | --- | --- |
| **`<a href>`** | Ricarica tutta la pagina e **perde lo stato** | Solo link **esterni** |
| **`<Link to>`** | Cambia l'URL lato client | Logo, link generici |
| **`<NavLink to>`** | Come `Link`, ma aggiunge la classe **`active`** alla route attiva | **Menu** |

```jsx
const MainNavbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const toggle = () => setIsOpen((prev) => !prev);

    return (
        <Navbar color="dark" dark fixed="top" expand="lg">
            <NavbarBrand tag={Link} to="/">RouterDemo</NavbarBrand>
            <NavbarToggler onClick={toggle} aria-expanded={isOpen} />
            <Collapse isOpen={isOpen} navbar>
                <Nav className="ms-auto" navbar>
                    <NavItem><NavLink to="/" className="nav-link">Home</NavLink></NavItem>
                    <NavItem><NavLink to="/about" className="nav-link">About</NavLink></NavItem>
                </Nav>
            </Collapse>
        </Navbar>
    );
};
```

| Dettaglio | Perché |
| --- | --- |
| `tag={Link}` | Dice a reactstrap di usare `Link` al posto di `<a>` |
| `isOpen` | Lo stato del menu su mobile, gestito con `useState` |
| `padding-top: 70px` sul `body` | La navbar ha `fixed="top"`: senza, coprirebbe il contenuto |
| `NavLink` da **`react-router-dom`** | Anche reactstrap ha un `NavLink`, **diverso**: attenzione all'import |

In reactstrap si importano componenti separati (`NavbarBrand`, `Collapse`), non `Navbar.Brand` come in react-bootstrap.

## Parametri nell'URL

Il [Pokedex](../13-progetto-pokedex/) usa una sola route per tutti i Pokémon:

```jsx
<Route path="/pokedex/:number" element={<PokemonDetail />} />
```

```jsx
function PokemonDetail() {
    const { number } = useParams();      // sempre una stringa
    const id = parseInt(number);
    return <Link to={`/pokedex/${id + 1}`}>Next</Link>;
}
```

`:number` è un segmento variabile. **`useParams()`** ne legge il valore: è sempre testo, quindi va convertito.

:::note[Complemento: navigare da codice]
Dopo un'azione, come il salvataggio di un form, si usa l'hook `useNavigate`: `const navigate = useNavigate();` e poi `navigate('/students')`. Per un reindirizzamento durante il render c'è il componente `<Navigate to="/" />`.
:::

## Il Server Conta Ancora

Se l'utente apre direttamente `/about`, o ricarica la pagina, la richiesta arriva al **server**, che non ha nessun file `about`. Il server deve restituire `index.html` per tutti i percorsi: sarà poi React Router a mostrare la pagina giusta. In sviluppo Vite lo fa da solo. Su un hosting statico va configurato: vedi [Deployment](../12-deployment-e-autenticazione/#github-pages-e-il-routing).

## Autotest

**1.** Che cosa cambia tra routing lato client e lato server?

<details>
<summary>Soluzione</summary>

Lato server ogni cambio di URL è una richiesta che ricarica la pagina. Lato client l'app è già caricata: cambia l'URL con la History API e React sostituisce i componenti, conservando lo stato.

</details>

**2.** Dove metti la navbar perché resti su tutte le pagine?

<details>
<summary>Soluzione</summary>

Fuori da `<Routes>`, ma dentro `<BrowserRouter>`: usa `Link` e `NavLink`, che ne hanno bisogno.

</details>

**3.** Quando si usa `NavLink` invece di `Link`?

<details>
<summary>Soluzione</summary>

Nei menu, per evidenziare la voce attiva: aggiunge la classe `active`.

</details>

**4.** Perché non usare `<a href="/about">`?

<details>
<summary>Soluzione</summary>

Provoca una nuova richiesta al server, il ricaricamento dell'app e la perdita dello stato.

</details>

**5.** Scrivi route e componente per `/students/54321`.

<details>
<summary>Soluzione</summary>

```jsx
<Route path="/students/:id" element={<Student />} />

function Student() {
    const { id } = useParams();
    return <h1>Student {id}</h1>;
}
```

</details>

**6.** Navigando con il menu funziona, ma ricaricando `/about` in produzione compare un 404. Perché?

<details>
<summary>Soluzione</summary>

Il server cerca una risorsa `/about` che non esiste. Va configurato per restituire `index.html`.

</details>

## Glossario

- **Client-side routing** - Cambio di schermata senza ricaricare la pagina.
- **History API** - Interfaccia del browser per modificare l'URL e la cronologia.
- **`BrowserRouter`** - Abilita il routing nell'app.
- **`Routes`**, **`Route`** - Associazione tra URL e componenti.
- **`Link`**, **`NavLink`** - Navigazione interna.
- **`useParams`** - Hook che legge i parametri dell'URL.
- **Wildcard** - Il percorso `*`, che intercetta tutti gli altri.
