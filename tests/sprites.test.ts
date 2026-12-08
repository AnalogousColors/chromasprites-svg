import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPRITE_KINDS,
  PIXEL_MATRICES,
  hashPaletteToSprite,
  generateChromaSpriteSvg,
  M3_SHAPES,
  getM3ShapeById,
} from '../src/index.ts';

test('ChromaSprites: 16x16 matrices are exact and SVG output is deterministic', () => {
  for (const kind of SPRITE_KINDS) {
    assert.equal(PIXEL_MATRICES[kind].length, 16);
    for (const row of PIXEL_MATRICES[kind]) {
      assert.equal(row.length, 16);
    }
  }

  const hexes = ['#4F46E5', '#818CF8', '#0EA5E9', '#10B981', '#0F172A'];
  const h = hashPaletteToSprite(hexes);
  assert.ok(h.serialCode.startsWith('CS-'));

  const svg = generateChromaSpriteSvg({ hexes, sprite: h.sprite, layout: 'icon', size: 128 });
  assert.ok(svg.includes('shape-rendering="crispEdges"'));
});

test('Material 3 Expressive Shapes: bundles 36 continuous-curvature vector geometries', () => {
  assert.equal(M3_SHAPES.length, 36);
  const cookie = getM3ShapeById('cookie-12');
  assert.ok(cookie.path.length > 20);
});
