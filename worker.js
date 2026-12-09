import { EmailMessage } from 'cloudflare:email';

/* =====================================================================
   الخادم الخلفي: يخدم ملفات الموقع كما هي، ويضيف مسارات API
   لأداة مولّد الاستبيان (إنشاء / جلب / إرسال إجابة / نتائج / بيانات خام).
===================================================================== */

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function uid() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 12);
}

async function ensureTables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS surveys (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT,
      color TEXT,
      thanks_message TEXT,
      questions TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS responses (
      id TEXT PRIMARY KEY,
      survey_id TEXT NOT NULL,
      answers TEXT NOT NULL,
      created_at TEXT NOT NULL
    )`),
  ]);
  // ترقية جداول قديمة أُنشئت قبل إضافة عمودي color و thanks_message
  try { await db.prepare(`ALTER TABLE surveys ADD COLUMN color TEXT`).run(); } catch (e) {}
  try { await db.prepare(`ALTER TABLE surveys ADD COLUMN thanks_message TEXT`).run(); } catch (e) {}
}

/* =====================================================================
   بيع الكتب عبر PayPal (الدولار) + التحميل من R2
   - السعر يأتي من BOOK_CATALOG هنا فقط، ولا يُقبل أي سعر من المتصفح.
   - PAYPAL_CLIENT_ID و PAYPAL_ENV في wrangler.jsonc، و PAYPAL_SECRET سرّ في لوحة Cloudflare.
   - الطلبات المدفوعة تُحفظ في D1 (paypal_orders) مع رمز تحميل عشوائي:
     صالح 7 أيام، و5 تحميلات كحد أقصى.
===================================================================== */
const BOOK_CATALOG = {
  'word-book': {
    title: 'حتى لو كنت من قوم ثمود ستفهم برنامج وورد',
    price: '6.00',
    currency: 'USD',
    file: 'Thamoud-Book.pdf',   // object at the root of the R2 bucket merabtibooks
  },
  // id = the book page's folder (books/<id>/), data-book on its #ppBox
  'bac-math-100': {
    title: 'بكالوريا — 100 تمرين نحو العشرين',
    price: '6.99',
    currency: 'USD',
    file: 'Bac-Math-100.pdf',
  },
  'research': {
    title: 'من الفكرة إلى النشر',
    price: '7.99',
    currency: 'USD',
    file: 'IdeaToPub.pdf',
  },
  'excel-kingdom-2': {
    title: 'مملكة الخلايا — الجزء الثاني',
    price: '6.99',
    currency: 'USD',
    file: 'Mamlaka-Excel-2.pdf',
  },
  'shortcuts-wiki': {
    title: 'موسوعة الاختصارات',
    price: '4.99',
    currency: 'USD',
    file: 'Wiki-Shortcuts.pdf',
  },
  'macbook-shortcuts': {
    title: 'كل اختصارات ماكبوك في مكان واحد',
    price: '7.99',
    currency: 'USD',
    file: 'mac-shortcuts.pdf',
  },
  // English books (books.html → "Eng" filter)
  'eng-cells-kingdom': {
    title: 'Cells Kingdom — Excel as You’ve Never Known It Before',
    price: '9.99',
    currency: 'USD',
    file: 'Eng-Cells-Kingdom.pdf',
  },
  'eng-vba': {
    title: 'Creativity with Excel VBA',
    price: '7.99',
    currency: 'USD',
    file: 'Eng-VBA.pdf',
  },
  'eng-encyclopedia': {
    title: 'Encyclopedia of Excel Functions',
    price: '7.99',
    currency: 'USD',
    file: 'Eng-Encyclopedia-Excel.pdf',
  },
  'eng-excel-shortcuts': {
    title: 'The Mouse Got Eaten by the Cat — All Excel Shortcuts',
    price: '5.99',
    currency: 'USD',
    file: 'Eng-Mouse-Excel.pdf',   // not Mouse-Excel.pdf: that one is the Arabic book (excel-shortcuts)
  },
};
const CONTACT_EMAIL = 'contact@merabti.com';

/* merabti.com is served by GitHub Pages; its book pages call this Worker
   (https://dr.merabti.workers.dev) from the browser. CORS: only these origins. */
const CORS_ORIGINS = ['https://merabti.com', 'https://www.merabti.com', 'https://claude-test-dr.merabti.workers.dev'];

function corsHeaders(request) {
  const origin = request.headers.get('Origin');
  const h = { Vary: 'Origin' };
  if (origin && CORS_ORIGINS.includes(origin)) h['Access-Control-Allow-Origin'] = origin;
  return h;
}

function withCors(request, res) {
  const h = new Headers(res.headers);
  for (const [k, v] of Object.entries(corsHeaders(request))) h.set(k, v);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

function corsPreflight(request) {
  const h = corsHeaders(request);
  if (!h['Access-Control-Allow-Origin']) return new Response(null, { status: 403, headers: h });
  return new Response(null, { status: 204, headers: Object.assign(h, {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  }) });
}
const DOWNLOAD_DAYS = 7;
const MAX_DOWNLOADS = 5;

function paypalApi(env) {
  return env.PAYPAL_ENV === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
}

function toCents(v) {
  return Math.round(parseFloat(v) * 100);
}

function randomToken() {
  const b = new Uint8Array(32);
  crypto.getRandomValues(b);
  return Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
}

async function readJson(request) {
  try { return await request.json(); } catch (e) { return {}; }
}

async function paypalAccessToken(env) {
  const res = await fetch(paypalApi(env) + '/v1/oauth2/token', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + btoa(env.PAYPAL_CLIENT_ID + ':' + env.PAYPAL_SECRET),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });
  if (!res.ok) {
    // e.g. 401 invalid_client = wrong PAYPAL_SECRET / client ID, or sandbox vs live mismatch
    const text = await res.text().catch(() => '');
    let err = {};
    try { err = JSON.parse(text); } catch (e) {}
    logPaypal('oauth-token FAILED', { status: res.status, debugId: res.headers.get('paypal-debug-id'),
      error: err.error || null, description: err.error_description || null });
    throw new Error('PayPal auth failed: ' + res.status);
  }
  return (await res.json()).access_token;
}

/* One JSON line per PayPal call: step, order ID, status and, on failure, PayPal's error
   fields only. Never the payer (name, e-mail, address) nor the full response.
   Read them in Cloudflare: Workers & Pages → dr → Observability (search "[paypal]"). */
function logPaypal(step, info) {
  console.log('[paypal] ' + step + ' ' + JSON.stringify(Object.assign({ step }, info)));
}

/* PayPal error body → its error fields (name, message, issue, description, debug_id) */
function paypalError(data) {
  data = data || {};
  return {
    name: data.name || data.error || null,
    message: data.message || data.error_description || null,
    debug_id: data.debug_id || null,
    details: (data.details || []).map(d => ({ issue: d.issue || null, description: d.description || null, field: d.field || null })),
  };
}

/* order → what is needed to follow a payment, nothing about the buyer */
function orderSummary(order) {
  order = order || {};
  const unit = (order.purchase_units || [])[0] || {};
  const capture = ((unit.payments || {}).captures || [])[0] || {};
  return {
    orderId: order.id || null,
    orderStatus: order.status || null,
    bookId: unit.reference_id || null,
    captureId: capture.id || null,
    captureStatus: capture.status || null,
    captureReason: (capture.status_details && capture.status_details.reason) || null,
    amount: capture.amount ? capture.amount.value + ' ' + capture.amount.currency_code : null,
  };
}

async function paypalCall(env, method, apiPath, body, extraHeaders) {
  const token = await paypalAccessToken(env);
  const res = await fetch(paypalApi(env) + apiPath, {
    method,
    headers: Object.assign({ Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, extraHeaders || {}),
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text().catch(() => '');
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch (e) { data = { raw: text }; }
  const debugId = res.headers.get('paypal-debug-id');
  return { ok: res.ok, status: res.status, data, debugId, method, path: apiPath };
}

let paypalEnvColumnChecked = false;

async function ensurePaypalTables(db) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS paypal_orders (
    order_id TEXT PRIMARY KEY,
    book_id TEXT NOT NULL,
    buyer_email TEXT,
    amount TEXT NOT NULL,
    currency TEXT NOT NULL,
    capture_id TEXT,
    created_at TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    downloads INTEGER NOT NULL DEFAULT 0,
    env TEXT
  )`).run();
  // tables made before the "env" column (sandbox / live) existed: add it once per isolate
  if (!paypalEnvColumnChecked) {
    paypalEnvColumnChecked = true;
    try { await db.prepare(`ALTER TABLE paypal_orders ADD COLUMN env TEXT`).run(); } catch (e) { /* already there */ }
  }
}

function orderReply(row, origin) {
  return json({
    ok: true,
    orderId: row.order_id,
    bookId: row.book_id,
    // full URL on the Worker: the page itself may be on GitHub Pages (merabti.com)
    downloadUrl: origin + '/api/download/' + row.token,
    expiresAt: row.expires_at,
    maxDownloads: MAX_DOWNLOADS,
    downloadsLeft: Math.max(0, MAX_DOWNLOADS - row.downloads),
  });
}

/* صفحة عربية بسيطة لأخطاء رابط التحميل (يفتحه المشتري في المتصفح) */
function downloadError(status, title, text) {
  const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>${title}</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F2F6F9;font-family:Tahoma,Arial,sans-serif;color:#13283A">
<div style="max-width:440px;margin:16px;padding:28px 24px;background:#fff;border-radius:18px;box-shadow:0 10px 28px rgba(19,40,58,.1);text-align:center;line-height:1.8">
<h1 style="font-size:1.25rem;margin:0 0 8px">${title}</h1><p style="margin:0 0 16px;color:#5A6C7E">${text}</p>
<a href="mailto:${CONTACT_EMAIL}" dir="ltr" style="color:#1D5C78;font-weight:700;white-space:nowrap;unicode-bidi:isolate">${CONTACT_EMAIL}</a></div></body></html>`;
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  });
}

/* =====================================================================
   E-mail alert when a payment or a download fails (Cloudflare Email Routing,
   send_email binding ALERT_EMAIL in wrangler.jsonc). One e-mail per key, kept in
   D1 (paypal_alerts): the PayPal order ID, or — when there is no order yet
   (create-order / server error) — book + error + hour. Never blocks the reply.
===================================================================== */
const ALERT_FROM = 'alerts@merabti.com';
const ALERT_TO = 'merabti.soufiane1@gmail.com';   // = destination_address of ALERT_EMAIL
const ALERT_SUBJECT = '⚠️ فشل دفع على موقع merabti.com';

function b64utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function hourKey() {
  return new Date().toISOString().slice(0, 13);   // 2026-11-05T14
}

function alertBody(a) {
  const now = new Date();
  const dz = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Algiers', dateStyle: 'short', timeStyle: 'medium' }).format(now);
  const book = BOOK_CATALOG[a.bookId];
  return [
    ALERT_SUBJECT,
    '',
    'ما الذي فشل: ' + a.what,
    'الكتاب: ' + (book ? book.title + ' (' + a.bookId + ')' : (a.bookId || 'غير معروف')),
    'السعر: ' + (book ? book.price + ' ' + book.currency : 'غير معروف'),
    'رقم طلب PayPal: ' + (a.orderId || 'لا يوجد (لم يُنشأ الطلب)'),
    'الخطأ (issue): ' + (a.issue || 'غير معروف'),
    'debugId: ' + (a.debugId || 'غير معروف'),
    'رمز HTTP: ' + (a.status || '-'),
    'التاريخ والوقت: ' + dz + ' (توقيت الجزائر) — ' + now.toISOString() + ' UTC',
    'بريد المشتري: ' + (a.buyerEmail || 'غير معروف'),
    'البيئة: ' + (a.env || 'sandbox'),
    '',
    '—',
    'رسالة تلقائية من الـ Worker «dr». رسالة واحدة فقط لكل طلب' + (a.orderId ? '.' : ' (وبدون رقم طلب: رسالة واحدة في الساعة لكل كتاب ونوع خطأ).'),
    'التفاصيل في Cloudflare → Workers & Pages → dr → Observability (ابحث عن [paypal]).',
  ].join('\r\n');
}

async function sendAlert(env, key, a) {
  try {
    if (!env.ALERT_EMAIL) { logPaypal('alert SKIPPED (no ALERT_EMAIL binding)', { key }); return; }
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS paypal_alerts (alert_key TEXT PRIMARY KEY, created_at TEXT NOT NULL)`).run();
    const ins = await env.DB.prepare(`INSERT OR IGNORE INTO paypal_alerts (alert_key, created_at) VALUES (?, ?)`)
      .bind(key, new Date().toISOString()).run();
    if (!ins.meta || ins.meta.changes !== 1) { logPaypal('alert already sent', { key }); return; }

    // a failed capture says nothing about the book or the buyer: ask PayPal once (only for the first alert)
    if (a.lookupOrder && a.orderId && (!a.bookId || !a.buyerEmail)) {
      try {
        const g = await paypalCall(env, 'GET', '/v2/checkout/orders/' + a.orderId);
        if (g.ok) {
          const unit = (g.data.purchase_units || [])[0] || {};
          a.bookId = a.bookId || unit.reference_id || '';
          a.buyerEmail = a.buyerEmail || (g.data.payer && g.data.payer.email_address) || '';
        }
      } catch (e) { /* keep what we have */ }
    }

    const raw = [
      'From: "merabti.com" <' + ALERT_FROM + '>',
      'To: <' + ALERT_TO + '>',
      'Subject: =?UTF-8?B?' + b64utf8(ALERT_SUBJECT) + '?=',
      'Date: ' + new Date().toUTCString(),
      'Message-ID: <' + crypto.randomUUID() + '@merabti.com>',
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      b64utf8(alertBody(a)).replace(/.{76}/g, '$&\r\n'),
    ].join('\r\n');
    try {
      await env.ALERT_EMAIL.send(new EmailMessage(ALERT_FROM, ALERT_TO, raw));
      logPaypal('alert SENT', { key, orderId: a.orderId || null });
    } catch (e) {
      // not sent: forget the key so the next failure can try again
      await env.DB.prepare(`DELETE FROM paypal_alerts WHERE alert_key = ?`).bind(key).run();
      logPaypal('alert FAILED to send', { key, error: String(e && e.message || e) });
    }
  } catch (e) {
    logPaypal('alert error', { key, error: String(e && e.message || e) });
  }
}

function alertLater(ctx, env, key, a) {
  const job = sendAlert(env, key, Object.assign({ env: env.PAYPAL_ENV }, a));
  if (ctx && ctx.waitUntil) ctx.waitUntil(job);
}

