import { renderToString } from 'react-dom/server';
import App from './App';
import { getRouteSeoMeta, type SiteRoute } from './routes';

export function render(route: SiteRoute = '/'): { html: string; head: string } {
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

  return {
    html: renderToString(<App initialRoute={route} />),
    head,
  };
}
