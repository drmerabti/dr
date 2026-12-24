// node tools/text-to-numbers/_build/test.js — checks the converter on the hard cases.
"use strict";
const path = require("path");
const { parseAmount, numberToWords, CURRENCIES } = require(path.join(__dirname, "..", "numToWords.js"));
const { ORDER, I18N } = require(path.join(__dirname, "..", "i18n.js"));

let failed = 0, passed = 0;
function say(input, lang, opt, ui) {
  const p = parseAmount(input, ui || "ar");
  return p.error ? p.error : numberToWords(p, lang, opt);
}
function is(got, want, label) {
  if (got === want) passed++;
  else { failed++; console.log("FAIL", label, "\n  got:  " + got + "\n  want: " + want); }
}

const NUMBERS = ["0", "1", "21", "101", "1000", "1001", "1000000", "0.5", "1234.56", "-45.07"];
const EXPECTED = {
  ar: ["صفر", "واحد", "واحد وعشرون", "مائة وواحد", "ألف", "ألف وواحد", "مليون", "صفر فاصلة خمسة",
    "ألف ومئتان وأربعة وثلاثون فاصلة ستة وخمسون", "سالب خمسة وأربعون فاصلة صفر سبعة"],
  en: ["Zero", "One", "Twenty-One", "One Hundred One", "One Thousand", "One Thousand One", "One Million", "Zero Point Five",
    "One Thousand Two Hundred Thirty-Four Point Five Six", "Minus Forty-Five Point Zero Seven"],
  fr: ["Zéro", "Un", "Vingt et un", "Cent un", "Mille", "Mille un", "Un million", "Zéro virgule cinq",
    "Mille deux cent trente-quatre virgule cinquante-six", "Moins quarante-cinq virgule zéro sept"],
  es: ["Cero", "Uno", "Veintiuno", "Ciento uno", "Mil", "Mil uno", "Un millón", "Cero coma cinco",
    "Mil doscientos treinta y cuatro coma cincuenta y seis", "Menos cuarenta y cinco coma cero siete"],
  pt: ["Zero", "Um", "Vinte e um", "Cento e um", "Mil", "Mil e um", "Um milhão", "Zero vírgula cinco",
    "Mil duzentos e trinta e quatro vírgula cinquenta e seis", "Menos quarenta e cinco vírgula zero sete"],
  hi: ["शून्य", "एक", "इक्कीस", "एक सौ एक", "एक हज़ार", "एक हज़ार एक", "दस लाख", "शून्य दशमलव पाँच",
    "एक हज़ार दो सौ चौंतीस दशमलव पाँच छह", "ऋण पैंतालीस दशमलव शून्य सात"],
  tr: ["Sıfır", "Bir", "Yirmi bir", "Yüz bir", "Bin", "Bin bir", "Bir milyon", "Sıfır virgül beş",
    "Bin iki yüz otuz dört virgül elli altı", "Eksi kırk beş virgül sıfır yedi"],
  id: ["Nol", "Satu", "Dua puluh satu", "Seratus satu", "Seribu", "Seribu satu", "Satu juta", "Nol koma lima",
    "Seribu dua ratus tiga puluh empat koma lima enam", "Minus empat puluh lima koma nol tujuh"],
  de: ["Null", "Eins", "Einundzwanzig", "Einhunderteins", "Eintausend", "Eintausendeins", "Eine Million", "Null Komma fünf",
    "Eintausendzweihundertvierunddreißig Komma fünf sechs", "Minus fünfundvierzig Komma null sieben"],
};
for (const l of ORDER) NUMBERS.forEach((n, i) => is(say(n, l), EXPECTED[l][i], l + " " + n));

// grammar of counted nouns
[
  ["ar", "2", "DZD", "ديناران جزائريان"], ["ar", "3", "DZD", "ثلاثة دنانير جزائرية"],
  ["ar", "21", "DZD", "واحد وعشرون دينارًا جزائريًا"], ["ar", "200", "DZD", "مئتا دينار جزائري"],
  ["ar", "2000", "DZD", "ألفا دينار جزائري"], ["ar", "3", "TRY", "ثلاث ليرات تركية"],
  ["ar", "11", "TRY", "إحدى عشرة ليرة تركية"], ["ar", "103000", "", "مائة وثلاثة آلاف"],
  ["fr", "80000", "", "Quatre-vingt mille"], ["fr", "200000", "", "Deux cent mille"],
  ["fr", "1000000", "EUR", "Un million d’euros"], ["fr", "21", "GBP", "Vingt et une livres sterling"],
  ["es", "21", "EUR", "Veintiún euros"], ["es", "200", "GBP", "Doscientas libras esterlinas"],
  ["es", "1000000", "MXN", "Un millón de pesos mexicanos"], ["es", "1000000000", "", "Mil millones"],
  ["pt", "2", "GBP", "Duas libras esterlinas"], ["pt", "1100", "BRL", "Mil e cem reais"],
  ["pt", "1000000", "BRL", "Um milhão de reais"], ["de", "1", "EUR", "Ein Euro"],
  ["de", "1", "INR", "Eine Indische Rupie"], ["hi", "12345678", "", "एक करोड़ तेईस लाख पैंतालीस हज़ार छह सौ अठहत्तर"],
  ["hi", "1", "INR", "एक रुपया"], ["tr", "1001000", "", "Bir milyon bin"], ["id", "1001000", "", "Satu juta seribu"],
  ["en", "0.05", "USD", "Five Cents"], ["en", "1.999", "USD", "Two US Dollars"],
].forEach(([l, n, c, want]) => is(say(n, l, { currency: c }), want, l + " " + n + " " + c));

// what the visitor types
[
  ["1,500.50", "en", "1500|50"], ["1.500,50", "es", "1500|50"], ["1.500", "es", "1500|"], ["1.500", "ar", "1|500"],
  ["1,500", "en", "1500|"], ["1 500,5", "fr", "1500|5"], ["0.500", "de", "0|500"], ["12,34,567.8", "hi", "1234567|8"],
  ["١٢٣٤٫٥", "ar", "1234|5"], ["१०१", "hi", "101|"],
].forEach(([s, ui, want]) => { const p = parseAmount(s, ui); is(p.int + "|" + p.frac, want, "read " + s + " " + ui); });
["12abc", "1.2.3", "", "--2", "1,5,0"].forEach((s) => is(parseAmount(s, "en").error, "invalid", "reject " + s));
is(parseAmount("1000000000000000", "en").error, "tooBig", "16 digits");
is(say("999999999999999.999", "en"), null, "rounds past the limit");

// every currency answers in every language
for (const code of Object.keys(CURRENCIES)) for (const l of ORDER) {
  for (const n of ["0", "1", "2", "3", "11", "101", "1000000", "1.01", "2.50"]) {
    const w = say(n, l, { currency: code });
    if (!w || /undefined|NaN|null|  /.test(w)) { failed++; console.log("FAIL", code, l, n, w); } else passed++;
  }
}
for (const l of ORDER) if (!I18N[l].metaDesc || I18N[l].guideSteps.length !== 3) { failed++; console.log("FAIL strings", l); }
console.log(passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);