async function handlePaypal(request, env, path, ctx) {
  // ============ إعدادات الواجهة: client ID العام والسعر من الكتالوج ============
  if (path === '/api/paypal/config' && request.method === 'GET') {
    const bookId = new URL(request.url).searchParams.get('bookId') || '';
    const book = BOOK_CATALOG[bookId];
    if (!book) return json({ error: 'UNKNOWN_BOOK' }, 404);
    if (!env.PAYPAL_CLIENT_ID) return json({ error: 'PAYPAL_NOT_CONFIGURED' }, 503);
    // never take a payment for a file that is not in R2: no file → no PayPal buttons
    const file = env.BOOKS ? await env.BOOKS.head(book.file) : null;
    if (!file) {
      logPaypal('config FILE MISSING', { bookId, file: book.file, bucketBound: !!env.BOOKS });
      return json({ error: 'FILE_MISSING', file: book.file }, 503);
    }
    return json({ clientId: env.PAYPAL_CLIENT_ID, env: env.PAYPAL_ENV || 'sandbox', price: book.price, currency: book.currency,
      file: book.file, fileFound: true, fileSize: file.size });
  }

  if (path.startsWith('/api/paypal/') && (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_SECRET)) {
    return json({ error: 'PAYPAL_NOT_CONFIGURED', message: 'الدفع عبر PayPal غير مُفعّل حاليًا.' }, 503);
  }

  // ============ إنشاء طلب PayPal (السعر من الكتالوج فقط) ============
  if (path === '/api/paypal/create-order' && request.method === 'POST') {
    const body = await readJson(request);
    const bookId = String(body.bookId || '');
    const book = BOOK_CATALOG[bookId];
    if (!book) return json({ error: 'UNKNOWN_BOOK', message: 'الكتاب غير موجود.' }, 400);
    const r = await paypalCall(env, 'POST', '/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: bookId,
        custom_id: bookId,
        description: book.title.slice(0, 120),
        amount: { currency_code: book.currency, value: book.price },
      }],
      application_context: { shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW', brand_name: 'merabti.com' },
    });
    logPaypal(r.ok && r.data.id ? 'create-order ok' : 'create-order FAILED', {
      env: env.PAYPAL_ENV, bookId, method: r.method, path: r.path, status: r.status, debugId: r.debugId,
      orderId: r.data.id || null, orderStatus: r.data.status || null,
      error: r.ok && r.data.id ? null : paypalError(r.data),
    });
    if (!r.ok || !r.data.id) {
      const cIssue = (r.data.details && r.data.details[0] && r.data.details[0].issue) || r.data.name || null;
      alertLater(ctx, env, 'create:' + bookId + ':' + (cIssue || r.status) + ':' + hourKey(), {
        what: 'إنشاء الطلب (create-order)', bookId, issue: cIssue, debugId: r.debugId, status: r.status,
      });
      return json({ error: 'CREATE_FAILED', message: 'تعذّر إنشاء الطلب، حاول مرة أخرى.',
        paypalStatus: r.status, issue: (r.data.details && r.data.details[0] && r.data.details[0].issue) || r.data.name || null,
        debugId: r.debugId || null }, 502);
    }
    return json({ id: r.data.id });
  }

  // ============ تأكيد الدفع (capture) + الحفظ في D1 + رمز التحميل ============
  if (path === '/api/paypal/capture-order' && request.method === 'POST') {
    const body = await readJson(request);
    const orderId = String(body.orderId || '');
    if (!/^[A-Z0-9]{8,32}$/.test(orderId)) return json({ error: 'BAD_ORDER', message: 'رقم الطلب غير صالح.' }, 400);

    await ensurePaypalTables(env.DB);
    const saved = await env.DB.prepare(`SELECT * FROM paypal_orders WHERE order_id = ?`).bind(orderId).first();
    if (saved) return orderReply(saved, new URL(request.url).origin);   // طلب مؤكَّد من قبل (إعادة محاولة أو نقرة مزدوجة)

    let r = await paypalCall(env, 'POST', '/v2/checkout/orders/' + orderId + '/capture', null,
      { 'PayPal-Request-Id': 'capture-' + orderId });
    const issue = r.data && r.data.details && r.data.details[0] && r.data.details[0].issue;
    // order ID + status; on failure PayPal's error fields (name, message, details[].issue, debug_id)
    logPaypal(r.ok ? 'capture-order ok' : 'capture-order FAILED', {
      env: env.PAYPAL_ENV, orderId, status: r.status, debugId: r.debugId,
      issue: issue || null, order: r.ok ? orderSummary(r.data) : null, error: r.ok ? null : paypalError(r.data),
    });
    if (!r.ok && issue === 'ORDER_ALREADY_CAPTURED') {
      r = await paypalCall(env, 'GET', '/v2/checkout/orders/' + orderId);
      logPaypal('get-order (already captured)', {
        env: env.PAYPAL_ENV, orderId, status: r.status, debugId: r.debugId,
        order: r.ok ? orderSummary(r.data) : null, error: r.ok ? null : paypalError(r.data),
      });
    } else if (!r.ok) {
      alertLater(ctx, env, 'order:' + orderId, {
        what: issue === 'INSTRUMENT_DECLINED' ? 'تأكيد الدفع (capture-order): رُفضت وسيلة الدفع' : 'تأكيد الدفع (capture-order)',
        orderId, issue: issue || (r.data && r.data.name) || null, debugId: r.debugId, status: r.status, lookupOrder: true,
      });
      if (issue === 'INSTRUMENT_DECLINED') {
        return json({ error: 'INSTRUMENT_DECLINED', message: 'رُفضت وسيلة الدفع، اختر وسيلة أخرى.' }, 402);
      }
      return json({ error: 'CAPTURE_FAILED', message: 'لم يكتمل الدفع، لم يُخصم أي مبلغ. حاول مرة أخرى.',
        paypalStatus: r.status, issue: issue || null, debugId: r.debugId || null }, 502);
    }

    const order = r.data || {};
    const unit = (order.purchase_units || [])[0] || {};
    const capture = ((unit.payments || {}).captures || [])[0] || {};
    const bookId = unit.reference_id || unit.custom_id || capture.custom_id || '';
    const book = BOOK_CATALOG[bookId];
    const amount = capture.amount || {};

    if (order.status !== 'COMPLETED' || capture.status !== 'COMPLETED') {
      logPaypal('capture-order NOT COMPLETED', { env: env.PAYPAL_ENV, orderId, order: orderSummary(order) });
      alertLater(ctx, env, 'order:' + orderId, {
        what: 'تأكيد الدفع (capture-order): الدفع لم يكتمل — order ' + (order.status || '?') + ' / capture ' + (capture.status || '?'),
        orderId, bookId, issue: (capture.status_details && capture.status_details.reason) || capture.status || order.status || null,
        debugId: r.debugId, status: r.status, buyerEmail: (order.payer && order.payer.email_address) || '',
      });
      return json({
        error: 'NOT_COMPLETED',
        message: capture.status === 'PENDING'
          ? 'الدفع قيد المراجعة لدى PayPal. سيصلك الكتاب بعد اكتماله، راسلنا برقم الطلب: ' + orderId
          : 'لم يكتمل الدفع. حاول مرة أخرى.',
      }, 402);
    }
    if (!book || amount.currency_code !== book.currency || toCents(amount.value) !== toCents(book.price)) {
      logPaypal('capture-order AMOUNT MISMATCH', { env: env.PAYPAL_ENV, orderId, bookId, amount, expected: book ? book.price + ' ' + book.currency : null });
      alertLater(ctx, env, 'order:' + orderId, {
        what: 'تأكيد الدفع (capture-order): المبلغ المدفوع ' + (amount.value || '?') + ' ' + (amount.currency_code || '') + ' لا يطابق السعر',
        orderId, bookId, issue: 'AMOUNT_MISMATCH', debugId: r.debugId, status: r.status,
        buyerEmail: (order.payer && order.payer.email_address) || '',
      });
      return json({ error: 'AMOUNT_MISMATCH', message: 'المبلغ المدفوع لا يطابق سعر الكتاب. راسلنا برقم الطلب: ' + orderId }, 400);
    }

    const now = new Date();
    const expires = new Date(now.getTime() + DOWNLOAD_DAYS * 24 * 3600 * 1000);
    const email = (order.payer && order.payer.email_address) || '';
    await env.DB.prepare(
      `INSERT OR IGNORE INTO paypal_orders (order_id, book_id, buyer_email, amount, currency, capture_id, created_at, token, expires_at, downloads, env)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)`
    ).bind(orderId, bookId, email, amount.value, amount.currency_code, capture.id || '',
      now.toISOString(), randomToken(), expires.toISOString(), env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox').run();
    const row = await env.DB.prepare(`SELECT * FROM paypal_orders WHERE order_id = ?`).bind(orderId).first();
    return orderReply(row, new URL(request.url).origin);
  }

  // ============ تحميل الكتاب من R2 برمز التحميل ============
  const dl = path.match(/^\/api\/download\/([a-f0-9]{64})$/);
  if (dl && (request.method === 'GET' || request.method === 'HEAD')) {
    await ensurePaypalTables(env.DB);
    const row = await env.DB.prepare(`SELECT * FROM paypal_orders WHERE token = ?`).bind(dl[1]).first();
    if (!row) return downloadError(404, 'رابط التحميل غير صحيح', 'تأكّد من الرابط، أو راسلنا برقم الطلب.');
    const nowIso = new Date().toISOString();
    if (row.expires_at <= nowIso) {
      alertLater(ctx, env, 'download:' + row.order_id, { what: 'تحميل الكتاب: انتهت صلاحية الرابط (' + DOWNLOAD_DAYS + ' أيام)', orderId: row.order_id, bookId: row.book_id, issue: 'LINK_EXPIRED', buyerEmail: row.buyer_email || '' });
      return downloadError(410, 'انتهت صلاحية الرابط', 'رابط التحميل صالح ' + DOWNLOAD_DAYS + ' أيام فقط. راسلنا برقم الطلب ' + row.order_id + ' لنرسل لك رابطًا جديدًا.');
    }
    if (row.downloads >= MAX_DOWNLOADS) {
      alertLater(ctx, env, 'download:' + row.order_id, { what: 'تحميل الكتاب: استُنفد عدد التحميلات (' + MAX_DOWNLOADS + ')', orderId: row.order_id, bookId: row.book_id, issue: 'DOWNLOAD_LIMIT_REACHED', buyerEmail: row.buyer_email || '' });
      return downloadError(410, 'استُنفد عدد التحميلات', 'يمكن تحميل الكتاب ' + MAX_DOWNLOADS + ' مرات فقط. راسلنا برقم الطلب ' + row.order_id + '.');
    }
    // buyers from before a book became free keep their links (the file is the same R2 object)
    const book = BOOK_CATALOG[row.book_id] || FREE_BOOKS[row.book_id];
    const headers = {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${book.file}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    };
    if (request.method === 'HEAD') {   // لا يُحتسب تحميلًا
      const head = await env.BOOKS.head(book.file);
      if (!head) {
        alertLater(ctx, env, 'download:' + row.order_id, { what: 'تحميل الكتاب: الملف غير موجود في R2 (' + book.file + ')', orderId: row.order_id, bookId: row.book_id, issue: 'R2_FILE_MISSING', buyerEmail: row.buyer_email || '' });
        return downloadError(500, 'الملف غير متاح مؤقتًا', 'حدث خطأ من جهتنا، راسلنا برقم الطلب ' + row.order_id + '.');
      }
      return new Response(null, { headers: Object.assign({ 'Content-Length': String(head.size) }, headers) });
    }
    const obj = await env.BOOKS.get(book.file);
    if (!obj) {
      console.log('R2 object missing', book.file);
      alertLater(ctx, env, 'download:' + row.order_id, { what: 'تحميل الكتاب: الملف غير موجود في R2 (' + book.file + ')', orderId: row.order_id, bookId: row.book_id, issue: 'R2_FILE_MISSING', buyerEmail: row.buyer_email || '' });
      return downloadError(500, 'الملف غير متاح مؤقتًا', 'حدث خطأ من جهتنا، راسلنا برقم الطلب ' + row.order_id + '.');
    }
    // العدّ ذرّي: لا يتجاوز الحد حتى مع طلبات متزامنة
    const upd = await env.DB.prepare(
      `UPDATE paypal_orders SET downloads = downloads + 1 WHERE token = ? AND downloads < ? AND expires_at > ?`
    ).bind(dl[1], MAX_DOWNLOADS, nowIso).run();
    if (!upd.meta || upd.meta.changes !== 1) {
      try { await obj.body.cancel(); } catch (e) {}
      alertLater(ctx, env, 'download:' + row.order_id, { what: 'تحميل الكتاب: استُنفد عدد التحميلات (' + MAX_DOWNLOADS + ')', orderId: row.order_id, bookId: row.book_id, issue: 'DOWNLOAD_LIMIT_REACHED', buyerEmail: row.buyer_email || '' });
      return downloadError(410, 'استُنفد عدد التحميلات', 'راسلنا برقم الطلب ' + row.order_id + '.');
    }
    return new Response(obj.body, { headers: Object.assign({ 'Content-Length': String(obj.size) }, headers) });
  }

  return null;
}

/* =====================================================================
   Business-card Premium templates: one-time PayPal payment, rights kept in D1.
   Independent from the book sales above (none of their functions or tables
   is changed). Routes: /api/cards/*
     GET  /api/cards/config         offers, prices, premium ids, sales mode (public)
     GET  /api/cards/entitlements   templates owned by the signed-in user
     POST /api/cards/create-order   { offer, templates[] } → { id }   (PayPal order made here)
     POST /api/cards/capture-order  { orderId } → { ok, owned[], unlocked[] }
   Every route except config needs "Authorization: Bearer <Firebase ID token>"
   (the site's existing Google sign-in); the Worker checks the token itself.

   CARD_SALES (wrangler var): "off" (default: nothing is sold, nothing is written),
   "sandbox" (PAYPAL_SANDBOX_CLIENT_ID + secret PAYPAL_SANDBOX_SECRET) or
   "live" (the site's PayPal app: PAYPAL_CLIENT_ID + PAYPAL_SECRET).
   Test-only overrides, honoured ONLY when CARD_SALES = "sandbox":
     CARDS_PAYPAL_API (e.g. a local PayPal mock), CARDS_TEST_JWKS (keys of a test signer).
===================================================================== */
const CARD_PREMIUM = ['circuit', 'sage', 'code', 'bloom', 'goldleaf', 'halftone', 'flow', 'pulse', 'contour'];
const CARD_OFFERS = {
  single: { count: 1, price: '1.99', title: 'Business card template (1)' },
  pack5:  { count: 5, price: '4.99', title: 'Business card templates (5)' },
  all:    { count: CARD_PREMIUM.length, price: '7.99', title: 'All premium business card templates' },
};
const CARD_CURRENCY = 'USD';
const FIREBASE_PROJECT = 'word-shortcuts';

/* "live" is honoured ONLY on the production Worker address: a preview version (e.g.
   claude-test-dr.merabti.workers.dev) or a local run stays "off" even with CARD_SALES = "live". */
const CARDS_LIVE_HOSTS = ['dr.merabti.workers.dev'];
function cardsMode(env, request) {
  const m = String(env.CARD_SALES || 'off').toLowerCase();
  if (m === 'live') return request && CARDS_LIVE_HOSTS.includes(new URL(request.url).hostname) ? 'live' : 'off';
  return m === 'sandbox' ? 'sandbox' : 'off';
}

function cardsPaypal(env, mode) {
  if (mode === 'live') return { mode, api: 'https://api-m.paypal.com', id: env.PAYPAL_CLIENT_ID, secret: env.PAYPAL_SECRET };
  if (mode === 'sandbox') return { mode, api: env.CARDS_PAYPAL_API || 'https://api-m.sandbox.paypal.com',
    id: env.PAYPAL_SANDBOX_CLIENT_ID, secret: env.PAYPAL_SANDBOX_SECRET };
  return { mode };
}

