/* Verres, palettes, boissons par défaut et rendu SVG des images de boissons. */
(function () {
  'use strict';

  const STEM = (top, bottom) =>
    `<path d="M50 ${top} L50 ${bottom}" stroke="var(--glass-stroke)" stroke-width="3" stroke-linecap="round"/>` +
    `<ellipse cx="50" cy="${bottom + 1}" rx="17" ry="3.2" fill="var(--glass-stroke)"/>`;

  const ICE = (cubes) => cubes.map(([x, y, r]) =>
    `<rect x="${x}" y="${y}" width="13" height="13" rx="2.5" transform="rotate(${r} ${x + 6.5} ${y + 6.5})" fill="rgba(255,255,255,.38)" stroke="rgba(255,255,255,.6)" stroke-width="1"/>`
  ).join('');

  // Chaque verre : forme (sert de contour et de masque), niveau du liquide,
  // niveau de la mousse, décor derrière/devant.
  const GLASSES = {
    pinte: {
      label: 'Pinte',
      shape: 'M27 12 L73 12 L66.5 87 Q66 91 62 91 L38 91 Q34 91 33.5 87 Z',
      liquidTop: 27, foamTop: 16,
    },
    chope: {
      label: 'Chope',
      shape: 'M20 18 L64 18 L64 84 Q64 90 58 90 L26 90 Q20 90 20 84 Z',
      liquidTop: 32, foamTop: 21,
      front: '<path d="M64 32 L72 32 Q81 32 81 41 L81 61 Q81 70 72 70 L64 70" fill="none" stroke="var(--glass-stroke)" stroke-width="5.5" stroke-linecap="round"/>',
    },
    vin: {
      label: 'Vin',
      shape: 'M29 10 L71 10 Q73 36 66 48 Q60 58 50 58 Q40 58 34 48 Q27 36 29 10 Z',
      liquidTop: 32, foamTop: 26,
      front: STEM(58, 86),
    },
    flute: {
      label: 'Flûte',
      shape: 'M39 6 L61 6 Q63 40 57.5 55 Q55 62 50 62 Q45 62 42.5 55 Q37 40 39 6 Z',
      liquidTop: 17, foamTop: 11,
      inner: '<circle cx="47" cy="48" r="1.3" fill="rgba(255,255,255,.7)"/><circle cx="52" cy="38" r="1.1" fill="rgba(255,255,255,.7)"/><circle cx="48" cy="28" r="1" fill="rgba(255,255,255,.7)"/><circle cx="53" cy="23" r=".9" fill="rgba(255,255,255,.7)"/>',
      front: STEM(62, 87),
    },
    cocktail: {
      label: 'Cocktail',
      shape: 'M14 14 L86 14 L50 54 Z',
      liquidTop: 20, foamTop: 15,
      back: '<path d="M70 4 L58 30" stroke="#9a6b3b" stroke-width="2" stroke-linecap="round"/>',
      front: STEM(54, 87) + '<circle cx="80" cy="14" r="8" fill="#c7e85a" stroke="#8fb52a" stroke-width="2"/><path d="M80 6 L80 22 M72 14 L88 14" stroke="#8fb52a" stroke-width="1.2"/>',
    },
    long: {
      label: 'Verre long',
      shape: 'M30 12 L70 12 L67.5 87 Q67 91 63 91 L37 91 Q33 91 32.5 87 Z',
      liquidTop: 24, foamTop: 17,
      inner: ICE([[37, 28, 12], [51, 34, -10], [40, 46, 25]]),
      back: '<path d="M62 2 L54 60" stroke="#ff4f6d" stroke-width="4" stroke-linecap="round"/>',
    },
    tumbler: {
      label: 'Whisky',
      shape: 'M22 38 L78 38 L76 85 Q75.5 90 70 90 L30 90 Q24.5 90 24 85 Z',
      liquidTop: 58, foamTop: 52,
      inner: ICE([[31, 50, 14], [47, 48, -8], [61, 53, 20]]),
      front: '<path d="M25 80 L75 80" stroke="var(--glass-stroke)" stroke-width="1.2" opacity=".6"/>',
    },
    shot: {
      label: 'Shot',
      shape: 'M33 40 L67 40 L63 86 Q63 89 60 89 L40 89 Q37 89 37 86 Z',
      liquidTop: 50, foamTop: 45,
      front: '<path d="M37.5 78 L62.5 78" stroke="var(--glass-stroke)" stroke-width="1.5" opacity=".7"/>',
    },
    tasse: {
      label: 'Tasse',
      opaque: true,
      shape: 'M18 38 L72 38 L68 70 Q65 82 53 82 L37 82 Q25 82 22 70 Z',
      rim: { cx: 45, cy: 38, rx: 27, ry: 5 },
      back: '<path d="M34 30 Q29 24 34 18 Q39 12 34 6 M46 30 Q41 24 46 18 Q51 12 46 6 M58 30 Q53 24 58 18 Q63 12 58 6" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2.6" stroke-linecap="round"/>' +
            '<ellipse cx="46" cy="88" rx="36" ry="5.5" fill="#f4efe8"/><ellipse cx="46" cy="87" rx="24" ry="3" fill="#ddd4c8"/>',
      front: '<path d="M70.5 46 Q84 44 83 55 Q82 66 66.5 65" fill="none" stroke="#f4efe8" stroke-width="5" stroke-linecap="round"/>',
    },
    bouteille: {
      label: 'Bouteille',
      shape: 'M42 10 L58 10 L58 22 Q58 30 66 37 Q71 42 71 50 L71 86 Q71 91 66 91 L34 91 Q29 91 29 86 L29 50 Q29 42 34 37 Q42 30 42 22 Z',
      liquidTop: 30, foamTop: 24,
      inner: '<rect x="29" y="54" width="42" height="22" fill="rgba(255,255,255,.82)"/><path d="M36 62 L64 62 M40 68 L60 68" stroke="rgba(0,0,0,.35)" stroke-width="2.4" stroke-linecap="round"/>',
      front: '<rect x="40" y="4" width="20" height="8" rx="2" fill="#d9a531"/>',
    },
  };

  const LIQUIDS = [
    '#f6b41c', '#c8621b', '#4a2612', '#f4dc8a', '#7b1030', '#f29aa0',
    '#f1e3a0', '#3a1d10', '#ff9a1f', '#ff6a1a', '#ff4f8b', '#7fd36b',
    '#39b8e6', '#cdeffc', '#c69c6d', '#ffffff',
  ];

  const BACKGROUNDS = [
    '#2b2140', '#1f3a5f', '#0f4c45', '#5a1e2c', '#6b3e12', '#1d1d22',
    '#f5c542', '#e85d75', '#3aa17e', '#8a5cf6', '#ff8a3d', '#e9e4da',
  ];

  const DEFAULT_DRINKS = [
    { name: 'Bière',       glass: 'pinte',     liquid: '#f6b41c', bg: '#1f3a5f', foam: true },
    { name: 'Ambrée',      glass: 'chope',     liquid: '#c8621b', bg: '#6b3e12', foam: true },
    { name: 'Vin rouge',   glass: 'vin',       liquid: '#7b1030', bg: '#e9e4da', foam: false },
    { name: 'Vin blanc',   glass: 'vin',       liquid: '#f1e3a0', bg: '#0f4c45', foam: false },
    { name: 'Rosé',        glass: 'vin',       liquid: '#f29aa0', bg: '#8a5cf6', foam: false },
    { name: 'Champagne',   glass: 'flute',     liquid: '#f4dc8a', bg: '#1d1d22', foam: true },
    { name: 'Spritz',      glass: 'vin',       liquid: '#ff6a1a', bg: '#f5c542', foam: false },
    { name: 'Cocktail',    glass: 'cocktail',  liquid: '#ff4f8b', bg: '#2b2140', foam: false },
    { name: 'Coca',        glass: 'long',      liquid: '#3a1d10', bg: '#e85d75', foam: true },
    { name: 'Jus d\'orange', glass: 'long',    liquid: '#ff9a1f', bg: '#3aa17e', foam: false },
    { name: 'Eau',         glass: 'long',      liquid: '#cdeffc', bg: '#39b8e6', foam: false },
    { name: 'Café',        glass: 'tasse',     liquid: '#3b2314', bg: '#ff8a3d', foam: true },
    { name: 'Whisky',      glass: 'tumbler',   liquid: '#c8621b', bg: '#5a1e2c', foam: false },
    { name: 'Shot',        glass: 'shot',      liquid: '#7fd36b', bg: '#1d1d22', foam: false },
  ];

  let uid = 0;

  function foamPath(top, bottom) {
    // Vague régulière pour le dessus de la mousse.
    let d = `M0 ${bottom} L0 ${top + 2}`;
    for (let x = 0; x < 100; x += 10) {
      d += ` Q${x + 5} ${top - 3} ${x + 10} ${top + 2}`;
    }
    return d + ` L100 ${bottom} Z`;
  }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  function luminance(hex) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }

  function isLight(hex) { return luminance(hex) > 0.45; }

  /** Renvoie le SVG (chaîne) d'une boisson : verre + liquide (+ mousse) sur transparent. */
  function drinkSVG(drink) {
    const g = GLASSES[drink.glass] || GLASSES.pinte;
    const id = 'd' + (++uid);
    const liquid = drink.liquid || '#f6b41c';
    const darkBg = !isLight(drink.bg || '#2b2140');
    const stroke = darkBg ? 'rgba(255,255,255,.92)' : 'rgba(30,22,40,.85)';
    const foamColor = shade(liquid, 0.82);
    let body;

    if (g.opaque) {
      const r = g.rim;
      body =
        `<path d="${g.shape}" fill="#f4efe8"/>` +
        `<path d="${g.shape}" fill="url(#${id}s)" opacity=".5"/>` +
        `<ellipse cx="${r.cx}" cy="${r.cy}" rx="${r.rx}" ry="${r.ry}" fill="#ddd4c8"/>` +
        `<ellipse cx="${r.cx}" cy="${r.cy + 0.6}" rx="${r.rx - 3}" ry="${r.ry - 1.4}" fill="${liquid}"/>` +
        (drink.foam ? `<ellipse cx="${r.cx}" cy="${r.cy + 0.6}" rx="${r.rx - 9}" ry="${r.ry - 2.4}" fill="${foamColor}" opacity=".85"/>` : '');
    } else {
      const top = drink.foam ? g.liquidTop : g.foamTop + 4;
      body =
        `<g clip-path="url(#${id}c)">` +
          `<rect width="100" height="100" fill="rgba(255,255,255,.14)"/>` +
          `<rect y="${top}" width="100" height="${100 - top}" fill="${liquid}"/>` +
          (g.inner || '') +
          (drink.foam ? `<path d="${foamPath(g.foamTop, top + 1.5)}" fill="${foamColor}"/>` : '') +
          `<rect width="100" height="100" fill="url(#${id}s)"/>` +
        `</g>` +
        `<path d="${g.shape}" fill="none" stroke="var(--glass-stroke)" stroke-width="2.6" stroke-linejoin="round"/>`;
    }

    const svg = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` +
      `<defs>` +
        `<clipPath id="${id}c"><path d="${g.shape}"/></clipPath>` +
        `<linearGradient id="${id}s" x1="0" x2="1" y1="0" y2="0">` +
          `<stop offset="0" stop-color="#fff" stop-opacity=".28"/>` +
          `<stop offset=".35" stop-color="#fff" stop-opacity="0"/>` +
          `<stop offset=".8" stop-color="#000" stop-opacity=".08"/>` +
          `<stop offset="1" stop-color="#000" stop-opacity=".22"/>` +
        `</linearGradient>` +
      `</defs>` +
      (g.back || '') + body + (g.front || '') +
      `</svg>`;
    return svg.split('var(--glass-stroke)').join(stroke);
  }

  window.Drinks = { GLASSES, LIQUIDS, BACKGROUNDS, DEFAULT_DRINKS, drinkSVG, isLight };
})();
