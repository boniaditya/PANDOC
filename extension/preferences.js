import { formats } from "./formats.js";

const storageKey = "local-pandoc-preferences";
const defaults = { from: "markdown", to: "docx", recordHistory: true };

function selectedFormat(id, direction, fallback) {
  return typeof id === "string" && Object.hasOwn(formats, id) && formats[id][1].includes(direction)
    ? id
    : fallback;
}

export function loadPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) ?? {};
    return {
      from: selectedFormat(saved.from, "r", defaults.from),
      to: selectedFormat(saved.to, "w", defaults.to),
      recordHistory: typeof saved.recordHistory === "boolean" ? saved.recordHistory : defaults.recordHistory,
    };
  } catch {
    return { ...defaults };
  }
}

export function savePreferences(preferences) {
  localStorage.setItem(storageKey, JSON.stringify(preferences));
}
