---
title: Metodo e Quattro Viste
description: Le quattro viste del metodo (problem, logical, concrete, deployment), che cosa produce ciascuna e il caso di studio dei supermercati.
sidebar:
  order: 1
---

:::tip[Questa è la parte che serve per il progetto]
Le cinque pagine di pratica corrispondono ai punti 1-4 della [consegna](../../progetto/). La teoria serve soprattutto per il punto 5, cioè tattiche e pattern per gli attributi di qualità.
:::

## Perché Più Viste

Un solo diagramma non basta, perché ogni stakeholder fa domande diverse: il committente quanto costa, l'utente se è veloce, lo sviluppatore com'è organizzato il codice, chi gestisce il sistema dove gira. La soluzione è un insieme di **viste separate ma correlate**, come le tavole di un edificio (muri, idraulica, impianto elettrico).

Ogni vista è parziale per costruzione. **Tenerle coerenti è compito dell'architetto**: il tubo dell'acqua non può attraversare una trave portante.

## Le Quattro Viste

| | Problem | Logical | Concrete | Deployment |
| --- | --- | --- | --- | --- |
| **Domanda** | Che cosa deve fare il sistema? Com'è il dominio? | Come raggruppo le attività? | Come interagiscono i componenti? Come sono fatti dentro? | Dove gira ogni componente, e a che costo? |
| **Produce** | Attori, informazioni, attività, flussi, frequenze, delay | Tipi di componente, molteplicità, footprint | Stili di interazione, design interno | Nodi, allocazione, protocolli, costi |
| **Diagrammi** | Casi d'uso, classi, attività | Attività divise in componenti, radar | Classi con stereotipi, sequenza | Deployment UML |
| **Tecnologia?** | **No** | **No** | Thread, buffer, istanze | Sì |

Il processo è **iterativo**: una stima di banda può cambiare l'allocazione, e a volte anche la concrete o la logical architecture.

### In Quale Vista Sta una Decisione?

Esempio delle lezioni: centraline urbane che misurano la qualità dell'aria.

| Decisione | Vista | Perché |
| --- | --- | --- |
| Le allerte arrivano ai cittadini entro 5 minuti | Problem | Requisito di qualità |
| L'aggregazione è separata dalla gestione delle allerte | Logical | Suddivisione in componenti |
| Confronto: elaborare in centralina o in centrale? | Logical | Confronto tra opzioni |
| Le centraline pubblicano senza sapere chi riceve | Concrete | Stile di interazione |
| Il portale chiede i dati e attende la risposta | Concrete | Interazione sincrona |
| Due repliche su due zone cloud | Deployment | Collocazione |

I requisiti di qualità invece **attraversano tutte le viste**.

## Il Caso di Studio

Tutte le lezioni usano una **catena di supermercati**: una sede centrale con il suo magazzino e più negozi, ognuno con magazzino locale, scaffali e casse (POS). L'obiettivo è evitare che gli scaffali si svuotino.

Il sistema **informa e avvisa**, le azioni fisiche restano alle persone:

- avvisa l'**addetto** del negozio di riempire lo scaffale;
- avvisa il **responsabile del negozio** delle esigenze quotidiane di rifornimento;
- avvisa la **sede centrale** di pianificare gli acquisti.

### Le Assunzioni

| Assunzione | Valore |
| --- | --- |
| Negozi | 10 |
| POS per negozio | 10 |
| Prodotti diversi | 1.000 |
| Vendite per POS | 1 ogni 2 s |
| Prodotti per scaffale | 1 |
| Autonomia di uno scaffale | 5 h |
| Rifornimento dei magazzini locali | 1 al giorno |
| Autonomia delle scorte locali | 5 giorni |
| Picco delle richieste | 30 min dopo la chiusura |
| Orizzonte degli acquisti | 1 settimana, circa 50 h lavorative |

Le assunzioni **vanno scritte**: se cambiano, cambiano tutte le stime.

## Strumenti

Tutti gratuiti per uso didattico: **Visual Paradigm Community** (UML completo), **draw.io** (disegno libero), **PlantUML** e **Mermaid** (diagrammi come codice, versionabili con Git). Lo strumento conta meno del modello: se ne sceglie uno e si usa una notazione coerente, con la **legenda**.
