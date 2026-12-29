---
title: Architettura Logica
description: Componenti logici, coesione e accoppiamento, dimensioni, spread, interferenza, footprint e i quattro partizionamenti del caso di studio.
sidebar:
  order: 3
---

L'**architettura logica** raggruppa le attività del problema in **componenti logici**. Decide due cose: quali attività stanno insieme (il **tipo**) e quante copie servono (la **molteplicità**). Ancora **nessuna tecnologia**.

| Componente logico | Componente software |
| --- | --- |
| Insieme di attività correlate, con tipo e molteplicità | Programma, processo, servizio, libreria |
| Solo responsabilità e dati | Scritto in un linguaggio, usa protocolli |
| *Shelf* = {A2, A5, A8}, una istanza per scaffale | Un servizio Java su un nodo del negozio |

Per analogia, il tipo è una classe e la molteplicità è il numero di oggetti. Quante istanze ci sono è una decisione **logica**, dove girano no.

Serve a evitare monoliti, preparare scalabilità e distribuzione, mettere insieme attività con vincoli simili e guidare le scelte successive.

## Coesione e Accoppiamento

L'obiettivo è **alta coesione e basso accoppiamento**. La coesione si migliora dentro il modulo, l'accoppiamento tra i moduli, e le due cose si rafforzano a vicenda.

**Coesione**, dalla peggiore alla migliore:

| Livello | Significato |
| --- | --- |
| Casuale | Elementi messi insieme a caso: la classe `Utils` |
| Logica | Stessa categoria, scopi diversi: tutte le "stampe" |
| Temporale | Eseguiti nello stesso momento: operazioni di avvio |
| Procedurale | Passi della stessa procedura |
| Comunicazionale | Operano sugli stessi dati |
| Sequenziale | L'output di uno è l'input del successivo: A2 → A5 |
| **Funzionale** | Contribuiscono a un unico compito ben definito |

Se per descrivere una classe ti serve la parola "e", probabilmente fa troppe cose.

**Accoppiamento**, dal più forte al più debole:

| Tipo | Esempio |
| --- | --- |
| Contenuto | Accede ai dettagli interni di un altro, come il suo database |
| Comune | Stato globale condiviso |
| Esterno | Formato o protocollo imposto da fuori |
| Controllo | Passa un flag che decide il comportamento: `process(data, mode)` |
| Stamp | Passa un'intera struttura quando ne serve una parte |
| Dati | Passa solo i dati necessari |
| **Messaggi** | Comunicano solo con messaggi o eventi: `publish(OrderCreated)` |

