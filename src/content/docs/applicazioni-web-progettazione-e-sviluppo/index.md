---
title: Applicazioni Web - Progettazione e Sviluppo
description: Appunti e materiale del corso di Applicazioni Web - Progettazione e Sviluppo - Magistrale UNIMIB.
---

Appunti del corso di **Applicazioni Web: Progettazione e Sviluppo** della magistrale in Informatica all'UNIMIB, A.A. 2026/2027. Docenti: **Flavio De Paoli** e **Giuseppe Vizzari** (laboratorio).

:::tip
Naviga le lezioni dalla **sidebar**. Per l'esame totale parti dalla [preparazione all'esame](./esami/), con date, piano di studio e checklist. Il progetto facoltativo ha una [pagina dedicata](./progetto/).
:::

## Contenuti del Corso

Il corso studia i principi delle tecnologie software distribuite (TCP/IP e HTTP) e le architetture delle applicazioni, con particolare attenzione alla parte rivolta all'utente. Comprende una parte pratica su JavaScript, Ajax e React. Si articola su tre aspetti: **concetti**, **modelli** e **pratica**.

| Obiettivo | Contenuti |
| --- | --- |
| **Architettura delle applicazioni Web** | Client/server, HTTP, TCP/IP, modello API/REST |
| **Architettura di app dinamiche** | Modello AJAX, pattern MVC |
| **Progettare e realizzare client** | JavaScript ES6, React (18 negli obiettivi, 19 nei progetti) |
| **Realizzare semplici server** | Node.js |

Il **programma dettagliato** è questo:

