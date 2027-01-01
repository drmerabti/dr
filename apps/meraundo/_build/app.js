// MeraUndo tutorial page. Facts: the app's Store listing and README (drmerabti/MeraUndo).
"use strict";
const { step, FILE, CURSOR, scene, pack } = require("../../tutorial/kit.js");
const base = "/apps/meraundo/";

const W = {
  ar: ["الرحلة", "أُعيدت تسميته", "الاسم الجديد: رحلة الصيف.txt", "تراجع", "تم التراجع", "الرحلة.txt", "رحلة الصيف.txt", "وصفة الكعكة.txt", "قائمة التسوق.txt", "السجل", "مستنداتي"],
  en: ["", "Renamed", "New name: Summer trip.txt", "Undo", "Undone", "Trip plan.txt", "Summer trip.txt", "Cake recipe.txt", "Shopping list.txt", "History", "Documents"],
  fr: ["", "Renommé", "Nouveau nom : Été.txt", "Annuler", "Annulé", "Voyage.txt", "Été.txt", "Recette.txt", "Courses.txt", "Historique", "Documents"],
  de: ["", "Umbenannt", "Neuer Name: Sommer.txt", "Rückgängig", "Erledigt", "Reiseplan.txt", "Sommer.txt", "Rezept.txt", "Einkauf.txt", "Verlauf", "Dokumente"],
  es: ["", "Renombrado", "Nombre nuevo: Verano.txt", "Deshacer", "Deshecho", "Viaje.txt", "Verano.txt", "Receta.txt", "Compras.txt", "Historial", "Documentos"],
  pt: ["", "Renomeado", "Novo nome: Verão.txt", "Desfazer", "Desfeito", "Viagem.txt", "Verão.txt", "Receita.txt", "Compras.txt", "Histórico", "Documentos"],
};

const sim = (lang, t) => {
  const w = W[lang], rtl = lang === "ar" ? ' dir="rtl"' : "";
  return scene(t.headline, `
          <div class="win u-files"><div class="win-bar"${rtl}>${FILE("#E8A317")}<span>${w[10]}</span></div>
            <div class="row sel"${rtl}>${FILE("#7B8AA8")}<span class="swap"><span class="u-old">${w[5]}</span><span class="u-new">${w[6]}</span></span></div>
            <div class="row"${rtl}>${FILE("#7B8AA8")}<span>${w[7]}</span></div>
            <div class="row"${rtl}>${FILE("#7B8AA8")}<span>${w[8]}</span></div>
          </div>
          <div class="win u-hist"><div class="win-bar"${rtl}><img src="${base}icon.png" alt=""><span>MeraUndo · ${w[9]}</span></div>
            <div class="u-item"${rtl}><b><i>${w[1]}</i> · ${w[5]}</b><small>${w[2]}</small><span class="swap"><span class="btn">${w[3]}</span><span class="u-done">✓ ${w[4]}</span></span></div>
          </div>
          ${CURSOR("u-cur")}
        `, base);
};

