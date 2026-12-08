// src/utils/pixelSprites.ts
// Deterministic Palette-Driven Cute Pixel Art Engine ("ChromaSprites") + Cozy Pixel Diorama Scene
// Runs identically in Node tests, Cloudflare Edge SSR SVGs, and browser HTML5 Canvases.

export type SpriteKind = 'potion' | 'fox' | 'owl' | 'bonsai' | 'gem' | 'slime';

export const SPRITE_KINDS: SpriteKind[] = ['fox', 'potion', 'owl', 'bonsai', 'gem', 'slime'];

export const SPRITE_META: Record<SpriteKind, { name: string; tagline: string }> = {
  fox: { name: 'Prism Fox', tagline: 'Harmonic Studio Guardian' },
  potion: { name: 'Chroma Elixir', tagline: 'Pigment Synthesis Flask' },
  owl: { name: 'Optical Owl', tagline: 'APCA Contrast Watchman' },
  bonsai: { name: 'Zen Bonsai', tagline: 'Balanced Token Canopy' },
  gem: { name: 'Display P3 Gem', tagline: 'Wide-Gamut Facet Crystal' },
  slime: { name: 'Chroma Blob', tagline: 'Friendly Palette Sprite' },
};

// Strictly 16 rows x 16 cols per sprite
// Key: '.' transparent | 'O' outline | 'P' primary | 'S' shadow | 'A' accent | 'L' light | 'G' glass/blush | 'E' eye/sparkle
export const PIXEL_MATRICES: Record<SpriteKind, string[]> = {
  fox: [
    '................',
    '..OO........OO..',
    '.OPPO......OPPO.',
    '.OPGO......OGPO.',
    '.OPPOOOOOOOOPPO.',
    '.OPPPPPPPPPPPPO.',
    '.OPPPPLLLLPPPPO.',
    '.OEPPPPPPPPPPEO.',
    '.OOPPPPPPPPPPOO.',
    '..OGPPPOOOGPPO..',
    '..OLPPPOPPPPLO..',
    '...OOLLLLLLOO...',
    '....OAAAAAOO....',
    '...OPPPSSPPPO...',
    '...OSSOOOOSSO...',
    '................',
  ],
  potion: [
    '......OOOO......',
    '......OGGO......',
    '......OOOO......',
    '.....OOLLOO.....',
    '.....OLLLLO.....',
    '....OOLLLLOO....',
    '...OOLLLLLLOO...',
    '..OOLPPPPPPPOO..',
    '..OLPPPPAAAAPPO.',
    '..OPPPPPAEEAPPO.',
    '..OPPPPPAAAAPPO.',
    '..OSSPPPPPPSSPO.',
    '..OOSSSSSSSSSOO.',
    '...OOOOOOOOOOO..',
    '.......E........',
    '......EEE.......',
  ],
  owl: [
    '....OO....OO....',
    '...OAAO..OAAO...',
    '..OOOOPOOOPOOO..',
    '.OPPPPOOOOPPPPO.',
    '.OPOOOOOOOPOOOPO',
    '.OPOEEOOOOEEOOPO',
    '.OPOOOOAAOOOOOPO',
    '.OPPPPPAAPPPPPO.',
    '..OPPLLGGLLPPO..',
    '..OOPLLLLLLPOO..',
    '..OSPPGGGGPPSO..',
    '..OSSPPPPPPSSO..',
    '...OOSSSSSSOO...',
    '....OO....OO....',
    '...OAAO..OAAO...',
    '................',
  ],
  bonsai: [
    '......OOOOO.....',
    '....OOPPPPPOO...',
    '...OPPLLLLPPPO..',
    '..OOOPPPPPPPPOO.',
    '.OPPLPPPPPAAPPPO',
    '.OPPPLLPAAAAAAPO',
    '..OOPPPSSSSSSOO.',
    '....OOOOSSOOO...',
    '.......OSSO.....',
    '......OSSO......',
    '.....OSSO.......',
    '...OOOOOOOOOO...',
    '..OGGGGGGGGGGO..',
    '..OSSSSSSSSSSO..',
    '...OOOOOOOOOO...',
    '................',
  ],
  gem: [
    '.......OO.......',
    '......OLLO......',
    '.....OLLLLO.....',
    '....OLPPPPLO....',
    '...OLPPAAAPPO...',
    '..OLPPAEEAAAPO..',
    '.OLPPPAEEAAAAPO.',
    '.OPPPPAAAAAAAPO.',
    '.OSSPPPPPPSSPSO.',
    '..OSSPPPPSSSSO..',
    '...OSSPPSSSSO...',
    '....OSSSSSSO....',
    '.....OSSSSO.....',
    '......OSSO......',
    '.......OO.......',
    '........E.......',
  ],
  slime: [
    '................',
    '......OOOO......',
    '....OOPPPPOO....',
    '...OPLLLLLPPO...',
    '..OPPLLLPPPPPO..',
    '.OPPPPPPPPPPPPO.',
    '.OPPPPEEEPPPPEO.',
    '.OPGGPEEPPPGGPO.',
    '.OPPPPPPPPPPPPO.',
    '.OPPPPPAAAAPPPO.',
    '.OSSPPPPPPPPSSO.',
    '.OOSSSSSSSSSSOO.',
    '..OOOOOOOOOOOO..',
    '................',
    '.......E........',
    '................',
  ],
};

