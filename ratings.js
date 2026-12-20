/* Apps by KaZ: optional ratings slot.
   Reads /data/ratings.json. A slot stays hidden unless a source has a real rating (0-5) AND a real count.
   No cookies, no tracking, same-origin request only. */
(function () {
  "use strict";
  var lang = document.documentElement.lang || "cs";
  var T = lang === "en"
    ? { title: "Ratings", of: "out of 5", n: "ratings" }
    : { title: "Hodnocení", of: "z 5", n: "hodnocení" };
  var nf = new Intl.NumberFormat(lang === "en" ? "en-GB" : "cs-CZ", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  var cf = new Intl.NumberFormat(lang === "en" ? "en-GB" : "cs-CZ");
  var NS = "http://www.w3.org/2000/svg";
  var STAR = "M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01z";

  function valid(s) {
    return s && typeof s.rating === "number" && isFinite(s.rating) && s.rating >= 0 && s.rating <= 5 &&
      typeof s.count === "number" && isFinite(s.count) && s.count >= 1 && Math.floor(s.count) === s.count &&
      typeof s.source === "string" && s.source.length > 0;
  }
  function stars(rating) {
    var wrap = document.createElement("span");
    wrap.className = "stars";
    wrap.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 5; i++) {
      var fill = Math.max(0, Math.min(1, rating - i));
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("width", "18");
      svg.setAttribute("height", "18");
      var id = "g" + Math.random().toString(36).slice(2, 8);
      var defs = document.createElementNS(NS, "defs");
      var lg = document.createElementNS(NS, "linearGradient");
      lg.setAttribute("id", id);
      [["0", "#ffb86b"], [String(fill * 100) + "%", "#ffb86b"], [String(fill * 100) + "%", "rgba(255,255,255,.22)"], ["100%", "rgba(255,255,255,.22)"]].forEach(function (st) {
        var s = document.createElementNS(NS, "stop");
        s.setAttribute("offset", st[0]);
        s.setAttribute("stop-color", st[1]);
        lg.appendChild(s);
      });
      defs.appendChild(lg);
      var p = document.createElementNS(NS, "path");
      p.setAttribute("d", STAR);
      p.setAttribute("fill", "url(#" + id + ")");
      svg.appendChild(defs);
      svg.appendChild(p);
      wrap.appendChild(svg);
    }
    return wrap;
  }
  function render(slot, sources) {
    var ok = (sources || []).filter(valid);
    if (!ok.length) return;
    var h = document.createElement("span");
    h.className = "ratings-title";
    h.textContent = T.title;
    slot.appendChild(h);
    var ul = document.createElement("ul");
    ul.className = "ratings-list";
    ok.forEach(function (s) {
      var li = document.createElement("li");
      var el;
      if (typeof s.url === "string" && /^https:\/\//.test(s.url)) {
        el = document.createElement("a");
        el.href = s.url;
        el.rel = "noopener";
      } else {
        el = document.createElement("span");
      }
      el.className = "rating";
      el.setAttribute("aria-label", s.source + ": " + nf.format(s.rating) + " " + T.of + ", " + cf.format(s.count) + " " + T.n);
      el.appendChild(stars(s.rating));
      var t = document.createElement("span");
      t.className = "rating-text";
      t.textContent = nf.format(s.rating) + " (" + cf.format(s.count) + ") · " + s.source;
      el.appendChild(t);
      li.appendChild(el);
      ul.appendChild(li);
    });
    slot.appendChild(ul);
    slot.hidden = false;
  }
  var slots = document.querySelectorAll("[data-ratings]");
  if (!slots.length || !window.fetch) return;
  fetch("/data/ratings.json", { credentials: "omit", cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.apps) return;
      Array.prototype.forEach.call(slots, function (slot) {
        var a = d.apps[slot.getAttribute("data-ratings")];
        if (a) render(slot, a.sources);
      });
    })
    .catch(function () { /* stay hidden */ });
})();
