import initTypst, { TypstCompilerBuilder } from "./vendor/typst/typst_ts_web_compiler.mjs";

const fontFiles = [
  "LibertinusSerif-Regular.otf", "LibertinusSerif-Italic.otf",
  "LibertinusSerif-Bold.otf", "LibertinusSerif-BoldItalic.otf",
  "LibertinusSerif-Semibold.otf", "LibertinusSerif-SemiboldItalic.otf",
  "NewCM10-Regular.otf", "NewCM10-Italic.otf", "NewCM10-Bold.otf", "NewCM10-BoldItalic.otf",
  "NewCMMath-Regular.otf", "NewCMMath-Book.otf", "NewCMMath-Bold.otf",
  "DejaVuSansMono.ttf", "DejaVuSansMono-Oblique.ttf",
  "DejaVuSansMono-Bold.ttf", "DejaVuSansMono-BoldOblique.ttf",
];

async function loadCompiler() {
  const engine = new URL("./vendor/typst/typst_ts_web_compiler_bg.wasm", import.meta.url);
  const fonts = fontFiles.map(async name => {
    const response = await fetch(new URL("./vendor/typst/fonts/" + name, import.meta.url));
    if (!response.ok) throw new Error("Could not load the bundled PDF font " + name);
    return new Uint8Array(await response.arrayBuffer());
  });
  const [fontData] = await Promise.all([
    Promise.all(fonts),
    initTypst({ module_or_path: engine }),
  ]);
  const builder = new TypstCompilerBuilder();
  // All document files come from the in-memory shadow filesystem.
  builder.set_dummy_access_model();
  for (const data of fontData) await builder.add_raw_font(data);
  return builder.build();
}

let compilerPromise;

export async function compilePdf(source, mediaFiles) {
  compilerPromise ??= loadCompiler().catch(error => {
    compilerPromise = undefined;
    throw error;
  });
  const compiler = await compilerPromise;
  const mainPath = "/document.typ";
  let world;
  try {
    for (const [path, file] of Object.entries(mediaFiles)) {
      compiler.map_shadow("/" + path, new Uint8Array(await file.arrayBuffer()));
    }
    compiler.add_source(mainPath, source);
    world = compiler.snapshot("/", mainPath, undefined);
    const { result, diagnostics = [] } = world.get_artifact(1, 3);
    if (!result?.length) {
      const errors = diagnostics.map(item => item.message).join("\n");
      throw new Error(errors || "Typst did not produce a PDF.");
    }
    return {
      output: new Blob([result], { type: "application/pdf" }),
      warnings: diagnostics.map(item => item.message),
    };
  } finally {
    world?.free();
    compiler.reset_shadow();
  }
}
