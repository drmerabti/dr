// MeraPeek page: language menu, Store badge fallback, the steps chain.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };

  /* ---- language menu (globe) ---- */
  var btn = $("uiLangBtn"), menu = $("uiLangMenu");
  function setOpen(open) {
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  btn.addEventListener("click", function (e) { e.stopPropagation(); setOpen(menu.hidden); });
  document.addEventListener("click", function (e) { if (!menu.hidden && !menu.contains(e.target)) setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setOpen(false); btn.focus(); } });
  // the visitor's own choice wins over the browser language on the next visit
  menu.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-lang]");
    if (a) { try { localStorage.setItem("apps_ui", a.dataset.lang); } catch (err) {} }
  });

  /* ---- Microsoft Store badge: local badge → English badge → text button ---- */
  document.querySelectorAll(".ms-badge img").forEach(function (img) {
    function failed() {
      if (img.dataset.en && img.src !== img.dataset.en) { img.src = img.dataset.en; return; }
      var a = img.closest(".ms-badge");
      if (!a) return;
      a.classList.add("badge-text");
      a.textContent = "Microsoft Store";
      a.setAttribute("aria-label", a.dataset.fallback || "Microsoft Store");
    }
    img.addEventListener("error", failed);
    // it may have failed before this script ran (marked by the onerror attribute)
    if (img.getAttribute("data-failed")) failed();
  });

  /* ---- headline and chips: one line each, shrunk when a language is longer (phones wrap instead) ---- */
  var info = document.querySelector(".info");
  function fit() {
    [info.querySelector("h2"), info.querySelector(".feat")].forEach(function (el) {
      el.style.fontSize = "";
      if (window.matchMedia("(max-width: 640px)").matches) return;
      var size = parseFloat(getComputedStyle(el).fontSize), least = el.tagName === "H2" ? 19 : 8;
      el.style.whiteSpace = el.style.flexWrap = "";
      while (el.scrollWidth > el.clientWidth && size > least) { size -= 0.5; el.style.fontSize = size + "px"; }
      // still too long for one line (some languages): wrap at a readable size
      if (el.scrollWidth > el.clientWidth) {
        el.style.fontSize = (el.tagName === "H2" ? 21 : 12) + "px";
        if (el.tagName === "H2") el.style.whiteSpace = "normal"; else el.style.flexWrap = "wrap";
      }
    });
  }
  if (info) {
    fit();
    if (document.fonts) document.fonts.ready.then(fit);
    window.addEventListener("resize", fit);
  }

  /* ---- the steps: a chain that stands on the side once a step is opened ---- */
  var steps = document.getElementById("steps");
  if (!steps) return;
  var buttons = steps.querySelectorAll(".st"), panels = steps.querySelectorAll(".panel");
  steps.classList.add("js");

  function open(i) {
    steps.classList.toggle("open", i !== null);
    Array.prototype.forEach.call(buttons, function (b, j) {
      if (j === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      panels[j].classList.toggle("on", j === i);
    });
  }
  function go(i) {
    open(i);
    var smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    steps.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }
  steps.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.classList.contains("st")) go(+b.dataset.i);
    else if (b.dataset.go !== undefined) {
      var n = +b.dataset.go;
      go(n);
      panels[n].querySelector(".tools button").focus({ preventScroll: true });
    } else {
      open(null);
      buttons[0].focus({ preventScroll: true });
      steps.scrollIntoView({ block: "start" });
    }
  });
})();