async function cardsPaypalCall(pp, method, apiPath, body, extraHeaders) {
  const t = await fetch(pp.api + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + btoa(pp.id + ':' + pp.secret), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!t.ok) {
    logCards('oauth-token FAILED', { mode: pp.mode, status: t.status, debugId: t.headers.get('paypal-debug-id') });
    throw new Error('PayPal auth failed: ' + t.status);
  }
  const token = (await t.json()).access_token;
  const res = await fetch(pp.api + apiPath, {
    method,
    headers: Object.assign({ Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, extraHeaders || {}),
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text().catch(() => '');
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch (e) { data = { raw: text }; }
  return { ok: res.ok, status: res.status, data, debugId: res.headers.get('paypal-debug-id') };
}

/* one JSON line per step, never the payer's details */
function logCards(step, info) {
  console.log('[cards] ' + step + ' ' + JSON.stringify(Object.assign({ step }, info)));
}

/* ---------- Firebase ID token (RS256), checked with Google's public keys ----------
   Shared by the business cards (/api/cards/*) and the CV builder (/api/cv/*). */
let googleJwks = { keys: null, until: 0 };
async function googleKeys() {
  if (googleJwks.keys && Date.now() < googleJwks.until) return googleJwks.keys;
  const r = await fetch('https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com');
  if (!r.ok) throw new Error('Google keys unavailable: ' + r.status);
  const j = await r.json();
  const m = (r.headers.get('cache-control') || '').match(/max-age=(\d+)/);
  googleJwks = { keys: j.keys || [], until: Date.now() + Math.min(m ? +m[1] : 3600, 21600) * 1000 };
  return googleJwks.keys;
}
async function cardsKeys(env, mode) {
  if (mode === 'sandbox' && env.CARDS_TEST_JWKS) return JSON.parse(env.CARDS_TEST_JWKS).keys || [];
  return googleKeys();
}
function b64urlBytes(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
/* the verified claims of the request's Firebase ID token, or null (keysFn = where the public keys come from) */
async function firebaseClaims(request, keysFn) {
  const m = (request.headers.get('Authorization') || '').match(/^Bearer\s+([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/);
  if (!m) return null;
  const [h, p, s] = m[1].split('.');
  let header, claims;
  try {
    header = JSON.parse(new TextDecoder().decode(b64urlBytes(h)));
    claims = JSON.parse(new TextDecoder().decode(b64urlBytes(p)));
  } catch (e) { return null; }
  if (header.alg !== 'RS256' || !header.kid) return null;
  const jwk = (await keysFn()).find(k => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true },
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlBytes(s), new TextEncoder().encode(h + '.' + p));
  if (!valid) return null;
  const now = Math.floor(Date.now() / 1000);
  if (claims.aud !== FIREBASE_PROJECT || claims.iss !== 'https://securetoken.google.com/' + FIREBASE_PROJECT) return null;
  if (typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 128) return null;
  if (!(claims.exp > now) || !(claims.iat <= now + 300)) return null;
  return claims;
}
async function cardsUser(request, env, mode) {
  const claims = await firebaseClaims(request, () => cardsKeys(env, mode));
  return claims ? { uid: claims.sub } : null;
}

/* ---------- D1 ---------- */
async function ensureCardTables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS card_orders (
      order_id TEXT PRIMARY KEY, ref TEXT NOT NULL UNIQUE, uid TEXT NOT NULL, offer TEXT NOT NULL,
      templates TEXT NOT NULL, amount TEXT NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL,
      capture_id TEXT UNIQUE, env TEXT NOT NULL, created_at TEXT NOT NULL, completed_at TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS card_entitlements (
      uid TEXT NOT NULL, template_id TEXT NOT NULL, env TEXT NOT NULL, order_id TEXT NOT NULL, created_at TEXT NOT NULL,
      PRIMARY KEY (uid, template_id, env))`),
  ]);
}
async function cardsOwned(db, uid, mode) {
  const { results } = await db.prepare(`SELECT template_id FROM card_entitlements WHERE uid = ? AND env = ?`).bind(uid, mode).all();
  return results.map(r => r.template_id).filter(id => CARD_PREMIUM.includes(id));
}

/* rights rows, only for an order that is COMPLETED and belongs to this user */
function cardsGrant(db, uid, mode, orderId, picked, nowIso) {
  return picked.map(id => db.prepare(`INSERT OR IGNORE INTO card_entitlements (uid, template_id, env, order_id, created_at)
    SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM card_orders WHERE order_id = ? AND uid = ? AND env = ? AND status = 'COMPLETED')`)
    .bind(uid, id, mode, orderId, nowIso, orderId, uid, mode));
}

function cardsPreflight(request) {
  const h = corsHeaders(request);
  if (!h['Access-Control-Allow-Origin']) return new Response(null, { status: 403, headers: h });
  return new Response(null, { status: 204, headers: Object.assign(h, {
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  }) });
}

async function handleCards(request, env, path, ctx) {
  const mode = cardsMode(env, request);

  if (path === '/api/cards/config' && request.method === 'GET') {
    const pp = cardsPaypal(env, mode);
    const ready = mode !== 'off' && !!(pp.id && pp.secret);
    return json({
      sales: ready ? mode : 'off', clientId: ready ? pp.id : null, currency: CARD_CURRENCY, premium: CARD_PREMIUM,
      offers: Object.fromEntries(Object.entries(CARD_OFFERS).map(([k, o]) => [k, { count: o.count, price: o.price }])),
    });
  }

  // sales off: nothing is read from or written to D1, no PayPal call
  if (mode === 'off') return json({ error: 'SALES_OFF', message: 'شراء القوالب غير مفعّل حاليًا.' }, 503);
  const pp = cardsPaypal(env, mode);
  if (!pp.id || !pp.secret) return json({ error: 'PAYPAL_NOT_CONFIGURED', message: 'الدفع غير مُفعّل حاليًا.' }, 503);

  const user = await cardsUser(request, env, mode);
  if (!user) return json({ error: 'AUTH_REQUIRED', message: 'سجّل الدخول أولًا.' }, 401);
  await ensureCardTables(env.DB);

  if (path === '/api/cards/entitlements' && request.method === 'GET') {
    return json({ owned: await cardsOwned(env.DB, user.uid, mode) });
  }

  // ============ create the PayPal order (price from CARD_OFFERS only) ============
  if (path === '/api/cards/create-order' && request.method === 'POST') {
    const body = await readJson(request);
    const offerId = String(body.offer || '');
    const offer = CARD_OFFERS[offerId];
    if (!offer) return json({ error: 'UNKNOWN_OFFER', message: 'العرض غير موجود.' }, 400);
    let picked = offerId === 'all' ? CARD_PREMIUM.slice()
      : (Array.isArray(body.templates) ? body.templates.map(String) : []);
    picked = Array.from(new Set(picked));
    if (picked.length !== offer.count || !picked.every(id => CARD_PREMIUM.includes(id))) {
      return json({ error: 'BAD_SELECTION', message: offer.count === 1 ? 'اختر قالبًا واحدًا من قوالب Premium.' : 'اختر ' + offer.count + ' قوالب Premium مختلفة.' }, 400);
    }
    const owned = await cardsOwned(env.DB, user.uid, mode);
    const already = picked.filter(id => owned.includes(id));
    if (offerId === 'all' ? already.length === picked.length : already.length) {
      return json({ error: 'ALREADY_OWNED', owned: already, message: 'بعض القوالب المختارة مشتراة من قبل.' }, 409);
    }
    const ref = crypto.randomUUID();
    const r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: 'cards-' + offerId, custom_id: ref, description: offer.title,
        amount: { currency_code: CARD_CURRENCY, value: offer.price },
      }],
      application_context: { shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW', brand_name: 'merabti.com' },
    }, { 'PayPal-Request-Id': 'cards-create-' + ref });
    logCards(r.ok && r.data.id ? 'create-order ok' : 'create-order FAILED', { mode, offer: offerId, status: r.status,
      debugId: r.debugId, orderId: r.data.id || null, error: r.ok ? null : paypalError(r.data) });
    if (!r.ok || !/^[A-Z0-9]{8,32}$/.test(String(r.data.id || ''))) {
      return json({ error: 'CREATE_FAILED', message: 'تعذّر إنشاء الطلب، حاول مرة أخرى.' }, 502);
    }
    await env.DB.prepare(`INSERT INTO card_orders (order_id, ref, uid, offer, templates, amount, currency, status, env, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'CREATED', ?, ?)`)
      .bind(r.data.id, ref, user.uid, offerId, JSON.stringify(picked), offer.price, CARD_CURRENCY, mode, new Date().toISOString()).run();
    return json({ id: r.data.id });
  }

  // ============ capture + checks + rights in D1 (once per order) ============
  if (path === '/api/cards/capture-order' && request.method === 'POST') {
    const body = await readJson(request);
    const orderId = String(body.orderId || '');
    if (!/^[A-Z0-9]{8,32}$/.test(orderId)) return json({ error: 'BAD_ORDER', message: 'رقم الطلب غير صالح.' }, 400);
    const row = await env.DB.prepare(`SELECT * FROM card_orders WHERE order_id = ? AND env = ?`).bind(orderId, mode).first();
    if (!row) return json({ error: 'UNKNOWN_ORDER', message: 'الطلب غير موجود.' }, 404);
    if (row.uid !== user.uid) {
      logCards('capture-order WRONG USER', { mode, orderId });
      return json({ error: 'NOT_YOUR_ORDER', message: 'هذا الطلب لا يخص حسابك.' }, 403);
    }
    const picked = JSON.parse(row.templates);
    if (row.status === 'COMPLETED') {   // already done (retry, double click): same answer; rights re-checked idempotently
      await env.DB.batch(cardsGrant(env.DB, user.uid, mode, orderId, picked, row.completed_at || new Date().toISOString()));
      return json({ ok: true, orderId, unlocked: picked, owned: await cardsOwned(env.DB, user.uid, mode) });
    }

    let r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders/' + orderId + '/capture', null, { 'PayPal-Request-Id': 'cards-capture-' + orderId });
    const issue = r.data && r.data.details && r.data.details[0] && r.data.details[0].issue;
    logCards(r.ok ? 'capture-order ok' : 'capture-order FAILED', { mode, orderId, status: r.status, debugId: r.debugId,
      issue: issue || null, order: r.ok ? orderSummary(r.data) : null });
    if (!r.ok && issue === 'ORDER_ALREADY_CAPTURED') r = await cardsPaypalCall(pp, 'GET', '/v2/checkout/orders/' + orderId);
    else if (!r.ok) {
      if (issue === 'INSTRUMENT_DECLINED') return json({ error: 'INSTRUMENT_DECLINED', message: 'رُفضت وسيلة الدفع، اختر وسيلة أخرى.' }, 402);
      return json({ error: 'CAPTURE_FAILED', message: 'لم يكتمل الدفع، لم يُخصم أي مبلغ. حاول مرة أخرى.' }, 502);
    }

    const order = r.data || {};
    const unit = (order.purchase_units || [])[0] || {};
    const capture = ((unit.payments || {}).captures || [])[0] || {};
    const amount = capture.amount || {};
    const offer = CARD_OFFERS[row.offer];
    if (order.id !== orderId || order.status !== 'COMPLETED' || capture.status !== 'COMPLETED' || !capture.id) {
      logCards('capture-order NOT COMPLETED', { mode, orderId, order: orderSummary(order) });
      return json({ error: 'NOT_COMPLETED', message: capture.status === 'PENDING'
        ? 'الدفع قيد المراجعة لدى PayPal. ستُفتح القوالب بعد اكتماله، رقم الطلب: ' + orderId : 'لم يكتمل الدفع. حاول مرة أخرى.' }, 402);
    }
    const refOk = unit.custom_id === row.ref || capture.custom_id === row.ref;
    if (!offer || !refOk || amount.currency_code !== CARD_CURRENCY || amount.currency_code !== row.currency ||
        toCents(amount.value) !== toCents(offer.price) || toCents(amount.value) !== toCents(row.amount)) {
      logCards('capture-order MISMATCH', { mode, orderId, refOk, amount, expected: row.amount + ' ' + row.currency });
      await env.DB.prepare(`UPDATE card_orders SET status = 'MISMATCH' WHERE order_id = ? AND status = 'CREATED'`).bind(orderId).run();
      alertLater(ctx, env, 'order:' + orderId, { what: 'قوالب البطاقات: المبلغ المدفوع ' + (amount.value || '?') + ' ' + (amount.currency_code || '') +
        ' لا يطابق العرض ' + row.offer, orderId, bookId: 'cards-' + row.offer, issue: 'AMOUNT_MISMATCH', debugId: r.debugId, status: r.status });
      return json({ error: 'AMOUNT_MISMATCH', message: 'المبلغ المدفوع لا يطابق سعر العرض. راسلنا برقم الطلب: ' + orderId }, 400);
    }

    // one capture → one set of rights, in ONE transaction (D1 batch): the order is marked COMPLETED once,
    // capture_id is UNIQUE (the same PayPal payment can never serve two orders), rights are idempotent.
    const nowIso = new Date().toISOString();
    try {
      const res = await env.DB.batch([
        env.DB.prepare(`UPDATE card_orders SET status = 'COMPLETED', capture_id = ?, completed_at = ?
          WHERE order_id = ? AND status <> 'COMPLETED'`).bind(capture.id, nowIso, orderId),
        ...cardsGrant(env.DB, user.uid, mode, orderId, picked, nowIso),
      ]);
      if (res[0].meta && res[0].meta.changes === 1) logCards('rights saved', { mode, orderId, offer: row.offer, count: picked.length });
    } catch (e) {
      logCards('capture-order DUPLICATE CAPTURE ID', { mode, orderId, captureId: capture.id, error: String(e && e.message || e) });
      return json({ error: 'DUPLICATE', message: 'عملية الدفع هذه مسجّلة من قبل.' }, 409);
    }
    return json({ ok: true, orderId, unlocked: picked, owned: await cardsOwned(env.DB, user.uid, mode) });
  }

  return null;
}

/* =====================================================================
   CV builder Premium templates (tools/cv-builder) — independent from the books and the cards.
   One template = one permanent purchase at CV_PRICE (no packs). Free templates are not sold.
     GET  /api/cv/config         → { sales, clientId, currency, price, premium[] }
     GET  /api/cv/entitlements   → { owned[] }
     POST /api/cv/create-order   { template } → { id }                (PayPal order made here)
     POST /api/cv/capture-order  { orderId }  → { ok, orderId, template, owned[] }
   Every route except config needs "Authorization: Bearer <Firebase ID token>" of a GOOGLE sign-in
   (claim firebase.sign_in_provider = "google.com"); the Worker checks the token itself.

   CV_SALES (wrangler var): "off" (default: nothing is sold, nothing is written),
   "sandbox" (PAYPAL_SANDBOX_CLIENT_ID + secret PAYPAL_SANDBOX_SECRET) or
   "live" (the site's PayPal app) — "live" is honoured ONLY on CV_LIVE_HOSTS (the production Worker):
   a preview version such as claude-test-dr.merabti.workers.dev stays "off".
   Test-only overrides, honoured ONLY when CV_SALES = "sandbox":
     CV_PAYPAL_API (a local PayPal mock), CV_TEST_JWKS (keys of a test signer).
===================================================================== */
const CV_PREMIUM = ['maison', 'obsidian', 'atlas', 'vitrine', 'folio', 'apex', 'mosaic', 'orbit', 'ribbon', 'aurora'];
const CV_PRICE = '2.99';
const CV_CURRENCY = 'USD';
const CV_LIVE_HOSTS = ['dr.merabti.workers.dev'];

function cvMode(env, request) {
  const m = String(env.CV_SALES || 'off').toLowerCase();
  if (m === 'live') return request && CV_LIVE_HOSTS.includes(new URL(request.url).hostname) ? 'live' : 'off';
  return m === 'sandbox' ? 'sandbox' : 'off';
}
function cvPaypal(env, mode) {
  if (mode === 'live') return { mode, api: 'https://api-m.paypal.com', id: env.PAYPAL_CLIENT_ID, secret: env.PAYPAL_SECRET };
  if (mode === 'sandbox') return { mode, api: env.CV_PAYPAL_API || 'https://api-m.sandbox.paypal.com',
    id: env.PAYPAL_SANDBOX_CLIENT_ID, secret: env.PAYPAL_SANDBOX_SECRET };
  return { mode };
}
async function cvKeys(env, mode) {
  if (mode === 'sandbox' && env.CV_TEST_JWKS) return JSON.parse(env.CV_TEST_JWKS).keys || [];
  return googleKeys();
}
async function cvUser(request, env, mode) {
  const claims = await firebaseClaims(request, () => cvKeys(env, mode));
  if (!claims) return null;
  return { uid: claims.sub, google: !!(claims.firebase && claims.firebase.sign_in_provider === 'google.com') };
}

/* one JSON line per step, never the payer's details */
function logCv(step, info) {
  console.log('[cv] ' + step + ' ' + JSON.stringify(Object.assign({ step }, info)));
}

async function ensureCvTables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS cv_orders (
      order_id TEXT PRIMARY KEY, ref TEXT NOT NULL UNIQUE, uid TEXT NOT NULL, template_id TEXT NOT NULL,
      amount TEXT NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL,
      capture_id TEXT UNIQUE, env TEXT NOT NULL, created_at TEXT NOT NULL, completed_at TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS cv_entitlements (
      uid TEXT NOT NULL, template_id TEXT NOT NULL, env TEXT NOT NULL, order_id TEXT NOT NULL, created_at TEXT NOT NULL,
      PRIMARY KEY (uid, template_id, env))`),
  ]);
}
async function cvOwned(db, uid, mode) {
  const { results } = await db.prepare(`SELECT template_id FROM cv_entitlements WHERE uid = ? AND env = ?`).bind(uid, mode).all();
  return results.map(r => r.template_id).filter(id => CV_PREMIUM.includes(id));
}
/* the right to a template, only for an order that is COMPLETED and belongs to this user */
function cvGrant(db, uid, mode, orderId, templateId, nowIso) {
  return db.prepare(`INSERT OR IGNORE INTO cv_entitlements (uid, template_id, env, order_id, created_at)
    SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM cv_orders WHERE order_id = ? AND uid = ? AND env = ? AND status = 'COMPLETED')`)
    .bind(uid, templateId, mode, orderId, nowIso, orderId, uid, mode);
}

async function handleCv(request, env, path, ctx) {
  const mode = cvMode(env, request);

  if (path === '/api/cv/config' && request.method === 'GET') {
    const pp = cvPaypal(env, mode);
    const ready = mode !== 'off' && !!(pp.id && pp.secret);
    return json({ sales: ready ? mode : 'off', clientId: ready ? pp.id : null, currency: CV_CURRENCY, price: CV_PRICE, premium: CV_PREMIUM });
  }

  // sales off: nothing is read from or written to D1, no PayPal call
  if (mode === 'off') return json({ error: 'SALES_OFF', message: 'شراء القوالب غير مفعّل حاليًا.' }, 503);
  const pp = cvPaypal(env, mode);
  if (!pp.id || !pp.secret) return json({ error: 'PAYPAL_NOT_CONFIGURED', message: 'الدفع غير مُفعّل حاليًا.' }, 503);

  const user = await cvUser(request, env, mode);
  if (!user) return json({ error: 'AUTH_REQUIRED', message: 'سجّل الدخول بحساب Google أولًا.' }, 401);
  if (!user.google) return json({ error: 'GOOGLE_REQUIRED', message: 'الشراء يتطلب تسجيل الدخول بحساب Google.' }, 403);
  await ensureCvTables(env.DB);

  if (path === '/api/cv/entitlements' && request.method === 'GET') {
    return json({ owned: await cvOwned(env.DB, user.uid, mode) });
  }

  // ============ create the PayPal order (price from CV_PRICE only) ============
  if (path === '/api/cv/create-order' && request.method === 'POST') {
    const body = await readJson(request);
    const templateId = String(body.template || '');
    if (!CV_PREMIUM.includes(templateId)) return json({ error: 'UNKNOWN_TEMPLATE', message: 'هذا القالب ليس من قوالب Premium.' }, 400);
    if ((await cvOwned(env.DB, user.uid, mode)).includes(templateId)) {
      return json({ error: 'ALREADY_OWNED', owned: [templateId], message: 'اشتريت هذا القالب من قبل.' }, 409);
    }
    const ref = crypto.randomUUID();
    const r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: 'cv-' + templateId, custom_id: ref, description: 'CV template: ' + templateId + ' (permanent licence)',
        amount: { currency_code: CV_CURRENCY, value: CV_PRICE },
      }],
      application_context: { shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW', brand_name: 'merabti.com' },
    }, { 'PayPal-Request-Id': 'cv-create-' + ref });
    logCv(r.ok && r.data.id ? 'create-order ok' : 'create-order FAILED', { mode, template: templateId, status: r.status,
      debugId: r.debugId, orderId: r.data.id || null, error: r.ok ? null : paypalError(r.data) });
    if (!r.ok || !/^[A-Z0-9]{8,32}$/.test(String(r.data.id || ''))) {
      return json({ error: 'CREATE_FAILED', message: 'تعذّر إنشاء الطلب، حاول مرة أخرى.' }, 502);
    }
    await env.DB.prepare(`INSERT INTO cv_orders (order_id, ref, uid, template_id, amount, currency, status, env, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'CREATED', ?, ?)`)
      .bind(r.data.id, ref, user.uid, templateId, CV_PRICE, CV_CURRENCY, mode, new Date().toISOString()).run();
    return json({ id: r.data.id });
  }

  // ============ capture + checks + right in D1 (once per order) ============
  if (path === '/api/cv/capture-order' && request.method === 'POST') {
    const body = await readJson(request);
    const orderId = String(body.orderId || '');
    if (!/^[A-Z0-9]{8,32}$/.test(orderId)) return json({ error: 'BAD_ORDER', message: 'رقم الطلب غير صالح.' }, 400);
    const row = await env.DB.prepare(`SELECT * FROM cv_orders WHERE order_id = ? AND env = ?`).bind(orderId, mode).first();
    if (!row) return json({ error: 'UNKNOWN_ORDER', message: 'الطلب غير موجود.' }, 404);
    if (row.uid !== user.uid) {
      logCv('capture-order WRONG USER', { mode, orderId });
      return json({ error: 'NOT_YOUR_ORDER', message: 'هذا الطلب لا يخص حسابك.' }, 403);
    }
    if (row.status === 'COMPLETED') {   // already done (retry, double click): same answer; the right is re-checked idempotently
      await cvGrant(env.DB, user.uid, mode, orderId, row.template_id, row.completed_at || new Date().toISOString()).run();
      return json({ ok: true, orderId, template: row.template_id, owned: await cvOwned(env.DB, user.uid, mode) });
    }
    if (row.status !== 'CREATED') return json({ error: 'ORDER_CLOSED', message: 'هذا الطلب مغلق. راسلنا برقم الطلب: ' + orderId }, 409);

    let r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders/' + orderId + '/capture', null, { 'PayPal-Request-Id': 'cv-capture-' + orderId });
    const issue = r.data && r.data.details && r.data.details[0] && r.data.details[0].issue;
    logCv(r.ok ? 'capture-order ok' : 'capture-order FAILED', { mode, orderId, status: r.status, debugId: r.debugId,
      issue: issue || null, order: r.ok ? orderSummary(r.data) : null });
    if (!r.ok && issue === 'ORDER_ALREADY_CAPTURED') r = await cardsPaypalCall(pp, 'GET', '/v2/checkout/orders/' + orderId);
    else if (!r.ok) {
      if (issue === 'INSTRUMENT_DECLINED') return json({ error: 'INSTRUMENT_DECLINED', message: 'رُفضت وسيلة الدفع، اختر وسيلة أخرى.' }, 402);
      return json({ error: 'CAPTURE_FAILED', message: 'لم يكتمل الدفع، لم يُخصم أي مبلغ. حاول مرة أخرى.' }, 502);
    }

    const order = r.data || {};
    const unit = (order.purchase_units || [])[0] || {};
    const capture = ((unit.payments || {}).captures || [])[0] || {};
    const amount = capture.amount || {};
    if (order.id !== orderId || order.status !== 'COMPLETED' || capture.status !== 'COMPLETED' || !capture.id) {
      logCv('capture-order NOT COMPLETED', { mode, orderId, order: orderSummary(order) });
      return json({ error: 'NOT_COMPLETED', message: capture.status === 'PENDING'
        ? 'الدفع قيد المراجعة لدى PayPal. سيُفتح القالب بعد اكتماله، رقم الطلب: ' + orderId : 'لم يكتمل الدفع. حاول مرة أخرى.' }, 402);
    }
    const refOk = unit.custom_id === row.ref || capture.custom_id === row.ref;
    if (!refOk || amount.currency_code !== CV_CURRENCY || amount.currency_code !== row.currency ||
        toCents(amount.value) !== toCents(CV_PRICE) || toCents(amount.value) !== toCents(row.amount)) {
      logCv('capture-order MISMATCH', { mode, orderId, refOk, amount, expected: row.amount + ' ' + row.currency });
      await env.DB.prepare(`UPDATE cv_orders SET status = 'MISMATCH' WHERE order_id = ? AND status = 'CREATED'`).bind(orderId).run();
      alertLater(ctx, env, 'order:' + orderId, { what: 'قوالب السيرة الذاتية: المبلغ المدفوع ' + (amount.value || '?') + ' ' + (amount.currency_code || '') +
        ' لا يطابق سعر القالب ' + row.template_id, orderId, bookId: 'cv-' + row.template_id, issue: 'AMOUNT_MISMATCH', debugId: r.debugId, status: r.status });
      return json({ error: 'AMOUNT_MISMATCH', message: 'المبلغ المدفوع لا يطابق سعر القالب. راسلنا برقم الطلب: ' + orderId }, 400);
    }

    // one capture → one right, in ONE transaction (D1 batch): the order is marked COMPLETED once,
    // capture_id is UNIQUE (the same PayPal payment can never serve two orders), the right is idempotent.
    const nowIso = new Date().toISOString();
    try {
      const res = await env.DB.batch([
        env.DB.prepare(`UPDATE cv_orders SET status = 'COMPLETED', capture_id = ?, completed_at = ?
          WHERE order_id = ? AND status <> 'COMPLETED'`).bind(capture.id, nowIso, orderId),
        cvGrant(env.DB, user.uid, mode, orderId, row.template_id, nowIso),
      ]);
      if (res[0].meta && res[0].meta.changes === 1) logCv('right saved', { mode, orderId, template: row.template_id });
    } catch (e) {
      logCv('capture-order DUPLICATE CAPTURE ID', { mode, orderId, captureId: capture.id, error: String(e && e.message || e) });
      return json({ error: 'DUPLICATE', message: 'عملية الدفع هذه مسجّلة من قبل.' }, 409);
    }
    return json({ ok: true, orderId, template: row.template_id, owned: await cvOwned(env.DB, user.uid, mode) });
  }

  return null;
}

