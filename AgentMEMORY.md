# AgentMEMORY — mpL (P/_ayer)
Aktualizováno: 2026-12-17 20:15

## Cíl repa
Android appka (Capacitor): přehrávač hudby, čtečka PDF, video a stahování. Data jen v telefonu.

## Stav a jak spustit
- `npm run ci:validate` (tsc + vitest), `npm run dev`; APK a OTA viz `ANDROID.md`.
- Repo https://github.com/MonsterMarian/mpL, větev `main`.

## Hotovo
- 2026-12-17 — Živé aktualizace spolehlivěji: po nepovedeném startu se vrátí web z APK (dřív prázdná obrazovka), vadný balík se znovu nestahuje, staré balíky se mažou, nasazuje se až po minutě mimo appku. Vlastní adresa aktualizací zrušená. Testy `live-update.phone.test.ts` (telefon v paměti).
- 2026-12-09 — Video vybrané tlačítkem „Vybrat soubor“ se samo spustí: `play()` dostane nový film rovnou (stav `videos` ještě není zapsaný). Interpret a album ze značek se všude zkracují (ověřeno s dočasně podstrčenými dlouhými značkami, necommitováno).
- 2026-12-09 — Dlouhé názvy souborů bez mezer: karta „Pokračovat ve čtení“ a seznam videí je ve dvouřádkovém ořezu neuměly zalomit (text utnutý u okraje bez „…“). Oprava `overflow-wrap:anywhere` na `body` (commit cba5dc4). Ostatní pole a názvy (hudba, playlisty, stahování, čtečky, hledání) byly v pořádku.
- 2026-11-04 — Police v Dokumentech: pryč pruhy postupu, nadpisy Rozečtené a Ostatní, karta jen u rozečtené knihy. Hledání už nebere rozečtené místo, TXT nehlásí chybějící soubor, lišta textové čtečky se zalamuje.
- 2026-11-04 — Dokumentace přepsaná podle skutečné appky (README, NOTES, ANDROID); `PUSHWIN.md` smazaný, byl z MicroWins.

## Rozpracováno

## Další kroky
- Neověřeno v telefonu: police, hledání. Video a nativní přehrávání se v prohlížeči testovat nedají.
- Pozůstatky po MicroWins mimo MD neřešené: jméno a popis v `package.json`, `scripts/import-progress.mjs`, CSS PushWinu v `globals.css`.

## Rozhodnutí a poznámky
- Předpona `microwins:` v `localStorage` se nesmí přejmenovat bez migrace, telefon by přestal data vidět.
- Rozhodnutí a omezení appky jsou v `NOTES.md`. Starý obsah NOTES byl kopie z MicroWins, platná verze je v repu MicroWins.

## Log (posledních ~30)
- 2026-12-17 20:15 — „ať se to vždycky stahuje z GitHubu, u všech Android appek“ → opravy živých aktualizací výš; 90 testů, tsc OK, OTA 2026.12.17.15.18. Na telefonu NEOVĚŘENO.
- 2026-12-09 14:38 — „kolo 2 dlouhých textů: návrhy selským rozumem, vynechaná pole, nový doc“ → oprava spuštění vybraného videa, interpret/album bez nálezu; 86 testů, tsc OK, OTA 2026.12.09.13.37
- 2026-12-09 11:03 — „oprav všude, kde jde napsat obří string, s před/po screenshoty“ → 8 scénářů v mobilním Chromu, 2 místa opravená globálním zalomením; 86 testů, tsc OK, balík OTA 2026.12.09.10.15.
- 2026-11-04 14:01 — „otestuj mpL, pryč progress bar, nadpis Rozečtené“ → police, hledání, TXT, lišta; 86 testů, klikač 1 500 kroků bez pádu, balík OTA.
- 2026-11-04 12:29 — „updejtni MD soubory“ → README a NOTES přepsané, ANDROID opravený, PUSHWIN.md pryč; 86 testů prošlo, žádný balík (jen dokumentace).
