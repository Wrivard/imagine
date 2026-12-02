// Contenu et configuration centralisés — Imagine Entrepreneurs.
// Toute donnée d'affaires à confirmer avant la mise en production est indiquée.

export { business } from './business';

export const stats = [
  { value: '2004', label: 'Année de fondation', sub: 'Une entreprise établie', houzz: false },
  { value: '4,9/5', label: 'Note moyenne sur Houzz', sub: 'Profil public', houzz: true },
  { value: '68', label: 'Avis publiés sur Houzz', sub: 'Lire les avis', houzz: true },
  { value: '9', label: 'Distinctions Best of Houzz', sub: 'Profil public', houzz: true },
];
export const statsNote =
  'Indicateurs publiés sur le profil Houzz de l’entreprise, à revalider avant la mise en ligne. Les 32 projets présentés sur Houzz ne représentent pas l’ensemble des travaux réalisés.';

const d = (f: string) => `${import.meta.env.BASE_URL}images/demo/${f.replace(/\.jpg$/, '.webp')}`;
export const img = {
  hero: d('hero-terrasse.jpg'),
  pergolaDetail: d('detail-pergola.jpg'),
  balcon: d('balcon.jpg'),
  cloture: d('cloture.jpg'),
  cuisine: d('cuisine.jpg'),
  sdb: d('salle-de-bain.jpg'),
  agrandissement: d('agrandissement.jpg'),
  sousSol: d('sous-sol.jpg'),
  pergolaTerrasse: d('pergola-terrasse.jpg'),
  atelier: d('atelier.jpg'),
  cedre: d('mat-cedre.jpg'),
  ipe: d('mat-ipe.jpg'),
  garapa: d('mat-garapa.jpg'),
  composite: d('mat-composite.jpg'),
};
export const logo = `${import.meta.env.BASE_URL}images/logo-tight.webp`;

// Types de projet — libellés exacts du formulaire.
export const projectTypes = [
  { id: 'patio', label: 'Patio ou terrasse', outdoor: true },
  { id: 'balcon', label: 'Balcon', outdoor: true },
  { id: 'cloture', label: 'Clôture', outdoor: true },
  { id: 'pergola', label: 'Pergola ou écran d’intimité', outdoor: true },
  { id: 'structure', label: 'Autre structure extérieure', outdoor: true },
  { id: 'cuisine', label: 'Rénovation de cuisine', outdoor: false },
  { id: 'salle-de-bain', label: 'Rénovation de salle de bain', outdoor: false },
  { id: 'sous-sol', label: 'Rénovation de sous-sol', outdoor: false },
  { id: 'agrandissement', label: 'Agrandissement', outdoor: false },
  { id: 'renovation-majeure', label: 'Rénovation majeure', outdoor: false },
  { id: 'autre', label: 'Autre', outdoor: false },
] as const;

export const materialOptions = [
  'Cèdre rouge',
  'Ipé',
  'Garapa',
  'Composite',
  'Autre',
  'J’aimerais être conseillé',
];
export const budgetOptions = [
  'Moins de 5 000 $',
  '5 000 $ à 10 000 $',
  '10 000 $ à 25 000 $',
  '25 000 $ à 50 000 $',
  '50 000 $ à 100 000 $',
  '100 000 $ à 250 000 $',
  '250 000 $ et plus',
  'À déterminer',
];
export const timelineOptions = [
  'Dès que possible',
  'Dans les 1 à 3 prochains mois',
  'Dans les 3 à 6 prochains mois',
  'Dans plus de 6 mois',
  'Flexible',
];

