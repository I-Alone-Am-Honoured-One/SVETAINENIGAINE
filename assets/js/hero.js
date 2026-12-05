/* Hero: the pouch starts big in the middle, then settles to the side as you scroll and the text comes in. */
(function () {
  "use strict";
  var hero = document.querySelector(".hero"), stage = hero && hero.querySelector(".hero-stage");
  var pouch = hero && hero.querySelector(".hero-pouch"), copy = hero && hero.querySelector(".hero-copy");
  if (!pouch) return;
  document.documentElement.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cur = reduce ? 1 : 0, W = 0, H = 0, wide = true, last = -1;

  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(t) { t = cl(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function seg(p, a, b) { return ease((p - a) / (b - a)); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  function measure() { W = stage.clientWidth; H = stage.clientHeight; wide = W > 760 && W / H > 0.95; last = -1; }
  function progress() {
    if (reduce) return 1;
    var r = hero.getBoundingClientRect(), top = parseFloat(getComputedStyle(stage).top) || 0;
    var run = hero.offsetHeight - stage.offsetHeight;
    return run > 0 ? cl((top - r.top) / run) : 1;
  }
  function layout(p) {
    var k = seg(p, 0, 0.85), s0, s1, x0, y0, x1, y1;
    if (wide) {
      s0 = H * 0.98; x0 = W / 2; y0 = H / 2;
      s1 = Math.min(H * 0.92, W * 0.5); x1 = W - Math.max(40, (W - 1360) / 2) - s1 * 0.42; y1 = H / 2;
    } else {
      s0 = Math.min(W * 1.15, H * 0.78); x0 = W / 2; y0 = H * 0.46;
      s1 = Math.min(W * 0.9, H * 0.5); x1 = W / 2; y1 = H * 0.27;
    }
    var s = lerp(s0, s1, k);
    pouch.style.width = s + "px";
    pouch.style.transform = "translate(" + (lerp(x0, x1, k) - s / 2) + "px," + (lerp(y0, y1, k) - s / 2) + "px) rotate(" + lerp(-7, 0, k) + "deg)";
    var c = seg(p, 0.3, 0.8);
    copy.style.opacity = c;
    copy.style.transform = "translateY(" + (1 - c) * 30 + "px)";
    copy.style.visibility = c < 0.01 ? "hidden" : "visible";
  }
  function frame() {
    var t = progress();
    cur += (t - cur) * 0.18;
    if (Math.abs(t - cur) < 0.0005) cur = t;
    if (cur !== last) { layout(cur); last = cur; }
    requestAnimationFrame(frame);
  }
  window.addEventListener("resize", measure);
  measure(); layout(cur); requestAnimationFrame(frame);
})();
