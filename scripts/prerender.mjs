import fs from 'node:fs';
import { markContact } from './deployed-content.mjs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = path.resolve(import.meta.dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrEntry = pathToFileURL(path.join(rootDir, '.ssr-tmp', 'entry-server.js')).href;

const { render } = await import(ssrEntry);
const template = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');

const ROUTES = ['/', '/marketplace', '/drivers', '/extensions', '/engines', '/download', '/releases', '/docs'];

for (const route of ROUTES) {
  const { html, head } = await render(route);
  // Incomplete React Suspense boundaries require JavaScript to reveal the page.
  if (html.includes('<!--$?-->') || html.includes('<!--$!-->')) {
    throw new Error(`Unresolved page content while prerendering ${route}`);
  }
  // A publisher name may contain literal replacement tokens such as $& or $$.
  const outputHtml = template.replace(/<!--ssr-(head|outlet)-->/g,
    (_, slot) => slot === 'head' ? head : html);

  const outPath =
    route === '/'
      ? path.join(distDir, 'index.html')
      : path.join(distDir, route.slice(1), 'index.html');

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, markContact(outputHtml), 'utf-8');
  console.log(`Pre-rendered static ${path.relative(rootDir, outPath)} for route ${route}`);
}

for (const file of ['catalog.json', 'registry.json']) {
  fs.copyFileSync(path.join(rootDir, 'src/utils', file), path.join(distDir, file));
}

const manifestPath = path.join(distDir, 'release-manifest.json');
if (!fs.existsSync(manifestPath)) {
  const pubManifest = path.join(rootDir, 'public', 'release-manifest.json');
  if (fs.existsSync(pubManifest)) {
    fs.copyFileSync(pubManifest, manifestPath);
  }
}
