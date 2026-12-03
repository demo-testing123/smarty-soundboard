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

// Calliope-Labor im Entdeckermodus: Dauer der Wolke (Verdunkelung), einstellbar in der Regie, Voreinstellung 5 s – damit die
// Kinder mitzählen können. Der Standardmodus behält seine 2 s (labor.cfg.wolkeMs bleibt unverändert, siehe wolkeEntdecker).
export const WOLKE_WAHL = [2, 5, 10];
let wolkeSek = 5;
export const entdeckerWolke = () => wolkeSek;
export function setzeEntdeckerWolke(s) { if (WOLKE_WAHL.includes(Number(s))) wolkeSek = Number(s); return wolkeSek; }
// Dieselbe Labor-Logik (labor.wolke: startet hell, Zähler, pünktliches Ende), nur für diesen einen Aufruf mit der
// Entdecker-Dauer. wolke() liest die Dauer nur beim Start; danach gilt sofort wieder der Wert des Standards.
function wolkeEntdecker(labor, t) {
  const vorher = labor.cfg.wolkeMs;
  labor.cfg.wolkeMs = wolkeSek * 1000;
  try { labor.wolke(t); } finally { labor.cfg.wolkeMs = vorher; }
}
export const WARTEN_SCHNELL = [5, 10, 15, 20];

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
  solar: `<g stroke="#e08f00" stroke-width="4" stroke-linecap="round">${strahlen(76, 22, 13, 19, RUNDUM)}</g><circle cx="76" cy="22" r="9" fill="#ffc93c" stroke="#e08f00" stroke-width="2.5"/><polygon points="24,44 88,44 76,82 12,82" fill="#2a58a3" stroke="#183f48" stroke-width="4" stroke-linejoin="round"/><path d="M45 44L35 82M66 44L56 82M18 63h64" stroke="#cfd6da" stroke-width="3"/><path d="M44 82v12M28 94h32" stroke="#183f48" stroke-width="5" stroke-linecap="round"/>`,
  mast: `<path d="M50 6L30 94M50 6L70 94M36 72h28M40 50h20M44 30h12M24 18h52" fill="none" stroke="#183f48" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="24" r="4" fill="#183f48"/><circle cx="76" cy="24" r="4" fill="#183f48"/>`,
  haus: `<path d="M20 46V90H80V46L50 20z" fill="#f1ede4" stroke="#183f48" stroke-width="5" stroke-linejoin="round"/><path d="M12 50L50 16L88 50" fill="none" stroke="#183f48" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><rect x="29" y="53" width="16" height="15" rx="2" fill="#ffd24a" stroke="#183f48" stroke-width="3"/><rect x="55" y="53" width="16" height="15" rx="2" fill="#ffd24a" stroke="#183f48" stroke-width="3"/><rect x="42" y="73" width="16" height="17" fill="#8a6446" stroke="#183f48" stroke-width="3"/>`,
};
export const ikon = (name) => `<svg viewBox="0 0 100 100" class="ikon ikon-${name}" aria-hidden="true" focusable="false">${INNEN[name]}</svg>`;
const ik = (name, cls = 'ed-ikon') => h('span', { class: cls, 'data-ikon': name, html: ikon(name) });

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

/* ---------- Energiecheck als große Energiegrafik (rechts neben der 3D-Stadt) ----------
 * Quellen (Sonne, Windrad, Stromnetz) → Batterie → Häuser und Laterne; gelbe Punkte zeigen den Weg der Energie.
 * Dieselben vier Zustände wie das 3D-Modell. Zusätzlich (Freigabe): Die Batterie nimmt tagsüber sichtbar Energie auf (2)
 * und gibt sie abends wieder ab (3, 4). Sie erzeugt keinen Strom – es fließt nur hinein, was vorher kam. Keine Zahlen.
 * Format 1000 × 750 (passt in die rechte Bühnenhälfte). Alles groß, damit es auch aus den hinteren Reihen erkennbar ist. */
