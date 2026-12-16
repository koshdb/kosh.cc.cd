import assert from 'node:assert/strict';
import test from 'node:test';
import { filterPackageRegistries, PACKAGE_REGISTRIES } from './registries.ts';

test('package registry directory includes all 12 distribution channels with HTTPS links', () => {
  assert.equal(PACKAGE_REGISTRIES.length, 12);
  for (const entry of PACKAGE_REGISTRIES) {
    assert.ok(entry.id, 'entry id required');
    assert.ok(entry.command.trim().length > 0, `command missing for ${entry.id}`);
    assert.match(entry.primaryUrl, /^https:\/\//, `primaryUrl must be HTTPS for ${entry.id}`);
    for (const link of entry.secondaryLinks) {
      assert.match(link.url, /^https:\/\//, `secondary link must be HTTPS for ${entry.id}`);
    }
  }
});

test('filterPackageRegistries segments live channels and OS groups accurately', () => {
  const all = filterPackageRegistries('all');
  const live = filterPackageRegistries('live-only');
  const macos = filterPackageRegistries('macos');
  const windows = filterPackageRegistries('windows');
  const linux = filterPackageRegistries('linux');

  assert.equal(all.length, PACKAGE_REGISTRIES.length);
  assert.ok(live.every((e) => e.status === 'live'));
  assert.ok(live.some((e) => e.id === 'homebrew-tap'));
  assert.ok(live.some((e) => e.id === 'scoop-bucket'));
  assert.ok(macos.some((e) => e.id === 'homebrew-tap'));
  assert.ok(windows.some((e) => e.id === 'winget'));
  assert.ok(linux.some((e) => e.id === 'flathub'));
});
