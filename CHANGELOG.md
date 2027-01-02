## Tv-versie — 2 januari 2027 (geen nieuw versienummer, de gewone app is niet veranderd)

- `tv.html` + `tv/`: programma per dag voor de app "Bob vindt" op Bobs Samsung-tv (Chrome 63). OK op een wedstrijd vraagt de tv-app om Viaplay, NPO Start, Ziggo GO of Disney+ te openen. Geen uitslagen of standen.
- Hersteld: de tv liep een minuut vast bij het openen. Datums en clubnamen worden nu één keer omgezet en onthouden (`ONTHOUD` in `tv/vangnet.js`), en het vorige programma staat meteen in beeld.
- Het ophalen van gegevens komt uit `index.html` en de modules: na een wijziging daar `node scripts/bouw-tv.mjs` draaien. Test `scripts/test-tv.cjs` (in `test:ui`) faalt als dat vergeten is.

## 3.25.0 — 2 januari 2027

- Premier League Darts 2027 als toernooiblok (stap 3 van het toernooienplan), `darts-pl.js`:
  - 17 avonden met plaats en zaal (ESPN 9-12 en 24-9-2026, LiveDarts gelijk): 4 feb Glasgow t/m finaleavond 27 mei Londen (The O2); Rotterdam 15 april. Chips per plaats, tik = naar die avond. Viaplay (rechten t/m 2032).
  - Overzicht "Stand en avonden" (dicht): stand uit de PDC-uitslagen (5/3/2 punten, dan legsaldo) en per avond de winnaar. Nederlanders oranje met vlag.
  - `scripts/update-darts-pl.cjs` bewaart elke partij van "2027 Premier League Night N"/"Finals" in `data/darts-premier-league.json` (de PDC-feed toont alleen de nieuwste ~500 partijen); draait elk uur in de darts-workflow.
  - Dagprogramma: de 17 avonden staan in de vaste agenda (20:00, gebruikelijke aanvang); PDC-namen worden "Premier League Darts - Avond N" zodat de feed een avond vervangt zodra de partijen er zijn (geen dubbele regels).
- Test `scripts/test-darts-pl.cjs` (in `test:ui`).

## 3.24.0 — 2 januari 2027

- Toernooien als één bouwsteen (`toernooien.js` + `toernooien.css`, akkoord Bob "Bouw maar" op het advies van 1-1):
  - Toernooistrook boven het dagprogramma per sport: per lopend toernooi één regel (naam, fase van vandaag of "begint over x dagen", data, zender); tik = blok met fases en overzicht. Steeds één kaart open. Kaart, overzicht en gekozen tab blijven open bij opnieuw tekenen (verversen, sport wisselen), maar starten dicht na herladen (niet opgeslagen: niets verklappen). Bij openen schuift de fasenrij naar de fase van vandaag.
  - WK Darts en WK Handbal leveren nu `TOURNAMENT.describe()` (fases + overzichtstabs) in plaats van een eigen blok; gedrag en gegevens ongewijzigd.
  - Menu Meer: bovenaan "Toernooien" met alle lopende en komende toernooien (alle sporten, data, zender, "nu bezig/over x dagen"). Tik op een lopend toernooi = naar die sport met de kaart open. Komende toernooien zonder blok alleen met officiële data (UEFA-kalender 2027, FIFA, KNVB, UEFA EURO 2028, EHF); zender alleen waar bevestigd (Ziggo Sport voor CL/EL/ECL t/m 2031).
- Tests: `scripts/test-toernooien.cjs` (nieuw, in `test:ui`); `test-wk-darts` en `test-handball-wk` naar de nieuwe strook.
- Tests die van de klok afhingen gerepareerd: `test-guide.cjs` (faalde vóór 12:00; nu vaste klok 18:00) en `test-sport-loading.cjs` (faalde in de winterstop van de handbal-CL; nu altijd een testduel op de testdag).

## 3.23.0 — 1 januari 2027

