(function () {
  "use strict";
  // product gallery
  var main = document.getElementById("gal-main");
  document.querySelectorAll(".thumb").forEach(function (t) {
    t.addEventListener("click", function () {
      main.src = t.dataset.src; main.alt = t.dataset.alt;
      document.querySelectorAll(".thumb").forEach(function (o) { o.classList.toggle("is-on", o === t); });
    });
  });
  // flavour switch: swaps the flavour colours (other flavours are placeholders for now)
  document.querySelectorAll(".flavor input").forEach(function (r) {
    r.addEventListener("change", function () {
      var f = r.value, suf = f === "raspberry" ? "" : "-" + f;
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
  // pack size updates the price
  var price = document.getElementById("price"), note = document.getElementById("price-note");
  document.querySelectorAll(".pack input").forEach(function (r) {
    r.addEventListener("change", function () { price.textContent = r.dataset.price; note.textContent = r.dataset.note; });
  });
  // launch list forms: post to data-endpoint once one is set (e.g. Formspree or Mailchimp)
  document.querySelectorAll(".join-form").forEach(function (form) {
    var msg = form.nextElementSibling && form.nextElementSibling.classList.contains("form-msg") ? form.nextElementSibling : null;
    if (!msg) { msg = document.createElement("p"); msg.className = "form-msg"; msg.setAttribute("role", "status"); form.appendChild(msg); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var url = form.dataset.endpoint;
      if (!url) { msg.textContent = "Sign-up opens soon."; return; }
      fetch(url, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { msg.textContent = r.ok ? "Thanks! You're on the list." : "Something went wrong. Please try again."; if (r.ok) form.reset(); })
        .catch(function () { msg.textContent = "Something went wrong. Please try again."; });
    });
  });
  // mobile bar: shows after the hero, hides at the sign-up section
  var bar = document.querySelector(".sticky-cta"), hero = document.querySelector(".hero"), join = document.getElementById("join");
  if (bar && hero && join) {
    var tick = function () {
      var h = hero.getBoundingClientRect().bottom, j = join.getBoundingClientRect().top;
      bar.classList.toggle("on", h < 0 && j > window.innerHeight);
    };
    window.addEventListener("scroll", tick, { passive: true }); tick();
  }
  // fade sections in as they scroll into view
  var rev = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.15 });
    rev.forEach(function (el, i) { el.style.transitionDelay = (el.matches(".moment, .vs-card") ? (i % 4) * 0.08 : 0) + "s"; io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add("in"); });
})();
