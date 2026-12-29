---
title: Analisi e ASR
description: Trovare gli ASR nei documenti, con interviste e QAW, con PALM, e raccoglierli in un utility tree.
sidebar:
  order: 9
---

## Dove Si Trovano gli ASR

Un ASR ha due proprietà: un **impatto profondo sull'architettura** (toglierlo porterebbe a un'architettura diversa) e un **alto valore di business**. Possono esserlo requisiti funzionali, attributi di qualità e vincoli.

| Tipo | Esempi |
| --- | --- |
| Funzionali | Registrare ogni modifica ai dati dei clienti, acquisire dati in tempo reale da più di 500 dispositivi |
| Qualità | 95% delle richieste sotto 200 ms al picco, 99,95% di uptime (circa 4,4 ore di fermo l'anno) |
| Vincoli | Linux, TLS 1.3 su tutto il traffico, Java 21, funzionamento offline con risincronizzazione |

Le fonti sono tre, complementari, e finiscono tutte nello stesso posto:

1. **documenti dei requisiti**;
2. **stakeholder**: interviste e Quality Attribute Workshop (QAW);
3. **obiettivi di business**: business goal scenario e PALM;
4. tutto confluisce nell'**utility tree**, che è l'input di ADD.

## 1. Dai Documenti dei Requisiti

I documenti sono il punto di partenza ovvio, ma raramente bastano:

- spesso mancano o non sono aggiornati;
- dicono **che cosa** fa il sistema, non **quanto bene**;
- l'architettura non può aspettare che siano completi.

Le qualità, quando ci sono, sono vaghe. Vanno riscritte in modo **verificabile**, con una condizione e una misura:

| Come si scrive spesso | Come serve |
| --- | --- |
| "Il sistema deve essere modulare" | Uno sviluppatore integra un nuovo fornitore di pagamento in ≤ 3 giorni, cambiando solo il modulo dei pagamenti |
| "Deve essere molto usabile" | Uno studente al primo uso completa un ordine in < 60 s senza aiuto (90% degli utenti di prova) |
| "Deve avere buone prestazioni" | Con 3.000 ordini tra le 12:00 e le 12:15, il 95% è confermato entro 2 s |
| "Deve essere sicuro" | Ordinano solo utenti autenticati. Dopo 5 login falliti l'account si blocca per 15 minuti e l'evento viene registrato |

### "Annusare" gli ASR

Per ogni requisito, chiediti: cambierebbe la **struttura**? Imporrebbe una **tecnologia**, un protocollo, un deployment? Richiederebbe una **tattica** (cache, coda, replica, cifratura)? Se sì, è un ASR candidato.

Le categorie che spesso nascondono ASR sono:

| Categoria | Che cosa cercare |
| --- | --- |
| Usage | Ruoli, carichi, lingue |
| Time | Scadenze, tempestività, coordinamento |
| External elements | Sistemi esterni, protocolli, dispositivi, middleware |
| Networking | Proprietà e configurazione della rete |
| Orchestration | Passi di elaborazione, flussi |
| Security | Ruoli, permessi, autenticazione |
| Data | Persistenza, consistenza, freschezza, sensibilità |
| Resources | CPU, memoria, concorrenza, code, energia |
| Project management | Team, competenze, coordinamento |
| Hardware e technology choices | Processori, prodotti e tecnologie nominate |
| **Evolution** | Quali di queste cose cambieranno nel tempo? |

L'evoluzione è importante quanto lo stato attuale: si progetta in modo che i cambiamenti previsti costino poco.

## 2. Dagli Stakeholder

Quando i documenti sono deboli sulle qualità, si va a chiedere. C'è però un modo sbagliato:

> "Che tempo di risposta vi serve?" → "Istantaneo! E mai fermo."

Gli stakeholder spesso non sanno di quali qualità hanno bisogno, e sotto pressione danno numeri arbitrari. L'architetto porta **valori di riferimento**, lo stakeholder porta i **bisogni**:

> "Oggi gli studenti fanno circa 10 minuti di coda. Una conferma entro 2 s al picco andrebbe bene?" → "Sì, basta che nessuno aspetti alla cassa."

Le interviste producono i **driver architetturali** (vincoli tecnici, vincoli di business, qualità, funzioni di alto livello) e gli **scenari di qualità con priorità**. Un driver senza scenario è un desiderio.

### Quality Attribute Workshop (QAW)

Metodo del SEI, guidato da facilitatori. Coinvolge stakeholder diversi, si fa **presto**, prima che l'architettura sia definita, ed è basato su scenari.

| Passo | Contenuto |
| --- | --- |
| 1. QAW presentation | Scopo, passi e partecipanti |
| 2. Business/mission presentation | Contesto, funzioni, vincoli, qualità note |
| 3. Architectural plan presentation | La visione attuale dell'architetto |
| 4. Identification of drivers | Elenco condiviso dei driver principali |
| 5. Scenario brainstorming | Ognuno propone scenari, almeno uno per ogni driver |
| 6. Scenario consolidation | Si uniscono quelli simili, così i voti non si disperdono |
| 7. Scenario prioritization | Voti pari a circa il **30%** degli scenari, arrotondato per eccesso |
| 8. Scenario refinement | I primi si scrivono nel formato a sei parti |

I primi quattro preparano il terreno, gli altri quattro lavorano sugli scenari. Con 20 scenari consolidati, ogni stakeholder ha $\lceil 0{,}3 \times 20 \rceil = 6$ voti, che può mettere anche tutti sullo stesso.

### Lo Scenario a Sei Parti

| Parte | Domanda | Esempio |
| --- | --- | --- |
| **Source** | Chi genera l'evento? | Uno studente |
| **Stimulus** | Quale evento arriva? | Invia un ordine dall'app |
| **Environment** | In quali condizioni? | Picco del pranzo, fino a 3.000 ordini in 15 minuti |
| **Artifact** | Quale parte è stimolata? | Il servizio degli ordini |
| **Response** | Come reagisce il sistema? | Registra l'ordine e restituisce la conferma |
| **Response measure** | Come si misura? | 95% entro 2 s, nessun ordine confermato va perso |

## 3. Dagli Obiettivi di Business

Il QAW dice **che cosa** vogliono gli stakeholder. Gli obiettivi di business dicono **perché**. Un obiettivo può prendere tre strade:

1. generare un requisito di **qualità** ("rispondere più in fretta dei concorrenti" → prestazioni);
2. imporre un **vincolo** senza qualità ("va coinvolto il team database dell'ateneo");
3. **non avere impatto** architetturale ("ridurre i costi" → rinegoziare l'hosting).

### PALM

**Pedigreed Attribute eLicitation Method** (SEI, Clements e Bass) è un workshop di circa un giorno e mezzo:

| Passo | Contenuto |
| --- | --- |
| 1 | Presentazione di PALM |
| 2 | Business driver, dal management |
| 3 | Architecture driver, dall'architetto |
| **4** | **Raccolta dei business goal**, con le 11 categorie |
| **5** | **Quality attribute potenziali** per ogni obiettivo importante, con misura |
| **6** | **Pedigree** dei driver: quale obiettivo li sostiene? Da dove viene ogni numero? |
| 7 | Conclusione |

I passi 4-6 sono il cuore. Le **11 categorie** servono a stimolare domande, non a classificare: crescita e continuità, obiettivi finanziari, obiettivi personali, responsabilità verso dipendenti, società, stato, azionisti, posizione di mercato, processi di business, qualità e reputazione, cambiamenti dell'ambiente.

Il **business goal scenario** ha sette parti: goal-source, goal-subject, goal-object, environment, goal, goal-measure, **pedigree and value** (confidenza, volatilità, valore). In una frase:

> Per il sistema, `<goal-subject>` desidera che `<goal-object>` raggiunga `<goal>` nel contesto di `<environment>`, e sarà soddisfatto se `<goal-measure>`.

La catena completa è **business goal → quality attribute → scenario → ASR**:

| Livello | MensaApp |
| --- | --- |
| Business goal | Tempo medio di attesa −50% entro un anno (gestore della mensa) |
| Quality attribute | Prestazioni, scalabilità, disponibilità |
| Scenario | 3.000 ordini in 15 minuti, 95% confermati entro 2 s |
| ASR | Conferma al picco entro 2 s. Nessun ordine confermato perso, nemmeno se un worker cade |

:::tip["Perché 2 secondi, e non 4?"]
È la domanda del passo 6. Un numero senza pedigree si può negoziare. Vale anche per il [progetto](../../progetto/): per ogni numero che scrivi devi sapere da dove viene, se dalla traccia o da una tua assunzione.
:::

Un buon ASR esprime un **bisogno misurabile**, non una tecnologia. "Il backend gira su Kubernetes" è una soluzione, oppure un vincolo.

## 4. L'Utility Tree

Raccoglie tutti gli ASR in una gerarchia con priorità. Ha quattro livelli: **Utility** (radice), attributi di qualità, raffinamenti, scenari.

| Attributo | Raffinamento | Scenario | (Valore, Impatto) |
| --- | --- | --- | --- |
| Performance | Latency | 95% degli ordini al picco confermati in ≤ 2 s | (H,H) |
| Performance | Throughput | 3.000 ordini in 15 min senza perdite | (H,H) |
| Availability | Fault recovery | Se PagoPA è fermo, l'ordine è accettato e pagato dopo | (H,H) |
| Modifiability | New canteens | Nuova mensa in ≤ 1 giorno, senza cambiare codice | (H,M) |
| Modifiability | New payment providers | Nuovo fornitore in ≤ 3 giorni-persona | (M,M) |

Ogni foglia ha **due voti** H, M o L: il **valore di business** e l'**impatto architetturale**. Le foglie (H,H) meritano più attenzione.

Che cosa si controlla sull'albero:

- **rami vuoti**: non sono per forza un errore, ma forse manca un ASR;
- **troppi (H,H)**: il sistema è realizzabile? Conviene rinegoziare prima di progettare;
- **foglie ripetute** sotto più attributi: forse l'ASR è troppo ampio e va diviso;
- **revisione** con gli stakeholder.

Se gli stakeholder non sono raggiungibili, l'architetto costruisce l'albero dall'esperienza e lo valida dopo.

## 5. Gestire il Cambiamento

Gli ASR cambiano insieme a mercati, leggi, utenti e tecnologie. Per tenerli vivi:

- utility tree rivisto a ogni iterazione, con id stabili;
- **ADR** che citano l'id dell'ASR a cui rispondono;
- **fitness function**: test automatici sugli ASR (H,H) a ogni build;
- monitoraggio e SLO, per accorgersi quando un ASR deriva.

## Quale Metodo Usare Prima

| Situazione | Metodo |
| --- | --- |
| Capitolato di 300 pagine | Documenti |
| Requisiti presenti, ma nessuno sa perché servono 50 ms | PALM |
| Operations e supporto mai consultati | Interviste o QAW |
| Si decide questa settimana e gli stakeholder non ci sono | Utility tree dall'esperienza |
| Informazioni sparse in cinque documenti | Utility tree |

Con poco tempo si sceglie il metodo che riempie la lacuna più grande.

## Domande di Verifica

<details>
<summary>QAW o PALM? (1) Voti pari al 30% degli scenari. (2) Confidenza, volatilità e valore. (3) Undici categorie. (4) Raffinamento a sei parti. (5) "Perché 40 ms e non 60?"</summary>

1 e 4 sono del **QAW** (passi 7 e 8), 2, 3 e 5 di **PALM** (pedigree, passo 4, passo 6). In entrambi un rappresentante del business parla all'inizio.
</details>

<details>
<summary>App di bike sharing: quali sono ASR? (1) Posizione GPS ogni 30 s su rete NB-IoT. (2) Animazione al primo avvio. (3) Corsa fatturata bene anche se la bici perde la connessione. (4) Dati personali nell'UE. (5) Domanda triplicata la domenica di sole.</summary>

Tutti tranne il 2. Le categorie sono: 1 elementi esterni e rete, 3 rete e dati (buffer locale e riconciliazione), 4 dati e tecnologia (regione di deployment), 5 risorse (scalabilità elastica).
</details>

<details>
<summary>Che cosa fai se metà dell'utility tree è (H,H)?</summary>

È un segnale d'allarme: si ricontrolla il valore con gli stakeholder, si dividono gli ASR troppo ampi e si pianifica per iterazioni.
</details>
