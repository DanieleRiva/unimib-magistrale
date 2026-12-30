---
title: Guida · Da Next.js a Vite
description: Come trasformare il ricettario in Next.js in un'app Vite con Tailwind e Open Food Facts, passo per passo, con codice provato e tempi.
sidebar:
  order: 2
---

Questa guida porta il ricettario da **Next.js** a **Vite + React + Tailwind**, con gli ingredienti scelti da **Open Food Facts**. Le regole e la consegna sono nella [pagina del progetto](../).

:::note[Che cosa è stato provato]
Il 30 dicembre 2026 ho fatto questa conversione su una **copia** del ricettario: controllo dei tipi, build con Vite e prova nel browser di ricerca, creazione, foto, filtri ed eliminazione.

**Non provati**: i comandi `npm` del passo 1, con le versioni nuove dei pacchetti (la prova usava Vite 7 e un sostituto di React Router), la pubblicazione e la parte su Supabase. Se qualcosa non torna, è più probabile che sia lì.
:::

## In Breve

| | |
| --- | --- |
| **Che cosa si tiene** | Grafica, configurazione di Tailwind, card, filtri, creazione guidata |
| **Che cosa si riscrive** | Lettura e salvataggio dei dati: in Next.js stanno sul server, che Vite non ha |
| **Che cosa è nuovo** | Ricerca dei prodotti, pagina del prodotto, allergeni e calorie |
| **Che cosa si toglie** | Accesso, registrazione, profilo, database |
| **Tempo** | Circa **12-16 ore**, stima mia |