- WK Handbal mannen 2027 (13–31 jan, Duitsland), net als het WK Darts (verzoek Bob):
  - `scripts/update-handball-wk.cjs` leest de IHF-dagpagina's (geen open API, geen CORS) en schrijft `data/handball-wk.json`; workflow `update-handball-wk.yml` elk uur in januari. Bij een fout blijft de vorige kopie staan. De IHF zet "Z" achter Duitse tijd: de tijd wordt als Europe/Berlin gelezen. Tijd 00:00 = nog niet bekend (geen verzonnen tijd). Hoofdronde-/President's Cup-groep wordt uit plaatshouders (F1, A4) afgeleid zolang de IHF geen groepsnaam geeft.
  - `wk-handbal.js` + `wk-handbal.css`: WK-blok bij Handbal (6–31 jan) met fases uit het schema (voorronde 13–19, hoofdronde 20–25, kwartfinales 26–27, halve finales 29, finale 31 jan), Viaplay, en een WK-overzicht (altijd dicht, geen aantallen in de kop) met tabs Voorronde (standen A–H), Hoofdronde (I–IV, met meegenomen punten) en Finales. Stand: punten, dan onderlinge stand tussen gelijke ploegen, dan doelsaldo en doelpunten.
  - Dagprogramma: alle WK-duels met vlag, Nederlandse landnaam, fase (bijv. "Voorronde · groep A") en plaatshouders in gewone taal ("nr. 1 groep F", "winnaar kwartfinale 3").
  - Nederland is niet geplaatst (verloren play-off van Griekenland). Uitzender: Viaplay (handbalinside.nl; Videoland neemt Viaplay NL over, nog zonder gevolgen voor het WK).
- Test `scripts/test-handball-wk.cjs` met vastgelegde IHF-pagina's (in `test:ui`).

## 3.22.2 — 27 december 2026

- WK Darts zonder verklappen (Bob kijkt vaak terug en hield zijn hand voor het scherm): de lijst Nederlanders start altijd dicht (open/dicht wordt niet meer onthouden; `wkDartsDutchOpen` wordt niet meer gelezen) en de kop toont geen "x van y nog in de race" of kampioen meer.
- Regressietest in `scripts/test-wk-darts.cjs`.

## 3.22.1 — 13 december 2026

