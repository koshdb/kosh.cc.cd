import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = path.resolve(import.meta.dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrEntry = pathToFileURL(path.join(rootDir, '.ssr-tmp', 'entry-server.js')).href;

const { render } = await import(ssrEntry);
const appHtml = render();

const indexPath = path.join(distDir, 'index.html');
const template = fs.readFileSync(indexPath, 'utf-8');
const rendered = template
  .replace('<!--ssr-head-->', '')
  .replace('<!--ssr-outlet-->', appHtml);

fs.writeFileSync(indexPath, rendered, 'utf-8');

const manifestPath = path.join(distDir, 'release-manifest.json');
if (!fs.existsSync(manifestPath)) {
  const pubManifest = path.join(rootDir, 'public', 'release-manifest.json');
  if (fs.existsSync(pubManifest)) {
    fs.copyFileSync(pubManifest, manifestPath);
  }
}

console.log('Pre-rendered static dist/index.html for Kosh.');
