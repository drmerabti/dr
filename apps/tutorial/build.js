// Writes the tutorial pages of MeraUndo, MeraLang and MeraLens, in every language, with MeraPeek's design:
//   node apps/tutorial/build.js
// Per app: apps/<app>/_build/app.js (text, steps, animated picture). Shared words come from MeraPeek's i18n.
// Style and script are MeraPeek's; demo.css adds the three animated pictures.
"use strict";
const fs = require("fs");
const path = require("path");
const { I18N: COMMON, ORDER } = require(path.join(__dirname, "../merapeek/_build/i18n.js"));
const PEEK = "/apps/merapeek/";

const SITE = "https://merabti.com";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const storeUrl = (app, t) => `https://apps.microsoft.com/detail/${app.storeId}?hl=${t.storeHl}&referrer=appbadge&mode=direct`;
// Microsoft's official badge (Store badge maker); script.js falls back to the English one, then to a text button.
const badgeSrc = (t) => `https://get.microsoft.com/images/${t.badgeLoc}%20dark.svg`;

// Bump when a style, script or picture changes, so browsers do not keep the old copy.
const VER = "20270101g";

// Artwork of the approved design: the icon tile and the four squares on the download button.
const MS_LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill="#0b2f7a"/><path fill="#f25022" d="M11 11h12v12H11z"/><path fill="#7fba00" d="M25 11h12v12H25z"/><path fill="#00a4ef" d="M11 25h12v12H11z"/><path fill="#ffb900" d="M25 25h12v12H25z"/></svg>';

const png = (app, p) => app.base + "img/" + p.file + ".png";
const ico = (inner, cls) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;

const pathOf = (app, l) => (l === "ar" ? app.base : app.base + l + "/");
const redirect = (app) => `<script>
(function(){
  try{
    var L=${JSON.stringify(ORDER)}, s=localStorage.getItem('apps_ui');
    if(!s){ var site=localStorage.getItem('site_lang'); if(site==='ar'||site==='en') s=site; }
    if(!s){
      if(/bot|crawl|spider|slurp|mediapartners|lighthouse|pagespeed|inspectiontool|headless|facebookexternalhit|preview/i.test(navigator.userAgent)) return;
      var n=navigator.languages||[navigator.language];
      for(var i=0;i<n.length;i++){ var c=String(n[i]).slice(0,2).toLowerCase(); if(L.indexOf(c)>-1){ s=c; break; } }
    }
    if(s && s!=='ar' && L.indexOf(s)>-1) location.replace('${app.base}'+s+'/'+location.search+location.hash);
  }catch(e){}
})();
</script>`;

function page(app, lang) {
  const c = COMMON[lang];
  const t = Object.assign({}, c, app.text[lang]);
  const STEPS = app.steps(lang);
  const HERO = STEPS[1];
  const url = SITE + pathOf(app, lang);
  const alternates = ORDER.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE + pathOf(app, l)}">`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${SITE + app.base}">`).join("\n");
  const menu = ORDER.map((l) =>
    `<li><a href="${pathOf(app, l)}" data-lang="${l}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ""}><b>${l.toUpperCase()}</b><span>${COMMON[l].name}</span></a></li>`
  ).join("\n        ");
  const chips = t.chips.map((c) => `<span>${esc(c)}</span>`).join("");
  const chain = t.steps.map(([title, short], i) => `<li><button type="button" class="st" data-i="${i}" aria-controls="step${i + 1}">
            <span class="ring"><span class="dot"><i>${ico(STEPS[i].icon, "st-ico")}</i></span></span>
            <span class="st-text"><b>${esc(title)}</b><small>${esc(short)}</small></span>
          </button></li>`).join("\n          ");
  const panels = t.steps.map(([title, , bullets], i) => {
    const s = STEPS[i];
    return `<article class="panel" id="step${i + 1}">
          <div class="shot ${s.file}" dir="ltr" style="--w:${s.w};--h:${s.h}"><img src="${png(app, s)}?v=${VER}" alt="${esc(title)}" width="${s.w}" height="${s.h}" loading="lazy" decoding="async"></div>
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
    name: app.name,
    description: t.metaDesc,
    operatingSystem: "Windows 10, Windows 11",
    applicationCategory: "UtilitiesApplication",
    inLanguage: lang,
    url,
    image: SITE + app.base + "icon.png",
    screenshot: STEPS.slice(1).map((p) => SITE + png(app, p)),
    downloadUrl: `https://apps.microsoft.com/detail/${app.storeId}`,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    author: { "@type": "Person", name: "Soufiane Merabti", url: SITE + "/" },
  };

  return `<!DOCTYPE html>
<!-- Built by _build/build.js — edit _build/i18n.js or the template there, not this file. -->
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${lang === "ar" ? redirect(app) + "\n" : ""}<title>${esc(t.pageTitle)}</title>
<meta name="description" content="${esc(t.metaDesc)}">
<link rel="canonical" href="${url}">
${alternates}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(t.pageTitle)}">
<meta property="og:description" content="${esc(t.metaDesc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE + png(app, HERO)}">
<link rel="icon" href="${app.base}icon.png" type="image/png">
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
<link rel="stylesheet" href="${PEEK}style.css?v=${VER}">
<link rel="stylesheet" href="/apps/tutorial/demo.css?v=${VER}">
<link rel="stylesheet" href="/shared/site-logo.css">
<link rel="stylesheet" href="/shared/about-tool.css">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6597793750103940"
     crossorigin="anonymous"></script>
<link rel="stylesheet" href="/shared/ads.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body class="t-${app.theme}">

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
      ${app.sim(lang, t)}
    </div>
    <div class="info" dir="${t.dir}">
      <div class="brand">
        <img class="icon" src="${app.base}icon.png" alt="" width="120" height="120">
        <h1 dir="ltr">${app.name}</h1>
      </div>
      <div class="desc">
        <h2>${esc(t.headline)}</h2>
        <p>${esc(t.lead)}</p>
        <div class="feat"><span class="free">${esc(t.free)}</span>${chips}</div>
        <a class="dl" href="${esc(storeUrl(app, t))}" target="_blank" rel="noopener">${MS_LOGO}<span><small>${esc(t.dlSmall)}</small><b dir="ltr">Microsoft Store</b></span></a>
      </div>
    </div>
  </section>

  <section class="steps" id="steps">
    <h2 class="block-title">${esc(t.stepsTitle)}</h2>
    <p class="hint">${esc(t.hint)}</p>
    <div class="steps-body">
      <div class="chain">
        <svg class="band" aria-hidden="true"><defs><linearGradient id="bandFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f8fa"/><stop offset="1" stop-color="#c2c9d4"/></linearGradient></defs><path fill="url(#bandFill)"/></svg>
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

<script src="${PEEK}script.js?v=${VER}"></script>
<script src="/site-nav.js"></script>
<script src="/shared/ads.js?v=${VER}" data-inline="after:.steps|after:.adcol-mark" defer></script>
</body>
</html>
`;
}

for (const key of ["meraundo", "meralang", "meralens"]) {
  const app = require(path.join(__dirname, "..", key, "_build", "app.js"));
  for (const lang of ORDER) {
    const folder = path.join(__dirname, "..", key, lang === "ar" ? "" : lang);
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(path.join(folder, "index.html"), page(app, lang));
  }
  console.log("written", key);
}
