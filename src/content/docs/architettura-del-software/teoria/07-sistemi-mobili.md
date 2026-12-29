---
title: Sistemi Mobili
description: Le cinque caratteristiche dei sistemi mobili (energia, connettività, sensori e attuatori, risorse, ciclo di vita) e le tattiche collegate.
sidebar:
  order: 7
---

Un sistema è **mobile** se può muoversi continuando a fornire le sue funzioni: smartphone, pacemaker, auto, droni, aerei. Non conta la dimensione. Un termostato a muro non lo è.

| Caratteristica | Problema | Che cosa fa l'architetto |
| --- | --- | --- |
| **Energia** | Fonte limitata | Monitorare la batteria, **ridurre** i consumi, tollerare lo spegnimento |
| **Connettività** | Reti diverse, o assenti | Poche interfacce, passaggio trasparente, lavoro **offline** |
| **Sensori e attuatori** | Misure imprecise, effetti fisici | Fondere i dati, prevedere modi degradati, proteggere i comandi |
| **Risorse** | Peso, volume, calore, costo | Decidere che cosa calcolare a bordo |
| **Ciclo di vita** | Dispositivi lontani | Test reali, aggiornamenti sicuri, log |

## Energia

- Schermo, radio e CPU consumano di più: energia = potenza × tempo.
- **Degradare**, non solo spegnere: con il 15% di batteria il navigatore guida ancora, con meno letture GPS.
- **Raggruppare** le trasmissioni: dopo ogni invio la radio resta attiva alcuni secondi. Va bene per le statistiche, non per gli allarmi.
- Il software può essere interrotto **in ogni momento** senza corrompere i dati: si scrive un file temporaneo e poi si rinomina in modo atomico.

## Connettività

- Si sceglie la rete per volume di dati, distanza, energia e costo. LoRaWAN, per esempio, copre chilometri con pochissima energia, ma invia pochi dati.
- **Offline-first**: l'interfaccia legge e scrive nel database locale. Un motore di sincronizzazione invia le modifiche quando torna la rete, con chiavi di idempotenza e una regola per i conflitti.
- **Modificabilità**: un'interfaccia di trasporto con un adapter per ogni protocollo.
- La rete è sempre considerata **ostile**: TLS, chiavi protette dall'hardware, token brevi, revoca da remoto.

## Sensori e Attuatori

- **Sensor fusion**: il giroscopio è preciso ma deriva nel tempo, l'accelerometro è rumoroso ma non deriva. Insieme danno una stima migliore.
- **Modi degradati** progettati: nominale → degradato → rischio minimo. In galleria, senza GPS, la posizione si stima da ruote e sterzo.
- Privacy sui dati, **autenticazione** su ogni comando che arriva a un attuatore.

## Risorse

- **Offload** nel cloud: conviene con calcoli pesanti e pochi dati. **Mai** per decisioni critiche, come una frenata.
- Dalle auto con una centralina per funzione (70-100) si passa alle **architetture zonali**: pochi computer centrali e nodi per zona. È anche uno dei temi possibili per l'[approfondimento](../../progetto/04-approfondimento/).

## Ciclo di Vita

- L'hardware si sceglie **prima** del software: l'architetto deve entrare presto nella discussione.
- Emulatori per provare molte configurazioni, dispositivi veri per energia e radio.
- Aggiornamenti con **due partizioni (A/B)**: se fallisce, si torna indietro.
- Log in un buffer limitato, inviati quando costa poco, con il consenso dell'utente.

:::note[Che cosa serve per il progetto dei parcheggi]
Sensori silenziosi, modi degradati, lavoro offline e invio a lotti valgono anche per un nodo di parcheggio, che pure non si muove.
:::

## Domande di Verifica

<details>
<summary>Perché raggruppare le trasmissioni fa risparmiare energia?</summary>

Si paga **una sola volta** l'accensione della radio e il tempo in cui resta attiva dopo l'invio.
</details>

<details>
<summary>Quando non conviene l'offload nel cloud?</summary>

Quando la funzione è critica o deve essere immediata, quando i dati da inviare sono molti, o quando la rete può mancare.
</details>
