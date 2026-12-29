---
title: Debito Architetturale
description: Debito tecnico e architetturale, smell e refactoring, DSM, hotspot, anti-pattern, business case e test architetturali in CI.
sidebar:
  order: 13
---

## Debito Tecnico e Architetturale

La metafora del **debito tecnico** è di Ward Cunningham (1992). La definizione condivisa, del 2016 (Dagstuhl), parla di costrutti di progettazione o implementazione comodi nel breve termine, che però rendono i cambiamenti futuri **più costosi o impossibili**.

- **Principal** (capitale): quanto costa togliere la scorciatoia adesso.
- **Interest** (interessi): lo sforzo in più su ogni modifica, finché non la si toglie.

Il **debito architetturale** nasce da decisioni architetturali:

| Causa | Sintomo | Effetto |
| --- | --- | --- |
| Decisioni sbagliate o mai riviste, fretta, pezze veloci | **Architectural smell** | Più bug, più churn, release più lente |

È più difficile da trovare del debito nel codice, perché **sta nelle relazioni tra i file**, non dentro un singolo file. I linter e la complessità ciclomatica guardano un file alla volta e non lo vedono.

### Non Tutto il Debito È Cattivo

Quadrante di Martin Fowler:

| | Reckless | Prudent |
| --- | --- | --- |
| **Deliberate** | "Non c'è tempo per progettare" | "Usciamo ora e gestiamo le conseguenze": pilota sincrono, coda pianificata in un ADR |
| **Inadvertent** | "Che cos'è il layering?" | "Ora sappiamo come andava fatto" |

Il debito prudente e deliberato è un compromesso legittimo, **se è registrato e ripagato**.

### Tre Forme Comuni

| Forma | Smell | Refactoring |
| --- | --- | --- |
| **Dipendenze inutili** | Librerie mai usate ma distribuite, con le loro vulnerabilità | Toglierle, attenzione a reflection e caricamento dinamico |
| **Violazioni dei layer** | *Back call*: un layer basso chiama quello alto | Callback, eventi, interfacce |
| **Dipendenze cicliche** | Package che si usano a vicenda, anche indirettamente | Togliere o invertire una dipendenza, estrarre un package |

Un ciclo si rompe con la **dependency inversion**. Prima `order` usa `payment` per addebitare, e `payment` usa `order` per annullare dopo un rimborso. Dopo, `payment` pubblica un'interfaccia che `order` implementa:

```java
package it.unimib.mensaapp.payment;

public interface RefundListener {          // appartiene a payment
    void refunded(String orderId);
}
```

```java
package it.unimib.mensaapp.order;

import it.unimib.mensaapp.payment.*;       // l'unica direzione

public class OrderService implements RefundListener {
    @Override
    public void refunded(String orderId) { cancel(orderId); }
}
```

In alternativa si pubblica un evento `PaymentRefunded` sul broker.

## Trovare il Debito

Bastano dati che il progetto ha già:

| Fonte | Che cosa dice |
| --- | --- |
| **Codice sorgente** | Dipendenze strutturali: chi dipende da chi |
| **Storia delle revisioni** (`git log`) | Co-evoluzione: quali file cambiano insieme |
| **Issue tracker** | Perché: bug o nuova funzione? |

Le collega l'id della issue nel messaggio di commit (`MENSA-142 fix double charge`). La struttura dice che cosa **potrebbe** andare storto, la storia dice che cosa **costa davvero**.

Il processo ha tre passi: 1. elementi connessi, in una DSM, 2. **hotspot**, 3. analisi del ritorno.

### Design Structure Matrix (DSM)

I file stanno sulle righe e, nello stesso ordine, sulle colonne. La cella (riga, colonna) dice che **il file della riga dipende da quello della colonna** (`dp` depends, `ih` inherits, `im` implements). Il numero dice quante volte sono cambiati insieme.

| | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | --- | --- | --- | --- | --- |
| **1 Order** | (1) | | | | | |
| **2 OrderQueue** | dp,3 | (2) | | | **dp,6** | |
| **3 MenuService** | | | (3) | **,9** | | |
| **4 PriceRules** | | | ,9 | (4) | | |
| **5 KitchenWorker** | dp,2 | dp,6 | | | (5) | |
| **6 OrderController** | dp,4 | dp,5 | dp,1 | | | (6) |

