export type SeoGuide = {
  slug: string;
  keyword: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  sections: Array<{ title: string; body: string }>;
};

export const seoGuides: SeoGuide[] = [
  {
    slug: "parfum-libre-prix-maroc", keyword: "parfum libre prix maroc",
    title: "Parfum Libre prix Maroc : YSL Libre Intense",
    description: "Découvrez YSL Libre au Maroc : notes, formats, prix et disponibilité de Libre Intense avec livraison rapide.",
    heading: "Parfum Libre au Maroc : prix et disponibilité",
    intro: "Yves Saint Laurent Libre associe la lavande à la fleur d’oranger dans une signature florale ambrée. Libre Intense ajoute une facette vanillée plus chaude.",
    sections: [
      { title: "Libre ou Libre Intense", body: "Libre Eau de Parfum est lumineux et floral. Libre Intense accentue l’orchidée, la vanille et la fève tonka pour un sillage plus enveloppant." },
      { title: "Prix au Maroc", body: "Le prix dépend de la version, de la concentration et du format. Consultez la fiche Libre Intense ou contactez-nous pour confirmer le tarif du jour." },
      { title: "Authenticité et livraison", body: "ODORA confirme le produit et son format avant commande, puis assure la livraison partout au Maroc avec paiement à la réception." },
    ],
  },
  {
    slug: "kayali-parfum-prix-maroc", keyword: "kayali parfum prix maroc",
    title: "Kayali parfum prix Maroc : Vanilla 28 et Burning Cherry",
    description: "Découvrez les parfums Kayali disponibles au Maroc, leurs formats, profils olfactifs, prix et livraison.",
    heading: "Kayali parfum au Maroc : prix et disponibilité",
    intro: "ODORA propose une sélection Kayali recherchée au Maroc, notamment Vanilla 28 et Lovefest Burning Cherry 48. Le prix dépend du format et du stock disponible.",
    sections: [
      { title: "Kayali Vanilla 28", body: "Une vanille ambrée associant sucre brun, fève tonka, musc et bois ambrés. Un choix apprécié pour les sillages gourmands et la superposition." },
      { title: "Kayali Burning Cherry 48", body: "Une cerise intense soutenue par la framboise, la praline et des bois fumés. Contactez-nous pour confirmer le format et le prix du jour." },
      { title: "Commander au Maroc", body: "Nous confirmons l’authenticité, le format et la disponibilité avant l’expédition. Paiement à la livraison et envoi partout au Maroc." },
    ],
  },
  {
    slug: "zara-parfum-maroc", keyword: "zara maroc parfum",
    title: "Zara parfum Maroc : guide femme, homme et prix",
    description: "Guide des parfums Zara au Maroc : familles olfactives, choix femme et homme, disponibilité et demande de prix.",
    heading: "Parfum Zara au Maroc : comment choisir",
    intro: "Les parfums Zara couvrent de nombreux styles à prix accessible. Les références changent souvent selon les collections et les arrivages au Maroc.",
    sections: [
      { title: "Parfum Zara femme", body: "Les collections féminines vont des floraux lumineux aux vanilles gourmandes. Comparez les notes dominantes et la concentration plutôt que le nom seul." },
      { title: "Parfum Zara homme", body: "Les références masculines proposent des profils frais, boisés et ambrés. La tenue varie selon la concentration, la peau et la saison." },
      { title: "Prix et disponibilité", body: "ODORA ne publie un prix que lorsqu’une référence et un format sont confirmés. Envoyez le nom exact ou une photo pour recevoir une réponse fiable." },
    ],
  },
  {
    slug: "valentino-parfum-prix-maroc", keyword: "valentino parfum prix maroc",
    title: "Valentino parfum prix Maroc : guide et disponibilité",
    description: "Consultez notre guide Valentino parfum au Maroc et demandez le prix selon la référence, le format et le stock.",
    heading: "Valentino parfum au Maroc : prix par référence",
    intro: "Le prix d’un parfum Valentino au Maroc varie selon la ligne, la concentration et le volume. Born in Roma, Donna et Uomo ne doivent pas être comparés sans préciser la version.",
    sections: [
      { title: "Identifier la bonne version", body: "Vérifiez le nom complet, Eau de Toilette ou Eau de Parfum, et le volume. Ces détails évitent les comparaisons entre produits différents." },
      { title: "Authenticité", body: "Demandez des photos du flacon, de la boîte et du code lot. ODORA confirme la référence disponible avant chaque commande." },
      { title: "Demande de prix", body: "Envoyez la référence Valentino souhaitée via notre formulaire ou WhatsApp pour vérifier le stock et le tarif actuel au Maroc." },
    ],
  },
  {
    slug: "good-girl-parfum-prix-maroc", keyword: "good girl parfum prix maroc",
    title: "Good Girl parfum prix Maroc : versions et disponibilité",
    description: "Guide du parfum Good Girl au Maroc : versions Carolina Herrera, formats, authenticité et demande de prix.",
    heading: "Good Girl parfum au Maroc : prix et versions",
    intro: "Good Girl existe en plusieurs éditions. Le flacon escarpin est reconnaissable, mais la couleur et le nom complet déterminent la composition et le prix.",
    sections: [
      { title: "Choisir sa version", body: "Good Girl Original, Blush et Very Good Girl présentent des profils différents. Indiquez la version exacte lors de votre demande." },
      { title: "Comparer les formats", body: "Le prix dépend fortement du volume. Comparez toujours le prix pour un même format et une même concentration." },
      { title: "Livraison au Maroc", body: "Nous vérifions la disponibilité avant validation et proposons le paiement à la livraison partout au Maroc." },
    ],
  },
  {
    slug: "miss-dior-parfum-prix-maroc", keyword: "miss dior parfum prix maroc",
    title: "Miss Dior parfum prix Maroc : guide des versions",
    description: "Miss Dior au Maroc : différences entre les versions, formats, authenticité et demande de prix.",
    heading: "Miss Dior au Maroc : prix, versions et formats",
    intro: "Miss Dior désigne plusieurs compositions Dior. L’Eau de Parfum, Blooming Bouquet et Parfum ont des concentrations et des signatures différentes.",
    sections: [
      { title: "Bien identifier Miss Dior", body: "Regardez le nom sous Miss Dior et le volume indiqué sur la boîte. Une photo permet de confirmer rapidement la référence." },
      { title: "Comprendre le prix", body: "Le prix varie selon la concentration, le format et l’arrivage. Les coffrets ne doivent pas être comparés aux flacons seuls." },
      { title: "Demander une référence", body: "Si la version recherchée n’est pas affichée dans notre catalogue, envoyez une demande. Nous répondons avec le stock et le prix disponibles." },
    ],
  },
  {
    slug: "si-parfum-prix-maroc", keyword: "si parfum prix maroc",
    title: "Sì parfum prix Maroc : Armani Sì et ses versions",
    description: "Guide Armani Sì au Maroc : versions, notes, formats et demande de prix selon la disponibilité.",
    heading: "Armani Sì au Maroc : prix et différences",
    intro: "La gamme Armani Sì réunit plusieurs parfums autour du cassis, de la rose et des notes boisées ou vanillées. Le nom complet est indispensable pour obtenir le bon prix.",
    sections: [
      { title: "Sì Eau de Parfum", body: "Une signature élégante construite autour du cassis, de la rose et d’un fond boisé. Vérifiez la concentration et le volume." },
      { title: "Sì Passione et Intense", body: "Ces versions accentuent respectivement les fruits et la profondeur ambrée. Leur prix et leur disponibilité diffèrent." },
      { title: "Commander au Maroc", body: "Envoyez le nom complet ou une photo. ODORA confirme le prix, l’authenticité et la livraison avant validation." },
    ],
  },
  {
    slug: "evidence-parfum-prix-maroc", keyword: "evidence parfum prix maroc",
    title: "Evidence parfum prix Maroc : guide et demande de disponibilité",
    description: "Recherchez Evidence parfum au Maroc : identification de la référence, formats et demande de prix.",
    heading: "Evidence parfum au Maroc : prix et disponibilité",
    intro: "Plusieurs recherches utilisent le nom Evidence sans préciser la marque ni la version. Une identification exacte est nécessaire avant d’annoncer un prix fiable.",
    sections: [
      { title: "Préciser la marque", body: "Ajoutez la marque, la concentration et le volume à votre demande. Une photo de la boîte ou du flacon réduit les erreurs." },
      { title: "Pourquoi le prix varie", body: "Les formats, éditions et circuits d’approvisionnement influencent le tarif. Comparez uniquement des références identiques." },
      { title: "Recherche personnalisée", body: "ODORA peut rechercher une référence non affichée. Envoyez-nous ses informations pour vérifier sa disponibilité au Maroc." },
    ],
  },
];

