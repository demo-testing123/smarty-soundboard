/* START IT SMART – Prüfhilfe (nur für Tests, wird von der App nicht geladen):
 * Fingerabdruck der Publikumsansicht im STANDARDMODUS. Läuft alle Szenen aller Missionen ab (dazu die vier Zustände des
 * Energiechecks, je Abstimmung eine Vorschau, Tag/Nacht, das Calliope-Labor mit fertigem Programm und Versuch B) und hält
 * für jedes sichtbare Element fest: Art, Klassen, Attribute, Text und die berechnete Gestaltung (Schrift, Farben, Abstände,
 * Rahmen, Sichtbarkeit). Pro Ansicht wird daraus eine Prüfsumme.
 * Die Referenz (test-standardansicht-referenz.json) wurde am 03.12.2026 auf dem gesicherten Stand 4d27d7f aufgenommen
 * (Markierung vor-entdeckermodus-2026-12-03) – vor jeder Änderung für den Entdeckermodus. Neu aufnehmen nur auf diesem Stand:
 * test-referenz.html. Läuft im Testmodus (?test, eigener Speicher) in einem Rahmen von 1280 × 720 Pixeln.
 * Nicht erfasst: Position der Tafeln (folgt der Kamerafahrt), Vorschaubilder (werden im Leerlauf gerendert), 3D-Bild. */
import { MISSIONEN } from './daten.js';

const TEILE = ['#leiste', '#hero', '#panel', '#seite', '.fuss', '#labor', '#tafeln'];
const STIL = ['display', 'position', 'visibility', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height',
  'letter-spacing', 'text-transform', 'text-align', 'white-space', 'color', 'background-color', 'background-image',
  'border-top-width', 'border-top-style', 'border-top-color', 'border-left-width', 'border-left-color', 'border-radius',
  'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'margin-top', 'margin-bottom', 'gap', 'box-shadow',
  'cursor', 'fill', 'stroke', 'transform'];
const zahl = (v) => v.replace(/-?\d+\.\d+/g, (x) => String(Math.round(parseFloat(x) * 10) / 10));

function knoten(el, win, zeilen, tiefe, inTafeln) {
  const cs = win.getComputedStyle(el);
  const attr = [...el.attributes]
    .filter((a) => a.name !== 'src' && !(inTafeln && a.name === 'style'))
    .map((a) => `${a.name}=${a.value}`).sort().join(' ');
  const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).filter(Boolean).join(' ');
  // Tafeln: Sichtbarkeit hängt davon ab, wo die Kamerafahrt gerade ist – nicht erfasst
  const stil = STIL.map((p) => (inTafeln && p === 'visibility' ? '' : zahl(cs.getPropertyValue(p)))).join('|');
  zeilen.push(`${' '.repeat(tiefe)}${el.tagName.toLowerCase()} [${attr}] "${text}" {${stil}}`);
  for (const k of el.children) knoten(k, win, zeilen, tiefe + 1, inTafeln);
}

export function signatur(win) {
  const doc = win.document, zeilen = [`body.${doc.body.className}`, `szene.${doc.querySelector('#szene').className}`];
  // Laufende Übergänge ans Ende, Dauer-Animationen (Pulsieren, Einblenden) auf ihren Anfang – sonst hinge das Ergebnis vom Zeitpunkt ab
  const laufend = doc.getAnimations();
  for (const a of laufend) { try { if (a instanceof win.CSSTransition) a.finish(); else { a.pause(); a.currentTime = 0; } } catch { /* egal */ } }
  for (const sel of TEILE) { const el = doc.querySelector(sel); zeilen.push(`== ${sel}`); if (el) knoten(el, win, zeilen, 0, sel === '#tafeln'); }
  for (const a of laufend) { try { if (!(a instanceof win.CSSTransition)) a.play(); } catch { /* egal */ } }
  return zeilen.join('\n');
}

// cyrb53 – kurze, stabile Prüfsumme
export function pruefsumme(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

/** Alle Ansichten im Standardmodus ablaufen. voll: statt Prüfsummen den ganzen Text (zum Vergleichen bei Abweichung). */
export async function standardAnsicht(win, warte, { voll = false } = {}) {
  const A = win.__stadt, doc = win.document;
  await doc.fonts.ready;
  const taste = (key) => doc.dispatchEvent(new win.KeyboardEvent('keydown', { key, bubbles: true }));
  A.neuBeginnen(); await warte(300);
  const erg = {};
  const nimm = async (k) => { await warte(380); const t = signatur(win); erg[k] = voll ? t : pruefsumme(t); };
  for (const [mi, m] of MISSIONEN.entries()) {
    for (const [si, st] of m.schritte.entries()) {
      const k = `${mi}.${si} ${st.art}`;
      A.gehe(mi, si); await nimm(k);
      if (st.art === 'energie') for (let e = 1; e < st.stufen.length; e++) { A.energieSetzen(e); await nimm(`${k} zustand ${e + 1}`); }
      if (st.art === 'wahl') { A.vorschauSetzen(st.bereich, st.optionen[0].v); await nimm(`${k} vorschau ${st.optionen[0].b}`); }
      if (st.tagNacht) { A.aktion('nacht'); await nimm(`${k} nacht`); A.aktion('nacht'); }
      if (st.art === 'labor') { for (let b = 0; b < 4; b++) taste('Enter'); await nimm(`${k} programm fertig`); taste('b'); await nimm(`${k} versuch B`); }
    }
  }
  A.neuBeginnen(); await warte(200);
  return erg;
}
