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
})();
