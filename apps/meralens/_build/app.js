// MeraLens tutorial page. Facts: the app's README, License.cs and interface strings (drmerabti/MeraLens).
"use strict";
const { step, scene, pack } = require("../../tutorial/kit.js");
const base = "/apps/meralens/";

const W = {
  ar: ["الحديقة", "الميزانية.xlsx", "محضر الاجتماع.pdf", "دليل الزراعة.docx", "خرطوم {} | 18", "تفتح {} أبوابها السبت.", "{} تحتاج إلى شمس الصباح."],
  en: ["garden", "Shopping budget.xlsx", "Meeting notes.pdf", "Planting guide.docx", "{} hose | 18", "The {} opens on Saturday.", "The {} needs morning sun."],
  fr: ["jardin", "Budget.xlsx", "Compte rendu.pdf", "Plantation.docx", "Tuyau de {} | 18", "Le {} ouvre samedi.", "Le {} aime le soleil."],
  de: ["Garten", "Budget.xlsx", "Protokoll.pdf", "Pflanzplan.docx", "{}schlauch | 18", "Der {} öffnet Samstag.", "Der {} braucht Sonne."],
  es: ["jardín", "Presupuesto.xlsx", "Acta.pdf", "Siembra.docx", "Manguera de {} | 18", "El {} abre el sábado.", "El {} necesita sol."],
  pt: ["jardim", "Orçamento.xlsx", "Ata.pdf", "Plantio.docx", "Mangueira de {} | 18", "O {} abre sábado.", "O {} precisa de sol."],
};

const sim = (lang, t) => {
  const w = W[lang], rtl = lang === "ar" ? ' dir="rtl"' : "";
  const res = [["r1", "#107C41", "X", 1], ["r2", "#C42B1C", "PDF", 2], ["r3", "#185ABD", "W", 3]]
    .map(([c, color, mark, i]) => `<div class="s-res ${c}"${rtl}><i style="background:${color}">${mark}</i><span><b><bdi>${w[i]}</bdi></b><small>${w[i + 3].replace("{}", `<mark>${w[0]}</mark>`)}</small></span></div>`).join("\n            ");
  return scene(t.headline, `
          <div class="win s-win"><div class="win-bar"><img src="${base}icon.png" alt=""><span>MeraLens</span><i class="x">─□✕</i></div>
            <div class="s-box"${rtl}><span class="s-type">${w[0]}</span><span class="s-caret"></span></div>
            ${res}
          </div>
        `, base);
};

