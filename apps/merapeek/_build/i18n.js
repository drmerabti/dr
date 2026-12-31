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
    tagline: "اعرف ما بداخل أي مجلد دون أن تفتحه. يكفي أن تمرّر الفأرة فوقه.",
    free: "مجاني بالكامل",
    storeNote: "التحميل والتثبيت من متجر Microsoft الرسمي",
    badgeAlt: "احصل عليه من Microsoft",
    facts: ["لنظام Windows 11", "10 لغات منها العربية", "لا يتصل بالإنترنت"],
    why: "تبحث عن ملف؟ لا تفتح المجلدات واحدا بعد الآخر: مرّر الفأرة فوقها فقط.",
    intro: "برنامج صغير ومجاني: ضع المؤشر على مجلد فيُريك ما بداخله. بلا نقر، وبلا نوافذ كثيرة.",
    stepsTitle: "خمس خطوات",
    // one per picture: the line, then the label(s) drawn over the picture
    steps: [
      ["شغّل MeraPeek فتظهر أيقونته بجانب الساعة (أو خلف السهم ^).", "يعمل الآن"],
      ["نقرة على الأيقونة توقفه، ونقرة أخرى تشغّله.", "متوقف"],
      ["ضع مؤشر الفأرة على مجلد وانتظر لحظة.", "المحتوى دون فتح"],
      ["مرّر على مجلد فرعي فينفتح بجانبه.", "المجلد الفرعي"],
      ["اضبطه كما تحب من نافذة الإعدادات.", "تشغيل أو إيقاف", "البدء مع Windows"],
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
    why: "Looking for a file? Stop opening folder after folder: just hover over them.",
    intro: "A tiny free app: rest your pointer on a folder and it shows you what is inside. No clicks, no pile of windows.",
    stepsTitle: "Five steps",
    // one per picture: the line, then the label(s) drawn over the picture
    steps: [
      ["Start MeraPeek: its icon appears next to the clock (or behind the ^ arrow).", "It is on"],
      ["One click on the icon turns it off, another turns it back on.", "Off"],
      ["Rest your pointer on a folder for a moment.", "Inside, without opening"],
      ["Point at a subfolder and it opens beside.", "The subfolder"],
      ["Make it yours in the settings window.", "On or off", "Start with Windows"],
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
    name: "Français", dir: "ltr", badgeLoc: "fr", storeHl: "fr-FR",
    pageTitle: "MeraPeek | Aperçu du contenu d'un dossier au survol sous Windows 11 — Gratuit",
    metaDesc: "MeraPeek est une application gratuite pour Windows 11 : survolez un dossier pour voir son contenu dans une petite fenêtre, sans l'ouvrir, sous-dossiers compris. Téléchargement gratuit sur le Microsoft Store.",
    back: "Applications", uiLangLabel: "Langue de la page",
    tagline: "Voyez ce que contient un dossier sans l'ouvrir. Il suffit de le survoler.",
    free: "Entièrement gratuit",
    storeNote: "Téléchargement et installation depuis le Microsoft Store officiel",
    badgeAlt: "Obtenir sur Microsoft",
    facts: ["Pour Windows 11", "10 langues", "Aucune connexion Internet"],
    why: "Vous cherchez un fichier ? N'ouvrez plus les dossiers un par un : survolez-les.",
    intro: "Une petite application gratuite : posez le pointeur sur un dossier, elle vous montre son contenu. Sans clic ni fenêtres en pagaille.",
    stepsTitle: "Cinq étapes",
    // one per picture: the line, then the label(s) drawn over the picture
    steps: [
      ["Lancez MeraPeek : son icône apparaît près de l'horloge (ou derrière la flèche ^).", "Activé"],
      ["Un clic sur l'icône le désactive, un autre le réactive.", "Désactivé"],
      ["Placez un instant le pointeur sur un dossier.", "Le contenu sans ouvrir"],
      ["Pointez un sous-dossier : il s'ouvre à côté.", "Le sous-dossier"],
      ["Réglez-le à votre goût dans la fenêtre des réglages.", "Activer / désactiver", "Démarrer avec Windows"],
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
    name: "Deutsch", dir: "ltr", badgeLoc: "de", storeHl: "de-DE",
    pageTitle: "MeraPeek | Ordnerinhalt beim Darüberfahren anzeigen in Windows 11 — Kostenlos",
    metaDesc: "MeraPeek ist eine kostenlose App für Windows 11: Fahren Sie mit der Maus über einen Ordner und sehen Sie seinen Inhalt in einem kleinen Fenster, ohne ihn zu öffnen, samt Unterordnern. Kostenlos im Microsoft Store.",
    back: "Apps", uiLangLabel: "Sprache der Seite",
    tagline: "Sehen Sie, was in einem Ordner steckt, ohne ihn zu öffnen. Einfach mit der Maus darüberfahren.",
    free: "Komplett kostenlos",
    storeNote: "Download und Installation über den offiziellen Microsoft Store",
    badgeAlt: "Bei Microsoft herunterladen",
    facts: ["Für Windows 11", "10 Sprachen", "Keine Internetverbindung"],
    why: "Eine Datei gesucht? Nicht mehr Ordner für Ordner öffnen: einfach darüberfahren.",
    intro: "Eine kleine, kostenlose App: Zeiger auf einen Ordner, und sie zeigt, was darin ist. Ohne Klick, ohne Fensterchaos.",
    stepsTitle: "Fünf Schritte",
    // one per picture: the line, then the label(s) drawn over the picture
    steps: [
      ["Starten Sie MeraPeek: Das Symbol erscheint neben der Uhr (oder hinter dem Pfeil ^).", "Eingeschaltet"],
      ["Ein Klick auf das Symbol schaltet aus, ein weiterer wieder ein.", "Ausgeschaltet"],
      ["Den Mauszeiger kurz auf einem Ordner ruhen lassen.", "Inhalt ohne Öffnen"],
      ["Auf einen Unterordner zeigen: Er öffnet sich daneben.", "Der Unterordner"],
      ["Im Einstellungsfenster alles anpassen.", "Ein oder aus", "Mit Windows starten"],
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
    name: "Español", dir: "ltr", badgeLoc: "es", storeHl: "es-ES",
    pageTitle: "MeraPeek | Ver el contenido de una carpeta al pasar el ratón en Windows 11 — Gratis",
    metaDesc: "MeraPeek es una app gratuita para Windows 11: pasa el ratón sobre una carpeta y ve su contenido en una pequeña ventana, sin abrirla, incluidas las subcarpetas. Descarga gratis en Microsoft Store.",
    back: "Aplicaciones", uiLangLabel: "Idioma de la página",
    tagline: "Mira lo que hay dentro de una carpeta sin abrirla. Solo pasa el ratón por encima.",
    free: "Totalmente gratis",
    storeNote: "Descarga e instalación desde la Microsoft Store oficial",
    badgeAlt: "Obtener de Microsoft",
    facts: ["Para Windows 11", "10 idiomas", "No se conecta a Internet"],
    why: "¿Buscas un archivo? Deja de abrir carpeta tras carpeta: solo pasa el ratón.",
    intro: "Una app pequeña y gratuita: deja el puntero sobre una carpeta y te enseña lo que hay dentro. Sin clics ni ventanas de más.",
    stepsTitle: "Cinco pasos",
    // one per picture: the line, then the label(s) drawn over the picture
    steps: [
      ["Abre MeraPeek: su icono aparece junto al reloj (o detrás de la flecha ^).", "Activado"],
      ["Un clic en el icono lo desactiva y otro lo vuelve a activar.", "Desactivado"],
      ["Deja el puntero un momento sobre una carpeta.", "El contenido sin abrir"],
      ["Señala una subcarpeta y se abre al lado.", "La subcarpeta"],
      ["Ajústalo a tu gusto en la ventana de configuración.", "Activar o desactivar", "Iniciar con Windows"],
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
    why: "Procurando um arquivo? Pare de abrir pasta por pasta: basta passar o mouse.",
    intro: "Um app pequeno e gratuito: deixe o ponteiro sobre uma pasta e ele mostra o que há dentro. Sem cliques nem janelas demais.",
    stepsTitle: "Cinco passos",
    // one per picture: the line, then the label(s) drawn over the picture
    steps: [
      ["Abra o MeraPeek: o ícone aparece ao lado do relógio (ou atrás da seta ^).", "Ativado"],
      ["Um clique no ícone desativa, outro ativa de novo.", "Desativado"],
      ["Deixe o ponteiro um instante sobre uma pasta.", "O conteúdo sem abrir"],
      ["Aponte para uma subpasta e ela abre ao lado.", "A subpasta"],
      ["Ajuste como quiser na janela de configurações.", "Ligar ou desligar", "Iniciar com o Windows"],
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
