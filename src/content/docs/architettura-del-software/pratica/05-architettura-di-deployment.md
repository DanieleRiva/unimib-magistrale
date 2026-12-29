---
title: Architettura di Deployment
description: Nodi, diagramma di deployment UML, protocolli fisici e applicativi, stima dei costi e quattro deployment a confronto.
sidebar:
  order: 5
---

:::note[Facoltativa nel progetto]
Nella consegna l'architettura di deployment è **facoltativa**. Se punti a un voto alto conviene farla: chiude il ragionamento e dà numeri concreti su cui discutere.
:::

L'**architettura di deployment** specifica i nodi e i collegamenti, e alloca su di essi le istanze dei componenti concreti e dei datastore. Quattro domande:

1. quali **nodi**?
2. chi va **dove**?
3. come **collegarli**?
4. quanto **costa**?

## I Nodi

Un nodo è qualunque risorsa che esegue componenti. Da sinistra a destra si gestisce di meno e si paga più a consumo:

> dispositivo → edge node → server fisico → macchina virtuale → container → funzione serverless

### Il Diagramma UML

| Elemento | Significato |
| --- | --- |
| `«device»` | Nodo hardware |
| `«executionEnvironment»` | JVM, container, runtime |
| `«artifact»` | File distribuibile: un `.jar`, un'immagine |
| `«manifest»` | L'artefatto realizza un componente concreto |
| Percorso di comunicazione | Etichettato con protocollo applicativo **e** mezzo fisico |

![Diagramma di deployment UML](../../../../assets/architettura-del-software/deployment-uml.webp)

*Slide 9. Un container in esecuzione è un nodo, la sua immagine è un artefatto.*

## I Protocolli

Prima lo stile (concrete), poi il protocollo applicativo, infine il mezzo fisico:

| Stile | Protocollo applicativo | Mezzo tipico |
| --- | --- | --- |
| Sincrono, chiamata | HTTPS/REST, gRPC | LAN, fibra, VPN |
| Asincrono, messaggio | AMQP, Kafka (con un broker) | LAN o Internet |
| Asincrono, dispositivo | MQTT, HTTPS | Wi-Fi, 4G/5G |
| Pull da datastore | JDBC/SQL | LAN del data center |

Due componenti che si chiamano in modo sincrono ogni millisecondo vanno sullo **stesso nodo**: la latenza di rete supererebbe il periodo.

## I Costi

Si stima il **TCO**, su più anni: hardware e infrastruttura, software, rete, **persone**.

- **On-premise**, CapEx: investimento iniziale, costo prevedibile, capacità fissa.
- **Cloud**, OpEx: si paga a consumo, segue il carico ma va controllato. I costi delle persone non spariscono, cambiano le competenze.

## Quattro Deployment

Stessi componenti concreti, conseguenze diverse.

### Goods-Driven

![Deployment goods-driven](../../../../assets/architettura-del-software/deployment-goods.webp)

Server farm di nodi identici, dispatcher (load balancer) davanti, storage condiviso.

- **Pro**: alta scalabilità, amministrazione semplice, perfetto per il cloud.
- **Contro**: storage collo di bottiglia, dispatcher e rete single point of failure, senza Internet il negozio non aggiorna nulla.

### Abstraction-Driven

![Deployment abstraction-driven](../../../../assets/architettura-del-software/deployment-abstraction.webp)

Un nodo per livello. Il PosNode manda ogni Sold a tutti e tre i livelli: 150 messaggi/s, ed è un single point of failure.

### Variante: Solo Livelli Confinanti

Ogni livello legge in pull da quello sotto, a lotti (1 min, 20 min, un giorno). La banda non è più critica, ma il centro vede dati vecchi fino a un giorno: va bene per pianificare gli acquisti, non per decisioni in tempo reale.

### Abstraction-Location-Driven

![Deployment abstraction-location-driven](../../../../assets/architettura-del-software/deployment-location.webp)

Un nodo **per negozio** e un nodo centrale.

- **Pro**: se cade la rete il negozio continua, poca banda, tecnologie diverse tra periferia e centro (oggi: edge computing).
- **Contro**: 11 nodi da amministrare, lotti in ritardo o fuori ordine.

### Confronto

| Criterio | Goods-driven | Abstraction | Variante | Location-driven |
| --- | --- | --- | --- | --- |
| Scalabilità | Alta | Bassa | Bassa | Per negozio |
| Banda tra nodi | Ogni Sold | Ogni Sold × 3 | Lotti | Lotti, solo verso il centro |
| Autonomia del negozio | Nessuna | Nessuna | Nessuna | **Alta** |
| Amministrazione | Semplice | Media | Media | Complessa |
| Punto critico | Storage e dispatcher | PosNode e rete | Dati vecchi | Gestione della flotta |

Quale scegliere dipende dal contesto: 500 piccoli negozi con rete instabile → location-driven. Un ipermercato con data center interno → variante. Un servizio per molte catene con carico variabile → goods-driven nel cloud.

## I Conti da Fare

**Black Friday**, carico × 10, un nodo regge 200 Sold/s, 1 KB per chiamata:

- picco: 50 × 10 = 500 Sold/s;
- nodi: 500 / 200 = 2,5 → 3, **più uno di riserva (N+1)** = 4;
- banda per negozio: 50 Sold/s × 1 KB = 50 KB/s ≈ 0,4 Mbit/s, non critica;
- restano single point of failure dispatcher, storage e collegamento del negozio.

**Lotti e aggregazione**, 200 byte per Sold:

- 1,8 milioni di Sold al giorno × 200 B = 360 MB;
- aggregando per prodotto e negozio: 10.000 righe ≈ **2 MB**.

Prima i numeri, poi il numero di nodi, senza dimenticare la ridondanza.

## Che Cosa Consegnare

Diagramma di deployment UML, **motivazioni rispetto ai requisiti di qualità**, stime di banda, carico e costi.

## Domande di Verifica

<details>
<summary>Nella variante lo ShopNode si ferma per un'ora. Che cosa succede?</summary>

Lo Shelf continua a lavorare. Il suo buffer accumula 50 × 3.600 = 180.000 Sold, recuperati alla ripresa.
</details>

<details>
<summary>La catena apre 20 nuovi negozi. Quali soluzioni crescono solo aggiungendo nodi?</summary>

**Goods-driven** (farm più grande) e **location-driven** (un nodo per negozio).
</details>
