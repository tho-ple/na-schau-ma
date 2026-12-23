import { karte, finger, kippen, lade } from "./glanz.js";
const $ = s => document.querySelector(s), main = $("#main"), KARTEN = await (await fetch("karten.json")).json(), VON = Object.fromEntries(KARTEN.map(k => [k.id, k]));
const SERVER = false; // true nur, wenn server.js dahinter laeuft (KI-Chat und Zaehler)
const PLATZ = ["Loslassen", "Mitnehmen", "Ausprobieren"], stand = SERVER ? await fetch("api/stand").then(r => r.json()).catch(() => ({ ki: false })) : { ki: false };
const e = (t, a = {}, ...kinder) => { const x = document.createElement(t); for (const k in a) k in x && k !== "list" ? x[k] = a[k] : x.setAttribute(k, a[k]); x.append(...kinder); return x; };
const post = (p, b) => fetch(p, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) }), zaehle = was => SERVER && post("api/zaehle", { was }).catch(() => {});
const lies = () => { try { return JSON.parse(localStorage.legungen || "[]"); } catch { return []; } }, merke = l => { try { localStorage.legungen = JSON.stringify([l, ...lies()].slice(0, 50)); } catch {} };
const datum = d => new Date(d).toLocaleDateString("de-AT", { day: "numeric", month: "long", year: "numeric" }), heute = () => new Date().toLocaleDateString("sv-SE");
const zufall = n => { const g = 2 ** 32 - 2 ** 32 % n, a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= g); return a[0] % n; };
const mische = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = zufall(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// Bis Juni gilt das laufende Jahr, ab Juli schon das kommende. Alte Legungen behalten so ihr Jahr. In karten.json steht 2027 als Platzhalter.
const jahr = zeit => { const d = new Date(zeit ?? Date.now()); return d.getFullYear() + (d.getMonth() >= 6 ? 1 : 0); }, text = (k, i, zeit) => k.texte[i].replaceAll("2027", jahr(zeit));
let lauf = 0; function zeig(...k) { lauf++; document.body.classList.remove("start"); main.className = ""; main.replaceChildren(...k); scrollTo(0, 0); main.focus({ preventScroll: true }); return lauf; }
const knopf = (t, tun, zwei) => e("button", { className: "knopf" + (zwei ? " zwei" : ""), textContent: t, onclick: tun });

async function start() {
  const held = e("div", { id: "held" }), n = zeig(held, e("h1", { textContent: "Na schau ma" }), e("h2", { textContent: `Silvester-Tarot für ${jahr()}` }), e("p", { textContent: "Zieh drei Karten: Was darf im alten Jahr bleiben, was nimmst du mit, was wartet im neuen? Gratis und ohne Anmeldung." }),
    e("div", { className: "reihe" }, knopf("Drei Karten ziehen", () => ziehen(3)), knopf("Karte des Tages", tageskarte, true)));
  document.body.classList.add("start");
  for (const id of ["18_Moon", "17_Star", "19_Sun"]) { const d = e("div"); held.append(d); karte(id, VON[id].name).then(c => n === lauf && d.append(c)).catch(() => {}); }
}
function tageskarte() { const alt = lies().find(l => l.karten.length === 1 && l.tag === heute()); alt ? ergebnis(alt) : ziehen(1); }
function ziehen(n) {
  const stapel = mische(KARTEN), gezogen = [], hinweis = e("p", { "aria-live": "polite" }), sagen = () => hinweis.textContent = n === 1 ? "Eine Karte für heute." : ["Die erste: Was darf weg?", "Die zweite: Was kommt mit?", "Die dritte: Was traust du dich?"][gezogen.length] || "";
  const f = e("div", { id: "faecher" }), frage = e("input", { id: "frage", maxLength: 200, autocomplete: "off", placeholder: "Muss nicht sein" });
  stapel.forEach((k, i) => f.append(e("button", { "aria-label": `Verdeckte Karte ${i + 1}`, style: `--w:${(i - (stapel.length - 1) / 2) * 2.1}deg`, onclick: ev => { if (gezogen.length >= n) return; kippen(); ev.currentTarget.classList.add("weg"); ev.currentTarget.disabled = true; gezogen.push(k.id); lade(k.id).catch(() => {}); sagen(); if (gezogen.length === n) setTimeout(() => aufdecken({ tag: heute(), zeit: Date.now(), karten: gezogen, frage: frage.value.trim() }), 450); } }, e("span", { className: "ruecken" }))));
  sagen(); zeig(e("h2", { textContent: "Nimm die linke Hand" }), hinweis, f, e("div", { className: "frage" }, e("label", { htmlFor: "frage", textContent: "Magst du was Bestimmtes wissen?" }), frage));
}
async function aufdecken(l) {
  let offen = 0; const drei = l.karten.length === 3, weiter = knopf("Na schau ma", () => { merke(l); zaehle(drei ? "ziehung" : "tageskarte"); ergebnis(l); }), tipp = e("p", { "aria-live": "polite", textContent: drei ? "Tipp die Karten der Reihe nach an." : "Tipp die Karte an." }); weiter.hidden = true;
  const feld = e("div", { id: "legung", className: drei ? "" : "eins" });
  l.karten.forEach((id, i) => { const b = e("button", { "aria-label": `Karte ${i + 1} aufdecken`, onclick: async () => { if (b.dataset.auf) return gross(id); b.dataset.auf = 1; let c; try { c = await karte(id, VON[id].name, drei ? 480 : 640); } catch { delete b.dataset.auf; tipp.textContent = "Geh, die Karte klemmt. Hast du Internet?"; return; } c.classList.add("dreh"); b.replaceChildren(c); b.setAttribute("aria-label", VON[id].name + ", groß ansehen"); if (++offen === l.karten.length) { tipp.textContent = "Na, was siehst du? Zuerst redest du, dann das Orakel."; weiter.hidden = false; } } }, e("span", { className: "ruecken" })); feld.append(e("div", {}, ...(drei ? [e("h3", { textContent: PLATZ[i] })] : []), b)); });
  zeig(e("h2", { textContent: drei ? "Deine drei Karten" : "Deine Karte des Tages" }), tipp, feld, weiter);
}
async function gross(id) {
  const vorher = document.activeElement, c = await karte(id, VON[id].name, 708), zu = () => { d.remove(); removeEventListener("keydown", esc); vorher?.focus(); }, esc = ev => { if (ev.key === "Escape") zu(); if (ev.key === "Tab") { ev.preventDefault(); k.focus(); } }, k = knopf("Schließen", zu), d = e("div", { id: "gross", role: "dialog", "aria-modal": "true", "aria-label": VON[id].name }, c, k); finger(c); document.body.append(d); addEventListener("keydown", esc); k.focus();
}
async function ergebnis(l) {
  const drei = l.karten.length === 3, feld = e("div", { id: "legung", className: drei ? "" : "eins" }), n = zeig(e("h2", { textContent: drei ? "So schaut’s aus" : "Karte des Tages" }), ...(l.frage ? [e("p", { textContent: "„" + l.frage + "“" })] : []), feld);
  l.karten.forEach((id, i) => { const b = e("button", { "aria-label": VON[id].name + ", groß ansehen", onclick: () => gross(id) }, e("span", { className: "ruecken" })); feld.append(e("div", {}, ...(drei ? [e("h3", { textContent: PLATZ[i] })] : []), b)); karte(id, VON[id].name, drei ? 480 : 640).then(c => n === lauf && b.replaceChildren(c)).catch(() => {}); });
  l.karten.forEach((id, i) => { const k = VON[id]; main.append(e("section", { className: "deutung" }, e("h2", { textContent: drei ? `${PLATZ[i]}: ${k.name}` : k.name }), e("p", { className: "spruch", textContent: text(k, drei ? i + 1 : 0, l.zeit) }), ...(drei ? [e("p", {}, e("small", { textContent: text(k, 0, l.zeit) }))] : []))); });
  main.append(e("div", { className: "reihe" }, ...(stand.ki ? [knopf("Weiterfragen", () => weiterfragen(l))] : []), knopf("Bild teilen", ev => teilen(l, ev.currentTarget), stand.ki), knopf("Neu ziehen", () => ziehen(3), true)));
}
async function teilen(l, b) {
  b.disabled = true; try {
    const c = e("canvas", { width: 1080, height: 1350 }), s = c.getContext("2d"), drei = l.karten.length === 3; await document.fonts.load("600 90px Titel"); await document.fonts.load("40px Text");
    s.fillStyle = "#7d1220"; s.fillRect(0, 0, 1080, 1350); s.fillStyle = "#f4ead6"; s.textAlign = "center"; s.font = "600 104px Titel"; s.fillText(drei ? `Mein ${jahr(l.zeit)} in drei Karten` : "Meine Karte des Tages", 540, 200, 1000);
    const w = drei ? 310 : 520, h = w * 86 / 59, x0 = drei ? 45 : 280, y0 = drei ? 430 : 290;
    for (const [i, id] of l.karten.entries()) { const x = x0 + i * 340; if (drei) { s.font = "600 54px Titel"; s.fillText(PLATZ[i], x + w / 2, y0 - 40); } s.shadowColor = "#0008"; s.shadowBlur = 24; s.shadowOffsetY = 10; s.drawImage(await karte(id, "", 640), x, y0, w, h); s.shadowColor = "transparent"; }
    s.font = "44px Text"; s.fillText("Na schau ma · " + (location.host + location.pathname).replace(/\/$/, ""), 540, 1250, 1000);
    const f = new File([await new Promise(r => c.toBlob(r, "image/png"))], "na-schau-ma.png", { type: "image/png" }); zaehle("teilen");
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else { const a = e("a", { href: URL.createObjectURL(f), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
  } catch (x) { if (x.name !== "AbortError") console.error(x); } b.disabled = false;
}
function weiterfragen(l) {
  zeig(e("h2", { textContent: "Weiterfragen" }), ...chat(l), knopf("Zurück zu den Karten", () => ergebnis(l), true));
}
function chat(l) {
  const v = [], box = e("div", { id: "chat", "aria-live": "polite" }), t = e("textarea", { id: "text", rows: 2, maxLength: 500, value: l.frage || "", placeholder: "Deine Frage an die drei Karten" }), k = e("button", { className: "knopf", textContent: "Fragen" });
  const sag = (von, text) => { const p = e("p", { className: "sagt " + von, textContent: text }); box.append(p); return p; };
  const f = e("form", { className: "frage", onsubmit: async ev => { ev.preventDefault(); const text = t.value.trim(); if (!text || k.disabled) return; k.disabled = true; sag("ich", text); v.push({ von: "ich", text }); t.value = ""; const p = sag("orakel", "Na schau ma …");
    try { const r = await post("api/orakel", { karten: l.karten, verlauf: v }), a = await r.json(); p.textContent = a.text || a.fehler; if (a.text) v.push({ von: "orakel", text: a.text }); else v.pop(); } catch { p.textContent = "Keine Verbindung. Probier’s gleich noch einmal."; v.pop(); } k.disabled = false; t.focus(); } }, e("label", { htmlFor: "text", textContent: "Hier antwortet eine KI, kein Mensch. Schreib nichts Vertrauliches: Die Frage geht an einen KI-Dienst." }), t, e("div", { className: "reihe" }, k));
  return [box, f];
}
function journal() {
  const a = lies(); zeig(e("h2", { textContent: "Meine Karten" }), e("p", { textContent: a.length ? "Nur auf diesem Gerät gespeichert." : "Noch nix gezogen." }), e("ul", { className: "liste" }, ...a.map(l => e("li", {}, e("button", { style: "text-align:left;width:100%;min-height:44px", onclick: () => ergebnis(l) }, e("b", { textContent: datum(l.zeit) }), e("br"), l.karten.map(i => VON[i]?.name).join(", "))))),
    e("div", { className: "reihe" }, knopf("Karten ziehen", () => ziehen(3)), ...(a.length ? [knopf("Alle löschen", () => { localStorage.removeItem("legungen"); journal(); }, true)] : [])));
}
$("#kaffee").onclick = () => zaehle("kaffee"); $("#heim").onclick = start; $("#journal").onclick = journal; start();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
