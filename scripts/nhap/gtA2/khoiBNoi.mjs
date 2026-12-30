/* Khối B của Giáo trình A2, kỹ năng Nói (30/12/2026, docs/dan-y-khoi-B-A2.md): P3 (TP, JR) cùng bàn một kế hoạch,
 * P4 đọc theo mẫu tám câu, và hai đề đo ba phần. P3 gắn A2-PO-3; P4 KHÔNG gắn vì cây A2 chưa có kỹ năng phát âm.
 * P4 dùng lại mp3 có sẵn của kho cau_luyen (Nghe & Nói), chữ phải đúng nguyên văn câu đã thu: nhan-xet-noi so từng từ
 * giữa đề và lời nói. */
import { KHO_NGHE } from "./kt1Nghe.mjs";

const TEN = { TP: "Tout public", JR: "Junior" };

const KE_HOACH = {
  TP: ["Nói phần 3: bán đồ cũ cùng hàng xóm", "<strong>Situation.</strong> Vous voulez organiser une vente d'objets d'occasion dans la cour de votre immeuble. Vous parlez avec votre voisin Bruno. Vous décidez du jour, du matériel et de la publicité. L'examinateur joue le rôle de Bruno.", [
    ["« Bonjour ! Vous vouliez me parler de quelque chose ? » Présentez votre idée.", "Bonjour Bruno ! Oui, je voudrais organiser une petite vente dans la cour, avec tous les voisins. Chacun vendra ses vieux objets. Qu'est-ce que vous en pensez ?"],
    ["« C'est une bonne idée ! Mais quel jour ? » Proposez un jour et une heure, et donnez une raison.", "Je propose le dimanche 14, de neuf heures à midi. Le dimanche matin, tout le monde est à la maison et il ne fait pas trop chaud."],
    ["« Ah, le 14, il y a un match important. Personne ne viendra ! » Réagissez et proposez autre chose.", "Ah, je ne savais pas ! Alors, on pourrait choisir le samedi 13, l'après-midi. Vous êtes libre ?"],
    ["« Oui, samedi, ça me va. Et les tables ? Je n'en ai qu'une. » Trouvez une solution et demandez de l'aide.", "Moi, j'en ai deux, et l'école nous en prêtera peut-être. Est-ce que vous pouvez m'aider à les porter samedi matin ?"],
    ["« Bien sûr. Et comment est-ce que les gens vont savoir ? » Répondez, rappelez ce que vous avez décidé et terminez la conversation.", "Je ferai une affiche pour l'entrée et vous, vous pouvez envoyer un message aux voisins. Donc, c'est samedi 13, à quatorze heures, dans la cour. Merci, Bruno, et bonne soirée !"],
  ]],
  JR: ["Nói phần 3: gian hàng cho hội trường", "<strong>Situation.</strong> Ta classe prépare un stand pour la fête du collège. Tu parles avec ta camarade Romane. Vous décidez de l'activité, du matériel et du travail de chacun. L'examinateur joue le rôle de Romane.", [
    ["« Bon, on a dix minutes pour choisir ! Tu as une idée pour notre stand ? » Propose une activité et explique-la.", "Oui ! On pourrait faire un jeu de questions sur les animaux. Si on répond bien, on gagne un bonbon. Qu'est-ce que tu en penses ?"],
    ["« Un jeu de questions ? C'est un peu ennuyeux, non ? » Réagis et change ton idée.", "Tu trouves ? Alors, on peut cacher les questions dans des ballons. Il faut casser un ballon pour lire la question !"],
    ["« Ah oui, c'est drôle ! Mais les ballons, ça coûte combien ? » Réponds et propose une solution pour l'argent.", "Un paquet de cinquante coûte environ quatre euros. On peut demander vingt centimes à chaque élève de la classe."],
    ["« D'accord. Mais moi, samedi matin, j'ai mon cours de danse jusqu'à dix heures... » Trouve une solution.", "Ce n'est pas grave. La fête commence à onze heures. J'installerai le stand avec Hugo et tu arriveras après ton cours."],
    ["« Super ! Alors, qui fait quoi ? » Rappelle ce que vous avez décidé et termine la conversation.", "Toi, tu écris vingt questions. Moi, j'achète les ballons et les bonbons mercredi. Et samedi, on se retrouve au stand à dix heures et demie. À demain !"],
  ]],
};

