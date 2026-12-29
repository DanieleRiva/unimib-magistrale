---
title: Interfacce
description: Interfacce fornite e richieste, interazioni dirette e indirette, sintassi e semantica, evoluzione, RPC, gRPC, REST, formati ed errori.
sidebar:
  order: 4
---

## Che Cos'è un'Interfaccia

È il **confine** attraverso cui un elemento interagisce con gli altri. Non solo l'`interface` di Java: anche API Web, topic di messaggi, formati di file, riga di comando, interfaccia grafica.

Tre punti fermi:

1. ogni elemento ha un'interfaccia;
2. è **a due vie**: ciò che **fornisce** e ciò che **richiede**;
3. la stessa interfaccia può servire più **attori**.

In Java le interfacce fornite si implementano, quelle richieste arrivano dal costruttore, così si possono sostituire.

### Interazioni Dirette e Indirette

| Dirette | Indirette |
| --- | --- |
| Chiamate, messaggi, stream | Database, file, cache o configurazione **condivisi** |
| Visibili nell'architettura | Dipendenze **nascoste** |

Due servizi che usano la stessa tabella dipendono l'uno dall'altro, anche se non si chiamano mai.

### Sintassi e Semantica

La **sintassi** è la firma. La **semantica** è l'effetto: vincoli sui valori, cambi di stato, eventi generati, errori. Quasi tutto ciò da cui gli attori dipendono è semantica.

Una risorsa può essere un'**operazione**, un **evento** o una **proprietà** (unità di misura, permessi, limiti).

## Progettare e Far Evolvere

Ogni risorsa esposta è una promessa: aggiungerla dopo è facile, toglierla no. **Nel dubbio, non esporla.**

| Principio | Significato |
| --- | --- |
| **Minima sorpresa** | Niente effetti inattesi: `getBalance()` non addebita commissioni |
| **Interfacce piccole** | Scambiare solo ciò che serve |
| **Accesso uniforme** | Non rivelare dettagli interni: non `getUserFromRedisCache()` |
| **DRY** | Poche primitive componibili, non dieci varianti |
| **Segregazione** | Un'interfaccia per ogni classe di attori |

Per cambiare senza rompere: **deprecare** con anticipo, **versionare**, **estendere** (con un mediatore, se l'estensione è incompatibile).

| Modifica | Rompe? | Versione |
| --- | --- | --- |
| Correzione senza cambiare il contratto | No | PATCH |
| Operazione o campo **facoltativo** in più | No | MINOR |
| Campo obbligatorio, rinomina, rimozione, nuovo tipo o unità | **Sì** | MAJOR |
| Stessa firma, semantica diversa | **Sì, e non si vede** | MAJOR |

## Gli Accordi di un'Interfaccia

Servono quattro accordi: **ambito**, **stile di interazione**, **formato dei dati**, **gestione degli errori**.

Per l'ambito si usa spesso un **gateway**: autentica, limita, instrada, traduce e aggrega. Un *Backend for Frontend* è un gateway per ogni tipo di client.

### RPC, gRPC, REST

Una chiamata remota **non è** una chiamata locale: ha latenza, può fallire a metà e copia i parametri.

| | RPC classico | gRPC | REST |
| --- | --- | --- | --- |
| **Idea** | Procedura remota come locale | RPC con contratto, su HTTP/2 | Risorse e interfaccia uniforme HTTP |
| **Contratto** | IDL o interfaccia del linguaggio | File `.proto` | URI, OpenAPI |
| **Dati** | Testo o binario | Protocol Buffers | Di solito JSON |
| **Adatto a** | Sistemi esistenti | Servizi interni, streaming, bassa latenza | API pubbliche |

In REST ogni metodo ha una semantica: `GET` è sicuro, `GET`, `PUT` e `DELETE` sono **idempotenti**, `POST` no. Conta per retry e cache.

Oltre a questi: **eventi** (un editore, molti iscritti, nessun accoppiamento temporale), **GraphQL** (il client sceglie i campi), **streaming** (WebSocket, Server-Sent Events).

### Formati

| | XML | JSON | Protocol Buffers |
| --- | --- | --- | --- |
| Leggibile | Sì, verboso | Sì | **No**, binario |
| Schema | XSD | JSON Schema | `.proto` |
| Prestazioni | Basse | Medie | **Alte** |

Si confrontano su: espressività, interoperabilità, prestazioni, accoppiamento implicito, trasparenza.

### Errori

L'interfaccia deve dire **come** falliscono le operazioni: eccezioni, codici di stato, valori particolari, e se l'attore può riprovare. Un errore silenzioso viola la minima sorpresa.

## Domande di Verifica

<details>
<summary>Un job scrive un CSV in una cartella condivisa, una dashboard lo legge ogni ora. Interazione diretta o indiretta?</summary>

**Indiretta.** Formato e tempi sono un contratto nascosto.
</details>

<details>
<summary>Quale stile? (1) API pubblica degli orari dei treni. (2) Servizi interni con migliaia di chiamate al secondo. (3) Un ordine spedito va notificato a tre servizi.</summary>

1. **REST**. 2. **gRPC**. 3. **Eventi**.
</details>
