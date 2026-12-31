// MeraPeek page: language menu, Store badge fallback.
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

  /* ---- the steps: the picture and the highlight follow the step being read ---- */
  var tour = document.querySelector(".tour");
  if (tour) {
    var stage = tour.querySelector(".tour-stage"), slides = stage.querySelectorAll(".slide"),
      steps = tour.querySelectorAll(".step"), cards = tour.querySelectorAll(".step-card"), current = 0;
    function follow() {
      // the reading line: mid-screen, or just under the picture on phones
      var phone = window.matchMedia("(max-width: 759px)").matches;
      var line = phone ? stage.offsetHeight + 60 : window.innerHeight / 2;
      var best = 0, dist = Infinity;
      for (var i = 0; i < steps.length; i++) {
        var r = cards[i].getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - line);
        if (d < dist) { dist = d; best = i; }
      }
      if (best === current) return;
      steps[current].classList.remove("on"); slides[current].classList.remove("on");
      current = best;
      steps[current].classList.add("on"); slides[current].classList.add("on");
    }
    // five boxes to measure: cheap enough to run on every scroll event
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", follow);
    follow();
  }
})();
