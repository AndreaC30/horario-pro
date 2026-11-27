// Comprueba que todas las clases de color con opacidad (`bg-danger/10`,
// `border-border/70`…) usadas en src/ existen en el CSS compilado.
// Tailwind 3 descarta sin avisar las que no puede generar.
// Uso: npm run build && npm run check:css
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const assets = join(root, "dist", "assets");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

let css;
try {
  css = readdirSync(assets)
    .filter((f) => f.endsWith(".css"))
    .map((f) => readFileSync(join(assets, f), "utf8"))
    .join("\n")
    .replaceAll("\\", "");
} catch {
  console.error("No hay CSS en dist/assets. Ejecuta antes `npm run build`.");
  process.exit(2);
}

const pattern =
  /(?<![\w-])((?:[\w-]+:)*(?:bg|text|border|ring|divide|from|via|to|fill|stroke|outline|shadow|placeholder|decoration|caret)-[\w[\]().-]+\/\d{1,3})(?![\w/])/g;

const used = new Map();
for (const file of walk(join(root, "src")).filter((f) => /\.(tsx?|jsx?)$/.test(f))) {
  for (const [, cls] of readFileSync(file, "utf8").matchAll(pattern)) {
    if (!used.has(cls)) used.set(cls, file.replace(root, ""));
  }
}

const missing = [...used].filter(([cls]) => !css.includes(`.${cls}`));
if (missing.length) {
  console.error("Clases con opacidad que NO están en el CSS compilado:");
  for (const [cls, file] of missing) console.error(`  ${cls}  (${file})`);
  process.exit(1);
}
console.log(`OK: ${used.size} clases de color con opacidad presentes en el CSS.`);
