import { formats } from "./formats.js";
import { createFormatIcon } from "./format-icons.js";
import { deleteConversion, historyChanges, listConversions, readOutput, storeConversion } from "./history-storage.js";

const list = document.getElementById("history-list");
const empty = document.getElementById("history-empty");
const status = document.getElementById("history-status");
const search = document.getElementById("history-search");
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });
let refreshVersion = 0;
let entries = [];
let useInput;

const equivalentReaders = {
  asciidoc_legacy: "asciidoc",
  asciidoctor: "asciidoc",
  docbook4: "docbook",
  docbook5: "docbook",
  epub2: "epub",
  epub3: "epub",
  html4: "html",
  html5: "html",
  jats_archiving: "jats",
  jats_articleauthoring: "jats",
  jats_publishing: "jats",
};

function readerFor(outputFormat) {
  if (formats[outputFormat]?.[1]?.includes("r")) return outputFormat;
  return Object.hasOwn(equivalentReaders, outputFormat) ? equivalentReaders[outputFormat] : undefined;
}

function searchText(value) {
  return value.normalize("NFC").toLowerCase();
}

function formatTerms(id) {
  const [label, , extensions] = formats[id] ?? [id, "", ""];
  return [id, label, ...extensions.split(" ").map(extension => "." + extension)];
}

function formatLabel(id) {
  const label = document.createElement("span");
  label.className = "history-format";
  label.append(createFormatIcon(id), formats[id]?.[0] ?? id);
  return label;
}

function historyRow(entry) {
  const row = document.createElement("li");
  const details = document.createElement("div");
  details.className = "history-details";
  const name = document.createElement("strong");
  name.textContent = entry.filename;

  const summary = document.createElement("p");
  const date = document.createElement("time");
  const timestamp = new Date(entry.createdAt);
  date.dateTime = timestamp.toISOString();
  date.textContent = dateFormat.format(timestamp);
  summary.append(entry.source + " · ", formatLabel(entry.from), " → ", formatLabel(entry.to), " · ", date);
  details.append(name, summary);

  const download = document.createElement("button");
  download.type = "button";
  download.className = "history-download";
  download.textContent = "Download";
  download.setAttribute("aria-label", "Download " + entry.filename);
  download.addEventListener("click", async () => {
    download.disabled = true;
    status.textContent = "";
    try {
      const file = await readOutput(entry.id);
      if (!file) throw new Error("Stored output is missing.");
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = entry.filename;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      status.textContent = "Could not download the saved file.";
    } finally {
      download.disabled = false;
    }
  });

  const reader = readerFor(entry.to);
  const use = document.createElement("button");
  use.type = "button";
  use.className = "history-use";
  use.textContent = "Use as input";
  use.setAttribute("aria-label", "Use " + entry.filename + " as input");
  use.disabled = !reader;
  if (!reader) use.title = "Pandoc has no reader for this format.";
  use.addEventListener("click", async () => {
    use.disabled = true;
    status.textContent = "";
    try {
      const output = await readOutput(entry.id);
      if (!output) throw new Error("Stored output is missing.");
      const file = output instanceof File ? output : new File([output], entry.filename, { type: output.type });
      if (!useInput(file, reader)) status.textContent = "Wait for the current conversion to finish, then try again.";
    } catch {
      status.textContent = "Could not open the saved file as input.";
    } finally {
      use.disabled = false;
    }
  });

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "history-delete danger-button";
  remove.textContent = "Delete";
  remove.setAttribute("aria-label", "Delete " + entry.filename + " from history");
  remove.addEventListener("click", async () => {
    const hadFocus = document.activeElement === remove;
    remove.disabled = true;
    status.textContent = "";
    try {
      await deleteConversion(entry.id);
      await refreshHistory();
      if (hadFocus && document.activeElement === document.body) document.getElementById("history-title").focus();
      status.textContent = "Deleted " + entry.filename + " from history.";
    } catch {
      status.textContent = "Could not delete the saved file.";
      remove.disabled = false;
    }
  });

  const actions = document.createElement("div");
  actions.className = "history-actions";
  actions.append(use, download, remove);
  row.append(details, actions);
  return row;
}

function renderHistory() {
  const terms = searchText(search.value).trim().split(/\s+/).filter(Boolean);
  const rows = document.createDocumentFragment();
  for (const { entry, index } of entries) {
    if (terms.every(term => index.includes(term))) rows.append(historyRow(entry));
  }
  empty.hidden = rows.childElementCount > 0;
  empty.textContent = entries.length ? "No matching conversions." : "No conversions yet.";
  list.replaceChildren(rows);
}

async function refreshHistory() {
  const version = ++refreshVersion;
  try {
    const saved = await listConversions();
    if (version !== refreshVersion) return;
    entries = saved.reverse().map(entry => ({
      entry,
      index: searchText([
        entry.filename, entry.source, ...formatTerms(entry.from), ...formatTerms(entry.to),
      ].join(" ")),
    }));
    renderHistory();
  } catch {
    if (version === refreshVersion) status.textContent = "Could not load conversion history.";
  }
}

export function initializeHistory(openInput) {
  useInput = openInput;
  historyChanges.addEventListener("message", refreshHistory);
  search.addEventListener("input", renderHistory);
  void refreshHistory();
}

export async function saveConversion(file, details) {
  try {
    await storeConversion(file, details);
    status.textContent = "";
    await refreshHistory();
  } catch {
    status.textContent = "Could not save this conversion to history. The current download is still available.";
  }
}
