import { formatGroups } from "./formats.js";

export function populateFormatMenu(select, direction, selected) {
  for (const [label, group] of Object.entries(formatGroups)) {
    const options = document.createElement("optgroup");
    options.label = label;
    for (const [id, [name, directions]] of Object.entries(group)) {
      if (directions.includes(direction)) options.append(new Option(name, id));
    }
    if (options.childElementCount) select.append(options);
  }
  select.value = selected;
}
