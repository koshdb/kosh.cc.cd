import { validateInstallers, installerFiles } from './installerFiles.mjs';
import latest from './latestRelease.json';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectEnvironmentFromHints,
  getPrimaryArtifact,
  getArtifactsForSelection,
  getPackageManagers,
  RELEASE_BASE_URL,
  buildChecksumsText,
  buildInstallScript,
  RELEASE_VERSION,
} from './osDetect';

test('detects macOS Apple Silicon from UA client hints', () => {
  const env = detectEnvironmentFromHints({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    uaDataPlatform: 'macOS',
    uaDataArchitecture: 'arm',
  });
  assert.equal(env.os, 'macos');
  assert.equal(env.arch, 'arm64');
  assert.equal(env.archLabel, 'Apple Silicon');
  assert.equal(env.detected, true);
});

test('detects macOS Intel when x86 architecture hint is present', () => {
  const env = detectEnvironmentFromHints({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    uaDataPlatform: 'macOS',
    uaDataArchitecture: 'x86',
  });
  assert.equal(env.os, 'macos');
  assert.equal(env.arch, 'x64');
  assert.equal(env.archLabel, 'Intel x86_64');
});

test('detects Linux x86_64 from standard headless Chromium user agent', () => {
  const env = detectEnvironmentFromHints({
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0',
    platform: 'Linux x86_64',
  });
  assert.equal(env.os, 'linux');
  assert.equal(env.arch, 'x64');
  assert.equal(env.osLabel, 'Linux');
  assert.equal(env.archLabel, 'x86_64');
});

test('detects Windows ARM64 from platform and architecture hints', () => {
  const env = detectEnvironmentFromHints({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; ARM64)',
    uaDataPlatform: 'Windows',
    uaDataArchitecture: 'arm',
  });
  assert.equal(env.os, 'windows');
  assert.equal(env.arch, 'arm64');
  assert.equal(env.osLabel, 'Windows');
});

test('resolves primary artifact and orders matching architecture first', () => {
  const primary = getPrimaryArtifact('linux', 'arm64');
  assert.equal(primary.id, 'linux-arm64-appimage');

  const ordered = getArtifactsForSelection('windows', 'arm64');
  assert.equal(ordered[0].arch, 'arm64');
  assert.ok(ordered.length >= 2);
});

test('selected packages, links and commands use the same release and CPU', () => {
  for (const arch of ['x64', 'arm64'] as const) {
    const cpu = arch === 'arm64' ? 'aarch64' : 'x86_64';
    for (const os of ['linux', 'windows'] as const) {
      const artifacts = getArtifactsForSelection(os, arch);
      const filenames = artifacts.map(a => a.filename);
      assert.ok(artifacts.every(a => a.arch === arch));
      const suffixes = os === 'linux'
        ? [`${cpu}.AppImage`, arch === 'arm64' ? 'arm64.deb' : 'amd64.deb', `${cpu}.rpm`]
        : [`${cpu}.msi`, `${cpu}-windows.zip`];
      assert.deepEqual(filenames, suffixes.map(name => `Kosh-${RELEASE_VERSION}-${name}`));
      const options = getPackageManagers(os, arch);
      assert.ok(!options.some(item => item.id === 'winget'));
      for (const file of filenames.filter(name => /\.(deb|rpm|msi)$/.test(name))) {
        const option = options.find(item => item.registryUrl === `${RELEASE_BASE_URL}/${file}`);
        assert.ok(option?.command.includes(`${RELEASE_BASE_URL}/${file}`));
        if (os === 'linux') assert.ok(option?.command.endsWith('install ./' + file));
      }
    }
    assert.ok(getArtifactsForSelection('macos', arch).every(a => a.filename.includes('universal')));
  }
});

test('generates verifiable SHA-256 checksums and platform-specific install scripts', () => {
  const sums = buildChecksumsText();
  assert.match(sums, new RegExp(`Kosh ${RELEASE_VERSION}`));
  assert.match(sums, new RegExp(`Kosh-${RELEASE_VERSION.replace(/\./g, '\\.')}-universal\\.dmg`));

  const psScript = buildInstallScript('windows', 'x64');
  assert.match(psScript, /scoop install kosh/);

  const shScript = buildInstallScript('macos', 'arm64');
  assert.match(shScript, /brew install --cask kosh/);
});

test('installer metadata matches the public updater manifest', async () => {
  const { readFileSync } = await import('node:fs');
  const manifest = JSON.parse(readFileSync('public/release-manifest.json', 'utf8'));
  assert.equal(manifest.version, RELEASE_VERSION);
  const sums = buildChecksumsText();
  for (const os of ['macos', 'windows', 'linux'] as const) {
    for (const artifact of getArtifactsForSelection(os, 'x64')) {
      assert.equal(manifest.sha256[artifact.filename], artifact.sha256);
      assert.ok(manifest.artifacts[os].includes(artifact.downloadPath));
      assert.ok(sums.includes(artifact.sha256 + '  ' + artifact.filename));
    }
  }
  assert.equal(sums.trim().split('\n').length, Object.keys(manifest.sha256).length + 3);
});

test('release sync rejects incomplete installer metadata before updating the site', () => {
  const { version, sha256, sizes } = latest;
  validateInstallers(version, sha256, sizes);
  for (const name of Object.values(installerFiles(version))) {
    assert.throws(() => validateInstallers(version, { ...sha256, [name]: undefined }, sizes));
    for (const size of [undefined, 0, -1, 1.5]) {
      assert.throws(() => validateInstallers(version, sha256, { ...sizes, [name]: size }));
    }
  }
});
