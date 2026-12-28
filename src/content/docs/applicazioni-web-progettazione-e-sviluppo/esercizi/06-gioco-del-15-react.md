---
title: Il Gioco del 15 con React
description: Il gioco del 15 a componenti - Board, Tile e Game, stato immutabile, sequenze risolvibili, handleClick e pulsante New Game.
sidebar:
  order: 6
---

## Consegna

Realizzare in React il [gioco del 15](../03-gioco-del-15/):

- 16 posizioni: 15 tessere numerate e uno spazio vuoto.
- Si sposta una tessera solo se è **adiacente** allo spazio.
- Lo scopo è ordinarle da 1 a 15, con l'ultima posizione vuota.
- La pagina mostra il **numero di mosse** e un pulsante **New Game**.

Procedere per passi: prima la griglia, poi gli spostamenti, infine il resto. Il suggerimento è studiare il [tutorial del tris](https://react.dev/learn/tutorial-tic-tac-toe).

## La Struttura

```text
src/
├── App.jsx            # Game: stato e logica
├── App.css
└── components/
    ├── Board.jsx      # la griglia
    └── Tile.jsx       # una tessera
```

**Quali informazioni servono a `Board`?** I valori delle tessere, e la funzione da chiamare al click. Lo stato sta nel componente **più in alto**, che lo passa ai figli: è il *lifting state up*.

## Rappresentare la Griglia

Un array di 16 numeri. Lo `0` è lo spazio vuoto, e la posizione nell'array è quella nella griglia.

```javascript
const row = Math.floor(index / 4);
const col = index % 4;
```

L'indice 6, per esempio, è alla riga 1 e colonna 2.

## Board e Tile

```jsx
function Board({ board, onTileClick }) {
    return (
        <div className="board">
            {board.map((label, index) => (
                <Tile key={index} label={label} onClick={() => onTileClick(index)} />
            ))}
        </div>
    );
}

function Tile({ label, onClick }) {
    return (
        <button className={label === 0 ? 'tile empty' : 'tile'} onClick={onClick}>
            {label === 0 ? '' : label}
        </button>
    );
}
```

```css
.board {
    display: grid;
    grid-template-columns: repeat(4, 45px);
    grid-template-rows: repeat(4, 45px);
    gap: 3px;
}
.tile.empty { visibility: hidden; }
```

- Sono componenti di **sola visualizzazione**: nessuno stato.
- `key={index}` qui va bene: le 16 posizioni sono fisse, cambiano solo i valori.
- `visibility: hidden` nasconde la tessera, ma **conserva il suo spazio**. Con `display: none` la griglia si ricompatterebbe.

## La Logica, Completa

Le slide lasciano da completare `handleClick` e il pulsante. Ecco una possibile soluzione, con le funzioni pure **fuori** dal componente:

```jsx
import { useState } from 'react';
import Board from './components/Board';
import './App.css';

function isSolvable(tiles) {
    let inversions = 0;
    for (let i = 0; i < tiles.length - 1; i++) {
        for (let j = i + 1; j < tiles.length; j++) {
            if (tiles[i] > tiles[j]) inversions++;
        }
    }
    return inversions % 2 === 0;
}

function createBoard() {
    const tiles = Array.from({ length: 15 }, (_, i) => i + 1);     // 1..15, senza lo 0
    do {
        for (let i = tiles.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
        }
    } while (!isSolvable(tiles));
    return [...tiles, 0];                                          // il vuoto in fondo
}

export default function Game() {
    const [board, setBoard] = useState(() => createBoard());
    const [moves, setMoves] = useState(0);

    const solved = board.every((label, index) => label === (index === 15 ? 0 : index + 1));

    function handleClick(index) {
        if (solved) return;
        const empty = board.indexOf(0);
        const distance = Math.abs(Math.floor(index / 4) - Math.floor(empty / 4))
                       + Math.abs(index % 4 - empty % 4);
        if (distance !== 1) return;

        const newBoard = [...board];            // copia
        newBoard[empty] = board[index];
        newBoard[index] = 0;
        setBoard(newBoard);
        setMoves(moves + 1);
    }

    function newGame() {
        setBoard(createBoard());
        setMoves(0);
    }

    return (
        <div className="game">
            <h2>15 puzzle game</h2>
            <Board board={board} onTileClick={handleClick} />
            <p>Moves: {moves}</p>
            {solved && <p className="success">Congratulations! Puzzle solved!</p>}
            <button onClick={newGame}>New Game</button>
        </div>
    );
}
```

| Scelta | Perché |
| --- | --- |
| `distance === 1` | Somma delle differenze di riga e colonna: vale 1 solo per i vicini in orizzontale o verticale. Usare solo l'indice sbaglierebbe ai bordi: 11 e 12 sono consecutivi, ma su righe diverse |
| `[...board]` | Lo stato non si modifica: si crea un **nuovo** array |
| `solved` non è uno stato | È **derivato** da `board` |
| `useState(() => createBoard())` | Mescola solo al primo render |

Ho eseguito la logica (risolvibilità, mosse, vittoria). Del codice React ho controllato solo la sintassi.

:::caution[Slide 11: metà delle partite è irrisolvibile]
La slide mescola i 16 valori **compreso lo 0**, e conta le inversioni anche con lo 0. La regola delle inversioni pari vale però per le **15 tessere, con lo spazio in ultima posizione**. Ho provato quel codice: circa **la metà** delle griglie generate non ha soluzione, e la posizione finale ordinata viene scartata. Il codice qui sopra mescola solo i numeri da 1 a 15 e aggiunge lo 0 in fondo: tutte le 50.000 griglie di prova erano risolvibili.
:::

:::caution[Slide 10: non si vince mai]
```javascript
board.every((label, index) => { label === (index === 15 ? 0 : index + 1) })
```

Con le **graffe** serve `return`. Senza, la funzione restituisce `undefined`, ed `every` dà sempre `false`. O si tolgono le graffe, o si aggiunge `return`.
:::

## JavaScript e React a Confronto

| | [Versione JavaScript](../03-gioco-del-15/) | Versione React |
| --- | --- | --- |
| **Dove sono i dati** | Nel **DOM**: le label dei bottoni | Nello **stato**: l'array |
| **Spostamento** | Si scambiano label e visibilità | Si crea un nuovo array |
| **Aggiornamento della pagina** | A mano | Automatico |
| **Vicini** | Dal `name` dei bottoni | Dall'indice |

## Esercizi Aggiuntivi

**1.** Mostra il record: il minor numero di mosse con cui si è vinto.

<details>
<summary>Soluzione</summary>

```jsx
const [best, setBest] = useState(null);

useEffect(() => {
    if (solved) setBest((b) => (b === null ? moves : Math.min(b, moves)));
}, [solved]);
```

Per conservarlo dopo la chiusura della pagina, si salva anche in `localStorage`.

</details>

**2.** Aggiungi il tempo trascorso.

<details>
<summary>Soluzione</summary>

```jsx
const [seconds, setSeconds] = useState(0);

useEffect(() => {
    if (solved) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
}, [solved]);
```

Il cleanup ferma il timer. In `newGame` si aggiunge `setSeconds(0)`. Per la **pausa** serve un altro stato `paused`, tra le dipendenze e nella condizione iniziale.

</details>

**3.** Che cosa va cambiato per una griglia di dimensione `size`?

<details>
<summary>Soluzione</summary>

Il 4 diventa `size`, 15 diventa `size * size - 1`, e la griglia CSS usa uno stile calcolato. Attenzione alla risolvibilità: con lo spazio in fondo, la regola delle inversioni pari resta valida per ogni dimensione.

</details>
