---
title: Il Processo Architetturale
description: Attività del processo, ASR, modello di Hofmeister (analisi, sintesi, valutazione), rischi, sensitivity e trade-off point.
sidebar:
  order: 8
---

## Definire un'Architettura È un Processo

Definire un'architettura significa svolgere un **insieme di attività lungo tutto il ciclo di vita**, non fare un disegno. La progettazione è l'attività centrale, ma da sola non basta.

| Attività | Che cosa fa |
| --- | --- |
| **Analisi** | Raccoglie requisiti e vincoli, stabilisce le priorità tra le qualità |
| **Progettazione** (sintesi) | Definisce la struttura e fa i compromessi tra le alternative |
| **Valutazione** | Controlla l'architettura rispetto agli ASR con revisioni, prototipi, simulazioni |
| **Documentazione** | Registra decisioni, motivazioni, viste e diagrammi, come riferimento per tutti |
| **Implementazione iniziale** (facoltativa) | Proof of concept: verifica la fattibilità e fa emergere presto i rischi |

Il processo ha due caratteristiche:

- è **iterativo**: progetto, valutazione e raffinamento si ripetono;
- è **evolutivo**: l'architettura cresce insieme ai requisiti (v0.1, v0.2, v1.0).

Si itera finché l'architettura è "**good enough**" per gli ASR del momento. Il vantaggio è ridurre il rischio, perché i problemi emergono quando costano ancora poco.

