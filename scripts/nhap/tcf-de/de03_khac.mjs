/* TCF · Đề 3: Cấu trúc ngôn ngữ (chỉ TCF Pháp), Viết và Nói. FRACILE soạn 02/01/2027. */
import { datHat, ms } from "../lo44_tcf_chung.mjs";
import { viet, noi } from "./khuon.mjs";
datHat(20365228);
export const MS = [
  ms("Vous ____ du café le matin ?", "buvez", ["boivent", "buvons", "boit"], "« Boire » à la 2e personne du pluriel : vous buvez."),
  ms("Regarde ____ belle maison !", "cette", ["ce", "cet", "ces"], "« Maison » est un nom féminin singulier : « cette »."),
  ms("Je ne mange jamais ____ viande.", "de", ["de la", "la", "une"], "Après une négation, l'article partitif devient « de »."),
  ms("Le musée est ouvert tous les jours ____ le mardi.", "sauf", ["sans", "contre", "chez"], "« Sauf » indique une exception."),
  ms("Demain, il ____ beau sur toute la région.", "fera", ["fait eu", "faisait", "a fait"], "« Demain » demande un futur : il fera."),
  ms("Mes clés ? Je ____ ai laissées sur la table.", "les", ["leur", "en", "l'"], "« Mes clés » est un complément direct pluriel : « les »."),
  ms("Elle s'est ____ à six heures ce matin.", "levée", ["levé", "lever", "levées"], "Le participe s'accorde avec « elle » : levée."),
  ms("La fille ____ parle avec Paul est ma cousine.", "qui", ["que", "dont", "où"], "« Qui » est le sujet du verbe « parle »."),
  ms("Plus il travaille, ____ il se sent fatigué.", "plus", ["autant", "aussi", "moins de"], "« Plus..., plus... » exprime une progression parallèle."),
  ms("Nous avons marché ____ trois heures avant d'arriver.", "pendant", ["depuis", "dans", "dès"], "« Pendant » indique la durée complète d'une action terminée."),
  ms("Bien qu'il ____ malade, il est venu.", "soit", ["est", "était", "serait"], "« Bien que » est suivi du subjonctif."),
  ms("Je t'appellerai quand j'____ mon travail.", "aurai fini", ["ai fini", "avais fini", "aurais fini"], "L'action est antérieure à une autre action future : futur antérieur."),
  ms("Ces chaussures sont trop petites, je voudrais ____ en taille 40.", "celles-ci", ["celui-ci", "ceux-ci", "celle-ci"], "« Chaussures » est féminin pluriel : « celles-ci »."),
  ms("Il a réussi ____ travailler sans relâche.", "à force de", ["faute de", "à moins de", "au lieu de"], "« À force de » indique une cause qui insiste sur l'effort."),
  ms("Elle m'a dit qu'elle ____ le lendemain.", "reviendrait", ["reviendra", "revienne", "revient"], "Discours indirect au passé : le futur devient conditionnel présent."),
  ms("La maison ____ les fenêtres sont bleues est à vendre.", "dont", ["que", "laquelle", "où"], "« Les fenêtres de la maison » : le pronom relatif est « dont »."),
  ms("Il a agi sans ____ personne.", "prévenir", ["prévenu", "prévenant", "qu'il prévient"], "« Sans » est suivi de l'infinitif."),
  ms("Quoi qu'il ____, garde ton calme.", "arrive", ["arrivera", "arriverait", "est arrivé"], "« Quoi que » est suivi du subjonctif."),
];
export const PE = {
  ca: viet("Vous vendez un meuble car vous déménagez. Écrivez un message sur le site de votre quartier pour le proposer. Décrivez le meuble et précisez son état, son prix et la façon de venir le chercher.",
    "Vous avez suivi pendant un mois un cours en ligne. Sur votre blog, racontez cette expérience et dites si vous la recommandez.",
    ["Faut-il manger moins de viande ?", "Réduire sa consommation de viande est l'un des gestes les plus efficaces pour protéger le climat. L'élevage occupe beaucoup de terres et demande de grandes quantités d'eau. Les médecins rappellent aussi qu'une alimentation plus riche en légumes et en céréales diminue le risque de certaines maladies.", "Pour de nombreux éleveurs, la viande n'est pas l'ennemie. Produite localement, elle entretient les prairies et fait vivre les villages. Les diététiciens soulignent qu'elle apporte du fer et des protéines utiles aux enfants et aux personnes âgées. Selon eux, c'est la qualité, et non la quantité, qui devrait nous préoccuper."]),
  tp: viet("Vous ne pouvez pas aller à l'anniversaire d'un(e) ami(e). Écrivez-lui un message pour vous excuser. Expliquez pourquoi vous êtes absent(e) et proposez une autre rencontre (jour, lieu, activité).",
    "Vous avez passé une journée avec un(e) artisan(e) pour découvrir son métier. Dans un courriel à un(e) ami(e), racontez cette journée et dites ce que vous en avez pensé.",
    ["Faut-il supprimer les devoirs à la maison ?", "Après une longue journée de classe, les enfants ont besoin de jouer, de bouger et de se reposer. Les devoirs creusent aussi les inégalités : certains élèves reçoivent l'aide de leurs parents, d'autres restent seuls devant leur cahier. Plusieurs écoles les ont déjà remplacés par un temps d'étude en classe.", "Les devoirs apprennent aux élèves à s'organiser et à travailler sans le maître, une compétence indispensable pour la suite de leurs études. Ils permettent également aux parents de suivre ce qui se fait en classe. Pour beaucoup d'enseignants, quelques minutes de révision chaque soir suffisent à fixer une leçon."]),
};
export const PO = {
  ca: noi(["Je suis votre ami(e). J'ai suivi une formation pour changer de métier. Vous voulez faire la même chose. Posez-moi des questions (durée, coût, contenu, débouchés, etc.).", "Je travaille dans une agence immobilière. Vous cherchez un appartement. Posez-moi des questions (loyer, quartier, charges, conditions, etc.).", "Je suis votre voisin(e). Je donne des cours de cuisine chez moi. Vous voulez y participer. Posez-moi des questions (plats, prix, horaires, matériel, etc.).", "Je suis bénévole dans un refuge pour animaux. Vous voulez aider. Posez-moi des questions (tâches, disponibilité, formation, transport, etc.)."],
    ["Selon vous, faut-il travailler moins pour vivre mieux ?", "Les jeux vidéo sont-ils dangereux pour les jeunes ? Donnez votre avis.", "Est-il plus facile d'élever des enfants aujourd'hui qu'autrefois ?", "Faut-il rendre le sport obligatoire à tout âge ?"]),
  tp: noi(["Je suis votre collègue. Je loue une petite maison au bord de la mer. Vous voulez y passer une semaine. Posez-moi des questions (prix, dates, équipement, environs, etc.).", "Je travaille dans un cinéma. Vous voulez prendre un abonnement. Posez-moi des questions (tarifs, films, avantages, durée, etc.).", "Je suis votre ami(e). Je fais partie d'une chorale. Vous aimeriez y entrer. Posez-moi des questions (répétitions, niveau, répertoire, concerts, etc.).", "Je suis organisateur ou organisatrice d'un séjour linguistique. Vous êtes intéressé(e). Posez-moi des questions (pays, hébergement, cours, prix, etc.)."],
    ["Selon vous, l'argent de poche est-il utile aux enfants ?", "Faut-il visiter les lieux très touristiques ? Donnez votre avis.", "Les robots rendront-ils notre vie meilleure ?", "Est-il préférable d'acheter dans les petits commerces ?"]),
};
