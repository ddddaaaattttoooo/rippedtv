// SmallTV settings page. ESPHome serves this as /0.js on its index page; it replaces the page with
// our own UI and talks to the same REST API (POST /<domain>/<name>/<action>) and /events stream.
const S = {};  // "domain/Name" -> state from /events
const css = `
:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;background:#0e0e10;color:#e8e8e8;font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:560px;margin:0 auto;padding:28px 18px 60px}
header{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
h1{font-size:24px;margin:0;letter-spacing:.5px}h2{font-size:13px;text-transform:uppercase;letter-spacing:1.5px;color:#8b8b93;margin:0 0 12px;font-weight:600}
.links{position:absolute;top:10px;right:14px;display:flex;gap:4px}
.links a{display:inline-flex;color:#8b8b93;padding:6px;border-radius:8px}.links a:hover{color:#e8e8e8;background:#1d1d21}
main{position:relative;padding-top:44px!important}
#updSteps{display:flex;gap:4px;margin-top:8px}#updSteps i{flex:1;font-style:normal;font-size:12px;text-align:center;padding:3px 0;border-radius:6px;background:#232328;color:#7c7c84}#updSteps i.on{background:#e8c547;color:#111}
.row[data-pg]{justify-content:flex-start}.row[data-pg]>span:nth-child(2){flex:1}.mv{display:flex;flex-direction:column;margin-right:4px}.mv button{padding:0 6px;font-size:10px;line-height:14px;min-height:0}
#updBar{height:6px;border-radius:3px;background:#232328;margin-top:6px;overflow:hidden}#updBar b{display:block;height:100%;width:0;background:#e8c547;transition:width .5s}
h3{font-size:15px;margin:0 0 8px}
.stylepick{position:relative}.style-list{position:absolute;right:0;top:100%;z-index:5;list-style:none;margin:6px 0 0;padding:6px;min-width:170px;max-height:min(60vh,420px);overflow-y:auto;
background:#1d1d21;border:1px solid #2c2c32;border-radius:10px;box-shadow:0 10px 30px #0008}.style-list button{width:100%;text-align:left;background:none;border:0;
border-radius:6px;padding:7px 10px;font-size:14px;color:#e8e8e8;min-height:0}.style-list button:hover,.style-list button.on{background:#e8c547;color:#111}
#pet_fun{background:#ffc21a}#pet_energy{background:#3da9ff}
.petbars{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.petbars label{font-size:13px;color:#8b8b93}
.petbars span{display:block;height:8px;border-radius:4px;background:#232328;margin-top:5px;overflow:hidden}.petbars b{display:block;height:100%;width:0;background:#4cd964;transition:width .4s}
#pawBtn{position:fixed;right:16px;top:50%;transform:translateY(-50%);width:54px;height:54px;border-radius:50%;border:0;z-index:20;
background:#ffa0be;color:#3a1f2b;box-shadow:0 6px 20px #0008;display:flex;align-items:center;justify-content:center;cursor:pointer;animation:pawhop 3s infinite}
@keyframes pawhop{0%,90%,100%{transform:translateY(-50%)}95%{transform:translateY(-62%)}}
#gearBtn{position:absolute;top:10px;left:14px;display:inline-flex;color:#8b8b93;padding:6px;border-radius:8px;background:none;border:0;cursor:pointer}#gearBtn:hover{color:#e8e8e8;background:#1d1d21}
#setPanel{position:fixed;top:0;left:0;bottom:0;width:min(460px,100vw);background:#141417;border-right:1px solid #26262b;z-index:30;padding:20px;overflow-y:auto;box-shadow:10px 0 30px #0009}
#setPanel .card{margin:0 0 14px}
#petPanel{position:fixed;top:0;right:0;bottom:0;width:min(380px,100vw);background:#141417;border-left:1px solid #26262b;z-index:30;padding:20px;overflow-y:auto;box-shadow:-10px 0 30px #0009}
#petCanvas{width:100%;image-rendering:pixelated;border-radius:12px;margin-bottom:12px;background:#3c325a}
.card{background:#17171a;border:1px solid #232328;border-radius:16px;padding:18px;margin-bottom:16px}
.row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 0}
.row+.row{border-top:1px solid #222227}.row span small{display:block;color:#7c7c84;font-size:13px}
a.btn,button{background:#fff;color:#000;border:0;border-radius:10px;padding:9px 16px;font:inherit;font-weight:600;cursor:pointer;text-decoration:none}
button.ghost{background:#26262b;color:#e8e8e8;font-weight:500}
input[type=text],input[type=date],input[type=time],select{background:#0e0e10;color:#e8e8e8;border:1px solid #2c2c32;border-radius:10px;padding:9px 12px;font:inherit;min-width:0}
input[type=range]{width:160px;accent-color:#fff}
.sw{position:relative;width:46px;height:28px;flex:none}.sw input{opacity:0;width:0;height:0}
.sw i{position:absolute;inset:0;background:#2c2c32;border-radius:14px;transition:background .2s;cursor:pointer}
.sw i:before{content:"";position:absolute;width:22px;height:22px;left:3px;top:3px;background:#8b8b93;border-radius:50%;transition:transform .2s,background .2s}
.sw input:checked+i{background:#fff}.sw input:checked+i:before{transform:translateX(18px);background:#0e0e10}
.faces{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}
.face{background:#0e0e10;border:2px solid #232328;border-radius:14px;padding:8px;cursor:pointer;text-align:center;font-size:13px;color:#a8a8b0}
.face.on{border-color:#fff;color:#fff;background:#1f1f24;position:relative}
.face.on:after{content:"✓ in use";position:absolute;top:12px;left:12px;background:#fff;color:#000;font-size:11px;font-weight:700;padding:1px 7px;border-radius:8px}.face b{display:block;font-weight:600}
.pv{width:100%;aspect-ratio:1;background:#000;border-radius:9px;margin-bottom:6px;display:block}
.hint{color:#7c7c84;font-size:13px;margin:8px 0 0}.ok{color:#9be29b}.chips{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.grid2 label{font-size:13px;color:#8b8b93}.grid2 input,.grid2 select{width:100%;margin-top:4px}`;

// [option name, description]
const FACES = [  // same order as the screen's "Clock face" list (face number = position)
  ["Stock", "time, date, weather"], ["Picture", "your picture behind the time"],
  ["Analog", "watch hands, 6 styles"], ["Words", "\"it is half past ten\""], ["Retro LCD", "Casio-style watch"],
  ["Terminal", "green shell prompt"], ["Ocean", "tide = minutes, boat = hour"], ["Flip", "split-flap cards or nixie tubes"],
  ["LED", "old alarm clock"], ["Matrix", "falling green code"], ["Weather", "the time over the live sky"],
  ["Moon", "tonight's moon, sunrise, sunset"], ["Pomodoro", "25 min focus timer"],
  ["Sun arc", "the sun crossing the sky, daylight left"], ["Tetris", "blocks drop into the time"],
  ["Hourglass", "sand runs through the hour"], ["Orbit", "planets circle the time"], ["Plant", "grows, and reacts to the weather"],
  ["Radar", "green sweep, glowing blips"], ["Pixel pet", "Mochi eats, plays and sleeps"], ["Lava lamp", "blobs in your accent colour"],
  ["Pie", "hours ring, minutes slice"], ["Calendar", "tear-off calendar page"],
];
// faces with styles: [select on the screen, its options]. The Style button lists them (like subsnip's Theme menu).
const STYLES = {
  "Analog": ["Analog style", ["Classic", "Minimal", "Numbers", "Roman", "Railway", "Neon"]],
  "Flip": ["Flip style", ["Cards", "Cards vertical", "Nixie"]],
  "Picture": ["Picture style", ["Normal", "Big"]],
  "LED": ["LED colour", ["Red", "Green", "Blue", "Amber", "White"]],
  "Retro LCD": ["Retro LCD style", ["Classic", "Backlit"]],
  "Lava lamp": ["Lava lamp style", ["Classic", "Ocean", "Galaxy", "Toxic", "Sunset", "Mint", "Cherry", "Lemon", "Ice", "Fire", "Grape", "Gold", "Bubblegum", "Forest", "Midnight", "Peach", "Rose", "Lime", "Coral", "Mono", "Rainbow", "Accent"]],
};

