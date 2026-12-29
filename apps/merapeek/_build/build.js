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
const VER = "20261229b";
const SHOTS = ["shot-hover-light", "shot-hover-dark", "shot-settings-light", "shot-settings-dark"];

const FEATURE_ICONS = [
  // hover: folder + pointer
  '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4l1.6 1.6h8.4A1.5 1.5 0 0 1 20 9.1V17a1.5 1.5 0 0 1-1.5 1.5h-7"/><path d="M5 12l2.2 9 1.6-3.6L12.5 16z"/>',
  // cascade: two panels
  '<rect x="2.5" y="4" width="9" height="16" rx="2"/><rect x="12.5" y="8" width="9" height="10" rx="2"/><path d="M5 8h4M5 11.5h4M15 11.5h4M15 14.5h4"/>',
  // click
  '<path d="M9 9l11 4-4.6 1.6L13.8 19z"/><path d="M6 3.5v2M3.5 6h2M2.8 2.8l1.4 1.4M8.6 2.8L7.2 4.2"/>',
  // windows 11
  '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
  // light / fast
  '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
  // private
  '<path d="M12 2.8l7.5 3v6.2c0 4.4-3.1 8-7.5 9.2-4.4-1.2-7.5-4.8-7.5-9.2V5.8z"/><path d="M8.8 12.2l2.2 2.2 4.4-4.6"/>',
];
const ico = (inner, cls) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const CHECK = '<path d="M20 6L9 17l-5-5"/>';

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

function badge(t, extra) {
  return `<a class="ms-badge${extra ? " " + extra : ""}" href="${esc(storeUrl(t))}" target="_blank" rel="noopener" data-fallback="${esc(t.badgeAlt)}">
        <img src="${badgeSrc(t)}" data-en="https://get.microsoft.com/images/en-us%20dark.svg" alt="${esc(t.badgeAlt)}" width="200" height="72" onerror="this.setAttribute('data-failed','1')">
      </a>`;
}

function page(lang) {
  const t = I18N[lang];
  const url = SITE + pathOf(lang);
  const alternates = ORDER.map((l) => `<link rel="alternate" hreflang="${l}" href="${SITE + pathOf(l)}">`)
    .concat(`<link rel="alternate" hreflang="x-default" href="${SITE + BASE}">`).join("\n");
  const menu = ORDER.map((l) =>
    `<li><a href="${pathOf(l)}" data-lang="${l}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ""}><b>${l.toUpperCase()}</b><span>${I18N[l].name}</span></a></li>`
  ).join("\n        ");
  const facts = t.facts.map((f) => `<li>${ico(CHECK, "fact-ico")}<span>${esc(f)}</span></li>`).join("");
  const shots = SHOTS.map((s, i) => `<figure class="shot">
        <button type="button" class="shot-btn" data-full="${BASE}img/${s}.webp" aria-label="${esc(t.zoom + ": " + t.captions[i])}">
          <img src="${BASE}img/${s}.webp" alt="${esc(t.captions[i])}" width="766" height="814" loading="lazy" decoding="async">
        </button>
        <figcaption>${esc(t.captions[i])}</figcaption>
      </figure>`).join("\n      ");
  const features = t.features.map(([h, d], i) => `<div class="feat">
        <span class="feat-ico">${ico(FEATURE_ICONS[i], "")}</span>
        <h3>${esc(h)}</h3>
        <p>${esc(d)}</p>
      </div>`).join("\n      ");
  const steps = t.steps.map((s) => `<li>${esc(s)}</li>`).join("\n        ");
  const settings = t.settings.map(([k, v]) => `<div class="set-row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("\n        ");
  const faq = t.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ");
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
    screenshot: SHOTS.map((s) => SITE + BASE + "img/" + s + ".webp"),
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
<meta property="og:image" content="${SITE + BASE}img/shot-hover-light.webp">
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
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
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

<main class="wrap">
  <section class="hero">
    <img class="app-icon" src="${BASE}icon.svg" alt="MeraPeek" width="120" height="120">
    <div class="hero-text">
      <h1>MeraPeek</h1>
      <p class="tagline">${esc(t.tagline)}</p>
      <div class="get-row">
      ${badge(t)}
        <span class="free-pill">${ico(CHECK, "")}${esc(t.free)}</span>
      </div>
      <p class="store-note">${esc(t.storeNote)}</p>
      <ul class="facts">${facts}</ul>
    </div>
  </section>

  <section class="block">
    <h2 class="block-title">${esc(t.galleryTitle)}</h2>
    <div class="gallery">
      ${shots}
    </div>
  </section>

  <section class="block">
    <h2 class="block-title">${esc(t.featuresTitle)}</h2>
    <div class="feats">
      ${features}
    </div>
  </section>

  <section class="block two-col">
    <div class="card">
      <h2 class="block-title">${esc(t.howTitle)}</h2>
      <ol class="steps">
        ${steps}
      </ol>
    </div>
    <div class="card">
      <h2 class="block-title">${esc(t.settingsTitle)}</h2>
      <dl class="settings">
        ${settings}
      </dl>
    </div>
  </section>

  <section class="block card">
    <h2 class="block-title">${esc(t.faqTitle)}</h2>
    <div class="faq">
        ${faq}
    </div>
  </section>

  <section class="cta">
    <img src="${BASE}icon.svg" alt="" width="64" height="64">
    <div class="cta-text">
      <h2>${esc(t.ctaTitle)}</h2>
      <p>${esc(t.ctaText)}</p>
    </div>
    ${badge(t, "cta-badge")}
  </section>
</main>

<details class="about-tool" lang="${lang}" dir="${t.dir}">
  <summary>${esc(t.aboutSummary)}</summary>
  <div class="about-body">${t.about}
  </div>
</details>

<footer class="site-footer">
  <p>© 2026 ${esc(t.owner)}</p>
  <p class="footer-links">
    <a href="/about">${esc(t.footAbout)}</a>
    <a href="/contact">${esc(t.footContact)}</a>
    <a href="/privacy-policy">${esc(t.footPrivacy)}</a>
    <a href="/terms-of-service">${esc(t.footTerms)}</a>
  </p>
</footer>

<dialog class="lightbox" id="lightbox" aria-label="${esc(t.zoom)}">
  <button type="button" class="lb-close" id="lbClose" aria-label="${esc(t.close)}" title="${esc(t.close)}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
  </button>
  <img id="lbImg" alt="">
</dialog>

<script src="${BASE}script.js?v=${VER}"></script>
<script src="/site-nav.js"></script>
<script src="/shared/ads.js?v=${VER}" data-inline="before:.about-tool" data-side=".wrap" data-side-both defer></script>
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
