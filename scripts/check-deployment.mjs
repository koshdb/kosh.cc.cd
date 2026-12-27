import { matchesDeployment } from "./deployed-content.mjs";
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';

// Run against the specific preview or production deployment built in dist.
const { origin } = new URL(process.argv[2]);
const bundles = new URL('../dist/bundles/', import.meta.url);
const names = (await readdir(bundles)).filter(name => /\.(js|css)$/.test(name));
assert(names.length, 'Run npm run verify before checking a deployment');

function get(path) {
  // The CDN can cache requests from browsers and command-line clients separately.
  return fetch(origin + path, {
    headers: { Origin: origin },
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
}

// A build can change HTML, registry data or scripts independently.
for (const [route, file] of [
  ['/', 'index.html'], ['/download/', 'download/index.html'], ['/drivers/', 'drivers/index.html'],
  ['/extensions/', 'extensions/index.html'], ['/marketplace/', 'marketplace/index.html'],
  ['/release-manifest.json', 'release-manifest.json'], ['/registry.json', 'registry.json'],
  ['/catalog.json', 'catalog.json'],
]) {
  const response = await get(route);
  assert.equal(response.status, 200, route);
  const expected = await readFile(new URL('../dist/' + file, import.meta.url));
  assert.ok(matchesDeployment(file, expected, Buffer.from(await response.arrayBuffer())), 'Outdated content for ' + route);
}

const missing = await get('/bundles/missing-module.js');
assert.equal(missing.status, 404, 'Missing scripts must not return the home page');
assert.doesNotMatch(missing.headers.get('cache-control') || '', /immutable/i);
await missing.body?.cancel();

for (const name of names) {
  const response = await get('/bundles/' + name);
  assert.equal(response.status, 200, name);
  const type = name.endsWith('.js') ? /^(application|text)\/javascript\b/i : /^text\/css\b/i;
  assert.match(response.headers.get('content-type') || '', type, name);
  const expected = await readFile(new URL(name, bundles));
  assert(expected.equals(Buffer.from(await response.arrayBuffer())), 'Unexpected content for ' + name);
}
console.log('Verified ' + names.length + ' bundles and missing file handling at ' + origin);
