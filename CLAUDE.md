# Notes for working on this site

## Tools with a fill panel (standing rule)

Every tool whose fill panel is made of collapsible sections (like `tools/admin-request/`)
uses the shared clarity files. A new tool of this kind must include them too:

```html
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="../../shared/form-clarity.css">   <!-- right after the tool's own CSS -->
...
<script src="../../shared/form-clarity.js" defer></script>      <!-- before the tool's app.js -->
```

Markup the shared rules expect (add these classes when a tool uses other names):

| Part | Class / attribute |
|---|---|
| list of sections | `.acc-group` (or `.accordion`) |
| one section | `.acc` with `style="--sc:<section colour>"` |
| open section | `.acc.open` |
| header / body | `.acc-head` / `.acc-body` |
| field that must not get a tick (e.g. own button at its end) | `.fc-no-tick` |

What the shared files do: open-section tint (`--tint`, 12%), other sections fade while one
is open, white fields with a clear grey border, focus border in the section colour, grey
examples / dark text, darker labels, green tick in filled fields. `form-clarity.js` only
marks filled fields (`.fc-filled`); it never changes a value.

Do not copy these rules into a tool's own stylesheet; change them in `shared/form-clarity.css`.

## Paid downloads (products.json)

Paid ready-made files (e.g. the lesson 3 workbook) go through one shared system. The site is static;
the backend is **Firebase Functions** (us-central1), outside this repo.

- `products.json` (site root): one entry per product — `id` (used in the page, e.g. `product: 'grades-manager'`
  in `lessons/excel-vba/data.js`), `serverId` (the product key of the Firebase Functions, e.g. `gradesManager`),
  `title`, `description` (+ `_en`), `image`, `priceDZD`, `priceUSD`, `gumroadUrl`.
- Page side: `shared/purchase.css` + `shared/purchase.js`, loaded after the Firebase compat SDK
  (app, auth, firestore, **functions**) and `firebase-init.js` → `MPurchase.open(id)`, `MPurchase.act(id)`,
  `MPurchase.download(id)`, `MPurchase.canDownload(id)`, `MPurchase.onChange(fn)`.
- DZD: callable `createSubscriptionCheckout({ product: serverId })` → `{ checkoutUrl }` (sign-in required first).
- Bought = Firestore `users/{uid}/purchases/{serverId}.paid === true` (written by the backend); admins = `users/{uid}.isAdmin`.
- Download: callable `getProductDownload({ product: serverId })` → `{ fileName, base64 }`, saved as a Blob;
  `permission-denied` = not bought → the purchase window opens. The file is never in the repo.
- Back from Chargily: `?paid=<serverId>` (wait for `paid` with onSnapshot) or `?payfail=1`.
- USD goes through the Gumroad overlay (`gumroadUrl`); Gumroad delivers the file itself.

## PayPal book sales (Cloudflare Worker, separate from products.json)

Paid books are sold for USD through PayPal. The pages are on GitHub Pages (merabti.com); the API runs on the
Cloudflare Worker `dr` (https://dr.merabti.workers.dev), called with its full URL (CORS: merabti.com,
www.merabti.com, claude-test-dr.merabti.workers.dev).

