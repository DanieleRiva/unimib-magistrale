---
title: Strutture, Viste e Viewpoint
description: Strutture dei moduli, component-and-connector e di allocazione, differenza tra struttura, vista e viewpoint.
sidebar:
  order: 2
---

## Tre Concetti da Non Confondere

| | Che cos'è | Analogia |
| --- | --- | --- |
| **Struttura** | Elementi e relazioni che **esistono** nel sistema, anche se non disegnati | Il territorio |
| **Vista** | **Rappresentazione** di una o più strutture, per uno scopo e un pubblico | La mappa della metro di Milano |
| **Viewpoint** | **Regole** per costruire e leggere un tipo di vista | Le convenzioni di tutte le mappe di metro |

Un viewpoint contiene: nome e scopo, stakeholder e concern, notazione, regole di coerenza e criteri per valutare la vista. È riutilizzabile su qualsiasi sistema.

Una **descrizione architetturale** è un insieme coerente di viste, più le informazioni di supporto: ambito, vincoli, principi, scelte scartate e **motivazioni**. Il codice risponde in parte al *come*, quasi mai al *perché*.

## Le Tre Categorie di Strutture

| | **Moduli** | **Component-and-Connector** | **Allocazione** |
| --- | --- | --- | --- |
| **Domanda** | Com'è organizzato il codice? | Come funziona in esecuzione? | Dove sta il software, e di chi è? |
| **Elementi** | Package, layer, classi | Processi, servizi, connettori | Software e ambiente |
| **Relazioni** | parte di, usa, dipende da | attacco tra componente e connettore | allocato a, salvato in, gestito da |
| **Qualità** | Modificabilità, testabilità | Prestazioni, disponibilità | Prestazioni, sicurezza, organizzazione |

### Strutture Principali

| Categoria | Struttura | A che cosa serve |
| --- | --- | --- |
| Moduli | **Decomposizione** | Responsabilità, piano di lavoro |
| | **Uses** | Sottoinsiemi funzionanti, sviluppo incrementale |
| | **Layer** | Portabilità: chi *può* usare chi |
| | **Classi**, **modello dei dati** | Riuso, coerenza dei dati |
| C&C | **Servizi** | Interoperabilità, disponibilità |
| | **Concorrenza** | Contesa delle risorse, parallelismo |
| Allocazione | **Deployment** | Prestazioni, disponibilità, sicurezza |
| | **Implementazione** | File e repository |
| | **Assegnazione del lavoro** | Team e competenze |

I **connettori** non sono semplici frecce: richiesta/risposta, coda, publish-subscribe, dati condivisi e stream hanno conseguenze diverse. Sceglierne uno è una decisione architetturale.

Un modulo può corrispondere a un componente, a una parte di esso, o a più componenti: un solo modulo *Client* può avere dieci istanze in esecuzione.

### Esempi

| Frase | Categoria |
| --- | --- |
| Il package Orders non deve importare classi da Kitchen | Moduli |
| Il servizio ordini pubblica un evento sul broker | C&C |
| I pagamenti girano in un cluster separato | Allocazione, deployment |
| Solo il team Pagamenti può modificare quel codice | Allocazione, assegnazione del lavoro |
| Il servizio ordini ha da 2 a 6 repliche | C&C **e** allocazione |

## Tenere Coerenti le Viste

- **Coerenza**: gli elementi condivisi hanno la stessa definizione ovunque.
- **Completezza**: ogni concern importante è coperto da una vista.
- **Tracciabilità**: viste collegate alle decisioni.

Aiutano generare più viste da un unico modello, tabelle di corrispondenza e una revisione a ogni rilascio.

:::note[E le quattro viste della pratica?]
Problem, logical, concrete e deployment sono **le viste del metodo** del corso. Concrete assomiglia alle strutture C&C, deployment a quelle di allocazione. La problem architecture descrive il **dominio**, prima di qualunque soluzione.
:::

## Domande di Verifica

<details>
<summary>Che differenza c'è tra vista e viewpoint?</summary>

La vista descrive **un** sistema. Il viewpoint è il modello che dice come costruire quel tipo di vista per **qualsiasi** sistema.
</details>

<details>
<summary>Che differenza c'è tra la struttura "uses" e i layer?</summary>

La uses dice quali moduli **hanno bisogno** di altri per funzionare correttamente. I layer dicono quali moduli **hanno il permesso** di usarne altri.
</details>
