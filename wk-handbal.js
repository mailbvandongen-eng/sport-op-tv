// WK Handbal mannen 2027: WK-blok met fases, WK-overzicht (groepen, hoofdronde,
// finales) en nette dagregels. Alle wedstrijden, tijden en uitslagen komen uit
// data/handball-wk.json (IHF, elk uur via scripts/update-handball-wk.cjs).
// Te zien bij Viaplay (rechten WK's handbal t/m 2031, handbalinside.nl).
(function () {
    'use strict';

    const WK = {
        name: 'WK Handbal 2027',
        host: 'Duitsland',
        channel: 'Viaplay',
        showFrom: '2027-01-06',
        showTo: '2027-01-31',
        competition: 'WK Handbal 2027'
    };

    const PHASES = [
        { key: 'prelim', name: 'Voorronde', phases: ['prelim'] },
        { key: 'main', name: 'Hoofdronde', phases: ['main'] },
        { key: 'qf', name: 'Kwartfinales', phases: ['qf'] },
        { key: 'sf', name: 'Halve finales', phases: ['sf'] },
        { key: 'final', name: 'Finale', phases: ['final', 'bronze'] }
    ];

    // IHF-naam -> Nederlandse naam en vlag (logos/flags/<code>.svg).
    const TEAMS = {
        'Germany': ['Duitsland', 'de'], 'Serbia': ['Servië', 'rs'], 'Tunisia': ['Tunesië', 'tn'], 'Uruguay': ['Uruguay', 'uy'],
        'Egypt': ['Egypte', 'eg'], 'Italy': ['Italië', 'it'], 'Cape Verde': ['Kaapverdië', 'cv'], 'Saudi Arabia': ['Saoedi-Arabië', 'sa'],
        'Croatia': ['Kroatië', 'hr'], 'Spain': ['Spanje', 'es'], 'Chile': ['Chili', 'cl'], 'Turkiye': ['Turkije', 'tr'],
        'Argentina': ['Argentinië', 'ar'], 'France': ['Frankrijk', 'fr'], 'Brazil': ['Brazilië', 'br'], 'Kuwait': ['Koeweit', 'kw'],
        'Sweden': ['Zweden', 'se'], 'Norway': ['Noorwegen', 'no'], 'Greece': ['Griekenland', 'gr'], 'Qatar': ['Qatar', 'qa'],
        'Portugal': ['Portugal', 'pt'], 'Faroe Islands': ['Faeröer', 'fo'], 'Poland': ['Polen', 'pl'], 'Algeria': ['Algerije', 'dz'],
        'Denmark': ['Denemarken', 'dk'], 'Slovenia': ['Slovenië', 'si'], 'United States of America': ['Verenigde Staten', 'us'], 'Angola': ['Angola', 'ao'],
        'Iceland': ['IJsland', 'is'], 'North Macedonia': ['Noord-Macedonië', 'mk'], 'Bahrain': ['Bahrein', 'bh'], 'Japan': ['Japan', 'jp'],
        'Netherlands': ['Nederland', 'nl']
    };

    const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
    const DAYS = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];

    const escapeHtml = value => String(value ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    // Plaatshouders van de IHF in gewone taal.
    function placeholderName(code = '') {
        const c = String(code).trim();
        let m;
        if ((m = c.match(/^([A-H])([1-4])$/))) return `nr. ${m[2]} groep ${m[1]}`;
        if ((m = c.match(/^MR(I{1,3}|IV)([1-6])$/))) return `nr. ${m[2]} hoofdronde ${m[1]}`;
        if ((m = c.match(/^PC(I{1,2})([1-4])$/))) return `nr. ${m[2]} President's Cup ${m[1]}`;
        if ((m = c.match(/^([WL])\s*QF(\d)$/))) return `${m[1] === 'W' ? 'winnaar' : 'verliezer'} kwartfinale ${m[2]}`;
        if ((m = c.match(/^([WL])\s*SF(\d)$/))) return `${m[1] === 'W' ? 'winnaar' : 'verliezer'} halve finale ${m[2]}`;
        if ((m = c.match(/^([WL])\s*(\d+-\d+)\.(\d)$/))) return `${m[1] === 'W' ? 'winnaar' : 'verliezer'} duel ${m[2].replace('-', '–')} (${m[3]})`;
        return '';
    }

    function teamInfo(name = '') {
        const known = TEAMS[name];
        if (known) return { name: known[0], flag: known[1], real: true };
        const placeholder = placeholderName(name);
        return { name: placeholder || name, flag: '', real: !placeholder };
    }

    function teamHtml(name) {
        const t = teamInfo(name);
        if (!t.real) return `<span class="hwk-tbd">${escapeHtml(t.name)}</span>`;
        const flag = t.flag ? `<img src="logos/flags/${t.flag}.svg" alt="" class="hwk-flag">` : '';
        return `<span class="hwk-team">${flag}${escapeHtml(t.name)}</span>`;
    }

    function phaseLabel(match) {
        switch (match.phase) {
            case 'prelim': return `Voorronde · groep ${match.group}`;
            case 'main': return `Hoofdronde${match.group ? ` · groep ${match.group}` : ''}`;
            case 'president': return `President's Cup${match.group ? ` ${match.group}` : ''}`;
            case 'qf': return 'Kwartfinale';
            case 'sf': return 'Halve finale';
            case 'bronze': return 'Troostfinale (brons)';
            case 'final': return 'Finale';
            case 'placement': return `Plaatsing ${String(match.group || '').replace('-', '–')}`;
            default: return match.round || '';
        }
    }

    function formatRange(from, to) {
        const a = new Date(`${from}T12:00:00`);
        const b = new Date(`${to}T12:00:00`);
        if (from === to) return `${a.getDate()} ${MONTHS[a.getMonth()]}`;
        if (a.getMonth() === b.getMonth()) return `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]}`;
        return `${a.getDate()} ${MONTHS[a.getMonth()]}–${b.getDate()} ${MONTHS[b.getMonth()]}`;
    }

    function formatDay(dateKey) {
        const d = new Date(`${dateKey}T12:00:00`);
        return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
    }

    // Fasen met hun echte data uit het schema.
    function phaseRanges(matches = []) {
        return PHASES.map(phase => {
            const dates = matches.filter(m => phase.phases.includes(m.phase)).map(m => m.date).sort();
            return dates.length ? { ...phase, from: dates[0], to: dates.at(-1) } : null;
        }).filter(Boolean);
    }

    function isWkPeriod(todayKey) {
        return todayKey >= WK.showFrom && todayKey <= WK.showTo;
    }

    const played = m => Array.isArray(m.score) && m.score.length === 2 && (m.finished || !m.live);

    // Stand: 2 punten voor winst, 1 voor gelijk. Bij gelijke punten: onderling
    // resultaat, dan doelsaldo, dan meeste doelpunten (IHF-reglement, vereenvoudigd).
    function rawTable(teams, matches) {
        const rows = new Map(teams.map(team => [team, { team, played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }]));
        matches.filter(played).forEach(m => {
            const home = rows.get(m.home), away = rows.get(m.away);
            if (!home || !away) return;
            const [h, a] = m.score;
            home.played++; away.played++;
            home.goalsFor += h; home.goalsAgainst += a; away.goalsFor += a; away.goalsAgainst += h;
            if (h > a) { home.won++; away.lost++; home.points += 2; }
            else if (h < a) { away.won++; home.lost++; away.points += 2; }
            else { home.drawn++; away.drawn++; home.points++; away.points++; }
        });
        return [...rows.values()];
    }

    function table(teams, matches) {
        const rows = new Map(rawTable(teams, matches).map(r => [r.team, r]));
        // Gelijke punten: eerst een onderlinge stand tussen alleen die ploegen.
        const all = [...rows.values()];
        const mini = tied => {
            const sub = rawTable(tied, matches.filter(m => tied.includes(m.home) && tied.includes(m.away)));
            return new Map(sub.map(r => [r.team, r]));
        };
        const byPoints = new Map();
        all.forEach(r => { if (!byPoints.has(r.points)) byPoints.set(r.points, []); byPoints.get(r.points).push(r.team); });
        const miniOf = new Map();
        byPoints.forEach(teamsTied => { if (teamsTied.length > 1) { const m = mini(teamsTied); teamsTied.forEach(t => miniOf.set(t, m.get(t))); } });
        const gd = r => r.goalsFor - r.goalsAgainst;
        return all.sort((x, y) => y.points - x.points
            || ((miniOf.get(y.team)?.points || 0) - (miniOf.get(x.team)?.points || 0))
            || ((miniOf.get(y.team) ? gd(miniOf.get(y.team)) : 0) - (miniOf.get(x.team) ? gd(miniOf.get(x.team)) : 0))
            || ((miniOf.get(y.team)?.goalsFor || 0) - (miniOf.get(x.team)?.goalsFor || 0))
            || gd(y) - gd(x)
            || y.goalsFor - x.goalsFor
            || teams.indexOf(x.team) - teams.indexOf(y.team));
    }

    function teamsOf(matches) {
        const teams = [];
        matches.forEach(m => [m.home, m.away].forEach(t => { if (teamInfo(t).real && !teams.includes(t)) teams.push(t); }));
        return teams;
    }

    function groupTables(matches = []) {
        const prelim = 'ABCDEFGH'.split('').map(group => {
            const games = matches.filter(m => m.phase === 'prelim' && m.group === group);
            return games.length ? { group, rows: table(teamsOf(games), games) } : null;
        }).filter(Boolean);
        // Hoofdronde: punten tegen ploegen uit je voorrondegroep die ook doorgingen, tellen mee.
        const main = ['I', 'II', 'III', 'IV'].map(group => {
            const games = matches.filter(m => m.phase === 'main' && m.group === group);
            if (!games.length) return null;
            const teams = teamsOf(games);
            const sources = { I: 'AB', II: 'CD', III: 'EF', IV: 'GH' }[group];
            if (teams.length < 6) return { group, rows: [], sources };
            const carried = matches.filter(m => m.phase === 'prelim' && teams.includes(m.home) && teams.includes(m.away));
            return { group, rows: table(teams, [...carried, ...games]), sources };
        }).filter(Boolean);
        return { prelim, main };
    }

    function tableHtml(title, rows, qualify) {
        if (!rows.length) return '';
        return `<div class="hwk-table"><div class="hwk-table-title">${escapeHtml(title)}</div>`
            + `<div class="hwk-row hwk-head"><span></span><span>G</span><span>+/-</span><span>P</span></div>`
            + rows.map((r, i) => `<div class="hwk-row${i < qualify ? ' hwk-through' : ''}"><span class="hwk-name">${teamHtml(r.team)}</span>`
                + `<span>${r.played}</span><span>${r.goalsFor - r.goalsAgainst > 0 ? '+' : ''}${r.goalsFor - r.goalsAgainst}</span><span class="hwk-pts">${r.points}</span></div>`).join('')
            + `</div>`;
    }

    function matchLineHtml(m) {
        const score = played(m) ? `<span class="hwk-score">${m.score[0]}–${m.score[1]}</span>` : (m.live ? '<span class="hwk-live">LIVE</span>' : '<span class="hwk-dash">–</span>');
        const when = `${formatDay(m.date)}${m.time ? ` · ${m.time}` : ''}`;
        return `<button type="button" class="hwk-match" data-wk-date="${escapeHtml(m.date)}"><span class="hwk-when">${escapeHtml(when)}<span>${escapeHtml(phaseLabel(m))}</span></span>`
            + `<span class="hwk-line">${teamHtml(m.home)} ${score} ${teamHtml(m.away)}</span></button>`;
    }

    function currentPhaseKey(ranges, todayKey) {
        const now = ranges.find(r => todayKey >= r.from && todayKey <= r.to);
        if (now) return now.key;
        const next = ranges.find(r => todayKey < r.from);
        return next ? next.key : ranges.at(-1)?.key || 'prelim';
    }

    function renderOverview({ matches = [], todayKey, availableDates = [] } = {}) {
        if (!todayKey || !isWkPeriod(todayKey) || !matches.length) return '';
        const ranges = phaseRanges(matches);
        const dates = new Set(availableDates);
        const current = currentPhaseKey(ranges, todayKey);
        const chips = ranges.map(range => {
            const running = todayKey >= range.from && todayKey <= range.to;
            const target = running && dates.has(todayKey) ? todayKey
                : [...new Set(matches.filter(m => range.phases.includes(m.phase)).map(m => m.date))].sort().find(d => dates.has(d)) || '';
            const cls = `wk-chip${running ? ' wk-now' : ''}${todayKey > range.to ? ' wk-done' : ''}`;
            return `<button type="button" class="${cls}"${target ? ` data-wk-date="${target}"` : ' disabled'}${running ? ' aria-current="date"' : ''}>`
                + `<span class="wk-chip-name">${escapeHtml(range.name)}</span><span class="wk-chip-date">${escapeHtml(formatRange(range.from, range.to))}</span></button>`;
        }).join('');

        const { prelim, main } = groupTables(matches);
        const prelimHtml = prelim.map(g => tableHtml(`Groep ${g.group}`, g.rows, 3)).join('');
        const mainHtml = main.map(g => g.rows.length
            ? tableHtml(`Groep ${g.group}`, g.rows, 2)
            : `<div class="hwk-table"><div class="hwk-table-title">Groep ${g.group}</div><p class="hwk-note">nrs. 1–3 van groep ${g.sources[0]} en ${g.sources[1]}</p></div>`).join('');
        const order = { qf: 0, sf: 1, bronze: 2, final: 3 };
        const finals = matches.filter(m => m.phase in order)
            .sort((a, b) => order[a.phase] - order[b.phase] || a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
        const finalsHtml = finals.map(matchLineHtml).join('');
        const tabs = [
            { key: 'prelim', name: 'Voorronde', html: `<div class="hwk-grid">${prelimHtml}</div>` },
            { key: 'main', name: 'Hoofdronde', html: `<div class="hwk-grid">${mainHtml}</div>` },
            { key: 'finals', name: 'Finales', html: finalsHtml }
        ];
        const activeTab = current === 'prelim' ? 'prelim' : current === 'main' ? 'main' : 'finals';

        const overview = `<details class="wk-dutch hwk-overview-list" id="hwk-overview">`
            + `<summary><span class="wk-dutch-title">WK-overzicht</span></summary>`
            + `<div class="hwk-tabs" role="tablist">${tabs.map(t => `<button type="button" role="tab" class="hwk-tab" data-hwk-tab="${t.key}" aria-selected="${t.key === activeTab}">${t.name}</button>`).join('')}</div>`
            + tabs.map(t => `<div class="hwk-panel" data-hwk-panel="${t.key}"${t.key === activeTab ? '' : ' hidden'}>${t.html}</div>`).join('')
            + `</details>`;

        const first = ranges[0]?.from || '2027-01-13';
        const last = ranges.at(-1)?.to || '2027-01-31';
        return `<section class="wk-overview hwk" aria-label="${escapeHtml(WK.name)}">`
            + `<div class="wk-head"><div><h2 class="wk-title">${escapeHtml(WK.name)}</h2><p class="wk-sub">${escapeHtml(formatRange(first, last))}<br>${escapeHtml(WK.host)} · 32 landen</p></div>`
            + `<span class="wk-channel">${escapeHtml(WK.channel)}</span></div>`
            + `<div class="wk-rounds" role="list">${chips}</div>`
            + overview
            + `</section>`;
    }

    // WK-wedstrijden als agenda-items voor de handbaldag.
    function toEvents(matches = [], { isLiveNow = () => false } = {}) {
        return matches.map(m => {
            const home = teamInfo(m.home).name, away = teamInfo(m.away).name;
            const date = m.utc ? new Date(m.utc) : new Date(`${m.date}T12:00:00`);
            return {
                date,
                time: m.time || '–',
                title: `${home} – ${away}`,
                titleHtml: `${teamHtml(m.home)} <span class="hwk-dash">–</span> ${teamHtml(m.away)}`,
                subLabel: phaseLabel(m),
                home, away,
                location: [m.city && ({ Munich: 'München', Cologne: 'Keulen', Hanover: 'Hannover' }[m.city] || m.city), m.arena].filter(Boolean).join(' · '),
                competition: WK.competition,
                channel: WK.channel,
                score: null,
                source: 'IHF',
                isStatic: false,
                sportType: 'handbal',
                live: Boolean(m.live) || (Boolean(m.utc) && !played(m) && isLiveNow(date, null, 2)),
                wkHandball: true
            };
        });
    }

    window.SPORT_OP_TV_HANDBAL_WK = { WK, TEAMS, placeholderName, teamInfo, phaseLabel, phaseRanges, table, groupTables, renderOverview, toEvents, isWkPeriod };
})();
