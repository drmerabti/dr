// MeraLang tutorial page. Facts: the app's README (drmerabti/MeraLang).
"use strict";
const { step, CURSOR, scene, pack } = require("../../tutorial/kit.js");
const base = "/apps/meralang/";
const WORD = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="6" fill="#185ABD"/><path d="M8 12h4l2.4 12L17.6 12h4.8l3.2 12L28 12h4l-4.4 17h-3.8L20 17.5 16.2 29h-3.8z" fill="#fff"/></svg>';
const NOTE = { ar: "صُحّح النص وتبدّلت اللغة", en: "Text fixed, layout switched", fr: "Texte corrigé, langue changée", de: "Text korrigiert, Sprache gewechselt", es: "Texto corregido, idioma cambiado", pt: "Texto corrigido, idioma trocado" };

// Arabic page: "السلام عليكم" typed with the English layout. Others: "hello world" typed with the Arabic one.
const sim = (lang, t) => {
  const ar = lang === "ar";
  const [wrong, right, from, to] = ar ? ["hgsghl ugd;l", "السلام عليكم", "ENG", "ع"] : ["اثممخ صخقمي", "hello world", "ع", "ENG"];
  const shot = ar ? ["arabic", 804, 611] : ["general", 806, 613];
  return scene(t.headline, `
          <div class="win l-doc"><div class="win-bar">${WORD}<span>Document - Word</span><i class="x">─□✕</i></div>
            <div class="l-page">
              <div class="l-line"><span class="l-wrong${ar ? "" : " rtl"}" dir="auto">${wrong}</span><span class="l-right" dir="auto">${right}</span></div>
              <div class="l-note" dir="${ar ? "rtl" : "ltr"}">✓ ${NOTE[lang]}</div>
            </div>
          </div>
          <img class="l-app" src="${base}img/${shot[0]}.png" alt="" width="${shot[1]}" height="${shot[2]}">
          ${CURSOR("l-cur")}
        `, base, `<span class="lang"><b class="l-in">${from}</b><b class="l-out">${to}</b></span>`);
};

