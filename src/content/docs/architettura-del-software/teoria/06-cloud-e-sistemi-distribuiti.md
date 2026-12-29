---
title: Cloud e Sistemi Distribuiti
description: Zone e regioni, disponibilità, timeout, latenza a coda lunga, load balancer, stato, idempotenza, coordinamento e autoscaling.
sidebar:
  order: 6
---

:::note[Che cosa c'è di nuovo rispetto a Cloud Computing]
Modelli di servizio e basi del cloud sono nel corso di [Cloud Computing](../../../cloud-computing/). Qui interessano **guasti, latenza e istanze multiple**, che servono anche per motivare il [progetto](../../progetto/02-guida-a-sgpu/).
:::

## Le Basi in Breve

- **Cinque caratteristiche** (NIST): pool di risorse condiviso, accesso dalla rete, servizio misurato, elasticità rapida, self-service.
- **Regione**: area geografica, scelta per latenza, normative, costi e servizi disponibili.
- **Zona di disponibilità**: alimentazione, raffreddamento e rete propri. Si distribuiscono le istanze su **almeno due**.
- Per avere una VM bastano **regione, tipo di istanza, immagine**. Il gateway di gestione la crea, poi il traffico degli utenti va **direttamente** alla VM.

## I Guasti Sono Normali

In un data center con 64.000 computer se ne guastano circa **5 al giorno**. Con 1.000 VM sono circa 29 guasti all'anno: non un'eccezione, ma un evento da prevedere.

| Disponibilità | Fermo all'anno |
| --- | --- |
| 99% | 3,65 giorni |
| 99,9% | 8,8 ore |
| 99,99% | 52,6 minuti |
| 99,999% | 5,3 minuti |

**SLI** è ciò che si misura, **SLO** l'obiettivo interno, **SLA** il contratto con le penali.

**In serie** le disponibilità si moltiplicano, **in parallelo** si moltiplicano le indisponibilità:

$$
A_{serie} = 0{,}9995 \times 0{,}999 \times 0{,}9999 \approx 99{,}84\%
\qquad
A_{parallelo} = 1 - (1 - 0{,}995)^2 \approx 99{,}9975\%
$$

La ridondanza vale solo se i guasti sono **indipendenti**: stessa zona, stesso bug o stesso rilascio li fanno accadere insieme.

### I Timeout

Un timeout dice "**troppo lento**", non "morto", e nemmeno chi è stato. Server guasto, messaggio perso e risposta lenta sembrano uguali.

- Si regolano **l'intervallo** e il **numero** di risposte mancate prima di dichiarare un guasto.
- In un solo data center possono essere aggressivi, su Internet serve prudenza.
- Il timeout va poco sopra il **p99** della latenza misurata.
- I retry vanno fatti con attesa crescente e casuale (*backoff* e *jitter*), e solo su operazioni **sicure da ripetere**.

### La Coda Lunga

Poche richieste sono molto più lente della media, e spostano la media sopra la mediana. Con molte chiamate il problema si amplifica: se una pagina interroga 50 servizi e il 2% delle risposte è lento, la pagina è lenta nel $1 - 0{,}98^{50} \approx 64\%$ dei casi.

- **Hedged request**: servono 10 risposte, se ne chiedono 11, si annulla l'ultima.
- **Alternative request**: se ne chiedono 10, dopo 8 si ripetono le 2 mancanti.

## Molte Istanze

| | Verticale | Orizzontale |
| --- | --- | --- |
| **Come** | Macchina più grande | Più copie dietro un **load balancer** |
| **Limite** | Dimensione massima, resta un single point of failure | Bisogna gestire stato e duplicati |

Il load balancer distribuisce il carico (round robin, meno connessioni, pesato…) e, con gli **health check**, esclude le istanze guaste. È di solito replicato a sua volta.

Quattro conseguenze per l'architetto:

| Tema | Problema | Soluzione |
| --- | --- | --- |
| **Duplicati** | Il client ripete dopo un timeout, e il bonifico parte due volte | Operazioni **idempotenti**, o chiave di idempotenza scelta dal client |
| **Stato** | Se sta nell'istanza, si perde con lei | Servizi **stateless**: stato nel client o in un database |
| **Tempo** | Gli orologi non coincidono mai del tutto | Per l'ordine: numeri di sequenza o orologi logici |
| **Dati** | Due istanze leggono 100 e scrivono 150 e 130: un aggiornamento si perde | Transazioni, o servizi collaudati (ZooKeeper, etcd, Consul) |

### Autoscaling

Aggiunge e toglie istanze secondo regole: soglie, minimo e massimo, tempo di attesa tra un'azione e l'altra. Con i container le decisioni sono **due**: quanti Pod (secondi) e quante VM (minuti).

## Domande di Verifica

<details>
<summary>Quali operazioni si possono ripetere alla cieca? GET del saldo, PUT dell'email, POST di un bonifico, DELETE di un articolo.</summary>

Tutte **tranne il POST** del bonifico, che sposterebbe il denaro due volte. Diventa sicuro con una chiave di idempotenza.
</details>

<details>
<summary>Perché la disponibilità reale di due istanze è più bassa di quella calcolata?</summary>

I guasti possono essere **correlati**, il passaggio all'altra istanza **non è immediato**, e quella rimasta deve reggere tutto il carico.
</details>
