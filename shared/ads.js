/* Manual AdSense slots (one responsive unit, placed only in calm spots).
   Used as:
     <link rel="stylesheet" href="/shared/ads.css">
     <script src="/shared/ads.js" data-inline="before:.about-tool" data-side="main" defer></script>
   data-inline  where the in-page ads go: "before:<selector>" or "after:<selector>" (see the rules
                below for several ads, fallbacks and @mobile / @desktop). Never next to a tool's buttons.
   data-side    (optional) the element whose content the side ads sit beside. A side ad appears
                only on wide screens, only in empty side margins (checked on every resize), scrolls
                with the page (never fixed or sticky) and never covers the tool.
   data-side-both (optional, with data-side) one side ad in each margin instead of the end one only.
   The AdSense script is loaded once per page (not again if the page already has it).
   On a preview host (not merabti.com) a dashed box shows where each ad will go.
   When an AdSense anchor ad (Auto ads > Anchor) shows at the bottom of a phone screen, html gets
   the class m-anchor-on and --m-anchor-h, so floating buttons move above it (see ads.css). */
(function(){
  'use strict';
  var CLIENT = 'ca-pub-6597793750103940';
  var SLOT = '4802706743';
  var me = document.currentScript;
  var cfgInline = me && me.getAttribute('data-inline');
  var cfgSide = me && me.getAttribute('data-side');
  var host = location.hostname.replace(/^www\./, '');
  var LIVE = host === 'merabti.com';
  var rtl = (document.documentElement.getAttribute('dir') || document.dir || 'rtl') !== 'ltr';
  var LABEL = (document.documentElement.lang || 'ar').indexOf('ar') === 0 ? 'إعلان' : 'Advertisement';

  function loadLib(){
    if (!LIVE) return;
    if (document.querySelector('script[src*="adsbygoogle.js"]')) return;
    var s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CLIENT;
    document.head.appendChild(s);
  }

  /* fill a box with the ad unit (or a dashed placeholder on previews) */
  function fill(box){
    if (box.getAttribute('data-filled')) return;
    box.setAttribute('data-filled', '1');
    if (!LIVE){
      box.classList.add('m-ad-demo');
      box.setAttribute('data-demo', 'مكان إعلان — Ad');
      return;
    }
    loadLib();
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', CLIENT);
    ins.setAttribute('data-ad-slot', SLOT);
    var small = box.closest('[data-ad-small]');          /* a low banner inside such a block */
    if (small){
      ins.style.display = 'inline-block';
      ins.style.width = Math.floor(box.clientWidth) + 'px';
      ins.style.height = '100px';
    } else ins.setAttribute('data-ad-format', 'auto');
    if (!small) ins.setAttribute('data-full-width-responsive', box.classList.contains('m-ad-side') ? 'false' : 'true');
    box.appendChild(ins);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* ignore */ }
  }

  function makeBox(kind){
    var box = document.createElement('div');
    box.className = 'm-ad m-ad-' + kind;
    box.setAttribute('data-label', LABEL);
    box.setAttribute('aria-label', LABEL);
    return box;
  }

  /* fill a box when it comes near the screen (saves loading on long pages) */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if (e.isIntersecting){ io.unobserve(e.target); fill(e.target); } });
  }, { rootMargin: '500px 0px' }) : null;
  function watch(box){ if (io) io.observe(box); else fill(box); }

  /* ---------- in-page ads ----------
     data-inline holds one or more rules separated by "|". A rule is one or more
     "before:<selector>" / "after:<selector>" targets separated by "," (the first one found wins),
     optionally ending with "@mobile" (screens up to 860px) or "@desktop" (wider).
     Rules are checked again when the page changes (e.g. a book preview built after loading),
     so a box follows its target or waits for it. */
  var rules = [];
  var MOBILE = window.matchMedia('(max-width: 860px)');
  function parseRules(){
    if (!cfgInline) return;
    cfgInline.split('|').forEach(function(raw, i){
      raw = raw.trim(); if (!raw) return;
      var media = null, m = /@(mobile|desktop)$/.exec(raw);
      if (m){ media = m[1]; raw = raw.slice(0, m.index).trim(); }
      var targets = raw.split(',').map(function(t){
        var x = /^(before|after):(.+)$/.exec(t.trim());
        return x ? { pos: x[1], sel: x[2].trim() } : null;
      }).filter(Boolean);
      if (targets.length) rules.push({ media: media, targets: targets, box: null, n: i });
    });
  }
  function placeInline(){
    rules.forEach(function(r){
      var on = !r.media || (r.media === 'mobile') === MOBILE.matches;
      var ref = null, pos = null;
      if (on){
        for (var k = 0; k < r.targets.length; k++){
          var el = document.querySelector(r.targets[k].sel);
          if (el && el.parentNode && el.getClientRects().length){ ref = el; pos = r.targets[k].pos; break; }
        }
      }
      if (!ref){ if (r.box) r.box.hidden = true; return; }
      if (!r.box){ r.box = makeBox('inline'); r.box.classList.add('m-ad-' + (r.n + 1)); }
      r.box.hidden = false;
      var want = pos === 'before' ? ref : ref.nextSibling;
      if (r.box.parentNode !== ref.parentNode || (pos === 'before' ? ref.previousSibling !== r.box : ref.nextSibling !== r.box)){
        ref.parentNode.insertBefore(r.box, want);
      }
      if (!r.box.getAttribute('data-filled')) watch(r.box);
    });
  }

  /* ---------- side ads, in the empty margins on wide screens ----------
     One ad in the end margin (left in Arabic, right in English); with data-side-both on the
     script tag, a second one in the start margin too. */
  var cfgBoth = !!(me && me.hasAttribute('data-side-both'));
  var sides = {};
  function contentRect(el){
    var l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
    Array.prototype.forEach.call(el.children, function(c){
      if (c.classList.contains('m-ad')) return;
      var cs = getComputedStyle(c);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') return;
      var x = c.getBoundingClientRect();
      if (!x.width || !x.height) return;
      l = Math.min(l, x.left); r = Math.max(r, x.right); t = Math.min(t, x.top); b = Math.max(b, x.bottom);
    });
    return l === Infinity ? null : { left: l, right: r, top: t, bottom: b };
  }
  function placeOne(key, onLeft, rc, vw){
    var box = sides[key];
    var room = 0, x = 0, w = 0, top = 0, tall = 0;
    if (rc && vw >= 1180){
      var gap = 48;
      room = onLeft ? rc.left : vw - rc.right;
      w = Math.min(300, Math.floor(room - 2 * gap));
      x = onLeft ? Math.round((rc.left - w) / 2) : Math.round(rc.right + (room - w) / 2);
      top = rc.top + window.scrollY;
      tall = rc.bottom - rc.top;
    }
    var ok = w >= 160 && tall >= 640;
    if (!ok){ if (box) box.hidden = true; return; }
    if (!box){
      box = sides[key] = makeBox('side');
      document.body.appendChild(box);
    }
    box.hidden = false;
    box.style.width = w + 'px';
    /* absolute: against the body when it is positioned, else against the page */
    var ox = window.scrollX, oy = 0;
    if (getComputedStyle(document.body).position !== 'static'){
      var br = document.body.getBoundingClientRect();
      ox = -br.left; oy = -(br.top + window.scrollY);
    }
    box.style.left = Math.round(x + ox) + 'px';
    box.style.top = Math.round(top + oy) + 'px';
    fill(box);
  }
  function placeSide(){
    if (!cfgSide) return;
    var main = document.querySelector(cfgSide);
    var vw = document.documentElement.clientWidth;
    var rc = main && contentRect(main);
    placeOne('end', rtl, rc, vw);                      /* the end side: left in Arabic, right in English */
    if (cfgBoth) placeOne('start', !rtl, rc, vw);
  }

  /* ---------- AdSense anchor ad at the bottom: lift floating buttons above it ---------- */
  function watchAnchor(){
    var root = document.documentElement;
    function check(){
      var a = document.querySelector('ins.adsbygoogle[data-anchor-status="displayed"]');
      var h = 0;
      if (a){
        var r = a.getBoundingClientRect();
        if (r.height && r.top > window.innerHeight / 2) h = Math.round(r.height);
      }
      root.classList.toggle('m-anchor-on', h > 0);
      if (h) root.style.setProperty('--m-anchor-h', h + 'px'); else root.style.removeProperty('--m-anchor-h');
    }
    new MutationObserver(check).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-anchor-status', 'style'] });
    window.addEventListener('resize', check);
  }

  function start(){
    parseRules();
    placeInline();
    if (rules.length){
      var ti = 0;
      var again = function(){ clearTimeout(ti); ti = setTimeout(placeInline, 300); };
      new MutationObserver(function(list){
        for (var i = 0; i < list.length; i++){
          var t = list[i].target;
          if (t.closest && t.closest('.m-ad')) continue;     /* the ad's own changes */
          again(); return;
        }
      }).observe(document.body, { subtree: true, childList: true });
      window.addEventListener('resize', again);
    }
    placeSide();
    var t = 0;
    function later(){ clearTimeout(t); t = setTimeout(placeSide, 200); }
    window.addEventListener('resize', later);
    window.addEventListener('load', later);
    if (cfgSide && 'ResizeObserver' in window){
      var main = document.querySelector(cfgSide);
      if (main) new ResizeObserver(later).observe(main);
    }
    if (LIVE) watchAnchor();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
