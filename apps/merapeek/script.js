// MeraPeek page: language menu, picture zoom, Store badge fallback.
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

  /* ---- picture zoom ---- */
  var box = $("lightbox"), big = $("lbImg");
  function closeBox() { if (box.open) box.close(); }
  document.querySelectorAll(".shot-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var img = b.querySelector("img");
      big.src = b.dataset.full;
      big.alt = img ? img.alt : "";
      if (typeof box.showModal === "function") box.showModal();
      else window.open(b.dataset.full, "_blank", "noopener");
    });
  });
  $("lbClose").addEventListener("click", closeBox);
  box.addEventListener("click", function (e) { if (e.target === box || e.target === big) closeBox(); });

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
})();
