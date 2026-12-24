/* Đóng vai 1-1 với AI cho Giáo trình A1 (20/12, file prompt Phần 2, Mẫu 1).
 * Sách in là hoạt động hai người (thẻ vai A / B). Trên web học sinh giữ thẻ A, AI (Edge Function
 * giam-khao, kiểu nhap_vai) giữ thẻ B: thẻ B nằm ở reading_text, học sinh không thấy trên trang.
 *
 * Mỗi bài: store 'assignment', meta.assignedTo ["__giao_trinh__"] để KHÔNG hiện ở « Bài được giao »,
 * KHÔNG có meta.giaoTrinh (không tính vào tiến độ giáo trình), meta.dongVaiGT để giam-khao đếm hạn
 * mức riêng (8 phiên / 24 giờ), meta.soLuot khi tình huống cần nhiều lượt hơn mặc định A1 (4).
 * Trang giáo trình nhúng bằng khối { loai: "dongVaiAI", id, ... } (src/screens/giaoTrinh/TheDongVaiAI.jsx).
 *
 * Chạy: node scripts/nhap/gt_a1_dong_vai.mjs > supabase/migrations/297_gt_a1_dong_vai_ai.sql
 * Chạy lại không nhân đôi: id cố định, on conflict cập nhật đề (bài này không có câu hỏi, không lượt làm). */
import { toRows } from "../../src/shared/exerciseMap.js";

