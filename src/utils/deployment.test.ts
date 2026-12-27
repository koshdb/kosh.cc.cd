import assert from 'node:assert/strict';
import test from 'node:test';
import { matchesDeployment, markContact } from '../../scripts/deployed-content.mjs';

const mail = '<a href="mailto:test@example.com" class="contact">test@example.com</a>';
const rewritten = '<a href="/cdn-cgi/l/email-protection#1234" class="contact"><span class="__cf_email__" data-cfemail="abcd">[email&#160;protected]</span></a>';
const script = '<script data-cfasync="false" src="/cdn-cgi/scripts/0123/cloudflare-static/email-decode.min.js"></script>';
const source = '<head></head><body>Current' + mail + '</body>';
const expected = Buffer.from(markContact(source));
const live = markContact(source).replace(mail, rewritten + script);

test('contact-only edits invalidate a previously deployed page', () => {
  const newSource = source.replaceAll('test@example.com', 'new@example.com');
  assert.ok(!matchesDeployment('index.html', Buffer.from(markContact(newSource)), Buffer.from(live)));
  assert.ok(!matchesDeployment('index.html', Buffer.from(source), Buffer.from(live)));
});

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