- Eigen icoon (Bob: elke app een eigen icoon): `favicon.svg` (tv met voetbal op donkergroen #1a472a-tint) en `apple-touch-icon.png` (180 px, vol vlak). Bouwstenen "Tv" en "Soccer ball" van Delapouite, game-icons.net, CC BY 3.0 (vermeld in favicon.svg).

## 3.22.0 — 11 december 2026

- WK Darts glashelder (verzoek Bob, na zijn tv-foto "Eerste ronde – Nederlanders"). Nieuw bestand `wk-darts.js` + `wk-darts.css`:
  - WK-blok boven het dartsprogramma (4 dec t/m 3 jan): data, Alexandra Palace, Viaplay, en een rij rondes (1e ronde 11–19 dec t/m finale 3 jan) met de huidige ronde in oranje. Tik = naar de eerste dag van die ronde.
  - Uitklapbare lijst Nederlanders (open/dicht onthouden in `wkDartsDutchOpen`): komende partijen met dag en ± tijd, wie door is naar de volgende ronde (tegenstander volgt), gespeelde partijen met uitslag, en "x van y nog in de race". Nederlander = `countryCode: 'NL'` uit de PDC-feed; Cor Dekker (NO) en Vicky Pruim (SE) tellen dus niet mee.
  - Dagprogramma WK: Nederlandse rondenamen (Eerste ronde … Achtste finales), Nederlanders vet met vlaggetje, "±" voor de tijd, sessietijden 13:30/20:00.
  - PDC-partijen met een voorlopige datum (latere rondes staan allemaal op één tijdstip) worden niet meer als lege partijen getoond; daar staat nu het officiële sessieschema (Sky Sports/Wikipedia). Het oude vaste WK-schema klopte niet (begon op 15 dec) en is vervangen.
- `countryCode` toegevoegd aan de slanke PDC-kopie (toestel en `data/darts-pdc.json`).
- Test `scripts/test-wk-darts.cjs` (in `test:ui`).

## 3.21.0 — 3 december 2026

- Melding bij een nieuwe versie (zoals Detect): `app-update.js` haalt bij openen, bij terugkomen (visibilitychange) en elk halfuur `release-notes.js` op zonder cache en vergelijkt de nieuwste versie met de geladen versie (`window.SPORT_OP_TV_RELEASE`). Is die nieuwer, dan krijgt de knop Meer een oranje bolletje en staat bovenaan het menu de knop "Nieuwe versie · bijwerken". Tikken herlaadt met `?bijgewerkt=` (omzeilt de HTML-cache van GitHub Pages); die parameter wordt na het laden weer uit de adresbalk gehaald. Nooit automatisch herladen.
- Test `scripts/test-app-update.cjs`.

## 3.20.1 — 28 november 2026

- Het dartsschema verdween na ~15 seconden: de PDC-feed gaf een 502 (zonder CORS-kop, dus in de browser een CORS-fout) en de app verving het bewaarde schema dan door een lege lijst. Nu blijft bij een mislukte feed het laatst bekende schema staan.
- Nieuw vangnet: `scripts/update-darts-pdc.cjs` zet elk uur een slanke kopie van de PDC-feed in `data/darts-pdc.json` (~100 kB, zelfde workflow als de podia). De app gebruikt die als de feed faalt, en meteen bij een eerste bezoek zonder bewaard schema.
- Test `scripts/test-darts-feed-down.cjs`.

## 3.20.0 — 27 november 2026

- Darts per podium: bij de Players Championship Finals (en andere toernooien met twee podia) staan de partijen per sessie gesplitst in "Main Stage (tv)" en "Stage Two (alleen PDCTV)". De PDC-feed zet overal "Board 1", dus de indeling komt uit de speelschema's in het PDC-nieuws (`scripts/update-darts-stages.cjs` → `data/darts-stages.json`, elk uur via een workflow). Latere artikelen gaan voor, zodat verplaatste partijen kloppen. Partijen zonder bekend podium blijven gewoon in de sessie staan.
- Darts op Pluto TV is uit de lijst gehaald, inclusief de workflow, het script en de data.

## 3.19.1 — 13 november 2026

- Darts bleef na het wisselen vanaf voetbal zo'n tien seconden leeg ("Geen uitzendingen"): de PDC-feed is bijna 1 MB en de agenda verscheen pas als die binnen was.
- De app bewaart nu een slanke kopie van het laatst opgehaalde PDC- en Pluto-schema op het toestel en toont die direct; de feed ververst op de achtergrond.
- Zonder bewaard schema staat er een zandloper tot de feed binnen is (maximaal 6 seconden; komt de feed later, dan verschijnt hij alsnog). De feed wordt niet meer na 8 seconden afgebroken maar pas na 30. Na het opstarten haalt de app darts alvast op de achtergrond op.

## 3.19.0 — 6 november 2026

- MotoGP toont nu de officiële sessietijden in Nederlandse tijd: vrije trainingen, practice, beide kwalificaties, sprint en race (`data/motogp.json`).
- Een workflow ververst het schema elke zes uur uit de officiële MotoGP-kalender. Bij een storing blijft het laatst opgehaalde schema staan, en anders de vaste kalender.
- Het Pluto-dartsschema wordt nu ook via een workflow ververst.

## 3.18.2 — 6 november 2026

- Sommige wedstrijden stonden er twee keer in, één keer met een voorlopige tijd van OpenFootball (bijvoorbeeld zaterdag 16:00) en één keer met de echte aftraptijd van ESPN. Waar ESPN de dag voor een competitie levert, toont de app nu alleen ESPN.
- ESPN weigert datumperiodes (HTTP 400), waardoor de app terugviel op ruim 400 losse verzoeken per keer laden. De app gebruikt nu het ESPN-dagoverzicht van alle competities: 11 verzoeken, met per competitie een terugval voor een mislukte dag.

## 3.18.1 — 6 november 2026

- De F1-agenda bleef leeg zodra er een sessie live was: de bron OpenF1 blokkeert dan alle gratis toegang, ook tot het schema.
- De app gebruikt dan het schema van Jolpica (dezelfde bron als de F1-standen), en anders het laatst opgehaalde schema op je toestel. De lopende sessie staat als live gemarkeerd.

## 3.18.0 — 5 november 2026

- De dartsagenda toont nu ook de Players Championships: de vloertoernooien van de PDC met alle 128 tourkaarthouders, live te volgen op PDCTV.
- Per toernooidag zie je alle partijen per ronde, van de laatste 128 tot en met de finale. De lijst staat ingeklapt; tik op het toernooi om hem te openen.
- Starttijden per partij publiceert de PDC niet vooraf, daarom staat er geen tijd bij.

## 3.17.0 — 5 november 2026

- De dartsagenda toont nu ook toernooien buiten de PDC die gratis op Pluto TV te zien zijn, zoals de MODUS Super Series en het ADC Global Championship.
- Per dag zie je de sessietijden. Het schema komt uit de openbare streamlijst van dartn.de (`data/darts-pluto.json`) en wordt elke zes uur bijgewerkt; bij een storing blijft het laatst opgehaalde schema staan.

## 3.16.4 — 26 oktober 2026

- De lokale dartsagenda verschijnt direct; een trage PDC-feed blokkeert het openen niet meer.
- De PDC-aanvraag stopt na 8 seconden en werkt de agenda bij zodra de feed antwoordt.

## 3.16.3 — 25 oktober 2026

- Het fallbackprogramma van het European Championship toont nu beide sessies: kwartfinales om 13:00 en halve finales plus finale om 19:00.
- PDC-schema’s met een sponsornaam vervangen nu de overeenkomstige handmatige fallback, zodat dubbele dartskaarten uitblijven.

## 3.16.2 — 24 oktober 2026

- Dartswedstrijden en sessies staan voortaan direct open wanneer je de agenda opent.
- De bestaande uitklapbediening blijft beschikbaar als je een onderdeel tijdelijk wilt sluiten.

## 3.16.1 — 24 oktober 2026

- De agenda opent direct op voetbal met de laatst bewaarde wedstrijden; nieuwe gegevens worden daarna bijgewerkt.
- De gekozen sport blijft actief als je dezelfde sportknop nogmaals indrukt. Andere sporten laden pas wanneer je ze opent.
- ESPN-competities laden met begrensde gelijktijdigheid; een lege bronrespons vervangt de laatst goede voetbalagenda niet.

## 3.16.0 — 14 oktober 2026

- Handbalagenda: alleen EHF Champions League Men, met officiële affiches en Nederlandse starttijden.
- Aanklikbaar EHFTV en automatische schemaverversing iedere zes uur met fallback bij bronstoringen.

## 3.15.3 — 11 oktober 2026

- Wijzigingen niet meer tonen bewaart je keuze voor alle toekomstige versies op dit apparaat.
- Via het versienummer blijven wijzigingen bereikbaar; daar kun je automatisch tonen weer aanzetten.

## 3.15.2 — 10 oktober 2026

- Wijzigingsscherm zoals Detect: vaste kop met sluitknop, scrollbare versiekaarten en een vaste knop Gezien.
- Nieuwste versie bovenaan met Nieuw-label; eerdere updates blijven terug te lezen.
- Eén keer automatisch per nieuwe versie; opnieuw openen via het versienummer. Agenda en filters blijven behouden.

## 3.15.1 — 10 oktober 2026

- Ingesprongen wedstrijdachtergrond rechtgetrokken: vlak sluit aan onder de datumbalk, terwijl tijd en zender dezelfde binnenmarge als de header behouden.
- F1-racekalender uit Jolpica beschikbaar in naamdetails en bij volgende races.
- Racenamen en sessietitels behouden in details; onbekende tijden expliciet weergegeven.
- Punten in de stand gebruiken het leesbare accent voor licht en donker thema.

## 3.15.0 — 10 oktober 2026

- Meer is een standenmenu met sport/competitiekeuze, favorieten, laatst bekeken stand en instellingen onderaan.
- Eredivisie, Premier League, Champions/Europa/Conference League; WK/EK/Nations League dames en heren met groepsstanden, schema, uitslagen en bevestigde knock-outwedstrijden.
- F1 via Jolpica, PDC Order of Merit via Darts Rankings, Premier League darts via Mastercaller, MotoGP via officiële statistieken en handbal Champions League en EK/WK dames/heren via EHF.
- Bron, seizoen, ophaaltijd, peildatum, archief en bronfouten zichtbaar; oude februari/noodtabellen verwijderd.
- Dagelijks meerdere bronupdates met behoud van laatste betrouwbare gegevens; handmatig verversen herstart de app niet.
- Geïsoleerde standenstate, bescherming tegen verlate antwoorden bij tabwissels en naamdetails zonder agenda/filters te veranderen.

## 3.14.4 — 10 oktober 2026

- Ook dubbele clubnamen uit de Duitse, Franse, Italiaanse en Spaanse bronnen samengevoegd.
- Exacte bronvarianten getest, met aparte identiteiten voor Paris FC/PSG en eerste teams/reserves.
- Filters gebruiken nu correct enkelvoud bij één team of competitie.

## 3.14.3 — 2026-10-10
- Clubidentiteiten gedeeld tussen filters en bronontdubbeling; ESPN heeft voorrang op OpenFootball.
- Expliciete brontijdzones en Nederlandse weergavetijd, zomer/wintertijd, eenmalige migratie van oude OpenFootball-cache.
- Cache en renderpad beide ontdubbeld; geen verzonnen 15.00 voor ontbrekende starttijd.
- Native filterdialoog in top layer, zichtbare Wis filters en afzonderlijke teamverwijdering.
- Bestaande voorkeuren behouden.

## 3.14.2 — 2026-10-10
- Definitieve stylesheet na filterstylesheet: filterknop blijft leesbaar, weergavetabs krijgen ruimte en compacte bediening blijft consequent.
- Extra regressiecontrole op daadwerkelijke CSS-volgorde, tabafstand en knopkleuren.

## 3.14.1 — 2026-10-10
- Livecontrole: oude automatische scroll voorbij bediening vervangen door één gekozen dag, met bediening bovenaan.
- Zoeken doorloopt expliciet alle dagen binnen sport/filters; wissen herstelt de gekozen dag.
- Datum blijft gekozen zonder scroll-observer die onverwacht dagen wisselt.

## 3.14.0 — 2026-10-10
- Herindeling als tv-gids: rustige sporttabs, compacte wedstrijdregels en één accentkleur.
- Alleen datumregel blijft vast; vorige/volgende dag, native kalender en Vandaag.
- Korte filtersamenvatting; bestaande keuzes eenmalig overgenomen als Mijn voorkeuren. Voorkeuren bewaren/herstellen zonder tijdelijke filters te vermengen.
- Thema, verversen en standen onder Meer; focusherstel, achtergrond inert en Escape/Tab-bediening.
- Aanraakvlakken van 44 CSS-pixels, contrast, reflow en verminderde beweging.
- Bronnen, sportgebonden zoekfunctie en wedstrijdcache behouden.

# Changelog

## 3.13.1 — 2026-10-09
- Club-oefenwedstrijden blijven bij Clubs in plaats van Landenteams.
- Teamkeuzes en competitieaantallen gebruiken de getoonde periode (drie dagen terug, dertig vooruit), met vaste Nederlandse clubs en opgeslagen keuzes.
- Meer exacte club- en landnaamvarianten samengevoegd.
- Opgeslagen filters gelden direct bij openen, ook bij snel laden uit cache.

## 3.13.0 — 2026-10-09
- Compact zoekveld met wisknop; zoeken behoudt sportkeuze en voetbalfilters.
- Duidelijke Programma/Uitslagen-knoppen zonder onnodig verversen bij wisselen.
- Eén filterpaneel voor teams en competities; wijzigingen pas toepassen via Toon wedstrijden.
- Clubs en landenteams gescheiden, met Nederland mannen en vrouwen apart; selecties blijven bewaard.
- Actieve filters zichtbaar en afzonderlijk verwijderbaar; filters werken ook bij voetbaluitslagen.
- Nederland zoeken verwijst naar het team, niet naar alle Nederlandse competities.
- Hersteld: verborgen filterknoppen en zoekresultaten werden door CSS toch getoond.

## 3.12.8 — 2026-10-04
- Dagkoppen bedekken de wedstrijdregels niet meer: dartsdetails en starttijden zijn weer zichtbaar en aanklikbaar.
- Dartssessies zijn ook met Enter en de spatiebalk te openen en te sluiten.
- F1 toont Nederlandse sessienamen, circuitinformatie en starttijden in Nederlandse tijd.

## 3.12.7 — 2026-10-04
- De voetbalbron haalt nu ook wedstrijden van de afgelopen drie dagen op, inclusief Europese competities en interlands.
- Met Mijn competities blijven de afgelopen drie dagen aanklikbaar. Een lege dag meldt dat er geen wedstrijden in je selectie zijn.
- Verversen behoudt de gekozen datum, zodat de agenda niet terug springt naar vandaag.

## 3.12.0 — 2026-09-05
- Raceconditie bij het laden van zoeken en release notes opgelost; beide werken nu direct bij de eerste opening.
- Universeel zoeken zoekt tijdelijk in alle sporten en herstelt na wissen de eerdere sportkeuze.
- Zoekbereik uitgebreid en herbouwd voor sport, team, competitie, land, evenementtitel en zender.
- Suggesties verbeterd met typeaanduiding, ontdubbeling en bediening via aanraken, pijltjestoetsen en Enter.
- Duidelijke melding met wisknop toegevoegd wanneer een zoekopdracht geen resultaten heeft.
- Nieuw doorzoekbaar competitiefilter voor voetbal toegevoegd als compact venster naast het zoekveld.
- Competities in het filter worden dynamisch uit de geladen wedstrijden opgebouwd en tonen het aantal wedstrijden.
- Geselecteerde voetbalcompetities blijven lokaal bewaard; niets geselecteerd betekent alle competities.
- Oude verborgen club- en competitiefiltercode verwijderd.

## 3.11.0 — 2026-08-31
- Nieuwe release-notes-popup toegevoegd.
- De popup verschijnt automatisch één keer wanneer een nieuwe versie beschikbaar is.
- De popup toont alle gebruikersrelevante wijzigingen van die release.
- Het zichtbare versienummer onderaan de app is verhoogd naar v3.11.0 en opent de release notes opnieuw wanneer erop wordt getikt.
- Vaste releaseprocedure vastgelegd in `AGENTS.md`: iedere functionele wijziging vereist voortaan een versiebump, release notes en changelog-update.
- Universele zoekfunctie uit 3.10.1 meegenomen in de release notes: zoeken op sport, team, competitie, evenementtitel en zender, inclusief suggesties.

## 3.10.1 — 2026-08-31
- Zoekveld verbreed van alleen voetbalteams naar alle sporten.
- Zoeken werkt nu op sport, team, competitie, evenementtitel en zender.
- Voorbeelden: Ajax, Ziggo, Darts, MotoGP, Champions League.
- Suggesties toegevoegd tijdens het typen.
- Zoeklogica ondergebracht in `search-enhancements.js` en geladen via `football-policy.js`.

