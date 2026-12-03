import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const css = await readFile(new URL('src/index.css', root), 'utf8');

function tokens(selector) {
  const result = {};
  for (const block of css.matchAll(new RegExp(`${selector}\\s*\\{([^}]+)\\}`, 'g'))) {
    for (const [, key, value] of block[1].matchAll(/--([\w-]+):\s*([^;]+);/g)) {
      result[key] = value.trim();
    }
  }
  return result;
}

const light = tokens(':root');
const dark = { ...light, ...tokens('\\.on-dark') };
function resolve(key, theme) {
  assert.ok(theme[key], `Missing color token: ${key}`);
  const alias = theme[key].match(/^var\(--([\w-]+)\)$/);
  return alias ? resolve(alias[1], theme) : theme[key];
}
function rgb(value) {
  assert.match(value, /^[\d.]+ [\d.]+% [\d.]+%$/);
  const [h, s, l] = value.match(/[\d.]+/g).map(Number);
  const lightness = l / 100;
  const a = (s / 100) * Math.min(lightness, 1 - lightness);
  return [0, 8, 4].map((n) => {
    const k = (n + h / 30) % 12;
    return lightness - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  });
}
function luminance(color) {
  return color.reduce((sum, c, i) => {
    const linear = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    return sum + linear * [0.2126, 0.7152, 0.0722][i];
  }, 0);
}
function contrast(a, b) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const color = (key, theme = light) => rgb(resolve(key, theme));
const hex = (c) => '#' + c.map((n) => Math.round(n * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
assert.equal(hex(color('gold')), '#DBA876');
assert.equal(hex(color('charcoal')), '#1B1B1B');
assert.equal(resolve('accent', light), resolve('gold', light));
assert.equal(resolve('accent-ink', light), resolve('charcoal', light));
assert.equal(resolve('accent-ink', dark), resolve('gold', dark));

for (const [theme, label] of [[light, 'light'], [dark, 'dark']]) {
  for (const [fg, bg, minimum] of [
    ['foreground', 'background', 4.5],
    ['muted-foreground', 'background', 4.5],
    ['accent-ink', 'background', 4.5],
    ['primary-foreground', 'primary', 4.5],
    ['primary-foreground', 'gold-hover', 4.5],
    ['ring', 'background', 3],
  ]) {
    const ratio = contrast(color(fg, theme), color(bg, theme));
    assert.ok(ratio >= minimum, `${label}: ${fg}/${bg} only ${ratio.toFixed(2)}:1`);
    console.log(`${label} ${fg}/${bg}: ${ratio.toFixed(2)}:1`);
  }
}
assert.ok(contrast(color('input'), color('card')) >= 3, 'Input borders must remain visible');
assert.ok(contrast(color('destructive'), color('card')) >= 4.5, 'Error text must remain readable');
const selectedCard = color('gold').map((c, i) => c * 0.1 + color('card')[i] * 0.9);
assert.ok(contrast(color('accent-ink'), selectedCard) >= 4.5, 'Selected card text must remain readable');

async function checkLegacyColors(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir);
    if (entry.isDirectory()) await checkLegacyColors(url);
    else if (/\.(css|tsx?|svg)$/.test(entry.name)) {
      assert.doesNotMatch(await readFile(url, 'utf8'),
        /--(?:gold-ink|wood|olive|cedar|ember)\b|bg-ember\b|#(?:FF3C00|754A1F)\b|(?:17 66%|30 48% 28%|30 58% 29%)/i,
        `Legacy brand color returned in ${url.pathname}`);
    }
  }
}
await checkLegacyColors(new URL('src/', root));
assert.doesNotMatch(await readFile(new URL('public/favicon.svg', root), 'utf8'), /#FF3C00/i);
assert.match(await readFile(new URL('index.html', root), 'utf8'), /name="theme-color" content="#1B1B1B"/);
console.log('Palette checked: original gold, neutral ink, readable controls, no legacy copper/brown tokens.');
