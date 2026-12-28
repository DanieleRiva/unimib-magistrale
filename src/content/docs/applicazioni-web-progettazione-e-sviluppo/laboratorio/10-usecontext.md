---
title: L'Hook useContext
description: Prop drilling, Context API, creazione, Provider e consumo con useContext, quando usarlo e quando no.
sidebar:
  order: 10
---

## Il Prop Drilling

Si ha **prop drilling** quando un dato va passato da un componente alto, come `App`, a un componente molto profondo. I componenti **intermedi** devono ricevere e inoltrare la prop, anche se **non la usano**.

```jsx
function App() {
    const user = { name: "Mario" };
    return <Layout user={user} />;
}
const Layout = ({ user }) => <Navbar user={user} />;           // non lo usa
const Navbar = ({ user }) => <UserProfile user={user} />;      // non lo usa
const UserProfile = ({ user }) => <p>Welcome, {user.name}</p>;
```

| Conseguenza | |
| --- | --- |
| **Codice disordinato** | Componenti pieni di props "passanti" |
| **Manutenzione difficile** | Rinominare una prop significa modificare tutta la catena |
| **Leggibilità ridotta** | Non si capisce da dove arrivano i dati |

## La Context API

Il **Context** condivide valori (stato, funzioni, oggetti) con un intero albero di componenti.

:::tip[L'analogia delle slide]
Il prop drilling è una **lettera** passata a mano da cinque persone per arrivare alla sesta. Il Context è una **trasmissione radio**: chiunque abbia una radio, cioè l'hook, può ascoltare, ovunque si trovi.
:::

Il workflow ha **tre passaggi**:

| # | Passaggio | Codice |
| --- | --- | --- |
| 1 | **Creazione** | `const UserContext = createContext(null);` |
| 2 | **Fornitura** | `<UserContext.Provider value={userData}>...</UserContext.Provider>` |
| 3 | **Consumo** | `const user = useContext(UserContext);` |

Il valore passato a `createContext` è quello **di default**, usato solo se sopra il componente non c'è nessun Provider.

## La Demo

```text
<UserProvider>              value = userData
└── <App>
    ├── <MainNavbar>        ignaro dei dati
    │   └── <UserProfile>   useContext(UserContext)
    └── <div>               ignaro del Context
```

**1. Creazione e Provider** (`UserContext.jsx`):

```jsx
import { createContext } from 'react';

export const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
    const userData = { name: "Mario Rossi", role: "Student", theme: "dark" };
    return (
        <UserContext.Provider value={userData}>
            {children}
        </UserContext.Provider>
    );
};
```

È il pattern **custom provider**: dati e Provider stanno in un modulo riusabile. **`children`** è tutto ciò che viene scritto tra `<UserProvider>` e `</UserProvider>`.

**2. Fornitura** (`App.jsx`):

```jsx
function App() {
    return (
        <UserProvider>
            <Container>
                <h1>Context API Demo</h1>
                <MainNavbar />
            </Container>
        </UserProvider>
    );
}
```

**3. Il componente intermedio** (`MainNavbar.jsx`) non sa nulla dell'utente. `<UserProfile />` non riceve props:

```jsx
const MainNavbar = () => (
    <Navbar color="dark" dark>
        <NavbarBrand href="https://www.unimib.it">University of Milano-Bicocca</NavbarBrand>
        <UserProfile />
    </Navbar>
);
```

**4. Consumo** (`UserProfile.jsx`):

```jsx
const UserProfile = () => {
    const user = useContext(UserContext);
    if (!user) return <p>No user logged in.</p>;
    return <p>Welcome back, {user.name}! Role: {user.role}</p>;
};
```

Il controllo `if (!user)` gestisce l'assenza di un Provider, caso in cui il valore è `null`.

:::note[Attenzione: chi può consumare]
Solo i **discendenti** del Provider. Nella demo `App` crea il Provider, quindi `App` stessa **non** può leggere quel Context: chiamando `useContext` nel suo corpo otterrebbe `null`.
:::

## Un Context che Cambia

:::note[Complemento]
Nella demo i dati sono fissi. In un caso reale il Provider contiene uno **stato**, e condivide anche la **funzione** per modificarlo:

```jsx
export const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState('light');
    const toggle = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));
    return (
        <ThemeContext.Provider value={{ theme, toggle }}>
            {children}
        </ThemeContext.Provider>
    );
};

function ThemeButton() {
    const { theme, toggle } = useContext(ThemeContext);
    return <button onClick={toggle}>Current: {theme}</button>;
}
```

Quando lo stato cambia, tutti i componenti che usano quel Context vengono ridisegnati.
:::

## Quando Usarlo

| Usa Context per dati **globali** | Evita Context per |
| --- | --- |
| **Temi** (chiaro/scuro) | **Proprietà semplici**: se il dato serve solo al figlio diretto, bastano le props |
| **Utente autenticato** | **Aggiornamenti ad alta frequenza** (posizione del mouse, testo digitato): possono causare problemi di prestazioni |
| **Lingua** | |
| **Carrello** | |

Per gli aggiornamenti frequenti si usa lo **stato locale**, o librerie specializzate.

:::note[Complemento: chi viene ridisegnato]
Le slide dicono "l'intero albero". Più precisamente, si ridisegnano **tutti i consumatori** del Context e i loro figli. Può essere comunque molto.
:::

## Autotest

**1.** Che cos'è il prop drilling, e perché è un problema?

<details>
<summary>Soluzione</summary>

Il passaggio di una prop attraverso componenti intermedi che non la usano. Rende il codice disordinato, difficile da mantenere e da leggere.

</details>

**2.** Quali sono i tre passaggi del Context?

<details>
<summary>Soluzione</summary>

Creazione con `createContext`, fornitura con il Provider, consumo con `useContext`.

</details>

**3.** Che cosa restituisce `useContext` se non c'è un Provider sopra il componente?

<details>
<summary>Soluzione</summary>

Il valore di default passato a `createContext`.

</details>

**4.** Context, stato e props: quale usi per il testo di un campo di input? E per la lingua dell'app? E per l'etichetta di un bottone?

<details>
<summary>Soluzione</summary>

Stato locale, Context, props.

</details>

**5.** Il Context sostituisce lo stato?

<details>
<summary>Soluzione</summary>

No. Il Context **trasporta** un valore. Se il valore cambia, serve comunque uno stato, di solito nel Provider.

</details>

## Glossario

- **Prop drilling** - Passaggio di props attraverso componenti che non le usano.
- **Context** - Canale per condividere un valore con un albero di componenti.
- **Provider** - Componente che fornisce il valore.
- **Consumer** - Componente che lo legge con `useContext`.
- **`children`** - Prop con il contenuto annidato in un componente.
