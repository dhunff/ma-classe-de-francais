/* TCF · Đề 11: Cấu trúc ngôn ngữ (chỉ TCF Pháp), Viết và Nói. FRACILE soạn 02/01/2027. */
import { datHat, ms } from "../lo44_tcf_chung.mjs";
import { viet, noi } from "./khuon.mjs";
datHat(20365228);
export const MS = [
  ms("Nous ____ très contents de te voir.", "sommes", ["avons", "êtes", "sont"], "« Être » avec « nous » : nous sommes."),
  ms("C'est ____ amie Claire.", "mon", ["ma", "mes", "moi"], "Devant une voyelle, on emploie « mon » même au féminin."),
  ms("Le musée est fermé ____ mardi : il ouvre les autres jours.", "le", ["en", "au", "dans le"], "« Le mardi » : tous les mardis."),
  ms("Tu prends ____ de sucres dans ton café ?", "combien", ["comment", "quel", "quand"], "« Combien de » demande une quantité."),
  ms("Elle n'a ____ mangé ce matin : elle n'avait pas faim.", "rien", ["personne", "quelque chose", "aucun"], "« Ne... rien » : pas une seule chose."),
  ms("Les photos que nous avons ____ sont magnifiques.", "prises", ["pris", "prise", "prendre"], "Accord avec le complément direct placé avant : « les photos »."),
  ms("Ce gâteau est ____ que celui de la boulangerie.", "meilleur", ["mieux", "plus bon", "le meilleur"], "Le comparatif de « bon » est « meilleur »."),
  ms("Ma fille a peur ____ chiens.", "des", ["les", "aux", "de"], "« Avoir peur de » + « les » donne « des »."),
  ms("Il lisait pendant que je ____ .", "dormais", ["dors", "ai dormi", "dormirai"], "Deux actions en cours dans le passé : imparfait."),
  ms("Je cherche un appartement ____ ait un balcon.", "qui", ["que", "dont", "où"], "« Qui » est sujet du verbe « ait »."),
  ms("Elle a beaucoup travaillé, ____ elle a réussi.", "c'est pourquoi", ["afin qu'", "bien qu'", "avant qu'"], "« C'est pourquoi » introduit la conséquence."),
  ms("Je voudrais que vous ____ attention.", "fassiez", ["faites", "ferez", "feriez"], "« Je voudrais que » est suivi du subjonctif."),
  ms("Vos clés ? Je vous ____ ai données hier.", "les", ["en", "leur", "y"], "« Vos clés » : complément direct pluriel « les »."),
  ms("Il est tombé malade ____ avoir mangé des huîtres.", "après", ["pour que", "pendant", "dès"], "« Après » + infinitif passé."),
  ms("S'il avait su, il ne ____ pas venu.", "serait", ["sera", "aurait", "était"], "« Si » + plus-que-parfait, puis conditionnel passé avec « être »."),
  ms("Les candidats ____ à l'examen recevront un courrier.", "admis", ["admettre", "admettant", "admit"], "Participe passé employé comme adjectif, au pluriel."),
  ms("____ de la pluie, la fête a eu lieu dehors.", "En dépit", ["Malgré", "Grâce", "Faute"], "« En dépit de » exprime l'opposition ; « malgré » s'emploie sans « de »."),
  ms("Je crains qu'il n'____ oublié notre rendez-vous.", "ait", ["a", "aura", "avait"], "« Craindre que » est suivi du subjonctif."),
];
export const PE = {
  ca: viet("Vous voulez suivre un cours dans un centre de loisirs. Écrivez un message au directeur ou à la directrice. Présentez-vous, dites quel cours vous intéresse et demandez des informations (jours, prix, niveau).",
    "Vous avez fait un voyage qui ne s'est pas passé comme prévu. Sur votre blog, racontez ce voyage et dites ce que vous en avez retenu.",
    ["Les notes sont-elles nécessaires à l'école ?", "Une note est claire : l'élève sait où il en est, les parents aussi. Elle récompense le travail et prépare aux examens, qui existeront toujours. Dans des classes où l'on a supprimé les notes, certains bons élèves disent avoir perdu l'envie de faire mieux.", "La note classe plus qu'elle n'explique. Un enfant qui reçoit souvent de mauvais résultats finit par croire qu'il est incapable d'apprendre. Des écoles utilisent des commentaires ou des couleurs pour montrer ce qui est acquis et ce qui reste à travailler. Les élèves y ont moins peur de se tromper."]),
  tp: viet("Votre ami(e) vient d'avoir un enfant. Écrivez-lui un message pour le/la féliciter. Posez deux questions et proposez votre aide (quand, comment).",
    "Vous avez regardé une émission ou un documentaire qui vous a fait réfléchir. Sur un forum, racontez ce que vous avez vu et dites pourquoi vous le conseillez.",
    ["Faut-il acheter des produits d'occasion ?", "Un vêtement, un vélo ou un téléphone d'occasion coûte souvent moitié moins cher qu'un neuf. C'est aussi un geste pour la planète : rien à fabriquer, moins de déchets. Chercher l'objet rare dans une brocante est même devenu, pour beaucoup, un vrai plaisir.", "L'occasion a ses défauts. Il n'y a pas toujours de garantie et l'appareil peut tomber en panne au bout d'un mois. Sur Internet, les photos sont parfois trompeuses. Certains achètent aussi deux fois plus parce que c'est moins cher, et remplissent leurs placards de choses dont ils n'ont pas besoin."]),
};
export const PO = {
  ca: noi(["Je suis votre ami(e). J'ai quitté la ville pour vivre à la campagne. Vous y pensez aussi. Posez-moi des questions (maison, travail, transports, voisins, etc.).", "Je travaille dans une agence de location de voitures. Vous voulez louer une voiture pour une semaine. Posez-moi des questions (prix, assurance, documents, kilomètres, etc.).", "Je suis votre voisin(e). Je répare des objets au lieu de les jeter. Vous voulez apprendre. Posez-moi des questions (outils, objets, temps, conseils, etc.).", "Je suis responsable d'une troupe de théâtre amateur. Vous voulez y entrer. Posez-moi des questions (répétitions, rôles, expérience, spectacles, etc.)."],
    ["Selon vous, faut-il avoir une passion pour être heureux ?", "Doit-on obliger les entreprises à réduire leurs emballages ? Donnez votre avis.", "Les personnes âgées devraient-elles vivre avec leurs enfants ?", "Est-ce une bonne idée de travailler avec son conjoint ?"]),
  tp: noi(["Je suis votre collègue. J'ai suivi un cours pour parler en public. Vous êtes intéressé(e). Posez-moi des questions (exercices, durée, prix, résultats, etc.).", "Je travaille dans une auberge de jeunesse. Vous voulez y passer trois nuits. Posez-moi des questions (chambres, cuisine, prix, règles, etc.).", "Je suis votre ami(e). Je me suis inscrit(e) à une course de dix kilomètres. Vous voulez la faire aussi. Posez-moi des questions (entraînement, date, inscription, équipement, etc.).", "Je suis vendeur ou vendeuse dans un magasin de plantes. Vous voulez fleurir votre appartement. Posez-moi des questions (espèces, lumière, arrosage, prix, etc.)."],
    ["Selon vous, les vacances sont-elles indispensables ?", "Faut-il supprimer les examens ? Donnez votre avis.", "La publicité influence-t-elle vraiment nos achats ?", "Peut-on être heureux en vivant seul ?"]),
};
