import { formats } from "./formats.js";
import { searchableFormat } from "./searchable-format.js";
import { initializeHistory, saveConversion } from "./history.js";
import { populateFormatMenu } from "./format-menu.js";
import { loadPreferences } from "./preferences.js";
import { initializeFormatStrip } from "./format-strip.js";
import "./sidebar.js";

const form = document.querySelector("form");
const from = document.querySelector("#from");
const to = document.querySelector("#to");
const fileInput = document.querySelector("#file");
const fileLabel = document.querySelector("#file-label");
const pasteLabel = document.querySelector("#paste-label");
const source = document.querySelector("#source");
const luaReader = document.querySelector("#lua-reader");
const luaWriter = document.querySelector("#lua-writer");
const download = document.querySelector("#download");
const status = document.querySelector("#status");
const button = document.querySelector("#convert");
const swap = document.querySelector("#swap-formats");
const swapHint = document.querySelector("#swap-hint");
const inputExtensions = new Map([
  ["json", "json"], ["xml", "xml"],
]);

for (const [id, [, directions, extensions]] of Object.entries(formats)) {
  if (id === "lua" || !directions.includes("r")) continue;
  for (const extension of extensions.split(" ")) {
    if (!inputExtensions.has(extension)) inputExtensions.set(extension, id);
  }
}
const defaults = loadPreferences();
populateFormatMenu(from, "r", defaults.from);
populateFormatMenu(to, "w", defaults.to);
const fromPicker = searchableFormat(from);
const toPicker = searchableFormat(to);
const formatShortcuts = initializeFormatStrip(id => {
  const select = formats[id][1].includes("w") ? to : from;
  if (select.value === id) return;
  select.value = id;
  select.dispatchEvent(new Event("input", { bubbles: true }));
  select.dispatchEvent(new Event("change", { bubbles: true }));
});

function requiresFile(id) {
  const options = formats[id][3];
  return Boolean(options?.fileOnly || options?.mime);
}

let worker;
let filename;
let outputFile;
let outputUrl;

function clearOutput() {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  outputFile = undefined;
  outputUrl = undefined;
  download.removeAttribute("href");
  download.hidden = true;
  status.textContent = "";
}

function setBusy(busy) {
  fromPicker.setDisabled(busy);
  toPicker.setDisabled(busy);
  for (const field of [from, to, fileInput, source, luaReader, luaWriter, button, ...formatShortcuts]) field.disabled = busy;
  updateSwap();
}

function updateSwap() {
  const [inputName, inputDirections] = formats[from.value];
  const [outputName, outputDirections] = formats[to.value];
  const reason = !inputDirections.includes("w") ? inputName + " is input-only."
    : !outputDirections.includes("r") ? outputName + " is output-only."
    : "";
  swap.disabled = button.disabled || Boolean(reason) || from.value === to.value;
  swap.title = reason || (from.value === to.value ? "Choose two different formats" : "Swap formats");
  swapHint.hidden = !reason;
  swapHint.textContent = reason;
}

function updateInput() {
  pasteLabel.hidden = requiresFile(from.value) || Boolean(fileInput.files[0]);
  luaReader.parentElement.hidden = from.value !== "lua";
  luaWriter.parentElement.hidden = to.value !== "lua";
  updateSwap();
}

function fileChanged() {
  const extension = fileInput.files[0]?.name.split(".").pop().toLowerCase();
  if (inputExtensions.has(extension)) from.value = inputExtensions.get(extension);
  fromPicker.sync();
  updateInput();
}

function setInputFile(file) {
  const transfer = new DataTransfer();
  transfer.items.add(file);
  fileInput.files = transfer.files;
}

function useHistoryFile(file, inputFormat) {
  if (button.disabled) return false;
  setInputFile(file);
  from.value = inputFormat;
  fromPicker.sync();
  clearOutput();
  updateInput();
  status.textContent = "Using " + file.name + " as input.";
  location.hash = "#convert-page";
  return true;
}

initializeHistory(useHistoryFile);

function finish({ output, warnings, error }) {
  setBusy(false);
  if (error) {
    status.textContent = error;
    return;
  }
  outputFile = new File([output], filename, { type: output.type });
  outputUrl = URL.createObjectURL(outputFile);
  download.href = outputUrl;
  download.download = filename;
  download.textContent = "Download " + filename;
  download.hidden = false;
  status.textContent = ["Conversion complete.", ...warnings].join("\n");
  if (loadPreferences().recordHistory) {
    void saveConversion(outputFile, {
      source: fileInput.files[0]?.name ?? "Pasted text",
      from: from.value,
      to: to.value,
    });
  }
}

function createWorker() {
  const conversionWorker = new Worker("worker.js", { type: "module" });
  conversionWorker.onmessage = event => finish(event.data);
  conversionWorker.onerror = event => {
    conversionWorker.terminate();
    worker = undefined;
    finish({ error: event.message || "The Pandoc worker could not start." });
  };
  return conversionWorker;
}

form.addEventListener("input", clearOutput);
from.addEventListener("change", updateInput);
to.addEventListener("change", updateInput);
fileInput.addEventListener("change", fileChanged);
swap.addEventListener("click", () => {
  const result = outputFile;
  [from.value, to.value] = [to.value, from.value];
  // Use the writer's format ID even when several formats share an extension.
  if (result) setInputFile(result);
  fromPicker.sync();
  toPicker.sync();
  clearOutput();
  updateInput();
  if (result) status.textContent = "Using " + result.name + " as input.";
});
updateInput();
fileLabel.addEventListener("dragover", event => {
  event.preventDefault();
  if (!button.disabled) fileLabel.classList.add("dragging");
});
fileLabel.addEventListener("dragleave", () => fileLabel.classList.remove("dragging"));
fileLabel.addEventListener("drop", event => {
  event.preventDefault();
  fileLabel.classList.remove("dragging");
  if (button.disabled || !event.dataTransfer.files.length) return;
  setInputFile(event.dataTransfer.files[0]);
  clearOutput();
  fileChanged();
});
form.addEventListener("submit", event => {
  event.preventDefault();
  if (button.disabled) return;
  clearOutput();
  const file = fileInput.files[0];
  const text = file ? "" : source.value;
  if (!file && (requiresFile(from.value) || !text.trim())) {
    status.textContent = requiresFile(from.value) ? "Choose a file for the selected input format." : "Choose a file or paste text.";
    return;
  }
  const reader = from.value === "lua" ? luaReader.files[0] : undefined;
  const writer = to.value === "lua" ? luaWriter.files[0] : undefined;
  if ((from.value === "lua" && !reader) || (to.value === "lua" && !writer)) {
    status.textContent = "Choose a Lua script for each custom format.";
    return;
  }
  const base = file?.name.replace(/\.[^.]+$/, "") || "converted";
  filename = base + "." + formats[to.value][2].split(" ")[0];
  setBusy(true);
  status.textContent = "Converting with Pandoc…";
  try {
    worker ??= createWorker();
    worker.postMessage({ from: from.value, to: to.value, file, text, reader, writer });
  } catch (error) {
    finish({ error: error.message });
  }
});
