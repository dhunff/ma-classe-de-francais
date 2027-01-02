/* TCF · Đề 5: Cấu trúc ngôn ngữ (chỉ TCF Pháp), Viết và Nói. FRACILE soạn 02/01/2027. */
import { datHat, ms } from "../lo44_tcf_chung.mjs";
import { viet, noi } from "./khuon.mjs";
datHat(20365228);
export const MS = [
  ms("Les enfants ____ le bus à huit heures.", "prennent", ["prend", "prenons", "prenez"], "« Prendre » à la 3e personne du pluriel : ils prennent."),
  ms("Ma voisine est très ____ .", "gentille", ["gentil", "gentils", "gentilles"], "L'adjectif s'accorde au féminin singulier."),
  ms("Le chat dort ____ la table, entre les pieds des chaises.", "sous", ["sur", "dans", "chez"], "Entre les pieds des chaises : le chat est donc « sous » la table."),
  ms("Je viens ____ finir mon travail.", "de", ["à", "pour", "en"], "Passé récent : « venir de » + infinitif."),
  ms("Léa et moi, nous ____ rencontrés à l'université.", "nous sommes", ["nous avons", "avons", "se sommes"], "Verbe pronominal au passé composé : auxiliaire « être »."),
  ms("Ces fleurs, je ____ offre à ma mère.", "les", ["lui", "leur", "la"], "« Ces fleurs » : complément direct pluriel."),
  ms("Il fait froid, mets ____ bonnet.", "ton", ["ta", "tes", "toi"], "« Bonnet » est masculin singulier : « ton »."),
  ms("Parle plus ____ , le bébé dort.", "doucement", ["douce", "doux", "douceur"], "Un adverbe modifie le verbe « parler »."),
  ms("Il habite Paris, ____ il déteste les grandes villes.", "pourtant", ["donc", "parce qu'", "ainsi"], "« Pourtant » marque l'opposition."),
  ms("Si tu ____ le temps, passe me voir.", "as", ["auras", "aurais", "aies"], "Après « si » exprimant une condition réelle : présent."),
  ms("Voilà l'ami avec ____ je suis parti en Grèce.", "qui", ["que", "lequel qui", "dont"], "Préposition + « qui » pour une personne."),
  ms("Il est important que nous ____ à l'heure.", "soyons", ["sommes", "serons", "serions"], "« Il est important que » est suivi du subjonctif."),
  ms("Le tableau ____ par un collectionneur l'an dernier.", "a été acheté", ["a acheté", "est acheté", "achetait"], "Voix passive, au passé composé."),
  ms("Elle chante ____ sa sœur joue du piano.", "pendant que", ["pendant", "depuis", "jusqu'à"], "« Pendant que » + phrase exprime la simultanéité."),
  ms("J'aurais dû ____ plus tôt.", "partir", ["parti", "partais", "partant"], "« Devoir » est suivi de l'infinitif."),
  ms("Il ne reste ____ lait.", "plus de", ["plus du", "pas du", "plus le"], "Négation + « de » devant un nom non compté."),
  ms("En cas ____ retard, prévenez l'accueil.", "de", ["du", "où", "que"], "« En cas de » + nom."),
  ms("Cette histoire, il l'a racontée de manière à ce que tout le monde la ____ .", "comprenne", ["comprend", "comprendra", "comprendrait"], "« De manière à ce que » est suivi du subjonctif."),
];
export const PE = {
  ca: viet("Vous cherchez quelqu'un pour pratiquer le français avec vous. Écrivez une annonce pour le site de votre bibliothèque. Présentez-vous, dites vos disponibilités, le lieu de rencontre et ce que vous proposez en échange.",
    "Vous venez de terminer votre première semaine dans un nouvel emploi. Dans un courriel à vos amis, racontez cette semaine et donnez vos impressions.",
    ["Les écrans sont-ils mauvais pour la vie de famille ?", "À table ou dans le salon, chacun regarde désormais son propre écran. Les parents répondent à leurs messages, les enfants suivent une vidéo, et l'on ne se parle plus. Des psychologues constatent que les conversations familiales sont devenues plus courtes et que les disputes liées au téléphone se multiplient.", "Les écrans rapprochent aussi les familles. Grâce aux appels vidéo, des grands-parents voient grandir leurs petits-enfants à l'autre bout du monde. On regarde un film ensemble, on joue, on partage des photos. Tout dépend, selon certains éducateurs, de l'usage que l'on en fait et des règles que l'on se fixe."]),
  tp: viet("Vous avez emprunté la voiture d'un(e) ami(e) et vous avez eu un petit problème. Écrivez-lui un message. Racontez ce qui s'est passé, excusez-vous et proposez une solution.",
    "Vous avez découvert un restaurant étonnant. Sur un site d'avis, racontez votre soirée et dites pourquoi vous conseillez ou non cet endroit.",
    ["Le tourisme est-il une chance pour les petites villes ?", "Les visiteurs font vivre les hôtels, les restaurants et les artisans. Grâce à eux, de petites villes ont pu restaurer leurs monuments, créer un festival ou garder une gare ouverte. De jeunes habitants, qui seraient partis, ont trouvé un emploi sur place.", "Lorsque les touristes sont trop nombreux, les loyers augmentent et les habitants ne peuvent plus se loger. Les boutiques de souvenirs remplacent les commerces utiles. En hiver, les rues se vident et beaucoup d'emplois disparaissent. Une ville, rappellent certains élus, doit d'abord être agréable pour ceux qui y vivent toute l'année."]),
};
export const PO = {
  ca: noi(["Je suis votre ami(e). Je travaille à la maison depuis un an. Vous aimeriez faire pareil. Posez-moi des questions (organisation, matériel, horaires, difficultés, etc.).", "Je travaille dans une banque. Vous venez d'arriver et vous voulez ouvrir un compte. Posez-moi des questions (documents, frais, carte, délais, etc.).", "Je suis votre voisin(e). Je donne des cours de piano. Vous voulez commencer. Posez-moi des questions (prix, durée, instrument, niveau, etc.).", "Je suis guide dans un parc national. Vous voulez y camper. Posez-moi des questions (réservation, sentiers, animaux, matériel, etc.)."],
    ["Selon vous, l'amitié est-elle plus importante que la famille ?", "Faut-il payer les étudiants qui ont de bons résultats ? Donnez votre avis.", "Les animaux ont-ils leur place dans les zoos ?", "Est-il préférable de travailler pour une petite ou une grande entreprise ?"]),
  tp: noi(["Je suis votre collègue. Je fais partie d'un club de randonnée. Vous voulez vous inscrire. Posez-moi des questions (sorties, niveau, équipement, prix, etc.).", "Je travaille à l'office de tourisme. Vous passez deux jours dans la ville. Posez-moi des questions (visites, transports, restaurants, événements, etc.).", "Je suis votre ami(e). J'ai acheté des meubles d'occasion. Vous voulez faire la même chose. Posez-moi des questions (lieux, prix, qualité, transport, etc.).", "Je travaille dans une crèche. Vous cherchez une place pour votre bébé. Posez-moi des questions (horaires, inscription, repas, tarifs, etc.)."],
    ["Selon vous, faut-il interdire la cigarette dans tous les lieux publics ?", "Les hommes et les femmes partagent-ils aujourd'hui les tâches ménagères ?", "L'apprentissage de la musique devrait-il être obligatoire à l'école ?", "Peut-on être ami avec ses collègues ?"]),
};
