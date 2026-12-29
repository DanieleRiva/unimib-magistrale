---
title: Valutazione e ATAM
description: Valutare un'architettura come riduzione del rischio, chi valuta, i nove passi dell'ATAM e la valutazione leggera.
sidebar:
  order: 11
---

## La Valutazione Riduce il Rischio

Valutare un'architettura significa stabilire se è **adatta allo scopo** per cui è pensata. Si ripercorre all'indietro la catena del progetto:

```
Business goal  →  Scenari di qualità  →  Design concept  →  Architettura
               ←  la valutazione controlla all'indietro  ←
```

Ogni rischio ha un'**esposizione**:

$$
\text{esposizione} = \text{probabilità} \times \text{impatto}
$$

| Rischio | Probabilità | Impatto | Esposizione |
| --- | --- | --- | --- |
| SSO configurato male, dati esposti | 2% | 200.000 € | **4.000 €** |
| Crash del nodo RabbitMQ, ordini persi | 10% | 20.000 € | 2.000 € |
| PagoPA lento al picco | 50% | 3.000 € | 1.500 € |
| Pagina del menu inutilizzabile su mobile | 60% | 500 € | 300 € |

Il rischio più probabile non è sempre il più pericoloso.

Due principi:

- la valutazione deve **costare meno del valore che dà**. Il costo si misura in tempo delle persone: una peer review di mezza giornata costa circa 4 persone × 4 h = 16 ore-persona;
- la valutazione è come un'assicurazione: rende i rischi **visibili**, **non li corregge**. Correggerli è una decisione separata.

## I Passi Essenziali

1. **Understand**: capire l'architettura dai documenti o da una presentazione.
2. **Select**: scegliere gli scenari, di solito la cima dell'utility tree.
3. **Assess**: ogni scenario è soddisfatto? Ne rompe un altro?
4. **Record**: annotare problemi e rischi. Ognuno va corretto o **accettato esplicitamente**.

Quanto approfondire dipende da: importanza della decisione, numero di alternative, "good enough" (se due alternative si equivalgono, si sceglie e si va avanti).

### Chi Valuta

Più ci si allontana dal progetto, più crescono obiettività e costo.

| Chi | Quando |
| --- | --- |
| **Architetto** | A ogni decisione importante. Fa parte di ADD, passo 7 |
| **Peer** | Come una code review, ma sul progetto. Qualche ora, fino a mezza giornata |
| **Esterni** | Prima di un impegno grosso, di solito su architetture complete. I manager li ascoltano di più |

Nello stesso progetto si possono usare tutti e tre, in momenti diversi. Contano anche quattro fattori: quali **artefatti** ci sono, chi vede i **risultati**, quali **stakeholder** partecipano, quali sono i **business goal**.

## ATAM

L'**Architecture Tradeoff Analysis Method** del SEI si basa su scenari. I valutatori non devono conoscere prima l'architettura né gli obiettivi, e il sistema può non essere ancora costruito.

### Chi Partecipa

| Gruppo | Composizione |
| --- | --- |
| **Evaluation team** | Esterno al progetto, 3-5 persone competenti e imparziali |
| **Project decision maker** | Project manager, architetto, eventuale cliente che finanzia, chi ha chiesto la valutazione |
| **Architecture stakeholder** | Sviluppatori, tester, manutentori, utenti: 12-15 per i sistemi grandi. Solo nella fase 2 |

I ruoli nel team sono: team leader, evaluation leader, scenario scribe, proceedings scribe, questioner. Una persona può averne più di uno.

### Le Fasi

| Fase | Attività | Chi | Durata |
| --- | --- | --- | --- |
| **0** Partnership and preparation | Logistica, piano, team | Team e decision maker | Qualche settimana, in modo informale |
| **1** Evaluation | Passi 1-6 | Team e decision maker | 1-2 giorni, poi pausa di 1-2 settimane |
| **2** Evaluation | Passi 7-9 | Anche gli stakeholder | 2 giorni |
| **3** Follow-up | Report finale | Team e cliente | 1 settimana |

### I Nove Passi

| Passo | Contenuto |
| --- | --- |
| 1. Present the ATAM | L'evaluation leader spiega il metodo |
| 2. Present the business goals | Un decision maker: funzioni, vincoli, obiettivi, qualità principali |
| 3. Present the architecture | L'architetto, con il livello di dettaglio adatto |
| 4. Identify architectural approaches | Il team elenca pattern e tattiche, anche quelli impliciti |
| 5. Generate the utility tree | Le qualità diventano scenari con priorità |
| 6. Analyze architectural approaches | Si analizzano gli scenari più importanti, uno alla volta |
| 7. Brainstorm and prioritize scenarios | Gli stakeholder propongono i loro scenari e votano (circa il 30%) |
| 8. Analyze architectural approaches | Come il 6, sui primi 5-10 scenari degli stakeholder |
| 9. Present the results | Rischi raggruppati in **risk theme** e collegati ai business goal |

