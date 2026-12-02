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
const projectPhoto = (f: string) => `${import.meta.env.BASE_URL}images/projects/${f}.webp`;
// Project photographs from the supplied Houzz profile, reused at the user's request.
// Legacy media keys remain to avoid breaking page consumers.
export const img = {
  hero: projectPhoto('patio-contemporain'),
  pergolaDetail: projectPhoto('patio-detail'),
  balcon: projectPhoto('balcon-1922'),
  cloture: projectPhoto('patio-ipe-cedre'),
  cuisine: projectPhoto('cuisine-varennes'),
  sdb: projectPhoto('salle-de-bain-longueuil'),
  agrandissement: projectPhoto('agrandissement-etage'),
  sousSol: projectPhoto('salle-de-bain-longueuil'),
  pergolaTerrasse: projectPhoto('patio-ensemble'),
  atelier: projectPhoto('veranda-garage'),
  cedre: projectPhoto('balcon-cedre'),
  ipe: projectPhoto('patio-contemporain'),
  garapa: d('mat-garapa.jpg'),
  composite: d('mat-composite.jpg'),
};
export const logo = `${import.meta.env.BASE_URL}images/logo-tight.webp`;
export const professionalLogos = {
  rbq: `${import.meta.env.BASE_URL}images/credentials/rbq.webp`,
  acq: `${import.meta.env.BASE_URL}images/credentials/acq.webp`,
};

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
  'À déterminer',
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
  { n: '01', name: 'Cèdre rouge de l’Ouest', short: 'Cèdre rouge', text: 'Un bois chaleureux et léger, souvent choisi pour les terrasses, les pergolas et les clôtures. Il prend une teinte argentée s’il n’est pas traité.', tone: 'Teintes rosées à brun miel', image: img.cedre, imageLabel: 'Balcon en cèdre rouge — projet à Montréal' },
  { n: '02', name: 'Ipé', short: 'Ipé', text: 'Un bois franc tropical très dense, utilisé pour les planchers de terrasse. Son grain serré et sa teinte foncée donnent un fini sobre.', tone: 'Brun profond', image: img.ipe, imageLabel: 'Patio contemporain en ipé — projet à Montréal' },
  { n: '03', name: 'Garapa', short: 'Garapa', text: 'Un bois franc tropical aux tons dorés, plus clair que l’ipé. Une option lumineuse pour les terrasses contemporaines.', tone: 'Doré, miel clair', image: img.garapa, imageLabel: 'Texture illustrative — pas une photo de réalisation' },
  { n: '04', name: 'Composite', short: 'Composite', text: 'Une alternative pour ceux qui recherchent une autre apparence et un entretien différent du bois naturel.', tone: 'Selon la gamme choisie', image: img.composite, imageLabel: 'Texture illustrative — pas une photo de réalisation' },
];

export type ProjectCat = 'exterieur' | 'renovation' | 'agrandissement';
export const projectFilters: { id: 'tous' | ProjectCat; label: string }[] = [
  { id: 'tous', label: 'Tous' },
  { id: 'exterieur', label: 'Extérieur' },
  { id: 'renovation', label: 'Rénovation' },
  { id: 'agrandissement', label: 'Agrandissement' },
];
// Titles and locations verified against the profile's ProjectStore; unknown locations are omitted.
export const projects: { id: string; title: string; place: string; cat: ProjectCat; catLabel: string; image: string; alt: string; layout: string; source: string }[] = [
  { id: 'patio-ipe-cedre', title: 'Patio en ipé et cèdre rouge', place: 'Longueuil', cat: 'exterieur', catLabel: 'Patio et terrasse', image: projectPhoto('patio-ipe-cedre'), alt: 'Plancher de patio en ipé et cèdre rouge avec garde-corps vitré', layout: 'wide', source: 'https://www.houzz.com/hznb/projects/patio-en-ipe-et-cedre-rouge-ipe-and-red-cedar-deck-pj-vj~1992611' },
  { id: 'agrandissement-etage', title: 'Ajout d’un étage sur une maison', place: '', cat: 'agrandissement', catLabel: 'Agrandissement', image: img.agrandissement, alt: 'Maison agrandie avec ajout d’un étage et revêtement clair', layout: 'tall', source: 'https://www.houzz.com/hznb/projects/rajout-d-un-etage-sur-une-maison-pj-vj~7622687' },
  { id: 'cuisine-varennes', title: 'Rénovation de cuisine', place: 'Varennes', cat: 'renovation', catLabel: 'Cuisine', image: img.cuisine, alt: 'Cuisine blanche rénovée avec îlot central et luminaires suspendus', layout: 'square', source: 'https://www.houzz.com/hznb/projects/modern-kitchen-renovation-pj-vj~7160534' },
  { id: 'patio-contemporain', title: 'Patio contemporain en ipé', place: 'Montréal', cat: 'exterieur', catLabel: 'Patio', image: img.hero, alt: 'Patio en ipé avec coin détente, marches et garde-corps vitré', layout: 'square', source: 'https://www.houzz.com/hznb/projects/contemporary-ipe-deck-patio-en-ipe-contemporain-pj-vj~1992712' },
  { id: 'sdb-longueuil', title: 'Salle de bain au sous-sol', place: 'Longueuil', cat: 'renovation', catLabel: 'Salle de bain', image: img.sdb, alt: 'Salle de bain avec vasque blanche et mosaïque murale', layout: 'tall', source: 'https://www.houzz.com/hznb/projects/salle-de-bain-au-sous-sol-basement-bathroom-pj-vj~2043238' },
  { id: 'balcon-1922', title: 'Reproduction d’un balcon de 1922', place: 'Montréal', cat: 'exterieur', catLabel: 'Balcon', image: img.balcon, alt: 'Escalier extérieur avec garde-corps blanc reproduisant un balcon de 1922', layout: 'wide', source: 'https://www.houzz.com/hznb/projects/reproduction-of-a-1922-balcony-pj-vj~1366062' },
  { id: 'renovation-saint-lambert', title: 'Rénovation extérieure complète', place: 'Saint-Lambert', cat: 'renovation', catLabel: 'Rénovation', image: projectPhoto('renovation-saint-lambert'), alt: 'Façade rénovée d’une maison de plain-pied avec pierre et aménagement extérieur', layout: 'square', source: 'https://www.houzz.com/hznb/projects/renovation-complete-exterieur-d-une-maison-pj-vj~7622693' },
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