- `worker.js` → `BOOK_CATALOG` is the only place for USD price + R2 file (root of bucket `merabtibooks`).
  Id = the page folder (`data-book` on `#ppBox`), except the Word book:

  | id | page | file | USD |
  |---|---|---|---|
  | `word-book` | `books/word/` | `Thamoud-Book.pdf` | 6.00 |
  | `bac-math-100` | `books/bac-math-100/` | `Bac-Math-100.pdf` | 6.99 |
  | `excel-vba` | `books/excel-vba/` | `Ibdaa-VBA.pdf` | 7.99 |
  | `research` | `books/research/` | `IdeaToPub.pdf` | 7.99 |
  | `excel-kingdom-1` | `books/excel-kingdom-1/` | `Mamlaka-Excel.pdf` | 6.99 |
  | `excel-kingdom-2` | `books/excel-kingdom-2/` | `Mamlaka-Excel-2.pdf` | 6.99 |
  | `excel-shortcuts` | `books/excel-shortcuts/` | `Mouse-Excel.pdf` | 4.99 |
  | `shortcuts-wiki` | `books/shortcuts-wiki/` | `Wiki-Shortcuts.pdf` | 4.99 |
  | `macbook-shortcuts` | `books/macbook-shortcuts/` | `mac-shortcuts.pdf` | 7.99 |
  | `eng-cells-kingdom` | `books/eng-cells-kingdom/` | `Eng-Cells-Kingdom.pdf` | 9.99 |
  | `eng-vba` | `books/eng-vba/` | `Eng-VBA.pdf` | 7.99 |
  | `eng-encyclopedia` | `books/eng-encyclopedia/` | `Eng-Encyclopedia-Excel.pdf` | 7.99 |
  | `eng-excel-shortcuts` | `books/eng-excel-shortcuts/` | `Eng-Mouse-Excel.pdf` | 5.99 |

  Never reuse an Arabic book's file name for an English book (R2 objects are overwritten by name).
  Routes: `GET /api/paypal/config?bookId=` (no PayPal buttons if the file is not in R2),
  `POST /api/paypal/create-order {bookId}`, `POST /api/paypal/capture-order {orderId}`,
  `GET /api/download/:token` (7 days, 5 downloads).
