// Premier League Darts 2027 als toernooiblok (toernooien.js).
// Avonden en plaatsen: ESPN, "Premier League Darts expands to 10 players with rotating
// 2027 format" (9-12-2026) en "2027 Premier League darts schedule" (24-9-2026); LiveDarts
// geeft hetzelfde schema. Tien spelers, elke avond acht; na avond 15 vallen nrs. 9 en 10 af.
// Uitslagen en stand: PDC-feed, bewaard per avond in data/darts-premier-league.json
// (scripts/update-darts-pl.cjs, elk uur). Punten per avond: winnaar 5, finalist 3,
// halvefinalisten 2 (PDC). Te zien bij Viaplay (rechten t/m 2032, sportcal.com).
(function () {
    'use strict';

    const NIGHTS = [
        ['2027-02-04', 'Glasgow', 'OVO Hydro'], ['2027-02-11', 'Berlijn', 'Uber Arena'], ['2027-02-18', 'Newcastle', 'Utilita Arena'],
        ['2027-02-25', 'Belfast', 'The O2 Belfast'], ['2027-03-04', 'Cardiff', 'Utilita Arena'],
        ['2027-03-11', 'Nottingham', 'Motorpoint Arena'], ['2027-03-18', 'Dublin', '3Arena'], ['2027-03-25', 'Antwerpen', 'AFAS Dome'],
        ['2027-04-01', 'Brighton', 'Brighton Centre'], ['2027-04-08', 'Manchester', 'AO Arena'], ['2027-04-15', 'Rotterdam', 'Rotterdam Ahoy'],
        ['2027-04-22', 'Liverpool', 'M&S Bank Arena'], ['2027-04-29', 'Birmingham', 'Utilita Arena'], ['2027-05-06', 'Leeds', 'First Direct Arena'],
        ['2027-05-13', 'Aberdeen', 'P&J Live'], ['2027-05-20', 'Sheffield', 'Utilita Arena'], ['2027-05-27', 'Londen', 'The O2']
    ].map(([date, city, venue], i) => ({ night: i + 1, date, city, venue, finals: i === 16 }));

    const POINTS = { winner: 5, runnerUp: 3, semi: 2 };
    const escapeHtml = value => String(value ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
    const day = key => { const d = new Date(`${key}T12:00:00`); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };

    const stageOf = s => { const v = String(s || '').toLowerCase(); return v.startsWith('quarter') ? 'qf' : v.startsWith('semi') ? 'sf' : v === 'final' ? 'f' : ''; };
    const done = f => Array.isArray(f.score) && /result/i.test(f.status || '');

    function flag(cc) {
        const code = String(cc || '').toLowerCase();
        return code ? `<img src="logos/flags/${escapeHtml(code)}.svg" alt="" class="wk-flag" onerror="this.remove()">` : '';
    }

    function name(player) {
        const html = `${flag(player.cc)}${escapeHtml(player.name)}`;
        return player.cc === 'NL' ? `<span class="wk-nl">${html}</span>` : `<span class="hwk-team">${html}</span>`;
    }

    // Stand na de competitieavonden (1–16): punten, dan legsaldo, dan gewonnen legs.
    function standings(fixtures = []) {
        const rows = new Map();
        const row = p => {
            if (!p?.name) return null;
            if (!rows.has(p.name)) rows.set(p.name, { player: p, points: 0, nights: 0, wins: 0, legsFor: 0, legsAgainst: 0 });
            return rows.get(p.name);
        };
        const league = fixtures.filter(f => f.night <= 16 && done(f));
        const seen = new Map();
        league.forEach(f => {
            const stage = stageOf(f.stage);
            const [a, b] = f.score;
            const home = row(f.home), away = row(f.away);
            if (!home || !away) return;
            home.legsFor += a; home.legsAgainst += b; away.legsFor += b; away.legsAgainst += a;
            [home, away].forEach(r => { const key = `${f.night}|${r.player.name}`; if (!seen.has(key)) { seen.set(key, true); r.nights++; } });
            const winner = a > b ? home : away, loser = a > b ? away : home;
            if (stage === 'sf') loser.points += POINTS.semi;
            if (stage === 'f') { winner.points += POINTS.winner; loser.points += POINTS.runnerUp; winner.wins++; }
        });
        return [...rows.values()].sort((x, y) => y.points - x.points
            || (y.legsFor - y.legsAgainst) - (x.legsFor - x.legsAgainst)
            || y.legsFor - x.legsFor || x.player.name.localeCompare(y.player.name));
    }

    function standingsHtml(fixtures) {
        const rows = standings(fixtures);
        if (!rows.length) return '<p class="hwk-note">De stand verschijnt na de eerste avond (4 februari).</p>';
        return `<div class="hwk-table"><div class="hwk-row hwk-head pl-row"><span></span><span>Av</span><span>+/-</span><span>P</span></div>`
            + rows.map((r, i) => `<div class="hwk-row pl-row${i < 4 ? ' hwk-through' : ''}"><span class="hwk-name">${i + 1}. ${name(r.player)}</span>`
                + `<span>${r.nights}</span><span>${r.legsFor - r.legsAgainst > 0 ? '+' : ''}${r.legsFor - r.legsAgainst}</span><span class="hwk-pts">${r.points}</span></div>`).join('')
            + `</div>`;
    }

    // Per avond: plaats en winnaar (alleen als de finale van die avond gespeeld is).
    function nightsHtml(fixtures, available = null) {
        return NIGHTS.map(n => {
            const final = fixtures.find(f => f.night === n.night && stageOf(f.stage) === 'f' && done(f));
            const winner = final ? (final.score[0] > final.score[1] ? final.home : final.away) : null;
            const label = n.finals ? 'Finaleavond' : `Avond ${n.night}`;
            const tappable = !available || available.has(n.date);
            return `<${tappable ? `button type="button" class="hwk-match" data-wk-date="${n.date}"` : 'div class="hwk-match"'}><span class="hwk-when">${escapeHtml(label)} · ${escapeHtml(day(n.date))}<span>${escapeHtml(n.city)}</span></span>`
                + `<span class="hwk-line">${winner ? `${name(winner)} <span class="hwk-dash">won</span>` : `<span class="hwk-tbd">${escapeHtml(n.venue)}</span>`}</span></${tappable ? 'button' : 'div'}>`;
        }).join('');
    }

    const TOURNAMENT = {
        id: 'premier-league-darts-2027',
        sport: 'darts',
        name: 'Premier League Darts',
        channel: 'Viaplay',
        from: NIGHTS[0].date,
        to: NIGHTS.at(-1).date,
        describe({ data = {}, availableDates } = {}) {
            const fixtures = data.dartsPl || [];
            const available = Array.isArray(availableDates) && availableDates.length ? new Set(availableDates) : null;
            return {
                sub: '17 donderdagavonden · 10 spelers, elke avond 8',
                phases: NIGHTS.map(n => ({ key: `n${n.night}`, name: n.finals ? 'Finale' : n.city, from: n.date, to: n.date })),
                overviewTitle: 'Stand en avonden',
                panels: [
                    { key: 'stand', name: 'Stand', html: standingsHtml(fixtures) },
                    { key: 'nights', name: 'Avonden', html: nightsHtml(fixtures, available) }
                ]
            };
        }
    };
    window.SPORT_OP_TV_TOERNOOIEN?.register(TOURNAMENT);

    // Avonden voor het dagprogramma zolang de PDC nog geen partijen heeft.
    function calendarEntries() {
        return NIGHTS.map(n => ({
            date: n.date, time: '20:00',
            event: n.finals ? 'Premier League Darts - Finaleavond' : `Premier League Darts - Avond ${n.night}`,
            location: `${n.city}, ${n.venue}`, channel: 'Viaplay'
        }));
    }

    window.SPORT_OP_TV_DARTS_PL = { NIGHTS, POINTS, standings, TOURNAMENT, calendarEntries };
})();
