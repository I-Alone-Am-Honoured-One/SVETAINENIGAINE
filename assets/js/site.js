(function () {
  "use strict";
  function tr(k, d) { return (window.BG_T && window.BG_T[k]) || d; }
  // fade only the element that changes, swap it, fade back in once any new image is decoded
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function swap(fn, els) {
    els = (els || []).filter(Boolean);
    if (still || !els.length) return fn();
    els.forEach(function (e) { e.classList.add("is-fading"); });
    setTimeout(function () {
      fn();
      var ready = Promise.all(els.map(function (e) { return e.decode ? e.decode().catch(function () {}) : 0; }));
      Promise.race([ready, new Promise(function (r) { setTimeout(r, 700); })])
        .then(function () { els.forEach(function (e) { e.classList.remove("is-fading"); }); });
    }, 180);
  }
  // product gallery
  var main = document.getElementById("gal-main");
  document.querySelectorAll(".thumb").forEach(function (t) {
    t.addEventListener("click", function () {
      swap(function () {
        main.src = t.dataset.src; main.alt = t.dataset.alt;
      }, [main]);
      document.querySelectorAll(".thumb").forEach(function (o) { o.classList.toggle("is-on", o === t); });
    });
  });
  // flavour switch: swaps the flavour colours (other flavours are placeholders for now)
  document.querySelectorAll(".flavor input").forEach(function (r) {
    r.addEventListener("change", function () {
      var f = r.value, suf = f === "raspberry" ? "" : "-" + f;
      document.documentElement.dataset.flavor = f;
      swap(function () {
      // the gummy in the photo takes the flavour's colour
      document.querySelectorAll('img[src*="model-color"], [data-src*="model-color"]').forEach(function (el) {
        ["src", "data-src"].forEach(function (a) {
          var v = el.getAttribute(a);
          if (v && v.indexOf("model-color") > -1) el.setAttribute(a, v.replace(/(model-color(?:-45|-sq)?)(?:-mango|-blueberry)?\.webp/, "$1" + suf + ".webp"));
        });
      });
      }, [].slice.call(document.querySelectorAll('img[src*="model-color"]')));
    });
  });
  // pack size updates the price
  var price = document.getElementById("price"), note = document.getElementById("price-note");
  document.querySelectorAll(".pack input").forEach(function (r) {
    r.addEventListener("change", function () { swap(function () { price.textContent = r.dataset.price; note.textContent = r.dataset.note; }, [price, note]); });
  });
  // launch list forms: post to data-endpoint once one is set (/api/subscribe, a Cloudflare Pages Function)
  document.querySelectorAll(".join-form").forEach(function (form) {
    var msg = form.nextElementSibling && form.nextElementSibling.classList.contains("form-msg") ? form.nextElementSibling : null;
    if (!msg) { msg = document.createElement("p"); msg.className = "form-msg"; msg.setAttribute("role", "status"); form.appendChild(msg); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var url = form.dataset.endpoint;
      if (!url) { msg.textContent = tr("form.soon", "Sign-up opens soon."); return; }
      var body = new FormData(form), btn = form.querySelector("button");
      body.append("lang", document.documentElement.lang || "");
      body.append("page", location.pathname);
      if (btn) btn.disabled = true;
      fetch(url, { method: "POST", body: body, headers: { Accept: "application/json" } })
        .then(function (r) { msg.textContent = r.ok ? tr("form.ok", "Thanks! You're on the list.") : tr("form.err", "Something went wrong. Please try again."); if (r.ok) form.reset(); })
        .catch(function () { msg.textContent = tr("form.err", "Something went wrong. Please try again."); })
        .then(function () { if (btn) btn.disabled = false; });
    });
  });
  // spec sheet: per pouch / per square
  document.querySelectorAll(".unit button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".unit button").forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      var nums = [].slice.call(document.querySelectorAll("[data-pouch]"));
      swap(function () { nums.forEach(function (d) { d.textContent = d.dataset[b.dataset.u]; }); }, nums);
    });
  });
  // order bar: shows after the hero, hides at the sign-up section
  var bar = document.querySelector(".sticky-cta"), hero = document.querySelector(".hero"), join = document.getElementById("join"), shop = document.querySelector(".product");
  var tick = null;
  if (bar && hero && join) {
    tick = function () {
      var h = hero.getBoundingClientRect().bottom, j = join.getBoundingClientRect().top;
      var buy = shop && shop.getBoundingClientRect(), vh = window.innerHeight;
      var atShop = buy && buy.top < vh && buy.bottom > 0; // the shop card has its own button
      var on = h < 0 && j > vh && !atShop;
      bar.classList.toggle("on", on);
      bar.inert = !on; // off screen: keep its link out of the tab order
    };
  }
  var queued = false;
  function onScroll() { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; if (tick) tick(); }); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
})();