const text = pack({
  ar: {
    pageTitle: "MeraUndo | التراجع عن حذف الملفات ونقلها وإعادة تسميتها في Windows — تحميل مجاني",
    metaDesc: "MeraUndo يسجّل ما يحدث لملفاتك (إعادة تسمية، نقل، حذف، نسخ) ويتيح لك التراجع بنقرة واحدة، دون استبدال أي ملف. Windows 10 و11، حمّله من متجر Microsoft.",
    free: "نسخة مجانية",
    chips: ["Windows 10 و11", "10 لغات منها العربية", "يعمل دون إنترنت", "Ctrl+Alt+Z"],
    headline: "تراجع عما حدث لملفاتك بنقرة واحدة",
    lead: "يبقى MeraUndo بجانب الساعة ويسجّل إعادة التسمية والنقل والحذف والنسخ. وحين تخطئ تجد العملية في القائمة وتتراجع عنها، دون استبدال أي ملف.",
    steps: [
      ["افتح البرنامج", "من أيقونته بجانب الساعة.", ["ثبّت MeraUndo من <b>Microsoft Store</b> ثم شغّله.", "تظهر <b>أيقونته بجانب الساعة</b>، وقد تكون خلف السهم الصغير ^.", "<b>انقر عليها</b> أو اضغط <b>Ctrl+Alt+Z</b> لفتح السجل."]],
      ["اقرأ السجل", "كل عملية في سطر.", ["تظهر العمليات <b>مرتبة حسب اليوم</b>.", "ترى نوعها: <b>Renamed</b> أو <b>Moved</b> أو <b>Deleted</b> أو <b>New folder</b>.", "أمام كل عملية زر <b>Undo</b> خاص بها."]],
      ["تراجع", "نقرة على Undo.", ["<b>انقر Undo</b> أمام العملية.", "يعود الملف كما كان، وتُكتب عبارة <b>Undone</b>.", "إذا كان في الطريق ملف آخر <b>فلا يُستبدل</b>، ويخبرك البرنامج."]],
      ["أوقف التسجيل", "متى شئت.", ["انقر زر <b>الإيقاف المؤقت</b> أعلى النافذة.", "تظهر عبارة <b>Recording is paused</b>.", "ما يحدث أثناء الإيقاف <b>لا يُسجَّل</b>."]],
      ["الإعدادات", "اضبطه كما تحب.", ["<b>Start with Windows</b>: مفعّل من البداية ويمكنك إيقافه.", "<b>اختصار</b> فتح النافذة و<b>المظهر</b> الفاتح أو الداكن.", "أضف مجلدات للمراقبة أو استثنِ مجلدات."]],
    ],
    aboutSummary: "شرح برنامج MeraUndo: التراجع عن عمليات الملفات في Windows",
    about: [
      "ما هو برنامج MeraUndo؟", "MeraUndo برنامج صغير لنظام Windows 10 و11 يحتفظ <strong>بسجل لما يحدث لملفاتك</strong>: إعادة التسمية، النقل، الحذف إلى سلة المحذوفات، الحذف النهائي، النسخ وإنشاء المجلدات، على الأقراص الداخلية وذاكرة USB. يفتح السجل من أيقونته بجانب الساعة أو بالاختصار Ctrl+Alt+Z.",
      "لماذا تحتاج إليه؟", "قد تنقل ملفا إلى مجلد خطأ، أو تعيد تسمية عدة ملفات ثم تنسى أسماءها، أو تحذف شيئا دون انتباه. بدل البحث الطويل تفتح MeraUndo وترى ما حدث ومتى، ثم تتراجع عنه. البرنامج لا يستبدل أي ملف أبدا.",
      "المميزات", ["سجل واضح مرتب حسب اليوم.", "التراجع بنقرة واحدة.", "يشمل ذاكرة USB والأقراص الداخلية.", "يعمل دون إنترنت ودون حساب أو إعلانات.", "عشر لغات منها العربية، ومظهر فاتح وداكن."],
      "النسخة المجانية وPro", "المجاني: كل الأقراص، والسجل كاملا، والتراجع عن أي عملية تمت اليوم. Pro بشراء لمرة واحدة بسعر 3.99 دولار عبر PayPal لجهاز واحد: التراجع عن العمليات الأقدم، والتراجع عن عدة عمليات دفعة واحدة أو الرجوع إلى أي نقطة، وحماية Shift+Delete للمجلدات التي تختارها، والبحث والتصفية والتصدير إلى Excel. ملاحظة: لا يُسجَّل ما يحدث والبرنامج مغلق أو متوقف، والحذف النهائي لا يمكن التراجع عنه إلا في المجلدات المحمية.",
      "تحميل MeraUndo", "البرنامج منشور في متجر Microsoft. اضغط زر Microsoft Store في أعلى الصفحة ثم زر التثبيت. من تطوير د. سفيان مرابطي."],
  },
  en: {
    pageTitle: "MeraUndo | Undo File Delete, Move and Rename in Windows — Free Download",
    metaDesc: "MeraUndo keeps a history of renames, moves, deletes and copies and undoes them in one click, never overwriting a file. For Windows 10 and 11, from the Microsoft Store.",
    free: "Free version",
    chips: ["Windows 10 & 11", "10 languages incl. Arabic", "Works offline", "Ctrl+Alt+Z"],
    headline: "Undo any file mistake in one click",
    lead: "MeraUndo sits by the clock and records renames, moves, deletes and copies. When something goes wrong, find it in the list and undo it. No file is ever overwritten.",
    steps: [
      ["Open it", "From its icon by the clock.", ["Install MeraUndo from the <b>Microsoft Store</b>, then start it.", "Its <b>icon appears next to the clock</b>, possibly behind the small ^ arrow.", "<b>Click it</b>, or press <b>Ctrl+Alt+Z</b>, to open the history."]],
      ["Read the history", "One line per action.", ["Actions are <b>grouped by day</b>.", "Each says <b>Renamed</b>, <b>Moved</b>, <b>Deleted</b> or <b>New folder</b>.", "Each has its own <b>Undo</b> button."]],
      ["Undo", "One click.", ["<b>Click Undo</b> next to the action.", "The file goes back and the line reads <b>Undone</b>.", "If another file is in the way, <b>nothing is overwritten</b> and you are told."]],
      ["Pause", "Whenever you like.", ["Click the <b>pause</b> button at the top.", "The window says <b>Recording is paused</b>.", "Changes made while paused are <b>not recorded</b>."]],
      ["Settings", "Make it yours.", ["<b>Start with Windows</b>: on from the start, you can turn it off.", "The window <b>shortcut</b> and the light or dark <b>theme</b>.", "Add folders to watch, or exclude folders."]],
    ],
    aboutSummary: "About MeraUndo: undo file operations in Windows",
    about: [
      "What is MeraUndo?", "MeraUndo is a small Windows 10 and 11 app that keeps <strong>a history of what happens to your files</strong>: renames, moves, deletes to the Recycle Bin, permanent deletes, copies and new folders, on internal and USB drives. Open the history from the tray icon or with Ctrl+Alt+Z.",
      "Why use it?", "You drop a file into the wrong folder, rename a batch and forget the old names, or delete something without noticing. Instead of a long search, open MeraUndo, see what happened and when, and undo it. It never overwrites a file.",
      "Features", ["A clear history grouped by day.", "Undo with one click.", "Covers USB sticks as well as internal drives.", "Offline, with no account and no ads.", "10 languages, light and dark."],
      "Free and Pro", "Free: all drives, the full history and undo of any single action made today. Pro, a one-time US$3.99 purchase through PayPal for one device: undo older actions, undo many at once or roll back to any point, Shift+Delete protection for folders you choose, search, filters and Excel export. Note: nothing is recorded while the app is closed or paused, and a permanent delete can only be undone in protected folders.",
      "Download MeraUndo", "MeraUndo is published on the Microsoft Store. Press the Microsoft Store button at the top of this page, then install. Made by Dr Soufiane Merabti."],
  },
  fr: {
    pageTitle: "MeraUndo | Annuler suppression, déplacement et renommage sous Windows — Gratuit",
    metaDesc: "MeraUndo garde l'historique des renommages, déplacements, suppressions et copies, et les annule en un clic sans écraser de fichier. Windows 10 et 11, Microsoft Store.",
    free: "Version gratuite",
    chips: ["Windows 10 et 11", "10 langues dont l'arabe", "Hors ligne", "Ctrl+Alt+Z"],
    headline: "Une erreur de fichier ? Annulez-la",
    lead: "MeraUndo reste près de l'horloge et note renommages, déplacements, suppressions et copies. En cas d'erreur, retrouvez l'opération et annulez-la, sans jamais écraser un fichier.",
    steps: [
      ["Ouvrez-le", "Depuis son icône près de l'horloge.", ["Installez MeraUndo depuis le <b>Microsoft Store</b>, puis lancez-le.", "Son <b>icône apparaît près de l'horloge</b>, parfois derrière la petite flèche ^.", "<b>Cliquez dessus</b> ou tapez <b>Ctrl+Alt+Z</b> pour voir l'historique."]],
      ["Lisez l'historique", "Une ligne par opération.", ["Les opérations sont <b>classées par jour</b>.", "Chacune indique <b>Renamed</b>, <b>Moved</b>, <b>Deleted</b> ou <b>New folder</b>.", "Chacune a son bouton <b>Undo</b>."]],
      ["Annulez", "Un seul clic.", ["<b>Cliquez sur Undo</b> à côté de l'opération.", "Le fichier revient et la ligne affiche <b>Undone</b>.", "Si un autre fichier gêne, <b>rien n'est écrasé</b> et vous êtes prévenu."]],
      ["Mettez en pause", "Quand vous voulez.", ["Cliquez sur le bouton <b>pause</b> en haut.", "La fenêtre indique <b>Recording is paused</b>.", "Ce qui se passe en pause <b>n'est pas noté</b>."]],
      ["Réglages", "À votre goût.", ["<b>Start with Windows</b> : activé au départ, désactivable.", "Le <b>raccourci</b> et le <b>thème</b> clair ou sombre.", "Ajoutez des dossiers à surveiller ou excluez-en."]],
    ],
    aboutSummary: "À propos de MeraUndo : annuler les opérations sur les fichiers sous Windows",
    about: [
      "Qu'est-ce que MeraUndo ?", "MeraUndo est une petite application pour Windows 10 et 11 qui garde <strong>l'historique de vos fichiers</strong> : renommages, déplacements, mises à la Corbeille, suppressions définitives, copies et nouveaux dossiers, sur les disques internes et USB. L'historique s'ouvre par l'icône ou avec Ctrl+Alt+Z.",
      "Pourquoi l'utiliser ?", "Un fichier glissé dans le mauvais dossier, des noms oubliés après un renommage, une suppression passée inaperçue : au lieu de chercher longtemps, vous voyez ce qui s'est passé et vous l'annulez. Aucun fichier n'est jamais écrasé.",
      "Fonctions", ["Historique clair, classé par jour.", "Annulation en un clic.", "Clés USB et disques internes.", "Hors ligne, sans compte ni publicité.", "10 langues, clair et sombre."],
      "Gratuit et Pro", "Gratuit : tous les disques, l'historique complet et l'annulation de toute opération d'aujourd'hui. Pro, achat unique de 3,99 US$ par PayPal pour un appareil : opérations plus anciennes, annulation en lot ou retour à un point, protection Maj+Suppr pour les dossiers choisis, recherche, filtres et export Excel. À noter : rien n'est enregistré quand l'application est fermée ou en pause, et une suppression définitive ne s'annule que dans les dossiers protégés.",
      "Télécharger MeraUndo", "MeraUndo est publié sur le Microsoft Store. Cliquez sur le bouton Microsoft Store en haut de la page, puis installez. Réalisé par Dr Soufiane Merabti."],
  },
  de: {
    pageTitle: "MeraUndo | Löschen, Verschieben und Umbenennen in Windows rückgängig — Gratis",
    metaDesc: "MeraUndo führt den Verlauf von Umbenennen, Verschieben, Löschen und Kopieren und macht es mit einem Klick rückgängig, ohne Dateien zu überschreiben. Windows 10 und 11.",
    free: "Gratisversion",
    chips: ["Windows 10 und 11", "10 Sprachen", "Offline", "Strg+Alt+Z"],
    headline: "Dateifehler? Rückgängig",
    lead: "MeraUndo sitzt neben der Uhr und merkt sich Umbenennen, Verschieben, Löschen und Kopieren. Geht etwas schief, machen Sie es in der Liste rückgängig. Nichts wird überschrieben.",
    steps: [
      ["Öffnen", "Über das Symbol neben der Uhr.", ["MeraUndo aus dem <b>Microsoft Store</b> installieren und starten.", "Das <b>Symbol erscheint neben der Uhr</b>, eventuell hinter dem kleinen Pfeil ^.", "<b>Anklicken</b> oder <b>Strg+Alt+Z</b> öffnet den Verlauf."]],
      ["Verlauf lesen", "Eine Zeile je Aktion.", ["Die Aktionen sind <b>nach Tagen geordnet</b>.", "Jede zeigt <b>Renamed</b>, <b>Moved</b>, <b>Deleted</b> oder <b>New folder</b>.", "Jede hat ihren eigenen <b>Undo</b>-Knopf."]],
      ["Rückgängig", "Ein Klick.", ["Neben der Aktion auf <b>Undo</b> klicken.", "Die Datei ist zurück, die Zeile zeigt <b>Undone</b>.", "Ist eine andere Datei im Weg, wird <b>nichts überschrieben</b>; Sie werden informiert."]],
      ["Pausieren", "Wann immer Sie wollen.", ["Oben auf <b>Pause</b> klicken.", "Das Fenster zeigt <b>Recording is paused</b>.", "Änderungen während der Pause werden <b>nicht erfasst</b>."]],
      ["Einstellungen", "Ganz nach Wunsch.", ["<b>Start with Windows</b>: von Anfang an ein, abschaltbar.", "<b>Tastenkürzel</b> und helles oder dunkles <b>Design</b>.", "Ordner hinzufügen oder ausschließen."]],
    ],
    aboutSummary: "Über MeraUndo: Dateiaktionen in Windows rückgängig machen",
    about: [
      "Was ist MeraUndo?", "MeraUndo ist eine kleine App für Windows 10 und 11, die den <strong>Verlauf Ihrer Dateien</strong> führt: Umbenennen, Verschieben, Papierkorb, endgültiges Löschen, Kopieren und neue Ordner, auf internen und USB-Laufwerken. Der Verlauf öffnet sich über das Symbol oder mit Strg+Alt+Z.",
      "Wozu?", "Eine Datei landet im falschen Ordner, nach dem Umbenennen sind die alten Namen vergessen oder etwas wurde unbemerkt gelöscht: Statt lange zu suchen, sehen Sie, was passiert ist, und machen es rückgängig. Es wird nie eine Datei überschrieben.",
      "Funktionen", ["Klarer Verlauf nach Tagen.", "Rückgängig mit einem Klick.", "Auch USB-Sticks.", "Offline, ohne Konto und Werbung.", "10 Sprachen, hell und dunkel."],
      "Gratis und Pro", "Gratis: alle Laufwerke, der ganze Verlauf und Rückgängig für jede Aktion von heute. Pro, Einmalkauf für 3,99 US$ per PayPal für ein Gerät: ältere Aktionen, mehrere auf einmal oder zurück zu einem Stand, Umschalt+Entf-Schutz für gewählte Ordner, Suche, Filter und Excel-Export. Hinweis: Bei geschlossener oder pausierter App wird nichts erfasst; endgültiges Löschen lässt sich nur in geschützten Ordnern rückgängig machen.",
      "MeraUndo laden", "MeraUndo ist im Microsoft Store erschienen. Oben auf den Knopf Microsoft Store drücken und installieren. Von Dr Soufiane Merabti."],
  },
  es: {
    pageTitle: "MeraUndo | Deshacer borrar, mover y renombrar en Windows — Descarga gratis",
    metaDesc: "MeraUndo guarda el historial de cambios de nombre, movimientos, borrados y copias y los deshace con un clic sin sobrescribir archivos. Windows 10 y 11, Microsoft Store.",
    free: "Versión gratuita",
    chips: ["Windows 10 y 11", "10 idiomas", "Sin conexión", "Ctrl+Alt+Z"],
    headline: "¿Error con un archivo? Deshazlo",
    lead: "MeraUndo se queda junto al reloj y anota cambios de nombre, movimientos, borrados y copias. Si algo sale mal, búscalo en la lista y deshazlo, sin sobrescribir ningún archivo.",
    steps: [
      ["Ábrelo", "Desde su icono junto al reloj.", ["Instala MeraUndo desde <b>Microsoft Store</b> y ábrelo.", "Su <b>icono aparece junto al reloj</b>, quizá tras la flechita ^.", "<b>Haz clic</b> o pulsa <b>Ctrl+Alt+Z</b> para ver el historial."]],
      ["Lee el historial", "Una línea por operación.", ["Las operaciones van <b>agrupadas por día</b>.", "Cada una dice <b>Renamed</b>, <b>Moved</b>, <b>Deleted</b> o <b>New folder</b>.", "Cada una tiene su botón <b>Undo</b>."]],
      ["Deshaz", "Un clic.", ["<b>Pulsa Undo</b> junto a la operación.", "El archivo vuelve y la línea dice <b>Undone</b>.", "Si otro archivo estorba, <b>no se sobrescribe nada</b> y se te avisa."]],
      ["Pausa", "Cuando quieras.", ["Pulsa el botón de <b>pausa</b> arriba.", "La ventana dice <b>Recording is paused</b>.", "Lo que ocurra en pausa <b>no se anota</b>."]],
      ["Ajustes", "A tu gusto.", ["<b>Start with Windows</b>: activado de inicio, puedes quitarlo.", "El <b>atajo</b> y el <b>tema</b> claro u oscuro.", "Añade carpetas a vigilar o exclúyelas."]],
    ],
    aboutSummary: "Sobre MeraUndo: deshacer operaciones con archivos en Windows",
    about: [
      "¿Qué es MeraUndo?", "MeraUndo es una pequeña aplicación para Windows 10 y 11 que guarda <strong>el historial de tus archivos</strong>: cambios de nombre, movimientos, envíos a la papelera, borrados permanentes, copias y carpetas nuevas, en discos internos y USB. El historial se abre con el icono o con Ctrl+Alt+Z.",
      "¿Para qué sirve?", "Un archivo cae en la carpeta equivocada, renombras varios y olvidas los nombres, o borras algo sin darte cuenta. En vez de buscar mucho rato, ves qué pasó y lo deshaces. Nunca se sobrescribe un archivo.",
      "Funciones", ["Historial claro por días.", "Deshacer con un clic.", "También memorias USB.", "Sin conexión, sin cuenta ni anuncios.", "10 idiomas, claro y oscuro."],
      "Gratis y Pro", "Gratis: todas las unidades, el historial completo y deshacer cualquier operación de hoy. Pro, pago único de 3,99 US$ con PayPal para un equipo: operaciones antiguas, deshacer varias o volver a un punto, protección Mayús+Supr para las carpetas elegidas, búsqueda, filtros y exportación a Excel. Nota: no se anota nada con la aplicación cerrada o en pausa, y un borrado permanente solo se deshace en carpetas protegidas.",
      "Descargar MeraUndo", "MeraUndo está en Microsoft Store. Pulsa el botón Microsoft Store arriba e instálalo. Creado por el Dr. Soufiane Merabti."],
  },
  pt: {
    pageTitle: "MeraUndo | Desfazer exclusão, movimentação e renomeação no Windows — Grátis",
    metaDesc: "O MeraUndo guarda o histórico de renomeações, movimentações, exclusões e cópias e desfaz com um clique sem substituir arquivos. Windows 10 e 11, Microsoft Store.",
    free: "Versão grátis",
    chips: ["Windows 10 e 11", "10 idiomas", "Funciona offline", "Ctrl+Alt+Z"],
    headline: "Errou com um arquivo? Desfaça",
    lead: "O MeraUndo fica ao lado do relógio e anota renomeações, movimentações, exclusões e cópias. Se algo der errado, ache na lista e desfaça, sem substituir nenhum arquivo.",
    steps: [
      ["Abra", "Pelo ícone ao lado do relógio.", ["Instale o MeraUndo pela <b>Microsoft Store</b> e abra.", "O <b>ícone aparece ao lado do relógio</b>, talvez atrás da setinha ^.", "<b>Clique nele</b> ou tecle <b>Ctrl+Alt+Z</b> para ver o histórico."]],
      ["Leia o histórico", "Uma linha por ação.", ["As ações vêm <b>agrupadas por dia</b>.", "Cada uma diz <b>Renamed</b>, <b>Moved</b>, <b>Deleted</b> ou <b>New folder</b>.", "Cada uma tem seu botão <b>Undo</b>."]],
      ["Desfaça", "Um clique.", ["<b>Clique em Undo</b> ao lado da ação.", "O arquivo volta e a linha mostra <b>Undone</b>.", "Se outro arquivo estiver no caminho, <b>nada é substituído</b> e você é avisado."]],
      ["Pause", "Quando quiser.", ["Clique no botão de <b>pausa</b> no topo.", "A janela mostra <b>Recording is paused</b>.", "O que acontece na pausa <b>não é anotado</b>."]],
      ["Configurações", "Do seu jeito.", ["<b>Start with Windows</b>: ligado desde o início, pode desligar.", "O <b>atalho</b> e o <b>tema</b> claro ou escuro.", "Adicione pastas a observar ou exclua pastas."]],
    ],
    aboutSummary: "Sobre o MeraUndo: desfazer operações com arquivos no Windows",
    about: [
      "O que é o MeraUndo?", "O MeraUndo é um pequeno app para Windows 10 e 11 que guarda <strong>o histórico dos seus arquivos</strong>: renomeações, movimentações, envios à Lixeira, exclusões permanentes, cópias e novas pastas, em discos internos e USB. O histórico abre pelo ícone ou com Ctrl+Alt+Z.",
      "Por que usar?", "Um arquivo cai na pasta errada, você renomeia vários e esquece os nomes, ou apaga algo sem perceber. Em vez de procurar muito, veja o que houve e desfaça. Nenhum arquivo é substituído.",
      "Recursos", ["Histórico claro por dia.", "Desfazer com um clique.", "Inclui pen drives.", "Offline, sem conta nem anúncios.", "10 idiomas, claro e escuro."],
      "Grátis e Pro", "Grátis: todas as unidades, o histórico completo e desfazer qualquer ação de hoje. Pro, compra única de US$ 3,99 via PayPal para um aparelho: ações mais antigas, desfazer várias ou voltar a um ponto, proteção Shift+Delete nas pastas escolhidas, busca, filtros e exportação para Excel. Obs.: nada é anotado com o app fechado ou pausado, e exclusão permanente só se desfaz em pastas protegidas.",
      "Baixar o MeraUndo", "O MeraUndo está na Microsoft Store. Clique no botão Microsoft Store no topo e instale. Feito pelo Dr. Soufiane Merabti."],
  },
});

const steps = () => [
  step("tray", 527, 264, "tray"), step("history", 486, 653, "list"), step("undone", 486, 653, "undo"),
  step("paused", 486, 653, "pause"), step("settings", 486, 653, "gear"),
];

module.exports = { name: "MeraUndo", base, storeId: "9P1VHNVNQSPJ", text, steps, sim };
