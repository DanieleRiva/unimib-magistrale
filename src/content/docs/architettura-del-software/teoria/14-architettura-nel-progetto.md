---
title: L'Architettura nel Progetto
description: Architetto e project manager, architettura incrementale, architettura e Agile, sviluppo distribuito e legge di Conway.
sidebar:
  order: 14
---

## Architetto e Project Manager

Sono due ruoli **distinti ma interdipendenti**. Il project manager cura la consegna (budget, tempi, persone), l'architetto la direzione tecnica (progetto, qualità, rischi tecnici). Si incontrano su stime, struttura dei team, rischi, piano delle release e impatto dei cambiamenti.

La decomposizione in moduli diventa la base del piano di lavoro:

| Modulo | Team | Sforzo (mesi-persona) | Rischio |
| --- | --- | --- | --- |
| ui | Milano | 4 | Basso |
| menu | Milano | 3 | Basso |
| order | Lisbona | 5 | Medio |
| kitchen | Lisbona | 3 | Basso |
| payment | Bangalore | 6 | **Alto** |
| notification | Bangalore | 2 | Basso |

Il PM ricava 23 mesi-persona, tre team e una lista di rischi. L'architetto consiglia di iniziare presto da `payment` e di nascondere PagoPA dietro un adapter, perché il rischio maggiore è fuori dal loro controllo.

Rispetto alle aree del **PMBOK** (integrazione, ambito, tempi, costi, qualità, risorse, comunicazioni, rischi, approvvigionamenti, stakeholder), il PM è responsabile dell'area e l'architetto fornisce la sostanza tecnica: dipendenze, stime, competenze richieste, valutazione delle tecnologie.

## Architettura Incrementale

Rilasciare l'architettura significa **rilasciare documentazione**, un incremento alla volta. Ogni incremento convalida le assunzioni prima che diventino costose.

| Vista da rilasciare per prima | Domanda del progetto |
| --- | --- |
| Module decomposition | Chi fa che cosa? |
| Module uses | In che ordine? |
| C&C preliminare | Come funziona? |
| Deployment di alto livello | Dove gira? |

La **uses structure** dice che cosa deve esistere prima di che cosa. Se una dipendenza non è pronta, si rilascia **prima l'interfaccia**, con un'implementazione finta:

```java
// Incremento 2: il contratto è fissato, l'implementazione è finta
public interface PaymentGateway {
    Receipt charge(StudentId who, Money amount);
}

public class FakePaymentGateway implements PaymentGateway {
    @Override
    public Receipt charge(StudentId who, Money amount) {
        return Receipt.approved(who, amount);
    }
}
// Incremento 3: arriva PagoPaGateway, OrderService non cambia
```

I **rischi architetturali si affrontano subito**. Con l'approccio *risk-first* si prova il picco delle 12:00 nel primo incremento. Con il *feature-first* si fanno prima le schermate facili e il problema si scopre il giorno del lancio.

## Architettura e Agile

La domanda chiave è: **quanta progettazione iniziale?**

| Fattore | Progettazione iniziale |
| --- | --- |
| Requisiti funzionali complessi, qualità esigenti | Di più |
| Progetto grande, molti team, team distribuiti | Di più |
| Normative e certificazioni | Di più |
| Requisiti volatili | **Di meno**: si decide dopo |

| Approccio | Come | Limite |
| --- | --- | --- |
| BDUF | Tutto all'inizio | Fragile quando cambiano i requisiti |
| Emergent | Nessun progetto esplicito, "emerge" | Va bene solo per sistemi piccoli |
| **Iteration 0** | Qualche iterazione di ADD, poi progetto continuo | È quello **consigliato** |

Le decisioni che possono attendere si rimandano al **last responsible moment**: quando c'è abbastanza informazione, ma prima che il ritardo crei costi inaccettabili.

Le qualità non si aggiungono allo sprint 20: l'autenticazione forte richiesta a fine progetto può costringere a rifare l'architettura.

### I 12 Principi Visti da un Architetto

Il giudizio è **6 "assolutamente", 4 "sì, ma", 2 "no"**. I due no sono:

- n. 6, "la conversazione faccia a faccia è il modo migliore": per sistemi non banali no, le persone dimenticano e i team cambiano;
- n. 11, "le migliori architetture emergono da team auto-organizzati": no, sono progettate consapevolmente da architetti capaci.

Un "sì, ma" tipico è il n. 7, "il software funzionante è la **principale** misura del progresso": principale non significa unica.

### Agile su Larga Scala

In **SAFe** 5-12 team formano un *Agile Release Train* e pianificano insieme (PI Planning) ogni 8-12 settimane. L'architettura entra nel backlog come **enabler**, il System Architect guida tutti i team, e l'**architectural runway** è ciò che è già pronto per le prossime funzioni. Alternative: LeSS, Scrum@Scale, Disciplined Agile.

Pratiche comuni oggi: ADR, fitness function in CI, enabler nel backlog, architetto **dentro** il team.

## Sviluppo Distribuito

| Vantaggi | Sfide |
| --- | --- |
| Costi, competenze specializzate, conoscenza dei mercati locali | Distanza geografica, temporale, organizzativa, culturale e linguistica |

Il concetto centrale è il **coordinamento**. Se il modulo A usa un'interfaccia di B e B la cambia, i due team devono accordarsi su chi cambia che cosa, quando e come convivono le due versioni. La strategia è **additive, deprecated, removed**:

```java
public interface MenuService {
    List<Dish> todaysDishes(CanteenId canteen);          // v2

    @Deprecated(since = "2.0", forRemoval = true)        // v1, ancora per un po'
    default List<Dish> todaysDishes() {
        return todaysDishes(CanteenId.MAIN);
    }
}
```

Il team consumatore scrive un **consumer contract test**, che gira nella pipeline del team fornitore: una modifica incompatibile rompe la build di chi l'ha fatta.

Tre attenzioni nel progetto:

1. a ogni team un insieme **coeso** di moduli che può cambiare da solo;
2. minimizzare le dipendenze tra team, e far passare le altre da interfacce stabili;
3. investire nella documentazione, perché la comunicazione informale è poca.

### Legge di Conway

> Le organizzazioni che progettano sistemi producono progetti che copiano la loro struttura di comunicazione (M. Conway, 1968).

Team per layer tecnico (UI, backend, database) → ogni funzione attraversa tutti i team. Team per **capacità di business** (menu, ordini, pagamenti) → poche dipendenze. Struttura dei team e architettura si scelgono insieme.

## Domande di Verifica

<details>
<summary>Architetto, PM o entrambi? (1) Negoziare il budget. (2) Mettere i pagamenti in un modulo separato. (3) Stimare lo sforzo dei pagamenti. (4) Gestire il rischio "ambiente di test di PagoPA non disponibile fino a maggio".</summary>

1. PM. 2. Architetto. 3. Entrambi: l'architetto la fornisce, il PM ci pianifica. 4. Entrambi: l'architetto lo trova e lo quantifica, il PM lo segue.
</details>

<details>
<summary>Con l'iteration 0 si fa tutto il progetto all'inizio e poi basta?</summary>

No. Fissa la struttura e i driver critici, poi la progettazione continua a ogni iterazione.
</details>
