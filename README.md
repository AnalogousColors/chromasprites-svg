<div align="center">

# `@analogouscolor/chromasprites-svg`

<a href="./LICENSE"><img src="./assets/badges/license-mit.svg" alt="License: MIT" /></a>
<a href="#"><img src="./assets/badges/zero-deps.svg" alt="Zero Dependencies" /></a>
<a href="https://analogouscolor.com/badge-studio"><img src="./assets/badges/spec.svg" alt="Vectors: 36 M3 Shapes + 6 Sprites" /></a>

**Deterministic `16×16` palette-colored pixel-art emblems (ChromaSprites) + 36 Google Material 3 Expressive continuous-curvature vector shapes.**

[Open Badge &amp; ChromaSprites Studio](https://analogouscolor.com/badge-studio)

</div>

---

### Quick Usage

```ts
import {
  hashPaletteToSprite,
  generateChromaSpriteSvg,
  getM3ShapeById,
} from '@analogouscolor/chromasprites-svg';

const hexes = ['#4F46E5', '#818CF8', '#0EA5E9', '#10B981', '#0F172A'];
const { sprite, serialCode } = hashPaletteToSprite(hexes);

const iconSvg = generateChromaSpriteSvg({ hexes, sprite, layout: 'icon', size: 128 });
const cookie12 = getM3ShapeById('cookie-12');
```

### Verification

```bash
npm test
npm run typecheck
```