// [page number on the screen, switch name, label, hint]
const SCREENS = [
  [0, "Show clock", "Clock"], [1, "Show weather", "Weather", "animated sky, temperature, wind"],
  [3, "Show GIFs & photos", "Gallery", "your pictures"], [6, "Show countdown", "Countdown", "set it up below"],
  [2, "Show air quality", "Air quality", "AQI, fine dust, UV, pollen"], [8, "Show rain soon", "Rain soon", "rain in the next 2 hours"],
  [4, "Show calendar", "Calendar", "this month, today marked"], [5, "Show year progress", "Progress", "day, week, month, year"],
  [9, "Show weekend countdown", "Weekend", "time until Friday evening"], [7, "Show fact of the day", "Fact of the day"],
  [10, "Show word of the day", "Word of the day"], [11, "Show device info", "Device info", "IP, Wi-Fi signal, uptime"],
  [12, "Show stocks", "Stocks", "set them up below"], [13, "Show currency", "Currency", "exchange rates"],
  [14, "Show reminders", "Reminders", "birthdays and dates, set below"],
  [15, "Show world clocks", "World clocks", "time in up to 3 cities"], [16, "Show message", "Message", "your note on the screen"],
];
// page order as the screen stores it: hex digits, pages left out follow in number order
const order = () => {
  const o = [...(val("text/Page order") || "")].map((c) => parseInt(c, 36)).filter((p, i, a) => p < SCREENS.length && a.indexOf(p) === i);
  for (let p = 0; p < SCREENS.length; p++) if (!o.includes(p)) o.push(p);
  return o;
};
const showOrder = () => order().forEach((p, i) => {
  const e = document.querySelector(`[data-pg="${p}"]`);
  if (e) e.style.order = i;
  if (p === 16) $("#msgRow").style.order = i;  // the message box sits right under its screen
});
const move = (p, d) => {
  const o = order(), i = o.indexOf(p), j = i + d;
  if (j < 0 || j >= o.length) return;
  [o[i], o[j]] = [o[j], o[i]];
  const v = o.map((x) => x.toString(36)).join("");
  S["text/Page order"] = Object.assign(S["text/Page order"] || {}, { state: v });
  showOrder();
  setText("Page order", v);
};
// world clocks live on the screen as "City|lat|lon;City|lat|lon" (it looks up each UTC offset itself)
const world = () => (val("text/World clocks") || "").split(";").map((x) => x.split("|")).filter((x) => x.length === 3);
function saveWorld(list) {
  const v = list.map((x) => x.join("|")).join(";");
  S["text/World clocks"] = Object.assign(S["text/World clocks"] || {}, { state: v });
  setText("World clocks", v);
  showWorld();
}
function showWorld() {
  $("#wcList").innerHTML = world().map(([n], i) => `<div class=row><span>${n.replace(/</g, "&lt;")}</span><button class=ghost data-wc=${i}>Remove</button></div>`).join("");
  document.querySelectorAll("[data-wc]").forEach((b) => (b.onclick = () => { const l = world(); l.splice(+b.dataset.wc, 1); saveWorld(l); }));
}
// reminders live on the screen as one text, "MM-DD what; MM-DD what" (yearly, so no year)
const reminders = () => (val("text/Reminders") || "").split(";").map((x) => x.trim().match(/^(\d\d-\d\d) (.+)$/)).filter(Boolean).map((m) => [m[1], m[2]]);
function saveReminders(list) {
  const v = list.map(([d, w]) => `${d} ${w}`).join("; ");
  if (v.length > 250) return false;
  S["text/Reminders"] = Object.assign(S["text/Reminders"] || {}, { state: v });
  setText("Reminders", v);
  showReminders();
  return true;
}
function showReminders() {
  const now = new Date(), y = now.getFullYear(), today = new Date(y, now.getMonth(), now.getDate());
  const next = (md) => { const [m, d] = md.split("-").map(Number); let t = new Date(y, m - 1, d); if (t < today) t = new Date(y + 1, m - 1, d); return t; };
  const list = reminders().sort((a, b) => next(a[0]) - next(b[0]));
  $("#remList").innerHTML = list.map(([d, w]) => {
    const t = next(d), days = Math.round((t - today) / 864e5);
    return `<div class=row><span>${w.replace(/</g, "&lt;")}<small>${t.toLocaleDateString(undefined, { month: "long", day: "numeric" })} ·
      ${days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`}</small></span><button class=ghost data-rm="${d} ${w.replace(/"/g, "&quot;")}">Remove</button></div>`;
  }).join("") || `<p class=hint style="margin:0">No reminders yet.</p>`;
  document.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => {
    const all = reminders(), i = all.findIndex(([d, w]) => `${d} ${w}` === b.dataset.rm);
    if (i >= 0) { all.splice(i, 1); saveReminders(all); }
  }));
}
const $ = (q) => document.querySelector(q);
// ---- live pet: same sprites as the screen (smalltv.yaml, face 19), drawn in the browser
const PET_SP = [
  [["...XX..XX...", "..XXXXXXXX..", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", "..XXXXXXXX..", "..X..XX..X.."], 3, 3, 8, 5],
  [[".X........X.", ".XX......XX.", ".XXXXXXXXXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", "XXXXXXXXXXXX", ".XXXXXXXXXX.", "..XXXXXXXX..", "..X.X..X.X.."], 4, 3, 8, 6],
  [["..XX....XX..", "..XX....XX..", "..XX....XX..", ".XXXXXXXXXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", "XXXXXXXXXXXX", ".XXXXXXXXXX.", "..XX....XX.."], 4, 3, 8, 6],
  [["...XXXXXX...", "..XXXXXXXX..", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".XXXXXXXXXX.", ".X.XX..XX.X."], 3, 3, 8, 5],
  [[".XXX....XXX.", ".XXX....XXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", "XXXXXXXXXXXX", ".XXXXXXXXXX.", "XX.X....X.XX"], 0, 2, 9, 3],
  [[".....XX.....", "....XXXX....", "...XXXXXX...", "..XXXXXXXX..", "..XXXXXXXX..", ".XXXXXXXXXX.", ".XXXXXXXXXX.", "..XXXXXXXX..", "....X..X...."], 3, 4, 7, 4],
  [[".XX......XX.", ".XXXXXXXXXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", "XXXXXXXXXXXX", "XXXXXXXXXXXX", ".XXXXXXXXXX.", "..XX....XX.."], 3, 3, 8, 5],
  [["X..........X", ".X........X.", "..XXXXXXXX..", ".XXXXXXXXXX.", "XXXXXXXXXXXX", "XXXXXXXXXXXX", ".XXXXXXXXXX.", "..X..XX..X.."], 4, 3, 8, 6],
  [["..XX....XX....", ".XXXXXXXXXX...", "XDDDXXXXDDDX..", "XDWDXXXXDWDX..", "XXXWWWWWWXXX.X", ".XXXXXXXXXX.XD", ".XXXXXXXXXXXDX", "..XXXXXXXX..X.", "..X.X..X.X...."], 3, 2, 9, 4],
  [[".WX......XW...", ".XXXXXXXXXX...", "XWWXXXXXXWWX..", "XWDXXXXXXDWX..", "XXWWWXXWWWXX.X", ".XXXXXXXXXX.XD", ".DDXXXXXXDD.DX", "..DDXXXXDD..X.", "..D.D..D.D...."], 3, 2, 9, 4],
];
const PET_C = ["#ffa0be", "#8cebc3", "#8cc8ff", "#ffe678", "#c8a0ff", "#ffbe8c", "#f0f0f5", "#ff8278", "#ffc832", "#9a9aa4", "#8c6446", "#c8823c", "#e6cd96", "#3c3c44", "#d2501e"];
let petLocal = 0, petLocalUntil = 0;  // a reaction shown right away after a button, before the screen reports it
const shade = (h, f) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.substr(i, 2), 16) * f).toString(16).padStart(2, "0")).join("");
function drawPet(t) {
  requestAnimationFrame(drawPet);
  const cv = $("#petCanvas");
  if (!cv || $("#petPanel").hidden) return;
  const g = cv.getContext("2d"), [sp, col, egg, lights, react0, baby] = (val("text_sensor/Pet state") || "-1,0,600,0,0,0").split(",").map(Number);
  const hr = new Date().getHours(), dark = lights || hr < 7 || hr >= 22, react = Date.now() < petLocalUntil ? petLocal : react0, tick = t / 100;
  const wall = g.createLinearGradient(0, 0, 0, 150);
  wall.addColorStop(0, dark ? "#141222" : "#3c325a"); wall.addColorStop(1, dark ? "#1a1830" : "#5a4678");
  g.fillStyle = wall; g.fillRect(0, 0, 240, 150);
  g.fillStyle = dark ? "#2e1e16" : "#78503c"; g.fillRect(0, 150, 240, 50);
  g.fillStyle = dark ? "#26180f" : "#644232"; for (let x = 0; x < 240; x += 24) g.fillRect(x, 150, 1, 50);
  const nightSky = hr < 7 || hr >= 19;
  g.fillStyle = nightSky ? "#0c1028" : "#8cc8ff"; g.fillRect(16, 40, 56, 46);
  g.fillStyle = nightSky ? "#f0ecd2" : "#fff096"; g.beginPath(); g.arc(56, 54, nightSky ? 6 : 8, 0, 7); g.fill();
  g.strokeStyle = "#503c32"; g.lineWidth = 3; g.strokeRect(16, 40, 56, 46); g.fillStyle = "#503c32"; g.fillRect(43, 40, 3, 46);
  if (sp < 0) {  // the egg
    const k = 1 - egg / 600, wob = Math.sin(tick * (0.2 + k * 0.6)) * (1 + k * 5), ex = 120 + wob, ey = 118;
    g.fillStyle = "#5a3c2d"; g.fillRect(94, 158, 52, 5);
    g.fillStyle = "#f5ebd7"; g.beginPath(); g.ellipse(ex, ey, 26, 34, 0, 0, 7); g.fill();
    g.fillStyle = "#c88cbe"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(ex - 12 + i * 8, ey - 8 + (i % 2) * 14, 3, 0, 7); g.fill(); }
    g.strokeStyle = "#50463c"; g.lineWidth = 1.5; g.beginPath();
    if (k > 0.5) { g.moveTo(ex - 10, ey - 6); g.lineTo(ex - 4, ey); g.lineTo(ex + 2, ey - 8); }
    if (k > 0.8) { g.lineTo(ex + 8, ey - 2); g.lineTo(ex + 14, ey - 9); }
    g.stroke();
    $("#petMood").textContent = egg > 60 ? `An egg! Hatching in ${Math.ceil(egg / 60)} min` : "It's hatching!";
    return;
  }
  const [rows, er, el, ex2, mr] = PET_SP[Math.min(9, sp)], S = baby ? 4 : 6, asleep = dark && !react;
  const bob = asleep ? 0 : Math.abs(Math.sin(tick * (react === 2 ? 0.45 : 0.15))) * (react === 2 ? -14 : -5);
  const px = 120 - 6 * S, py = 158 - rows.length * S + bob, hex = PET_C[Math.min(14, Math.max(0, col))], body = dark ? shade(hex, 0.62) : hex;
  g.fillStyle = dark ? "#22160f" : "#5a3c2d"; g.fillRect(120 - 5 * S, 158, 10 * S, 5);
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch === ".") return;
    g.fillStyle = ch === "X" ? body : ch === "D" ? shade(body, 0.33) : dark ? "#96969b" : "#f5f5fa";
    g.fillRect(px + c * S, py + r * S, S, S);
  }));
  g.fillStyle = "#1e1e28";
  if (asleep) {
    g.fillRect(px + el * S, py + er * S + S / 2, S + 2, 1.5); g.fillRect(px + ex2 * S, py + er * S + S / 2, S + 2, 1.5);
    g.fillStyle = "#fff"; g.font = "bold 14px monospace";
    for (let k = 0; k <= Math.floor(tick / 6) % 3; k++) g.fillText("z", px + 12 * S + 4 + k * 9, py - k * 13);
  } else if (react === 1 || react === 3) {
    g.strokeStyle = "#1e1e28"; g.lineWidth = 1.5;
    for (const e of [el, ex2]) { const x0 = px + e * S, y0 = py + er * S; g.beginPath(); g.moveTo(x0, y0 + S - 1); g.lineTo(x0 + S / 2, y0); g.lineTo(x0 + S, y0 + S - 1); g.stroke(); }
  } else {
    const blink = Math.floor(tick) % 40 === 0;
    g.fillRect(px + el * S, py + er * S, S, blink ? 2 : S); g.fillRect(px + ex2 * S, py + er * S, S, blink ? 2 : S);
  }
  if (sp === 5) { g.fillStyle = "#ff9628"; g.fillRect(px + 5 * S, py + 4 * S, 2 * S, S); }
  else if (!asleep) { g.fillStyle = "#b45064"; g.fillRect(px + 5 * S, py + mr * S, 2 * S, react === 1 && Math.floor(tick / 3) % 2 ? S - 1 : 2); }
  if (react === 1) { g.fillStyle = "#e6b45a"; for (let k = 0; k < 4; k++) g.fillRect(px + 5 * S + k * 4 - 4, py - 20 + ((tick * 3 + k * 9) % (mr * S + 20)), 3, 3); }
  if (react === 2) { const a = tick * 0.3; g.fillStyle = "#ffc21a"; g.beginPath(); g.arc(120 + Math.cos(a) * 56, 130 - Math.abs(Math.sin(a)) * 50, 7, 0, 7); g.fill(); }
  if (react === 3) { g.fillStyle = "#ff5a5a"; g.font = "16px sans-serif"; for (let k = 0; k < 3; k++) g.fillText("♥", 90 + k * 26, py - 6 - ((tick * 2 + k * 15) % 40)); }
  const nm = val("text/Pet name") || "Mochi", f = +val("sensor/Pet food") || 0, u = +val("sensor/Pet fun") || 0, en = +val("sensor/Pet energy") || 0;
  $("#petMood").textContent = `${nm} ` + (react === 1 ? "says yum!" : react === 2 ? "loves this!" : react === 3 ? "feels loved" : asleep ? "is asleep"
    : f < 20 ? "is hungry" : u < 20 ? "is bored" : en < 20 ? "is sleepy" : "is happy") + (baby ? " (baby)" : "");
}
const showPaw = () => ($("#pawBtn").style.display = val("select/Clock face") === "Pixel pet" && $("#petPanel").hidden ? "flex" : "none");
function showStyle() {  // the Style button for the selected face, if it has styles
  const sty = STYLES[val("select/Clock face")];
  $("#stylePick").style.display = sty ? "" : "none";
  $("#styleList").hidden = true;
  if (!sty) return;
  const cur = val("select/" + sty[0]) || sty[1][0];
  $("#styleNow").textContent = cur;
  $("#styleList").innerHTML = sty[1].map((o) => `<li><button data-sty="${o}" class="${o === cur ? "on" : ""}">${o}</button></li>`).join("");
  document.querySelectorAll("[data-sty]").forEach((b) => (b.onclick = () => {
    S["select/" + sty[0]] = Object.assign(S["select/" + sty[0]] || {}, { state: b.dataset.sty });
    post("select", sty[0], "set", { option: b.dataset.sty });
    showStyle();
  }));
}
// "1.2.0" > "1.1.10"; a pre-release like "1.1.3-dev" counts as older than "1.1.3"
const newer = (a = "", b = "") => {
  const p = (v) => v.split("-")[0].split(".").map(Number), x = p(a), y = p(b);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return !a.includes("-") && b.includes("-");
};
const val = (k) => (S[k] || {}).state;
function post(domain, name, action, params = {}) {
  const q = new URLSearchParams(params).toString();
  // ESPHome needs a request body on POSTs
  return fetch(`/${domain}/${encodeURIComponent(name)}/${action}${q ? "?" + q : ""}`, { method: "POST", body: "1" });
}
const setSw = (name, on) => post("switch", name, on ? "turn_on" : "turn_off");
const setNum = (name, v) => post("number", name, "set", { value: v });
const setText = (name, v) => post("text", name, "set", { value: v });

