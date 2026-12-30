import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightThemeNova from 'starlight-theme-nova';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// =============================================================================
//  CORSI
// -----------------------------------------------------------------------------
//  Per aggiungere un nuovo corso:
//    1. Crea la cartella: src/content/docs/<slug-corso>/
//    2. Aggiungi una riga qui sotto: { label: 'Nome Mostrato', dir: 'slug-corso' }
//    3. Scrivi gli .md dentro la cartella - la sidebar si autogenera.
// =============================================================================
const corsi = [
    { label: 'Qualità del Software', dir: 'qualita-del-software' },
];

const sidebarCorsi = [
    {
        label: 'Qualità del Software',
        collapsed: true,
        items: [
            { label: 'Introduzione al corso', link: '/qualita-del-software/' },

            {
                label: '📖 Teoria',
                collapsed: true,
                autogenerate: { directory: 'qualita-del-software/teoria' }
            },

            {
                label: '📝 Assignments',
                collapsed: true,
                items: [
                    {
                        label: '[W3_A1] Category Partition',
                        link: '/qualita-del-software/assignments/w3_a1/soluzione'
                    },
                    {
                        label: '[W4_A2] Structural Testing',
                        link: '/qualita-del-software/assignments/w4_a2/soluzione'
                    },
                    {
                        label: '[W5_A3] Data & Control Dependence',
                        link: '/qualita-del-software/assignments/w5_a3/soluzione'
                    },
                    {
                        label: '[W6_A4] Data-Flow Analysis',
                        link: '/qualita-del-software/assignments/w6_a4/soluzione'
                    },
                    {
                        label: '[W7_A5] Fault-Based Testing',
                        link: '/qualita-del-software/assignments/w7_a5/soluzione'
                    },
                    {
                        label: '[W8_A6] Model-Based Testing',
                        link: '/qualita-del-software/assignments/w8_a6/soluzione'
                    },
                    {
                        label: '[W9_A7] Test Oracles',
                        link: '/qualita-del-software/assignments/w9_a7/soluzione'
                    },
                    {
                        label: '[W10_A8] Symbolic Execution',
                        link: '/qualita-del-software/assignments/w10_a8/soluzione'
                    },
                    {
                        label: '[W10_A9] AI Ethics & Legal QA',
                        link: '/qualita-del-software/assignments/w10_a9/soluzione'
                    },
                    {
                        label: '[W11_A10] Dynamic Symbolic Execution',
                        link: '/qualita-del-software/assignments/w11_a10/soluzione'
                    },
                ]
            },
        ]
    },
    {
        label: 'Sistemi e Servizi di Telecomunicazione',
        collapsed: true,
        items: [
            { label: 'Introduzione al corso', link: '/sistemi-e-servizi-di-telecomunicazione/' },

            {
                label: '📖 Teoria',
                collapsed: true,
                autogenerate: { directory: 'sistemi-e-servizi-di-telecomunicazione/teoria' }
            },

            {
                label: '📝 Esami',
                collapsed: true,
                items: [
                    {
                        label: 'Domande di Esami',
                        link: '/sistemi-e-servizi-di-telecomunicazione/esami/'
                    },
                ]
            },
        ]
    },
    {
        label: 'Architetture Dati',
        collapsed: true,
        items: [
            { label: 'Introduzione al corso', link: '/architetture-dati/' },

            {
                label: '📝 Esami',
                collapsed: true,
                items: [
                    {
                        label: 'Domande di Esami',
                        link: '/architetture-dati/esami/'
                    },
                ]
            },
        ]
    },
    {
        label: 'Teoria della Computazione',
        collapsed: true,
        items: [
            { label: 'Introduzione al corso', link: '/teoria-della-computazione/' },

            {
                label: '📖 Teoria',
                collapsed: true,
                autogenerate: { directory: 'teoria-della-computazione/teoria' }
            },
        ]
    },
    {
        label: 'Cloud Computing',
        collapsed: true,
        items: [
            { label: 'Course introduction', link: '/cloud-computing/' },

            {
                label: '📖 Theory',
                collapsed: true,
                autogenerate: { directory: 'cloud-computing/teoria' }
            },

            {
                label: '🧪 Lab',
                collapsed: true,
                autogenerate: { directory: 'cloud-computing/laboratorio' }
            },

            {
                label: '📝 Exams',
                collapsed: true,
                items: [
                    {
                        label: 'Exam Preparation',
                        link: '/cloud-computing/esami/'
                    },
                    {
                        label: 'Past Partial Exam',
                        link: '/cloud-computing/esami/past-partial-exam/'
                    },
                    {
                        label: 'Dockerfile Exam Practice',
                        link: '/cloud-computing/esami/dockerfile-exam-practice/'
                    },
                    {
                        label: 'Compose Exam Practice',
                        link: '/cloud-computing/esami/compose-exam-practice/'
                    },
                    {
                        label: 'Second Partial Practice',
                        link: '/cloud-computing/esami/second-partial-practice/'
                    },
                ]
            },

            {
                label: '🚀 Final Project',
                collapsed: true,
                autogenerate: { directory: 'cloud-computing/progetto' }
            },
        ]
    },
    {
        label: 'Applicazioni Web',
        collapsed: true,
        items: [
            { label: 'Introduzione al corso', link: '/applicazioni-web-progettazione-e-sviluppo/' },

            {
                label: '📖 Teoria',
                collapsed: true,
                autogenerate: { directory: 'applicazioni-web-progettazione-e-sviluppo/teoria' }
            },

            {
                label: '🧪 Laboratorio',
                collapsed: true,
                autogenerate: { directory: 'applicazioni-web-progettazione-e-sviluppo/laboratorio' }
            },

            {
                label: '🧩 Esercizi',
                collapsed: true,
                autogenerate: { directory: 'applicazioni-web-progettazione-e-sviluppo/esercizi' }
            },

            {
                label: '📝 Esame',
                collapsed: true,
                autogenerate: { directory: 'applicazioni-web-progettazione-e-sviluppo/esami' }
            },

            {
                label: '🚀 Progetto Facoltativo',
                collapsed: true,
                autogenerate: { directory: 'applicazioni-web-progettazione-e-sviluppo/progetto' }
            },
        ]
    },

    {
        label: 'Architettura del Software',
        collapsed: true,
        items: [
            { label: 'Introduzione al corso', link: '/architettura-del-software/' },

            {
                label: '🛠️ Pratica',
                collapsed: true,
                autogenerate: { directory: 'architettura-del-software/pratica' }
            },

            {
                label: '🚀 Progetto d\'Esame',
                collapsed: true,
                autogenerate: { directory: 'architettura-del-software/progetto' }
            },

            {
                label: '📖 Teoria',
                collapsed: true,
                autogenerate: { directory: 'architettura-del-software/teoria' }
            },
        ],
    },
];

