// WK handbal mannen 2027: speelschema en uitslagen van de IHF-site (dagpagina's).
// De IHF heeft geen open API en stuurt geen CORS-kop, daarom haalt deze Action het
// schema op en zet een kopie in data/handball-wk.json. Bij een fout blijft de vorige
// kopie staan.
// Let op: de IHF zet een "Z" achter de tijd, maar het is Duitse tijd (CET). De
// openingswedstrijd Duitsland–Tunesië staat als 20:30Z en begint om 20:30 CET.
const fs = require('node:fs');
const path = require('node:path');

const BASE = 'https://www.ihf.info/competitions/men/308/30th-ihf-mens-handball-world-championship-2027-germany/263667/matches/';
const OUTPUT = path.join(__dirname, '../data/handball-wk.json');
const FIRST = '2027-01-13';
const LAST = '2027-01-31';

const decode = value => String(value || '')
    .replace(/<br\s*\/?>/gi, ' / ').replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();

function days(first = FIRST, last = LAST) {
    const out = [];
    for (let d = new Date(`${first}T12:00:00Z`); d.toISOString().slice(0, 10) <= last; d.setUTCDate(d.getUTCDate() + 1)) out.push(d.toISOString().slice(0, 10));
    return out;
}

// Duitse wandkloktijd -> UTC (januari = CET, UTC+1; met Intl voor de zekerheid).
function berlinToUtc(date, time) {
    const guess = new Date(`${date}T${time}:00Z`);
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(guess).reduce((o, p) => { o[p.type] = p.value; return o; }, {});
    const shown = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
    return new Date(guess.getTime() - (shown - guess.getTime())).toISOString().replace('.000Z', 'Z');
}

function phaseOf(groupName, home, away) {
    const g = groupName.toLowerCase();
    if (g.includes('preliminary')) return { phase: 'prelim', group: (groupName.match(/group\s+([A-H])\b/i) || [])[1] || '' };
    if (g.includes('main round')) return { phase: 'main', group: (groupName.match(/group\s+(I{1,3}V?|IV|[1-4])\b/i) || [])[1]?.toUpperCase() || '' };
    if (g.includes('president')) {
        const group = (groupName.match(/group\s+(I{1,2})\b/i) || [])[1];
        if (group) return { phase: 'president', group: group.toUpperCase() };
        const place = (groupName.match(/(\d+\s*-\s*\d+)/) || [])[1];
        if (place) return { phase: 'placement', group: place.replace(/\s/g, '') };
        return { phase: 'president', group: '' };
    }
    if (g.includes('quarter')) return { phase: 'qf', group: '' };
    if (g.includes('semi')) return { phase: 'sf', group: '' };
    if (g.includes('bronze') || g.includes('3rd') || g.includes('3-4')) return { phase: 'bronze', group: '' };
    if (g.includes('placement')) return { phase: 'placement', group: (groupName.match(/(\d+\s*-\s*\d+)/) || [])[1]?.replace(/\s/g, '') || '' };
    if (/^final$/.test(g.trim())) return { phase: 'final', group: '' };
    // Geen groepsnaam (hoofdronde vóór de loting): afleiden uit de plaatshouders (F1, E2, A4).
    const codes = [home, away].map(t => (t.match(/^([A-H])([1-4])$/) || []));
    if (codes.every(c => c.length)) {
        if (codes.every(c => c[2] === '4')) return { phase: 'president', group: 'ABCD'.includes(codes[0][1]) ? 'I' : 'II' };
        const mainGroup = { A: 'I', B: 'I', C: 'II', D: 'II', E: 'III', F: 'III', G: 'IV', H: 'IV' }[codes[0][1]];
        return { phase: 'main', group: mainGroup || '' };
    }
    return { phase: 'other', group: '' };
}

function parseDay(html, date) {
    const blocks = String(html).split('class="matchDetails"').slice(1);
    return blocks.map(block => {
        const id = (block.match(/data-ihf-competitions-match-id="(\d+)"/) || [])[1];
        if (!id) return null;
        const status = (block.match(/data-ihf-competitions-match-status="([^"]*)"/) || [])[1] || '';
        const groupName = decode((block.match(/class="groupName[^"]*">([\s\S]*?)<\/div>/) || [])[1]);
        const arena = decode((block.match(/class="arena[^"]*">([\s\S]*?)<\/p>/) || [])[1]);
        const teams = [...block.matchAll(/class="country[^"]*">([\s\S]*?)<\/div>/g)].map(m => decode(m[1]));
        if (teams.length < 2) return null;
        const scoreText = decode((block.match(/id="ihf-competitions-score-\d+"[^>]*>([\s\S]*?)<\/div>/) || [])[1]);
        const scoreMatch = scoreText.match(/^(\d+)\s*[-:–]\s*(\d+)$/);
        const rawTime = (block.match(/<time datetime="\d{4}-\d{2}-\d{2}T(\d{2}:\d{2})/) || [])[1] || '';
        const time = rawTime && rawTime !== '00:00' ? rawTime : '';
        const [home, away] = teams;
        const { phase, group } = phaseOf(groupName, home, away);
        return {
            id, date, time, utc: time ? berlinToUtc(date, time) : null,
            phase, group, round: groupName, home, away,
            score: scoreMatch ? [Number(scoreMatch[1]), Number(scoreMatch[2])] : null,
            finished: status === 'E' || Boolean(scoreMatch && status && status !== 'L'),
            live: status === 'L',
            city: arena.split(' / ')[0] || '', arena: arena.split(' / ').slice(1).join(' / ')
        };
    }).filter(Boolean);
}

async function fetchText(url) {
    let lastError;
    for (let attempt = 1; attempt <= 3; attempt++) {
        try {
            const response = await fetch(url, { headers: { 'user-agent': 'sport-op-tv schedule check' }, signal: AbortSignal.timeout(30000) });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.text();
        } catch (error) {
            lastError = error;
            await new Promise(resolve => setTimeout(resolve, attempt * 3000));
        }
    }
    throw lastError;
}

async function main() {
    const matches = [];
    for (const date of days()) {
        matches.push(...parseDay(await fetchText(BASE + date), date));
    }
    const prelim = matches.filter(m => m.phase === 'prelim');
    if (prelim.length !== 48) throw new Error(`Verwacht 48 voorrondeduels, gevonden ${prelim.length}`);
    if (!matches.some(m => m.phase === 'final')) throw new Error('Finale ontbreekt');
    const unique = [...new Map(matches.map(m => [m.id, m])).values()]
        .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99') || a.id.localeCompare(b.id));
    const data = { schema: 1, competition: 'WK Handbal 2027', sourceUrl: BASE + FIRST, fetchedAt: new Date().toISOString(), matches: unique };
    fs.writeFileSync(OUTPUT, JSON.stringify(data, null, 1) + '\n');
    console.log(`WK handbal bijgewerkt: ${unique.length} wedstrijden, ${unique.filter(m => m.score).length} met uitslag.`);
}

if (require.main === module) {
    main().catch(error => { console.error('WK handbal niet bijgewerkt, vorige kopie blijft staan:', error.message); process.exitCode = 1; });
}

module.exports = { parseDay, phaseOf, berlinToUtc, days };
