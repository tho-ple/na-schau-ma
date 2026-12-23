import { karte, finger, kippen, lade, namen } from "./glanz.js?v=261223182547";
const $ = s => document.querySelector(s), main = $("#main"), KARTEN = await (await fetch("karten.json?v=261223182547")).json(), VON = Object.fromEntries(KARTEN.map(k => [k.id, k]));
namen(Object.fromEntries(KARTEN.map(k => [k.id, k.name])));
const SERVER = false; // true nur, wenn server.js dahinter laeuft (KI-Chat und Zaehler)
const PLATZ = ["Loslassen", "Mitnehmen", "Ausprobieren"], stand = SERVER ? await fetch("api/stand").then(r => r.json()).catch(() => ({ ki: false })) : { ki: false };
const e = (t, a = {}, ...kinder) => { const x = document.createElement(t); for (const k in a) k in x && k !== "list" ? x[k] = a[k] : x.setAttribute(k, a[k]); x.append(...kinder); return x; };
const post = (p, b) => fetch(p, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }), zaehle = was => SERVER && post("api/zaehle", { was }).catch(() => {});
const lies = () => { try { return JSON.parse(localStorage.legungen || "[]"); } catch { return []; } }, merke = l => { try { localStorage.legungen = JSON.stringify([l, ...lies().filter(x => x.zeit !== l.zeit)].slice(0, 50)); } catch {} };
const datum = d => new Date(d).toLocaleDateString("de-AT", { day: "numeric", month: "long", year: "numeric" }), heute = () => new Date().toLocaleDateString("sv-SE");
const zufall = n => { const g = 2 ** 32 - 2 ** 32 % n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= g); return a[0] % n; };
const mische = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = zufall(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Bis Juni gilt das laufende Jahr, ab Juli schon das kommende. Alte Legungen behalten so ihr Jahr. In karten.json steht 2027 als Platzhalter.
const jahr = zeit => { const d = new Date(zeit ?? Date.now()); return d.getFullYear() + (d.getMonth() >= 6 ? 1 : 0); }, text = (k, i, zeit) => k.texte[i].replaceAll("2027", jahr(zeit));
let lauf = 0; function zeig(ansicht, titel, ...k) { lauf++; document.body.dataset.ansicht = ansicht; document.title = (titel ? titel + " – " : "") + "Na schau ma" + (titel ? "" : " – Silvester-Tarot"); main.replaceChildren(...k); scrollTo(0, 0); main.focus({ preventScroll: true }); return lauf; }
const knopf = (t, tun, zwei) => e("button", { className: "knopf" + (zwei ? " zwei" : ""), textContent: t, onclick: tun }), melder = t => e("p", { "aria-live": "polite", textContent: t || "" });

// Jede Ansicht steht im Browserverlauf, damit auch die Zurueck-Taste des Handys geht. t = Schritte bis zur Startseite.
let gross_zu = null; const ANSICHT = { start, ziehen: s => ziehen(s.n), aufdecken: s => aufdecken(s.l), ergebnis: s => ergebnis(s.l), weiterfragen: s => weiterfragen(s.l), journal };
const male = () => { const s = history.state?.v in ANSICHT ? history.state : { v: "start" }; ANSICHT[s.v](s); };
const geh = (v, d = {}) => { history.pushState({ v, ...d, t: (history.state?.t || 0) + 1 }, ""); male(); }, statt = (v, d = {}) => { history.replaceState({ v, ...d, t: history.state?.t || 0 }, ""); male(); };
const heim = () => { const t = history.state?.t || 0; t ? history.go(-t) : statt("start"); };
addEventListener("popstate", () => gross_zu ? gross_zu() : male());

function start() {
  const held = e("div", { id: "held" }), n = zeig("start", "", held, e("h1", { textContent: "Na schau ma" }), e("h2", { textContent: `Silvester-Tarot für ${jahr()}` }), e("p", { textContent: "Zieh drei Karten: Was darf im alten Jahr bleiben, was nimmst du mit, was wartet im neuen? Gratis und ohne Anmeldung." }),
    e("div", { className: "reihe" }, knopf("Drei Karten ziehen", () => geh("ziehen", { n: 3 })), knopf("Karte des Tages", tageskarte, true)));
  for (const id of ["18_Moon", "17_Star", "19_Sun"]) { const d = e("div"); held.append(d); karte(id, VON[id].name).then(c => n === lauf && d.append(c)).catch(() => {}); }
}
function tageskarte() { const alt = lies().find(l => l.karten.length === 1 && l.tag === heute()); alt ? geh("ergebnis", { l: alt }) : geh("ziehen", { n: 1 }); }
function ziehen(n) {
  const gezogen = [], hinweis = melder(), f = e("div", { id: "faecher" }), frage = e("input", { id: "frage", maxLength: 200, autocomplete: "off", enterKeyHint: "done", onkeydown: ev => { if (ev.key === "Enter") frage.blur(); } });
  const sagen = () => { const i = Math.min(gezogen.length, n - 1); hinweis.textContent = n === 1 ? "Tipp auf eine Karte." : `Karte ${i + 1} von 3: ${["Was darf weg?", "Was kommt mit?", "Was traust du dich?"][i]}`; neu.style.visibility = gezogen.length && gezogen.length < n ? "" : "hidden"; };
  const geben = () => { gezogen.length = 0; f.replaceChildren(...mische(KARTEN).map((k, i, a) => e("button", { "aria-label": `Verdeckte Karte ${i + 1}`, style: `--w:${(i - (a.length - 1) / 2) * 2.1}deg`, onclick: ev => { if (gezogen.length >= n) return; kippen(); ev.currentTarget.classList.add("weg"); ev.currentTarget.disabled = true; gezogen.push(k.id); lade(k.id).catch(() => {}); sagen(); if (gezogen.length === n) setTimeout(() => hier === lauf && statt("aufdecken", { l: { tag: heute(), zeit: Date.now(), karten: gezogen, frage: frage.value.trim() } }), 450); } }, e("span", { className: "ruecken" })))); sagen(); };
  const neu = knopf("Noch einmal mischen", geben, true); geben();
  const hier = zeig("ziehen", "Karten ziehen", e("h2", { textContent: "Nimm die linke Hand" }), e("div", { className: "frage" }, e("label", { htmlFor: "frage", textContent: "Deine Frage, wenn du eine hast" }), frage), hinweis, f, neu);
}
async function aufdecken(l) {
  let offen = 0; const drei = l.karten.length === 3, weiter = knopf("Orakel lesen", () => { zaehle(drei ? "ziehung" : "tageskarte"); statt("ergebnis", { l }); }), tipp = melder(drei ? "Tipp die Karten an, um sie umzudrehen." : "Tipp die Karte an, um sie umzudrehen."); weiter.style.visibility = "hidden";
  const feld = e("div", { id: "legung", className: drei ? "" : "eins" });
  l.karten.forEach((id, i) => { const b = e("button", { "aria-label": `Karte ${i + 1} aufdecken`, onclick: async () => { if (b.dataset.auf) return gross(id); b.dataset.auf = 1; let c; try { c = await karte(id, VON[id].name, drei ? 480 : 640); } catch { delete b.dataset.auf; tipp.textContent = "Geh, die Karte klemmt. Schau, ob du Internet hast, und tipp sie noch einmal an."; return; } c.classList.add("dreh"); b.replaceChildren(c); b.setAttribute("aria-label", VON[id].name + ", groß ansehen"); if (++offen === l.karten.length) { merke(l); tipp.textContent = "Na, was siehst du? Zuerst redest du, dann das Orakel."; weiter.style.visibility = ""; } } }, e("span", { className: "ruecken" })); feld.append(e("div", {}, ...(drei ? [e("h3", { textContent: PLATZ[i] })] : []), b)); });
  zeig("aufdecken", "Aufdecken", e("h2", { textContent: drei ? "Deine drei Karten" : "Deine Karte des Tages" }), tipp, feld, weiter);
}
async function gross(id) {
  if (gross_zu) return; const vorher = document.activeElement; let d; gross_zu = () => { gross_zu = null; d?.remove(); removeEventListener("keydown", esc); vorher?.focus(); };
  const esc = ev => { if (ev.key === "Escape") zu(); if (ev.key === "Tab") { ev.preventDefault(); k.focus(); } }; let einmal = false; const zu = () => { if (!einmal) { einmal = true; history.back(); } }, k = knopf("Schließen", zu);
  let c; try { c = await karte(id, VON[id].name, 708); } catch { gross_zu = null; return; }
  d = e("div", { id: "gross", role: "dialog", "aria-modal": "true", "aria-label": VON[id].name, onclick: ev => { if (ev.target === d) zu(); } }, c, k); finger(c); history.pushState({ ...history.state, t: (history.state?.t || 0) + 1 }, ""); document.body.append(d); addEventListener("keydown", esc); k.focus();
}
function ergebnis(l) {
  const drei = l.karten.length === 3, feld = e("div", { id: "legung", className: drei ? "" : "eins" }), info = melder();
  const wann = l.tag !== heute() ? "Gezogen am " + datum(l.zeit) + "." : drei ? "" : "Sie gilt bis Mitternacht, morgen gibt es eine neue.";
  const n = zeig("ergebnis", drei ? "Drei Karten" : "Karte des Tages", e("h2", { textContent: drei ? "So schaut’s aus" : "Karte des Tages" }), ...(l.frage ? [e("p", { textContent: "„" + l.frage + "“" })] : []), e("p", { textContent: [wann, drei ? "Tipp auf eine Karte, um sie groß zu sehen." : "Tipp sie an, um sie groß zu sehen."].filter(Boolean).join(" ") }), feld);
  l.karten.forEach((id, i) => { const b = e("button", { "aria-label": VON[id].name + ", groß ansehen", onclick: () => gross(id) }, e("span", { className: "ruecken" })); feld.append(e("div", {}, ...(drei ? [e("h3", { textContent: PLATZ[i] })] : []), b)); karte(id, VON[id].name, drei ? 480 : 640).then(c => n === lauf && b.replaceChildren(c)).catch(() => {}); });
  l.karten.forEach((id, i) => { const k = VON[id]; main.append(e("section", { className: "deutung" }, e("h2", { textContent: drei ? `${PLATZ[i]}: ${k.name}` : k.name }), e("p", { className: "spruch", textContent: text(k, drei ? i + 1 : 0, l.zeit) }), ...(drei ? [e("p", {}, e("small", { textContent: text(k, 0, l.zeit) }))] : []))); });
  main.append(e("div", { className: "reihe" }, ...(stand.ki ? [knopf("Weiterfragen", () => geh("weiterfragen", { l }))] : []), knopf("Bild teilen", ev => teilen(l, ev.currentTarget, info), stand.ki), knopf(drei ? "Neu ziehen" : "Drei Karten ziehen", () => statt("ziehen", { n: 3 }), true), knopf("Zur Startseite", heim, true)), info);
}
async function teilen(l, b, info) {
  b.disabled = true; info.textContent = "Das Bild wird gemacht …"; try {
    const c = e("canvas", { width: 1080, height: 1350 }), s = c.getContext("2d"), drei = l.karten.length === 3; await Promise.allSettled([document.fonts.load("90px Titel"), document.fonts.load("40px Text")]);
    s.fillStyle = "#7d1220"; s.fillRect(0, 0, 1080, 1350); s.fillStyle = "#f4ead6"; s.textAlign = "center"; s.font = "104px Titel"; s.fillText(drei ? `Mein ${jahr(l.zeit)} in drei Karten` : "Meine Karte des Tages", 540, 200, 1000);
    const w = drei ? 310 : 520, h = w * 86 / 59, x0 = drei ? 45 : 280, y0 = drei ? 430 : 290;
    for (const [i, id] of l.karten.entries()) { const x = x0 + i * 340; if (drei) { s.font = "54px Titel"; s.fillText(PLATZ[i], x + w / 2, y0 - 40, w); } s.shadowColor = "#0008"; s.shadowBlur = 24; s.shadowOffsetY = 10; s.drawImage(await karte(id, "", 640), x, y0, w, h); s.shadowColor = "transparent"; }
    s.font = "44px Text"; s.fillText("Na schau ma · " + (location.host + location.pathname).replace(/\/$/, ""), 540, 1250, 1000);
    const f = new File([await new Promise(r => c.toBlob(r, "image/png"))], "na-schau-ma.png", { type: "image/png" }); zaehle("teilen");
    if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); info.textContent = ""; } else { const a = e("a", { href: URL.createObjectURL(f), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); info.textContent = "Das Bild liegt in deinen Downloads."; }
  } catch (x) { if (x.name === "AbortError") info.textContent = ""; else { console.error(x); info.textContent = "Das Bild wollte nicht. Probier’s noch einmal."; } } b.disabled = false;
}
function weiterfragen(l) { zeig("weiterfragen", "Weiterfragen", e("h2", { textContent: "Weiterfragen" }), ...chat(l), knopf("Zurück zu den Karten", () => history.back(), true)); }
function chat(l) {
  const v = [], box = e("div", { id: "chat", "aria-live": "polite" }), t = e("textarea", { id: "text", rows: 2, maxLength: 500, value: l.frage || "", placeholder: "Deine Frage an die drei Karten" }), k = e("button", { className: "knopf", textContent: "Fragen" });
  const sag = (von, text) => { const p = e("p", { className: "sagt " + von, textContent: text }); box.append(p); return p; };
  const f = e("form", { className: "frage", onsubmit: async ev => { ev.preventDefault(); const text = t.value.trim(); if (!text || k.disabled) return; k.disabled = true; sag("ich", text); v.push({ von: "ich", text }); t.value = ""; const p = sag("orakel", "Na schau ma …");
    try { const r = await post("api/orakel", { karten: l.karten, verlauf: v }), a = await r.json(); p.textContent = a.text || a.fehler; if (a.text) v.push({ von: "orakel", text: a.text }); else v.pop(); } catch { p.textContent = "Keine Verbindung. Probier’s gleich noch einmal."; v.pop(); } k.disabled = false; t.focus(); } }, e("label", { htmlFor: "text", textContent: "Hier antwortet eine KI, kein Mensch. Schreib nichts Vertrauliches: Die Frage geht an einen KI-Dienst." }), t, e("div", { className: "reihe" }, k));
  return [box, f];
}
function journal() {
  const a = lies(), fuss = e("div", { className: "reihe" }), normal = () => fuss.replaceChildren(knopf("Drei Karten ziehen", () => geh("ziehen", { n: 3 })), ...(a.length ? [knopf("Alle löschen", frag, true)] : []), knopf("Zur Startseite", heim, true));
  const frag = () => { const nein = knopf("Behalten", normal); fuss.replaceChildren(e("p", { className: "breit", textContent: a.length === 1 ? "Die Legung wirklich löschen? Dann ist sie weg." : `Alle ${a.length} Legungen wirklich löschen? Dann sind sie weg.` }), nein, knopf("Ja, löschen", () => { localStorage.removeItem("legungen"); male(); }, true)); nein.focus(); }; normal();
  zeig("journal", "Meine Karten", e("h2", { textContent: "Meine Karten" }), e("p", { textContent: a.length ? "Tipp eine Legung an, um sie noch einmal zu lesen. Gespeichert ist das nur auf diesem Gerät." : "Noch nix gezogen. Deine Legungen landen dann hier." }), e("ul", { className: "liste" }, ...a.map(l => e("li", {}, e("button", { onclick: () => geh("ergebnis", { l }) }, e("b", { textContent: datum(l.zeit) + (l.karten.length === 1 ? ", Karte des Tages" : "") }), e("br"), l.karten.map(i => VON[i]?.name).join(", "))))), fuss);
}
$("#heim").onclick = heim; $("#journal").onclick = () => geh("journal"); male();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