export type Service = { id: string; title: string; text: string; image: string; quote: string };
export const expertises: { key: string; index: string; title: string; lead: string; services: Service[] }[] = [
  {
    key: 'exterieur',
    index: 'A',
    title: 'Aménagement et construction extérieure',
    lead: 'Notre spécialité d’origine. Des structures pensées comme un prolongement de la maison, et bâties pour nos hivers.',
    services: [
      { id: 'patio', title: 'Patios et terrasses', text: 'Terrasses sur un ou plusieurs niveaux, intégrées à la pente du terrain et aux accès de la maison.', image: img.hero, quote: 'patio' },
      { id: 'balcon', title: 'Balcons', text: 'Construction et reconstruction de balcons, garde-corps et escaliers, en façade comme en cour arrière.', image: img.balcon, quote: 'balcon' },
      { id: 'cloture', title: 'Clôtures', text: 'Clôtures de bois sur mesure qui délimitent le terrain sans l’enfermer : lattes, espacements et hauteurs dessinés pour le lieu.', image: img.cloture, quote: 'cloture' },
      { id: 'pergola', title: 'Pergolas et écrans d’intimité', text: 'De l’ombre et de l’intimité là où vous passez vos soirées, avec des proportions qui respectent l’architecture.', image: img.pergolaDetail, quote: 'pergola' },
      { id: 'structure', title: 'Structures de bois personnalisées', text: 'Bancs intégrés, rampes, abris et ouvrages sur mesure lorsque rien de standard ne convient.', image: img.pergolaTerrasse, quote: 'structure' },
    ],
  },
  {
    key: 'renovation',
    index: 'B',
    title: 'Rénovation résidentielle',
    lead: 'Entrepreneur général depuis 2009 : nous coordonnons les travaux intérieurs avec la même rigueur que nos ouvrages extérieurs.',
    services: [
      { id: 'cuisine', title: 'Cuisines', text: 'Réaménagement complet ou partiel, de la démolition à la finition, en tenant compte de la vie qui continue autour.', image: img.cuisine, quote: 'cuisine' },
      { id: 'salle-de-bain', title: 'Salles de bain', text: 'Douches, vanités, céramique et ventilation : des pièces petites où chaque détail se voit.', image: img.sdb, quote: 'salle-de-bain' },
      { id: 'sous-sol', title: 'Sous-sols', text: 'Transformer un espace sous-utilisé en pièces de vie confortables, saines et bien éclairées.', image: img.sousSol, quote: 'sous-sol' },
      { id: 'agrandissement', title: 'Agrandissements', text: 'Ajout d’un étage, extension ou véranda : plus d’espace sans déménager.', image: img.agrandissement, quote: 'agrandissement' },
      { id: 'renovation-majeure', title: 'Rénovations majeures', text: 'Projets d’envergure et gestion de chantier, en collaboration avec vos professionnels au besoin.', image: img.atelier, quote: 'renovation-majeure' },
    ],
  },
];

export const materials = [
  { n: '01', name: 'Cèdre rouge de l’Ouest', short: 'Cèdre rouge', text: 'Un bois chaleureux et léger, souvent choisi pour les terrasses, les pergolas et les clôtures. Il prend une teinte argentée s’il n’est pas traité.', tone: 'Teintes rosées à brun miel', image: img.cedre },
  { n: '02', name: 'Ipé', short: 'Ipé', text: 'Un bois franc tropical très dense, utilisé pour les planchers de terrasse. Son grain serré et sa teinte foncée donnent un fini sobre.', tone: 'Brun profond', image: img.ipe },
  { n: '03', name: 'Garapa', short: 'Garapa', text: 'Un bois franc tropical aux tons dorés, plus clair que l’ipé. Une option lumineuse pour les terrasses contemporaines.', tone: 'Doré, miel clair', image: img.garapa },
  { n: '04', name: 'Composite', short: 'Composite', text: 'Une alternative pour ceux qui recherchent une autre apparence et un entretien différent du bois naturel.', tone: 'Selon la gamme choisie', image: img.composite },
];

