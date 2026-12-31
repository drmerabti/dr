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

  /* ---- the road through the steps: it starts narrow and straight-ish, and widens and swings more ---- */
  var list = document.querySelector(".step-list");
  if (list) {
    var NS = "http://www.w3.org/2000/svg", road = document.createElementNS(NS, "svg");
    road.setAttribute("class", "road");
    road.setAttribute("aria-hidden", "true");
    list.insertBefore(road, list.firstChild);

    // a bend from p to q leaving and arriving vertically
    function bend(out, p, q) {
      var mid = (p.y + q.y) / 2;
      for (var i = 1; i <= 40; i++) {
        var t = i / 40, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
        out.push({ x: (a + b) * p.x + (c + d) * q.x, y: a * p.y + (b + c) * mid + d * q.y });
      }
    }
    function add(tag, attrs) {
      var el = document.createElementNS(NS, tag);
      for (var k in attrs) el.setAttribute(k, attrs[k]);
      road.appendChild(el);
    }
    function draw() {
      var box = list.getBoundingClientRect(), W = box.width, H = box.height;
      var phone = window.matchMedia("(max-width: 759px)").matches;
      var steps = [].slice.call(list.querySelectorAll(".step")).map(function (li) {
        var n = li.querySelector(".step-num").getBoundingClientRect(), r = li.getBoundingClientRect();
        return { x: n.left + n.width / 2 - box.left, y: n.top + n.height / 2 - box.top, bottom: r.bottom - box.top };
      });
      if (!steps.length || !W) return;
      var lane = steps[0].x, pts = [{ x: phone ? lane : W / 2, y: 0 }], at = pts[0];
      function go(q) { bend(pts, at, q); at = q; }
      go(steps[0]);
      for (var i = 0; i < steps.length; i++) {
        var s = steps[i], next = steps[i + 1];
        if (!phone) {
          // swell away from the step's own picture, then sweep across in the gap below it
          var away = s.x > W / 2 ? 1 : -1;
          var low = { x: s.x, y: Math.max(s.bottom - 10, s.y + 60) };
          go({ x: s.x + away * (8 + 8 * i), y: (s.y + low.y) / 2 });
          go(low);
          if (next) go(next);
        } else if (next) {
          // extra waves between the numbers, inside the lane
          var side = next.x > s.x ? -1 : 1, amp = Math.min(11 + 3 * i, 20), c = (s.x + next.x) / 2, gap = next.y - s.y;
          go({ x: c + side * amp, y: s.y + gap / 3 });
          go({ x: c - side * amp, y: s.y + gap * 2 / 3 });
          go(next);
        }
      }
      go({ x: phone ? lane : W / 2, y: H });

      var thin = phone ? 7 : 8, wide = phone ? 18 : 36;
      function ribbon(extra) {
        var left = [], right = [];
        pts.forEach(function (p, k) {
          var a = pts[Math.max(k - 1, 0)], b = pts[Math.min(k + 1, pts.length - 1)];
          var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
          var half = (thin + (wide - thin) * Math.min(Math.max(p.y / H, 0), 1) + extra) / 2;
          var nx = -dy / len * half, ny = dx / len * half;
          left.push((p.x + nx).toFixed(1) + " " + (p.y + ny).toFixed(1));
          right.push((p.x - nx).toFixed(1) + " " + (p.y - ny).toFixed(1));
        });
        return "M" + left.concat(right.reverse()).join("L") + "Z";
      }
      road.textContent = "";
      road.setAttribute("viewBox", "0 0 " + W + " " + H);
      add("path", { d: ribbon(phone ? 4 : 8), fill: "#fff" });
      add("path", { d: ribbon(0), fill: "#3F6384" });
      add("path", { d: "M" + pts.map(function (p) { return p.x.toFixed(1) + " " + p.y.toFixed(1); }).join("L"),
        fill: "none", stroke: "#FFD25E", "stroke-width": phone ? 1.4 : 2.6, "stroke-dasharray": phone ? "6 7" : "12 12" });
    }
    draw();
    window.addEventListener("load", draw);
    if (document.fonts) document.fonts.ready.then(draw);
    // redraw when the layout changes (window size, fonts, pictures)
    if (window.ResizeObserver) new ResizeObserver(draw).observe(list);
    else window.addEventListener("resize", draw);
  }
})();
