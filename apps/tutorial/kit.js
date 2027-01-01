// Pieces shared by the three app.js files: step icons, the taskbar of the animated picture, the text at the bottom.
"use strict";

const ICONS = {
  tray: '<path d="M4 17h16"/><path d="M6 13l6-6 6 6"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.5M4 12h.5M4 18h.5"/>',
  undo: '<path d="M9 7L4 12l5 5"/><path d="M4 12h11a5 5 0 0 1 0 10"/>',
  pause: '<path d="M9 5v14M15 5v14"/>',
  gear: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
  star: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/>',
  folder: '<path d="M3 6a1.5 1.5 0 0 1 1.5-1.5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 8.5V18a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18z"/><path d="M12 10.5v6M9 13.5h6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  filter: '<path d="M4 5h16l-6 7.5V19l-4 1.5v-8z"/>',
};
const step = (file, w, h, icon) => ({ file, w, h, icon: ICONS[icon] });

const FILE = (color) => `<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M4 2h22l10 10v34H4z" fill="#fff" stroke="#9AA3B2" stroke-width="2"/><path d="M26 2v10h10" fill="none" stroke="#9AA3B2" stroke-width="2"/><path d="M10 22h20M10 29h20M10 36h13" stroke="${color}" stroke-width="3"/></svg>`;
const CURSOR = (cls) => `<svg class="cur ${cls}" viewBox="0 0 16 24" aria-hidden="true"><path d="M1 1v18l4.3-4 3 7.6 3.4-1.4-3-7.3H15z" fill="#fff" stroke="#111" stroke-width="1.3" stroke-linejoin="round"/></svg>`;

const scene = (label, inner, base, extra = "") => `<div class="sim" dir="ltr" role="img" aria-label="${label.replace(/"/g, "&quot;")}">
        <div class="sim-stage" aria-hidden="true">${inner}</div>
        <div class="sim-taskbar" aria-hidden="true"><i></i><i></i><i></i><i></i><img src="${base}icon.png" alt="" width="20" height="20"><span>10:47 PM</span>${extra}</div>
      </div>`;

// a: [what title, what text, why title, why text, features title, [features], free & Pro title, free & Pro text, download title, download text]
const about = (a) => `
    <h2>${a[0]}</h2>
    <p>${a[1]}</p>
    <h2>${a[2]}</h2>
    <p>${a[3]}</p>
    <h2>${a[4]}</h2>
    <ul>
      ${a[5].map((x) => `<li>${x}</li>`).join("\n      ")}
    </ul>
    <h2>${a[6]}</h2>
    <p>${a[7]}</p>
    <h2>${a[8]}</h2>
    <p>${a[9]}</p>`;

// one entry per language, in the order written in the app files
const pack = (data) => Object.fromEntries(Object.entries(data).map(([l, d]) => [l, Object.assign({}, d, { about: about(d.about) })]));

module.exports = { step, FILE, CURSOR, scene, pack };
