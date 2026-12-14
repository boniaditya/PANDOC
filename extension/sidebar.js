const sidebar = document.querySelector(".sidebar");
sidebar.id = "pandoc-sidebar";
const collapsedKey = "pandoc-sidebar-collapsed";
const onConverter = location.pathname.endsWith("/converter.html");
const converter = document.getElementById("convert-page");
const historyPage = document.getElementById("history");

const brand = document.createElement("div");
brand.className = "sidebar-brand";
const logo = document.createElement("img");
logo.className = "pandoc-logo";
logo.src = "assets/pandoc-logo.svg";
logo.width = 40;
logo.height = 40;
logo.alt = "";
const wordmark = document.createElement("div");
wordmark.className = "sidebar-label";
const brandName = document.createElement("strong");
brandName.textContent = "Pandoc";
const tagline = document.createElement("span");
tagline.textContent = "Universal Document Convertor";
wordmark.append(brandName, tagline);
brand.append(logo, wordmark);
sidebar.append(brand);

const links = [
  ["Convert", "⇄", onConverter ? "#convert-page" : "converter.html"],
  ["History", "◷", onConverter ? "#history" : "converter.html#history"],
  ["Settings", "⚙︎", "settings.html"],
].map(([label, symbol, url]) => {
  const link = document.createElement("a");
  const icon = document.createElement("span");
  icon.className = "menu-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = symbol;
  const name = document.createElement("span");
  name.className = "sidebar-label";
  name.textContent = label;
  link.append(icon, name);
  link.href = url;
  link.setAttribute("aria-label", label);
  link.title = label;
  sidebar.append(link);
  return link;
});

const toggle = document.createElement("button");
toggle.type = "button";
toggle.className = "sidebar-toggle";
toggle.setAttribute("aria-controls", sidebar.id);
const toggleIcon = document.createElement("span");
toggleIcon.className = "menu-icon toggle-icon";
toggleIcon.setAttribute("aria-hidden", "true");
const toggleLabel = document.createElement("span");
toggleLabel.className = "sidebar-label";
toggle.append(toggleIcon, toggleLabel);
sidebar.append(toggle);

function setCollapsed(collapsed) {
  document.body.classList.toggle("sidebar-collapsed", collapsed);
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";
  toggle.setAttribute("aria-expanded", String(!collapsed));
  toggle.setAttribute("aria-label", label);
  toggle.title = label;
  toggleIcon.textContent = collapsed ? "»" : "«";
  toggleLabel.textContent = label;
}

let collapsed = false;
try {
  collapsed = localStorage.getItem(collapsedKey) === "true";
} catch {
  // The sidebar can still be toggled when browser storage is unavailable.
}
setCollapsed(collapsed);

toggle.addEventListener("click", () => {
  const next = toggle.getAttribute("aria-expanded") === "true";
  setCollapsed(next);
  try {
    localStorage.setItem(collapsedKey, String(next));
  } catch {
    // Keep the current layout for this tab.
  }
});
addEventListener("storage", event => {
  if (event.key === collapsedKey) setCollapsed(event.newValue === "true");
});

function showPage(moveFocus = false) {
  const showHistory = location.hash === "#history";
  const active = onConverter ? Number(showHistory) : 2;
  links.forEach((link, index) => {
    if (index === active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (!onConverter) return;
  converter.hidden = showHistory;
  historyPage.hidden = !showHistory;
  document.title = showHistory ? "Conversion history · Pandoc" : "Pandoc";
  if (moveFocus) {
    const title = document.getElementById(showHistory ? "history-title" : "convert-title");
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

addEventListener("hashchange", () => showPage(true));
showPage();
