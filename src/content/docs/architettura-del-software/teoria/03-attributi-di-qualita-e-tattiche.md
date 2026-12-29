---
title: Attributi di Qualità e Tattiche
description: Requisiti di qualità misurabili, scenari in sei parti, tattiche per disponibilità, prestazioni, sicurezza, modificabilità e usabilità, pattern e compromessi.
sidebar:
  order: 3
---

:::tip[La pagina di teoria più utile per il progetto]
Il **punto 5** della [consegna](../../progetto/) chiede considerazioni su tattiche e pattern per gli attributi di qualità rilevanti. È tutto qui.
:::

## Tre Tipi di Requisiti

| Tipo | Domanda | Esempio |
| --- | --- | --- |
| **Funzionale** | Che cosa fa? | L'utente può annullare fino a 24 ore prima |
| **Qualità** | Quanto bene lo fa? | Con 500 utenti, il 99% dei pagamenti si completa entro 3 s |
| **Vincolo** | Quale decisione è già presa? | Il backend deve essere in Java 21 |

"Non funzionale" è un termine ampio, che mescola qualità e vincoli. La stessa funzione può avere più requisiti di qualità.

Un **attributo di qualità** è una proprietà **misurabile**, in condizioni date. "Il sistema è veloce" non è un requisito. "Risponde entro 2 s al 95% delle richieste, con 1.000 utenti contemporanei" sì.

- **Qualità in esecuzione**: prestazioni, disponibilità, sicurezza, usabilità.
- **Qualità di sviluppo**: modificabilità, testabilità, facilità di rilascio. Si misurano in tempo e sforzo.

Come lista di controllo c'è lo standard **ISO/IEC 25010:2023**, con 9 caratteristiche: idoneità funzionale, efficienza delle prestazioni, compatibilità, capacità di interazione, affidabilità, sicurezza (*security*), manutenibilità, flessibilità, sicurezza delle persone (*safety*).

## La Qualità Emerge dal Sistema

Non sta in un singolo componente, ma nelle **interazioni**. Componenti veloci possono formare un sistema lento: 100 ordini che fanno 2 chiamate remote ciascuno, da 50 ms, danno 200 chiamate, cioè circa **10 secondi**. È il problema delle *N+1 chiamate*.

Alcune qualità sono **trasversali**: non si "mette la sicurezza" in un modulo, né si "aggiungono le prestazioni" alla fine.

### I Compromessi

Migliorare una qualità spesso ne peggiora un'altra:

| Decisione | Migliora | Può peggiorare |
| --- | --- | --- |
| Cache dei dati letti spesso | Prestazioni | Coerenza: dati vecchi |
| Autenticazione e cifratura | Sicurezza | Usabilità, prestazioni |
| Replicare i servizi | Disponibilità, scalabilità | Costo, complessità |
| Codice ottimizzato | Prestazioni | Modificabilità |
| Logica condivisa in un solo servizio | Coerenza | Disponibilità: single point of failure |

I parametri decidono quanto si paga: una cache con scadenza di 5 minuti rende il compromesso **esplicito** ("prezzi vecchi al massimo di 5 minuti"). Senza limite di dimensione, mette a rischio anche la disponibilità, perché la memoria finisce.

## Gli Scenari

Uno scenario rende concreto un obiettivo vago, con **sei parti**:

| Parte | Domanda | Esempio |
| --- | --- | --- |
| **Sorgente** | Chi genera lo stimolo? | Un nodo della rete |
| **Stimolo** | Che cosa succede? | Un collegamento si guasta |
| **Artefatto** | Quale parte è colpita? | Sottosistema di comunicazione |
| **Ambiente** | In quali condizioni? | Funzionamento normale |
| **Risposta** | Che cosa deve succedere? | Si passa al collegamento di riserva |
| **Misura della risposta** | Come si giudica? | Ripristino entro 5 s |

La risposta è un **comportamento atteso**, non ancora una soluzione.

- **Scenario generale**: modello riutilizzabile, valido per qualsiasi sistema. Suggerisce le domande.
- **Scenario concreto**: specifico, con numeri. Dà le risposte misurabili.

Il percorso è sempre questo: **scenario → tattiche → pattern → soluzione**.

## Le Tattiche

Una **tattica** è una decisione di progetto che influenza la risposta di **una** qualità a uno stimolo.

### Disponibilità

Obiettivo: impedire che un guasto (*fault*) diventi un'interruzione visibile (*failure*).

| Gruppo | Tattiche |
| --- | --- |
| **Rilevare** | Heartbeat, ping/echo, monitor, timestamp, sanity check, voting, rilevamento di eccezioni, timeout, self-test |
| **Ripristinare: preparare e riparare** | Ridondanza attiva (*hot*) o passiva (*warm/cold*), retry, rollback, gestione delle eccezioni, aggiornamento del software, **degradazione controllata**, riconfigurazione |
| **Ripristinare: reintrodurre** | Shadow, risincronizzazione dello stato, riavvio progressivo, inoltro senza interruzioni |
| **Prevenire** | Rimozione dal servizio, transazioni, modelli predittivi, prevenzione delle eccezioni |

