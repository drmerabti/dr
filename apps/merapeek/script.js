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
      var size = parseFloat(getComputedStyle(el).fontSize), least = el.tagName === "H2" ? 19 : 6;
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

  /* ---- phones: name, headline and button come before the moving picture ---- */
  var hero = document.querySelector(".hero"), demo = hero && hero.querySelector(".demo"), dl = info && info.querySelector(".dl");
  if (demo && dl) {
    var narrow = window.matchMedia("(max-width: 640px)"), desc = dl.parentNode;
    var place = function () {
      if (narrow.matches) {
        desc.insertBefore(dl, desc.querySelector("p"));
        desc.insertBefore(demo, dl.nextSibling);
      } else {
        desc.appendChild(dl);
        hero.insertBefore(demo, hero.firstChild);
      }
    };
    place();
    narrow.addEventListener("change", place);
  }

  /* ---- the steps: a chain that stands on the side once a step is opened ---- */
  var steps = document.getElementById("steps");
  if (!steps) return;
  var buttons = steps.querySelectorAll(".st"), panels = steps.querySelectorAll(".panel");
  steps.classList.add("js");

  // The band: one shape that swells around every circle and narrows between neighbours.
  var chain = steps.querySelector(".chain"), path = chain.querySelector(".band path"), grad = chain.querySelector(".band linearGradient");
  function draw() {
    var base = chain.getBoundingClientRect();
    var c = Array.prototype.map.call(chain.querySelectorAll(".dot"), function (d) {
      var r = d.getBoundingClientRect();
      return { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top, r: r.width / 2 };
    });
    var flat = Math.abs(c[1].x - c[0].x) > Math.abs(c[1].y - c[0].y);
    // u runs along the chain, v across it
    var p = c.map(function (k) { return { u: flat ? k.x : k.y, v: flat ? k.y : k.x, r: k.r }; })
      .sort(function (a, b) { return a.u - b.u; });
    var at = function (u, v) { return flat ? u.toFixed(1) + " " + v.toFixed(1) : v.toFixed(1) + " " + u.toFixed(1); };
    var A = 48 * Math.PI / 180, cos = Math.cos(A), sin = Math.sin(A), turn = flat ? 1 : 0;
    var arc = function (R, u, v) { return "A" + R + " " + R + " 0 0 " + turn + " " + at(u, v); };
    function side(list, s, dir) {           // s: -1 one edge, 1 the other; dir: direction along u
      var out = "";
      list.forEach(function (k, i) {
        var R = k.r, v = k.v + s * R * sin, n = list[i + 1];
        out += arc(R, k.u + dir * R * cos, v);
        if (!n) return;
        var neck = k.v + s * R * .34, a = k.u + dir * R * cos, b = n.u - dir * n.r * cos, mid = (a + b) / 2,
          pull = (b - a) * .3, inward = v - s * Math.abs(pull) * (cos / sin);
        out += "C" + at(a + pull, inward) + " " + at(mid - (b - a) * .18, neck) + " " + at(mid, neck) +
          "C" + at(mid + (b - a) * .18, neck) + " " + at(b - pull, inward) + " " + at(b, v);
      });
      return out;
    }
    var first = p[0], last = p[p.length - 1];
    path.setAttribute("d", "M" + at(first.u - first.r * cos, first.v - first.r * sin) + side(p, -1, 1) +
      arc(last.r, last.u + last.r * cos, last.v + last.r * sin) +
      side(p.slice().reverse(), 1, -1) +
      arc(first.r, first.u - first.r * cos, first.v - first.r * sin) + "Z");
    grad.setAttribute("x2", flat ? "0" : "1");
    grad.setAttribute("y2", flat ? "1" : "0");
  }
  if ("ResizeObserver" in window) new ResizeObserver(draw).observe(chain);
  window.addEventListener("resize", draw);
  draw();

  function open(i) {
    steps.classList.toggle("open", i !== null);
    Array.prototype.forEach.call(buttons, function (b, j) {
      if (j === i) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      panels[j].classList.toggle("on", j === i);
    });
    draw();
  }
  function go(i) {
    open(i);
    var smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    steps.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }
  /* ---- it plays by itself: chain, step 1, 2 ... 5, chain again; the first click hands it to the visitor ---- */
  var auto = null, at = -1;
  function tick() {
    auto = setTimeout(tick, 3000);
    var r = steps.querySelector(".steps-body").getBoundingClientRect();
    if (document.hidden || r.top > window.innerHeight * 0.8 || r.bottom < 80) return;   // never move the page under a reader elsewhere
    at = at + 1 < panels.length ? at + 1 : -1;
    open(at < 0 ? null : at);
  }
  function stopAuto() { clearTimeout(auto); }
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) auto = setTimeout(tick, 3000);
  steps.addEventListener("click", stopAuto, true);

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
