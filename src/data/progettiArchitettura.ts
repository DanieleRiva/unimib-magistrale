// Materiali di Architettura del Software aperti dal componente <Apri />.
//
// Le tracce della docente sono in public/tracce/. I progetti degli studenti NO:
// contengono nomi, matricole e commenti, e questo sito è pubblico. Si aprono su
// Moodle, con il proprio login, e qui si indicano solo con una sigla.
//
// Ogni pulsante apre la cartella Moodle dell'anno, ricavato dalla sigla. Se per un
// anno manca la cartella, si apre la pagina del corso.

export const CORSO_MOODLE = 'https://elearning.unimib.it/course/view.php?id=68858';

/** Cartelle di "Esempi di progetti", una per anno. */
export const cartelle: Record<string, string> = {
    '22': 'https://elearning.unimib.it/mod/folder/view.php?id=1668674',
    '23': 'https://elearning.unimib.it/mod/folder/view.php?id=1668673',
    '24': 'https://elearning.unimib.it/mod/folder/view.php?id=1668672',
    '25': 'https://elearning.unimib.it/mod/folder/view.php?id=1668922',
};

export interface Progetto {
    /** Dove si trova su Moodle, senza nomi di persone. */
    file: string;
}

export const progetti: Record<string, Progetto> = {
    '22-A': { file: '22-23, file "ArchiSM_…", 59 pagine' },
    '22-B': { file: '22-23, file "Documentazione_…", 32 pagine' },
    '22-C': { file: '22-23, file "Presentazione_…", 61 pagine' },
    '23-A': { file: '23-24, file "07_…Gruppo_FTS", 40 pagine' },
    '23-B': { file: '23-24, file "10_…InforMAT_report…", 40 pagine' },
    '23-C': { file: '23-24, file "17_…Gruppo-SEA", 46 pagine' },
    '24-A': { file: '24-25, file "01_Software Architecture Project", 62 pagine' },
    '24-B': { file: '24-25, file "PresentazioneProgetto…", 47 pagine' },
    '24-C': { file: '24-25, file "Progetto-…", 54 pagine' },
    '25-A': { file: '25-26, file "Annotated_Relazione…", 52 pagine' },
    '25-B': { file: '25-26, file "documentazione_progetto…", 43 pagine' },
};
