// WK Darts: rondes, Nederlanders, voorlopige data en dagregels (wk-darts.js).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const root = require('node:path').resolve(__dirname, '..');
const context = { window: {}, Intl, Date, Map, Set, Number, String };
vm.runInNewContext(fs.readFileSync(`${root}/toernooien.js`, 'utf8'), context);
vm.runInNewContext(fs.readFileSync(`${root}/wk-darts.js`, 'utf8'), context);
const tn = context.window.SPORT_OP_TV_TOERNOOIEN;
const wk = context.window.SPORT_OP_TV_WK;

const T = { name: '2026/27 World Championship', venue: 'Alexandra Palace, London', city: 'London' };
const p = (name, cc) => name ? { firstName: name.split(' ')[0], lastName: name.split(' ').slice(1).join(' '), countryCode: cc } : null;
const fx = (home, hcc, away, acc, date, time, stage, status = 'Fixture', s1 = 0, s2 = 0) => ({ attributes: {
  name: `${home || 'N/A'} vs ${away || 'N/A'}`, status, startDate: date, startTime: time, tournament: T, stage: { name: stage },
  participant1: p(home, hcc), participant2: p(away, acc), participant1Score: s1, participant2Score: s2
} });

// 1. Alleen het WK zelf, niet de kwalificaties.
assert.equal(wk.isWkTournament('2026/27 World Championship'), true);
assert.equal(wk.isWkTournament('2026/27 World Championship Tour Card Holder Qualifier'), false);
assert.equal(wk.isWkTournament('2026/2027 Czech World Championship Qualifier'), false);
assert.equal(wk.isWkTournament('World Cup of Darts'), false);

// 2. Nederlandse rondenamen.
assert.equal(wk.roundName('Last 128'), 'Eerste ronde');
assert.equal(wk.roundName('Last 16'), 'Achtste finales');
assert.equal(wk.roundName('Semi-Final'), 'Halve finales');
assert.equal(wk.roundName('Final'), 'Finale');

const feed = [
  fx('Luke Littler', 'EN', 'Christian Kist', 'NL', '2026-12-11', '21:20:00', 'Last 128', 'Result', 3, 0),
  fx('Wessel Nijman', 'NL', 'Jamai van den Herik', 'NL', '2026-12-12', '15:45:00', 'Last 128', 'Result', 3, 2),
  fx('Michael van Gerwen', 'NL', 'Jose Marques', 'PT', '2026-12-18', '21:15:00', 'Last 128'),
  fx('Cor Dekker', 'NO', 'Chris Dobey', 'EN', '2026-12-13', '15:45:00', 'Last 128'),
  // Voorlopige datum: allemaal op hetzelfde tijdstip, ook met een bekende naam.
  fx('Wessel Nijman', 'NL', null, null, '2026-12-20', '12:30:00', 'Last 64'),
  fx(null, null, null, null, '2026-12-20', '12:30:00', 'Last 64'),
  fx(null, null, null, null, '2027-01-03', '20:00:00', 'Final')
];

// 3. Voorlopige partijen herkennen.
const list = feed.map(f => f.attributes);
const slots = wk.placeholderSlots(list);
assert.equal(wk.isPlaceholder(list[4], slots), true, 'gedeeld voorlopig tijdstip');
assert.equal(wk.isPlaceholder(list[6], slots), true, 'beide spelers onbekend');
assert.equal(wk.isPlaceholder(list[2], slots), false, 'echte partij');

// 4. Nederlanders: landcode uit de PDC (Dekker speelt voor Noorwegen), wie door is, wie eruit ligt.
const dutch = wk.dutchOverview(feed, new Date('2026-12-12T23:00:00Z'));
assert.equal(dutch.total, 4, 'Kist, Nijman, Van den Herik, Van Gerwen');
assert.equal(dutch.stillIn, 2, 'Nijman en Van Gerwen');
assert.equal(dutch.rows.length, 3, 'NL-NL-partij één keer; voorlopige partij niet als rij');
assert.equal(dutch.pending.map(x => `${x.name}:${x.round}:${x.from}`).join(','), 'Wessel Nijman:Tweede ronde:2026-12-20');
const mvg = dutch.rows.find(r => r.home === 'Michael van Gerwen');
assert.equal(mvg.time, '22:15', 'Britse tijd + 1 uur in december');
assert.equal(mvg.dateKey, '2026-12-18');

// 5. Dagregel: ± tijd, vlaggetje bij Nederlanders, namen ontsnapt.
const line = wk.scheduleItemHtml(list[2], '22:15');
assert.match(line, /± 22:15/);
assert.match(line, /wk-nl"><img src="logos\/flags\/nl.svg"[^>]*>Michael van Gerwen/);
const evil = wk.scheduleItemHtml(fx('<b>X</b>', 'EN', 'Y Z', 'EN', '2026-12-12', '12:00:00', 'Last 128').attributes, '13:00');
assert.doesNotMatch(evil, /<b>/);

// 6. Toernooistrook: huidige ronde, alleen in de WK-periode, tikbare data, alles dicht.
const strip = (todayKey, availableDates = []) => tn.renderStrip('darts', { todayKey, availableDates, data: { dartsFixtures: feed } });
const html = strip('2026-12-29', ['2026-12-29', '2026-12-30', '2027-01-01']);
assert.equal((html.match(/wk-chip wk-now/g) || []).length, 2, 'op 29 dec lopen derde ronde en achtste finales');
assert.match(html, /data-wk-date="2026-12-29"/);
assert.match(html, /<details class="tn-card tn-darts" data-tn="wk-darts-2026-27">/, 'kaart dicht');
assert.match(html, /<details class="wk-dutch tn-overview" data-tn-overview="wk-darts-2026-27">/, 'Nederlanders dicht');
// Regressie (Bob 27-12, kijkt terug): kop zonder aantal of kampioen.
assert.doesNotMatch(html, /nog in de race|wereldkampioen/);
assert.match(html, /Derde ronde|3e ronde/);
assert.equal(strip('2026-11-20'), '', 'buiten de WK-periode niets');
assert.equal(strip('2027-01-04'), '');
assert.match(strip('2026-12-11'), /wk-chip wk-now" disabled/, 'zonder datumtab niet tikbaar');

console.log('WK Darts: rondes, Nederlanders (PDC-landcode), voorlopige data, dagregels en overzicht geslaagd.');