const text = pack({
  ar: {
    pageTitle: "MeraLang | تصحيح النص المكتوب بلغة لوحة مفاتيح خاطئة في Windows — تحميل مجاني",
    metaDesc: "MeraLang يصحّح تلقائيا ما كتبته بلغة لوحة مفاتيح خاطئة ويبدّل اللغة: العربية والإنجليزية والفرنسية وغيرها. يعمل دون إنترنت ولا يحفظ ما تكتبه.",
    free: "نسخة مجانية",
    chips: ["Windows 10 و11", "8 لغات كتابة", "يعمل دون إنترنت", "لا يحفظ ما تكتب"],
    headline: "كتبت باللغة الخطأ؟ MeraLang يصحّحها",
    lead: "لا تمسح وتعيد الكتابة. يلاحظ MeraLang أن لوحة المفاتيح على لغة خاطئة، فيصحّح النص ويبدّل اللغة تلقائيا وأنت تكتب.",
    steps: [
      ["شغّل البرنامج", "أيقونته بجانب الساعة.", ["ثبّت MeraLang من <b>Microsoft Store</b> ثم شغّله.", "يعمل بهدوء و<b>أيقونته بجانب الساعة</b>، وقد تكون خلف السهم ^.", "<b>انقر على الأيقونة</b> لفتح النافذة."]],
      ["اختر اللغات", "لغات كتابتك.", ["فعّل <b>التصحيح التلقائي</b>.", "تحت <b>لغات الكتابة</b> تظهر لوحات المفاتيح المثبتة في Windows فقط.", "<b>التشغيل مع بدء Windows</b> مفعّل من البداية."]],
      ["التصحيح والتراجع", "مفتاح Pause يعيد ما كتبت.", ["إذا صحّح كلمة لم تُرد تصحيحها، اضغط <b>Pause</b> مباشرة.", "يمكنك اختيار <b>تبديل اللغة فقط</b> دون تغيير النص.", "ضع <b>اختصارا</b> لتشغيل التصحيح وإيقافه."]],
      ["لغة الواجهة", "10 لغات.", ["انقر على زر <b>الكرة الأرضية</b> أعلى النافذة.", "اختر لغتك، ومنها <b>العربية</b>.", "تنقلب الواجهة من اليمين إلى اليسار."]],
      ["Pro", "بلا حدود يومية.", ["<b>Ctrl+Shift+F9</b>: تحويل النص المحدد.", "<b>برامج مستثناة</b> لا يصحّح فيها.", "<b>قوائم كلمات</b> خاصة بك، وشراء لمرة واحدة."]],
    ],
    aboutSummary: "شرح برنامج MeraLang: تصحيح لغة لوحة المفاتيح في Windows",
    about: [
      "ما هو برنامج MeraLang؟", "MeraLang برنامج صغير لنظام Windows 10 و11 <strong>يصحّح النص المكتوب بلغة لوحة مفاتيح خاطئة ويبدّل اللغة</strong>. يدعم العربية والإنجليزية والفرنسية والإسبانية والألمانية والتركية والروسية والفارسية، ويستعمل فقط اللغات المثبتة في جهازك.",
      "لماذا تحتاج إليه؟", "كل من يكتب بلغتين يعرف المشكلة: ترفع رأسك فتجد جملة كاملة من حروف غير مفهومة. MeraLang يصحّحها في لحظتها، فلا تمسح ولا تعيد الكتابة.",
      "المميزات", ["تصحيح تلقائي مع تبديل اللغة.", "مفتاح تراجع فوري.", "تشغيل وإيقاف لكل لغة.", "يعمل دون إنترنت، ولا يحفظ ما تكتبه ولا يرسله.", "لا يصحّح في حقول كلمات السر، ولا في نوافذ الأوامر افتراضيا."],
      "النسخة المجانية وPro", "المجاني: 25 تصحيحا و25 تبديلا تلقائيا للغة كل يوم، ويتجدد العدد عند منتصف الليل. Pro بشراء لمرة واحدة بسعر 4.99 دولار: بلا حدود، وتحويل النص المحدد، والبرامج المستثناة، والقاموس الشخصي. ملاحظة: البرامج التي تعمل بصلاحيات المسؤول لا يمكن التصحيح فيها.",
      "تحميل MeraLang", "البرنامج منشور في متجر Microsoft. اضغط زر Microsoft Store في أعلى الصفحة ثم زر التثبيت. من تطوير د. سفيان مرابطي."],
  },
  en: {
    pageTitle: "MeraLang | Fix Text Typed in the Wrong Keyboard Language in Windows — Free",
    metaDesc: "MeraLang fixes text typed with the wrong keyboard layout and switches the language: Arabic, English, French and more. Works offline and never stores what you type.",
    free: "Free version",
    chips: ["Windows 10 & 11", "8 typing languages", "Works offline", "Never stores text"],
    headline: "Wrong keyboard language? Fixed",
    lead: "Stop deleting and retyping. MeraLang notices the keyboard is set to the wrong language, fixes the text and switches the layout while you type.",
    steps: [
      ["Start it", "Its icon sits by the clock.", ["Install MeraLang from the <b>Microsoft Store</b>, then start it.", "It runs quietly with its <b>icon next to the clock</b>, possibly behind the ^ arrow.", "<b>Click the icon</b> to open the window."]],
      ["Choose languages", "The ones you type.", ["Turn on <b>Automatic correction</b>.", "<b>Typing languages</b> lists only the layouts installed in Windows.", "<b>Start with Windows</b> is on from the start."]],
      ["Fix and revert", "Pause puts it back.", ["Did it change a word you meant? Press <b>Pause</b> right after.", "<b>Switch layout only</b> leaves the typed text alone.", "Set a <b>hotkey</b> to turn correction on or off."]],
      ["Interface language", "10 languages.", ["Click the <b>globe</b> button at the top.", "Pick your language.", "Arabic turns the window right to left."]],
      ["Pro", "No daily limit.", ["<b>Ctrl+Shift+F9</b>: convert the selected text.", "<b>Excluded apps</b> where nothing is corrected.", "Your own <b>word lists</b>; a one-time purchase."]],
    ],
    aboutSummary: "About MeraLang: fix the wrong keyboard language in Windows",
    about: [
      "What is MeraLang?", "MeraLang is a small Windows 10 and 11 app that <strong>fixes text typed with the wrong keyboard layout and switches the language</strong>. It supports Arabic, English, French, Spanish, German, Turkish, Russian and Persian, using only the layouts installed on your PC.",
      "Why use it?", "Anyone who types in two languages knows it: you look up and the whole sentence is gibberish. MeraLang fixes it on the spot, so there is nothing to delete and retype.",
      "Features", ["Automatic correction and layout switching.", "A revert key.", "On or off per language.", "Offline; typed text is never saved or sent.", "No correction in password fields, nor in terminals by default."],
      "Free and Pro", "Free: 25 corrections and 25 automatic layout switches a day, reset at midnight. Pro, a one-time US$4.99 purchase: no limits, convert selected text, excluded apps and a personal dictionary. Note: programs running as administrator cannot be corrected.",
      "Download MeraLang", "MeraLang is published on the Microsoft Store. Press the Microsoft Store button at the top of this page, then install. Made by Dr Soufiane Merabti."],
  },
  fr: {
    pageTitle: "MeraLang | Corriger un texte tapé dans la mauvaise langue de clavier — Gratuit",
    metaDesc: "MeraLang corrige le texte tapé avec la mauvaise disposition de clavier et change la langue : arabe, français, anglais et plus. Hors ligne, rien n'est enregistré.",
    free: "Version gratuite",
    chips: ["Windows 10 et 11", "8 langues de frappe", "Hors ligne", "Rien n'est gardé"],
    headline: "Mauvaise langue ? C'est corrigé",
    lead: "Fini d'effacer et de retaper. MeraLang remarque que le clavier est dans la mauvaise langue, corrige le texte et change de disposition pendant la frappe.",
    steps: [
      ["Lancez-le", "Icône près de l'horloge.", ["Installez MeraLang depuis le <b>Microsoft Store</b>, puis lancez-le.", "Il travaille en silence, <b>icône près de l'horloge</b>, parfois derrière la flèche ^.", "<b>Cliquez sur l'icône</b> pour ouvrir la fenêtre."]],
      ["Choisissez", "Vos langues de frappe.", ["Activez <b>Automatic correction</b>.", "<b>Typing languages</b> ne liste que les claviers installés dans Windows.", "<b>Start with Windows</b> est activé au départ."]],
      ["Corriger, revenir", "Pause rétablit.", ["Mot changé à tort ? Appuyez sur <b>Pause</b> juste après.", "<b>Switch layout only</b> ne touche pas au texte.", "Définissez un <b>raccourci</b> pour activer ou couper."]],
      ["Langue d'affichage", "10 langues.", ["Cliquez sur le bouton <b>globe</b> en haut.", "Choisissez votre langue.", "L'arabe passe la fenêtre de droite à gauche."]],
      ["Pro", "Sans limite.", ["<b>Ctrl+Shift+F9</b> : convertir le texte sélectionné.", "<b>Applications exclues</b> de la correction.", "Vos <b>listes de mots</b> ; achat unique."]],
    ],
    aboutSummary: "À propos de MeraLang : corriger la langue du clavier sous Windows",
    about: [
      "Qu'est-ce que MeraLang ?", "MeraLang est une petite application pour Windows 10 et 11 qui <strong>corrige le texte tapé avec la mauvaise disposition et change la langue</strong> : arabe, anglais, français, espagnol, allemand, turc, russe et persan, avec les seuls claviers installés.",
      "Pourquoi l'utiliser ?", "Quand on écrit en deux langues, on lève les yeux et la phrase entière est illisible. MeraLang la corrige sur le champ.",
      "Fonctions", ["Correction et changement de langue automatiques.", "Touche de retour.", "Activation par langue.", "Hors ligne ; la frappe n'est ni gardée ni envoyée.", "Rien dans les champs de mot de passe, ni par défaut dans les terminaux."],
      "Gratuit et Pro", "Gratuit : 25 corrections et 25 changements automatiques par jour, remis à zéro à minuit. Pro, achat unique de 4,99 US$ : sans limite, conversion de la sélection, applications exclues, dictionnaire personnel. À noter : les programmes lancés en administrateur ne sont pas corrigés.",
      "Télécharger MeraLang", "MeraLang est publié sur le Microsoft Store. Cliquez sur le bouton Microsoft Store en haut, puis installez. Réalisé par Dr Soufiane Merabti."],
  },
  de: {
    pageTitle: "MeraLang | Text in der falschen Tastatursprache korrigieren (Windows) — Gratis",
    metaDesc: "MeraLang korrigiert Text, der mit falschem Tastaturlayout getippt wurde, und wechselt die Sprache. Arabisch, Englisch, Deutsch und mehr. Offline, nichts wird gespeichert.",
    free: "Gratisversion",
    chips: ["Windows 10 und 11", "8 Tippsprachen", "Offline", "Speichert nichts"],
    headline: "Falsche Sprache? Korrigiert",
    lead: "Nicht mehr löschen und neu tippen. MeraLang merkt, dass die Tastatur auf der falschen Sprache steht, korrigiert den Text und wechselt das Layout beim Schreiben.",
    steps: [
      ["Starten", "Symbol neben der Uhr.", ["MeraLang aus dem <b>Microsoft Store</b> installieren und starten.", "Es läuft leise, <b>Symbol neben der Uhr</b>, eventuell hinter dem Pfeil ^.", "<b>Symbol anklicken</b> öffnet das Fenster."]],
      ["Sprachen wählen", "Die Sie tippen.", ["<b>Automatic correction</b> einschalten.", "<b>Typing languages</b> zeigt nur in Windows installierte Layouts.", "<b>Start with Windows</b> ist von Anfang an ein."]],
      ["Korrigieren", "Pause macht es zurück.", ["Falsch geändert? Direkt danach <b>Pause</b> drücken.", "<b>Switch layout only</b> lässt den Text stehen.", "Ein <b>Tastenkürzel</b> schaltet die Korrektur."]],
      ["Anzeigesprache", "10 Sprachen.", ["Oben auf den <b>Globus</b> klicken.", "Sprache wählen.", "Bei Arabisch läuft das Fenster von rechts nach links."]],
      ["Pro", "Ohne Tageslimit.", ["<b>Strg+Umschalt+F9</b>: markierten Text umwandeln.", "<b>Ausgenommene Programme</b>.", "Eigene <b>Wortlisten</b>; Einmalkauf."]],
    ],
    aboutSummary: "Über MeraLang: falsche Tastatursprache in Windows korrigieren",
    about: [
      "Was ist MeraLang?", "MeraLang ist eine kleine App für Windows 10 und 11, die <strong>Text aus dem falschen Tastaturlayout korrigiert und die Sprache wechselt</strong>: Arabisch, Englisch, Französisch, Spanisch, Deutsch, Türkisch, Russisch und Persisch, nur mit installierten Layouts.",
      "Wozu?", "Wer in zwei Sprachen tippt, kennt das: Man schaut auf und der Satz ist Buchstabensalat. MeraLang behebt das sofort.",
      "Funktionen", ["Automatische Korrektur und Sprachwechsel.", "Rückgängig-Taste.", "Je Sprache ein- und ausschaltbar.", "Offline; Getipptes wird weder gespeichert noch gesendet.", "Keine Korrektur in Passwortfeldern, standardmäßig auch nicht im Terminal."],
      "Gratis und Pro", "Gratis: 25 Korrekturen und 25 automatische Wechsel pro Tag, Neustart um Mitternacht. Pro, Einmalkauf für 4,99 US$: ohne Limit, markierten Text umwandeln, ausgenommene Programme, eigenes Wörterbuch. Hinweis: Programme mit Administratorrechten werden nicht korrigiert.",
      "MeraLang laden", "MeraLang ist im Microsoft Store erschienen. Oben auf Microsoft Store drücken und installieren. Von Dr Soufiane Merabti."],
  },
  es: {
    pageTitle: "MeraLang | Corregir texto escrito con el teclado en otro idioma (Windows) — Gratis",
    metaDesc: "MeraLang corrige el texto escrito con la distribución de teclado equivocada y cambia el idioma: árabe, español, inglés y más. Sin conexión, no guarda lo que escribes.",
    free: "Versión gratuita",
    chips: ["Windows 10 y 11", "8 idiomas", "Sin conexión", "No guarda texto"],
    headline: "¿Idioma equivocado? Corregido",
    lead: "Deja de borrar y reescribir. MeraLang nota que el teclado está en otro idioma, corrige el texto y cambia la distribución mientras escribes.",
    steps: [
      ["Inícialo", "Icono junto al reloj.", ["Instala MeraLang desde <b>Microsoft Store</b> y ábrelo.", "Trabaja en silencio, <b>icono junto al reloj</b>, quizá tras la flecha ^.", "<b>Haz clic en el icono</b> para abrir la ventana."]],
      ["Elige idiomas", "Los que escribes.", ["Activa <b>Automatic correction</b>.", "<b>Typing languages</b> solo muestra los teclados instalados en Windows.", "<b>Start with Windows</b> viene activado."]],
      ["Corregir y volver", "Pause lo restaura.", ["¿Cambió una palabra que querías? Pulsa <b>Pause</b> enseguida.", "<b>Switch layout only</b> no toca el texto.", "Pon un <b>atajo</b> para activar o desactivar."]],
      ["Idioma de la app", "10 idiomas.", ["Pulsa el botón del <b>globo</b> arriba.", "Elige tu idioma.", "En árabe la ventana va de derecha a izquierda."]],
      ["Pro", "Sin límite diario.", ["<b>Ctrl+Shift+F9</b>: convertir el texto seleccionado.", "<b>Aplicaciones excluidas</b>.", "Tus <b>listas de palabras</b>; pago único."]],
    ],
    aboutSummary: "Sobre MeraLang: corregir el idioma del teclado en Windows",
    about: [
      "¿Qué es MeraLang?", "MeraLang es una pequeña aplicación para Windows 10 y 11 que <strong>corrige el texto escrito con la distribución equivocada y cambia el idioma</strong>: árabe, inglés, francés, español, alemán, turco, ruso y persa, solo con los teclados instalados.",
      "¿Para qué sirve?", "Quien escribe en dos idiomas lo conoce: levantas la vista y la frase entera no se entiende. MeraLang la arregla al momento.",
      "Funciones", ["Corrección y cambio de idioma automáticos.", "Tecla para deshacer.", "Activación por idioma.", "Sin conexión; no guarda ni envía lo que escribes.", "No corrige en campos de contraseña ni, por defecto, en terminales."],
      "Gratis y Pro", "Gratis: 25 correcciones y 25 cambios automáticos al día, se reinician a medianoche. Pro, pago único de 4,99 US$: sin límites, convertir selección, aplicaciones excluidas y diccionario personal. Nota: no se corrige en programas ejecutados como administrador.",
      "Descargar MeraLang", "MeraLang está en Microsoft Store. Pulsa el botón Microsoft Store arriba e instálalo. Creado por el Dr. Soufiane Merabti."],
  },
  pt: {
    pageTitle: "MeraLang | Corrigir texto digitado no idioma errado do teclado (Windows) — Grátis",
    metaDesc: "O MeraLang corrige o texto digitado com o layout de teclado errado e troca o idioma: árabe, português via inglês, francês e mais. Offline, não guarda o que você digita.",
    free: "Versão grátis",
    chips: ["Windows 10 e 11", "8 idiomas", "Funciona offline", "Não guarda texto"],
    headline: "Idioma errado? Corrigido",
    lead: "Chega de apagar e digitar de novo. O MeraLang percebe que o teclado está no idioma errado, corrige o texto e troca o layout enquanto você digita.",
    steps: [
      ["Inicie", "Ícone ao lado do relógio.", ["Instale o MeraLang pela <b>Microsoft Store</b> e abra.", "Ele roda em silêncio, <b>ícone ao lado do relógio</b>, talvez atrás da seta ^.", "<b>Clique no ícone</b> para abrir a janela."]],
      ["Escolha idiomas", "Os que você digita.", ["Ative <b>Automatic correction</b>.", "<b>Typing languages</b> mostra só os layouts instalados no Windows.", "<b>Start with Windows</b> já vem ligado."]],
      ["Corrigir e voltar", "Pause desfaz.", ["Mudou uma palavra que você queria? Tecle <b>Pause</b> logo depois.", "<b>Switch layout only</b> não mexe no texto.", "Defina um <b>atalho</b> para ligar ou desligar."]],
      ["Idioma do app", "10 idiomas.", ["Clique no botão do <b>globo</b> no topo.", "Escolha seu idioma.", "Em árabe a janela vai da direita para a esquerda."]],
      ["Pro", "Sem limite diário.", ["<b>Ctrl+Shift+F9</b>: converter o texto selecionado.", "<b>Apps excluídos</b>.", "Suas <b>listas de palavras</b>; compra única."]],
    ],
    aboutSummary: "Sobre o MeraLang: corrigir o idioma do teclado no Windows",
    about: [
      "O que é o MeraLang?", "O MeraLang é um pequeno app para Windows 10 e 11 que <strong>corrige o texto digitado com o layout errado e troca o idioma</strong>: árabe, inglês, francês, espanhol, alemão, turco, russo e persa, só com os teclados instalados.",
      "Por que usar?", "Quem digita em dois idiomas conhece: você olha e a frase inteira virou letras sem sentido. O MeraLang resolve na hora.",
      "Recursos", ["Correção e troca de idioma automáticas.", "Tecla para desfazer.", "Liga e desliga por idioma.", "Offline; o que você digita não é salvo nem enviado.", "Não corrige em campos de senha nem, por padrão, em terminais."],
      "Grátis e Pro", "Grátis: 25 correções e 25 trocas automáticas por dia, zeradas à meia-noite. Pro, compra única de US$ 4,99: sem limites, converter seleção, apps excluídos e dicionário pessoal. Obs.: programas executados como administrador não são corrigidos.",
      "Baixar o MeraLang", "O MeraLang está na Microsoft Store. Clique no botão Microsoft Store no topo e instale. Feito pelo Dr. Soufiane Merabti."],
  },
});
text.pt.metaDesc = "O MeraLang corrige o texto digitado com o layout de teclado errado e troca o idioma: árabe, inglês, francês e mais. Offline, não guarda o que você digita.";

const steps = (lang) => [
  step("tray", 527, 264, "tray"), lang === "ar" ? step("arabic", 804, 611, "check") : step("general", 806, 613, "check"),
  step("correction", 806, 613, "undo"), step("languages", 844, 637, "globe"), step("pro", 806, 613, "star"),
];

module.exports = { theme: "lang", name: "MeraLang", base, storeId: "9NDTR1V8T687", text, steps, sim };
