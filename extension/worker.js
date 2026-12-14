import { createPandocInstance } from "./vendor/src/core.js";
import { formats } from "./formats.js";

async function loadPandoc() {
  const response = await fetch("./vendor/src/pandoc.wasm");
  if (!response.ok) throw new Error("The bundled Pandoc engine could not be loaded.");
  return createPandocInstance(await response.arrayBuffer());
}

function bibliographyMarkdown(text) {
  const source = text.trim();
  if (/^---[ \t]*\r?\n/.test(source)) return source;
  const yaml = source.startsWith("- ")
    ? "references:\n" + source.split("\n").map(line => "  " + line).join("\n")
    : source;
  return "---\n" + yaml + "\n---\n";
}

let engine;
self.onmessage = async ({ data: { from, to, file, text, reader, writer } }) => {
  try {
    engine ??= loadPandoc();
    const pandoc = await engine;
    const isPdf = to === "pdf";
    const isCslYaml = to === "cslyaml";
    const [, , extensions, outputFormat = {}] = formats[to];
    const files = {};
    const options = { from, to, standalone: Boolean(outputFormat.standalone) };
    if (isPdf) Object.assign(options, { to: "typst", standalone: true, "extract-media": "assets" });
    if (isCslYaml) options.to = "json";
    if (from === "cslyaml") {
      options.from = "markdown";
      text = bibliographyMarkdown(file ? await file.text() : text);
    }
    if (reader) {
      options.from = "reader.lua";
      files["reader.lua"] = reader;
    }
    if (writer) {
      options.to = "writer.lua";
      files["writer.lua"] = writer;
    }
    if (file && from !== "cslyaml") {
      const input = "input." + from;
      options["input-files"] = [input];
      files[input] = file;
    }
    const outputPath = "output." + extensions.split(" ")[0];
    if (outputFormat.mime) options["output-file"] = outputPath;
    const result = await pandoc.convert(options, text, files);
    if (result.stderr.trim()) throw new Error(result.stderr.trim());
    const warnings = Array.isArray(result.warnings)
      ? result.warnings.map(warning => warning.message || warning.type).filter(Boolean)
      : [];
    if (isPdf) {
      const { compilePdf } = await import("./pdf.js");
      const pdf = await compilePdf(result.stdout, result.mediaFiles);
      self.postMessage({ output: pdf.output, warnings: [...warnings, ...pdf.warnings] });
      return;
    }
    let outputText = result.stdout;
    if (isCslYaml) {
      const bibliography = JSON.parse(outputText);
      bibliography.meta = { references: bibliography.meta.references ?? { t: "MetaList", c: [] } };
      bibliography.blocks = [];
      const yaml = await pandoc.convert(
        { from: "json", to: "markdown", standalone: true },
        JSON.stringify(bibliography),
        {},
      );
      if (yaml.stderr.trim()) throw new Error(yaml.stderr.trim());
      outputText = yaml.stdout;
    }
    const binary = result.files[outputPath];
    const output = outputFormat.mime
      ? binary?.slice(0, binary.size, outputFormat.mime)
      : new Blob([outputText], { type: "text/plain;charset=utf-8" });
    if (!output) throw new Error("Pandoc did not create an output file.");
    self.postMessage({ output, warnings });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
