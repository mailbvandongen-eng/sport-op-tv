// Premier League Darts 2027: bewaart elke partij van elke avond in data/darts-premier-league.json.
// De PDC-feed toont alleen de nieuwste ~500 partijen; voor de stand over 17 avonden houden
// we zelf een archief bij. Nieuwe gegevens gaan voor oude (zelfde partij-id); niets wordt
// weggegooid. Bij een fout blijft het bestand zoals het was.
// PDC-namen: "2027 Premier League Night 1" t/m "Night 16" en "2027 Premier League Finals".
const fs = require('node:fs');
const path = require('node:path');

const SEASON = 2027;
const SOURCE = 'https://fixtures.darts.web.gc.pdcservices.co.uk/v2?page.size=500';
const OUTPUT = path.join(__dirname, '../data/darts-premier-league.json');
const NAME = new RegExp(`^${SEASON} Premier League (Night (\\d+)|Finals)$`, 'i');

function slim(fixture) {
    const a = fixture.attributes || fixture;
    const m = String(a.tournament?.name || '').match(NAME);
    if (!m) return null;
    const p = x => ({ name: [x?.firstName, x?.lastName].filter(Boolean).join(' ').trim(), cc: x?.countryCode || '' });
    return {
        id: String(fixture.id || a.id || `${a.startDate}-${a.name}`),
        night: m[2] ? Number(m[2]) : 17,
        stage: a.stage?.name || '',
        date: a.startDate,
        time: a.startTime || '',
        home: p(a.participant1), away: p(a.participant2),
        score: Number.isFinite(a.participant1Score) && Number.isFinite(a.participant2Score) ? [a.participant1Score, a.participant2Score] : null,
        status: a.status || ''
    };
}

function merge(previous = [], fresh = []) {
    const byId = new Map(previous.map(f => [f.id, f]));
    fresh.forEach(f => byId.set(f.id, f));
    return [...byId.values()].sort((a, b) => a.night - b.night || a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
}

async function main() {
    const response = await fetch(SOURCE, { signal: AbortSignal.timeout(45000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.data) || !data.data.length) throw new Error('lege feed');
    const fresh = data.data.map(slim).filter(Boolean);
    let previous = [];
    try { previous = JSON.parse(fs.readFileSync(OUTPUT, 'utf8')).fixtures || []; } catch (_) { /* eerste keer */ }
    const fixtures = merge(previous, fresh);
    fs.writeFileSync(OUTPUT, JSON.stringify({ schema: 1, season: SEASON, source: SOURCE, fetchedAt: new Date().toISOString(), fixtures }) + '\n');
    console.log(`Premier League ${SEASON}: ${fixtures.length} partijen bewaard (${fresh.length} nieuw uit de feed).`);
}

if (require.main === module) {
    main().catch(error => { console.error('Premier League niet bijgewerkt:', error.message); process.exitCode = 1; });
}

module.exports = { slim, merge, NAME };
