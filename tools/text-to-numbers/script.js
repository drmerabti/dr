// ============================================================
// script.js — Number to Words tool UI logic.
// Two separate languages: the interface language (the URL, the globe
// button) and the result language (the list above the result).
// Needs numToWords.js and i18n.js.
// ============================================================
(function () {
  "use strict";

  const { I18N, ORDER, BASE, pathOf, CURRENCY_ORDER } = window.T2N;
  const SITE = "https://merabti.com";
  const UI_KEY = "t2n_ui";      // set only when the visitor picks a language
  const OUT_KEY = "t2n_out";    // { ui, out }: result language chosen under an interface language

  const $ = (id) => document.getElementById(id);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };

  const root = document.documentElement;
  let ui = ORDER.includes(root.lang) ? root.lang : "ar";
  let out = ui;
  try {
    const saved = JSON.parse(store.get(OUT_KEY) || "null");
    if (saved && saved.ui === ui && ORDER.includes(saved.out)) out = saved.out;
  } catch (e) { /* ignore a damaged value */ }

  // what the result box shows: null (placeholder), { error } or { parsed }
  let result = null;

  const input = $("inputNumber");
  const currency = $("currency");
  const custom = $("customCurrency");
  const main = $("currencyMain");
  const sub = $("currencySub");
  const output = $("outputText");
  const outSelect = $("outLang");
  const menuBtn = $("uiLangBtn");
  const menu = $("uiLangMenu");

  const setText = (id, text) => { const el = $(id); if (el) el.textContent = text; };
  const capital = (s, lang) => s.charAt(0).toLocaleUpperCase(lang) + s.slice(1);

  /* ---------- result ---------- */

  function render() {
    const t = I18N[ui];
    let text = t.outputPlaceholder, lang = ui, cls = "is-placeholder";
    if (result && result.parsed) {
      const words = numberToWords(result.parsed, out, {
        currency: currency.value, main: main.value, sub: sub.value,
      });
      if (words === null) { text = t.tooBig; cls = "is-error"; }
      else { text = words; lang = out; cls = ""; }
    } else if (result) {
      text = t[result.error];
      cls = "is-error";
    }
    output.textContent = text;
    output.lang = lang;
    output.dir = I18N[lang].dir;
    output.classList.toggle("is-placeholder", cls === "is-placeholder");
    output.classList.toggle("is-error", cls === "is-error");
    $("copyBtn").disabled = cls !== "";
  }

  function generate() {
    const parsed = parseAmount(input.value.trim(), ui);
    result = parsed.error ? { error: parsed.error } : { parsed };
    render();
  }

  /* ---------- currency list ---------- */

  function fillCurrencies() {
    const t = I18N[ui];
    const chosen = currency.value;
    const local = CURRENCY_ORDER[ui];
    const codes = local.concat(Object.keys(CURRENCIES).filter((c) => !local.includes(c)));
    currency.replaceChildren(
      new Option(t.currencyNone, ""),
      ...codes.map((c) => new Option(capital(CURRENCIES[c][ui][0].sg, ui) + " (" + c + ")", c)),
      new Option(t.currencyCustom, "custom")
    );
    currency.value = chosen;
    custom.hidden = currency.value !== "custom";
  }

  /* ---------- interface language ---------- */

  function applyInterface() {
    const t = I18N[ui];
    root.lang = ui;
    root.dir = t.dir;
    document.title = t.pageTitle;
    const url = SITE + pathOf(ui);
    const head = [
      ['meta[name="description"]', "content", t.metaDesc],
      ['link[rel="canonical"]', "href", url],
      ['meta[property="og:title"]', "content", t.pageTitle],
      ['meta[property="og:description"]', "content", t.metaDesc],
      ['meta[property="og:url"]', "content", url],
    ];
    head.forEach(([sel, attr, value]) => {
      const el = document.head.querySelector(sel);
      if (el) el.setAttribute(attr, value);
    });

    setText("titleText", t.title);
    input.placeholder = t.inputPlaceholder;
    setText("currencyLabel", t.currencyLabel);
    setText("currMainLabel", t.currMainLabel);
    main.placeholder = t.currMainPlaceholder;
    setText("currSubLabel", t.currSubLabel);
    sub.placeholder = t.currSubPlaceholder;
    setText("genLabel", t.generate);
    setText("copyLabel", t.copy);
    setText("outLangLabel", t.outLangLabel);
    setText("hintText", t.hint);
    setText("guideWhatTitle", t.guideWhatTitle);
    setText("guideWhat", t.guideWhat);
    setText("guideHowTitle", t.guideHowTitle);
    $("guideSteps").replaceChildren(...t.guideSteps.map((step) => {
      const li = document.createElement("li");
      li.textContent = step;
      return li;
    }));
    setText("guideFaqTitle", t.guideFaqTitle);
    $("guideFaq").replaceChildren(...t.guideFaq.map(([q, a]) => {
      const item = document.createElement("details");
      const summary = document.createElement("summary");
      const answer = document.createElement("p");
      summary.textContent = q;
      answer.textContent = a;
      item.append(summary, answer);
      return item;
    }));
    setText("guideVideoText", t.guideVideo);
    setText("ownerName", t.owner);
    setText("footAbout", t.about);
    setText("footContact", t.contact);
    setText("footPrivacy", t.privacy);
    setText("footTerms", t.terms);
    $("backBtn").setAttribute("aria-label", t.back);
    $("backBtn").title = t.back;
    setText("uiLangCode", ui.toUpperCase());
    menuBtn.setAttribute("aria-label", t.uiLangLabel + ": " + t.name);
    menuBtn.title = t.uiLangLabel;
    menu.querySelectorAll("a").forEach((a) => {
      if (a.dataset.lang === ui) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    document.querySelectorAll(".m-ad").forEach((box) => {
      box.setAttribute("data-label", t.ad);
      box.setAttribute("aria-label", t.ad);
    });
    fillCurrencies();
    outSelect.value = out;
    render();
  }

  /* The long explanation below the tool is static HTML in each language's page
     (for search engines); after a switch it is read from that page. */
  const about = document.querySelector(".about-tool");
  const aboutBody = about.querySelector(".about-body");
  const aboutCache = { [ui]: Promise.resolve(aboutBody.innerHTML) };

  function loadAbout(lang) {
    if (!aboutCache[lang]) {
      aboutCache[lang] = fetch(pathOf(lang))
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.text(); })
        .then((html) => new DOMParser().parseFromString(html, "text/html")
          .querySelector(".about-tool .about-body").innerHTML);
      aboutCache[lang].catch(() => { delete aboutCache[lang]; });
    }
    return aboutCache[lang];
  }

  function showAbout(lang) {
    about.lang = lang;
    about.dir = I18N[lang].dir;
    about.querySelector("summary").textContent = I18N[lang].aboutSummary;
    aboutBody.replaceChildren();
    loadAbout(lang)
      .then((html) => { if (ui === lang) aboutBody.innerHTML = html; })
      .catch(() => { if (ui === lang) location.reload(); });
  }

  // a new interface language also becomes the result language
  function switchTo(lang) {
    if (lang === ui) return;
    ui = lang;
    out = lang;
    applyInterface();
    showAbout(lang);
  }

  /* ---------- the globe menu ---------- */

  function openMenu(open) {
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    if (open) ORDER.forEach((l) => loadAbout(l).catch(() => {}));   // so the switch is instant
  }

  menuBtn.addEventListener("click", () => openMenu(menu.hidden));
  document.addEventListener("click", (e) => {
    if (!menu.hidden && !e.target.closest(".ui-lang")) openMenu(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) { openMenu(false); menuBtn.focus(); }
  });
  menu.addEventListener("click", (e) => {
    const link = e.target.closest("a[data-lang]");
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;   // open in a new tab as usual
    e.preventDefault();
    const lang = link.dataset.lang;
    store.set(UI_KEY, lang);
    store.set(OUT_KEY, JSON.stringify({ ui: lang, out: lang }));
    openMenu(false);
    menuBtn.focus();
    if (lang === ui) return;
    history.pushState(null, "", pathOf(lang) + location.search + location.hash);
    switchTo(lang);
  });

  window.addEventListener("popstate", () => {
    const rest = location.pathname.slice(BASE.length).split("/")[0];
    switchTo(ORDER.includes(rest) ? rest : "ar");
  });

  /* ---------- tool ---------- */

  outSelect.addEventListener("change", () => {
    out = outSelect.value;
    store.set(OUT_KEY, JSON.stringify({ ui, out }));
    render();
  });
  currency.addEventListener("change", () => {
    custom.hidden = currency.value !== "custom";
    render();
  });
  [main, sub].forEach((el) => el.addEventListener("input", render));

  $("convertBtn").addEventListener("click", generate);
  [input, main, sub].forEach((el) => el.addEventListener("keydown", (e) => {
    if (e.key === "Enter") generate();
  }));

  $("copyBtn").addEventListener("click", async () => {
    if (!result || !result.parsed) return;
    try {
      await navigator.clipboard.writeText(output.textContent);
      setText("copyLabel", I18N[ui].copied);
      setTimeout(() => setText("copyLabel", I18N[ui].copy), 1400);
    } catch (e) {
      // clipboard unavailable — silently ignore
    }
  });

  applyInterface();
})();
