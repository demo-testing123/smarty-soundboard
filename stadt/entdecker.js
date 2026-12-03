/* START IT SMART – Stadt-Konfigurator: ENTDECKERMODUS (Klasse 1–2), Pilot Mission Technik.
 * Freigabe Phase 2 vom 03.12.2026. Eine zusätzliche, vereinfachte DARSTELLUNG derselben Szenen: dieselbe Stadt, dieselben
 * Beschlüsse (zustand.js), dieselbe Calliope-Logik (Klasse Labor), derselbe Energiecheck im 3D-Modell. Hier steht nur,
 * wie es auf der Leinwand aussieht: große Symbole, kurze Fragen, eine Aufgabe, Informationen nacheinander.
 * Standard (Klasse 3–4) bleibt die Voreinstellung. Die Wahl steht nur im Regie-Bereich und liegt in einem eigenen
 * Speicherplatz – nie im Stadtzustand. Szenen ohne „entdecker“-Angaben in daten.js erscheinen unverändert. */
import { calliopeSvg, laterneSvg } from './labor.js';
import { S } from './stadtmodell.js';

/* ---------- Darstellung wählen und merken ---------- */
export const MODUS_SCHLUESSEL = 'sis-darstellung-v1';
export const MODI = { standard: 'Standard (Klasse 3–4)', entdecker: 'Entdecker (Klasse 1–2)' };
// Alles außer einem gespeicherten „entdecker“ ergibt Standard (auch ohne Speicher oder bei kaputtem Wert)
export function modusLesen(schluessel = MODUS_SCHLUESSEL) {
  try { return localStorage.getItem(schluessel) === 'entdecker' ? 'entdecker' : 'standard'; } catch { return 'standard'; }
}
export function modusSpeichern(m, schluessel = MODUS_SCHLUESSEL) {
  try { localStorage.setItem(schluessel, m === 'entdecker' ? 'entdecker' : 'standard'); return true; } catch { return false; }
}

// Köpfe der 16 Laternen an der Hauptstraße – dieselben Stellen wie BAUTEN.laternen im Stadtmodell (Lampe auf Höhe S + 4).
// Ein Abnahmetest prüft, dass an jeder dieser Stellen im Modell wirklich eine Lampe steht.
export const LATERNEN_KOEPFE = [];
for (let z = 4; z <= 74; z += 10) LATERNEN_KOEPFE.push([33.5, S + 4.5, z + 0.5], [44.5, S + 4.5, z + 5.5]);

/* ---------- Helfer ---------- */
function h(tag, attrs = {}, ...kinder) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kinder.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}
const mischen = (a, b, x) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.slice(1 + i, 3 + i), 16) * (1 - x) + parseInt(b.slice(1 + i, 3 + i), 16) * x).toString(16).padStart(2, '0')).join('');
const strahlen = (cx, cy, r1, r2, winkel) => winkel.map((g) => { const w = g * Math.PI / 180; return `<line x1="${(cx + r1 * Math.cos(w)).toFixed(1)}" y1="${(cy + r1 * Math.sin(w)).toFixed(1)}" x2="${(cx + r2 * Math.cos(w)).toFixed(1)}" y2="${(cy + r2 * Math.sin(w)).toFixed(1)}"/>`; }).join('');
const RUNDUM = [0, 45, 90, 135, 180, 225, 270, 315];
const MOND = (x, y, s = 1) => `<path d="M${x} ${y}a${26 * s} ${26 * s} 0 1 0 ${16 * s} ${36 * s}a${21 * s} ${21 * s} 0 1 1 ${-16 * s} ${-36 * s}z" fill="#f6e7a6"/>`;
const BIRNE = 'M50 14a24 24 0 0 0 -14 43.5c3.5 2.6 5 6.5 5 10.5h18c0-4 1.5-7.9 5-10.5a24 24 0 0 0 -14 -43.5z';
const BLITZ = 'M57 6L22 56h23l-9 38l40-54H52z';

