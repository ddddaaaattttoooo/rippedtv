// SmallTV settings page. ESPHome serves this as /0.js on its index page; it replaces the page with
// our own UI and talks to the same REST API (POST /<domain>/<name>/<action>) and /events stream.
const S = {};  // "domain/Name" -> state from /events
const css = `
:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;background:#0e0e10;color:#e8e8e8;font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:560px;margin:0 auto;padding:28px 18px 60px}
header{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}
h1{font-size:24px;margin:0;letter-spacing:.5px}h2{font-size:13px;text-transform:uppercase;letter-spacing:1.5px;color:#8b8b93;margin:0 0 12px;font-weight:600}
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
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.grid2 label{font-size:13px;color:#8b8b93}.grid2 input{width:100%;margin-top:4px}`;

// [option name, description]
const FACES = [
  ["Stock", "time, date, weather"], ["Picture", "your picture behind the time"],
  ["Analog", "watch hands, smooth seconds"], ["Words", "\"it is half past ten\""], ["Big", "huge digits only"],
  ["Terminal", "green shell prompt"], ["Nixie", "glowing retro tubes"], ["Flip", "split-flap cards"],
  ["LED", "old alarm clock"], ["Matrix", "falling green code"], ["Spin", "your picture, slowly turning"],
  ["Moon", "tonight's moon, sunrise, sunset"], ["Pomodoro", "25 min focus timer"],
  ["Sun arc", "the sun crossing the sky, daylight left"], ["Tetris", "blocks drop into the time"],
  ["Hourglass", "sand runs through the hour"], ["Orbit", "planets circle the time"], ["Plant", "grows by day, sleeps at night"],
];

