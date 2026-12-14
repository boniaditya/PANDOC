import { formats } from "./formats.js";
import { createFormatIcon, formatIconPath } from "./format-icons.js";

function normalize(value) {
  return value.toLowerCase().replace(/[._-]/g, " ").trim();
}

export function searchableFormat(select) {
  const input = document.getElementById(select.id + "-search");
  const list = document.getElementById(select.id + "-options");
  const entries = Array.from(select.options, (option, index) => ({
    value: option.value,
    label: option.text,
    group: option.parentElement.label,
    search: normalize([option.text, option.value, formats[option.value][2]].join(" ")),
    id: list.id + "-" + index,
  }));

  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", list.id);
  input.placeholder = "Search formats";
  const picker = input.closest(".format-picker");
  const selectedIcon = createFormatIcon(select.value);
  selectedIcon.classList.add("format-selected-icon");
  input.after(selectedIcon);
  const announcement = document.createElement("span");
  announcement.className = "visually-hidden";
  announcement.setAttribute("role", "status");
  picker.append(announcement);

  let active = -1;
  let matches = [];
  let options = [];

  function sync() {
    input.value = select.selectedOptions[0].text;
    selectedIcon.src = formatIconPath(select.value);
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    list.hidden = true;
    announcement.textContent = "";
  }

  function highlight(index) {
    options[active]?.classList.remove("active");
    active = index;
    if (active < 0) {
      input.removeAttribute("aria-activedescendant");
      return;
    }
    const option = options[active];
    option.classList.add("active");
    input.setAttribute("aria-activedescendant", option.id);
    option.scrollIntoView({ block: "nearest" });
  }

  function render(query) {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    matches = entries.filter(entry => terms.every(term => entry.search.includes(term)));
    options = [];
    active = -1;
    list.replaceChildren();
    let group;
    for (const entry of matches) {
      if (group?.getAttribute("aria-label") !== entry.group) {
        group = document.createElement("div");
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", entry.group);
        const heading = document.createElement("div");
        heading.className = "format-group-label";
        heading.setAttribute("aria-hidden", "true");
        heading.textContent = entry.group;
        group.append(heading);
        list.append(group);
      }
      const option = document.createElement("div");
      option.id = entry.id;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", String(entry.value === select.value));
      option.append(createFormatIcon(entry.value), entry.label);
      option.dataset.index = options.length;
      options.push(option);
      group.append(option);
    }
    if (!matches.length) {
      const empty = document.createElement("div");
      empty.className = "format-group-label";
      empty.setAttribute("aria-hidden", "true");
      empty.textContent = "No matching formats";
      list.append(empty);
    }
    list.hidden = false;
    list.scrollTop = 0;
    input.setAttribute("aria-expanded", "true");
    announcement.textContent = matches.length ? "" : "No matching formats";
    highlight(terms.length && matches.length ? 0 : -1);
  }

  function choose(index) {
    const entry = matches[index];
    if (!entry) return;
    select.value = entry.value;
    sync();
    select.dispatchEvent(new Event("input", { bubbles: true }));
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function open() {
    render("");
    input.select();
  }

  input.addEventListener("focus", open);
  input.addEventListener("click", () => {
    if (list.hidden) open();
    else if (input.value === select.selectedOptions[0].text) input.select();
  });
  input.addEventListener("blur", sync);
  input.addEventListener("input", event => {
    // Typing a query does not change the selected format.
    event.stopPropagation();
    render(input.value);
  });
  input.addEventListener("keydown", event => {
    if (event.isComposing) return;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        if (list.hidden) open();
        if (!matches.length) return;
        const step = event.key === "ArrowDown" ? 1 : -1;
        const next = active < 0 && step < 0 ? matches.length - 1 : active + step;
        highlight(Math.max(0, Math.min(matches.length - 1, next)));
        break;
      }
      case "Enter":
        event.preventDefault();
        if (list.hidden) open();
        else if (active >= 0) choose(active);
        break;
      case "Escape":
        if (!list.hidden) {
          event.preventDefault();
          sync();
        }
        break;
    }
  });
  list.addEventListener("mousedown", event => {
    if (event.target.closest('[role="option"]')) event.preventDefault();
  });
  list.addEventListener("click", event => {
    const option = event.target.closest('[role="option"]');
    if (option) choose(Number(option.dataset.index));
  });
  select.addEventListener("change", sync);
  sync();

  return {
    sync,
    setDisabled(disabled) {
      if (disabled) sync();
      input.disabled = disabled;
    },
  };
}
