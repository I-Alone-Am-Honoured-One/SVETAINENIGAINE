// Shared: number badge, replay / prev / next, tap to skip, end card after data-len ms.
(function () {
  var b = document.body, n = +b.dataset.n, len = +b.dataset.len || 4200;
  var ui = document.createElement('div'); ui.className = 'ui';
  ui.innerHTML = '<span class="num">' + n + '</span><div class="btns">' +
    (n > 1 ? '<a href="' + (n - 1) + '.html">‹</a>' : '') +
    '<button type="button" class="rp">Replay</button>' +
    '<a href="./">All</a>' + (n < 10 ? '<a href="' + (n + 1) + '.html">Next ›</a>' : '') + '</div>';
  b.appendChild(ui);
  var end = document.createElement('div'); end.className = 'end';
  end.innerHTML = '<img src="../../assets/img/logo.webp" alt="Bites &amp; Gains"><p>Small squares.<br><span>Big protein.</span></p><small>Raspberry milkshake protein gummies</small><a href="../">Join the waitlist</a>';
  b.appendChild(end);
  function done() { b.classList.add('done'); }
  var t;
  // start only once fonts and photos are ready, so nothing pops in late
  var imgs = [].slice.call(document.querySelectorAll('.stage img')).map(function (i) {
    return i.complete ? 0 : new Promise(function (r) { i.onload = i.onerror = r; });
  });
  Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0].concat(imgs)), new Promise(function (r) { setTimeout(r, 2500); })])
    .then(function () { b.classList.add('go'); if (window.intro) window.intro(); t = setTimeout(done, len); });
  document.querySelector('.stage').addEventListener('click', function () { clearTimeout(t); done(); });
  ui.querySelector('.rp').addEventListener('click', function () { location.reload(); });
})();
