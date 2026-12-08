import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyReleaseAsset,
  extractReleaseHighlights,
  parseGitHubReleases,
} from './githubReleases';

test('parseGitHubReleases parses non-draft GitHub releases and filters draft entries', () => {
  const parsed = parseGitHubReleases([
    { draft: true, tag_name: 'v9.9.9', name: 'Draft', assets: [] },
    {
      draft: false,
      prerelease: true,
      tag_name: 'v0.2.0-beta.2',
      name: 'Kosh v0.2.0-beta.2',
      published_at: '2026-12-08T00:02:02Z',
      html_url: 'https://github.com/koshdb/kosh/releases/tag/v0.2.0-beta.2',
      body: '- **Vault**: Encrypted secret store\n- Fixed modal wheel scroll',
      assets: [
        {
          name: 'Kosh-0.2.0-beta.2-universal.dmg',
          size: 92600000,
          download_count: 14,
          browser_download_url: 'https://example.com/Kosh-0.2.0-beta.2-universal.dmg',
          digest: 'sha256:abcd1234',
        },
        {
          name: 'SHA256SUMS.txt',
          size: 2048,
          download_count: 3,
          browser_download_url: 'https://example.com/SHA256SUMS.txt',
        },
      ],
    },
  ]);

  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].version, '0.2.0-beta.2');
  assert.equal(parsed[0].totalDownloads, 17);
  assert.equal(parsed[0].assets[0].platform, 'macos');
  assert.equal(parsed[0].assets[0].arch, 'universal');
  assert.equal(parsed[0].assets[0].sha256, 'abcd1234');
  assert.deepEqual(parsed[0].highlights, [
    'Vault: Encrypted secret store',
    'Fixed modal wheel scroll',
  ]);
});

test('classifyReleaseAsset and extractReleaseHighlights normalize metadata safely', () => {
  assert.deepEqual(classifyReleaseAsset('Kosh-0.2.0-beta.2-x86_64.msi'), {
    platform: 'windows',
    arch: 'x64',
  });
  assert.deepEqual(classifyReleaseAsset('Kosh-0.2.0-beta.2-arm64.deb'), {
    platform: 'linux',
    arch: 'arm64',
  });
  assert.equal(extractReleaseHighlights('').length, 0);
});
