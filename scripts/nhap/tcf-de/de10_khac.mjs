/* TCF · Đề 10: Cấu trúc ngôn ngữ (chỉ TCF Pháp), Viết và Nói. FRACILE soạn 02/01/2027. */
import { datHat, ms } from "../lo44_tcf_chung.mjs";
import { viet, noi } from "./khuon.mjs";
datHat(20365228);
export const MS = [
  ms("Je ____ mes devoirs après le dîner.", "finis", ["finit", "finissons", "finir"], "« Finir » avec « je » : je finis."),
  ms("____ sont tes chaussures ? Dans l'entrée.", "Où", ["Quand", "Qui", "Combien"], "« Où » demande un lieu."),
  ms("Elle boit ____ eau pendant le repas.", "de l'", ["du", "des", "de la"], "Article partitif devant une voyelle : « de l'eau »."),
  ms("Cet été, nous irons ____ États-Unis.", "aux", ["en", "au", "à"], "Nom de pays pluriel : « aux États-Unis »."),
  ms("Le film était ____ : j'ai dormi !", "ennuyeux", ["passionnant", "ennuyeuse", "drôlement"], "Adjectif masculin dont le sens explique « j'ai dormi »."),
  ms("Tu connais Marc ? Je ____ vois tous les jours.", "le", ["lui", "la", "leur"], "« Voir quelqu'un » : complément direct masculin « le »."),
  ms("Ils ____ en France il y a dix ans.", "sont arrivés", ["arrivent", "ont arrivé", "arriveront"], "« Il y a dix ans » : passé composé avec « être »."),
  ms("De tous mes élèves, Nina est ____ sérieuse.", "la plus", ["plus", "le plus", "très plus"], "Superlatif féminin : « la plus sérieuse »."),
  ms("J'ai acheté ____ pommes au marché.", "quelques", ["quelque", "chaque", "aucune"], "« Quelques » + nom pluriel : un petit nombre."),
  ms("Si tu venais demain, nous ____ ensemble.", "travaillerions", ["travaillerons", "travaillions", "travaillons"], "« Si » + imparfait, puis conditionnel présent."),
  ms("Les amis chez ____ nous dormons habitent à Nantes.", "qui", ["que", "lesquels qui", "dont"], "Préposition « chez » + « qui » pour des personnes."),
  ms("Il est dommage que vous ne ____ pas rester.", "puissiez", ["pouvez", "pourrez", "pourriez"], "« Il est dommage que » est suivi du subjonctif."),
  ms("J'ai rencontré Julie en ____ du bureau.", "sortant", ["sortir", "sorti", "sortais"], "Gérondif : « en » + participe présent."),
  ms("Il fait de plus en plus chaud, ____ les glaciers fondent.", "si bien que", ["bien que", "pour que", "à moins que"], "« Si bien que » exprime la conséquence."),
  ms("Cette décision ____ demain par le directeur.", "sera annoncée", ["annoncera", "a été annoncée", "sera annoncé"], "Voix passive au futur, accordée avec « décision »."),
  ms("Je me souviens ____ cette journée.", "de", ["à", "sur", "que"], "« Se souvenir de »."),
  ms("Elle aurait préféré ____ plus tôt.", "être prévenue", ["prévenue", "qu'on la prévient", "avoir prévenue"], "Après « préférer », infinitif passif : elle voulait qu'on la prévienne."),
  ms("Je viendrai, ____ il y ait une grève des trains.", "à moins qu'", ["parce qu'", "dès qu'", "puisqu'"], "« À moins que » exprime une restriction et demande le subjonctif."),
];
export const PE = {
  ca: viet("Vous avez passé un week-end chez des amis. Écrivez-leur un message pour les remercier. Dites ce que vous avez aimé et invitez-les à votre tour (date, activités).",
    "Votre ville a transformé une rue en espace sans voitures. Sur le site de votre quartier, racontez ce qui a changé et donnez votre opinion.",
    ["Faut-il encourager les jeunes à prendre une année de pause après l'école ?", "Voyager, travailler, aider une association : une année hors des salles de classe permet de mieux se connaître avant de choisir un métier. Selon plusieurs universités, les étudiants qui ont fait cette pause sont plus motivés à leur retour et changent moins souvent d'orientation.", "Une année sans études peut coûter cher et tout le monde n'a pas une famille capable de payer un voyage. Certains jeunes perdent le rythme et ne reprennent jamais leurs études. Des conseillers d'orientation pensent qu'il vaut mieux commencer une formation, quitte à en changer ensuite."]),
  tp: viet("Vous voulez organiser une fête surprise pour un(e) collègue. Écrivez à vos autres collègues. Donnez le jour, le lieu et l'heure, et dites à chacun ce qu'il peut apporter.",
    "Vous avez visité l'école ou le quartier de votre enfance après de nombreuses années. Sur votre blog, racontez cette visite et vos sentiments.",
    ["Les animaux ont-ils leur place en ville ?", "Un chien ou un chat rend la vie plus douce, surtout aux personnes seules. Grâce à lui, on sort, on marche, on parle à d'autres promeneurs. Des médecins observent même que les propriétaires d'animaux sont souvent moins stressés que les autres.", "Un animal a besoin d'espace, de temps et de calme. En ville, beaucoup passent la journée enfermés dans un petit appartement. Les voisins se plaignent du bruit et la propreté des trottoirs coûte cher aux communes. Aimer les animaux, disent certains vétérinaires, c'est parfois renoncer à en avoir un."]),
};
export const PO = {
  ca: noi(["Je suis votre ami(e). J'ai participé à un échange de maisons pour les vacances. Vous voulez essayer. Posez-moi des questions (site, confiance, règles, avantages, etc.).", "Je travaille dans une école primaire. Vous venez d'arriver et vous voulez y inscrire votre enfant. Posez-moi des questions (documents, horaires, transport, aide en français, etc.).", "Je suis votre collègue. Je suis végétarien(ne) depuis dix ans. Vous voulez manger moins de viande. Posez-moi des questions (repas, santé, budget, recettes, etc.).", "Je suis responsable d'un festival de musique. Vous voulez y travailler comme bénévole. Posez-moi des questions (tâches, horaires, logement, avantages, etc.)."],
    ["Selon vous, peut-on se passer d'Internet pour s'informer ?", "Faut-il interdire les téléphones dans les salles de spectacle ? Donnez votre avis.", "Un bon chef doit-il être l'ami de ses employés ?", "Les villages ont-ils encore un avenir ?"]),
  tp: noi(["Je suis votre ami(e). Je suis parti(e) en vacances à vélo. Vous aimeriez faire la même chose. Posez-moi des questions (itinéraire, bagages, hébergement, difficultés, etc.).", "Je travaille dans un magasin de téléphones. Vous voulez changer d'appareil. Posez-moi des questions (modèles, prix, garantie, reprise, etc.).", "Je suis votre voisin(e). Je fais garder mes enfants par une étudiante. Vous cherchez quelqu'un. Posez-moi des questions (tarif, horaires, expérience, confiance, etc.).", "Je suis responsable d'un centre de vacances à la montagne. Vous voulez réserver. Posez-moi des questions (chambres, activités, repas, prix, etc.)."],
    ["Selon vous, faut-il avoir peur de l'intelligence artificielle ?", "Les repas en famille sont-ils importants ? Donnez votre avis.", "Doit-on aider son pays avant d'aider les autres ?", "Est-il utile d'apprendre l'histoire ?"]),
};
