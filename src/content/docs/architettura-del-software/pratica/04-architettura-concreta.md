---
title: Architettura Concreta
description: Stili sincrono e asincrono, control e information flow, push e pull, componenti attivi, passivi, stateless e stateful, esecutori e dimensionamento.
sidebar:
  order: 4
---

L'**architettura concreta** risponde a due domande su ogni componente logico:

- **come comunica?** Control flow sincroni o asincroni, information flow push o pull;
- **com'è fatto dentro?** Attivo o passivo, stateless o stateful.

Si parla di thread, buffer e istanze, ma non ancora di nodi, server o reti.

## Sincrono e Asincrono

| | Sincrono (call) | Asincrono (send) |
| --- | --- | --- |
| Il chiamante | **Attende** il completamento | **Prosegue** |
| Risultato | Prima di proseguire | Disponibile dopo |
| Buffer | Non richiesto | Tipico, con un thread che lo svuota |
| Accoppiamento temporale | Maggiore | Minore |
| Analogia | Chat dal vivo | E-mail |

```java
// Sincrono: controllo e risultato tornano insieme
Result r = executor.call(order);

// Asincrono: il trigger deposita e prosegue
mailbox.offer(order);
doSomethingElse();

// ...un altro thread svuota il buffer
while (true) {
    Order o = mailbox.take();
    execute(o);
}
```

La domanda da farsi è: **il chiamante può proseguire senza la risposta?** Se no, sincrono. Se sì, asincrono.

| Scenario | Stile |
| --- | --- |
| Il checkout verifica la disponibilità | Sincrono |
| Il bancomat chiede l'autorizzazione | Sincrono |
| Un sensore invia la temperatura ogni secondo | Asincrono: non deve mai fermarsi |
| Notifica push a 10.000 utenti | Asincrono |

### Quando la Piattaforma Offre l'Altro Stile

- **Asincrono su sincrono**: l'operazione `notifyEvent` **salva l'evento e ritorna subito**, poi si comporta come un asincrono. Deve essere brevissima.
- **Sincrono su asincrono**: il trigger invia l'evento e **aspetta una `notifyCompletion`**. È ciò che succede in ogni chiamata remota: una gRPC bloccante è sincrona, anche se la rete trasporta messaggi.

Lo **stile** è una scelta architetturale, il **meccanismo** (REST, gRPC, broker) è una scelta tecnologica.

## Control Flow e Information Flow

| | Control flow | Information flow |
| --- | --- | --- |
| Porta | Il **why**: bisogna agire | Il **what**: con quali dati |
| Esempi | Timer, *Purchase needed* | Sold, InShelf, Need |
| Stili | Sincrono, asincrono | Push, pull |

Vanno distinti perché **trigger e dati possono arrivare da sorgenti diverse**. L'evento "scaffale basso" dice che bisogna agire, ma la quantità si legge dal datastore.

- **Control sincrono**: il trigger attende, *why* e *when* coincidono.
- **Control asincrono**: il trigger dà il *why*, ma il *when* lo decide l'esecutore.

### Push o Pull

| | Push | Pull |
| --- | --- | --- |
| Chi inizia | La **sorgente**, quando ha il dato | La **destinazione**, quando le serve |
| Stile tipico | Asincrono | Sincrono |
| Freschezza | Alta | Dipende da ogni quanto si legge |
| Carico sulla destinazione | Può avere picchi: serve un buffer | Ritmo sotto controllo |
| Caso di studio | Il POS invia ogni Sold, 50/s | Shop legge InShelf ogni 20 min |

Nel push il dato può coincidere con il trigger. Un ibrido comune è **notify-then-pull**: un piccolo evento avvisa, poi la destinazione legge.

Classificare i flussi del partizionamento abstraction-driven:

| Flusso | Tipo | Stile |
| --- | --- | --- |
| Il POS consegna ogni Sold al buffer | Information | Push asincrono |
| Ogni minuto si attiva A2 | Control | Asincrono (timer) |
| A2 preleva i Sold accumulati | Information | Pull sincrono |
| A5 invia la Fill request | Control + information | Push asincrono |
| A6 legge InShop | Information | Pull sincrono |
| *Purchase needed* fa partire A7 | Control | Asincrono |

## Design Interno

Due dimensioni indipendenti:

- **attivo**: ha un meccanismo di esecuzione **autonomo** (un thread, un timer). **Passivo**: esegue solo se invocato, sul contesto del chiamante;
- **stateful**: conserva stato tra due esecuzioni. **Stateless**: ogni richiesta basta a se stessa, le istanze sono intercambiabili.

| | Stateless | Stateful |
| --- | --- | --- |
| **Passivo** | Calcolo dell'IVA, controller REST che legge dal database | Carrello in memoria |
| **Attivo** | Consumer che trasforma ogni messaggio | Gestore di un pagamento, ShelfManager con il suo InShelf |

