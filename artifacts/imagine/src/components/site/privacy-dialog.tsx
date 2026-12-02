import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { business } from '@/content/site';

export function PrivacyDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-none border-border bg-background p-8 sm:p-10 max-h-[85dvh] overflow-y-auto" data-testid="dialog-privacy">
        <DialogHeader>
          <p className="label text-accent">Confidentialité</p>
          <DialogTitle className="display text-[34px] mt-2">Vos renseignements</DialogTitle>
          <DialogDescription className="text-[15px] text-muted-foreground">
            Version de démonstration, à valider avec {business.legalName} avant la mise en ligne.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-[15px] leading-relaxed mt-2">
          <p>Les renseignements transmis par le formulaire de soumission (coordonnées, description du projet et fichiers joints) servent uniquement à analyser votre demande et à communiquer avec vous à son sujet.</p>
          <p>Les fichiers téléversés sont conservés dans un espace de stockage privé. Ils ne sont pas accessibles publiquement et ne sont associés qu’à votre demande.</p>
          <p>La carte est fournie par OpenStreetMap. Son affichage entraîne une connexion de votre navigateur à ce service externe pour charger le fond cartographique. Les liens vers Houzz ouvrent également une plateforme externe.</p>
          <p>Vos renseignements ne sont ni vendus ni partagés à des fins publicitaires. Vous pouvez demander l’accès, la rectification ou la suppression de vos renseignements en communiquant avec l’entreprise au <a className="underline" href={business.phoneHref}>{business.phoneDisplay}</a>.</p>
          <p className="text-muted-foreground text-[13px]">Conformément à la Loi 25 (Québec), une personne responsable de la protection des renseignements personnels sera désignée dans la version finale.</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
