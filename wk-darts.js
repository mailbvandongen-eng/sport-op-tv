// WK Darts: overzicht van rondes, Nederlanders en duidelijke dagregels.
// Wedstrijden, tijden, uitslagen en landen komen uit de PDC-fixturesfeed.
// De rondedata staan niet per partij in de feed (latere rondes hebben nog
// een voorlopige datum); die komen uit het officiële speelschema:
// Sky Sports, "World Darts Championship 2026/27 dates, format, schedule"
// en Wikipedia "2027 PDC World Darts Championship" (opgehaald 11-12-2026).
(function () {
    'use strict';

    const WK = {
        name: 'WK Darts 2026/27',
        venue: 'Alexandra Palace, Londen',
        channel: 'Viaplay',
        // Overzicht tonen van een week voor de start tot en met de finaledag.
        showFrom: '2026-12-04',
        showTo: '2027-01-03',
        rounds: [
            { key: 'last 128', name: 'Eerste ronde', short: '1e ronde', from: '2026-12-11', to: '2026-12-19' },
            { key: 'last 64', name: 'Tweede ronde', short: '2e ronde', from: '2026-12-20', to: '2026-12-23' },
            { key: 'last 32', name: 'Derde ronde', short: '3e ronde', from: '2026-12-27', to: '2026-12-29' },
            { key: 'last 16', name: 'Achtste finales', short: 'Achtste finales', from: '2026-12-29', to: '2026-12-30' },
            { key: 'quarter-final', name: 'Kwartfinales', short: 'Kwartfinales', from: '2027-01-01', to: '2027-01-01' },
            { key: 'semi-final', name: 'Halve finales', short: 'Halve finales', from: '2027-01-02', to: '2027-01-02' },
            { key: 'final', name: 'Finale', short: 'Finale', from: '2027-01-03', to: '2027-01-03' }
        ]
    };

    const MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
    const DAYS = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];

    const escapeHtml = value => String(value ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    // Alleen het WK zelf, niet de kwalificatietoernooien.
    function isWkTournament(name = '') {
        const value = String(name || '').toLowerCase();
        return /world championship$/.test(value.trim()) && !/qualifier|women|youth|seniors|wdf/.test(value);
    }

    function stageKey(stageName = '') {
        return String(stageName || '').trim().toLowerCase().replace(/s$/, '').replace('semi-finals', 'semi-final');
    }

    function getRound(stageName = '') {
        const key = stageKey(stageName);
        return WK.rounds.find(round => round.key === key) || null;
    }

    function roundName(stageName = '') {
        return getRound(stageName)?.name || '';
    }

    function participantName(participant) {
        if (!participant) return '';
        return [participant.firstName, participant.lastName].map(part => String(part || '').trim()).filter(Boolean).join(' ');
    }

    function players(attributes = {}) {
        const parts = String(attributes.name || '').split(/\s+vs\s+/i).map(part => part.trim());
        const clean = value => (value && !/^N\/A$/i.test(value) ? value : '');
        return {
            home: participantName(attributes.participant1) || clean(parts[0]),
            away: participantName(attributes.participant2) || clean(parts[1]),
            homeNL: attributes.participant1?.countryCode === 'NL',
            awayNL: attributes.participant2?.countryCode === 'NL'
        };
    }

    // De PDC zet partijen van latere rondes eerst allemaal op één voorlopig
    // tijdstip. Zo'n tijd is geen echte aanvangstijd: niet als partij tonen.
    function placeholderSlots(list) {
        const counts = new Map();
        list.forEach(a => {
            const slot = `${a.startDate}T${a.startTime || ''}`;
            counts.set(slot, (counts.get(slot) || 0) + 1);
        });
        return counts;
    }

    function isPlaceholder(attributes, counts) {
        const { home, away } = players(attributes);
        if (!home && !away) return true;
        if (!attributes.startTime) return true;
        return (counts.get(`${attributes.startDate}T${attributes.startTime}`) || 0) > 1;
    }

    function wkFixtures(fixtures = []) {
        return fixtures
            .map(fixture => fixture?.attributes || fixture)
            .filter(a => a && isWkTournament(a.tournament?.name || ''));
    }

    function localParts(attributes) {
        const date = attributes.startTime
            ? new Date(`${attributes.startDate}T${attributes.startTime}Z`)
            : new Date(`${attributes.startDate}T12:00:00Z`);
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
        }).formatToParts(date).reduce((out, part) => { out[part.type] = part.value; return out; }, {});
        return { dateKey: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}`, date };
    }

    function hasResult(a) {
        return String(a.status || '').toLowerCase() === 'result'
            && Number.isFinite(a.participant1Score) && Number.isFinite(a.participant2Score);
    }

    function formatDay(dateKey) {
        const d = new Date(`${dateKey}T12:00:00`);
        return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
    }

    function formatRange(from, to) {
        const a = new Date(`${from}T12:00:00`);
        const b = new Date(`${to}T12:00:00`);
        if (from === to) return `${a.getDate()} ${MONTHS[a.getMonth()]}`;
        if (a.getMonth() === b.getMonth()) return `${a.getDate()}–${b.getDate()} ${MONTHS[b.getMonth()]}`;
        return `${a.getDate()} ${MONTHS[a.getMonth()]}–${b.getDate()} ${MONTHS[b.getMonth()]}`;
    }

    function nameHtml(name, isNL) {
        const safe = escapeHtml(name);
        return isNL ? `<span class="wk-nl"><img src="logos/flags/nl.svg" alt="Nederland" class="wk-flag">${safe}</span>` : safe;
    }

    // Eén regel in het dagprogramma: "± 20:19  Speler – Speler".
    function scheduleItemHtml(attributes, localTime) {
        const p = players(attributes);
        const home = p.home ? nameHtml(p.home, p.homeNL) : 'Tegenstander volgt';
        const away = p.away ? nameHtml(p.away, p.awayNL) : 'tegenstander volgt';
        const time = localTime ? `<span class="wk-time" title="Verwachte begintijd">± ${escapeHtml(localTime)}</span> ` : '';
        return `${time}<span class="wk-match">${home} <span class="wk-dash">–</span> ${away}</span>`;
    }

    function activeRounds(todayKey) {
        return WK.rounds.filter(round => todayKey >= round.from && todayKey <= round.to);
    }

    function isWkPeriod(todayKey) {
        return todayKey >= WK.showFrom && todayKey <= WK.showTo;
    }

    // Alle Nederlanders: hun gespeelde en geplande partijen, en wie nog meedoet.
    function dutchOverview(fixtures = [], now = new Date()) {
        const list = wkFixtures(fixtures);
        const counts = placeholderSlots(list);
        const playersByName = new Map();
        const rows = [];

        list.forEach(a => {
            const p = players(a);
            if (!p.homeNL && !p.awayNL) return;
            [[p.home, p.homeNL], [p.away, p.awayNL]].forEach(([name, isNL]) => {
                if (isNL && name && !playersByName.has(name)) playersByName.set(name, { name, out: false, lastRound: -1, wonLast: false, nextKnown: false });
            });
            const roundIndex = WK.rounds.findIndex(round => round.key === stageKey(a.stage?.name));
            const placeholder = isPlaceholder(a, counts);
            const result = hasResult(a);
            [[p.home, p.homeNL, a.participant1Score, a.participant2Score], [p.away, p.awayNL, a.participant2Score, a.participant1Score]].forEach(([name, isNL, own, other]) => {
                if (!isNL || !name) return;
                const player = playersByName.get(name);
                if (roundIndex >= player.lastRound) {
                    if (result) {
                        player.lastRound = roundIndex;
                        player.wonLast = own > other;
                        player.out = own < other;
                    } else if (!placeholder) {
                        player.lastRound = roundIndex;
                        player.wonLast = false;
                        player.nextKnown = true;
                    }
                }
            });
            if (placeholder) return;
            const local = localParts(a);
            const live = !result && now >= local.date && now - local.date < 2.5 * 3600 * 1000;
            rows.push({
                dateKey: local.dateKey,
                time: local.time,
                round: roundName(a.stage?.name),
                ...p,
                score: result ? [a.participant1Score, a.participant2Score] : null,
                live,
                sortKey: local.date.getTime()
            });
        });

        // Wie zijn laatste partij won en nog geen echte nieuwe partij heeft:
        // de volgende ronde met de rondedata, tegenstander en dag volgen.
        const pending = [];
        playersByName.forEach(player => {
            if (player.out || !player.wonLast) return;
            const next = WK.rounds[player.lastRound + 1];
            if (!next) return;
            pending.push({ name: player.name, round: next.name, from: next.from, to: next.to });
        });
        pending.sort((a, b) => a.from.localeCompare(b.from) || a.name.localeCompare(b.name));
        rows.sort((a, b) => a.sortKey - b.sortKey);

        const total = playersByName.size;
        const stillIn = [...playersByName.values()].filter(player => !player.out).length;
        const champion = [...playersByName.values()].find(player => player.lastRound === WK.rounds.length - 1 && player.wonLast);
        return { rows, pending, total, stillIn, champion: champion?.name || '' };
    }

    function rowHtml(row) {
        const homeWon = row.score && row.score[0] > row.score[1];
        const awayWon = row.score && row.score[1] > row.score[0];
        const side = (name, isNL, won, lost) => `<span class="wk-side${won ? ' wk-won' : ''}${lost ? ' wk-lost' : ''}">${nameHtml(name || 'Tegenstander volgt', isNL)}</span>`;
        const middle = row.score
            ? `<span class="wk-score">${row.score[0]}–${row.score[1]}</span>`
            : (row.live ? '<span class="wk-live">LIVE</span>' : '<span class="wk-dash">–</span>');
        const when = row.score ? escapeHtml(formatDay(row.dateKey)) : `${escapeHtml(formatDay(row.dateKey))} · ± ${escapeHtml(row.time)}`;
        return `<button type="button" class="wk-row${row.score ? ' wk-played' : ''}" data-wk-date="${escapeHtml(row.dateKey)}">`
            + `<span class="wk-when">${when}<span class="wk-round">${escapeHtml(row.round)}</span></span>`
            + `<span class="wk-line">${side(row.home, row.homeNL, homeWon, awayWon)} ${middle} ${side(row.away, row.awayNL, awayWon, homeWon)}</span>`
            + `</button>`;
    }

    function pendingHtml(item) {
        return `<button type="button" class="wk-row wk-pending" data-wk-date="${escapeHtml(item.from)}">`
            + `<span class="wk-when">${escapeHtml(formatRange(item.from, item.to))}<span class="wk-round">${escapeHtml(item.round)}</span></span>`
            + `<span class="wk-line"><span class="wk-side">${nameHtml(item.name, true)}</span> <span class="wk-dash">–</span> <span class="wk-side wk-tbd">tegenstander volgt</span></span>`
            + `</button>`;
    }

    function renderOverview({ fixtures = [], todayKey, open = false, availableDates = [] } = {}) {
        if (!todayKey || !isWkPeriod(todayKey)) return '';
        const current = new Set(activeRounds(todayKey).map(round => round.key));
        const dates = new Set(availableDates);
        const firstDate = round => {
            if (current.has(round.key) && dates.has(todayKey)) return todayKey;
            for (let d = new Date(`${round.from}T12:00:00`); ; d.setDate(d.getDate() + 1)) {
                const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                if (key > round.to) return '';
                if (dates.has(key)) return key;
            }
        };

        const chips = WK.rounds.map(round => {
            const done = todayKey > round.to;
            const target = firstDate(round);
            const cls = `wk-chip${current.has(round.key) ? ' wk-now' : ''}${done ? ' wk-done' : ''}`;
            const attrs = target ? ` data-wk-date="${target}"` : ' disabled';
            return `<button type="button" class="${cls}"${attrs}${current.has(round.key) ? ' aria-current="date"' : ''}>`
                + `<span class="wk-chip-name">${escapeHtml(round.short)}</span>`
                + `<span class="wk-chip-date">${escapeHtml(formatRange(round.from, round.to))}</span></button>`;
        }).join('');

        const dutch = dutchOverview(fixtures);
        let dutchHtml = '';
        if (dutch.total > 0) {
            const upcoming = dutch.rows.filter(row => !row.score);
            const played = dutch.rows.filter(row => row.score).reverse();
            const summary = dutch.champion
                ? `${escapeHtml(dutch.champion)} is wereldkampioen`
                : `${dutch.stillIn} van ${dutch.total} nog in de race`;
            dutchHtml = `<details class="wk-dutch" id="wk-dutch"${open ? ' open' : ''}>`
                + `<summary><span class="wk-dutch-title"><img src="logos/flags/nl.svg" alt="" class="wk-flag">Nederlanders</span><span class="wk-dutch-count">${summary}</span></summary>`
                + (upcoming.length || dutch.pending.length ? `<div class="wk-list-title">Komt nog</div>${upcoming.map(rowHtml).join('')}${dutch.pending.map(pendingHtml).join('')}` : '')
                + (played.length ? `<div class="wk-list-title">Gespeeld</div>${played.map(rowHtml).join('')}` : '')
                + `</details>`;
        }

        return `<section class="wk-overview" aria-label="${escapeHtml(WK.name)}">`
            + `<div class="wk-head"><div><h2 class="wk-title">${escapeHtml(WK.name)}</h2><p class="wk-sub">${escapeHtml(formatRange(WK.rounds[0].from, WK.rounds.at(-1).to))}<br>${escapeHtml(WK.venue)}</p></div>`
            + `<span class="wk-channel">${escapeHtml(WK.channel)}</span></div>`
            + `<div class="wk-rounds" role="list">${chips}</div>`
            + dutchHtml
            + `</section>`;
    }

    window.SPORT_OP_TV_WK = {
        WK, isWkTournament, roundName, getRound, players, placeholderSlots, isPlaceholder,
        scheduleItemHtml, dutchOverview, renderOverview, isWkPeriod, activeRounds, formatRange
    };
})();