/* [mã trong cau_luyen, câu nguyên văn] */
const DOC = [
  ["ct-a2-25", "Mon grand-père racontait souvent des histoires."],
  ["pa-a2-11", "J'ai rencontré un ancien ami au marché."],
  ["ct-a2-40", "Quand il était jeune, il jouait du piano."],
  ["ct-a2-50", "Ils ont fêté leur mariage dans un château."],
  ["dt-a2-42", "Il pleuvait quand nous sommes sortis."],
  ["pa-a2-05", "Ils ont eu un accident hier soir."],
  ["pa-a2-19", "Cette boulangerie vend du pain bio."],
  ["pa-a2-18", "Le pont a été construit au siècle dernier."],
];

const DO = {
  TP: [
    ["Partie 1. Présentez-vous : votre nom, votre âge, votre ville, votre famille, votre travail ou vos études, vos loisirs.", "Bonjour ! Je m'appelle Đặng Hoài Nam, j'ai quarante-deux ans et j'habite à Thái Nguyên avec ma femme et mon fils. Je suis chauffeur de car depuis quinze ans. J'aime conduire et parler avec les voyageurs. Pendant mon temps libre, je pêche ou je répare de vieilles radios."],
    ["Partie 1. Pourquoi apprenez-vous le français ?", "Je l'apprends parce que beaucoup de touristes français montent dans mon car. Avant, je leur parlais avec les mains ! Maintenant, je peux répondre à leurs questions."],
    ["Partie 1. Qu'est-ce que vous faites le soir, après le travail ?", "D'habitude, je dîne avec ma famille, puis je fais la vaisselle avec mon fils. Hier soir, nous avons joué aux cartes et il a gagné, comme toujours."],
    ["Partie 2. Parlez d'une habitude que vous avez changée. Comment était votre vie avant ? Pourquoi avez-vous changé ? Comment ça se passe maintenant ?", "Je vais vous parler du café. Avant, j'en buvais six par jour ! J'en prenais un au réveil, un dans le car, et les autres à la gare. Je dormais très mal et j'étais toujours nerveux. Un jour, mon médecin m'a dit d'arrêter. Au début, c'était difficile : j'avais mal à la tête et j'étais de mauvaise humeur. Ma femme m'a aidé. Elle a caché la cafetière et elle a acheté du thé. Après trois semaines, je me sentais déjà mieux. Maintenant, je ne bois qu'un café le matin et je dors huit heures. Je suis content d'avoir changé, et mes collègues aussi, parce que je suis plus calme. Voilà, j'ai terminé."],
    ["Partie 2. Parlez d'un cadeau que vous avez offert ou reçu. C'était pour quelle occasion ? Comment était-il ? Pourquoi ne l'avez-vous pas oublié ?", "Je vais vous parler d'un cadeau que j'ai reçu pour mes trente ans. Mes amis m'ont donné une petite boîte. Dedans, il y avait seulement une clé. Je ne comprenais rien et tout le monde riait. Ensuite, ils m'ont emmené dans le garage de mon frère. Il y avait un vieux vélo rouge, le même que celui de mon enfance ! Ils l'ont trouvé au marché et ils l'ont réparé en un mois. J'étais tellement ému que je n'ai rien dit. Je ne l'ai pas oublié parce que ce n'était pas un cadeau cher, mais c'était une idée géniale. Aujourd'hui, je prends encore ce vélo le dimanche. Voilà, j'ai terminé."],
    ["Partie 2. Parlez de votre jour préféré de la semaine. Que faites-vous ce jour-là ? Avec qui ? Qu'est-ce que vous avez fait la semaine dernière ?", "Je vais vous parler du jeudi. C'est mon jour préféré parce que je ne travaille pas l'après-midi. D'abord, je déjeune avec ma mère. Elle prépare toujours trop de choses, et je repars avec un sac plein. Ensuite, je vais à la piscine. J'y retrouve deux amis et nous nageons pendant une heure. Le soir, je vais chercher mon fils à son cours de musique et nous mangeons une glace. Jeudi dernier, il pleuvait beaucoup, alors nous sommes restés à la maison. Mon fils a joué du violon pour nous. C'était un peu faux, mais très joli ! J'aime le jeudi, parce que j'ai enfin du temps pour ma famille. Voilà, j'ai terminé."],
    ["Partie 3. Vous et votre amie Claire voulez commencer un cours ensemble (danse, cuisine, dessin...). L'examinateur joue Claire et dit : « Alors, on s'inscrit à quel cours ? » Proposez un cours et dites pourquoi.", "On pourrait faire un cours de dessin ! C'est calme et, avec le travail, on a besoin de repos. Qu'est-ce que tu en penses ?"],
    ["Partie 3. « Du dessin ? Mais je dessine comme un enfant de trois ans ! » Rassurez Claire ou proposez autre chose.", "Moi aussi, ne t'inquiète pas ! C'est un cours pour les débutants. Le professeur montre tout, étape par étape."],
    ["Partie 3. « Bon, d'accord. C'est quel jour ? Moi, le lundi et le mardi, je finis tard. » Trouvez un jour qui vous convient à tous les deux.", "Il y a un cours le mercredi à dix-neuf heures et un autre le samedi matin. Je préfère le mercredi. Et toi, tu es libre ?"],
    ["Partie 3. « Le mercredi, c'est parfait ! Mais... c'est cher ? » Répondez et proposez une solution.", "C'est quatre-vingts euros pour dix cours. Le premier est gratuit. On peut l'essayer, et si ça ne nous plaît pas, on ne paie rien."],
    ["Partie 3. « Très bien ! Qu'est-ce qu'on fait maintenant ? » Rappelez ce que vous avez décidé et terminez la conversation.", "Je nous inscris ce soir pour le cours d'essai. Donc, mercredi, à dix-neuf heures moins le quart, devant l'école. Apporte un crayon ! À mercredi !"],
  ],
  JR: [
    ["Partie 1. Présente-toi : ton nom, ton âge, ta ville, ta famille, ta classe, tes loisirs.", "Bonjour ! Je m'appelle Phan Bảo Ngọc, j'ai quatorze ans et j'habite à Quy Nhơn avec ma mère et ma grand-mère. Je suis en quatrième. J'aime les sciences et les chats. Pendant mon temps libre, je fais des bracelets et je les vends à mes copines."],
    ["Partie 1. Pourquoi est-ce que tu apprends le français ?", "Je l'apprends parce que mon oncle habite à Genève. L'année prochaine, je lui rendrai visite et je voudrais parler avec mes cousins."],
    ["Partie 1. Qu'est-ce que tu fais le soir, après les cours ?", "D'habitude, je fais mes devoirs, puis j'aide ma grand-mère dans la cuisine. Hier soir, nous avons préparé des crêpes et j'en ai mangé cinq !"],
    ["Partie 2. Parle d'une chose que tu as apprise à faire (nager, cuisiner, jouer d'un instrument...). Comment as-tu appris ? Qui t'a aidé ? C'était difficile ?", "Je vais vous parler du vélo. J'ai appris à en faire à neuf ans, c'est un peu tard ! Tous mes copains savaient déjà et moi, j'avais honte. Je leur disais que je préférais marcher. Un jour, ma grand-mère a compris mon problème. Tous les matins, à six heures, elle m'emmenait sur la plage parce qu'il n'y avait personne. Au début, je tombais tout le temps, mais le sable est doux. Après une semaine, j'ai roulé toute seule pendant une minute. Ma grand-mère criait de joie et courait derrière moi ! C'était difficile, mais j'étais très fière. Maintenant, je vais au collège à vélo et je n'ai plus peur. Voilà, j'ai terminé."],
    ["Partie 2. Parle d'un cadeau que tu as offert ou reçu. C'était pour quelle occasion ? Comment était-il ? Pourquoi ne l'as-tu pas oublié ?", "Je vais vous parler d'un cadeau que j'ai offert à ma mère. C'était pour son anniversaire, l'année dernière. Je n'avais pas beaucoup d'argent, alors j'ai fabriqué un album. J'ai cherché de vieilles photos dans toute la maison. Il y en avait une où ma mère avait douze ans et portait des lunettes énormes ! Sous chaque photo, j'ai écrit une phrase drôle. Le soir, quand elle a ouvert le paquet, elle a ri, puis elle a pleuré. J'étais inquiète, mais elle m'a dit que c'était son plus beau cadeau. Je ne l'ai pas oublié parce que nous avons parlé jusqu'à minuit. L'album est toujours sur sa table. Voilà, j'ai terminé."],
    ["Partie 2. Parle de ton jour préféré de la semaine. Qu'est-ce que tu fais ce jour-là ? Avec qui ? Qu'est-ce que tu as fait la semaine dernière ?", "Je vais vous parler du samedi. C'est mon jour préféré parce que je peux dormir jusqu'à neuf heures ! D'abord, je prends mon petit déjeuner avec ma mère et nous regardons des dessins animés. Oui, ma mère aussi ! Ensuite, je retrouve mes copains au parc. Nous jouons au ballon ou nous promenons le chien de Tùng. Le soir, toute la famille mange chez ma tante. Samedi dernier, c'était différent : le chien a vu un canard et il a sauté dans le lac. Tùng est entré dans l'eau avec ses chaussures ! Nous avons beaucoup ri. J'aime le samedi parce qu'il se passe toujours quelque chose. Voilà, j'ai terminé."],
    ["Partie 3. Vous devez présenter un pays devant la classe, à deux. L'examinateur joue ton camarade Théo et dit : « Alors, on choisit quel pays ? » Propose un pays et dis pourquoi.", "On pourrait choisir le Canada ! Il y a de la neige, des ours, et on y parle français. Qu'est-ce que tu en penses ?"],
    ["Partie 3. « Le Canada ? Lina et Marc l'ont déjà pris... » Réagis et propose un autre pays.", "Oh, c'est dommage ! Alors, la Belgique ? C'est le pays du chocolat, des frites et de la BD. Tout le monde va aimer !"],
    ["Partie 3. « Oh oui, le chocolat ! Mais je suis timide, je n'aime pas parler devant la classe. » Rassure Théo et partage le travail.", "Ne t'inquiète pas ! Moi, je parlerai plus que toi. Toi, tu peux chercher les photos et présenter seulement la cuisine."],
    ["Partie 3. « D'accord. On travaille où ? Chez moi, il y a trop de bruit. » Trouve un endroit et un moment.", "On peut aller à la bibliothèque, mercredi à quatorze heures. C'est calme et il y a des ordinateurs. Tu es libre ?"],
    ["Partie 3. « Oui, c'est parfait. Alors, on fait comment ? » Rappelle ce que vous avez décidé et termine la conversation.", "Alors, on présente la Belgique. Toi, tu cherches les photos, et moi, j'écris le texte. On se retrouve mercredi, à quatorze heures, à la bibliothèque. À mercredi !"],
  ],
};

