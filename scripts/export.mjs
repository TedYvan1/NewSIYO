// Copie le site prêt à servir dans public/ (dossier attendu par Vercel).
// Seuls les fichiers publics partent : pages, assets et .nojekyll — pas build.mjs, src/ ni scripts/.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const out = path.join(root, 'public');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const pages = fs.readdirSync(root).filter((f) => f.endsWith('.html'));
for (const f of pages) fs.copyFileSync(path.join(root, f), path.join(out, f));
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });

console.log(`Export : ${pages.length} pages + assets → public/`);
