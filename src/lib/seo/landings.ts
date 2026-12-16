/**
 * Pages thématiques, construites sur les recherches réelles (Semrush France, déc. 2026) :
 * porte clé personnalisé 14 800/mois, cadeau invité mariage 4 400, décapsuleur personnalisé 1 600,
 * cadeau invité anniversaire 1 300, cadeau invité mariage original 880, animation séminaire entreprise 880,
 * cadeau invité baptême 390, porte clé gravé 390, décapsuleur personnalisé mariage 90.
 * Règle : aucun avis, chiffre ou garantie inventés.
 */
export type Landing = {
  slug: string;
  title: string; // balise <title>
  description: string; // ≤ 160 caractères
  h1: string;
  intro: string;
  sections: { h2: string; text: string }[];
  products: string[]; // ids du catalogue à mettre en avant
  onSite: boolean; // présenter la gravure en direct
  faq: { q: string; a: string }[];
  related: string[];
};

export const LANDINGS: Landing[] = [
  {
    slug: "mariages",
    title: "Cadeaux invités mariage personnalisés et gravure en direct",
    description: "Cadeaux d'invités gravés à leur prénom, à commander dès 1 pièce ou gravés en direct pendant votre mariage en Provence. Aperçu en ligne et prix affichés.",
    h1: "Cadeaux invités de mariage, gravés à leur prénom",
    intro: "Porte-clés en bois, décapsuleurs en cuir : chaque invité repart avec un objet utile, gravé à son prénom et au design de votre mariage. Vous pouvez les commander à l'avance, ou faire venir l'atelier pour les graver en direct pendant le cocktail.",
    sections: [
      { h2: "Un cadeau d'invité original et utile", text: "Un porte-clés ou un décapsuleur sert tous les jours : votre date et vos prénoms restent sous les yeux de vos proches bien après la fête. Vous choisissez le motif, l'écriture et les informations gravées ; chaque invité y ajoute son prénom." },
      { h2: "Commandés à l'avance ou gravés le jour J", text: "Commandez dès une pièce dans le catalogue, avec un aperçu de la gravure sur la photo du produit. Ou réservez la gravure en direct : l'atelier s'installe sur une table, chaque invité donne son prénom et repart avec son objet, gravé devant lui." },
      { h2: "Un design assorti à votre décoration", text: "Initiales, alliances, montagne, cœur ou dessin fourni par vos soins : le design est choisi par les mariés et validé avant la gravure. Le même motif peut se retrouver sur l'ensemble de vos objets." },
    ],
    products: ["porte-cles-bois", "porte-cles-bois-languette", "decapsuleur-cuir"],
    onSite: true,
    faq: [
      { q: "Combien de cadeaux d'invités faut-il prévoir ?", a: "En général un par invité adulte, ou un par couple. Les prix baissent par paliers à partir de 10 et de 30 pièces ; au-delà de 50, nous établissons un devis." },
      { q: "Peut-on voir le rendu avant de commander ?", a: "Oui : la fiche de chaque produit affiche la gravure en direct sur la photo quand vous tapez un prénom. Le rendu définitif vous est envoyé pour validation avant la gravure." },
      { q: "La gravure en direct remplace-t-elle les cadeaux commandés ?", a: "Elle peut les remplacer, ou les compléter : par exemple des marque-places commandés à l'avance et des porte-clés gravés en direct pendant le cocktail." },
    ],
    related: ["cadeau-invite-bapteme", "cadeau-invite-anniversaire", "porte-cle-personnalise"],
  },
  {
    slug: "evenements",
    title: "Objets personnalisés pour vos événements : baptême, anniversaire, entreprise",
    description: "Objets gravés pour baptêmes, anniversaires, séminaires et soirées d'entreprise en Provence : à commander ou à graver en direct devant vos invités.",
    h1: "Des objets gravés pour tous vos événements",
    intro: "Mariage, anniversaire, baptême, séminaire ou soirée d'entreprise : l'atelier personnalise des objets à votre image, livrés avant l'événement ou gravés en direct sur place.",
    sections: [
      { h2: "Pour les fêtes de famille", text: "Baptêmes, anniversaires, fiançailles, anniversaires de mariage : un prénom, une date et un motif suffisent pour faire d'un objet simple un souvenir que l'on garde." },
      { h2: "Pour les entreprises", text: "Séminaires, soirées de fin d'année, lancements de produit, salons : le logo de l'entreprise sur un objet utile, et une animation qui rassemble les participants autour de la machine." },
      { h2: "Une animation qui crée du lien", text: "La gravure en direct attire naturellement les invités : chacun choisit son prénom, regarde le laser travailler et repart avec un objet unique." },
    ],
    products: ["porte-cles-bois", "decapsuleur-cuir", "porte-cles-bois-languette"],
    onSite: true,
    faq: [
      { q: "Quels types d'événements couvrez-vous ?", a: "Mariages, fiançailles, baptêmes, naissances, anniversaires, enterrements de vie de jeune fille, séminaires, soirées et cadeaux d'entreprise." },
      { q: "Pouvez-vous graver notre logo ?", a: "Oui. Envoyez-le depuis la fiche produit pour voir l'aperçu ; nous préparons ensuite un fichier de gravure que vous validez." },
    ],
    related: ["mariages", "animation-seminaire-entreprise", "cadeau-invite-anniversaire"],
  },
  {
    slug: "cadeau-invite-bapteme",
    title: "Cadeau invité baptême personnalisé, gravé au prénom",
    description: "Cadeaux d'invités pour baptême gravés au prénom de l'enfant et à la date : porte-clés en bois et en cuir, dès 1 pièce, aperçu de la gravure en ligne.",
    h1: "Cadeaux d'invités pour un baptême",
    intro: "Le prénom de l'enfant, la date de la cérémonie et un petit motif : un souvenir simple et durable pour la famille et les amis.",
    sections: [
      { h2: "Un souvenir à garder", text: "Un porte-clés en bois gravé accompagne chacun au quotidien. Le bois naturel et la gravure brune s'accordent avec une décoration douce, champêtre ou bohème." },
      { h2: "Gravé à l'avance ou pendant la fête", text: "Commandez les cadeaux à l'avance, ou faites venir l'atelier pour graver en direct le prénom de chaque invité pendant le repas." },
    ],
    products: ["porte-cles-bois", "porte-cles-bois-languette"],
    onSite: true,
    faq: [
      { q: "Que graver sur un cadeau de baptême ?", a: "Le plus souvent le prénom de l'enfant et la date, avec un motif discret ; vous pouvez aussi graver le prénom de chaque invité." },
      { q: "Quel délai prévoir ?", a: "Comptez environ dix jours de fabrication pour une commande à l'avance, à confirmer selon les quantités." },
    ],
    related: ["mariages", "cadeau-invite-anniversaire", "porte-cle-personnalise"],
  },
  {
    slug: "cadeau-invite-anniversaire",
    title: "Cadeau invité anniversaire personnalisé",
    description: "Cadeaux d'invités d'anniversaire gravés : porte-clés et décapsuleurs personnalisés au prénom, à l'âge ou à la date. Dès 1 pièce, aperçu en ligne.",
    h1: "Cadeaux d'invités pour un anniversaire",
    intro: "Trente, quarante, cinquante ans ou plus : marquez la date avec un objet gravé que vos invités emporteront.",
    sections: [
      { h2: "À l'image de la fête", text: "Âge, prénom, date, motif ou clin d'œil : le décapsuleur en cuir plaît pour les soirées entre amis, le porte-clés en bois pour une fête en famille." },
      { h2: "Gravure en direct pendant la soirée", text: "L'atelier peut s'installer pendant l'apéritif : chaque invité choisit son prénom et repart avec son objet gravé." },
    ],
    products: ["decapsuleur-cuir", "porte-cles-bois", "porte-cles-bois-languette"],
    onSite: true,
    faq: [
      { q: "Peut-on mélanger plusieurs objets ?", a: "Oui, chaque produit se commande séparément ; les paliers de prix s'appliquent produit par produit." },
    ],
    related: ["evenements", "decapsuleur-personnalise", "mariages"],
  },
  {
    slug: "animation-seminaire-entreprise",
    title: "Animation séminaire et soirée d'entreprise : gravure laser en direct",
    description: "Animation de gravure laser en direct pour séminaires, salons et soirées d'entreprise en Provence : objets au logo de l'entreprise, gravés au nom des participants.",
    h1: "Une animation de gravure en direct pour vos événements d'entreprise",
    intro: "Le logo de votre entreprise, le prénom de chaque participant, gravés sous leurs yeux : une animation qui rassemble et un objet que l'on garde.",
    sections: [
      { h2: "Pour quels événements", text: "Séminaires, conventions, soirées de fin d'année, lancements de produit, journées clients et salons professionnels." },
      { h2: "Votre logo sur un objet utile", text: "Décapsuleur en cuir, porte-clés en bois : le logo est préparé à l'avance et validé par vos soins ; chaque participant y ajoute son prénom." },
      { h2: "Une prestation simple à organiser", text: "Une table et une prise électrique suffisent. Le prix comprend un forfait de présence, les objets gravés et le déplacement, calculés en ligne avant tout engagement." },
    ],
    products: ["decapsuleur-cuir", "porte-cles-bois-languette", "porte-cles-bois"],
    onSite: true,
    faq: [
      { q: "Combien de participants pouvez-vous graver ?", a: "Cela dépend de l'objet et du motif. La durée de présence est ajustée au nombre de participants lors du devis." },
      { q: "Peut-on commander les objets sans l'animation ?", a: "Oui : tous les objets gravables sur place sont aussi vendus au catalogue, livrés avant votre événement." },
    ],
    related: ["evenements", "decapsuleur-personnalise", "porte-cle-personnalise"],
  },
  {
    slug: "porte-cle-personnalise",
    title: "Porte-clé personnalisé gravé : bois ou cuir, dès 1 pièce",
    description: "Porte-clés personnalisés gravés au laser : prénom, date, motif ou logo. Bois ou cuir, aperçu de la gravure en ligne, dès 1 pièce et prix dégressifs.",
    h1: "Porte-clés personnalisés gravés au laser",
    intro: "Choisissez votre modèle, tapez votre texte et voyez la gravure apparaître sur le produit. Dès une pièce, avec des prix dégressifs pour les commandes d'événements.",
    sections: [
      { h2: "Bois ou cuir", text: "Le porte-clés en hêtre offre une grande surface de gravure ; le modèle à languette a un style plus vintage ; le décapsuleur en cuir ajoute une fonction pratique." },
      { h2: "Une gravure nette et durable", text: "La gravure laser marque la matière elle-même : elle ne s'efface pas avec le temps, contrairement à une impression." },
    ],
    products: ["porte-cles-bois", "porte-cles-bois-languette", "decapsuleur-cuir"],
    onSite: false,
    faq: [
      { q: "Peut-on commander un seul porte-clés ?", a: "Oui, tous les modèles se commandent à partir d'une pièce." },
      { q: "Que peut-on graver ?", a: "Un prénom, un texte court, une date, un motif proposé ou votre propre logo ou dessin." },
    ],
    related: ["decapsuleur-personnalise", "mariages", "cadeau-invite-bapteme"],
  },
  {
    slug: "decapsuleur-personnalise",
    title: "Décapsuleur personnalisé gravé : cadeau mariage, anniversaire, entreprise",
    description: "Décapsuleur en acier et cuir gravé à votre prénom, date ou logo. Cadeau d'invité de mariage, d'anniversaire ou d'entreprise, dès 1 pièce.",
    h1: "Décapsuleurs personnalisés gravés",
    intro: "Un décapsuleur en acier inoxydable habillé de cuir, gravé au prénom, à la date ou au logo de votre choix.",
    sections: [
      { h2: "Le cadeau d'invité qui sert vraiment", text: "Accroché aux clés, il ressort à chaque apéritif : un rappel discret de votre mariage, de votre anniversaire ou de votre entreprise." },
      { h2: "Aussi gravé en direct", text: "Le décapsuleur en cuir fait partie des objets que l'atelier grave sur place pendant les événements." },
    ],
    products: ["decapsuleur-cuir"],
    onSite: true,
    faq: [
      { q: "Le décapsuleur est-il solide ?", a: "La partie décapsuleur est en acier inoxydable ; le cuir habille la prise en main et reçoit la gravure." },
    ],
    related: ["porte-cle-personnalise", "cadeau-invite-anniversaire", "animation-seminaire-entreprise"],
  },
];

export const findLanding = (slug: string) => LANDINGS.find((l) => l.slug === slug);
