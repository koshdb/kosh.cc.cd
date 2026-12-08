import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SITE_THEMES,
  getThemeOption,
  normalizeThemeId,
  resolveEffectiveScheme,
} from './themes';

test('theme system exposes strictly minimalist dark and light themes', () => {
  assert.equal(SITE_THEMES.length, 2);
  assert.deepEqual(
    SITE_THEMES.map((t) => t.id),
    ['dark', 'light'],
  );
  assert.equal(getThemeOption('dark').swatches[0], '#050608');
  assert.equal(getThemeOption('light').swatches[0], '#FFFFFF');
});

test('normalizeThemeId maps legacy presets cleanly onto dark or light', () => {
  assert.equal(normalizeThemeId(null), 'dark');
  assert.equal(normalizeThemeId('unknown'), 'dark');
  assert.equal(normalizeThemeId('oled'), 'dark');
  assert.equal(normalizeThemeId('modern-dark'), 'dark');
  assert.equal(normalizeThemeId('paper'), 'light');
  assert.equal(normalizeThemeId('daylight'), 'light');
  assert.equal(normalizeThemeId('light'), 'light');

  assert.equal(resolveEffectiveScheme('dark', false), 'dark');
  assert.equal(resolveEffectiveScheme('light', true), 'light');
});
