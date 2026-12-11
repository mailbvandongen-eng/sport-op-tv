// Slanke kopie van de PDC-fixturesfeed op de eigen site (data/darts-pdc.json).
// De app valt hierop terug als de PDC-feed plat ligt (502) of de browser hem
// blokkeert. Bij een fout blijft de vorige kopie staan.
const fs = require('node:fs');
const path = require('node:path');
const SOURCE_URL = 'https://fixtures.darts.web.gc.pdcservices.co.uk/v2?page.size=500';
const OUTPUT = path.join(__dirname, '../data/darts-pdc.json');
const KEEP_PAST_DAYS = 14;
const KEEP_FUTURE_DAYS = 40;

const pick = (source, keys) => source ? Object.fromEntries(keys.map(key => [key, source[key] ?? null])) : null;

// Dezelfde velden als savePdcFixturesSnapshot in index.html.
function slimFixture(fixture) {
  const attributes = fixture.attributes || fixture;
  return { attributes: {
    ...pick(attributes, ['name', 'status', 'startDate', 'startTime', 'tournamentID', 'tournamentStageID', 'participant1Score', 'participant2Score']),
    participant1: pick(attributes.participant1, ['firstName', 'lastName', 'nickname', 'countryCode']),
    participant2: pick(attributes.participant2, ['firstName', 'lastName', 'nickname', 'countryCode']),
    stage: pick(attributes.stage, ['name']),
    tournament: pick(attributes.tournament, ['name', 'venue', 'city'])
  } };
}

async function fetchFeed() {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(SOURCE_URL, { signal: AbortSignal.timeout(45000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data.data) || !data.data.length) throw new Error('lege feed');
      return data.data;
    } catch (error) {
      lastError = error;
      await new Promise(resolve => setTimeout(resolve, attempt * 5000));
    }
  }
  throw lastError;
}

async function main() {
  const fixtures = await fetchFeed();
  const day = offset => new Date(Date.now() + offset * 86400000).toISOString().slice(0, 10);
  const from = day(-KEEP_PAST_DAYS);
  const to = day(KEEP_FUTURE_DAYS);
  const kept = fixtures
    .map(slimFixture)
    .filter(fixture => fixture.attributes.startDate >= from && fixture.attributes.startDate <= to)
    .sort((a, b) => `${a.attributes.startDate}${a.attributes.startTime}`.localeCompare(`${b.attributes.startDate}${b.attributes.startTime}`)
      || String(a.attributes.name).localeCompare(String(b.attributes.name)));
  const output = { schema: 1, fetchedAt: new Date().toISOString(), source: SOURCE_URL, fixtures: kept };
  fs.writeFileSync(OUTPUT, `${JSON.stringify(output)}\n`);
  console.log(`PDC-kopie bijgewerkt: ${kept.length} partijen (${from} t/m ${to})`);
}

if (require.main === module) {
  main().catch(error => {
    console.error(`PDC-kopie niet bijgewerkt: ${error.message}`);
    process.exit(fs.existsSync(OUTPUT) ? 0 : 1);
  });
}

module.exports = { slimFixture };