export default defineConfig({
    site: 'https://danieleriva.github.io',
    base: '/unimib-magistrale',

    markdown: {
        remarkPlugins: [remarkMath],
        rehypePlugins: [rehypeKatex],
    },

    integrations: [
        starlight({
            title: 'UNIMIB Magistrale',
            logo: {
                src: './src/assets/logo.png',
            },
            favicon: '/favicon.ico',
            customCss: [
                './src/custom.css',
                'katex/dist/katex.min.css'
            ],
            description: 'Appunti e materiale dei corsi della magistrale in Informatica - UNIMIB',
            social: [
                { icon: 'github', label: 'GitHub', href: 'https://github.com/DanieleRiva' }
            ],

            plugins: [
                starlightThemeNova(),
            ],

            // Countdown all'esame, in basso a destra. Le date sono in src/data/scadenze.ts
            components: {
                Footer: './src/components/Footer.astro',
            },

            head: [
                {
                    tag: 'script',
                    content: `
                        function initProgressBar() {
                            let bar = document.getElementById('scroll-progress');
                            if (!bar) {
                                bar = document.createElement('div');
                                bar.id = 'scroll-progress';
                                bar.style.position = 'fixed';
                                bar.style.top = '0';
                                bar.style.left = '0';
                                bar.style.height = '4px';
                                bar.style.backgroundColor = 'var(--sl-color-accent)';
                                bar.style.zIndex = '9999';
                                bar.style.width = '0%';
                                bar.style.transition = 'width 0.1s ease-out';
                                document.body.appendChild(bar);
                            }

                            window.addEventListener('scroll', () => {
                                const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
                                const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
                                if (height > 0) {
                                    const scrolled = (winScroll / height) * 100;
                                    bar.style.width = scrolled + '%';
                                } else {
                                    bar.style.width = '0%';
                                }
                            });
                        }

                        document.addEventListener('DOMContentLoaded', initProgressBar);
                    `
                },

                // --- PWA: installabile come app ---
                { tag: 'link', attrs: { rel: 'manifest', href: '/unimib-magistrale/manifest.webmanifest' } },
                { tag: 'meta', attrs: { name: 'theme-color', content: '#a71e3b' } },
                { tag: 'link', attrs: { rel: 'apple-touch-icon', href: '/unimib-magistrale/icons/apple-touch-icon.png' } },
                { tag: 'meta', attrs: { name: 'apple-mobile-web-app-capable', content: 'yes' } },
                { tag: 'meta', attrs: { name: 'mobile-web-app-capable', content: 'yes' } },
                { tag: 'meta', attrs: { name: 'apple-mobile-web-app-title', content: 'UNIMIB Appunti' } },
                {
                    tag: 'script',
                    content: `
                        if ('serviceWorker' in navigator) {
                            window.addEventListener('load', () => {
                                navigator.serviceWorker
                                    .register('/unimib-magistrale/sw.js', { scope: '/unimib-magistrale/' })
                                    .catch((err) => console.error('SW registration failed:', err));
                            });
                        }
                    `
                }
            ],

            // Mostra nella "On this page" (ToC di destra) i titoli da ## (h2)
            // fino a ##### (h5), così anche i sottotitoli profondi (es. SIP) sono navigabili.
            tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 6 },

            // sidebar: corsi.map(({ label, dir }) => ({
            // 	label,
            // 	collapsed: true,
            // 	autogenerate: { directory: dir },
            // })),
            sidebar: sidebarCorsi,
        }),
    ],
});
