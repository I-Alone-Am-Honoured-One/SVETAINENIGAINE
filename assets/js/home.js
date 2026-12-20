/* Home page motion. One animation loop; everything is tied to scroll position so it never runs on its own. */
(function () {
  "use strict";
  var root = document.documentElement, still = root.classList.contains("still");
  var EN = {
    "tk.1": "Protein gummies", "tk.2": "Raspberry milkshake", "tk.3": "From Lithuania",
    "form.ok": "Thanks, you’re on the list", "form.bad": "That email doesn’t look right",
    "form.err": "Something went wrong. Try again in a minute", "form.many": "Too many tries. Wait a minute and try again"
  };
  function T(k) { return (window.BG_T && window.BG_T[k]) || EN[k] || ""; }
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(p, a, b) { return cl((p - a) / (b - a)); }
  function io(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function out(t) { return 1 - Math.pow(1 - t, 3); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* ---------- intro (same as the waitlist, once per visit) ---------- */
  (function () {
    if (!root.classList.contains("intro-on")) return;
    var box = $(".intro"), sq = $(".sq", box), leaving = false, grow;
    if (!box.animate) { root.classList.remove("intro-on"); return; }
    function lift() {
      if (leaving) return; leaving = true;
      if (grow) grow.cancel();
      try { sessionStorage.setItem("bgIntro", "1"); } catch (e) {}
      box.style.cssText = "display:block;position:fixed;inset:0;z-index:50;background:var(--wine);pointer-events:none";
      sq.remove(); root.classList.remove("intro-on");
      box.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }],
        { duration: 640, easing: "cubic-bezier(.76,0,.24,1)", fill: "forwards" }).finished.then(function () { box.remove(); });
    }
    var s = Math.ceil(Math.hypot(innerWidth, innerHeight) / sq.offsetWidth) + 2;
    grow = sq.animate([{ transform: "scale(1)" }, { transform: "scale(" + s + ")" }],
      { duration: 820, delay: 420, easing: "cubic-bezier(.83,0,.17,1)", fill: "forwards" });
    grow.finished.then(function () { setTimeout(lift, 140); }, function () {});
    box.addEventListener("click", lift);
    addEventListener("keydown", function k() { removeEventListener("keydown", k); lift(); });
  })();

  /* ---------- tickers ---------- */
  var bands = $$(".band").map(function (b) { return { el: b, track: $(".track", b), x: 0, gw: 1, fly: b.classList.contains("band-fly"), skew: 0 }; });
  function fillBands() {
    var g = '<span class="grp">' + ["tk.1", "tk.2", "tk.3"].map(function (k) { return "<span>" + T(k) + "</span><i></i>"; }).join("") + "</span>";
    bands.forEach(function (b) { b.track.innerHTML = g + g + g + g; b.gw = b.track.firstChild.offsetWidth || 1; });
  }
  fillBands();

  /* ---------- header: hides going down, comes back going up ---------- */
  var bar = $(".bar"), lastY = scrollY, dir = 1, vel = 0;

  /* ---------- 1. scene ---------- */
  var scene = $(".scene"), stage = $(".stage"), ph = $(".ph"), img = $(".ph img"), copy = $(".copy");
  var heroLines = $$(".copy .ln>span"), copyRest = $$(".copy .lead, .copy .join");
  var flood = $(".flood"), flavLines = $$(".flavour .ln>span"), bandStage = $(".band-stage");
  var GX = 0.4456, GY = 0.629, GW = 0.098, IW = 1122, IH = 1402; // the gummy in the photo
  var S = {}, sp = 0, lastRect = "";
  function measure() {
    var W = stage.clientWidth, H = stage.clientHeight, mob = W <= 860;
    var barH = mob ? 56 : 64, bh = bandStage.offsetHeight;
    var r0 = mob
      ? { x: 0, y: barH, w: W, h: H - barH - bh - copy.offsetHeight }
      : { x: 0, y: barH, w: Math.min((H - barH - bh) * IW / IH, W * 0.56), h: H - barH - bh };
    var s = Math.max(W / IW, H / IH), rw = IW * s, rh = IH * s;
    var gx = (W - rw) * 0.5 + GX * rw, gy = (H - rh) * 0.3 + GY * rh, gs = GW * rw;
    S = { W: W, H: H, r0: r0, gx: gx, gy: gy, gs: gs, zmax: Math.max(2.4, Math.min(5.5, 0.5 * Math.min(W, H) / gs)) };
    img.style.transformOrigin = gx + "px " + gy + "px";
    lastRect = "";
  }
  function sceneProgress() {
    var r = scene.getBoundingClientRect(), run = scene.offsetHeight - stage.offsetHeight;
    return run > 0 ? cl(-r.top / run) : 0;
  }
  function drawScene(p) {
    var e = io(seg(p, 0.02, 0.34)), r0 = S.r0;
    var x = lerp(r0.x, 0, e), y = lerp(r0.y, 0, e), w = lerp(r0.w, S.W, e), h = lerp(r0.h, S.H, e);
    var key = x.toFixed(1) + y.toFixed(1) + w.toFixed(1) + h.toFixed(1);
    if (key !== lastRect) { ph.style.cssText = "left:" + x + "px;top:" + y + "px;width:" + w + "px;height:" + h + "px"; lastRect = key; }
    // headline lines slide up out of their own line, the rest fades
    var c = seg(p, 0, 0.16);
    heroLines.forEach(function (l, i) { var u = io(seg(c, i * 0.15, 0.85 + i * 0.15)); l.style.visibility = u < 1 ? "" : "hidden"; l.style.transform = "translateY(" + (-130 * u) + "%)"; });
    copyRest.forEach(function (el) { el.style.opacity = 1 - out(seg(c, 0, 0.6)); el.style.transform = "translateY(" + (-24 * out(c)) + "px)"; });
    copy.style.visibility = c > 0.99 ? "hidden" : "";
    bandStage.style.transform = "translateY(" + (100 * out(seg(p, 0, 0.12))) + "%)";
    // camera moves into the gummy and pulls it to the centre
    var zk = seg(p, 0.36, 0.84), z = 1 + (S.zmax - 1) * zk * zk * zk, mk = io(zk);
    var tx = (S.W / 2 - S.gx) * mk, ty = (S.H / 2 - S.gy) * mk;
    // never let the photo's edge come into view
    tx = Math.max(S.W - S.gx - (S.W - S.gx) * z, Math.min(S.gx * (z - 1), tx));
    ty = Math.max(S.H - S.gy - (S.H - S.gy) * z, Math.min(S.gy * (z - 1), ty));
    img.style.transform = zk > 0 ? "translate(" + tx + "px," + ty + "px) scale(" + z + ")" : "";
    // the gummy becomes the screen
    var f = seg(p, 0.6, 0.9), fe = io(f);
    var cx = S.gx + tx, cy = S.gy + ty, gs = S.gs * z;
    var cover = 2.2 * Math.hypot(Math.max(cx, S.W - cx), Math.max(cy, S.H - cy));
    var side = lerp(gs * 0.92, cover, fe);
    flood.style.opacity = cl(f * 7);
    flood.style.transform = "translate(" + (cx - 50) + "px," + (cy - 50) + "px) scale(" + side / 100 + ")";
    flood.style.backgroundColor = "rgb(" + Math.round(lerp(168, 114, fe)) + "," + Math.round(lerp(24, 0, fe)) + "," + Math.round(lerp(44, 25, fe)) + ")";
    flavLines.forEach(function (l, i) {
      var t = io(seg(p, 0.84 + i * 0.035, 0.96 + i * 0.03));
      l.style.transform = "translateY(" + (1 - t) * 130 + "%)"; l.style.visibility = t > 0 ? "" : "hidden";
    });
  }

  /* ---------- 3. pouch: rises and turns with scroll, tilts toward the pointer ---------- */
  var tile = $(".pouch-tile"), pouch = $(".pouch"), tilt = { x: 0, y: 0, tx: 0, ty: 0 };
  if (tile && !still) {
    tile.addEventListener("pointermove", function (e) {
      var r = tile.getBoundingClientRect();
      tilt.tx = ((e.clientY - r.top) / r.height - 0.5) * -14;
      tilt.ty = ((e.clientX - r.left) / r.width - 0.5) * 18;
    });
    tile.addEventListener("pointerleave", function () { tilt.tx = tilt.ty = 0; });
  }
  function drawPouch() {
    var r = tile.getBoundingClientRect(), H = innerHeight;
    if (r.bottom < -50 || r.top > H + 50) return;
    var t = cl((H - r.top) / (H + r.height));
    tilt.x += (tilt.tx - tilt.x) * 0.08; tilt.y += (tilt.ty - tilt.y) * 0.08;
    pouch.style.transform = "translateY(" + lerp(90, -50, t) + "px) rotateX(" + tilt.x + "deg) rotateY(" + tilt.y + "deg) rotate(" + lerp(-12, 5, io(t)) + "deg) scale(" + lerp(0.86, 1.04, out(t)) + ")";
  }

  /* ---------- 4. sideways scene ---------- */
  var side = $(".side-scene"), sideStage = $(".side-stage"), trackX = $(".track-x"), panels = $$(".panel-p"), sq = 0;
  function drawSide() {
    var r = side.getBoundingClientRect(), run = side.offsetHeight - sideStage.offsetHeight;
    if (r.bottom < 0 || r.top > innerHeight) return;
    var q = run > 0 ? cl(-r.top / run) : 0;
    sq += (q - sq) * 0.12; if (Math.abs(q - sq) < 0.0005) sq = q;
    var dist = trackX.scrollWidth - innerWidth;
    trackX.style.transform = "translateX(" + (-dist * sq) + "px)";
    panels.forEach(function (p) {
      var pr = p.getBoundingClientRect(), pw = pr.width, extra = pw * 0.18;
      var k = Math.max(-1, Math.min(1, (pr.left + pw / 2 - innerWidth / 2) / innerWidth));
      p.firstElementChild.style.transform = "translateX(" + (-extra / 2 - k * extra / 2) + "px)";
    });
  }

  /* ---------- footer under the page ---------- */
  var foot = $(".foot"), footLogo = $(".foot-logo"), main = $("main");
  function sizeFoot() { if (!still) document.body.style.paddingBottom = foot.offsetHeight + "px"; }
  function drawFoot() {
    var vis = innerHeight - main.getBoundingClientRect().bottom;
    if (vis <= 0) return;
    var k = cl(vis / foot.offsetHeight);
    footLogo.style.transform = "translateY(" + (1 - out(k)) * 60 + "%)";
  }

  /* ---------- the loop ---------- */
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(64, now - last) / 1000; last = now;
    var y = scrollY, dy = y - lastY; lastY = y;
    if (dy) dir = dy > 0 ? 1 : -1;
    vel += (Math.abs(dy) / Math.max(dt, 0.001) - vel) * 0.1;
    // header
    if (!$(".drawer.open")) bar.classList.toggle("away", dy > 2 && y > 240 ? true : dy < -2 || y < 240 ? false : bar.classList.contains("away"));
    // scene
    var p = sceneProgress(); sp += (p - sp) * 0.14; if (Math.abs(p - sp) < 0.0004) sp = p;
    if (scene.getBoundingClientRect().bottom > 0) drawScene(sp);
    drawPouch(); drawSide(); drawFoot();
    // tickers
    bands.forEach(function (b) {
      var speed = b.fly ? (60 + Math.min(vel, 4000) * 0.35) * dir : 36;
      b.x -= speed * dt; b.x %= b.gw; if (b.x > 0) b.x -= b.gw;
      var sk = 0;
      if (b.fly) { b.skew += (Math.max(-10, Math.min(10, -vel * 0.006 * dir)) - b.skew) * 0.1; sk = b.skew; }
      b.track.style.transform = "translateX(" + b.x + "px)" + (sk ? " skewX(" + sk + "deg)" : "");
    });
    requestAnimationFrame(frame);
  }
  function resize() { measure(); fillBands(); sizeFoot(); placeKnob(); }
  if (!still) {
    addEventListener("resize", resize);
    measure(); sizeFoot();
    requestAnimationFrame(frame);
  }

  /* ---------- headings rise in ---------- */
  var rv = $$(".rv, .panel-t");
  rv.forEach(function (el) { el.classList.add("rv"); });
  if ("IntersectionObserver" in window && !still) {
    var ob = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); ob.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -12% 0px" });
    rv.forEach(function (el) { ob.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  /* ---------- pack picker: sliding knob, price rolls ---------- */
  var segEl = $(".seg"), knob = document.createElement("span");
  knob.className = "knob"; segEl.appendChild(knob);
  function placeKnob() {
    var on = $("input:checked", segEl).parentNode;
    knob.style.width = on.offsetWidth + "px";
    knob.style.transform = "translateX(" + (on.offsetLeft - 4) + "px)";
  }
  placeKnob();
  var priceBox = $(".roll"), note = document.getElementById("price-note");
  $$("input", segEl).forEach(function (r) {
    r.addEventListener("change", function () {
      placeKnob();
      note.textContent = r.dataset.note;
      var old = priceBox.lastElementChild, nb = document.createElement("b");
      nb.textContent = r.dataset.price; nb.id = "price"; old.removeAttribute("id");
      if (still || !old.animate) { old.replaceWith(nb); return; }
      var up = r.dataset.price.length >= old.textContent.length ? 1 : -1;
      priceBox.appendChild(nb);
      var o = { duration: 520, easing: "cubic-bezier(.83,0,.17,1)", fill: "forwards" };
      old.animate([{ transform: "none" }, { transform: "translateY(" + -100 * up + "%)" }], o);
      nb.animate([{ transform: "translateY(" + 100 * up + "%)" }, { transform: "none" }], o).finished.then(function () {
        old.remove();
      });
    });
  });

  /* ---------- questions open smoothly ---------- */
  $$(".qs details").forEach(function (d) {
    var sum = $("summary", d), a = $(".a", d), busy = null;
    sum.addEventListener("click", function (e) {
      if (still || !a.animate) return;
      e.preventDefault();
      if (busy) busy.cancel();
      var o = { duration: 480, easing: "cubic-bezier(.83,0,.17,1)" };
      if (!d.open) {
        d.open = true;
        busy = a.animate([{ height: "0px", opacity: 0 }, { height: a.scrollHeight + "px", opacity: 1 }], o);
        busy.onfinish = function () { busy = null; };
      } else {
        busy = a.animate([{ height: a.offsetHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], o);
        busy.onfinish = function () { d.open = false; busy = null; };
      }
    });
  });

  /* ---------- Join links: glide to the form, cursor in the field ---------- */
  $$(".to-join").forEach(function (a) {
    a.addEventListener("click", function () {
      var inp = $("#join input[type=email]");
      setTimeout(function () { if (inp && !inp.disabled) inp.focus({ preventScroll: true }); }, 900);
    });
  });

  /* ---------- sign-up (posts to /api/subscribe, same as the waitlist) ---------- */
  $$("form.join").forEach(function (f) {
    var noteEl = $(".note", f), btn = $("button", f), field = $(".field", f);
    var row = $(".done-row", f), sqEl = $(".sq", row), tick = $("path", row), thanks = $("b", row);
    var E = "cubic-bezier(.65,0,.35,1)", OUT = "cubic-bezier(.2,.7,.2,1)", base = null;
    function anim(el, kf, o) {
      if (still || !el.animate) { var l = kf[kf.length - 1]; for (var k in l) el.style[k] = l[k]; return; }
      o.fill = "both"; el.animate(kf, o);
    }
    function say(text) {
      if (base === null) base = noteEl.textContent;
      if (noteEl.textContent === text) return;
      if (still || !noteEl.animate) { noteEl.textContent = text; return; }
      noteEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" }).finished.then(function () {
        noteEl.textContent = text;
        noteEl.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: OUT, fill: "forwards" });
      });
    }
    function done() {
      var fr = field.getBoundingClientRect(), br = btn.getBoundingClientRect(), h = br.height;
      var from = "translate(" + (br.left - fr.left) + "px," + (br.top - fr.top) + "px)";
      thanks.textContent = T("form.ok");
      sqEl.style.cssText = "left:0;top:0;width:" + br.width + "px;height:" + h + "px;transform:" + from;
      thanks.style.left = (h + 16) + "px"; thanks.style.height = h + "px";
      f.classList.add("done");
      anim(f.email, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: "ease-out" });
      anim(btn, [{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: 20 });
      anim(sqEl, [{ width: br.width + "px", transform: from }, { width: h + "px", transform: "translate(0px,0px)" }], { duration: 520, delay: 100, easing: E });
      if (fr.height > h + 4) anim(field, [{ height: fr.height + "px" }, { height: h + "px" }], { duration: 520, delay: 100, easing: E });
      anim(tick, [{ strokeDashoffset: 24 }, { strokeDashoffset: 0 }], { duration: 300, delay: 560, easing: OUT });
      anim(thanks, [{ opacity: 0, transform: "translateX(-8px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: 620, easing: OUT });
      f.email.disabled = true; btn.disabled = true; btn.tabIndex = -1;
      var live = document.createElement("p"); live.className = "sr"; live.setAttribute("role", "status"); f.appendChild(live);
      setTimeout(function () { live.textContent = T("form.ok"); }, 50);
    }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (f.classList.contains("done") || btn.classList.contains("busy")) return;
      var email = f.email.value.trim();
      f.classList.remove("err");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { f.classList.add("err"); say(T("form.bad")); f.email.focus(); return; }
      var data = new FormData(f); data.set("email", email); data.set("lang", root.lang); data.set("page", "home");
      btn.classList.add("busy");
      fetch("/api/subscribe", { method: "POST", body: data })
        .then(function (r) { if (r.status === 429) throw "many"; if (r.status === 400) throw "bad"; if (!r.ok) throw 0; btn.classList.remove("busy"); done(); })
        .catch(function (k) { btn.classList.remove("busy"); f.classList.add("err"); say(T(k === "many" ? "form.many" : k === "bad" ? "form.bad" : "form.err")); });
    });
    f.email.addEventListener("input", function () { if (f.classList.contains("err")) { f.classList.remove("err"); if (base !== null) say(base); } });
  });

  /* ---------- language switch: rebuild what JS wrote ---------- */
  new MutationObserver(function () {
    setTimeout(function () {
      fillBands(); placeKnob(); if (!still) measure();
      $$("form.join.done .done-row b").forEach(function (b) { b.textContent = T("form.ok"); });
    }, 30);
  }).observe(root, { attributes: true, attributeFilter: ["lang"] });
})();
