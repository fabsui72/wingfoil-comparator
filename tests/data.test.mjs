import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canDraw, mergeBrand, modelYear, priceIn, shortTitle } from '../src/js/data.js';

const read = (p) => JSON.parse(readFileSync(new URL(`../data/${p}`, import.meta.url)));
const brand = read('brands.json').brands[0];
const models = mergeBrand(brand, read('gong/catalog.json'), read('gong/specs.json'), read('gong/outlines.json'), read('gong/foilviews.json'));

test('presque toutes les tailles vendues ont leurs dimensions', () => {
  // Le détail des tailles manquantes est listé par scripts/check_specs.mjs (avertissement non bloquant) :
  // une nouvelle taille publiée par la marque ne doit pas bloquer la mise à jour hebdomadaire.
  const sizes = models.filter((x) => x.hasSpecs).flatMap((m) => m.sizes.map((s) => ({ m, s })));
  const ok = sizes.filter(({ m, s }) => (m.category === 'wing' ? s.spec.spanCm : canDraw({ category: m.category, spec: s.spec })));
  assert.ok(ok.length / sizes.length >= 0.97, `${ok.length}/${sizes.length}`);
});

test('les prix existent dans les trois devises', () => {
  for (const cur of ['CHF', 'EUR', 'USD']) {
    const priced = models.flatMap((m) => m.sizes).filter((s) => priceIn(s, cur) != null).length;
    assert.ok(priced > 300, `${cur}: ${priced}`);
  }
});

test('niveaux et wings : longueur de bôme et vent', () => {
  assert.ok(models.every((m) => ['beginner', 'advanced', 'pro'].includes(m.level)));
  const droid = models.find((m) => m.handle === 'gong-wing-droid-27');
  const s5 = droid.sizes.find((s) => s.size === '5 m²');
  assert.equal(s5.spec.boomLengthCm, 105.5);
  assert.equal(s5.spec.windMinKts, 11);
  assert.equal(s5.spec.aspectRatio, undefined); // recopié seulement par loadAll
});

test('utilitaires', () => {
  assert.equal(shortTitle('Foil Stab Fluid V3 Atmo - Perf Series'), 'Fluid V3 Atmo - Perf Series');
  assert.equal(modelYear('gong-wing-neutra-26nhnb'), 2026);
  assert.equal(modelYear('gong-foil-front-wing-fluid-atmo'), null);
});

test('repères photo : vues de dessous et de profil des boards, vues des foils', () => {
  const boards = models.filter((m) => m.photoShape?.photo);
  assert.ok(boards.length >= 40);
  for (const m of boards) {
    const p = m.photoShape.photo;
    assert.ok(p.side && p.side.lengthPx > 100, `${m.handle} profil`);
    if (p.bottom) assert.ok(Math.abs(p.bottom.lengthPx / p.lengthPx - 1) < 0.02, `${m.handle} dessous`);
  }
  const foils = models.filter((m) => m.foilViews);
  assert.ok(foils.length >= 20);
  for (const m of foils) {
    for (const v of Object.values(m.foilViews)) {
      assert.ok(v.bbox[2] > v.bbox[0] && v.wing[1] > v.wing[0], `${m.handle} cadre`);
      if (v.outline) {
        const c = Math.floor(v.outline.le.length / 2);
        const chord = v.outline.te[c] - v.outline.le[c];
        assert.ok(chord > 0.05 && chord < 0.5, `${m.handle} corde photo ${chord}`);
        assert.ok(v.outline.te.every((y, i) => y >= v.outline.le[i]), `${m.handle} contour croisé`);
      }
    }
  }
});
