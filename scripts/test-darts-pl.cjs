// Premier League Darts 2027: archief (samenvoegen), stand (5/3/2), blok en avonden in de agenda.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const root = require('node:path').resolve(__dirname, '..');
const { slim, merge } = require('./update-darts-pl.cjs');

// 1. Alleen 2027-avonden uit de feed; samenvoegen zonder iets weg te gooien.
const raw = (id, night, stage, p1, p2, s1, s2, status = 'Result', cc1 = 'GB-ENG', cc2 = 'NL') => ({ id, attributes: {
  tournament: { name: night === 17 ? '2027 Premier League Finals' : `2027 Premier League Night ${night}` }, stage: { name: stage },
  startDate: '2027-02-04', startTime: '20:00:00', status, participant1Score: s1, participant2Score: s2,
  participant1: { firstName: p1.split(' ')[0], lastName: p1.split(' ').slice(1).join(' '), countryCode: cc1 },
  participant2: { firstName: p2.split(' ')[0], lastName: p2.split(' ').slice(1).join(' '), countryCode: cc2 } } });
assert.equal(slim({ id: 'x', attributes: { tournament: { name: '2026 Premier League Night 1' } } }), null, 'oud seizoen niet');
assert.equal(slim({ id: 'y', attributes: { tournament: { name: '2026/27 World Championship' } } }), null);
const night1 = [
  raw('1', 1, 'Quarter-Final', 'Luke Littler', 'Gian van Veen', 6, 3), raw('2', 1, 'Quarter-Final', 'Luke Humphries', 'Michael van Gerwen', 6, 4),
  raw('3', 1, 'Quarter-Final', 'Josh Rock', 'Gerwyn Price', 6, 5, 'Result', 'GB-NIR', 'GB-WLS'), raw('4', 1, 'Quarter-Final', 'Stephen Bunting', 'Jonny Clayton', 6, 2, 'Result', 'GB-ENG', 'GB-WLS'),
  raw('5', 1, 'Semi-Final', 'Luke Littler', 'Luke Humphries', 6, 4, 'Result', 'GB-ENG', 'GB-ENG'), raw('6', 1, 'Semi-Final', 'Josh Rock', 'Stephen Bunting', 6, 1, 'Result', 'GB-NIR', 'GB-ENG'),
  raw('7', 1, 'Final', 'Luke Littler', 'Josh Rock', 6, 5, 'Result', 'GB-ENG', 'GB-NIR')
].map(slim);
assert.equal(night1.length, 7); assert.equal(night1[0].night, 1); assert.equal(night1[0].away.cc, 'NL');
const later = merge(night1, [slim(raw('8', 2, 'Quarter-Final', 'Gian van Veen', 'Luke Littler', 0, 0, 'Fixture'))]);
assert.equal(later.length, 8, 'oude avond blijft, nieuwe erbij');
assert.equal(merge(later, [slim(raw('8', 2, 'Quarter-Final', 'Gian van Veen', 'Luke Littler', 6, 2))]).find(f => f.id === '8').score.join('-'), '6-2', 'nieuwe stand gaat voor');

// 2. Stand: winnaar 5, finalist 3, halvefinalisten 2, kwartfinalisten 0; daarna legsaldo.
const context = { window: {}, Date, Intl, Map, Set, Number, String };
vm.runInNewContext(fs.readFileSync(`${root}/toernooien.js`, 'utf8'), context);
vm.runInNewContext(fs.readFileSync(`${root}/darts-pl.js`, 'utf8'), context);
const pl = context.window.SPORT_OP_TV_DARTS_PL;
const tn = context.window.SPORT_OP_TV_TOERNOOIEN;
const table = pl.standings(night1);
assert.equal(table.map(r => `${r.player.name}:${r.points}`).slice(0, 4).join(','), 'Luke Littler:5,Josh Rock:3,Luke Humphries:2,Stephen Bunting:2');
assert.equal(table.find(r => r.player.name === 'Gian van Veen').points, 0);
assert.equal(table.length, 8);
assert.equal(pl.standings([...night1, slim(raw('9', 2, 'Final', 'A B', 'C D', 0, 0, 'Fixture'))]).length, 8, 'ongespeelde partij telt niet');

// 3. Schema: 17 avonden, Rotterdam 15 april, finale 27 mei in Londen.
assert.equal(pl.NIGHTS.length, 17);
assert.equal(pl.NIGHTS.find(n => n.city === 'Rotterdam').date, '2027-04-15');
assert.equal(pl.NIGHTS.at(-1).date, '2027-05-27'); assert.ok(pl.NIGHTS.at(-1).finals);
assert.ok(pl.NIGHTS.every(n => new Date(`${n.date}T12:00:00`).getDay() === 4), 'allemaal donderdag');
assert.equal(pl.calendarEntries()[10].event, 'Premier League Darts - Avond 11');
assert.equal(pl.calendarEntries().at(-1).event, 'Premier League Darts - Finaleavond');

// 4. Blok: vanaf een week ervoor, dicht, stand pas na de eerste avond, Nederlanders oranje.
assert.equal(tn.renderStrip('darts', { todayKey: '2027-01-27', data: {} }), '');
const before = tn.renderStrip('darts', { todayKey: '2027-01-29', data: { dartsPl: [] } });
assert.match(before, /Premier League Darts/); assert.match(before, /begint over 6 dagen/);
assert.match(before, /De stand verschijnt na de eerste avond/);
const during = tn.renderStrip('darts', { todayKey: '2027-02-04', availableDates: ['2027-02-04'], data: { dartsPl: night1 } });
assert.match(during, /<span class="tn-status">Glasgow · 4 feb–27 mei<\/span>/);
assert.doesNotMatch(during, /data-tn="premier-league-darts-2027" open/);
assert.match(during, /class="wk-nl">[^]*Gian van Veen/);
assert.match(during, /Luke Littler<\/span> <span class="hwk-dash">won/);
assert.equal(tn.renderStrip('darts', { todayKey: '2027-05-28', data: {} }), '', 'na de finale weg');

// 5. App: PDC-namen worden de namen van de agenda, zodat de feed een avond vervangt (geen dubbele).
const source = fs.readFileSync(`${root}/index.html`, 'utf8');
const clean = source.slice(source.indexOf('        function cleanDartsTournamentName('), source.indexOf('        function normalizeResultText('));
const ctx2 = {}; vm.runInNewContext(`${clean}; this.f = cleanDartsTournamentName;`, ctx2);
assert.equal(ctx2.f('2027 Premier League Night 11'), 'Premier League Darts - Avond 11');
assert.equal(ctx2.f('2027 Premier League Finals'), 'Premier League Darts - Finaleavond');
assert.equal(ctx2.f('2026/27 World Championship'), '2026/27 World Championship');

console.log('Premier League Darts: archief, stand 5/3/2, 17 avonden, blok dicht, NL oranje en agenda-namen geslaagd.');