/* =====================================================================
   Invoice generator Premium templates (tools/invoice-generator) — independent from the books, cards, CV and QR.
   One template = one permanent purchase at INV_PRICE (no packs). Free templates are not sold.
     GET  /api/invoice/config         → { sales, clientId, currency, price, premium[] }
     GET  /api/invoice/entitlements   → { owned[] }
     POST /api/invoice/create-order   { template } → { id }                (PayPal order made here)
     POST /api/invoice/capture-order  { orderId }  → { ok, orderId, template, owned[] }
   Every route except config needs "Authorization: Bearer <Firebase ID token>" of a GOOGLE sign-in
   (claim firebase.sign_in_provider = "google.com"); the Worker checks the token itself.

   INV_SALES (wrangler var): "off" (default: nothing is sold, nothing is written),
   "sandbox" (PAYPAL_SANDBOX_CLIENT_ID + secret PAYPAL_SANDBOX_SECRET) or
   "live" (the site's PayPal app) — "live" is honoured ONLY on INV_LIVE_HOSTS (the production Worker):
   a preview version such as claude-test-dr.merabti.workers.dev stays "off".
   Test-only overrides, honoured ONLY when INV_SALES = "sandbox":
     INV_PAYPAL_API (a local PayPal mock), INV_TEST_JWKS (keys of a test signer).
===================================================================== */
const INV_PREMIUM = ['royal', 'prestige', 'horizon', 'ledger', 'arabesque', 'executive', 'nova', 'blueprint', 'ivory', 'industrial'];
const INV_PRICE = '1.99';
const INV_CURRENCY = 'USD';
const INV_LIVE_HOSTS = ['dr.merabti.workers.dev'];

function invMode(env, request) {
  const m = String(env.INV_SALES || 'off').toLowerCase();
  if (m === 'live') return request && INV_LIVE_HOSTS.includes(new URL(request.url).hostname) ? 'live' : 'off';
  return m === 'sandbox' ? 'sandbox' : 'off';
}
function invPaypal(env, mode) {
  if (mode === 'live') return { mode, api: 'https://api-m.paypal.com', id: env.PAYPAL_CLIENT_ID, secret: env.PAYPAL_SECRET };
  if (mode === 'sandbox') return { mode, api: env.INV_PAYPAL_API || 'https://api-m.sandbox.paypal.com',
    id: env.PAYPAL_SANDBOX_CLIENT_ID, secret: env.PAYPAL_SANDBOX_SECRET };
  return { mode };
}
async function invKeys(env, mode) {
  if (mode === 'sandbox' && env.INV_TEST_JWKS) return JSON.parse(env.INV_TEST_JWKS).keys || [];
  return googleKeys();
}
async function invUser(request, env, mode) {
  const claims = await firebaseClaims(request, () => invKeys(env, mode));
  if (!claims) return null;
  return { uid: claims.sub, google: !!(claims.firebase && claims.firebase.sign_in_provider === 'google.com') };
}

/* one JSON line per step, never the payer's details */
function logInv(step, info) {
  console.log('[invoice] ' + step + ' ' + JSON.stringify(Object.assign({ step }, info)));
}

async function ensureInvTables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS inv_orders (
      order_id TEXT PRIMARY KEY, ref TEXT NOT NULL UNIQUE, uid TEXT NOT NULL, template_id TEXT NOT NULL,
      amount TEXT NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL,
      capture_id TEXT UNIQUE, env TEXT NOT NULL, created_at TEXT NOT NULL, completed_at TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS inv_entitlements (
      uid TEXT NOT NULL, template_id TEXT NOT NULL, env TEXT NOT NULL, order_id TEXT NOT NULL, created_at TEXT NOT NULL,
      PRIMARY KEY (uid, template_id, env))`),
  ]);
}
async function invOwned(db, uid, mode) {
  const { results } = await db.prepare(`SELECT template_id FROM inv_entitlements WHERE uid = ? AND env = ?`).bind(uid, mode).all();
  return results.map(r => r.template_id).filter(id => INV_PREMIUM.includes(id));
}
/* the right to a template, only for an order that is COMPLETED and belongs to this user */
function invGrant(db, uid, mode, orderId, templateId, nowIso) {
  return db.prepare(`INSERT OR IGNORE INTO inv_entitlements (uid, template_id, env, order_id, created_at)
    SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM inv_orders WHERE order_id = ? AND uid = ? AND env = ? AND status = 'COMPLETED')`)
    .bind(uid, templateId, mode, orderId, nowIso, orderId, uid, mode);
}

async function handleInv(request, env, path, ctx) {
  const mode = invMode(env, request);

  if (path === '/api/invoice/config' && request.method === 'GET') {
    const pp = invPaypal(env, mode);
    const ready = mode !== 'off' && !!(pp.id && pp.secret);
    return json({ sales: ready ? mode : 'off', clientId: ready ? pp.id : null, currency: INV_CURRENCY, price: INV_PRICE, premium: INV_PREMIUM });
  }

  // sales off: nothing is read from or written to D1, no PayPal call
  if (mode === 'off') return json({ error: 'SALES_OFF', message: 'شراء القوالب غير مفعّل حاليًا.' }, 503);
  const pp = invPaypal(env, mode);
  if (!pp.id || !pp.secret) return json({ error: 'PAYPAL_NOT_CONFIGURED', message: 'الدفع غير مُفعّل حاليًا.' }, 503);

  const user = await invUser(request, env, mode);
  if (!user) return json({ error: 'AUTH_REQUIRED', message: 'سجّل الدخول بحساب Google أولًا.' }, 401);
  if (!user.google) return json({ error: 'GOOGLE_REQUIRED', message: 'الشراء يتطلب تسجيل الدخول بحساب Google.' }, 403);
  await ensureInvTables(env.DB);

  if (path === '/api/invoice/entitlements' && request.method === 'GET') {
    return json({ owned: await invOwned(env.DB, user.uid, mode) });
  }

  // ============ create the PayPal order (price from INV_PRICE only) ============
  if (path === '/api/invoice/create-order' && request.method === 'POST') {
    const body = await readJson(request);
    const templateId = String(body.template || '');
    if (!INV_PREMIUM.includes(templateId)) return json({ error: 'UNKNOWN_TEMPLATE', message: 'هذا القالب ليس من قوالب Premium.' }, 400);
    if ((await invOwned(env.DB, user.uid, mode)).includes(templateId)) {
      return json({ error: 'ALREADY_OWNED', owned: [templateId], message: 'اشتريت هذا القالب من قبل.' }, 409);
    }
    const ref = crypto.randomUUID();
    const r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: 'inv-' + templateId, custom_id: ref, description: 'Invoice template: ' + templateId + ' (permanent licence)',
        amount: { currency_code: INV_CURRENCY, value: INV_PRICE },
      }],
      application_context: { shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW', brand_name: 'merabti.com' },
    }, { 'PayPal-Request-Id': 'inv-create-' + ref });
    logInv(r.ok && r.data.id ? 'create-order ok' : 'create-order FAILED', { mode, template: templateId, status: r.status,
      debugId: r.debugId, orderId: r.data.id || null, error: r.ok ? null : paypalError(r.data) });
    if (!r.ok || !/^[A-Z0-9]{8,32}$/.test(String(r.data.id || ''))) {
      return json({ error: 'CREATE_FAILED', message: 'تعذّر إنشاء الطلب، حاول مرة أخرى.' }, 502);
    }
    await env.DB.prepare(`INSERT INTO inv_orders (order_id, ref, uid, template_id, amount, currency, status, env, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'CREATED', ?, ?)`)
      .bind(r.data.id, ref, user.uid, templateId, INV_PRICE, INV_CURRENCY, mode, new Date().toISOString()).run();
    return json({ id: r.data.id });
  }

  // ============ capture + checks + right in D1 (once per order) ============
  if (path === '/api/invoice/capture-order' && request.method === 'POST') {
    const body = await readJson(request);
    const orderId = String(body.orderId || '');
    if (!/^[A-Z0-9]{8,32}$/.test(orderId)) return json({ error: 'BAD_ORDER', message: 'رقم الطلب غير صالح.' }, 400);
    const row = await env.DB.prepare(`SELECT * FROM inv_orders WHERE order_id = ? AND env = ?`).bind(orderId, mode).first();
    if (!row) return json({ error: 'UNKNOWN_ORDER', message: 'الطلب غير موجود.' }, 404);
    if (row.uid !== user.uid) {
      logInv('capture-order WRONG USER', { mode, orderId });
      return json({ error: 'NOT_YOUR_ORDER', message: 'هذا الطلب لا يخص حسابك.' }, 403);
    }
    if (row.status === 'COMPLETED') {   // already done (retry, double click): same answer; the right is re-checked idempotently
      await invGrant(env.DB, user.uid, mode, orderId, row.template_id, row.completed_at || new Date().toISOString()).run();
      return json({ ok: true, orderId, template: row.template_id, owned: await invOwned(env.DB, user.uid, mode) });
    }
    if (row.status !== 'CREATED') return json({ error: 'ORDER_CLOSED', message: 'هذا الطلب مغلق. راسلنا برقم الطلب: ' + orderId }, 409);

    let r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders/' + orderId + '/capture', null, { 'PayPal-Request-Id': 'inv-capture-' + orderId });
    const issue = r.data && r.data.details && r.data.details[0] && r.data.details[0].issue;
    logInv(r.ok ? 'capture-order ok' : 'capture-order FAILED', { mode, orderId, status: r.status, debugId: r.debugId,
      issue: issue || null, order: r.ok ? orderSummary(r.data) : null });
    if (!r.ok && issue === 'ORDER_ALREADY_CAPTURED') r = await cardsPaypalCall(pp, 'GET', '/v2/checkout/orders/' + orderId);
    else if (!r.ok) {
      if (issue === 'INSTRUMENT_DECLINED') return json({ error: 'INSTRUMENT_DECLINED', message: 'رُفضت وسيلة الدفع، اختر وسيلة أخرى.' }, 402);
      return json({ error: 'CAPTURE_FAILED', message: 'لم يكتمل الدفع، لم يُخصم أي مبلغ. حاول مرة أخرى.' }, 502);
    }

    const order = r.data || {};
    const unit = (order.purchase_units || [])[0] || {};
    const capture = ((unit.payments || {}).captures || [])[0] || {};
    const amount = capture.amount || {};
    if (order.id !== orderId || order.status !== 'COMPLETED' || capture.status !== 'COMPLETED' || !capture.id) {
      logInv('capture-order NOT COMPLETED', { mode, orderId, order: orderSummary(order) });
      return json({ error: 'NOT_COMPLETED', message: capture.status === 'PENDING'
        ? 'الدفع قيد المراجعة لدى PayPal. سيُفتح القالب بعد اكتماله، رقم الطلب: ' + orderId : 'لم يكتمل الدفع. حاول مرة أخرى.' }, 402);
    }
    const refOk = unit.custom_id === row.ref || capture.custom_id === row.ref;
    if (!refOk || amount.currency_code !== INV_CURRENCY || amount.currency_code !== row.currency ||
        toCents(amount.value) !== toCents(INV_PRICE) || toCents(amount.value) !== toCents(row.amount)) {
      logInv('capture-order MISMATCH', { mode, orderId, refOk, amount, expected: row.amount + ' ' + row.currency });
      await env.DB.prepare(`UPDATE inv_orders SET status = 'MISMATCH' WHERE order_id = ? AND status = 'CREATED'`).bind(orderId).run();
      alertLater(ctx, env, 'order:' + orderId, { what: 'قوالب الفواتير: المبلغ المدفوع ' + (amount.value || '?') + ' ' + (amount.currency_code || '') +
        ' لا يطابق سعر القالب ' + row.template_id, orderId, bookId: 'inv-' + row.template_id, issue: 'AMOUNT_MISMATCH', debugId: r.debugId, status: r.status });
      return json({ error: 'AMOUNT_MISMATCH', message: 'المبلغ المدفوع لا يطابق سعر القالب. راسلنا برقم الطلب: ' + orderId }, 400);
    }

    // one capture → one right, in ONE transaction (D1 batch): the order is marked COMPLETED once,
    // capture_id is UNIQUE (the same PayPal payment can never serve two orders), the right is idempotent.
    const nowIso = new Date().toISOString();
    try {
      const res = await env.DB.batch([
        env.DB.prepare(`UPDATE inv_orders SET status = 'COMPLETED', capture_id = ?, completed_at = ?
          WHERE order_id = ? AND status <> 'COMPLETED'`).bind(capture.id, nowIso, orderId),
        invGrant(env.DB, user.uid, mode, orderId, row.template_id, nowIso),
      ]);
      if (res[0].meta && res[0].meta.changes === 1) logInv('right saved', { mode, orderId, template: row.template_id });
    } catch (e) {
      logInv('capture-order DUPLICATE CAPTURE ID', { mode, orderId, captureId: capture.id, error: String(e && e.message || e) });
      return json({ error: 'DUPLICATE', message: 'عملية الدفع هذه مسجّلة من قبل.' }, 409);
    }
    return json({ ok: true, orderId, template: row.template_id, owned: await invOwned(env.DB, user.uid, mode) });
  }

  return null;
}

/* =====================================================================
   Brochure maker Premium templates (tools/brochure-generator) — independent from the books, cards, CV and QR.
   One template = one permanent purchase at BRO_PRICE (no packs). Free templates stay free (no account).
     GET  /api/brochure/config         → { sales, clientId, currency, price, premium[] }
     GET  /api/brochure/entitlements   → { owned[] }
     POST /api/brochure/create-order   { template } → { id }                (PayPal order made here)
     POST /api/brochure/capture-order  { orderId }  → { ok, orderId, template, owned[] }
   Every route except config needs "Authorization: Bearer <Firebase ID token>" of a GOOGLE sign-in
   (claim firebase.sign_in_provider = "google.com"); the Worker checks the token itself.

   BROCHURE_SALES (wrangler var): "off" (default: nothing is sold, nothing is written),
   "sandbox" (PAYPAL_SANDBOX_CLIENT_ID + secret PAYPAL_SANDBOX_SECRET) or
   "live" (the site's PayPal app) — "live" is honoured ONLY on BRO_LIVE_HOSTS (the production Worker):
   a preview version such as claude-test-dr.merabti.workers.dev stays "off".
   Test-only overrides, honoured ONLY when BROCHURE_SALES = "sandbox":
     BROCHURE_PAYPAL_API (a local PayPal mock), BROCHURE_TEST_JWKS (keys of a test signer).
===================================================================== */
const BRO_PREMIUM = ['lux', 'clinic', 'academy', 'tech', 'solar', 'realty', 'kids', 'wedding', 'travel', 'islamic'];
const BRO_PRICE = '1.99';
const BRO_CURRENCY = 'USD';
const BRO_LIVE_HOSTS = ['dr.merabti.workers.dev'];

function broMode(env, request) {
  const m = String(env.BROCHURE_SALES || 'off').toLowerCase();
  if (m === 'live') return request && BRO_LIVE_HOSTS.includes(new URL(request.url).hostname) ? 'live' : 'off';
  return m === 'sandbox' ? 'sandbox' : 'off';
}
function broPaypal(env, mode) {
  if (mode === 'live') return { mode, api: 'https://api-m.paypal.com', id: env.PAYPAL_CLIENT_ID, secret: env.PAYPAL_SECRET };
  if (mode === 'sandbox') return { mode, api: env.BROCHURE_PAYPAL_API || 'https://api-m.sandbox.paypal.com',
    id: env.PAYPAL_SANDBOX_CLIENT_ID, secret: env.PAYPAL_SANDBOX_SECRET };
  return { mode };
}
async function broKeys(env, mode) {
  if (mode === 'sandbox' && env.BROCHURE_TEST_JWKS) return JSON.parse(env.BROCHURE_TEST_JWKS).keys || [];
  return googleKeys();
}
async function broUser(request, env, mode) {
  const claims = await firebaseClaims(request, () => broKeys(env, mode));
  if (!claims) return null;
  return { uid: claims.sub, google: !!(claims.firebase && claims.firebase.sign_in_provider === 'google.com') };
}

/* one JSON line per step, never the payer's details */
function logBro(step, info) {
  console.log('[brochure] ' + step + ' ' + JSON.stringify(Object.assign({ step }, info)));
}

async function ensureBroTables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS brochure_orders (
      order_id TEXT PRIMARY KEY, ref TEXT NOT NULL UNIQUE, uid TEXT NOT NULL, template_id TEXT NOT NULL,
      amount TEXT NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL,
      capture_id TEXT UNIQUE, env TEXT NOT NULL, created_at TEXT NOT NULL, completed_at TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS brochure_entitlements (
      uid TEXT NOT NULL, template_id TEXT NOT NULL, env TEXT NOT NULL, order_id TEXT NOT NULL, created_at TEXT NOT NULL,
      PRIMARY KEY (uid, template_id, env))`),
  ]);
}
async function broOwned(db, uid, mode) {
  const { results } = await db.prepare(`SELECT template_id FROM brochure_entitlements WHERE uid = ? AND env = ?`).bind(uid, mode).all();
  return results.map(r => r.template_id).filter(id => BRO_PREMIUM.includes(id));
}
/* the right to a template, only for an order that is COMPLETED and belongs to this user */
function broGrant(db, uid, mode, orderId, templateId, nowIso) {
  return db.prepare(`INSERT OR IGNORE INTO brochure_entitlements (uid, template_id, env, order_id, created_at)
    SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM brochure_orders WHERE order_id = ? AND uid = ? AND env = ? AND status = 'COMPLETED')`)
    .bind(uid, templateId, mode, orderId, nowIso, orderId, uid, mode);
}