/* ---------- Symbole (flach, kontrastreich, gleiche Formensprache; viewBox 0 0 100 100) ---------- */
const INNEN = {
  sonne: `<circle cx="50" cy="50" r="47" fill="#cdebfa" stroke="#4f97b8" stroke-width="3"/><g stroke="#e08f00" stroke-width="6" stroke-linecap="round">${strahlen(50, 50, 25, 36, RUNDUM)}</g><circle cx="50" cy="50" r="17" fill="#ffc93c" stroke="#e08f00" stroke-width="3"/>`,
  nacht: `<circle cx="50" cy="50" r="47" fill="#1d2b49" stroke="#0c1529" stroke-width="3"/>${MOND(50, 26)}<circle cx="27" cy="33" r="3.4" fill="#fff"/><circle cx="76" cy="27" r="2.6" fill="#fff"/><circle cx="74" cy="76" r="2.2" fill="#fff"/>`,
  wolke: `<circle cx="50" cy="50" r="47" fill="#8796a8" stroke="#5f6e80" stroke-width="3"/><g fill="#fff"><circle cx="36" cy="56" r="13"/><circle cx="53" cy="45" r="17"/><circle cx="68" cy="57" r="12"/><rect x="24" y="55" width="56" height="15" rx="7.5"/></g>`,
  birneAn: `<g stroke="#e08f00" stroke-width="5" stroke-linecap="round">${strahlen(50, 38, 31, 42, [-160, -125, -90, -55, -20])}</g><path d="${BIRNE}" fill="#ffd24a" stroke="#b98500" stroke-width="3.5"/><rect x="40" y="71" width="20" height="7" rx="2" fill="#7d8790"/><rect x="42.5" y="80" width="15" height="6" rx="2" fill="#5d666e"/>`,
  birneAus: `<path d="${BIRNE}" fill="#d3d9de" stroke="#6d7780" stroke-width="3.5"/><rect x="40" y="71" width="20" height="7" rx="2" fill="#7d8790"/><rect x="42.5" y="80" width="15" height="6" rx="2" fill="#5d666e"/>`,
  auge: `<path d="M6 50C20 26 80 26 94 50C80 74 20 74 6 50z" fill="#fff" stroke="#183f48" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="50" r="15" fill="#1f8a8a"/><circle cx="50" cy="50" r="6.5" fill="#183f48"/><circle cx="45" cy="45" r="3" fill="#fff"/>`,
  weiche: `<path d="M50 8L92 50L50 92L8 50z" fill="#fff" stroke="#183f48" stroke-width="5" stroke-linejoin="round"/><path d="M41 40a9.5 9.5 0 1 1 13.5 8.6c-3 1.5-4.5 3.4-4.5 6.4v3" fill="none" stroke="#183f48" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="68" r="4" fill="#183f48"/>`,
  sanduhr: `<path d="M27 10h46M27 90h46" stroke="#183f48" stroke-width="7" stroke-linecap="round"/><path d="M32 12c0 22 36 25 36 38s-36 16-36 38h36c0-22-36-25-36-38s36-16 36-38z" fill="#fff" stroke="#183f48" stroke-width="5" stroke-linejoin="round"/><path d="M41 26h18c-2 5-7 8-9 9c-2-1-7-4-9-9z" fill="#e3a630"/><path d="M39 82c3-9 19-9 22 0z" fill="#e3a630"/>`,
  blitzAus: `<path d="${BLITZ}" fill="#c9cfd4" stroke="#6d7780" stroke-width="4" stroke-linejoin="round"/><line x1="14" y1="86" x2="86" y2="14" stroke="#fff" stroke-width="15" stroke-linecap="round"/><line x1="14" y1="86" x2="86" y2="14" stroke="#c0392b" stroke-width="9" stroke-linecap="round"/>`,
  windrad: `<path d="M47 44h6l3 50h-12z" fill="#e9eef0" stroke="#183f48" stroke-width="3" stroke-linejoin="round"/><g fill="#fff" stroke="#183f48" stroke-width="3">${[0, 120, 240].map((a) => `<path d="M50 40c-5-10-5-26 0-35c5 9 5 25 0 35z" transform="rotate(${a} 50 40)"/>`).join('')}</g><circle cx="50" cy="40" r="5" fill="#183f48"/>`,
  batterie: `<rect x="24" y="16" width="52" height="78" rx="8" fill="#fff" stroke="#183f48" stroke-width="5"/><rect x="39" y="7" width="22" height="10" rx="2.5" fill="#183f48"/><rect x="32" y="42" width="36" height="44" rx="3.5" fill="#5fd16b"/>`,
  haus: `<path d="M20 46V90H80V46L50 20z" fill="#f1ede4" stroke="#183f48" stroke-width="5" stroke-linejoin="round"/><path d="M12 50L50 16L88 50" fill="none" stroke="#183f48" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><rect x="29" y="53" width="16" height="15" rx="2" fill="#ffd24a" stroke="#183f48" stroke-width="3"/><rect x="55" y="53" width="16" height="15" rx="2" fill="#ffd24a" stroke="#183f48" stroke-width="3"/><rect x="42" y="73" width="16" height="17" fill="#8a6446" stroke="#183f48" stroke-width="3"/>`,
};
export const ikon = (name) => `<svg viewBox="0 0 100 100" class="ikon ikon-${name}" aria-hidden="true" focusable="false">${INNEN[name]}</svg>`;
const ik = (name, cls = 'ed-ikon') => h('span', { class: cls, html: ikon(name) });