- Page side (shared, in `books/word/`): `buy.js` (the two buttons «ادفع بالدولار» / «ادفع بالدينار» and their
  windows), `paypal.js` (PayPal buttons; sets every `[data-price="usd"]` / `usd.now` from the server price),
  `img/` (official PayPal / Visa / Mastercard logos), styles in `style.css`. Other pages load them as `../word/…`.
  Dinar = e-mail / WhatsApp (`#orderMail` / `#orderWa` in each page's own `app.js`; `data-wa-text` = BaridiMob message).
  A new paid book: catalog entry + copy the buy box and the two windows from `books/excel-vba/index.html`.
  A paid book with no preview yet: cover only (showcase), as `books/excel-kingdom-2/` was before its release.
- English books (`books/eng-…`, `<html lang="en">`, left to right): listed with `bookLang: 'en'` in `app.js` and shown
  under the "Eng" filter of the books page. The filter buttons are real pages: `merabti.com/eng-books`
  (`eng-books.html`; the old `Eng-books.html` only redirects here) and `merabti.com/AR-books` (`AR-books.html`), copies of `books.html` with `data-book-lang`
  on `<body>` (keep the three in step); `books.html` shows AR, `books.html?books=eng` still opens Eng. Shared files in
  `books/word/`: `book-en.js` (prices from `window.BOOK_EN` in the page, order windows, left-to-right flipbook)
  and `book-en.css`; `paypal.js` switches its messages to English on these pages.
- `wrangler.jsonc`: vars `PAYPAL_CLIENT_ID`, `PAYPAL_ENV` (`sandbox` | `live`), R2 binding `BOOKS` → `merabtibooks`.
  `PAYPAL_SECRET` is a dashboard secret — never in the repo.
- D1 table `paypal_orders` (created on first use).
- `paypal_orders.env` = `live` | `sandbox` (rows without it are older, from before 2026-11-05).
- Every PayPal call is logged as one `[paypal] <step> {json}` line: order ID, status, PayPal-Debug-Id and, on failure,
  PayPal's error fields only — never the payer (name, e-mail, address) or the full response. Workers Logs are on
  (`observability` in `wrangler.jsonc`) → Cloudflare → Workers & Pages → dr → Observability.
- E-mail alert on a failed create-order / capture-order / download (send_email binding `ALERT_EMAIL` →
  merabti.soufiane1@gmail.com, sender alerts@merabti.com, Cloudflare Email Routing). One e-mail per key in D1
  `paypal_alerts`: `order:<id>` / `download:<id>`; with no order ID, book + error + hour. Sent with `waitUntil`.
- `books/word/build-ad/` (PDF ad-page build tool) is not published (`.assetsignore`, `.vercelignore`).

## Free books (/api/free/*, worker.js "Free books")

`excel-functions`, `excel-vba`, `excel-shortcuts`, `excel-kingdom-1` are free (removed from `BOOK_CATALOG`; old buyers' tokens still
download via `FREE_BOOKS`). Pages load `books/word/free-book.js/.css` (`#freeBox data-free-book`, `#freeDl`). Download needs a Firebase
sign-in: `POST /api/free/download` → 5-minute signed one-use link (`GET /api/free/file/:token`), logged in D1 `free_downloads`
(3 per book per account per UTC day). Support: after the download starts, once a day per user (`support-seen`), PayPal USD 1–100
(`support-order` / `support-capture`, D1 `free_support`). `GET /api/free/stats` (admins). Secret `FREE_SIGN_SECRET` (dashboard).

Download counts («تم تحميله 1,250 مرة»), free books only, shown only above 50: `GET /api/free/counts` (public, cached 5 min) →
`{ counts }`, already filtered by the Worker (`FREE_COUNT_MIN`). Sign-in books count links actually used (`free_downloads.used_at`);
the six books with a plain PDF link (`FREE_DIRECT`: bac-math-summary, word-shortcuts, python, english-claudio, computer, bem-math)
send `POST /api/free/hit` on a click (D1 `free_hits`, one per visitor per book per day; the visitor is a salted hash of IP + day,
never the IP). Page side: `books/shared/dl-count.js` on all ten free pages (under the download button); books page cards: `bookCover()`
in app.js. `excel-functions` download is closed for now: `data-soon` on `#freeBox` (disabled «قريبًا» button, free-book.js does not bind
it) and `downloadSoon: true` on its app.js item («قريبًا» badge on the card, the page stays open for the preview).

## Icons (ICONS in app.js)

**Tool icons (soft 3D, sample under owner review)** — the `tools` items use `TOOL_ICONS` (app.js, after `ICON_DEFS`),
all drawn with the `I3D` kit: extruded solid + top-lit gradient (`t3-*` in `ICON_DEFS`) + ground shadow; one colour per
family: admin blue, calc green, edu orange, home purple, pdf red. A new tool icon is added there. Lettering inside icons
is Tajawal (the site font), never Arial or a system font (owner's rule); preview pictures for the owner are rendered with
Tajawal loaded too. The flat set below
still covers every other icon until the owner approves the 3D style for the rest.

One semi-flat set, based on the reference tools icon (`ICONS.tools` is that icon, its fills on the shared gradients).
A new icon must match:
`<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#07547f" stroke-width="1.6"
stroke-linecap="round" stroke-linejoin="round">…</g></svg>` — defaults on the inner `<g>` so page CSS cannot repaint it.
Fills are light vertical gradients written as `fill="url(#miX) <flat colour>"` (the flat colour shows if the
gradient is missing). `ICON_DEFS` in app.js (one hidden `<svg id="mi-defs">` added to every page that loads app.js)
holds them: `miD` dark `#064b79`, `miM` mid `#2389b8`, `miH` highlight `#75c6ed`, `miL` light `#b8ddf5`,
`miP` pale `#e2f2fc`; accents only to tell icons apart: `miG` green `#2f9e6e` (Excel, success), `miA` amber
`#f0b23e` (stars, coins, Power BI), `miC` coral `#e2694f` (PowerPoint, PDF, live), `miV` violet `#7b5fc4` (Access).
White details `#f5fbff`. No shadows, no PNG inside SVG, art inside 4–60 of the grid. Each item gets an icon that says
what it does (no sharing between unrelated tools). The home sections show the same `ICONS` large (`big: true`).
Copies outside app.js carry their own `<defs>`: `tools/text-to-numbers/app.js` (section icons) and the top bar
of `lessons/pc-solutions/index.html`.

## Logo

`logo-mark.png` (site root) is the only logo image for pages: the logo circle exactly as the home page shows it,
transparent outside the circle (made from `apple-touch-icon.png`, which keeps its job as the iOS / favicon icon —
it is a square with an extra rim and an off-centre circle, so it must not be shown as the logo).
Markup: `<img class="site-logo" src="…/logo-mark.png" alt="…">` in a square box, and the page links
`shared/site-logo.css` (after its own CSS). That file keeps the logo round, unstretched and without padding,
border, frame ring, shadow or filter, whatever the page's own logo rules say. CSS backgrounds use
`url(logo-mark.png) center/contain`.

## CV builder (tools/cv-builder)

- A template = one entry in `TPL` (app.js) + one page skeleton in `PAGES` + its CSS: `style.css` for the 14 free
  templates, `premium.css` for the Premium ones (maison, obsidian, atlas, vitrine, folio, apex, mosaic, orbit,
  ribbon, aurora). Premium = `premium: true` in `TPL` (`tplIsPremium(id)`).
- Exports & Premium templates ("Exports & Premium templates" block in app.js): editing and previewing need no
  account; every export goes through `requestExport('pdf' | 'print')` and needs a **Google** sign-in (free templates
  included; an e-mail/password account is asked to continue with Google). A Premium template is sold on its own,
  **$2.99, one permanent purchase per template, no packs**, through PayPal; rights come from the Worker
  (`/api/cv/*`, D1), never from the browser. Admins (`users/{uid}.isAdmin`, same rule as shared/purchase.js) export
  every template. Modes from `/api/cv/config`: live / sandbox · demo (sales off on the claude-test preview or
  localhost: nothing paid, nothing saved) · off (elsewhere). A paid but unconfirmed order is kept in
  localStorage `cvbuilder:pendingOrder` (with the uid) and re-captured on the next sign-in. No Paddle anywhere.
- Worker `/api/cv/*` (worker.js, "CV builder Premium templates"): `GET config` → `{ sales, clientId, currency, price,
  premium[] }`, `GET entitlements` → `{ owned[] }`, `POST create-order {template}` → `{ id }`,
  `POST capture-order {orderId}` → `{ ok, orderId, template, owned[] }`. Every route but config needs
  `Authorization: Bearer <Firebase ID token>` with `firebase.sign_in_provider = google.com` (token checked in the
  Worker with Google's keys). Price and catalogue only in the Worker (`CV_PRICE`, `CV_PREMIUM`). Capture checks
  order owner, status, amount, currency and custom_id; one capture = one right (D1 batch, UNIQUE capture_id).
  D1 tables `cv_orders`, `cv_entitlements` (created on first use, rows tagged `env` = live | sandbox).
  `CV_SALES` in wrangler.jsonc: **"live"** (approved by the owner 2026-11-11); "live" is honoured only on
  dr.merabti.workers.dev (`CV_LIVE_HOSTS`), so previews never take real payments; "sandbox" needs
  `PAYPAL_SANDBOX_CLIENT_ID` + secret `PAYPAL_SANDBOX_SECRET`. Test-only overrides (sandbox only):
  `CV_PAYPAL_API`, `CV_TEST_JWKS`.
- Page fill (auto-fit) is done by `renderPages`: it sets `--fs` (type), `--sp` (vertical spacing) and `--lh` (leading)
  on the page (and per column), then shares the air that is left as `--gx` (before a section) / `--ea` (after an entry).
  So template CSS writes font sizes as `calc(var(--fs) * Npx)` and vertical margins / paddings as
  `calc(var(--sp) * Npx)`; a fixed px value there = a template that does not fill its page.
  A header must grow with its content (min-height, never a fixed height with text in it).
- Text size control: untouched = automatic (the control shows the size in use); A− / A+ store `fontScale` +
  `fsManual`, then only the spacing adapts; the reset button gives the size back to the auto-fit.
- PDF = html2canvas: colours inside SVG are literal hex (computed in JS: `palette`, `PREMIUM_VARS`, `ico`), no
  `clip-path`, `filter`, `writing-mode` or `background-clip:text`; Arabic is never letter-spaced or upper-cased.
- Class names set by the layout engine on blocks: `first` (section start), `es` (entry start), `nl` (not the last
  piece of its section), `top` / `end` (first / last block of a column on a page) — do not reuse them for anything else.

## QR Code tool designs (tools/qr-generator)

- 10 designs in `designs.js` (`DESIGNS`): `classic` (free, no branding, the old look) + 9 Premium (violet, ticket, gold,
  emerald, ocean, rose, minimal, neon, islamic). The code is drawn by qr-code-styling (vendored, fixed version:
  `vendor/qr-code-styling.js` v1.9.2), **error correction "H" always**; each design adds its frame in one SVG.
  Preview, strip, PNG and SVG all come from that same SVG (`QRDesigns.render` → `toPngBlob`).
- Scan rules (checked with jsQR + ZXing): the code sits on a light plate with a clear margin; dark modules only;
  no big smooth gradients behind the plate (block-based decoders misread them at high resolution: dark frames are
  flat colours); no concentric ornament near the code (it looks like a finder pattern); finder rings and centres of
  matching shapes (`rounded`/`square`/`classy-rounded`, never a square ring with a round centre); the centre logo
  hides whole modules (library `hideBackgroundDots`). A new design must pass the same scan test before release.
- Frame text uses system fonts (an SVG drawn as an image cannot load web fonts). Arabic is never letter-spaced.
- Classic: free, no account. Premium designs: a sign-in is needed to download them (the site's Firebase account,
  Google popup; `requireUser()` in app.js). Their free download adds the site INSIDE the code, not on the frame —
  `withSite()` (designs.js, via `opts.branded`) adds `URL:https://merabti.com` to the vCard.
- One payment ($1.99, PayPal) = one exact code without the site link: design + vCard text + centre logo. Download
  (or the PayPal button) on a Premium design opens a floating window: PayPal, or "free download with the site link".
  After the capture the code is saved in the account and its PNG (4×, 2400 px) + SVG download at once; "My codes"
  (`#myCodesBtn`) lists the account's codes to download again or open in the editor. Any change = a new code = a new
  payment (`specKey()`: a code is drawn without the site link only when it matches a paid one exactly).
- Worker `/api/qr/*` (worker.js, "QR Code tool"): `GET config` (no sign-in) → `{ sales, clientId, currency, price,
  premium[] }`; with `Authorization: Bearer <Firebase ID token>`: `GET codes` → `{ codes: [{ id, design, data, logo,
  createdAt }] }`, `POST create-order { design, data, logo }` → `{ id }` (409 `ALREADY_OWNED` + `code` for the same
  code), `POST capture-order { orderId }` → `{ ok, orderId, code }`. Price and catalogue only in the Worker
  (`QR_PRICE`, `QR_PREMIUM`); the code is checked (`qrSpec`: a vCard, never the site link, logo = 1–2 letters or a
  PNG data URL ≤ 400 kB); capture checks owner, status, amount, currency and custom_id; UNIQUE capture_id; D1 tables
  `qr_code_orders`, `qr_codes` (created on first use, `env` = live | sandbox). A paid but unconfirmed order is kept in
  localStorage `qrgen:pending` (with the uid) and captured again on the next visit.
- `QR_SALES` in wrangler.jsonc: **"live"** (owner, 2026-11-15/16); honoured only on `QR_LIVE_HOSTS` =
  dr.merabti.workers.dev **and the claude-test preview** (claude-test-dr.merabti.workers.dev: real payments there,
  on the owner's request to test a real purchase). The page runs a demo (simulated payment) only on localhost.
- Frames carry no text at all ("Scan me" and the printed site name were removed on request): only a small ornament.
- Classic is always the design selected when the page opens (the last choice is not restored).
- Premium centre logo: a button over the middle of the big preview (`#logoHot`, placed from `render().hot`) opens
  `#logoPop`: upload an image (resized to max 320 px PNG in the browser) or type 1–2 letters (drawn on the design's
  `accent`). It applies to every Premium design (`opts.logo` of `QRDesigns.render`), downloads included; nothing is
  sent anywhere. Without it, designs keep their own logo (violet M, rose heart, islamic star) or none.
- The strip is `dir="ltr"` in every language (fixed order); the download row too (buttons do not move).
  It is not a scrolling list: one number (`pos`) drives transform / opacity of 10 absolutely placed cards, pointer
  events (mouse + touch, `touch-action: pan-y`) move it 1:1, release snaps (with a small fling). Thumbnails are small
  PNG bitmaps (168 px) made from each design's SVG; the big preview stays SVG.
- Form fields: `unicode-bidi: plaintext` on every field, so Latin values sit on the left and Arabic on the right.

## Brochure maker Premium templates (tools/brochure-generator)

- 12 free templates in `TEMPLATES` (app.js) + 10 Premium in `premium.js` (`window.BROCHURE_PREMIUM`: `templates`, fr/en
  `samples` in the order of `K`, `deco(W, helpers)`), merged by app.js; styles in `premium.css` (after style.css).
  Premium ids: lux, clinic, academy, tech, solar, realty, kids, wedding, travel, islamic. A template may set
  `fontH` (heading font, CSS `--fh`) and `badge:{ar,fr,en}`. Decorations are drawn for any panel width W (tri 374,
  bi 561, Z 280.5, A5 559) with literal colours; gradient ids come from `h.uid()`. Same PDF rules as the CV builder
  (html2canvas: no clip-path / filter / background-clip:text; Arabic never letter-spaced).
  **No cross or plus shapes in any design** (owner's rule): medical motifs use hearts and the heartbeat line.
- Gallery order: free and Premium alternate, a free template first (visitors always find free ones); the Premium
  filter chip comes last.
- Sale: **$1.99 per template, one permanent purchase, no packs**, PayPal. Editing, preview and saving are free;
  free templates print / export with no account. Print and PDF of a Premium template go through
  `requestExport(kind)`: Google sign-in, then the right from the Worker. Admins (`users/{uid}.isAdmin`) export all.
  Modes from `/api/brochure/config`: live / sandbox · demo (claude-test preview or localhost: simulated payment) · off.
  A paid but unconfirmed order is kept in localStorage `brochure:pendingOrder` (with the uid).
- Worker `/api/brochure/*` (worker.js, "Brochure maker Premium templates"), a copy of the CV routes:
  `GET config`, `GET entitlements`, `POST create-order {template}`, `POST capture-order {orderId}`; Google ID token
  required. Price and catalogue only in the Worker (`BRO_PRICE`, `BRO_PREMIUM`, keep in step with premium.js).
  D1 tables `brochure_orders`, `brochure_entitlements` (`env` = live | sandbox). `BROCHURE_SALES` in wrangler.jsonc:
  **"live"** (owner, 2026-11-22), honoured only on `BRO_LIVE_HOSTS` = dr.merabti.workers.dev. Test-only (sandbox):
  `BROCHURE_PAYPAL_API`, `BROCHURE_TEST_JWKS`.

## Lesson-plan generator Premium templates (tools/lesson-plan-generator)

- 16 free templates (`t1`…`t16` in `T`, app.js, style.css) + 10 Premium in `premium.js` / `premium.css`:
  royal, andalus, dashboard, blueprint, cahier, editorial, oasis, botanica, swiss, kids (`PREMIUM_KEYS`; dashboard,
  editorial and swiss take the plan colour). Premium are shown first in the gallery ("Premium" filter, crown badge, price).
  A Premium template = A4 794×1123 that fills its page (stage rows `flex: var(--g)`), with the extras that sell it:
  time-distribution bar / ring, automatic stage icons (`kindOf`), signature and visa boxes.
  10 more, by subject, in `premium-subjects.js` / `premium-subjects.css` (loaded after premium.js / premium.css, using its
  helpers through `window.PREMIUM_KIT`; shown first, gallery filter "حسب المادة" = category `subject`): algebra, geometry
  (maths), mechanics, circuit (electricity), atom, manuscript, chronicle (history), agora (philosophy), calligraphy,
  lexicon (language). Labels, numbers and symbols over their drawings are HTML, never SVG text. Fonts: Amiri, El Messiri,
  Reem Kufi, Aref Ruqaa, Baloo Bhaijaan 2 (one Google Fonts link in index.html). No text inside SVG (an SVG drawn as an
  image cannot load web fonts); no box-shadow on rotated elements (html2canvas misplaces it).
- Editing and previewing are free for every template, no account. Free templates export (PDF / print) as before, no account.
  A Premium template exports only after sign-in (the site's Firebase account, any provider) and one purchase:
  **$1.99 per template, permanent, no packs**, PayPal; rights from the Worker, never from the browser. Admins
  (`users/{uid}.isAdmin`) export every template. All exports go through `requestExport('pdf' | 'print')`.
  Modes from `/api/lesson/config`: live / sandbox · demo (claude-test preview or localhost: simulated payment, nothing
  saved) · off. A paid but unconfirmed order is kept in localStorage `lessonplan:pendingOrder` (with the uid) and
  captured again on the next sign-in.
- Worker `/api/lesson/*` (worker.js, "Lesson-plan generator Premium templates"): `GET config` → `{ sales, clientId,
  currency, price, premium[] }`, `GET entitlements` → `{ owned[] }`, `POST create-order {template}` → `{ id }`,
  `POST capture-order {orderId}` → `{ ok, orderId, template, owned[] }`; every route but config needs
  `Authorization: Bearer <Firebase ID token>`. Price and catalogue only in the Worker (`LP_PRICE`, `LP_PREMIUM`: the 20 ids,
  same order as `PREMIUM_KEYS`). Capture checks owner, status, amount, currency and custom_id; UNIQUE capture_id; D1 tables
  `lp_orders`, `lp_entitlements` (created on first use, `env` = live | sandbox). `LP_SALES` in wrangler.jsonc: **"live"**
  (owner, 2026-11-22), honoured only on `LP_LIVE_HOSTS` = dr.merabti.workers.dev. Test-only (sandbox): `LP_PAYPAL_API`, `LP_TEST_JWKS`.
- PDF export: html2canvas 1.4.1 draws inline `<svg>` in a right-to-left page out of place (or not at all), so `doPdf`
  first swaps every SVG of the paper for an identical `<img>` (`svgsToImages`). Keep it for any new template.
  html2canvas also drops the text of an `inline-flex` box: use `display:flex` for boxes with text.

## Invoice generator Premium templates (tools/invoice-generator)

- 16 templates in `TEMPLATES` (script.js): 6 free (classic, modern, elegant, minimal, sidebar, corporate, CSS in
  `style.css`) + 10 Premium (`premium: true`: royal, prestige, horizon, ledger, arabesque, executive, nova, blueprint,
  ivory, industrial, CSS in `premium.css`). **$1.99 each, one permanent purchase per template, no packs**, PayPal.
- Layouts: the sheet's parts keep their elements/ids; `arrangeSheet()` moves them into the wrappers of the template's
  `layout`: `flow` (free templates' order), `std` (x-top / x-row / table / x-sum / x-end) or `side` (x-side + x-main).
  Thumbnails re-arrange their clone. Premium sheet rules are scoped `:where(.invoice-sheet.prem)` (never plain `.prem`:
  it also matches the gallery cards, and a higher specificity would beat the template rules).
- Decorations: `decoSvg()` returns SVG as `<img src="data:image/svg+xml,…">` (inline `<svg>` parts went missing in
  html2canvas PDFs) with literal colours, in `.inv-deco` (whole sheet) and `.inv-hdeco` (inside x-top / x-side).
- Editing, preview and free exports need no account. A Premium PDF / print goes through `requestExport()`: Google
  sign-in, then the right from the Worker; admins (`users/{uid}.isAdmin`) export all. Modes from `/api/invoice/config`
  as in the CV builder (demo on the claude-test preview / localhost). Pending order: localStorage `invoiceApp:pendingOrder`.
- Worker `/api/invoice/*` (worker.js, "Invoice generator Premium templates"): same routes and checks as `/api/cv/*`
  (`INV_PRICE`, `INV_PREMIUM`, D1 `inv_orders`, `inv_entitlements`). `INV_SALES` in wrangler.jsonc: **"live"** (owner,
  2026-11-23), honoured only on dr.merabti.workers.dev (`INV_LIVE_HOSTS`).

## Number to Words (tools/text-to-numbers)

- 9 languages (ar, en, fr, es, pt, hi, tr, id, de). One static page per interface language: `/tools/text-to-numbers/`
  (Arabic, also x-default) and `/tools/text-to-numbers/<lang>/`. **The nine `index.html` files are built**: edit
  `i18n.js` (strings, titles, descriptions, currency order), `_build/content/<lang>.html` (long explanation,
  `{{w:NUMBER:CUR:LANG}}` = converter output) or the template in `_build/build.js`, then run
  `node tools/text-to-numbers/_build/build.js`. `node tools/text-to-numbers/_build/test.js` checks the converter.
- Interface language (globe button, URL) and result language (list above the result) are separate; picking an
  interface language also sets the result language. Switching is in place (`history.pushState`).
- Only the Arabic main address redirects on a first visit (saved `t2n_ui`, else browser language; never robots).
- `numToWords.js`: grammar per language + `CURRENCIES` (18, with gender / plural forms). Hindi uses लाख / करोड़.
  The invoice generators have their own separate `numToWords.js`.
- The top bar is `dir="rtl"` in every language so nothing moves when the language changes.

## Home order

`SECTIONS_ROW1` = tools, books (`services`), lessons; `SECTIONS_ROW2` = apps, favorites, training.
The DOM order is the order (RTL: first card on the right; phones keep the same order).

## Ads (shared/ads.js, shared/ads.css)

One responsive AdSense unit (client ca-pub-6597793750103940, slot 4802706743), placed by `shared/ads.js` only in calm
spots. A page opts in with `<link rel="stylesheet" href="/shared/ads.css">` and
`<script src="/shared/ads.js" data-inline="before:.about-tool" [data-side="main"] defer></script>`.
- `data-inline`: in-page ads, rules split by `|`; a rule is `before:`/`after:` a selector, with `,` fallbacks and an
  optional `@mobile` (≤ 860px) / `@desktop`; rules are re-checked when the page changes. Tools and lists: before the
  "+ شرح" box; number-to-text: under the result (`after:.output-wrap`); QR: under the tool (`after:.qr-layout`);
  trainings: `after:.about-tool`. Book pages (owner's choice): phones = one ad right under the preview pages
  (before `.pv-list-end`, else after `#preview`) and one at the end (before `.bk-foot`); computers = under the
  chapters list. Never inside a tool, quiz or next to its buttons.
- `data-side`: only for tools whose content sits in a centred column; the side ad appears in the empty end margin (`data-side-both`: one in each margin)
  on wide screens (measured on each resize), scrolls with the page, never fixed or sticky.
- No ads on legal, contact, about, pricing, 404 or admin pages. The "+ شرح" boxes stay collapsed.
- Off merabti.com (previews) dashed boxes show the places instead of ads.
- AdSense anchor ad (Auto ads › Anchor, set in the AdSense account): floating buttons (`.social-sidebar`, `.m-cta`,
  `.mtabs`) move above it via `html.m-anchor-on`.

## Windows apps (apps.html, apps/<name>/)

The Apps page (`/apps`, `CONTENT.apps` in app.js) lists only the owner's own Windows programs published on the
Microsoft Store (2026-12-29: AI detector / humanizer / summarizer / text cleaner cards removed from it; their tool
pages still exist). One card per program, with `badge: 'مجاني'` when free. Download is always the Store, never an EXE.

- `apps/merapeek/` (Store ID 9MWN7VRC9Q7C): one static page per language — `/apps/merapeek/` (Arabic, x-default)
  and `/apps/merapeek/<lang>/` for en, fr, de, es, pt. **The six `index.html` files are built**: edit
  `_build/i18n.js` (all text) or the template in `_build/build.js`, then run `node apps/merapeek/_build/build.js`.
- Store button = Microsoft's official badge (`get.microsoft.com/images/<code> dark.svg`, codes from the Store badge maker: ar, en-us, fr, de, es, pt-br), falling back to the
  English badge, then to a text button (`script.js`). The animated desktop at the top (`.sim`, popups `img/sim-*.png` cut from captures) and the pictures of the five steps are real captures of the app at their own pixel size, never enlarged;
  the labels over them are HTML (text in `i18n.js`, positions in `STEPS` of `build.js`). `icon.svg` redraws the Store icon (folder + magnifier).
- Ads: one under the content (before the "+" explanation) and, on computers, one in each side margin (`data-side=".wrap" data-side-both`, owner's request 2026-12-29; the column is 940px wide to leave room).
- Only the Arabic address redirects on a first visit: saved `apps_ui` (set by the globe menu), else `site_lang`,
  else the browser language; never robots. The top bar stays `dir="rtl"` so nothing moves between languages.
- A new program: copy `apps/merapeek/`, change the text and Store ID, add its item to `CONTENT.apps`, its URLs to
  `sitemap.xml`, and its `_build` folder to `.assetsignore` / `.vercelignore`.
