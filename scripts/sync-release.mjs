import { validateDrivers, validateInstallers } from '../src/utils/installerFiles.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const tag = process.argv[2];
assert.match(tag ?? '', /^v\d+\.\d+\.\d+$/, 'Usage: npm run release:sync -- vX.Y.Z');
const version = tag.slice(1);
const repo = 'koshdb/kosh';
const gh = (...args) => execFileSync('gh', [...args, '-R', repo], { encoding: 'utf8' });
const data = JSON.parse(gh('release', 'view', tag, '--json', 'tagName,isDraft,isPrerelease,publishedAt,body,assets,url'));
assert.equal(data.tagName, tag);
assert.ok(data.publishedAt && !data.isDraft && !data.isPrerelease);
const sums = gh('release', 'download', tag, '-p', 'SHA256SUMS.txt', '-O', '-');
const sha256 = {};
const sizes = {};
const driverSizes = {};
const base = `https://github.com/${repo}/releases/download/${tag}`;
const artifacts = { macos: [], windows: [], linux: [] };
for (const line of sums.trim().split(/\r?\n/)) {
  const match = /^([a-f0-9]{64})\s+([\w.-]+)$/.exec(line);
  assert.ok(match, 'Invalid checksum entry');
  const [, hash, file] = match;
  assert.ok(file.includes(version) && !Object.hasOwn(sha256, file));
  const asset = data.assets.find(a => a.name === file);
  assert.equal(asset?.digest, 'sha256:' + hash, file);
  sha256[file] = hash;
  if (file.startsWith("kosh-driver-")) driverSizes[file] = asset.size;
  // Verify the complete release, but only list app downloads on the downloads page.
  if (/^kosh-drivers?-/i.test(file)) continue;
  sizes[file] = asset.size;
  const url = base + '/' + file;
  if (/apple-darwin|macos|\.dmg$|\.pkg$/.test(file)) artifacts.macos.push(url);
  else if (/windows|\.msi[x]?$|\.exe$|\.nupkg$/.test(file)) artifacts.windows.push(url);
  else if (/linux|\.AppImage$|\.rpm$|\.deb$/.test(file)) artifacts.linux.push(url);
  else assert.ok(file.includes('-source.'), 'Unclassified asset ' + file);
}
assert.equal(Object.keys(sha256).length, data.assets.length - 1);
const checksumFile = data.assets.find(a => a.name === 'SHA256SUMS.txt');
sizes[checksumFile.name] = checksumFile.size;
for (const [os, urls] of Object.entries(artifacts)) assert.ok(urls.length, os);
validateInstallers(version, sha256, sizes);
const catalog = JSON.parse(readFileSync('src/utils/catalog.json', 'utf8'));
validateDrivers(version, catalog.drivers, sha256, driverSizes);
const notes = data.body.split('### Package Managers')[0].trim();
const manifest = {
  version, tag, prerelease: false, releaseUrl: data.url, checksumsUrl: base + '/SHA256SUMS.txt',
  notes, sha256, artifacts,
};
function save(path, value) {
  writeFileSync(path, JSON.stringify(value, null, 2) + '\n');
}
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
for (const path of ['README.md', 'public/llms-full.txt']) {
  writeFileSync(path, readFileSync(path, 'utf8').replaceAll(pkg.version, version));
}
pkg.version = lock.version = lock.packages[''].version = version;
save('package.json', pkg);
save('package-lock.json', lock);
save('public/release-manifest.json', manifest);
save('src/utils/latestRelease.json', { version, publishedAt: data.publishedAt, notes, sha256, sizes, driverSizes });
console.log('Verified', Object.keys(sha256).length, 'release digests for', tag);
