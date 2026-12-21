// Liste les tailles vendues qui n'ont pas de dimensions (tableau de tailles pas encore recopié).
// Sur GitHub Actions, chaque taille manquante devient un avertissement : la publication continue.
// Usage : node scripts/check_specs.mjs [--strict]   (--strict : code de sortie 1 s'il en manque)
import { readFileSync } from 'node:fs';
import { canDraw, mergeBrand } from '../src/js/data.js';

const read = (p) => JSON.parse(readFileSync(new URL(`../data/${p}`, import.meta.url)));
const brands = read('brands.json').brands;
const missing = [];
for (const brand of brands) {
  const dir = brand.id;
  const models = mergeBrand(brand, read(`${dir}/catalog.json`), read(`${dir}/specs.json`), read(`${dir}/outlines.json`), read(`${dir}/foilviews.json`));
  for (const m of models.filter((x) => x.hasSpecs)) {
    for (const s of m.sizes) {
      const ok = m.category === 'wing' ? s.spec.spanCm : canDraw({ category: m.category, spec: s.spec });
      if (!ok) missing.push(`${brand.id} ${m.handle} ${s.size}`);
    }
  }
}
const gha = process.env.GITHUB_ACTIONS === 'true';
for (const line of missing) console.log(gha ? `::warning title=Taille sans dimensions::${line}` : `Sans dimensions : ${line}`);
console.log(`${missing.length} taille(s) vendue(s) sans dimensions.`);
if (process.argv.includes('--strict') && missing.length) process.exit(1);
