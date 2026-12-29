// =============================================================================
//  SCADENZE MOSTRATE NEL COUNTDOWN
// -----------------------------------------------------------------------------
//  - percorso: cartella dentro src/content/docs. Vale anche per le sottocartelle,
//    e vince sempre il percorso più specifico (es. il progetto sul corso).
//  - quando: data e ora con il fuso, +01:00 d'inverno e +02:00 d'estate.
//  - soloData: true se l'orario ufficiale non è indicato. Si conta fino a fine
//    giornata, e l'orario non viene mostrato.
//
//  Le scadenze passate spariscono da sole e lasciano il posto alla successiva.
//  Senza scadenze future il countdown non compare.
// =============================================================================
export interface Scadenza {
    titolo: string;
    quando: string;
    soloData?: boolean;
}

export const scadenze: { percorso: string; date: Scadenza[] }[] = [
    {
        percorso: 'cloud-computing',
        date: [
            { titolo: 'Secondo parziale', quando: '2027-01-13T14:00:00+01:00' },
            { titolo: 'Consegna progetto', quando: '2027-02-01T23:59:00+01:00', soloData: true },
        ],
    },
    {
        percorso: 'cloud-computing/progetto',
        date: [
            { titolo: 'Consegna progetto', quando: '2027-02-01T23:59:00+01:00', soloData: true },
        ],
    },
    {
        percorso: 'applicazioni-web-progettazione-e-sviluppo',
        date: [
            { titolo: 'Esame', quando: '2027-01-28T14:00:00+01:00' },
            { titolo: 'Consegna progetto', quando: '2027-02-12T23:59:00+01:00', soloData: true },
        ],
    },
    {
        percorso: 'applicazioni-web-progettazione-e-sviluppo/progetto',
        date: [
            { titolo: 'Consegna progetto', quando: '2027-02-12T23:59:00+01:00', soloData: true },
        ],
    },
    {
        percorso: 'architettura-del-software',
        date: [
            { titolo: 'Consegna', quando: '2027-02-11T23:59:00+01:00' },
            { titolo: 'Esame', quando: '2027-02-19T09:00:00+01:00' },
        ],
    },
];

/** Scadenze della pagina, in ordine di data. */
export function scadenzePerPagina(id: string): Scadenza[] {
    const trovata = scadenze
        .filter(({ percorso }) => id === percorso || id.startsWith(percorso + '/'))
        .sort((a, b) => b.percorso.length - a.percorso.length)[0];

    return [...(trovata?.date ?? [])].sort((a, b) => Date.parse(a.quando) - Date.parse(b.quando));
}
