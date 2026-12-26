// Writes the static page of every interface language:
//   node tools/text-to-numbers/_build/build.js
// Sources: i18n.js (strings), content/<lang>.html (the long explanation).
// In the content files {{w:NUMBER[:CURRENCY[:LANG]]}} is replaced by the converter's
// own answer, NUMBER read as a visitor of that page would type it.
"use strict";
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "..");
const { I18N, ORDER, BASE, pathOf } = require(path.join(dir, "i18n.js"));
const { parseAmount, numberToWords } = require(path.join(dir, "numToWords.js"));

const SITE = "https://merabti.com";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function about(lang) {
  const html = fs.readFileSync(path.join(__dirname, "content", lang + ".html"), "utf8").trim();
  return html.replace(/\{\{w:([^}]+)\}\}/g, (tag, spec) => {
    const [number, currency, outLang] = spec.split(":");
    const parsed = parseAmount(number, lang);
    const words = parsed.error ? null : numberToWords(parsed, outLang || lang, { currency });
    if (!words) throw new Error(lang + ": bad example " + tag);
    return esc(words);
  });
}

// First visit of the main address: the saved choice, else the browser's language.
// Search robots are never redirected; pages of a given language never redirect.
const redirect = `<script>
(function(){
  try{
    var L=${JSON.stringify(ORDER)}, s=localStorage.getItem('t2n_ui');
    if(!s){ var old=localStorage.getItem('t2n_lang'); if(old==='en'||old==='fr') s=old; }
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
  const options = ORDER.map((l) =>
    `<option value="${l}"${l === lang ? " selected" : ""}>${l.toUpperCase()} ${I18N[l].name}</option>`).join("");
  const steps = t.guideSteps.map((s) => `<li>${esc(s)}</li>`).join("\n        ");
  const faq = t.guideFaq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n        ");

  return `<!DOCTYPE html>
<!-- Built by _build/build.js — edit the sources there, not this file. -->
<html lang="${lang}" dir="${t.dir}" id="htmlRoot">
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
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-6PKBD7XR0M"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-6PKBD7XR0M');
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&family=Inter:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${BASE}style.css">
<script src="/analytics.js"></script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6597793750103940"
     crossorigin="anonymous"></script>
<link rel="stylesheet" href="/shared/about-tool.css">
<link rel="stylesheet" href="/shared/ads.css">
</head>
<body>

<div class="topbar" dir="rtl">
  <a href="/tools" class="icon-btn" id="backBtn" aria-label="${esc(t.back)}" title="${esc(t.back)}">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/></svg>
  </a>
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
  <h1 class="title" id="titleText">${esc(t.title)}</h1>

  <div class="field">
    <input type="text" inputmode="decimal" id="inputNumber" class="big-input" placeholder="${esc(t.inputPlaceholder)}" autocomplete="off">
  </div>

  <div class="currency-field">
    <label class="mini-label" id="currencyLabel" for="currency">${esc(t.currencyLabel)}</label>
    <select id="currency" class="mini-input"><option value="">${esc(t.currencyNone)}</option></select>
  </div>

  <div class="currency-row" id="customCurrency" hidden>
    <div class="field field-small">
      <label class="mini-label" id="currMainLabel" for="currencyMain">${esc(t.currMainLabel)}</label>
      <input type="text" id="currencyMain" class="mini-input" placeholder="${esc(t.currMainPlaceholder)}" dir="auto">
    </div>
    <div class="field field-small">
      <label class="mini-label" id="currSubLabel" for="currencySub">${esc(t.currSubLabel)}</label>
      <input type="text" id="currencySub" class="mini-input" placeholder="${esc(t.currSubPlaceholder)}" dir="auto">
    </div>
  </div>

  <button type="button" class="generate-btn" id="convertBtn">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="gen-icon"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/></svg>
    <span id="genLabel">${esc(t.generate)}</span>
  </button>

  <div class="field output-wrap">
    <div class="output-card">
      <div class="output-head">
        <label class="out-lang"><span id="outLangLabel">${esc(t.outLangLabel)}</span><select id="outLang">${options}</select></label>
        <button type="button" class="copy-btn" id="copyBtn" disabled>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>
          <span id="copyLabel">${esc(t.copy)}</span>
        </button>
      </div>
      <div class="big-output is-placeholder" id="outputText" aria-live="polite">${esc(t.outputPlaceholder)}</div>
    </div>
  </div>

  <p class="hint" id="hintText">${esc(t.hint)}</p>

  <section class="tool-guide">
    <div class="guide-card">
      <h2 class="guide-title" id="guideWhatTitle">${esc(t.guideWhatTitle)}</h2>
      <p class="guide-text" id="guideWhat">${esc(t.guideWhat)}</p>
    </div>

    <div class="guide-card">
      <h2 class="guide-title" id="guideHowTitle">${esc(t.guideHowTitle)}</h2>
      <ol class="guide-steps" id="guideSteps">
        ${steps}
      </ol>
    </div>

    <div class="guide-card">
      <h2 class="guide-title" id="guideFaqTitle">${esc(t.guideFaqTitle)}</h2>
      <div class="guide-faq" id="guideFaq">
        ${faq}
      </div>
    </div>

    <a class="guide-video" href="https://youtu.be/-32NH-gmDSE" target="_blank" rel="noopener">
      <svg class="guide-video-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF0000" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z"/><path fill="#fff" d="M9.6 15.6 15.8 12 9.6 8.4z"/></svg>
      <span id="guideVideoText">${esc(t.guideVideo)}</span>
    </a>
  </section>
</main>

<details class="about-tool" lang="${lang}" dir="${t.dir}">
  <summary>${esc(t.aboutSummary)}</summary>
  <div class="about-body">
${about(lang)}
  </div>
</details>

<footer class="site-footer">
  <p>© 2026 <span id="ownerName">${esc(t.owner)}</span></p>
  <p class="footer-links">
    <a href="/about" id="footAbout">${esc(t.about)}</a>
    <a href="/contact" id="footContact">${esc(t.contact)}</a>
    <a href="/privacy-policy" id="footPrivacy">${esc(t.privacy)}</a>
    <a href="/terms-of-service" id="footTerms">${esc(t.terms)}</a>
  </p>
</footer>

<script src="${BASE}numToWords.js"></script>
<script src="${BASE}i18n.js"></script>
<script src="${BASE}script.js"></script>
<script src="/site-nav.js"></script>
<script src="/shared/ads.js" data-inline="after:.output-wrap" data-side="main" defer></script>
</body>
</html>
`;
}

for (const lang of ORDER) {
  const folder = lang === "ar" ? dir : path.join(dir, lang);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, "index.html"), page(lang));
  console.log("written", path.relative(process.cwd(), path.join(folder, "index.html")), "title", [...I18N[lang].pageTitle].length, "desc", [...I18N[lang].metaDesc].length);
}
