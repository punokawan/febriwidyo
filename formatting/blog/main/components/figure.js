'use strict';
const { escAttr } = require('../lib/util.js');

const SIZES = {
  hero: '(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc(100vw - 40px), (max-width: 1239px) calc((100vw - 84px) * 0.475), 549px',
  inline: '(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc(100vw - 40px), (max-width: 1100px) calc(100vw - 284px), (max-width: 1239px) calc(100vw - 628px), 612px',
  card: '(max-width: 600px) calc(100vw - 32px), (max-width: 900px) calc((100vw - 62px) / 2), (max-width: 1239px) calc((100vw - 84px) / 3), 385px',
};

// <picture> dari nama dasar gambar; dir = jalur ke folder gambar, kind = hero | inline | card
function picture(ctx, art, name, alt, kind, dir) {
  const base = name.replace(/\.webp$/, '');
  if (!ctx.hasVariants(art.slug, base)) {
    // gambar tunggal (belum ada varian 800 dan 1600)
    const [sw, sh] = ctx.imageSize(art.slug, base + '.webp');
    return '<img src="' + dir + base + '.webp" width="' + sw + '" height="' + sh + '" alt="' + escAttr(alt) + '"' + (kind === 'hero' ? ' fetchpriority="high"' : ' loading="lazy"' + (kind === 'inline' ? ' decoding="async"' : '')) + ' />';
  }
  // varian 800 dan 1600 (bawaan), atau 640 dan 960 (gambar kartu seri)
  const small = ctx.hasVariants(art.slug, base) === 640 ? 640 : 800;
  const big = small === 640 ? 960 : 1600;
  const [w, h] = ctx.imageSize(art.slug, base + '-' + (kind === 'card' ? small === 640 ? big : small : big) + '.webp');
  const set = kind === 'card' ? dir + base + '-' + (small === 640 ? big : small) + '.webp ' + (small === 640 ? big : small) + 'w' : dir + base + '-' + small + '.webp ' + small + 'w, ' + dir + base + '-' + big + '.webp ' + big + 'w';
  const extra = kind === 'hero' ? ' fetchpriority="high"' : ' loading="lazy"' + (kind === 'inline' ? ' decoding="async"' : '');
  return '<picture><source type="image/webp" srcset="' + set + '" sizes="' + SIZES[kind] + '" />' +
    '<img src="' + dir + base + '-' + (kind === 'card' ? (small === 640 ? big : small) : big) + '.webp" width="' + w + '" height="' + h + '" alt="' + escAttr(alt) + '"' + extra + ' /></picture>';
}
const inlineFigure = (ctx, art, name, alt) => '<figure class="inline-fig">' + picture(ctx, art, name, alt, 'inline', '../') + '</figure>';
module.exports = { picture, inlineFigure };