async function handleBro(request, env, path, ctx) {
  const mode = broMode(env, request);

  if (path === '/api/brochure/config' && request.method === 'GET') {
    const pp = broPaypal(env, mode);
    const ready = mode !== 'off' && !!(pp.id && pp.secret);
    return json({ sales: ready ? mode : 'off', clientId: ready ? pp.id : null, currency: BRO_CURRENCY, price: BRO_PRICE, premium: BRO_PREMIUM });
  }

  // sales off: nothing is read from or written to D1, no PayPal call
  if (mode === 'off') return json({ error: 'SALES_OFF', message: 'شراء القوالب غير مفعّل حاليًا.' }, 503);
  const pp = broPaypal(env, mode);
  if (!pp.id || !pp.secret) return json({ error: 'PAYPAL_NOT_CONFIGURED', message: 'الدفع غير مُفعّل حاليًا.' }, 503);

  const user = await broUser(request, env, mode);
  if (!user) return json({ error: 'AUTH_REQUIRED', message: 'سجّل الدخول بحساب Google أولًا.' }, 401);
  if (!user.google) return json({ error: 'GOOGLE_REQUIRED', message: 'الشراء يتطلب تسجيل الدخول بحساب Google.' }, 403);
  await ensureBroTables(env.DB);

  if (path === '/api/brochure/entitlements' && request.method === 'GET') {
    return json({ owned: await broOwned(env.DB, user.uid, mode) });
  }

  // ============ create the PayPal order (price from BRO_PRICE only) ============
  if (path === '/api/brochure/create-order' && request.method === 'POST') {
    const body = await readJson(request);
    const templateId = String(body.template || '');
    if (!BRO_PREMIUM.includes(templateId)) return json({ error: 'UNKNOWN_TEMPLATE', message: 'هذا القالب ليس من قوالب Premium.' }, 400);
    if ((await broOwned(env.DB, user.uid, mode)).includes(templateId)) {
      return json({ error: 'ALREADY_OWNED', owned: [templateId], message: 'اشتريت هذا القالب من قبل.' }, 409);
    }
    const ref = crypto.randomUUID();
    const r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: 'brochure-' + templateId, custom_id: ref, description: 'Brochure template: ' + templateId + ' (permanent licence)',
        amount: { currency_code: BRO_CURRENCY, value: BRO_PRICE },
      }],
      application_context: { shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW', brand_name: 'merabti.com' },
    }, { 'PayPal-Request-Id': 'brochure-create-' + ref });
    logBro(r.ok && r.data.id ? 'create-order ok' : 'create-order FAILED', { mode, template: templateId, status: r.status,
      debugId: r.debugId, orderId: r.data.id || null, error: r.ok ? null : paypalError(r.data) });
    if (!r.ok || !/^[A-Z0-9]{8,32}$/.test(String(r.data.id || ''))) {
      return json({ error: 'CREATE_FAILED', message: 'تعذّر إنشاء الطلب، حاول مرة أخرى.' }, 502);
    }
    await env.DB.prepare(`INSERT INTO brochure_orders (order_id, ref, uid, template_id, amount, currency, status, env, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'CREATED', ?, ?)`)
      .bind(r.data.id, ref, user.uid, templateId, BRO_PRICE, BRO_CURRENCY, mode, new Date().toISOString()).run();
    return json({ id: r.data.id });
  }

  // ============ capture + checks + right in D1 (once per order) ============
  if (path === '/api/brochure/capture-order' && request.method === 'POST') {
    const body = await readJson(request);
    const orderId = String(body.orderId || '');
    if (!/^[A-Z0-9]{8,32}$/.test(orderId)) return json({ error: 'BAD_ORDER', message: 'رقم الطلب غير صالح.' }, 400);
    const row = await env.DB.prepare(`SELECT * FROM brochure_orders WHERE order_id = ? AND env = ?`).bind(orderId, mode).first();
    if (!row) return json({ error: 'UNKNOWN_ORDER', message: 'الطلب غير موجود.' }, 404);
    if (row.uid !== user.uid) {
      logBro('capture-order WRONG USER', { mode, orderId });
      return json({ error: 'NOT_YOUR_ORDER', message: 'هذا الطلب لا يخص حسابك.' }, 403);
    }
    if (row.status === 'COMPLETED') {   // already done (retry, double click): same answer; the right is re-checked idempotently
      await broGrant(env.DB, user.uid, mode, orderId, row.template_id, row.completed_at || new Date().toISOString()).run();
      return json({ ok: true, orderId, template: row.template_id, owned: await broOwned(env.DB, user.uid, mode) });
    }
    if (row.status !== 'CREATED') return json({ error: 'ORDER_CLOSED', message: 'هذا الطلب مغلق. راسلنا برقم الطلب: ' + orderId }, 409);

    let r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders/' + orderId + '/capture', null, { 'PayPal-Request-Id': 'brochure-capture-' + orderId });
    const issue = r.data && r.data.details && r.data.details[0] && r.data.details[0].issue;
    logBro(r.ok ? 'capture-order ok' : 'capture-order FAILED', { mode, orderId, status: r.status, debugId: r.debugId,
      issue: issue || null, order: r.ok ? orderSummary(r.data) : null });
    if (!r.ok && issue === 'ORDER_ALREADY_CAPTURED') r = await cardsPaypalCall(pp, 'GET', '/v2/checkout/orders/' + orderId);
    else if (!r.ok) {
      if (issue === 'INSTRUMENT_DECLINED') return json({ error: 'INSTRUMENT_DECLINED', message: 'رُفضت وسيلة الدفع، اختر وسيلة أخرى.' }, 402);
      return json({ error: 'CAPTURE_FAILED', message: 'لم يكتمل الدفع، لم يُخصم أي مبلغ. حاول مرة أخرى.' }, 502);
    }

    const order = r.data || {};
    const unit = (order.purchase_units || [])[0] || {};
    const capture = ((unit.payments || {}).captures || [])[0] || {};
    const amount = capture.amount || {};
    if (order.id !== orderId || order.status !== 'COMPLETED' || capture.status !== 'COMPLETED' || !capture.id) {
      logBro('capture-order NOT COMPLETED', { mode, orderId, order: orderSummary(order) });
      return json({ error: 'NOT_COMPLETED', message: capture.status === 'PENDING'
        ? 'الدفع قيد المراجعة لدى PayPal. سيُفتح القالب بعد اكتماله، رقم الطلب: ' + orderId : 'لم يكتمل الدفع. حاول مرة أخرى.' }, 402);
    }
    const refOk = unit.custom_id === row.ref || capture.custom_id === row.ref;
    if (!refOk || amount.currency_code !== BRO_CURRENCY || amount.currency_code !== row.currency ||
        toCents(amount.value) !== toCents(BRO_PRICE) || toCents(amount.value) !== toCents(row.amount)) {
      logBro('capture-order MISMATCH', { mode, orderId, refOk, amount, expected: row.amount + ' ' + row.currency });
      await env.DB.prepare(`UPDATE brochure_orders SET status = 'MISMATCH' WHERE order_id = ? AND status = 'CREATED'`).bind(orderId).run();
      alertLater(ctx, env, 'order:' + orderId, { what: 'قوالب المطويات: المبلغ المدفوع ' + (amount.value || '?') + ' ' + (amount.currency_code || '') +
        ' لا يطابق سعر القالب ' + row.template_id, orderId, bookId: 'brochure-' + row.template_id, issue: 'AMOUNT_MISMATCH', debugId: r.debugId, status: r.status });
      return json({ error: 'AMOUNT_MISMATCH', message: 'المبلغ المدفوع لا يطابق سعر القالب. راسلنا برقم الطلب: ' + orderId }, 400);
    }

    // one capture → one right, in ONE transaction (D1 batch): the order is marked COMPLETED once,
    // capture_id is UNIQUE (the same PayPal payment can never serve two orders), the right is idempotent.
    const nowIso = new Date().toISOString();
    try {
      const res = await env.DB.batch([
        env.DB.prepare(`UPDATE brochure_orders SET status = 'COMPLETED', capture_id = ?, completed_at = ?
          WHERE order_id = ? AND status <> 'COMPLETED'`).bind(capture.id, nowIso, orderId),
        broGrant(env.DB, user.uid, mode, orderId, row.template_id, nowIso),
      ]);
      if (res[0].meta && res[0].meta.changes === 1) logBro('right saved', { mode, orderId, template: row.template_id });
    } catch (e) {
      logBro('capture-order DUPLICATE CAPTURE ID', { mode, orderId, captureId: capture.id, error: String(e && e.message || e) });
      return json({ error: 'DUPLICATE', message: 'عملية الدفع هذه مسجّلة من قبل.' }, 409);
    }
    return json({ ok: true, orderId, template: row.template_id, owned: await broOwned(env.DB, user.uid, mode) });
  }

  return null;
}

/* =====================================================================
   QR Code tool: Premium codes without the site link ($1.99 per code, PayPal) — tools/qr-generator
     GET  /api/qr/config         → { sales, clientId, currency, price, premium[] }            (no sign-in)
     GET  /api/qr/codes          → { codes: [{ id, design, data, logo, createdAt }] }        (the account's paid codes)
     POST /api/qr/create-order   { design, data, logo } → { id }                             (PayPal order made here)
     POST /api/qr/capture-order  { orderId } → { ok, orderId, code }
   Every route but config needs "Authorization: Bearer <Firebase ID token>" (the site's sign-in, checked here).
   One payment = one code: the exact content (design + vCard text + centre logo) is stored with the order and,
   once PayPal confirms the capture HERE (status, amount, currency, custom_id, owner), saved in qr_codes for that
   account. The page can download that code without the site link at any time; any change = a new code = a new payment.
   QR_SALES (wrangler var): "off" (default) | "sandbox" (PAYPAL_SANDBOX_CLIENT_ID + secret PAYPAL_SANDBOX_SECRET)
   | "live" (the site's PayPal app) — "live" is honoured ONLY on QR_LIVE_HOSTS: the production Worker and, at the
   owner's request (2026-11-16, to test a real purchase), the claude-test preview.
   Test-only overrides, honoured ONLY when QR_SALES = "sandbox": QR_PAYPAL_API (PayPal mock), QR_TEST_JWKS (test signer).
===================================================================== */
const QR_PREMIUM = ['violet', 'ticket', 'gold', 'emerald', 'ocean', 'rose', 'minimal', 'neon', 'islamic'];
const QR_PRICE = '1.99';
const QR_CURRENCY = 'USD';
const QR_LIVE_HOSTS = ['dr.merabti.workers.dev', 'claude-test-dr.merabti.workers.dev'];
const QR_MAX_DATA = 3000;          // characters of vCard text
const QR_MAX_LOGO = 400000;        // characters of the logo data URL (PNG, max 320 px in the page)

