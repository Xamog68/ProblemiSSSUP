# Base storica di statistiche aggregate (2012–2026)

**Stato: da verificare prima della pubblicazione nel visualizzatore.** Questa cartella è una base numerica versionabile, distinta dalle schede redazionali `SA_*.json` e dai file web derivati `sito/dati/statistiche/`.

## Provenienza e privacy

Fonte privata: `voti2012-2026.zip` recuperato da Giuseppe, conservato fuori da Git su Air2020 in `fonti-locali/concorsi/riconciliazioni/2026-12-25_giuseppe/` e destinato all'Operazione Valigia al ritorno. SHA-256 della fonte: `72a822e16fd4cfac417d92787f50b4de654ef1ee74234a55b481ad84dcc2bc72`.

I file versionabili **non contengono righe individuali**, identificativi, nomi, collegamenti fra punteggi per persona o graduatorie nominative. Comprendono esclusivamente aggregati; rimuovere identificativi senza aggregare non garantirebbe l'anonimato. Non aggiungere qui i fogli originali, esportazioni per candidato o verbali delle correzioni.

## File

- `aggregati_2012_2026.json`: base strutturata con copertura, conteggi e metadati.
- `aggregati_per_problema_2012_2026.csv`: 41 righe anno/problema, scala originale e valori osservati.
- `sottodomande_2020_1.csv`: per (a),(b),(c) numero di valutazioni, credito positivo, punteggio 5/5 osservato e media.

## Limiti scientifici

1. Il 2015 manca; per il 2016 ci sono solo 69 posizioni di graduatoria, **senza punteggi per problema**.
2. I record presenti nelle fonti non coincidono necessariamente con tutti i partecipanti ufficiali; 2018, ad esempio, comprende solo 36 record.
3. I voti mancanti non vanno contati come zero. Nel 2021 ci sono 122 identificativi ma solo 101 righe con tutti e tre i punteggi; nel 2022 92 righe complete su 93.
4. `massimo_osservato` **non significa** voto massimo teorico. I criteri di valutazione possono variare: 2018 usa punteggi su 30, il primo problema 2024 una scala diversa dagli altri, 2026 richiede attenzione alle normalizzazioni.
5. I 5/5 nei sottopunti del problema 2020.1 sono conteggi della griglia di correzione, non automaticamente una valutazione editoriale di "sostanzialmente completo".
6. Le classifiche Top 5/10/20 non vengono aggiunte senza aver individuato e verificato la colonna di graduatoria adottata per ciascun anno.
7. Nel 2025 la nuova fonte arrotonda valori rispetto al tabellone storico; almeno una cella vuota corrisponde a uno zero nella vecchia fonte. Non riconciliare in silenzio.

## Rispetto dell'architettura esistente

I problemi già sul sito (2021–2026) usano i JSON aggregati in `contenuti/statistiche/SA_ANNO_N.json`; questa base non li sovrascrive e non modifica il visualizzatore. La derivazione dei Top 5/10/20 continua a richiedere le fonti originali private o un'apposita estrazione aggregata documentata.

**Workflow:** elaborare su fonti private → controllare conteggi e classifiche → versare qui soltanto aggregati → preparare/revisionare le schede redazionali del sito → commit. Nessun dato individuale sotto Git.

## Distribuzioni dettagliate dei voti (26/12/2026)

Le 41 serie storiche ora hanno una distribuzione marginale completa dei punteggi per problema, **senza righe per candidato**. Il file canonico delle frequenze è `frequenze_esatte_per_punteggio_2012_2026.csv`; le rappresentazioni alternative sono derivate da esso:

- `distribuzioni_2012_2026.json`: contenitore strutturato, utilizzabile dai futuri componenti del visualizzatore; tiene distinti massimo osservato, scala e numero di voti disponibili.
- `soglie_cumulative_2012_2026.csv`: conteggi `>=0`, `>=1`, `>=2`, ... e `>0` (quest'ultimo necessario per non confondere epsilon con zero).
- `qualita_e_granularita_2012_2026.csv`: copertura, voti distinti, valori frazionari, mediana, mancanti e note sulla scala.
- `scripts/verifica_distribuzioni_storiche.py`: verifica incrociata di JSON, CSV e riepiloghi gia' pubblicati. Eseguire dalla radice con `python3 scripts/verifica_distribuzioni_storiche.py`.

**Granularita':** i numeri provengono dalla ricognizione del 25/12/2026, che raggruppava i valori numerici a 10 decimali. I valori periodici o derivati da formule non vanno presentati con una precisione superiore a quella attestata. Per rappresentare le distribuzioni, preferire frequenze esatte quando sono pochi valori, fasce e cumulative quando i punteggi distinti sono molti, ma senza eliminare la base completa. I quantili si possono ricalcolare dalle frequenze.

**Qualita':** 2014.2 contiene 34 valutazioni documentate, di cui 29 con voto 10; verificare la copertura del campione prima di trarre conclusioni sul concorso intero. I punteggi mancanti non sono zeri, i massimi osservati non certificano la scala teorica, e le annate con scale diverse non sono direttamente confrontabili. Nel 2025 resta da riconciliare il diverso arrotondamento del nuovo archivio con i vecchi tabelloni.

**Privacy:** le distribuzioni sono aggregati marginali per problema. Non contengono nomi, identificativi o vettori di punteggi individuali. Valori con frequenza unitaria richiedono comunque prudenza nella pubblicazione e non autorizzano collegamenti a identita' o graduatorie. **Nessun file originale o record per persona deve essere messo sotto Git.**

Il sito non viene modificato da questa acquisizione; le schede statistiche esistenti rimangono inalterate.
