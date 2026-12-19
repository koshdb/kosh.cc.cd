import { prerender } from 'react-dom/static';
import App from './App';
import { getRouteSeoMeta, type SiteRoute } from './routes';

export async function render(route: SiteRoute = '/') {
  const seo = getRouteSeoMeta(route);
  const head = [
    `<title>${seo.title}</title>`,
    `<meta name="description" content="${seo.description.replace(/"/g, '&quot;')}" />`,
    `<link rel="canonical" href="${seo.canonical}" />`,
    `<meta property="og:url" content="${seo.canonical}" />`,
    `<meta property="og:title" content="${seo.title.replace(/"/g, '&quot;')}" />`,
    `<meta property="og:description" content="${seo.description.replace(/"/g, '&quot;')}" />`,
    `<meta name="twitter:title" content="${seo.title.replace(/"/g, '&quot;')}" />`,
    `<meta name="twitter:description" content="${seo.description.replace(/"/g, '&quot;')}" />`,
    `<script type="application/ld+json">${JSON.stringify(seo.jsonLd)}</script>`,
  ].join('\n    ');

  const { prelude } = await prerender(<App initialRoute={route} />, {
    // Emit even large pages inline so their content is visible without JavaScript.
    progressiveChunkSize: Number.MAX_SAFE_INTEGER,
    onError(error) { throw error; },
  });
  return { html: await new Response(prelude).text(), head };
}
