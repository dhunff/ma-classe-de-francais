/* TCF · Đề 9: Cấu trúc ngôn ngữ (chỉ TCF Pháp), Viết và Nói. FRACILE soạn 02/01/2027. */
import { datHat, ms } from "../lo44_tcf_chung.mjs";
import { viet, noi } from "./khuon.mjs";
datHat(20365228);
export const MS = [
  ms("Tu ____ venir avec nous au cinéma ?", "veux", ["veut", "voulez", "veulent"], "« Vouloir » avec « tu » : tu veux."),
  ms("J'ai mal ____ dents.", "aux", ["à les", "des", "au"], "« À + les » donne « aux »."),
  ms("Il y a un arbre ____ la maison et le garage.", "entre", ["parmi", "devant", "sur"], "« Entre » situe un objet au milieu de deux autres."),
  ms("Ma sœur est plus âgée ____ moi.", "que", ["de", "comme", "à"], "Comparaison : « plus... que »."),
  ms("Nous ____ souvent au restaurant.", "ne mangeons pas", ["mangeons ne pas", "ne pas mangeons", "mangeons pas ne"], "La négation entoure le verbe : « ne... pas »."),
  ms("Elle s'est ____ à sept heures.", "levée", ["levé", "lever", "levés"], "Accord du participe avec le sujet féminin."),
  ms("J'ai deux pulls : ____ est en laine, l'autre est en coton.", "l'un", ["un", "celui", "lequel"], "« L'un... l'autre » distingue deux objets."),
  ms("Quand il ____ beau, nous irons à la plage.", "fera", ["fait", "ferait", "faisait"], "« Quand » + futur pour un fait à venir."),
  ms("Je pense souvent à mes amis ; je pense à ____ tous les jours.", "eux", ["leur", "ils", "les"], "Après une préposition : pronom tonique « eux »."),
  ms("C'est la raison ____ il a démissionné.", "pour laquelle", ["pour lequel", "laquelle", "pour qui"], "« Raison » est féminin : « pour laquelle »."),
  ms("Il travaille beaucoup ____ réussir son examen.", "pour", ["pour que", "parce que", "à"], "« Pour » + infinitif exprime le but."),
  ms("Je ne crois pas qu'il ____ raison.", "ait", ["a", "aura", "avait"], "« Ne pas croire que » est suivi du subjonctif."),
  ms("Le directeur nous a demandé ____ en silence.", "de travailler", ["à travailler", "travailler", "que travailler"], "« Demander à quelqu'un de » + infinitif."),
  ms("Cette ville a ____ changé que je ne la reconnais plus.", "tellement", ["très", "beaucoup", "trop"], "« Tellement... que » exprime la conséquence."),
  ms("Le voleur ____ par la police hier soir.", "a été arrêté", ["a arrêté", "est arrêtant", "arrêtait"], "Voix passive au passé composé."),
  ms("Il a plu toute la nuit ; ____ , le match aura lieu.", "néanmoins", ["par conséquent", "en effet", "ainsi"], "« Néanmoins » marque l'opposition."),
  ms("Il faut que tu ____ avant qu'il ne soit trop tard.", "agisses", ["agis", "agiras", "agirais"], "« Il faut que » est suivi du subjonctif."),
  ms("____ nous ayons peu de temps, nous visiterons le château.", "Quoique", ["Même si", "Comme", "Puisque"], "« Quoique » + subjonctif exprime la concession."),
];
export const PE = {
  ca: viet("Vous cherchez un logement dans une nouvelle ville. Écrivez un message à un(e) ami(e) qui y habite. Dites quel logement vous voulez, quel est votre budget et quand vous arrivez, et demandez de l'aide.",
    "Vous avez essayé un métier pendant une journée ou participé à un atelier. Sur votre blog, racontez ce que vous avez fait et ce que vous avez appris.",
    ["Faut-il rendre les musées gratuits pour tous ?", "La culture ne devrait pas dépendre du portefeuille. Lorsque l'entrée est libre, on vient en voisin, pour une demi-heure, avec ses enfants, sans craindre de perdre son argent si l'on s'ennuie. Les villes qui ont supprimé le billet ont vu le nombre de visites augmenter fortement.", "Un musée coûte cher : il faut entretenir les bâtiments, restaurer les œuvres, payer les gardiens. Si le visiteur ne paie pas, c'est le contribuable qui paie, même s'il ne vient jamais. Des études montrent d'ailleurs que la gratuité attire surtout ceux qui fréquentaient déjà ces lieux."]),
  tp: viet("Vous avez trouvé un chat dans votre rue. Écrivez une annonce pour retrouver son propriétaire. Décrivez l'animal, dites où et quand vous l'avez trouvé et comment vous contacter.",
    "Vous avez changé d'avis sur une personne ou sur un lieu que vous n'aimiez pas. Dans un courriel à un(e) ami(e), racontez ce qui s'est passé.",
    ["Peut-on se passer de l'argent liquide ?", "Payer avec une carte ou un téléphone est rapide et pratique. On ne cherche plus de monnaie, les commerçants craignent moins les vols et chacun peut suivre ses dépenses. Dans certains pays du nord de l'Europe, on ne voit presque plus de billets.", "L'argent liquide reste utile à beaucoup de monde : aux personnes âgées, aux enfants qui reçoivent leurs premières pièces, à ceux qui n'ont pas de compte. En cas de panne d'électricité ou de réseau, c'est même la seule solution. Et tout le monde n'a pas envie que chacun de ses achats soit enregistré."]),
};
export const PO = {
  ca: noi(["Je suis votre ami(e). J'ai fait un long voyage en train à travers le pays. Vous voulez faire la même chose. Posez-moi des questions (prix, durée, confort, paysages, etc.).", "Je travaille dans une agence d'emploi. Vous cherchez un travail. Posez-moi des questions (offres, CV, salaire, langue, etc.).", "Je suis votre voisin(e). Je fabrique mon pain moi-même. Vous aimeriez apprendre. Posez-moi des questions (ingrédients, temps, matériel, conseils, etc.).", "Je suis responsable d'un camp de vacances pour enfants. Vous voulez y inscrire votre enfant. Posez-moi des questions (âge, activités, sécurité, prix, etc.)."],
    ["Selon vous, faut-il travailler pendant ses études ?", "Le sport de haut niveau est-il un bon modèle pour les jeunes ? Donnez votre avis.", "Est-il important de conserver sa culture d'origine quand on vit à l'étranger ?", "Devrait-on voter dès seize ans ?"]),
  tp: noi(["Je suis votre ami(e). Je viens d'acheter un appartement ancien. Vous voulez acheter aussi. Posez-moi des questions (recherche, travaux, prix, quartier, etc.).", "Je travaille dans une école de langues. Vous voulez suivre des cours du soir. Posez-moi des questions (niveaux, horaires, prix, diplômes, etc.).", "Je suis votre collègue. Je suis bénévole dans une association. Vous voulez vous engager. Posez-moi des questions (missions, temps, formation, équipe, etc.).", "Je suis responsable d'un marché de Noël. Vous voulez y vendre vos créations. Posez-moi des questions (dates, place, prix, règles, etc.)."],
    ["Selon vous, l'école prépare-t-elle bien à la vie ?", "Faut-il interdire les voitures les plus anciennes ? Donnez votre avis.", "Peut-on être ami avec une personne beaucoup plus âgée ?", "Le travail donne-t-il un sens à la vie ?"]),
};
