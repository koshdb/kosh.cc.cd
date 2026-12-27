// The production zone rewrites the footer email in HTML and injects one
// same-origin decoder. Preview deployments serve the original bytes.
const contact = /<a href="mailto:([^"<> ]+@[^"<> ]+)" (class="[^"]*")>\1<\/a>/;
const protectedContact = /<a href="\/cdn-cgi\/l\/email-protection#[0-9a-f]+" (class="[^"]*")><span class="__cf_email__" data-cfemail="[0-9a-f]+">\[email&#160;protected\]<\/span><\/a>/;
const decoder = /<script data-cfasync="false" src="\/cdn-cgi\/scripts\/[0-9a-f]+\/cloudflare-static\/email-decode\.min\.js"><\/script>(?=<\/body>)/;

export function matchesDeployment(file, expected, actual) {
  if (expected.equals(actual)) return true;
  if (!file.endsWith('.html')) return false;
  const original = expected.toString('utf8');
  const deployed = actual.toString('utf8');
  const link = contact.exec(original);
  const rewrite = protectedContact.exec(deployed);
  if (!link || !rewrite || link[2] !== rewrite[1] || !decoder.test(deployed)) return false;
  const restored = deployed.replace(protectedContact, () => link[0]).replace(decoder, '');
  return expected.equals(Buffer.from(restored));
}
