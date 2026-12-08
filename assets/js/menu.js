// header: see-through at the very top, frosted glass once you scroll (every page)
(function () {
  var head = document.querySelector(".header");
  if (!head) return;
  var queued = false;
  function set() { queued = false; head.classList.toggle("solid", window.scrollY > 8); }
  window.addEventListener("scroll", function () { if (!queued) { queued = true; requestAnimationFrame(set); } }, { passive: true });
  set();
})();
(function () {
  var btn = document.querySelector(".menu-btn"), d = document.getElementById("drawer");
  if (!btn || !d) return;
  function set(open) {
    d.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    d.setAttribute("aria-hidden", !open);
    d.inert = !open;
    document.documentElement.style.overflow = open ? "hidden" : "";
    (open ? d.querySelector(".drawer-x") : btn).focus();
  }
  d.inert = true;
  btn.addEventListener("click", function () { set(true); });
  d.querySelector(".drawer-x").addEventListener("click", function () { set(false); });
  d.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && d.classList.contains("open")) set(false); });
})();
