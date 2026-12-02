import { useEffect } from 'react';
import { business, img, areas } from '@/content/site';

type Seo = { title: string; description: string; image?: string; path: string };

function setMeta(attr: 'name' | 'property', key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

// Aucune URL canonique de production n'est définie tant que le domaine n'est pas confirmé.
export function useSeo({ title, description, image = img.hero, path }: Seo) {
  useEffect(() => {
    document.title = title;
    document.documentElement.lang = 'fr-CA';
    const abs = (u: string) => new URL(u, window.location.origin).toString();
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', abs(image));
    setMeta('property', 'og:url', abs(`${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`));
    setMeta('property', 'og:locale', 'fr_CA');
    setMeta('property', 'og:type', 'website');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);

    const id = 'ld-localbusiness';
    document.getElementById(id)?.remove();
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.id = id;
    s.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'GeneralContractor',
      name: business.legalName,
      alternateName: business.tradeName,
      founder: { '@type': 'Person', name: business.founder },
      foundingDate: String(business.founded),
      telephone: business.phoneHref.replace('tel:', ''),
      image: abs(img.hero),
      areaServed: areas.map((a) => ({ '@type': 'City', name: a })),
      sameAs: [business.houzzUrl],
      inLanguage: 'fr-CA',
    });
    document.head.appendChild(s);
  }, [title, description, image, path]);
}
