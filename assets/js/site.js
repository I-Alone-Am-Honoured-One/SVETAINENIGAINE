(function () {
  "use strict";
  function tr(k, d) { return (window.BG_T && window.BG_T[k]) || d; }
  // crossfade in-page changes (photo, numbers) where the browser can; instant elsewhere
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function swap(fn) {
    if (still || !document.startViewTransition) return fn();
    var h = document.documentElement; h.classList.add("vt-local");
    document.startViewTransition(fn).finished.finally(function () { h.classList.remove("vt-local"); });
  }
  // product gallery
  var main = document.getElementById("gal-main");
  document.querySelectorAll(".thumb").forEach(function (t) {
    t.addEventListener("click", function () {
      swap(function () {
        main.src = t.dataset.src; main.alt = t.dataset.alt;
        document.querySelectorAll(".thumb").forEach(function (o) { o.classList.toggle("is-on", o === t); });
      });
    });
  });
  // flavour switch: swaps the flavour colours (other flavours are placeholders for now)
  document.querySelectorAll(".flavor input").forEach(function (r) {
    r.addEventListener("change", function () {
      var f = r.value, suf = f === "raspberry" ? "" : "-" + f;
      swap(function () {
      document.documentElement.dataset.flavor = f;
      // the gummy in the photo takes the flavour's colour
      document.querySelectorAll('img[src*="model-color"], [data-src*="model-color"]').forEach(function (el) {
        ["src", "data-src"].forEach(function (a) {
          var v = el.getAttribute(a);
          if (v && v.indexOf("model-color") > -1) el.setAttribute(a, v.replace(/(model-color(?:-45|-sq)?)(?:-mango|-blueberry)?\.webp/, "$1" + suf + ".webp"));
        });
      });
      });
    });
  });
  // pack size updates the price
  var price = document.getElementById("price"), note = document.getElementById("price-note");
  document.querySelectorAll(".pack input").forEach(function (r) {
    r.addEventListener("change", function () { swap(function () { price.textContent = r.dataset.price; note.textContent = r.dataset.note; }); });
  });
  // launch list forms: post to data-endpoint once one is set (e.g. Formspree or Mailchimp)
  document.querySelectorAll(".join-form").forEach(function (form) {
    var msg = form.nextElementSibling && form.nextElementSibling.classList.contains("form-msg") ? form.nextElementSibling : null;
    if (!msg) { msg = document.createElement("p"); msg.className = "form-msg"; msg.setAttribute("role", "status"); form.appendChild(msg); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var url = form.dataset.endpoint;
      if (!url) { msg.textContent = tr("form.soon", "Sign-up opens soon."); return; }
      fetch(url, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { msg.textContent = r.ok ? tr("form.ok", "Thanks! You're on the list.") : tr("form.err", "Something went wrong. Please try again."); if (r.ok) form.reset(); })
        .catch(function () { msg.textContent = tr("form.err", "Something went wrong. Please try again."); });
    });
  });
  // spec sheet: per pouch / per square
  document.querySelectorAll(".unit button").forEach(function (b) {
    b.addEventListener("click", function () {
      swap(function () {
        document.querySelectorAll(".unit button").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
        document.querySelectorAll("[data-pouch]").forEach(function (d) { d.textContent = d.dataset[b.dataset.u]; });
      });
    });
  });
  // header turns solid once you leave the hero photo
  var head = document.querySelector(".header");
  if (head) { var solid = function () { head.classList.toggle("solid", window.scrollY > 40); }; window.addEventListener("scroll", solid, { passive: true }); solid(); }
  // order bar: shows after the hero, hides at the sign-up section
  var bar = document.querySelector(".sticky-cta"), hero = document.querySelector(".hero"), join = document.getElementById("join");
  if (bar && hero && join) {
    var tick = function () {
      var h = hero.getBoundingClientRect().bottom, j = join.getBoundingClientRect().top;
      bar.classList.toggle("on", h < 0 && j > window.innerHeight);
    };
    window.addEventListener("scroll", tick, { passive: true }); tick();
  }
})();
