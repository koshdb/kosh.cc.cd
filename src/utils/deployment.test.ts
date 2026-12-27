import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesDeployment } from '../../scripts/deployed-content.mjs';

const mail = '<a href="mailto:test@example.com" class="contact">test@example.com</a>';
const rewritten = '<a href="/cdn-cgi/l/email-protection#1234" class="contact"><span class="__cf_email__" data-cfemail="abcd">[email&#160;protected]</span></a>';
const script = '<script data-cfasync="false" src="/cdn-cgi/scripts/0123/cloudflare-static/email-decode.min.js"></script>';
const expected = Buffer.from('<body>Current' + mail + '</body>');
const live = '<body>Current' + rewritten + script + '</body>';

test('deployment accepts original HTML and the footer email rewrite', () => {
  assert.ok(matchesDeployment('index.html', expected, expected));
  assert.ok(matchesDeployment('index.html', expected, Buffer.from(live)));
  assert.ok(!matchesDeployment('registry.json', expected, Buffer.from(live)));
});

test('deployment rejects stale content, changed markup and unexpected scripts', () => {
  for (const html of [
    live.replace('Current', 'Previous'), live.replace('contact', 'old'),
    live.replace(script, ''), live.replace(script, script + script),
    live.replace('/cdn-cgi/scripts/', 'https://example.net/'),
    live.replace('email-decode.min.js', 'other.js'),
  ]) assert.ok(!matchesDeployment('index.html', expected, Buffer.from(html)));
});