:::note
Lo stato in un **database esterno** lascia il componente **stateless**. È la pratica più comune: istanze intercambiabili, stato fuori (client, database, cache).
:::

### Le Configurazioni di Esecutori

| Esecutore | Come funziona | Adatto quando | Rischio |
| --- | --- | --- | --- |
| **One-shot** | Creato per un messaggio, esegue, termina | Attività rare o lunghe, isolamento | Troppe istanze, costo di creazione |
| **Sequenziale** | Uno solo, un messaggio alla volta, con buffer | Attività brevi e frequenti, o da tenere in ordine | Coda che si accumula |
| **Concorrente** | Un thread per messaggio | Durate lunghe o imprevedibili, un solo nodo | Saturazione. Da evitare se stateful |
| **Farm stateless** | N esecutori **anonimi** prelevano in pull | Molti nodi, richieste indipendenti | |
| **Farm stateful** | N esecutori, stessa sorgente sempre allo **stesso** esecutore | Sessioni | Instradamento |

### Quanti Esecutori Servono

$$
\text{esecutori} \ge \frac{\lambda \times T}{\text{utilizzo massimo}}
$$

Con 50 Sold/s ed `execute` di 30 ms:

- un esecutore smaltisce 1 / 0,03 ≈ 33 messaggi/s: **non basta**, il buffer cresce di circa 17 al secondo;
- il carico è 50 × 0,03 = 1,5 esecutori occupati in media;
- con utilizzo massimo del 70%: 1,5 / 0,7 ≈ 2,14, quindi **3** esecutori.

## Il Caso di Studio

### Goods-Driven

![Componenti concreti del goods-driven](../../../../assets/architettura-del-software/goods-classi.webp)

*Slide 73. Un Delegator crea un ProductManager one-shot, stateless, per ogni vendita.*

![Interazioni del goods-driven](../../../../assets/architettura-del-software/goods-sequenza.webp)

*Slide 74. Due vendite, due istanze.*

### Abstraction-Driven

Nella versione rivista ogni livello parla **solo con quello sopra**, attraverso un buffer, a lotti.

![Componenti concreti dell'abstraction-driven](../../../../assets/architettura-del-software/abstraction-classi.webp)

*Slide 79. Gli stereotipi sulle operazioni dicono lo stile: `«async, push»` per `sold()`, `«sync, pull»` per `getSold()`.*

![Interazioni dell'abstraction-driven](../../../../assets/architettura-del-software/abstraction-sequenza.webp)

*Slide 80. Il POS spinge, gli altri livelli tirano a lotti con il proprio timer.*

### Confronto

| | Goods-driven | Abstraction-driven |
| --- | --- | --- |
| Esecutori | One-shot anonimi, più un Delegator | Sequenziali, uno per livello |
| Istanze | Una per vendita, circa 180.000 all'ora | 4 in tutto |
| Stato | Stateless, datastore condivisi | Stateful, datastore interni |
| Control flow | `sold()` asincrono dal POS | Timer: 1 min, 20 min, giornaliero |
| Information flow | Push del singolo Sold | Push dal POS, poi pull a lotti |
| Rischio | Concorrenza sui dati condivisi | Dimensione dei buffer, ritardi |

## Che Cosa Consegnare

1. **Diagramma delle classi** con il design interno. Come classi compaiono **solo i componenti dell'architettura logica**, con stateless/stateful, attivo/passivo e gli stereotipi `«sync»`, `«async»`, `«push»`, `«pull»`.
2. **Diagrammi di sequenza** per **casi esemplificativi**, con istanze di componenti, attori e datastore. **Mai le interazioni interne** a un componente.

## Domande di Verifica

<details>
<summary>Quale esecutore? (1) Report annuale di diversi minuti. (2) Contatore di vendite, 50/s, 1 ms. (3) Foto di durata variabile su un server. (4) Immagini su un cluster di 20 nodi. (5) Sessioni di checkout.</summary>

1. **One-shot**. 2. **Sequenziale** (utilizzo del 5%). 3. **Concorrente**. 4. **Farm stateless**. 5. **Farm stateful**.
</details>

<details>
<summary>Nel control flow asincrono il trigger decide why e when?</summary>

No. Decide solo il **why**. Il **when** lo decide l'esecutore, quando preleva l'evento dal buffer.
</details>

<details>
<summary>Perché ProductManager può essere stateless, e quale problema resta?</summary>

Perché lo stato sta nei datastore condivisi. Resta la **concorrenza**: due casse che vendono insieme lo stesso prodotto aggiornano lo stesso dato, quindi servono operazioni atomiche.
</details>
