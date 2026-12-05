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
    r.addEventListener("change", function () { document.documentElement.dataset.flavor = r.value; });
  });
  // pack size updates the price
  var price = document.getElementById("price"), note = document.getElementById("price-note");
  document.querySelectorAll(".pack input").forEach(function (r) {
    r.addEventListener("change", function () { price.textContent = r.dataset.price; note.textContent = r.dataset.note; });
  });
  // launch list form: posts to data-endpoint once one is set (e.g. Formspree or Mailchimp)
  var form = document.querySelector(".join-form"), msg = document.querySelector(".form-msg");
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var url = form.dataset.endpoint;
    if (!url) { msg.textContent = "Sign-up opens soon."; return; }
    fetch(url, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
      .then(function (r) { msg.textContent = r.ok ? "Thanks! You're on the list." : "Something went wrong. Please try again."; if (r.ok) form.reset(); })
      .catch(function () { msg.textContent = "Something went wrong. Please try again."; });
  });
})();