function qrMode(env, request) {
  const m = String(env.QR_SALES || 'off').toLowerCase();
  if (m === 'live') return request && QR_LIVE_HOSTS.includes(new URL(request.url).hostname) ? 'live' : 'off';
  return m === 'sandbox' ? 'sandbox' : 'off';
}
function qrPaypal(env, mode) {
  if (mode === 'live') return { mode, api: 'https://api-m.paypal.com', id: env.PAYPAL_CLIENT_ID, secret: env.PAYPAL_SECRET };
  if (mode === 'sandbox') return { mode, api: env.QR_PAYPAL_API || 'https://api-m.sandbox.paypal.com',
    id: env.PAYPAL_SANDBOX_CLIENT_ID, secret: env.PAYPAL_SANDBOX_SECRET };
  return { mode };
}
async function qrUser(request, env, mode) {
  const claims = await firebaseClaims(request, async () =>
    (mode === 'sandbox' && env.QR_TEST_JWKS ? JSON.parse(env.QR_TEST_JWKS).keys || [] : googleKeys()));
  return claims ? { uid: claims.sub } : null;
}
/* one JSON line per step, never the payer's details nor the code's content */
function logQr(step, info) {
  console.log('[qr] ' + step + ' ' + JSON.stringify(Object.assign({ step }, info)));
}
async function ensureQrTables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS qr_code_orders (
      order_id TEXT PRIMARY KEY, ref TEXT NOT NULL UNIQUE, uid TEXT NOT NULL, design TEXT NOT NULL, spec TEXT NOT NULL,
      amount TEXT NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL,
      capture_id TEXT UNIQUE, env TEXT NOT NULL, created_at TEXT NOT NULL, completed_at TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS qr_codes (
      order_id TEXT PRIMARY KEY, uid TEXT NOT NULL, design TEXT NOT NULL, spec TEXT NOT NULL, env TEXT NOT NULL, created_at TEXT NOT NULL)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS qr_codes_uid ON qr_codes (uid, env)`),
  ]);
}
/* the code bought: exact vCard text + centre logo, checked and written in one canonical form */
function qrSpec(body) {
  const data = String(body.data || '');
  if (data.length < 20 || data.length > QR_MAX_DATA || !/^BEGIN:VCARD\n/.test(data) || !/\nEND:VCARD$/.test(data)) return null;
  if (/merabti\.com/i.test(data.split('\n').filter((l) => /^URL:/.test(l)).join(''))) return null;   // the paid code is the one without the site
  let logo = null;
  const l = body.logo;
  if (l && l.type === 'text') {
    const t = String(l.text || '').trim();
    if (!t || [...t].length > 2) return null;
    logo = { type: 'text', text: t };
  } else if (l && l.type === 'image') {
    const src = String(l.src || '');
    if (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(src) || src.length > QR_MAX_LOGO) return null;
    logo = { type: 'image', src };
  } else if (l) return null;
  return JSON.stringify({ data, logo });
}
function qrCodeOut(row) {
  const s = JSON.parse(row.spec);
  return { id: row.order_id, design: row.design, data: s.data, logo: s.logo || null, createdAt: row.created_at };
}
function qrSaveCode(db, uid, mode, orderId, nowIso) {
  return db.prepare(`INSERT OR IGNORE INTO qr_codes (order_id, uid, design, spec, env, created_at)
    SELECT order_id, uid, design, spec, env, ? FROM qr_code_orders WHERE order_id = ? AND uid = ? AND env = ? AND status = 'COMPLETED'`)
    .bind(nowIso, orderId, uid, mode);
}

async function handleQr(request, env, path, ctx) {
  const mode = qrMode(env, request);

  if (path === '/api/qr/config' && request.method === 'GET') {
    const pp = qrPaypal(env, mode);
    const ready = mode !== 'off' && !!(pp.id && pp.secret);
    return json({ sales: ready ? mode : 'off', clientId: ready ? pp.id : null, currency: QR_CURRENCY, price: QR_PRICE, premium: QR_PREMIUM });
  }

  // sales off: nothing is read from or written to D1, no PayPal call
  if (mode === 'off') return json({ error: 'SALES_OFF', message: 'الدفع غير مفعّل حاليًا.' }, 503);
  const pp = qrPaypal(env, mode);
  if (!pp.id || !pp.secret) return json({ error: 'PAYPAL_NOT_CONFIGURED', message: 'الدفع غير مُفعّل حاليًا.' }, 503);
  const user = await qrUser(request, env, mode);
  if (!user) return json({ error: 'AUTH_REQUIRED', message: 'سجّل الدخول أولًا.' }, 401);
  await ensureQrTables(env.DB);

  // ============ the account's paid codes ============
  if (path === '/api/qr/codes' && request.method === 'GET') {
    const { results } = await env.DB.prepare(`SELECT * FROM qr_codes WHERE uid = ? AND env = ? ORDER BY created_at DESC LIMIT 200`)
      .bind(user.uid, mode).all();
    return json({ codes: results.map(qrCodeOut) });
  }

  // ============ create the PayPal order for one exact code (price from QR_PRICE only) ============
  if (path === '/api/qr/create-order' && request.method === 'POST') {
    const body = await readJson(request);
    const design = String(body.design || '');
    if (!QR_PREMIUM.includes(design)) return json({ error: 'UNKNOWN_DESIGN', message: 'هذا التصميم ليس من التصاميم المدفوعة.' }, 400);
    const spec = qrSpec(body);
    if (!spec) return json({ error: 'BAD_CODE', message: 'بيانات الرمز غير صالحة.' }, 400);
    const owned = await env.DB.prepare(`SELECT * FROM qr_codes WHERE uid = ? AND env = ? AND design = ? AND spec = ?`)
      .bind(user.uid, mode, design, spec).first();
    if (owned) return json({ error: 'ALREADY_OWNED', code: qrCodeOut(owned), message: 'اشتريت هذا الرمز من قبل، يمكنك تحميله من «أكوادي».' }, 409);
    const ref = crypto.randomUUID();
    const r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: 'qr-' + design, custom_id: ref, description: 'QR code (' + design + ') without the site link: PNG + SVG',
        amount: { currency_code: QR_CURRENCY, value: QR_PRICE },
      }],
      application_context: { shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW', brand_name: 'merabti.com' },
    }, { 'PayPal-Request-Id': 'qr-create-' + ref });
    logQr(r.ok && r.data.id ? 'create-order ok' : 'create-order FAILED', { mode, design, status: r.status,
      debugId: r.debugId, orderId: r.data.id || null, error: r.ok ? null : paypalError(r.data) });
    if (!r.ok || !/^[A-Z0-9]{8,32}$/.test(String(r.data.id || ''))) {
      return json({ error: 'CREATE_FAILED', message: 'تعذّر إنشاء الطلب، حاول مرة أخرى.' }, 502);
    }
    await env.DB.prepare(`INSERT INTO qr_code_orders (order_id, ref, uid, design, spec, amount, currency, status, env, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'CREATED', ?, ?)`)
      .bind(r.data.id, ref, user.uid, design, spec, QR_PRICE, QR_CURRENCY, mode, new Date().toISOString()).run();
    return json({ id: r.data.id });
  }

  // ============ capture + checks + the code saved in the account (once per order) ============
  if (path === '/api/qr/capture-order' && request.method === 'POST') {
    const body = await readJson(request);
    const orderId = String(body.orderId || '');
    if (!/^[A-Z0-9]{8,32}$/.test(orderId)) return json({ error: 'BAD_ORDER', message: 'رقم الطلب غير صالح.' }, 400);
    const row = await env.DB.prepare(`SELECT * FROM qr_code_orders WHERE order_id = ? AND env = ?`).bind(orderId, mode).first();
    if (!row) return json({ error: 'UNKNOWN_ORDER', message: 'الطلب غير موجود.' }, 404);
    if (row.uid !== user.uid) {
      logQr('capture-order WRONG USER', { mode, orderId });
      return json({ error: 'NOT_YOUR_ORDER', message: 'هذا الطلب لا يخص حسابك.' }, 403);
    }
    const codeOf = async () => {
      const c = await env.DB.prepare(`SELECT * FROM qr_codes WHERE order_id = ? AND uid = ?`).bind(orderId, user.uid).first();
      return c ? qrCodeOut(c) : null;
    };
    if (row.status === 'COMPLETED') {   // already done (retry, double click, page reloaded): same answer
      await qrSaveCode(env.DB, user.uid, mode, orderId, row.completed_at || new Date().toISOString()).run();
      return json({ ok: true, orderId, code: await codeOf() });
    }
    if (row.status !== 'CREATED') return json({ error: 'ORDER_CLOSED', message: 'هذا الطلب مغلق. راسلنا برقم الطلب: ' + orderId }, 409);

    let r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders/' + orderId + '/capture', null, { 'PayPal-Request-Id': 'qr-capture-' + orderId });
    const issue = r.data && r.data.details && r.data.details[0] && r.data.details[0].issue;
    logQr(r.ok ? 'capture-order ok' : 'capture-order FAILED', { mode, orderId, status: r.status, debugId: r.debugId,
      issue: issue || null, order: r.ok ? orderSummary(r.data) : null });
    if (!r.ok && issue === 'ORDER_ALREADY_CAPTURED') r = await cardsPaypalCall(pp, 'GET', '/v2/checkout/orders/' + orderId);
    else if (!r.ok) {
      if (issue === 'INSTRUMENT_DECLINED') return json({ error: 'INSTRUMENT_DECLINED', message: 'رُفضت وسيلة الدفع، اختر وسيلة أخرى.' }, 402);
      if (issue === 'ORDER_NOT_APPROVED') return json({ error: 'NOT_COMPLETED', message: 'لم يكتمل الدفع.' }, 402);
      alertLater(ctx, env, 'order:' + orderId, { what: 'رموز QR: فشل تأكيد الدفع', orderId, bookId: 'qr-' + row.design,
        issue: issue || 'CAPTURE_FAILED', debugId: r.debugId, status: r.status });
      return json({ error: 'CAPTURE_FAILED', message: 'لم يكتمل الدفع، لم يُخصم أي مبلغ. حاول مرة أخرى.' }, 502);
    }

    const order = r.data || {};
    const unit = (order.purchase_units || [])[0] || {};
    const capture = ((unit.payments || {}).captures || [])[0] || {};
    const amount = capture.amount || {};
    if (order.id !== orderId || order.status !== 'COMPLETED' || capture.status !== 'COMPLETED' || !capture.id) {
      logQr('capture-order NOT COMPLETED', { mode, orderId, order: orderSummary(order) });
      return json({ error: 'NOT_COMPLETED', message: capture.status === 'PENDING'
        ? 'الدفع قيد المراجعة لدى PayPal، رقم الطلب: ' + orderId : 'لم يكتمل الدفع. حاول مرة أخرى.' }, 402);
    }
    const refOk = unit.custom_id === row.ref || capture.custom_id === row.ref;
    if (!refOk || amount.currency_code !== QR_CURRENCY || amount.currency_code !== row.currency ||
        toCents(amount.value) !== toCents(QR_PRICE) || toCents(amount.value) !== toCents(row.amount)) {
      logQr('capture-order MISMATCH', { mode, orderId, refOk, amount, expected: row.amount + ' ' + row.currency });
      await env.DB.prepare(`UPDATE qr_code_orders SET status = 'MISMATCH' WHERE order_id = ? AND status = 'CREATED'`).bind(orderId).run();
      alertLater(ctx, env, 'order:' + orderId, { what: 'رموز QR: المبلغ المدفوع ' + (amount.value || '?') + ' ' + (amount.currency_code || '') +
        ' لا يطابق السعر', orderId, bookId: 'qr-' + row.design, issue: 'AMOUNT_MISMATCH', debugId: r.debugId, status: r.status });
      return json({ error: 'AMOUNT_MISMATCH', message: 'المبلغ المدفوع لا يطابق السعر. راسلنا برقم الطلب: ' + orderId }, 400);
    }

    // one capture → one code, in ONE transaction: order COMPLETED once (capture_id UNIQUE), code saved in the account
    const nowIso = new Date().toISOString();
    try {
      const res = await env.DB.batch([
        env.DB.prepare(`UPDATE qr_code_orders SET status = 'COMPLETED', capture_id = ?, completed_at = ?
          WHERE order_id = ? AND status <> 'COMPLETED'`).bind(capture.id, nowIso, orderId),
        qrSaveCode(env.DB, user.uid, mode, orderId, nowIso),
      ]);
      if (res[0].meta && res[0].meta.changes === 1) logQr('code saved', { mode, orderId, design: row.design });
    } catch (e) {
      logQr('capture-order DUPLICATE CAPTURE ID', { mode, orderId, captureId: capture.id, error: String(e && e.message || e) });
      return json({ error: 'DUPLICATE', message: 'عملية الدفع هذه مسجّلة من قبل.' }, 409);
    }
    return json({ ok: true, orderId, code: await codeOf() });
  }

  return null;
}

/* =====================================================================
   Lesson-plan generator Premium templates (tools/lesson-plan-generator) — independent from the books, cards, CV and QR.
   One template = one permanent purchase at LP_PRICE (no packs). The 16 free templates are not sold.
     GET  /api/lesson/config         → { sales, clientId, currency, price, premium[] }      (no sign-in)
     GET  /api/lesson/entitlements   → { owned[] }
     POST /api/lesson/create-order   { template } → { id }                (PayPal order made here)
     POST /api/lesson/capture-order  { orderId }  → { ok, orderId, template, owned[] }
   Every route except config needs "Authorization: Bearer <Firebase ID token>" (the site's account, checked here).
   LP_SALES (wrangler var): "off" (default: nothing is sold, nothing is written),
   "sandbox" (PAYPAL_SANDBOX_CLIENT_ID + secret PAYPAL_SANDBOX_SECRET) or
   "live" (the site's PayPal app) — "live" is honoured ONLY on LP_LIVE_HOSTS (the production Worker):
   a preview version such as claude-test-dr.merabti.workers.dev stays "off" (the page then runs a demo).
   Test-only overrides, honoured ONLY when LP_SALES = "sandbox": LP_PAYPAL_API (PayPal mock), LP_TEST_JWKS (test signer).
===================================================================== */
const LP_PREMIUM = ['algebra', 'geometry', 'mechanics', 'circuit', 'atom', 'manuscript', 'chronicle', 'agora', 'calligraphy', 'lexicon',
  'royal', 'andalus', 'dashboard', 'blueprint', 'cahier', 'editorial', 'oasis', 'botanica', 'swiss', 'kids'];
const LP_PRICE = '1.99';
const LP_CURRENCY = 'USD';
const LP_LIVE_HOSTS = ['dr.merabti.workers.dev'];

function lpMode(env, request) {
  const m = String(env.LP_SALES || 'off').toLowerCase();
  if (m === 'live') return request && LP_LIVE_HOSTS.includes(new URL(request.url).hostname) ? 'live' : 'off';
  return m === 'sandbox' ? 'sandbox' : 'off';
}
function lpPaypal(env, mode) {
  if (mode === 'live') return { mode, api: 'https://api-m.paypal.com', id: env.PAYPAL_CLIENT_ID, secret: env.PAYPAL_SECRET };
  if (mode === 'sandbox') return { mode, api: env.LP_PAYPAL_API || 'https://api-m.sandbox.paypal.com',
    id: env.PAYPAL_SANDBOX_CLIENT_ID, secret: env.PAYPAL_SANDBOX_SECRET };
  return { mode };
}
async function lpUser(request, env, mode) {
  const claims = await firebaseClaims(request, () =>
    (mode === 'sandbox' && env.LP_TEST_JWKS ? JSON.parse(env.LP_TEST_JWKS).keys || [] : googleKeys()));
  return claims ? { uid: claims.sub } : null;
}
/* one JSON line per step, never the payer's details */
function logLp(step, info) {
  console.log('[lesson] ' + step + ' ' + JSON.stringify(Object.assign({ step }, info)));
}
async function ensureLpTables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS lp_orders (
      order_id TEXT PRIMARY KEY, ref TEXT NOT NULL UNIQUE, uid TEXT NOT NULL, template_id TEXT NOT NULL,
      amount TEXT NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL,
      capture_id TEXT UNIQUE, env TEXT NOT NULL, created_at TEXT NOT NULL, completed_at TEXT)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS lp_entitlements (
      uid TEXT NOT NULL, template_id TEXT NOT NULL, env TEXT NOT NULL, order_id TEXT NOT NULL, created_at TEXT NOT NULL,
      PRIMARY KEY (uid, template_id, env))`),
  ]);
}
async function lpOwned(db, uid, mode) {
  const { results } = await db.prepare(`SELECT template_id FROM lp_entitlements WHERE uid = ? AND env = ?`).bind(uid, mode).all();
  return results.map(r => r.template_id).filter(id => LP_PREMIUM.includes(id));
}
/* the right to a template, only for an order that is COMPLETED and belongs to this user */
function lpGrant(db, uid, mode, orderId, templateId, nowIso) {
  return db.prepare(`INSERT OR IGNORE INTO lp_entitlements (uid, template_id, env, order_id, created_at)
    SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM lp_orders WHERE order_id = ? AND uid = ? AND env = ? AND status = 'COMPLETED')`)
    .bind(uid, templateId, mode, orderId, nowIso, orderId, uid, mode);
}

async function handleLesson(request, env, path, ctx) {
  const mode = lpMode(env, request);

  if (path === '/api/lesson/config' && request.method === 'GET') {
    const pp = lpPaypal(env, mode);
    const ready = mode !== 'off' && !!(pp.id && pp.secret);
    return json({ sales: ready ? mode : 'off', clientId: ready ? pp.id : null, currency: LP_CURRENCY, price: LP_PRICE, premium: LP_PREMIUM });
  }

  // sales off: nothing is read from or written to D1, no PayPal call
  if (mode === 'off') return json({ error: 'SALES_OFF', message: 'شراء القوالب غير مفعّل حاليًا.' }, 503);
  const pp = lpPaypal(env, mode);
  if (!pp.id || !pp.secret) return json({ error: 'PAYPAL_NOT_CONFIGURED', message: 'الدفع غير مُفعّل حاليًا.' }, 503);

  const user = await lpUser(request, env, mode);
  if (!user) return json({ error: 'AUTH_REQUIRED', message: 'سجّل الدخول أولًا.' }, 401);
  await ensureLpTables(env.DB);

  if (path === '/api/lesson/entitlements' && request.method === 'GET') {
    return json({ owned: await lpOwned(env.DB, user.uid, mode) });
  }

  // ============ create the PayPal order (price from LP_PRICE only) ============
  if (path === '/api/lesson/create-order' && request.method === 'POST') {
    const body = await readJson(request);
    const templateId = String(body.template || '');
    if (!LP_PREMIUM.includes(templateId)) return json({ error: 'UNKNOWN_TEMPLATE', message: 'هذا القالب ليس من قوالب Premium.' }, 400);
    if ((await lpOwned(env.DB, user.uid, mode)).includes(templateId)) {
      return json({ error: 'ALREADY_OWNED', owned: [templateId], message: 'اشتريت هذا القالب من قبل.' }, 409);
    }
    const ref = crypto.randomUUID();
    const r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: 'lesson-' + templateId, custom_id: ref, description: 'Lesson plan template: ' + templateId + ' (permanent licence)',
        amount: { currency_code: LP_CURRENCY, value: LP_PRICE },
      }],
      application_context: { shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW', brand_name: 'merabti.com' },
    }, { 'PayPal-Request-Id': 'lesson-create-' + ref });
    logLp(r.ok && r.data.id ? 'create-order ok' : 'create-order FAILED', { mode, template: templateId, status: r.status,
      debugId: r.debugId, orderId: r.data.id || null, error: r.ok ? null : paypalError(r.data) });
    if (!r.ok || !/^[A-Z0-9]{8,32}$/.test(String(r.data.id || ''))) {
      return json({ error: 'CREATE_FAILED', message: 'تعذّر إنشاء الطلب، حاول مرة أخرى.' }, 502);
    }
    await env.DB.prepare(`INSERT INTO lp_orders (order_id, ref, uid, template_id, amount, currency, status, env, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 'CREATED', ?, ?)`)
      .bind(r.data.id, ref, user.uid, templateId, LP_PRICE, LP_CURRENCY, mode, new Date().toISOString()).run();
    return json({ id: r.data.id });
  }

  // ============ capture + checks + right in D1 (once per order) ============
  if (path === '/api/lesson/capture-order' && request.method === 'POST') {
    const body = await readJson(request);
    const orderId = String(body.orderId || '');
    if (!/^[A-Z0-9]{8,32}$/.test(orderId)) return json({ error: 'BAD_ORDER', message: 'رقم الطلب غير صالح.' }, 400);
    const row = await env.DB.prepare(`SELECT * FROM lp_orders WHERE order_id = ? AND env = ?`).bind(orderId, mode).first();
    if (!row) return json({ error: 'UNKNOWN_ORDER', message: 'الطلب غير موجود.' }, 404);
    if (row.uid !== user.uid) {
      logLp('capture-order WRONG USER', { mode, orderId });
      return json({ error: 'NOT_YOUR_ORDER', message: 'هذا الطلب لا يخص حسابك.' }, 403);
    }
    if (row.status === 'COMPLETED') {   // already done (retry, double click): same answer; the right is re-checked idempotently
      await lpGrant(env.DB, user.uid, mode, orderId, row.template_id, row.completed_at || new Date().toISOString()).run();
      return json({ ok: true, orderId, template: row.template_id, owned: await lpOwned(env.DB, user.uid, mode) });
    }
    if (row.status !== 'CREATED') return json({ error: 'ORDER_CLOSED', message: 'هذا الطلب مغلق. راسلنا برقم الطلب: ' + orderId }, 409);

    let r = await cardsPaypalCall(pp, 'POST', '/v2/checkout/orders/' + orderId + '/capture', null, { 'PayPal-Request-Id': 'lesson-capture-' + orderId });
    const issue = r.data && r.data.details && r.data.details[0] && r.data.details[0].issue;
    logLp(r.ok ? 'capture-order ok' : 'capture-order FAILED', { mode, orderId, status: r.status, debugId: r.debugId,
      issue: issue || null, order: r.ok ? orderSummary(r.data) : null });
    if (!r.ok && issue === 'ORDER_ALREADY_CAPTURED') r = await cardsPaypalCall(pp, 'GET', '/v2/checkout/orders/' + orderId);
    else if (!r.ok) {
      if (issue === 'INSTRUMENT_DECLINED') return json({ error: 'INSTRUMENT_DECLINED', message: 'رُفضت وسيلة الدفع، اختر وسيلة أخرى.' }, 402);
      alertLater(ctx, env, 'order:' + orderId, { what: 'قوالب مذكرة الأستاذ: فشل تأكيد الدفع (capture-order) للقالب ' + row.template_id,
        orderId, bookId: 'lesson-' + row.template_id, issue: issue || null, debugId: r.debugId, status: r.status, env: mode });
      return json({ error: 'CAPTURE_FAILED', message: 'لم يكتمل الدفع، لم يُخصم أي مبلغ. حاول مرة أخرى.' }, 502);
    }

    const order = r.data || {};
    const unit = (order.purchase_units || [])[0] || {};
    const capture = ((unit.payments || {}).captures || [])[0] || {};
    const amount = capture.amount || {};
    if (order.id !== orderId || order.status !== 'COMPLETED' || capture.status !== 'COMPLETED' || !capture.id) {
      logLp('capture-order NOT COMPLETED', { mode, orderId, order: orderSummary(order) });
      return json({ error: 'NOT_COMPLETED', message: capture.status === 'PENDING'
        ? 'الدفع قيد المراجعة لدى PayPal. سيُفتح القالب بعد اكتماله، رقم الطلب: ' + orderId : 'لم يكتمل الدفع. حاول مرة أخرى.' }, 402);
    }
    const refOk = unit.custom_id === row.ref || capture.custom_id === row.ref;
    if (!refOk || amount.currency_code !== LP_CURRENCY || amount.currency_code !== row.currency ||
        toCents(amount.value) !== toCents(LP_PRICE) || toCents(amount.value) !== toCents(row.amount)) {
      logLp('capture-order MISMATCH', { mode, orderId, refOk, amount, expected: row.amount + ' ' + row.currency });
      await env.DB.prepare(`UPDATE lp_orders SET status = 'MISMATCH' WHERE order_id = ? AND status = 'CREATED'`).bind(orderId).run();
      alertLater(ctx, env, 'order:' + orderId, { what: 'قوالب مذكرة الأستاذ: المبلغ المدفوع ' + (amount.value || '?') + ' ' + (amount.currency_code || '') +
        ' لا يطابق سعر القالب ' + row.template_id, orderId, bookId: 'lesson-' + row.template_id, issue: 'AMOUNT_MISMATCH', debugId: r.debugId, status: r.status, env: mode });
      return json({ error: 'AMOUNT_MISMATCH', message: 'المبلغ المدفوع لا يطابق سعر القالب. راسلنا برقم الطلب: ' + orderId }, 400);
    }

    // one capture → one right, in ONE transaction (D1 batch): the order is marked COMPLETED once,
    // capture_id is UNIQUE (the same PayPal payment can never serve two orders), the right is idempotent.
    const nowIso = new Date().toISOString();
    try {
      const res = await env.DB.batch([
        env.DB.prepare(`UPDATE lp_orders SET status = 'COMPLETED', capture_id = ?, completed_at = ?
          WHERE order_id = ? AND status <> 'COMPLETED'`).bind(capture.id, nowIso, orderId),
        lpGrant(env.DB, user.uid, mode, orderId, row.template_id, nowIso),
      ]);
      if (res[0].meta && res[0].meta.changes === 1) logLp('right saved', { mode, orderId, template: row.template_id });
    } catch (e) {
      logLp('capture-order DUPLICATE CAPTURE ID', { mode, orderId, captureId: capture.id, error: String(e && e.message || e) });
      return json({ error: 'DUPLICATE', message: 'عملية الدفع هذه مسجّلة من قبل.' }, 409);
    }
    return json({ ok: true, orderId, template: row.template_id, owned: await lpOwned(env.DB, user.uid, mode) });
  }

  return null;
}

