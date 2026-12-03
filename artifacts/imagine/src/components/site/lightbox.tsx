import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogClose } from '@/components/ui/dialog';

export type LightboxItem = { id: string; image: string; alt: string; title: string; place: string; catLabel: string; source: string };

export function Lightbox({ items, index, onIndex, onClose }: { items: LightboxItem[]; index: number | null; onIndex: (i: number) => void; onClose: () => void }) {
  const open = index !== null && items.length > 0;
  const item = open ? items[index!] : null;
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') onIndex((index! + 1) % items.length);
      if (e.key === 'ArrowLeft') onIndex((index! - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [open, index, items.length, onIndex]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="[--ring:var(--wood)] max-w-none w-screen h-[100dvh] p-0 border-0 rounded-none bg-[hsl(var(--spruce))] text-[hsl(42_22%_92%)] flex flex-col [&>button.absolute]:hidden" data-testid="dialog-lightbox">
        {item && (
          <>
            <div className="flex items-center justify-between px-5 sm:px-8 h-16 shrink-0">
              <span className="caption opacity-70" aria-live="polite">{String(index! + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span>
              <DialogClose className="h-11 w-11 flex items-center justify-center hover:text-[hsl(var(--wood))]" aria-label="Fermer la galerie" data-testid="button-lightbox-close"><X className="h-5 w-5" /></DialogClose>
            </div>
            <div className="relative flex-1 min-h-0 flex items-center justify-center px-4 sm:px-20">
              <img key={item.id} src={item.image} alt={item.alt} className="max-h-full max-w-full object-contain animate-in fade-in duration-300" />
              <button onClick={() => onIndex((index! - 1 + items.length) % items.length)} className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 h-12 w-12 flex items-center justify-center bg-black/25 hover:bg-black/45" aria-label="Image précédente" data-testid="button-lightbox-prev"><ArrowLeft className="h-5 w-5" /></button>
              <button onClick={() => onIndex((index! + 1) % items.length)} className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 h-12 w-12 flex items-center justify-center bg-black/25 hover:bg-black/45" aria-label="Image suivante" data-testid="button-lightbox-next"><ArrowRight className="h-5 w-5" /></button>
            </div>
            <div className="px-5 sm:px-8 py-5 flex flex-wrap items-baseline justify-between gap-3 shrink-0">
              <div>
                <DialogTitle className="text-[22px] font-medium tracking-tight">{item.title}</DialogTitle>
                <DialogDescription className="caption opacity-70 mt-1 text-inherit">{item.place ? `${item.place} — ` : ''}{item.catLabel}</DialogDescription>
              </div>
              <a href={item.source} target="_blank" rel="noopener noreferrer" className="caption min-h-11 inline-flex items-center link-u opacity-75 hover:opacity-100">Voir ce projet sur Houzz</a>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
