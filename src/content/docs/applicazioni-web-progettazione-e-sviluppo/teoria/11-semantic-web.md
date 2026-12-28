---
title: Semantic Web in Breve
description: Sintesi dell'articolo di Tim Berners-Lee, James Hendler e Ora Lassila - XML, RDF, ontologie, agenti e scoperta dei servizi.
sidebar:
  order: 11
---

:::note[Fonte: una lettura, non una lezione]
Questa pagina riassume *The Semantic Web* di Berners-Lee, Hendler e Lassila (*Scientific American*, maggio 2001), nel materiale didattico dell'Argomento 4. **Non ci sono slide** su questi temi, e il programma parla solo di **cenni**. Bastano 15 minuti: concentrati su [Da Ricordare](#da-ricordare).
:::

## Il Problema

Il Web è nato come insieme di **documenti per le persone**. Un programma sa impaginare una pagina, ma non sa **che cosa significa**. Cercando *cook* non distingue un cuoco, una ricetta e una persona che si chiama Cook.

Il **Semantic Web** non è un Web separato: è un'**estensione** di quello attuale, in cui le informazioni hanno un **significato ben definito** e le macchine possono elaborarle. Come il Web, è **decentralizzato**: nessuno impone a tutti le stesse definizioni.

## I Tre Componenti

| Componente | Che cosa aggiunge | Che cosa manca |
| --- | --- | --- |
| **XML** | **Struttura**: ognuno definisce i propri tag | Non dice che cosa **significano** i tag |
| **RDF** | **Significato**, con triple *soggetto - verbo - oggetto* | Due fonti possono usare termini diversi per lo stesso concetto |
| **Ontologie** | **Relazioni tra i termini** e regole per ragionare | |

### RDF e gli URI

Ogni affermazione è una **tripla**, simile a una frase elementare:

```text
<Mike Cook> <è figlio di> <Wendy Cook>
```

Soggetto, verbo e oggetto sono identificati da **URI**. Un URI diverso per ogni concetto evita le ambiguità: l'*indirizzo* di spedizione delle fatture e quello di casa sono due concetti distinti, anche se la parola è la stessa. Chiunque può definire un nuovo concetto, creando il suo URI.

### Le Ontologie

Un'**ontologia** è un documento che definisce in modo formale le relazioni tra i termini. Di solito contiene:

- una **tassonomia**: classi, sottoclassi e relazioni. Un *indirizzo* è un tipo di *luogo*
- delle **regole di inferenza**, per ricavare fatti non scritti. Se un indirizzo è a Ithaca, e Ithaca è nello stato di New York, l'indirizzo è nello stato di New York.

Può anche dichiarare **equivalenze**: il mio *zip code* è il tuo *postal code*. Così un programma può combinare due database nati separatamente.

:::tip[Il computer capisce?]
No. Gli autori precisano che il computer non comprende davvero le informazioni: le **manipola** in modo utile per le persone.
:::

## Gli Agenti

Un **agente** è un programma che raccoglie ed elabora informazioni da più fonti, per raggiungere un obiettivo dell'utente. L'esempio dell'articolo: trovare una clinica per una visita, compatibile con l'assicurazione, la distanza e gli impegni di due persone.

| Servono anche | Perché |
| --- | --- |
| **Scoperta dei servizi** | I servizi pubblicano una descrizione di ciò che fanno, e gli agenti li trovano |
| **Prove** | Un agente può chiedere **come** si è arrivati a una risposta, e verificarla |
| **Firme digitali** | Garantiscono da chi proviene un'informazione |

Gli URI possono indicare anche **oggetti fisici**: un telefono che squilla abbassa il volume di ogni apparecchio che dichiara di averne uno. È l'idea alla base del [Web of Things](../../../cloud-computing/teoria/14-web-of-things/).

:::note[Complemento: com'è andata a finire]
La visione degli agenti universali non si è realizzata come descritta nel 2001. Le idee di base però si usano: i siti inseriscono dati in **JSON-LD** con il vocabolario **schema.org**, letti dai motori di ricerca, ed esistono grandi basi di dati collegati come **Wikidata**.
:::

## Da Ricordare

1. Il Semantic Web **estende** il Web, non lo sostituisce.
2. **XML dà struttura, RDF dà significato, le ontologie mettono in relazione i termini.**
3. RDF usa **triple**, e gli **URI** rendono ogni concetto univoco.
4. Un'ontologia = **tassonomia + regole di inferenza**.
5. Gli **agenti** sfruttano tutto questo per svolgere compiti al posto dell'utente.

## Autotest

**1.** Perché XML non basta per il Semantic Web?

<details>
<summary>Soluzione</summary>

Permette di strutturare i dati con tag propri, ma non dice che cosa significano. Chi scrive il programma deve già saperlo.

</details>

**2.** Due database chiamano lo stesso campo *zip code* e *postal code*. Quale componente risolve il problema?

<details>
<summary>Soluzione</summary>

Un'ontologia, che dichiara equivalenti i due termini.

</details>

**3.** Perché RDF usa gli URI e non semplici parole?

<details>
<summary>Soluzione</summary>

Le parole sono ambigue. Un URI identifica un solo concetto, con una definizione che tutti possono trovare sul Web.

</details>

## Glossario

- **Semantic Web** - Estensione del Web con informazioni dal significato definito.
- **RDF** - Modello che esprime affermazioni come triple.
- **URI** - Identificatore univoco di una risorsa. Gli URL ne sono il tipo più comune.
- **Ontologia** - Definizione formale delle relazioni tra termini.
- **Inferenza** - Ricavare fatti nuovi da fatti e regole.
- **Agente** - Programma che svolge compiti per l'utente senza controllo diretto.
