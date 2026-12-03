import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowUpRight, Facebook, Menu, X, Phone } from 'lucide-react';
import { business, logo, nav, areas } from '@/content/site';
import { PrivacyDialog } from './privacy-dialog';

export function NavHashLink({ href, children, className, onClick, testId }: { href: string; children: ReactNode; className?: string; onClick?: () => void; testId?: string }) {
  const [location, setLocation] = useLocation();
  const hash = href.split('#')[1];
  return (
    <a
      href={`${import.meta.env.BASE_URL}#${hash}`}
      className={className}
      data-testid={testId}
      onClick={(e) => {
        onClick?.();
        if (location === '/') {
          e.preventDefault();
          document.getElementById(hash)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
          history.replaceState(null, '', `#${hash}`);
        } else {
          e.preventDefault();
          setLocation('/');
          window.setTimeout(() => document.getElementById(hash)?.scrollIntoView(), 60);
        }
      }}
    >
      {children}
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [location] = useLocation();
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);

  return (
    <header className="on-dark on-neutral-dark sticky top-0 z-50 border-b border-white/10">
      <div className="wrap flex h-[96px] items-center justify-between gap-6">
        <Link href="/" className="flex items-center shrink-0" aria-label="Accueil" data-testid="link-home-logo">
          <img src={logo} alt="" className="h-[58px] w-auto" width={640} height={343} />
        </Link>
        <nav aria-label="Navigation principale" className="hidden xl:flex items-center gap-5 xl:gap-7">
          <Link href="/" className={`link-u text-[14px] ${location === '/' ? '' : 'text-muted-foreground'}`} data-testid="link-nav-accueil">Accueil</Link>
          {nav.map((n) => (
            <NavHashLink key={n.href} href={n.href} className="link-u text-[14px] text-foreground/80 hover:text-foreground" testId={`link-nav-${n.href.split('#')[1]}`}>{n.label}</NavHashLink>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <a href={business.phoneHref} className="hidden xl:flex items-center gap-2 text-[14px] link-u" data-testid="link-header-phone">{business.phoneDisplay}</a>
          <Link
            href="/soumission"
            className="group hidden sm:inline-flex items-center gap-2 px-5 h-11 text-[14px] font-medium transition-colors bg-primary text-primary-foreground hover:bg-primary-hover"
            data-testid="link-header-quote"
          >
            Demander une soumission <ArrowUpRight className="h-4 w-4 arrow-move" />
          </Link>
          <button className="xl:hidden h-11 w-11 -mr-2 flex items-center justify-center" onClick={() => setOpen(true)} aria-label="Ouvrir le menu" aria-expanded={open} data-testid="button-menu-open">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {open && (
        <div className="on-dark on-neutral-dark fixed inset-0 z-[70] text-[hsl(42_22%_92%)] flex flex-col xl:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="wrap flex h-[96px] items-center justify-between">
            <img src={logo} alt="Imagine Entrepreneurs" className="h-[58px] w-auto" width={640} height={343} />
            <button className="h-11 w-11 -mr-2 flex items-center justify-center" onClick={() => setOpen(false)} aria-label="Fermer le menu" autoFocus data-testid="button-menu-close"><X className="h-5 w-5" /></button>
          </div>
          <nav className="wrap flex-1 flex flex-col justify-center gap-1" aria-label="Navigation mobile">
            <Link href="/" onClick={() => setOpen(false)} className="display text-[44px] py-2" data-testid="link-mobile-accueil">Accueil</Link>
            {nav.map((n, i) => (
              <NavHashLink key={n.href} href={n.href} onClick={() => setOpen(false)} className="display text-[44px] py-2 flex items-baseline gap-4" testId={`link-mobile-${n.href.split('#')[1]}`}>
                <span className="caption opacity-50">0{i + 1}</span>{n.label}
              </NavHashLink>
            ))}
          </nav>
          <div className="wrap pb-10 flex flex-col gap-3">
            <Link href="/soumission" onClick={() => setOpen(false)} className="flex items-center justify-between h-14 px-5 bg-primary text-primary-foreground hover:bg-primary-hover transition-colors font-medium" data-testid="link-mobile-quote">
              Demander une soumission <ArrowUpRight className="h-5 w-5" />
            </Link>
            <a href={business.phoneHref} className="flex items-center gap-2 h-12 text-[15px] opacity-80" data-testid="link-mobile-phone"><Phone className="h-4 w-4" /> {business.phoneDisplay}</a>
          </div>
        </div>
      )}
    </header>
  );
}

function Footer() {
  const [privacy, setPrivacy] = useState(false);
  return (
    <footer className="on-dark on-neutral-dark relative overflow-hidden">
      <div className="wrap pt-24 pb-10">
        <div className="grid grid-cols-12 gap-y-14 gap-x-6">
          <div className="col-span-12 md:col-span-5">
            <img src={logo} alt="Imagine Entrepreneurs" className="h-20 w-auto" width={640} height={343} loading="lazy" />
            <p className="mt-8 max-w-sm text-[15px] leading-relaxed opacity-75">
              {business.legalName}, aussi connue sous le nom {business.tradeName}. Patios et structures extérieures depuis {business.founded}; rénovations résidentielles depuis 2009.
            </p>
          </div>
          <div className="col-span-6 md:col-span-2">
            <p className="label opacity-50 mb-5">Site</p>
            <ul className="space-y-3 text-[15px]">
              <li><Link href="/" className="link-u" data-testid="link-footer-accueil">Accueil</Link></li>
              {nav.map((n) => (
                <li key={n.href}><NavHashLink href={n.href} className="link-u" testId={`link-footer-${n.href.split('#')[1]}`}>{n.label}</NavHashLink></li>
              ))}
              <li><Link href="/soumission" className="link-u" data-testid="link-footer-soumission">Soumission</Link></li>
            </ul>
          </div>
          <div className="col-span-6 md:col-span-2">
            <p className="label opacity-50 mb-5">Joindre</p>
            <ul className="space-y-3 text-[15px]">
              <li><a href={business.phoneHref} className="link-u" data-testid="link-footer-phone">{business.phoneDisplay}</a></li>
              <li><a href={business.houzzUrl} target="_blank" rel="noopener noreferrer" className="link-u" data-testid="link-footer-houzz">Profil Houzz</a></li>
              <li>
                <span className="inline-flex h-10 w-10 items-center justify-center border border-white/25 text-primary" role="img" aria-label="Facebook" data-testid="icon-footer-facebook">
                  <Facebook className="h-5 w-5" aria-hidden="true" />
                </span>
              </li>
            </ul>
          </div>
          <div className="col-span-12 md:col-span-3">
            <p className="label opacity-50 mb-5">Territoire</p>
            <p className="text-[15px] leading-relaxed opacity-80">{areas.slice(0, 6).join(', ')} et environs.</p>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col md:flex-row gap-3 md:items-center justify-between caption opacity-70">
          <span>© {new Date().getFullYear()} {business.legalName} — Licence RBQ {business.rbq}</span>
          <span className="flex gap-6">
            <button className="link-u" onClick={() => setPrivacy(true)} data-testid="button-footer-privacy">Confidentialité</button>
            <a className="link-u" href={business.houzzUrl} target="_blank" rel="noopener noreferrer">Photographies de projets : Houzz</a>
          </span>
        </div>
      </div>
      <PrivacyDialog open={privacy} onOpenChange={setPrivacy} />
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo(0, 0);
      return;
    }
    const target = decodeURIComponent(window.location.hash.slice(1));
    const timer = window.setTimeout(() => {
      document.getElementById(target)?.scrollIntoView({ behavior: 'instant' });
    }, 100);
    return () => window.clearTimeout(timer);
  }, [location]);
  return (
    <div className="min-h-[100dvh] flex flex-col">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2">Aller au contenu</a>
      <Header />
      <main id="contenu" className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
