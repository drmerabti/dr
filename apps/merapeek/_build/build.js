// Writes the MeraPeek page in every language:
//   node apps/merapeek/_build/build.js
// Text: _build/i18n.js. Arabic is /apps/merapeek/ (also x-default), the others /apps/merapeek/<lang>/.
"use strict";
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "..");
const { I18N, ORDER, BASE, pathOf } = require(path.join(__dirname, "i18n.js"));

const SITE = "https://merabti.com";
const STORE_ID = "9MWN7VRC9Q7C";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const storeUrl = (t) => `https://apps.microsoft.com/detail/${STORE_ID}?hl=${t.storeHl}&referrer=appbadge&mode=direct`;
// Microsoft's official badge (Store badge maker); script.js falls back to the English one, then to a text button.
const badgeSrc = (t) => `https://get.microsoft.com/images/${t.badgeLoc}%20dark.svg`;

// Bump when style.css / script.js / ads.js change, so browsers do not keep the old copy.
const VER = "20270101c";
// The real screenshots, one per step, and the white icon drawn in its circle.
const HERO = { file: "hero", w: 560, h: 250 };
const STEPS = [
  { file: "tray-on", w: 527, h: 264, icon: '<path d="M12 3v9"/><path d="M6.5 6.5a8 8 0 1 0 11 0"/>' },
  { file: "tray-off", w: 527, h: 264, icon: '<rect x="2" y="7" width="20" height="10" rx="5"/><circle cx="16" cy="12" r="2.6"/>' },
  { file: "hover-folder", w: 560, h: 250, icon: '<path d="M3 6a1.5 1.5 0 0 1 1.5-1.5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 8.5V10"/><path d="M3 6v11a1.5 1.5 0 0 0 1.5 1.5H9"/><path d="M12 11l9 3.6-3.8 1.4-1.6 3.8z"/>' },
  { file: "hover-subfolder", w: 560, h: 250, icon: '<rect x="2.5" y="4" width="8.5" height="12" rx="1.5"/><rect x="13" y="8" width="8.5" height="12" rx="1.5"/><path d="M5 8h3.5M5 11h3.5M15.5 12h3.5M15.5 15h3.5"/>' },
  { file: "settings", w: 575, h: 775, icon: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>' },
];
// The animated picture at the top: a drawn desktop, with the popups cut from real captures of the app.
// Positions are in style.css (.sim), in % of a 470 x 300 scene, so it only ever shrinks.
const FOLDER = '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M2 6a4 4 0 0 1 4-4h11l5 5h20a4 4 0 0 1 4 4v23a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#E8A317"/><path d="M2 13a3 3 0 0 1 3-3h38a3 3 0 0 1 3 3v21a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#FFD25E"/></svg>';
const CURSOR = '<svg class="sim-cursor" viewBox="0 0 16 24" aria-hidden="true"><path d="M1 1v18l4.3-4 3 7.6 3.4-1.4-3-7.3H15z" fill="#fff" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/></svg>';
const simulation = (label) => `<div class="sim" dir="ltr" role="img" aria-label="${esc(label)}">
        <div class="sim-stage">
          ${["Travel", "Recipes", "Work"].map((n, i) => `<div class="sim-folder f${i + 1}">${FOLDER}<span>${n}</span></div>`).join("")}
          <img class="sim-popup" src="${BASE}img/sim-popup.png" alt="" width="204" height="145">
          <img class="sim-popup-on" src="${BASE}img/sim-popup-on.png" alt="" width="204" height="145">
          <img class="sim-sub" src="${BASE}img/sim-sub.png" alt="" width="200" height="109">
          ${CURSOR}
        </div>
        <div class="sim-taskbar"><i></i><i></i><i></i><i></i><img src="${BASE}icon.svg" alt="" width="20" height="20"><span>10:47 PM</span></div>
      </div>`;

// Artwork of the approved design: the icon tile and the four squares on the download button.
const APP_ICON = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 18a4 4 0 0 1 4-4h14l5 5h25a4 4 0 0 1 4 4v25a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#fff" opacity=".96"/><circle cx="38" cy="36" r="9" fill="none" stroke="#1d5fb4" stroke-width="4"/><path d="M45 43l7 7" stroke="#1d5fb4" stroke-width="5" stroke-linecap="round"/></svg>';
const MS_LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill="#0b2f7a"/><path fill="#f25022" d="M11 11h12v12H11z"/><path fill="#7fba00" d="M25 11h12v12H25z"/><path fill="#00a4ef" d="M11 25h12v12H11z"/><path fill="#ffb900" d="M25 25h12v12H25z"/></svg>';

const png = (p) => BASE + "img/" + p.file + ".png";
const ico = (inner, cls) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

// First visit of the Arabic (main) address: the choice saved here, else the site's AR/EN choice, else the browser's language.
// Robots are never redirected; the other language pages never redirect.
const redirect = `<script>
(function(){
  try{
    var L=${JSON.stringify(ORDER)}, s=localStorage.getItem('apps_ui');
    if(!s){ var site=localStorage.getItem('site_lang'); if(site==='ar'||site==='en') s=site; }
    if(!s){
      if(/bot|crawl|spider|slurp|mediapartners|lighthouse|pagespeed|inspectiontool|headless|facebookexternalhit|preview/i.test(navigator.userAgent)) return;
      var n=navigator.languages||[navigator.language];
      for(var i=0;i<n.length;i++){ var c=String(n[i]).slice(0,2).toLowerCase(); if(L.indexOf(c)>-1){ s=c; break; } }
    }
    if(s && s!=='ar' && L.indexOf(s)>-1) location.replace('${BASE}'+s+'/'+location.search+location.hash);
  }catch(e){}
})();
</script>`;

function page(lang) {
  const t = I18N[lang];
  const url = SITE + pathOf(lang);
  const alternates = ORDER.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE + pathOf(l)}">`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${SITE + BASE}">`).join("\n");
  const menu = ORDER.map((l) =>
    `<li><a href="${pathOf(l)}" data-lang="${l}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ""}><b>${l.toUpperCase()}</b><span>${I18N[l].name}</span></a></li>`
  ).join("\n        ");
  const chips = t.chips.map((c) => `<span>${esc(c)}</span>`).join("");
  const chain = t.steps.map(([title, short], i) => `<li><button type="button" class="st" data-i="${i}" aria-controls="step${i + 1}">
            <span class="ring"><span class="dot"><i>${ico(STEPS[i].icon, "st-ico")}</i></span></span>
            <span class="st-text"><b>${esc(title)}</b><small>${esc(short)}</small></span>
          </button></li>`).join("\n          ");
  const panels = t.steps.map(([title, , bullets], i) => {
    const s = STEPS[i];
    return `<article class="panel" id="step${i + 1}">
          <div class="shot ${s.file}" dir="ltr" style="--w:${s.w};--h:${s.h}"><img src="${png(s)}?v=${VER}" alt="${esc(title)}" width="${s.w}" height="${s.h}" loading="lazy" decoding="async"></div>
          <div class="explain">
            <h3><span class="num">${i + 1}</span>${esc(title)}</h3>
            <ul>${bullets.map((x) => `<li>${x}</li>`).join("")}</ul>
            <div class="tools">${i < STEPS.length - 1 ? `<button type="button" class="pri" data-go="${i + 1}">${esc(t.next)}</button>` : ""}${i ? `<button type="button" data-go="${i - 1}">${esc(t.prev)}</button>` : ""}<button type="button" data-all>${esc(t.all)}</button></div>
          </div>
        </article>`;
  }).join("\n        ");
  const ld = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "MeraPeek",
    description: t.metaDesc,
    operatingSystem: "Windows 11",
    applicationCategory: "UtilitiesApplication",
    inLanguage: lang,
    url,
    image: SITE + BASE + "icon.svg",
    screenshot: [HERO, ...STEPS.slice(2)].map((p) => SITE + png(p)),
    downloadUrl: `https://apps.microsoft.com/detail/${STORE_ID}`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@type": "Person", name: "Soufiane Merabti", url: SITE + "/" },
  };

  return `<!DOCTYPE html>
<!-- Built by _build/build.js — edit _build/i18n.js or the template there, not this file. -->
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${lang === "ar" ? redirect + "\n" : ""}<title>${esc(t.pageTitle)}</title>
<meta name="description" content="${esc(t.metaDesc)}">
<link rel="canonical" href="${url}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(t.pageTitle)}">
<meta property="og:description" content="${esc(t.metaDesc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE + png(HERO)}">
<link rel="icon" href="${BASE}icon.svg" type="image/svg+xml">
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-6PKBD7XR0M"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-6PKBD7XR0M');
</script>
<script src="/analytics.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${BASE}style.css?v=${VER}">
<link rel="stylesheet" href="/shared/site-logo.css">
<link rel="stylesheet" href="/shared/about-tool.css">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6597793750103940"
     crossorigin="anonymous"></script>
<link rel="stylesheet" href="/shared/ads.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>

<!-- The bar stays right-to-left in every language, so nothing moves when the language changes. -->
<div class="topbar" dir="rtl">
  <a href="/apps" class="icon-btn" id="backBtn" aria-label="${esc(t.back)}" title="${esc(t.back)}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/></svg>
  </a>
  <a href="/" class="tb-logo" aria-label="${esc(t.owner)}"><img class="site-logo" src="/logo-mark.png" alt="${esc(t.owner)}"></a>
  <div class="ui-lang" dir="ltr">
    <button type="button" class="ui-lang-btn" id="uiLangBtn" aria-haspopup="true" aria-expanded="false" aria-controls="uiLangMenu" aria-label="${esc(t.uiLangLabel + ": " + t.name)}" title="${esc(t.uiLangLabel)}">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.4 4 5.6 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.6-4-9s1.4-6.6 4-9z"/></svg>
      <span id="uiLangCode">${lang.toUpperCase()}</span>
    </button>
    <ul class="ui-lang-menu" id="uiLangMenu" hidden>
        ${menu}
    </ul>
  </div>
</div>

<div class="bg" aria-hidden="true"><svg viewBox="0 0 1440 500" preserveAspectRatio="none"><path d="M0 250C240 170 480 330 720 260S1200 140 1440 220V500H0Z" fill="#fff" fill-opacity=".06"/><path d="M0 330C300 260 520 400 800 340S1240 250 1440 300V500H0Z" fill="#fff" fill-opacity=".07"/><path d="M0 420C280 370 560 470 860 420S1280 360 1440 400V500H0Z" fill="#00143c" fill-opacity=".25"/></svg></div>

<!-- The ad column is on the right in every language. -->
<div class="page" dir="ltr">
<main class="wrap" dir="${t.dir}">
  <section class="hero" dir="ltr">
    <div class="demo">
      ${simulation(t.headline)}
    </div>
    <div class="info" dir="${t.dir}">
      <div class="brand">
        <div class="icon">${APP_ICON}</div>
        <h1 dir="ltr">MeraPeek</h1>
      </div>
      <div class="desc">
        <h2>${esc(t.headline)}</h2>
        <p>${esc(t.lead)}</p>
        <div class="feat"><span class="free">${esc(t.free)}</span>${chips}</div>
        <a class="dl" href="${esc(storeUrl(t))}" target="_blank" rel="noopener">${MS_LOGO}<span><small>${esc(t.dlSmall)}</small><b dir="ltr">Microsoft Store</b></span></a>
      </div>
    </div>
  </section>

  <section class="steps" id="steps">
    <h2 class="block-title">${esc(t.stepsTitle)}</h2>
    <p class="hint">${esc(t.hint)}</p>
    <div class="steps-body">
      <div class="chain">
        <ol>
          ${chain}
        </ol>
      </div>
      <div class="panels">
        ${panels}
      </div>
    </div>
  </section>

  <details class="about-tool" lang="${lang}" dir="${t.dir}">
    <summary>${esc(t.aboutSummary)}</summary>
    <div class="about-body">${t.about}
    </div>
  </details>
</main>
<aside class="adcol"><div class="adcol-stick"><span class="adcol-mark"></span></div></aside>
</div>

<footer class="site-footer">
  <p>© 2026 ${esc(t.owner)}</p>
  <p class="footer-links">
    <a href="/about">${esc(t.footAbout)}</a>
    <a href="/contact">${esc(t.footContact)}</a>
    <a href="/privacy-policy">${esc(t.footPrivacy)}</a>
    <a href="/terms-of-service">${esc(t.footTerms)}</a>
  </p>
</footer>

<script src="${BASE}script.js?v=${VER}"></script>
<script src="/site-nav.js"></script>
<script src="/shared/ads.js?v=${VER}" data-inline="after:.steps|after:.adcol-mark" defer></script>
</body>
</html>
`;
}

for (const lang of ORDER) {
  const folder = lang === "ar" ? dir : path.join(dir, lang);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, "index.html"), page(lang));
  console.log("written", path.relative(process.cwd(), path.join(folder, "index.html")));
}
