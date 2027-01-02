/* TCF · Đề 6: Cấu trúc ngôn ngữ (chỉ TCF Pháp), Viết và Nói. FRACILE soạn 02/01/2027. */
import { datHat, ms } from "../lo44_tcf_chung.mjs";
import { viet, noi } from "./khuon.mjs";
datHat(20365228);
export const MS = [
  ms("Nous ____ un café après le déjeuner.", "buvons", ["boivent", "buvez", "boit"], "« Boire » avec « nous » : nous buvons."),
  ms("Elle met ____ sucre dans son thé.", "du", ["de la", "des", "un peu"], "Article partitif devant un nom masculin : « du sucre »."),
  ms("Mes parents habitent ____ Portugal.", "au", ["en", "à", "aux"], "Pays masculin singulier : « au Portugal »."),
  ms("____ âge as-tu ?", "Quel", ["Quelle", "Combien", "Comment"], "« Âge » est masculin : « quel âge »."),
  ms("Il ne mange ____ de viande : il est végétarien.", "jamais", ["rien", "personne", "toujours"], "« Ne... jamais » exprime la fréquence zéro."),
  ms("Hier, nous ____ un bon film.", "avons vu", ["voyons", "sommes vus", "verrons"], "« Hier » : passé composé de « voir » avec « avoir »."),
  ms("Cette chemise est trop petite, je voudrais ____ en bleu, plus grande.", "celle-là", ["celui-là", "ceux-là", "cela"], "« Chemise » est féminin singulier : « celle-là »."),
  ms("Quand j'étais petit, je ____ de la mer.", "avais peur", ["ai eu peur", "aurai peur", "aie peur"], "L'imparfait décrit un état habituel dans le passé."),
  ms("Téléphone à tes grands-parents, ça ____ fera plaisir.", "leur", ["les", "lui", "eux"], "« Faire plaisir à quelqu'un » : complément indirect pluriel « leur »."),
  ms("Le restaurant ____ nous avons dîné était excellent.", "où", ["que", "qui", "dont"], "« Où » remplace un complément de lieu."),
  ms("Il a réussi ____ ses efforts.", "grâce à", ["à cause de", "malgré", "faute de"], "« Grâce à » introduit une cause positive."),
  ms("Si j'avais de l'argent, je ____ le tour du monde.", "ferais", ["ferai", "fais", "faisais"], "« Si » + imparfait, puis conditionnel présent."),
  ms("Nous partirons dès que Paul ____ .", "sera prêt", ["soit prêt", "serait prêt", "était prêt"], "« Dès que » + futur pour un fait à venir."),
  ms("Voici le livre ____ je t'ai parlé.", "dont", ["que", "duquel que", "où"], "« Parler de » : le pronom relatif est « dont »."),
  ms("Je suis content que tu ____ venir.", "puisses", ["peux", "pourras", "pouvais"], "Un sentiment + « que » est suivi du subjonctif."),
  ms("Elle est partie sans ____ au revoir.", "dire", ["disant", "dit", "dise"], "« Sans » + infinitif."),
  ms("Les lettres qu'il a ____ sont restées sans réponse.", "écrites", ["écrit", "écrits", "écrire"], "Accord avec le complément direct placé avant : « les lettres »."),
  ms("____ il soit très occupé, il répond à tous ses messages.", "Bien qu'", ["Même s'", "Puisqu'", "Alors qu'"], "« Bien que » exprime la concession et demande le subjonctif."),
];
export const PE = {
  ca: viet("Vous organisez un pique-nique avec vos voisins. Écrivez-leur un message pour les inviter. Précisez le jour, le lieu, ce que chacun doit apporter et ce qui est prévu en cas de pluie.",
    "Vous avez passé une semaine sans téléphone portable. Sur votre blog, racontez cette expérience et dites ce qu'elle vous a appris.",
    ["Faut-il obliger les jeunes à faire du bénévolat ?", "Quelques semaines de bénévolat permettraient aux jeunes de découvrir des réalités qu'ils ignorent, de gagner en confiance et de se sentir utiles. Dans les pays où cet engagement fait partie des études, beaucoup d'élèves continuent ensuite d'aider une association de leur quartier.", "Aider les autres doit rester un choix. Si le bénévolat devient obligatoire, il perd son sens, et les associations reçoivent des jeunes peu motivés qu'il faut encadrer. De nombreux étudiants travaillent déjà pour payer leur loyer : leur demander des heures gratuites serait injuste."]),
  tp: viet("Vous allez partir un mois à l'étranger. Écrivez à un(e) ami(e) pour lui demander de s'occuper de votre logement. Expliquez ce qu'il faut faire, quand passer et ce que vous lui offrez pour le remercier.",
    "Vous avez participé à une compétition sportive pour la première fois. Dans un article pour le site de votre club, racontez cette journée et vos émotions.",
    ["Les livres numériques vont-ils remplacer les livres en papier ?", "Une liseuse contient des centaines de livres et pèse moins qu'un roman. On peut agrandir les lettres, chercher un mot ou acheter un titre au milieu de la nuit. Pour les personnes qui voient mal ou qui voyagent beaucoup, c'est une petite révolution.", "Le livre en papier n'a besoin ni de batterie ni de mise à jour. On le prête, on l'annote, on le retrouve vingt ans plus tard sur une étagère. Certaines études indiquent aussi que l'on comprend mieux un long texte sur papier, parce que l'on y est moins souvent interrompu."]),
};
export const PO = {
  ca: noi(["Je suis votre ami(e). Je viens de passer un entretien d'embauche en français. Vous allez en passer un. Posez-moi des questions (préparation, questions, durée, conseils, etc.).", "Je travaille dans un magasin de vélos. Vous voulez en acheter un pour l'hiver. Posez-moi des questions (modèles, prix, pneus, garantie, etc.).", "Je suis votre voisin(e). J'héberge des étudiants étrangers. Vous aimeriez faire la même chose. Posez-moi des questions (inscription, repas, durée, règles, etc.).", "Je travaille dans un centre communautaire. Vous venez d'arriver dans la ville. Posez-moi des questions (activités, cours, prix, horaires, etc.)."],
    ["Selon vous, est-il important de connaître ses voisins ?", "Faut-il interdire la publicité destinée aux enfants ? Donnez votre avis.", "Le télétravail est-il une bonne chose pour tous ?", "Peut-on être heureux dans un pays où il fait très froid ?"]),
  tp: noi(["Je suis votre ami(e). J'ai adopté un chien. Vous pensez en adopter un. Posez-moi des questions (refuge, soins, promenades, dépenses, etc.).", "Je travaille dans une agence de voyages. Vous voulez partir une semaine au soleil. Posez-moi des questions (destinations, vols, hôtels, prix, etc.).", "Je suis votre collègue. J'apprends une nouvelle langue avec une application. Vous êtes intéressé(e). Posez-moi des questions (exercices, temps, résultats, prix, etc.).", "Je suis responsable d'un atelier de poterie. Vous voulez vous inscrire. Posez-moi des questions (jours, matériel, niveau, tarifs, etc.)."],
    ["Selon vous, faut-il punir les enfants ?", "Les voyages forment-ils vraiment la jeunesse ? Donnez votre avis.", "Peut-on vivre aujourd'hui sans voiture ?", "Faut-il payer pour entrer dans les musées ?"]),
};
