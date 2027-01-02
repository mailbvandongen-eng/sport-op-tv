(function () {
    'use strict';

    // Hotfix 2026-09-17: het World Series Finals-toernooi stond wel in de
    // kalender, maar alleen met generieke rondelabels. Vul de echte order of
    // play en de bekende brackets in, zodat Darts een daadwerkelijk programma
    // toont. Dit draait na index.html en rendert daarna de agenda opnieuw.
    if (typeof dartsCalendar === 'undefined') return;

    const worldSeriesSchedule = {
        '2026-09-17': {
            time: '19:00',
            event: 'World Series of Darts Finals',
            matches: [{
                time: '19:00',
                label: 'Eerste ronde - avondsessie',
                items: [
                    'Viktor Tingstrom vs Dirk van Duijvenbode',
                    'Rob Cross vs Ryan Searle',
                    'Karel Sedlacek vs Ben Robb',
                    'Kevin Doets vs Ross Smith',
                    'Stephen Bunting vs Josh Rock',
                    'Luke Humphries vs Jermaine Wattimena',
                    'Michael van Gerwen vs Daryl Gurney',
                    'Gian van Veen vs Chris Dobey'
                ]
            }]
        },
        '2026-09-18': {
            time: '19:00',
            event: 'World Series of Darts Finals',
            matches: [{
                time: '19:00',
                label: 'Eerste ronde - avondsessie',
                items: [
                    'Adam Leek vs Jim Long',
                    'Motomu Sakai vs Callan Rydz',
                    'Wessel Nijman vs Simon Whitlock',
                    'Nathan Aspinall vs Raymond Smith',
                    'James Wade vs Damon Heta',
                    'Gerwyn Price vs Brody Klinge',
                    'Luke Littler vs Danny Noppert',
                    'Jonny Clayton vs Maik Kuivenhoven'
                ]
            }]
        },
        '2026-09-19': {
            time: '13:00',
            event: 'World Series of Darts Finals',
            matches: [
                {
                    time: '13:00',
                    label: 'Tweede ronde - middagsessie',
                    items: [
                        'Van Gerwen/Gurney vs Doets/Ross Smith',
                        'Bunting/Rock vs Cross/Searle',
                        'Humphries/Wattimena vs Tingstrom/Van Duijvenbode',
                        'Van Veen/Dobey vs Sedlacek/Robb'
                    ]
                },
                {
                    time: '19:00',
                    label: 'Tweede ronde - avondsessie',
                    items: [
                        'Price/Klinge vs Leek/Long',
                        'Wade/Heta vs Nijman/Whitlock',
                        'Littler/Noppert vs Aspinall/Raymond Smith',
                        'Clayton/Kuivenhoven vs Sakai/Rydz'
                    ]
                }
            ]
        },
        '2026-09-20': {
            time: '13:00',
            event: 'World Series of Darts Finals - Finale',
            matches: [
                { time: '13:00', label: 'Kwartfinales' },
                { time: '19:00', label: 'Halve finales + finale' }
            ]
        }
    };

    Object.entries(worldSeriesSchedule).forEach(([date, patch]) => {
        const event = dartsCalendar.find(item =>
            item.date === date && /world series.*final/i.test(String(item.event || ''))
        );
        if (!event) return;
        event.time = patch.time;
        event.event = patch.event;
        event.location = 'AFAS Live, Amsterdam';
        event.channel = 'Viaplay';
        event.matches = patch.matches;
    });

    if (typeof renderEvents === 'function') {
        setTimeout(() => renderEvents(), 0);
    }
})();

