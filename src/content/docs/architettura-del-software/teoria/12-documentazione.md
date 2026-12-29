---
title: Documentazione
description: Usi e lettori, notazioni, viste module, C&C e allocation, comportamento, scelta delle viste, pacchetto di documentazione, docs as code.
sidebar:
  order: 12
---

## Perché Documentare

La migliore architettura è inutile se gli stakeholder non la conoscono, non la capiscono o la fraintendono. La documentazione **parla al posto dell'architetto** quando non è presente: oggi evita di ripetere le stesse risposte, domani conserva le decisioni.

| Uso | Per chi | Esempio |
| --- | --- | --- |
| **Education** | Chi arriva: nuovi sviluppatori, valutatori | Uno stagista deve capire il sistema in una settimana |
| **Communication** | Architetto verso sviluppatori, altri team, futuri architetti | "PaymentAdapter usa un timeout di 3 s e un circuit breaker" |
| **Analysis and construction** | Chi costruisce e chi valuta | Generare i client dall'interfaccia, verificare QA-1 |

Il livello di dettaglio dipende dai lettori: troppo poco e gli sviluppatori indovinano, troppo e nessuno la tiene aggiornata.

## Notazioni

| Famiglia | Esempi | Pro | Contro |
| --- | --- | --- | --- |
| **Informale** | Box e linee su lavagna, draw.io | Veloce, leggibile da tutti | Nessuna analisi formale |
| **Semiformale** | UML 2.5.1, SysML, C4 con legenda | Molto usata, supporto dei tool | Analizzabilità limitata |
| **Formale** | ADL: AADL, Acme | Analisi di latenza e schedulabilità | Costosa da creare e mantenere |

La notazione si sceglie **dalla domanda** a cui deve rispondere: class o package diagram per la struttura del codice, sequence diagram per le interazioni nel tempo, deployment diagram per dove gira e quanto costa, ADL per la latenza end-to-end.

## Le Viste

Una **vista** rappresenta un insieme di elementi architetturali e le relazioni tra loro. Come le piante di un edificio (struttura, idraulica, impianti elettrici), nessuna è "l'edificio". La documentazione è fatta dalle **viste rilevanti più le informazioni che valgono per tutte**.

Ogni vista ha un beneficio e un costo: una vista non aggiornata **inganna**. Si tiene solo se il beneficio supera il costo.

| Vista | Domanda | Elementi | Relazioni | Esempi |
| --- | --- | --- | --- | --- |
| **Module** | Com'è strutturato il codice? | Package, classi, layer | *is part of*, *depends on (uses)*, *is a* | Decomposition, uses, layered, generalization, data model |
| **Component-and-connector** | Come funziona a runtime? | Componenti con porte, connettori con ruoli | *Attachment* tra porte e ruoli | Client-server, shared data, pipe-and-filter, publish-subscribe, microservizi |
| **Allocation** | Dove gira? Chi lo costruisce? | Software ed elementi dell'ambiente | *Allocated to* | Deployment, implementation, work assignment, installation |

A che cosa servono:

- le **module view** sono il progetto del codice: analisi d'impatto, assegnazione del lavoro, budget. **Non** vanno bene per le qualità di runtime;
- le **C&C** spiegano come funziona il sistema e servono a ragionare su prestazioni, disponibilità e sicurezza. I componenti si collegano solo a connettori, e viceversa;
- le **allocation view** servono per prestazioni, disponibilità, sicurezza e organizzazione dei team. L'allocazione può essere **statica** o **dinamica**: in questo caso si documentano trigger, regola e meccanismo (per esempio coda > 500 messaggi → da 2 a 6 worker, con KEDA).

:::note[Documento minimo]
Almeno **una module view e una C&C view**, e per i sistemi più grandi almeno **una allocation view**.
:::

### C&C in UML

I component UML vanno bene per i componenti, e le **porte** (quadratini sul bordo) rendono esplicite le interfacce. I connettori UML invece sono poveri, perché non hanno ruoli né comportamento:

- connettore **semplice** (chiamata, lettura) → linea con stereotipo, per esempio `«call»`;
- connettore **ricco** (coda, broker, event bus) → un component con stereotipo `«connector»`.

### Viste di Qualità

Quando una qualità critica attraversa più strutture, le si dà una vista propria, che **estrae e raccoglie** i pezzi rilevanti: security, communications, exception handling, reliability, performance. È la filosofia di ISO/IEC/IEEE 42010:2022: la vista risponde ai concern degli stakeholder, il **viewpoint** ne fissa le convenzioni.

## Documentare il Comportamento

La struttura dice che cosa sono gli elementi, il comportamento come interagiscono.