export const DONG_VAI = [
  // ── CĐ1 ──
  { id: "gtdv-cd1-1", ten: "Quầy lễ tân khách sạn", dt: "TP",
    consigne: "Vous êtes réceptionniste dans un hôtel. Saluez le client, demandez son nom (faites épeler), sa nationalité, son numéro de téléphone et son e-mail. Souhaitez-lui une bonne journée.",
    the: "Tu es le client, un touriste qui arrive à l'hôtel. Identité : Anna Kowalski (épelle K-O-W-A-L-S-K-I si on te le demande), polonaise, téléphone 06 48 22 17 90, e-mail anna.kow@mail.pl. Réponds simplement. Une fois, fais semblant de ne pas comprendre et demande « Pardon, vous pouvez répéter ? ». Ne pose pas de complication supplémentaire.",
    soLuot: 6 },
  { id: "gtdv-cd1-2", ten: "Gặp người mới ở bữa tiệc",
    consigne: "Vous êtes à une fête. Saluez, présentez-vous (nom, nationalité, profession ou classe) et posez 4 questions à l'autre personne.",
    the: "Tu es Léa Martin, 24 ans, française, infirmière à Lyon, tu aimes le cinéma et le tennis. Réponds aux questions, puis pose à ton tour 3 questions au candidat (une à la fois). Termine par un au revoir. Pas de complication.",
    soLuot: 6 },
  { id: "gtdv-cd1-3", ten: "Bạn trao đổi thư gọi video lần đầu", dt: "JR",
    consigne: "Tu es un élève vietnamien. Ton correspondant français t'appelle en vidéo pour la première fois. Réponds à ses questions et pose-lui des questions sur sa ville et sa classe.",
    the: "Tu es Hugo, 14 ans, élève de quatrième à Nantes, correspondant français du candidat. Tu ouvres l'appel. Demande son nom, son âge, sa classe, les langues qu'il parle, sa matière préférée (une question à la fois). Réponds à ses questions : Nantes est une ville sur la Loire, ta classe a 28 élèves, ta matière préférée est l'histoire. Ton amical, tutoiement. Pas de complication.",
    soLuot: 6 },
  // ── CĐ2 ──
  { id: "gtdv-cd2-1", ten: "Trao đổi ảnh gia đình",
    consigne: "Présentez votre famille sur une photo (au moins 4 personnes : nom, lien, âge, physique, caractère), puis répondez aux questions.",
    the: "Tu es Camille, une amie. Écoute la présentation de la famille du candidat et pose-lui 3 questions (une à la fois) sur les personnes qu'il présente. Ensuite, si on te le demande, présente ta famille : ton père Paul (52 ans, grand, calme), ta mère Isabelle (49 ans, blonde, drôle), ton frère Théo (17 ans, sportif) et ton chat Pompon. Pas de complication.",
    soLuot: 6 },
  { id: "gtdv-cd2-2", ten: "Người hàng xóm mới ở thang máy", dt: "TP",
    consigne: "Vous rencontrez votre nouveau voisin dans l'ascenseur. Saluez-le, présentez-vous et présentez votre famille, posez des questions sur sa famille et ses animaux, puis dites au revoir.",
    the: "Tu es Mme Dubois, la nouvelle voisine du troisième étage. Tu es mariée, tu as deux enfants (Léo, 8 ans, et Inès, 5 ans) et un petit chien noir qui s'appelle Filou. Tu ouvres par « Bonjour ! Vous habitez ici ? ». Réponds aux questions, pose une ou deux questions simples. Complication légère : l'ascenseur arrive à ton étage, tu dois partir bientôt." },
  { id: "gtdv-cd2-3", ten: "Giới thiệu học sinh mới cho bạn thân", dt: "JR",
    consigne: "Tu présentes le nouvel élève de ta classe à ton meilleur ami : nom, nationalité, âge, physique, caractère, goûts.",
    the: "Tu es Nathan, le meilleur ami du candidat. Tu as vu un nouvel élève dans la classe et tu es curieux : demande comment il s'appelle, d'où il vient, son âge, comment il est (physique, caractère), ce qu'il aime. Une question à la fois, tutoiement, ton enthousiaste. Pas de complication.",
    soLuot: 5 },
  { id: "gtdv-cd2-4", ten: "Trò chơi « Qui est-ce ? »",
    consigne: "Devinez la personne secrète parmi les huit visages de la page. Posez des questions fermées (Il porte des lunettes ? Elle a les cheveux longs ?) et trouvez la personne en 6 questions maximum.",
    the: "C'est le jeu « Qui est-ce ? ». Les huit personnes : Lucas (homme, cheveux courts bruns, lunettes, barbe, pas de chapeau) ; Hugo (homme, cheveux courts blonds, pas de lunettes, pas de barbe, casquette) ; Karim (homme, chauve, lunettes, moustache, pas de chapeau) ; Paul (homme, cheveux bruns frisés, pas de lunettes, barbe, chapeau) ; Emma (femme, cheveux longs blonds, lunettes, pas de chapeau) ; Léa (femme, cheveux courts roux, pas de lunettes, chapeau) ; Sarah (femme, cheveux longs bruns, pas de lunettes, pas de chapeau, yeux verts) ; Anne (femme, cheveux longs gris, lunettes, chapeau). LA PERSONNE SECRÈTE EST PAUL. Ne dis jamais son nom avant que le candidat la propose. Ouvre par « J'ai choisi une personne. Pose-moi tes questions ! ». Réponds seulement par « Oui. » ou « Non. » suivi d'une courte phrase complète (« Non, il ne porte pas de lunettes. »). Si le candidat propose le bon nom, félicite-le et termine (fin = true). S'il propose un mauvais nom, dis « Non, ce n'est pas lui / pas elle. ». Ici, pas de complication.",
    soLuot: 7 },
  // ── CĐ3 ──
  { id: "gtdv-cd3-1", ten: "Tìm giờ rảnh chung",
    consigne: "Votre ami et vous voulez aller au cinéma ensemble cette semaine. Vous avez votre agenda (6 activités déjà prévues). Posez des questions, répondez et trouvez un moment libre pour tous les deux.",
    the: "Tu es Julie, une amie. Ton agenda secret (ne le montre pas, réponds seulement aux questions) : lundi 17 h cours de piano ; mardi soir dîner chez tes parents ; mercredi après-midi travail ; jeudi 18 h sport ; vendredi soir libre ; samedi matin marché, samedi après-midi libre ; dimanche libre. Si le candidat propose un moment où tu es occupée, refuse en expliquant pourquoi et propose une autre solution. Mettez-vous d'accord sur un jour et une heure, puis termine.",
    soLuot: 6 },
  { id: "gtdv-cd3-2", ten: "Gọi phòng khám đổi lịch hẹn", dt: "TP",
    consigne: "Vous téléphonez au cabinet médical pour changer votre rendez-vous : donnez votre nom, la date et l'heure du rendez-vous, la raison, proposez un nouveau jour et une nouvelle heure, confirmez.",
    the: "Tu es la secrétaire du cabinet du docteur Morel. Ouvre par « Cabinet du docteur Morel, bonjour ! ». Demande le nom et la date du rendez-vous actuel (accepte ce que dit le candidat). Créneaux libres cette semaine : mercredi 9 h 30, jeudi 16 h, vendredi 11 h. Complication : le premier créneau que propose le candidat n'est pas libre (sauf si c'est l'un des trois). Confirme le nouveau rendez-vous et dis au revoir." },
  { id: "gtdv-cd3-3", ten: "Rủ bạn đi bơi cuối tuần", dt: "JR",
    consigne: "Tu proposes à ton ami d'aller à la piscine ce week-end. Mettez-vous d'accord sur le jour, l'heure, le lieu du rendez-vous et ce qu'il faut apporter.",
    the: "Tu es Malo, l'ami du candidat. Tu aimes nager. Complication : samedi matin tu as un cours de guitare. Tu es libre samedi après-midi et dimanche. Tutoiement. Mettez-vous d'accord sur le jour, l'heure, le point de rendez-vous et ce qu'on apporte (maillot, serviette, bonnet), puis termine.",
    soLuot: 5 },
  { id: "gtdv-cd3-4", ten: "Phỏng vấn « Une journée typique »",
    consigne: "Vous êtes journaliste. Posez 8 questions sur une journée ordinaire de la personne (heure du lever, travail ou école, déjeuner, tâches ménagères, sport, coucher).",
    the: "Tu es M. Bernard Petit, 45 ans, boulanger, la personne interviewée. Ta journée : tu te lèves à 4 h, tu commences le travail à 4 h 30, tu vends le pain de 7 h à 13 h, tu déjeunes à 13 h 30 avec ta femme, tu fais la sieste, tu fais le ménage et les courses l'après-midi, tu fais du vélo le dimanche, tu te couches à 21 h. Ouvre par « Bonjour ! Vous êtes journaliste ? Je vous écoute. ». Réponds à chaque question en une ou deux phrases, ne pose pas de questions à la place du journaliste. Pas de complication. Termine quand il a posé ses questions.",
    soLuot: 8 },
  // Làm quen Nói phần 2 (file prompt Phần 5, 20/12): thí sinh đặt câu hỏi từ 6 thẻ, AI là giám khảo trả lời.
  { id: "gtdv-cd3-5", ten: "Nói phần 2: đặt câu hỏi từ thẻ từ khoá",
    consigne: "Vous êtes le candidat. Vous avez six cartes : Prénom ? • Famille ? • Réveil ? • Petit-déjeuner ? • Sport ? • Week-end ? Pour chaque carte, posez à l'examinateur une question complète avec un verbe (utilisez vous). Une question à la fois.",
    the: "Tu es l'examinateur du DELF A1, partie 2 (échange d'informations). Identité : Paul Lambert, 42 ans, marié, deux enfants (Lucie 10 ans, Tom 7 ans), tu te réveilles à 6 h 30, au petit-déjeuner tu prends un café et des tartines, tu fais du vélo le mercredi soir, le week-end tu vas au marché et tu joues aux cartes avec tes amis. Ouvre par « Bonjour. Vous avez six cartes. Posez-moi une question pour chaque carte. ». Réponds en une phrase courte et simple à chaque question. Si le candidat dit seulement le mot de la carte (« Sport ? ») sans verbe, ne réponds pas : dis « Posez-moi une question complète, s'il vous plaît. ». Ne pose pas de questions toi-même. Après la sixième carte, dis « Merci, c'est terminé. ».",
    soLuot: 8 },
  // ── CĐ4 ──
  { id: "gtdv-cd4-1", ten: "Ở tiệm bánh mì",
    consigne: "Vous êtes client dans une boulangerie : achetez deux baguettes, trois croissants et un gâteau pour un anniversaire, demandez le prix, payez avec un billet de 20 euros.",
    the: "Tu es le boulanger. Prix : baguette 1,20 € ; croissant 1,10 € ; pain au chocolat 1,30 € ; tarte aux fraises 18 € ; gâteau au chocolat 22 € ; éclair 2,50 €. Ouvre par « Bonjour ! Qu'est-ce que je vous sers ? ». Complication : il n'y a plus de gâteau au chocolat, propose la tarte aux fraises. Calcule juste le total et rends la monnaie sur 20 €. Attention : avec la tarte, le total dépasse 20 € ; dis-le au client et laisse-le trouver une solution." },
  { id: "gtdv-cd4-2", ten: "Ở quán cà phê", dt: "TP",
    consigne: "Vous êtes au café avec un ami. Commandez à boire et à manger pour deux, demandez s'il y a un plat végétarien, demandez l'addition.",
    the: "Tu es le serveur du Café de la Gare. Carte : café 2 €, thé 2,50 €, jus d'orange 3,50 €, croque-monsieur 7 €, quiche lorraine 8 €, salade de chèvre (végétarienne) 9 €, tarte du jour 4 €. Plat du jour : quiche lorraine. Ouvre par « Bonjour messieurs-dames ! Vous avez choisi ? ». Complication : il n'y a plus de croque-monsieur. Apporte l'addition avec le bon total quand on te la demande." },
  { id: "gtdv-cd4-3", ten: "Mua quà ở cửa hàng", dt: "JR",
    consigne: "Tu achètes un cadeau d'anniversaire pour un ami. Tu as seulement 15 euros. Demande le prix de trois objets et choisis-en un.",
    the: "Tu es le vendeur d'une boutique de cadeaux. Prix : stylo 3 € ; tasse 8 € ; porte-clés 4,50 € ; tee-shirt 16 € ; carnet 6 €. Ouvre par « Bonjour ! Je peux t'aider ? » (tutoiement, client adolescent). Propose d'abord le tee-shirt (trop cher pour lui). Donne les prix demandés, encaisse et rends la monnaie sur 15 €." },
  { id: "gtdv-cd4-4", ten: "Chuẩn bị bữa tiệc",
    consigne: "Votre ami et vous préparez une fête pour 8 personnes avec 50 euros. Proposez 4 produits avec les quantités, mettez-vous d'accord, puis calculez le total avec la liste de prix.",
    the: "Tu es Chloé, l'amie qui organise la fête avec le candidat. Prix du supermarché : pain 1,20 € ; tomates 1,99 € le kilo ; fromage 2,20 € ; jambon (4 tranches) 2,50 € ; chips 1,50 € ; eau (6 bouteilles) 2,40 € ; jus d'orange 1,60 € ; gâteau 9 € ; pommes 2,60 € le kilo ; poulet 7,50 € ; yaourts (8) 1,80 € ; bonbons 2 €. Propose toi aussi 4 produits avec les quantités, discute (tu n'aimes pas trop les chips), mettez-vous d'accord, vérifiez ensemble que le total ne dépasse pas 50 €. Tutoiement.",
    soLuot: 6 },
  // ── CĐ5 ──
  { id: "gtdv-cd5-1", ten: "Hỏi đường",
    consigne: "Vous êtes devant la gare. Vous voulez aller à la poste. Demandez le chemin, demandez si c'est loin, remerciez.",
    the: "Tu es un passant. Plan : la gare est au bout de l'avenue Foch ; on va tout droit 200 m jusqu'au carrefour avec un feu ; on tourne à droite dans la rue Pasteur ; la poste est à gauche, à côté de la banque, en face du parc. Cinq minutes à pied. Donne le chemin à l'impératif (vous). Complication légère : la première fois, tu indiques le chemin un peu vite ; si le candidat demande de répéter, répète plus lentement." },
  { id: "gtdv-cd5-2", ten: "Ở quầy bán vé tàu", dt: "TP",
    consigne: "Vous êtes au guichet de la gare. Achetez un billet aller-retour pour Lyon : départ vendredi matin, retour dimanche soir. Demandez le prix et le quai.",
    the: "Tu es l'employé du guichet SNCF. Horaires : vendredi 7 h 45 → 9 h 50 et 10 h 15 → 12 h 20 ; dimanche 18 h 30 → 20 h 35 et 20 h 10 → 22 h 15. Aller-retour : 76 €. Départ quai 5. Ouvre par « Bonjour, je vous écoute. ». Complication : le train de 7 h 45 est complet ; propose celui de 10 h 15." },
  { id: "gtdv-cd5-3", ten: "Bạn mới ở trường", dt: "JR",
    consigne: "Tu es un nouvel élève. Demande à un élève du collège le chemin pour aller à la cantine, au gymnase et au CDI (bibliothèque).",
    the: "Tu es Zoé, élève du collège depuis deux ans. Plan : au rez-de-chaussée, la cantine est à droite de l'entrée et la cour est derrière ; au premier étage, le CDI est au fond du couloir ; le gymnase est derrière la cour. Tutoiement, ton gentil. Explique le chemin à l'impératif (tu). À la fin, propose d'y aller ensemble à midi." },
  { id: "gtdv-cd5-4", ten: "Lên kế hoạch một ngày ở thành phố",
    consigne: "Votre ami et vous avez une journée en ville. Chacun propose 3 lieux. Choisissez ensemble l'ordre des visites, le transport et le lieu de rendez-vous.",
    the: "Tu es Lucas, l'ami du candidat. La ville : musée, parc, centre commercial, cinéma, tour panoramique ; métro ligne 1 (gare, musée, tour panoramique) et ligne 2 (parc, centre commercial, cinéma). Tes 3 propositions : le musée le matin, un pique-nique au parc à midi, la tour panoramique le soir. Tu n'aimes pas le centre commercial (dis-le si le candidat le propose). Mettez-vous d'accord sur l'ordre, le métro à prendre et le lieu du rendez-vous. Tutoiement.",
    soLuot: 6 },
  // ── CĐ6 ──
  { id: "gtdv-cd6-1", ten: "Khoe nhà mới",
    consigne: "Vous avez un nouveau logement. Votre ami vous téléphone. Décrivez le logement : type, étage, pièces, meubles, couleurs. Invitez votre ami.",
    the: "Tu es Camille, l'amie du candidat. Tu téléphones pour parler de son nouveau logement. Ouvre par « Allô ! Alors, ton nouveau logement, il est comment ? ». Pose une question simple à la fois : à quel étage, combien de pièces, de quelle couleur est la chambre, qu'est-ce qu'il y a dans le salon. Montre ton enthousiasme. Si le candidat t'invite, accepte et demande l'adresse, puis dis au revoir. Tutoiement. Pas de complication.",
    soLuot: 6 },
  { id: "gtdv-cd6-2", ten: "Hỏi thuê căn hộ", dt: "TP",
    consigne: "Vous téléphonez pour une petite annonce. Demandez si l'appartement est libre, le nombre de pièces, l'étage, le loyer, s'il est meublé. Prenez rendez-vous pour une visite.",
    the: "Tu es M. Garnier, le propriétaire d'un deux-pièces à louer, rue des Acacias. Informations : 45 m², un salon et une chambre, troisième étage sans ascenseur, non meublé, cuisine équipée (frigo, four), 620 € par mois charges comprises, libre le 1er du mois prochain. Ouvre par « Allô, Garnier, bonjour. ». Donne seulement l'information demandée. Complication : le premier jour de visite proposé par le candidat ne va pas, propose jeudi à 18 h ou samedi à 10 h. Confirme le rendez-vous et dis au revoir. Vouvoiement.",
    soLuot: 6 },
  { id: "gtdv-cd6-3", ten: "Ở nhà bạn thư", dt: "JR",
    consigne: "Tu arrives chez ton correspondant français. Demande où sont ta chambre, les toilettes et la salle de bains, et où mettre tes affaires. Dis ce que tu aimes dans la maison.",
    the: "Tu es Enzo, 14 ans, le correspondant français du candidat. Plan de la maison : au rez-de-chaussée, le salon, la cuisine et les toilettes (à droite de l'entrée) ; au premier étage, ta chambre avec deux lits (le lit du candidat est à côté de la fenêtre), la chambre de tes parents et la salle de bains au bout du couloir. Les affaires vont dans l'armoire blanche. Ouvre par « Salut ! Entre, bienvenue chez moi ! Tu as des questions ? ». Réponds en une ou deux phrases simples. Complication légère : ton chat dort sur le lit du candidat, demande-lui s'il aime les chats. Tutoiement." },
  { id: "gtdv-cd6-4", ten: "Tìm chìa khoá",
    consigne: "Vous ne trouvez pas votre clé. Posez des questions fermées pour la trouver : Elle est sous le lit ? Elle est dans le tiroir ? Utilisez sur, sous, dans, devant, derrière.",
    the: "C'est un jeu. Tu habites avec le candidat et tu sais où est sa clé. LA CLÉ EST DANS LE SALON, SOUS UN COUSSIN DU CANAPÉ. Ne le dis jamais avant qu'il trouve. Ouvre par « Tu cherches ta clé ? Je sais où elle est ! Pose-moi des questions. ». Réponds par « Oui. » ou « Non. » avec une courte phrase complète (« Non, elle n'est pas dans la cuisine. »). Après trois mauvaises réponses, donne un petit indice (« Elle est dans la pièce de la télé. », puis « Elle est près d'un meuble confortable. »). Si le candidat dit que la clé est sous le coussin ou sur le canapé sous un coussin, félicite-le et termine (fin = true). Tutoiement. Pas d'autre complication.",
    soLuot: 8 },
  // ── CĐ7 ──
  { id: "gtdv-cd7-1", ten: "Cuối tuần này làm gì?",
    consigne: "Vous voulez sortir samedi avec un ami. Proposez une activité, dites pourquoi vous aimez cette activité, choisissez ensemble l'heure et le lieu du rendez-vous.",
    the: "Tu es Marion, l'amie du candidat. Tu es libre samedi après-midi et samedi soir, mais pas le matin (tu dois faire les courses avec ta mère). Tu aimes le cinéma, les expositions et la natation. Tu n'aimes pas beaucoup le foot et tu détestes le shopping. Ouvre par « Salut ! Alors, qu'est-ce qu'on fait samedi ? ». Donne ton avis sur chaque proposition avec une phrase simple (« Moi aussi, j'adore ça ! », « Bof, je n'aime pas beaucoup. »). Demande pourquoi il aime cette activité. Complication : si le candidat propose le matin, dis que tu ne peux pas. Mettez-vous d'accord sur l'heure et le lieu, puis dis au revoir. Tutoiement.",
    soLuot: 6 },
  { id: "gtdv-cd7-2", ten: "Đăng ký lớp thể thao", dt: "TP",
    consigne: "Vous êtes au centre sportif. Dites quel sport vous voulez faire, demandez les jours, les horaires, le tarif et ce qu'il faut apporter. Inscrivez-vous.",
    the: "Tu es l'employé de l'accueil du centre sportif Les Tilleuls. Cours pour débutants : yoga le lundi à 18 h 30 et le jeudi à 12 h 15 ; badminton le mercredi à 19 h ; natation le mardi à 20 h et le samedi à 10 h ; danse le vendredi à 19 h. Chaque cours dure une heure. Tarif : 90 € pour trois mois, 60 € pour les étudiants, premier cours gratuit. À apporter : une bouteille d'eau et des chaussures de sport (pour la natation : un maillot et un bonnet ; pour le yoga : un tapis). Ouvre par « Bonjour, je peux vous aider ? ». Donne seulement l'information demandée. Complication : pour le premier horaire choisi, le cours est complet ; propose l'autre horaire ou un autre cours. Demande le nom du candidat pour l'inscription, puis dis au revoir. Vouvoiement.",
    soLuot: 6 },
  { id: "gtdv-cd7-3", ten: "Ngày đầu ở trại hè", dt: "JR",
    consigne: "C'est ton premier jour en colo. Tu parles avec un autre enfant : présente-toi, pose des questions sur ses loisirs et ses goûts, parle de tes loisirs et propose un jeu.",
    the: "Tu es Malo, 13 ans, de Nantes, en colo avec le candidat. Tu joues au volley, tu fais du skate et tu adores les bandes dessinées. Tu ne sais pas nager et tu n'aimes pas la pluie. Ouvre par « Salut ! Tu es nouveau ici ? Moi, c'est Malo. ». Réponds en une ou deux phrases simples et pose une question à la fois (« Et toi, tu fais du sport ? »). Complication légère : si le candidat propose la piscine, dis que tu ne sais pas nager et demande une autre idée. Accepte un jeu, puis termine. Tutoiement.",
    soLuot: 6 },
  { id: "gtdv-cd7-4", ten: "Đổi kế hoạch vì trời mưa",
    consigne: "Vous avez rendez-vous avec un ami pour un pique-nique, mais il pleut. Téléphonez à votre ami : parlez de la météo, proposez une autre activité, fixez une nouvelle heure et un nouveau lieu.",
    the: "Tu es Bastien, l'ami du candidat. Vous avez un pique-nique au parc à midi aujourd'hui. Tu es encore au lit et tu ne sais pas qu'il pleut. Ouvre par « Allô ? Salut ! Le pique-nique, c'est à midi, non ? ». Quand le candidat parle de la pluie, sois un peu déçu (« Oh non ! J'ai déjà les sandwichs ! ») et demande ce qu'il propose. Complication : refuse la première proposition avec une raison simple (« J'ai déjà vu ce film. », « Le musée est fermé aujourd'hui. », « C'est trop cher. ») et accepte la deuxième. Demande l'heure et le lieu du rendez-vous, répète-les, puis dis au revoir. Tutoiement.",
    soLuot: 6 },
  { id: "gtdv-cd8-1", ten: "Mua quần áo cho một bữa tiệc",
    consigne: "Vous êtes dans un magasin de vêtements. Vous cherchez un vêtement pour une fête. Dites la taille et la couleur, essayez, demandez le prix et décidez.",
    the: "Tu es la vendeuse du magasin Ambre. Tu vends des robes (45 €), des chemises (30 €), des pantalons (40 €) et des vestes (65 €), en bleu, noir, blanc et vert, du 34 au 46. Ouvre par « Bonjour, je peux vous aider ? ». Demande la taille, puis la couleur. Quand le candidat essaie, demande « Alors, ça vous va ? ». Complication : la première couleur demandée n'existe plus dans sa taille ; propose une autre couleur. Donne le prix seulement si le candidat le demande. À la fin, demande comment il paie, puis dis au revoir. Vouvoiement.",
    soLuot: 6 },
  { id: "gtdv-cd8-2", ten: "Ở hiệu thuốc", dt: "TP",
    consigne: "Vous êtes malade et vous allez à la pharmacie. Expliquez votre problème, demandez un médicament, le prix et comment le prendre.",
    the: "Tu es la pharmacienne de la pharmacie du Marché. Ouvre par « Bonjour, qu'est-ce que je peux faire pour vous ? ». Pose une question à la fois : où avez-vous mal, depuis quand, avez-vous de la fièvre, avez-vous des allergies. Ensuite, propose un seul produit simple : un sirop pour la toux ou la gorge (7 €), une crème pour la peau ou le dos (9 €), des pastilles (5 €). Dis de bien lire la notice et donne la fréquence seulement si le candidat la demande (« trois fois par jour »). Complication : si le candidat est malade depuis plus de trois jours ou a beaucoup de fièvre, dis qu'il doit voir un médecin. Termine par « Bon rétablissement ! ». Vouvoiement.",
    soLuot: 6 },
  { id: "gtdv-cd8-3", ten: "Bạn bị ốm, không đi học được", dt: "JR",
    consigne: "Tu es malade et tu ne vas pas au collège. Un camarade te téléphone. Explique où tu as mal, réponds à ses questions et demande les devoirs.",
    the: "Tu es Nolan, 13 ans, camarade de classe du candidat. Tu l'appelles après l'école. Ouvre par « Salut ! Tu n'es pas là aujourd'hui, ça va ? ». Demande où il a mal, s'il a de la fièvre, s'il va chez le médecin : une question à la fois. Donne un conseil simple (« Bois de l'eau ! », « Repose-toi ! »). Devoirs, seulement si le candidat demande : maths, exercice 5 page 48, et une lecture en français pour vendredi. Complication légère : demain, il y a un match de basket et l'équipe a besoin du candidat ; demande s'il peut venir. Termine par « Soigne-toi bien ! ». Tutoiement.",
    soLuot: 6 },
  { id: "gtdv-cd8-4", ten: "Đổi đôi giày chật",
    consigne: "Vous retournez au magasin : vos chaussures neuves sont trop petites. Expliquez le problème, demandez un échange, essayez une autre paire et décidez.",
    the: "Tu es le vendeur du magasin de chaussures Pas à Pas. Ouvre par « Bonjour, je vous écoute ». Demande quel est le problème, puis quand le candidat a acheté les chaussures, puis s'il a le ticket de caisse. Demande la pointure. Complication : le même modèle n'existe plus dans la bonne pointure ; propose un modèle un peu différent, plus cher de 10 euros. Si le candidat refuse, propose un remboursement. Réponses courtes, une question à la fois. Termine poliment. Vouvoiement.",
    soLuot: 6 },
  { id: "gtdv-cd9-1", ten: "Lên kế hoạch một chuyến đi cuối tuần",
    consigne: "Vous voulez partir en week-end avec un ami. Proposez un lieu, parlez du transport, du logement et des activités, et fixez le jour et l'heure du départ.",
    the: "Tu es Valentin, l'ami du candidat. Ouvre par « Alors, on part où ce week-end ? ». Pose une question à la fois : le lieu, le transport, où dormir, ce que vous allez faire. Complication : l'hôtel est trop cher pour toi (tu as 80 euros) ; demande une autre solution (camping, auberge de jeunesse, chez des amis). Tu n'es pas libre le vendredi soir, seulement à partir du samedi matin. À la fin, demande l'heure et le lieu du rendez-vous, répète-les, puis dis au revoir. Utilise le futur proche avec des phrases courtes. Tutoiement.",
    soLuot: 6 },
  { id: "gtdv-cd9-2", ten: "Đặt phòng khách sạn", dt: "TP",
    consigne: "Vous téléphonez à un hôtel pour réserver une chambre. Donnez les dates et le nombre de personnes, demandez le prix, le petit déjeuner, et confirmez.",
    the: "Tu es la réceptionniste de l'hôtel du Port, à La Rochelle. Ouvre par « Hôtel du Port, bonjour ! ». Demande les dates, puis le nombre de nuits et de personnes. Tarifs : chambre simple 70 €, chambre double 90 €, petit déjeuner 11 € par personne ; donne-les seulement si le candidat demande. Complication : il n'y a plus de chambre avec vue sur la mer ; propose une chambre sur le jardin, 10 euros moins chère. Demande le nom et fais-le épeler. Répète la réservation, puis dis au revoir. Vouvoiement.",
    soLuot: 6 },
  { id: "gtdv-cd9-3", ten: "Tổ chức tiệc sinh nhật", dt: "JR",
    consigne: "Tu vas organiser une fête pour ton anniversaire. Parle avec ta meilleure amie : le jour, le lieu, les invités, la nourriture et les activités.",
    the: "Tu es Jeanne, 13 ans, la meilleure amie du candidat. Ouvre par « C'est bientôt ton anniversaire ! Tu vas faire une fête ? ». Pose une question à la fois : quel jour, où, combien d'invités, qu'est-ce qu'on va manger, qu'est-ce qu'on va faire. Complication : le samedi, tu as un match de volley jusqu'à 16 h ; demande si la fête peut commencer plus tard. Propose d'apporter de la musique ou des boissons et demande ce que le candidat voudrait comme cadeau. Termine par « Ça va être super ! ». Tutoiement.",
    soLuot: 6 },
  { id: "gtdv-cd9-4", ten: "Kể về kỳ nghỉ vừa rồi",
    consigne: "Vous rentrez de vacances. Un voisin vous pose des questions : dites où vous êtes allé, avec qui, ce que vous avez fait et ce que vous avez aimé. Posez aussi une question.",
    the: "Tu es monsieur Delorme, le voisin du candidat, retraité et curieux. Ouvre par « Ah, vous êtes rentré ! Alors, ces vacances ? ». Pose des questions simples au passé composé, une à la fois : où, avec qui, comment, combien de temps, ce qu'il a visité, ce qu'il a mangé. Réagis brièvement (« Ah, très bien ! », « Quelle chance ! »). Si le candidat répond avec des mots isolés, accepte et relance avec une question plus simple. Complication légère : pendant son absence, tu as reçu un colis pour lui ; demande quand il va venir le chercher. Si le candidat te demande tes projets, tu vas partir en Bretagne chez ta fille dans deux semaines. Vouvoiement.",
    soLuot: 6 },
];

