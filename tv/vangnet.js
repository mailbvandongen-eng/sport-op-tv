// Vult aan wat Chrome 63 (Samsung-tv 2019) niet kent.
(function () {
  window.globalThis = window;
  var bij = function (o, n, f) { if (!o[n]) Object.defineProperty(o, n, { value: f, writable: true, configurable: true }); };
  bij(Object, "fromEntries", function (l) { var o = {}; Array.from(l).forEach(function (p) { o[p[0]] = p[1]; }); return o; });
  var at = function (i) { i = Math.trunc(i) || 0; return this[i < 0 ? this.length + i : i]; }; bij(Array.prototype, "at", at); bij(String.prototype, "at", at);
  bij(Array.prototype, "flat", function (d) { d = d === undefined ? 1 : d; return this.reduce(function (u, x) { return u.concat(Array.isArray(x) && d > 1 ? x.flat(d - 1) : x); }, []); });
  bij(Array.prototype, "flatMap", function (f, t) { return this.map(f, t).flat(); });
  bij(String.prototype, "replaceAll", function (a, b) { return a instanceof RegExp ? this.replace(a, b) : this.split(a).join(b); });
  bij(String.prototype, "matchAll", function (r) { var u = [], m, q = new RegExp(r.source, r.flags); while ((m = q.exec(this))) { u.push(m); if (!m[0]) q.lastIndex++; } return u[Symbol.iterator](); });
  bij(Promise, "allSettled", function (l) { return Promise.all(Array.from(l).map(function (p) { return Promise.resolve(p).then(function (v) { return { status: "fulfilled", value: v }; }, function (e) { return { status: "rejected", reason: e }; }); })); });
  // fetch kan hier nog niet worden afgebroken; de tijdslimiet laat de belofte dan mislukken
  if (!window.AbortController) { window.AbortController = function () { this.signal = { aborted: false }; this.abort = function () { this.signal.aborted = true; }; }; }
  if (!window.AbortSignal) window.AbortSignal = {};
  var echt = window.fetch.bind(window);
  if (!window.AbortSignal.timeout) {
    window.AbortSignal.timeout = function (ms) { return { ms: ms }; };
    window.fetch = function (u, o) { var ms = o && o.signal && o.signal.ms; if (o && o.signal) { o = Object.assign({}, o); delete o.signal; } return !ms ? echt(u, o) : Promise.race([echt(u, o), new Promise(function (_, nee) { setTimeout(function () { nee(new Error("te traag")); }, ms); })]); };
  }
  // Een datumopmaak maken kost deze tv tientallen milliseconden, en dat gebeurde duizenden keren: de tv liep een minuut vast. Eén keer maken en bewaren.
  var DTF = Intl.DateTimeFormat, kast = {}, maak = function (l, o) { var k = JSON.stringify([l, o]); return kast[k] || (kast[k] = new DTF(l, o)); };
  var Snel = function (l, o) { return maak(l, o); }; Snel.prototype = DTF.prototype; Snel.supportedLocalesOf = DTF.supportedLocalesOf; Intl.DateTimeFormat = Snel;
  var vlug = function (naam, velden) { var oud = Date.prototype[naam]; Date.prototype[naam] = function (l, o) { var ja = false; for (var k in o || {}) { if (velden.indexOf(k) >= 0) ja = true; else if (["timeZone", "hour12", "hourCycle"].indexOf(k) < 0) return oud.call(this, l, o); } return ja && !isNaN(this) ? maak(l, o).format(this) : oud.call(this, l, o); }; };
  vlug("toLocaleDateString", ["weekday", "year", "month", "day"]); vlug("toLocaleTimeString", ["hour", "minute", "second"]);
  /** Zelfde vraag, zelfde antwoord: uitkomsten van zware functies onthouden (gebruikt door scripts/bouw-tv.mjs). */
  window.ONTHOUD = function (f) { var m = new Map(); return function (a, b) { var k = a + "\u0001" + (b === undefined ? "" : b), r = m.get(k); if (r === undefined) { r = f(a, b); m.set(k, r); } return r; }; };
})();
