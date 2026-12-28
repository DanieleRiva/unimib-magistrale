---
title: Deployment su GitHub Pages e Autenticazione
description: Git e GitHub, hosting statico, deployment di un'app React con gh-pages e GitHub Actions, gestione dei segreti, autenticazione con Auth0.
sidebar:
  order: 12
---

Finora tutto è avvenuto nel **tier di presentazione**. Qui vediamo le attività **a cavallo tra l'applicazione e i server**: versioni del codice, rilascio, autenticazione.

## Git, GitHub, GitHub Pages

| Strumento | Che cos'è |
| --- | --- |
| **Git** | Sistema **distribuito** di gestione delle versioni. Si installa sulla propria macchina |
| **GitHub** | Piattaforma proprietaria (Microsoft) che ospita repository Git. **GitLab** è un'alternativa con il software di gestione open source |
| **GitHub Pages** | Servizio di **hosting statico**, con i contenuti presi da un repository |

| Comando | Effetto |
| --- | --- |
| `git init` | Crea un repository nella directory |
| `git add` | Segna i file da includere nel prossimo commit |
| `git commit` | Salva nel repository **locale** |
| `git push` | Invia al repository **remoto** |
| `git pull` | Scarica dal remoto: `fetch` + `merge` |

### Hosting Statico per un'App Dinamica?

Un'app React è **dinamica**, perché viene costruita nel browser dell'utente. Ma i **file che la compongono sono statici**: HTML, CSS, JavaScript. GitHub Pages si limita a consegnarli, come un vecchio web server.

:::tip[Cosa non può fare]
Non esegue codice: niente Node.js, database o segreti lato server.
:::

## Deployment con gh-pages

Servono un'app Vite + React, un repository GitHub, Git e Node.js installati.

**1. Installare il package**:

```bash
npm install --save-dev gh-pages
```

**2. Impostare `base`** in `vite.config.js`:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    base: '/nome-del-repository/',
})
```

Il sito non sta nella radice del dominio, ma in `utente.github.io/nome-del-repository/`. Se `base` è sbagliato, la pagina è **bianca**: il browser cerca JavaScript e CSS nel posto sbagliato.

**3. Aggiungere gli script** in `package.json`:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

**4. Pubblicare** con `npm run deploy`. npm esegue prima `predeploy`, cioè la build, poi carica la cartella `dist` su un branch chiamato `gh-pages`.

**5. Scegliere il branch** `gh-pages` come sorgente, in *Settings → Pages* del repository.

### GitHub Pages e il Routing

Il `BrowserRouter` deve conoscere il prefisso:

```jsx
<BrowserRouter basename={import.meta.env.BASE_URL}>
```

:::note[Complemento: il 404 ricaricando una pagina]
GitHub Pages non trova nessun file per `/pokedex/25`, e risponde 404. Due soluzioni comuni: copiare `index.html` in **`404.html`** dopo la build, così l'app parte comunque, oppure usare **`HashRouter`**, che scrive il percorso dopo `#` e quindi non lo invia al server.
:::

## I Segreti

Un'app che usa un'API può aver bisogno di una **chiave**. Si mette in un file **`.env`**, escluso dal repository con `.gitignore`:

```text
VITE_NEWSAPI_KEY=la-mia-chiave
```

```javascript
const key = import.meta.env.VITE_NEWSAPI_KEY;
```

Vite rende disponibili al codice solo le variabili che iniziano con **`VITE_`**.

:::caution[La chiave si vede comunque]
`.env` tiene la chiave **fuori dal repository**, non fuori dall'applicazione. Durante la build Vite **sostituisce** la variabile con il suo valore: chiunque apra il file JavaScript nel browser può leggerla. Un vero segreto deve stare **su un server**, che chiama l'API per conto del client.
:::

## Deployment con GitHub Actions

**GitHub Actions** automatizza i passaggi di sviluppo, costruzione e rilascio.

| Fase | Che cosa accade |
| --- | --- |
| **Evento** | Un **push** sul branch `main` |
| **Preparazione** | GitHub avvia una macchina, scarica il codice, installa Node e le dipendenze |
| **Build** | `npm run build`, con le chiavi prese dai **secret** del repository |
| **Deploy** | Pubblica `dist`, per esempio con `gh-pages` |

Un esempio di workflow, scritto da me sullo schema delle slide, in `.github/workflows/deploy.yml`:

```yaml
name: Deploy
on:
  push:
    branches: [main]
permissions:
  contents: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run build
        env:
          VITE_NEWSAPI_KEY: ${{ secrets.VITE_NEWSAPI_KEY }}
      - uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

Per pubblicare qui c'è un'azione della comunità al posto del package `gh-pages`. Il workflow non è stato eseguito.

La build gira su **Linux**: gli errori di maiuscole nei nomi dei file, invisibili su macOS e Windows, qui la fanno fallire.

## Autenticazione con Auth0

**Auth0** offre l'autenticazione degli utenti **as a service**: gli utenti possono registrarsi o usare un profilo esistente, come Google. Ha un tier gratuito. Alternative: Appwrite, Frontegg.

![](../../../../assets/applicazioni-web-progettazione-e-sviluppo/auth0-workflow.png)

L'app **non vede mai la password**:

1. L'utente clicca *Login*, e viene **reindirizzato** ad Auth0.
2. Si autentica **sulla pagina di Auth0**.
3. Auth0 lo rimanda all'app con un **codice** temporaneo.
4. La libreria scambia il codice con i **token**.

Il flusso si chiama **Authorization Code con PKCE**, ed è gestito interamente dall'SDK `@auth0/auth0-react`.

:::note[Complemento: a cosa serve PKCE]
Un'app nel browser non può custodire un segreto. Con **PKCE** (*Proof Key for Code Exchange*) l'app genera un valore casuale a ogni login, e ne invia solo l'hash. Per ottenere i token deve poi mostrare il valore originale: chi intercettasse il solo codice non potrebbe usarlo.
:::

### Nel Codice

**`Auth0Provider`** avvolge l'app. È un [Context](../10-usecontext/): rende lo stato di autenticazione disponibile a tutti i componenti.

```jsx
<Auth0Provider
    domain={import.meta.env.VITE_AUTH0_DOMAIN}
    clientId={import.meta.env.VITE_AUTH0_CLIENT_ID}
    authorizationParams={{ redirect_uri: window.location.origin }}
>
    <App />
</Auth0Provider>
```

`domain` e `clientId` **non sono segreti**: identificano l'applicazione, e nel browser sono visibili.

Il custom hook **`useAuth0()`** fornisce:

| Tipo | Nomi |
| --- | --- |
| **Informazioni** | `isAuthenticated`, `isLoading`, `user`, `error` |
| **Funzioni** | `loginWithRedirect()`, `logout()` |

```jsx
function LoginButton() {
    const { isAuthenticated, loginWithRedirect } = useAuth0();
    if (isAuthenticated) return null;            // il bottone scompare
    return <Button onClick={() => loginWithRedirect()}>Log in</Button>;
}
```

### Rotte Protette

```jsx
function ProtectedRoute({ component: Component }) {
    const { isAuthenticated, isLoading } = useAuth0();
    if (isLoading) return <Spinner />;                      // verifica in corso
    if (!isAuthenticated) return <Navigate to="/" replace />;
    return <Component />;
}

<Route path="/pokedex" element={<ProtectedRoute component={Pokedex} />} />
```

Il controllo su `isLoading` è essenziale: subito dopo il caricamento `isAuthenticated` è `false` anche per chi ha una sessione valida. Senza, verrebbe rimandato alla home.

:::caution[Protegge l'interfaccia, non i dati]
Tutto il codice, compresi i dati inclusi nel bundle, è già nel browser dell'utente. Una rotta protetta decide solo **cosa mostrare**. I dati riservati devono stare su un server, che **verifica il token** a ogni richiesta.
:::

## Autotest

**1.** Perché un'app React può stare su un hosting statico?

<details>
<summary>Soluzione</summary>

Perché i file che la compongono sono statici. La parte dinamica avviene nel browser.

</details>

**2.** Dopo il deploy la pagina è bianca, e la console mostra 404 sui file `.js`. Qual è la causa probabile?

<details>
<summary>Soluzione</summary>

Il valore di `base` in `vite.config.js` non corrisponde al nome del repository.

</details>

**3.** Una chiave in `.env` con prefisso `VITE_` è al sicuro?

<details>
<summary>Soluzione</summary>

No. Non è nel repository, ma finisce nel JavaScript prodotto dalla build, leggibile da chiunque.

</details>

**4.** Che cosa fanno `Auth0Provider` e `useAuth0`?

<details>
<summary>Soluzione</summary>

Il primo fornisce lo stato di autenticazione ai componenti figli, con un Context. Il secondo è un custom hook che legge quello stato e offre le funzioni di login e logout.

</details>

**5.** A che cosa serve `isLoading` in `ProtectedRoute`?

<details>
<summary>Soluzione</summary>

A non prendere decisioni mentre la sessione viene ancora verificata: altrimenti un utente autenticato verrebbe reindirizzato.

</details>

**6.** Che cosa scatena il deployment con GitHub Actions?

<details>
<summary>Soluzione</summary>

Un push sul branch `main`.

</details>

## Glossario

- **Deployment** - Rilascio dell'applicazione agli utenti.
- **Hosting statico** - Servizio che consegna file senza eseguire codice.
- **`gh-pages`** - Package che pubblica una cartella su un branch dedicato.
- **`base`** - Prefisso degli URL generati da Vite.
- **GitHub Actions** - Automazione dei flussi di lavoro.
- **`.env`** - File con variabili d'ambiente locali.
- **Auth0** - Servizio esterno di autenticazione.
- **PKCE** - Estensione che protegge il flusso di login nelle app pubbliche.
- **Token** - Credenziale rilasciata dopo il login.