const WEGE = {
  sonneStadt: 'M236 96 C 470 0, 760 70, 846 392',
  windStadt: 'M226 418 C 330 170, 690 160, 772 452',
  sonneSpeicher: 'M222 200 C 330 260, 400 360, 468 400',
  windSpeicher: 'M226 440 C 320 500, 400 520, 468 516',
  speicherStadt: 'M622 470 C 690 436, 722 470, 746 522',
  netzStadt: 'M916 176 C 880 230, 875 330, 868 394',
};
export const ENERGIE_FLUSS = { 1: [], 2: ['sonneStadt', 'windStadt', 'sonneSpeicher', 'windSpeicher'], 3: ['windStadt', 'speicherStadt', 'netzStadt'], 4: ['windStadt', 'speicherStadt', 'netzStadt'] };
export function energieGrafik(stufe) {
  const HIMMEL = { 1: ['#262d3b', '#3a4252'], 2: ['#a9dcf5', '#eef8fc'], 3: ['#e99a6c', '#ffe2b8'], 4: ['#101830', '#26375e'] };
  const dunkel = stufe === 1 || stufe === 4;
  const t = [];
  t.push(`<defs><linearGradient id="edHimmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${HIMMEL[stufe][0]}"/><stop offset="1" stop-color="${HIMMEL[stufe][1]}"/></linearGradient></defs>`);
  t.push('<rect width="1000" height="750" fill="url(#edHimmel)"/>');
  if (stufe === 4) t.push([[60, 250], [300, 60], [470, 120], [620, 40], [760, 150], [880, 60], [980, 230], [560, 210]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join(''));
  if (stufe === 2) t.push(`<g stroke="#e08f00" stroke-width="12" stroke-linecap="round">${strahlen(160, 150, 84, 120, RUNDUM)}</g><circle cx="160" cy="150" r="66" fill="#ffc93c" stroke="#e08f00" stroke-width="6"/>`);
  if (stufe === 3) t.push('<circle cx="160" cy="640" r="92" fill="#ffa94d" stroke="#e07b1a" stroke-width="6"/>');   // die Sonne geht unter
  if (stufe === 4) t.push(MOND(150, 60, 2.4));
  t.push(`<rect y="640" width="1000" height="110" fill="${dunkel ? '#3d4b44' : stufe === 3 ? '#7c8f62' : '#8fb07a'}"/>`);
  const linie = dunkel ? '#c9d3d6' : '#183f48';
  // Stromnetz: Mast am Stadtrand hinter den Häusern, die Leitung kommt von außerhalb (ab dem Abend, wie im 3D-Modell)
  if (stufe >= 3) t.push(`<g stroke="${linie}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M950 110L924 430M950 110L976 430M932 360h36M937 300h26M942 240h16M916 170h68"/></g><path d="M916 172L1000 160M984 172L1000 180" stroke="${linie}" stroke-width="4"/>`);
  // Windrad unter der Sonne (links), damit die Wege zur Batterie und zu den Häusern frei laufen
  const mast = stufe === 1 ? '#9aa3a8' : '#eef2f3';
  const dreh = stufe === 1 ? '' : `<animateTransform attributeName="transform" type="rotate" from="0 215 430" to="360 215 430" dur="${stufe === 2 ? 2.4 : 6}s" repeatCount="indefinite"/>`;
  t.push(`<path d="M203 436h24l14 204h-52z" fill="${mast}" stroke="${linie}" stroke-width="5" stroke-linejoin="round"/>`);
  t.push(`<g fill="${mast}" stroke="${linie}" stroke-width="5">${[0, 120, 240].map((a) => `<path d="M215 430c-18-36-18-104 0-132c18 28 18 96 0 132z" transform="rotate(${a} 215 430)"/>`).join('')}${dreh}</g><circle cx="215" cy="430" r="14" fill="${linie}"/>`);
  // Wege der Energie
  const fluss = ENERGIE_FLUSS[stufe];
  for (const w of fluss) t.push(`<path id="edW_${w}" data-weg="${w}" d="${WEGE[w]}" fill="none" stroke="${dunkel ? '#ffe28a70' : '#c58a0090'}" stroke-width="10" stroke-linecap="round" stroke-dasharray="1 22"/>`);
  // Stadt: drei große Häuser und eine Laterne
  const wand = stufe === 1 ? '#4a525c' : dunkel ? '#5d6675' : '#ece5d6';
  const fenster = (i) => (stufe === 1 ? '#2f363d' : stufe === 2 ? '#a8d3e0' : stufe === 3 ? (i % 3 === 1 ? '#5d6c78' : '#ffd986') : '#ffd986');
  let fi = 0;
  const haus = (x, y, b, hoch, dach) => {
    let s = dach ? `<path d="M${x - 6} ${y}L${x + b / 2} ${y - 34}L${x + b + 6} ${y}z" fill="${stufe === 1 ? '#3b4048' : '#b96a50'}" stroke="#183f48" stroke-width="4" stroke-linejoin="round"/>` : '';
    s += `<rect x="${x}" y="${y}" width="${b}" height="${hoch}" fill="${wand}" stroke="#183f48" stroke-width="4"/>`;
    for (let r = y + 22; r + 26 < y + hoch - 14; r += 46) for (const c of [x + 12, x + b - 38]) s += `<rect x="${c}" y="${r}" width="26" height="26" rx="3" fill="${fenster(fi++)}" stroke="#183f48" stroke-width="3"/>`;
    return s;
  };
  t.push(haus(744, 472, 74, 168, true), haus(828, 396, 84, 244, false), haus(922, 502, 68, 138, true));
  const lampeAn = stufe >= 3;
  if (lampeAn) t.push('<polygon points="678,506 702,506 734,640 646,640" fill="#ffe28a" opacity="0.5"/><circle cx="690" cy="498" r="30" fill="#ffe28a" opacity="0.5"/>');
  t.push(`<rect x="686" y="500" width="9" height="140" fill="#3d434b"/><rect x="673" y="486" width="34" height="16" rx="4" fill="#2f353c"/><rect x="677" y="500" width="26" height="8" rx="3" fill="${lampeAn ? '#fff3b0' : '#6d6556'}"/>`);
  // Batterie: tagsüber lädt sie (Pfeil nach oben), abends gibt sie ab (Pfeil nach unten)
  if (stufe >= 2) {
    const pfeil = stufe === 2 ? 'M545 384l48 60h-27v62h-42v-62h-27z' : 'M545 508l48 -60h-27v-62h-42v62h-27z';
    t.push(`<rect x="470" y="300" width="150" height="290" rx="22" fill="#fff" stroke="#183f48" stroke-width="8"/><rect x="515" y="276" width="60" height="28" rx="6" fill="#183f48"/>
      <rect class="ladung s${stufe}" x="486" y="318" width="118" height="254" rx="10" fill="#5fd16b"/>
      <path data-pfeil="${stufe === 2 ? 'hoch' : 'runter'}" d="${pfeil}" fill="#fff" stroke="#183f48" stroke-width="6" stroke-linejoin="round"/>`);
  }
  if (stufe === 1) t.push(`<circle cx="545" cy="400" r="128" fill="#fff" stroke="#c0392b" stroke-width="9"/><svg x="445" y="300" width="200" height="200" viewBox="0 0 100 100">${INNEN.blitzAus}</svg>`);
  // Punkte zuletzt (über allem); der Wind ist abends schwächer
  for (const w of fluss) {
    const dauer = w === 'windStadt' && stufe >= 3 ? 4 : 2.6;
    for (let j = 0; j < 4; j++) t.push(`<circle r="13" fill="#ffd23f" stroke="#7a5a00" stroke-width="3.5"><animateMotion dur="${dauer}s" repeatCount="indefinite" begin="${(-j * dauer / 4).toFixed(2)}s"><mpath href="#edW_${w}"/></animateMotion></circle>`);
  }
  return `<svg viewBox="0 0 1000 750" class="ed-energiebild s${stufe}" role="img" aria-label="Weg der Energie" focusable="false">${t.join('')}</svg>`;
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
export function entdeckerTeil(ctx) {
  // Technik-Pilot (abgenommen, unverändert): eigene Darstellung. Alle übrigen Missionen: gemeinsamer Baukasten (Phase 3).
  if (ctx.ed.karten || ctx.ed.tagNacht || ctx.s.art === 'energie') return technikTeil(ctx);
  return missionTeil(ctx);
}
function technikTeil({ s, ed, panel, seite, Z, vorschau, nacht, energieStufe, tun, statusMarke }) {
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
    // Große Energiegrafik rechts neben der 3D-Stadt (Seitenbereich), die vier Zustände als Reihe darunter
    const i = energieStufe;
    seite.append(h('div', { class: 'ed-grafik', html: energieGrafik(i + 1) }));
    panel.append(h('div', { class: 'ed-stufen' }, ...s.stufen.map((st, k) => h('button', {
      type: 'button', class: `ed-stufe s${k + 1}`, 'aria-pressed': String(k === i), 'aria-current': k === i ? 'step' : null, title: st.kurz, 'aria-label': st.kurz, onclick: () => tun.energie(k),
    }, h('span', { class: 'n' }, String(k + 1)), h('span', { class: 'ed-ikonen', html: STUFEN_IKONEN[k].map(ikon).join('') })))));
  }
}

/** Zusätzliche Regie-Hinweise im Entdeckermodus (nur im Regie-Bereich, nie auf der Leinwand). */
export function entdeckerRegie({ s, ed, labor, uhr, neu }) {
  const out = [];
  if (s.art === 'labor') {
    // Zeiten zuerst und mit einem Klick erreichbar: Dauer der Wolke und Wartezeit der Laterne – unabhängig voneinander
    const wahl = (n, aktiv, fn, text) => h('button', { type: 'button', 'aria-pressed': String(aktiv), class: aktiv ? 'aktiv' : null, onclick: fn }, text);
    const sel = h('select', { 'aria-label': 'Wartezeit in Sekunden' }, ...Array.from({ length: labor.cfg.max - labor.cfg.min + 1 }, (_, i) => labor.cfg.min + i).map((n) => h('option', { value: n, selected: n === labor.sekunden || null }, String(n))));
    sel.addEventListener('change', () => { labor.setSekunden(sel.value, uhr()); neu(); });
    out.push(h('h3', {}, 'Calliope-Labor: Zeiten'),
      h('div', { class: 'reihe wahlreihe' }, h('b', {}, 'Wolke dunkel:'), ...WOLKE_WAHL.map((n) => wahl(n, n === wolkeSek, () => { setzeEntdeckerWolke(n); neu(); }, `${n} s`))),
      h('div', { class: 'reihe wahlreihe' }, h('b', {}, 'Wartezeit der Laterne:'), ...WARTEN_SCHNELL.map((n) => wahl(n, n === labor.sekunden, () => { labor.setSekunden(n, uhr()); neu(); }, `${n} s`)), 'oder', sel, 's'),
      h('p', { class: 'stand' }, `Wolke ${wolkeSek} s, Wartezeit ${labor.sekunden} s = ${labor.sekunden} Punkte. Eine Wolke, die kürzer ist als die Wartezeit, lässt das Licht im Versuch B aus.`));
  }
  const phase3 = !(ed.karten || ed.tagNacht || s.art === 'energie' || s.art === 'labor');   // Technik-Regie bleibt wie abgenommen
  if (phase3 && (ed.balken || s.art === 'wege')) {
    // Flächen und Meter zunächst aus – bei Bedarf hier einblenden (gilt für alle Entdecker-Szenen mit Balken)
    out.push(h('h3', {}, 'Zahlen auf der Leinwand'), h('div', { class: 'reihe wahlreihe' },
      ...[[false, 'Aus'], [true, 'Ein']].map(([an, text]) => h('button', { type: 'button', 'aria-pressed': String(zahlenZeigen === an), class: zahlenZeigen === an ? 'aktiv' : null, onclick: () => { setzeEntdeckerZahlen(an); neu(); } }, text)),
      h('span', { class: 'stand' }, s.art === 'wege' || s.wege ? 'Meter der Wege (aus den gemessenen Wegen im Modell)' : 'bebaute Fläche in Feldern (aus dem Modell)')));
  }
  out.push(h('h3', {}, 'Entdeckermodus – für die Moderation'), h('ul', {}, ...(ed.regie || []).map((x) => h('li', {}, x))));
  if (phase3 && s.text) out.push(h('p', { class: 'stand' }, `Unterzeile im Standard: ${s.text}`));
  if (phase3 && s.punkte) out.push(h('p', { class: 'stand' }, `${s.seiteTitel || 'Stichpunkte'} (im Standard auf der Leinwand):`), h('ul', {}, ...s.punkte.map((x) => h('li', {}, x))));
  if (phase3 && s.material) out.push(h('p', { class: 'stand' }, 'Material und Klima (mündlich):'), h('ul', {}, ...s.material.map(([t, x]) => h('li', {}, `${t}: ${x}`))));
  if (s.optionen) out.push(h('p', { class: 'stand' }, 'Vor- und Nachteile (mündlich):'), h('ul', {}, ...s.optionen.map((o) => h('li', {}, `${o.b} ${o.titel}: + ${o.pro} · − ${o.contra}`))));
  if (phase3 && s.auswahl) out.push(h('p', { class: 'stand' }, `${s.auswahl.frage} (mündlich):`), h('ul', {}, ...s.auswahl.optionen.map((o) => h('li', {}, `${o.b} ${o.titel}: ${o.text}`))));
  if (phase3 && s.fragen) out.push(h('p', { class: 'stand' }, 'Zusatzfragen (Knopf „?“ blendet sie einzeln ein):'), h('ul', {}, ...s.fragen.map((x) => h('li', {}, x))));
  if (s.fussnote) out.push(h('p', { class: 'stand' }, `Hinweis (im Entdeckermodus nicht auf der Leinwand): ${s.fussnote}`));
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
  const kWolke = knopf('wolke', 'Wolke', (t) => wolkeEntdecker(labor, t));   // Wolke: so lange dunkel wie in der Regie eingestellt (Std. 5 s)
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

/* =====================================================================================================================
 * Phase 3 (Freigabe vom 03.12.2026): gemeinsamer Baukasten für Natur, Mobilität, Wohnen, Kurze Wege und Bildung.
 * Vorlage ist der Technik-Pilot: eine Frage je Szene, große Bilder und Symbole, gleichwertige Bildkarten, Texte in der Regie.
 * Nur Darstellung – Abstimmung, Übernahme, Wege, Flächen, Regen-Animation und Export kommen unverändert aus main.js.
 * ===================================================================================================================== */

// Zahlen (bebaute Fläche, Meter): im Entdeckermodus zunächst aus, in der Regie einblendbar. Balken immer aus Modelldaten.
let zahlenZeigen = false;
export const entdeckerZahlen = () => zahlenZeigen;
export function setzeEntdeckerZahlen(an) { zahlenZeigen = !!an; return zahlenZeigen; }

// Weitere Symbole (gleiche Formensprache: flach, dunkle Kontur #183f48, viewBox 0 0 100 100)
const K = 'stroke="#183f48" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const BAUM = (x, y, s = 1) => `<rect x="${x - 4 * s}" y="${y}" width="${8 * s}" height="${22 * s}" fill="#8a6446" ${K}/><circle cx="${x}" cy="${y - 6 * s}" r="${18 * s}" fill="#5aa95a" ${K}/>`;
const FIGUR = (x, y, s, farbe) => `<circle cx="${x}" cy="${y}" r="${7 * s}" fill="#f2c9a0" ${K}/><path d="M${x - 10 * s} ${y + 34 * s}v-14a${10 * s} ${10 * s} 0 0 1 ${20 * s} 0v14z" fill="${farbe}" ${K}/>`;
Object.assign(INNEN, {
  stein: `<rect x="6" y="26" width="42" height="24" rx="3" fill="#a3aab0" ${K}/><rect x="52" y="26" width="42" height="24" rx="3" fill="#8e969c" ${K}/><rect x="28" y="54" width="42" height="24" rx="3" fill="#a3aab0" ${K}/><rect x="6" y="54" width="18" height="24" rx="3" fill="#8e969c" ${K}/><rect x="74" y="54" width="20" height="24" rx="3" fill="#8e969c" ${K}/>`,
  hitze: `<g stroke="#e08f00" stroke-width="5" stroke-linecap="round">${strahlen(50, 34, 20, 30, [-150, -110, -70, -30, 10, 170])}</g><circle cx="50" cy="34" r="15" fill="#ffc93c" stroke="#e08f00" stroke-width="3"/><path d="M14 72q9-9 18 0t18 0t18 0t18 0M14 88q9-9 18 0t18 0t18 0t18 0" fill="none" stroke="#e05a1a" stroke-width="5" stroke-linecap="round"/>`,
  keinBaum: `<g opacity=".55">${BAUM(50, 52)}</g><line x1="16" y1="88" x2="84" y2="14" stroke="#fff" stroke-width="13" stroke-linecap="round"/><line x1="16" y1="88" x2="84" y2="14" stroke="#c0392b" stroke-width="8" stroke-linecap="round"/>`,
  baum: BAUM(50, 52, 1.25).replace('height="27.5"', 'height="30"'),
  rutsche: `<path d="M22 90V30M42 90V30M22 46h20M22 62h20M22 78h20" ${K} fill="none"/><path d="M42 30l40 52h10" fill="none" stroke="#e2846b" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 30l40 52" fill="none" stroke="#183f48" stroke-width="2"/><rect x="16" y="22" width="32" height="10" rx="3" fill="#ffc15e" ${K}/>`,
  klettern: `<path d="M14 90L50 14L86 90" fill="none" ${K} stroke-width="5"/><path d="M28 62h44M37 42h26M21 78h58" fill="none" stroke="#e2846b" stroke-width="6" stroke-linecap="round"/>`,
  insekt: `<ellipse cx="32" cy="40" rx="20" ry="16" fill="#ffc15e" ${K}/><ellipse cx="68" cy="40" rx="20" ry="16" fill="#ffc15e" ${K}/><ellipse cx="34" cy="68" rx="14" ry="12" fill="#e2846b" ${K}/><ellipse cx="66" cy="68" rx="14" ry="12" fill="#e2846b" ${K}/><rect x="45" y="24" width="10" height="58" rx="5" fill="#183f48"/><path d="M47 24l-8-12M53 24l8-12" stroke="#183f48" stroke-width="3" stroke-linecap="round"/>`,
  mulde: `<path d="M4 40h18c8 0 10 30 28 30s20-30 28-30h18" fill="none" ${K} stroke-width="5"/><path d="M27 52c6 14 12 18 23 18s17-4 23-18z" fill="#4aa3df"/><path d="M4 40h18c8 0 10 30 28 30s20-30 28-30h18v50H4z" fill="#8a6446" opacity=".35"/>`,
  zisterne: `<rect x="18" y="26" width="64" height="64" rx="12" fill="#e9eef0" ${K}/><rect x="22" y="56" width="56" height="30" rx="8" fill="#4aa3df"/><path d="M50 4v22" ${K} stroke-width="7"/><path d="M40 12l10-8l10 8" fill="none" ${K}/>`,
  spielen: `<circle cx="50" cy="50" r="36" fill="#fff" ${K}/><path d="M50 14v72M14 50h72" stroke="#e2846b" stroke-width="7"/><path d="M24 24c14 14 14 38 0 52M76 24c-14 14-14 38 0 52" fill="none" stroke="#1f8a8a" stroke-width="6"/>`,
  schatten: `<ellipse cx="54" cy="86" rx="38" ry="8" fill="#183f48" opacity=".35"/>${BAUM(50, 52, 1.2)}`,
  regen: `<g fill="#fff" ${K}><path d="M24 50a14 14 0 0 1 4-27a19 19 0 0 1 36-4a14 14 0 1 1 8 31z"/></g><g stroke="#2f7fd0" stroke-width="5" stroke-linecap="round"><path d="M30 62l-6 14M50 62l-6 14M70 62l-6 14M40 80l-4 10M60 80l-4 10"/></g>`,
  auto: `<path d="M10 66v-12l10-4l10-14h36l12 14l12 4v12z" fill="#e2846b" ${K}/><path d="M34 40h12v12H26zM52 40h12l8 12H52z" fill="#cfe8f6" ${K} stroke-width="3"/><circle cx="28" cy="68" r="10" fill="#2f353c" ${K}/><circle cx="72" cy="68" r="10" fill="#2f353c" ${K}/>`,
  kind: FIGUR(50, 24, 1.6, '#1f8a8a').replace('M34 78.4', 'M34 78.4'),
  spielstrasse: `<rect x="6" y="56" width="88" height="34" rx="4" fill="#9aa1a6" ${K}/><path d="M14 73h14M40 73h14M66 73h14" stroke="#fff" stroke-width="4"/><circle cx="62" cy="34" r="18" fill="#fff" ${K}/><path d="M62 16v36M44 34h36" stroke="#e2846b" stroke-width="5"/>`,
  parkhaus: `<rect x="14" y="14" width="72" height="76" rx="6" fill="#e9eef0" ${K}/><rect x="28" y="24" width="44" height="40" rx="6" fill="#2a58a3" ${K}/><path d="M42 56V32h10a8 8 0 0 1 0 16H42" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 74h72" ${K}/>`,
  bus: `<rect x="8" y="22" width="84" height="50" rx="10" fill="#ffc15e" ${K}/><path d="M16 32h16v16H16zM38 32h16v16H38zM60 32h16v16H60z" fill="#cfe8f6" ${K} stroke-width="3"/><rect x="80" y="32" width="8" height="28" fill="#cfe8f6" ${K} stroke-width="3"/><circle cx="28" cy="74" r="9" fill="#2f353c" ${K}/><circle cx="72" cy="74" r="9" fill="#2f353c" ${K}/>`,
  ampel: `<rect x="32" y="6" width="36" height="74" rx="10" fill="#2f353c" ${K}/><circle cx="50" cy="22" r="9" fill="#e2474a"/><circle cx="50" cy="43" r="9" fill="#5d4a20"/><circle cx="50" cy="64" r="9" fill="#2c5f3a"/><path d="M50 80v14" ${K} stroke-width="6"/>`,
  schwebebahn: `<rect x="4" y="12" width="92" height="12" rx="3" fill="#7d8790" ${K}/><path d="M30 24v12M70 24v12" ${K}/><rect x="16" y="36" width="68" height="34" rx="12" fill="#1f8a8a" ${K}/><path d="M26 46h14v12H26zM46 46h14v12H46zM66 46h10v12H66z" fill="#cfe8f6" ${K} stroke-width="3"/><path d="M14 92V24M86 92V24" ${K}/>`,
  flugtaxi: `<path d="M14 26h28M58 26h28" stroke="#183f48" stroke-width="5" stroke-linecap="round"/><path d="M28 26v12M72 26v12" ${K}/><path d="M20 52q0-14 16-14h28q16 0 16 14v6q0 12-16 12H36q-16 0-16-12z" fill="#e3a630" ${K}/><path d="M34 46h32v12H34z" fill="#cfe8f6" ${K} stroke-width="3"/><path d="M38 70l-6 16M62 70l6 16M24 86h52" ${K}/>`,
  familie: `${FIGUR(26, 26, 1.25, '#e2846b')}${FIGUR(74, 26, 1.25, '#1f8a8a')}${FIGUR(50, 50, .9, '#e3a630')}`,
  garten: `<path d="M8 66h84M8 90h84" ${K}/><path d="M14 56v38M30 56v38M46 56v38M62 56v38M78 56v38" ${K}/>${BAUM(66, 34, .8)}<circle cx="24" cy="40" r="8" fill="#e2846b" ${K}/><path d="M24 48v10" ${K}/>`,
  hof: `<rect x="8" y="8" width="84" height="84" rx="6" fill="#ece5d6" ${K}/><rect x="24" y="24" width="52" height="52" rx="4" fill="#94b964" ${K}/><path d="M8 24h16M76 24h16M8 76h16M76 76h16" ${K}/>${BAUM(50, 50, .6)}`,
  park: `${BAUM(28, 46, .85)}${BAUM(72, 40, 1)}<path d="M4 92q30-22 46-6t46-6" fill="none" stroke="#c8a66a" stroke-width="7" stroke-linecap="round"/>`,
  hausHolz: `<rect x="20" y="52" width="60" height="40" fill="#ece5d6" ${K}/><rect x="20" y="34" width="60" height="18" fill="#c8915a" ${K}/><rect x="20" y="16" width="60" height="18" fill="#d9a46b" ${K}/><path d="M14 18L50 2L86 18" fill="none" ${K} stroke-width="5"/><path d="M30 60h12v12H30zM58 60h12v12H58z" fill="#cfe8f6" ${K} stroke-width="3"/>`,
  einkaufswagen: `<path d="M6 16h14l12 46h48l10-34H26" fill="none" ${K} stroke-width="6"/><path d="M32 40h50M36 52h40" stroke="#183f48" stroke-width="3"/><circle cx="38" cy="78" r="8" fill="#2f353c" ${K}/><circle cx="74" cy="78" r="8" fill="#2f353c" ${K}/>`,
  markthalle: `<path d="M6 50q44-46 88 0" fill="#1f8a8a" ${K}/><rect x="10" y="50" width="80" height="40" fill="#ece5d6" ${K}/><path d="M18 62h16v28M42 62h16v28M66 62h16v28" fill="#ffc15e" ${K} stroke-width="3"/>`,
  laden: `<rect x="12" y="40" width="76" height="50" fill="#ece5d6" ${K}/><path d="M8 40l8-24h68l8 24z" fill="#e3a630" ${K}/><path d="M24 40l4-24M44 40l2-24M56 40l-2-24M76 40l-4-24" stroke="#fff" stroke-width="5"/><ellipse cx="50" cy="66" rx="20" ry="12" fill="#d9a46b" ${K}/><path d="M42 60l-3 12M50 58v16M58 60l3 12" stroke="#8a6446" stroke-width="3"/>`,
  weg: `<g fill="#183f48"><ellipse cx="30" cy="78" rx="9" ry="13"/><ellipse cx="54" cy="54" rx="9" ry="13" transform="rotate(20 54 54)"/><ellipse cx="44" cy="24" rx="9" ry="13" transform="rotate(-10 44 24)"/><ellipse cx="72" cy="30" rx="7" ry="10"/></g>`,
  schultasche: `<path d="M34 22a16 16 0 0 1 32 0" fill="none" ${K} stroke-width="6"/><rect x="16" y="22" width="68" height="70" rx="12" fill="#e2846b" ${K}/><path d="M16 46h68" ${K}/><rect x="42" y="40" width="16" height="12" rx="3" fill="#ffc15e" ${K}/><rect x="28" y="60" width="44" height="22" rx="4" fill="#fff" ${K} stroke-width="3"/>`,
  werkzeug: `<path d="M22 86l36-36" stroke="#7d8790" stroke-width="12" stroke-linecap="round"/><path d="M22 86l36-36" stroke="#183f48" stroke-width="3"/><path d="M62 14a18 18 0 0 0-8 30l8-8l10 10l8-8a18 18 0 0 0-18-24z" fill="#a3aab0" ${K}/><circle cx="26" cy="30" r="14" fill="#ffc15e" ${K}/><circle cx="26" cy="30" r="5" fill="#fff" ${K} stroke-width="3"/>`,
  basteln: `<circle cx="28" cy="72" r="12" fill="none" ${K} stroke-width="5"/><circle cx="56" cy="80" r="12" fill="none" ${K} stroke-width="5"/><path d="M36 62l40-50M48 70l30-36" ${K} stroke-width="5"/><rect x="66" y="52" width="26" height="12" rx="4" fill="#1f8a8a" ${K} transform="rotate(-40 79 58)"/>`,
  uhr: `<circle cx="50" cy="50" r="40" fill="#fff" ${K} stroke-width="5"/><path d="M50 24v26l18 12" fill="none" ${K} stroke-width="6"/>`,
  helfer: `${FIGUR(40, 22, 1.5, '#1f8a8a')}<path d="M70 52c-8-10-22 0-10 12l10 10l10-10c12-12-2-22-10-12z" fill="#e2474a" ${K} stroke-width="3"/>`,
  tuer: `<rect x="14" y="10" width="44" height="82" rx="3" fill="#c8915a" ${K}/><circle cx="48" cy="54" r="3.5" fill="#183f48"/><circle cx="76" cy="30" r="6" fill="#183f48"/><path d="M76 38v20h14M76 50h-8" fill="none" ${K}/><circle cx="74" cy="74" r="14" fill="none" ${K}/>`,
  muenze: `<circle cx="50" cy="50" r="38" fill="#ffc93c" ${K} stroke-width="5"/><circle cx="50" cy="50" r="28" fill="none" stroke="#e08f00" stroke-width="3"/><path d="M62 36a16 16 0 1 0 0 28M30 46h24M30 56h24" fill="none" stroke="#183f48" stroke-width="5" stroke-linecap="round"/>`,
  handy: `<rect x="28" y="6" width="44" height="88" rx="9" fill="#2f353c" ${K}/><rect x="34" y="16" width="32" height="62" rx="3" fill="#cfe8f6"/><circle cx="50" cy="86" r="3.5" fill="#fff"/>`,
  frage: `<circle cx="50" cy="50" r="42" fill="#fff" ${K} stroke-width="5"/><path d="M38 38a12 12 0 1 1 17 11c-4 2-5 5-5 9v4" fill="none" ${K} stroke-width="7"/><circle cx="50" cy="74" r="5" fill="#183f48"/>`,
});

const symbol = (name, wort) => h('span', { class: 'ed-symbol' }, ik(name, 'ed-ikon gross'), wort ? h('b', {}, wort) : null);
const symbolReihe = (liste) => h('div', { class: 'ed-symbole' }, ...liste.map(([name, wort]) => symbol(name, wort)));
function balken(anteil, zahl) {
  return h('span', { class: 'ed-balken' }, h('i', { style: `width:${Math.max(4, Math.round(anteil * 100))}%` }), zahlenZeigen && zahl ? h('b', {}, zahl) : null);
}
function bildKarte({ b, titel, ikon, bild, beschluss = false, gedrueckt = false, onclick = null, balkenEl = null }) {
  return h(onclick ? 'button' : 'div', { type: onclick ? 'button' : null, class: `ed-karte foto${beschluss ? ' beschluss' : ''}`, 'aria-pressed': String(gedrueckt), title: onclick ? `Vorschau ${b}` : null, onclick },
    h('span', { class: 'ed-bild' }, bild),
    h('span', { class: 'ed-titelzeile' }, h('span', { class: 'buchstabe' }, b), ikon ? ik(ikon) : null, h('b', { class: 'ed-kartentitel' }, titel)),
    balkenEl,
    h('span', { class: 'ed-haken', 'aria-hidden': 'true' }, '✓'));
}
const linkKnopf = (s, tun) => (s.link ? h('button', { type: 'button', class: 'ed-link', onclick: () => tun.oeffnen(s.link.href) }, s.link.text + ' ↗') : null);
const uebernehmenReihe = (b, v, Z, tun, statusMarke) => h('div', { class: 'knopfreihe' }, h('span', { class: 'luecke' }), statusMarke(b),
  h('button', { type: 'button', class: 'haupt', disabled: !v || (v === Z.variante(b) && Z.beschluesse[b] === v) || null, onclick: () => tun.uebernehmen(b, v), title: 'In die Stadt übernehmen (Enter)' }, 'In Stadt übernehmen'));

// Regenwasser: links Stein, rechts Grün; mit Regen läuft das Wasser auf Stein weg (Pfützen), auf Grün versickert es,
// die Mulde sammelt, die Zisterne speichert. Die aktuelle Fläche (wie im 3D-Bild) ist eingerahmt. Keine Mengen.
export function regenGrafik(modus, an) {
  const t = [];
  t.push(`<defs><linearGradient id="edRegenHimmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${an ? '#7f8ea3' : '#bfe0f2'}"/><stop offset="1" stop-color="${an ? '#b9c4d2' : '#eef8fc'}"/></linearGradient></defs>`);
  t.push('<rect width="1000" height="750" fill="url(#edRegenHimmel)"/>');
  if (!an) t.push(`<g stroke="#e08f00" stroke-width="9" stroke-linecap="round">${strahlen(500, 110, 52, 76, RUNDUM)}</g><circle cx="500" cy="110" r="40" fill="#ffc93c" stroke="#e08f00" stroke-width="5"/>`);
  if (an) {
    t.push('<g fill="#eef2f6" stroke="#5f6e80" stroke-width="5"><path d="M120 150a50 50 0 0 1 20-90a70 70 0 0 1 130-10a50 50 0 1 1 30 100z"/><path d="M620 150a50 50 0 0 1 20-90a70 70 0 0 1 130-10a50 50 0 1 1 30 100z"/></g>');
    const linien = [];
    for (let x = 60; x < 1000; x += 46) for (const y of [190, 300]) linien.push(`M${x + (y === 300 ? 22 : 0)} ${y}l-12 40`);
    t.push(`<path class="ed-regentropfen" d="${linien.join('')}" stroke="#2f7fd0" stroke-width="6" stroke-linecap="round"/>`);
  }
  // Stein (links)
  t.push('<rect x="20" y="470" width="455" height="44" fill="#a3aab0" stroke="#183f48" stroke-width="5"/><path d="M80 470v44M150 470v44M220 470v44M290 470v44M360 470v44M430 470v44" stroke="#183f48" stroke-width="3"/><rect x="20" y="514" width="455" height="216" fill="#6d7378"/>');
  t.push('<rect x="440" y="500" width="34" height="14" fill="#2f353c"/>');                                   // Gully
  if (an) t.push(`<g class="ed-wasser"><ellipse cx="110" cy="468" rx="50" ry="9" fill="#4aa3df"/><ellipse cx="260" cy="468" rx="62" ry="10" fill="#4aa3df"/>
    <path d="M300 446h120l-14-16M420 446l-14 16" fill="none" stroke="#2f7fd0" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>`);
  // Grün (rechts): Wiese, Mulde, Erde, Zisterne unter dem Haus
  t.push('<path d="M525 470h70c20 0 26 56 70 56s50-56 70-56h245v260H525z" fill="#8a6446"/><path d="M525 470h70c20 0 26 56 70 56s50-56 70-56h245" fill="none" stroke="#5aa95a" stroke-width="16"/>');
  t.push('<rect x="860" y="330" width="110" height="140" fill="#ece5d6" stroke="#183f48" stroke-width="5"/><path d="M850 334l65-46l65 46z" fill="#b96a50" stroke="#183f48" stroke-width="5" stroke-linejoin="round"/><path d="M852 340v130" stroke="#7d8790" stroke-width="9"/>');
  t.push('<rect x="800" y="560" width="160" height="140" rx="22" fill="#e9eef0" stroke="#183f48" stroke-width="6"/><path d="M852 470v90" stroke="#7d8790" stroke-width="9"/>');
  t.push(`<rect class="ed-zisterne${an ? ' an' : ''}" x="810" y="600" width="140" height="92" rx="14" fill="#4aa3df"/>`);
  t.push(`${BAUM(580, 400, 2.2).replace(/stroke-width="4"/g, 'stroke-width="5"')}`);
  if (an) t.push(`<g class="ed-wasser"><path d="M620 486c18 30 28 38 45 38s27-8 45-38z" fill="#4aa3df"/>
    <g stroke="#4aa3df" stroke-width="10" stroke-linecap="round" fill="none"><path d="M560 520v70l-12-12M560 590l12-12M760 520v70l-12-12M760 590l12-12"/></g></g>`);
  // Rahmen um die Fläche, die gerade in der Stadt gezeigt wird
  t.push(`<rect x="${modus === 'grau' ? 8 : 513}" y="8" width="479" height="734" rx="20" fill="none" stroke="#ffc15e" stroke-width="12"/>`);
  t.push(`<svg x="${modus === 'grau' ? 30 : 535}" y="24" width="90" height="90" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#fff"/>${INNEN[modus === 'grau' ? 'stein' : 'baum']}</svg>`);
  return `<svg viewBox="0 0 1000 750" class="ed-regenbild ${modus}${an ? ' an' : ''}" role="img" aria-label="Was passiert mit dem Regen?" focusable="false">${t.join('')}</svg>`;
}

/** Bedienfeld einer Szene der Missionen Natur bis Bildung im Entdeckermodus. Nur Darstellung, dieselben Handlungen. */
function missionTeil({ s, ed, panel, seite, Z, vorschau, tun, statusMarke, bild, werte, regen, wegeGezeigt, frageNr }) {
  const optionen = ed.optionen || {};
  if (ed.symbolreihe) panel.append(symbolReihe(ed.symbolreihe));
  if (s.art === 'wahl') {
    const b = s.bereich, v = vorschau[b];
    const wert = ed.balken ? (x) => werte[ed.balken](x) : null, max = wert ? Math.max(...s.optionen.map((o) => wert(o.v))) : 0;
    panel.append(h('div', { class: 'ed-wahl foto', style: `--n:${s.optionen.length}` }, ...s.optionen.map((o) => bildKarte({
      b: o.b, titel: (optionen[o.v] || {}).titel || o.titel, ikon: (optionen[o.v] || {}).ikon, bild: bild(b, o.v),
      beschluss: Z.beschluesse[b] === o.v, gedrueckt: v ? v === o.v : Z.beschluesse[b] === o.v, onclick: () => tun.vorschau(b, o.v),
      balkenEl: wert ? balken(wert(o.v) / max, werte.zahl(ed.balken, o.v)) : null,
    }))));
    if (s.fragen && ed.fragen) {
      const f = frageNr >= 0 ? ed.fragen[frageNr] : null;
      panel.append(h('div', { class: 'ed-fragen' }, h('button', { type: 'button', class: 'ed-frageknopf', onclick: () => tun.frage(), 'aria-label': 'Nächste Frage', title: 'Nächste Frage' }, ik('frage')),
        f ? h('span', { class: 'ed-frage' }, ik(f[0], 'ed-ikon gross'), h('b', {}, f[1])) : null));
    }
    if (!s.denkimpuls) panel.append(uebernehmenReihe(b, v, Z, tun, statusMarke));
  } else if (s.art === 'bild' && s.auswahl) {
    const a = s.auswahl, b = a.bereich;
    panel.append(h('div', { class: 'ed-wahl foto', style: `--n:${a.optionen.length}` }, ...a.optionen.map((o) => bildKarte({
      b: o.b, titel: (optionen[o.v] || {}).titel || o.titel, ikon: (optionen[o.v] || {}).ikon, bild: bild(b, o.v),
      beschluss: Z.beschluesse[b] === o.v, gedrueckt: Z.beschluesse[b] === o.v, onclick: () => tun.auswahl(b, o.v),
    }))));
  } else if (s.art === 'loesung') {
    const fertig = Z.beschluesse[s.bereich] === s.variante;
    panel.append(h('div', { class: 'knopfreihe' }, h('span', { class: 'luecke' }), fertig ? h('span', { class: 'status-marke ok' }, '✓ Übernommen')
      : h('button', { type: 'button', class: 'haupt', title: 'In die Stadt übernehmen (Enter)', onclick: () => tun.uebernehmen(s.bereich, s.variante) }, 'In Stadt übernehmen')));
  } else if (s.art === 'regen') {
    const k = (m, name, wort) => h('button', { type: 'button', class: 'ed-tn', 'aria-pressed': String(regen.modus === m), onclick: () => tun.regen(regen.an, m) }, ik(name), h('span', {}, wort));
    panel.append(h('div', { class: 'ed-reihe ed-regenknoepfe' }, k('grau', 'stein', 'Stein'), k('gruen', 'baum', 'Grün'),
      h('button', { type: 'button', class: `ed-tn${regen.an ? ' laeuft' : ''}`, 'aria-pressed': String(regen.an), onclick: () => tun.regen(!regen.an, regen.modus), title: 'Taste R' }, ik('regen'), h('span', {}, regen.an ? 'Stopp' : 'Regen')),
      linkKnopf(s, tun)));
    seite.append(h('div', { class: 'ed-grafik', html: regenGrafik(regen.modus, regen.an) }));
  } else if (s.art === 'bilanz') {
    const kachel = (e) => {
      const v = Z.beschluesse[e.bereich], zeig = e.bereich === s.bereich ? (vorschau[e.bereich] || v) : v;   // Haken erst nach der Übernahme
      // noch nicht entschieden: Fragezeichen statt des Symbols einer Wahlmöglichkeit (sonst sähe es wie gewählt aus)
      const name = e.bereich === 'kreuzung' ? 'bus' : !zeig ? 'frage' : e.bereich === 'parken' ? (zeig === 'C' ? 'parkhaus' : zeig === 'B' ? 'spielstrasse' : 'auto') : zeig === 'B' ? 'flugtaxi' : 'schwebebahn';
      return h('button', { type: 'button', class: `ed-kachel${v ? ' ok' : ''}`, title: e.titel, 'aria-label': e.titel, onclick: () => tun.kamera(e.kamera) }, ik(name, 'ed-ikon gross'), e.bereich === 'kreuzung' ? ik('ampel', 'ed-ikon gross') : null,
        h('span', { class: 'ed-kachelzeichen' }, v ? '✓' : '–'));
    };
    panel.append(h('div', { class: 'ed-kacheln' }, ...s.ergebnis.map(kachel)));
    const fertig = Z.beschluesse[s.bereich] === s.variante;
    panel.append(h('div', { class: 'knopfreihe' }, h('span', { class: 'luecke' }), fertig ? h('span', { class: 'status-marke ok' }, `✓ ${ed.uebernahme || 'Übernommen'}`)
      : h('button', { type: 'button', class: 'haupt', title: 'In die Stadt übernehmen (Enter)', onclick: () => tun.uebernehmen(s.bereich, s.variante) }, ed.uebernahme ? `${ed.uebernahme} in Stadt übernehmen` : 'In Stadt übernehmen')));
  } else if (s.art === 'schalter') {
    const b = s.bereich, gezeigt = vorschau[b] || Z.variante(b), v = vorschau[b];
    const k = (wert, name, wort) => h('button', { type: 'button', class: 'ed-tn gross', 'aria-pressed': String(gezeigt === wert), onclick: () => tun.vorschau(b, wert) }, ik(name), h('span', {}, wort));
    panel.append(h('div', { class: 'ed-reihe' }, k(s.vorher, ed.vorher[0], ed.vorher[1]), k(s.nachher, ed.nachher[0], ed.nachher[1])));
    panel.append(h('div', { class: 'knopfreihe' }, h('span', { class: 'luecke' }), statusMarke(b),
      v && v !== Z.variante(b) ? h('button', { type: 'button', class: 'haupt', title: 'In die Stadt übernehmen (Enter)', onclick: () => tun.uebernehmen(b, v) }, 'In Stadt übernehmen') : null));
  } else if (s.art === 'wege') {
    const ABC = ['A', 'B', 'C'];
    if (wegeGezeigt < ABC.length) {
      panel.append(h('div', { class: 'ed-reihe' }, h('button', { type: 'button', class: 'ed-tn gross', onclick: () => tun.wegZeigen() }, ik('weg'), h('span', {}, `Weg ${ABC[wegeGezeigt]} zeigen`))));
    } else {
      const max = Math.max(...ABC.map((x) => werte.weg(x)));
      panel.append(h('div', { class: 'ed-wegbalken' }, ...ABC.map((x) => h('div', { class: 'ed-wegzeile', style: `--farbe:${werte.farbe(x)}` }, h('span', { class: 'buchstabe' }, x), ik((optionen[x] || {}).ikon || 'laden'), balken(werte.weg(x) / max, werte.zahl('weg', x))))));
    }
  }
  if (s.art === 'extern' || (s.art === 'bild' && s.link)) panel.append(h('div', { class: 'ed-reihe' }, linkKnopf(s, tun)));
}
