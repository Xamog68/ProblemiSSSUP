# Statistiche convenzionali e confronti Top 5/10/20

**Aggiornamento:** 26 dicembre 2026. **Ambito:** analisi della sola prova scritta di matematica; non graduatoria ufficiale d'ammissione.

## Criterio

Per un'annata con `k` esercizi, ciascuno con voto finale registrato `p_i` e massimo **nominale** documentato o ricostruito `M_i`, la classifica convenzionale ordina in senso decrescente:

`S = (1/k) * SUM(p_i / M_i)`.

Ogni esercizio pesa allo stesso modo. Il massimo non è il massimo osservato, né la somma dei massimi teorici di eventuali sottodomande. Non si arrotondano i singoli voti per costruire la classifica. Per identificare gli ex aequo si confrontano gli `S` arrotondati a `10^-8` (tolleranza per rappresentazioni floating-point); tutti gli elaborati alla soglia sono inclusi. Gruppi denominati Top 5/10/20 possono quindi contenere più elaborati.

**Sono classificati soltanto gli elaborati con tutti i punteggi per problema disponibili.** Le distribuzioni generali per problema possono comprendere più valutazioni della classifica; i mancanti non valgono zero. Le numerosità sono quelle *documentate* dai fogli, non necessariamente tutti i concorrenti ufficiali.

## Massimi nominali utilizzati

| Anni | Massimi per esercizio | Stato |
| --- | --- | --- |
| 2012–2013 | 10,10,10,10 | Proposta coerente con i voti; da confermare sui fogli storici |
| 2014 | 10,10,10 | Proposta coerente con i voti; da confermare |
| 2017, 2019, 2020, 2022, 2023, 2025 | 10,10,10 | Verificati nei tabelloni disponibili |
| 2018 | 30,30,30 | Coerenti con le colonne e i massimi osservati; da confermare formalmente |
| 2021 | 10,12,12 | Verificati |
| 2024 | 30,10,10 | Verificati |
| 2026 | 30,30,30 | Verificati |

Il 2015 non ha voti; il 2016 ha soltanto una graduatoria complessiva senza dati per singolo esercizio: **nessun Top convenzionale per problema**.

## Provenienza e riservatezza

- Fonte originale privata: `voti2012-2026.zip`, SHA-256 `72a822e16fd4cfac417d92787f50b4de654ef1ee74234a55b481ad84dcc2bc72`.
- `classifiche_convenzionali_2012_2026.json` contiene soltanto i gruppi, le frequenze per fascia e gli indicatori aggregati.
- `top_convenzionali_2012_2026.csv` è una vista tabellare degli stessi gruppi.
- Le 41 distribuzioni marginali delle fonti individuali sono state riconciliate senza discrepanze con `distribuzioni_2012_2026.json`.
- Nessun nome, identificativo, vettore di voti per elaborato, formula alternativa annuale o graduatoria nominativa è presente negli aggregati pubblici.
- Le formule annuali e le ricostruzioni analitiche restano nell'archivio privato; il sito espone solo questa metodologia uniforme.

## Generazione web

Eseguire `python3 scripts/genera_viste_convenzionali.py --root .` dopo ogni modifica ai dati. Il generatore convalida aggregati e distribuzioni e produce nella cartella `sito/dati/statistiche/` il JSON delle 41 viste e l'indice sincrono che permette al contatore dei materiali di riconoscerle subito.

**Non modificare manualmente i JSON web derivati** e non costruire le classifiche Top a partire dalle sole distribuzioni marginali: per le classifiche occorrono le associazioni fra i punteggi dei vari esercizi, presenti soltanto nei tabelloni originali privati.