| | Trace-oriented | Comprehensive |
| --- | --- | --- |
| Che cosa mostra | **Un** percorso, per uno stimolo in un certo stato | **Tutti** i percorsi |
| Notazioni | Use case, sequence, communication, activity, timing | Macchine a stati |
| Risponde a | "Come funziona il caso normale?" | "Può mai succedere che…?" |

Una traccia mostra che qualcosa **può** accadere. Solo un modello completo mostra che **non può mai** accadere, per esempio che un ordine venga ritirato senza essere pagato.

```java
public enum OrderState {
    PLACED, PAID, IN_PREP, READY, COLLECTED, CANCELLED, EXPIRED;

    // le transizioni della macchina a stati
    private static final Map<OrderState, Set<OrderState>> NEXT = Map.of(
        PLACED,  Set.of(PAID, CANCELLED),
        PAID,    Set.of(IN_PREP),
        IN_PREP, Set.of(READY),
        READY,   Set.of(COLLECTED, EXPIRED));

    public boolean canMoveTo(OrderState to) {
        return NEXT.getOrDefault(this, Set.of()).contains(to);
    }
}
```

## Scegliere le Viste

1. **Tabella stakeholder/viste**: righe gli stakeholder, colonne le viste candidate, celle il livello di dettaglio (H, M, O per overview, −).
2. **Combinare** le viste marginali, cioè quelle con solo overview o pochissimi lettori. La tecnica è l'**overlay**: un unico diagramma con elementi e relazioni di entrambe. Combinazioni naturali sono deployment con C&C, e decomposition con work assignment, uses o layered.
3. **Dare priorità**: si parte dalla decomposition e si va **breadth-first**, perché l'80% dell'informazione spesso basta per lavorare.

### Chi Legge Che Cosa

| Stakeholder | Che cosa gli serve |
| --- | --- |
| Project manager | Decomposition, dipendenze, work assignment |
| Sviluppatore | Sistema intero e, per i suoi elementi, interfacce, dati, vincoli |
| Tester, integratore | Interfacce e comportamento, uses view |
| Manutentore | Decomposition, uses view per l'impatto, motivazioni |
| DevOps | Deployment view, variability guide |
| Analista | I modelli della qualità che studia |
| **Futuro architetto** | Tutto, motivazioni comprese: è il lettore più esigente |

## Il Pacchetto di Documentazione

Ogni vista segue lo stesso modello in **cinque sezioni**:

| Sezione | Contenuto |
| --- | --- |
| **1. Primary presentation** | Di solito un diagramma, **sempre con la legenda** |
| **2. Element catalog** | Elementi e proprietà, relazioni, interfacce, comportamento |
| **3. Context diagram** | Come il sistema interagisce con l'ambiente |
| **4. Variability guide** | Che cosa può variare, e come |
| **5. Rationale** | Perché è fatta così, con le alternative scartate |

Se il diagramma mostra A, B e C, il catalogo deve spiegare che cosa sono A, B e C.

:::caution[L'errore più comune: la legenda mancante]
*"No key, no diagram"*. Chi legge non deve indovinare che cosa significano forme, linee tratteggiate e colori. È anche uno dei [commenti della docente](../../progetto/03-lezioni-dai-progetti-passati/) sui progetti degli anni scorsi.
:::

**Oltre le viste** servono sei parti: documentation roadmap, descrizione di come è documentata una vista, system overview, mapping tra le viste, rationale trasversale, directory (indice, glossario, acronimi).

## In Pratica

- **Docs as code**: Markdown o AsciiDoc nel repository, diagrammi come codice (PlantUML, Structurizr, Mermaid), sito generato in CI. Il rischio dei wiki è allontanarsi dal codice.
- **Release della documentazione**: legate alle milestone. v0.1 con schizzi e ADR all'iterazione 1, v0.9 prima dell'ATAM, v1.0 alla prima release.
- Una modifica è finita quando la documentazione è aggiornata **nella stessa pull request**.

## Domande di Verifica

<details>
<summary>Module, C&C, allocation o quality view? (1) Quali moduli cambiano se cambia la Menu API? (2) Come viaggia un ordine dall'app alla cucina? (3) Quanti worker al picco, e su quali nodi? (4) Quali canali sono cifrati? (5) Quale team fa il PaymentAdapter?</summary>

1. **Module** (uses). 2. **C&C**. 3. **Allocation** (deployment). 4. **Quality** (security). 5. **Allocation** (work assignment: anche i team sono "ambiente").
</details>

<details>
<summary>KitchenWorker e PaymentAdapter possono bloccarsi a vicenda per sempre? Quale notazione serve per rispondere?</summary>

Una **macchina a stati**, cioè un modello completo: provare l'assenza di deadlock richiede tutte le sequenze possibili. Una traccia può solo mostrare che un deadlock accade.
</details>