:::tip[L'esempio da ricordare]
Rete elettrica: il **distacco** scatta in millisecondi, è semplice e sta vicino al contatore. Il **calcolo della bolletta** si fa una volta al mese, è complesso e usa lo storico. Metterli insieme nel contatore lo sovraccarica, metterli insieme in centro fa fallire il distacco se cade la rete. **Non si mettono insieme attività con tempi e complessità molto diversi.**
:::

## Le Dimensioni

Una **dimensione** è una proprietà su cui confrontare le attività. Attività vicine lungo una dimensione sono candidate allo stesso componente.

| Dimensione | Che cosa misura | Tipo |
| --- | --- | --- |
| **Delay** | Tempo massimo accettabile | Strutturale |
| **Frequenza** | Quanto spesso si svolge | Strutturale |
| **Astrazione** | Granularità dell'informazione | Strutturale |
| **Complessità** | Costo computazionale | Strutturale |
| **Location** | Posizione di attori e dati | Strutturale |
| **Goods** | Tipo di prodotto (dipende dal **dominio**) | Strutturale |
| **Extra flows** | Flussi con gli attori esterni | Dinamica |
| **Intra flows** | Flussi tra componenti | Dinamica |
| **Sharing** | Dati persistenti condivisi tra istanze | Dinamica |
| **Control flows** | Flussi di controllo tra istanze | Dinamica |

- Le **strutturali** si valutano guardando il componente.
- Le **dinamiche** dipendono da quante istanze ci sono a run-time e da come interagiscono.

Quelle architetturali si riusano in ogni sistema. Quella di dominio (qui Goods) va scoperta ogni volta.

I valori del caso di studio:

| Attività | Frequenza | Delay | Complessità | Astrazione | Location |
| --- | --- | --- | --- | --- | --- |
| A1 Get sold items | 50/s | | bassa | POS | POS |
| A2 Update shelf level | 50/s | | bassa | scaffale | negozio |
| A3 Update shop level | 50/s | | bassa | negozio | negozio |
| A4 Update central level | 50/s | | bassa | centro | centro |
| A5 Check shelf level | 50/s | | bassa | scaffale | negozio |
| A6 Check shop level | 20.000/h | 30 min | media | negozio | negozio |
| A7 Plan purchases | 20/h | ore | **alta** | centro | centro |
| A8 Fill request | 2.000/h | 3 min | bassa | scaffale | negozio |
| A9 Supply request | 4.000/h | 30 min | bassa | negozio | negozio |
| A10 Send order | 20/h | ore | bassa | centro | centro |

## Misurare un Partizionamento

### Spread (Compattezza)

La **proiezione** di un componente su una dimensione strutturale è l'insieme dei valori delle sue attività. Lo **spread** è quanto è ampia rispetto ai valori ammissibili:

$$
\text{spread} = \frac{\text{valori diversi nel componente}}{\text{valori ammissibili della dimensione}}
$$

Se i valori ammissibili della frequenza sono cinque (30 s, 5 min, 1 h, 2 h, 1 giorno):

| Componente | Proiezione | Spread |
| --- | --- | --- |
| C1 | 5 min, 1 h | 2/5 = 0,4 |
| C2 | 1 h, 2 h, 1 giorno | 3/5 = 0,6 |
| C3 | 30 s, 5 min | 2/5 = 0,4 |
| **Soluzione** | media | (0,4 + 0,6 + 0,4) / 3 ≈ **0,47** |

Spread alto = attività eterogenee = partizionamento peggiore.

### Interferenza (Isolamento)

L'**overlap** dice quali risorse un componente condivide con altri. L'**interferenza** dice quanto si disturbano davvero le **istanze in esecuzione insieme**.

Non c'è una formula precisa. Si fa una "fotografia" del sistema, in un istante tipico o di picco, e si dà un valore da 0 a 100 guardando tre cose:

- **istanze** che usano la risorsa: più istanze, più interferenza;
- **frequenza** degli accessi: più accessi, più interferenza;
- **risorse distinte**: più risorse, meno interferenza.

| Situazione | Interferenza | Dimensione |
| --- | --- | --- |
| 100 POS inviano a un'unica istanza di Shop | **Alta** | Extra flows |
| 10 istanze di Shop, ognuna con i 10 POS del suo negozio | Bassa | Extra flows |
| 1.000 Shelf scrivono InShop, ognuna su un prodotto diverso | Bassa | Sharing |
| 100 POS vendono lo stesso prodotto e aggiornano InCenter | **Alta** | Sharing |

La **molteplicità giusta abbassa l'interferenza**. Lo stesso datastore, da solo, non basta a crearla: servono accessi contemporanei agli stessi dati.

### Footprint

È un radar con tutti gli spread e tutte le interferenze. **Piccolo è meglio**: alta compattezza e isolamento, cioè alta coesione e basso accoppiamento.

:::note[Procedimento]
1. Scegli la **dimensione driver** e partiziona lungo quella.
2. Analizza ogni componente: proiezione sulle strutturali, overlap sulle dinamiche.
3. Quantifica con valori 0-100.
4. Disegna il **radar**.
5. **Confronta** con altre soluzioni e itera.

Una punta isolata spesso si cura con una scelta tecnologica: molti extra flows chiedono una rete veloce.
:::

## I Quattro Partizionamenti

### 1. Goods-Driven (Verticale)

Un solo tipo di componente, che fa **tutto** per una vendita. Molteplicità 1..*, una istanza per ogni vendita.

![Partizionamento goods-driven](../../../../assets/architettura-del-software/goods-driven.webp)

- **Pro**: struttura semplice, le istanze non si parlano, scala facilmente.
- **Contro**: monolitico, poco compatto, parla con attori sparsi ovunque.

### 2. Abstraction-Driven (Orizzontale)

Un componente per livello di astrazione (POS, Shelf, Shop, Center), molteplicità 1, buffer tra il POS e ogni livello.

![Partizionamento abstraction-driven](../../../../assets/architettura-del-software/abstraction-driven.webp)

- **Pro**: compatto su astrazione, complessità e tempi, buona base per distribuire.
- **Contro**: il POS parla con tutti (se cambia `Sold`, cambiano tutti), attori in molti luoghi, concorrenza interna.

### 3. Abstraction-Driven con Sharing

I livelli alti **leggono i dati condivisi** invece di ricevere ogni Sold: Shop legge InShelf, Center legge InShop. Resta un solo buffer.

![Partizionamento abstraction-driven con sharing](../../../../assets/architettura-del-software/abstraction-sharing.webp)

La punta si sposta da intra flows a sharing, ma la location resta alta.

### 4. Multidimensionale

Due driver: astrazione con sharing **più location**. Il diagramma è lo stesso, cambia la **molteplicità**, che segue i luoghi: ×100 POS, ×10.000 Shelf, ×10 Shop, ×1 Center.

![Partizionamento multidimensionale](../../../../assets/architettura-del-software/multidimensionale.webp)

Ogni istanza sta vicino all'unico attore con cui parla.

### Il Confronto

| Dimensione | Goods-driven | Abstraction | Con sharing | Multidimensionale |
| --- | --- | --- | --- | --- |
| Goods | 50 | 100 | 100 | 100 |
| Astrazione | 100 | 30 | 10 | 10 |
| Complessità | 100 | 10 | 10 | 10 |
| Frequenza | 100 | 10 | 10 | 10 |
| Delay | 100 | 10 | 10 | 10 |
| Location | 100 | 90 | 90 | **20** |
| Extra flows | 100 | 40 | 40 | **20** |
| Intra flows | **0** | 70 | 20 | 10 |
| Sharing | 40 | **10** | 40 | 50 |
| Control flows | 0 | 0 | 0 | 0 |
| **Somma** | **690** | **370** | **330** | **240** |

![I quattro footprint a confronto](../../../../assets/architettura-del-software/quattro-footprint.webp)

*Slide 78. La somma è un indicatore grezzo: l'area dipende dall'ordine degli assi, e le dimensioni non pesano tutte uguale.*

Il multidimensionale prepara la distribuzione: POS, Shelf e Shop vanno in un nodo del negozio (tempi stretti, poca comunicazione), Center in un nodo centrale potente (calcoli complessi, ma non urgenti). Goods resta a 100, e non è un problema se tutti i prodotti si trattano allo stesso modo.

**Non esiste la soluzione ottima**: il verticale scala, l'orizzontale distribuisce. Si sceglie guardando quali punte sono più facili da curare.

## Che Cosa Consegnare

1. I **tipi** di componente, con le attività che raggruppano.
2. La **molteplicità** di ciascuno.
3. Il **footprint**, con pro e contro, e il **confronto** tra soluzioni.

## Errori Comuni

- **Componenti = classi**: il componente logico raggruppa attività, non è codice.
- **Tecnologia troppo presto**.
- **Molteplicità dimenticata**: 1 o 10.000 istanze cambiano tutto.
- **Tempi mescolati**: 50/s e 20/h nello stesso componente.
- **Solo analisi statica**, senza interferenza.
- Cercare **la** soluzione ottima.

## Domande di Verifica

<details>
<summary>La soluzione A ha spread bassi e interferenze alte, la B il contrario. Quale scegli?</summary>

Dipende. A è più **compatta**, adatta se la rete è veloce e l'hardware eterogeneo. B è più **isolata** e fa pensare a un partizionamento verticale, adatta se serve scalabilità. Compattezza e isolamento spesso si scambiano.
</details>

<details>
<summary>Che tipo di coesione o accoppiamento? (1) Classe Utils con parsing, email e IVA. (2) Il modulo Ordini legge le tabelle di Clienti. (3) Un metodo riceve un flag che sceglie l'algoritmo.</summary>

1. **Bassa coesione**, casuale. 2. **Alto accoppiamento**, di contenuto. 3. **Alto accoppiamento**, di controllo.
</details>

<details>
<summary>Perché l'interferenza si stima sulle istanze e non sul componente?</summary>

Perché dipende da quante istanze accedono **insieme** alle stesse risorse. Lo stesso tipo di componente può avere interferenza alta con una istanza e bassa con dieci.
</details>
