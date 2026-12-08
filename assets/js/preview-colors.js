// PREVIEW ONLY: swatches to try near-black hero colours. Not for the live site.
(function () {
  var hero = document.querySelector(".hero");
  if (!hero) return;
  var shades = [
    ["cherry", "#1a0509", "Black cherry"],
    ["ink", "#2b0710", "Brand ink"],
    ["plum", "#170b14", "Plum black"],
    ["espresso", "#15100f", "Espresso"],
    ["black", "#0c0a0b", "Black"]
  ];
  var bar = document.createElement("div");
  bar.setAttribute("style", "position:fixed;left:12px;bottom:84px;z-index:60;display:flex;align-items:center;gap:8px;padding:8px 12px 8px 8px;border-radius:999px;background:rgba(255,255,255,.92);box-shadow:0 8px 30px rgba(0,0,0,.25);font:600 13px/1 Barlow,sans-serif;color:#2b0710");
  var label = document.createElement("span");
  function set(i) {
    hero.style.setProperty("--hero-bg", shades[i][1]);
    label.textContent = shades[i][2] + " " + shades[i][1];
    [].forEach.call(bar.querySelectorAll("button"), function (b, j) { b.style.boxShadow = j === i ? "0 0 0 2px #fff, 0 0 0 4px #2b0710" : "inset 0 0 0 1px rgba(255,255,255,.25)"; });
    history.replaceState(null, "", "?c=" + shades[i][0]);
  }
  shades.forEach(function (s, i) {
    var b = document.createElement("button");
    b.type = "button"; b.title = s[2]; b.setAttribute("aria-label", s[2]);
    b.setAttribute("style", "width:28px;height:28px;border-radius:50%;border:0;cursor:pointer;background:" + s[1]);
    b.addEventListener("click", function () { set(i); });
    bar.appendChild(b);
  });
  bar.appendChild(label);
  document.body.appendChild(bar);
  var want = new URLSearchParams(location.search).get("c"), start = 0;
  shades.forEach(function (s, i) { if (s[0] === want) start = i; });
  set(start);
})();
