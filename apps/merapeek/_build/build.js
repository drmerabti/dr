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
const VER = "20261231f";
// The pictures, shown at their own pixel size and never enlarged. marks: where each step's label sits
// over its picture (% of the picture, the same in every language because the app window in it does not move);
// the side says where the label's arrow points. Tray pictures are tiny, so their label hangs below.
const HERO = { file: "hero", w: 560, h: 250 };
const STEPS = [
  { file: "tray-on", w: 527, h: 264, marks: [["below", "left:47%"]] },
  { file: "tray-off", w: 527, h: 264, marks: [["below", "left:47%"]] },
  { file: "hover-folder", w: 560, h: 250, marks: [["to-left", "left:47%;top:60%"]] },
  { file: "hover-subfolder", w: 560, h: 250, marks: [["up", "left:65%;top:68%"]] },
  { file: "settings", w: 575, h: 775, marks: [["to-right", "right:17%;top:21.8%"], ["to-right", "right:17%;top:72.2%"]] },
];
// The animated picture at the top: a drawn desktop, with the popups cut from real captures of the app.
// Positions are in style.css (.sim), in % of a 470 x 300 scene, so it only ever shrinks.
const FOLDER = '<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M2 6a4 4 0 0 1 4-4h11l5 5h20a4 4 0 0 1 4 4v23a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#E8A317"/><path d="M2 13a3 3 0 0 1 3-3h38a3 3 0 0 1 3 3v21a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="#FFD25E"/></svg>';
const CURSOR = '<svg class="sim-cursor" viewBox="0 0 16 24" aria-hidden="true"><path d="M1 1v18l4.3-4 3 7.6 3.4-1.4-3-7.3H15z" fill="#fff" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/></svg>';
const simulation = (label) => `<div class="sim" dir="ltr" role="img" aria-label="${esc(label)}">
      ${["Travel", "Recipes", "Work"].map((n, i) => `<div class="sim-folder f${i + 1}">${FOLDER}<span>${n}</span></div>`).join("")}
      <img class="sim-popup" src="${BASE}img/sim-popup.png" alt="" width="204" height="145">
      <img class="sim-popup-on" src="${BASE}img/sim-popup-on.png" alt="" width="204" height="145">
      <img class="sim-sub" src="${BASE}img/sim-sub.png" alt="" width="200" height="109">
      <div class="sim-taskbar"><i></i><i></i><i></i><img src="${BASE}icon.svg" alt="" width="20" height="20"></div>
      ${CURSOR}
    </div>`;

const png = (p) => BASE + "img/" + p.file + ".png";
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
  const picture = (p, alt, lazy) => `<img src="${png(p)}" alt="${esc(alt)}" width="${p.w}" height="${p.h}"${lazy ? ' loading="lazy"' : ""} decoding="async">`;
  // One picture per step, stacked in a sticky stage; script.js shows the one belonging to the step being read.
  // The picture stays left-to-right (the app in it does); each label keeps the page's direction.
  const slides = t.steps.map(([line, ...labels], i) => {
    const s = STEPS[i];
    const marks = s.marks.map(([side, at], m) => `<span class="mark ${side}"${at ? ` style="${at}"` : ""} dir="${t.dir}">${esc(labels[m])}</span>`).join("");
    return `<div class="slide${i ? "" : " on"}">
          <div class="pic ${s.file}" style="--w:${s.w};--h:${s.h}">${picture(s, line, i > 0)}${marks}</div>
        </div>`;
  }).join("\n        ");
  const steps = t.steps.map(([line], i) => `<li class="step${i ? "" : " on"}">
          <div class="step-card"><span class="step-num" aria-hidden="true">${i + 1}</span><p class="step-line">${esc(line)}</p></div>
        </li>`).join("\n        ");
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
  <section class="hero" data-ad-small>
    <div class="hero-head">
      <img class="app-icon" src="${BASE}icon.svg" alt="" width="64" height="64">
      <h1>MeraPeek</h1>
    </div>
    <div class="get-row">
      ${badge(t)}
      <span class="free-pill">${ico(CHECK, "")}${esc(t.free)}</span>
    </div>
    <p class="tagline">${esc(t.why)}</p>
    <p class="intro">${esc(t.intro)}</p>
    ${simulation(t.why)}
    <ul class="facts">${facts}</ul>
  </section>

  <section class="block">
    <h2 class="block-title">${esc(t.stepsTitle)}</h2>
    <div class="tour">
      <div class="tour-stage" dir="ltr">
        ${slides}
      </div>
      <ol class="tour-steps">
        ${steps}
      </ol>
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

<script src="${BASE}script.js?v=${VER}"></script>
<script src="/site-nav.js"></script>
<script src="/shared/ads.js?v=${VER}" data-inline="after:.sim|before:.about-tool" data-side=".wrap" data-side-both defer></script>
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