Una DSM sana è **sparsa** (basso accoppiamento) e **triangolare inferiore** (nessuna dipendenza verso l'alto, quindi nessun ciclo). Qui si vedono due problemi:

- (2,5) sta sopra la diagonale: OrderQueue e KitchenWorker formano un **ciclo**;
- MenuService e PriceRules cambiano insieme 9 volte **senza alcuna dipendenza**: accoppiamento nascosto.

:::note[Apache Camel]
La DSM strutturale di Camel (32 file) è quasi perfetta. Aggiungendo i co-change diventa densa in tutte le direzioni, e gli architetti confermano che quasi ogni modifica è costosa. La storia mostra l'accoppiamento che la struttura nasconde.
:::

### Hotspot

Un **hotspot** è un gruppo di file la cui struttura causa lavoro sproporzionato. Servono **due** condizioni: un anti-pattern **e** un costo misurato (bug, modifiche, churn, cioè righe aggiunte, modificate e tolte). Un ciclo che nessuno tocca oggi non costa niente. Un file molto modificato ma senza difetti è solo indaffarato.

| Anti-pattern | Forma | Refactoring |
| --- | --- | --- |
| **Unstable interface** | File con molti dipendenti che cambia spesso, trascinandoli | Stabilizzarla: dividerla o metterla dietro un'astrazione |
| **Modularity violation** | File indipendenti che cambiano insieme | Estrarre il concern comune in un modulo |
| **Unhealthy inheritance** | Il padre dipende dal figlio, o un client usa entrambi | Spostare funzionalità dal figlio al padre |
| **Clique** (cyclic dependency) | Ogni file raggiunge tutti gli altri | Togliere o invertire una dipendenza |
| **Package cycle** | Package che formano un ciclo | Come sopra |
| **Crossing** | File con fan-in e fan-out alti, che cambia con loro | Dividere per responsabilità |

Il **peso** di un anti-pattern è la somma delle metriche sui suoi file:

| Hotspot | Bug fix | Modifiche | Churn (LOC) |
| --- | --- | --- | --- |
| A. Modularity violation: MenuService + PriceRules | 25 | 78 | 4.700 |
| C. Crossing: NotificationHub | 9 | 45 | 1.900 |
| B. Clique: OrderQueue + KitchenWorker | 10 | 22 | 1.200 |

L'ordine è A, C, B. Si ripaga prima il debito **che costa più interessi**, non quello più brutto.

## Il Business Case

"Mi servono tre mesi per il refactoring e niente nuove funzioni" riceve un no. "Questi tre hotspot causano la maggior parte dei bug, e sistemarli si ripaga in pochi mesi" apre una discussione.

Caso reale **SS1** (SoftServe): 797 file, 6 sviluppatori, 2 anni di storia. 291 file, cioè il 37%, erano associati all'**89% dei difetti**.

| Voce | Conto | Valore |
| --- | --- | --- |
| Costo del refactoring | Stima dell'architetto | 14 mesi-persona |
| Bug fix attesi dopo | 291 × 0,33 (media del progetto) | ≈ 96/anno, da 237,8 |
| Bug evitati | 237,8 − 96 | ≈ 142/anno, circa −60% |
| Risparmio | Churn evitato × produttività | 41,35 mesi-persona/anno |
| Rientro | 14 / (41,35 / 12) | **≈ 4,1 mesi** |
| Ritorno il primo anno | 41,35 / 14 | ≈ 3× |

L'ipotesi chiave è che i file rifatti si comportino come i file medi: sono stime.

## Automazione

- Strumenti: DV8 (DSM e costi), Arcan e Designite (smell), CodeScene (hotspot da git), Sonargraph e SonarQube (regole e cicli).
- I co-change si ricavano da `git log --since=2.years --name-only`, scartando i commit enormi (rinomine, riformattazioni).
- Il debito **nuovo** si blocca in CI con ArchUnit:

```java
@AnalyzeClasses(packages = "it.unimib.mensaapp")
class ArchitectureTest {
    @ArchTest
    static final ArchRule noCycles =
        slices().matching("it.unimib.mensaapp.(*)..").should().beFreeOfCycles();
}
```

In sintesi: l'analisi completa si fa periodicamente, il blocco dei cicli nuovi a ogni commit.

## Domande di Verifica

<details>
<summary>Vero o falso? (1) La complessità ciclomatica per file basta a trovare il debito architetturale. (2) Due file che non si importano non possono essere accoppiati. (3) Un ciclo che nessuno modifica ha bassa priorità.</summary>

**Falso** (il debito sta nelle relazioni), **falso** (il co-change rivela accoppiamento nascosto), **vero** (oggi paga pochi interessi).
</details>

<details>
<summary>Un file usato da 25 classi, che ne usa altre 30 e cambia insieme alla maggior parte. Quale anti-pattern è?</summary>

**Crossing**. Se fosse solo usato da molti e cambiasse spesso sarebbe una *unstable interface*.
</details>