const text = pack({
  ar: {
    pageTitle: "MeraLens | البحث داخل ملفات PDF وWord وExcel في Windows — تحميل مجاني",
    metaDesc: "MeraLens يبحث عن أي كلمة داخل ملفاتك: PDF وWord وExcel وPowerPoint، ويريك مكانها بالصفحة أو الخلية. يعمل دون إنترنت على Windows 10 و11.",
    free: "نسخة مجانية",
    chips: ["Windows 10 و11", "PDF وWord وExcel", "يعمل دون إنترنت", "10 لغات"],
    headline: "ابحث داخل كل ملفاتك دفعة واحدة",
    lead: "نسيت في أي ملف كتبت تلك العبارة؟ اكتب كلمة واحدة فيريك MeraLens الملفات التي تحتويها ومكانها داخل كل ملف.",
    steps: [
      ["افتح البرنامج", "أيقونته بجانب الساعة.", ["ثبّت MeraLens من <b>Microsoft Store</b> ثم شغّله.", "يبقى <b>بجانب الساعة</b>، وقد يكون خلف السهم ^.", "<b>Ctrl+Space</b> يفتح البحث السريع."]],
      ["أضف مجلدا", "حيث ملفاتك.", ["انقر <b>Add folder</b>.", "اختر مجلدا، <b>لا القرص كله</b>.", "تُفهرس الملفات مرة واحدة ثم يصير البحث فوريا."]],
      ["ابحث", "اكتب كلمة.", ["اكتب الكلمة في خانة البحث.", "ترى <b>اسم الملف</b> والجملة التي فيها الكلمة ملوّنة.", "ومكانها: <b>الصفحة</b> أو <b>الشريحة</b> أو <b>الخلية</b>."]],
      ["صفّ النتائج", "حسب النوع والتاريخ.", ["اختر <b>PDF</b> أو <b>Word</b> أو <b>Excel</b> أو غيرها.", "حدّد المدة من قائمة <b>التاريخ</b>.", "تبقى النتائج المطلوبة فقط."]],
      ["الإعدادات", "اضبطه كما تحب.", ["<b>المجلدات المفهرسة</b> و<b>اختصار</b> البحث السريع.", "<b>Start with Windows</b> مفعّل من البداية.", "<b>لغات التعرف على النص</b> في الصور."]],
    ],
    aboutSummary: "شرح برنامج MeraLens: البحث داخل الملفات في Windows",
    about: [
      "ما هو برنامج MeraLens؟", "MeraLens برنامج لنظام Windows 10 و11 <strong>يبحث داخل محتوى ملفاتك</strong>: PDF وWord وExcel وPowerPoint. تختار المجلدات، فيفهرسها مرة، ثم يعطيك النتائج فور الكتابة مع مكان الكلمة داخل الملف.",
      "لماذا تحتاج إليه؟", "حين تتراكم التقارير والمحاضر والجداول يصير فتحها واحدا بعد الآخر ضياعا للوقت. كلمة واحدة تتذكرها تكفي للوصول إلى الملف.",
      "المميزات", ["البحث في المحتوى وفي أسماء الملفات.", "تصفية حسب نوع الملف والتاريخ.", "البحث من الشاشة: حدّد منطقة فيها نص وابحث عنه.", "يعمل دون إنترنت، وملفاتك تبقى في جهازك.", "عشر لغات منها العربية."],
      "النسخة المجانية وPro", "تجربة Pro لمدة 7 أيام. المجاني بعدها: البحث في نصوص الملفات، و5 عمليات بحث من الشاشة كل يوم. Pro بشراء لمرة واحدة بسعر 4.99 دولار: البحث داخل الصور وملفات PDF الممسوحة، والبحث عن المرادفات بلغات أخرى، وبحث الشاشة بلا حدود. ملاحظة: صيغتا doc وppt القديمتان غير مدعومتين، وفتح الملف عند موضع الكلمة يحتاج إلى Office.",
      "تحميل MeraLens", "البرنامج منشور في متجر Microsoft. اضغط زر Microsoft Store في أعلى الصفحة ثم زر التثبيت. من تطوير د. سفيان مرابطي."],
  },
  en: {
    pageTitle: "MeraLens | Search Inside PDF, Word and Excel Files in Windows — Free Download",
    metaDesc: "MeraLens finds any word inside your files: PDF, Word, Excel and PowerPoint, and shows the page or cell. Works offline on Windows 10 and 11.",
    free: "Free version",
    chips: ["Windows 10 & 11", "PDF, Word, Excel", "Works offline", "10 languages"],
    headline: "Search inside all your files",
    lead: "Forgot which file that sentence was in? Type one word and MeraLens lists the files that contain it, with the exact place in each.",
    steps: [
      ["Open it", "Its icon sits by the clock.", ["Install MeraLens from the <b>Microsoft Store</b>, then start it.", "It stays <b>next to the clock</b>, possibly behind the ^ arrow.", "<b>Ctrl+Space</b> opens quick search."]],
      ["Add a folder", "Where your files are.", ["Click <b>Add folder</b>.", "Choose a folder, <b>not a whole drive</b>.", "Files are indexed once; then search is instant."]],
      ["Search", "Type a word.", ["Type in the search box.", "See the <b>file name</b> and the sentence with the word highlighted.", "And where it is: <b>page</b>, <b>slide</b> or <b>cell</b>."]],
      ["Filter", "By type and date.", ["Choose <b>PDF</b>, <b>Word</b>, <b>Excel</b> and so on.", "Pick a period from the <b>date</b> list.", "Only what you want stays."]],
      ["Settings", "Make it yours.", ["<b>Indexed folders</b> and the quick search <b>shortcut</b>.", "<b>Start with Windows</b> is on from the start.", "<b>Text recognition languages</b> for images."]],
    ],
    aboutSummary: "About MeraLens: search inside files in Windows",
    about: [
      "What is MeraLens?", "MeraLens is a Windows 10 and 11 app that <strong>searches the content of your files</strong>: PDF, Word, Excel and PowerPoint. Choose folders, let it index them once, then get results as you type, with the place of the word inside each file.",
      "Why use it?", "When reports, minutes and spreadsheets pile up, opening them one by one wastes time. One word you remember is enough to reach the file.",
      "Features", ["Searches contents and file names.", "Filters by file type and date.", "Search from screen: select an area with text and look it up.", "Offline; your files stay on your PC.", "10 languages including Arabic."],
      "Free and Pro", "A 7-day Pro trial. Free after that: text search in files and 5 screen searches a day. Pro, a one-time US$4.99 purchase: search inside images and scanned PDFs, synonyms in other languages and unlimited screen search. Note: the old doc and ppt formats are not supported, and opening a file at the found place needs Office.",
      "Download MeraLens", "MeraLens is published on the Microsoft Store. Press the Microsoft Store button at the top of this page, then install. Made by Dr Soufiane Merabti."],
  },
  fr: {
    pageTitle: "MeraLens | Chercher dans les fichiers PDF, Word et Excel sous Windows — Gratuit",
    metaDesc: "MeraLens trouve n'importe quel mot dans vos fichiers PDF, Word, Excel et PowerPoint et montre la page ou la cellule. Hors ligne, Windows 10 et 11.",
    free: "Version gratuite",
    chips: ["Windows 10 et 11", "PDF, Word, Excel", "Hors ligne", "10 langues"],
    headline: "Cherchez dans tous vos fichiers",
    lead: "Vous ne savez plus dans quel fichier était cette phrase ? Tapez un mot et MeraLens liste les fichiers qui le contiennent, avec l'endroit exact.",
    steps: [
      ["Ouvrez-le", "Icône près de l'horloge.", ["Installez MeraLens depuis le <b>Microsoft Store</b>, puis lancez-le.", "Il reste <b>près de l'horloge</b>, parfois derrière la flèche ^.", "<b>Ctrl+Espace</b> ouvre la recherche rapide."]],
      ["Ajoutez un dossier", "Là où sont vos fichiers.", ["Cliquez sur <b>Add folder</b>.", "Choisissez un dossier, <b>pas un disque entier</b>.", "L'indexation se fait une fois, puis la recherche est immédiate."]],
      ["Cherchez", "Tapez un mot.", ["Écrivez dans la zone de recherche.", "Vous voyez le <b>nom du fichier</b> et la phrase, mot surligné.", "Et l'endroit : <b>page</b>, <b>diapo</b> ou <b>cellule</b>."]],
      ["Filtrez", "Par type et date.", ["Choisissez <b>PDF</b>, <b>Word</b>, <b>Excel</b>…", "Choisissez une période dans la liste des <b>dates</b>.", "Il ne reste que l'utile."]],
      ["Réglages", "À votre goût.", ["<b>Dossiers indexés</b> et <b>raccourci</b> de recherche.", "<b>Start with Windows</b> est activé au départ.", "<b>Langues de reconnaissance</b> pour les images."]],
    ],
    aboutSummary: "À propos de MeraLens : chercher dans les fichiers sous Windows",
    about: [
      "Qu'est-ce que MeraLens ?", "MeraLens est une application pour Windows 10 et 11 qui <strong>cherche dans le contenu de vos fichiers</strong> PDF, Word, Excel et PowerPoint. Les dossiers choisis sont indexés une fois, puis les résultats apparaissent pendant la frappe.",
      "Pourquoi l'utiliser ?", "Quand rapports, comptes rendus et tableaux s'accumulent, les ouvrir un à un fait perdre du temps. Un seul mot suffit pour retrouver le fichier.",
      "Fonctions", ["Recherche dans le contenu et les noms.", "Filtres par type et date.", "Recherche depuis l'écran : sélectionnez une zone de texte.", "Hors ligne ; vos fichiers restent sur votre PC.", "10 langues dont l'arabe."],
      "Gratuit et Pro", "Essai Pro de 7 jours. Ensuite, gratuit : recherche dans le texte des fichiers et 5 recherches depuis l'écran par jour. Pro, achat unique de 4,99 US$ : images et PDF numérisés, synonymes dans d'autres langues, recherche d'écran illimitée. À noter : les anciens formats doc et ppt ne sont pas pris en charge, et l'ouverture à l'endroit trouvé demande Office.",
      "Télécharger MeraLens", "MeraLens est publié sur le Microsoft Store. Cliquez sur le bouton Microsoft Store en haut, puis installez. Réalisé par Dr Soufiane Merabti."],
  },
  de: {
    pageTitle: "MeraLens | In PDF-, Word- und Excel-Dateien suchen unter Windows — Gratis",
    metaDesc: "MeraLens findet jedes Wort in Ihren PDF-, Word-, Excel- und PowerPoint-Dateien und zeigt Seite oder Zelle. Offline, für Windows 10 und 11.",
    free: "Gratisversion",
    chips: ["Windows 10 und 11", "PDF, Word, Excel", "Offline", "10 Sprachen"],
    headline: "Alle Dateien auf einmal durchsuchen",
    lead: "Vergessen, in welcher Datei der Satz stand? Ein Wort eingeben, und MeraLens zeigt die Dateien, die es enthalten, mit der genauen Stelle.",
    steps: [
      ["Öffnen", "Symbol neben der Uhr.", ["MeraLens aus dem <b>Microsoft Store</b> installieren und starten.", "Es bleibt <b>neben der Uhr</b>, eventuell hinter dem Pfeil ^.", "<b>Strg+Leertaste</b> öffnet die Schnellsuche."]],
      ["Ordner hinzufügen", "Wo Ihre Dateien sind.", ["Auf <b>Add folder</b> klicken.", "Einen Ordner wählen, <b>kein ganzes Laufwerk</b>.", "Einmal indiziert, dann sofort durchsuchbar."]],
      ["Suchen", "Ein Wort tippen.", ["In das Suchfeld schreiben.", "Sie sehen <b>Dateiname</b> und Satz mit markiertem Wort.", "Und die Stelle: <b>Seite</b>, <b>Folie</b> oder <b>Zelle</b>."]],
      ["Filtern", "Nach Typ und Datum.", ["<b>PDF</b>, <b>Word</b>, <b>Excel</b> usw. wählen.", "Zeitraum in der <b>Datumsliste</b> wählen.", "Nur das Gesuchte bleibt."]],
      ["Einstellungen", "Ganz nach Wunsch.", ["<b>Indizierte Ordner</b> und <b>Tastenkürzel</b>.", "<b>Start with Windows</b> ist von Anfang an ein.", "<b>Sprachen der Texterkennung</b> für Bilder."]],
    ],
    aboutSummary: "Über MeraLens: in Dateien suchen unter Windows",
    about: [
      "Was ist MeraLens?", "MeraLens ist eine App für Windows 10 und 11, die den <strong>Inhalt Ihrer Dateien durchsucht</strong>: PDF, Word, Excel und PowerPoint. Gewählte Ordner werden einmal indiziert, danach erscheinen Treffer schon beim Tippen.",
      "Wozu?", "Wenn sich Berichte, Protokolle und Tabellen stapeln, kostet das Öffnen jeder Datei Zeit. Ein erinnertes Wort genügt.",
      "Funktionen", ["Durchsucht Inhalt und Dateinamen.", "Filter nach Typ und Datum.", "Suche vom Bildschirm: Textbereich markieren.", "Offline; Ihre Dateien bleiben auf dem PC.", "10 Sprachen."],
      "Gratis und Pro", "7 Tage Pro zum Testen. Danach gratis: Textsuche in Dateien und 5 Bildschirmsuchen pro Tag. Pro, Einmalkauf für 4,99 US$: Bilder und gescannte PDFs, Synonyme in anderen Sprachen, unbegrenzte Bildschirmsuche. Hinweis: Die alten Formate doc und ppt werden nicht unterstützt; Öffnen an der Fundstelle braucht Office.",
      "MeraLens laden", "MeraLens ist im Microsoft Store erschienen. Oben auf Microsoft Store drücken und installieren. Von Dr Soufiane Merabti."],
  },
  es: {
    pageTitle: "MeraLens | Buscar dentro de archivos PDF, Word y Excel en Windows — Gratis",
    metaDesc: "MeraLens encuentra cualquier palabra dentro de tus PDF, Word, Excel y PowerPoint y muestra la página o la celda. Sin conexión, Windows 10 y 11.",
    free: "Versión gratuita",
    chips: ["Windows 10 y 11", "PDF, Word, Excel", "Sin conexión", "10 idiomas"],
    headline: "Busca dentro de tus archivos",
    lead: "¿Olvidaste en qué archivo estaba esa frase? Escribe una palabra y MeraLens muestra los archivos que la contienen, con el lugar exacto.",
    steps: [
      ["Ábrelo", "Icono junto al reloj.", ["Instala MeraLens desde <b>Microsoft Store</b> y ábrelo.", "Queda <b>junto al reloj</b>, quizá tras la flecha ^.", "<b>Ctrl+Espacio</b> abre la búsqueda rápida."]],
      ["Añade una carpeta", "Donde están tus archivos.", ["Pulsa <b>Add folder</b>.", "Elige una carpeta, <b>no un disco entero</b>.", "Se indexan una vez y la búsqueda es inmediata."]],
      ["Busca", "Escribe una palabra.", ["Escribe en el cuadro de búsqueda.", "Ves el <b>nombre del archivo</b> y la frase con la palabra marcada.", "Y el lugar: <b>página</b>, <b>diapositiva</b> o <b>celda</b>."]],
      ["Filtra", "Por tipo y fecha.", ["Elige <b>PDF</b>, <b>Word</b>, <b>Excel</b>…", "Escoge un periodo en la lista de <b>fechas</b>.", "Queda solo lo que buscas."]],
      ["Ajustes", "A tu gusto.", ["<b>Carpetas indexadas</b> y <b>atajo</b> de búsqueda.", "<b>Start with Windows</b> viene activado.", "<b>Idiomas de reconocimiento</b> para imágenes."]],
    ],
    aboutSummary: "Sobre MeraLens: buscar dentro de archivos en Windows",
    about: [
      "¿Qué es MeraLens?", "MeraLens es una aplicación para Windows 10 y 11 que <strong>busca en el contenido de tus archivos</strong> PDF, Word, Excel y PowerPoint. Indexa una vez las carpetas elegidas y muestra resultados mientras escribes.",
      "¿Para qué sirve?", "Cuando se acumulan informes, actas y hojas de cálculo, abrirlos uno a uno cuesta tiempo. Basta una palabra que recuerdes.",
      "Funciones", ["Busca en el contenido y en los nombres.", "Filtros por tipo y fecha.", "Buscar desde la pantalla: selecciona una zona con texto.", "Sin conexión; tus archivos no salen del equipo.", "10 idiomas."],
      "Gratis y Pro", "Prueba Pro de 7 días. Después, gratis: búsqueda de texto en archivos y 5 búsquedas desde la pantalla al día. Pro, pago único de 4,99 US$: imágenes y PDF escaneados, sinónimos en otros idiomas y búsqueda de pantalla sin límite. Nota: no admite los formatos antiguos doc y ppt, y abrir en el lugar hallado requiere Office.",
      "Descargar MeraLens", "MeraLens está en Microsoft Store. Pulsa el botón Microsoft Store arriba e instálalo. Creado por el Dr. Soufiane Merabti."],
  },
  pt: {
    pageTitle: "MeraLens | Pesquisar dentro de arquivos PDF, Word e Excel no Windows — Grátis",
    metaDesc: "O MeraLens acha qualquer palavra dentro dos seus PDF, Word, Excel e PowerPoint e mostra a página ou a célula. Offline, Windows 10 e 11.",
    free: "Versão grátis",
    chips: ["Windows 10 e 11", "PDF, Word, Excel", "Funciona offline", "10 idiomas"],
    headline: "Pesquise dentro dos arquivos",
    lead: "Esqueceu em qual arquivo estava aquela frase? Digite uma palavra e o MeraLens mostra os arquivos que a contêm, com o lugar exato.",
    steps: [
      ["Abra", "Ícone ao lado do relógio.", ["Instale o MeraLens pela <b>Microsoft Store</b> e abra.", "Ele fica <b>ao lado do relógio</b>, talvez atrás da seta ^.", "<b>Ctrl+Espaço</b> abre a busca rápida."]],
      ["Adicione uma pasta", "Onde estão os arquivos.", ["Clique em <b>Add folder</b>.", "Escolha uma pasta, <b>não um disco inteiro</b>.", "A indexação é feita uma vez; depois a busca é imediata."]],
      ["Pesquise", "Digite uma palavra.", ["Escreva na caixa de busca.", "Veja o <b>nome do arquivo</b> e a frase com a palavra marcada.", "E o lugar: <b>página</b>, <b>slide</b> ou <b>célula</b>."]],
      ["Filtre", "Por tipo e data.", ["Escolha <b>PDF</b>, <b>Word</b>, <b>Excel</b>…", "Escolha um período na lista de <b>datas</b>.", "Fica só o que importa."]],
      ["Configurações", "Do seu jeito.", ["<b>Pastas indexadas</b> e <b>atalho</b> da busca.", "<b>Start with Windows</b> já vem ligado.", "<b>Idiomas de reconhecimento</b> para imagens."]],
    ],
    aboutSummary: "Sobre o MeraLens: pesquisar dentro de arquivos no Windows",
    about: [
      "O que é o MeraLens?", "O MeraLens é um app para Windows 10 e 11 que <strong>pesquisa o conteúdo dos seus arquivos</strong> PDF, Word, Excel e PowerPoint. Indexa uma vez as pastas escolhidas e mostra resultados enquanto você digita.",
      "Por que usar?", "Quando relatórios, atas e planilhas se acumulam, abrir um por um custa tempo. Basta uma palavra que você lembre.",
      "Recursos", ["Pesquisa no conteúdo e nos nomes.", "Filtros por tipo e data.", "Busca pela tela: selecione uma área com texto.", "Offline; seus arquivos ficam no PC.", "10 idiomas."],
      "Grátis e Pro", "Teste Pro de 7 dias. Depois, grátis: busca de texto nos arquivos e 5 buscas pela tela por dia. Pro, compra única de US$ 4,99: imagens e PDFs digitalizados, sinônimos em outros idiomas e busca pela tela sem limite. Obs.: os formatos antigos doc e ppt não são aceitos, e abrir no local encontrado exige o Office.",
      "Baixar o MeraLens", "O MeraLens está na Microsoft Store. Clique no botão Microsoft Store no topo e instale. Feito pelo Dr. Soufiane Merabti."],
  },
});

const steps = (lang) => [
  step("tray", 527, 264, "tray"), step("add", 846, 633, "folder"),
  step(lang === "ar" ? "arabic" : "search", 846, 633, "search"), step("filter", 846, 633, "filter"), step("settings", 846, 633, "gear"),
];

module.exports = { name: "MeraLens", base, storeId: "9NQT0KXM4P35", text, steps, sim };
