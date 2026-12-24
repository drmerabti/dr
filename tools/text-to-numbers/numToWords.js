// ============================================================
// numToWords.js — a number or amount in words, in 9 languages:
// ar, en, fr, es, pt, hi, tr, id, de.
// Used by the page (script.js) and by the page builder / tests (_build/).
//   parseAmount(text, uiLang)            -> { negative, int, frac } | { error }
//   numberToWords(parsed, lang, options) -> string
//     options: { currency: 'DZD' | … | 'custom' | '', main, sub }
// ============================================================
(function (root) {
  "use strict";

  const MAX_DIGITS = 15;   // integer digits supported (below one quadrillion)

  /* ================= reading what the user typed ================= */

  // Which separator groups thousands in the typing habits of each interface language
  // (a single "1.500" / "1,500" is ambiguous). Arabic and French: both marks are decimal.
  const GROUP_MARK = { es: ".", pt: ".", de: ".", id: ".", tr: ".", en: ",", hi: "," };

  function latinDigits(text) {
    return String(text).replace(/[٠-٩۰-۹०-९]/g, (d) => {
      const c = d.charCodeAt(0);
      return String(c - (c >= 0x0966 ? 0x0966 : c >= 0x06F0 ? 0x06F0 : 0x0660));
    });
  }

  function parseAmount(text, uiLang) {
    let s = latinDigits(text)
      .replace(/[\s  '’٬]/g, "")   // spaces, apostrophes, Arabic thousands mark
      .replace(/٫/g, ".")                    // Arabic decimal mark
      .replace(/[‎‏؜]/g, "");
    let negative = false;
    if (/^[-−–]/.test(s)) { negative = true; s = s.slice(1); }
    else if (s[0] === "+") s = s.slice(1);
    if (!/^[0-9.,]+$/.test(s) || !/[0-9]/.test(s)) return { error: "invalid" };

    const dots = s.split(".").length - 1;
    const commas = s.split(",").length - 1;
    let decimal = "", group = "";

    if (dots && commas) {
      decimal = s.lastIndexOf(".") > s.lastIndexOf(",") ? "." : ",";
      group = decimal === "." ? "," : ".";
      if ((decimal === "." ? dots : commas) > 1) return { error: "invalid" };
    } else if (dots || commas) {
      const mark = dots ? "." : ",";
      const count = dots || commas;
      if (count > 1) group = mark;
      else if (GROUP_MARK[uiLang] === mark && new RegExp("^[1-9]\\d{0,2}\\" + mark + "\\d{3}$").test(s)) group = mark;
      else decimal = mark;
    }

    let int = s, frac = "";
    if (decimal) {
      const at = s.lastIndexOf(decimal);
      int = s.slice(0, at);
      frac = s.slice(at + 1);
    }
    if (group) {
      const g = "\\" + group;
      // groups of three, or the Indian grouping (12,34,567)
      if (!new RegExp("^\\d{1,3}(?:" + g + "\\d{2,3})*" + g + "\\d{3}$").test(int)) return { error: "invalid" };
      int = int.split(group).join("");
    }
    int = int.replace(/^0+(?=\d)/, "") || "0";
    if (int.length > MAX_DIGITS) return { error: "tooBig" };
    return { negative, int, frac };
  }

  // Round half up to `places` decimals, on the digits themselves (no floating point).
  function roundTo(parsed, places) {
    const { int, frac } = parsed;
    if (frac.length <= places) return { int, frac };
    let digits = BigInt(int + frac.slice(0, places)) + (frac[places] >= "5" ? BigInt(1) : BigInt(0));
    let s = digits.toString();
    while (s.length <= places) s = "0" + s;
    return { int: s.slice(0, s.length - places), frac: places ? s.slice(s.length - places) : "" };
  }

  const splitGroups = (n) => {
    const g = [];
    while (n > 0) { g.push(n % 1000); n = Math.floor(n / 1000); }
    return g;
  };

  /* ================= ENGLISH ================= */

  const EN_ONES = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const EN_TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const EN_SCALES = ["", "Thousand", "Million", "Billion", "Trillion"];

  function enBelow1000(n) {
    const out = [];
    if (n >= 100) { out.push(EN_ONES[Math.floor(n / 100)], "Hundred"); n %= 100; }
    if (n >= 20) out.push(EN_TENS[Math.floor(n / 10)] + (n % 10 ? "-" + EN_ONES[n % 10] : ""));
    else if (n > 0) out.push(EN_ONES[n]);
    return out.join(" ");
  }
  function enInt(n) {
    if (n === 0) return EN_ONES[0];
    const g = splitGroups(n), out = [];
    for (let i = g.length - 1; i >= 0; i--) {
      if (g[i]) out.push(enBelow1000(g[i]) + (i ? " " + EN_SCALES[i] : ""));
    }
    return out.join(" ");
  }

  /* ================= FRENCH ================= */

  const FR_ONES = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf",
    "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
  const FR_TENS = { 2: "vingt", 3: "trente", 4: "quarante", 5: "cinquante", 6: "soixante" };

  // beforeMille: "quatre-vingt mille", "deux cent mille" (no s); fem: "vingt et une"
  function frBelow100(n, fem, beforeMille) {
    const one = fem ? "une" : "un";
    if (n === 1) return one;
    if (n < 20) return FR_ONES[n];
    const t = Math.floor(n / 10), u = n % 10;
    if (t === 7) return u === 1 ? "soixante et onze" : "soixante-" + FR_ONES[10 + u];
    if (t === 9) return "quatre-vingt-" + FR_ONES[10 + u];
    if (t === 8) return u === 0 ? (beforeMille ? "quatre-vingt" : "quatre-vingts") : "quatre-vingt-" + (u === 1 ? one : FR_ONES[u]);
    if (u === 0) return FR_TENS[t];
    if (u === 1) return FR_TENS[t] + " et " + one;
    return FR_TENS[t] + "-" + FR_ONES[u];
  }
  function frBelow1000(n, fem, beforeMille) {
    const h = Math.floor(n / 100), r = n % 100, out = [];
    if (h === 1) out.push("cent");
    else if (h > 1) out.push(FR_ONES[h], r === 0 && !beforeMille ? "cents" : "cent");
    if (r) out.push(frBelow100(r, fem, beforeMille));
    return out.join(" ");
  }
  function frInt(n, fem) {
    if (n === 0) return "zéro";
    const g = splitGroups(n), out = [];
    const nouns = { 2: "million", 3: "milliard", 4: "billion" };
    for (let i = g.length - 1; i >= 0; i--) {
      if (!g[i]) continue;
      if (i === 0) out.push(frBelow1000(g[i], fem, false));
      else if (i === 1) out.push(g[i] === 1 ? "mille" : frBelow1000(g[i], false, true) + " mille");
      else out.push(frBelow1000(g[i], false, false) + " " + nouns[i] + (g[i] > 1 ? "s" : ""));
    }
    return out.join(" ");
  }

  /* ================= SPANISH (long scale: un billón = 10^12) ================= */

  const ES_ONES = ["cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve",
    "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve",
    "veinte", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis",
    "veintisiete", "veintiocho", "veintinueve"];
  const ES_TENS = { 3: "treinta", 4: "cuarenta", 5: "cincuenta", 6: "sesenta", 7: "setenta", 8: "ochenta", 9: "noventa" };
  const ES_HUND = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos",
    "setecientos", "ochocientos", "novecientos"];

  // g: "" standalone (uno), "m" before a masculine noun (un, veintiún), "f" (una, veintiuna, doscientas)
  function esBelow100(n, g) {
    if (n === 1) return g === "m" ? "un" : g === "f" ? "una" : "uno";
    if (n === 21) return g === "m" ? "veintiún" : g === "f" ? "veintiuna" : "veintiuno";
    if (n < 30) return ES_ONES[n];
    const t = Math.floor(n / 10), u = n % 10;
    return ES_TENS[t] + (u ? " y " + esBelow100(u, g) : "");
  }
  function esBelow1000(n, g) {
    if (n === 100) return "cien";
    const h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(g === "f" && h > 1 ? ES_HUND[h].replace(/os$/, "as") : ES_HUND[h]);
    if (r) out.push(esBelow100(r, g));
    return out.join(" ");
  }
  function esBelowMillion(n, g) {
    const t = Math.floor(n / 1000), r = n % 1000, out = [];
    if (t === 1) out.push("mil");
    else if (t > 1) out.push(esBelow1000(t, g === "f" ? "f" : "m"), "mil");
    if (r) out.push(esBelow1000(r, g));
    return out.join(" ");
  }
  function esInt(n, g) {
    if (n === 0) return "cero";
    const billions = Math.floor(n / 1e12);
    const millions = Math.floor((n % 1e12) / 1e6);
    const rest = n % 1e6, out = [];
    if (billions) out.push(billions === 1 ? "un billón" : esBelow1000(billions, "m") + " billones");
    if (millions) out.push(millions === 1 ? "un millón" : esBelowMillion(millions, "m") + " millones");
    if (rest) out.push(esBelowMillion(rest, g));
    return out.join(" ");
  }

  /* ================= PORTUGUESE (Brazilian spelling) ================= */

  const PT_ONES = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove",
    "dez", "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove"];
  const PT_TENS = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
  const PT_HUND = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos",
    "setecentos", "oitocentos", "novecentos"];

  function ptUnit(n, fem) {
    if (fem && n === 1) return "uma";
    if (fem && n === 2) return "duas";
    return PT_ONES[n];
  }
  function ptBelow1000(n, fem) {
    if (n === 100) return "cem";
    const h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(fem && h > 1 ? PT_HUND[h].replace(/os$/, "as") : PT_HUND[h]);
    if (r >= 20) {
      out.push(PT_TENS[Math.floor(r / 10)]);
      if (r % 10) out.push(ptUnit(r % 10, fem));
    } else if (r) out.push(ptUnit(r, fem));
    return out.join(" e ");
  }
  function ptInt(n, fem) {
    if (n === 0) return "zero";
    const g = splitGroups(n), parts = [];
    const nouns = { 2: ["milhão", "milhões"], 3: ["bilhão", "bilhões"], 4: ["trilhão", "trilhões"] };
    for (let i = g.length - 1; i >= 0; i--) {
      const v = g[i];
      if (!v) continue;
      let w;
      if (i === 0) w = ptBelow1000(v, fem);
      else if (i === 1) w = v === 1 ? "mil" : ptBelow1000(v, fem) + " mil";
      else w = ptBelow1000(v, false) + " " + nouns[i][v === 1 ? 0 : 1];
      parts.push({ v, w });
    }
    // "e" before the last group when it is below 100 or a whole number of hundreds
    return parts.reduce((s, p, i) => {
      if (!i) return p.w;
      const e = i === parts.length - 1 && (p.v < 100 || p.v % 100 === 0);
      return s + (e ? " e " : " ") + p.w;
    }, "");
  }

  /* ================= GERMAN ================= */

  const DE_ONES = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun",
    "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
  const DE_TENS = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];

  // end: the word ends here ("hunderteins"), otherwise a part follows ("eintausend")
  function deBelow1000(n, end) {
    const h = Math.floor(n / 100), r = n % 100;
    let s = h ? (h === 1 ? "ein" : DE_ONES[h]) + "hundert" : "";
    if (r === 1) s += end ? "eins" : "ein";
    else if (r >= 20) {
      const u = r % 10;
      s += (u ? (u === 1 ? "ein" : DE_ONES[u]) + "und" : "") + DE_TENS[Math.floor(r / 10)];
    } else if (r) s += DE_ONES[r];
    return s;
  }
  function deInt(n) {
    if (n === 0) return "null";
    const g = splitGroups(n), out = [];
    const nouns = { 2: ["Million", "Millionen"], 3: ["Milliarde", "Milliarden"], 4: ["Billion", "Billionen"] };
    for (let i = g.length - 1; i >= 2; i--) {
      const v = g[i];
      if (!v) continue;
      if (v === 1) out.push("eine " + nouns[i][0]);
      else out.push(deBelow1000(v, false) + (v % 100 === 1 ? "e" : "") + " " + nouns[i][1]);
    }
    const t = g[1] || 0, u = g[0] || 0;
    const tail = (t ? deBelow1000(t, false) + "tausend" : "") + (u ? deBelow1000(u, true) : "");
    if (tail) out.push(tail);
    return out.join(" ");
  }

  /* ================= TURKISH ================= */

  const TR_ONES = ["sıfır", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
  const TR_TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
  const TR_SCALES = ["", "bin", "milyon", "milyar", "trilyon"];

  function trBelow1000(n) {
    const h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) { if (h > 1) out.push(TR_ONES[h]); out.push("yüz"); }
    if (r >= 10) out.push(TR_TENS[Math.floor(r / 10)]);
    if (r % 10) out.push(TR_ONES[r % 10]);
    return out.join(" ");
  }
  function trInt(n) {
    if (n === 0) return "sıfır";
    const g = splitGroups(n), out = [];
    for (let i = g.length - 1; i >= 0; i--) {
      if (!g[i]) continue;
      if (i === 1 && g[i] === 1) out.push("bin");
      else out.push(trBelow1000(g[i]) + (i ? " " + TR_SCALES[i] : ""));
    }
    return out.join(" ");
  }

  /* ================= INDONESIAN ================= */

  const ID_ONES = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan"];
  const ID_SCALES = ["", "ribu", "juta", "miliar", "triliun"];

  function idBelow1000(n) {
    const h = Math.floor(n / 100), r = n % 100, out = [];
    if (h === 1) out.push("seratus");
    else if (h) out.push(ID_ONES[h], "ratus");
    if (r === 10) out.push("sepuluh");
    else if (r === 11) out.push("sebelas");
    else if (r > 11 && r < 20) out.push(ID_ONES[r - 10], "belas");
    else {
      if (r >= 20) out.push(ID_ONES[Math.floor(r / 10)], "puluh");
      if (r % 10) out.push(ID_ONES[r % 10]);
    }
    return out.join(" ");
  }
  function idInt(n) {
    if (n === 0) return "nol";
    const g = splitGroups(n), out = [];
    for (let i = g.length - 1; i >= 0; i--) {
      if (!g[i]) continue;
      if (i === 1 && g[i] === 1) out.push("seribu");
      else out.push(idBelow1000(g[i]) + (i ? " " + ID_SCALES[i] : ""));
    }
    return out.join(" ");
  }

  /* ================= HINDI (Indian system: हज़ार, लाख, करोड़) ================= */

  const HI = ("शून्य एक दो तीन चार पाँच छह सात आठ नौ " +
    "दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस " +
    "बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस " +
    "तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस छत्तीस सैंतीस अड़तीस उनतालीस " +
    "चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास " +
    "पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ " +
    "साठ इकसठ बासठ तिरसठ चौंसठ पैंसठ छियासठ सड़सठ अड़सठ उनहत्तर " +
    "सत्तर इकहत्तर बहत्तर तिहत्तर चौहत्तर पचहत्तर छिहत्तर सतहत्तर अठहत्तर उन्यासी " +
    "अस्सी इक्यासी बयासी तिरासी चौरासी पचासी छियासी सत्तासी अट्ठासी नवासी " +
    "नब्बे इक्यानवे बानवे तिरानवे चौरानवे पचानवे छियानवे सत्तानवे अट्ठानवे निन्यानवे").split(" ");

  function hiInt(n) {
    if (n === 0) return HI[0];
    const out = [];
    const crore = Math.floor(n / 1e7);
    const lakh = Math.floor((n % 1e7) / 1e5);
    const thousand = Math.floor((n % 1e5) / 1000);
    const hundred = Math.floor((n % 1000) / 100);
    const rest = n % 100;
    if (crore) out.push(hiInt(crore), "करोड़");       // above a crore: "एक लाख करोड़"
    if (lakh) out.push(HI[lakh], "लाख");
    if (thousand) out.push(HI[thousand], "हज़ार");
    if (hundred) out.push(HI[hundred], "सौ");
    if (rest) out.push(HI[rest]);
    return out.join(" ");
  }

  /* ================= ARABIC ================= */

  const AR_M = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة",
    "أحد عشر", "اثنا عشر", "ثلاثة عشر", "أربعة عشر", "خمسة عشر", "ستة عشر", "سبعة عشر", "ثمانية عشر", "تسعة عشر"];
  const AR_F = ["", "واحدة", "اثنتان", "ثلاث", "أربع", "خمس", "ست", "سبع", "ثماني", "تسع", "عشر",
    "إحدى عشرة", "اثنتا عشرة", "ثلاث عشرة", "أربع عشرة", "خمس عشرة", "ست عشرة", "سبع عشرة", "ثماني عشرة", "تسع عشرة"];
  const AR_TENS = ["", "", "عشرون", "ثلاثون", "أربعون", "خمسون", "ستون", "سبعون", "ثمانون", "تسعون"];
  const AR_HUND = ["", "مائة", "مئتان", "ثلاثمائة", "أربعمائة", "خمسمائة", "ستمائة", "سبعمائة", "ثمانمائة", "تسعمائة"];
  const AR_SCALES = [
    null,
    { sg: "ألف", acc: "ألفًا", dual: "ألفان", cdual: "ألفا", pl: "آلاف" },
    { sg: "مليون", acc: "مليونًا", dual: "مليونان", cdual: "مليونا", pl: "ملايين" },
    { sg: "مليار", acc: "مليارًا", dual: "ملياران", cdual: "مليارا", pl: "مليارات" },
    { sg: "تريليون", acc: "تريليونًا", dual: "تريليونان", cdual: "تريليونا", pl: "تريليونات" },
  ];

  function arBelow100(n, fem) {
    const ones = fem ? AR_F : AR_M;
    if (n < 20) return ones[n];
    const u = n % 10, ten = AR_TENS[Math.floor(n / 10)];
    if (!u) return ten;
    return (fem && u === 1 ? "إحدى" : ones[u]) + " و" + ten;
  }
  // noun: a counted noun comes right after ("مئتا دينار")
  function arBelow1000(n, fem, noun) {
    const h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(h === 2 && !r && noun ? "مئتا" : AR_HUND[h]);
    if (r) out.push(arBelow100(r, fem));
    return out.join(" و");
  }
  // g thousands / millions … (the scale word itself is masculine)
  function arScale(g, i, noun) {
    const s = AR_SCALES[i];
    if (g === 1) return s.sg;
    if (g === 2) return noun ? s.cdual : s.dual;
    const r = g % 100;
    const words = arBelow1000(g, false, r === 0);
    if (r >= 3 && r <= 10) return words + " " + s.pl;
    if (r >= 11) return words + " " + (noun ? s.sg : s.acc);
    return words + " " + s.sg;
  }
  function arInt(n, fem, noun) {
    if (n === 0) return "صفر";
    const g = splitGroups(n), out = [];
    const lowest = g.findIndex((v) => v > 0);
    for (let i = g.length - 1; i >= 0; i--) {
      if (!g[i]) continue;
      if (i === 0) out.push(arBelow1000(g[i], fem, noun));
      else out.push(arScale(g[i], i, noun && i === lowest));
    }
    return out.join(" و");
  }
  // the number with its counted currency noun (تمييز العدد)
  function arCount(n, u) {
    const fem = u.f;
    const one = u.sg + (fem ? " واحدة" : " واحد");
    if (n === 0) return "صفر " + u.sg;
    if (n === 1) return one;
    if (n === 2) return u.dual;
    const r = n % 100;
    if (r === 1 || r === 2) return arInt(n - r, false, false) + " و" + (r === 1 ? one : u.dual);
    if (r === 0) return arInt(n, fem, true) + " " + u.sg;
    return arInt(n, fem, false) + " " + (r <= 10 ? u.pl : u.acc);
  }

  /* ================= CURRENCIES ================= */

  // Arabic unit: singular, accusative, dual, plural, feminine
  const A = (sg, acc, dual, pl, f) => ({ sg, acc, dual, pl, f: !!f });
  // other languages: [singular, plural, gender]
  const U = (sg, pl, g) => ({ sg, pl: pl || sg, g: g || "m" });

  const AR_SANTIM = A("سنتيم", "سنتيمًا", "سنتيمان", "سنتيمات");
  const AR_SENT = A("سنت", "سنتًا", "سنتان", "سنتات");
  const AR_SENTAVO = A("سنتافو", "سنتافو", "سنتافو", "سنتافو");
  const AR_SEN = A("سين", "سينًا", "سينان", "سينات");
  const EN_CENT = U("Cent", "Cents"), EN_CENTIME = U("Centime", "Centimes"), EN_CENTAVO = U("Centavo", "Centavos");
  const FR_CENTIME = U("centime", "centimes"), FR_CENT = U("cent", "cents"), FR_CENTAVO = U("centavo", "centavos");
  const ES_CENTIMO = U("céntimo", "céntimos"), ES_CENTAVO = U("centavo", "centavos");
  const PT_CENTAVO = U("centavo", "centavos"), PT_CENTIMO = U("cêntimo", "cêntimos");
  const DE_CENT = U("Cent"), DE_CENTIME = U("Centime"), DE_CENTAVO = U("Centavo", "Centavos");
  const HI_CENT = U("सेंट"), HI_CENTIME = U("सेंटीम"), HI_CENTAVO = U("सेंतावो");
  const C = (main, sub) => [main, sub];

  const CURRENCIES = {
    DZD: { dec: 2,
      ar: C(A("دينار جزائري", "دينارًا جزائريًا", "ديناران جزائريان", "دنانير جزائرية"), AR_SANTIM),
      en: C(U("Algerian Dinar", "Algerian Dinars"), EN_CENTIME),
      fr: C(U("dinar algérien", "dinars algériens"), FR_CENTIME),
      es: C(U("dinar argelino", "dinares argelinos"), ES_CENTIMO),
      pt: C(U("dinar argelino", "dinares argelinos"), PT_CENTIMO),
      hi: C(U("अल्जीरियाई दीनार"), HI_CENTIME),
      tr: C(U("Cezayir dinarı"), U("santim")),
      id: C(U("dinar Aljazair"), U("sentim")),
      de: C(U("Algerischer Dinar", "Algerische Dinar"), DE_CENTIME) },
    EUR: { dec: 2,
      ar: C(A("يورو", "يورو", "يوروان", "يورو"), AR_SENT),
      en: C(U("Euro", "Euros"), EN_CENT),
      fr: C(U("euro", "euros"), FR_CENTIME),
      es: C(U("euro", "euros"), ES_CENTIMO),
      pt: C(U("euro", "euros"), PT_CENTIMO),
      hi: C(U("यूरो"), HI_CENT),
      tr: C(U("avro"), U("sent")),
      id: C(U("euro"), U("sen")),
      de: C(U("Euro"), DE_CENT) },
    USD: { dec: 2,
      ar: C(A("دولار أمريكي", "دولارًا أمريكيًا", "دولاران أمريكيان", "دولارات أمريكية"), AR_SENT),
      en: C(U("US Dollar", "US Dollars"), EN_CENT),
      fr: C(U("dollar américain", "dollars américains"), FR_CENT),
      es: C(U("dólar estadounidense", "dólares estadounidenses"), ES_CENTAVO),
      pt: C(U("dólar americano", "dólares americanos"), PT_CENTAVO),
      hi: C(U("अमेरिकी डॉलर"), HI_CENT),
      tr: C(U("ABD doları"), U("sent")),
      id: C(U("dolar Amerika Serikat"), U("sen")),
      de: C(U("US-Dollar"), DE_CENT) },
    GBP: { dec: 2,
      ar: C(A("جنيه إسترليني", "جنيهًا إسترلينيًا", "جنيهان إسترلينيان", "جنيهات إسترلينية"),
        A("بنس", "بنسًا", "بنسان", "بنسات")),
      en: C(U("Pound Sterling", "Pounds Sterling"), U("Penny", "Pence")),
      fr: C(U("livre sterling", "livres sterling", "f"), U("penny", "pence")),
      es: C(U("libra esterlina", "libras esterlinas", "f"), U("penique", "peniques")),
      pt: C(U("libra esterlina", "libras esterlinas", "f"), U("pêni", "pence")),
      hi: C(U("पाउंड स्टर्लिंग"), U("पेनी", "पेंस")),
      tr: C(U("İngiliz sterlini"), U("peni")),
      id: C(U("pound sterling"), U("peni")),
      de: C(U("Pfund Sterling", "Pfund Sterling", "n"), U("Penny", "Pence")) },
    MAD: { dec: 2,
      ar: C(A("درهم مغربي", "درهمًا مغربيًا", "درهمان مغربيان", "دراهم مغربية"), AR_SANTIM),
      en: C(U("Moroccan Dirham", "Moroccan Dirhams"), EN_CENTIME),
      fr: C(U("dirham marocain", "dirhams marocains"), FR_CENTIME),
      es: C(U("dírham marroquí", "dírhams marroquíes"), ES_CENTIMO),
      pt: C(U("dirham marroquino", "dirhams marroquinos"), PT_CENTIMO),
      hi: C(U("मोरक्कन दिरहम"), HI_CENTIME),
      tr: C(U("Fas dirhemi"), U("santim")),
      id: C(U("dirham Maroko"), U("sentim")),
      de: C(U("Marokkanischer Dirham", "Marokkanische Dirham"), DE_CENTIME) },
    TND: { dec: 3,
      ar: C(A("دينار تونسي", "دينارًا تونسيًا", "ديناران تونسيان", "دنانير تونسية"),
        A("مليم", "مليمًا", "مليمان", "مليمات")),
      en: C(U("Tunisian Dinar", "Tunisian Dinars"), U("Millime", "Millimes")),
      fr: C(U("dinar tunisien", "dinars tunisiens"), U("millime", "millimes")),
      es: C(U("dinar tunecino", "dinares tunecinos"), U("milésimo", "milésimos")),
      pt: C(U("dinar tunisiano", "dinares tunisianos"), U("milésimo", "milésimos")),
      hi: C(U("ट्यूनीशियाई दीनार"), U("मिलीम")),
      tr: C(U("Tunus dinarı"), U("milim")),
      id: C(U("dinar Tunisia"), U("milim")),
      de: C(U("Tunesischer Dinar", "Tunesische Dinar"), U("Millime")) },
    EGP: { dec: 2,
      ar: C(A("جنيه مصري", "جنيهًا مصريًا", "جنيهان مصريان", "جنيهات مصرية"),
        A("قرش", "قرشًا", "قرشان", "قروش")),
      en: C(U("Egyptian Pound", "Egyptian Pounds"), U("Piastre", "Piastres")),
      fr: C(U("livre égyptienne", "livres égyptiennes", "f"), U("piastre", "piastres", "f")),
      es: C(U("libra egipcia", "libras egipcias", "f"), U("piastra", "piastras", "f")),
      pt: C(U("libra egípcia", "libras egípcias", "f"), U("piastra", "piastras", "f")),
      hi: C(U("मिस्री पाउंड"), U("पियास्त्रे")),
      tr: C(U("Mısır lirası"), U("kuruş")),
      id: C(U("pound Mesir"), U("piaster")),
      de: C(U("Ägyptisches Pfund", "Ägyptische Pfund", "n"), U("Piaster")) },
    SAR: { dec: 2,
      ar: C(A("ريال سعودي", "ريالًا سعوديًا", "ريالان سعوديان", "ريالات سعودية"),
        A("هللة", "هللة", "هللتان", "هللات", true)),
      en: C(U("Saudi Riyal", "Saudi Riyals"), U("Halala", "Halalas")),
      fr: C(U("riyal saoudien", "riyals saoudiens"), U("halala", "halalas")),
      es: C(U("riyal saudí", "riyales saudíes"), U("halala", "halalas")),
      pt: C(U("rial saudita", "riais sauditas"), U("halala", "halalas")),
      hi: C(U("सऊदी रियाल"), U("हलाला")),
      tr: C(U("Suudi riyali"), U("halala")),
      id: C(U("riyal Arab Saudi"), U("halala")),
      de: C(U("Saudi-Riyal"), U("Halala")) },
    AED: { dec: 2,
      ar: C(A("درهم إماراتي", "درهمًا إماراتيًا", "درهمان إماراتيان", "دراهم إماراتية"),
        A("فلس", "فلسًا", "فلسان", "فلوس")),
      en: C(U("UAE Dirham", "UAE Dirhams"), U("Fils")),
      fr: C(U("dirham des Émirats", "dirhams des Émirats"), U("fils")),
      es: C(U("dírham emiratí", "dírhams emiratíes"), U("fils")),
      pt: C(U("dirham dos Emirados", "dirhams dos Emirados"), U("fils")),
      hi: C(U("यूएई दिरहम"), U("फ़िल्स")),
      tr: C(U("BAE dirhemi"), U("fils")),
      id: C(U("dirham Uni Emirat Arab"), U("fils")),
      de: C(U("VAE-Dirham"), U("Fils")) },
    CHF: { dec: 2,
      ar: C(A("فرنك سويسري", "فرنكًا سويسريًا", "فرنكان سويسريان", "فرنكات سويسرية"), AR_SANTIM),
      en: C(U("Swiss Franc", "Swiss Francs"), EN_CENTIME),
      fr: C(U("franc suisse", "francs suisses"), FR_CENTIME),
      es: C(U("franco suizo", "francos suizos"), ES_CENTIMO),
      pt: C(U("franco suíço", "francos suíços"), PT_CENTIMO),
      hi: C(U("स्विस फ़्रैंक"), U("रैपेन")),
      tr: C(U("İsviçre frangı"), U("santim")),
      id: C(U("franc Swiss"), U("sen")),
      de: C(U("Schweizer Franken"), U("Rappen")) },
    MXN: { dec: 2,
      ar: C(A("بيزو مكسيكي", "بيزو مكسيكيًا", "بيزو مكسيكيان", "بيزو مكسيكي"), AR_SENTAVO),
      en: C(U("Mexican Peso", "Mexican Pesos"), EN_CENTAVO),
      fr: C(U("peso mexicain", "pesos mexicains"), FR_CENTAVO),
      es: C(U("peso mexicano", "pesos mexicanos"), ES_CENTAVO),
      pt: C(U("peso mexicano", "pesos mexicanos"), PT_CENTAVO),
      hi: C(U("मैक्सिकन पेसो"), HI_CENTAVO),
      tr: C(U("Meksika pesosu"), U("sentavo")),
      id: C(U("peso Meksiko"), U("sentavo")),
      de: C(U("Mexikanischer Peso", "Mexikanische Pesos"), DE_CENTAVO) },
    COP: { dec: 2,
      ar: C(A("بيزو كولومبي", "بيزو كولومبيًا", "بيزو كولومبيان", "بيزو كولومبي"), AR_SENTAVO),
      en: C(U("Colombian Peso", "Colombian Pesos"), EN_CENTAVO),
      fr: C(U("peso colombien", "pesos colombiens"), FR_CENTAVO),
      es: C(U("peso colombiano", "pesos colombianos"), ES_CENTAVO),
      pt: C(U("peso colombiano", "pesos colombianos"), PT_CENTAVO),
      hi: C(U("कोलंबियाई पेसो"), HI_CENTAVO),
      tr: C(U("Kolombiya pesosu"), U("sentavo")),
      id: C(U("peso Kolombia"), U("sentavo")),
      de: C(U("Kolumbianischer Peso", "Kolumbianische Pesos"), DE_CENTAVO) },
    ARS: { dec: 2,
      ar: C(A("بيزو أرجنتيني", "بيزو أرجنتينيًا", "بيزو أرجنتينيان", "بيزو أرجنتيني"), AR_SENTAVO),
      en: C(U("Argentine Peso", "Argentine Pesos"), EN_CENTAVO),
      fr: C(U("peso argentin", "pesos argentins"), FR_CENTAVO),
      es: C(U("peso argentino", "pesos argentinos"), ES_CENTAVO),
      pt: C(U("peso argentino", "pesos argentinos"), PT_CENTAVO),
      hi: C(U("अर्जेंटीनी पेसो"), HI_CENTAVO),
      tr: C(U("Arjantin pesosu"), U("sentavo")),
      id: C(U("peso Argentina"), U("sentavo")),
      de: C(U("Argentinischer Peso", "Argentinische Pesos"), DE_CENTAVO) },
    BRL: { dec: 2,
      ar: C(A("ريال برازيلي", "ريالًا برازيليًا", "ريالان برازيليان", "ريالات برازيلية"), AR_SENTAVO),
      en: C(U("Brazilian Real", "Brazilian Reais"), EN_CENTAVO),
      fr: C(U("réal brésilien", "réaux brésiliens"), FR_CENTIME),
      es: C(U("real brasileño", "reales brasileños"), ES_CENTAVO),
      pt: C(U("real", "reais"), PT_CENTAVO),
      hi: C(U("ब्राज़ीलियाई रियाल"), HI_CENTAVO),
      tr: C(U("Brezilya reali"), U("sentavo")),
      id: C(U("real Brasil"), U("sentavo")),
      de: C(U("Brasilianischer Real", "Brasilianische Reais"), DE_CENTAVO) },
    INR: { dec: 2,
      ar: C(A("روبية هندية", "روبية هندية", "روبيتان هنديتان", "روبيات هندية", true),
        A("بيسة", "بيسة", "بيستان", "بيسات", true)),
      en: C(U("Indian Rupee", "Indian Rupees"), U("Paisa", "Paise")),
      fr: C(U("roupie indienne", "roupies indiennes", "f"), U("paisa", "paise")),
      es: C(U("rupia india", "rupias indias", "f"), U("paisa", "paisas", "f")),
      pt: C(U("rupia indiana", "rupias indianas", "f"), U("paisa", "paisas", "f")),
      hi: C(U("रुपया", "रुपये"), U("पैसा", "पैसे")),
      tr: C(U("Hint rupisi"), U("paisa")),
      id: C(U("rupee India"), U("paisa")),
      de: C(U("Indische Rupie", "Indische Rupien", "f"), U("Paisa", "Paise")) },
    TRY: { dec: 2,
      ar: C(A("ليرة تركية", "ليرة تركية", "ليرتان تركيتان", "ليرات تركية", true),
        A("قرش", "قرشًا", "قرشان", "قروش")),
      en: C(U("Turkish Lira"), U("Kurus")),
      fr: C(U("livre turque", "livres turques", "f"), U("kurus")),
      es: C(U("lira turca", "liras turcas", "f"), U("kurus")),
      pt: C(U("lira turca", "liras turcas", "f"), U("kurus")),
      hi: C(U("तुर्की लीरा"), U("कुरुश")),
      tr: C(U("Türk lirası"), U("kuruş")),
      id: C(U("lira Turki"), U("kurus")),
      de: C(U("Türkische Lira", "Türkische Lira", "f"), U("Kuruş")) },
    IDR: { dec: 2,
      ar: C(A("روبية إندونيسية", "روبية إندونيسية", "روبيتان إندونيسيتان", "روبيات إندونيسية", true), AR_SEN),
      en: C(U("Indonesian Rupiah"), U("Sen")),
      fr: C(U("roupie indonésienne", "roupies indonésiennes", "f"), U("sen")),
      es: C(U("rupia indonesia", "rupias indonesias", "f"), U("sen")),
      pt: C(U("rupia indonésia", "rupias indonésias", "f"), U("sen")),
      hi: C(U("इंडोनेशियाई रुपिया"), U("सेन")),
      tr: C(U("Endonezya rupiahı"), U("sen")),
      id: C(U("rupiah"), U("sen")),
      de: C(U("Indonesische Rupiah", "Indonesische Rupiah", "f"), U("Sen")) },
  };

  /* ================= sentence ================= */

  const MINUS = { ar: "سالب", en: "Minus", fr: "moins", es: "menos", pt: "menos", hi: "ऋण", tr: "eksi", id: "minus", de: "minus" };
  const POINT = { ar: "فاصلة", en: "Point", fr: "virgule", es: "coma", pt: "vírgula", hi: "दशमलव", tr: "virgül", id: "koma", de: "Komma" };
  const JOIN = { ar: " و", en: " and ", fr: " et ", es: " con ", pt: " e ", hi: " और ", tr: " ", id: " ", de: " und " };
  const DIGIT_BY_DIGIT = { en: true, hi: true, id: true, de: true };   // how decimals are read aloud

  const PLAIN = {
    ar: (n) => arInt(n, false, false), en: enInt, fr: (n) => frInt(n, false), es: (n) => esInt(n, ""),
    pt: (n) => ptInt(n, false), hi: hiInt, tr: trInt, id: idInt, de: deInt,
  };

  // "de" between a round number of millions and the noun
  function linkDe(lang, n, name) {
    if (n < 1e6 || n % 1e6 !== 0) return name;
    if (lang === "es" || lang === "pt") return "de " + name;
    if (lang === "fr") return (/^[aeéèêiîouh]/i.test(name) ? "d’" : "de ") + name;
    return name;
  }

  // n of a known currency unit
  function counted(lang, n, u) {
    if (lang === "ar") return arCount(n, u);
    const fem = u.g === "f";
    const name = n === 1 ? u.sg : u.pl;
    switch (lang) {
      case "en": return enInt(n) + " " + name;
      case "fr": return frInt(n, fem) + " " + linkDe("fr", n, n < 2 ? u.sg : u.pl);
      case "es": return esInt(n, fem ? "f" : "m") + " " + linkDe("es", n, name);
      case "pt": return ptInt(n, fem) + " " + linkDe("pt", n, name);
      case "de": return (n === 1 ? (fem ? "eine" : "ein") : deInt(n)) + " " + (n === 1 ? u.sg : u.pl);
      case "hi": return hiInt(n) + " " + name;
      case "tr": return trInt(n) + " " + u.sg;
      default:   return idInt(n) + " " + u.sg;
    }
  }

  // n followed by a currency name typed by the user (kept exactly as typed)
  function typed(lang, n, name) {
    let words;
    if (lang === "ar") words = arInt(n, false, true);
    else if (lang === "es") words = esInt(n, "m");
    else if (lang === "de" && n === 1) words = "ein";
    else words = PLAIN[lang](n);
    return name ? words + " " + linkDe(lang, n, name) : words;
  }

  function decimals(lang, frac) {
    if (DIGIT_BY_DIGIT[lang]) return frac.split("").map((d) => PLAIN[lang](Number(d))).join(" ");
    const zeros = frac.match(/^0*/)[0].length;
    const out = new Array(zeros).fill(PLAIN[lang](0));
    if (zeros < frac.length) out.push(PLAIN[lang](Number(frac.slice(zeros))));
    return out.join(" ");
  }

  const CAPITALISE = { en: true, fr: true, es: true, pt: true, de: true, tr: true, id: true };

  function numberToWords(parsed, lang, options) {
    const opt = options || {};
    const cur = CURRENCIES[opt.currency];
    const custom = opt.currency === "custom" && (opt.main || "").trim();
    const places = cur ? cur.dec : 2;
    const value = roundTo(parsed, places);
    if (value.int.length > MAX_DIGITS) return null;
    const int = Number(value.int);
    let frac = value.frac;
    if (!/[1-9]/.test(frac)) frac = "";
    const sub = frac ? Number((frac + "000").slice(0, places)) : 0;

    let out;
    if (cur) {
      const [main, minor] = cur[lang];
      if (!sub) out = counted(lang, int, main);
      else if (!int) out = counted(lang, sub, minor);
      else out = counted(lang, int, main) + JOIN[lang] + counted(lang, sub, minor);
    } else if (custom) {
      out = typed(lang, int, custom);
      if (sub) {
        const name = (opt.sub || "").trim();
        out += JOIN[lang] + typed(lang, sub, name);
      }
    } else {
      out = PLAIN[lang](int);
      if (frac) out += " " + POINT[lang] + " " + decimals(lang, frac);
    }

    if (parsed.negative && (int || frac)) out = MINUS[lang] + " " + out;
    if (CAPITALISE[lang]) out = out.charAt(0).toLocaleUpperCase(lang) + out.slice(1);
    return out;
  }

  const api = { parseAmount, numberToWords, CURRENCIES, MAX_DIGITS };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof window !== "undefined" ? window : globalThis);
