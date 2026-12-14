import { populateFormatMenu } from "./format-menu.js";
import { loadPreferences, savePreferences } from "./preferences.js";
import { searchableFormat } from "./searchable-format.js";
import { clearHistory } from "./history-storage.js";
import "./sidebar.js";

const form = document.querySelector("form");
const from = document.getElementById("from");
const to = document.getElementById("to");
const recordHistory = document.getElementById("record-history");
const status = document.getElementById("status");
const clearButton = document.getElementById("clear-history");
const clearStatus = document.getElementById("clear-history-status");
const defaults = loadPreferences();

populateFormatMenu(from, "r", defaults.from);
populateFormatMenu(to, "w", defaults.to);
searchableFormat(from);
searchableFormat(to);
recordHistory.checked = defaults.recordHistory;

form.addEventListener("input", () => { status.textContent = ""; });
form.addEventListener("submit", event => {
  event.preventDefault();
  try {
    savePreferences({ from: from.value, to: to.value, recordHistory: recordHistory.checked });
    status.textContent = "Settings saved.";
  } catch {
    status.textContent = "Could not save settings in this Chrome profile.";
  }
});

clearButton.addEventListener("click", async () => {
  if (!confirm("Delete all conversions and saved output files from Pandoc history? Files you already downloaded will remain on your device.")) return;
  clearButton.disabled = true;
  clearStatus.textContent = "";
  try {
    await clearHistory();
    clearStatus.textContent = "Conversion history cleared.";
  } catch {
    clearStatus.textContent = "Could not clear conversion history.";
  } finally {
    clearButton.disabled = false;
  }
});
