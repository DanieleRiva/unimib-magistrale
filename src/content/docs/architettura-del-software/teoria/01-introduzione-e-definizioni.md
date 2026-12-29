---
title: Introduzione e Definizioni
description: Che cos'è l'architettura del software, strutture, elementi, relazioni e proprietà, stakeholder e concern, architettura adatta allo scopo.
sidebar:
  order: 1
---

## Perché Serve

I sistemi reali sono grandi, hanno molti stakeholder e durano anni. Per avere successo devono soddisfare:

- i requisiti **funzionali**: che cosa fa il sistema;
- i requisiti di **qualità**: quanto bene lo fa.

Un sistema corretto ma troppo lento o spesso fermo resta **inaccettabile**. L'architettura è il principale mezzo con cui si ottengono le qualità, e i suoi errori costano cari:

| Caso | Che cosa è successo |
| --- | --- |
| FBI Virtual Case File (2005) | Circa 170 milioni di dollari, progetto abbandonato |
| HealthCare.gov (2013) | Capacità e test insufficienti: molti utenti non riuscivano ad accedere |
| OpenSSL / Heartbleed (2014) | Codice critico difficile da capire e mantenere |
| Ambulanze di Londra (1992) | Architettura lontana dal lavoro reale di chi la usava |

## La Definizione

> L'architettura del software di un sistema è l'**insieme delle strutture** necessarie per ragionare sul sistema: elementi, relazioni tra loro, e proprietà di entrambi. (Clements et al., 2010, parafrasata)

| Parola | Significato | Esempio |
| --- | --- | --- |
| **Strutture** | Elementi tenuti insieme da una relazione. Ne servono **più di una** | Moduli, servizi in esecuzione, nodi |
| **Elementi** | Mattoni, con responsabilità e interfacce | Servizio ordini, database, provider esterno |
| **Relazioni** | Dipendenze statiche, interazioni a run-time, allocazioni | usa, chiama, gira su |
| **Proprietà** | Influenzano le qualità | Latenza, capacità, protocollo |

**Ragionare** vuol dire usare le strutture per prevedere le qualità **prima** di costruire. Con gli stessi elementi, chiamate in sequenza o in parallelo danno tempi molto diversi.

### Che Cosa È Architetturale

Una struttura è architetturale se serve a ragionare su **qualità, funzionalità principali o vincoli**. Dipende dal **contesto**: una cache per i testi di aiuto è un dettaglio, una cache per la disponibilità dei prodotti può causare vendite di merce esaurita, quindi è architetturale.

Le strutture si dividono in tre categorie: **moduli**, **component-and-connector** e **allocazione**. Sono nella [prossima pagina](../02-strutture-viste-e-viewpoint/).

L'architettura è anche un'**astrazione**: tiene ciò che conta per il ragionamento e omette il resto.

## Dagli Stakeholder alle Decisioni

1. **Stakeholder**: chi ha un interesse nel sistema (utenti, sviluppatori, sistemisti, manager, regolatori).
2. **Interesse** → **concern**: "manutenzione facile" diventa "aggiornare i componenti in modo indipendente".
3. **ASR** (*Architecturally Significant Requirements*): i requisiti, funzionali, di qualità o vincoli, che guidano le decisioni principali.
4. **Decisioni**, con i loro compromessi e la motivazione.

| Concern | Architetturale? |
| --- | --- |
| Continuare a funzionare se un server si guasta | Di solito sì |
| Cifrare tutte le comunicazioni | Di solito sì |
| Pulsanti con angoli arrotondati | Di solito no |

**Legge di Conway**: un sistema tende a riflettere la struttura di comunicazione dell'organizzazione che lo costruisce.

## Una Buona Architettura

Non esiste un'architettura buona o cattiva in assoluto: è buona se è **adatta allo scopo** (*fit for purpose*). Alcune raccomandazioni valgono quasi sempre:

| Processo | Struttura |
| --- | --- |
| Un architetto o un piccolo gruppo, per l'integrità concettuale | Moduli con responsabilità chiare e dettagli nascosti |
| Lista di ASR con priorità | Pattern e tattiche noti, scelti per una qualità precisa |
| Documentare per viste, con le motivazioni | Non dipendere da una versione di un prodotto |
| Valutare presto e più volte | Separare chi produce i dati da chi li consuma |
| Sviluppo incrementale, da uno scheletro funzionante | Pochi modi di interagire, sempre gli stessi |

## Domande di Verifica

<details>
<summary>Perché una sola struttura non basta?</summary>

Perché risponde solo ad alcune domande. I moduli dicono come è organizzato il codice, non quanto è disponibile il sistema.
</details>

<details>
<summary>Una fase di ordinamento in una pipeline di dati è architetturale?</summary>

Dipende. Lo è se quel passaggio limita le prestazioni dell'intero sistema.
</details>
