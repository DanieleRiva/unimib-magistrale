---
title: Sintesi con ADD
description: Attribute-Driven Design 3.0, driver, sette passi, round e iterazioni, design concept, ADR, backlog e Kanban.
sidebar:
  order: 10
---

## Dai Driver alle Strutture

Progettare un'architettura significa prendere decisioni che collegano il **problema** (i driver) alla **soluzione** (le strutture), usando le tecnologie e le competenze disponibili. Un metodo serve a renderlo ripetibile e insegnabile, non affidato al "guru".

```
Driver architetturali  →  Design concept  →  Strutture
(scopo, funzioni,         (reference          (moduli, C&C,
 qualità, vincoli,         architecture,       allocazione)
 concern)                  pattern, tattiche,
                           componenti)
```

### I Driver

| Driver | Che cosa è | MensaApp |
| --- | --- | --- |
| **Design purpose** | Perché si progetta: una stima, un prodotto, un incremento? | Prima release in 6 mesi, poi evoluzione |
| **Primary functionality** | Funzioni che sostengono direttamente gli obiettivi di business | Ordinare e pagare, pubblicare il menu, vista della cucina |
| **Quality attribute scenario** | Qualità misurabili, a sei parti | QA-1: 95% degli ordini al picco entro 2 s |
| **Constraint** | Decisioni già prese da altri | Java 21, cloud di ateneo, SSO, PagoPA |
| **Architectural concern** | Decisioni che servono a ogni sistema, anche se nessuno le chiede | Validazione degli input, errori e log, comunicazioni, deployment, backup, organizzazione del codice |

Conta anche il **tipo di sistema**:

- **greenfield in un dominio nuovo**: poche soluzioni di riferimento, più prototipi;
- **greenfield in un dominio maturo**: reference architecture e framework già pronti (è il caso di MensaApp);
- **brownfield**: l'architettura esistente è essa stessa un driver.

## ADD 3.0

**Attribute-Driven Design** nasce al SEI intorno al 2000. La versione 2.0 è del 2006, la 3.0 di Cervantes e Kazman del 2016. È guidato dagli attributi di qualità, iterativo e dettagliato.

| Passo | Che cosa si fa |
| --- | --- |
| **1. Review inputs** | I driver ci sono e sono corretti? Se manca qualcosa si fanno assunzioni, **per iscritto** |
| **2. Establish iteration goal** | Si scelgono i driver dell'iterazione |
| **3. Choose elements to refine** | Greenfield: prima l'intero sistema. Poi, elementi delle iterazioni precedenti |
| **4. Choose design concepts** | Pattern, tattiche e framework che soddisfano i driver. È il passo **più difficile** |
| **5. Instantiate elements** | Si creano gli elementi, si assegnano responsabilità, si definiscono interfacce |
| **6. Sketch views, record decisions** | Schizzi delle viste e motivazioni. Va bene anche la foto della lavagna |
| **7. Analyze and review** | L'obiettivo è raggiunto? Ci sono rischi nuovi? Meglio farlo guardare a qualcun altro |

### Round e Iterazioni

- Un **round** comprende i passi 1-7 e serve uno scopo di progetto (per esempio la prima release).
- Un'**iterazione** comprende i passi 2-7 e affronta un piccolo gruppo di driver, i **1-3 più rischiosi** del momento. Non un ASR alla volta.

L'obiettivo si scrive così: *"in questa iterazione progetto la parte X per soddisfare i driver Y"*.

| Iterazione | Obiettivo | Driver |
| --- | --- | --- |
| 1 | Struttura generale | Funzioni principali, vincoli |
| 2 | Strutture per ordini e pagamenti | Funzioni principali |
| 3 | Reggere il picco del pranzo | QA-1 (prestazioni) |
| 4 | Pagamenti anche con PagoPA lento | QA-2 (disponibilità) |

### Quando Fermarsi

"**Let risk be your guide**": ci si ferma quando il rischio residuo è accettabile per lo scopo, non quando il progetto è perfetto. Si continua se restano ASR scoperti, compromessi irrisolti o tecnologie da verificare con un prototipo.

| Approccio | Significato |
| --- | --- |
| NDUF | *No Design Up Front*: l'architettura emerge, spesso per caso |
| **EDUF** | *Enough Design Up Front*: si progetta finché il rischio è accettabile. È quello di ADD |
| BDUF | *Big Design Up Front*: progetto completo prima di ogni riga di codice |

## Passo 4: i Design Concept

Dal più astratto al più concreto:

| Categoria | MensaApp |
| --- | --- |
| Reference architecture | Web application con client mobile |
| Pattern architetturali e di design | Layer, publish-subscribe con coda di messaggi |
| Tattiche | Concorrenza, cache del menu, timeout e retry |
| Componenti esterni | Spring Boot, RabbitMQ, Resilience4j |

Nei domini maturi si parte dalle reference architecture e, andando avanti, si scende verso tattiche e componenti.

**Trovarli**: cataloghi, propria esperienza, esperienza altrui. Attenzione, perché non c'è una definizione canonica: il pattern "broker" cambia da una fonte all'altra.

