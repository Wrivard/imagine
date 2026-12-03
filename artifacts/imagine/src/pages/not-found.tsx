import { Link } from 'wouter';
import { ArrowUpRight } from 'lucide-react';
import { SiteLayout } from '@/components/site/layout';

export default function NotFound() {
  return (
    <SiteLayout>
      <section className="wrap py-32 sm:py-44">
        <p className="label text-muted-foreground">Erreur 404</p>
        <h1 className="display mt-6 text-[clamp(48px,8vw,112px)]">Cette page <span className="serif-i text-accent-ink underline decoration-primary underline-offset-8">n’existe pas.</span></h1>
        <div className="mt-12 flex flex-wrap gap-6 items-center">
          <Link href="/" className="group inline-flex items-center gap-2 h-12 px-6 bg-primary text-primary-foreground hover:bg-primary-hover transition-colors" data-testid="link-404-home">Retour à l’accueil <ArrowUpRight className="h-4 w-4 arrow-move" /></Link>
          <Link href="/soumission" className="link-u text-[15px]" data-testid="link-404-quote">Demander une soumission</Link>
        </div>
      </section>
    </SiteLayout>
  );
}
