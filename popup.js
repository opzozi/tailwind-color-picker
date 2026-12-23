import { TAILWIND_DEFAULT_PALETTE, findNearestTailwindColor, normalizeHex, hexToRgb, hexToLab, rgbToHsl } from "./utils/colors.js";
import { V4 } from "./utils/v4.js";

const $ = id => document.getElementById(id);
const standalone = new URLSearchParams(location.search).has("window");
const storage = chrome.storage.local;
const state = { lastPick: null, pickHistory: [], palette: "4", prefix: "bg" };
let toastTimer;

document.body.classList.toggle("window", standalone);
$("open").hidden = standalone;
$("version").textContent = "v" + chrome.runtime.getManifest().version;

function notify(message) {
  $("toast").textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").textContent = "", 2000);
}

function render() {
  const hex = state.lastPick?.hex ?? "#635bff";
  const palette = state.palette === "3" ? TAILWIND_DEFAULT_PALETTE : V4;
  const match = findNearestTailwindColor(hex, palette, { prefix: state.prefix });
  const rgb = hexToRgb(hex);
  const { h, s, l } = rgbToHsl(rgb);
  $("palette").value = state.palette;
  $("prefix").value = state.prefix;
  $("hex").value = hex.toUpperCase();
  $("swatch").style.backgroundColor = hex;
  $("swatch").style.color = hexToLab(hex).L > 49.4 ? "#000" : "#fff";
  $("rgb").textContent = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  $("hsl").textContent = `hsl(${h}, ${s}%, ${l}%)`;
  $("className").textContent = match.className;
  $("nearest").style.backgroundColor = match.nearestHex;
  $("nearest").title = match.nearestHex.toUpperCase();
  $("distance").textContent = match.distance === 0 ? "Exact match" : "ΔE " + match.distance.toFixed(2);
  $("distance").classList.toggle("exact", match.distance === 0);
  $("distance").title = "CIE76 color difference · Lower is closer";
  $("clear").hidden = !state.pickHistory.length;
  $("recent").replaceChildren();
  for (const item of state.pickHistory) {
    const button = document.createElement("button");
    button.style.backgroundColor = item.hex;
    button.title = "Restore " + item.hex.toUpperCase();
    button.setAttribute("aria-label", button.title);
    button.onclick = () => update({ lastPick: { hex: item.hex } });
    $("recent").append(button);
  }
  if (!state.pickHistory.length) $("recent").textContent = "Your last five picks will appear here.";
}

function update(changes) {
  Object.assign(state, changes);
  render();
  storage.set(changes).catch(() => notify("Could not save changes"));
}

function choose(value) {
  const hex = normalizeHex(value);
  const pick = { hex };
  const previous = state.pickHistory.filter(item => item.hex !== hex);
  update({ lastPick: pick, pickHistory: [pick, ...previous].slice(0, 5) });
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    notify("Copied " + text);
  } catch {
    notify("Clipboard unavailable");
  }
}

async function pick() {
  if ($("pick").disabled) return;
  if (!window.EyeDropper) return notify("EyeDropper unavailable. Enter a HEX color.");
  $("pick").disabled = true;
  $("pick").querySelector("span").textContent = "Picking…";
  try {
    const { sRGBHex } = await new EyeDropper().open();
    choose(sRGBHex);
    if (standalone) await copy($("className").textContent);
  } catch (error) {
    if (error.name !== "AbortError") notify("Could not pick color");
  } finally {
    $("pick").disabled = false;
    $("pick").querySelector("span").textContent = "Pick color";
  }
}

$("pick").onclick = pick;
$("open").onclick = () => chrome.runtime.sendMessage({ type: "open-picker" });
$("clear").onclick = () => update({ pickHistory: [] });
for (const id of ["prefix", "palette"]) {
  $(id).onchange = () => update({ [id]: $(id).value });
}
for (const button of document.querySelectorAll("[data-copy]")) {
  button.onclick = () => {
    const target = $(button.dataset.copy);
    if (target === $("hex") && !target.reportValidity()) return;
    copy(target.value ?? target.textContent);
  };
}
$("hex").onfocus = () => $("hex").select();
$("edit").onsubmit = event => {
  event.preventDefault();
  $("hex").blur();
};
$("hex").onchange = () => {
  if ($("hex").validity.valid) choose($("hex").value);
  else {
    render();
    notify("Enter 3 or 6 HEX digits");
  }
};
document.addEventListener("keydown", event => {
  if (standalone && event.target === document.body && ["Enter", " "].includes(event.key)) {
    event.preventDefault();
    if (!event.repeat) pick();
  }
});

const defaults = { ...state };
Object.assign(state, await storage.get(Object.keys(state)));
render();
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  let changed = false;
  for (const key of Object.keys(state)) {
    if (changes[key]) {
      state[key] = changes[key].newValue ?? defaults[key];
      changed = true;
    }
  }
  if (changed) render();
});
