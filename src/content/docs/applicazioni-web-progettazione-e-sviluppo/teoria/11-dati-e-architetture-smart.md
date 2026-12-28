---
title: Dati, Linked Data e Architetture di Servizi
description: Complemento sui punti V e VI del programma - XML, JSON, Linked Data, RDF, Web of Services, Web of Data, Web of Things, SOA e cloud-native.
sidebar:
  order: 11
draft: true
---

:::caution[Tutta la pagina è un Complemento]
Questi argomenti sono nel **programma ufficiale** (punti V e VI, e syllabus), ma nella cartella fornita **non ci sono slide** dedicate. Ho scritto questa sintesi a partire dal syllabus e dal materiale di [Cloud Computing](../../../cloud-computing/), che ha lo stesso docente e tratta gli stessi temi. Verifica con il docente quanto pesano all'esame.
:::

## Formati per lo Scambio di Dati

Due applicazioni che comunicano devono accordarsi su un **formato**. Trasformare un oggetto in memoria in un testo da trasmettere si chiama **serializzazione**.

| | XML | JSON |
| --- | --- | --- |
| **Origine** | Linguaggio di **markup**, come HTML ma con tag liberi | Sottoinsieme di JavaScript |
| **Struttura** | Albero di elementi, con attributi | Oggetti e array |
| **Tipi** | Tutto testo, i tipi si definiscono con uno schema | Numeri, stringhe, booleani, null |
| **Schema** | XML Schema, DTD | JSON Schema |
| **Dimensione** | Più verboso: tag di apertura e chiusura | Più compatto |
| **In JavaScript** | Si naviga come un DOM (`responseXML`) | `JSON.parse` e si usa subito |
| **Adatto a** | Documenti, contenuto misto, sistemi legacy | API Web |

```xml
<student id="54321">
  <firstName>Mario</firstName>
  <degree>LM-INF</degree>
</student>
```

```json
{ "id": 54321, "firstName": "Mario", "degree": "LM-INF" }
```

**Differenza tra XML e HTML**: HTML ha tag **fissi**, che descrivono come è fatta una pagina. XML ha tag **definiti da chi lo usa**, che descrivono dati.

### Sintassi e Semantica

Un formato comune garantisce l'**interoperabilità sintattica**: il programma sa *leggere* i dati. Non basta a *capirli*.

Un'API restituisce `{"title": "Match Point"}`, un'altra `{"name": "Match Point"}`. Una persona capisce che si parla dello stesso film, un programma no. Serve un'**interoperabilità semantica**: un vocabolario condiviso.

## Linked Data e RDF

| Termine | Definizione |
| --- | --- |
| **Semantic Web** | Estensione del Web con formati comuni, per uno scambio **significativo** di dati tra macchine. L'idea è di Tim Berners-Lee |
| **Linked Data** | Insieme di buone pratiche per pubblicare e **collegare** dati strutturati sul Web |

I quattro principi dei Linked Data:

1. Usare **URI** come nomi delle cose.
2. Usare URI **HTTP**, così chiunque può cercarle.
3. A chi apre un URI, dare **informazioni utili** in formati standard, come RDF.
4. Includere **link** ad altri URI, per scoprire altre cose.

È la stessa idea del Web di documenti, applicata ai dati: invece di collegare pagine, si collegano **cose**.

### RDF

**RDF** (*Resource Description Framework*) è un **modello dei dati**, non un formato. Ogni affermazione è una **tripla**:

> **soggetto - predicato - oggetto**

```turtle
@prefix dbr: <http://dbpedia.org/resource/> .
@prefix dbo: <http://dbpedia.org/ontology/> .

dbr:Match_Point  dbo:director  dbr:Woody_Allen .
```

- Soggetto e predicato sono **URI**. L'oggetto è un URI o un **valore letterale**.
- Un insieme di triple forma un **grafo** orientato con etichette.
- Lo stesso grafo si può scrivere in più formati: Turtle, RDF/XML, **JSON-LD**.

| Formato | Dove si usa |
| --- | --- |
| **RDFa**, Microdata | Attributi dentro l'HTML. Li leggono i motori di ricerca |
| **JSON-LD** | JSON con un `@context`, che collega le chiavi a un vocabolario |

```json
{
  "@context": "https://schema.org",
  "@type": "Movie",
  "name": "Match Point",
  "director": { "@type": "Person", "name": "Woody Allen" }
}
```

Senza la riga `@context` è un JSON qualunque. Con quella riga, `name` significa esattamente `https://schema.org/name`.