export default function khoiBNoi({ them, v }) {
  for (const [i, dt] of ["TP", "JR"].entries()) {
    const k = dt.toLowerCase(), [ten, canh, luot] = KE_HOACH[dt];
    them({ bai: "a2-kb-noi-3", dt, id: `gta2kbnoi3${k}`, ten, ghiAm: true, kyNang: "A2-PO-3", thuTu: 8 + i, van: `<p>${canh}</p>`,
      consigne: ["Lisez la situation, puis répondez à l'examinateur à voix haute. Faites deux ou trois phrases à chaque fois.", "Đọc tình huống rồi trả lời giám khảo thành tiếng. Mỗi lượt nói hai hoặc ba câu."],
      cau: () => luot.map(([h, m]) => v(h, m)) });
    them({ bai: "a2-kb-noi-do", dt, id: `gta2kbnoido${k}`, ten: `Bài đo Nói A2 (${TEN[dt]})`, ghiAm: true, bocThe: { tien: "Partie 2.", so: 1 },
      consigne: ["Partie 1 : répondez aux questions sur vous. Partie 2 : parlez seul pendant deux minutes environ. Partie 3 : jouez la scène avec l'examinateur.", "Phần 1: trả lời câu hỏi về bản thân. Phần 2: bốc một đề, nói một mình khoảng hai phút. Phần 3: đóng vai cùng giám khảo."],
      cau: () => DO[dt].map(([h, m]) => v(h, m)) });
  }
  them({ bai: "a2-kb-noi-4", id: "gta2kbnoi4", ten: "Đọc theo mẫu: đuôi động từ, nối âm, âm mũi", ghiAm: true,
    consigne: ["Écoutez chaque phrase, puis lisez-la à voix haute. Faites attention aux verbes au passé, aux liaisons et aux voyelles nasales.", "Nghe từng câu rồi đọc to. Chú ý động từ ở quá khứ, chỗ nối âm và âm mũi."],
    cau: () => DOC.map(([ma, cau]) => ({ ...v(cau), audioMau: `${KHO_NGHE}${ma}.mp3` })) });
}