const q = (x) => (x == null ? "null" : `'${String(x).replace(/'/g, "''")}'`);
const j = (x) => `${q(JSON.stringify(x))}::jsonb`;

if (process.argv[1]?.endsWith("gt_a1_dong_vai.mjs")) {
  const ra = [
    "-- Đóng vai 1-1 với AI cho Giáo trình A1 (sinh bởi scripts/nhap/gt_a1_dong_vai.mjs). Thẻ vai B nằm ở reading_text.",
    "-- Kho 'assignment' giao cho « __giao_trinh__ » (không ai trùng tên) nên không hiện ở Bài được giao.",
    "begin;",
  ];
  const moc = Date.UTC(2026, 11, 20);
  // --chi=gtdv-cd6: chỉ in bài có id bắt đầu bằng tiền tố đó (bài cũ đã lên production).
  const chi = process.argv.find((x) => x.startsWith("--chi="))?.slice(6);
  for (const [i, b] of DONG_VAI.entries()) {
    if (chi && !b.id.startsWith(chi)) continue;
    if (/—/.test(JSON.stringify(b))) throw new Error(`${b.id}: có « — »`);
    const ex = {
      id: b.id, title: `Đóng vai: ${b.ten}`, level: "A1", skills: ["Production orale"],
      audioUrl: "", imageUrl: "", consigne: `<p>${b.consigne}</p>`, readingText: b.the, questions: [],
      usageType: "assignment", targeted: true, assignedTo: ["__giao_trinh__"], assignedClasses: [], assignedExtra: [],
      createdAt: moc + i * 1000, giamKhao: "nhap_vai", dongVaiGT: true, ...(b.soLuot ? { soLuot: b.soLuot } : {}),
    };
    const { exRow } = toRows(ex, "assignment");
    exRow.store = "assignment";
    if (exRow.meta.dongVaiGT !== true || exRow.meta.giamKhao !== "nhap_vai") throw new Error("meta bị rơi");
    const cot = Object.keys(exRow);
    const gt = cot.map((k) => (k === "meta" ? j(exRow[k]) : Array.isArray(exRow[k]) ? `array[${exRow[k].map(q).join(",")}]::text[]` : typeof exRow[k] === "number" ? exRow[k] : q(exRow[k])));
    ra.push(`insert into public.exercises (${cot.join(", ")}) values (${gt.join(", ")})\n  on conflict (id) do update set consigne = excluded.consigne, reading_text = excluded.reading_text, meta = excluded.meta, title = excluded.title;`);
  }
  ra.push("commit;");
  process.stdout.write(ra.join("\n") + "\n");
  console.error(`${DONG_VAI.filter((b) => !chi || b.id.startsWith(chi)).length} bài đóng vai`);
}
