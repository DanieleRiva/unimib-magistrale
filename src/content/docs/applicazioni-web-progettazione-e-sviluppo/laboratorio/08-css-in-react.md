---
title: CSS in React
description: Stili inline, fogli di stile, CSS modules, styled components e componenti Bootstrap con reactstrap.
sidebar:
  order: 8
---

React **non impone** un modo di usare i CSS. Le possibilità sono quattro, più l'uso di una libreria di componenti.

:::tip[className]
In JSX si scrive **`className`**, non `class`: `class` è una parola riservata di JavaScript, usata per le classi ES6.
:::

| Modalità | Portata dello stile | Quando |
| --- | --- | --- |
| **Inline** | Il singolo elemento | Valori calcolati al momento. Altrimenti sconsigliato |
| **Foglio di stile** (`.css`, `.scss`) | **Globale** | Stili comuni a tutta l'app |
| **CSS modules** | Il **componente** | Stili di un componente |
| **Styled components** | Il componente | Stili che dipendono da JavaScript |

## Stili Inline

```jsx
<h1 style={{ backgroundColor: "black", color: "white" }}>Hello Style!</h1>
```

Le doppie graffe non sono una sintassi speciale: le esterne aprono un'espressione JSX, le interne sono un **oggetto** JavaScript.

- I nomi sono in **camelCase**: `backgroundColor`, `borderRadius`.
- I valori sono stringhe: `fontSize: "10px"`.

Come nell'HTML tradizionale, è una modalità sconsigliata: codice ridondante e poco leggibile.

:::note[Complemento]
La slide dice che *tutti* i valori vanno trattati come stringhe. React accetta anche i **numeri**, e aggiunge `px` dove serve: `fontSize: 10` equivale a `"10px"`.
:::

## Fogli di Stile

```jsx
import './style.css';
```

La pratica comune è un file `.css` per componente, importato nel suo file JavaScript. Con **SASS** l'estensione è `.scss`.

:::caution[L'effetto collaterale]
Le regole sono **globali**, anche se il file è importato da un solo componente. Due componenti che definiscono entrambi `.button` si sovrascrivono a vicenda.
:::

## CSS Modules

Il CSS si scrive in modo tradizionale, ma vale **solo nel componente** che lo importa.

1. Creare un file **`nomefile.module.css`**.
2. Importarlo **assegnandogli un nome**: si ottiene un oggetto JavaScript.
3. Usare le classi come **proprietà** di quell'oggetto.

```css
/* LinkButton.module.css */
.button {
    cursor: pointer;
    border: 1px solid #1a202c;
    padding: 8px;
}
.button:hover {
    background: #1a202c;
    color: #ffffff;
}
```

```jsx
// LinkButton.jsx
import styles from './LinkButton.module.css';

function LinkButton({ label, link }) {
    return <a href={link} className={styles.button}>{label}</a>;
}
```

**Come funziona**: durante la compilazione i nomi delle classi vengono sostituiti con nomi **univoci**, per esempio `_button_1x7ab_1`. Nessun conflitto è possibile.

:::caution[Slide 7]
Il commento chiama il file `LinkButton.module.css`, ma il codice importa `./style.module.css`. I due nomi devono coincidere.
:::

## Styled Components

Il CSS si scrive **dentro** JavaScript, in modo più rigoroso degli stili inline. Serve un modulo aggiuntivo:

```bash
npm install styled-components
```

```jsx
import styled from 'styled-components';

const Button = styled.button`
    padding: 8px;
    background: ${(props) => (props.$primary ? 'navy' : 'white')};
    color: ${(props) => (props.$primary ? 'white' : 'navy')};
    &:hover { opacity: 0.8; }
`;

<Button $primary>Salva</Button>
```

Il vantaggio è poter usare **codice JavaScript nelle regole**: qui il colore dipende da una prop. A differenza degli stili inline, funzionano anche `:hover` e le media query.

## Bootstrap e reactstrap

**Bootstrap** è un toolkit frontend con **componenti riutilizzabili** già dotati di stile. È più di un modo di definire stili, ma aiuta a dare all'applicazione un aspetto sensato.

```bash
npm install bootstrap
npm install reactstrap react react-dom
```

```jsx
import 'bootstrap/dist/css/bootstrap.min.css';
import { Button, Card, CardBody } from 'reactstrap';

<Card>
    <CardBody>
        <p className="mb-3 text-muted">Classi Bootstrap su un elemento normale</p>
        <Button color="primary">Componente reactstrap</Button>
    </CardBody>
</Card>
```

| Si usano | Esempio |
| --- | --- |
| Le **classi** Bootstrap | `className="container"`, `row`, `col`, `my-5`, `text-center` |
| I **componenti** di reactstrap | `<Navbar>`, `<Card>`, `<Button>` |

:::caution[L'import del CSS]
reactstrap fornisce i componenti, **non** gli stili. Senza l'import di `bootstrap.min.css` l'applicazione funziona, ma appare senza stile.
:::

## Classi Condizionali

Con un template literal, o con la piccola libreria **`clsx`** usata nel [Pokedex](../13-progetto-pokedex/):

```jsx
<button className={`tile ${label === 0 ? 'empty' : ''}`}>...</button>

<button className={clsx(style.switch, { [style.active]: displayGrid })}>Grid</button>
```

Nel secondo caso la classe `active` è aggiunta solo se `displayGrid` è vero.

## Autotest

**1.** Perché si scrive `className`?

<details>
<summary>Soluzione</summary>

Perché `class` è una parola riservata di JavaScript.

</details>

**2.** Due componenti importano ciascuno un proprio file `.css` con una classe `.title`. Che cosa succede?

<details>
<summary>Soluzione</summary>

Le regole sono globali: si applicano entrambe a tutti gli elementi `.title`, e in caso di conflitto a parità di specificità vince l'ultima caricata. Con i CSS modules non succede.

</details>

**3.** Come fanno i CSS modules a evitare i conflitti?

<details>
<summary>Soluzione</summary>

In compilazione ogni nome di classe viene sostituito con uno univoco, accessibile attraverso l'oggetto importato.

</details>

**4.** Che cosa è sbagliato in `<p style="color: red">` in JSX?

<details>
<summary>Soluzione</summary>

`style` vuole un oggetto: `style={{ color: "red" }}`.

</details>

**5.** Perché con gli stili inline non si può fare `:hover`?

<details>
<summary>Soluzione</summary>

Perché definiscono solo proprietà dell'elemento, non regole con selettori o pseudo-classi.

</details>

## Glossario

- **CSS module** - Foglio di stile con portata limitata al componente.
- **Styled component** - Componente con il CSS scritto in JavaScript.
- **SASS / SCSS** - Estensione del CSS con variabili e annidamento.
- **Bootstrap** - Toolkit di stili e componenti.
- **reactstrap** - Componenti Bootstrap per React.
- **`clsx`** - Libreria per comporre nomi di classe in base a condizioni.