/* =====================================================================
   Free books (/api/free/*): the four Excel books are free to download for a signed-in
   user, plus an optional "support the author" PayPal payment. Independent from the paid
   books (BOOK_CATALOG, /api/paypal/*, /api/download/*), which are untouched.
     POST /api/free/download      { bookId }  → { url, expiresIn, left }     (Firebase sign-in)
     GET  /api/free/file/:token               → the PDF (R2), signed, 5 min, one use
     GET  /api/free/config                    → { clientId, env, min, max, amounts }
     POST /api/free/support-seen              → { show }  (true once per user per day)
     POST /api/free/support-order  { amount } → { id }    (PayPal order, USD 1–100)
     POST /api/free/support-capture { orderId } → { ok }
     GET  /api/free/stats                     → downloads per book + reader list (admins only)
     POST /api/free/hit           { bookId }  → { ok }   (no sign-in: a click on a direct PDF link, see FREE_DIRECT)
     GET  /api/free/counts                    → { min, counts: { bookId: n } }  (only n > FREE_COUNT_MIN)
   Download counts shown on the pages: the books above = links actually used (free_downloads.used_at);
   the direct books (PDF in the repo) = one count per visitor per book per day (free_hits, the visitor is a
   salted hash of the IP and the day, never the IP itself).
   Files stay as they are in R2 (root of bucket merabtibooks). Secret FREE_SIGN_SECRET
   (dashboard) signs the temporary links. Test-only: FREE_TEST_JWKS (never set in production).
===================================================================== */
const FREE_BOOKS = {
  'excel-functions': { title: 'موسوعة دوال إكسل – الجزء الأول', file: 'Excel-Functions.pdf' },
  'excel-vba':       { title: 'الإبداع مع Excel VBA',           file: 'Ibdaa-VBA.pdf' },
  'excel-shortcuts': { title: 'الفأرة أكلها القط',              file: 'Mouse-Excel.pdf' },
  'excel-kingdom-1': { title: 'مملكة الخلايا — الجزء الأول',     file: 'Mamlaka-Excel.pdf' },
};
// free books whose PDF is a plain link in the repo (books/<id>/files/…): counted by POST /api/free/hit
const FREE_DIRECT = ['bac-math-summary', 'word-shortcuts', 'python', 'english-claudio', 'computer', 'bem-math'];
const FREE_COUNT_MIN = 50;       // a count is shown only above this
const FREE_PER_DAY = 3;          // downloads per account, per book, per day (UTC)
const FREE_LINK_SECONDS = 300;   // a temporary link lives 5 minutes
const SUPPORT_MIN = 1, SUPPORT_MAX = 100;

function logFree(step, info) { console.log('[free] ' + step + ' ' + JSON.stringify(Object.assign({ step }, info))); }

