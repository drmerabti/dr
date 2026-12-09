/* =====================================================================
   Free book pages (books/<folder>/ loads ../word/free-book.js): "تحميل مجاني".
   - the download needs the site's Firebase account (sign-in window if needed);
   - there is no direct PDF link in the page: the Worker (/api/free/download) checks the
     sign-in, logs the download and answers with a temporary link (5 minutes, one use);
   - after the download starts, a polite "support the author" window (PayPal, USD 1–100),
     at most once a day per user (checked on the Worker and in localStorage).
   The book is data-free-book on #freeBox, an id of FREE_BOOKS in worker.js.
===================================================================== */
(function(){
  var box = document.getElementById('freeBox');
  if (!box) return;
  var BOOK = box.getAttribute('data-free-book');
  var SAME = /\.workers\.dev$/.test(location.hostname) || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var API = SAME ? '' : (box.getAttribute('data-api') || 'https://dr.merabti.workers.dev').replace(/\/$/, '');
  var LABEL = (location.pathname.match(/\/books\/([^\/]+)/) || [])[1] || BOOK;
  var dlBtn = document.getElementById('freeDl');
  var msg = document.getElementById('freeMsg');

  function track(name, extra){
    try { if (window.gtag) gtag('event', name, Object.assign({ book: LABEL }, extra || {})); } catch (e) { /* ignore */ }
  }
  function say(text, err){
    if (!msg) return;
    msg.textContent = text || '';
    msg.classList.toggle('err', !!err);
  }
  function el(tag, cls, html){
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* ---------- badge on the cover ---------- */
  (function(){
    var cover = document.getElementById('bkCover');
    var head = cover && cover.parentNode;
    if (!head) return;
    var b = el('span', 'fbk-badge', 'مجاني');
    head.style.position = 'relative';
    head.appendChild(b);
    function place(){
      b.style.top = (cover.offsetTop + 8) + 'px';
      b.style.left = (cover.offsetLeft + 8) + 'px';
    }
    place();
    cover.addEventListener('load', place);
    window.addEventListener('resize', place);
  })();

  /* ---------- generic window ---------- */
  var openWin = null, lastFocus = null, bodyOv = '';
  function openModal(node){
    closeModal(true);
    var ov = el('div', 'fbk-overlay');
    ov.appendChild(node);
    document.body.appendChild(ov);
    lastFocus = document.activeElement;
    bodyOv = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ov.addEventListener('mousedown', function(e){ if (e.target === ov) closeModal(); });
    openWin = ov;
    var f = node.querySelector('input, button');
    if (f) f.focus();
    return ov;
  }
  function closeModal(keep){
    if (!openWin) return;
    openWin.remove();
    openWin = null;
    document.body.style.overflow = bodyOv;
    if (!keep && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') closeModal(); });
  function closeBtn(){
    var c = el('button', 'fbk-x', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>');
    c.type = 'button';
    c.setAttribute('aria-label', 'إغلاق');
    c.addEventListener('click', function(){ closeModal(); });
    return c;
  }

  /* ---------- sign-in ---------- */
  var authReady = null;
  function whenAuth(){
    if (!window.fbAuth) return Promise.resolve(null);
    if (window.fbAuth.currentUser) return Promise.resolve(window.fbAuth.currentUser);
    if (!authReady) authReady = new Promise(function(res){
      var off = window.fbAuth.onAuthStateChanged(function(u){ if (off) off(); res(u); });
    });
    return authReady;
  }
  function authErr(code){
    var m = {
      'auth/invalid-email': 'البريد الإلكتروني غير صالح.',
      'auth/user-not-found': 'لا يوجد حساب بهذا البريد.',
      'auth/wrong-password': 'كلمة المرور غير صحيحة.',
      'auth/invalid-credential': 'البريد أو كلمة المرور غير صحيحة.',
      'auth/email-already-in-use': 'هذا البريد مسجّل من قبل، سجّل الدخول.',
      'auth/weak-password': 'كلمة المرور ضعيفة (6 أحرف على الأقل).',
      'auth/too-many-requests': 'محاولات كثيرة، حاول بعد قليل.',
      'auth/network-request-failed': 'تعذّر الاتصال بالإنترنت.',
      'auth/popup-blocked': 'المتصفح منع نافذة Google، اسمح بها وحاول مرة أخرى.'
    };
    return m[code] || 'تعذّر تسجيل الدخول، حاول مرة أخرى.';
  }
  var G_ICON = '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C34.5 5.1 29.5 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.6 15.6 18.9 13 24 13c3.1 0 5.8 1.1 8 3l6-6C34.5 5.1 29.5 3 24 3c-7.6 0-14.1 4.3-17.7 10.7z"/><path fill="#4CAF50" d="M24 45c5.3 0 10.2-2 13.9-5.3l-6.4-5.4C29.3 36 26.8 37 24 37c-5.2 0-9.6-3.1-11.4-7.6l-6.6 5.1C9.8 40.6 16.3 45 24 45z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l6.4 5.4C40.5 36.6 43 30.8 43 24c0-1.2-.1-2.4-.4-3.5z"/></svg>';

  function signIn(){
    return new Promise(function(resolve){
      var mode = 'login', done = false;
      var w = el('div', 'fbk-box');
      w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
      function render(err){
        var login = mode === 'login';
        w.innerHTML = '';
        w.appendChild(closeBtn());
        w.appendChild(el('h3', '', 'سجّل الدخول للتحميل'));
        w.appendChild(el('p', 'fbk-sub', 'الكتاب مجاني، ويكفي حساب الموقع (أو حساب Google). بعد الدخول يبدأ التحميل مباشرة.'));
        var g = el('button', 'fbk-google', G_ICON + '<span>المتابعة بحساب Google</span>');
        g.type = 'button';
        w.appendChild(g);
        w.appendChild(el('div', 'fbk-or', 'أو بالبريد الإلكتروني'));
        var f = el('form', 'fbk-form');
        f.innerHTML = '<input type="email" id="fbkEmail" dir="ltr" autocomplete="email" placeholder="البريد الإلكتروني" required>' +
          '<input type="password" id="fbkPass" dir="ltr" autocomplete="' + (login ? 'current-password' : 'new-password') + '" placeholder="كلمة المرور" minlength="6" required>' +
          '<button type="submit" class="fbk-primary">' + (login ? 'دخول' : 'إنشاء حساب') + '</button>';
        w.appendChild(f);
        var e = el('p', 'fbk-err', ''); e.textContent = err || ''; e.setAttribute('role', 'alert');
        w.appendChild(e);
        var sw = el('p', 'fbk-switch', (login ? 'ليس لديك حساب؟ ' : 'لديك حساب؟ ') + '<button type="button">' + (login ? 'إنشاء حساب' : 'تسجيل الدخول') + '</button>');
        w.appendChild(sw);
        sw.querySelector('button').addEventListener('click', function(){ mode = login ? 'signup' : 'login'; render(); });
        g.addEventListener('click', function(){
          g.disabled = true;
          window.fbAuth.signInWithPopup(new firebase.auth.GoogleAuthProvider()).then(ok, function(er){
            if (er && er.code === 'auth/popup-closed-by-user') { g.disabled = false; return; }
            render(authErr(er && er.code));
          });
        });
        f.addEventListener('submit', function(ev){
          ev.preventDefault();
          var em = f.querySelector('#fbkEmail').value.trim(), pw = f.querySelector('#fbkPass').value;
          f.querySelector('button').disabled = true;
          var p = login ? window.fbAuth.signInWithEmailAndPassword(em, pw) : window.fbAuth.createUserWithEmailAndPassword(em, pw);
          p.then(ok, function(er){ render(authErr(er && er.code)); });
        });
      }
      function ok(cred){
        done = true; closeModal(true);
        resolve((cred && cred.user) || window.fbAuth.currentUser);
      }
      render();
      var ov = openModal(w);
      new MutationObserver(function(_, obs){            /* closed without signing in */
        if (!document.body.contains(ov)) { obs.disconnect(); if (!done) resolve(null); }
      }).observe(document.body, { childList: true });
    });
  }

  /* ---------- download ---------- */
  var busy = false;
  function startDownload(user){
    return user.getIdToken().then(function(token){
      return fetch(API + '/api/free/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify({ bookId: BOOK })
      });
    }).then(function(r){
      return r.json().catch(function(){ return {}; }).then(function(d){ return { status: r.status, data: d }; });
    });
  }
  function go(url){
    var a = document.createElement('a');
    a.href = url; a.rel = 'noopener'; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function onClick(){
    if (busy) return;
    if (!window.fbAuth) { say('تعذّر تحميل نظام الدخول. أعد تحميل الصفحة.', true); return; }
    busy = true; dlBtn.disabled = true; say('');
    track('free_book_click');
    whenAuth().then(function(u){ return u || signIn(); }).then(function(user){
      if (!user) { say(''); return; }
      say('جارٍ تجهيز الرابط…');
      return startDownload(user).then(function(res){
        if (res.status === 401) { authReady = null; return window.fbAuth.signOut().then(function(){ say('انتهت الجلسة، اضغط «تحميل مجاني» وسجّل الدخول من جديد.', true); }); }
        if (!res.data.ok || !res.data.url) { say(res.data.message || 'تعذّر بدء التحميل، حاول مرة أخرى.', true); return; }
        say('بدأ التحميل. إن لم يبدأ، اسمح للموقع بالتنزيلات ثم اضغط من جديد.');
        track('free_book_download');
        go(res.data.url);
        setTimeout(function(){ maybeSupport(user); }, 1200);
      });
    }).catch(function(){ say('تعذّر الاتصال، حاول مرة أخرى.', true); })
      .then(function(){ busy = false; dlBtn.disabled = false; });
  }
  // data-soon on #freeBox: the download is not open yet ("قريبًا" button, disabled)
  if (box.hasAttribute('data-soon')) { dlBtn.disabled = true; return; }
  dlBtn.addEventListener('click', onClick);

  /* ---------- support the author (after the download starts, once a day) ---------- */
  function today(){ return new Date().toISOString().slice(0, 10); }
  function maybeSupport(user){
    var key = 'fbk:support:' + user.uid;
    try { if (localStorage.getItem(key) === today()) return; } catch (e) { /* storage blocked: the server still limits */ }
    user.getIdToken().then(function(t){
      return fetch(API + '/api/free/support-seen', { method: 'POST', headers: { 'Authorization': 'Bearer ' + t } });
    }).then(function(r){ return r.json(); }).then(function(d){
      try { localStorage.setItem(key, today()); } catch (e) { /* ignore */ }
      if (d && d.show) supportWindow(user);
    }).catch(function(){ /* never block the download */ });
  }

  var sdkP = null;
  function loadPayPal(cfg){
    if (window.paypal && window.paypal.Buttons) return Promise.resolve();
    if (!sdkP) sdkP = new Promise(function(res, rej){
      var s = document.createElement('script');
      s.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(cfg.clientId) + '&currency=USD&intent=capture&components=buttons';
      s.onload = res; s.onerror = function(){ sdkP = null; rej(new Error('sdk')); };
      document.head.appendChild(s);
    });
    return sdkP;
  }

  function supportWindow(user){
    var amount = 5, cfg = null, rendered = false;
    var w = el('div', 'fbk-box fbk-support');
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true');
    w.appendChild(closeBtn());
    w.appendChild(el('div', 'fbk-heart', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>'));
    w.appendChild(el('h3', '', 'هل أفادك الكتاب؟'));
    w.appendChild(el('p', 'fbk-sub', 'يمكنك دعم المؤلف لمواصلة نشر كتب مجانية.'));
    var chips = el('div', 'fbk-chips');
    [2, 5, 10].forEach(function(v){
      var c = el('button', 'fbk-chip', '<bdi dir="ltr">' + v + ' $</bdi>');
      c.type = 'button'; c.dataset.v = v;
      chips.appendChild(c);
    });
    w.appendChild(chips);
    var other = el('label', 'fbk-other', '<span>مبلغ آخر</span><input type="number" inputmode="decimal" min="1" max="100" step="0.01" dir="ltr" placeholder="1 – 100"><i>$</i>');
    w.appendChild(other);
    var inp = other.querySelector('input');
    var pay = el('div', 'fbk-pay', '');
    w.appendChild(pay);
    var note = el('p', 'fbk-err', ''); note.setAttribute('role', 'status');
    w.appendChild(note);
    var later = el('button', 'fbk-later', 'ربما لاحقًا'); later.type = 'button';
    later.addEventListener('click', function(){ closeModal(); });
    w.appendChild(later);

    function mark(){
      [].forEach.call(chips.children, function(c){ c.classList.toggle('on', !inp.value && +c.dataset.v === amount); });
    }
    function cur(){
      if (inp.value) amount = parseFloat(inp.value);
      return amount;
    }
    function valid(v){ return isFinite(v) && v >= 1 && v <= 100; }
    chips.addEventListener('click', function(e){
      var c = e.target.closest('.fbk-chip'); if (!c) return;
      inp.value = ''; amount = +c.dataset.v; note.textContent = ''; mark();
    });
    inp.addEventListener('input', function(){ amount = parseFloat(inp.value); note.textContent = ''; mark(); });
    mark();
    openModal(w);
    track('free_support_shown');

    function fail(t){ note.classList.remove('ok'); note.textContent = t; }
    function api(path, body){
      return user.getIdToken().then(function(t){
        return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + t }, body: JSON.stringify(body) });
      }).then(function(r){ return r.json().catch(function(){ return {}; }).then(function(d){ if (!r.ok) { var e = new Error(d.message || 'error'); e.msg = d.message; throw e; } return d; }); });
    }
    pay.innerHTML = '<p class="fbk-wait">جارٍ تحميل PayPal…</p>';
    fetch(API + '/api/free/config').then(function(r){ if (!r.ok) throw 0; return r.json(); }).then(function(c){
      cfg = c; return loadPayPal(c);
    }).then(function(){
      pay.innerHTML = '';
      rendered = true;
      paypal.Buttons({
        style: { layout: 'vertical', shape: 'pill', label: 'paypal', height: 44 },
        onClick: function(_, actions){
          if (!valid(cur())) { fail('اكتب مبلغًا من 1 إلى 100 دولار.'); return actions.reject(); }
          note.textContent = '';
          return actions.resolve();
        },
        createOrder: function(){
          return api('/api/free/support-order', { amount: cur().toFixed(2) }).then(function(d){ return d.id; });
        },
        onApprove: function(data){
          pay.innerHTML = '<p class="fbk-wait">جارٍ تأكيد الدفع…</p>';
          return api('/api/free/support-capture', { orderId: data.orderID }).then(function(){
            track('free_support_paid', { amount: cur() });
            w.innerHTML = '';
            w.appendChild(closeBtn());
            w.appendChild(el('div', 'fbk-heart', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>'));
            w.appendChild(el('h3', '', 'جزاك الله خيرًا'));
            w.appendChild(el('p', 'fbk-sub', 'وصلنا دعمك، وهو يعيننا على نشر المزيد من الكتب المجانية.'));
            var ok = el('button', 'fbk-primary', 'إغلاق'); ok.type = 'button';
            ok.addEventListener('click', function(){ closeModal(); });
            w.appendChild(ok);
          }, function(e){ pay.innerHTML = ''; fail(e.msg || 'لم يكتمل الدفع، لم يُخصم أي مبلغ.'); });
        },
        onError: function(){ fail('تعذّر إكمال الدفع، حاول مرة أخرى.'); }
      }).render(pay);
    }).catch(function(){
      pay.innerHTML = '<p class="fbk-wait">تعذّر تحميل PayPal الآن. يمكنك المحاولة لاحقًا.</p>';
    });
  }
})();