/* ---------- Bild für die Abstimmungskarten: links Tag, rechts Nacht, je eine Laterne ---------- */
export function laternenBild(v) {
  const laterne = (x, an, nacht) => `
    ${an ? `<polygon points="${x - 13},70 ${x + 13},70 ${x + 50},182 ${x - 50},182" fill="#ffe28a" opacity="${nacht ? 0.5 : 0.6}"/><circle cx="${x}" cy="64" r="27" fill="#ffe28a" opacity="0.55"/>` : ''}
    ${an && !nacht ? `<g stroke="#e08f00" stroke-width="4" stroke-linecap="round">${strahlen(x, 58, 30, 42, [-165, -130, -90, -50, -15])}</g>` : ''}
    <rect x="${x - 4}" y="62" width="8" height="120" fill="#3d434b"/>
    <rect x="${x - 17}" y="48" width="34" height="16" rx="4" fill="#2f353c"/>
    <rect x="${x - 13}" y="62" width="26" height="9" rx="3" fill="${an ? '#fff3b0' : '#6d6556'}"${an ? ' stroke="#ffb400" stroke-width="2"' : ''}/>`;
  return `<svg viewBox="0 0 640 200" aria-hidden="true" focusable="false">
    <rect width="320" height="200" fill="#cdebfa"/><rect x="320" width="320" height="200" fill="#1b2745"/>
    <g stroke="#e08f00" stroke-width="5" stroke-linecap="round">${strahlen(58, 50, 25, 36, RUNDUM)}</g><circle cx="58" cy="50" r="18" fill="#ffc93c" stroke="#e08f00" stroke-width="3"/>
    ${MOND(570, 24, 1)}<circle cx="384" cy="34" r="2.8" fill="#fff"/><circle cx="520" cy="96" r="2.2" fill="#fff"/><circle cx="612" cy="120" r="2.4" fill="#fff"/><circle cx="420" cy="110" r="2" fill="#fff"/>
    <rect y="182" width="320" height="18" fill="#8fb07a"/><rect x="320" y="182" width="320" height="18" fill="#3e5245"/>
    ${laterne(190, v === 'immer', false)}${laterne(470, true, true)}
    <rect x="318" width="4" height="200" fill="#fff"/></svg>`;
}

/* ---------- Energiecheck als Bildleiste: Quellen → Batterie → Stadt, gelbe Punkte zeigen den Weg der Energie ----------
 * Dieselben vier Zustände wie das 3D-Modell. Zusätzlich (Freigabe): Die Batterie nimmt tagsüber sichtbar Energie auf (2)
 * und gibt sie abends wieder ab (3, 4). Sie erzeugt keinen Strom – es fließt nur hinein, was vorher kam. Keine Zahlen. */
