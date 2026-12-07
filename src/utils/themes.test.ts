import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE_THEMES,
  getThemeOption,
  normalizeThemeId,
  resolveEffectiveScheme,
} from './themes';

test('theme catalog covers dark, OLED, high-contrast, light, daylight glare-cut, and warm paper presets', () => {
  const ids = SITE_THEMES.map((t) => t.id);
  for (const required of [
    'system',
    'oled',
    'modern-dark',
    'warm-night',
    'hc-dark',
    'modern-light',
    'daylight',
    'paper',
    'hc-light',
  ] as const) {
    assert.ok(ids.includes(required), `Missing theme preset: ${required}`);
  }
});

test('normalizeThemeId falls back safely to system and resolves scheme correctly', () => {
  assert.equal(normalizeThemeId(null), 'system');
  assert.equal(normalizeThemeId('unknown-theme'), 'system');
  assert.equal(normalizeThemeId('oled'), 'oled');
  assert.equal(getThemeOption('oled').swatches[0], '#000000');

  assert.equal(resolveEffectiveScheme('system', true), 'dark');
  assert.equal(resolveEffectiveScheme('system', false), 'light');
  assert.equal(resolveEffectiveScheme('oled', false), 'dark');
  assert.equal(resolveEffectiveScheme('paper', true), 'light');
});