const $ = (q) => document.querySelector(q);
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
  document.head.innerHTML = `<meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>SmallTV</title><style>${css}</style>`;
  document.body.innerHTML = `<main>
  <header><h1><a href="https://github.com/ddddaaaattttoooo/rippedtv" style="color:inherit;text-decoration:none">rippedtv</a> <small id=fwVer style="font-size:13px;color:#7c7c84;font-weight:500"></small></h1><a class=btn href="/gallery">Gallery</a></header>
  <section class=card id=upd style="display:none"><div class=row><span><b id=updTitle></b><small id=updNote></small></span>
    <button id=updGo>Install</button></div></section>

  <section class=card><h2>Clock face <span id=faceNow style="color:#fff;text-transform:none;letter-spacing:0"></span></h2><div class=faces>${FACES.map(([n, d], i) =>
    `<div class=face data-face="${n}"><img class=pv src="/gallery/pv?i=${i}" alt="" loading=lazy><b>${n}</b>${d}</div>`).join("")}</div>
    <div id=flipRow class=row style="display:none"><span>Flip layout<small>one row, or hours over minutes</small></span>
      <select data-select="Flip layout"><option>Horizontal</option><option>Vertical</option></select></div>
    <div id=ledRow class=row style="display:none"><span>LED colour</span>
      <select data-select="LED colour">${["Red", "Green", "Blue", "Amber", "White"].map((c) => `<option>${c}</option>`).join("")}</select></div>
    <div id=pomoRow style="display:none">
      <div class=row><span>Pomodoro<small>start, pause, or start over</small></span>
        <span><button class=ghost id=pomoReset>Reset</button> <button id=pomoGo>Start / pause</button></span></div>
      ${slider("Pomodoro focus (min)", "Focus minutes", 5, 60, 5)}${slider("Pomodoro break (min)", "Break minutes", 1, 30, 1)}</div>
    <div id=spinRow style="display:none">${slider("Spin: seconds per turn", "Spin speed (seconds per turn)", 1, 30, 1)}</div>
    <p class=hint>Picture and Spin use the photo marked "on clock" in Gallery.</p></section>

  <section class=card><h2>Screens</h2>
    ${sw("Show clock", "Clock")}${sw("Show weather", "Weather", "animated sky, temperature, wind")}
    ${sw("Show GIFs & photos", "Gallery", "your pictures, one per turn")}${sw("Show countdown", "Countdown", "set it up below")}
    ${sw("Show air quality", "Air quality", "AQI, fine dust, UV, pollen")}${sw("Show rain soon", "Rain soon", "rain in the next 2 hours")}
    ${sw("Show calendar", "Calendar", "this month, today marked")}${sw("Show year progress", "Progress", "day, week, month, year")}
    ${sw("Show weekend countdown", "Weekend", "time until Friday evening")}${sw("Show fact of the day", "Fact of the day")}
    ${sw("Show word of the day", "Word of the day")}${sw("Show device info", "Device info", "IP, Wi-Fi signal, uptime")}
    ${slider("Switch every (s)", "Next screen every", 2, 120, 1)}</section>

  <section class=card><h2>Countdown</h2>
    <p class=hint style="margin:0 0 10px">Counts the days to something on its own screen, e.g. a birthday or a trip.
      On the day it shows TODAY with confetti.</p>
    <div class=chips><button class=ghost id=cdNY>New Year</button><button class=ghost id=cdBday>Birthday</button></div>
    <div class=grid2><label>What<input type=text id=cdName maxlength=24 placeholder="Mom's birthday"></label>
      <label>When<input type=date id=cdDate></label></div>
    ${sw("Countdown yearly", "Repeat every year", "for birthdays and holidays")}
    <div class=row><span id=cdStatus class=hint style="margin:0"></span>
      <span><button class=ghost id=cdOff>Hide</button> <button id=cdSave>Save</button></span></div></section>

  <section class=card><h2>Display</h2>
    ${slider("Brightness (%)", "Brightness", 5, 100, 5)}${sw("12-hour clock", "12-hour clock")}${sw("Week starts Sunday", "Week starts on Sunday", "calendar and progress")}${sw("Show seconds", "Show seconds", "on every clock face")}
    ${sw("Night mode", "Night mode", "dimmer screen at night")}
    <div id=night>${slider("Night brightness (%, 0 = off)", "Night brightness", 0, 100, 5)}
      <div class=row><span>From / until</span><span><select data-hour="Night from (hour)"></select> –
        <select data-hour="Night until (hour)"></select></span></div></div></section>

  <section class=card><h2>Location</h2>
    <label class=row style="gap:12px"><span>City</span><input type=text id=city maxlength=24 style="flex:1" placeholder="e.g. Tbilisi"><button id=citySave>Set</button></label>
    <p class=hint>Weather and clock time follow this city. Found: <span id=place class=ok>-</span></p>
    ${sw("Fahrenheit", "Temperature in °F")}${sw("Miles per hour", "Wind in mph")}</section>
  </main>`;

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
  $("#pomoGo").onclick = () => post("button", "Pomodoro start or pause", "press");
  $("#pomoReset").onclick = () => post("button", "Pomodoro reset", "press");
  $("#updGo").onclick = () => {
    post("button", "Install update", "press");  // the screen restarts into update mode and does the rest itself
    $("#updGo").disabled = true;
    $("#updNote").textContent = "The screen restarts and updates by itself (about 2 minutes). You can close this page.";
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
  } else if (dom === "number") {
    const i = document.querySelector(`[data-num="${name}"]`), s = document.querySelector(`[data-hour="${name}"]`);
    if (i && document.activeElement !== i) { i.value = parseFloat(st); i.oninput(); }
    if (s) s.value = parseInt(st);
  } else if (dom === "select" && name === "Clock face") {
    document.querySelectorAll("[data-face]").forEach((f) => f.classList.toggle("on", f.dataset.face === st));
    $("#faceNow").textContent = "· " + st;
    $("#spinRow").style.display = st === "Spin" ? "" : "none";
    $("#flipRow").style.display = st === "Flip" ? "" : "none";
    $("#ledRow").style.display = st === "LED" ? "" : "none";
    $("#pomoRow").style.display = st === "Pomodoro" ? "" : "none";
  } else if (dom === "select") {
    const s = document.querySelector(`[data-select="${name}"]`);
    if (s) s.value = st;
  } else if (dom === "text") {
    const i = name === "Countdown name" ? $("#cdName") : name.startsWith("City") ? $("#city") : null;
    if (i && document.activeElement !== i) i.value = st;
  } else if (dom === "text_sensor" && name === "Firmware version") {
    $("#fwVer").textContent = "v" + st;
  } else if (dom === "text_sensor" && name === "Weather location") {
    $("#place").textContent = st || "-";
  } else if (dom === "update") {
    const d = S[id], avail = st === "UPDATE AVAILABLE", busy = st === "INSTALLING";
    $("#upd").style.display = avail || busy ? "" : "none";
    if (avail || busy) $("#updTitle").textContent = `Update to v${d.value}`;
    if (avail) $("#updNote").textContent = d.summary || "A new version is on GitHub.";
    if (busy) { $("#updGo").disabled = true; $("#updNote").textContent = "Installing… don't unplug the screen."; }
  } else if (dom === "datetime") {
    if (/^\d{4}-\d\d-\d\d/.test(st) && document.activeElement !== $("#cdDate")) $("#cdDate").value = st.slice(0, 10);
  }
  if (id.includes("ountdown")) $("#cdStatus").textContent = cdStatus();
}

document.addEventListener("DOMContentLoaded", () => {
  render();
  const es = new EventSource("/events");
  es.addEventListener("state", (e) => {
    const d = JSON.parse(e.data);
    S[d.id] = Object.assign(S[d.id] || {}, d);  // state events drop the detail fields
    update(d.id);
  });
});