| # | Argomento | Stato negli appunti |
| --- | --- | --- |
| I | Concetti base di programmazione con JavaScript | [Teoria 1-6](./teoria/01-fondamenti-di-javascript/) |
| II | Internet, TCP/IP, HTTP, architettura delle applicazioni Web | [Teoria 7](./teoria/07-reti-http-tcp-e-socket/) |
| III | Client: interfacce attive Ajax (HTML5, CSS3, JavaScript) | [Teoria 8](./teoria/08-applicazioni-web-e-ajax/) |
| IV | Server: REST, Node.js | [Teoria 9](./teoria/09-nodejs-ed-express/) e [10](./teoria/10-rest-api/) |
| V | Scambio di informazioni: XML, JSON, Linked Data, RDF | JSON in [Teoria 8](./teoria/08-applicazioni-web-e-ajax/#json), RDF in breve in [Teoria 11](./teoria/11-semantic-web/) |
| VI | Architetture smart: Web of Services, Data, Things | Escluso: nessuna slide |
| VII | Laboratorio: interfacce con React | [Laboratorio 1-13](./laboratorio/01-pagine-web-dinamiche/) |

### Client Classico e AJAX

![](../../../assets/applicazioni-web-progettazione-e-sviluppo/ajax-vs-classico.png)

Nel modello **classico** ogni interazione ricarica una pagina HTML intera. Nel modello **AJAX** un motore JavaScript nel browser fa richieste HTTP in background, riceve dati in XML o JSON e aggiorna solo le parti che variano: sono le applicazioni **single-page**.

| | JavaScript | React |
| --- | --- | --- |
| **DOM** | Manipolato direttamente | Si lavora su un DOM **virtuale** |
| **Stile** | **Imperativo**: scrivi le azioni di modifica | **Dichiarativo**: descrivi cosa vuoi, e React orchestra |
| **Architettura** | A carico del progettista | **Componenti** innestati e riusabili |

In entrambi i casi il flusso parte da un evento: l'utente clicca, viene eseguito il gestore e il DOM cambia, direttamente con JavaScript, o tramite il DOM virtuale con React.

## Modalità d'Esame

- La **prova scritta** si svolge su piattaforma elettronica, con domande chiuse, domande aperte ed esercizi di progettazione e sviluppo, per un massimo di **30 punti**.
- Può essere integrata da una **prova orale**, su richiesta del docente o dello studente, che può alzare o abbassare il voto.
- Un [progetto facoltativo](./progetto/) può dare punti aggiuntivi: **5** secondo la presentazione, che li riserva a chi ha frequentato i laboratori, fino a **4** secondo il [syllabus](https://elearning.unimib.it/course/info.php?id=69139), che non cita la frequenza.

**Voto finale = prova scritta + progetto (se consegnato) + eventuale integrazione orale.**

| Appello | Data e ora | Nota |
| --- | --- | --- |
| Primo | 13/01/2027, 14:00 | **Prove in itinere**, secondo la presentazione |
| **Secondo** | **28/01/2027**, 14:00 | Esame totale |
| **Terzo** | **17/02/2027**, 14:00 | Esame totale |

Iscrizioni, scelta della data e piano di studio sono nella pagina di [preparazione all'esame](./esami/).

**Prove in itinere**: la prima si è svolta il 16/11/2026. Per accedere alla seconda servono almeno **18 punti su 32**, il voto è la **media** delle due, e non ci sono recuperi.

La frequenza è **fortemente auspicata**, per l'eterogeneità delle preparazioni e la mancanza di un libro di testo unico.

:::note[Uso dell'IA]
È consentita per lo studio e per il progetto. I punti del progetto vengono però assegnati dopo una discussione in presenza del codice: chi non sa motivare le scelte e spiegare il codice perde punti.
:::

## Testi di Riferimento

Non c'è un unico testo. Sono consigliati i primi due capitoli di *Reti di calcolatori e Internet* di Kurose e Ross, *REST in Practice*, oltre a tutorial online come [W3Schools](https://www.w3schools.com/js/), la documentazione [MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript) e [Eloquent JavaScript](https://eloquentjavascript.net/).

## Come Sono Organizzati gli Appunti

Ogni lezione segue le slide e si chiude con un **Autotest** con soluzioni e un **Glossario**. Gli esercizi guidati sono nella sezione **Esercizi**, mentre la sezione **Laboratorio** segue le lezioni su JavaScript e React.

- I riquadri **Complemento** contengono materiale non presente nelle slide.
- I riquadri di attenzione intitolati **Slide N** segnalano errori e imprecisioni.

| Appunti | Fonte |
| --- | --- |
| [Fondamenti di JavaScript](./teoria/01-fondamenti-di-javascript/) | JavaScript parte 1, esercizi, Protobject |
| [JavaScript nella Pagina Web](./teoria/02-javascript-nella-pagina/) | JavaScript parte 2 |
| [Funzioni ed Eventi](./teoria/03-funzioni-ed-eventi/) | JavaScript parte 3 |
| [Modifica Dinamica del DOM](./teoria/04-modifica-dinamica-del-dom/) | Esercizio DOM |
| [Stringhe, Array e Oggetti](./teoria/05-stringhe-array-e-oggetti/) | JavaScript parte 4 |
| [Lettura e Scrittura dei Dati](./teoria/06-lettura-e-scrittura-dati/) | Approfondimento |
| [Reti, HTTP, TCP e Socket](./teoria/07-reti-http-tcp-e-socket/) | Argomento 02 |
| [Applicazioni Web e AJAX](./teoria/08-applicazioni-web-e-ajax/) | Argomento 3 |
| [Node.js ed Express](./teoria/09-nodejs-ed-express/) | Argomento 4, prima parte |
| [REST API](./teoria/10-rest-api/) | Argomento 4, seconda parte |
| [Semantic Web in Breve](./teoria/11-semantic-web/) | Articolo nel materiale dell'Argomento 4, nessuna slide |
| [Pagine Web Dinamiche](./laboratorio/01-pagine-web-dinamiche/) | Pagine dinamiche, LabIntro |
| [Recap di JavaScript e jQuery](./laboratorio/02-recap-javascript-e-jquery/) | Lab JavaScript recap |
| [Esercizi Pullquote e ToDo List](./laboratorio/03-esercizi-pullquote-e-todo/) | Esercizio pullquote, boilerplate |
| [Introduzione a React](./laboratorio/04-introduzione-a-react/) | Introduzione a React, TicTacToeReact |
| [JSX, Componenti, Props e State](./laboratorio/05-jsx-componenti-props-state/) | JSX, Component, Props, State |
| [Lifecycle e useEffect](./laboratorio/06-lifecycle-e-useeffect/) | Lifecycle |
| [AJAX, Fetch e JSON](./laboratorio/07-ajax-fetch-e-json/) | AJAX-Fetch-Example, archivi `ajax-examples` e `React_IMDB_Search` |
| [CSS in React](./laboratorio/08-css-in-react/) | CSS |
| [Routing in React](./laboratorio/09-routing-in-react/) | React routing, archivio `my-router-app` |
| [useContext](./laboratorio/10-usecontext/) | useContext, archivio `context-demo` |
| [Pattern MVC e MVVM](./laboratorio/11-pattern-mvc-e-mvvm/) | Pattern UI, archivio `ToDo_list_MVVM` |
| [Deployment e Autenticazione](./laboratorio/12-deployment-e-autenticazione/) | Deployment su GitHub Pages |
| [Progetto Pokedex](./laboratorio/13-progetto-pokedex/) | Presentazione del progetto |
| [Calcolo del Minimo](./esercizi/01-calcolo-del-minimo/) | Esercizi 2022-24 |
| [Disegno su Canvas](./esercizi/02-disegno-su-canvas/) | Esercizio e soluzione |
| [Gioco del 15](./esercizi/03-gioco-del-15/) | Assegnamento, codice e soluzione |
| [Suggerimenti dal Server](./esercizi/04-suggerimenti-dal-server/) | Archivio `hint-server-2026` |
| [Cinema](./esercizi/05-cinema/) | Esercizio e archivio `Cinema` |
| [Gioco del 15 con React](./esercizi/06-gioco-del-15-react/) | Esercizio e bozza di `App.jsx` |
| [Pet Survey](./esercizi/07-pet-survey/) | Argomento 4 |
| [Gestione Studenti](./esercizi/08-gestione-studenti/) | Argomento 4 |

## Materiale Non Incluso

Queste risorse sono elencate su e-learning, ma **non sono nella cartella fornita**:

- Il **quiz "Esempio di esame con domande miste con commento"**: è la risorsa **più utile** per preparare lo scritto.
- Le dispense *Introduzione a Ajax*, *Creare le web app per provare gli esempi delle slide* e *Introduzione alla programmazione*.
- **`tasdServer.zip`**: il server della [gestione studenti](./esercizi/08-gestione-studenti/) da completare. La soluzione negli appunti parte dalle slide.
- L'**esercizio covid** e il **Materiale 2020** sui poligoni, segnalato come non conforme al programma attuale.
- I **video** delle lezioni: pagine dinamiche, esercitazioni React, routing e `useContext`, design pattern, Pokedex.
- Il **testo della consegna** della ToDo list di base: le funzioni richieste sono [ricostruite](./laboratorio/03-esercizi-pullquote-e-todo/#esercizio-todo-list).

## Correzioni Rispetto alle Slide

Il codice JavaScript delle slide è stato eseguito per verificarlo. Il codice React invece ha avuto solo un controllo di sintassi, senza essere eseguito. Gli esercizi con Express sono stati provati con un sostituto di Express scritto per la verifica.

| Dove | Cosa dice la slide | Correzione |
| --- | --- | --- |
| Parte 1, slide 11 | `(4 >== 6)` | Errore di sintassi: `>=` |
| Parte 2, slide 4 | `Console.log` | `console.log` |
| Parte 3, slide 4-5 | Ciclo su `birthYear.length` | L'array si chiama `birthDate` |
| Parte 4, slide 6-7 | Esempi di `pop`, `shift`, `splice` | Validi solo a partire dall'array originale |
| Parte 4, slide 9 | `car[model]` | `car["model"]` |
| Parte 4, slide 9 | La proprietà assume il valore della funzione | Contiene la funzione, va chiamata |
| Parte 4, slide 10 | `new Date()` usato come anno | `new Date().getFullYear()` |
| Parte 4, slide 13 | `x` è sempre il valore dell'indice | Valore con `of`, chiave con `in` |
| **Parte 4, slide 25** | **Minimo con `reduce`** | **Errato: salta il secondo elemento** |
| Parte 4, slide 27 | `> 18` | Esclude chi ha 18 anni: `>= 18` |
| HTTP, slide 18 | RFC 2056 | RFC 2046 |
| HTTP, slide 28 | UDP scompone uno stream | UDP lavora a messaggi |
| HTTP, slide 44-48 | La socket usa una nuova porta | In TCP la porta locale è la stessa |
| HTTP, slide 50 | Ritardo: "banda minima" | Ritardo contenuto |
| HTTP, slide 51 | Web tollerante alle perdite | HTTP usa TCP, affidabile |
| Recap, slide 14 | `authors[length]` | `authors[authors.length]` |
| Recap, slide 16 | `null` e `undefined` sono oggetti | Sono valori primitivi |
| Recap, slide 21 e 25 | `h2` senza classe nell'HTML | Il codice seleziona la classe `menu` |
| Recap, slide 27 | Commento "a block" nel ramo `else` | Il codice imposta `none` |
| Recap, slide 32 | La seconda funzione aggiunge `close` | La rimuove |
| Recap, slide 29-32 | `.toggle` con due funzioni | Rimosso da jQuery 1.9 |
| JSX, slide 15 | Un file `.js` per componente | Con Vite: `.jsx` |
| JSX, slide 32 | `index.html` in `public` | In Vite sta nella radice |
| Lifecycle, slide 6-15 | `ReactDOM.render` | Vecchia sintassi: `createRoot` |
| Lifecycle, slide 21 | `componentWillUnmount` sotto "Updating" | Fase di Unmounting |
| App Web, slide 15 | `action` è un parametro del link | Nei link è `href`, `action` è dei form |
| App Web, slide 50 | Tabella senza intestazione | Aggiunta, con `loadDoc` riutilizzabile |
| Server, slide 6-7 | Ogni callback in un thread autonomo | Il codice JavaScript gira su un solo thread |
| Server, slide 10 | `${hostname}` tra apici singoli | Servono i backtick |
| **Server, slide 13** | **`q.query.month` con `new URL()`** | **`q.searchParams.get('month')`** |
| Server, slide 23 | `response = {...}` | Variabile globale: `const` |
| Server, slide 26 | Rotta `/ab*cd` | In Express 5 cambia significato |
| **Server, slide 30** | **GET e HEAD non idempotenti, OPTIONS e TRACE non safe** | **Tutti e quattro sono safe e idempotenti** |
| Server, slide 50-54 | Bozza della gestione studenti | [Sette correzioni](./esercizi/08-gestione-studenti/#cosa-non-funziona-nella-bozza) |
| Cinema, slide 10 e CSS | `href="href=..."`, `div. image` | [Corretti](./esercizi/05-cinema/#lelenco) |
| Gioco del 15 React, slide 10 | `every` con graffe senza `return` | Non si vince mai |
| **Gioco del 15 React, slide 11** | **Mescola anche lo 0** | **Metà delle partite è irrisolvibile** |
| AJAX-Fetch, slide 25 | JSON Schema con virgola finale | Non è JSON valido |
| CSS, slide 7 | Importa `./style.module.css` | Il file si chiama `LinkButton.module.css` |
| Routing, slide 7 | `Routes` sceglie la prima route | Sceglie la più specifica |
