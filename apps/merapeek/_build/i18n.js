// Text of the MeraPeek page, one entry per language.
// Facts come from the app's Microsoft Store listing (9MWN7VRC9Q7C); keep them in step with it.
"use strict";

const ORDER = ["ar", "en", "fr", "de", "es", "pt"];
const BASE = "/apps/merapeek/";
const pathOf = (l) => (l === "ar" ? BASE : BASE + l + "/");

const I18N = {
  ar: {
    name: "العربية", dir: "rtl", badgeLoc: "ar", storeHl: "ar-SA",
    pageTitle: "MeraPeek | معاينة محتوى المجلد دون فتحه في Windows 11 — تحميل مجاني",
    metaDesc: "MeraPeek برنامج مجاني لنظام Windows 11: مرّر الفأرة فوق أي مجلد فترى ما بداخله في نافذة صغيرة دون فتحه، مع المجلدات الفرعية. حمّله مجانا من متجر Microsoft.",
    back: "التطبيقات", uiLangLabel: "لغة الصفحة",
    free: "مجاني بالكامل",
    badgeAlt: "احصل عليه من Microsoft",
    why: "تبحث عن ملف؟ لا تفتح المجلدات واحدا بعد الآخر: مرّر الفأرة فوقها فقط.",
    dlSmall: "حمّله مجانا من",
    stepsTitle: "خمس خطوات للبدء",
    headline: "شاهد ما داخل أي مجلد بمجرد تمرير الفأرة",
    lead: "لا حاجة لفتح المجلدات واحدا بعد الآخر. مرّر الفأرة فتظهر المحتويات في نافذة أنيقة، وادخل المجلدات الفرعية وافتح الملفات منها مباشرة.",
    chips: ["Windows 11","10 لغات منها العربية","يعمل دون إنترنت","خفيف جدا"],
    hint: "اضغط على أي خطوة لترى شرحها بالصورة.", next: "الخطوة التالية", prev: "السابقة", all: "كل الخطوات",
    steps: [
      ["شغّل البرنامج","تظهر أيقونته بجانب الساعة.",["ثبّت MeraPeek من <b>Microsoft Store</b> ثم شغّله.","تظهر <b>أيقونته بجانب الساعة</b>، وقد تكون خلف السهم الصغير ^.","ضع المؤشر على الأيقونة فتقرأ <b>On</b>: البرنامج يعمل."]],
      ["أوقفه أو شغّله","نقرة واحدة على الأيقونة.",["<b>انقر</b> على أيقونة MeraPeek لتوقفه.","تصير الأيقونة <b>رمادية</b> وتقرأ Off.","<b>انقر مرة أخرى</b> لتشغّله من جديد."]],
      ["مرّر على مجلد","تظهر محتوياته دون فتحه.",["ضع <b>مؤشر الفأرة</b> على مجلد في سطح المكتب أو في مستكشف الملفات.","انتظر لحظة قصيرة <b>دون أن تنقر</b>.","تظهر <b>نافذة صغيرة</b> فيها المجلدات والملفات التي بداخله."]],
      ["ادخل مجلدا فرعيا","ينفتح محتواه بجانبه.",["داخل النافذة، <b>مرّر على مجلد</b> آخر.","تفتح <b>نافذة ثانية</b> بجانب الأولى بمحتوياته.","<b>نقرة واحدة</b> تفتح الملف في برنامجه، أو المجلد في مستكشف الملفات."]],
      ["الإعدادات","اضبطه كما تحب.",["<b>Peek on hover</b>: تشغيل المعاينة أو إيقافها.","<b>Items per popup</b> و<b>Hover delay</b>: عدد العناصر وسرعة ظهور النافذة.","<b>What to show</b> و<b>Show hidden files</b>: ما الذي يظهر، ومنه الملفات المخفية.","<b>Start with Windows</b> و<b>Language</b>: البدء مع Windows ولغة البرنامج."]],
    ],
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
    free: "Completely free",
    badgeAlt: "Get it from Microsoft",
    why: "Looking for a file? Stop opening folder after folder: just hover over them.",
    dlSmall: "Download it free from",
    stepsTitle: "Five steps to start",
    headline: "See inside any folder just by hovering",
    lead: "No more opening folder after folder. Rest the pointer on a folder and its contents appear in a neat little popup, subfolders included.",
    chips: ["Windows 11","10 languages incl. Arabic","Works offline","Very light"],
    hint: "Click any step to see it explained with a picture.", next: "Next step", prev: "Previous", all: "Show all steps",
    steps: [
      ["Start the app","Its icon appears by the clock.",["Install MeraPeek from the <b>Microsoft Store</b>, then start it.","Its <b>icon appears next to the clock</b>, possibly behind the small ^ arrow.","Point at the icon and it reads <b>On</b>: it is working."]],
      ["Off and on","One click on the icon.",["<b>Click</b> the MeraPeek icon to turn it off.","The icon turns <b>grey</b> and reads Off.","<b>Click again</b> to turn it back on."]],
      ["Hover a folder","See inside without opening.",["Rest the <b>pointer</b> on a folder on the Desktop or in File Explorer.","Wait a moment, <b>without clicking</b>.","A <b>small popup</b> lists the folders and files inside."]],
      ["Go into a subfolder","It opens beside.",["Inside the popup, <b>point at another folder</b>.","A <b>second popup</b> opens beside the first.","<b>One click</b> opens a file in its app, or a folder in File Explorer."]],
      ["Settings","Make it yours.",["<b>Peek on hover</b>: turn the preview on or off.","<b>Items per popup</b> and <b>Hover delay</b>: how many items, and how soon the popup appears.","<b>What to show</b> and <b>Show hidden files</b>: choose what is listed.","<b>Start with Windows</b> and <b>Language</b>."]],
    ],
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
    name: "Français", dir: "ltr", badgeLoc: "fr", storeHl: "fr-FR",
    pageTitle: "MeraPeek | Aperçu du contenu d'un dossier au survol sous Windows 11 — Gratuit",
    metaDesc: "MeraPeek est une application gratuite pour Windows 11 : survolez un dossier pour voir son contenu dans une petite fenêtre, sans l'ouvrir, sous-dossiers compris. Téléchargement gratuit sur le Microsoft Store.",
    back: "Applications", uiLangLabel: "Langue de la page",
    free: "Entièrement gratuit",
    badgeAlt: "Obtenir sur Microsoft",
    why: "Vous cherchez un fichier ? N'ouvrez plus les dossiers un par un : survolez-les.",
    dlSmall: "Téléchargez-le gratuitement sur",
    stepsTitle: "Cinq étapes pour commencer",
    headline: "Voyez l'intérieur d'un dossier en le survolant",
    lead: "Plus besoin d'ouvrir les dossiers un par un. Posez le pointeur sur un dossier : son contenu s'affiche dans une petite fenêtre élégante, sous-dossiers compris.",
    chips: ["Windows 11","10 langues, dont l'arabe","Fonctionne hors ligne","Très léger"],
    hint: "Cliquez sur une étape pour la voir expliquée en image.", next: "Étape suivante", prev: "Précédente", all: "Voir toutes les étapes",
    steps: [
      ["Lancez-le","Son icône apparaît près de l'horloge.",["Installez MeraPeek depuis le <b>Microsoft Store</b>, puis lancez-le.","Son <b>icône apparaît près de l'horloge</b>, parfois derrière la flèche ^.","Pointez l'icône : <b>On</b> indique qu'il fonctionne."]],
      ["Arrêt et marche","Un clic sur l'icône.",["<b>Cliquez</b> sur l'icône MeraPeek pour le désactiver.","L'icône devient <b>grise</b> et affiche Off.","<b>Cliquez à nouveau</b> pour le réactiver."]],
      ["Survolez un dossier","Voir sans ouvrir.",["Posez le <b>pointeur</b> sur un dossier du Bureau ou de l'Explorateur.","Patientez un instant, <b>sans cliquer</b>.","Une <b>petite fenêtre</b> affiche les dossiers et fichiers."]],
      ["Un sous-dossier","Il s'ouvre à côté.",["Dans la fenêtre, <b>pointez un autre dossier</b>.","Une <b>deuxième fenêtre</b> s'ouvre à côté.","<b>Un clic</b> ouvre le fichier dans son application, ou le dossier dans l'Explorateur."]],
      ["Réglages","À votre goût.",["<b>Peek on hover</b> : activer ou désactiver l'aperçu.","<b>Items per popup</b> et <b>Hover delay</b> : nombre d'éléments et délai d'affichage.","<b>What to show</b> et <b>Show hidden files</b> : ce qui est listé.","<b>Start with Windows</b> et <b>Language</b> : démarrage et langue."]],
    ],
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
    name: "Deutsch", dir: "ltr", badgeLoc: "de", storeHl: "de-DE",
    pageTitle: "MeraPeek | Ordnerinhalt beim Darüberfahren anzeigen in Windows 11 — Kostenlos",
    metaDesc: "MeraPeek ist eine kostenlose App für Windows 11: Fahren Sie mit der Maus über einen Ordner und sehen Sie seinen Inhalt in einem kleinen Fenster, ohne ihn zu öffnen, samt Unterordnern. Kostenlos im Microsoft Store.",
    back: "Apps", uiLangLabel: "Sprache der Seite",
    free: "Komplett kostenlos",
    badgeAlt: "Bei Microsoft herunterladen",
    why: "Eine Datei gesucht? Nicht mehr Ordner für Ordner öffnen: einfach darüberfahren.",
    dlSmall: "Kostenlos laden im",
    stepsTitle: "Fünf Schritte zum Start",
    headline: "In jeden Ordner schauen – einfach darüberfahren",
    lead: "Nicht mehr Ordner für Ordner öffnen. Zeiger auf einen Ordner, und sein Inhalt erscheint in einem kleinen Fenster, samt Unterordnern.",
    chips: ["Windows 11","10 Sprachen, auch Arabisch","Funktioniert offline","Sehr leicht"],
    hint: "Klicken Sie auf einen Schritt, um ihn mit Bild zu sehen.", next: "Nächster Schritt", prev: "Zurück", all: "Alle Schritte zeigen",
    steps: [
      ["App starten","Das Symbol erscheint bei der Uhr.",["MeraPeek aus dem <b>Microsoft Store</b> installieren und starten.","Das <b>Symbol erscheint neben der Uhr</b>, eventuell hinter dem Pfeil ^.","Beim Zeigen steht dort <b>On</b>: Die App läuft."]],
      ["Aus und ein","Ein Klick auf das Symbol.",["Auf das MeraPeek-Symbol <b>klicken</b>, um es auszuschalten.","Das Symbol wird <b>grau</b> und zeigt Off.","<b>Noch einmal klicken</b> schaltet es wieder ein."]],
      ["Über einen Ordner","Hineinsehen ohne Öffnen.",["Den <b>Mauszeiger</b> auf einen Ordner auf dem Desktop oder im Explorer setzen.","Kurz warten, <b>ohne zu klicken</b>.","Ein <b>kleines Fenster</b> listet Ordner und Dateien auf."]],
      ["Unterordner","Er öffnet sich daneben.",["Im Fenster <b>auf einen weiteren Ordner zeigen</b>.","Ein <b>zweites Fenster</b> öffnet sich daneben.","<b>Ein Klick</b> öffnet die Datei in ihrer App oder den Ordner im Explorer."]],
      ["Einstellungen","Ganz nach Wunsch.",["<b>Peek on hover</b>: Vorschau ein- oder ausschalten.","<b>Items per popup</b> und <b>Hover delay</b>: Anzahl der Einträge und Verzögerung.","<b>What to show</b> und <b>Show hidden files</b>: was angezeigt wird.","<b>Start with Windows</b> und <b>Language</b>: Autostart und Sprache."]],
    ],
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
    name: "Español", dir: "ltr", badgeLoc: "es", storeHl: "es-ES",
    pageTitle: "MeraPeek | Ver el contenido de una carpeta al pasar el ratón en Windows 11 — Gratis",
    metaDesc: "MeraPeek es una app gratuita para Windows 11: pasa el ratón sobre una carpeta y ve su contenido en una pequeña ventana, sin abrirla, incluidas las subcarpetas. Descarga gratis en Microsoft Store.",
    back: "Aplicaciones", uiLangLabel: "Idioma de la página",
    free: "Totalmente gratis",
    badgeAlt: "Obtener de Microsoft",
    why: "¿Buscas un archivo? Deja de abrir carpeta tras carpeta: solo pasa el ratón.",
    dlSmall: "Descárgalo gratis en",
    stepsTitle: "Cinco pasos para empezar",
    headline: "Mira dentro de cualquier carpeta pasando el ratón",
    lead: "Deja de abrir carpeta tras carpeta. Pon el puntero sobre una carpeta y su contenido aparece en una pequeña ventana, subcarpetas incluidas.",
    chips: ["Windows 11","10 idiomas, árabe incluido","Funciona sin Internet","Muy ligero"],
    hint: "Haz clic en un paso para verlo explicado con imagen.", next: "Siguiente paso", prev: "Anterior", all: "Ver todos los pasos",
    steps: [
      ["Abre la app","Su icono aparece junto al reloj.",["Instala MeraPeek desde <b>Microsoft Store</b> y ábrelo.","Su <b>icono aparece junto al reloj</b>, quizá detrás de la flecha ^.","Al señalarlo se lee <b>On</b>: está funcionando."]],
      ["Apagar y encender","Un clic en el icono.",["<b>Haz clic</b> en el icono de MeraPeek para apagarlo.","El icono se vuelve <b>gris</b> y muestra Off.","<b>Haz clic otra vez</b> para encenderlo."]],
      ["Sobre una carpeta","Ver sin abrir.",["Deja el <b>puntero</b> sobre una carpeta del Escritorio o del Explorador.","Espera un momento, <b>sin hacer clic</b>.","Una <b>pequeña ventana</b> muestra las carpetas y archivos."]],
      ["Una subcarpeta","Se abre al lado.",["En la ventana, <b>señala otra carpeta</b>.","Se abre una <b>segunda ventana</b> al lado.","<b>Un clic</b> abre el archivo en su aplicación o la carpeta en el Explorador."]],
      ["Configuración","A tu gusto.",["<b>Peek on hover</b>: activar o desactivar la vista previa.","<b>Items per popup</b> y <b>Hover delay</b>: cuántos elementos y cuánto tarda en salir.","<b>What to show</b> y <b>Show hidden files</b>: qué se muestra.","<b>Start with Windows</b> y <b>Language</b>: inicio e idioma."]],
    ],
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
    free: "Totalmente grátis",
    badgeAlt: "Obter da Microsoft",
    why: "Procurando um arquivo? Pare de abrir pasta por pasta: basta passar o mouse.",
    dlSmall: "Baixe grátis na",
    stepsTitle: "Cinco passos para começar",
    headline: "Veja dentro de qualquer pasta passando o mouse",
    lead: "Chega de abrir pasta por pasta. Deixe o ponteiro sobre uma pasta e o conteúdo aparece numa pequena janela, com subpastas.",
    chips: ["Windows 11","10 idiomas, incluindo árabe","Funciona offline","Muito leve"],
    hint: "Clique num passo para vê-lo explicado com imagem.", next: "Próximo passo", prev: "Anterior", all: "Ver todos os passos",
    steps: [
      ["Abra o app","O ícone aparece ao lado do relógio.",["Instale o MeraPeek pela <b>Microsoft Store</b> e abra-o.","O <b>ícone aparece ao lado do relógio</b>, talvez atrás da seta ^.","Ao apontar, lê-se <b>On</b>: está funcionando."]],
      ["Desligar e ligar","Um clique no ícone.",["<b>Clique</b> no ícone do MeraPeek para desligar.","O ícone fica <b>cinza</b> e mostra Off.","<b>Clique de novo</b> para ligar."]],
      ["Sobre uma pasta","Ver sem abrir.",["Deixe o <b>ponteiro</b> sobre uma pasta na Área de Trabalho ou no Explorador.","Espere um instante, <b>sem clicar</b>.","Uma <b>pequena janela</b> lista as pastas e arquivos."]],
      ["Uma subpasta","Abre ao lado.",["Na janela, <b>aponte para outra pasta</b>.","Uma <b>segunda janela</b> abre ao lado.","<b>Um clique</b> abre o arquivo no aplicativo ou a pasta no Explorador."]],
      ["Configurações","Do seu jeito.",["<b>Peek on hover</b>: ligar ou desligar a prévia.","<b>Items per popup</b> e <b>Hover delay</b>: quantos itens e quanto demora a aparecer.","<b>What to show</b> e <b>Show hidden files</b>: o que é listado.","<b>Start with Windows</b> e <b>Language</b>: inicialização e idioma."]],
    ],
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
