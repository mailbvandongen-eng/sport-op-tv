// Toernooi-bouwsteen: strook per sport, één kaart open, open/dicht tot herladen, menulijst.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const root = require('node:path').resolve(__dirname, '..');
const context = { window: {}, Date, Intl, Map, Set, Number, String };
vm.runInNewContext(fs.readFileSync(`${root}/toernooien.js`, 'utf8'), context);
const tn = context.window.SPORT_OP_TV_TOERNOOIEN;

const make = (id, sport, from, to, extra = {}) => ({ id, sport, name: id.toUpperCase(), channel: 'Zender', from, to, describe: () => ({ phases: [{ key: 'a', name: 'Fase A', from, to }], panels: [{ key: 'p', name: 'Overzicht', html: '<p>stand 3-1</p>' }], overviewTitle: 'Overzicht' }), ...extra });
tn.register(make('een', 'darts', '2027-03-10', '2027-03-20'));
tn.register(make('twee', 'darts', '2027-03-15', '2027-03-25'));
tn.register(make('drie', 'handbal', '2027-03-01', '2027-03-05'));

// 1. Strook: alleen toernooien van deze sport, een week ervoor tot en met de laatste dag.
assert.equal(tn.renderStrip('darts', { todayKey: '2027-03-02' }), '', 'meer dan een week ervoor niets');
const s1 = tn.renderStrip('darts', { todayKey: '2027-03-09' });
assert.match(s1, /data-tn="een"/); assert.match(s1, /begint morgen/);
assert.match(s1, /data-tn="twee"/); assert.match(s1, /begint over 6 dagen/);
assert.doesNotMatch(s1, /data-tn="drie"/, 'andere sport niet');
assert.equal(tn.renderStrip('darts', { todayKey: '2027-03-26' }), '', 'na de finale weg');

// 2. Alles dicht, geen uitslag in de kop; status = fase van vandaag.
const s2 = tn.renderStrip('darts', { todayKey: '2027-03-16', availableDates: ['2027-03-16'] });
assert.doesNotMatch(s2, /<details class="tn-card[^"]*" data-tn="[^"]+" open/);
assert.doesNotMatch(s2, /tn-overview"[^>]* open/);
assert.match(s2, /<span class="tn-status">Fase A · 10–20 mrt<\/span>/);
assert.match(s2, /wk-chip wk-now" data-wk-date="2027-03-16"/);

// 3. Open-status blijft bij opnieuw tekenen (tot herladen), en steeds maar één kaart open.
tn.openCard('twee');
const s3 = tn.renderStrip('darts', { todayKey: '2027-03-16' });
assert.match(s3, /data-tn="twee" open/); assert.doesNotMatch(s3, /data-tn="een" open/);
tn.state.openOverview.add('twee');
assert.match(tn.renderStrip('darts', { todayKey: '2027-03-16' }), /data-tn-overview="twee" open/);

// 4. Menulijst: lopend en komend, gesorteerd, klaar-toernooien weg; alleen tikbaar als de kaart er staat.
const list = tn.renderMenuList('2027-03-04');
assert.doesNotMatch(list, />EEN<\/span>[\s\S]*>DRIE</, 'gesorteerd op startdatum');
assert.match(list, /data-tn-open="drie"/, 'lopend = tikbaar');
assert.doesNotMatch(list, /data-tn-open="twee"/, 'te ver weg = niet tikbaar');
assert.match(list, /Champions League · knock-out/); assert.match(list, /Ziggo Sport/);
assert.doesNotMatch(tn.renderMenuList('2027-03-06'), />DRIE</, 'afgelopen toernooi weg');
assert.ok(tn.listItems('2027-01-02').every((item, i, all) => !i || all[i - 1].from <= item.from));
assert.ok(tn.calendar.every(c => /^\d{4}-\d{2}-\d{2}$/.test(c.from) && c.to >= c.from), 'kalender heeft geldige data');

console.log('Toernooien: strook per sport, week ervoor t/m finale, alles dicht, één kaart open, menulijst geslaagd.');
