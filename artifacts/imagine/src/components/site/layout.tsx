import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { ArrowUpRight, Menu, X, Phone } from 'lucide-react';
import { business, logo, nav, areas } from '@/content/site';
import { PrivacyDialog } from './privacy-dialog';

function useRevealObserver(key: string) {
  useEffect(() => {
    if (!document.documentElement.classList.contains('motion-ok')) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );
    const t = window.setTimeout(() => {
      document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => io.observe(el));
    }, 30);
    // Filet de sécurité : rien ne reste caché.
    const safety = window.setTimeout(() => {
      document.querySelectorAll('[data-reveal]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add('is-in');
      });
    }, 1200);
    return () => {
      io.disconnect();
      clearTimeout(t);
      clearTimeout(safety);
    };
  }, [key]);
}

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
  const [scrolled, setScrolled] = useState(false);
  const [location] = useLocation();
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24);
    f();
    window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open]);

  return (
    <header className={`sticky top-0 z-50 transition-colors duration-300 ${scrolled ? 'bg-background/92 backdrop-blur-sm border-b border-border/70' : 'bg-background border-b border-transparent'}`}>
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <Link href="/" className="flex items-center shrink-0" aria-label="Imagine Entrepreneurs — accueil" data-testid="link-home-logo">
          <img src={logo} alt="Imagine Entrepreneurs" className="logo-light h-11 w-auto" width={81} height={44} />
          <span className="ml-3 hidden sm:block leading-tight">
            <span className="block text-[13px] font-medium tracking-tight">Imagine Entrepreneurs</span>
            <span className="caption block text-muted-foreground">RBQ {business.rbq}</span>
          </span>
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
            className={`group hidden sm:inline-flex items-center gap-2 px-5 h-11 text-[14px] font-medium transition-colors ${location === '/soumission' ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground hover:bg-accent'}`}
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
        <div className="fixed inset-0 z-[70] bg-[hsl(var(--spruce))] text-[hsl(42_22%_92%)] flex flex-col lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="wrap flex h-[72px] items-center justify-between">
            <img src={logo} alt="Imagine Entrepreneurs" className="logo-dark h-11 w-auto" />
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
            <Link href="/soumission" onClick={() => setOpen(false)} className="flex items-center justify-between h-14 px-5 bg-accent text-accent-foreground font-medium" data-testid="link-mobile-quote">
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
    <footer className="on-dark relative overflow-hidden">
      <div className="wrap pt-24 pb-10">
        <div className="grid grid-cols-12 gap-y-14 gap-x-6">
          <div className="col-span-12 md:col-span-5">
            <img src={logo} alt="Imagine Entrepreneurs" className="logo-dark h-20 w-auto" loading="lazy" />
            <p className="mt-8 max-w-sm text-[15px] leading-relaxed opacity-75">
              {business.legalName}, aussi connue sous le nom {business.tradeName}. Construction extérieure et rénovation résidentielle depuis {business.founded}.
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
              <li className="opacity-55 text-[13px]">Courriel : à confirmer</li>
            </ul>
          </div>
          <div className="col-span-12 md:col-span-3">
            <p className="label opacity-50 mb-5">Territoire</p>
            <p className="text-[15px] leading-relaxed opacity-80">{areas.slice(0, 6).join(', ')} et environs.</p>
          </div>
        </div>
        <p aria-hidden="true" className="display select-none mt-24 text-[clamp(64px,15.5vw,240px)] leading-[.8] tracking-[-0.055em] text-[hsl(42_22%_92%/0.09)] whitespace-nowrap">
          Imagine<span className="serif-i tracking-normal">.</span>
        </p>
        <div className="mt-10 pt-6 border-t border-white/15 flex flex-col md:flex-row gap-3 md:items-center justify-between caption opacity-70">
          <span>© {new Date().getFullYear()} {business.legalName} — Licence RBQ {business.rbq}</span>
          <span className="flex gap-6">
            <button className="link-u" onClick={() => setPrivacy(true)} data-testid="button-footer-privacy">Confidentialité</button>
            <span>Images de démonstration</span>
          </span>
        </div>
      </div>
      <PrivacyDialog open={privacy} onOpenChange={setPrivacy} />
    </footer>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  useRevealObserver(location);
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
    <div className="grain min-h-[100dvh] flex flex-col">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2">Aller au contenu</a>
      <Header />
      <main id="contenu" className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
