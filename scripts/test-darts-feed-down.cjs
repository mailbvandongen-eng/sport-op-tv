// PDC-feed plat (502): het dartsschema mag nooit verdwijnen.
// 1) met een schema op het toestel blijft dat staan, 2) zonder schema komt de kopie op de site.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM, ResourceLoader, VirtualConsole } = require('jsdom');
const { slimFixture } = require('./update-darts-pdc.cjs');
const root = require('node:path').resolve(__dirname, '..');
const releaseVersion = fs.readFileSync(`${root}/release-notes.js`, 'utf8').match(/version: '([0-9.]+)'/)[1];
const wait = ms => new Promise(r => setTimeout(r, ms));
const todayKey = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }).format(new Date());

const tournament = { tournamentID: '10871', name: '2026 Players Championship Finals', venue: "Butlin's", city: 'Minehead' };
const fixture = (p1, p2) => ({ attributes: {
  tournamentID: '10871', tournamentStageID: '9', name: `${p1} vs ${p2}`, status: 'Fixture', startDate: todayKey, startTime: '19:00:00',
  tournament, stage: { name: 'Last 32' },
  participant1: { firstName: p1.split(' ')[0], lastName: p1.split(' ').slice(1).join(' ') },
  participant2: { firstName: p2.split(' ')[0], lastName: p2.split(' ').slice(1).join(' ') }
} });

class Local extends ResourceLoader {
  fetch(url) {
    const file = new URL(url).pathname.split('/').pop();
    if (/\.(js|css)$/.test(file) && fs.existsSync(`${root}/${file}`)) return Promise.resolve(fs.readFileSync(`${root}/${file}`));
    return null;
  }
}

async function run({ snapshot, mirror }) {
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', e => errors.push(e.message));
  const dom = new JSDOM(fs.readFileSync(`${root}/index.html`, 'utf8'), {
    url: 'https://test.sport.local/', runScripts: 'dangerously', resources: new Local(), pretendToBeVisual: true, virtualConsole,
    beforeParse(window) {
      window.scrollTo = () => {};
      window.HTMLElement.prototype.scrollIntoView = function () {};
      window.IntersectionObserver = class { observe() {} disconnect() {} };
      window.localStorage.setItem('sportOpTvSeenRelease', releaseVersion);
      if (snapshot) window.localStorage.setItem('dartsPdcSnapshot', JSON.stringify(snapshot));
      window.fetch = async url => {
        const address = String(url);
        if (address.includes('pdcservices')) { await wait(300); return { ok: false, status: 502, json: async () => ({}) }; }
        if (address.includes('darts-pdc.json')) return mirror ? { ok: true, status: 200, json: async () => ({ schema: 1, fixtures: mirror }) } : { ok: false, status: 404 };
        if (address.includes('darts-stages.json')) return { ok: true, status: 200, json: async () => ({ schema: 1, days: {} }) };
        return { ok: true, status: 200, json: async () => ({ events: [], matches: [], data: [], items: [] }) };
      };
    }
  });
  const w = dom.window;
  await new Promise(r => w.addEventListener('load', r));
  await wait(200);
  w.document.querySelector('.sport-filter-btn[data-sport="darts"]').click();
  const seen = [];
  for (let i = 0; i < 8; i++) {
    await wait(250);
    seen.push(w.document.getElementById('events-container').textContent);
  }
  assert.deepEqual(errors, []);
  w.close();
  return seen;
}

(async () => {
  const onDevice = [fixture('Luke Humphries', 'Gerwyn Price')].map(slimFixture);
  const seen = await run({ snapshot: onDevice, mirror: null });
  assert.ok(seen.every(text => /Humphries/.test(text)), 'schema op het toestel blijft staan nadat de feed faalt');

  const onSite = [fixture('Michael van Gerwen', 'Wessel Nijman')].map(slimFixture);
  const cold = await run({ snapshot: null, mirror: onSite });
  assert.ok(cold.at(-1).includes('Nijman'), 'zonder toestelschema komt de kopie op de site');

  console.log('PDC-feed plat: schema blijft staan, kopie op de site als vangnet; geslaagd.');
})().catch(error => { console.error(error); process.exit(1); });
