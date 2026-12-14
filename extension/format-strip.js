import { formatGroups, formats } from "./formats.js";
import { createFormatIcon } from "./format-icons.js";

const shortcuts = {
  markdown: "Markdown",
  docx: "Word",
  pdf: "PDF",
  html: "HTML",
  xlsx: "Excel",
  pptx: "PowerPoint",
  epub: "EPUB",
  csv: "CSV",
  plain: "Plain text",
  odt: "OpenDocument",
  rtf: "Rich text",
  latex: "LaTeX",
  typst: "Typst",
  ipynb: "Jupyter",
  json: "Pandoc JSON",
};

export function initializeFormatStrip(chooseFormat) {
  const track = document.getElementById("format-track");
  const left = document.getElementById("formats-left");
  const right = document.getElementById("formats-right");
  const wikiShortcuts = Object.entries(formatGroups["Wiki markup"]).map(([id, [label]]) => [id, label]);
  const featured = [...Object.entries(shortcuts), ...wikiShortcuts];
  const featuredIds = new Set(featured.map(([id]) => id));
  const remaining = Object.entries(formats)
    .filter(([id]) => !featuredIds.has(id))
    .map(([id, [label]]) => [id, label]);
  const buttons = [...featured, ...remaining].map(([id, label]) => {
    const [name, directions] = formats[id];
    const direction = directions.includes("w") ? "output" : "input";
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "format-shortcut";
    button.setAttribute("aria-label", "Use " + name + " as " + direction);
    button.title = "Use " + name + " as " + direction;
    const caption = document.createElement("span");
    caption.className = "format-shortcut-label";
    caption.textContent = label;
    button.append(createFormatIcon(id), caption);
    button.addEventListener("click", () => chooseFormat(id));
    item.append(button);
    track.append(item);
    return button;
  });

  function updateControls() {
    left.setAttribute("aria-disabled", String(track.scrollLeft <= 1));
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    right.setAttribute("aria-disabled", String(atEnd));
  }

  for (const [button, direction] of [[left, -1], [right, 1]]) {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-disabled") === "true") return;
      track.scrollBy({ left: direction * track.clientWidth * .85 });
    });
  }
  track.addEventListener("scroll", updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(track);
  updateControls();
  return buttons;
}
