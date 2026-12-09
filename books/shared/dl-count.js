/* =====================================================================
   Download count on free book pages: «تم تحميله 1,250 مرة» under the download button.
   - The number comes from the Worker (GET /api/free/counts), which only returns books
     above its threshold (50), so nothing shows below that.
   - Books with a plain PDF link (<body data-book> + #dlBtn, ../shared/free.js) count a
     click with POST /api/free/hit (one per visitor per book per day, on the Worker).
     Books downloaded through the Worker (#freeBox data-free-book) are counted there.
   Also used by app.js on the books page (window.MDlCount.get).
===================================================================== */
(function(){
  var SAME = /\.workers\.dev$/.test(location.hostname) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = SAME ? '' : 'https://dr.merabti.workers.dev';
  var KEY = 'dlcount:v1', TTL = 5 * 60 * 1000, pending = null;

  function get(){
    if (pending) return pending;
    try {
      var c = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (c && Date.now() - c.t < TTL && c.counts) return (pending = Promise.resolve(c.counts));
    } catch (e) { /* storage blocked */ }
    pending = fetch(API + '/api/free/counts', { credentials: 'omit' })
      .then(function(r){ return r.ok ? r.json() : {}; })
      .then(function(d){
        var counts = (d && d.counts) || {};
        try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), counts: counts })); } catch (e) { /* ignore */ }
        return counts;
      })
      .catch(function(){ return {}; });
    return pending;
  }
  function fmt(n){ return Number(n).toLocaleString('en-US'); }
  function text(n, en){ return en ? 'Downloaded ' + fmt(n) + ' times' : 'تم تحميله ' + fmt(n) + ' مرة'; }
  window.MDlCount = { get: get, fmt: fmt, text: text };

  /* ---------- book page ---------- */
  var freeBox = document.getElementById('freeBox');
  var direct = document.getElementById('dlBtn');
  var book = freeBox ? freeBox.getAttribute('data-free-book') : (direct ? document.body.getAttribute('data-book') : '');
  if (!book) return;
  var btn = freeBox ? document.getElementById('freeDl') : direct;

  if (!freeBox && direct){
    direct.addEventListener('click', function(){
      var body = JSON.stringify({ bookId: book });
      try {
        // text/plain: no CORS preflight, and the beacon survives the download starting
        if (navigator.sendBeacon && navigator.sendBeacon(API + '/api/free/hit', new Blob([body], { type: 'text/plain' }))) return;
      } catch (e) { /* fall back */ }
      try { fetch(API + '/api/free/hit', { method: 'POST', body: body, keepalive: true, credentials: 'omit' }); } catch (e) { /* ignore */ }
    });
  }

  if (!document.getElementById('dlCountCss')){
    var st = document.createElement('style');
    st.id = 'dlCountCss';
    st.textContent = '.dl-count{display:flex;align-items:center;justify-content:center;gap:6px;margin:10px 0 0;' +
      'font-size:.9rem;font-weight:800;color:var(--ink-soft,#5A6C7E);text-align:center}' +
      '.dl-count svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
      '.dl-count b{color:var(--brand-strong,#14532D);font-family:Inter,system-ui,sans-serif;font-weight:800}';
    document.head.appendChild(st);
  }

  get().then(function(counts){
    var n = counts[book];
    if (!(n > 50) || !btn || document.getElementById('dlCount')) return;
    var p = document.createElement('p');
    p.className = 'dl-count';
    p.id = 'dlCount';
    p.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M5 19.5h14"/></svg>' +
      '<span>تم تحميله <b dir="ltr">' + fmt(n) + '</b> مرة</span>';
    btn.parentNode.insertBefore(p, btn.nextSibling);
  });
})();