- **Heartbeat**: è il componente a dire periodicamente "sono vivo".
- **Ping/echo**: è il controllore a chiedere, e ad aspettare la risposta.

### Prestazioni

Obiettivo: rispettare tempi e throughput sotto il carico previsto.

| Gruppo | Tattiche |
| --- | --- |
| **Controllare la domanda** | Limitare la frequenza degli eventi, dare priorità, ridurre l'overhead, riusare i risultati (cache) |
| **Gestire le risorse** | Aumentare le risorse, introdurre concorrenza, replicare calcolo e dati, bilanciare il carico, schedulare |

### Sicurezza

| Gruppo | Tattiche |
| --- | --- |
| **Rilevare** | Rilevamento delle intrusioni, verifica dell'integrità |
| **Resistere** | Autenticare, autorizzare, cifrare, validare gli input, limitare l'esposizione |
| **Reagire** | Revocare l'accesso, bloccare l'account |
| **Ripristinare** | Audit trail, ritorno a uno stato sicuro |

### Modificabilità

| Gruppo | Tattiche |
| --- | --- |
| **Aumentare la coesione** | Separare le responsabilità, dividere per dominio |
| **Ridurre l'accoppiamento** | Incapsulare, interfacce astratte, **intermediari** (broker, adapter), versioni delle API |
| **Rimandare il binding** | Configurazione, dependency injection, plug-in |

### Usabilità

| Gruppo | Tattiche |
| --- | --- |
| **Iniziativa dell'utente** | Annulla, interrompi, pausa e riprendi |
| **Iniziativa del sistema** | Modello del compito (suggerimenti), dell'utente (preferenze), del sistema (avanzamento) |

Ha radici architetturali: per annullare, il sistema deve **conservare lo stato** da ripristinare.

## Dalle Tattiche ai Pattern

| Tattica | Pattern |
| --- | --- |
| Decisione elementare, su una qualità | **Combinazione** collaudata di tattiche, per un problema ricorrente |

Per esempio, replica + bilanciamento + heartbeat danno un *client-server con server replicati e load balancer*.

| Pattern | Idea | Favorisce | Penalizza |
| --- | --- | --- | --- |
| **Layers** | Livelli con responsabilità e interfacce chiare | Sicurezza, modificabilità, testabilità | **Prestazioni** |
| **Client-Server** | Chi fornisce separato da chi chiede | Disponibilità, sicurezza, scalabilità | |
| **Microservizi** | Servizi piccoli, rilasciati da soli | Disponibilità, modificabilità, scalabilità | **Prestazioni** |
| **Pipes & Filters** | Trasformazioni indipendenti in sequenza | Prestazioni, modificabilità, testabilità | |
| **Event-Driven** | Si reagisce a eventi asincroni | Prestazioni, modificabilità, scalabilità | **Testabilità** |
| **Broker** | Un mediatore coordina e disaccoppia | Disponibilità, modificabilità, scalabilità | **Prestazioni** |

*Slide 32.* Nessun pattern favorisce tutte le qualità. Una cella vuota non vuol dire "senza costi": un broker non replicato, per esempio, è anche un single point of failure.

### Esempi Completi

| Scenario | Tattiche | Pattern |
| --- | --- | --- |
| Un collegamento cade: ripristino entro 5 s | Rilevamento, retry, ridondanza | Server replicati con failover, circuit breaker |
| 1.000 utenti: 95% entro 2 s | Concorrenza, bilanciamento, cache | Client-server con load balancer |
| Accesso non autorizzato: bloccato e registrato | Autenticare, autorizzare, audit | Layer con API gateway |
| Un campo in più in un modulo: un componente, meno di un giorno | Incapsulare, separare le responsabilità | Layer, microkernel |

## Domande di Verifica

<details>
<summary>App di consegne: nel picco (5.000 ordini al minuto) il servizio di pagamento non risponde entro 3 s. L'utente deve completare l'ordine e nessun ordine va perso. Quali tattiche?</summary>

- **Timeout e retry con backoff**: rilevano il guasto e provano a recuperare.
- **Coda persistente**: l'ordine è accettato, il pagamento si elabora dopo.
- **Degradazione controllata**: si propone il pagamento alla consegna.

Cache dei menu e cifratura delle carte sono utili, ma **non rispondono a questo stimolo**. Si parte dallo stimolo, non dalla tecnologia.
</details>

<details>
<summary>"Il sistema deve essere disponibile". Che cosa manca?</summary>

Tutto lo scenario: quale guasto, su quale parte, in quali condizioni, con quale risposta e quale misura.
</details>

<details>
<summary>Che differenza c'è tra tattica e pattern?</summary>

La tattica è una scelta singola su una qualità. Il pattern ne combina diverse, e porta con sé compromessi già noti.
</details>
