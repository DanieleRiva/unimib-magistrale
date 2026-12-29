---
title: Virtualizzazione
description: Risorse condivise, macchine virtuali, hypervisor, container, Pod e serverless, con i criteri per scegliere.
sidebar:
  order: 5
---

:::note[Già vista in Cloud Computing]
Container, Docker e serverless sono spiegati con più dettaglio nel corso di [Cloud Computing](../../../cloud-computing/). Qui resta il punto di vista dell'architetto.
:::

L'obiettivo è lo stesso da sessant'anni: **isolare** le applicazioni, come se ognuna fosse sola, ma **condividere** la macchina.

| Risorsa | Come si condivide | Come si isola |
| --- | --- | --- |
| **CPU** | Scheduling dei thread | Nessun thread gira senza lo scheduler, grazie al timer hardware |
| **Memoria** | Pagine | Tabella delle pagine per ogni processo |
| **Disco** | File system | Permessi |
| **Rete** | Protocolli | Indirizzi IP e porte |

## Le Tecnologie

| | Macchina virtuale | Container | Serverless |
| --- | --- | --- | --- |
| **Contiene** | Un sistema operativo completo | Applicazione e librerie | Solo il codice della funzione |
| **Condivide** | L'hardware | Il **kernel** | Tutto, gestisce il provider |
| **Immagine** | Alcuni GB | Decine o centinaia di MB, a layer | Gestita dal provider |
| **Avvio** | Decine di secondi o minuti | Meno di un secondo o pochi secondi | Immediato, salvo *cold start* |
| **Isolamento** | **Forte** | Più leggero | Gestito dal provider |

- **Hypervisor di tipo 1**: direttamente sull'hardware, per data center. **Tipo 2**: applicazione sopra un sistema operativo.
- Un **emulatore** traduce le istruzioni di una CPU **diversa**, quindi è più lento.
- Un **Pod** Kubernetes raggruppa container che condividono IP, porte e volumi, sempre sullo stesso nodo.
- In Kubernetes si **dichiara** lo stato desiderato, e i controller lo mantengono.

### Quale Scegliere

| Caso | Scelta |
| --- | --- |
| Software vecchio, certificato solo su Windows Server | VM |
| Codice non fidato di clienti diversi, o moduli del kernel | VM |
| 30 microservizi stateless che scalano col traffico | Container |
| Ambiente pulito per ogni build | Container |
| Funzione breve, stateless, attivata da eventi o poche volte al giorno | Serverless |
| 5.000 richieste al secondo costanti, o stato in memoria | **Non** serverless |

La regola: **la tecnologia più leggera il cui isolamento è sufficiente**.

## Domande di Verifica

<details>
<summary>Perché le funzioni serverless devono essere stateless?</summary>

Perché la piattaforma crea e distrugge gli ambienti a ogni richiesta. Lo stato va in un servizio esterno.
</details>

<details>
<summary>Perché distribuire un container è più veloce che distribuire una VM?</summary>

L'immagine non contiene il sistema operativo completo, e si trasferiscono solo i **layer** cambiati.
</details>
