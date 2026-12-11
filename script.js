// Bernal's Lawn Care — site interactions
(function () {
  "use strict";

  var PHONE = "+12149149216";

  /* ---------- footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- sticky header shadow ---------- */
  var header = document.getElementById("siteHeader");
  function onScroll() {
    if (header) header.classList.toggle("is-stuck", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile nav ---------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("primaryNav");
  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 940) closeNav();
    });
  }

  /* ---------- quote form ---------- */
  var form = document.getElementById("quoteForm");
  var success = document.getElementById("formSuccess");
  var successName = document.getElementById("successName");
  var successSend = document.getElementById("successSend");
  var preview = document.getElementById("smsPreview");
  var resetBtn = document.getElementById("successReset");
  var errorBox = document.getElementById("formError");
  var phoneInput = document.getElementById("qPhone");

  if (!form) return;

  function digits(value) {
    return (value || "").replace(/\D/g, "");
  }

  function formatPhone(value) {
    var d = digits(value).slice(0, 10);
    if (d.length < 4) return d;
    if (d.length < 7) return "(" + d.slice(0, 3) + ") " + d.slice(3);
    return "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
  }

  if (phoneInput) {
    phoneInput.addEventListener("input", function () {
      var start = phoneInput.selectionStart;
      var before = phoneInput.value.length;
      phoneInput.value = formatPhone(phoneInput.value);
      if (start !== null) {
        var after = phoneInput.value.length;
        phoneInput.setSelectionRange(start + (after - before), start + (after - before));
      }
    });
  }

  function selectedYard() {
    var checked = form.querySelector('input[name="yard"]:checked');
    return checked ? checked.value : "";
  }

  function buildMessage(data) {
    return [
      "Hi Bernal's Lawn Care, I'd like a free lawn quote.",
      "",
      "Name: " + data.name,
      "Phone: " + data.phone,
      "Neighborhood / ZIP: " + data.area,
      "Yard size: " + data.yard,
      "Service needed: " + data.service,
      "",
      "Please text me a price and the next open day. Thank you!"
    ].join("\n");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    var name = form.elements.name.value.trim();
    var phone = digits(form.elements.phone.value);
    var area = form.elements.area.value.trim();
    var yard = selectedYard();
    var service = form.elements.service.value;

    var valid = name.length > 1 && phone.length === 10 && area.length > 1 && yard && service;

    if (!valid) {
      if (errorBox) errorBox.hidden = false;
      var firstBad = form.querySelector(":invalid");
      if (firstBad && firstBad.focus) firstBad.focus();
      return;
    }

    if (errorBox) errorBox.hidden = true;

    var message = buildMessage({
      name: name,
      phone: formatPhone(phone),
      area: area,
      yard: yard,
      service: service
    });

    var smsHref = "sms:" + PHONE + "?&body=" + encodeURIComponent(message);

    if (successSend) successSend.href = smsHref;
    if (preview) preview.textContent = message;
    if (successName) successName.textContent = name.split(" ")[0];

    form.hidden = true;
    if (success) {
      success.hidden = false;
      success.focus();
    }

    // On a phone, hand the message straight to the messaging app.
    // On a desktop, keep the ready-to-send link in the confirmation panel.
    if (window.matchMedia("(max-width: 820px)").matches) {
      window.location.href = smsHref;
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      if (success) success.hidden = true;
      form.hidden = false;
      var first = document.getElementById("qName");
      if (first) first.focus();
    });
  }
})();