(function () {
    'use strict';

    const RELEASES = [
    {version: '3.25.0', date: '2 januari 2027', title: 'Premier League Darts', notes: ['Vanaf eind januari staat de Premier League Darts in de toernooistrook bij Darts: 17 donderdagavonden, van 4 februari in Glasgow tot de finaleavond op 27 mei in Londen. Op 15 april is Rotterdam aan de beurt.', 'Tik op een plaats en je springt naar die avond. Onder Stand en avonden zie je de stand (winnaar van de avond 5 punten, finalist 3, halvefinalisten 2) en per avond wie er won. Dat overzicht staat altijd dicht.', 'Alle avonden staan in het dagprogramma. Zodra de PDC de partijen bekendmaakt, zie je per avond wie er tegen wie speelt.']},
    {version: '3.24.0', date: '2 januari 2027', title: 'Toernooien overzichtelijk', notes: ['Grote toernooien staan nu in een smalle strook boven het dagprogramma: per toernooi één regel met de fase van vandaag en de zender. Tik erop en het blok met de fases en het overzicht klapt open. Er is steeds maar één blok open, zodat het dagprogramma in beeld blijft.', 'In het menu Meer staat bovenaan Toernooien: alle lopende en komende toernooien van alle sporten, met data en zender. Tik op een lopend toernooi en je gaat er direct naartoe.', 'Alles staat dicht als je de app opent en er staan geen uitslagen in de kop. Zo kun je rustig terugkijken.']},
    {version: '3.23.0', date: '1 januari 2027', title: 'WK Handbal', notes: ['Bij Handbal staat van 6 tot en met 31 januari een WK-blok: de data, Duitsland als gastland en dat het WK op Viaplay is. Tik op een fase, zoals de hoofdronde, en je springt naar die dag.', 'Onder WK-overzicht zie je de standen van alle groepen, de hoofdronde en de weg naar de finale. Het overzicht staat altijd dicht, zodat je niets ziet als je wilt terugkijken.', 'Alle WK-wedstrijden staan in het dagprogramma, met vlaggen, Nederlandse landnamen en de fase. Nederland doet dit keer niet mee.', 'Het schema en de uitslagen komen van de IHF en worden elk uur bijgewerkt.']},
    {version: '3.22.2', date: '27 december 2026', title: 'WK zonder verklappen', notes: ['De lijst Nederlanders bij het WK Darts staat altijd dicht als je Darts opent, en de kop laat niet meer zien hoeveel Nederlanders er nog meedoen. Zo kun je partijen terugkijken zonder dat je de uitslag al weet.', 'Tik op Nederlanders om de lijst te openen.']},
    {version: '3.22.1', date: '13 december 2026', title: 'Eigen icoon', notes: ['De app heeft een eigen icoon: een tv met een voetbal in beeld. Je ziet het in het tabblad en op je beginscherm. Staat de app er al op? Zet hem er dan opnieuw op voor het nieuwe icoon.']},
    {version: '3.22.0', date: '11 december 2026', title: 'WK Darts overzichtelijk', notes: ['Bij Darts staat bovenaan een WK-blok: alle rondes met hun data, de ronde van vandaag in oranje en dat alles op Viaplay te zien is. Tik op een ronde en je springt naar die dag.', 'Onder Nederlanders zie je wanneer elke Nederlander speelt, de uitslagen en hoeveel er nog in de race zijn. Tik op een partij voor die dag.', 'In het dagprogramma heten de rondes nu Eerste ronde, Tweede ronde enzovoort, staan Nederlanders vet met een vlaggetje en staat er ± voor de tijd: een partij begint pas als de vorige klaar is.', 'Voor latere rondes zonder vaste partijen zie je het echte sessieschema, in plaats van een lijst lege partijen.']},
    {version: '3.21.0', date: '3 december 2026', title: 'Melding bij een nieuwe versie', notes: ['Staat er een nieuwe versie van de app klaar, dan zie je een oranje bolletje op de knop Meer.', 'Bovenaan het menu staat dan de knop Nieuwe versie · bijwerken. Tik erop en de app laadt de nieuwe versie; je filters blijven bewaard.', 'De app kijkt bij openen, als je terugkomt in de app en elk halfuur. Hij herlaadt nooit vanzelf.']},
    {version: '3.20.1', date: '28 november 2026', title: 'Dartsschema blijft staan', notes: ['Het dartsschema verdween na een paar seconden als de PDC-bron niet bereikbaar was. Nu blijft het laatst bekende schema gewoon staan.', 'Ligt de PDC-bron plat en heeft je toestel nog niets bewaard, dan gebruikt de app een kopie op de eigen site die elk uur wordt bijgewerkt.']},
    {version: '3.20.0', date: '27 november 2026', title: 'Darts per podium', notes: ['Bij toernooien met twee podia, zoals de Players Championship Finals, zie je nu per sessie apart wie er op de Main Stage speelt (op tv) en wie op Stage Two (alleen via PDCTV).', 'De indeling komt uit de speelschema\'s op pdc.tv en wordt elk uur bijgewerkt, ook als de PDC een partij naar het andere podium verplaatst.', 'Darts op Pluto TV staat niet meer in de lijst.']},
    {version: '3.19.1', date: '13 november 2026', title: 'Darts direct zichtbaar', notes: ['Darts verschijnt nu meteen: de app bewaart het laatst opgehaalde dartsschema op je toestel en ververst het daarna op de achtergrond.', 'Is er nog niets bewaard, dan zie je een zandloper tot het schema er is, in plaats van een lege agenda.']},
    {version: '3.19.0', date: '6 november 2026', title: 'MotoGP met echte tijden', notes: ['MotoGP toont nu de officiële sessietijden in Nederlandse tijd: vrije trainingen, practice, beide kwalificaties, sprint en race.', 'Het schema wordt elke zes uur bijgewerkt uit de officiële MotoGP-kalender. Bij een storing blijft het laatst opgehaalde schema staan, en anders de vaste kalender.']},
    {version: '3.18.2', date: '6 november 2026', title: 'Voetbal sneller en zonder dubbele wedstrijden', notes: ['Sommige wedstrijden stonden er twee keer in, één keer met een voorlopige tijd (bijvoorbeeld zaterdag 16:00) en één keer met de echte aftraptijd. Waar ESPN de dag levert, toont de app nu alleen de ESPN-tijd.', 'ESPN accepteert geen datumperiodes meer, waardoor de app per keer laden ruim 400 losse verzoeken deed. Dat zijn er nu 11 (één per dag), dus de voetbalagenda laadt sneller en betrouwbaarder.']},
    {version: '3.18.1', date: '6 november 2026', title: 'F1 ook tijdens live sessies', notes: ['De F1-agenda bleef leeg zodra er een sessie live was: de bron OpenF1 blokkeert dan alle gratis toegang, ook tot het schema.', 'De app gebruikt dan het schema van Jolpica (dezelfde bron als de F1-standen), en anders het laatst opgehaalde schema op je toestel. De lopende sessie staat als live gemarkeerd.']},
    {version: '3.18.0', date: '5 november 2026', title: 'PDC-vloertoernooien', notes: ['De dartsagenda toont nu ook de Players Championships: de vloertoernooien van de PDC met alle 128 tourkaarthouders, live te volgen op PDCTV.', 'Per toernooidag zie je alle partijen per ronde, van de laatste 128 tot en met de finale. De lijst staat ingeklapt; tik op het toernooi om hem te openen.', 'Starttijden per partij publiceert de PDC niet vooraf, daarom staat er geen tijd bij.']},
    {version: '3.17.0', date: '5 november 2026', title: 'Darts op Pluto TV', notes: ['De dartsagenda toont nu ook toernooien buiten de PDC die gratis op Pluto TV te zien zijn, zoals de MODUS Super Series en het ADC Global Championship.', 'Per dag zie je de sessietijden. Het schema komt uit de openbare streamlijst van dartn.de en wordt elke zes uur bijgewerkt; bij een storing blijft het laatst opgehaalde schema staan.']},
    {version: '3.16.4', date: '26 oktober 2026', title: 'Dartsagenda wacht niet op PDC', notes: ['De lokale dartsagenda verschijnt direct; een trage PDC-feed blokkeert het openen niet meer.', 'De PDC-aanvraag stopt na 8 seconden en werkt de agenda bij zodra de feed antwoordt.']},
    {version: '3.16.3', date: '25 oktober 2026', title: 'Darts-finaledag compleet', notes: ['Het fallbackprogramma van het European Championship toont nu beide sessies: kwartfinales om 13:00 en halve finales plus finale om 19:00.', 'PDC-schema’s met een sponsornaam vervangen nu de overeenkomstige handmatige fallback, zodat dubbele dartskaarten uitblijven.']},
    {version: '3.16.2', date: '24 oktober 2026', title: 'Darts standaard uitgeklapt', notes: ['Dartswedstrijden en sessies staan voortaan direct open wanneer je de agenda opent.', 'De bestaande uitklapbediening blijft beschikbaar als je een onderdeel tijdelijk wilt sluiten.']},
    {version: '3.16.1', date: '24 oktober 2026', title: 'Sneller starten en sportkeuze behouden', notes: ['De agenda opent direct op voetbal met de laatst bewaarde wedstrijden; nieuwe gegevens worden daarna bijgewerkt.', 'Een gekozen sport blijft gekozen als je dezelfde sportknop nogmaals indrukt. Andere sporten laden pas wanneer je ze opent.', 'ESPN-competities worden met begrensde gelijktijdigheid opgehaald en een lege bronrespons vervangt de laatst goede voetbalagenda niet.']},
    {version: '3.16.0', date: '14 oktober 2026', title: 'Champions League handbal voor Rick', notes: ['De handbalagenda toont alleen EHF Champions League Men: echte wedstrijden en Nederlandse starttijden uit de officiële EHF-bron.', 'EHFTV is aanklikbaar. Het schema wordt iedere zes uur bijgewerkt; bij een storing blijft het laatst opgehaalde schema beschikbaar.']},
    {version: '3.15.3', date: '11 oktober 2026', title: 'Wijzigingen op jouw moment', notes: ['Met Wijzigingen niet meer tonen zet je het automatische wijzigingsscherm uit, ook voor toekomstige versies.', 'Via het versienummer onderaan kun je wijzigingen blijven bekijken en automatisch tonen weer aanzetten.']},
    {
        "version": "3.15.2",
        "date": "10 oktober 2026",
        "title": "Wijzigingen overzichtelijk teruglezen",
        "notes": [
            "Wijzigingsscherm zoals Detect: vaste kop met sluitknop, scrollbare versiekaarten en een vaste knop Gezien.",
            "Nieuwste versie bovenaan met Nieuw-label; eerdere updates blijven terug te lezen.",
            "Eén keer automatisch per nieuwe versie; opnieuw openen via het versienummer. Agenda en filters blijven behouden."
        ]
    },
    {
        "version": "3.15.1",
        "date": "10 oktober 2026",
        "title": "Wedstrijdmarges en racekalender hersteld",
        "notes": [
            "Ingesprongen wedstrijdachtergrond rechtgetrokken: vlak sluit aan onder de datumbalk, terwijl tijd en zender dezelfde binnenmarge als de header behouden.",
            "F1-racekalender uit Jolpica beschikbaar in naamdetails en bij volgende races.",
            "Racenamen en sessietitels behouden in details; onbekende tijden expliciet weergegeven.",
            "Punten in de stand gebruiken het leesbare accent voor licht en donker thema."
        ]
    },
    {
        "version": "3.15.0",
        "date": "10 oktober 2026",
        "title": "Jouw standen en toernooien onder Meer",
        "notes": [
            "Meer is een standenmenu met sport/competitiekeuze, favorieten, laatst bekeken stand en instellingen onderaan.",
            "Eredivisie, Premier League, Champions/Europa/Conference League; WK/EK/Nations League dames en heren met groepsstanden, schema, uitslagen en bevestigde knock-outwedstrijden.",
            "F1 via Jolpica, PDC Order of Merit via Darts Rankings, Premier League darts via Mastercaller, MotoGP via officiële statistieken en handbal Champions League en EK/WK dames/heren via EHF.",
            "Bron, seizoen, ophaaltijd, peildatum, archief en bronfouten zichtbaar; oude februari/noodtabellen verwijderd.",
            "Dagelijks meerdere bronupdates met behoud van laatste betrouwbare gegevens; handmatig verversen herstart de app niet.",
            "Geïsoleerde standenstate, bescherming tegen verlate antwoorden bij tabwissels en naamdetails zonder agenda/filters te veranderen."
        ]
    },
    {
        "version": "3.14.4",
        "date": "10 oktober 2026",
        "title": "Verbeteringen en herstel",
        "notes": [
            "Ook dubbele clubnamen uit de Duitse, Franse, Italiaanse en Spaanse bronnen samengevoegd.",
            "Exacte bronvarianten getest, met aparte identiteiten voor Paris FC/PSG en eerste teams/reserves.",
            "Filters gebruiken nu correct enkelvoud bij één team of competitie."
        ]
    },
    {
        "version": "3.14.3",
        "date": "2026-10-10",
        "title": "Verbeteringen en herstel",
        "notes": [
            "Clubidentiteiten gedeeld tussen filters en bronontdubbeling; ESPN heeft voorrang op OpenFootball.",
            "Expliciete brontijdzones en Nederlandse weergavetijd, zomer/wintertijd, eenmalige migratie van oude OpenFootball-cache.",
            "Cache en renderpad beide ontdubbeld; geen verzonnen 15.00 voor ontbrekende starttijd.",
            "Native filterdialoog in top layer, zichtbare Wis filters en afzonderlijke teamverwijdering.",
            "Bestaande voorkeuren behouden."
        ]
    },
    {
        "version": "3.14.2",
        "date": "2026-10-10",
        "title": "Verbeteringen en herstel",
        "notes": [
            "Definitieve stylesheet na filterstylesheet: filterknop blijft leesbaar, weergavetabs krijgen ruimte en compacte bediening blijft consequent.",
            "Extra regressiecontrole op daadwerkelijke CSS-volgorde, tabafstand en knopkleuren."
        ]
    },
    {
        "version": "3.14.1",
        "date": "2026-10-10",
        "title": "Verbeteringen en herstel",
        "notes": [
            "Livecontrole: oude automatische scroll voorbij bediening vervangen door één gekozen dag, met bediening bovenaan.",
            "Zoeken doorloopt expliciet alle dagen binnen sport/filters; wissen herstelt de gekozen dag.",
            "Datum blijft gekozen zonder scroll-observer die onverwacht dagen wisselt."
        ]
    },
    {
        "version": "3.14.0",
        "date": "2026-10-10",
        "title": "Verbeteringen en herstel",
        "notes": [
            "Herindeling als tv-gids: rustige sporttabs, compacte wedstrijdregels en één accentkleur.",
            "Alleen datumregel blijft vast; vorige/volgende dag, native kalender en Vandaag.",
            "Korte filtersamenvatting; bestaande keuzes eenmalig overgenomen als Mijn voorkeuren. Voorkeuren bewaren/herstellen zonder tijdelijke filters te vermengen.",
            "Thema, verversen en standen onder Meer; focusherstel, achtergrond inert en Escape/Tab-bediening.",
            "Aanraakvlakken van 44 CSS-pixels, contrast, reflow en verminderde beweging.",
            "Bronnen, sportgebonden zoekfunctie en wedstrijdcache behouden."
        ]
    },
    {
        "version": "3.13.1",
        "date": "2026-10-09",
        "title": "Verbeteringen en herstel",
        "notes": [
            "Club-oefenwedstrijden blijven bij Clubs in plaats van Landenteams.",
            "Teamkeuzes en competitieaantallen gebruiken de getoonde periode (drie dagen terug, dertig vooruit), met vaste Nederlandse clubs en opgeslagen keuzes.",
            "Meer exacte club- en landnaamvarianten samengevoegd.",
            "Opgeslagen filters gelden direct bij openen, ook bij snel laden uit cache."
        ]
    },
    {
        "version": "3.13.0",
        "date": "2026-10-09",
        "title": "Verbeteringen en herstel",
        "notes": [
            "Compact zoekveld met wisknop; zoeken behoudt sportkeuze en voetbalfilters.",
            "Duidelijke Programma/Uitslagen-knoppen zonder onnodig verversen bij wisselen.",
            "Eén filterpaneel voor teams en competities; wijzigingen pas toepassen via Toon wedstrijden.",
            "Clubs en landenteams gescheiden, met Nederland mannen en vrouwen apart; selecties blijven bewaard.",
            "Actieve filters zichtbaar en afzonderlijk verwijderbaar; filters werken ook bij voetbaluitslagen.",
            "Nederland zoeken verwijst naar het team, niet naar alle Nederlandse competities.",
            "Hersteld: verborgen filterknoppen en zoekresultaten werden door CSS toch getoond."
        ]
    },
    {
        "version": "3.12.8",
        "date": "2026-10-04",
        "title": "Verbeteringen en herstel",
        "notes": [
            "Dagkoppen bedekken de wedstrijdregels niet meer: dartsdetails en starttijden zijn weer zichtbaar en aanklikbaar.",
            "Dartssessies zijn ook met Enter en de spatiebalk te openen en te sluiten.",
            "F1 toont Nederlandse sessienamen, circuitinformatie en starttijden in Nederlandse tijd."
        ]
    },
    {
        "version": "3.12.7",
        "date": "2026-10-04",
        "title": "Verbeteringen en herstel",
        "notes": [
            "De voetbalbron haalt nu ook wedstrijden van de afgelopen drie dagen op, inclusief Europese competities en interlands.",
            "Met Mijn competities blijven de afgelopen drie dagen aanklikbaar. Een lege dag meldt dat er geen wedstrijden in je selectie zijn.",
            "Verversen behoudt de gekozen datum, zodat de agenda niet terug springt naar vandaag."
        ]
    },
    {
        "version": "3.12.0",
        "date": "2026-09-05",
        "title": "Verbeteringen en herstel",
        "notes": [
            "Raceconditie bij het laden van zoeken en release notes opgelost; beide werken nu direct bij de eerste opening.",
            "Universeel zoeken zoekt tijdelijk in alle sporten en herstelt na wissen de eerdere sportkeuze.",
            "Zoekbereik uitgebreid en herbouwd voor sport, team, competitie, land, evenementtitel en zender.",
            "Suggesties verbeterd met typeaanduiding, ontdubbeling en bediening via aanraken, pijltjestoetsen en Enter.",
            "Duidelijke melding met wisknop toegevoegd wanneer een zoekopdracht geen resultaten heeft.",
            "Nieuw doorzoekbaar competitiefilter voor voetbal toegevoegd als compact venster naast het zoekveld.",
            "Competities in het filter worden dynamisch uit de geladen wedstrijden opgebouwd en tonen het aantal wedstrijden.",
            "Geselecteerde voetbalcompetities blijven lokaal bewaard; niets geselecteerd betekent alle competities.",
            "Oude verborgen club- en competitiefiltercode verwijderd."
        ]
    },
    {
        "version": "3.11.0",
        "date": "2026-08-31",
        "title": "Verbeteringen en herstel",
        "notes": [
            "Nieuwe release-notes-popup toegevoegd.",
            "De popup verschijnt automatisch één keer wanneer een nieuwe versie beschikbaar is.",
            "De popup toont alle gebruikersrelevante wijzigingen van die release.",
            "Het zichtbare versienummer onderaan de app is verhoogd naar v3.11.0 en opent de release notes opnieuw wanneer erop wordt getikt.",
            "Vaste releaseprocedure vastgelegd in `AGENTS.md`: iedere functionele wijziging vereist voortaan een versiebump, release notes en changelog-update.",
            "Universele zoekfunctie uit 3.10.1 meegenomen in de release notes: zoeken op sport, team, competitie, evenementtitel en zender, inclusief suggesties."
        ]
    },
    {
        "version": "3.10.1",
        "date": "2026-08-31",
        "title": "Verbeteringen en herstel",
        "notes": [
            "Zoekveld verbreed van alleen voetbalteams naar alle sporten.",
            "Zoeken werkt nu op sport, team, competitie, evenementtitel en zender.",
            "Voorbeelden: Ajax, Ziggo, Darts, MotoGP, Champions League.",
            "Suggesties toegevoegd tijdens het typen.",
            "Zoeklogica ondergebracht in `search-enhancements.js` en geladen via `football-policy.js`."
        ]
    }
];
    const RELEASE = Object.freeze(RELEASES[0]);

    const STORAGE_KEY = 'sportOpTvSeenRelease';
    const HIDE_CHANGES_KEY = 'sportOpTvHideAutomaticChanges';
    let hideChangesFallback = null;
    function changesHidden() {
        if (hideChangesFallback !== null) return hideChangesFallback;
        try { return localStorage.getItem(HIDE_CHANGES_KEY) === 'yes'; }
        catch (_) { return false; }
    }

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/\"/g, '&quot;');
    }

    function installStyles() {
        if (document.getElementById('release-notes-styles')) return;
        const style = document.createElement('style');
        style.id = 'release-notes-styles';
        style.textContent = `
            .release-notes-backdrop { --release-latest-bg:#eef7f0; position:fixed; inset:0; z-index:2000; display:flex; align-items:center; justify-content:center; padding:16px; background:rgba(0,0,0,.5); backdrop-filter:blur(4px); }
            .release-notes-dialog { width:min(560px,100%); max-height:calc(100vh - 32px); max-height:calc(100dvh - 32px); display:flex; flex-direction:column; overflow:hidden; background:var(--card-bg,#fff); color:var(--text,#111); border:1px solid var(--border,#ddd); border-radius:16px; box-shadow:0 24px 60px rgba(0,0,0,.35); }
            .release-notes-header { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:12px 16px; border-bottom:1px solid var(--border,#ddd); flex-shrink:0; }
            .release-notes-header h2 { display:flex; align-items:center; gap:8px; margin:0; font-size:1.1rem; }
            .release-notes-dismiss { display:grid; place-items:center; width:44px; height:44px; flex-shrink:0; border:0; border-radius:8px; background:transparent; color:inherit; font:inherit; cursor:pointer; }
            .release-notes-body { min-height:0; overflow:auto; overscroll-behavior:contain; padding:16px; }
            .release-notes-intro { margin:0 0 16px; color:var(--text-secondary,#666); line-height:1.5; }
            .release-notes-entry { background:var(--bg,#f5f5f5); border:1px solid var(--border,#ddd); border-radius:12px; padding:14px; margin-bottom:16px; }
            .release-notes-entry:last-child { margin-bottom:0; }
            .release-notes-entry.is-latest { border-color:var(--guide-accent,#166534); background:var(--release-latest-bg); }
            .release-notes-version { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
            .release-notes-version h3 { margin:0; font-size:1rem; }
            .release-notes-badge { border-radius:999px; padding:2px 7px; background:#166534; color:#fff; font-size:.72rem; font-weight:700; }
            .release-notes-date { margin:5px 0 12px; color:var(--text-secondary,#666); font-size:.8rem; }
            .release-notes-entry h4 { margin:0 0 12px; font-size:1rem; line-height:1.4; }
            .release-notes-entry ul { margin:0; padding:0; list-style:none; }
            .release-notes-entry li { display:flex; align-items:flex-start; gap:8px; margin:0 0 10px; line-height:1.5; }
            .release-notes-entry li:last-child { margin-bottom:0; }
            .release-notes-check { flex-shrink:0; width:16px; height:16px; margin-top:4px; color:var(--guide-accent,#166534); }
            .release-notes-footer { flex-shrink:0; padding:12px 16px; border-top:1px solid var(--border,#ddd); }
            .release-notes-preference { display:flex; align-items:center; gap:8px; min-height:44px; margin-bottom:8px; font-size:.9rem; cursor:pointer; }
            .release-notes-save-error { font-size:.85rem; margin:0 0 8px; }
            .release-notes-close { width:100%; min-height:44px; padding:10px 14px; border:0; border-radius:9px; background:#166534; color:#fff; font:inherit; font-weight:700; cursor:pointer; }
            [data-theme="dark"] .release-notes-backdrop { --release-latest-bg:#17352b; }
            .release-notes-dialog :focus-visible { outline:3px solid var(--guide-accent,#166534); outline-offset:2px; }
            .version-footer.release-notes-link { cursor:pointer; text-decoration:underline; text-underline-offset:3px; }
            @media(max-width:480px) { .release-notes-backdrop { padding:12px; } .release-notes-dialog { max-height:calc(100vh - 24px); max-height:calc(100dvh - 24px); } }
        `;
        document.head.appendChild(style);
    }

    function closeReleaseNotes(backdrop, markSeen) {
        if (markSeen) { try { localStorage.setItem(STORAGE_KEY, RELEASE.version); } catch (_) {} }
        backdrop.releaseBackground?.forEach(([node, inert]) => { node.inert = inert; });
        document.body.style.overflow = backdrop.previousOverflow || '';
        backdrop.remove();
        backdrop.returnFocus?.focus();
    }

    function showReleaseNotes(markSeenOnClose = true) {
        const existing = document.querySelector('.release-notes-backdrop');
        if (existing) closeReleaseNotes(existing, false);

        const backdrop = document.createElement('div');
        backdrop.className = 'release-notes-backdrop';
        backdrop.setAttribute('role', 'presentation');
        const check = '<svg class="release-notes-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>';
        backdrop.innerHTML = `
            <section class="release-notes-dialog" role="dialog" aria-modal="true" aria-labelledby="release-notes-title">
                <header class="release-notes-header">
                    <h2 id="release-notes-title"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2"/></svg>Wijzigingen</h2>
                    <button type="button" class="release-notes-dismiss" aria-label="Wijzigingen sluiten"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button>
                </header>
                <div class="release-notes-body" role="region" aria-label="Wijzigingen inhoud" tabindex="0">
                    <p class="release-notes-intro">Dit is er aangepast. De nieuwste versie staat bovenaan; eerdere updates blijven hieronder terug te lezen.</p>
                    ${RELEASES.map((entry,index) => `<article class="release-notes-entry ${index === 0 ? 'is-latest' : ''}">
                        <div class="release-notes-version"><h3>Versie ${escapeHtml(entry.version)}</h3>${index === 0 ? '<span class="release-notes-badge">Nieuw</span>' : ''}</div>
                        <p class="release-notes-date">${escapeHtml(entry.date)}</p>
                        <h4>${escapeHtml(entry.title)}</h4>
                        <ul>${entry.notes.map(note => `<li>${check}<span>${escapeHtml(note)}</span></li>`).join('')}</ul>
                    </article>`).join('')}
                </div>
                <footer class="release-notes-footer"><label class="release-notes-preference"><input type="checkbox" class="release-notes-hide" ${changesHidden() ? 'checked' : ''}>Wijzigingen niet meer tonen</label><p class="release-notes-save-error" role="alert" hidden>De keuze geldt nu, maar kon niet op dit apparaat worden opgeslagen.</p><button type="button" class="release-notes-close">Gezien</button></footer>
            </section>`;

        backdrop.returnFocus = document.activeElement;
        backdrop.previousOverflow = document.body.style.overflow;
        backdrop.releaseBackground = [...document.body.children].filter(node => !['SCRIPT', 'STYLE', 'LINK'].includes(node.tagName)).map(node => [node, node.inert]);
        backdrop.releaseBackground.forEach(([node]) => { node.inert = true; });
        document.body.style.overflow = 'hidden';
        document.body.appendChild(backdrop);
        const preference = backdrop.querySelector('.release-notes-hide');
        preference.addEventListener('change', () => {
            hideChangesFallback = preference.checked;
            let saved = true;
            try { localStorage.setItem(HIDE_CHANGES_KEY, preference.checked ? 'yes' : 'no'); hideChangesFallback = null; } catch (_) { saved = false; }
            backdrop.querySelector('.release-notes-save-error').hidden = saved;
        });
        const closeButton = backdrop.querySelector('.release-notes-close');
        closeButton.focus();
        const dismissButton = backdrop.querySelector('.release-notes-dismiss');
        dismissButton.addEventListener('click', () => closeReleaseNotes(backdrop, markSeenOnClose));
        backdrop.addEventListener('keydown', event => {
            if (event.key !== 'Tab') return;
            if (!event.shiftKey && document.activeElement === closeButton) { event.preventDefault(); dismissButton.focus(); }
            else if (event.shiftKey && document.activeElement === dismissButton) { event.preventDefault(); closeButton.focus(); }
        });
        closeButton.addEventListener('click', () => closeReleaseNotes(backdrop, markSeenOnClose));
        backdrop.addEventListener('click', event => {
            if (event.target === backdrop) closeReleaseNotes(backdrop, markSeenOnClose);
        });
        backdrop.addEventListener('keydown', function onKeydown(event) {
            if (event.key !== 'Escape' || !document.body.contains(backdrop)) return;
            backdrop.removeEventListener('keydown', onKeydown);
            closeReleaseNotes(backdrop, markSeenOnClose);
        });
    }

    function installVersionLink() {
        const version = document.querySelector('.version-footer');
        if (!version) return;
        version.textContent = `v${RELEASE.version}`;
        version.classList.add('release-notes-link');
        version.setAttribute('role', 'button');
        version.setAttribute('tabindex', '0');
        version.setAttribute('title', 'Bekijk release notes');
        version.addEventListener('click', () => showReleaseNotes(false));
        version.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                showReleaseNotes(false);
            }
        });
    }

    let initialized = false;

    function init() {
        if (initialized) return;
        initialized = true;
        installStyles();
        installVersionLink();
        let seen;
        try { seen = localStorage.getItem(STORAGE_KEY); } catch (_) {}
        if (!changesHidden() && seen !== RELEASE.version) {
            setTimeout(() => { if (!changesHidden()) showReleaseNotes(true); }, 250);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }

    window.SPORT_OP_TV_RELEASE = RELEASE;
})();

