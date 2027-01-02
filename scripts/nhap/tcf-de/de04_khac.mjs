/* TCF · Đề 4: Cấu trúc ngôn ngữ (chỉ TCF Pháp), Viết và Nói. FRACILE soạn 02/01/2027. */
import { datHat, ms } from "../lo44_tcf_chung.mjs";
import { viet, noi } from "./khuon.mjs";
datHat(20365228);
export const MS = [
  ms("Mon frère ____ ses études à Lille.", "fait", ["fais", "faire", "font"], "« Faire » à la 3e personne du singulier : il fait."),
  ms("Il y a ____ monde dans le métro ce matin.", "beaucoup de", ["beaucoup", "beaucoup du", "très"], "« Beaucoup de » + nom."),
  ms("Nous habitons ____ quatrième étage.", "au", ["en", "sur le", "à"], "On dit « au + numéro d'étage »."),
  ms("Ce sac est à toi ? Oui, c'est ____ .", "le mien", ["mon", "le tien", "la mienne"], "« Mon sac » devient « le mien »."),
  ms("Ils sont ____ en Italie l'été dernier.", "partis", ["parti", "partir", "parties"], "« Partir » avec « être » : accord avec « ils »."),
  ms("Tu dois ____ tes dents avant de dormir.", "te brosser", ["se brosser", "brosses", "te brosses"], "« Devoir » + infinitif ; le pronom s'accorde avec « tu »."),
  ms("Il pleut, ____ je reste à la maison.", "donc", ["car", "mais", "ou"], "« Donc » introduit la conséquence."),
  ms("C'est la ville ____ je préfère.", "que", ["qui", "dont", "où"], "« Que » est le complément direct de « préfère »."),
  ms("Tu vas à la piscine ? Oui, j'____ vais chaque lundi.", "y", ["en", "la", "lui"], "« Y » remplace un lieu introduit par « à »."),
  ms("Quand nous sommes arrivés, le film ____ .", "avait déjà commencé", ["commencera déjà", "a déjà commencé", "commencerait déjà"], "L'action est antérieure à une autre action passée : plus-que-parfait."),
  ms("J'aimerais que vous me ____ la vérité.", "disiez", ["dites", "direz", "diriez"], "« J'aimerais que » est suivi du subjonctif."),
  ms("Il fait des économies ____ acheter une voiture.", "afin d'", ["à cause d'", "pour qu'", "grâce à"], "« Afin de » + infinitif exprime le but."),
  ms("Le pont ____ construit en 1932.", "a été", ["est été", "avait", "a"], "Voix passive au passé composé : a été construit."),
  ms("Parmi ces films, ____ as-tu préféré ?", "lequel", ["quel", "laquelle", "lesquelles"], "« Lequel » remplace un nom masculin parmi plusieurs."),
  ms("Il parle comme s'il ____ tout.", "savait", ["sait", "saura", "sache"], "« Comme si » est suivi de l'imparfait."),
  ms("Plus on avance en âge, ____ on a besoin de sommeil, dit-on.", "moins", ["autant", "aussi", "le moins"], "« Plus..., moins... » : deux évolutions contraires."),
  ms("Je doute qu'ils ____ à temps.", "arrivent", ["arriveront", "arriveraient", "sont arrivés"], "« Douter que » est suivi du subjonctif."),
  ms("Le témoin affirme ____ personne ce soir-là.", "n'avoir vu", ["ne pas voir", "n'ayant vu", "qu'il n'a vu pas"], "Infinitif passé : l'action est antérieure à « affirme »."),
];
export const PE = {
  ca: viet("Un(e) ami(e) vient passer un week-end dans votre ville pour la première fois. Écrivez-lui un message. Dites-lui comment venir chez vous, quel temps il fait et ce que vous ferez ensemble.",
    "Vous avez assisté à une fête traditionnelle dans votre région. Sur votre blog, racontez cette fête et dites pourquoi, selon vous, il faut la conserver.",
    ["Faut-il apprendre à cuisiner à l'école ?", "Beaucoup d'adultes ne savent préparer que des plats tout prêts. Des cours de cuisine permettraient aux élèves de découvrir des produits simples, de dépenser moins et de mieux se nourrir. Dans les écoles qui ont tenté l'expérience, les enfants goûtent des légumes qu'ils refusaient auparavant.", "L'école ne peut pas tout faire. Les programmes sont déjà chargés et les enseignants manquent de temps pour le français et les mathématiques. Il faudrait aussi des cuisines équipées et du personnel formé, ce qui coûte cher. Pour certains parents, apprendre à cuisiner est avant tout l'affaire de la famille."]),
  tp: viet("Vous avez perdu votre sac dans un café. Écrivez un message au responsable. Décrivez le sac et ce qu'il contient, dites où et quand vous l'avez perdu et comment on peut vous contacter.",
    "Vous avez changé une habitude pour protéger la planète. Dans un courriel à un(e) ami(e), racontez comment cela s'est passé et dites si c'était difficile.",
    ["Faut-il ouvrir les magasins le dimanche ?", "Beaucoup de gens travaillent toute la semaine et n'ont que le dimanche pour faire leurs achats tranquillement. L'ouverture des magasins attire aussi les touristes et crée des emplois, notamment pour les étudiants. Certains salariés apprécient d'être mieux payés ce jour-là.", "Le dimanche est l'un des rares moments où les familles et les amis peuvent se retrouver. Si les magasins ouvrent, d'autres services devront suivre, et de plus en plus de personnes travailleront ce jour-là sans l'avoir vraiment choisi. Les petits commerçants, eux, n'ont pas toujours les moyens d'embaucher."]),
};
export const PO = {
  ca: noi(["Je suis votre ami(e). Je viens d'acheter une voiture électrique. Vous hésitez à en acheter une. Posez-moi des questions (prix, recharge, autonomie, entretien, etc.).", "Je travaille dans une garderie. Vous cherchez une place pour votre enfant. Posez-moi des questions (horaires, tarifs, activités, repas, etc.).", "Je suis votre collègue. Je pratique la pêche sur glace. Vous voulez essayer. Posez-moi des questions (lieu, sécurité, matériel, permis, etc.).", "Je suis responsable d'une salle que l'on peut louer. Vous organisez une fête. Posez-moi des questions (capacité, prix, cuisine, règles, etc.)."],
    ["Selon vous, peut-on réussir sa vie sans faire d'études ?", "Les voitures devraient-elles être interdites en ville ? Donnez votre avis.", "Faut-il dire toujours la vérité à ses amis ?", "Les immigrants devraient-ils apprendre la langue du pays avant d'arriver ?"]),
  tp: noi(["Je suis votre ami(e). Je vis en colocation. Vous pensez faire la même chose. Posez-moi des questions (loyer, règles, colocataires, avantages, etc.).", "Je travaille dans une école de conduite. Vous voulez passer votre permis. Posez-moi des questions (durée, prix, leçons, examen, etc.).", "Je suis votre voisin(e). Je cultive des légumes sur mon balcon. Vous voulez commencer. Posez-moi des questions (plantes, matériel, entretien, récolte, etc.).", "Je travaille à l'accueil d'un musée. Vous voulez organiser une visite avec des amis. Posez-moi des questions (horaires, groupes, expositions, prix, etc.)."],
    ["Selon vous, faut-il toujours suivre la mode ?", "Les examens sont-ils le meilleur moyen d'évaluer les élèves ?", "Vaut-il mieux vivre seul ou avec d'autres personnes ?", "Faut-il limiter le nombre d'avions que l'on prend chaque année ?"]),
};