export const mainSeoPages: SeoGuide[] = [
  { slug: "parfum-maroc", keyword: "parfum maroc", title: "Parfum Maroc : parfums originaux et livraison rapide", description: "Découvrez des parfums originaux au Maroc pour femme, homme et unisexes avec paiement à la livraison.", heading: "Parfum au Maroc : trouvez votre prochain sillage", intro: "ODORA sélectionne des parfums originaux recherchés au Maroc et confirme chaque disponibilité avant expédition.", sections: [{ title: "Une sélection pour chaque style", body: "Explorez des parfums frais, boisés, floraux, ambrés et gourmands, avec leurs notes et formats clairement présentés." }, { title: "Prix transparents", body: "Le prix dépend du format et du stock. Lorsqu’il n’est pas affiché, nous le confirmons directement avant la commande." }, { title: "Livraison partout au Maroc", body: "Commandez en ligne ou sur WhatsApp et payez à la livraison après confirmation de votre commande." }] },
  { slug: "parfum-homme-maroc", keyword: "parfum homme maroc", title: "Parfum homme Maroc : parfums originaux boisés et frais", description: "Sélection de parfums homme au Maroc : frais, boisés, ambrés et aromatiques, avec livraison rapide.", heading: "Parfum homme au Maroc", intro: "Choisissez un parfum homme selon son caractère, sa concentration et l’occasion plutôt que selon la popularité seule.", sections: [{ title: "Frais et aromatique", body: "Les agrumes, aromates et notes marines conviennent bien au quotidien et aux saisons chaudes." }, { title: "Boisé et ambré", body: "Le cèdre, le santal, l’ambre et la vanille offrent davantage de profondeur pour le soir." }, { title: "Nos conseils", body: "Consultez les notes de tête, de cœur et de fond sur chaque fiche puis demandez conseil sur WhatsApp si vous hésitez." }] },
  { slug: "parfum-femme-maroc", keyword: "parfum femme maroc", title: "Parfum femme Maroc : floral, gourmand et élégant", description: "Découvrez les parfums femme au Maroc, des fleurs blanches aux vanilles gourmandes, avec paiement à la livraison.", heading: "Parfum femme au Maroc", intro: "Notre sélection réunit des signatures florales, fruitées, gourmandes et ambrées adaptées aux goûts et aux saisons.", sections: [{ title: "Floral et lumineux", body: "Rose, jasmin, tubéreuse et fleur d’oranger composent des sillages élégants et faciles à porter." }, { title: "Gourmand et intense", body: "Vanille, caramel, fève tonka et fruits noirs créent des parfums plus enveloppants." }, { title: "Choisir le bon format", body: "Le format influence le prix. Vérifiez toujours le volume et la concentration avant de comparer deux offres." }] },
  { slug: "prix-parfums-maroc", keyword: "parfum prix maroc", title: "Prix parfum Maroc : guide des formats et marques", description: "Comprenez le prix des parfums au Maroc selon la marque, la concentration, le format et la disponibilité.", heading: "Prix des parfums au Maroc", intro: "Le prix d’un parfum au Maroc dépend de la marque, de la concentration, du volume et de l’arrivage. Une comparaison fiable porte toujours sur la même référence.", sections: [{ title: "EDT, EDP, Parfum", body: "La concentration influence généralement la tenue et le tarif. Vérifiez l’intitulé exact sur le produit." }, { title: "Volume du flacon", body: "Un 50 ml et un 100 ml ne sont pas directement comparables. Le prix au millilitre peut aider à évaluer une offre." }, { title: "Authenticité et service", body: "Un prix doit aussi refléter la traçabilité, l’état du produit, la livraison et le service après-vente." }] },
];

export function findSeoPage(slug: string) {
  return [...mainSeoPages, ...seoGuides].find((page) => page.slug === slug);
}