| Passo | Che cosa | Ore | Alla fine |
| --- | --- | --- | --- |
| [1](#1-il-progetto-nuovo) | Progetto nuovo con Vite e Tailwind | 1 | Pagina vuota con i colori giusti |
| [2](#2-la-ricerca-dei-prodotti) | Ricerca e pagina del prodotto | 3-4 | **I tre requisiti obbligatori sono coperti** |
| [3](#3-portare-linterfaccia) | Componenti e rotte del ricettario | 2-3 | L'app si naviga |
| [4](#4-le-ricette-senza-server) | Ricette lette e salvate nel browser | 2-3 | Il ricettario funziona come prima |
| [5](#5-gli-ingredienti-dai-prodotti) | Ingredienti scelti dai prodotti | 1-2 | **La funzione distintiva** |
| [6](#6-allergeni-calorie-e-rifinitura) | Allergeni, calorie, rifinitura | 2 | Versione completa |
| [7](#7-pubblicare) | Pubblicazione | 1 | Indirizzo da consegnare |

:::tip[Perché i prodotti vengono prima]
Il passo 2 non dipende dal vecchio ricettario. Si può fare il **20-22 gennaio** come esercizio per lo scritto: `useState`, `useEffect`, `fetch` e React Router sono argomenti d'esame. Da lì in poi c'è sempre qualcosa di consegnabile.
:::

## Prima di Iniziare

- **Repository nuovo**. Il vecchio ricettario resta com'è, e serve da riferimento.
- **Niente dati veri**: né `.env`, né ricette, nomi o foto di altre persone. Le ricette di esempio si scrivono da capo.
- **Dichiarare il riuso** nel README: quali componenti esistevano già, che cosa è nuovo, dove ha aiutato l'IA.

:::caution[Il codice va capito, non incollato]
Chi non sa spiegare ciò che consegna prende **0 punti**. Qui trovi per intero le parti meccaniche della conversione. Dei componenti nuovi trovi solo il punto delicato: il resto è **da scrivere**, ed è anche ciò di cui si parlerà alla discussione.
:::

## 1. Il Progetto Nuovo

```bash
npm create vite@latest ricettario -- --template react-ts
```

```bash
cd ricettario && npm install react-router-dom@7 formik framer-motion@11 vaul @radix-ui/react-dialog react-parallax-tilt canvas-confetti clsx tailwind-merge lucide-react
```

```bash
npm install -D tailwindcss@3 postcss tailwindcss-animate @types/canvas-confetti
```

**Perché Tailwind 3** e non l'ultima versione: il ricettario usa la 3, e nella 4 la configurazione è diversa. Restando alla 3 si copia e basta.

Dal vecchio progetto si copiano:

| Da | A | Modifica |
| --- | --- | --- |
| `tailwind.config.ts` | uguale | `content` e `plugins`, qui sotto |
| `postcss.config.mjs` | uguale | Nessuna |
| `src/app/globals.css` | `src/index.css` | Nessuna |
| `public/` | uguale | Togliere `sw.js` e le icone di Next e Vercel |

```ts
// tailwind.config.ts: cambiano solo queste righe
import animate from 'tailwindcss-animate';      // al posto dell'import di nextui

content: ['./index.html', './src/**/*.{ts,tsx}'],
plugins: [animate],
```

Il vecchio codice importa con `@/`. Vite va istruito in **due** posti, uno per la build e uno per l'editor:

```ts
// vite.config.ts
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [react()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
```

```json
// tsconfig.app.json, dentro "compilerOptions"
"paths": { "@/*": ["./src/*"] },
"noUnusedLocals": false
```

`noUnusedLocals` va spento **per ora**: i vecchi componenti hanno molti `import React` inutili, e ognuno bloccherebbe `npm run build`. Alla fine si riaccende e si ripulisce.

**Fatto quando**: `npm run dev` mostra un titolo con `className="text-hg bg-bg"` nei colori del ricettario.

## 2. La Ricerca dei Prodotti

### I Tipi

Si parte dai dati. Un ingrediente non è più una riga come `"Pasta 500g"`, ma un oggetto:

```ts
// src/types.ts
export interface Prodotto {
    code: string;
    name: string;
    brand: string;
    image: string | null;
    nutriScore: string | null;      // da "a" a "e"
    allergens: string[];            // vuoto significa "non lo so"
    kcal100: number | null;
}

export type Risultato = Pick<Prodotto, 'code' | 'name' | 'brand' | 'image' | 'nutriScore'>;

export interface Ingrediente {
    text: string;
    quantity: string;               // stringa, perché arriva da un campo di testo
    unit: string;                   // "g", "ml", "pz", "q.b."
    product: Prodotto | null;       // null: scritto a mano
}

export interface Ricetta {
    id: number;
    nome: string;
    slug: string;
    img: string;
    tipo: string;
    difficolta: number;
    piccantezza: number;
    stagioni: string[];
    ingredienti: Ingrediente[];
    dosi: number;
    preparazione: number;
    cottura: number;
    riposo: number;
    tempoTotale: number;
    descrizione: string;
    passaggi: string[];
    autore: string;
}
```

`quantity` resta una stringa perché arriva da un campo di testo, che può essere vuoto.

### Il Servizio

Tutte le chiamate stanno in un solo file. I componenti non sanno che cosa sia Open Food Facts:

```ts
// src/services/openFoodFacts.ts
import type { Prodotto, Risultato } from '@/types';

// "xx:barilla" oppure ["xx:barilla"] diventa "barilla"
const clean = (b: unknown) =>
    [b].flat().filter(Boolean).map((x) => String(x).replace(/^[a-z]{2}:/, '')).join(', ');
const score = (g: unknown) => (/^[a-e]$/.test(String(g)) ? String(g) : null);

const cache = new Map<string, Risultato[]>();   // il servizio accetta 10 ricerche al minuto

export async function searchProducts(text: string): Promise<Risultato[]> {
    const key = text.trim().toLowerCase();
    if (cache.has(key)) return cache.get(key)!;

    const res = await fetch('https://search.openfoodfacts.org/search?langs=it&page_size=20&q=' + encodeURIComponent(key));
    if (!res.ok) throw new Error(`Ricerca non disponibile (${res.status})`);
    const { hits } = await res.json();
    const found = hits
        .filter((p: any) => p.product_name)
        .map((p: any) => ({
            code: p.code,
            name: p.product_name,
            brand: clean(p.brands),
            image: p.image_front_small_url ?? null,
            nutriScore: score(p.nutriscore_grade),
        }));
    cache.set(key, found);
    return found;
}

const FIELDS = 'code,product_name,brands,image_front_small_url,nutriscore_grade,allergens_tags,nutriments';

export async function getProduct(code: string): Promise<Prodotto> {
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${FIELDS}`);
    if (!res.ok) throw new Error(`Prodotto non disponibile (${res.status})`);
    const { product: p } = await res.json();
    return {
        code: p.code,
        name: p.product_name || 'Senza nome',
        brand: clean(p.brands),
        image: p.image_front_small_url ?? null,
        nutriScore: score(p.nutriscore_grade),
        allergens: (p.allergens_tags ?? []).map((a: string) => a.replace(/^[a-z]{2}:/, '')),
        kcal100: p.nutriments?.['energy-kcal_100g'] ?? null,
    };
}
```

La `Map` tiene in memoria le ricerche già fatte: il servizio ne accetta **10 al minuto**.

### I Componenti da Scrivere

| File | Che cosa fa |
| --- | --- |
| `components/ProductCard.tsx` | Mostra un prodotto. Una prop `vista: 'card' \| 'elenco'` cambia le classi, i dati sono gli stessi |
| `components/CercaProdotti.tsx` | Campo di ricerca, pulsante card/elenco, filtri, risultati |
| `pages/Prodotti.tsx` | `CercaProdotti`, con un link "Dettagli" sotto ogni prodotto |
| `pages/Prodotto.tsx` | Rotta `/prodotti/:code`: `useParams`, poi `getProduct(code)` |

Per ora `App.tsx` contiene solo `BrowserRouter` e le due rotte `/prodotti` e `/prodotti/:code`. La versione completa è nel [passo 3](#le-rotte).

`CercaProdotti` si userà in due posti: nella pagina dei prodotti, con un **link**, e nella creazione della ricetta, con un pulsante **Aggiungi**. Per questo riceve da fuori che cosa mostrare sotto ogni prodotto:

```tsx
interface Props {
    /** Che cosa mostrare sotto ogni prodotto: un pulsante o un link. */
    azione: (p: Risultato) => React.ReactNode;
    /** Se presente, permette di usare il testo scritto senza un prodotto. */
    onManuale?: (testo: string) => void;
}
```

Il cuore del componente:

```tsx
const [testo, setTesto] = useState('');
const [prodotti, setProdotti] = useState<Risultato[] | null>(null);     // null: non ho ancora cercato
const [stato, setStato] = useState<'fermo' | 'carico' | 'errore'>('fermo');

async function cerca() {
    if (testo.trim().length < 2 || stato === 'carico') return;
    setStato('carico');
    try {
        setProdotti(await searchProducts(testo));
        setStato('fermo');
    } catch {
        setStato('errore');
    }
}

// stato derivato: non serve un altro useState
const visibili = (prodotti ?? []).filter((p) => (!soloFoto || p.image) && (!nutri || p.nutriScore === nutri));
```

```tsx
<input
    value={testo}
    onChange={(e) => setTesto(e.target.value)}
    onKeyDown={(e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();        // altrimenti Invio può inviare tutta la ricetta
        cerca();
    }}
/>
```

:::caution[Tre errori facili]
- **Cercare a ogni tasto premuto**: è vietato dal servizio. Solo Invio o pulsante.
- **Dimenticare `type="button"`**: dentro un form, un `<button>` senza tipo invia il form.
- **Confondere "nessun risultato" con "non ho ancora cercato"**: per questo `prodotti` parte da `null` e non da `[]`.
:::

![Ricerca dei prodotti con risultati in card](../../../../assets/applicazioni-web-progettazione-e-sviluppo/ricerca-prodotti.jpg)

*La ricerca nella copia di prova. Foto dei prodotti: Open Food Facts, CC BY-SA.*

**Fatto quando**: cerchi "farina 00", passi da card a elenco, filtri, apri un prodotto, e con la rete spenta vedi un messaggio e un pulsante "Riprova". Provalo su **Network → Offline** negli strumenti del browser.

## 3. Portare l'Interfaccia

### Che Cosa Copiare

| Si copia | Non si copia |
| --- | --- |
| `components/`, `constants/`, `lib/utils.ts` | `app/`, `db/`, `middleware.ts`, `next.config.ts`, `drizzle.config.ts` |
| `app/utils/slugify.ts` in `lib/slugify.ts` | `lib/actions/`, `lib/queries/`, `lib/auth*.ts`, `lib/session.ts`, `lib/supabase-admin.ts` |
| Le pagine Home, Ricette e Ricetta, in `src/pages/` | `LoginBtn`, `LogoutBtn`, `ProfiloHeader`, `ProfiloTabs`, `RicettaThumb`, `EditRicettaWizard`, `HomeCard`, `PwaInstaller` |

### Le Sostituzioni

| Next.js | Vite + React Router |
| --- | --- |
| `app/ricette/[slug]/page.tsx` | `<Route path="/ricette/:slug">` |
| `layout.tsx` con `{children}` | Componente `Layout` con `<Outlet />` |
| `<Link href>` | `<Link to>` |
| `useRouter().push()` | `useNavigate()` |
| `await params`, `await searchParams` | `useParams()`, `useSearchParams()` |
| Pagina `async` che legge i dati | `useEffect`, dentro un custom hook |
| `generateMetadata` | `<title>` scritto nel componente: React 19 lo sposta da solo in `<head>` |
| `/genera`, che rimanda a una ricetta a caso | Un pulsante che chiama `navigate()` |
| `"use client"` | Si toglie: qui tutto gira nel browser |

I `Link` e i `useRouter` sono sparsi in una dozzina di file. Invece di riscriverli, si creano **due file** con la stessa forma di prima:

```tsx
// src/components/Link.tsx
import { Link as RouterLink, type LinkProps } from 'react-router-dom';

type Href = string | { pathname?: string; query: Record<string, string> };

/** Come il Link di Next: accetta href, anche come oggetto { pathname, query }. */
const Link = ({ href, ...props }: { href: Href } & Omit<LinkProps, 'to'>) => (
    <RouterLink to={typeof href === 'string' ? href : { pathname: href.pathname, search: '?' + new URLSearchParams(href.query) }} {...props} />
);

export default Link;
```

```ts
// src/lib/navigation.ts
import { useNavigate, useSearchParams as useRouterSearchParams } from 'react-router-dom';

/** Stessa forma di next/navigation, con React Router sotto. */
export function useRouter() {
    const navigate = useNavigate();
    return {
        push: (path: string) => navigate(path),
        replace: (path: string) => navigate(path, { replace: true }),
    };
}

export const useSearchParams = () => useRouterSearchParams()[0];
```

Poi basta cambiare gli import, con "Cerca e sostituisci" dell'editor:

| Cerca | Sostituisci con |
| --- | --- |
| `'next/link'` | `'@/components/Link'` |
| `'next/navigation'` | `'@/lib/navigation'` |

In `FiltriRicette` si tolgono anche `passHref` e `shallow`, che React Router non conosce, e nella creazione guidata la riga `router.refresh()`. In `Header` e `mobileNavbar` spariscono `useSession` e i pulsanti di accesso, ed entra un link a `/prodotti`.

### Le Rotte

```tsx
// src/App.tsx
import { useEffect } from 'react';
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import Error404 from '@/components/Error404';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import MobileNavBar from '@/components/mobileNavbar';
import MobileSpacer from '@/components/mobileSpacer';
import MobileTopBar from '@/components/mobileTopBar';
import Crea from '@/pages/Crea';
import Home from '@/pages/Home';
import Prodotti from '@/pages/Prodotti';
import Prodotto from '@/pages/Prodotto';
import Ricetta from '@/pages/Ricetta';
import Ricette from '@/pages/Ricette';

/** Prende il posto di app/(landing)/layout.tsx: Outlet è il vecchio {children}. */
const Layout = () => {
    const { pathname } = useLocation();
    useEffect(() => { window.scrollTo(0, 0); }, [pathname]);     // Next lo faceva da solo

    return (
        <div className="antialiased bg-bg texture-bg flex flex-col items-center min-h-screen">
            <MobileTopBar />
            <MobileNavBar />
            <Header />
            <MobileSpacer />
            <Outlet />
            <Footer />
        </div>
    );
};

const App = () => (
    <BrowserRouter>
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/ricette" element={<Ricette />} />
                <Route path="/ricette/:slug" element={<Ricetta />} />
                <Route path="/crea" element={<Crea />} />
                <Route path="/prodotti" element={<Prodotti />} />
                <Route path="/prodotti/:code" element={<Prodotto />} />
                <Route path="*" element={<Error404 />} />
            </Route>
        </Routes>
    </BrowserRouter>
);

export default App;
```

:::note[Le graffe nell'useEffect]
`useEffect(() => window.scrollTo(0, 0))` sembra uguale, ma **restituisce** il risultato di `scrollTo`, e React si aspetta una funzione di cleanup. Nella mia prova l'app si bloccava. Con le graffe non restituisce nulla.
:::

**Fatto quando**: tutte le voci del menu cambiano pagina senza ricaricare, e i filtri modificano l'indirizzo.

## 4. Le Ricette Senza Server

In Next.js le ricette arrivano da un database, attraverso il server. Qui si salvano nel **`localStorage`** del browser. È una scelta da spiegare nella documentazione:

| | `localStorage` | Supabase |
| --- | --- | --- |
| **Per provare l'app** | Si apre e funziona | Serve un account di prova |
| **Rischi alla valutazione** | Nessuno | Il piano gratuito mette in **pausa** i progetti poco usati per 7 giorni |
| **Limite** | Ricette visibili solo su quel browser, circa 5 MB | Ricette condivise tra gli utenti |
| **Tempo** | Compreso qui | 3-4 ore in più |

Il consiglio è partire da `localStorage`. Il servizio esterno richiesto è già Open Food Facts, e se avanza tempo c'è l'[extra con Supabase](#extra-accesso-e-ricette-condivise).

### Il Servizio delle Ricette

Le funzioni hanno gli stessi nomi di prima e sono `async` anche se non servirebbe. Così, per passare a un database, si cambierà **solo questo file**.

```ts
// src/services/ricette.ts
import esempi from '@/data/ricette.json';
import { slugify } from '@/lib/slugify';
import type { Ricetta } from '@/types';

const KEY = 'cookbook:ricette';

// Alla prima visita si vedono le ricette di esempio
function leggi(): Ricetta[] {
    const salvate = localStorage.getItem(KEY);
    return salvate ? JSON.parse(salvate) : (esempi as Ricetta[]);
}

function scrivi(ricette: Ricetta[]) {
    localStorage.setItem(KEY, JSON.stringify(ricette));
}

export interface Filtri {
    tipo?: string | null;
    difficolta?: number | null;
    piccantezza?: number | null;
    stagione?: string | null;
    tempo?: number | null;
}

export async function getRicette(f: Filtri = {}): Promise<Ricetta[]> {
    return leggi()
        .filter((r) =>
            (!f.tipo || r.tipo === f.tipo) &&
            (!f.difficolta || r.difficolta === f.difficolta) &&
            (!f.piccantezza || r.piccantezza === f.piccantezza) &&
            (!f.stagione || r.stagioni.includes(f.stagione)) &&
            (!f.tempo || r.tempoTotale <= f.tempo))
        .sort((a, b) => b.id - a.id);
}

export async function getRicettaBySlug(slug: string): Promise<Ricetta | null> {
    return leggi().find((r) => r.slug === slug) ?? null;
}

export type NuovaRicetta = Omit<Ricetta, 'id' | 'slug' | 'tempoTotale'>;

export async function salvaRicetta(dati: NuovaRicetta, id?: number) {
    const altre = leggi().filter((r) => r.id !== id);
    const slug = slugify(dati.nome);
    if (altre.some((r) => r.slug === slug))
        return { success: false, error: 'Esiste già una ricetta con questo nome.' };

    const ricetta: Ricetta = {
        ...dati,
        id: id ?? Date.now(),
        slug,
        tempoTotale: dati.preparazione + dati.cottura + dati.riposo,
    };
    try {
        scrivi([...altre, ricetta]);
        return { success: true, slug };
    } catch {
        return { success: false, error: 'Spazio esaurito: prova con una foto più piccola.' };
    }
}

export async function eliminaRicetta(id: number) {
    scrivi(leggi().filter((r) => r.id !== id));
}
```

`src/data/ricette.json` contiene 6-8 ricette **scritte da te**, almeno una per tipo: chi valuta non deve trovare un'app vuota. Un esempio:

```json
{
    "id": 1, "nome": "Pasta al pomodoro", "slug": "pasta-al-pomodoro", "img": "", "tipo": "primi",
    "difficolta": 1, "piccantezza": 0, "stagioni": ["estate"],
    "ingredienti": [{ "text": "Spaghetti", "quantity": "320", "unit": "g", "product": null }],
    "dosi": 4, "preparazione": 5, "cottura": 20, "riposo": 0, "tempoTotale": 25,
    "descrizione": "Un primo semplice.",
    "passaggi": ["Scalda la passata.", "Cuoci la pasta e condiscila."],
    "autore": "Esempio"
}
```

### Le Pagine

Le tre pagine erano `async`. Un componente nel browser non può esserlo, quindi la lettura passa in un hook:

```ts
// src/hooks/useAsync.ts
import { useEffect, useState } from 'react';

interface Stato<T> { data: T | null; loading: boolean; error: string | null }

/** Esegue una funzione asincrona e ne espone dati, caricamento ed errore. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
    const [stato, setStato] = useState<Stato<T>>({ data: null, loading: true, error: null });

    useEffect(() => {
        let attivo = true;               // false se il componente è stato smontato
        setStato((s) => ({ ...s, loading: true, error: null }));
        fn().then(
            (data) => attivo && setStato({ data, loading: false, error: null }),
            (e) => attivo && setStato({ data: null, loading: false, error: e.message }),
        );
        return () => { attivo = false; };
    }, deps);

    return stato;
}
```

| Prima, in Next.js | Dopo, in Vite |
| --- | --- |
| `const ricette = await getRicette(filtri)` | `const { data, loading, error } = useAsync(() => getRicette(filtri), [params.toString()])` |

La pagina `Ricette` diventa:

```tsx
const Ricette = () => {
    const params = useSearchParams();

    const { data } = useAsync(() => getRicette({
        tipo: params.get('tipo'),
        difficolta: toNumber(params.get('difficolta')),
        piccantezza: toNumber(params.get('piccantezza')),
        stagione: params.get('stagione'),
        tempo: toNumber(params.get('tempo')),
    }), [params.toString()]);          // si ripete quando cambiano i filtri

    const ricette = data ?? [];
    // da qui in poi, il JSX di prima
```

I filtri stanno nell'**indirizzo**, non in uno stato: così un elenco filtrato si può ricaricare o condividere. È un'ottima cosa da raccontare alla discussione.

### Gli Altri Pezzi

- **`SaveButton`**: i preferiti diventano un elenco di `id` in `localStorage`.
- **`ImageUpload`**: la foto non va più su un server. Si rimpicciolisce nel browser e si salva come testo. Nella prova, 754 KB sono diventati 109:

```ts
// src/lib/immagini.ts
/** Riduce la foto e la trasforma in testo, così si può salvare con la ricetta. */
export async function fotoRidotta(file: File, max = 800): Promise<string> {
    const img = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * k);
    canvas.height = Math.round(img.height * k);
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.7);
}
```

- **`Popover` di NextUI**: il pacchetto è stato abbandonato. Serviva solo per la condivisione: si toglie, oppure si usa un `<dialog>`.
- **Immagine mancante**: quella vecchia, con scritto "404", viene da un sito esterno. Meglio un'immagine propria in `public/`.

**Fatto quando**: crei una ricetta, ricarichi la pagina e la ritrovi. Poi la elimini.

## 5. Gli Ingredienti dai Prodotti

Nella creazione guidata (`RicettaWizard.tsx`) cambiano poche righe:

| Dove | Prima | Dopo |
| --- | --- | --- |
| Tipo | `ingredienti: string[]` | `ingredienti: Ingrediente[]` |
| Valori iniziali | `ingredienti: ['']` | `ingredienti: []` |
| Validazione | `v.ingredienti.filter((i) => i.trim()).length === 0` | `v.ingredienti.length === 0` |
| Passo 3 | Il blocco `<FieldArray name="ingredienti">` | `<IngredientiField />` |
| Anteprima | `<li key={k}>{i}</li>` | `<li key={k}>{i.text} {i.quantity} {i.unit}</li>` |

Il nuovo componente riusa `CercaProdotti`. Il punto delicato è la **seconda chiamata**: la ricerca non restituisce gli allergeni, quindi la scheda completa si chiede quando il prodotto viene scelto.

```tsx
// src/components/IngredientiField.tsx, dentro <FieldArray name="ingredienti">
{({ push, remove }) => {
    async function scegli(code: string) {
        setErrore('');
        try {
            const product = await getProduct(code);     // qui arrivano anche gli allergeni
            push({ text: product.name, quantity: '', unit: 'g', product });
        } catch {
            setErrore('Non riesco a leggere questo prodotto. Riprova tra poco.');
        }
    }

    return (
        <>
            {/* DA SCRIVERE: elenco degli ingredienti scelti, con quantità, unità e ✕ che chiama remove(i) */}
            {errore && <p role="alert">{errore}</p>}
            <CercaProdotti
                azione={(p) => <button type="button" onClick={() => scegli(p.code)}>Aggiungi</button>}
                onManuale={(text) => push({ text, quantity: '', unit: 'q.b.', product: null })}
            />
        </>
    );
}}
```

Per i campi dell'elenco, Formik accetta il percorso completo: `` <Field name={`ingredienti[${i}].quantity`} type="number" min="0" /> ``.

`onManuale` serve per sale, acqua o basilico fresco: `product` resta `null` e la ricetta si salva lo stesso, anche se Open Food Facts non risponde.

**Fatto quando**: crei una ricetta con un prodotto cercato e un ingrediente scritto a mano.

## 6. Allergeni, Calorie e Rifinitura

```ts
// src/lib/nutrizione.ts
import type { Ingrediente } from '@/types';

/** Allergeni della ricetta. "incompleti": gli ingredienti di cui non si sa nulla. */
export function allergeni(ingredienti: Ingrediente[]) {
    const presenti = new Set(ingredienti.flatMap((i) => i.product?.allergens ?? []));
    const incompleti = ingredienti
        .filter((i) => !i.product?.allergens.length)      // scritto a mano, o senza dati
        .map((i) => i.text);
    return { presenti: [...presenti], incompleti };
}

/** Calorie stimate: solo per ingredienti in grammi o millilitri con un valore noto. */
export function calorie(ingredienti: Ingrediente[]) {
    const contati = ingredienti.filter((i) => i.product?.kcal100 != null && ['g', 'ml'].includes(i.unit) && Number(i.quantity) > 0);
    const kcal = contati.reduce((s, i) => s + (i.product!.kcal100! * Number(i.quantity)) / 100, 0);
    return { kcal: Math.round(kcal), contati: contati.length, totali: ingredienti.length };
}
```

Sono due funzioni **pure**: niente React, niente rete. Si provano con dati inventati, e a voce si spiegano facilmente.

Nella pagina della ricetta:

- ogni ingrediente con un prodotto diventa un **link** alla sua pagina;
- **"Allergeni indicati"** e, accanto, **"Dati incompleti per: ..."**. Mai "senza allergeni";
- calorie come **stima**, dicendo su quanti ingredienti: "192 kcal, calcolate su 1 di 2 ingredienti".

:::danger[Il caso che inganna]
Nella prova, delle "Uova" di una marca nota risultavano **senza allergeni indicati**. Le uova *sono* un allergene. Se l'app scrivesse "nessun allergene", sarebbe un errore pericoloso.
:::

Poi, in ordine di importanza:

- [ ] Messaggio quando un filtro non trova nulla
- [ ] Fonte dei dati, con link a Open Food Facts e licenza ODbL
- [ ] Icone: verificare la licenza di Icons8, che per l'uso gratuito chiede un link
- [ ] Prova da telefono, e del menu su schermi medi: con la voce "Prodotti", intorno ai 1200 pixel i pulsanti si sovrappongono. Basta `hideText`, o meno spazio tra le voci
- [ ] `noUnusedLocals` riacceso, componenti e pacchetti inutili tolti

## 7. Pubblicare

Su **Vercel**: si importa il repository, e il resto viene riconosciuto da solo. Serve un file, perché `/ricette/pasta-al-pomodoro` esiste per React Router ma non per il server:

```json
// vercel.json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

**GitHub Pages** va bene lo stesso, con `base`, `basename` e `404.html`: vedi [deployment](../../laboratorio/12-deployment-e-autenticazione/#github-pages-e-il-routing). In quel caso i percorsi scritti nel JSX, come `/emptyHeart.png`, vanno corretti a mano.

**Fatto quando**: apri l'indirizzo dal telefono, entri in una ricetta e **ricarichi** la pagina.

## Extra: Accesso e Ricette Condivise

Solo se il resto è finito. In Next.js il server controllava chi poteva modificare una ricetta. Qui il browser parla **direttamente** con il database, quindi il controllo deve stare **nel database**: si chiama *Row Level Security* (RLS).

:::danger[Tre regole]
- Un **progetto Supabase nuovo**, separato da quello del vecchio ricettario.
- Nel codice solo la chiave **`sb_publishable_...`**. La chiave segreta (`sb_secret_...`, un tempo `service_role`) salta tutti i controlli: in Vite, tutto ciò che inizia con `VITE_` è **pubblico**.
- **RLS attiva** su ogni tabella, prima di scrivere il codice.
:::

```sql
create table public.ricette (
    id bigint generated always as identity primary key,
    user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
    nome text not null,
    slug text not null unique,
    img text not null default '',
    tipo text not null,
    difficolta int not null,
    piccantezza int not null,
    stagioni text[] not null default '{}',
    ingredienti jsonb not null default '[]',
    dosi int not null,
    preparazione int not null,
    cottura int not null,
    riposo int not null,
    "tempoTotale" int not null,
    descrizione text not null default '',
    passaggi text[] not null default '{}',
    autore text not null
);

alter table public.ricette enable row level security;

-- chi può usare la tabella
grant select on public.ricette to anon;
grant select, insert, update, delete on public.ricette to authenticated;

-- quali righe può toccare
create policy "tutti leggono" on public.ricette for select to anon, authenticated using (true);
create policy "ognuno crea le sue" on public.ricette for insert to authenticated
    with check ((select auth.uid()) = user_id);
create policy "ognuno modifica le sue" on public.ricette for update to authenticated
    using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "ognuno elimina le sue" on public.ricette for delete to authenticated
    using ((select auth.uid()) = user_id);
```

Poi si riscrive **solo** `services/ricette.ts`, con le stesse funzioni:

```ts
export async function getRicette(f: Filtri = {}): Promise<Ricetta[]> {
    let q = supabase.from('ricette').select('*').order('id', { ascending: false });
    if (f.tipo) q = q.eq('tipo', f.tipo);
    if (f.stagione) q = q.contains('stagioni', [f.stagione]);
    if (f.tempo) q = q.lte('tempoTotale', f.tempo);

    const { data, error } = await q;
    if (error) throw new Error('Non riesco a leggere le ricette.');
    return data as Ricetta[];
}
```

L'accesso usa `supabase.auth.signUp`, `signInWithPassword` e `signOut`, e le pagine di accesso del vecchio ricettario si possono adattare. Per `/crea` serve una [rotta protetta](../../laboratorio/12-deployment-e-autenticazione/#rotte-protette), al posto di `middleware.ts`.

**La prova che conta**: con due account, provare a modificare con il secondo una ricetta del primo. Deve fallire anche chiamando Supabase dalla console del browser, non solo perché il pulsante è nascosto.

Prima di consegnare: un **account di prova** nel README, e un accesso all'app ogni pochi giorni finché il progetto non è valutato, per evitare la pausa.

## Se Qualcosa Non Funziona

| Sintomo | Causa probabile |
| --- | --- |
| Pagina senza stile | `index.css` non importato in `main.tsx`, o `content` sbagliato in `tailwind.config.ts` |
| `Failed to resolve import "@/..."` | Manca l'alias in `vite.config.ts` |
| L'editor segna `@/...` in rosso, ma l'app parte | Manca `paths` in `tsconfig.app.json` |
| `process is not defined` | È rimasto codice del server, o `process.env` al posto di `import.meta.env` |
| `destroy is not a function` | Un `useEffect` restituisce qualcosa che non è una funzione: mancano le graffe |
| Ricerca con errore 429 | Troppe ricerche in un minuto: aspettare |
| Ogni richiesta parte due volte | `StrictMode`, solo in sviluppo: è normale |
| 404 ricaricando una pagina interna | Manca `vercel.json`, o `404.html` su GitHub Pages |
| La ricetta salvata non compare | `localStorage` contiene dati di una versione vecchia: cancellare `cookbook:ricette` in **Application** |

## Domande che Potrebbero Farti

1. Perché hai lasciato Next.js, e che cosa hai perso?
2. Dove finivano prima i dati, e dove finiscono ora?
3. Perché due chiamate a Open Food Facts, e non una?
4. Che cosa succede se il servizio non risponde mentre creo una ricetta?
5. A che cosa serve `attivo` in `useAsync`?
6. Perché i filtri delle ricette stanno nell'indirizzo, e quelli dei prodotti in uno stato?
7. Perché nella ricetta salvi una copia del prodotto e non solo il codice?
