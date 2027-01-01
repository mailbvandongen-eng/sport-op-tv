// WK handbal 2027: IHF-pagina lezen (tijden = Duitse tijd), fases, plaatshouders, standen en WK-blok.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const root = require('node:path').resolve(__dirname, '..');
const { parseDay, berlinToUtc } = require('./update-handball-wk.cjs');
const fixture = date => fs.readFileSync(`${__dirname}/fixtures/ihf-wk-${date}.html`, 'utf8');

// 1. Openingsdag: vier duels, IHF-"Z" is Duitse tijd (Duitsland–Tunesië 20:30 CET = 19:30 UTC).
const day13 = parseDay(fixture('2027-01-13'), '2027-01-13');
assert.equal(day13.length, 4);
const opener = day13.find(m => m.home === 'Germany');
assert.equal(opener.away, 'Tunisia');
assert.equal(opener.time, '20:30');
assert.equal(opener.utc, '2027-01-13T19:30:00Z');
assert.equal(opener.phase, 'prelim'); assert.equal(opener.group, 'A');
assert.equal(opener.city, 'Munich'); assert.equal(opener.score, null);
assert.equal(berlinToUtc('2027-07-01', '20:30'), '2027-07-01T18:30:00Z', 'zomertijd');

// 2. Hoofdronde zonder groepsnaam: groep uit plaatshouders, President's Cup bij nrs. 4, geen verzonnen tijd.
const day20 = parseDay(fixture('2027-01-20'), '2027-01-20');
assert.ok(day20.some(m => m.home === 'F1' && m.phase === 'main' && m.group === 'III'));
assert.ok(day20.some(m => m.home === 'A4' && m.phase === 'president' && m.group === 'I'));
assert.ok(day20.every(m => m.time === '' && m.utc === null), '00:00 = tijd nog niet bekend');
const day31 = parseDay(fixture('2027-01-31'), '2027-01-31');
assert.deepEqual(day31.map(m => m.phase).sort().join(','), 'bronze,final,placement,placement');

// 3. Uitslag lezen.
const withScore = fixture('2027-01-13').replace(/(id="ihf-competitions-score-307515"[^>]*>)VS/, '$128 - 25').replace('data-ihf-competitions-match-id="307515"\n         data-ihf-competitions-match-status=""', 'data-ihf-competitions-match-id="307515"\n         data-ihf-competitions-match-status="E"');
const scored = parseDay(withScore, '2027-01-13').find(m => m.id === '307515');
assert.equal(scored.score.join('-'), '28-25'); assert.equal(scored.finished, true);

// 4. App-module.
const context = { window: {}, Date, Intl, Map, Set, Number, String };
vm.runInNewContext(fs.readFileSync(`${root}/toernooien.js`, 'utf8'), context);
vm.runInNewContext(fs.readFileSync(`${root}/wk-handbal.js`, 'utf8'), context);
const tn = context.window.SPORT_OP_TV_TOERNOOIEN;
const wk = context.window.SPORT_OP_TV_HANDBAL_WK;
assert.equal(wk.placeholderName('F1'), 'nr. 1 groep F');
assert.equal(wk.placeholderName('MRIII2'), 'nr. 2 hoofdronde III');
assert.equal(wk.placeholderName('W QF3'), 'winnaar kwartfinale 3');
assert.equal(wk.placeholderName('L SF1'), 'verliezer halve finale 1');
assert.equal(wk.teamInfo('Turkiye').name, 'Turkije'); assert.equal(wk.teamInfo('Germany').flag, 'de');
assert.equal(wk.teamInfo('United States of America').name, 'Verenigde Staten');

// Stand: punten, dan onderling resultaat, dan doelsaldo.
const g = (home, away, a, b) => ({ phase: 'prelim', group: 'A', home, away, score: [a, b], finished: true, date: '2027-01-13' });
const rows = wk.table(['Germany', 'Serbia', 'Tunisia', 'Uruguay'], [g('Germany', 'Serbia', 25, 30), g('Tunisia', 'Uruguay', 40, 20), g('Germany', 'Uruguay', 35, 20), g('Serbia', 'Tunisia', 20, 21), g('Germany', 'Tunisia', 30, 29), g('Serbia', 'Uruguay', 30, 29)]);
// Drie ploegen met 4 punten, onderling elk één zege: onderling doelsaldo beslist (Servië +4, Tunesië 0, Duitsland -4).
assert.equal(rows.map(r => r.team).join(','), 'Serbia,Tunisia,Germany,Uruguay');
// Twee ploegen gelijk: onderling resultaat gaat voor doelsaldo.
const two = wk.table(['Germany', 'Serbia'], [g('Germany', 'Serbia', 20, 21), g('Germany', 'Tunisia', 40, 10), g('Serbia', 'Tunisia', 20, 30)].map(m => m));
assert.equal(two[0].team, 'Serbia');

// 5. WK-blok: alleen in de WK-periode, overzicht altijd dicht, fases uit het schema.
const all = [...day13, ...day20, ...day31, { ...day13[0], id: 'qf', phase: 'qf', group: '', date: '2027-01-26', home: 'MRI1', away: 'MRIII2' }, { ...day13[0], id: 'sf', phase: 'sf', group: '', date: '2027-01-29', home: 'W QF1', away: 'W QF3' }];
const strip = (todayKey, matches = all, availableDates = []) => tn.renderStrip('handbal', { todayKey, availableDates, data: { handbalWk: matches } });
const html = strip('2027-01-13', all, ['2027-01-13', '2027-01-20', '2027-01-26']);
assert.match(html, /WK Handbal 2027/); assert.match(html, /Viaplay/);
assert.match(html, /<details class="wk-dutch tn-overview" data-tn-overview="wk-handbal-mannen-2027">/, 'overzicht dicht');
assert.match(html, /wk-chip wk-now"[^>]*data-wk-date="2027-01-13"/);
assert.match(html, /Hoofdronde<\/span><span class="wk-chip-date">20 jan/);
assert.match(html, /data-tn-tab="prelim" aria-selected="true"/);
assert.doesNotMatch(html, /<script|undefined|NaN/);
assert.equal(strip('2027-01-05'), '');
assert.equal(strip('2027-02-01'), '');
assert.match(strip('2027-01-08', []), /begint over 5 dagen/, 'zonder schema alleen de kaart');

// 6. Dagregels: Nederlandse namen, vlag, fase, plaatshouder zonder verzonnen tijd.
const events = wk.toEvents([opener, day20[0]]);
assert.equal(events[0].title, 'Duitsland – Tunesië'); assert.equal(events[0].subLabel, 'Voorronde · groep A');
assert.equal(events[0].channel, 'Viaplay'); assert.match(events[0].titleHtml, /flags\/de\.svg/);
assert.equal(events[1].time, '–'); assert.match(events[1].title, /^nr\. \d groep [A-H] – nr\. \d groep [A-H]$/);

console.log('WK handbal: IHF lezen (Duitse tijd), fases, plaatshouders, stand, WK-blok dicht en dagregels geslaagd.');
