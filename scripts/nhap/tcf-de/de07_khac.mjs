/* TCF · Đề 7: Cấu trúc ngôn ngữ (chỉ TCF Pháp), Viết và Nói. FRACILE soạn 02/01/2027. */
import { datHat, ms } from "../lo44_tcf_chung.mjs";
import { viet, noi } from "./khuon.mjs";
datHat(20365228);
export const MS = [
  ms("Vous ____ français depuis longtemps ?", "parlez", ["parles", "parlent", "parler"], "« Parler » avec « vous » : vous parlez."),
  ms("Il y a une pharmacie ____ de la gare.", "à côté", ["devant", "derrière", "entre"], "« À côté de » est la seule expression suivie ici de « de »."),
  ms("Ce sont ____ nouveaux voisins : ils habitent près de chez nous.", "nos", ["notre", "nôtres", "nous"], "« Voisins » est au pluriel : « nos »."),
  ms("Demain, je ____ me lever tôt.", "vais", ["va", "suis", "viens"], "Futur proche : « aller » + infinitif."),
  ms("Tu veux encore du gâteau ? Oui, j'____ veux bien un morceau.", "en", ["y", "le", "la"], "« En » remplace « du gâteau » et s'emploie avec une quantité."),
  ms("Elle est née ____ 1998.", "en", ["au", "dans", "à"], "On dit « en » + année."),
  ms("Cet exercice est ____ que le précédent.", "plus facile", ["le plus facile", "aussi facile", "très facile"], "Dans la comparaison avec « que » exprimant la supériorité : « plus facile que » ; le sens exclut le superlatif."),
  ms("Les invités ne sont pas ____ arrivés.", "encore", ["déjà", "toujours plus", "jamais plus"], "« Ne... pas encore » : l'action est attendue."),
  ms("Pendant que je cuisinais, le téléphone ____ .", "a sonné", ["sonnera", "sonne", "aurait sonné"], "Une action soudaine interrompt une action en cours : passé composé."),
  ms("C'est Marie ____ a organisé la fête.", "qui", ["que", "dont", "laquelle"], "« Qui » est sujet du verbe « a organisé »."),
  ms("Prenez un parapluie ____ il pleuve.", "de peur qu'", ["parce qu'", "puisqu'", "depuis qu'"], "« De peur que » exprime la crainte et demande le subjonctif."),
  ms("Je lui ai demandé ____ il faisait là.", "ce qu'", ["qu'est-ce qu'", "quoi", "que"], "Interrogation indirecte : « qu'est-ce que » devient « ce que »."),
  ms("Nos amis ____ ont invités à dîner.", "nous", ["leur", "lui", "se"], "« Nous » est complément direct : le participe « invités » s'accorde."),
  ms("En ____ plus lentement, tu feras moins d'erreurs.", "écrivant", ["écrire", "écrit", "écrivais"], "Gérondif : « en » + participe présent."),
  ms("Elle a fait ____ sa voiture par un ami.", "réparer", ["réparée", "réparé", "réparait"], "« Faire » + infinitif."),
  ms("Plus le temps passe, ____ je m'attache à cette ville.", "plus", ["le plus", "autant", "aussi"], "« Plus..., plus... » : les deux évolutions vont dans le même sens."),
  ms("Si nous étions partis plus tôt, nous ____ le train.", "aurions eu", ["aurons eu", "avions eu", "aurions"], "« Si » + plus-que-parfait, puis conditionnel passé."),
  ms("Il est parti ____ nous le sachions.", "sans que", ["sans", "parce que", "après que"], "« Sans que » est suivi du subjonctif."),
];
export const PE = {
  ca: viet("Vous êtes malade et vous ne pouvez pas aller à votre cours. Écrivez un message à un(e) camarade. Expliquez la situation, demandez ce qui a été fait en classe et proposez un moment pour vous voir.",
    "Vous avez assisté à un concert ou à un spectacle qui vous a marqué(e). Sur votre blog, racontez cette soirée et donnez envie à vos lecteurs d'y aller.",
    ["Faut-il limiter la vente en ligne ?", "Acheter en ligne a changé la vie de millions de personnes. On compare les prix en quelques secondes, on commande à toute heure, on reçoit ses achats chez soi. Dans les régions éloignées des grandes villes, c'est souvent le seul moyen de trouver certains produits.", "Derrière chaque colis, il y a des emballages, des camions et des employés pressés. De nombreux articles renvoyés par les clients sont même détruits. Pendant ce temps, les boutiques du centre-ville ferment, et avec elles disparaissent des conseils, des rencontres et des emplois."]),
  tp: viet("Votre ville cherche des idées pour améliorer un parc. Écrivez un message à la mairie. Décrivez le parc, dites ce qui manque et proposez deux changements.",
    "Vous avez aidé un(e) ami(e) à déménager et rien ne s'est passé comme prévu. Dans un courriel à un(e) autre ami(e), racontez cette journée.",
    ["Faut-il apprendre une langue étrangère dès la maternelle ?", "Les jeunes enfants imitent les sons avec une facilité étonnante et n'ont pas peur de se tromper. Apprendre des chansons et des jeux dans une autre langue, dès trois ans, les ouvre au monde et leur donne une bonne prononciation pour la vie.", "À trois ans, la priorité est de bien parler sa propre langue. Quelques minutes par semaine, avec un enseignant peu formé, ne laissent presque aucune trace. Des chercheurs ont montré que des élèves plus âgés, mieux organisés, rattrapent très vite ceux qui ont commencé tôt."]),
};
export const PO = {
  ca: noi(["Je suis votre ami(e). Je viens de passer mon permis de conduire ici. Vous voulez le passer aussi. Posez-moi des questions (examen, cours, prix, difficultés, etc.).", "Je travaille dans une bibliothèque. Vous voulez vous y inscrire avec votre famille. Posez-moi des questions (carte, emprunts, activités, horaires, etc.).", "Je suis votre collègue. Je joue dans une équipe de hockey amateur. Vous êtes curieux ou curieuse. Posez-moi des questions (entraînements, équipement, niveau, matchs, etc.).", "Je suis propriétaire d'un chalet au bord d'un lac. Vous voulez le louer. Posez-moi des questions (prix, équipement, activités, accès, etc.)."],
    ["Selon vous, faut-il toujours suivre les conseils de ses parents ?", "Est-il préférable d'être locataire ou propriétaire ? Donnez votre avis.", "Les cadeaux sont-ils indispensables pendant les fêtes ?", "Les entreprises devraient-elles choisir leurs employés sans voir leur nom ?"]),
  tp: noi(["Je suis votre voisin(e). Je participe à un jardin partagé. Vous voulez le rejoindre. Posez-moi des questions (parcelle, prix, règles, récolte, etc.).", "Je travaille dans une salle de sport. Vous voulez prendre un abonnement. Posez-moi des questions (horaires, cours, matériel, tarifs, etc.).", "Je suis votre ami(e). J'ai passé six mois à l'étranger pour mes études. Vous voulez partir. Posez-moi des questions (démarches, logement, cours, budget, etc.).", "Je suis photographe. Vous avez besoin de quelqu'un pour un mariage. Posez-moi des questions (prix, durée, style, délais, etc.)."],
    ["Selon vous, peut-on tout pardonner ?", "Les réseaux sociaux nous rendent-ils plus seuls ? Donnez votre avis.", "Est-il important de se marier aujourd'hui ?", "Faut-il apprendre à nager à tous les enfants à l'école ?"]),
};