export interface SpritePaletteRoles {
  outline: string;
  primary: string;
  shadow: string;
  accent: string;
  light: string;
  glass: string;
  eye: string;
  serialCode: string;
}

function normalizeHex(raw: string, fallback: string): string {
  const clean = String(raw || '').replace(/^#/, '').replace(/[^0-9a-f]/gi, '');
  if (clean.length === 3) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`.toUpperCase();
  }
  if (clean.length >= 6) return `#${clean.slice(0, 6).toUpperCase()}`;
  return fallback;
}

function hexLuminanceAndChroma(hex: string): { l: number; c: number; r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 0;
  const g = parseInt(clean.slice(2, 4), 16) || 0;
  const b = parseInt(clean.slice(4, 6), 16) || 0;
  const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const c = (max - min) / 255;
  return { l, c, r, g, b };
}

function mixHex(hexA: string, hexB: string, t: number): string {
  const a = hexLuminanceAndChroma(hexA);
  const b = hexLuminanceAndChroma(hexB);
  const rr = Math.round(a.r + (b.r - a.r) * t).toString(16).padStart(2, '0');
  const gg = Math.round(a.g + (b.g - a.g) * t).toString(16).padStart(2, '0');
  const bb = Math.round(a.b + (b.b - a.b) * t).toString(16).padStart(2, '0');
  return `#${rr}${gg}${bb}`.toUpperCase();
}

export function hashPaletteToSprite(hexes: string[]): { sprite: SpriteKind; serialCode: string } {
  const norm = hexes.map((h) => normalizeHex(h, '#4F46E5')).join('');
  let h = 2166136261;
  for (let i = 0; i < norm.length; i++) {
    h ^= norm.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const idx = (h >>> 0) % SPRITE_KINDS.length;
  const serial = `CS-${((h >>> 0) & 0xffff).toString(16).toUpperCase().padStart(4, '0')}`;
  return { sprite: SPRITE_KINDS[idx], serialCode: serial };
}

export function resolveSpritePalette(rawHexes: string[] = []): SpritePaletteRoles {
  const cleaned = rawHexes.map((h) => normalizeHex(h, '')).filter(Boolean);
  const hexes = cleaned.length >= 2 ? cleaned : ['#4F46E5', '#818CF8', '#0EA5E9', '#10B981', '#18181B'];

  const analyzed = hexes.map((hex) => ({ hex, ...hexLuminanceAndChroma(hex) }));
  const byLumAsc = [...analyzed].sort((a, b) => a.l - b.l);
  const byChromaDesc = [...analyzed].sort((a, b) => b.c - a.c);

  const darkest = byLumAsc[0];
  const brightest = byLumAsc[byLumAsc.length - 1];
  const primary = byChromaDesc[0]?.hex || hexes[0];
  const accentObj = byChromaDesc.find((item) => item.hex !== primary) || byLumAsc[Math.floor(byLumAsc.length / 2)];
  const accent = accentObj?.hex || mixHex(primary, '#FFFFFF', 0.35);

  // Ensure outline is deeply legible even on bright pastel palettes
  const outline = darkest.l < 0.22 ? darkest.hex : mixHex(darkest.hex, '#09090B', 0.65);
  const shadow = mixHex(primary, outline, 0.36);
  const light = brightest.l > 0.72 ? brightest.hex : mixHex(primary, '#FFFFFF', 0.48);
  const glass = mixHex(light, '#FDE68A', 0.25);
  const { serialCode } = hashPaletteToSprite(hexes);

  return {
    outline,
    primary,
    shadow,
    accent,
    light,
    glass,
    eye: '#FFFFFF',
    serialCode,
  };
}

function escapeXmlStr(s: string): string {
  return String(s || '').replace(/[<>&"']/g, (ch) => {
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === '&') return '&amp;';
    if (ch === '"') return '&quot;';
    return '&#39;';
  });
}

export function generateChromaSpriteSvg(opts: {
  hexes: string[];
  sprite?: SpriteKind | 'auto';
  layout?: 'icon' | 'card';
  theme?: 'dark' | 'light';
  size?: number;
  animate?: boolean;
}): string {
  const { sprite: autoSprite, serialCode } = hashPaletteToSprite(opts.hexes);
  const kind: SpriteKind = opts.sprite && opts.sprite !== 'auto' && PIXEL_MATRICES[opts.sprite]
    ? opts.sprite
    : autoSprite;
  const roles = resolveSpritePalette(opts.hexes);
  const matrix = PIXEL_MATRICES[kind];
  const layout = opts.layout === 'card' ? 'card' : 'icon';
  const theme = opts.theme === 'light' ? 'light' : 'dark';
  const animate = opts.animate !== false;

  const charToColor: Record<string, string> = {
    O: roles.outline,
    P: roles.primary,
    S: roles.shadow,
    A: roles.accent,
    L: roles.light,
    G: roles.glass,
    E: roles.eye,
  };

  const rects: string[] = [];
  for (let y = 0; y < 16; y++) {
    const row = matrix[y];
    for (let x = 0; x < 16; x++) {
      const ch = row[x];
      const fill = charToColor[ch];
      if (!fill) continue;
      rects.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}" />`);
    }
  }

  const animStyle = animate
    ? `<style>@keyframes csBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-0.5px)}}.cs-anim{animation:csBob 2.2s steps(2,end) infinite}</style>`
    : '';

  if (layout === 'icon') {
    const pxSize = Math.max(32, Math.min(512, opts.size || 96));
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${pxSize}" height="${pxSize}" viewBox="0 0 16 16" shape-rendering="crispEdges" role="img" aria-label="${escapeXmlStr(SPRITE_META[kind].name)} pixel mascot">
  ${animStyle}
  <g class="${animate ? 'cs-anim' : ''}">${rects.join('')}</g>
</svg>`;
  }

  // Collectible GitHub README Card (340 x 96)
  const bg = theme === 'dark' ? '#09090B' : '#FBFBFA';
  const card = theme === 'dark' ? '#14141B' : '#FFFFFF';
  const border = theme === 'dark' ? '#27272A' : '#E4E4E7';
  const ink = theme === 'dark' ? '#F4F4F5' : '#18181B';
  const sub = theme === 'dark' ? '#A1A1AA' : '#52525B';
  const meta = SPRITE_META[kind];

  const swatchDots = opts.hexes
    .slice(0, 5)
    .map((h, i) => `<rect x="${96 + i * 18}" y="66" width="14" height="10" rx="3" fill="${escapeXmlStr(normalizeHex(h, '#4F46E5'))}" />`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="340" height="96" viewBox="0 0 340 96" role="img" aria-label="${escapeXmlStr(meta.name)} ChromeSprite Card">
  ${animStyle}
  <rect width="340" height="96" rx="16" fill="${bg}" />
  <rect x="6" y="6" width="328" height="84" rx="12" fill="${card}" stroke="${border}" stroke-width="1" />
  <rect x="16" y="16" width="64" height="64" rx="12" fill="${roles.primary}18" stroke="${roles.primary}55" />
  <g transform="translate(24, 24) scale(3)" shape-rendering="crispEdges"><g class="${animate ? 'cs-anim' : ''}">${rects.join('')}</g></g>
  <text x="96" y="31" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="10" font-weight="700" fill="${roles.primary}" letter-spacing="1">${escapeXmlStr(serialCode)} · CHROMASPRITE</text>
  <text x="96" y="51" font-family="system-ui, -apple-system, sans-serif" font-size="15" font-weight="800" fill="${ink}">${escapeXmlStr(meta.name)}</text>
  ${swatchDots}
  <text x="318" y="75" text-anchor="end" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="9.5" font-weight="700" fill="${sub}">analogouscolor.com</text>
</svg>`;
}

export function drawChromaSpriteOnCanvas(
  ctx: CanvasRenderingContext2D,
  hexes: string[],
  sprite: SpriteKind | 'auto',
  x: number,
  y: number,
  pixelSize = 4
): { sprite: SpriteKind; serialCode: string; width: number; height: number } {
  const { sprite: autoSprite, serialCode } = hashPaletteToSprite(hexes);
  const kind: SpriteKind = sprite && sprite !== 'auto' && PIXEL_MATRICES[sprite] ? sprite : autoSprite;
  const roles = resolveSpritePalette(hexes);
  const matrix = PIXEL_MATRICES[kind];

  const charToColor: Record<string, string> = {
    O: roles.outline,
    P: roles.primary,
    S: roles.shadow,
    A: roles.accent,
    L: roles.light,
    G: roles.glass,
    E: roles.eye,
  };

  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (let row = 0; row < 16; row++) {
    const line = matrix[row];
    for (let col = 0; col < 16; col++) {
      const fill = charToColor[line[col]];
      if (!fill) continue;
      ctx.fillStyle = fill;
      ctx.fillRect(Math.round(x + col * pixelSize), Math.round(y + row * pixelSize), pixelSize, pixelSize);
    }
  }
  ctx.restore();

  return { sprite: kind, serialCode, width: 16 * pixelSize, height: 16 * pixelSize };
}

/**
 * Renders a crisp 48x24 Cozy Studio Pixel Art Diorama colored dynamically by the active palette
 */
export function drawPixelDioramaOnCanvas(
  ctx: CanvasRenderingContext2D,
  rawHexes: string[],
  sprite: SpriteKind | 'auto',
  x: number,
  y: number,
  w: number,
  h: number
): void {
  const hexes = rawHexes.length >= 3 ? rawHexes.map((c) => normalizeHex(c, '#4F46E5')) : ['#4F46E5', '#818CF8', '#10B981', '#F59E0B', '#09090B'];
  const roles = resolveSpritePalette(hexes);
  const cols = 48;
  const rows = 24;
  const px = Math.max(4, Math.floor(Math.min(w / cols, h / rows)));
  const ox = Math.round(x + (w - cols * px) / 2);
  const oy = Math.round(y + (h - rows * px) / 2);

  const p = (cx: number, cy: number, cw: number, ch: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(ox + cx * px, oy + cy * px, cw * px, ch * px);
  };

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Room Twilight Wall + Floor
  p(0, 0, cols, 18, mixHex(roles.outline, roles.shadow, 0.45));
  p(0, 18, cols, 6, roles.shadow);
  // Subtle Wall Wallpaper Pixel Dots
  for (let wy = 2; wy < 17; wy += 4) {
    for (let wx = 2; wx < cols; wx += 4) {
      p(wx, wy, 1, 1, mixHex(roles.shadow, roles.primary, 0.25));
    }
  }

  // Night Sky Window (Top Left)
  p(3, 2, 13, 11, roles.outline);
  p(4, 3, 11, 9, mixHex(roles.outline, roles.primary, 0.25));
  p(6, 4, 2, 2, roles.light); // Crescent star
  p(11, 6, 1, 1, roles.eye);
  p(9, 4, 1, 1, roles.accent);
  p(4, 7, 11, 1, roles.outline);
  p(9, 3, 1, 9, roles.outline);

  // Framed Palette Poster on Wall (Top Right)
  p(34, 3, 11, 8, roles.outline);
  p(35, 4, 9, 6, roles.light);
  hexes.slice(0, 4).forEach((hx, idx) => {
    p(36 + idx * 2, 5, 1, 4, hx);
  });

  // Desk Edge
  p(2, 17, 44, 2, mixHex(roles.outline, roles.accent, 0.25));
  p(2, 18, 44, 1, roles.outline);
  p(5, 19, 3, 5, roles.outline);
  p(40, 19, 3, 5, roles.outline);

  // Retro Pixel Monitor Displaying Active Palette Swatches
  p(17, 6, 16, 10, roles.outline);
  p(18, 7, 14, 8, roles.outline);
  p(19, 8, 12, 6, '#09090B');
  // Animated Swatch Columns on Screen
  const swCount = Math.min(hexes.length, 5);
  for (let i = 0; i < swCount; i++) {
    p(20 + i * 2, 9, 2, 4, hexes[i]);
  }
  p(23, 16, 4, 1, roles.shadow);
  p(21, 17, 8, 1, roles.outline);

  // Warm Glowing Pixel Desk Lamp (Left of Monitor)
  p(7, 15, 4, 2, roles.accent);
  p(8, 13, 2, 2, roles.glass);
  p(9, 10, 1, 3, roles.light);
  p(7, 9, 5, 2, roles.accent);
  // Warm glow pixels
  p(6, 11, 1, 1, `${roles.light}99`);
  p(12, 11, 1, 1, `${roles.light}99`);

  // Steaming Coffee Mug on Desk
  p(12, 15, 3, 2, roles.light);
  p(15, 15, 1, 1, roles.light);
  p(13, 13, 1, 1, '#FFFFFFAA');
  p(14, 12, 1, 1, '#FFFFFF88');

  // ChromaSprite Mascot Sitting Happily on Right Side of Desk!
  const spritePx = Math.max(2, Math.floor((px * 9) / 16));
  const { sprite: actualSprite } = hashPaletteToSprite(hexes);
  const chosenSprite = sprite && sprite !== 'auto' ? sprite : actualSprite;
  const spriteW = 16 * spritePx;
  const deskTopY = oy + 17 * px;
  drawChromaSpriteOnCanvas(ctx, hexes, chosenSprite, ox + 36 * px - Math.round(spriteW / 2), deskTopY - spriteW + spritePx * 2, spritePx);

  ctx.restore();
}
