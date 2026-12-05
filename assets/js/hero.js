/* Hero: the pouch turns, shrinks into place and the squares spill out, driven by scroll. */
(function () {
  "use strict";
  var hero = document.querySelector(".hero");
  var canvas = document.getElementById("hero-gl");
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fallback() { root.classList.add("no-gl"); }
  if (!hero || !canvas || !window.THREE || !window.BGPouch) return fallback();
  if (reduce) root.classList.add("reduced");

  var w;
  try { w = BGPouch.createWorld(canvas); } catch (e) { return fallback(); }
  if (!w.renderer.getContext()) return fallback();
  root.classList.add("gl");

  var cam = w.camera, D = 6.5;
  cam.position.set(0, 0, D); cam.lookAt(0, 0, 0);

  var pouch = w.makePouch();
  var CUBES = [
    // end place around the pouch: x, y in pouch heights, z depth, size, spin seed
    [-0.46, 0.30, 0.35, 1.15, 1.1], [0.50, 0.36, 0.15, 1.0, 2.3], [-0.52, -0.16, 0.55, 1.25, 0.7],
    [0.54, -0.10, 0.45, 1.1, 2.9], [-0.30, -0.50, 0.9, 1.2, 1.7], [0.34, -0.48, 0.8, 1.05, 0.4],
    [-0.16, 0.56, -0.5, 0.9, 2.1], [0.22, 0.58, -0.4, 0.95, 1.3], [-0.58, 0.08, -0.7, 0.85, 0.9],
    [0.62, 0.16, -0.6, 0.9, 2.6]
  ];
  var cubes = CUBES.map(function (c, i) { var m = w.makeCube(i); m.visible = false; return m; });

  var copy = hero.querySelector(".hero-copy"), cue = hero.querySelector(".hero-cue"), glow = hero.querySelector(".hero-glow");
  var target = reduce ? 1 : 0, cur = target, W = 0, H = 0, dirty = true;

  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(p, a, b) { var t = cl((p - a) / (b - a)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerp(a, b, k) { return a + (b - a) * k; }

  function measure() {
    var r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    w.size(W, H); dirty = true;
  }
  var grid = hero.querySelector(".hero-grid"), shift = 0;
  function progress() {
    var r = hero.getBoundingClientRect();
    // before the stage reaches the top, centre everything in the part that is on screen
    shift = r.top > 0 ? -r.top / 2 : 0;
    if (reduce) return 1;
    var run = r.height - window.innerHeight;
    return run > 0 ? cl(-r.top / run) : 1;
  }

  function layout(p) {
    var v = w.viewAt(D), wide = W / H >= 0.95;
    // start: big and centred, turned to the left
    var h0 = 2 * v.h * (wide ? 0.62 : 0.5);
    // end: right side on desktop, top half on phones
    var h1 = wide ? Math.min(2 * v.h * 0.66, v.w * 0.92 / 1.12) : 2 * v.h * (H < 700 ? 0.34 : 0.42);
    var x1 = wide ? v.w * 0.48 : 0, y1 = wide ? 0 : v.h * (H < 700 ? 0.5 : 0.42);

    var k = seg(p, 0.0, 0.78);
    var hh = lerp(h0, h1, k), s = hh / w.POUCH_H;
    pouch.scale.setScalar(s);
    pouch.position.set(lerp(0, x1, k), lerp(wide ? 0 : v.h * 0.05, y1, k) , 0);
    // one smooth half turn of the front: left, past the camera, settling slightly right
    var a = seg(p, 0.0, 0.45), b = seg(p, 0.38, 0.82);
    pouch.rotation.set(lerp(0.06, 0.02, k), -0.62 + a * 1.45 - b * 0.55, lerp(0.10, -0.05, k));

    // squares fly out of the top of the pouch
    var topY = pouch.position.y + hh * 0.42;
    cubes.forEach(function (m, i) {
      var c = CUBES[i];
      if (!wide && (c[1] < -0.2 || i >= 8)) { m.visible = false; return; }
      var t = seg(p, 0.12 + i * 0.03, 0.55 + i * 0.022);
      m.visible = t > 0.001;
      var ex = pouch.position.x + c[0] * hh * (wide ? 0.9 : 1.15), ey = pouch.position.y + c[1] * hh, ez = c[2];
      var sx = pouch.position.x, sy = topY, sz = 0;
      m.position.set(lerp(sx, ex, t), lerp(sy, ey, t) + Math.sin(Math.PI * t) * hh * 0.16, lerp(sz, ez, t));
      m.scale.setScalar(s * c[3] * 0.62 * Math.min(1, t * 2.2));
      m.rotation.set(c[4] + t * 3.2, c[4] * 1.7 + t * 2.4, c[4] * 0.6 + t * 1.1);
    });

    // page layers
    cue.style.opacity = String(1 - cl(p * 8));
    glow.style.opacity = String(0.6 + 0.4 * seg(p, 0.3, 0.8));
    glow.style.left = (W / 2 + pouch.position.x / v.w * W / 2) + "px";
    glow.style.top = (H / 2 - pouch.position.y / v.h * H / 2 + shift) + "px";
    canvas.style.transform = "translateY(" + shift + "px)";
    grid.style.transform = "translateY(" + shift + "px)";
    cue.style.transform = "translate(-50%," + (shift * 2) + "px)";
    glow.style.right = "auto";
    glow.style.transform = "translate(-50%,-50%)";
    var ck = seg(p, 0.35, 0.72);
    copy.style.opacity = String(ck);
    copy.style.transform = "translateY(" + ((1 - ck) * 40) + "px)";
    copy.style.visibility = ck < 0.02 ? "hidden" : "visible";
  }

  function frame() {
    var sh = shift; target = progress();
    if (sh !== shift) dirty = true;
    var d = target - cur;
    if (Math.abs(d) > 0.0005) { cur += d * 0.22; dirty = true; } else if (cur !== target) { cur = target; dirty = true; }
    if (dirty) { layout(cur); w.render(); dirty = false; }
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", measure);
  measure();
  layout(cur);
  w.ready(function () { dirty = true; root.classList.add("gl-ready"); });
  requestAnimationFrame(frame);
})();
