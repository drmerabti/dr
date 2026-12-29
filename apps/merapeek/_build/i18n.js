// Text of the MeraPeek page, one entry per language.
// Facts come from the app's Microsoft Store listing (9MWN7VRC9Q7C); keep them in step with it.
"use strict";

const ORDER = ["ar", "en", "fr", "de", "es", "pt"];
const BASE = "/apps/merapeek/";
const pathOf = (l) => (l === "ar" ? BASE : BASE + l + "/");

const I18N = {
  ar: {
    name: "العربية", dir: "rtl", badgeLoc: "ar-sa", storeHl: "ar-SA",
    pageTitle: "MeraPeek | معاينة محتوى المجلد دون فتحه في Windows 11 — تحميل مجاني",
    metaDesc: "MeraPeek برنامج مجاني لنظام Windows 11: مرّر الفأرة فوق أي مجلد فترى ما بداخله في نافذة صغيرة دون فتحه، مع المجلدات الفرعية. حمّله مجانا من متجر Microsoft.",
    back: "التطبيقات", uiLangLabel: "لغة الصفحة",
    tagline: "اعرف ما بداخل أي مجلد دون أن تفتحه. يكفي أن تمرّر الفأرة فوقه.",
    free: "مجاني بالكامل",
    storeNote: "التحميل والتثبيت من متجر Microsoft الرسمي",
    badgeAlt: "احصل عليه من Microsoft",
    facts: ["لنظام Windows 11", "10 لغات منها العربية", "لا يتصل بالإنترنت"],
    galleryTitle: "صور من البرنامج",
    captions: [
      "مرّر الفأرة فوق مجلد فتظهر محتوياته، والمجلد الفرعي ينفتح بجانبه",
      "يعمل مع الوضع الداكن في Windows تلقائيا",
      "نافذة إعدادات بسيطة بتصميم Windows 11",
      "الإعدادات نفسها في الوضع الداكن",
    ],
    zoom: "تكبير الصورة", close: "إغلاق",
    featuresTitle: "ماذا يفعل MeraPeek؟",
    features: [
      ["معاينة بمجرد التمرير", "ضع مؤشر الفأرة على أي مجلد في مستكشف الملفات أو على سطح المكتب، فتظهر قائمة صغيرة بمحتوياته: المجلدات أولا ثم الملفات، كل منها بأيقونته الحقيقية في Windows."],
      ["مجلد داخل مجلد", "انتقل بالمؤشر إلى مجلد فرعي في القائمة فتنفتح قائمة ثانية بجانبها، فتنزل عدة مستويات في ثانية واحدة."],
      ["افتح بنقرة واحدة", "انقر على أي عنصر في القائمة: الملف يفتح في برنامجه المعتاد، والمجلد يفتح في مستكشف الملفات."],
      ["شكل Windows 11 الأصلي", "زوايا دائرية وتأثير Mica وخط Segoe UI Variable، ويتبع الوضع الفاتح أو الداكن ولون التمييز الذي اخترته في Windows."],
      ["خفيف على جهازك", "يقرأ المجلدات في الخلفية بمهلة محددة، فلا يتجمد شيء حتى مع مجلد بطيء أو مقفل."],
      ["خصوصيتك محفوظة", "يقرأ أسماء الملفات والمجلدات فقط، لا يجمع أي بيانات ولا يتصل بالإنترنت أبدا."],
    ],
    howTitle: "طريقة الاستعمال",
    steps: [
      "اضغط زر التحميل في أعلى الصفحة، فيفتح متجر Microsoft. اضغط زر التثبيت هناك، فيُثبَّت البرنامج.",
      "شغّل MeraPeek، فتظهر أيقونته الصغيرة بجانب الساعة في شريط المهام.",
      "مرّر الفأرة فوق أي مجلد وانتظر لحظة، فتظهر محتوياته.",
      "لإيقافه مؤقتا انقر على أيقونته بجانب الساعة، وانقر مرة أخرى لتشغيله.",
    ],
    settingsTitle: "الإعدادات",
    settings: [
      ["عدد العناصر في القائمة", "من 10 إلى 100، والباقي يظهر في سطر «و N أخرى…»"],
      ["مدة الانتظار", "الوقت قبل ظهور القائمة عند التمرير"],
      ["ما يظهر في القائمة", "كل شيء، أو ما تختاره فقط"],
      ["الملفات المخفية", "إظهارها أو إخفاؤها"],
      ["التشغيل مع Windows", "يبدأ بهدوء بجانب الساعة عند تشغيل الجهاز"],
      ["اللغة", "لغة Windows أو أي لغة من اللغات العشر"],
    ],
    faqTitle: "أسئلة شائعة",
    faq: [
      ["هل MeraPeek مجاني؟", "نعم، مجاني بالكامل. تحمّله من متجر Microsoft دون أي دفع."],
      ["لماذا التحميل من متجر Microsoft؟", "لأن المتجر يفحص البرنامج قبل نشره، ثم يثبّته ويحدّثه تلقائيا وبأمان، دون ملفات تثبيت من مصادر مجهولة."],
      ["على أي نظام يعمل؟", "صُمّم MeraPeek لنظام Windows 11. إذا لم يظهر زر التثبيت في المتجر على جهازك، فجهازك غير مدعوم."],
      ["هل يتصل بالإنترنت أو يجمع بياناتي؟", "لا. يقرأ أسماء الملفات والمجلدات على جهازك فقط، ولا يرسل أي شيء عبر الشبكة."],
      ["كيف أوقفه أو أحذفه؟", "انقر على أيقونته بجانب الساعة لإيقافه أو تشغيله. ولحذفه: ابحث عنه في قائمة ابدأ، انقر عليه بالزر الأيمن ثم اختر «إلغاء التثبيت»."],
      ["ما اللغات المتوفرة؟", "10 لغات: العربية، الإنجليزية، الفرنسية، الإسبانية، البرتغالية، الألمانية، الصينية المبسطة، الروسية، التركية واليابانية."],
    ],
    ctaTitle: "جرّب MeraPeek الآن",
    ctaText: "مجاني بالكامل، ويُثبَّت من متجر Microsoft بنقرة واحدة.",
    aboutSummary: "شرح برنامج MeraPeek: معاينة المجلدات في Windows 11",
    about: `
    <h2>ما هو برنامج MeraPeek؟</h2>
    <p>MeraPeek برنامج مجاني صغير لنظام Windows 11 يتيح لك <strong>معاينة محتوى المجلد دون فتحه</strong>. تمرّر مؤشر الفأرة فوق أي مجلد في مستكشف الملفات (File Explorer) أو على سطح المكتب، فتظهر نافذة صغيرة تعرض الملفات والمجلدات الموجودة بداخله، بأيقوناتها الحقيقية. وإذا مرّرت المؤشر على مجلد فرعي داخل تلك النافذة، تظهر نافذة ثانية بجانبها بمحتواه، وهكذا.</p>
    <h2>لماذا تحتاج إلى معاينة المجلدات؟</h2>
    <p>كم مرة فتحت مجلدا لتبحث عن ملف، ثم رجعت لأنه ليس فيه؟ مع MeraPeek ترى محتوى المجلدات الفرعية وأنت تمرّ عليها، فتصل إلى الملف المطلوب أسرع، دون فتح نوافذ كثيرة في مستكشف الملفات. البرنامج مفيد للموظفين الذين يعملون على مجلدات مزدحمة، وللطلبة والأساتذة، وللمصممين وصنّاع المحتوى، ولكل من يرتّب ملفاته في مجلدات كثيرة.</p>
    <h2>مميزات MeraPeek</h2>
    <ul>
      <li>عرض محتوى المجلد بمجرد تمرير الفأرة، دون نقر ودون فتح نافذة جديدة.</li>
      <li>المجلدات الفرعية تنفتح بجانب بعضها، فترى عدة مستويات في ثانية.</li>
      <li>نقرة واحدة تفتح الملف في برنامجه، أو المجلد في مستكشف الملفات.</li>
      <li>تصميم Windows 11 الأصلي مع الوضع الفاتح والداكن.</li>
      <li>خفيف وسريع، لا يتجمد مع المجلدات البطيئة.</li>
      <li>لا يتصل بالإنترنت ولا يجمع أي بيانات.</li>
      <li>متوفر بعشر لغات منها العربية.</li>
    </ul>
    <h2>تحميل MeraPeek مجانا</h2>
    <p>MeraPeek منشور في متجر Microsoft الرسمي، ويُحمَّل مجانا بالكامل. اضغط زر «احصل عليه من Microsoft» في أعلى هذه الصفحة، ثم زر التثبيت في المتجر، فيُثبَّت البرنامج ويتحدّث تلقائيا. البرنامج من تطوير د. سفيان مرابطي.</p>`,
    owner: "د. سفيان مرابطي", footAbout: "من نحن", footContact: "اتصل بنا", footPrivacy: "سياسة الخصوصية", footTerms: "الشروط والأحكام",
  },

  en: {
    name: "English", dir: "ltr", badgeLoc: "en-us", storeHl: "en-US",
    pageTitle: "MeraPeek | Preview Folder Contents on Hover in Windows 11 — Free Download",
    metaDesc: "MeraPeek is a free Windows 11 app: hover over any folder to see what is inside in a small popup, without opening it, subfolders included. Free download from the Microsoft Store.",
    back: "Apps", uiLangLabel: "Page language",
    tagline: "See what is inside any folder without opening it. Just hover over it.",
    free: "Completely free",
    storeNote: "Download and install from the official Microsoft Store",
    badgeAlt: "Get it from Microsoft",
    facts: ["For Windows 11", "10 languages", "Never goes online"],
    galleryTitle: "Screenshots",
    captions: [
      "Hover a folder to see its contents; subfolders open right beside it",
      "Works with Windows dark mode automatically",
      "A clean Windows 11 settings window",
      "The same settings in dark mode",
    ],
    zoom: "Enlarge picture", close: "Close",
    featuresTitle: "What does MeraPeek do?",
    features: [
      ["Peek on hover", "Rest your pointer on any folder in File Explorer or on the Desktop and a small popup lists its contents: folders first, then files, each with its real Windows icon."],
      ["Folders inside folders", "Move onto a subfolder and another popup opens beside it, so you can look several levels deep in a second."],
      ["Open with one click", "Click any item: files open in their default app and folders open in File Explorer."],
      ["Native Windows 11 look", "Mica, rounded corners and Segoe UI Variable. It follows your light or dark theme and your accent colour."],
      ["Light on your PC", "Folders are read in the background with time limits, so a slow or locked folder never freezes anything."],
      ["Private by design", "It only reads file and folder names. It collects no data and never connects to the internet."],
    ],
    howTitle: "How to use it",
    steps: [
      "Press the download button at the top of this page. The Microsoft Store opens: press its install button.",
      "Start MeraPeek. Its small icon appears next to the clock on the taskbar.",
      "Hover over any folder for a moment and its contents appear.",
      "To pause it, click its icon next to the clock. Click again to turn it back on.",
    ],
    settingsTitle: "Settings",
    settings: [
      ["Items per popup", "From 10 to 100; the rest are summed up as \"and N more…\""],
      ["Hover delay", "How long to wait before the popup appears"],
      ["What to show", "Everything, or only the items you choose"],
      ["Hidden files", "Show or hide hidden and system items"],
      ["Start with Windows", "Runs quietly next to the clock when you sign in"],
      ["Language", "Your Windows language or any of the 10 languages"],
    ],
    faqTitle: "FAQ",
    faq: [
      ["Is MeraPeek free?", "Yes, completely free. You get it from the Microsoft Store without paying anything."],
      ["Why download it from the Microsoft Store?", "The Store checks the app before publishing it, then installs and updates it for you safely, with no setup files from unknown sources."],
      ["Which Windows version does it need?", "MeraPeek is built for Windows 11. If the Store shows no install button on your PC, your PC is not supported."],
      ["Does it go online or collect my data?", "No. It only reads file and folder names on your PC and sends nothing over the network."],
      ["How do I turn it off or uninstall it?", "Click its icon next to the clock to turn it off or on. To remove it, find it in the Start menu, right-click it and choose Uninstall."],
      ["Which languages are available?", "10 languages: Arabic, English, French, Spanish, Portuguese, German, Simplified Chinese, Russian, Turkish and Japanese."],
    ],
    ctaTitle: "Try MeraPeek now",
    ctaText: "Completely free, installed from the Microsoft Store in one click.",
    aboutSummary: "About MeraPeek: folder preview on hover for Windows 11",
    about: `
    <h2>What is MeraPeek?</h2>
    <p>MeraPeek is a small, free Windows 11 app that lets you <strong>preview a folder's contents without opening it</strong>. Hover over any folder in File Explorer or on the Desktop and a popup lists the files and subfolders inside, with their real icons. Hover over a subfolder in that popup and a second popup opens beside it, and so on.</p>
    <h2>Why preview folders on hover?</h2>
    <p>How often do you open a folder to look for a file, only to go back because it is not there? With MeraPeek you see inside subfolders as you move over them, so you reach the right file faster without opening a pile of File Explorer windows. It helps office workers with busy shared folders, students and teachers, designers and content creators, and anyone who keeps files in many folders.</p>
    <h2>MeraPeek features</h2>
    <ul>
      <li>Folder contents on hover, with no click and no new window.</li>
      <li>Cascading popups for subfolders, several levels deep.</li>
      <li>One click opens a file in its default app or a folder in File Explorer.</li>
      <li>Native Windows 11 design with light and dark mode.</li>
      <li>Light and fast, never freezes on slow folders.</li>
      <li>No internet connection, no data collection.</li>
      <li>Available in 10 languages.</li>
    </ul>
    <h2>Download MeraPeek for free</h2>
    <p>MeraPeek is published on the official Microsoft Store and is completely free. Press "Get it from Microsoft" at the top of this page, then the install button in the Store: the app installs and updates itself. MeraPeek is made by Dr Soufiane Merabti.</p>`,
    owner: "Dr Soufiane Merabti", footAbout: "About", footContact: "Contact", footPrivacy: "Privacy policy", footTerms: "Terms of service",
  },

  fr: {
    name: "Français", dir: "ltr", badgeLoc: "fr-fr", storeHl: "fr-FR",
    pageTitle: "MeraPeek | Aperçu du contenu d'un dossier au survol sous Windows 11 — Gratuit",
    metaDesc: "MeraPeek est une application gratuite pour Windows 11 : survolez un dossier pour voir son contenu dans une petite fenêtre, sans l'ouvrir, sous-dossiers compris. Téléchargement gratuit sur le Microsoft Store.",
    back: "Applications", uiLangLabel: "Langue de la page",
    tagline: "Voyez ce que contient un dossier sans l'ouvrir. Il suffit de le survoler.",
    free: "Entièrement gratuit",
    storeNote: "Téléchargement et installation depuis le Microsoft Store officiel",
    badgeAlt: "Obtenir sur Microsoft",
    facts: ["Pour Windows 11", "10 langues", "Aucune connexion Internet"],
    galleryTitle: "Captures d'écran",
    captions: [
      "Survolez un dossier : son contenu s'affiche, et les sous-dossiers s'ouvrent à côté",
      "Fonctionne aussi avec le mode sombre de Windows",
      "Une fenêtre de réglages simple, au style Windows 11",
      "Les mêmes réglages en mode sombre",
    ],
    zoom: "Agrandir l'image", close: "Fermer",
    featuresTitle: "Que fait MeraPeek ?",
    features: [
      ["Aperçu au survol", "Placez le pointeur sur un dossier dans l'Explorateur de fichiers ou sur le Bureau : une petite liste affiche son contenu, les dossiers d'abord puis les fichiers, chacun avec sa vraie icône Windows."],
      ["Dossiers dans les dossiers", "Passez sur un sous-dossier et une deuxième liste s'ouvre à côté : vous descendez de plusieurs niveaux en une seconde."],
      ["Ouverture en un clic", "Cliquez sur un élément : le fichier s'ouvre dans son application par défaut, le dossier dans l'Explorateur de fichiers."],
      ["Le style natif de Windows 11", "Mica, coins arrondis et police Segoe UI Variable. Il suit votre thème clair ou sombre et votre couleur d'accentuation."],
      ["Léger pour votre PC", "Les dossiers sont lus en arrière-plan avec un délai limite : un dossier lent ou verrouillé ne bloque jamais rien."],
      ["Respect de la vie privée", "Il lit seulement les noms des fichiers et des dossiers. Il ne collecte aucune donnée et ne se connecte jamais à Internet."],
    ],
    howTitle: "Comment l'utiliser",
    steps: [
      "Appuyez sur le bouton de téléchargement en haut de la page. Le Microsoft Store s'ouvre : appuyez sur son bouton d'installation.",
      "Lancez MeraPeek. Sa petite icône apparaît près de l'horloge, dans la barre des tâches.",
      "Survolez un dossier un instant : son contenu apparaît.",
      "Pour le mettre en pause, cliquez sur son icône près de l'horloge. Cliquez de nouveau pour le réactiver.",
    ],
    settingsTitle: "Réglages",
    settings: [
      ["Éléments par liste", "De 10 à 100 ; le reste est résumé par « et N de plus… »"],
      ["Délai de survol", "Le temps d'attente avant l'affichage de la liste"],
      ["Éléments à afficher", "Tout, ou seulement ce que vous choisissez"],
      ["Fichiers cachés", "Afficher ou masquer les éléments cachés et système"],
      ["Démarrer avec Windows", "Se lance discrètement près de l'horloge à l'ouverture de session"],
      ["Langue", "La langue de Windows ou l'une des 10 langues"],
    ],
    faqTitle: "Questions fréquentes",
    faq: [
      ["MeraPeek est-il gratuit ?", "Oui, entièrement gratuit. Vous l'obtenez sur le Microsoft Store sans rien payer."],
      ["Pourquoi le télécharger sur le Microsoft Store ?", "Le Store vérifie l'application avant de la publier, puis l'installe et la met à jour pour vous en toute sécurité, sans fichier d'installation de source inconnue."],
      ["Quelle version de Windows faut-il ?", "MeraPeek est conçu pour Windows 11. Si le Store n'affiche pas de bouton d'installation sur votre PC, celui-ci n'est pas compatible."],
      ["Se connecte-t-il à Internet ou collecte-t-il mes données ?", "Non. Il lit seulement les noms des fichiers et des dossiers de votre PC et n'envoie rien sur le réseau."],
      ["Comment le désactiver ou le désinstaller ?", "Cliquez sur son icône près de l'horloge pour l'activer ou le désactiver. Pour le supprimer, cherchez-le dans le menu Démarrer, faites un clic droit puis choisissez Désinstaller."],
      ["Quelles langues sont disponibles ?", "10 langues : arabe, anglais, français, espagnol, portugais, allemand, chinois simplifié, russe, turc et japonais."],
    ],
    ctaTitle: "Essayez MeraPeek maintenant",
    ctaText: "Entièrement gratuit, installé depuis le Microsoft Store en un clic.",
    aboutSummary: "À propos de MeraPeek : aperçu des dossiers au survol pour Windows 11",
    about: `
    <h2>Qu'est-ce que MeraPeek ?</h2>
    <p>MeraPeek est une petite application gratuite pour Windows 11 qui permet de <strong>voir le contenu d'un dossier sans l'ouvrir</strong>. Survolez un dossier dans l'Explorateur de fichiers ou sur le Bureau : une fenêtre affiche les fichiers et sous-dossiers qu'il contient, avec leurs vraies icônes. Survolez un sous-dossier dans cette fenêtre et une deuxième s'ouvre à côté, et ainsi de suite.</p>
    <h2>Pourquoi un aperçu des dossiers au survol ?</h2>
    <p>Combien de fois ouvrez-vous un dossier pour chercher un fichier, puis revenez en arrière parce qu'il n'y est pas ? Avec MeraPeek, vous voyez l'intérieur des sous-dossiers en passant dessus : vous trouvez le bon fichier plus vite, sans ouvrir une multitude de fenêtres de l'Explorateur. C'est utile au bureau avec des dossiers partagés bien remplis, pour les étudiants et les enseignants, les designers et les créateurs de contenu, et pour toute personne qui range ses fichiers dans de nombreux dossiers.</p>
    <h2>Fonctionnalités de MeraPeek</h2>
    <ul>
      <li>Contenu du dossier au survol, sans clic ni nouvelle fenêtre.</li>
      <li>Listes en cascade pour les sous-dossiers, sur plusieurs niveaux.</li>
      <li>Un clic ouvre le fichier dans son application ou le dossier dans l'Explorateur.</li>
      <li>Design natif Windows 11, mode clair et mode sombre.</li>
      <li>Léger et rapide, ne bloque jamais sur un dossier lent.</li>
      <li>Aucune connexion Internet, aucune collecte de données.</li>
      <li>Disponible en 10 langues, dont le français.</li>
    </ul>
    <h2>Télécharger MeraPeek gratuitement</h2>
    <p>MeraPeek est publié sur le Microsoft Store officiel et il est entièrement gratuit. Appuyez sur « Obtenir sur Microsoft » en haut de cette page, puis sur le bouton d'installation du Store : l'application s'installe et se met à jour toute seule. MeraPeek est développé par le Dr Soufiane Merabti.</p>`,
    owner: "Dr Soufiane Merabti", footAbout: "À propos", footContact: "Contact", footPrivacy: "Politique de confidentialité", footTerms: "Conditions d'utilisation",
  },

  de: {
    name: "Deutsch", dir: "ltr", badgeLoc: "de-de", storeHl: "de-DE",
    pageTitle: "MeraPeek | Ordnerinhalt beim Darüberfahren anzeigen in Windows 11 — Kostenlos",
    metaDesc: "MeraPeek ist eine kostenlose App für Windows 11: Fahren Sie mit der Maus über einen Ordner und sehen Sie seinen Inhalt in einem kleinen Fenster, ohne ihn zu öffnen, samt Unterordnern. Kostenlos im Microsoft Store.",
    back: "Apps", uiLangLabel: "Sprache der Seite",
    tagline: "Sehen Sie, was in einem Ordner steckt, ohne ihn zu öffnen. Einfach mit der Maus darüberfahren.",
    free: "Komplett kostenlos",
    storeNote: "Download und Installation über den offiziellen Microsoft Store",
    badgeAlt: "Bei Microsoft herunterladen",
    facts: ["Für Windows 11", "10 Sprachen", "Keine Internetverbindung"],
    galleryTitle: "Screenshots",
    captions: [
      "Mit der Maus über einen Ordner fahren: Der Inhalt erscheint, Unterordner öffnen sich daneben",
      "Funktioniert auch im dunklen Modus von Windows",
      "Ein übersichtliches Einstellungsfenster im Windows-11-Stil",
      "Dieselben Einstellungen im dunklen Modus",
    ],
    zoom: "Bild vergrößern", close: "Schließen",
    featuresTitle: "Was macht MeraPeek?",
    features: [
      ["Vorschau beim Darüberfahren", "Bewegen Sie den Mauszeiger über einen Ordner im Datei-Explorer oder auf dem Desktop: Eine kleine Liste zeigt den Inhalt, zuerst Ordner, dann Dateien, jeweils mit dem echten Windows-Symbol."],
      ["Ordner in Ordnern", "Fahren Sie auf einen Unterordner, und daneben öffnet sich eine zweite Liste. So sehen Sie in einer Sekunde mehrere Ebenen tief."],
      ["Öffnen mit einem Klick", "Klicken Sie auf einen Eintrag: Dateien öffnen sich in ihrer Standard-App, Ordner im Datei-Explorer."],
      ["Echtes Windows-11-Design", "Mica, abgerundete Ecken und Segoe UI Variable. Die App folgt Ihrem hellen oder dunklen Design und Ihrer Akzentfarbe."],
      ["Schont Ihren PC", "Ordner werden im Hintergrund mit Zeitlimit gelesen, daher friert nichts ein, auch nicht bei langsamen oder gesperrten Ordnern."],
      ["Ihre Daten bleiben bei Ihnen", "Die App liest nur Datei- und Ordnernamen. Sie sammelt keine Daten und verbindet sich nie mit dem Internet."],
    ],
    howTitle: "So funktioniert es",
    steps: [
      "Drücken Sie oben auf der Seite die Download-Schaltfläche. Der Microsoft Store öffnet sich: Drücken Sie dort auf die Schaltfläche zum Installieren.",
      "Starten Sie MeraPeek. Das kleine Symbol erscheint neben der Uhr in der Taskleiste.",
      "Fahren Sie kurz mit der Maus über einen Ordner, und sein Inhalt erscheint.",
      "Zum Pausieren klicken Sie auf das Symbol neben der Uhr. Ein weiterer Klick schaltet die App wieder ein.",
    ],
    settingsTitle: "Einstellungen",
    settings: [
      ["Einträge pro Liste", "Von 10 bis 100; der Rest wird als „und N weitere…“ zusammengefasst"],
      ["Verzögerung", "Wartezeit, bevor die Liste erscheint"],
      ["Was angezeigt wird", "Alles oder nur die gewählten Einträge"],
      ["Versteckte Dateien", "Versteckte und Systemelemente ein- oder ausblenden"],
      ["Mit Windows starten", "Läuft nach der Anmeldung unauffällig neben der Uhr"],
      ["Sprache", "Ihre Windows-Sprache oder eine der 10 Sprachen"],
    ],
    faqTitle: "Häufige Fragen",
    faq: [
      ["Ist MeraPeek kostenlos?", "Ja, komplett kostenlos. Sie erhalten die App im Microsoft Store, ohne etwas zu bezahlen."],
      ["Warum der Download über den Microsoft Store?", "Der Store prüft die App vor der Veröffentlichung und installiert und aktualisiert sie sicher für Sie, ohne Installationsdateien aus unbekannten Quellen."],
      ["Welche Windows-Version wird benötigt?", "MeraPeek ist für Windows 11 entwickelt. Zeigt der Store auf Ihrem PC keine Schaltfläche zum Installieren, wird Ihr PC nicht unterstützt."],
      ["Geht die App online oder sammelt sie meine Daten?", "Nein. Sie liest nur Datei- und Ordnernamen auf Ihrem PC und sendet nichts über das Netzwerk."],
      ["Wie schalte ich sie aus oder deinstalliere sie?", "Klicken Sie auf das Symbol neben der Uhr, um die App ein- oder auszuschalten. Zum Entfernen suchen Sie sie im Startmenü, klicken mit der rechten Maustaste darauf und wählen Deinstallieren."],
      ["Welche Sprachen gibt es?", "10 Sprachen: Arabisch, Englisch, Französisch, Spanisch, Portugiesisch, Deutsch, vereinfachtes Chinesisch, Russisch, Türkisch und Japanisch."],
    ],
    ctaTitle: "MeraPeek jetzt ausprobieren",
    ctaText: "Komplett kostenlos und mit einem Klick aus dem Microsoft Store installiert.",
    aboutSummary: "Über MeraPeek: Ordnervorschau beim Darüberfahren für Windows 11",
    about: `
    <h2>Was ist MeraPeek?</h2>
    <p>MeraPeek ist eine kleine, kostenlose App für Windows 11, mit der Sie <strong>den Inhalt eines Ordners sehen, ohne ihn zu öffnen</strong>. Fahren Sie mit der Maus über einen Ordner im Datei-Explorer oder auf dem Desktop, und ein Fenster zeigt die enthaltenen Dateien und Unterordner mit ihren echten Symbolen. Fahren Sie dort über einen Unterordner, öffnet sich daneben ein zweites Fenster, und so weiter.</p>
    <h2>Wozu eine Ordnervorschau?</h2>
    <p>Wie oft öffnen Sie einen Ordner, um eine Datei zu suchen, und müssen zurück, weil sie nicht darin ist? Mit MeraPeek sehen Sie beim Darüberfahren in die Unterordner hinein und finden die richtige Datei schneller, ohne viele Explorer-Fenster zu öffnen. Das hilft im Büro mit vollen Netzwerkordnern, Schülern, Studierenden und Lehrkräften, Designern und Content-Creators und allen, die ihre Dateien in vielen Ordnern ablegen.</p>
    <h2>Funktionen von MeraPeek</h2>
    <ul>
      <li>Ordnerinhalt beim Darüberfahren, ohne Klick und ohne neues Fenster.</li>
      <li>Kaskadierende Listen für Unterordner über mehrere Ebenen.</li>
      <li>Ein Klick öffnet die Datei in ihrer App oder den Ordner im Explorer.</li>
      <li>Natives Windows-11-Design mit hellem und dunklem Modus.</li>
      <li>Leicht und schnell, friert bei langsamen Ordnern nicht ein.</li>
      <li>Keine Internetverbindung, keine Datensammlung.</li>
      <li>In 10 Sprachen verfügbar, auch auf Deutsch.</li>
    </ul>
    <h2>MeraPeek kostenlos herunterladen</h2>
    <p>MeraPeek ist im offiziellen Microsoft Store veröffentlicht und komplett kostenlos. Drücken Sie oben auf dieser Seite auf „Bei Microsoft herunterladen“ und dann im Store auf Installieren: Die App installiert und aktualisiert sich selbst. MeraPeek wird von Dr. Soufiane Merabti entwickelt.</p>`,
    owner: "Dr Soufiane Merabti", footAbout: "Über uns", footContact: "Kontakt", footPrivacy: "Datenschutz", footTerms: "Nutzungsbedingungen",
  },

  es: {
    name: "Español", dir: "ltr", badgeLoc: "es-es", storeHl: "es-ES",
    pageTitle: "MeraPeek | Ver el contenido de una carpeta al pasar el ratón en Windows 11 — Gratis",
    metaDesc: "MeraPeek es una app gratuita para Windows 11: pasa el ratón sobre una carpeta y ve su contenido en una pequeña ventana, sin abrirla, incluidas las subcarpetas. Descarga gratis en Microsoft Store.",
    back: "Aplicaciones", uiLangLabel: "Idioma de la página",
    tagline: "Mira lo que hay dentro de una carpeta sin abrirla. Solo pasa el ratón por encima.",
    free: "Totalmente gratis",
    storeNote: "Descarga e instalación desde la Microsoft Store oficial",
    badgeAlt: "Obtener de Microsoft",
    facts: ["Para Windows 11", "10 idiomas", "No se conecta a Internet"],
    galleryTitle: "Capturas de pantalla",
    captions: [
      "Pasa el ratón sobre una carpeta: aparece su contenido y las subcarpetas se abren al lado",
      "Funciona también con el modo oscuro de Windows",
      "Una ventana de configuración sencilla, con el estilo de Windows 11",
      "La misma configuración en modo oscuro",
    ],
    zoom: "Ampliar imagen", close: "Cerrar",
    featuresTitle: "¿Qué hace MeraPeek?",
    features: [
      ["Vista previa al pasar el ratón", "Deja el puntero sobre una carpeta en el Explorador de archivos o en el Escritorio: una pequeña lista muestra su contenido, primero las carpetas y luego los archivos, cada uno con su icono real de Windows."],
      ["Carpetas dentro de carpetas", "Pasa a una subcarpeta y se abre otra lista al lado: bajas varios niveles en un segundo."],
      ["Abrir con un clic", "Haz clic en cualquier elemento: los archivos se abren en su aplicación predeterminada y las carpetas en el Explorador de archivos."],
      ["Aspecto nativo de Windows 11", "Mica, esquinas redondeadas y Segoe UI Variable. Sigue tu tema claro u oscuro y tu color de énfasis."],
      ["Ligero para tu PC", "Lee las carpetas en segundo plano con un tiempo límite, así que una carpeta lenta o bloqueada nunca congela nada."],
      ["Tu privacidad, protegida", "Solo lee los nombres de archivos y carpetas. No recopila datos y nunca se conecta a Internet."],
    ],
    howTitle: "Cómo usarlo",
    steps: [
      "Pulsa el botón de descarga en la parte superior de la página. Se abre Microsoft Store: pulsa su botón de instalar.",
      "Abre MeraPeek. Su pequeño icono aparece junto al reloj, en la barra de tareas.",
      "Pasa el ratón sobre una carpeta un momento y aparece su contenido.",
      "Para pausarlo, haz clic en su icono junto al reloj. Vuelve a hacer clic para activarlo.",
    ],
    settingsTitle: "Configuración",
    settings: [
      ["Elementos por lista", "De 10 a 100; el resto se resume como «y N más…»"],
      ["Retraso al pasar el ratón", "Tiempo de espera antes de que aparezca la lista"],
      ["Qué mostrar", "Todo, o solo lo que elijas"],
      ["Archivos ocultos", "Mostrar u ocultar los elementos ocultos y del sistema"],
      ["Iniciar con Windows", "Se ejecuta discretamente junto al reloj al iniciar sesión"],
      ["Idioma", "El idioma de Windows o cualquiera de los 10 idiomas"],
    ],
    faqTitle: "Preguntas frecuentes",
    faq: [
      ["¿MeraPeek es gratis?", "Sí, totalmente gratis. Lo obtienes en Microsoft Store sin pagar nada."],
      ["¿Por qué descargarlo desde Microsoft Store?", "La Store revisa la aplicación antes de publicarla y luego la instala y actualiza por ti de forma segura, sin archivos de instalación de origen desconocido."],
      ["¿Qué versión de Windows necesita?", "MeraPeek está hecho para Windows 11. Si la Store no muestra el botón de instalar en tu PC, tu equipo no es compatible."],
      ["¿Se conecta a Internet o recopila mis datos?", "No. Solo lee los nombres de archivos y carpetas de tu PC y no envía nada por la red."],
      ["¿Cómo lo desactivo o lo desinstalo?", "Haz clic en su icono junto al reloj para activarlo o desactivarlo. Para quitarlo, búscalo en el menú Inicio, haz clic derecho y elige Desinstalar."],
      ["¿Qué idiomas hay?", "10 idiomas: árabe, inglés, francés, español, portugués, alemán, chino simplificado, ruso, turco y japonés."],
    ],
    ctaTitle: "Prueba MeraPeek ahora",
    ctaText: "Totalmente gratis, se instala desde Microsoft Store con un clic.",
    aboutSummary: "Sobre MeraPeek: vista previa de carpetas al pasar el ratón en Windows 11",
    about: `
    <h2>¿Qué es MeraPeek?</h2>
    <p>MeraPeek es una pequeña aplicación gratuita para Windows 11 que te permite <strong>ver el contenido de una carpeta sin abrirla</strong>. Pasa el ratón sobre una carpeta en el Explorador de archivos o en el Escritorio y una ventana muestra los archivos y subcarpetas que contiene, con sus iconos reales. Pasa sobre una subcarpeta en esa ventana y se abre otra al lado, y así sucesivamente.</p>
    <h2>¿Por qué ver las carpetas al pasar el ratón?</h2>
    <p>¿Cuántas veces abres una carpeta para buscar un archivo y tienes que volver porque no está ahí? Con MeraPeek ves el interior de las subcarpetas mientras pasas sobre ellas, así llegas antes al archivo correcto sin abrir muchas ventanas del Explorador. Es útil en la oficina con carpetas compartidas llenas, para estudiantes y profesores, diseñadores y creadores de contenido, y para cualquiera que guarde sus archivos en muchas carpetas.</p>
    <h2>Funciones de MeraPeek</h2>
    <ul>
      <li>Contenido de la carpeta al pasar el ratón, sin clic ni ventanas nuevas.</li>
      <li>Listas en cascada para las subcarpetas, en varios niveles.</li>
      <li>Un clic abre el archivo en su aplicación o la carpeta en el Explorador.</li>
      <li>Diseño nativo de Windows 11, con modo claro y oscuro.</li>
      <li>Ligero y rápido, no se bloquea con carpetas lentas.</li>
      <li>Sin conexión a Internet y sin recopilar datos.</li>
      <li>Disponible en 10 idiomas, incluido el español.</li>
    </ul>
    <h2>Descargar MeraPeek gratis</h2>
    <p>MeraPeek está publicado en la Microsoft Store oficial y es totalmente gratis. Pulsa «Obtener de Microsoft» en la parte superior de esta página y luego el botón de instalar en la Store: la aplicación se instala y se actualiza sola. MeraPeek está desarrollado por el Dr. Soufiane Merabti.</p>`,
    owner: "Dr Soufiane Merabti", footAbout: "Quiénes somos", footContact: "Contacto", footPrivacy: "Política de privacidad", footTerms: "Términos de servicio",
  },

  pt: {
    name: "Português", dir: "ltr", badgeLoc: "pt-br", storeHl: "pt-BR",
    pageTitle: "MeraPeek | Ver o conteúdo de uma pasta ao passar o mouse no Windows 11 — Grátis",
    metaDesc: "MeraPeek é um app gratuito para Windows 11: passe o mouse sobre uma pasta e veja o que há dentro numa pequena janela, sem abri-la, incluindo subpastas. Download grátis na Microsoft Store.",
    back: "Aplicativos", uiLangLabel: "Idioma da página",
    tagline: "Veja o que há dentro de uma pasta sem abri-la. Basta passar o mouse sobre ela.",
    free: "Totalmente grátis",
    storeNote: "Download e instalação pela Microsoft Store oficial",
    badgeAlt: "Obter da Microsoft",
    facts: ["Para Windows 11", "10 idiomas", "Não se conecta à Internet"],
    galleryTitle: "Capturas de tela",
    captions: [
      "Passe o mouse sobre uma pasta: o conteúdo aparece e as subpastas abrem ao lado",
      "Funciona também com o modo escuro do Windows",
      "Uma janela de configurações simples, no estilo do Windows 11",
      "As mesmas configurações no modo escuro",
    ],
    zoom: "Ampliar imagem", close: "Fechar",
    featuresTitle: "O que o MeraPeek faz?",
    features: [
      ["Prévia ao passar o mouse", "Deixe o ponteiro sobre uma pasta no Explorador de Arquivos ou na Área de Trabalho: uma pequena lista mostra o conteúdo, primeiro as pastas e depois os arquivos, cada um com seu ícone real do Windows."],
      ["Pastas dentro de pastas", "Passe para uma subpasta e outra lista abre ao lado: você desce vários níveis em um segundo."],
      ["Abrir com um clique", "Clique em qualquer item: arquivos abrem no aplicativo padrão e pastas abrem no Explorador de Arquivos."],
      ["Visual nativo do Windows 11", "Mica, cantos arredondados e Segoe UI Variable. Segue o seu tema claro ou escuro e a sua cor de destaque."],
      ["Leve para o seu PC", "As pastas são lidas em segundo plano com tempo limite, então uma pasta lenta ou bloqueada nunca trava nada."],
      ["Sua privacidade protegida", "Ele só lê os nomes de arquivos e pastas. Não coleta dados e nunca se conecta à Internet."],
    ],
    howTitle: "Como usar",
    steps: [
      "Toque no botão de download no topo da página. A Microsoft Store abre: toque no botão de instalar.",
      "Abra o MeraPeek. O pequeno ícone aparece ao lado do relógio, na barra de tarefas.",
      "Passe o mouse sobre uma pasta por um instante e o conteúdo aparece.",
      "Para pausar, clique no ícone ao lado do relógio. Clique de novo para ativar.",
    ],
    settingsTitle: "Configurações",
    settings: [
      ["Itens por lista", "De 10 a 100; o resto aparece como «e mais N…»"],
      ["Atraso ao passar o mouse", "Tempo de espera antes de a lista aparecer"],
      ["O que mostrar", "Tudo, ou só o que você escolher"],
      ["Arquivos ocultos", "Mostrar ou esconder itens ocultos e do sistema"],
      ["Iniciar com o Windows", "Roda discretamente ao lado do relógio quando você entra"],
      ["Idioma", "O idioma do Windows ou qualquer um dos 10 idiomas"],
    ],
    faqTitle: "Perguntas frequentes",
    faq: [
      ["O MeraPeek é grátis?", "Sim, totalmente grátis. Você o obtém na Microsoft Store sem pagar nada."],
      ["Por que baixar pela Microsoft Store?", "A Store verifica o aplicativo antes de publicá-lo e depois o instala e atualiza para você com segurança, sem arquivos de instalação de origem desconhecida."],
      ["Qual versão do Windows é necessária?", "O MeraPeek foi feito para o Windows 11. Se a Store não mostrar o botão de instalar no seu PC, ele não é compatível."],
      ["Ele se conecta à Internet ou coleta meus dados?", "Não. Ele só lê os nomes de arquivos e pastas do seu PC e não envia nada pela rede."],
      ["Como desativo ou desinstalo?", "Clique no ícone ao lado do relógio para ativar ou desativar. Para remover, procure-o no menu Iniciar, clique com o botão direito e escolha Desinstalar."],
      ["Quais idiomas estão disponíveis?", "10 idiomas: árabe, inglês, francês, espanhol, português, alemão, chinês simplificado, russo, turco e japonês."],
    ],
    ctaTitle: "Experimente o MeraPeek agora",
    ctaText: "Totalmente grátis, instalado pela Microsoft Store com um clique.",
    aboutSummary: "Sobre o MeraPeek: prévia de pastas ao passar o mouse no Windows 11",
    about: `
    <h2>O que é o MeraPeek?</h2>
    <p>O MeraPeek é um pequeno aplicativo gratuito para Windows 11 que permite <strong>ver o conteúdo de uma pasta sem abri-la</strong>. Passe o mouse sobre uma pasta no Explorador de Arquivos ou na Área de Trabalho e uma janela mostra os arquivos e subpastas que ela contém, com seus ícones reais. Passe sobre uma subpasta nessa janela e outra abre ao lado, e assim por diante.</p>
    <h2>Por que ver as pastas ao passar o mouse?</h2>
    <p>Quantas vezes você abre uma pasta para procurar um arquivo e precisa voltar porque ele não está lá? Com o MeraPeek você vê o interior das subpastas enquanto passa por elas, chegando mais rápido ao arquivo certo sem abrir várias janelas do Explorador. É útil no escritório com pastas compartilhadas cheias, para estudantes e professores, designers e criadores de conteúdo, e para quem guarda arquivos em muitas pastas.</p>
    <h2>Recursos do MeraPeek</h2>
    <ul>
      <li>Conteúdo da pasta ao passar o mouse, sem clique e sem janela nova.</li>
      <li>Listas em cascata para subpastas, em vários níveis.</li>
      <li>Um clique abre o arquivo no seu aplicativo ou a pasta no Explorador.</li>
      <li>Design nativo do Windows 11, com modo claro e escuro.</li>
      <li>Leve e rápido, não trava com pastas lentas.</li>
      <li>Sem conexão à Internet e sem coleta de dados.</li>
      <li>Disponível em 10 idiomas, incluindo o português.</li>
    </ul>
    <h2>Baixar o MeraPeek grátis</h2>
    <p>O MeraPeek está publicado na Microsoft Store oficial e é totalmente grátis. Toque em «Obter da Microsoft» no topo desta página e depois no botão de instalar na Store: o aplicativo se instala e se atualiza sozinho. O MeraPeek é desenvolvido pelo Dr. Soufiane Merabti.</p>`,
    owner: "Dr Soufiane Merabti", footAbout: "Sobre", footContact: "Contato", footPrivacy: "Política de privacidade", footTerms: "Termos de serviço",
  },
};

module.exports = { I18N, ORDER, BASE, pathOf };
