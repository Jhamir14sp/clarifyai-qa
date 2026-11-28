// Copia los archivos estáticos al build standalone para que `node .next/standalone/server.js`
// sirva la aplicación completa sin CDN. Se ejecuta automáticamente después de `npm run build`.
import { cpSync, existsSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const standalone = path.join(root, ".next", "standalone");

if (!existsSync(standalone)) {
  console.error("No existe .next/standalone. ¿Está configurado output: 'standalone'?");
  process.exit(1);
}

const copias = [
  [path.join(root, "public"), path.join(standalone, "public")],
  [path.join(root, ".next", "static"), path.join(standalone, ".next", "static")],
];

for (const [origen, destino] of copias) {
  if (existsSync(origen)) {
    cpSync(origen, destino, { recursive: true });
    console.log(`Copiado: ${path.relative(root, origen)} → ${path.relative(root, destino)}`);
  }
}