:::note[L'esempio delle lezioni: MensaApp]
Tutta la parte 3 usa la stessa app, che serve a prenotare e pagare i pasti nelle mense universitarie. Ha un backend Java, un'app per gli studenti e una console per la cucina. Il picco degli ordini è tra le 12:00 e le 12:15. Gli stakeholder esprimono **desideri** ("voglio ordinare in pochi secondi"), non ancora requisiti architetturali.
:::

## Obiettivi, Input e Output

| Input | Obiettivo | Output |
| --- | --- | --- |
| Un insieme iniziale di **architectural concern**: bisogni, obiettivi, vincoli, rischi, priorità | 1. Capire i bisogni e ordinarli per priorità, trovando gli **ASR**<br/>2. Progettare e validare un'architettura che li soddisfa in modo **giustificabile** | ASR raffinati e documentati<br/>Architettura **validata**, che dimostra di soddisfarli |

### Che Cos'è un ASR

Un **Architecturally Significant Requirement** è un requisito con un impatto profondo sull'architettura: se cambiasse, cambierebbe in modo significativo anche l'architettura.

Gli ASR vengono da:

- requisiti di **qualità** (prestazioni, disponibilità, sicurezza);
- **vincoli** (tecnologie imposte, norme, budget);
- **funzionalità critiche**, che richiedono strutture dedicate;
- **rischi** tecnici o di business.

Sono pochi, ma guidano tutte le decisioni importanti.

| Requisito di MensaApp | ASR? | Perché |
| --- | --- | --- |
| Il pulsante "Ordina" è verde | No | Dettaglio dell'interfaccia |
| Fino a 3.000 ordini tra le 12:00 e le 12:15, 95% confermati entro 2 s | **Sì** | Code, scalabilità, cache |
| Si paga solo con PagoPA | **Sì** | Vincolo di integrazione con un sistema esterno |
| Lo studente vede il menu del giorno | No | Funzione semplice. Lo diventa se il menu deve funzionare offline o in tempo reale |
| Il backend gira su Java 21 nel cloud di ateneo | **Sì** | Vincolo di tecnologia e deployment |
| Si aggiunge una mensa senza cambiare il codice | **Sì** | Modificabilità, multi-tenancy |

## Il Modello di Hofmeister

Esistono molti processi di progettazione. Nel 2007 Hofmeister, Kruchten, Nord, Obbink, Ran e America ne hanno generalizzati **cinque industriali**: ADD (SEI), Siemens 4 Views, RUP 4+1 (Rational/IBM), BAPO/CAFCR (Philips) e ASC (Nokia).

| Attività | Domanda | Produce |
| --- | --- | --- |
| **Architectural analysis** | Quale problema stiamo risolvendo? | Gli ASR, partendo da concern e contesto |
| **Architectural synthesis** | Come lo risolviamo? | Soluzioni architetturali candidate |
| **Architectural evaluation** | Lo abbiamo risolto bene? | Architettura validata, oppure un feedback |

Le tre attività si ripetono più volte. Il punto da ricordare è che **gli ASR sono l'output dell'analisi e anche il criterio della valutazione**. La valutazione può rimandare all'analisi, con nuovi concern e ASR da rivedere.

:::note[Standard]
ISO/IEC/IEEE **42020**:2019 descrive i *processi* di architettura, ISO/IEC/IEEE **42010**:2022 la *descrizione* dell'architettura.
:::

### Analisi

Trasforma i desideri in ASR: raccoglie i concern, capisce quali hanno impatto, risolve i conflitti, ordina per priorità. Esempio:

| Parte | Da "l'app deve essere veloce" a ASR |
| --- | --- |
| Source | Studenti |
| Stimulus | 3.000 ordini in 15 minuti |
| Artifact | Servizio degli ordini |
| Environment | Funzionamento normale, picco del pranzo |
| Response | Ordine accettato e confermato |
| Measure | 95% delle conferme entro 2 s |

Un ASR serve solo se è **misurabile** e condiviso con gli stakeholder.

### Sintesi

Esplora opzioni, tattiche e pattern, valuta i compromessi, definisce struttura, comportamento e deployment. Documenta le decisioni **con la motivazione**.

### Valutazione

Controlla come ogni decisione risponde a ciascun ASR. È un passo iterativo, non un controllo finale. Il suo vocabolario viene dall'ATAM:

| Termine | Significato | Esempio |
| --- | --- | --- |
| **Risk** | Decisione, o decisione mancante, potenzialmente problematica per una qualità | Non è deciso che cosa fare se PagoPA non risponde durante il picco |
| **Non-risk** | Decisione buona nelle condizioni attese | 200 connessioni al database, con margine sul carico previsto |
| **Sensitivity point** | Proprietà da cui dipende in modo critico **una** qualità | Il numero di worker che consumano la coda |
| **Trade-off point** | Proprietà che spinge **più qualità** in direzioni opposte | Cifrare i messaggi in coda: più sicurezza, conferma più lenta |

Per il rischio su PagoPA si può usare un timeout con circuit breaker: l'ordine viene accettato "in attesa di pagamento" e riconciliato dopo.

## I Metodi

| Attività | Metodi | Pagina |
| --- | --- | --- |
| Analisi | Documenti, interviste e **QAW**, **PALM**, utility tree | [Analisi e ASR](../09-analisi-e-asr/) |
| Sintesi | **ADD 3.0** | [Sintesi con ADD](../10-sintesi-con-add/) |
| Valutazione | **ATAM**, valutazione leggera | [Valutazione e ATAM](../11-valutazione-e-atam/) |
| Documentazione | Views and Beyond, ADR | [Documentazione](../12-documentazione/) |

## Domande di Verifica

<details>
<summary>Vero o falso? L'architettura si progetta una volta sola, all'inizio. La documentazione serve solo agli sviluppatori. La valutazione può riportarci all'analisi.</summary>

**Falso, falso, vero.** Il processo è iterativo, la documentazione è un riferimento per tutti gli stakeholder, e le iterazioni possono tornare indietro.
</details>

<details>
<summary>Analisi, sintesi o valutazione? (1) Intervistare il gestore della mensa. (2) Mettere una coda tra ordini e cucina. (3) Simulare 3.000 ordini sul prototipo. (4) Risolvere il conflitto "massima sicurezza" contro "login con un clic". (5) Scrivere un ADR sulla scelta del database.</summary>

1. **Analisi**: raccolta dei concern.
2. **Sintesi**: decisione architetturale.
3. **Valutazione**: controllo rispetto a un ASR.
4. **Analisi**: conflitto tra concern.
5. **Sintesi**: documentazione di una decisione.

I confini sono sfumati: conta lo **scopo** dell'azione.
</details>

<details>
<summary>Che differenza c'è tra sensitivity point e trade-off point?</summary>

Il sensitivity point governa la risposta di **una** qualità. Il trade-off point è un sensitivity point per **due o più** qualità, che peggiorano e migliorano insieme.
</details>
