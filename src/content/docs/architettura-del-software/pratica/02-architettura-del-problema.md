---
title: Architettura del Problema
description: Who, what, where, how, why, when; casi d'uso, modello dei dati, diagramma delle attività, frequenze e delay ricavati dalle assunzioni.
sidebar:
  order: 2
---

L'**architettura del problema** è l'analisi del dominio come lo vede l'utente: attori, informazioni, attività, eventi e vincoli di tempo. **Niente tecnologia**: né database, né protocolli, né server.

| Entra | Resta fuori |
| --- | --- |
| Ruoli e attori, anche sistemi esterni esistenti | Componenti, servizi, classi software |
| Informazioni, unità di misura, precisione | Database, tabelle, formati |
| Luoghi rilevanti per il dominio | Server, cloud, container |
| Attività, eventi, condizioni | Protocolli, API, linguaggi |
| Frequenze e scadenze | |

## Sei Domande, Cinque Fasi

| Fase | Domanda | Diagramma |
| --- | --- | --- |
| 1. Attori e funzionalità | **Who**: chi interagisce, e che cosa vuole? | Casi d'uso |
| 2. Informazioni | **What** e **where**: quali dati, e dove? | Classi |
| 3. Flussi informativi | **How**: come si elaborano i dati? | Attività |
| 4. Flussi di controllo | **Why**: che cosa attiva le attività? | Attività, con gli eventi |
| 5. Analisi temporale | **When**: ogni quanto, entro quando? | Annotazioni sul diagramma |