async function ensureFreeTables(db) {
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS free_downloads (
      id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT NOT NULL, email TEXT, book_id TEXT NOT NULL,
      day TEXT NOT NULL, created_at TEXT NOT NULL, used_at TEXT)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS free_dl_idx ON free_downloads (uid, book_id, day)`),
    db.prepare(`CREATE TABLE IF NOT EXISTS free_hits (
      book_id TEXT NOT NULL, day TEXT NOT NULL, visitor TEXT NOT NULL, PRIMARY KEY (book_id, day, visitor))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS free_support_seen (uid TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (uid, day))`),
    db.prepare(`CREATE TABLE IF NOT EXISTS free_support (
      order_id TEXT PRIMARY KEY, uid TEXT NOT NULL, email TEXT, amount TEXT NOT NULL, currency TEXT NOT NULL,
      status TEXT NOT NULL, capture_id TEXT UNIQUE, env TEXT, created_at TEXT NOT NULL, completed_at TEXT)`),
  ]);
}

async function freeUser(request, env) {
  const claims = await firebaseClaims(request, async () => {
    if (env.FREE_TEST_JWKS) return JSON.parse(env.FREE_TEST_JWKS).keys || [];
    return googleKeys();
  });
  return claims ? { uid: claims.sub, email: String(claims.email || '').slice(0, 200) } : null;
}

function b64urlStr(bytes) {
  let s = ''; for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function freeSign(env, payload) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(env.FREE_SIGN_SECRET),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64urlStr(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload))));
}
function sameStr(a, b) {
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
function dayKey() { return new Date().toISOString().slice(0, 10); }

async function isFreeAdmin(request, user) {
  // users/{uid}.isAdmin, read with the user's own token (same rule as the rest of the site)
  const auth = request.headers.get('Authorization') || '';
  const r = await fetch('https://firestore.googleapis.com/v1/projects/' + FIREBASE_PROJECT +
    '/databases/(default)/documents/users/' + encodeURIComponent(user.uid), { headers: { Authorization: auth } });
  if (!r.ok) return false;
  const d = await r.json().catch(() => ({}));
  return !!(d.fields && d.fields.isAdmin && d.fields.isAdmin.booleanValue === true);
}

function freeError(status, title, text) { return downloadError(status, title, text); }

async function handleFree(request, env, path, ctx) {
  const origin = new URL(request.url).origin;

  // ---------- the temporary file link (no sign-in header: the signed link is the proof) ----------
  const fm = path.match(/^\/api\/free\/file\/([A-Za-z0-9_-]{20,300})\.([A-Za-z0-9_-]{20,64})$/);
  if (fm && (request.method === 'GET' || request.method === 'HEAD')) {
    if (!env.FREE_SIGN_SECRET) return freeError(503, 'التحميل غير مفعّل', 'حاول لاحقًا.');
    if (!sameStr(await freeSign(env, fm[1]), fm[2])) return freeError(403, 'رابط غير صالح', 'ارجع إلى صفحة الكتاب واضغط «تحميل مجاني».');
    let p;
    try { p = JSON.parse(new TextDecoder().decode(b64urlBytes(fm[1]))); } catch (e) { return freeError(403, 'رابط غير صالح', 'ارجع إلى صفحة الكتاب.'); }
    const book = FREE_BOOKS[p.b];
    if (!book || !(p.e > Math.floor(Date.now() / 1000))) {
      return freeError(410, 'انتهت صلاحية الرابط', 'الرابط صالح بضع دقائق فقط. ارجع إلى صفحة الكتاب واضغط «تحميل مجاني» من جديد.');
    }
    const headers = { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${book.file}"`,
      'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
    if (request.method === 'HEAD') {
      const h = await env.BOOKS.head(book.file);
      return h ? new Response(null, { headers: Object.assign({ 'Content-Length': String(h.size) }, headers) })
               : freeError(500, 'الملف غير متاح مؤقتًا', 'حاول لاحقًا.');
    }
    await ensureFreeTables(env.DB);
    const obj = await env.BOOKS.get(book.file);
    if (!obj) {
      logFree('file MISSING in R2', { bookId: p.b, file: book.file });
      alertLater(ctx, env, 'free:' + p.b + ':' + hourKey(), { what: 'كتاب مجاني: الملف غير موجود في R2 (' + book.file + ')', bookId: p.b, issue: 'R2_FILE_MISSING' });
      return freeError(500, 'الملف غير متاح مؤقتًا', 'حدث خطأ من جهتنا، راسلنا على ' + CONTACT_EMAIL);
    }
    // one use per link
    const upd = await env.DB.prepare(`UPDATE free_downloads SET used_at = ? WHERE id = ? AND used_at IS NULL`)
      .bind(new Date().toISOString(), p.i).run();
    if (!upd.meta || upd.meta.changes !== 1) {
      try { await obj.body.cancel(); } catch (e) {}
      return freeError(410, 'الرابط استُعمل من قبل', 'كل رابط يعمل مرة واحدة. ارجع إلى صفحة الكتاب واضغط «تحميل مجاني».');
    }
    return new Response(obj.body, { headers: Object.assign({ 'Content-Length': String(obj.size) }, headers) });
  }

  // health check: open https://dr.merabti.workers.dev/api/free/health — booleans and variable NAMES only, never a value
  if (path === '/api/free/health' && request.method === 'GET') {
    const names = Object.keys(env).filter(k => /free|sign/i.test(k));
    const files = {};
    for (const [id, b] of Object.entries(FREE_BOOKS)) files[id] = env.BOOKS ? !!(await env.BOOKS.head(b.file)) : false;
    return json({ signingSecretSet: !!env.FREE_SIGN_SECRET, signingSecretLength: String(env.FREE_SIGN_SECRET || '').length,
      similarVariableNames: names, r2Bound: !!env.BOOKS, d1Bound: !!env.DB, filesInR2: files, host: new URL(request.url).host });
  }

  // ---------- public download counts ----------
  if (path === '/api/free/hit' && request.method === 'POST') {
    const body = await readJson(request);
    const bookId = String(body.bookId || '');
    if (!FREE_DIRECT.includes(bookId)) return json({ error: 'UNKNOWN_BOOK' }, 400);
    await ensureFreeTables(env.DB);
    const day = dayKey();
    const ip = request.headers.get('CF-Connecting-IP') || '';
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(day + '|' + ip + '|' + (env.FREE_SIGN_SECRET || 'free')));
    const visitor = [...new Uint8Array(digest)].slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
    await env.DB.prepare(`INSERT OR IGNORE INTO free_hits (book_id, day, visitor) VALUES (?, ?, ?)`).bind(bookId, day, visitor).run();
    return json({ ok: true });
  }

  if (path === '/api/free/counts' && request.method === 'GET') {
    await ensureFreeTables(env.DB);
    const [a, b] = await env.DB.batch([
      env.DB.prepare(`SELECT book_id, COUNT(*) AS n FROM free_downloads WHERE used_at IS NOT NULL GROUP BY book_id`),
      env.DB.prepare(`SELECT book_id, COUNT(*) AS n FROM free_hits GROUP BY book_id`),
    ]);
    const counts = {};
    for (const r of [...(a.results || []), ...(b.results || [])]) {
      if ((FREE_BOOKS[r.book_id] || FREE_DIRECT.includes(r.book_id)) && r.n > FREE_COUNT_MIN) counts[r.book_id] = r.n;
    }
    return json({ min: FREE_COUNT_MIN, counts });
  }

  if (path === '/api/free/config' && request.method === 'GET') {
    if (!env.PAYPAL_CLIENT_ID) return json({ error: 'PAYPAL_NOT_CONFIGURED' }, 503);
    return json({ clientId: env.PAYPAL_CLIENT_ID, env: env.PAYPAL_ENV || 'sandbox', currency: 'USD',
      min: SUPPORT_MIN, max: SUPPORT_MAX, amounts: [2, 5, 10] });
  }

  // ---------- everything below needs the site's sign-in ----------
  const user = await freeUser(request, env);
  if (!user) return json({ error: 'SIGN_IN_REQUIRED', message: 'سجّل الدخول بحساب الموقع أولاً.' }, 401);
  await ensureFreeTables(env.DB);

  if (path === '/api/free/download' && request.method === 'POST') {
    if (!env.FREE_SIGN_SECRET) return json({ error: 'NOT_CONFIGURED', message: 'التحميل غير مفعّل حاليًا.' }, 503);
    const body = await readJson(request);
    const bookId = String(body.bookId || '');
    const book = FREE_BOOKS[bookId];
    if (!book) return json({ error: 'UNKNOWN_BOOK', message: 'الكتاب غير موجود.' }, 400);
    const head = env.BOOKS ? await env.BOOKS.head(book.file) : null;
    if (!head) {
      logFree('download FILE MISSING', { bookId, file: book.file });
      alertLater(ctx, env, 'free:' + bookId + ':' + hourKey(), { what: 'كتاب مجاني: الملف غير موجود في R2 (' + book.file + ')', bookId, issue: 'R2_FILE_MISSING' });
      return json({ error: 'FILE_MISSING', message: 'الملف غير متاح مؤقتًا، حاول لاحقًا.' }, 503);
    }
    const now = new Date(), day = dayKey();
    // the daily limit is checked and the row written in one statement
    const ins = await env.DB.prepare(`INSERT INTO free_downloads (uid, email, book_id, day, created_at)
      SELECT ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM free_downloads WHERE uid = ? AND book_id = ? AND day = ?) < ?`)
      .bind(user.uid, user.email, bookId, day, now.toISOString(), user.uid, bookId, day, FREE_PER_DAY).run();
    if (!ins.meta || ins.meta.changes !== 1) {
      return json({ error: 'DAILY_LIMIT', message: 'وصلت إلى الحد اليومي (' + FREE_PER_DAY + ' تحميلات لكل كتاب). حاول غدًا.' }, 429);
    }
    const id = ins.meta.last_row_id;
    const exp = Math.floor(now.getTime() / 1000) + FREE_LINK_SECONDS;
    const payload = b64urlStr(new TextEncoder().encode(JSON.stringify({ b: bookId, i: id, e: exp, n: randomToken().slice(0, 12) })));
    const url = origin + '/api/free/file/' + payload + '.' + await freeSign(env, payload);
    const row = await env.DB.prepare(`SELECT COUNT(*) AS c FROM free_downloads WHERE uid = ? AND book_id = ? AND day = ?`).bind(user.uid, bookId, day).first();
    logFree('download link', { bookId, id });
    return json({ ok: true, url, expiresIn: FREE_LINK_SECONDS, left: Math.max(0, FREE_PER_DAY - (row ? row.c : 0)) });
  }

  if (path === '/api/free/support-seen' && request.method === 'POST') {
    const r = await env.DB.prepare(`INSERT OR IGNORE INTO free_support_seen (uid, day) VALUES (?, ?)`).bind(user.uid, dayKey()).run();
    return json({ show: !!(r.meta && r.meta.changes === 1) });
  }

  if (path === '/api/free/support-order' && request.method === 'POST') {
    if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_SECRET) return json({ error: 'PAYPAL_NOT_CONFIGURED', message: 'الدفع عبر PayPal غير مُفعّل حاليًا.' }, 503);
    const body = await readJson(request);
    const raw = String(body.amount == null ? '' : body.amount).trim();
    const v = /^\d{1,3}(\.\d{1,2})?$/.test(raw) ? parseFloat(raw) : NaN;
    if (!(v >= SUPPORT_MIN && v <= SUPPORT_MAX)) {
      return json({ error: 'BAD_AMOUNT', message: 'المبلغ من ' + SUPPORT_MIN + ' إلى ' + SUPPORT_MAX + ' دولار.' }, 400);
    }
    const amount = v.toFixed(2);
    const r = await paypalCall(env, 'POST', '/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [{ reference_id: 'support', custom_id: 'support:' + user.uid, description: 'Support the author — merabti.com',
        amount: { currency_code: 'USD', value: amount } }],
      application_context: { shipping_preference: 'NO_SHIPPING', user_action: 'PAY_NOW', brand_name: 'merabti.com' },
    });
    logFree(r.ok && r.data.id ? 'support create-order ok' : 'support create-order FAILED', {
      status: r.status, debugId: r.debugId, orderId: r.data.id || null, error: r.ok ? null : paypalError(r.data) });
    if (!r.ok || !r.data.id) return json({ error: 'CREATE_FAILED', message: 'تعذّر إنشاء الطلب، حاول مرة أخرى.' }, 502);
    await env.DB.prepare(`INSERT OR IGNORE INTO free_support (order_id, uid, email, amount, currency, status, env, created_at)
      VALUES (?, ?, ?, ?, 'USD', 'CREATED', ?, ?)`)
      .bind(r.data.id, user.uid, user.email, amount, env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox', new Date().toISOString()).run();
    return json({ id: r.data.id });
  }

  if (path === '/api/free/support-capture' && request.method === 'POST') {
    if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_SECRET) return json({ error: 'PAYPAL_NOT_CONFIGURED' }, 503);
    const body = await readJson(request);
    const orderId = String(body.orderId || '');
    if (!/^[A-Z0-9]{8,32}$/.test(orderId)) return json({ error: 'BAD_ORDER', message: 'رقم الطلب غير صالح.' }, 400);
    const row = await env.DB.prepare(`SELECT * FROM free_support WHERE order_id = ? AND uid = ?`).bind(orderId, user.uid).first();
    if (!row) return json({ error: 'UNKNOWN_ORDER', message: 'الطلب غير موجود.' }, 404);
    if (row.status === 'COMPLETED') return json({ ok: true, orderId });
    let r = await paypalCall(env, 'POST', '/v2/checkout/orders/' + orderId + '/capture', null, { 'PayPal-Request-Id': 'support-' + orderId });
    const issue = r.data && r.data.details && r.data.details[0] && r.data.details[0].issue;
    logFree(r.ok ? 'support capture ok' : 'support capture FAILED', { orderId, status: r.status, debugId: r.debugId, issue: issue || null });
    if (!r.ok && issue === 'ORDER_ALREADY_CAPTURED') r = await paypalCall(env, 'GET', '/v2/checkout/orders/' + orderId);
    else if (!r.ok) {
      return json({ error: issue === 'INSTRUMENT_DECLINED' ? 'INSTRUMENT_DECLINED' : 'CAPTURE_FAILED',
        message: issue === 'INSTRUMENT_DECLINED' ? 'رُفضت وسيلة الدفع، اختر وسيلة أخرى.' : 'لم يكتمل الدفع، لم يُخصم أي مبلغ.' }, issue === 'INSTRUMENT_DECLINED' ? 402 : 502);
    }
    const unit = ((r.data || {}).purchase_units || [])[0] || {};
    const cap = ((unit.payments || {}).captures || [])[0] || {};
    const amt = cap.amount || {};
    if (r.data.status !== 'COMPLETED' || cap.status !== 'COMPLETED') return json({ error: 'NOT_COMPLETED', message: 'لم يكتمل الدفع.' }, 402);
    if (unit.custom_id !== 'support:' + user.uid || amt.currency_code !== 'USD' || toCents(amt.value) !== toCents(row.amount)) {
      logFree('support capture MISMATCH', { orderId, amount: amt });
      return json({ error: 'MISMATCH', message: 'تعذّر التحقق من الدفع. راسلنا برقم الطلب: ' + orderId }, 400);
    }
    try {
      await env.DB.prepare(`UPDATE free_support SET status = 'COMPLETED', capture_id = ?, completed_at = ? WHERE order_id = ? AND status <> 'COMPLETED'`)
        .bind(cap.id || '', new Date().toISOString(), orderId).run();
    } catch (e) { logFree('support capture DUPLICATE', { orderId }); }
    return json({ ok: true, orderId });
  }

  if (path === '/api/free/stats' && request.method === 'GET') {
    if (!(await isFreeAdmin(request, user))) return json({ error: 'FORBIDDEN' }, 403);
    const perBook = await env.DB.prepare(`SELECT book_id, COUNT(*) AS downloads, COUNT(DISTINCT uid) AS readers FROM free_downloads GROUP BY book_id`).all();
    const list = await env.DB.prepare(`SELECT email, book_id, created_at FROM free_downloads ORDER BY id DESC LIMIT 2000`).all();
    const sup = await env.DB.prepare(`SELECT COUNT(*) AS n, COALESCE(SUM(CAST(amount AS REAL)),0) AS total FROM free_support WHERE status = 'COMPLETED' AND env = 'live'`).first();
    return json({ perBook: perBook.results, downloads: list.results, support: sup });
  }

  return null;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // ============ Free books: sign-in download with a temporary link + optional support (independent) ============
    if (path.startsWith('/api/free/')) {
      if (request.method === 'OPTIONS') return cardsPreflight(request);
      let res;
      try {
        res = await handleFree(request, env, path, ctx);
      } catch (e) {
        console.log('[free] route error ' + path + ' ' + (e && e.stack || e));
        res = json({ error: 'SERVER_ERROR', message: 'حدث خطأ في الخادم، حاول مرة أخرى.' }, 500);
      }
      const out = withCors(request, res || json({ error: 'NOT_FOUND' }, 404));
      out.headers.set('Cache-Control', path === '/api/free/counts' && out.status === 200 ? 'public, max-age=300' : 'no-store');
      return out;
    }

    // ============ Lesson-plan generator Premium templates (independent from the books, cards, CV and QR) ============
    if (path.startsWith('/api/lesson/')) {
      if (request.method === 'OPTIONS') return cardsPreflight(request);
      let res;
      try {
        res = await handleLesson(request, env, path, ctx);
      } catch (e) {
        console.log('[lesson] route error ' + path + ' ' + (e && e.stack || e));
        res = json({ error: 'SERVER_ERROR', message: 'حدث خطأ في الخادم، حاول مرة أخرى.' }, 500);
      }
      const out = withCors(request, res || json({ error: 'NOT_FOUND' }, 404));
      out.headers.set('Cache-Control', 'no-store');
      return out;
    }

    // ============ QR Code tool: clean Premium designs (independent from the books, cards and CV) ============
    if (path.startsWith('/api/qr/')) {
      if (request.method === 'OPTIONS') return cardsPreflight(request);
      let res;
      try {
        res = await handleQr(request, env, path, ctx);
      } catch (e) {
        console.log('[qr] route error ' + path + ' ' + (e && e.stack || e));
        res = json({ error: 'SERVER_ERROR', message: 'حدث خطأ في الخادم، حاول مرة أخرى.' }, 500);
      }
      const out = withCors(request, res || json({ error: 'NOT_FOUND' }, 404));
      out.headers.set('Cache-Control', 'no-store');
      return out;
    }

    // ============ Brochure maker Premium templates (independent from the books, cards, CV and QR) ============
    if (path.startsWith('/api/brochure/')) {
      if (request.method === 'OPTIONS') return cardsPreflight(request);
      let res;
      try {
        res = await handleBro(request, env, path, ctx);
      } catch (e) {
        console.log('[brochure] route error ' + path + ' ' + (e && e.stack || e));
        res = json({ error: 'SERVER_ERROR', message: 'حدث خطأ في الخادم، حاول مرة أخرى.' }, 500);
      }
      const out = withCors(request, res || json({ error: 'NOT_FOUND' }, 404));
      out.headers.set('Cache-Control', 'no-store');
      return out;
    }

    // ============ Invoice generator Premium templates (independent from the books, cards, CV and QR) ============
    if (path.startsWith('/api/invoice/')) {
      if (request.method === 'OPTIONS') return cardsPreflight(request);
      let res;
      try {
        res = await handleInv(request, env, path, ctx);
      } catch (e) {
        console.log('[invoice] route error ' + path + ' ' + (e && e.stack || e));
        res = json({ error: 'SERVER_ERROR', message: 'حدث خطأ في الخادم، حاول مرة أخرى.' }, 500);
      }
      const out = withCors(request, res || json({ error: 'NOT_FOUND' }, 404));
      out.headers.set('Cache-Control', 'no-store');
      return out;
    }

    // ============ CV builder Premium templates (independent from the books and the cards) ============
    if (path.startsWith('/api/cv/')) {
      if (request.method === 'OPTIONS') return cardsPreflight(request);
      let res;
      try {
        res = await handleCv(request, env, path, ctx);
      } catch (e) {
        console.log('[cv] route error ' + path + ' ' + (e && e.stack || e));
        res = json({ error: 'SERVER_ERROR', message: 'حدث خطأ في الخادم، حاول مرة أخرى.' }, 500);
      }
      const out = withCors(request, res || json({ error: 'NOT_FOUND' }, 404));
      out.headers.set('Cache-Control', 'no-store');
      return out;
    }

    // ============ Business-card Premium templates (independent from the books) ============
    if (path.startsWith('/api/cards/')) {
      if (request.method === 'OPTIONS') return cardsPreflight(request);
      let res;
      try {
        res = await handleCards(request, env, path, ctx);
      } catch (e) {
        console.log('[cards] route error ' + path + ' ' + (e && e.stack || e));
        res = json({ error: 'SERVER_ERROR', message: 'حدث خطأ في الخادم، حاول مرة أخرى.' }, 500);
      }
      const out = withCors(request, res || json({ error: 'NOT_FOUND' }, 404));
      out.headers.set('Cache-Control', 'no-store');
      return out;
    }

    // ============ PayPal + تحميل الكتب ============
    if (path.startsWith('/api/paypal/') || path.startsWith('/api/download/')) {
      if (request.method === 'OPTIONS') return corsPreflight(request);
      const reqCopy = request.method === 'POST' ? request.clone() : null;   // for the alert if something throws
      let res;
      try {
        res = await handlePaypal(request, env, path, ctx);
      } catch (e) {
        console.log('[paypal] route error ' + path + ' ' + (e && e.stack || e));
        if (path === '/api/paypal/create-order' || path === '/api/paypal/capture-order' || path.startsWith('/api/download/')) {
          const sent = reqCopy ? await readJson(reqCopy) : {};
          const errOrder = /^[A-Z0-9]{8,32}$/.test(String(sent.orderId || '')) ? String(sent.orderId) : '';
          const errBook = BOOK_CATALOG[sent.bookId] ? String(sent.bookId) : '';
          // one per order; without an order, one per route + book and hour (the message can differ every time)
          alertLater(ctx, env, errOrder ? 'order:' + errOrder
            : 'server:' + path.replace(/[a-f0-9]{64}$/, 'token') + ':' + errBook + ':' + hourKey(), {
            what: 'خطأ في الخادم (' + path.replace(/[a-f0-9]{64}$/, '…') + ')', orderId: errOrder, bookId: errBook,
            issue: String(e && e.message || e).slice(0, 200),
          });
        }
        res = json({ error: 'SERVER_ERROR', message: 'حدث خطأ في الخادم، حاول مرة أخرى.' }, 500);
      }
      return withCors(request, res || json({ error: 'NOT_FOUND' }, 404));
    }

    // ============ إنشاء استبيان ============
    if (path === '/api/surveys' && request.method === 'POST') {
      await ensureTables(env.DB);
      const body = await request.json();
      if (!body.title || !Array.isArray(body.questions) || body.questions.length === 0) {
        return json({ error: 'بيانات ناقصة' }, 400);
      }
      const id = uid();
      await env.DB.prepare(
        `INSERT INTO surveys (id, title, description, color, thanks_message, questions, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        id, body.title, body.description || '', body.color || '#2F5770',
        body.thanksMessage || '', JSON.stringify(body.questions), new Date().toISOString()
      ).run();
      return json({ id });
    }

    // ============ تحديث استبيان موجود ============
    const updMatch = path.match(/^\/api\/surveys\/([a-zA-Z0-9]+)$/);
    if (updMatch && request.method === 'PUT') {
      await ensureTables(env.DB);
      const body = await request.json();
      await env.DB.prepare(
        `UPDATE surveys SET title=?, description=?, color=?, thanks_message=?, questions=? WHERE id=?`
      ).bind(
        body.title, body.description || '', body.color || '#2F5770',
        body.thanksMessage || '', JSON.stringify(body.questions), updMatch[1]
      ).run();
      return json({ ok: true });
    }

    // ============ جلب استبيان ============
    if (updMatch && request.method === 'GET') {
      await ensureTables(env.DB);
      const row = await env.DB.prepare(`SELECT * FROM surveys WHERE id = ?`).bind(updMatch[1]).first();
      if (!row) return json({ error: 'غير موجود' }, 404);
      return json({
        id: row.id, title: row.title, description: row.description,
        color: row.color || '#2F5770', thanksMessage: row.thanks_message || '',
        questions: JSON.parse(row.questions),
      });
    }

    // ============ حذف استبيان ============
    if (updMatch && request.method === 'DELETE') {
      await ensureTables(env.DB);
      await env.DB.prepare(`DELETE FROM surveys WHERE id = ?`).bind(updMatch[1]).run();
      await env.DB.prepare(`DELETE FROM responses WHERE survey_id = ?`).bind(updMatch[1]).run();
      return json({ ok: true });
    }

    // ============ إرسال إجابة (يرجع رقم المستجيب) ============
    const respMatch = path.match(/^\/api\/surveys\/([a-zA-Z0-9]+)\/responses$/);
    if (respMatch && request.method === 'POST') {
      await ensureTables(env.DB);
      const body = await request.json();
      const survey = await env.DB.prepare(`SELECT id FROM surveys WHERE id = ?`).bind(respMatch[1]).first();
      if (!survey) return json({ error: 'الاستبيان غير موجود' }, 404);
      await env.DB.prepare(
        `INSERT INTO responses (id, survey_id, answers, created_at) VALUES (?, ?, ?, ?)`
      ).bind(uid(), respMatch[1], JSON.stringify(body.answers || {}), new Date().toISOString()).run();
      const countRow = await env.DB.prepare(
        `SELECT COUNT(*) as c FROM responses WHERE survey_id = ?`
      ).bind(respMatch[1]).first();
      return json({ ok: true, respondentNumber: countRow.c });
    }

    // ============ ملخص النتائج (تكرارات جاهزة) ============
    const resultsMatch = path.match(/^\/api\/surveys\/([a-zA-Z0-9]+)\/results$/);
    if (resultsMatch && request.method === 'GET') {
      await ensureTables(env.DB);
      const survey = await env.DB.prepare(`SELECT * FROM surveys WHERE id = ?`).bind(resultsMatch[1]).first();
      if (!survey) return json({ error: 'غير موجود' }, 404);
      const questions = JSON.parse(survey.questions);
      const { results: rows } = await env.DB.prepare(
        `SELECT answers FROM responses WHERE survey_id = ?`
      ).bind(resultsMatch[1]).all();

      const totalResponses = rows.length;
      const tally = {};
      questions.forEach(q => { tally[q.id] = {}; });
      const textAnswers = {};

      rows.forEach(r => {
        const answers = JSON.parse(r.answers);
        questions.forEach(q => {
          const val = answers[q.id];
          if (val === undefined || val === null || val === '') return;
          if (q.type === 'checkbox' && Array.isArray(val)) {
            val.forEach(v => { tally[q.id][v] = (tally[q.id][v] || 0) + 1; });
          } else if (['radio', 'dropdown', 'yesno', 'rating'].includes(q.type)) {
            tally[q.id][val] = (tally[q.id][val] || 0) + 1;
          } else {
            (textAnswers[q.id] = textAnswers[q.id] || []).push(val);
          }
        });
      });

      return json({
        title: survey.title, description: survey.description,
        color: survey.color || '#2F5770', totalResponses,
        questions: questions.map(q => ({
          id: q.id, title: q.title, type: q.type, section: q.section || null,
          tally: tally[q.id], textAnswers: textAnswers[q.id] || [],
        })),
      });
    }

    // ============ بيانات خام (للتصدير والإحصاء المتقدم) ============
    const rawMatch = path.match(/^\/api\/surveys\/([a-zA-Z0-9]+)\/raw$/);
    if (rawMatch && request.method === 'GET') {
      await ensureTables(env.DB);
      const survey = await env.DB.prepare(`SELECT * FROM surveys WHERE id = ?`).bind(rawMatch[1]).first();
      if (!survey) return json({ error: 'غير موجود' }, 404);
      const { results: rows } = await env.DB.prepare(
        `SELECT answers, created_at FROM responses WHERE survey_id = ? ORDER BY created_at ASC`
      ).bind(rawMatch[1]).all();
      return json({
        title: survey.title,
        questions: JSON.parse(survey.questions),
        responses: rows.map(r => ({ answers: JSON.parse(r.answers), created_at: r.created_at })),
      });
    }

    // ============ الرابط القديم لصفحة الكتب (services) ← /books ============
    if (path === '/services' || path === '/services/' || path === '/services.html') {
      return Response.redirect(url.origin + '/books' + url.search, 301);
    }

    // ============ خلاف ذلك: خدمة ملفات الموقع كما هي ============
    const assetRes = await env.ASSETS.fetch(request);
    // Unknown address: a real 404 status with the site's own 404 page (never a blank page, never a soft 404).
    if (assetRes.status === 404 && request.method === 'GET' && !path.startsWith('/api/')) {
      try {
        const nf = await env.ASSETS.fetch(new Request(new URL('/404.html', request.url)));
        if (nf.ok) return new Response(nf.body, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
      } catch (e) { /* fall through to the plain asset answer */ }
    }
    return assetRes;
  },
};