export type ProjectCat = 'exterieur' | 'renovation' | 'agrandissement';
export const projectFilters: { id: 'tous' | ProjectCat; label: string }[] = [
  { id: 'tous', label: 'Tous' },
  { id: 'exterieur', label: 'Extérieur' },
  { id: 'renovation', label: 'Rénovation' },
  { id: 'agrandissement', label: 'Agrandissement' },
];
// Images de démonstration générées — à remplacer par les photos approuvées.
export const projects: { id: string; title: string; place: string; cat: ProjectCat; catLabel: string; image: string; alt: string; layout: string }[] = [
  { id: 'terrasse-multiniveau', title: 'Terrasse sur deux niveaux', place: 'Rive-Sud', cat: 'exterieur', catLabel: 'Patio et terrasse', image: img.hero, alt: 'Terrasse de bois sur deux niveaux à l’arrière d’une maison contemporaine', layout: 'wide' },
  { id: 'agrandissement-etage', title: 'Agrandissement avec ajout d’un étage', place: 'Rive-Sud', cat: 'agrandissement', catLabel: 'Agrandissement', image: img.agrandissement, alt: 'Maison avec un étage ajouté, revêtement métallique et bois', layout: 'tall' },
  { id: 'cuisine-varennes', title: 'Rénovation de cuisine', place: 'Varennes', cat: 'renovation', catLabel: 'Cuisine', image: img.cuisine, alt: 'Cuisine rénovée aux armoires de bois pâle', layout: 'square' },
  { id: 'pergola-jardin', title: 'Terrasse et pergola', place: 'Saint-Bruno-de-Montarville', cat: 'exterieur', catLabel: 'Pergola', image: img.pergolaTerrasse, alt: 'Terrasse de jardin avec banc intégré et pergola', layout: 'square' },
  { id: 'sdb-longueuil', title: 'Rénovation de salle de bain', place: 'Longueuil', cat: 'renovation', catLabel: 'Salle de bain', image: img.sdb, alt: 'Salle de bain rénovée avec douche vitrée', layout: 'tall' },
  { id: 'balcon-plex', title: 'Balcon et garde-corps', place: 'Montréal', cat: 'exterieur', catLabel: 'Balcon', image: img.balcon, alt: 'Balcon de bois avec garde-corps noir sur un plex de brique', layout: 'wide' },
  { id: 'cloture-lattes', title: 'Clôture à lattes horizontales', place: 'Boucherville', cat: 'exterieur', catLabel: 'Clôture', image: img.cloture, alt: 'Clôture de bois à lattes horizontales', layout: 'square' },
  { id: 'sous-sol', title: 'Aménagement de sous-sol', place: 'Brossard', cat: 'renovation', catLabel: 'Sous-sol', image: img.sousSol, alt: 'Sous-sol aménagé avec plancher de bois et étagères', layout: 'square' },
];

export const timeline = [
  { year: '2004', text: 'Mathieu Lacroix fonde l’entreprise. Au départ : la construction de patios.' },
  { year: '2006', text: 'Obtention d’une licence d’entrepreneur spécialisé.' },
  { year: '2009', text: 'Licence d’entrepreneur général. Les rénovations résidentielles s’ajoutent aux structures extérieures.' },
  { year: 'Aujourd’hui', text: 'Des projets menés avec des professionnels de l’architecture et du paysagement de la région de Montréal.' },
];

export const processSteps = [
  { n: '01', title: 'Premier échange', text: 'Discussion de vos besoins, de votre propriété et de votre projet.' },
  { n: '02', title: 'Évaluation et conception', text: 'Définition des travaux, des matériaux et des options adaptées au projet.' },
  { n: '03', title: 'Soumission', text: 'Présentation d’une proposition détaillée.' },
  { n: '04', title: 'Réalisation', text: 'Planification et réalisation des travaux convenus.' },
  { n: '05', title: 'Suivi', text: 'Validation du résultat et suivi après les travaux.' },
];

export const areas = [
  'Montréal', 'Boucherville', 'Longueuil', 'Saint-Lambert', 'Brossard', 'Saint-Bruno-de-Montarville',
  'Sainte-Julie', 'Candiac', 'Westmount', 'Outremont', 'Ville Mont-Royal',
];

export const nav = [
  { label: 'Expertises', href: '/#expertises' },
  { label: 'Réalisations', href: '/#realisations' },
  { label: 'Matériaux', href: '/#materiaux' },
  { label: 'À propos', href: '/#a-propos' },
];
