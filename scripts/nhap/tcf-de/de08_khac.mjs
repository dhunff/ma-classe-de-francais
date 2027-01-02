/* TCF · Đề 8: Cấu trúc ngôn ngữ (chỉ TCF Pháp), Viết và Nói. FRACILE soạn 02/01/2027. */
import { datHat, ms } from "../lo44_tcf_chung.mjs";
import { viet, noi } from "./khuon.mjs";
datHat(20365228);
export const MS = [
  ms("Mes cousins ____ trois chats.", "ont", ["sont", "a", "avez"], "« Avoir » à la 3e personne du pluriel : ils ont."),
  ms("Cette robe est ____ .", "blanche", ["blanc", "blancs", "blanches"], "« Robe » est féminin singulier : « blanche »."),
  ms("Le magasin ouvre ____ neuf heures.", "à", ["en", "dans", "au"], "On dit « à » + heure."),
  ms("____ est-ce que tu t'appelles ? Lucas.", "Comment", ["Qui", "Quel", "Pourquoi"], "On demande un prénom avec « comment »."),
  ms("Ne ____ pas si vite, je ne comprends rien !", "parle", ["parles", "parler", "parlé"], "Impératif avec « tu » d'un verbe en -er : sans « s »."),
  ms("Tu as vu mes lunettes ? Oui, je ____ ai vues dans la salle de bains.", "les", ["l'", "leur", "en"], "« Mes lunettes » : complément direct pluriel « les »."),
  ms("Nous travaillons ici ____ cinq ans.", "depuis", ["il y a", "pendant", "dans"], "« Depuis » + présent : l'action continue."),
  ms("Chaque été, quand nous étions petits, nous ____ chez nos grands-parents.", "allions", ["sommes allés", "irons", "allons"], "L'imparfait exprime une habitude passée."),
  ms("Je n'ai vu ____ dans le couloir.", "personne", ["rien que", "aucun", "jamais"], "« Ne... personne » : pas une seule personne."),
  ms("Elle court ____ vite que son frère.", "aussi", ["autant", "tant", "si bien"], "Égalité avec un adverbe : « aussi... que »."),
  ms("C'est un film ____ tout le monde parle.", "dont", ["que", "qui", "où"], "« Parler de » : « dont »."),
  ms("Il faudrait que tu ____ plus d'eau.", "boives", ["bois", "boiras", "buvais"], "« Il faudrait que » est suivi du subjonctif."),
  ms("Le match a été annulé ____ la neige.", "à cause de", ["grâce à", "parce que", "afin de"], "« À cause de » + nom introduit une cause négative."),
  ms("Il m'a dit qu'il ____ le lendemain.", "viendrait", ["viendra", "vienne", "vient"], "Discours rapporté au passé : le futur devient conditionnel."),
  ms("La maison ____ toit est rouge appartient au maire.", "dont le", ["que le", "où le", "duquel"], "« Le toit de la maison » : « dont le toit »."),
  ms("____ avoir terminé son travail, elle est sortie.", "Après", ["Avant d'", "Pendant", "Dès"], "« Après » + infinitif passé."),
  ms("Il refuse de partir, ____ nous insistions.", "bien que", ["même si", "parce que", "puisque"], "« Bien que » + subjonctif (« insistions ») exprime la concession."),
  ms("À peine ____ -il rentré que le téléphone sonna.", "était", ["a", "est", "fut été"], "« À peine... que » avec inversion ; « rentrer » se conjugue avec « être »."),
];
export const PE = {
  ca: viet("Vous avez acheté un appareil en ligne et il ne fonctionne pas. Écrivez un message au vendeur. Présentez votre achat, expliquez le problème et dites ce que vous demandez.",
    "Vous avez participé à un grand nettoyage dans votre quartier. Dans un article pour le journal local, racontez cette journée et dites pourquoi il faut la renouveler.",
    ["Les parents doivent-ils surveiller le téléphone de leurs enfants ?", "Un enfant ne voit pas toujours le danger. Messages méchants, inconnus trop gentils, images violentes : les parents ont le devoir de savoir ce qui se passe. Beaucoup installent une application qui limite le temps d'écran et bloque certains sites, comme on ferme une porte le soir.", "Lire les messages de son enfant, c'est ouvrir son journal intime. Un adolescent surveillé apprend surtout à mieux se cacher et n'ose plus demander de l'aide. Des éducateurs conseillent plutôt de parler, tôt et souvent, et de fixer ensemble des règles que les parents respectent aussi."]),
  tp: viet("Vous voulez vendre des objets lors d'un vide-grenier. Écrivez à l'organisateur pour réserver une place. Présentez-vous, dites ce que vous vendez et posez deux questions sur l'organisation.",
    "Vous avez rencontré par hasard une personne que vous n'aviez pas vue depuis longtemps. Dans un courriel à un(e) ami(e), racontez cette rencontre et dites ce que vous avez ressenti.",
    ["Faut-il porter un uniforme à l'école ?", "Avec un uniforme, les différences de richesse se voient moins. Les élèves ne se moquent plus des vêtements des autres et les parents dépensent moins. Dans les établissements qui l'ont adopté, certains directeurs disent que le matin est plus calme et que les élèves se sentent membres d'un même groupe.", "L'uniforme cache les inégalités sans les supprimer : il reste les chaussures, le téléphone, les vacances. S'habiller est aussi, pour les adolescents, une façon de chercher qui ils sont. Et rien ne prouve, selon plusieurs chercheurs, que les résultats scolaires soient meilleurs grâce à une veste identique."]),
};
export const PO = {
  ca: noi(["Je suis votre ami(e). J'ai ouvert un petit commerce en ligne. Vous avez la même idée. Posez-moi des questions (produits, démarches, argent, temps, etc.).", "Je travaille dans une clinique. Vous cherchez un médecin de famille. Posez-moi des questions (inscription, délais, documents, horaires, etc.).", "Je suis votre voisin(e). Je fais de la raquette en hiver. Vous voulez essayer. Posez-moi des questions (lieux, vêtements, location, difficulté, etc.).", "Je suis professeur(e) de français. Vous voulez prendre des cours particuliers. Posez-moi des questions (méthode, prix, durée, lieu, etc.)."],
    ["Selon vous, doit-on apprendre aux enfants à gérer l'argent ?", "Faut-il se méfier des informations trouvées sur Internet ? Donnez votre avis.", "Est-il difficile de se faire des amis à l'âge adulte ?", "Les grandes villes sont-elles de bons endroits pour élever des enfants ?"]),
  tp: noi(["Je suis votre collègue. Je viens travailler en covoiturage. Vous voulez faire pareil. Posez-moi des questions (trajet, prix, organisation, avantages, etc.).", "Je travaille dans un restaurant. Vous voulez y fêter un anniversaire. Posez-moi des questions (menu, prix, salle, décoration, etc.).", "Je suis votre ami(e). J'ai fait refaire ma cuisine. Vous avez le même projet. Posez-moi des questions (durée, entreprise, coût, conseils, etc.).", "Je suis responsable d'un club de lecture. Vous voulez y participer. Posez-moi des questions (livres, rencontres, membres, inscription, etc.)."],
    ["Selon vous, le bonheur dépend-il de l'argent ?", "Faut-il limiter la vitesse à trente kilomètres à l'heure en ville ? Donnez votre avis.", "Les jeunes lisent-ils moins qu'avant ?", "Peut-on apprendre un métier uniquement sur Internet ?"]),
};
