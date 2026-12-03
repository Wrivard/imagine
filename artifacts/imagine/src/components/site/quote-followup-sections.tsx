import { ArrowUpRight, MapPin, MessageSquareText, Phone } from 'lucide-react';
import { business, stats } from '@/content/site';
import { RatingBar } from './section-visuals';

export function QuoteFollowupSections() {
  const rating = stats[1].value.replace('/5', '');
  const reviewCount = stats[2].value;

  return (
    <>
      <section id="avis" className="on-dark on-neutral-dark border-t border-white/15 py-20 sm:py-32" aria-labelledby="quote-reviews-title">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-10">
          <div className="col-span-12 md:col-span-5">
            <p className="label text-muted-foreground">Avis clients</p>
            <h2 id="quote-reviews-title" className="display mt-6 text-[clamp(34px,4.2vw,56px)]">La parole à nos clients.</h2>
            <MessageSquareText className="mt-8 h-8 w-8 text-primary" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div className="col-span-12 md:col-span-7">
            <div className="flex flex-wrap items-end gap-6">
              <span className="text-[clamp(88px,13vw,176px)] font-medium leading-[.82] tracking-[-0.055em]">{rating}</span>
              <span className="pb-3 text-[17px] text-muted-foreground">sur 5 — {reviewCount} avis<br />publiés sur Houzz</span>
            </div>
            <div className="mt-6"><RatingBar value={Number(rating.replace(',', '.'))} /></div>
            <p className="mt-10 max-w-[52ch] text-[17px] leading-relaxed text-foreground/85">
              Découvrez les expériences de nos clients et leurs impressions sur les projets réalisés par notre équipe.
            </p>
            <a href={business.houzzReviewsUrl} target="_blank" rel="noopener noreferrer" className="group mt-8 inline-flex min-h-12 items-center gap-3 border border-foreground px-6 py-3 text-[15px] transition-colors hover:bg-foreground hover:text-background" data-testid="link-quote-houzz-reviews">
              Lire les avis sur Houzz <ArrowUpRight className="arrow-move h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <section id="contact" className="bg-background py-20 sm:py-32" aria-labelledby="quote-contact-title">
        <div className="wrap grid grid-cols-12 gap-x-6 gap-y-12">
          <div className="col-span-12 md:col-span-5">
            <p className="label text-muted-foreground">Contact</p>
            <h2 id="quote-contact-title" className="display mt-6 text-[clamp(34px,4.2vw,56px)]">Vous préférez nous parler?</h2>
            <p className="mt-7 max-w-[38ch] text-[17px] leading-relaxed text-muted-foreground">
              Appelez-nous pour discuter de vos travaux extérieurs ou de votre projet de rénovation.
            </p>
          </div>
          <div className="col-span-12 md:col-span-6 md:col-start-7">
            <div className="border-t-2 border-primary py-8">
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="label">Téléphone</h3>
              </div>
              <a href={business.phoneHref} className="group mt-5 inline-flex items-center gap-4 text-[clamp(28px,3.5vw,44px)] tracking-[-0.03em] link-u" data-testid="link-quote-contact-phone">
                {business.phoneDisplay} <ArrowUpRight className="arrow-move h-6 w-6 shrink-0" />
              </a>
            </div>
            <div className="border-t border-border py-8">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="label">Secteurs desservis</h3>
              </div>
              <p className="mt-5 text-[22px]">{business.area}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
