// Maakt tv/gegevens.js en tv/beeld.js voor tv.html (Samsung-tv uit 2019 = Chrome 63):  node scripts/bouw-tv.mjs
// De gegevens komen uit dezelfde code als de gewone app: het stuk van index.html dat bronnen ophaalt en samenvoegt,
// zonder het tonen. Na elke wijziging in index.html of de losse modules opnieuw draaien (scripts/test-tv.cjs controleert dat).
import { readFileSync, writeFileSync } from "node:fs"; import { createRequire } from "node:module"; import { createHash } from "node:crypto"; import { fileURLToPath } from "node:url"; import path from "node:path";
process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
const { transform } = createRequire("/root/apps/bobvindt/package.json")("esbuild"), lees = (f) => readFileSync(f, "utf8"), html = lees("index.html");
const begin = html.indexOf("        const CONFIG = {"), eind = html.indexOf("        async function renderEvents(");
if (begin < 0 || eind < begin) throw Error("index.html is veranderd: pas scripts/bouw-tv.mjs aan");
const kern = html.slice(begin, eind);
const modules = ["football-policy.js", "search-enhancements.js", "wk-darts.js", "darts-pl.js", "wk-handbal.js"].map(lees).join("\n;\n");
// voor de trage tv: namen omzetten en clubs opzoeken maar één keer per naam (ONTHOUD staat in tv/vangnet.js)
const vlug = [["const normalize = (value = '') =>", "const normalize = window.ONTHOUD((v) => normalize0(v === undefined ? '' : v)), normalize0 = (value = '') =>"], ["function teamInfo(name, competition = '') {", "function teamInfo(name, competition = '') { return (teamInfo.kast || (teamInfo.kast = window.ONTHOUD(teamInfo0)))(name, competition); }\n    function teamInfo0(name, competition = '') {"]]
  .reduce((t, [x, y]) => { if (t.split(x).length !== 2) throw Error("search-enhancements.js is veranderd, pas scripts/bouw-tv.mjs aan: " + x); return t.replace(x, () => y); }, modules);
const bron = `${lees("tv/vangnet.js")}\n;${vlug}\n;(function(){\n${kern}
  function renderEvents() { window.SPORT_TV.nieuw && window.SPORT_TV.nieuw(); return Promise.resolve(); }
  var bezig = {};
  window.SPORT_TV = { nieuw: null, clubs: CONFIG.CLUB_LOGOS, vlaggen: CONFIG.COUNTRY_FLAGS, landcode: getTeamFlagCode, zenders: function (c) { return normalizeChannelList(c).split(" / ").filter(Boolean); }, dag: getLocalDateKey,
    gegevens: cachedData, filters: function () { return filters; }, past: function (e) { return window.SPORT_OP_TV_SEARCH_CORE.matchesFootballFilters(e, filters); },
    zetFilters: function (c) { filters = { competitions: c, teams: filters.teams }; if (c.length) localStorage.setItem("selectedCompetitions", JSON.stringify(c)); else localStorage.removeItem("selectedCompetitions"); },
    laad: function (sport, opnieuw) { if (bezig[sport]) return bezig[sport]; var k = function () { delete bezig[sport]; }; bezig[sport] = loadSportData(sport, !!opnieuw); bezig[sport].then(k, k); return bezig[sport]; } };
})();`;
const naar = async (t) => (await transform(t, { target: "chrome63", minify: true, charset: "utf8", legalComments: "none" })).code;
const a = await naar(bron), b = await naar(lees("tv/beeld.src.js")), v = createHash("sha1").update(a).update(b).update(lees("tv/stijl.css")).digest("hex").slice(0, 10);
// code van alle bronbestanden, zodat scripts/test-tv.cjs merkt dat er opnieuw gebouwd moet worden
const stand = createHash("sha1").update(bron).update(lees("tv/beeld.src.js")).digest("hex").slice(0, 12);
writeFileSync("tv/bron.json", JSON.stringify({ stand, modules: ["football-policy.js", "search-enhancements.js", "wk-darts.js", "darts-pl.js", "wk-handbal.js"], kern: createHash("sha1").update(kern).update(modules).update(lees("tv/vangnet.js")).update(lees("tv/beeld.src.js")).digest("hex") }) + "\n");
writeFileSync("tv/gegevens.js", a); writeFileSync("tv/beeld.js", b);
writeFileSync("tv.html", lees("tv.html").replace(/(tv\/[a-z]+\.(?:js|css))(\?v=\w*)?/g, `$1?v=${v}`));
console.log("tv-versie", v, Math.round(a.length / 1024) + " kB");