const WEGE = {
  sonneStadt: 'M182 78 C 380 18, 600 18, 700 165',
  windStadt: 'M322 118 C 430 70, 620 70, 700 190',
  sonneSpeicher: 'M182 96 C 300 130, 420 150, 498 160',
  windSpeicher: 'M322 132 C 390 160, 450 175, 498 182',
  speicherStadt: 'M582 196 C 630 196, 660 206, 700 214',
  netzStadt: 'M935 152 C 925 180, 912 196, 902 206',
};
export const ENERGIE_FLUSS = { 1: [], 2: ['sonneStadt', 'windStadt', 'sonneSpeicher', 'windSpeicher'], 3: ['windStadt', 'speicherStadt', 'netzStadt'], 4: ['windStadt', 'speicherStadt', 'netzStadt'] };
export function energieGrafik(stufe) {
  const HIMMEL = { 1: ['#262d3b', '#3a4252'], 2: ['#a9dcf5', '#eef8fc'], 3: ['#e99a6c', '#ffe2b8'], 4: ['#101830', '#26375e'] };
  const dunkel = stufe === 1 || stufe === 4;
  const t = [];
  t.push(`<defs><linearGradient id="edHimmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HIMMEL[stufe][0]}"/><stop offset="1" stop-color="${HIMMEL[stufe][1]}"/></linearGradient></defs>`);
  t.push('<rect width="1000" height="300" fill="url(#edHimmel)"/>');
  if (stufe === 4) t.push([[60, 40], [240, 30], [420, 50], [600, 26], [820, 44], [960, 70], [520, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join(''));
  if (stufe === 2) t.push(`<g stroke="#e08f00" stroke-width="7" stroke-linecap="round">${strahlen(140, 82, 44, 60, RUNDUM)}</g><circle cx="140" cy="82" r="34" fill="#ffc93c" stroke="#e08f00" stroke-width="4"/>`);
  if (stufe === 3) t.push('<circle cx="150" cy="262" r="46" fill="#ffa94d" stroke="#e07b1a" stroke-width="4"/>');   // die Sonne geht unter
  if (stufe === 4) t.push(MOND(130, 46, 1.5));
  t.push(`<rect y="262" width="1000" height="38" fill="${dunkel ? '#3d4b44' : stufe === 3 ? '#7c8f62' : '#8fb07a'}"/>`);
  // Windrad
  const mast = stufe === 1 ? '#9aa3a8' : '#eef2f3', linie = dunkel ? '#c9d3d6' : '#183f48';
  const dreh = stufe === 1 ? '' : `<animateTransform attributeName="transform" type="rotate" from="0 300 124" to="360 300 124" dur="${stufe === 2 ? 2.2 : 6}s" repeatCount="indefinite"/>`;
  t.push(`<path d="M295 128h10l4 134h-18z" fill="${mast}" stroke="${linie}" stroke-width="3" stroke-linejoin="round"/>`);
  t.push(`<g fill="${mast}" stroke="${linie}" stroke-width="3">${[0, 120, 240].map((a) => `<path d="M300 124c-9-18-9-50 0-66c9 16 9 48 0 66z" transform="rotate(${a} 300 124)"/>`).join('')}${dreh}</g><circle cx="300" cy="124" r="8" fill="${linie}"/>`);
  // Stromnetz: Mast am Stadtrand, die Leitung kommt von außerhalb (ab dem Abend sichtbar, wie im 3D-Modell)
  if (stufe >= 3) t.push(`<g stroke="${linie}" stroke-width="5" fill="none" stroke-linecap="round"><path d="M955 120L940 262M955 120L970 262M944 222h22M948 182h14M932 146h46"/></g><path d="M932 146L1000 138M978 146L1000 152" stroke="${linie}" stroke-width="2.5"/>`);
  // Wege und Punkte
  const fluss = ENERGIE_FLUSS[stufe];
  for (const w of fluss) t.push(`<path id="edW_${w}" data-weg="${w}" d="${WEGE[w]}" fill="none" stroke="${dunkel ? '#ffe28a66' : '#c58a0088'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 14"/>`);
  // Stadt: drei Häuser und eine Laterne
  const wand = stufe === 1 ? '#4a525c' : dunkel ? '#5d6675' : '#ece5d6';
  const fenster = (i) => (stufe === 1 ? '#2f363d' : stufe === 2 ? '#a8d3e0' : stufe === 3 ? (i % 3 === 1 ? '#5d6c78' : '#ffd986') : '#ffd986');
  let fi = 0;
  const haus = (x, y, b, hoch, dach) => {
    let s = dach ? `<path d="M${x - 4} ${y}L${x + b / 2} ${y - 30}L${x + b + 4} ${y}z" fill="${stufe === 1 ? '#3b4048' : '#b96a50'}" stroke="#183f48" stroke-width="3" stroke-linejoin="round"/>` : '';
    s += `<rect x="${x}" y="${y}" width="${b}" height="${hoch}" fill="${wand}" stroke="#183f48" stroke-width="3"/>`;
    for (let r = y + 14; r + 18 < y + hoch - 4; r += 30) for (const c of [x + 10, x + b - 28]) s += `<rect x="${c}" y="${r}" width="18" height="18" rx="2" fill="${fenster(fi++)}" stroke="#183f48" stroke-width="2"/>`;
    return s;
  };
  t.push(haus(712, 160, 60, 102, true), haus(782, 122, 60, 140, false), haus(852, 176, 52, 86, true));
  const lampeAn = stufe >= 3;
  if (lampeAn) t.push('<polygon points="663,176 681,176 704,262 640,262" fill="#ffe28a" opacity="0.5"/><circle cx="672" cy="170" r="20" fill="#ffe28a" opacity="0.5"/>');
  t.push(`<rect x="669" y="170" width="6" height="92" fill="#3d434b"/><rect x="660" y="158" width="24" height="13" rx="3" fill="#2f353c"/><rect x="663" y="170" width="18" height="6" rx="2" fill="${lampeAn ? '#fff3b0' : '#6d6556'}"/>`);
  // Batterie: tagsüber lädt sie (Pfeil nach oben), abends gibt sie ab (Pfeil nach unten)
  if (stufe >= 2) {
    const pfeil = stufe === 2 ? 'M540 138l20 26h-12v26h-16v-26h-12z' : 'M540 192l20 -26h-12v-26h-16v26h-12z';
    t.push(`<rect x="500" y="110" width="82" height="122" rx="11" fill="#fff" stroke="#183f48" stroke-width="5"/><rect x="525" y="97" width="32" height="15" rx="3" fill="#183f48"/>
      <rect class="ladung s${stufe}" x="510" y="121" width="62" height="100" rx="5" fill="#5fd16b"/>
      <path d="${pfeil}" fill="#fff" stroke="#183f48" stroke-width="3.5" stroke-linejoin="round"/>`);
  }
  if (stufe === 1) t.push(`<circle cx="540" cy="150" r="72" fill="#fff" stroke="#c0392b" stroke-width="6"/><svg x="480" y="90" width="120" height="120" viewBox="0 0 100 100">${INNEN.blitzAus}</svg>`);
  // Punkte zuletzt (über allem); der Wind ist abends schwächer
  for (const w of fluss) {
    const dauer = w === 'windStadt' && stufe >= 3 ? 4 : 2.6;
    for (let j = 0; j < 4; j++) t.push(`<circle r="8.5" fill="#ffd23f" stroke="#7a5a00" stroke-width="2.5"><animateMotion dur="${dauer}s" repeatCount="indefinite" begin="${(-j * dauer / 4).toFixed(2)}s"><mpath href="#edW_${w}"/></animateMotion></circle>`);
  }
  return `<svg viewBox="0 0 1000 300" class="ed-energiebild s${stufe}" role="img" aria-label="Weg der Energie" focusable="false">${t.join('')}</svg>`;
}
const STUFEN_IKONEN = [['blitzAus'], ['sonne', 'windrad'], ['batterie'], ['haus']];

/* ---------- Bausteine der Szenen ---------- */
function tagNacht(nacht, setzen, senkrecht = false) {
  const k = (an, name, text) => h('button', { type: 'button', class: 'ed-tn', 'aria-pressed': String(nacht === an), onclick: () => setzen(an) }, ik(name), h('span', {}, text));
  return h('div', { class: `ed-tagnacht${senkrecht ? ' senkrecht' : ''}` }, k(false, 'sonne', 'Tag'), k(true, 'nacht', 'Nacht'));
}
function laternenKarte(ed, v, { beschluss = false, gedrueckt = false, onclick = null, gross = false } = {}) {
  const [b, titel] = ed.karten[v];
  return h(onclick ? 'button' : 'div', { type: onclick ? 'button' : null, class: `ed-karte${beschluss ? ' beschluss' : ''}${gross ? ' gross' : ''}`, 'aria-pressed': String(gedrueckt), title: onclick ? `Vorschau ${b}` : null, onclick },
    h('span', { class: 'ed-bild', html: laternenBild(v) }),
    h('span', { class: 'ed-titelzeile' }, h('span', { class: 'buchstabe' }, b), h('b', { class: 'ed-kartentitel' }, titel)),
    h('span', { class: 'ed-haken', 'aria-hidden': 'true' }, '✓'));
}

/**
 * Bedienfeld einer Technik-Szene im Entdeckermodus (außer dem Labor, das hat entdeckerLabor).
 * Nutzt nur die übergebenen Handlungen – dieselben Wege wie im Standard (Vorschau, Übernahme, Tag/Nacht, Energiezustand).
 */
export function entdeckerTeil({ s, ed, panel, Z, vorschau, nacht, energieStufe, tun, statusMarke }) {
  if (s.art === 'bild') panel.append(h('div', { class: 'ed-reihe' }, tagNacht(nacht, tun.nacht)));
  else if (s.art === 'wahl') {
    const b = s.bereich, v = vorschau[b];
    panel.append(h('div', { class: 'ed-wahl' },
      ...s.optionen.map((o) => laternenKarte(ed, o.v, { beschluss: Z.beschluesse[b] === o.v, gedrueckt: v ? v === o.v : Z.beschluesse[b] === o.v, onclick: () => tun.vorschau(b, o.v) })),
      tagNacht(nacht, tun.nacht, true)));
    panel.append(h('div', { class: 'knopfreihe' }, h('span', { class: 'luecke' }), statusMarke(b),
      h('button', { type: 'button', class: 'haupt', disabled: !v || (v === Z.variante(b) && Z.beschluesse[b] === v) || null, onclick: () => tun.uebernehmen(b, v), title: 'In die Stadt übernehmen (Enter)' }, 'In Stadt übernehmen')));
  } else if (s.art === 'schalter') {
    const b = s.bereich, v = vorschau[b] || Z.variante(b);
    panel.append(h('div', { class: 'ed-wahl ergebnis' }, laternenKarte(ed, v, { beschluss: Z.beschluesse[b] === v && !vorschau[b], gedrueckt: true, gross: true }), tagNacht(nacht, tun.nacht, true)));
  } else if (s.art === 'energie') {
    const i = energieStufe;
    panel.append(h('div', { class: 'ed-energie' },
      h('div', { class: 'ed-grafik', html: energieGrafik(i + 1) }),
      h('div', { class: 'ed-stufen' }, ...s.stufen.map((st, k) => h('button', {
        type: 'button', class: `ed-stufe s${k + 1}`, 'aria-pressed': String(k === i), 'aria-current': k === i ? 'step' : null, title: st.kurz, 'aria-label': st.kurz, onclick: () => tun.energie(k),
      }, h('span', { class: 'n' }, String(k + 1)), h('span', { class: 'ed-ikonen', html: STUFEN_IKONEN[k].map(ikon).join('') }))))));
  }
}

/** Zusätzliche Regie-Hinweise im Entdeckermodus (nur im Regie-Bereich, nie auf der Leinwand). */
export function entdeckerRegie({ s, ed, labor, uhr, neu }) {
  const out = [h('h3', {}, 'Entdeckermodus – für die Moderation'), h('ul', {}, ...(ed.regie || []).map((x) => h('li', {}, x)))];
  if (s.optionen) out.push(h('p', { class: 'stand' }, 'Vor- und Nachteile (mündlich):'), h('ul', {}, ...s.optionen.map((o) => h('li', {}, `${o.b} ${o.titel}: + ${o.pro} · − ${o.contra}`))));
  if (s.fussnote) out.push(h('p', { class: 'stand' }, `Hinweis (im Entdeckermodus nicht auf der Leinwand): ${s.fussnote}`));
  if (s.art === 'labor') {
    const sel = h('select', { 'aria-label': 'Wartezeit in Sekunden' }, ...Array.from({ length: labor.cfg.max - labor.cfg.min + 1 }, (_, i) => labor.cfg.min + i).map((n) => h('option', { value: n, selected: n === labor.sekunden || null }, String(n))));
    sel.addEventListener('change', () => { labor.setSekunden(sel.value, uhr()); neu(); });
    out.push(h('div', { class: 'reihe' }, 'Wartezeit im Zeitblock:', sel, 'Sekunden = Anzahl der Punkte (Standard 10)'));
  }
  return out;
}

/* ---------- Calliope-Labor im Entdeckermodus ----------
 * Dieselbe Klasse Labor wie im Standard (Regel, Zeitblock, Wolke, Zurücksetzen des Zählers) – nur andere Darstellung:
 * Erkennen → Entscheiden → Leuchten, Testknöpfe Sonne / Wolke / Nacht, keine Prozent- oder Schwellenwerte,
 * Wartezeit als Reihe großer Punkte (so viele wie Sekunden). Gleiche Schnittstelle wie laborAnsicht. */
const BAU_TEXT = { WENN: '＋ WENN', Bedingung: '＋ dunkel', DANN: '＋ DANN', SONST: '＋ SONST' };
export function entdeckerLabor(labor, { uhr = () => performance.now(), geaendert = () => {} } = {}) {
  const cfg = labor.cfg, jetzt = () => uhr();
  let neuerBlock = null, zeileDann = null, zeileSonst = null, lichtWar = null;
  const kopf = (n, name, titel, ...rest) => h('div', { class: 'labor-kopf' }, h('span', { class: 'n' }, String(n)), ik(name), h('h3', {}, titel), ...rest);

  // 1 · Erkennen: Calliope mini und was sein Sensor gerade „sieht“
  const cal = calliopeSvg();
  const sicht = h('div', { class: 'ed-sicht' });
  const sensorKarte = h('section', { class: 'labor-karte sensor' }, kopf(1, 'auge', 'Erkennen'), h('div', { class: 'calliope' }, cal.svg), sicht);
  // 2 · Entscheiden: das Programm
  const progKopf = h('div', { class: 'labor-kopf' });
  const prog = h('div', { class: 'prog' });
  const punkte = h('div', { class: 'ed-punkte' });
  const warten = h('div', { class: 'ed-warten' }, ik('sanduhr'), punkte);
  const progKarte = h('section', { class: 'labor-karte programm' }, progKopf, prog, warten);
  // 3 · Leuchten: die Straßenlaterne
  const lat = laterneSvg();
  const lichtIkon = h('span', { class: 'ed-ikon' }), lichtText = h('b', {});
  const laterneKarte = h('section', { class: 'labor-karte laterne' }, kopf(3, 'birneAn', 'Leuchten'), h('div', { class: 'laterne-bild' }, lat.svg), h('div', { class: 'licht-status ed-licht' }, lichtIkon, lichtText));
  const szene = h('div', { class: 'labor-buehne ed-labor' }, sensorKarte, progKarte, laterneKarte);

  // Testknöpfe (erst frei, wenn das Programm fertig ist)
  const knopf = (name, text, fn) => h('button', { type: 'button', class: 'labor-knopf ed-test', onclick: () => { fn(jetzt()); aktualisieren(jetzt()); } }, h('span', { class: 'zeichen', html: ikon(name) }), h('span', {}, text));
  const kSonne = knopf('sonne', 'Sonne', (t) => labor.sonne(t));
  const kWolke = knopf('wolke', 'Wolke', (t) => labor.wolke(t));        // kurze Wolke: zwei Sekunden dunkel
  const kNacht = knopf('nacht', 'Nacht', (t) => labor.dunkelheit(t));   // anhaltende Dunkelheit
  const kZurueck = h('button', { type: 'button', class: 'labor-knopf leise ed-zurueck', title: 'Test zurücksetzen', 'aria-label': 'Test zurücksetzen', onclick: () => { labor.testZurueck(jetzt()); aktualisieren(jetzt()); } }, h('span', { class: 'zeichen' }, '↺'));
  const gesperrt = h('div', { class: 'labor-gesperrt' }, 'Zuerst bauen wir das Programm.');
  const steuerung = h('div', { class: 'labor-steuerung ed-steuerung' }, kSonne, kWolke, kNacht, kZurueck, gesperrt);
  const testKnoepfe = [kSonne, kWolke, kNacht, kZurueck];

  const block = (cls, ...inhalt) => h('div', { class: `blk ${cls}` }, ...inhalt);
  function programmZeichnen() {
    const st = labor.zustand(jetzt()), B = st.modus === 'B';
    const steuer = [];
    if (!st.fertig) steuer.push(h('button', { type: 'button', class: 'haupt bau', onclick: () => { labor.blockErgaenzen(jetzt()); neuerBlock = labor.stufe; zeichnen(); } }, BAU_TEXT[labor.naechster]));
    else if (!st.verbessert) steuer.push(h('button', { type: 'button', class: 'haupt bau', onclick: () => { labor.verbessern(jetzt()); neuerBlock = 'zeit'; zeichnen(); } }, '＋ Zeitblock'));
    else steuer.push(h('span', { class: 'gruppe versuch' }, ...['A', 'B'].map((m) => h('button', { type: 'button', 'aria-pressed': String(st.modus === m), onclick: () => { labor.setModus(m, jetzt()); neuerBlock = null; zeichnen(); } }, `Versuch ${m}`))));
    progKopf.replaceChildren(h('span', { class: 'n' }, '2'), ik('weiche'), h('h3', {}, 'Entscheiden'), h('span', { class: 'luecke' }), ...steuer);
    const neu = (k) => (neuerBlock === k ? ' neu' : '');
    const bedingung = st.stufe >= 2
      ? h('span', { class: `slot voll ed-slot${B ? ' zeit' : ''}${neu(B ? 'zeit' : 2)}` }, ik('nacht'), B ? 'länger dunkel' : 'dunkel', B ? ik('sanduhr') : null)
      : h('span', { class: 'slot leer' }, '');
    zeileDann = st.stufe >= 3 ? h('div', { class: `zeile${neu(3)}` }, h('span', { class: 'lbl' }, 'DANN'), block('aktion', ik('birneAn'), 'Licht an')) : null;
    zeileSonst = st.stufe >= 4 ? h('div', { class: `zeile sonst${neu(4)}` }, h('span', { class: 'lbl' }, 'SONST'), block('aktion', ik('birneAus'), 'Licht aus')) : null;
    const wenn = st.stufe >= 1 ? block(`wenn${neu(1)}`, h('div', { class: 'kopf' }, h('span', { class: 'lbl' }, 'WENN'), bedingung), zeileDann, zeileSonst) : null;
    prog.replaceChildren(block('schleife', h('div', { class: 'kopf' }, '↻ IMMER WIEDER'), h('div', { class: 'innen' }, wenn)));
    // Wartezeit: ein großer Punkt je Sekunde (Anzahl folgt der Einstellung im Regie-Bereich)
    punkte.replaceChildren(...Array.from({ length: st.sekunden }, (_, i) => h('i', {}, String(i + 1))));
    punkte.style.setProperty('--n', String(Math.min(10, st.sekunden)));
    warten.hidden = !(B && st.fertig);
    for (const el of testKnoepfe) el.disabled = !st.fertig;
    gesperrt.hidden = st.fertig;
    steuerung.classList.toggle('aus', !st.fertig);
  }
  function zeichnen() { programmZeichnen(); aktualisieren(jetzt()); geaendert(); }

  function aktualisieren(t) {
    const st = labor.tick(t);
    // Calliope-LEDs und Laterne zeigen immer denselben Zustand
    for (const led of cal.leds) led.classList.toggle('an', st.licht);
    laterneKarte.classList.toggle('an', st.licht); sensorKarte.classList.toggle('an', st.licht);
    if (lichtWar !== st.licht) { lichtWar = st.licht; lichtIkon.innerHTML = ikon(st.licht ? 'birneAn' : 'birneAus'); lichtText.textContent = st.licht ? 'Licht AN' : 'Licht AUS'; }
    // Umgebung wie im Standard (bei der Wolke ein trüber Tag)
    const umgebung = st.abgedeckt ? (labor.vorAbdecken ?? cfg.sonne) : st.wolke ? (labor.wolkeHell ?? cfg.sonne) : st.helligkeit, x = umgebung / 100;
    lat.himmel.setAttribute('fill', st.wolke ? '#8d9db0' : mischen('#132039', '#a8d8f2', x));
    lat.sonne.style.opacity = String(st.wolke ? 0.35 : Math.max(0, (x - 0.2) / 0.8));
    lat.mond.style.opacity = lat.sterne.style.opacity = String(!st.wolke && umgebung < cfg.schwelle ? 1 : 0);
    lat.wolke.style.opacity = st.wolke ? '1' : '0';
    // Was der Sensor „sieht“
    const art = st.wolke ? 'wolke' : st.dunkel ? 'nacht' : 'sonne';
    if (sicht.dataset.art !== art) { sicht.dataset.art = art; sicht.replaceChildren(ik(art, 'ed-ikon gross'), h('b', {}, st.dunkel ? 'dunkel' : 'hell')); }
    // Punkte: so viele gefüllt, wie volle Sekunden ununterbrochen dunkel; bei Helligkeit zurück auf null
    const voll = st.licht && st.modus === 'B' ? st.sekunden : Math.min(st.sekunden, Math.floor(st.dauerMs / 1000));
    [...punkte.children].forEach((p, i) => p.classList.toggle('an', i < voll));
    punkte.classList.toggle('voll', st.fertig && st.modus === 'B' && st.fortschritt >= 1);
    kWolke.classList.toggle('laeuft', st.wolke);
    if (zeileDann) zeileDann.classList.toggle('aktiv', st.fertig && st.licht);
    if (zeileSonst) zeileSonst.classList.toggle('aktiv', st.fertig && !st.licht);
    return st;
  }

  programmZeichnen();
  aktualisieren(jetzt());
  return {
    szene, steuerung, aktualisieren,
    // Regie-Tasten (Enter, A, B) laufen über dieselben Wege wie die Knöpfe – wie in laborAnsicht
    blockErgaenzen: () => { if (labor.blockErgaenzen(jetzt())) { neuerBlock = labor.stufe; zeichnen(); return true; } return false; },
    modus: (m) => { const war = labor.verbessert; labor.setModus(m, jetzt()); neuerBlock = !war && labor.verbessert ? 'zeit' : null; zeichnen(); },
  };
}