**Sceglierli**: tabella di pro e contro, filtro dei vincoli, coerenza con le decisioni precedenti.

| Alternativa per QA-1 | Soddisfa QA-1? | Costo | Complessità | Vincoli |
| --- | --- | --- | --- | --- |
| A. Sincrono con scaling orizzontale | Solo con molte repliche | Alto al picco | Bassa | OK |
| **B. Coda e pool di worker** | Sì, la coda assorbe il picco | Medio | Media | OK |
| C. Prenotazione a fasce orarie | In parte | Basso | Bassa | OK, ma cambia il business |

L'ordine giusto è **prima i driver, poi i vincoli**: un design concept è buono solo rispetto a loro, non perché è di moda.

**Prototipi**: quando una tecnologia è nuova, rischiosa o poco documentata, si costruisce un prototipo usa e getta. Si provano le incognite più rischiose, poi il codice si butta.

## Passo 5: Produrre le Strutture

Un pattern non dice quanti layer servono, quali relazioni sono permesse e quali responsabilità vanno dove. **Istanziarlo** significa deciderlo.

| Elemento | Responsabilità | Proprietà |
| --- | --- | --- |
| OrderController | Riceve, valida e restituisce una ricevuta | Stateless, 2..N repliche |
| OrderQueue | Accumula gli ordini durante il picco | Persistente, ordinata per mensa |
| KitchenWorker | Crea i ticket della cucina | N consumatori, configurabile |
| PaymentAdapter | Parla con PagoPA | Timeout 3 s, 2 retry, circuit breaker |

Le **proprietà** contano quanto le responsabilità: è lo *stateless* che permette 2..N repliche. L'obiettivo è **alta coesione** dentro gli elementi e **basso accoppiamento** tra loro.

Per ogni relazione si decide: chi parla con chi, sincrono o asincrono, quale protocollo, chi inizia, quanti dati e a che velocità.

```java
// Porta verso PagoPA: chi la usa non vede mai il fornitore
public interface PaymentGateway {
    PaymentResult pay(StudentId who, Money amount)
        throws PaymentUnavailableException;
}
```

## Passo 6: Documentare Mentre Si Progetta

Bastano uno **schizzo con la legenda** e una **tabella delle responsabilità**. Il diagramma però mostra il risultato, non le ragioni. Per quelle si usa un **Architecture Decision Record**:

| Campo | ADR-007: elaborare gli ordini in modo asincrono |
| --- | --- |
| Status | Accepted |
| Context | QA-1, Java 21, cloud di ateneo |
| Decision | OrderController mette gli ordini in una coda RabbitMQ persistente, un pool di KitchenWorker li consuma |
| Alternatives | Sincrono con scaling (costoso al picco), fasce orarie (cambia il business) |
| Consequences | + assorbe i picchi, + cucina disaccoppiata, − stato aggiornato in ritardo, − un componente in più da gestire |

Gli ADR stanno nel repository, accanto al codice (`docs/adr/`).

## Passo 7: Abbiamo Progettato Abbastanza?

- **Architectural backlog**: elenco delle cose da fare. All'inizio contiene i driver, poi si aggiungono prototipi, asset da esplorare e problemi trovati nelle revisioni.
- **Kanban board** a tre colonne: *not yet addressed*, *partially addressed*, *completely addressed*. Servono criteri chiari per spostare una carta (per esempio "analizzato o prototipato, e requisito soddisfatto").

Il round finisce quando la maggior parte delle carte ad alta priorità è nell'ultima colonna.

## Domande di Verifica

<details>
<summary>Itero o mi fermo? (1) ASR critici coperti, rischi bassi, tre settimane ancora disponibili. (2) Il load test dà 95% in 3,5 s, l'obiettivo è 2 s. (3) Nessuno sa se il cloud di ateneo regge il broker.</summary>

1. **Mi fermo**: il rischio è accettabile, non serve usare tutto il tempo. Si inizia a implementare o si apre un nuovo round.
2. **Itero**: QA-1 non è soddisfatto.
3. **Itero**: tecnologia incerta, serve un prototipo.
</details>

<details>
<summary>Ogni ordine confermato deve arrivare al display della cucina, anche se il servizio degli ordini si riavvia. Vincoli: cloud di ateneo e open source. REST sincrona, broker con coda persistente, servizio eventi di un cloud pubblico, o polling del database ogni 5 s?</summary>

Il **broker**: persistente, disaccoppiato, assorbe il picco. La REST perde ordini se il display è fermo. Il servizio proprietario viola i vincoli. Il polling funziona, ma accoppia tramite il database e lo carica proprio al picco.
</details>

<details>
<summary>Quale principio viola una classe OrderManager con placeOrder, chargeWithPagoPA, renderMenuHtml, sendEmailReceipt e backupDatabase?</summary>

L'**alta coesione** (single responsibility): ha cinque motivi per cambiare. Resta `placeOrder`. Le altre vanno in PaymentAdapter, presentazione, NotificationService e operations.
</details>