function sw(name, label, hint = "") {
  return `<div class=row><span>${label}${hint ? `<small>${hint}</small>` : ""}</span>
    <label class=sw><input type=checkbox data-sw="${name}"><i></i></label></div>`;
}
function slider(name, label, min, max, step) {
  return `<div class=row><span>${label} <small data-show="${name}"></small></span>
    <input type=range min=${min} max=${max} step=${step} data-num="${name}"></div>`;
}

function render() {
  const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 64 64"><defs><g id="rtvTv"><path d="M24 17 17 7M40 17 47 7" stroke="#8b8b93" stroke-width="2.6" stroke-linecap="round"/><rect x="6" y="16" width="52" height="33" rx="4" fill="#e6e6ea" stroke="#141418" stroke-width="1.6"/><rect x="10" y="20" width="44" height="25" rx="2" fill="#141418"/><path d="M12 26H52M12 32H52M12 38H52" stroke="#26262c" stroke-width="1.4"/><rect x="22" y="50" width="20" height="4" rx="1.5" fill="#e6e6ea" stroke="#141418" stroke-width="1.2"/></g><clipPath id="rtvL"><path d="M0 0H32V16L35 21 30 26 34 31 29 36 33 41 30 46 32 55V64H0Z"/></clipPath><clipPath id="rtvR"><path d="M64 0H32V16L35 21 30 26 34 31 29 36 33 41 30 46 32 55V64H64Z"/></clipPath></defs><g clip-path="url(#rtvL)" transform="translate(-2.5 -1.5) rotate(-4 32 32)"><use xlink:href="#rtvTv"/></g><g clip-path="url(#rtvR)" transform="translate(2.5 1.5) rotate(4 32 32)"><use xlink:href="#rtvTv"/></g></svg>`;  // docs/logo.svg: the ripped TV
  document.head.innerHTML = `<meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>rippedtv</title>
    <link rel=icon type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(LOGO)}"><style>${css}</style>`;
  document.body.innerHTML = `<main>
  <button id=gearBtn title=Settings aria-label="Open settings"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg></button>
  <nav class=links id=socials aria-label="rippedtv links"><!-- brand icons: Simple Icons, CC0 -->
  <a href="https://github.com/ddddaaaattttoooo/rippedtv" target="_blank" rel="noopener" title="GitHub" aria-label="GitHub"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg></a>
  <a href="https://gitlab.com/ddddaaaattttoooo/rippedtv" target="_blank" rel="noopener" title="GitLab" aria-label="GitLab"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="m23.6004 9.5927-.0337-.0862L20.3.9814a.851.851 0 0 0-.3362-.405.8748.8748 0 0 0-.9997.0539.8748.8748 0 0 0-.29.4399l-2.2055 6.748H7.5375l-2.2057-6.748a.8573.8573 0 0 0-.29-.4412.8748.8748 0 0 0-.9997-.0537.8585.8585 0 0 0-.3362.4049L.4332 9.5015l-.0325.0862a6.0657 6.0657 0 0 0 2.0119 7.0105l.0113.0087.03.0213 4.976 3.7264 2.462 1.8633 1.4995 1.1321a1.0085 1.0085 0 0 0 1.2197 0l1.4995-1.1321 2.4619-1.8633 5.006-3.7489.0125-.01a6.0682 6.0682 0 0 0 2.0094-7.003z"/></svg></a>
  <a href="https://discord.gg/gr4uwUyYTG" target="_blank" rel="noopener" title="Discord" aria-label="Discord"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg></a>
  <a href="https://ko-fi.com/ddddaaaattttoooo" target="_blank" rel="noopener" title="Support on Ko-fi" aria-label="Support on Ko-fi"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M11.351 2.715c-2.7 0-4.986.025-6.83.26C2.078 3.285 0 5.154 0 8.61c0 3.506.182 6.13 1.585 8.493 1.584 2.701 4.233 4.182 7.662 4.182h.83c4.209 0 6.494-2.234 7.637-4a9.5 9.5 0 0 0 1.091-2.338C21.792 14.688 24 12.22 24 9.208v-.415c0-3.247-2.13-5.507-5.792-5.87-1.558-.156-2.65-.208-6.857-.208m0 1.947c4.208 0 5.09.052 6.571.182 2.624.311 4.13 1.584 4.13 4v.39c0 2.156-1.792 3.844-3.87 3.844h-.935l-.156.649c-.208 1.013-.597 1.818-1.039 2.546-.909 1.428-2.545 3.064-5.922 3.064h-.805c-2.571 0-4.831-.883-6.078-3.195-1.09-2-1.298-4.155-1.298-7.506 0-2.181.857-3.402 3.012-3.714 1.533-.233 3.559-.26 6.39-.26m6.547 2.287c-.416 0-.65.234-.65.546v2.935c0 .311.234.545.65.545 1.324 0 2.051-.754 2.051-2s-.727-2.026-2.052-2.026m-10.39.182c-1.818 0-3.013 1.48-3.013 3.142 0 1.533.858 2.857 1.949 3.897.727.701 1.87 1.429 2.649 1.896a1.47 1.47 0 0 0 1.507 0c.78-.467 1.922-1.195 2.623-1.896 1.117-1.039 1.974-2.364 1.974-3.897 0-1.662-1.247-3.142-3.039-3.142-1.065 0-1.792.545-2.338 1.298-.493-.753-1.246-1.298-2.312-1.298"/></svg></a>
  </nav>
  <header><h1><a href="https://github.com/ddddaaaattttoooo/rippedtv" style="color:inherit;text-decoration:none;display:inline-flex;align-items:center;gap:8px"><span style="display:inline-flex" aria-hidden="true">${LOGO.replace("<svg ", '<svg width="30" height="30" ')}</span>rippedtv</a> <small id=fwVer style="font-size:13px;color:#7c7c84;font-weight:500"></small></h1><a class=btn href="/gallery">Gallery</a></header>
  <small id=updLog style="display:block;margin:-6px 0 10px;font-size:12px;color:#7c7c84"></small>
  <section class=card id=upd style="display:none"><div class=row><span><b id=updTitle></b><small id=updNote></small><span id=updSteps style="display:none"><i>Restarting</i><i id=updStep2>Updating</i><i>Done</i></span><span id=updBar style="display:none"><b></b></span></span>
    <button id=updGo>Install</button></div></section>

  <section class=card><div class=row style="padding:0 0 12px"><h2 style="margin:0">Clock face <span id=faceNow style="color:#fff;text-transform:none;letter-spacing:0"></span></h2>
    <span class=stylepick id=stylePick style="display:none"><button class=ghost id=styleBtn aria-haspopup=true aria-expanded=false>Style: <b id=styleNow></b> &#9662;</button>
      <ul class=style-list id=styleList hidden></ul></span></div><div class=faces>${FACES.map(([n, d], i) =>
    `<div class=face data-face="${n}"><img class=pv src="/gallery/pv?i=${i}&n=${encodeURIComponent(n)}" alt="" loading=lazy><b>${n}</b>${d}</div>`).join("")}</div>
    <div id=pomoRow style="display:none">
      <div class=row><span>Pomodoro<small>start, pause, or start over</small></span>
        <span><button class=ghost id=pomoReset>Reset</button> <button id=pomoGo>Start / pause</button></span></div>
      ${slider("Pomodoro focus (min)", "Focus minutes", 5, 60, 5)}${slider("Pomodoro break (min)", "Break minutes", 1, 30, 1)}</div>
    <p class=hint>Picture uses the photo marked "on clock" in Gallery.</p></section>
  <section class=card><h2>Screens</h2>
    <p class=hint style="margin:0 0 6px">Arrows change the order they take turns in.</p>
    <div id=scr style="display:flex;flex-direction:column">${SCREENS.map(([pg, n, l, h]) =>
      sw(n, l, h).replace("<div class=row>", `<div class=row data-pg=${pg}><span class=mv><button class=ghost data-up=${pg}>&#9650;</button><button class=ghost data-dn=${pg}>&#9660;</button></span>`)).join("")}
      <div id=msgRow style="padding:0 0 10px 34px"><div style="display:flex;gap:8px"><input type=text id=msg maxlength=120 style="flex:1" placeholder="Dinner's in the fridge"><button id=msgSend>Show</button></div>
        <p class=hint style="margin:4px 0 0">Shows right away, then takes turns with the others. <a href="#" id=msgClear style="color:#8b8b93">Clear</a></p></div></div>
    ${sw("Gallery shuffle", "Gallery shuffle", "pictures in random order")}
    ${slider("Slideshow: seconds per picture", "Gallery slideshow (s per picture, 0 = one per turn)", 0, 60, 1)}
    ${slider("Switch every (s)", "Next screen every", 2, 120, 1)}</section>


  <section class=card><h2>Dates</h2>
    <h3>Countdown</h3>
    <p class=hint style="margin:0 0 10px">One big date with its own screen, counting down the days, e.g. a trip.
      On the day it shows TODAY with confetti.</p>
    <div class=chips><button class=ghost id=cdNY>New Year</button><button class=ghost id=cdBday>Birthday</button></div>
    <div class=grid2><label>What<input type=text id=cdName maxlength=24 placeholder="Mom's birthday"></label>
      <label>When<input type=date id=cdDate></label></div>
    ${sw("Countdown yearly", "Repeat every year", "for birthdays and holidays")}
    <div class=row><span id=cdStatus class=hint style="margin:0"></span>
      <span><button class=ghost id=cdOff>Hide</button> <button id=cdSave>Save</button></span></div>
    <h3 style="margin-top:22px">Reminders</h3>
    <p class=hint style="margin:0 0 10px">Birthdays and dates that come back every year. The screen shows the next one,
      and TODAY with confetti on the day. Turn on Reminders in Screens.</p>
    <div class=grid2><label>When<input type=date id=remDate></label><label>What<input type=text id=remWhat maxlength=40 placeholder="Mom's birthday"></label></div>
    <div class=row><span id=remNote class=hint style="margin:0"></span><button id=remAdd>Add</button></div>
    <div id=remList></div>
    <label class=row style="gap:12px;margin-top:8px"><span>Public holidays</span><input type=text id=holCC maxlength=2 style="width:64px;text-transform:uppercase" placeholder="GE"><button class=ghost id=holAdd>Add</button></label>
    <p class=hint style="margin:0">Two-letter country code (GE, US, DE...). Adds this year's public holidays as reminders;
      holidays like Easter move each year, so add them again next year.</p></section>

  <section class=card><h2>Weather</h2>
    <label class=row style="gap:12px"><span>City</span><input type=text id=city maxlength=24 style="flex:1" placeholder="e.g. Tbilisi"><button id=citySave>Set</button></label>
    <p class=hint>Weather and clock time follow this city. Found: <span id=place class=ok>-</span></p>
    ${sw("Fahrenheit", "Temperature in °F")}${sw("Miles per hour", "Wind in mph")}
    ${sw("Rain alert", "Rain alert", "jumps to Rain soon when rain is coming within the hour")}</section>

  <section class=card><h2>World clocks</h2>
    <label class=row style="gap:12px"><span>City</span><input type=text id=wcCity maxlength=40 style="flex:1" placeholder="e.g. London"><button id=wcAdd>Add</button></label>
    <p class=hint id=wcNote style="margin:0 0 6px">Up to 3. Turn on World clocks in Screens.</p>
    <div id=wcList></div></section>

  <section class=card><h2>Stocks</h2>
    <label class=row style="gap:12px"><span>Symbols</span><input type=text id=stocks maxlength=40 style="flex:1" placeholder="AAPL NVDA BTC-USD"><button data-txt="Stocks" data-in=stocks>Set</button></label>
    <p class=hint style="margin:0">Up to 3, as written on Yahoo Finance, e.g. AAPL, TSLA. Crypto works too: BTC-USD, ETH-USD. Refreshes every 15 minutes.</p></section>

  <section class=card><h2>Currency</h2>
    <label class=row style="gap:12px"><span>Currencies</span><input type=text id=cur maxlength=20 style="flex:1" placeholder="USD GEL EUR"><button data-txt="Currency" data-in=cur>Set</button></label>
    <p class=hint style="margin:0">The first one is the base: "USD EUR GBP" shows what 1 USD is in EUR and GBP. Up to 3 after it.</p></section>  </main>
  <button id=pawBtn title="Your pet" aria-label="Open your pet" style="display:none"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true">
    <ellipse cx="6" cy="9" rx="2.2" ry="2.8"/><ellipse cx="10" cy="5.5" rx="2.2" ry="2.8"/><ellipse cx="14" cy="5.5" rx="2.2" ry="2.8"/><ellipse cx="18" cy="9" rx="2.2" ry="2.8"/>
    <path d="M12 11c-3.3 0-6.5 3.7-6.5 6.4 0 1.9 1.6 2.9 3.4 2.9 1.2 0 2-.6 3.1-.6s1.9.6 3.1.6c1.8 0 3.4-1 3.4-2.9 0-2.7-3.2-6.4-6.5-6.4z"/></svg></button>
  <aside id=setPanel aria-label=Settings hidden><div class=row style="padding:0 0 10px"><h2 style="margin:0">Settings</h2><button class=ghost id=setClose aria-label=Close>&#10005;</button></div>
  <section class=card><h2>Display</h2>
    ${slider("Brightness (%)", "Brightness", 5, 100, 5)}${sw("12-hour clock", "12-hour clock")}${sw("Week starts Sunday", "Week starts on Sunday", "calendar and progress")}${sw("Show seconds", "Show seconds", "on every clock face")}
    ${sw("Auto-update", "Auto-update", "installs new versions by itself at 03:30")}
    ${sw("Night mode", "Night mode", "dimmer screen at night, or off")}
    <div id=night>${slider("Night brightness (%, 0 = off)", "Night brightness (0 = screen off)", 0, 100, 5)}
      ${sw("Night from sunset to sunrise", "From sunset to sunrise", "follows the seasons, for your city")}
      <div class=row id=nightHours><span>From / until</span><span><select data-hour="Night from (hour)"></select> –
        <select data-hour="Night until (hour)"></select></span></div></div>
    <div class=row><span>Accent colour<small>highlights on every screen</small></span>
      <select data-select="Accent colour">${["Yellow", "Orange", "Red", "Pink", "Purple", "Blue", "Cyan", "Green", "White"].map((c) => `<option>${c}</option>`).join("")}</select></div></section>

  <section class=card><h2>Screen care</h2>
    ${sw("Pixel refresh", "Pixel refresh", "every night at 04:00, colours sweep the screen for 10 min with the light off, so still images can't stick")}
    <div class=row><span>Refresh now<small>10 min, with the light on so you can watch it</small></span><button class=ghost id=pxNow>Run</button></div>
    <div class=row><span>Screen test<small>one colour over the whole screen, to check it; off again after 30 min</small></span>
      <select data-select="Screen test">${["Off", "White", "Red", "Green", "Blue", "Black"].map((c) => `<option>${c}</option>`).join("")}</select></div></section>

  <section class=card><h2>Backup</h2>
    <div class=row><span>Settings<small>everything on this page, not the gallery pictures</small></span>
      <span><button class=ghost id=bkSave>Save to file</button> <button class=ghost id=bkLoad>Load file</button></span></div>
    <input type=file id=bkFile accept=".json,application/json" style="display:none"><p class=hint id=bkNote style="margin:0"></p></section>
</aside>
  <aside id=petPanel aria-label="Your pet" hidden><div class=row style="padding:0 0 10px"><h2 style="margin:0">Pixel pet</h2><button class=ghost id=petClose aria-label=Close>&#10005;</button></div>
    <canvas id=petCanvas width=240 height=200></canvas>
    <p id=petMood style="margin:0 0 10px;font-weight:600;text-align:center"></p>
    <p class=hint style="margin:0 0 10px">Your pet on the Pixel pet face. It starts as an egg and hatches into a random pet (10 kinds including a raccoon and a red panda, 15 colours, rarely gold). It gets hungry and bored over time, and sleeps at night or with the lights off.</p>
    <div class=petbars>${["food", "fun", "energy"].map((k) => `<label>${k}<span><b id=pet_${k}></b></span></label>`).join("")}</div>
    <div class=chips style="margin:12px 0"><button data-pet="Pet feed">Feed</button><button data-pet="Pet play">Play</button>
      <button data-pet="Pet cuddle">Cuddle</button><button class=ghost data-pet="Pet lights">Lights off / on</button><button class=ghost id=petEgg>New egg</button></div>
    <div class=grid2 style="margin-bottom:6px"><label>Kind<select data-select="Pet kind">${["Surprise me", "Blob", "Cat", "Bunny", "Ghost", "Frog", "Chick", "Bear", "Alien", "Raccoon", "Red panda"].map((c) => `<option>${c}</option>`).join("")}</select></label>
      <label>Colour<select data-select="Pet colour">${["Surprise me", "Pink", "Mint", "Sky", "Lemon", "Lilac", "Peach", "White", "Coral", "Gold", "Grey", "Brown", "Cinnamon", "Blonde", "Black", "Rust"].map((c) => `<option>${c}</option>`).join("")}</select></label></div>
    <label class=row style="gap:12px"><span>Name</span><input type=text id=petName maxlength=12 style="flex:1" placeholder="Mochi"><button data-txt="Pet name" data-in=petName>Set</button></label>
    <p class=hint id=petNote style="margin:0"></p></aside>`;

  document.querySelectorAll("[data-hour]").forEach((s) => {
    s.innerHTML = [...Array(24).keys()].map((h) => `<option value=${h}>${String(h).padStart(2, "0")}:00</option>`).join("");
    s.onchange = () => setNum(s.dataset.hour, s.value);
  });
  document.querySelectorAll("[data-sw]").forEach((i) => (i.onchange = async () => {
    await setSw(i.dataset.sw, i.checked);
  }));
  document.querySelectorAll("[data-num]").forEach((i) => {
    i.oninput = () => (document.querySelector(`[data-show="${i.dataset.num}"]`).textContent = i.value);
    i.onchange = () => setNum(i.dataset.num, i.value);
  });
  document.querySelectorAll("[data-select]").forEach((s) => (s.onchange = () => post("select", s.dataset.select, "set", { option: s.value })));
  document.querySelectorAll("[data-face]").forEach((f) => (f.onclick = () => post("select", "Clock face", "set", { option: f.dataset.face })));
  document.querySelectorAll("[data-up]").forEach((b) => (b.onclick = () => move(+b.dataset.up, -1)));
  document.querySelectorAll("[data-dn]").forEach((b) => (b.onclick = () => move(+b.dataset.dn, 1)));
  $("#gearBtn").onclick = () => ($("#setPanel").hidden = false);
  $("#setClose").onclick = () => ($("#setPanel").hidden = true);
  $("#pxNow").onclick = () => { post("button", "Pixel refresh now", "press"); $("#pxNow").textContent = "Running"; setTimeout(() => ($("#pxNow").textContent = "Run"), 600000); };
  $("#pawBtn").onclick = () => { $("#petPanel").hidden = false; showPaw(); };
  $("#petClose").onclick = () => { $("#petPanel").hidden = true; showPaw(); };
  requestAnimationFrame(drawPet);
  $("#styleBtn").onclick = (e) => {
    e.stopPropagation();
    $("#styleList").hidden = !$("#styleList").hidden;
    $("#styleBtn").setAttribute("aria-expanded", !$("#styleList").hidden);
  };
  document.addEventListener("click", (e) => { if (!$("#stylePick").contains(e.target)) $("#styleList").hidden = true; });
  document.querySelectorAll("[data-pet]").forEach((b) => (b.onclick = () => {
    post("button", b.dataset.pet, "press");
    const k = { "Pet feed": 1, "Pet play": 2, "Pet cuddle": 3 }[b.dataset.pet];
    if (k) { petLocal = k; petLocalUntil = Date.now() + 4000; }
  }));
  $("#petEgg").onclick = () => {
    if (!confirm("Start over with a new egg? Your current pet leaves for good.")) return;
    post("button", "Pet new egg", "press");
    $("#petNote").textContent = "A new egg! It hatches in about 10 minutes, into a random pet.";
  };
  $("#pomoGo").onclick = () => post("button", "Pomodoro start or pause", "press");
  $("#pomoReset").onclick = () => post("button", "Pomodoro reset", "press");
  $("#updGo").onclick = () => {
    post("button", "Install update", "press");  // the screen restarts into update mode and does the rest itself
    $("#updGo").disabled = true;
    $("#updNote").textContent = "The screen restarts and updates by itself (about 2 minutes). This page refreshes when it's done.";
    localStorage.updFrom = $("#fwVer").textContent.slice(1);
    localStorage.updAt = Date.now();
    waitForUpdate(Date.now());
  };
  document.querySelectorAll("[data-txt]").forEach((b) => (b.onclick = (e) => {
    e.preventDefault();
    setText(b.dataset.txt, $("#" + b.dataset.in).value.trim());
  }));
  $("#remAdd").onclick = () => {
    const d = $("#remDate").value, w = $("#remWhat").value.replace(/;/g, ",").trim();
    if (!d || !w) return ($("#remNote").textContent = "Pick a date and write what it is.");
    const list = reminders();
    list.push([d.slice(5), w]);
    if (!saveReminders(list)) return ($("#remNote").textContent = "Too many: remove one first.");
    $("#remWhat").value = ""; $("#remNote").textContent = "";
  };
  $("#msgSend").onclick = () => setText("Message", $("#msg").value.trim());
  $("#msgClear").onclick = (e) => { e.preventDefault(); $("#msg").value = ""; setText("Message", ""); };
  $("#wcAdd").onclick = async () => {
    const q = $("#wcCity").value.trim(), list = world();
    if (!q) return;
    if (list.length >= 3) return ($("#wcNote").textContent = "3 cities at most: remove one first.");
    try {
      const j = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(q)}`)).json();
      const c = j.results && j.results[0];
      if (!c) return ($("#wcNote").textContent = `Couldn't find "${q}".`);
      list.push([c.name.slice(0, 15).replace(/[|;]/g, " "), c.latitude.toFixed(2), c.longitude.toFixed(2)]);
      saveWorld(list);
      $("#wcCity").value = ""; $("#wcNote").textContent = `Added ${c.name}, ${c.country || ""}.`;
    } catch (e) { $("#wcNote").textContent = "No internet on this device/browser?"; }
  };
  $("#holAdd").onclick = async () => {
    const cc = $("#holCC").value.trim().toUpperCase(), y = new Date().getFullYear();
    if (!/^[A-Z]{2}$/.test(cc)) return ($("#remNote").textContent = "Type a two-letter country code.");
    try {
      const r = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${y}/${cc}`);
      if (!r.ok) return ($("#remNote").textContent = `No holiday list for ${cc}.`);
      const list = reminders(), have = new Set(list.map(([d, w]) => `${d} ${w}`));
      let added = 0, full = false;
      for (const h of await r.json()) {
        const item = [h.date.slice(5), h.name.replace(/;/g, ",")];
        if (!h.global || have.has(item.join(" "))) continue;
        list.push(item);
        if (list.map(([d, w]) => `${d} ${w}`).join("; ").length > 250) { list.pop(); full = true; break; }
        have.add(item.join(" ")); added++;
      }
      saveReminders(list);
      $("#remNote").textContent = `Added ${added} holidays${full ? " (list full: the rest didn't fit)" : ""}.`;
    } catch (e) { $("#remNote").textContent = "No internet on this device/browser?"; }
  };
  $("#bkSave").onclick = () => {
    const keep = Object.entries(S).filter(([k]) => /^(switch|number|select|text|datetime)\//.test(k)).map(([k, v]) => [k, v.state]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ rippedtv: 1, settings: Object.fromEntries(keep) }, null, 1)], { type: "application/json" }));
    a.download = `rippedtv-settings-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  $("#bkLoad").onclick = () => $("#bkFile").click();
  $("#bkFile").onchange = async () => {
    try {
      const j = JSON.parse(await $("#bkFile").files[0].text());
      if (!j.settings) throw 0;
      let n = 0;
      for (const [k, v] of Object.entries(j.settings)) {
        const [dom, ...rest] = k.split("/"), name = rest.join("/");
        if (dom === "switch") await setSw(name, v === "ON");
        else if (dom === "number") await setNum(name, parseFloat(v));
        else if (dom === "select") await post("select", name, "set", { option: v });
        else if (dom === "text") await setText(name, v);
        else if (dom === "datetime" && v) await post("datetime", name, "set", { value: v });
        else continue;
        n++;
        await new Promise((ok) => setTimeout(ok, 150));  // one at a time: the screen has little RAM
      }
      $("#bkNote").textContent = `Loaded ${n} settings.`;
    } catch (e) { $("#bkNote").textContent = "That isn't a rippedtv settings file."; }
  };
  $("#citySave").onclick = () => setText("City (weather + time)", $("#city").value.trim());

  // countdown
  const pad = (n) => String(n).padStart(2, "0");
  $("#cdNY").onclick = () => {
    $("#cdName").value = "New Year";
    $("#cdDate").value = `${new Date().getFullYear() + 1}-01-01`;
    $("#cdSave").click();
  };
  $("#cdBday").onclick = () => {
    $("#cdName").value = $("#cdName").value || "Birthday";
    const y = document.querySelector('[data-sw="Countdown yearly"]');
    if (!y.checked) { y.checked = true; setSw("Countdown yearly", true); }
    $("#cdDate").focus();
    $("#cdStatus").textContent = "Pick the date, then Save.";
  };
  $("#cdSave").onclick = async () => {
    const d = $("#cdDate").value;
    if (!d) return ($("#cdStatus").textContent = "Pick a date first.");
    await setText("Countdown name", $("#cdName").value.trim());
    await post("datetime", "Countdown until", "set", { value: `${d} 00:00:00` });
    await setSw("Show countdown", true);
    $("#cdStatus").textContent = "Saved.";
  };
  $("#cdOff").onclick = () => setSw("Show countdown", false);
}

function cdStatus() {
  const v = val("datetime/Countdown until") || "";
  if (!/^\d{4}-\d\d-\d\d/.test(v) || v.startsWith("0-") || v.startsWith("0000")) return "Not set yet.";
  let t = new Date(v.slice(0, 10) + "T00:00:00");
  if (val("switch/Countdown yearly") === "ON") while (t.getTime() + 864e5 <= Date.now()) t.setFullYear(t.getFullYear() + 1);
  const days = Math.ceil((t - Date.now()) / 864e5);
  if (days <= 0) return days > -1 ? "It's today!" : "Already passed.";
  return `${days} day${days == 1 ? "" : "s"} to go (${t.toDateString()}).` +
    (val("switch/Show countdown") === "ON" ? "" : " Hidden: turn on Countdown in Screens.");
}

function update(id) {
  const st = val(id), [dom, name] = [id.slice(0, id.indexOf("/")), id.slice(id.indexOf("/") + 1)];
  if (dom === "switch") {
    const i = document.querySelector(`[data-sw="${name}"]`);
    if (i) i.checked = st === "ON";
    if (name === "Night mode") $("#night").style.display = st === "ON" ? "" : "none";
    if (name === "Night from sunset to sunrise") $("#nightHours").style.display = st === "ON" ? "none" : "";
  } else if (dom === "number") {
    const i = document.querySelector(`[data-num="${name}"]`), s = document.querySelector(`[data-hour="${name}"]`);
    if (i && document.activeElement !== i) { i.value = parseFloat(st); i.oninput(); }
    if (s) s.value = parseInt(st);
  } else if (dom === "select" && name === "Clock face") {
    document.querySelectorAll("[data-face]").forEach((f) => f.classList.toggle("on", f.dataset.face === st));
    $("#faceNow").textContent = "· " + st;
    showStyle();
    showPaw();
    $("#pomoRow").style.display = st === "Pomodoro" ? "" : "none";
  } else if (dom === "select" && Object.values(STYLES).some(([n]) => n === name)) {
    showStyle();
  } else if (dom === "select") {
    const s = document.querySelector(`[data-select="${name}"]`);
    if (s) s.value = st;
  } else if (dom === "sensor" && name.startsWith("Pet ")) {
    const b = $("#pet_" + name.slice(4)), v = parseFloat(st) || 0;
    if (b) { b.style.width = v + "%"; b.style.background = v < 20 ? "#ff5a5a" : ""; }
  } else if (dom === "text" && name === "Page order") {
    showOrder();
  } else if (dom === "text") {
    const i = name === "Countdown name" ? $("#cdName") : name.startsWith("City") ? $("#city")
      : name === "Stocks" ? $("#stocks") : name === "Currency" ? $("#cur") : name === "Pet name" ? $("#petName") : null;
    if (name === "Reminders") showReminders();
    if (name === "World clocks") showWorld();
    if (name === "Message" && document.activeElement !== $("#msg")) $("#msg").value = st;
    if (i && document.activeElement !== i) i.value = st;
  } else if (dom === "text_sensor" && name === "Firmware version") {
    $("#fwVer").textContent = "v" + st;
    checkGitHub(st);
  } else if (dom === "text_sensor" && name === "Last update") {
    $("#updLog").textContent = st ? "Last update: " + st : "";
  } else if (dom === "text_sensor" && name === "Weather location") {
    $("#place").textContent = st || "-";
  } else if (dom === "update") {
    const d = S[id], busy = st === "INSTALLING";
    const avail = st === "UPDATE AVAILABLE" && newer(d.value, d.current_version);  // never offer a downgrade
    if (!avail && !busy && ghNew) return;  // the screen's own check can fail (low memory); the browser's found one
    $("#upd").style.display = avail || busy ? "" : "none";
    if (avail || busy) $("#updTitle").textContent = `Update to v${d.value}`;
    if (avail) $("#updNote").textContent = d.summary || "A new version is on GitHub.";
    if (busy) { $("#updGo").disabled = true; $("#updNote").textContent = "Installing… don't unplug the screen."; }
  } else if (dom === "datetime") {
    if (/^\d{4}-\d\d-\d\d/.test(st) && document.activeElement !== $("#cdDate")) $("#cdDate").value = st.slice(0, 10);
  }
  if (id.includes("ountdown")) $("#cdStatus").textContent = cdStatus();
}

// The screen checks GitHub itself, but that HTTPS check can run out of memory on the C2. So the browser checks too
// (GitHub's API allows it) and shows Install; Install restarts the screen into update mode, which has the memory.
let ghNew = null, ghAsked = false;
async function checkGitHub(cur) {
  if (ghAsked || !cur) return;
  ghAsked = true;
  try {
    const r = await (await fetch("https://api.github.com/repos/ddddaaaattttoooo/rippedtv/releases/latest")).json();
    const v = (r.tag_name || "").replace(/^v/, "");
    if (!newer(v, cur)) return;
    ghNew = v;
    if ($("#updGo").disabled) return;  // already installing
    $("#upd").style.display = "";
    $("#updTitle").textContent = `Update to v${v}`;
    $("#updNote").textContent = "A new version is on GitHub.";
  } catch (e) {}  // offline or rate-limited: the screen's own check still runs
}

// after "Install update": poll until the screen runs a new version or logs a failure, then reload
async function waitForUpdate(t0) {
  const get = (n) => fetch(`/text_sensor/${encodeURIComponent(n)}`, { cache: "no-store" }).then((r) => r.json()).then((j) => j.state);
  // few requests: each one costs the screen RAM it needs for the download
  const step = (n) => document.querySelectorAll("#updSteps i").forEach((e, k) => (e.className = k < n ? "on" : ""));
  $("#updSteps").style.display = "";
  step(1);  // restarting
  await new Promise((ok) => setTimeout(ok, 20000));
  step(2);  // updating
  $("#updBar").style.display = "block";
  for (;;) {
    await new Promise((ok) => setTimeout(ok, 3000));
    try {  // live progress (update mode only; normal firmware answers 404)
      const r = await fetch("/upd", { cache: "no-store" });
      if (r.ok) {
        const [p, st] = (await r.text()).split(" ");
        $("#updStep2").textContent = st === "downloading" ? `Downloading ${Math.max(0, p)}%` : st[0].toUpperCase() + st.slice(1);
        $("#updBar b").style.width = Math.max(0, p) + "%";
        if (st !== "failed" && st !== "installed") continue;  // still busy: keep watching
      }
    } catch (e) {}
    try {
      const v = await get("Firmware version");
      const log = v !== localStorage.updFrom ? "" : await get("Last update").catch(() => "");
      if (v !== localStorage.updFrom || /gave up|try 3/.test(log) || Date.now() - t0 > 420000) { step(3); return location.reload(); }
    } catch (e) {}  // busy or restarting
  }
}
// on the reload: say whether it worked
function updateResult() {
  const from = localStorage.updFrom, v = val("text_sensor/Firmware version");
  if (!from || v === undefined) return;
  const at = +localStorage.updAt || 0;  // reloaded mid-install: keep waiting instead of judging too early
  if (v === from && Date.now() - at < 420000 && !/gave up|try 3/.test(val("text_sensor/Last update") || "")) {
    $("#upd").style.display = ""; $("#updGo").disabled = true;
    return waitForUpdate(at);
  }
  delete localStorage.updFrom;
  const ok = v !== from, d = document.createElement("div");
  d.style.cssText = "position:fixed;inset:0;background:#000a;display:flex;align-items:center;justify-content:center;z-index:9";
  d.innerHTML = `<div class=card style="max-width:340px;text-align:center"><h1 style="margin-bottom:8px">${ok ? "Update installed" : "Update failed"}</h1>
    <p style="color:#9a9aa2;margin:0 0 16px">${ok ? `Now on v${v}.` : `Still on v${v}. ${val("text_sensor/Last update") || ""}`}</p><button class=btn>OK</button></div>`;
  d.querySelector("button").onclick = () => d.remove();
  document.body.append(d);
}

document.addEventListener("DOMContentLoaded", () => {
  render();
  setTimeout(updateResult, 2500);  // states arrive over /events first
  const es = new EventSource("/events");
  es.addEventListener("state", (e) => {
    const d = JSON.parse(e.data);
    S[d.id] = Object.assign(S[d.id] || {}, d);  // state events drop the detail fields
    update(d.id);
  });
});
