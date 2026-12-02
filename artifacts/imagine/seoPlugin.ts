import type { Plugin } from 'vite';
import { business } from './src/content/business';

const quote = {
  title: 'Demander une soumission — Imagine Entrepreneurs',
  description: 'Parlez-nous de votre patio, balcon, clôture, pergola ou projet de rénovation à Montréal ou sur la Rive-Sud. Joignez photos et plans à votre demande de soumission.',
};
const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function transform(html: string, isQuote: boolean): string {
  if (isQuote) {
    html = html.replace(/<title>.*?<\/title>/, `<title>${quote.title}</title>`)
      .replace(/(<meta name="description" content=")[^"]*"/, `$1${escape(quote.description)}"`)
      .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${escape(quote.title)}"`)
      .replace(/(<meta property="og:description" content=")[^"]*"/, `$1${escape(quote.description)}"`)
      .replace(/patio-contemporain.webp/g, 'patio-ensemble.webp');
  }
  const json = JSON.stringify({
    '@context': 'https://schema.org', '@type': 'GeneralContractor',
    name: business.legalName, alternateName: business.tradeName,
    foundingDate: String(business.founded),
    telephone: business.phoneHref.replace('tel:', ''),
    areaServed: ['Montréal', 'Rive-Sud'], sameAs: [business.houzzUrl],
  }).replace(/</g, '\\u003c');
  if (!html.includes('id="ld-localbusiness"')) {
    html = html.replace('</head>', `<script id="ld-localbusiness" type="application/ld+json">${json}</script></head>`);
  }
  return html;
}

// Route-specific metadata is present even before JavaScript runs.
export function seoPlugin(): Plugin {
  return {
    name: 'imagine-route-seo',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      return transform(html, (ctx.originalUrl || ctx.path).split('?')[0]!.replace(/\/$/, '') === '/soumission');
    },
    generateBundle(_options, bundle) {
      const index = bundle['index.html'];
      if (index?.type === 'asset') {
        this.emitFile({ type: 'asset', fileName: 'soumission/index.html', source: transform(String(index.source), true) });
      }
    },
  };
}
