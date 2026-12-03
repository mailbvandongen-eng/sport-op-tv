// Bolletje + bijwerkknop bij een nieuwe versie (app-update.js).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const code = fs.readFileSync(path.join(__dirname, '..', 'app-update.js'), 'utf8');
const notes = fs.readFileSync(path.join(__dirname, '..', 'release-notes.js'), 'utf8');
const current = notes.slice(notes.indexOf('RELEASES = [')).match(/version["']?\s*:\s*["'](\d+\.\d+\.\d+)/)[1];

async function run(online, startUrl = 'https://example.test/sport-op-tv/') {
  const dom = new JSDOM('<button id="hamburger-btn">Meer</button><div class="side-menu-content"><p>Standen</p></div>', { url: startUrl, runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window;
  const fetched = [];
  w.fetch = async (u, opts) => { fetched.push([u, opts]); return { ok: true, text: async () => `const RELEASES = [\n {version: '${online}', notes: []},\n {version: '1.0.0'}]` }; };
  w.SPORT_OP_TV_RELEASE = { version: current };
  w.eval(code);
  await new Promise(r => setTimeout(r, 20));
  return { w, fetched, dot: w.document.getElementById('hamburger-btn').classList.contains('has-update'), btn: w.document.querySelector('.app-update-btn') };
}

(async () => {
  const same = await run(current);
  assert.equal(same.dot, false, 'geen bolletje bij dezelfde versie');
  assert.equal(same.btn, null);
  assert.match(same.fetched[0][0], /^release-notes\.js\?t=\d+$/);
  assert.equal(same.fetched[0][1].cache, 'no-store');

  const [a, b, c] = current.split('.').map(Number);
  const older = await run(c > 0 ? `${a}.${b}.${c - 1}` : `${a}.${b - 1}.9`);
  assert.equal(older.dot, false, 'geen bolletje bij een oudere versie');

  const newer = await run(`${a}.${b}.${c + 1}`);
  assert.equal(newer.dot, true, 'bolletje bij een nieuwere versie');
  assert.ok(newer.btn, 'bijwerkknop in het menu');
  assert.equal(newer.w.document.querySelector('.side-menu-content').firstElementChild, newer.btn, 'knop bovenaan het menu');
  assert.equal(newer.btn.textContent, 'Nieuwe versie · bijwerken');

  const minor = await run(`${a}.${b + 1}.0`);
  assert.equal(minor.dot, true, '3.21.0 > 3.20.9 (getallen, geen tekst)');

  const cleaned = await run(current, 'https://example.test/sport-op-tv/?bijgewerkt=123#x');
  assert.equal(cleaned.w.location.search, '', 'bijgewerkt-parameter weer uit de adresbalk');
  assert.equal(cleaned.w.location.hash, '#x');

  console.log('App-update: bolletje alleen bij nieuwere versie, knop bovenaan menu, adresbalk opgeruimd.');
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
