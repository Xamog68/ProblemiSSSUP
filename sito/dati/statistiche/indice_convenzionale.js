/* ProblemiSSSUP: indice sincrono per le schede statistiche complete. */
(function () {
  var old=Array.isArray(window.SSSUP_STATS_KEYS) ? window.SSSUP_STATS_KEYS.slice() : [];
  window.SSSUP_LEGACY_STATS_KEYS=old;
  var newer=["SA_2012_1","SA_2012_2","SA_2012_3","SA_2012_4","SA_2013_1","SA_2013_2","SA_2013_3","SA_2013_4","SA_2014_1","SA_2014_2","SA_2014_3","SA_2017_1","SA_2017_2","SA_2017_3","SA_2018_1","SA_2018_2","SA_2018_3","SA_2019_1","SA_2019_2","SA_2019_3","SA_2020_1","SA_2020_2","SA_2020_3","SA_2021_1","SA_2021_2","SA_2021_3","SA_2022_1","SA_2022_2","SA_2022_3","SA_2023_1","SA_2023_2","SA_2023_3","SA_2024_1","SA_2024_2","SA_2024_3","SA_2025_1","SA_2025_2","SA_2025_3","SA_2026_1","SA_2026_2","SA_2026_3"];
  window.SSSUP_STATS_KEYS=Array.from(new Set(old.concat(newer)));
}());
