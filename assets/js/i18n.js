/* Languages. To add one: put assets/i18n/<code>.json next to en.json (same keys) and add it to LANGS. */
(function () {
  "use strict";
  var LANGS = { en: "EN", lt: "LT" }, NAMES = { en: "English", lt: "Lietuvių" };
  var DEF = "en", IMG_LANGS = { lt: true }; // languages that have their own gallery slides (g-*-<code>.webp)
  var root = document.documentElement, cache = {};
  var BASE = (document.currentScript && document.currentScript.src || "").replace(/js\/i18n\.js.*$/, "") || "assets/";

  function pick() {
    var q = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1];
    var saved = null; try { saved = localStorage.getItem("bg-lang"); } catch (e) {}
    var nav = (navigator.language || "").slice(0, 2).toLowerCase();
    return [q, saved, nav, DEF].filter(function (l) { return l && LANGS[l]; })[0];
  }
  function load(l) {
    if (cache[l]) return Promise.resolve(cache[l]);
    return fetch(BASE + "i18n/" + l + ".json").then(function (r) { return r.json(); }).then(function (d) { cache[l] = d; return d; });
  }
  function apply(l, t) {
    root.lang = l;
    document.querySelectorAll("[data-i18n]").forEach(function (el) { var v = t[el.dataset.i18n]; if (v != null) el.textContent = v; });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) { var v = t[el.dataset.i18nHtml]; if (v != null) el.innerHTML = v; });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.dataset.i18nAttr.split(",").forEach(function (p) { var a = p.split(":"), v = t[a[1]]; if (v != null) el.setAttribute(a[0], v); });
    });
    document.querySelectorAll("[data-i18n-img]").forEach(function (el) {
      var src = el.dataset.i18nImg + (IMG_LANGS[l] ? "-" + l : "") + ".webp";
      var btn = el.closest(".thumb"), main = document.getElementById("gal-main");
      if (btn) { if (main && main.getAttribute("src") === btn.dataset.src) main.src = src; btn.dataset.src = src; }
      el.src = src;
    });
    // price note follows the chosen pack
    var on = document.querySelector(".pack input:checked"), note = document.getElementById("price-note");
    if (on && note) note.textContent = on.dataset.note;
    // page title and description: each page opts in with data-i18n on <title> and data-i18n-attr on the meta tag
    window.BG_T = t;
    document.querySelectorAll(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === l ? "true" : "false"); });
  }
  function set(l) {
    try { localStorage.setItem("bg-lang", l); } catch (e) {}
    load(l).then(function (t) { apply(l, t); }).catch(function () {});
  }
  document.querySelectorAll(".lang").forEach(function (box) {
    Object.keys(LANGS).forEach(function (l) {
      var b = document.createElement("button"); b.type = "button"; b.dataset.l = l; b.textContent = LANGS[l];
      b.lang = l; b.title = NAMES[l] || LANGS[l]; // visible code stays the name, full name as a hint
      b.addEventListener("click", function () { set(l); }); box.appendChild(b);
    });
  });
  var first = pick();
  if (first !== DEF) set(first);
  else {
    document.querySelectorAll(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === DEF ? "true" : "false"); });
    load(DEF).then(function (t) { window.BG_T = t; }).catch(function () {});
  }
})();