Esempi più ampi, i knowledge graph e DBpedia sono negli [appunti di Cloud Computing](../../../cloud-computing/teoria/14-web-of-things/#the-semantic-web-of-things).

## I Paradigmi del Web

| Paradigma | Che cosa si espone sul Web | Per chi | Tecnologie |
| --- | --- | --- | --- |
| **Web of Documents** | Pagine | Persone | HTML, HTTP, URL |
| **Web of Services** | **Funzionalità** | Programmi | API REST, SOAP |
| **Web of Data** | **Dati** collegati | Programmi | RDF, Linked Data |
| **Web of Things** | **Oggetti fisici** | Persone e programmi | REST, WebSocket, JSON-LD |

L'idea comune è **riusare l'architettura del Web**: URI per identificare, HTTP per comunicare, link per collegare. Nel [Web of Things](../../../cloud-computing/teoria/14-web-of-things/#web-of-things), per esempio, un sensore di temperatura è una risorsa: `GET /sensors/temperature`.

## Architetture Orientate ai Servizi

Un **servizio** è una funzionalità autonoma, accessibile in rete attraverso un'interfaccia. Il **service-oriented computing** costruisce applicazioni **componendo servizi**, anche di organizzazioni diverse.

La **SOA** (*Service-Oriented Architecture*) definisce tre ruoli:

| Ruolo | Che cosa fa |
| --- | --- |
| **Provider** | Realizza il servizio e ne **pubblica** la descrizione |
| **Registry** | Conserva le descrizioni |
| **Consumer** | **Cerca** un servizio, poi si **collega** e lo usa |

Le proprietà principali: **accoppiamento debole**, contratto esplicito, riuso, autonomia, componibilità.

| | Servizi SOAP | API REST |
| --- | --- | --- |
| **Centrati su** | **Operazioni** | **Risorse** |
| **Interfaccia** | Diversa per ogni servizio, descritta in WSDL | **Uniforme**: i metodi HTTP |
| **Formato** | XML | Qualsiasi, di solito JSON |
| **HTTP** | Solo **trasporto** | **Protocollo applicativo** |

### Cloud-Native

Un'applicazione **cloud-native** è progettata per sfruttare il cloud:

- **microservizi** piccoli e indipendenti
- eseguiti in **container**
- gestiti da un **orchestratore** come Kubernetes
- rilasciati di continuo, con pratiche **DevOps**.

Per un'applicazione Web, il cloud offre scalabilità, rilascio semplice e servizi pronti, come i database o l'[autenticazione](../../laboratorio/12-deployment-e-autenticazione/). Il syllabus chiede solo **cenni**. Per approfondire: [Microservices](../../../cloud-computing/teoria/09-microservices/), [modelli di servizio](../../../cloud-computing/teoria/01-introduzione-al-cloud/#service-models).

### Record, Engagement, Insight

Le architetture smart combinano tre tipi di sistema:

| Sistema | Scopo | Esempio |
| --- | --- | --- |
| **System of Record** | Conserva i dati ufficiali, privilegia correttezza e stabilità | Gestionale, cartella clinica |
| **System of Engagement** | Interagisce con le persone, privilegia esperienza e velocità di cambiamento | App, sito Web |
| **System of Insight** | Analizza i dati e produce conoscenza | Analisi predittiva |

Le applicazioni di questo corso sono soprattutto **systems of engagement**. Il confronto completo è in [Service Science](../../../cloud-computing/teoria/08-service-science/#systems-of-systems).

## Autotest

**1.** Perché oggi per le API si preferisce JSON a XML?

<details>
<summary>Soluzione</summary>

È più compatto, ha tipi di base e in JavaScript si converte direttamente in un oggetto. XML resta adatto a documenti e contenuto misto.

</details>

**2.** Che differenza c'è tra interoperabilità sintattica e semantica?

<details>
<summary>Soluzione</summary>

Con la prima i sistemi condividono il formato, e sanno leggere i dati. Con la seconda condividono anche il significato, attraverso un vocabolario comune.

</details>

**3.** RDF è un formato?

<details>
<summary>Soluzione</summary>

No, è un modello dei dati basato su triple. Si può scrivere in più formati: Turtle, RDF/XML, JSON-LD.

</details>

**4.** Scrivi come triple: "Mario Rossi segue il corso Applicazioni Web, che dura 60 ore".

<details>
<summary>Soluzione</summary>

`<Mario Rossi, segue, Applicazioni Web>` e `<Applicazioni Web, durata in ore, 60>`. Nella seconda l'oggetto è un valore letterale.

</details>

**5.** In che senso REST usa HTTP come protocollo applicativo, e SOAP no?

<details>
<summary>Soluzione</summary>

REST usa il significato di metodi e codici di stato di HTTP. SOAP usa HTTP solo per trasportare messaggi XML, e l'operazione da eseguire è scritta nel messaggio.

</details>

**6.** Che cosa accomuna Web of Services, Web of Data e Web of Things?

<details>
<summary>Soluzione</summary>

Riusano l'architettura del Web, cioè URI, HTTP e link, per esporre rispettivamente funzionalità, dati collegati e oggetti fisici.

</details>

## Glossario

- **Serializzazione** - Conversione di una struttura in memoria in un formato trasmissibile.
- **XML** - Linguaggio di markup con tag definiti dall'utente.
- **Semantic Web** - Web in cui le macchine interpretano il significato dei dati.
- **Linked Data** - Buone pratiche per pubblicare dati collegati.
- **RDF** - Modello dei dati basato su triple.
- **JSON-LD** - JSON con un contesto semantico.
- **SOA** - Architettura orientata ai servizi.
- **Cloud-native** - Applicazione progettata per il cloud.
