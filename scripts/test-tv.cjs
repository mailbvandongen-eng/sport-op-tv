// Tv-versie (tv.html): opnieuw gebouwd na wijzigingen, juiste apps bij de zenders, nooit een uitslag, bediening en terug.
const { JSDOM } = require('jsdom'), fs = require('fs'), path = require('path'), assert = require('assert/strict'), { createHash } = require('crypto');
process.env.TZ = 'Europe/Amsterdam'; const root = path.resolve(__dirname, '..'), lees = f => fs.readFileSync(`${root}/${f}`, 'utf8');
const html = lees('index.html'), bron = JSON.parse(lees('tv/bron.json'));
const kern = html.slice(html.indexOf('        const CONFIG = {'), html.indexOf('        async function renderEvents('));
assert.equal(createHash('sha1').update(kern).update(bron.modules.map(lees).join('\n;\n')).update(lees('tv/vangnet.js')).update(lees('tv/beeld.src.js')).digest('hex'), bron.kern, 'tv-versie is verouderd: draai node scripts/bouw-tv.mjs');
(async () => {
  const dom = new JSDOM(lees('tv.html').replace(/<script[\s\S]*?<\/script>|<link[^>]*stylesheet[^>]*>/g, ''), { url: 'https://test.sport.local/tv.html', runScripts: 'outside-only', pretendToBeVisual: true }), w = dom.window, d = w.document;
  const naar = []; Object.defineProperty(w, 'parent', { value: { postMessage: m => naar.push(m) } }); w.focus = () => {}; w.navigator.getGamepads = () => [];
  const over = u => new Date(Date.now() + u * 36e5), ev = (u, z, x) => Object.assign({ date: over(u), time: '20:00', channel: z, score: '3-1', live: false }, x);
  const G = { voetbal: [ev(-.5, 'Viaplay', { home: 'Arsenal', away: 'Chelsea', competition: 'Premier League' }), ev(-9, 'Viaplay', { home: 'Oud', away: 'Voorbij', competition: 'Premier League' }), ev(.1, 'ESPN', { home: 'Ajax', away: 'PSV', competition: 'Eredivisie' })], darts: [ev(.2, 'NPO 1 / Ziggo Sport', { title: 'Proef', competition: 'Proef' })], f1: [], motogp: [], handbal: [] };
  w.fetch = async () => ({ ok: false, json: async () => ({}) }); w.eval(lees('tv/gegevens.js'));
  Object.assign(w.SPORT_TV, { gegevens: G, laad: async () => [] }); w.eval(lees('tv/beeld.js')); await new Promise(r => setTimeout(r, 60));
  const tekst = () => d.body.textContent, rijen = () => [...d.querySelectorAll('.rij')], nu = () => d.querySelector('.nu');
  assert.ok(!/3\s*-\s*1/.test(tekst()), 'geen uitslag in beeld'); assert.ok(!tekst().includes('Voorbij'), 'wat voorbij is staat er niet'); assert.ok(tekst().includes('bezig'));
  assert.ok(nu().textContent.includes('Arsenal')); w.TV.doe('ok'); assert.equal(naar.pop().start, 'niYSnzL6h1.Viaplay');
  const ajax = rijen().findIndex(r => r.textContent.includes('Ajax')); if (ajax === 1) { w.TV.doe('neer'); w.TV.doe('ok'); assert.equal(naar.length, 0, 'ESPN heeft geen app'); assert.ok(!rijen()[1].querySelector('svg')); }
  while (!nu().textContent.includes('Proef')) { const was = nu(); w.TV.doe('neer'); if (nu() === was) w.TV.doe('rechts'); }
  w.TV.doe('ok'); assert.equal(d.querySelectorAll('.knop').length, 2, 'meer zenders: zelf kiezen'); w.TV.doe('neer'); w.TV.doe('ok'); assert.equal(naar.pop().start, 'CU6377fENL.player');
  w.TV.doe('terug'); assert.equal(naar.pop(), 'tv-terug');
  const c = (z) => w.TV.appsVan({ channel: z }).map(a => a[1]).join(); assert.equal(c('NPO 3'), 'NPO Start'); assert.equal(c('PSV Play'), ''); assert.equal(c('MUTV'), ''); assert.equal(c('ESPN 2'), '');
  console.log('Tv-versie: ok'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
