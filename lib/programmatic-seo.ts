export type ProgrammaticSeoPage = {
  slug: string;
  keyword: string;
  intent: "information" | "transaction" | "navigation";
  volume: number;
  title: string;
  description: string;
  heading: string;
  intro: string;
  productTerms: string[];
  buyingAdvice: string;
  priceAdvice: string;
  faq: Array<{ question: string; answer: string }>;
};

const common = {
  delivery: "ODORA livre partout au Maroc après confirmation du produit, du format et du prix. Le paiement à la livraison est disponible.",
  authenticity: "Vérifiez toujours le nom complet, la concentration, le volume, l’état de la boîte et le code lot. ODORA confirme ces éléments avant la commande.",
};

export const programmaticSeoPages: ProgrammaticSeoPage[] = [
  {
    slug: "parfum-maroc", keyword: "parfum maroc", intent: "information", volume: 2900,
    title: "Parfum Maroc : guide, prix et parfums originaux", description: "Guide du parfum au Maroc : parfums femme, homme et mixtes, prix, authenticité et livraison.", heading: "Parfum au Maroc : choisir un parfum original",
    intro: "Trouver un parfum au Maroc demande de comparer la concentration, le format, les notes et la fiabilité du vendeur. Ce guide rassemble les critères utiles avant de commander.", productTerms: [],
    buyingAdvice: "Commencez par une famille olfactive : fraîche et aromatique pour le quotidien, florale pour un sillage lumineux, ou ambrée et gourmande pour davantage d’intensité.",
    priceAdvice: "Comparez uniquement la même référence, le même volume et la même concentration. Un prix anormalement bas peut correspondre à un autre format, un testeur ou une provenance non vérifiée.",
    faq: [{ question: "Où acheter un parfum original au Maroc ?", answer: common.authenticity }, { question: "La livraison est-elle disponible partout au Maroc ?", answer: common.delivery }],
  },
  {
    slug: "zara-maroc-parfum", keyword: "zara maroc parfum", intent: "navigation", volume: 880,
    title: "Zara Maroc parfum : collections, choix et disponibilité", description: "Guide des parfums Zara au Maroc : collections femme et homme, identification et demande de disponibilité.", heading: "Zara Maroc parfum : trouver la bonne référence",
    intro: "Les collections Zara évoluent rapidement. Pour trouver une référence précise au Maroc, utilisez son nom complet et une photo de la boîte ou du flacon.", productTerms: ["zara"],
    buyingAdvice: "Choisissez selon le profil recherché : agrumes et aromates pour la fraîcheur, fleurs et muscs pour la douceur, vanille et ambre pour un effet plus chaleureux.",
    priceAdvice: "Le tarif dépend de la collection, du volume et de l’arrivage. ODORA annonce un prix uniquement après confirmation de la référence exacte.",
    faq: [{ question: "Comment rechercher un parfum Zara précis ?", answer: "Envoyez le nom complet, le volume et si possible une photo. Les noms proches peuvent désigner des compositions différentes." }, { question: "Peut-on demander un parfum Zara non affiché ?", answer: "Oui. Utilisez la demande de parfum ou WhatsApp pour vérifier la disponibilité au Maroc." }],
  },
  {
    slug: "kayali-parfum-prix-maroc", keyword: "kayali parfum prix maroc", intent: "transaction", volume: 720,
    title: "Kayali parfum prix Maroc : Vanilla 28 et Burning Cherry", description: "Prix et disponibilité des parfums Kayali au Maroc, dont Vanilla 28 et Burning Cherry 48.", heading: "Kayali parfum au Maroc : prix et disponibilité",
    intro: "Kayali est recherchée pour ses parfums gourmands et leur potentiel de superposition. ODORA propose notamment Vanilla 28 et Lovefest Burning Cherry 48.", productTerms: ["kayali"],
    buyingAdvice: "Vanilla 28 privilégie la vanille, le sucre brun et la fève tonka. Burning Cherry 48 combine cerise, praline et bois fumés.",
    priceAdvice: "Le prix Kayali au Maroc varie selon le format et le stock. Consultez chaque fiche pour la version exacte ou demandez le tarif du jour.",
    faq: [{ question: "Quel Kayali choisir pour un parfum vanillé ?", answer: "Vanilla 28 est le choix le plus direct pour un sillage vanillé, ambré et gourmand." }, { question: "Kayali est-il livré partout au Maroc ?", answer: common.delivery }],
  },
  {
    slug: "zara-parfum-femme-prix-maroc", keyword: "zara parfum femme prix maroc", intent: "transaction", volume: 720,
    title: "Zara parfum femme prix Maroc : guide des collections", description: "Guide des parfums Zara femme au Maroc : familles olfactives, formats, prix et disponibilité.", heading: "Zara parfum femme au Maroc : prix et choix",
    intro: "Les parfums Zara femme couvrent des profils floraux, fruités, musqués et gourmands. La collection et le format déterminent le prix réel.", productTerms: ["zara", "femme"],
    buyingAdvice: "Pour une senteur légère, recherchez agrumes, fleurs blanches ou muscs. Pour un parfum plus enveloppant, privilégiez vanille, ambre, fruits noirs ou fève tonka.",
    priceAdvice: "Notez le nom complet et le volume avant de comparer les prix. Certaines éditions saisonnières deviennent plus difficiles à trouver après leur retrait.",
    faq: [{ question: "Quel parfum Zara femme choisir ?", answer: "Choisissez d’abord la famille olfactive et l’intensité souhaitées, puis comparez les notes et la concentration." }, { question: "Comment connaître le prix exact ?", answer: "Envoyez la référence et le format à ODORA pour recevoir le prix correspondant au stock actuel." }],
  },
  {
    slug: "parfum-homme-maroc", keyword: "parfum homme maroc", intent: "information", volume: 590,
    title: "Parfum homme Maroc : frais, boisé et ambré", description: "Guide et sélection de parfums homme au Maroc : notes, concentration, prix et livraison.", heading: "Parfum homme au Maroc : comment choisir",
    intro: "Un bon parfum homme correspond à l’usage, à la saison et au caractère recherché. Comparez son évolution complète plutôt que ses seules notes de tête.", productTerms: ["homme", "bleu", "myslf", "stronger", "imagination"],
    buyingAdvice: "Les agrumes et aromates sont polyvalents. Les bois, l’ambre, le rhum, le tabac ou la vanille donnent un résultat plus dense et adapté au soir.",
    priceAdvice: "Le format 50 ml facilite la découverte. Le 100 ml peut offrir un meilleur prix au millilitre si le parfum sera porté régulièrement.",
    faq: [{ question: "Quel parfum homme tient longtemps ?", answer: "La concentration, les matières de fond et la peau influencent la tenue. Les compositions boisées et ambrées sont souvent plus persistantes." }, { question: "Puis-je commander avec paiement à la livraison ?", answer: common.delivery }],
  },
  {
    slug: "valentino-parfum-prix-maroc", keyword: "valentino parfum prix maroc", intent: "transaction", volume: 480,
    title: "Valentino parfum prix Maroc : versions et formats", description: "Prix des parfums Valentino au Maroc : identifier Born in Roma, Donna ou Uomo et demander la disponibilité.", heading: "Valentino parfum au Maroc : prix par version",
    intro: "Valentino propose plusieurs lignes et concentrations. Le nom Born in Roma seul ne suffit pas : précisez Donna ou Uomo, la version et le volume.", productTerms: ["valentino"],
    buyingAdvice: "Une photo de la face avant et du dessous de la boîte permet d’identifier la version, le volume et les informations de lot.",
    priceAdvice: "Comparez des références strictement identiques. Les éditions Intense, Coral Fantasy et Green Stravaganza ont des compositions et tarifs distincts.",
    faq: [{ question: "Pourquoi le prix Valentino varie-t-il ?", answer: "La ligne, la concentration, le format et l’arrivage influencent le prix au Maroc." }, { question: "ODORA peut-il rechercher une version précise ?", answer: "Oui, transmettez son nom complet ou une photo via la demande de parfum." }],
  },
  {
    slug: "evidence-parfum-prix-maroc", keyword: "evidence parfum prix maroc", intent: "transaction", volume: 390,
    title: "Evidence parfum prix Maroc : identifier et commander", description: "Guide Evidence parfum au Maroc : identification de la marque, version, format et demande de prix.", heading: "Evidence parfum au Maroc : prix et référence",
    intro: "Le nom Evidence peut désigner plusieurs références. La marque, la concentration et le volume sont nécessaires pour annoncer un prix fiable.", productTerms: ["evidence"],
    buyingAdvice: "Photographiez le nom complet, le volume et le dessous de la boîte. Cela évite de confondre une eau de parfum avec une déclinaison différente.",
    priceAdvice: "Le prix dépend de la référence exacte et de sa disponibilité. ODORA recherche le produit avant de confirmer une commande.",
    faq: [{ question: "Quelles informations envoyer ?", answer: "Indiquez la marque, le nom complet, la concentration et le volume, ou joignez une photo claire." }, { question: "Comment demander Evidence au Maroc ?", answer: "Utilisez le formulaire de demande ou WhatsApp pour recevoir une réponse sur le stock et le prix." }],
  },
  {
    slug: "good-girl-parfum-prix-maroc", keyword: "good girl parfum prix maroc", intent: "transaction", volume: 390,
    title: "Good Girl parfum prix Maroc : versions Carolina Herrera", description: "Good Girl au Maroc : prix, différences entre Original, Blush et Very Good Girl, formats et disponibilité.", heading: "Good Girl parfum au Maroc : prix et versions",
    intro: "Le flacon escarpin existe en plusieurs couleurs et compositions. Le nom complet distingue Good Girl Original, Blush, Very Good Girl et leurs éditions.", productTerms: ["good girl", "carolina herrera"],
    buyingAdvice: "Choisissez Original pour une signature florale gourmande, Blush pour plus de douceur florale, ou Very Good Girl pour une facette fruitée et rosée.",
    priceAdvice: "Le prix doit être comparé à version et volume identiques. Les coffrets incluent parfois des produits complémentaires qui modifient le tarif.",
    faq: [{ question: "Comment reconnaître la version Good Girl ?", answer: "Vérifiez la couleur du flacon, le nom complet sur la boîte et la concentration." }, { question: "Good Girl est-il disponible en paiement à la livraison ?", answer: common.delivery }],
  },
  {
    slug: "parfum-libre-prix-maroc", keyword: "parfum libre prix maroc", intent: "transaction", volume: 390,
    title: "Parfum Libre prix Maroc : YSL Libre Intense", description: "YSL Libre au Maroc : prix, notes, différences entre Libre et Libre Intense, formats et livraison.", heading: "Parfum Libre au Maroc : prix et disponibilité",
    intro: "YSL Libre associe lavande et fleur d’oranger. Libre Intense renforce la vanille, la fève tonka et la chaleur ambrée.", productTerms: ["libre"],
    buyingAdvice: "Choisissez Libre pour un équilibre floral aromatique et Libre Intense pour une présence plus chaude, vanillée et enveloppante.",
    priceAdvice: "Vérifiez la version et le volume avant de comparer. Notre fiche Libre Intense indique les notes et permet de demander le prix actuel.",
    faq: [{ question: "Quelle différence entre Libre et Libre Intense ?", answer: "Libre Intense est plus chaud et vanillé, tandis que Libre Eau de Parfum garde un équilibre plus lumineux entre lavande et fleur d’oranger." }, { question: "YSL Libre est-il disponible au Maroc ?", answer: "Consultez la fiche produit ou contactez ODORA pour confirmer le stock et le format." }],
  },
  {
    slug: "parfum-zara-maroc", keyword: "parfum zara maroc", intent: "transaction", volume: 390,
    title: "Parfum Zara Maroc : demander une référence précise", description: "Trouvez un parfum Zara au Maroc par nom, collection et format, puis demandez son prix et sa disponibilité.", heading: "Parfum Zara au Maroc : recherche par référence",
    intro: "Pour retrouver un parfum Zara, indiquez son nom exact, son public, son volume et si possible l’année ou la collection.", productTerms: ["zara"],
    buyingAdvice: "Ne choisissez pas uniquement par ressemblance annoncée. Lisez les notes, testez si possible sur peau et tenez compte de la concentration.",
    priceAdvice: "Les collections renouvelées et les anciennes éditions n’ont pas la même disponibilité. Le prix est confirmé après identification.",
    faq: [{ question: "Puis-je rechercher une ancienne édition Zara ?", answer: "Oui, une photo ou le nom complet aide à vérifier si elle peut encore être trouvée." }, { question: "Comment recevoir le prix ?", answer: "Envoyez la référence via la page de contact ou WhatsApp." }],
  },
  {
    slug: "miss-dior-parfum-prix-maroc", keyword: "miss dior parfum prix maroc", intent: "transaction", volume: 320,
    title: "Miss Dior parfum prix Maroc : versions et formats", description: "Miss Dior au Maroc : prix et différences entre Eau de Parfum, Parfum et Blooming Bouquet.", heading: "Miss Dior au Maroc : prix selon la version",
    intro: "Miss Dior regroupe plusieurs créations Dior. Le nom secondaire, la concentration et le volume doivent être précisés pour comparer correctement.", productTerms: ["miss dior", "dior"],
    buyingAdvice: "Blooming Bouquet est plus aérien et floral, tandis que l’Eau de Parfum et le Parfum proposent des signatures plus soutenues.",
    priceAdvice: "Comparez la même version et le même format. Les coffrets et éditions limitées ont une composition commerciale différente.",
    faq: [{ question: "Quelle version Miss Dior choisir ?", answer: "Choisissez Blooming Bouquet pour la légèreté ou une concentration plus intense pour un sillage plus présent." }, { question: "Comment vérifier le prix au Maroc ?", answer: "Envoyez le nom complet et le format à ODORA pour vérifier le stock actuel." }],
  },
  {
    slug: "parfum-femme-maroc", keyword: "parfum femme maroc", intent: "information", volume: 320,
    title: "Parfum femme Maroc : floral, gourmand et élégant", description: "Guide des parfums femme au Maroc : familles florales, gourmandes et ambrées, prix et livraison.", heading: "Parfum femme au Maroc : choisir selon les notes",
    intro: "Le meilleur parfum femme est celui dont l’évolution correspond au style recherché : fraîche, florale, poudrée, gourmande ou ambrée.", productTerms: ["kayali", "libre", "interdit", "cherry", "femme"],
    buyingAdvice: "Les fleurs blanches et la rose donnent de l’éclat. La vanille, le caramel, la cerise et la fève tonka créent un résultat plus gourmand.",
    priceAdvice: "Définissez votre budget et comparez les formats. Un 50 ml permet d’alterner plusieurs parfums, tandis qu’un 100 ml convient à une signature régulière.",
    faq: [{ question: "Quel parfum femme choisir pour le quotidien ?", answer: "Un floral musqué ou un parfum frais est souvent polyvalent. Une vanille ambrée convient mieux si vous recherchez davantage de présence." }, { question: "La livraison est-elle disponible ?", answer: common.delivery }],
  },
  {
    slug: "parfum-good-girl-prix-maroc", keyword: "parfum good girl prix maroc", intent: "transaction", volume: 320,
    title: "Parfum Good Girl prix Maroc : guide d’achat", description: "Prix Good Girl au Maroc : reconnaître la version, choisir le format et demander la disponibilité.", heading: "Parfum Good Girl au Maroc : comparer les prix",
    intro: "Une comparaison de prix Good Girl doit porter sur le même flacon, la même version et le même volume.", productTerms: ["good girl", "carolina herrera"],
    buyingAdvice: "Notez la couleur du flacon escarpin et le nom complet. Les différentes versions n’utilisent pas exactement les mêmes accords.",
    priceAdvice: "Méfiez-vous des comparaisons sans volume ni concentration. Demandez une photo réelle et les informations du produit avant achat.",
    faq: [{ question: "Pourquoi deux Good Girl ont-ils des prix différents ?", answer: "Ils peuvent différer par la version, le volume, la concentration, le coffret ou la provenance." }, { question: "Puis-je demander une version non listée ?", answer: "Oui, ODORA peut rechercher la référence exacte sur demande." }],
  },
  {
    slug: "parfum-prix-maroc", keyword: "parfum prix maroc", intent: "transaction", volume: 320,
    title: "Parfum prix Maroc : comprendre et comparer les tarifs", description: "Guide des prix de parfum au Maroc selon la marque, le format, la concentration et l’authenticité.", heading: "Prix des parfums au Maroc : guide de comparaison",
    intro: "Le prix d’un parfum au Maroc dépend de plusieurs variables. Une offre utile indique toujours le nom complet, la concentration, le format et l’état du produit.", productTerms: [],
    buyingAdvice: "Définissez vos notes préférées et votre usage avant votre budget. Vous éviterez de choisir uniquement selon une promotion ou une marque.",
    priceAdvice: "Calculez le prix au millilitre uniquement pour des produits identiques. Ajoutez la livraison, le service et les garanties d’authenticité à la comparaison.",
    faq: [{ question: "Pourquoi le même parfum affiche-t-il plusieurs prix ?", answer: "Le volume, la concentration, l’édition, le vendeur et l’origine du stock peuvent différer." }, { question: "Comment vérifier une bonne offre ?", answer: common.authenticity }],
  },
  {
    slug: "parfum-si-prix-maroc", keyword: "parfum si prix maroc", intent: "transaction", volume: 320,
    title: "Parfum Sì prix Maroc : Armani Sì et déclinaisons", description: "Armani Sì au Maroc : prix, versions Eau de Parfum, Passione et Intense, formats et disponibilité.", heading: "Parfum Sì au Maroc : prix par déclinaison",
    intro: "Armani Sì existe en plusieurs déclinaisons autour du cassis, de la rose et de notes boisées ou vanillées.", productTerms: ["armani si", "sì"],
    buyingAdvice: "Sì Eau de Parfum offre une élégance fruitée et boisée. Passione renforce le fruit, tandis qu’Intense apporte plus de profondeur.",
    priceAdvice: "Utilisez le nom complet, la concentration et le format lors de votre demande afin de recevoir le prix de la bonne version.",
    faq: [{ question: "Quelle version Armani Sì choisir ?", answer: "Choisissez l’original pour l’équilibre, Passione pour le fruit ou Intense pour un sillage plus dense." }, { question: "Comment commander au Maroc ?", answer: common.delivery }],
  },
  {
    slug: "si-parfum-prix-maroc", keyword: "si parfum prix maroc", intent: "transaction", volume: 320,
    title: "Sì parfum prix Maroc : formats et disponibilité", description: "Consultez le guide Sì parfum au Maroc et demandez le prix de la version Armani recherchée.", heading: "Sì parfum au Maroc : trouver le bon prix",
    intro: "Avant de comparer le prix d’Armani Sì, identifiez la déclinaison exacte et le volume indiqué sur la boîte.", productTerms: ["armani si", "sì"],
    buyingAdvice: "Comparez les notes et la concentration. Deux flacons de la gamme Sì peuvent offrir une intensité et une évolution très différentes.",
    priceAdvice: "Un prix sans version ni volume n’est pas comparable. ODORA confirme ces informations et la disponibilité avant commande.",
    faq: [{ question: "Sì et Sì Intense sont-ils identiques ?", answer: "Non. La version Intense présente généralement un profil plus profond et concentré." }, { question: "Puis-je payer à la livraison ?", answer: common.delivery }],
  },
  {
    slug: "zara-maroc-parfum-femme", keyword: "zara maroc parfum femme", intent: "navigation", volume: 320,
    title: "Zara Maroc parfum femme : collections et guide", description: "Explorez les styles de parfums Zara femme recherchés au Maroc et demandez une référence précise.", heading: "Zara Maroc : parfum femme par style",
    intro: "Pour parcourir les parfums Zara femme au Maroc, commencez par votre famille olfactive puis recherchez le nom exact de la collection.", productTerms: ["zara", "femme"],
    buyingAdvice: "Les floraux et muscs conviennent aux sillages doux. Les vanilles, fruits rouges et accords ambrés apportent plus de chaleur.",
    priceAdvice: "Les prix changent avec les collections et les formats. Une demande accompagnée d’une photo permet une réponse plus précise.",
    faq: [{ question: "Comment choisir un parfum Zara femme ?", answer: "Définissez les notes que vous aimez et l’intensité souhaitée, puis comparez les compositions de la collection." }, { question: "ODORA affiche-t-il toutes les références Zara ?", answer: "Non. Une référence non affichée peut être recherchée sur demande." }],
  },
];

export function getProgrammaticSeoPage(slug: string) {
  return programmaticSeoPages.find((page) => page.slug === slug);
}
