import { formatGroups, formats } from "./formats.js";

const byExtension = {
  adoc: "asciidoc.svg",
  bbcode: "bbcode.png",
  bib: "bibliography.svg",
  bits: "bits.png",
  csv: "csv.svg",
  dbk: "docbook.svg",
  dj: "djot.svg",
  docx: "docx.svg",
  epub: "epub.svg",
  fb2: "fb2.svg",
  fodt: "odt.svg",
  html: "html.svg",
  icml: "icml.svg",
  ipynb: "jupyter.svg",
  json: "json.svg",
  lua: "lua.svg",
  md: "markdown.svg",
  mdoc: "mdoc.svg",
  muse: "muse.svg",
  native: "native.svg",
  odt: "odt.svg",
  opml: "opml.svg",
  org: "org.svg",
  pdf: "pdf.svg",
  pod: "pod.svg",
  pptx: "pptx.svg",
  rst: "rst.svg",
  rtf: "rtf.svg",
  tex: "tex.svg",
  textile: "textile.svg",
  tsv: "csv.svg",
  txt: "txt.svg",
  typ: "typst.svg",
  xlsx: "xlsx.svg",
  xml: "xml.svg",
  yaml: "yaml.svg",
  zip: "zip.svg",
};

const byFormat = {
  ansi: "ansi.png",
  docbook4: "docbook.svg",
  docbook5: "docbook.svg",
  endnotexml: "endnote.jpg",
  haddock: "haddock.png",
  html4: "xml.svg",
  jats: "jats.jpg",
  jats_archiving: "jats.jpg",
  jats_articleauthoring: "jats.jpg",
  jats_publishing: "jats.jpg",
  lua: "lua.svg",
  man: "groff.png",
  markua: "markua.png",
  ms: "groff.png",
  ris: "ris.png",
  t2t: "txt2tags.png",
  texinfo: "texinfo.png",
};

export function formatIconPath(id) {
  if (Object.hasOwn(formatGroups["Wiki markup"], id)) return "assets/formats/wikipedia.png";
  const extension = formats[id]?.[2]?.split(" ")[0];
  const filename = Object.hasOwn(byFormat, id) ? byFormat[id] : byExtension[extension] ?? "generic.svg";
  return "assets/formats/" + filename;
}

export function createFormatIcon(id) {
  const icon = document.createElement("img");
  icon.className = "format-icon";
  icon.dataset.format = id;
  icon.alt = "";
  icon.src = formatIconPath(id);
  return icon;
}
