// Copia la web estática a .next/ (directorio de despliegue que Netlify
// tenía guardado de la época en que el proyecto era Next.js).
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const out = path.join(root, ".next");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

for (const file of ["index.html", "styles.css", "app.js", "data.js"]) {
  fs.copyFileSync(path.join(root, file), path.join(out, file));
}
fs.cpSync(path.join(root, "assets"), path.join(out, "assets"), { recursive: true });

console.log("Sitio estático copiado a .next/");
