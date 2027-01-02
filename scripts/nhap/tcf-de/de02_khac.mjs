/* TCF · Đề 2: Cấu trúc ngôn ngữ (chỉ TCF Pháp, 18 câu), Viết và Nói cho hai loại đề. FRACILE soạn 02/01/2027. */
import { datHat, ms } from "../lo44_tcf_chung.mjs";
datHat(20270114);
export const MS = [
  ms("Mes parents ____ une petite maison près de la mer.", "ont", ["sont", "a", "avez"], "« Avoir » à la 3e personne du pluriel : ils ont."),
  ms("Je voudrais ____ eau, s'il vous plaît.", "de l'", ["du", "des", "de la"], "Article partitif devant un nom qui commence par une voyelle : « de l' »."),
  ms("Cet été, nous allons ____ Portugal.", "au", ["en", "à", "du"], "« Portugal » est un pays masculin : « au Portugal »."),
  ms("Ton frère ? Je ____ téléphone tous les dimanches.", "lui", ["le", "l'", "leur"], "« Téléphoner à quelqu'un » : complément indirect singulier, « lui »."),
  ms("Ce gâteau est ____ que celui de la semaine dernière.", "meilleur", ["mieux", "plus bon", "le meilleur"], "Le comparatif de « bon » est « meilleur »."),
  ms("Nous ____ à table quand le téléphone a sonné.", "étions", ["avons été", "serons", "sommes"], "L'imparfait décrit la situation en cours au moment où l'action se produit."),
  ms("Des amis ? Oui, j'____ ai beaucoup ici.", "en", ["y", "les", "leur"], "« En » remplace « des amis » avec une expression de quantité."),
  ms("Voici la ville ____ je suis né.", "où", ["que", "dont", "qui"], "Le pronom relatif de lieu est « où »."),
  ms("Dès que tu ____ la réponse, appelle-moi.", "auras", ["avais", "aies", "aurais"], "« Dès que » est suivi ici du futur, car l'action est à venir."),
  ms("Elle travaille ici ____ 2019.", "depuis", ["pendant", "il y a", "pour"], "L'action continue dans le présent : « depuis » + date."),
  ms("Je ne crois pas qu'il ____ la vérité.", "dise", ["dit", "dira", "disait"], "« Je ne crois pas que » est suivi du subjonctif."),
  ms("Si tu m'avais prévenu, je ____ te chercher à la gare.", "serais venu", ["viendrais", "étais venu", "serai venu"], "Si + plus-que-parfait, conditionnel passé."),
  ms("La réunion a été reportée ____ une panne d'électricité.", "à cause d'", ["grâce à", "parce qu'", "afin d'"], "« À cause de » introduit une cause négative devant un nom."),
  ms("C'est une décision ____ nous n'avions pas pensé.", "à laquelle", ["que", "dont", "laquelle"], "« Penser à » : « à laquelle », féminin singulier."),
  ms("Il a appris l'espagnol tout en ____ à plein temps.", "travaillant", ["travaillé", "travailler", "travaillait"], "« Tout en » est suivi du participe présent : c'est le gérondif."),
  ms("____ compétent qu'il soit, il ne peut pas tout faire seul.", "Si", ["Bien", "Quel", "Quoique"], "« Si + adjectif + que + subjonctif » exprime la concession."),
  ms("Elle aurait préféré que nous ____ plus tôt.", "partions", ["partons", "partirions", "partirons"], "« Préférer que » demande le subjonctif."),
  ms("Le directeur refuse de signer à moins que les délais ne ____ respectés.", "soient", ["sont", "seront", "seraient"], "« À moins que » est suivi du subjonctif, souvent avec un « ne » explétif."),
];
const bai3 = (hoi, a, b) => ({ type: "open", prompt: `Tâche 3 (120 mots minimum, 180 mots maximum)\n${hoi}\n\nDocument 1 : ${a}\n\nDocument 2 : ${b}\n\nVous écrivez un article pour le site d'un journal. Dans une première partie (40 à 60 mots), présentez les deux points de vue. Dans une seconde partie (80 à 120 mots), donnez votre opinion en l'illustrant d'exemples.` });
const T1 = "Tâche 1 (60 mots minimum, 120 mots maximum)\n", T2 = "Tâche 2 (120 mots minimum, 150 mots maximum)\n";
const S = (ma, chu) => ({ ma, html: `<p>${chu}</p>` });
export const PE = {
  ca: [
    { type: "open", prompt: T1 + "Vous partez en voyage pendant deux semaines. Écrivez un message à un(e) ami(e) pour lui demander de s'occuper de votre appartement. Précisez les dates, ce qu'il faut faire et comment récupérer la clé." },
    { type: "open", prompt: T2 + "Vous avez participé à une journée de bénévolat dans votre ville. Sur votre blog, racontez cette journée et dites ce qu'elle vous a apporté." },
    bai3("Faut-il interdire les téléphones portables à l'école ?", "Dans les établissements où le téléphone est interdit, les enseignants décrivent des élèves plus attentifs et des cours de récréation plus animées. Les jeunes recommencent à jouer et à discuter entre eux. Certains parents se disent aussi soulagés de voir diminuer les moqueries en ligne pendant la journée.", "Interdire n'apprend rien, estiment d'autres spécialistes. Le téléphone fait partie de la vie des adolescents, et c'est à l'école qu'ils devraient apprendre à s'en servir avec modération. Bien utilisé, il permet de faire des recherches ou d'enregistrer un exposé. De plus, beaucoup de familles veulent pouvoir joindre leur enfant."),
  ],
  tp: [
    { type: "open", prompt: T1 + "Vous avez trouvé un cours de cuisine près de chez vous. Écrivez un message à un(e) collègue pour lui proposer de s'y inscrire avec vous. Précisez le lieu, l'horaire, le prix et ce que l'on y apprend." },
    { type: "open", prompt: T2 + "Vous avez passé un week-end sans téléphone ni Internet. Dans un courriel à un(e) ami(e), racontez cette expérience et dites ce que vous avez ressenti." },
    bai3("Faut-il fermer les centres-villes aux voitures ?", "Dans les villes qui ont réservé leur centre aux piétons, l'air est plus pur et le bruit a nettement diminué. Les familles se promènent sans crainte et les terrasses se sont agrandies. Après quelques mois d'inquiétude, de nombreux commerçants reconnaissent que les passants s'arrêtent plus volontiers devant leurs vitrines.", "Tout le monde ne peut pas se déplacer à pied ou à vélo. Les personnes âgées, les artisans et les habitants des villages voisins, mal desservis par les bus, se sentent exclus du centre. Certains magasins ont perdu leurs clients, partis vers les zones commerciales où le stationnement est facile et gratuit."),
  ],
};
export const PO = {
  ca: [[
    S("1", "Je suis votre collègue. Je reviens d'une fin de semaine dans un chalet au bord d'un lac. Vous voulez y aller avec votre famille. Posez-moi des questions (lieu, prix, activités, transport, etc.)."),
    S("2", "Je travaille dans un centre sportif. Vous voulez vous inscrire. Posez-moi des questions (abonnements, horaires, cours, équipements, etc.)."),
    S("3", "Je suis votre voisin(e). Je fais partie d'un groupe d'achat de légumes directement auprès d'un fermier. Vous êtes intéressé(e). Posez-moi des questions (fonctionnement, prix, livraison, choix, etc.)."),
    S("4", "Je travaille dans une agence d'aide aux nouveaux arrivants. Vous venez de vous installer dans la ville. Posez-moi des questions (logement, école, santé, cours de français, etc.).")],
  [ S("A", "Selon vous, peut-on être heureux sans gagner beaucoup d'argent ?"),
    S("B", "Faut-il obliger les jeunes à faire du bénévolat ? Donnez votre avis."),
    S("C", "Le télétravail est-il une bonne chose pour les salariés ?"),
    S("D", "Est-il important de conserver les traditions de son pays quand on vit à l'étranger ?")]],
  tp: [[
    S("1", "Je suis votre ami(e). Je viens de passer une année d'études dans une autre ville de France. Vous voulez faire la même chose. Posez-moi des questions (logement, cours, budget, vie étudiante, etc.)."),
    S("2", "Je travaille dans une bibliothèque. Vous voulez vous inscrire. Posez-moi des questions (carte, durée des prêts, horaires, animations, etc.)."),
    S("3", "Je suis votre voisin(e). J'organise une fête de quartier. Vous voulez y participer. Posez-moi des questions (date, lieu, organisation, repas, etc.)."),
    S("4", "Je suis guide touristique. Vous voulez visiter la région avec des amis. Posez-moi des questions (circuits, durée, tarifs, langues, etc.).")],
  [ S("A", "Selon vous, les voyages sont-ils la meilleure façon d'apprendre ?"),
    S("B", "Faut-il supprimer les notes à l'école ? Donnez votre avis."),
    S("C", "Les livres numériques vont-ils remplacer les livres en papier ?"),
    S("D", "Peut-on vivre sans réseaux sociaux aujourd'hui ?")]],
};