:::note[Numerazione del passo 9]
La slide 19 chiama il passo 9 "develop risk themes" e mette la presentazione dei risultati come ultima attività. Nel libro il passo 9 è "present the results", e i risk theme si costruiscono appena prima.
:::

Il confronto tra il passo 5 e il passo 7 è istruttivo: se gli scenari degli stakeholder sono molto diversi da quelli dell'architetto, **quella distanza è essa stessa un rischio**.

### Rischi, Sensitivity e Trade-off

| Risultato | Esempio sulla cache del menu |
| --- | --- |
| **Risk** | Cache di 10 minuti: gli studenti vedono dati vecchi troppo a lungo |
| **Non-risk** | La cache si invalida quando il menu cambia, e i test confermano l'aggiornamento entro 1 minuto |
| **Sensitivity point** | La durata della cache |
| **Trade-off point** | Tenerla più a lungo: meno richieste al server, dati più vecchi |

Un sensitivity point diventa un rischio quando il valore scelto viola un requisito. Otto worker bastano oggi, ma non più se il picco cresce con gli ospedali.

### Esempio di Analisi

Per ogni scenario si compila una tabella, più il ragionamento con i **numeri**:

| Decisione | Sens. | Trade-off | Risk | Non-risk |
| --- | --- | --- | --- | --- |
| AD1. Coda persistente tra controller e worker | S1 | T1 | | |
| AD2. Pool di 8 worker, tutti su una VM | S2 | | R1 | |
| AD3. Menu in cache, aggiornato ogni 60 s | S3 | T2 | | |
| AD4. Ordine confermato quando entra in coda | | | | N1 |

- Carico: 3.000 ordini / 900 s ≈ 3,3 ordini/s.
- Capacità: 8 worker × 400 ms ciascuno ≈ 20 ordini/s. Quindi N1 regge.
- T1: la persistenza protegge gli ordini, ma aggiunge latenza a ogni inserimento.
- R1: se l'unica VM dei worker cade al picco, nessun ordine arriva in cucina.

:::tip[Utile per il progetto]
Questa tabella è un ottimo modello per la parte sugli attributi di qualità del [progetto](../../progetto/). Collega ogni decisione a uno scenario e la giustifica con un conto, invece di elencare tattiche generiche.
:::

### Gli Output

Presentazione concisa dell'architettura, business goal articolati, scenari con priorità, rischi e non rischi, risk theme, collegamento tra decisioni e requisiti di qualità, sensitivity e trade-off point. Tutto finisce in un report. Ci sono anche risultati intangibili: senso di comunità, canali di comunicazione aperti, comprensione condivisa.

I **risk theme** traducono i rischi tecnici in preoccupazioni di business:

| Rischi | Tema | Obiettivo minacciato |
| --- | --- | --- |
| Una sola VM dei worker, un solo nodo del broker, soglie del circuit breaker mai provate | Disponibilità al picco non garantita | +10% di vendite a pranzo |
| Orari scritti nel codice, nuova mensa = nuova release | Variabilità nascosta nel codice | Vendere agli ospedali |
| Solo una persona conosce la politica di retry | Conoscenza non registrata | Entrambi |

## Valutazione Leggera

| | ATAM | Leggera |
| --- | --- | --- |
| Sforzo | 20-30 giorni-persona del team, più architetto e stakeholder | Da mezza giornata a una giornata |
| Chi | Team esterno, 12-15 stakeholder | Tutto interno |
| Durata | Due fasi in più settimane | Una riunione, ripetibile |
| Quando | Progetti grandi, dove un errore è inaccettabile | Progetti piccoli, iterazioni di ADD |

Segue gli stessi passi in 4-6 ore, accorciando quelli già noti: la parte più lunga è l'analisi degli approcci (2-3 h), mentre il brainstorming si salta. È meno obiettiva, ma si può ripetere spesso.

A queste si aggiungono i **controlli continui**: fitness function in CI, come una regola ArchUnit (nessuno chiama PagoPA saltando il `PaymentGateway`) o un test di carico sul p95.

## Domande di Verifica

<details>
<summary>Una revisione di sicurezza costa 5.000 €, l'esposizione del rischio è 4.000 €. Conviene?</summary>

Dipende da quanto può scoprire e dal costo delle correzioni. In più il denaro non è tutto: GDPR, reputazione e fiducia non hanno un prezzo semplice, e con poca tolleranza al rischio l'assicurazione si paga.
</details>

<details>
<summary>Perché gli stakeholder arrivano solo nella fase 2?</summary>

Perché il loro tempo è prezioso. Nella fase 1 bastano architetto e decision maker per capire l'architettura. Nella fase 2 si allarga il punto di vista e si confrontano le priorità.
</details>

<details>
<summary>Quale valutazione? (1) Piattaforma sanitaria nazionale da 40 milioni. (2) Un pomeriggio, tutto interno. (3) Dopo ogni merge, p95 sotto 2 s. (4) Due librerie di cache quasi uguali per un piccolo tool.</summary>

1. ATAM. 2. Leggera. 3. Controllo continuo. 4. Decisione dell'architetto: si sceglie, si scrive perché, si va avanti.
</details>
