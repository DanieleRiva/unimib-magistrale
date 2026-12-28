---
title: Progetto Facoltativo
description: Regole, punti, requisiti contraddittori, idee, tecnologie, struttura, piano di lavoro e discussione del progetto di Applicazioni Web.
sidebar:
  order: 1
---

## In Breve

| | |
| --- | --- |
| **È obbligatorio?** | No, è **facoltativo** |
| **Che cosa** | Un'applicazione Web, concordata con il docente |
| **Da soli o in gruppo** | Da soli o **in coppia**. La discussione è **individuale** |
| **Punti** | Fino a **4 o 5**, le fonti non concordano |
| **Consegna** | Data **da definire**, orientativamente febbraio 2027 |
| **IA** | Consentita, ma bisogna saper spiegare il codice |

:::caution[Può togliere punti]
La presentazione dice che, se lo studente non sa motivare le scelte e spiegare il codice consegnato, **saranno sottratti dei punti**.
:::

## Le Fonti Si Contraddicono

| | Presentazione, slide 17 | [Syllabus ufficiale](https://elearning.unimib.it/course/info.php?id=69139) |
| --- | --- | --- |
| **Punti** | 5 | Fino a 4 |
| **Chi può farlo** | "Chi ha **frequentato i laboratori**" | Facoltativo, nessun cenno alla frequenza |
| **Gruppo** | Non specificato | Da soli o in coppia |
| **Data** | Orientativamente febbraio 2027 | Non specificata |

La stessa slide dice anche, in generale, che è possibile svolgere progetti che integrano la prova d'esame. **Se non hai frequentato i laboratori, chiedi conferma prima di iniziare.** Il progetto va comunque concordato con il docente.

Bozza di messaggio:

```text
Oggetto: Applicazioni Web - progetto facoltativo

Buongiorno Professore,
sosterrò l'esame totale di Applicazioni Web nella sessione invernale e vorrei
svolgere il progetto facoltativo.

- Il progetto è aperto anche a chi non ha frequentato i laboratori?
- Vale fino a 4 punti, come nel syllabus, o fino a 5, come nella presentazione?
- Qual è la data di consegna, e la discussione può avvenire dopo lo scritto?

La mia idea è (una o due frasi): applicazione React con (API usata), rotte per
elenco e dettaglio, e (funzione principale).

Può andare bene?

Grazie,
...
```

## Che Cosa Ci Si Aspetta

Non esiste un documento di requisiti. L'esempio di riferimento è il [Pokedex](../laboratorio/13-progetto-pokedex/), quindi queste sono le parti che conviene coprire. La tabella è una **mia proposta**.

| Elemento | Priorità | Pagina |
| --- | --- | --- |
| Componenti riusabili, props, state | Essenziale | [JSX, Componenti, Props e State](../laboratorio/05-jsx-componenti-props-state/) |
| Almeno tre rotte, una con parametro, più la 404 | Essenziale | [Routing](../laboratorio/09-routing-in-react/) |
| Dati da un'API con `fetch`, con caricamento ed errori | Essenziale | [AJAX, Fetch e JSON](../laboratorio/07-ajax-fetch-e-json/) |
| Rendering condizionale e liste | Essenziale | [Pokedex](../laboratorio/13-progetto-pokedex/#il-rendering-condizionale) |
| Stile coerente e responsive | Essenziale | [CSS in React](../laboratorio/08-css-in-react/) |
| Pubblicazione online | Consigliato | [Deployment](../laboratorio/12-deployment-e-autenticazione/) |
| Separazione tra logica e vista con custom hook | Consigliato | [MVC e MVVM](../laboratorio/11-pattern-mvc-e-mvvm/) |
| Context per dati globali | Se serve davvero | [useContext](../laboratorio/10-usecontext/) |
| Persistenza con `localStorage` | Consigliato | [ToDo list](../laboratorio/11-pattern-mvc-e-mvvm/#la-todo-list-mvvm) |
| Autenticazione, server Express | Extra | [Gestione studenti](../esercizi/08-gestione-studenti/) |

## Idee

| Idea | API | Perché è adatta | Difficoltà |
| --- | --- | --- | --- |
| **Catalogo di film** con preferiti | OMDb, TMDB | Ricerca, dettaglio, preferiti salvati | Bassa |
| **Ricettario** con filtro per ingrediente | TheMealDB | Dati ricchi, immagini, più filtri | Bassa |
| **Meteo** con città salvate e grafico | Open-Meteo | Non richiede una chiave | Media |
| **Esploratore di Paesi** con quiz | REST Countries | Ricerca, confronto, logica di gioco | Media |
| **Gestione di un esame**: argomenti, scadenze, avanzamento | Server Express proprio | Unisce client e server, REST completa | Media-alta |

Prima di scegliere, controlla che l'API sia ancora attiva, gratuita, e che consenta le richieste dal browser ([CORS](../laboratorio/07-ajax-fetch-e-json/#cors)).

:::tip[Come scegliere]
Meglio un'app **piccola e finita**, con una funzione originale, di una grande e incompleta. Alla discussione conta quanto capisci del tuo codice, non quante righe sono.
:::

## Struttura Consigliata

```text
src/
├── main.jsx
├── App.jsx              # layout e rotte
├── views/               # una pagina ciascuno
├── components/          # parti riusabili
├── viewmodels/          # custom hook con stato e comandi
├── services/            # chiamate alle API, localStorage
└── assets/
```

Separare i **servizi** ha un vantaggio immediato: se l'API cambia, si modifica un solo file.

## Piano di Lavoro

Circa dieci giornate di lavoro, non per forza consecutive.

| Fase | Giorni | Risultato |
| --- | --- | --- |
| **1. Accordo** | Prima di tutto | Idea approvata, data nota |
| **2. Progettazione** | 1 | Schizzo delle pagine, elenco di componenti, stato e rotte |
| **3. Scheletro** | 1 | Vite, repository Git, rotte vuote, **primo deployment** |
| **4. Dati** | 2 | `fetch`, caricamento, errori |
| **5. Funzioni principali** | 3 | L'app fa ciò che deve |
| **6. Rifinitura** | 1-2 | Stile, schermi piccoli, casi limite |
| **7. Consegna** | 1 | README, pulizia, prova della discussione |

Il primo deployment va fatto **subito**, con l'app vuota: gli errori di `base` e di maiuscole si risolvono meglio quando il codice è poco.

### Conviene Farlo?

A gennaio **no**: il [calendario](../esami/#calendario-fino-al-1-febbraio) è già pieno. Lo scritto vale 30 punti, il progetto al massimo 4 o 5.

Decidi **dopo lo scritto del 28 gennaio**, in base a due cose: il voto ottenuto e la data di consegna, che non è ancora nota. Se a febbraio hai già un altro progetto, ha senso solo se i punti cambiano davvero il risultato, o se la consegna è lontana. L'unica cosa da fare subito è **chiedere data e requisiti** al docente.

## Prepararsi alla Discussione

Queste domande riguardano il **tuo** codice. Devi saper rispondere senza cercare:

1. Perché questo dato è uno **stato**, e quest'altro no?
2. Perché lo stato sta in **questo** componente?
3. Che cosa succede, passo per passo, quando clicco qui?
4. Quali sono le **dipendenze** di questo `useEffect`, e che cosa succede se le tolgo?
5. Che cosa vede l'utente se la rete non funziona?
6. Perché hai scelto questa API, questa libreria, questa struttura?
7. Che cosa cambieresti con più tempo?

:::tip[Se usi l'IA]
Per ogni parte generata: leggila, **riscrivila con parole tue** in un commento o a voce, poi prova a modificarla senza aiuto. Se non ci riesci, non è pronta per la discussione.
:::

## Prima di Consegnare

- [ ] Il repository si scarica e parte con `npm install` e `npm run dev`
- [ ] Il sito pubblicato funziona, anche ricaricando una pagina interna
- [ ] Nessuna chiave segreta nel repository, nemmeno nei commit vecchi
- [ ] Nessun errore nella console del browser
- [ ] README con descrizione, tecnologie, avvio, autori
- [ ] Se siete in due, ognuno sa spiegare **tutto** il codice
