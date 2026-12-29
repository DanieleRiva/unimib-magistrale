---
title: Competenze Architetturali
description: Duties, skills e knowledge dell'architetto, competenza dell'organizzazione, mentoring.
sidebar:
  order: 15
---

## Persone e Organizzazione

Una buona architettura è un risultato condiviso: **architetti competenti + organizzazione competente**.

## La Competenza delle Persone

Si regge su tre elementi: *skill* e *knowledge* sostengono i *duty*.

| Elemento | Che cosa è | Esempio |
| --- | --- | --- |
| **Duty** | Un'attività di cui sei responsabile | Documentare l'architettura |
| **Skill** | Una capacità | Scrivere con chiarezza |
| **Knowledge** | Qualcosa che sai | ISO/IEC/IEEE 42010, viste e notazioni |

Lo stesso argomento può comparire due volte: valutare con l'ATAM è un duty, conoscerne i nove passi è knowledge.

### Duty

| Tecnici | Non tecnici |
| --- | --- |
| **Architecting**: creare, valutare, documentare, trasformare sistemi esistenti | **Management**: sostenere il progetto e le persone |
| **Altre attività del ciclo di vita**: requisiti, tecnologie future, scelta di strumenti | **Organization and business**: selezione, strategia, processi aziendali |
| | **Leadership and team building**: mentoring, revisioni, guida tecnica |

I compiti non tecnici occupano gran parte del tempo. Nella settimana tipo della slide, solo due attività su otto sono "architecting" in senso stretto.

### Skill

- **Communication**: verso l'esterno (presentare, scrivere, convincere), verso l'interno (ascoltare, intervistare, negoziare).
- **Interpersonal**: lavoro di squadra, ricerca del consenso.
- **Work**: leadership, gestione del carico, visione strategica, gestione dell'informazione e dell'imprevisto (tollerare l'ambiguità, pensare in astratto).

Comunicare significa **partire da che cosa deve decidere chi ascolta**. Lo stesso fatto, "l'ambiente di test di PagoPA arriva 4 settimane dopo", diventa:

| Interlocutore | Messaggio | Che cosa decide |
| --- | --- | --- |
| Rettorato | I pagamenti online partono a marzo, nessun costo in più | Comunicazione agli studenti |
| Project manager | I pagamenti slittano di 4 settimane, il resto no: rilasciamo prima il resto | Piano e release |
| Sviluppatori | Programmate contro `PaymentGateway` e usate il finto adapter | Lo sprint corrente |

### Knowledge

- **Computer science**: pattern, tattiche, viste, ingegneria del software, linguaggi.
- **Tecnologie e piattaforme**: specifiche (cloud, container) e direzione del settore.
- **Contesto organizzativo**: dominio e norme (GDPR), standard, azienda, gestione.

La conoscenza invecchia in fretta. Uno strumento per tenerla visibile è il **technology radar**, con quattro anelli: *adopt*, *trial*, *assess*, *hold*.

### Skill Gap o Knowledge Gap?

| Sintomo | Che cosa manca |
| --- | --- |
| Progetto eccellente, ma nessuno legge le sue 40 pagine | **Skill**: comunicazione |
| Ha scelto una libreria senza release dal 2019 | **Knowledge**: tecnologia |
| Rimanda sempre la scelta tra due broker | **Skill**: decidere nell'ambiguità |
| Salva lo storico dei pasti senza pensare al GDPR | **Knowledge**: dominio e norme |
| Un microservizio per schermata con tre sviluppatori | **Knowledge**: i pattern hanno un costo |

Per migliorare: **esperienza** nei duty, **pratica** per le skill, **studio** per la knowledge. Lo studio da solo non basta.

L'esperienza può essere **di prima mano** (profonda, ma lenta e costosa) o **di seconda mano** (mentori, post-mortem, ADR altrui, libri: veloce, gli errori li hanno già pagati altri).

## La Competenza dell'Organizzazione

Secondo Bass et al. è la capacità di **far crescere, usare e sostenere** le competenze necessarie a livello di individuo, team e organizzazione, per produrre architetture a costo accettabile allineate agli obiettivi di business.

| Persone | Processo | Tecnologia |
| --- | --- | --- |
| Assumere architetti, percorso di carriera | Pratiche comuni, responsabilità chiare | Repository di architetture e design concept |
| Mentoring, formazione, certificazioni | Architecture review board | ADR e docs as code |
| Riconoscimento e visibilità | Architetti coinvolti nella definizione dei prodotti | Technology radar, fitness function riusabili |

La stessa architetta, con le stesse capacità, in un'organizzazione senza queste pratiche deve prima combattere con l'organizzazione.

## Diventare un Architetto Migliore

**Farsi guidare** e **guidare gli altri**. Il mentore non deve essere per forza un collega. E insegnare un concetto è la prova che lo hai capito davvero.

Una buona revisione corregge il codice di oggi e lo sviluppatore di domani: spiega il perché, collega la decisione (per esempio un ADR) e offre aiuto, invece di scrivere solo "layering sbagliato".

:::tip[Per il colloquio di coppia]
Il suggerimento della slide è perfetto per preparare l'esame: spiega al tuo compagno una scelta del progetto che ha fatto lui. Se ti blocchi, hai trovato che cosa ripassare.
:::

## Domande di Verifica

<details>
<summary>Duty, skill o knowledge? (1) Conoscere il teorema CAP. (2) Facilitare una riunione con dodici stakeholder. (3) Scegliere il message broker. (4) Restare efficaci sotto pressione.</summary>

1. Knowledge. 2. Skill. 3. Duty. 4. Skill.
</details>

<details>
<summary>Persone, processo o tecnologia? (1) Architecture review board. (2) Catalogo di reference architecture. (3) Percorso di carriera. (4) Conferenza interna annuale.</summary>

1. Processo. 2. Tecnologia. 3. Persone. 4. Processo, anche se fa crescere le persone.
</details>
