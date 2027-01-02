// Sport op TV voor de televisie: links de dagen, rechts wat er komt. Nooit uitslagen of standen (Bob kijkt terug).
// Draait in een raam van de app "Bob vindt": { start: id } opent een tv-app, "tv-terug" sluit dit raam.
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, S = window.SPORT_TV, UUR = 36e5, D = 30;
  var SPORTEN = [["alles", "Alles"], ["voetbal", "Voetbal"], ["darts", "Darts"], ["f1", "F1"], ["motogp", "MotoGP"], ["handbal", "Handbal"]], ECHT = ["voetbal", "darts", "f1", "motogp", "handbal"];
  var DUUR = { voetbal: 2, darts: 3, f1: 2, motogp: 2, handbal: 2 };   // zo lang houdt de gewone app een uitzending voor "bezig"
  // Alleen zenders waarvan zeker is dat ze in die app zitten. ESPN heeft geen eigen app op deze tv en blijft dus alleen een naam.
  var APPS = [[/^Viaplay$/i, "Viaplay", "niYSnzL6h1.Viaplay"], [/^Ziggo Sport/i, "Ziggo GO", "CU6377fENL.player"], [/^NPO [123]$/i, "NPO Start", "iquaePhaki.npostart"], [/^Disney\+$/i, "Disney+", "MCmYXNxgcu.DisneyPlus"]];
  var sport = "alles", plek = "rijen", dagen = [], dag = 0, rij = 0, chip = 0, luik = null, klaar = {}, fout = {}, laatst = 0, vorig = {};
  function maak(t, k, tekst) { var e = document.createElement(t); if (k) e.className = k; if (tekst !== undefined) e.textContent = tekst; return e; }
  function lees(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function bewaar(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* mag niet: dan onthoudt hij het niet */ } }
  function hoofd(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function appsVan(e) { var uit = []; S.zenders(e.channel || "").forEach(function (z) { APPS.forEach(function (a) { if (a[0].test(z) && !uit.some(function (b) { return b[2] === a[2]; })) uit.push(a); }); }); return uit; }

  // ---------- programma ----------
  function tijd(e) { return +new Date(e.date); }
  function heeftTijd(e) { return /^\d{1,2}:\d{2}$/.test(e.time || ""); }
  function voorbij(e, nu) { return heeftTijd(e) ? tijd(e) + DUUR[e.sportType] * UUR < nu : S.dag(new Date(e.date)) < S.dag(new Date(nu)); }
  function programma() {
    var nu = Date.now(), grens = nu + D * 24 * UUR, per = {}, l = [];
    ECHT.forEach(function (s) { if (sport !== "alles" && sport !== s) return; (klaar[s] && S.gegevens[s] || vorig[s] || S.gegevens[s] || []).forEach(function (e) { if (!e.sportType) e.sportType = s; if (voorbij(e, nu) || tijd(e) > grens || (s === "voetbal" && !S.past(e))) return; l.push(e); }); });
    l.sort(function (a, b) { return tijd(a) - tijd(b) || ECHT.indexOf(a.sportType) - ECHT.indexOf(b.sportType) || String(a.competition).localeCompare(String(b.competition)) || String(a.home || a.title).localeCompare(String(b.home || b.title)); });
    l.forEach(function (e) { var k = S.dag(new Date(e.date)), v = S.dag(new Date(nu)); if (k < v) k = v; (per[k] = per[k] || []).push(e); });
    return Object.keys(per).sort().map(function (k) { return { dag: k, lijst: per[k] }; });
  }
  function dagNaam(k, lang) { var d = new Date(k + "T12:00:00"), v = new Date(); v.setHours(12, 0, 0, 0); var n = Math.round((d - v) / (24 * UUR)); if (n <= 0) return "Vandaag"; if (n === 1) return "Morgen"; return hoofd(d.toLocaleDateString("nl-NL", lang ? { weekday: "long" } : { weekday: "short", day: "numeric", month: "short" })); }
  function beeldje(naam, kaal) { var c = S.landcode(naam), u = c ? "logos/flags/" + c + ".svg" : kaal || S.clubs[naam], e = maak("span", "logo" + (c ? " vlag" : "")); if (u) { var i = new Image(); i.onerror = function () { i.remove(); }; i.src = u; i.alt = ""; e.appendChild(i); } return e; }
  function team(naam, logo) { var t = maak("span", "team"); t.appendChild(beeldje(naam, logo)); t.appendChild(maak("b", "", naam)); return t; }
  function maakRij(e) {
    var r = maak("div", "rij " + e.sportType), nu = Date.now(), t = maak("div", "tijd", heeftTijd(e) ? e.time : "–"), m = maak("div", "midden"), w = maak("div", "wat"), o = maak("div", "onder"), z = maak("div", "zender"), apps = appsVan(e);
    if (heeftTijd(e) && tijd(e) <= nu) t.appendChild(maak("i", "", "bezig"));
    if (e.home && e.away) { w.appendChild(team(e.home, e.homeCrest)); w.appendChild(maak("em", "", "–")); w.appendChild(team(e.away, e.awayCrest)); } else w.appendChild(maak("b", "", e.title || e.competition || ""));
    var delen = [], comp = e.competition || ""; if (comp && comp !== (e.title || "")) delen.push(comp); if (e.subLabel) delen.push(e.subLabel); else if (!(e.home && e.away) && e.matches && e.matches.length === 1 && e.matches[0].label) delen.push(e.matches[0].label); if (!(e.home && e.away) && e.location) delen.push(e.location);
    o.textContent = delen.join(" · "); m.appendChild(w); if (delen.length) m.appendChild(o);
    z.appendChild(maak("span", "", S.zenders(e.channel || "").join(" / "))); if (apps.length) { var p = maak("u"); p.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'; z.appendChild(p); }
    r.appendChild(t); r.appendChild(m); r.appendChild(z); r.onclick = function () { plek = "rijen"; rij = [].indexOf.call($("lijst").children, r); wijs(); ok(); }; return r;
  }
  function teken(houd) {
    var was = dagen[dag] && dagen[dag].dag, wasE = houd && dagen[dag] && dagen[dag].lijst[rij]; dagen = programma(); dag = 0;
    if (houd) dagen.forEach(function (d, i) { if (d.dag === was) dag = i; });
    var laden = ECHT.some(function (s) { return (sport === "alles" || sport === s) && !klaar[s]; }); $("laden").hidden = !laden;
    $("leeg").hidden = dagen.length > 0 || laden; $("leeg").textContent = S.filters().competitions.length && (sport === "voetbal") ? "Geen wedstrijden in je competities" : "Geen uitzendingen gevonden";
    var w = $("dagen"); w.innerHTML = ""; dagen.forEach(function (d) { var e = maak("div", "dag"); e.appendChild(maak("b", "", dagNaam(d.dag))); e.appendChild(maak("span", "", String(d.lijst.length))); w.appendChild(e); });
    tekenDag(); if (wasE) { var k = dagen[dag].lijst.indexOf(wasE); if (k >= 0) rij = k; } wijs();
  }
  function tekenDag() {
    var l = $("lijst"), d = dagen[dag]; l.innerHTML = ""; rij = 0; if (!d) { $("dagnaam").textContent = ""; $("datum").textContent = ""; return; }
    $("dagnaam").textContent = dagNaam(d.dag, true); $("datum").textContent = new Date(d.dag + "T12:00:00").toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long" });
    var f = document.createDocumentFragment(); d.lijst.forEach(function (e) { f.appendChild(maakRij(e)); }); l.appendChild(f);
  }
  function chips() {
    var c = $("chips"); c.innerHTML = ""; SPORTEN.forEach(function (s) { var e = maak("div", "chip " + s[0] + (s[0] === sport ? " aan" : ""), s[1]); c.appendChild(e); });
    var n = S.filters().competitions.length, e = maak("div", "chip mijn" + (n ? " aan" : ""), "Mijn competities" + (n ? " · " + n : "")); c.appendChild(e);
    [].forEach.call(c.children, function (e, i) { e.onclick = function () { plek = "chips"; chip = i; wijs(); ok(); }; });
  }
  function wijs() {
    [].forEach.call(document.querySelectorAll(".nu"), function (e) { e.classList.remove("nu"); });
    if (luik) { var b = luik.knoppen[luik.i]; b.classList.add("nu"); if (luik.rol) { var y = Math.max(0, b.offsetTop - 300); luik.rol.style.transform = "translateY(" + -y + "px)"; } return; }
    [].forEach.call($("dagen").children, function (e, i) { e.classList.toggle("aan", i === dag); }); $("dagen").style.transform = "translateY(" + -Math.max(0, Math.min(dag - 3, $("dagen").children.length - 8)) * 62 + "px)";
    var l = $("lijst"); if (plek === "chips") $("chips").children[chip].classList.add("nu"); else if (l.children[rij]) l.children[rij].classList.add("nu"); else $("chips").children[chip].classList.add("nu");   // nog niets om te kiezen
    l.style.transform = "translateY(" + -Math.max(0, Math.min(rij - 2, l.children.length - 6)) * 124 + "px)";
  }

  // ---------- luiken: app kiezen, mijn competities ----------
  function toonLuik(titel, knoppen, breed) {
    var vak = $("luikvak"); vak.className = breed ? "breed" : ""; vak.innerHTML = ""; vak.appendChild(maak("h2", "", titel)); var venster = maak("div", "venster"), g = maak("div", "knoppen"); venster.appendChild(g); vak.appendChild(venster);
    luik = { knoppen: knoppen.map(function (k, i) { var e = maak("div", "knop" + (k.aan ? " aan" : ""), k.naam); e.onclick = function () { luik.i = i; wijs(); k.doe(e); }; e.doe = k.doe; g.appendChild(e); return e; }), i: 0, kol: breed ? 3 : 1, rol: breed ? g : null }; $("luik").hidden = false; wijs();
  }
  function sluitLuik() { luik = null; $("luik").hidden = true; wijs(); }
  function start(a) { var o = window.parent; if (o === window) { melding(a[1] + " openen kan alleen op de tv"); return; } o.postMessage({ start: a[2] }, "*"); }
  function melding(t) { var m = $("melding"); m.textContent = t; m.hidden = false; clearTimeout(melding.w); melding.w = setTimeout(function () { m.hidden = true; }, 3000); }
  function mijn() {
    var tel = {}, nu = Date.now(); (S.gegevens.voetbal || []).forEach(function (e) { if (!voorbij(e, nu) && tijd(e) < nu + D * 24 * UUR && e.competition) tel[e.competition] = 1; }); S.filters().competitions.forEach(function (c) { tel[c] = 1; });
    var namen = Object.keys(tel).sort(function (a, b) { return a.localeCompare(b); }), keus = S.filters().competitions.slice();
    function zet() { S.zetFilters(keus); chips(); }
    var knoppen = namen.map(function (n) { return { naam: n, aan: keus.indexOf(n) >= 0, doe: function (e) { var i = keus.indexOf(n); if (i < 0) keus.push(n); else keus.splice(i, 1); e.classList.toggle("aan", i < 0); zet(); } }; });
    knoppen.unshift({ naam: "Alles tonen", doe: function () { keus = []; zet(); luik.knoppen.forEach(function (k) { k.classList.remove("aan"); }); } });
    toonLuik("Mijn competities", knoppen, true); luik.na = function () { teken(); };
  }
  function ok() {
    if (luik) { luik.knoppen[luik.i].doe(luik.knoppen[luik.i]); return; }
    if (plek === "chips" || !dagen.length) { if (chip === SPORTEN.length) return mijn(); sport = SPORTEN[chip][0]; bewaar("tvSport", sport); chips(); teken(); return; }
    var e = dagen[dag] && dagen[dag].lijst[rij], r = $("lijst").children[rij]; if (!e) return; var a = appsVan(e), z = S.zenders(e.channel || "");
    if (!a.length) { r.classList.remove("nee"); void r.offsetWidth; r.classList.add("nee"); return; }
    if (a.length === 1 && z.length === 1) return start(a[0]);
    toonLuik(z.join(" / "), a.map(function (x) { return { naam: x[1], doe: function () { sluitLuik(); start(x); } }; }));   // meer zenders mogelijk: zelf kiezen
  }
  function doe(w) {
    if (w === "terug") { if (luik) { var na = luik.na; sluitLuik(); if (na) na(); } else if (window.parent !== window) window.parent.postMessage("tv-terug", "*"); return; }
    if (w === "ok") return ok();
    var dx = w === "links" ? -1 : w === "rechts" ? 1 : 0, dy = w === "op" ? -1 : w === "neer" ? 1 : 0;
    if (luik) { var n = luik.i + dx * (luik.kol > 1 ? 1 : 0) + dy * luik.kol; if (dx && luik.kol > 1 && Math.floor(n / luik.kol) !== Math.floor(luik.i / luik.kol)) return; if (dy > 0 && n >= luik.knoppen.length && Math.floor(luik.i / luik.kol) < Math.floor((luik.knoppen.length - 1) / luik.kol)) n = luik.knoppen.length - 1; if (n >= 0 && n < luik.knoppen.length) { luik.i = n; wijs(); } return; }
    if (plek === "chips" || !dagen.length) { plek = "chips"; if (dx && $("chips").children[chip + dx]) chip += dx; else if (dy > 0 && dagen.length) plek = "rijen"; wijs(); return; }
    if (dx) { if (!dagen[dag + dx]) return; dag += dx; tekenDag(); }
    else if (dy < 0 && rij === 0) { plek = "chips"; chip = SPORTEN.map(function (s) { return s[0]; }).indexOf(sport); }
    else if ($("lijst").children[rij + dy]) rij += dy;
    wijs();
  }

  // ---------- bediening ----------
  var TOETS = { 38: "op", 40: "neer", 37: "links", 39: "rechts", 13: "ok", 10009: "terug", 27: "terug" };
  document.addEventListener("keydown", function (e) { var w = TOETS[e.keyCode]; if (!w) return; e.preventDefault(); if (e.repeat && (w === "ok" || w === "terug")) return; doe(w); });
  var was = { ok: 1, terug: 1 }, herhaal = 0;   // een knop die al ingedrukt was telt niet
  (function lus(t) {
    requestAnimationFrame(lus); if (document.hidden) return; var l = [], n = {}; try { l = navigator.getGamepads(); } catch (e) { return; }
    for (var i = 0; i < l.length; i++) { var g = l[i]; if (!g) continue; var k = function (b) { return g.buttons[b] && g.buttons[b].pressed; }, x = g.axes[0] || 0, y = g.axes[1] || 0; if (k(12) || y < -.6) n.op = 1; else if (k(13) || y > .6) n.neer = 1; else if (k(14) || x < -.6) n.links = 1; else if (k(15) || x > .6) n.rechts = 1; if (k(0)) n.ok = 1; if (k(1)) n.terug = 1; }
    for (var w in n) { if (!was[w]) { herhaal = t + 420; doe(w); } else if (w !== "ok" && w !== "terug" && t > herhaal) { herhaal = t + 130; doe(w); } } was = n;
  })(0);

  // ---------- laden ----------
  // het programma van de vorige keer staat er meteen; daarna wordt het sport voor sport ververst, zodat de tv blijft reageren
  var VELDEN = ["date", "time", "sportType", "competition", "home", "away", "homeCrest", "awayCrest", "title", "subLabel", "location", "channel"];
  try { var b = JSON.parse(lees("tvProgramma")); if (b && Date.now() - b.t < 3 * 24 * UUR) vorig = b.s; } catch (e) { /* kapot: gewoon ophalen */ }
  function bewaarProgramma() { var nu = Date.now(), o = {}; ECHT.forEach(function (s) { o[s] = ((klaar[s] && !fout[s] ? S.gegevens[s] : vorig[s]) || []).filter(function (e) { return tijd(e) > nu - 12 * UUR && tijd(e) < nu + D * 24 * UUR; }).map(function (e) { var k = {}; VELDEN.forEach(function (n) { if (e[n] !== undefined) k[n] = e[n]; }); if (e.matches && e.matches.length === 1) k.matches = [{ label: e.matches[0].label }]; return k; }); }); bewaar("tvProgramma", JSON.stringify({ t: nu, s: o })); }
  function haal(opnieuw) { laatst = Date.now(); var l = ECHT.slice(); if (l.indexOf(sport) > 0) l.unshift(l.splice(l.indexOf(sport), 1)[0]);
    (function volgende() { var s = l.shift(); if (!s) return setTimeout(bewaarProgramma, 500); var af = function () { klaar[s] = 1; if (!luik) teken(bewogen); setTimeout(volgende, 150); }; setTimeout(function () { S.laad(s, opnieuw).then(function () { delete fout[s]; af(); }, function (e) { fout[s] = String(e); af(); }); }, 30); })(); }
  var bewogen = false; document.addEventListener("keydown", function () { bewogen = true; });
  S.nieuw = function () { if (!luik) teken(true); };   // darts komt soms na
  function klok() { var d = new Date(); $("klok").textContent = d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2); }
  klok(); setInterval(klok, 5000); setInterval(function () { if (!document.hidden && !luik) teken(true); }, 60e3);   // wat voorbij is verdwijnt
  function vers() { if (!document.hidden && Date.now() - laatst > 30 * 60e3) haal(true); } document.addEventListener("visibilitychange", vers); setInterval(vers, 60e3);
  var v = lees("tvSport"); if (SPORTEN.some(function (s) { return s[0] === v; })) sport = v; chip = SPORTEN.map(function (s) { return s[0]; }).indexOf(sport);
  chips(); teken(); haal(false); window.focus(); window.TV = { doe: doe, appsVan: appsVan, get dagen() { return dagen; }, get fout() { return fout; } };
})();