Who, what e where sono **statici** (com'è fatto il mondo). How, why e when sono **dinamici** (come si comporta).

## Who: gli Attori e i Casi d'Uso

Un **attore** è un ruolo **esterno** che produce o usa informazione: persone, ma anche sistemi e dispositivi.

| Candidato | Attore? | Perché |
| --- | --- | --- |
| Il POS di ogni negozio | Sì | Sistema esterno che genera dati |
| Il sistema del fornitore che riceve gli ordini | Sì | Sistema esterno che usa informazione |
| Il responsabile acquisti | Sì | Ruolo |
| Mario Rossi, addetto di Monza | No | È un'istanza, l'attore è il ruolo |
| Il database delle vendite | No | È interno, ed è tecnologia |
| Il magazzino centrale | No | È un luogo: va nel *where* |
| Il tempo | No | Si modella come evento temporale nel *why* |

![Diagramma dei casi d'uso dei supermercati](../../../../assets/architettura-del-software/casi-d-uso.webp)

*Slide 28. Le frecce indicano la direzione dell'informazione: il POS alimenta i casi d'uso, gli altri tre attori ricevono notifiche.*

**Granularità**: un caso d'uso ha un valore compiuto per l'attore. Il test è: *se l'attore se ne andasse subito dopo, avrebbe ottenuto qualcosa di utile?* "Prendere un caffè" sì, "inserire la moneta" no, perché è un passo e va nel diagramma delle attività.

**Relazioni**:

- `«include»`: comportamento **sempre** necessario;
- `«extend»`: comportamento **opzionale**, sotto una condizione;
- generalizzazione tra attori: eredita anche tutti i casi d'uso, quindi va usata solo se ha senso (un utente loggato non deve ereditare "Registrazione").

## What: le Informazioni

Si usa un diagramma delle classi che descrive **concetti**, non codice: niente metodi, tipi tecnici, chiavi o tabelle.

- **Product** descrive un tipo di merce (codice, descrizione).
- **Goods** è una quantità di esemplari identici di quel prodotto.
- Le sottoclassi di Goods dicono **visti da dove**.

| Goods | `measUnit` | `«precision»` | `«abstraction»` | Perché quella precisione |
| --- | --- | --- | --- | --- |
| **Sold** | Articoli passati in cassa | strong | POS | Il POS registra ogni scansione |
| **InShelf** | Articoli sullo scaffale | ± 20% | shelf | Il cliente preleva prima di pagare |
| **InShop** | Articoli nel negozio | ± 5% | shop | Furti, danni, errori di carico |
| **InCenter** | Articoli nel centro | ± 2% | center | Inventari periodici, pochi movimenti |
| **Need** | Articoli richiesti | strong | | È la quantità da ordinare |

Unità di misura, precisione e punto di vista **fanno parte del dominio**. Un 20% di errore sullo scaffale è accettabile, perché si riempie quando la merce è "poca", non quando è finita.

:::note[Perché le unità di misura contano]
Mars Climate Orbiter (1999): un modulo mandava gli impulsi in libbre-forza · s, l'altro li leggeva in newton · s, un fattore 4,45. La sonda, da 125 milioni di dollari, andò persa.
:::

## Where: i Luoghi

Vale per due cose:

- **attori**: nota `«location»` sul caso d'uso. Un addetto tra gli scaffali userà un tablet, un responsabile in ufficio un PC. A volte la posizione è un **dato** del servizio ("vicino a me");
- **informazioni**: classi di luogo collegate ai dati.

Lo spazio si può modellare con **coordinate** (GPS), come **rete** (percorsi) o come **gerarchia** di contenitori. Nel caso di studio è una gerarchia: catena → negozio → scaffale e POS.

![Modello dei dati con le classi di luogo](../../../../assets/architettura-del-software/modello-dei-dati.webp)

*Slide 43. Sotto alle informazioni ci sono i luoghi. L'associazione ternaria dice che, in un negozio, ogni tipo di prodotto sta in uno scaffale.*

## How: Attività e Flussi Informativi

Ogni attività è un'azione che **legge** e **produce** dati. Tra due attività l'informazione può passare in tre modi:

| Nodo | Comportamento | Analogia in Java |
| --- | --- | --- |
| **Object node** | Transiente: passa e sparisce | Parametro di un metodo |
| **«buffer»** | Accumula, per produttori e consumatori a ritmi diversi. **Leggere consuma** | `BlockingQueue<Sold>` |
| **«datastore»** | Conserva lo stato. **Leggere non consuma**, i dati nuovi aggiornano i vecchi | `Map<Shelf, Quantity>` |

Per disaccoppiare due attività serve un buffer o un datastore.

![Attività e flussi informativi](../../../../assets/architettura-del-software/attivita-how.webp)

*Slide 51. A1 acquisisce la vendita, poi tre linee indipendenti: scaffale, negozio, centro.*

Il diagramma mostra solo **condizioni necessarie**: un'attività può partire solo se i suoi dati ci sono. Non dice ancora che cosa la fa partire.

## Why: Flussi di Controllo

Il *why* è la **causa** che attiva un'attività:

| Tipo | Significato | Nel caso di studio |
| --- | --- | --- |
| **Sequenziale** | Parte quando finisce un'altra | A2, A3, A4, A5 |
| **A tempo** | Il tempo stesso è la causa (clessidra) | A6, controllo giornaliero |
| **A evento** | Stimolo esterno o condizione | A1 (vendita), A7 (*Purchase needed*), A8-A10 (arriva un Need) |

![Flussi di controllo](../../../../assets/architettura-del-software/attivita-why.webp)

*Slide 61. I flussi di controllo sono in rosso, distinti da quelli informativi.*

Lo stesso evento si può scoprire in due modi:

- **push**: l'evento arriva al sistema, ritardo quasi zero;
- **pull**: il sistema controlla periodicamente, con un ritardo fino a un periodo intero.

## When: Frequenze e Delay

Il *when* è il **vincolo di tempo**: *immediato*, *periodico* o *con scadenza*.

:::caution[Why e when si confondono spesso]
"Quando la stazione è quasi vuota" è una **condizione**, cioè un *why*. "Entro 3 secondi" è un **vincolo**, cioè un *when*. Prima si trova che cosa innesca, poi il vincolo di tempo.
:::

| Frase | Why | When |
| --- | --- | --- |
| Dopo la conferma del pagamento, fattura entro 10 s | Sequenziale | Scadenza |
| Ogni giorno alle 2:00, backup | A tempo | Periodico |
| Sensore sopra 40 °C, allarme subito | A evento | Immediato |
| Ogni 5 minuti controlla se ci sono nuovi ordini | A tempo (evento osservato in pull) | Periodico |

### Ricavare le Frequenze dalle Assunzioni

Ogni numero sul diagramma deve essere **ricavabile dalle assunzioni**:

| Attività | Conto | Frequenza | Delay |
| --- | --- | --- | --- |
| A1-A5 vendite e aggiornamenti | 10 × 10 = 100 POS, ÷ 2 s | **50/s** | |
| A8 Fill request | 1.000 × 10 = 10.000 scaffali, ÷ 5 h | **2.000/h** | 3 min |
| A6 Check shop level | 10.000 controlli, ÷ 0,5 h | **20.000/h** (picco) | |
| A9 Supply request | 10.000 ÷ 5 giorni = 2.000/giorno, ÷ 0,5 h | **4.000/h** (picco) | 30 min |
| A7, A10 acquisti e ordini | 1.000 prodotti, ÷ 50 h | **20/h** | |

A6 ha una media di 417/h sulle 24 ore, ma un picco di 20.000/h: **48 volte tanto**. Il sistema si dimensiona sul **picco**, non sulla media.

![Frequenze e delay sul diagramma delle attività](../../../../assets/architettura-del-software/attivita-when.webp)

*Slide 63. Il diagramma finale: dati, controllo, frequenze e delay insieme.*

:::note[Le frequenze sono di tutto il sistema]
50/s è la frequenza dell'intera catena, non di un singolo POS. È uno degli errori segnalati nei [progetti passati](../../progetto/03-lezioni-dai-progetti-passati/).
:::

### Dalla Frequenza alla Capacità

$$
U = \lambda \times S
$$

$\lambda$ è la frequenza di arrivo, $S$ il tempo di servizio, $U$ la frazione di tempo in cui l'esecutore è occupato. Con $U \to 1$ la coda cresce e i tempi esplodono. Con $U > 1$ il sistema non regge. Esempio: A1-A5 a 50/s, con 2 ms ciascuna, dà $U = 0{,}1$.

### Dal Delay allo Scenario di Qualità

Frequenze e delay sono la materia prima degli scenari di prestazioni:

| Sorgente | Stimolo | Artefatto | Ambiente | Risposta | Misura |
| --- | --- | --- | --- | --- | --- |
| POS | Vendita che porta lo scaffale sotto soglia | Sistema di approvvigionamento | Apertura, 50 vendite/s | Notifica all'addetto | Entro 3 min nel 99% dei casi |

## Errori Comuni

- **Tecnologia** nel problema: DBMS, API, code di messaggi.
- **Casi d'uso troppo fini**: passi dell'interfaccia al posto di obiettivi.
- **Numeri senza unità** di misura né precisione.
- **Why e when confusi**.
- **Medie al posto dei picchi**.
- **Un'unica sequenza**: vincoli di ordine inventati tra linee indipendenti.

## Domande di Verifica

<details>
<summary>La catena cresce: 50 negozi, 12 POS per negozio, 1 vendita ogni 1,5 s, 2.000 prodotti. Quanto valgono A1, A8, A6 e A9?</summary>

- A1: 50 × 12 = 600 POS, ÷ 1,5 s = **400/s**.
- A8: 2.000 × 50 = 100.000 scaffali, ÷ 5 h = **20.000/h**.
- A6: 100.000 controlli, ÷ 0,5 h = **200.000/h**.
- A9: 100.000 ÷ 5 = 20.000/giorno, ÷ 0,5 h = **40.000/h**.
</details>

<details>
<summary>In un diagramma dei casi d'uso di bike sharing compaiono "Server MySQL" come attore, "Premere Sblocca", "Validare il token JWT" e "Pagare il noleggio" senza attori di supporto. Che cosa non va?</summary>

Il server è interno ed è tecnologia. "Premere Sblocca" è troppo fine: è un passo di "Noleggiare una bici". Il JWT è un dettaglio implementativo. A "Pagare il noleggio" manca il **gestore dei pagamenti esterno**.
</details>

<details>
<summary>Che differenza c'è tra buffer e datastore?</summary>

Il buffer accumula e **si svuota leggendo**. Il datastore conserva lo stato, e leggere non consuma.
</details>
