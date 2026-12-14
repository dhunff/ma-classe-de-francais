/* Lô 59 (14/12/2026): nội dung « DELF A2 · Đề 1 » phần Nghe + Đọc theo khung đề DELF A2 tout public format mới
 * (Sujet_démo_A2TP_02, xem lo39_doc_a2_de_noi_dung.mjs). Máy dựng: lo59_a2_de1.mjs.
 *   Nghe : bài 1 sáu thông báo (6 câu), bài 2 ba tin nhắn (6 câu), bài 3 phỏng vấn radio (6 câu),
 *          bài 4 ghép 4 hội thoại với 6 tình huống.
 *   Đọc  : bài 1 ghép 6 tài liệu với 8 người (hai người thừa), bài 2 thư (6 câu), bài 3 chương trình (6 câu),
 *          bài 4 bài báo (6 câu, có Vrai/Faux).
 * Đoạn trong « » ở lời giải phải có nguyên văn trong văn bản / kịch bản (máy dựng kiểm). Không « — ». */

const p = (...ds) => ds.map((x) => `<p>${x}</p>`).join("");
const b = (t) => `<strong>${t}</strong>`;
const CHAM = "Parle en français de France, lentement et clairement, pour des apprenants de niveau A2.";
const THUONG = "Parle en français de France, débit naturel mais clair.";
const RADIO = "Parle en français de France, comme une animatrice de radio, débit naturel.";
const LOA = "Parle en français de France, comme une annonce dans un haut-parleur, ton neutre.";
const GK = "Parle en français de France, ton neutre et posé, comme les consignes d'un examen officiel.";

export const noiDung = ({ q, v, ghep }) => ({
  CO: [
    { id: "nhapmur35nlp017", title: "Six annonces", gioiThieu: "Vous allez entendre six annonces.",
      phanTich: { loai: "annonces", chu_de: "lieux publics", y_chinh: "Six annonces courtes (gare, supermarché, musée, aéroport, piscine, magasin) : retenir une information précise dans chacune." },
      doan: [
        { giong: "sage", cach: GK, chu: "Annonce numéro un." },
        { giong: "shimmer", cach: LOA, chu: "Mesdames et messieurs, le train TER à destination de Lyon, prévu à quatorze heures vingt, partira avec environ vingt minutes de retard. Merci de votre compréhension." },
        { giong: "sage", cach: GK, chu: "Annonce numéro deux." },
        { giong: "nova", cach: LOA, chu: "Chers clients, aujourd'hui seulement, les fruits et légumes sont à moitié prix au rayon frais. Profitez-en !" },
        { giong: "sage", cach: GK, chu: "Annonce numéro trois." },
        { giong: "echo", cach: LOA, chu: "Le musée fermera ses portes dans quinze minutes. Nous vous remercions de vous diriger vers la sortie." },
        { giong: "sage", cach: GK, chu: "Annonce numéro quatre." },
        { giong: "shimmer", cach: LOA, chu: "Les passagers du vol AF 742 pour Marseille sont priés de se présenter à la porte douze. L'embarquement va commencer." },
        { giong: "sage", cach: GK, chu: "Annonce numéro cinq." },
        { giong: "onyx", cach: LOA, chu: "À cause de travaux, la piscine municipale sera fermée du lundi douze au vendredi seize. Réouverture le samedi dix-sept." },
        { giong: "sage", cach: GK, chu: "Annonce numéro six." },
        { giong: "nova", cach: LOA, chu: "Un petit garçon de cinq ans, Léo, attend ses parents à l'accueil du magasin, au rez-de-chaussée." },
      ],
      cau: [
        q("Annonce 1. Le train pour Lyon…", "va partir en retard", ["est annulé", "part dans quinze minutes"], "« partira avec environ vingt minutes de retard »: tàu chạy trễ khoảng 20 phút."),
        q("Annonce 2. Qu'est-ce qui est moins cher aujourd'hui ?", "les fruits et légumes", ["les boissons", "la viande"], "« les fruits et légumes sont à moitié prix »."),
        q("Annonce 3. Dans quinze minutes, le musée…", "ferme", ["ouvre une exposition", "commence une visite"], "« Le musée fermera ses portes dans quinze minutes »."),
        q("Annonce 4. Les passagers pour Marseille doivent aller…", "à la porte 12", ["à la porte 2", "à l'accueil"], "« se présenter à la porte douze »."),
        q("Annonce 5. La piscine ouvre de nouveau…", "le samedi 17", ["le lundi 12", "le vendredi 16"], "« Réouverture le samedi dix-sept »: từ thứ Hai 12 đến thứ Sáu 16 là ngày đóng cửa."),
        q("Annonce 6. Où sont les parents de Léo invités à venir ?", "à l'accueil du magasin", ["à la caisse", "au parking"], "« attend ses parents à l'accueil du magasin »."),
      ] },
    { id: "nhapmur35aez016", title: "Trois messages téléphoniques", gioiThieu: "Vous allez entendre trois messages sur un répondeur.",
      phanTich: { loai: "messages", chu_de: "vie quotidienne", y_chinh: "Trois messages laissés sur un répondeur : une amie annule une sortie, un cabinet médical change un rendez-vous, une agence propose une visite." },
      doan: [
        { giong: "sage", cach: GK, chu: "Message numéro un." },
        { giong: "coral", cach: THUONG, chu: "Salut Paul, c'est Marie. Désolée, je ne peux pas venir au cinéma ce soir, je suis malade. On peut y aller samedi après-midi ? Rappelle-moi !" },
        { giong: "sage", cach: GK, chu: "Message numéro deux." },
        { giong: "shimmer", cach: CHAM, chu: "Bonjour, ici le cabinet du docteur Martin. Votre rendez-vous de jeudi est déplacé à vendredi, même heure, dix heures trente. Si cette heure ne vous convient pas, appelez-nous au 03 45 67 89 10. Merci." },
        { giong: "sage", cach: GK, chu: "Message numéro trois." },
        { giong: "ash", cach: CHAM, chu: "Bonjour madame Dupont, c'est l'agence immobilière de la rue des Lilas. L'appartement de deux pièces est toujours libre. Vous pouvez le visiter mercredi à dix-sept heures. Le loyer est de six cent cinquante euros, charges comprises. À bientôt." },
      ],
      cau: [
        q("Message 1. Pourquoi Marie ne va-t-elle pas au cinéma ?", "Elle est malade.", ["Elle doit travailler.", "Elle n'a pas d'argent."], "« je ne peux pas venir au cinéma ce soir, je suis malade »."),
        q("Message 1. Qu'est-ce que Marie propose ?", "d'y aller samedi après-midi", ["d'y aller demain soir", "de regarder un film chez elle"], "« On peut y aller samedi après-midi ? »."),
        q("Message 2. Le nouveau rendez-vous est…", "vendredi à 10 h 30", ["jeudi à 10 h 30", "vendredi à 13 h"], "« déplacé à vendredi, même heure, dix heures trente »."),
        q("Message 2. Si l'heure ne convient pas, il faut…", "téléphoner au cabinet", ["envoyer un courriel", "venir jeudi matin"], "« Si cette heure ne vous convient pas, appelez-nous »."),
        q("Message 3. Mme Dupont peut visiter l'appartement…", "mercredi à 17 h", ["mardi à 17 h", "samedi matin"], "« Vous pouvez le visiter mercredi à dix-sept heures »."),
        q("Message 3. Le loyer est de…", "650 €, charges comprises", ["650 €, sans les charges", "615 €, charges comprises"], "« six cent cinquante euros, charges comprises »."),
      ] },
    { id: "nhapmur355wr015", title: "Un café-librairie dans le quartier", gioiThieu: "Vous allez entendre une émission de radio.",
      phanTich: { loai: "interview", chu_de: "commerce de quartier", y_chinh: "Camille, ancienne professeure, a ouvert un café-librairie : ses clients, ses activités pour les enfants et les rencontres avec des écrivains." },
      doan: [
        { giong: "nova", cach: RADIO, chu: "Bonjour et bienvenue dans « Ma ville, mes idées ». Aujourd'hui, nous recevons Camille, vingt-huit ans. Camille, vous avez ouvert un café un peu spécial, c'est ça ?" },
        { giong: "coral", cach: THUONG, chu: "Oui, c'est un café-librairie. On peut boire un thé ou un café et lire des livres. Si un livre vous plaît, vous pouvez l'acheter. Je l'ai ouvert il y a un an, en septembre, dans le quartier de la gare." },
        { giong: "nova", cach: RADIO, chu: "Et avant, qu'est-ce que vous faisiez ?" },
        { giong: "coral", cach: THUONG, chu: "J'étais professeure de français dans un collège. J'aimais bien mon travail, mais je voulais faire quelque chose avec les livres et avec les gens du quartier." },
        { giong: "nova", cach: RADIO, chu: "Qui sont vos clients ?" },
        { giong: "coral", cach: THUONG, chu: "L'après-midi, il y a beaucoup d'étudiants, parce que le café est calme et il y a du wifi gratuit. Le matin, ce sont surtout des personnes âgées qui viennent lire le journal." },
        { giong: "nova", cach: RADIO, chu: "Vous organisez aussi des activités ?" },
        { giong: "coral", cach: THUONG, chu: "Oui. Chaque mercredi après-midi, il y a une heure de lecture pour les enfants. Et le premier samedi du mois, un écrivain vient parler de son livre. C'est gratuit, mais il faut réserver, parce qu'il y a seulement trente places." },
        { giong: "nova", cach: RADIO, chu: "Merci Camille, et bonne continuation !" },
      ],
      cau: [
        q("Qu'est-ce que Camille a ouvert ?", "un café où on peut lire et acheter des livres", ["une bibliothèque pour les enfants", "un magasin de journaux"], "« c'est un café-librairie » và « vous pouvez l'acheter »."),
        q("Le café existe depuis…", "un an", ["trois mois", "cinq ans"], "« Je l'ai ouvert il y a un an »."),
        q("Avant, Camille travaillait…", "dans un collège", ["dans une librairie", "dans un café"], "« J'étais professeure de français dans un collège »."),
        q("Pourquoi les étudiants viennent-ils l'après-midi ?", "C'est calme et le wifi est gratuit.", ["Les boissons sont moins chères.", "Le café est près de l'université."], "« parce que le café est calme et il y a du wifi gratuit »."),
        q("Qu'est-ce qui se passe le mercredi après-midi ?", "une lecture pour les enfants", ["une rencontre avec un écrivain", "un cours de français"], "« Chaque mercredi après-midi, il y a une heure de lecture pour les enfants »: gặp nhà văn là thứ Bảy đầu tháng."),
        q("Pour la rencontre avec un écrivain, il faut…", "réserver sa place", ["payer l'entrée", "acheter le livre avant"], "« C'est gratuit, mais il faut réserver »."),
      ] },
    { id: "nhapmur4rt7y013", title: "Quatre dialogues",
      gioiThieu: "Vous allez entendre quatre dialogues. Associez chaque dialogue à une situation. Attention : il y a six situations, mais seulement quatre dialogues.",
      phanTich: { loai: "dialogues", chu_de: "situations de la vie quotidienne", y_chinh: "Quatre petits dialogues : échanger un article, prévenir d'un retard, demander son chemin, accepter une invitation." },
      doan: [
        { giong: "sage", cach: GK, chu: "Dialogue numéro un." },
        { giong: "nova", cach: THUONG, chu: "Bonjour, je voudrais changer ces chaussures, elles sont trop petites." },
        { giong: "echo", cach: THUONG, chu: "Pas de problème, madame. Vous avez le ticket de caisse ?" },
        { giong: "sage", cach: GK, chu: "Dialogue numéro deux." },
        { giong: "ash", cach: THUONG, chu: "Allô, Julien ? Je suis dans le bus et il y a beaucoup de circulation. J'arrive dans vingt minutes." },
        { giong: "onyx", cach: THUONG, chu: "D'accord, pas de souci. Je t'attends devant le cinéma." },
        { giong: "sage", cach: GK, chu: "Dialogue numéro trois." },
        { giong: "coral", cach: THUONG, chu: "Excusez-moi, monsieur, pour aller à la poste, s'il vous plaît ?" },
        { giong: "echo", cach: THUONG, chu: "Vous prenez la deuxième rue à gauche. La poste est en face de la pharmacie." },
        { giong: "sage", cach: GK, chu: "Dialogue numéro quatre." },
        { giong: "onyx", cach: THUONG, chu: "Tu viens à mon anniversaire samedi soir ?" },
        { giong: "shimmer", cach: THUONG, chu: "Oh, merci ! Avec plaisir. Je peux apporter un gâteau ?" },
      ],
      cau: [
        ghep("Associez chaque dialogue à la situation qui correspond.", ["Dialogue 1", "Dialogue 2", "Dialogue 3", "Dialogue 4"],
          ["Accepter une invitation", "Échanger un article", "Réserver une table au restaurant", "Demander son chemin", "Prévenir d'un retard", "Prendre un rendez-vous"],
          [1, 4, 3, 0],
          "Dialogue 1 : « je voudrais changer ces chaussures ». Dialogue 2 : « J'arrive dans vingt minutes ». Dialogue 3 : « pour aller à la poste, s'il vous plaît ? ». Dialogue 4 : « Avec plaisir »."),
      ] },
  ],

  CE: [
    { moi: true, id: "lo59a2de1ce1", title: "Annonces du quartier",
      consigne: "<p>Lisez les six documents. Associez chaque document à la personne qui correspond. Attention : deux personnes ne correspondent à aucun document.</p>",
      readingText: p(
        `${b("Document 1")} Cours de natation pour adultes débutants, le mardi et le jeudi de 19 h à 20 h, piscine Jean-Bouin. Premier cours offert.`,
        `${b("Document 2")} Étudiante en médecine garde vos enfants le soir et le week-end. Sérieuse et patiente. 10 € de l'heure. Tél. : 06 21 45 78 90.`,
        `${b("Document 3")} Vends vélo d'enfant (de 6 à 9 ans), rouge, très bon état, 40 €. À voir le samedi matin.`,
        `${b("Document 4")} Restaurant Le Saïgon : cuisine vietnamienne. Menu du midi à 12 €, entrée, plat et dessert. Fermé le lundi.`,
        `${b("Document 5")} Club de randonnée des Lilas : sorties en forêt chaque dimanche matin. Les débutants sont les bienvenus.`,
        `${b("Document 6")} Atelier cuisine italienne : apprenez à faire des pâtes fraîches, le samedi de 10 h à 12 h. Ingrédients compris.`,
      ),
      cau: [
        ghep("Pour chaque document, choisissez la bonne personne.", ["Document 1", "Document 2", "Document 3", "Document 4", "Document 5", "Document 6"],
          ["A. Pierre aime marcher dans la nature le week-end.", "B. Léa ne sait pas nager et veut apprendre après son travail.", "C. Mme Roux veut vendre le vieux vélo de son fils.", "D. Sophie cherche un restaurant asiatique pas cher pour déjeuner.", "E. Nicolas cherche un cadeau d'anniversaire pour sa fille de 7 ans.", "F. Karim veut apprendre à jouer de la guitare.", "G. Anna veut apprendre à préparer des plats italiens.", "H. M. et Mme Martin sortent samedi soir et cherchent quelqu'un pour garder leur fils."],
          [1, 7, 4, 3, 0, 6],
          "Document 1 : « Cours de natation pour adultes débutants » (Léa). Document 2 : « garde vos enfants le soir et le week-end » (M. et Mme Martin). Document 3 : « Vends vélo d'enfant (de 6 à 9 ans) » (Nicolas mua quà cho con 7 tuổi; Mme Roux muốn BÁN xe nên không hợp). Document 4 : « cuisine vietnamienne. Menu du midi à 12 € » (Sophie). Document 5 : « sorties en forêt chaque dimanche matin » (Pierre). Document 6 : « apprenez à faire des pâtes fraîches » (Anna). Karim và Mme Roux không có tài liệu nào."),
      ] },
    { id: "nhapmur4rwiz016", title: "Un courriel d'une collègue", consigne: "<p>Vous recevez ce courriel. Lisez-le, puis répondez aux questions.</p>",
      readingText: `<p>${b("De :")} Claire Martin<br>${b("À :")} l'équipe<br>${b("Objet :")} Pot de départ de Jean</p>` + p(
        "Bonjour à tous,",
        "Comme vous le savez, Jean part à la retraite à la fin du mois, après vingt-deux ans dans l'entreprise. Nous organisons un petit pot de départ le vendredi 28, à 17 h 30, dans la salle de réunion du deuxième étage.",
        "Nous voulons lui offrir un cadeau : un appareil photo, parce qu'il adore voyager. Si vous voulez participer, vous pouvez donner de l'argent à Sophie, à l'accueil, avant mercredi. Il n'y a pas de somme obligatoire.",
        "Merci aussi d'apporter quelque chose à manger ou à boire (sans alcool, s'il vous plaît). Répondez-moi avant lundi pour me dire si vous venez.",
        "À bientôt,<br>Claire"),
      cau: [
        q("Claire écrit pour…", "organiser une fête pour Jean", ["inviter l'équipe à son anniversaire", "présenter un nouveau collègue"], "« Nous organisons un petit pot de départ »: Jean nghỉ hưu."),
        q("Jean travaille dans l'entreprise depuis…", "22 ans", ["12 ans", "28 ans"], "« après vingt-deux ans dans l'entreprise »: 28 là ngày tổ chức."),
        q("Où aura lieu le pot ?", "dans une salle du deuxième étage", ["à l'accueil", "dans un restaurant"], "« dans la salle de réunion du deuxième étage »."),
        q("Pourquoi l'équipe choisit-elle un appareil photo ?", "Jean adore voyager.", ["Jean fait des photos au travail.", "Jean l'a demandé."], "« un appareil photo, parce qu'il adore voyager »."),
        q("Pour participer au cadeau, on peut…", "donner la somme qu'on veut à Sophie", ["donner vingt euros à Claire", "acheter le cadeau avec Jean"], "« donner de l'argent à Sophie » và « Il n'y a pas de somme obligatoire »."),
        q("Qu'est-ce qu'il faut faire avant lundi ?", "dire à Claire si on vient", ["apporter une boisson", "donner l'argent pour le cadeau"], "« Répondez-moi avant lundi pour me dire si vous venez »: góp tiền là trước thứ Tư."),
      ] },
    { id: "nhapmuqwmabx00m", title: "Le programme d'une maison de quartier", consigne: "<p>Vous lisez le programme de la maison de quartier. Lisez-le, puis répondez aux questions.</p>",
      readingText: p(
        b("Maison de quartier des Lilas : programme d'octobre"),
        `${b("Atelier cuisine du monde")} : le mercredi de 18 h à 20 h. Chaque semaine, un habitant présente une recette de son pays. Participation : 5 € (ingrédients compris). Inscription obligatoire à l'accueil.`,
        `${b("Club de lecture")} : le premier samedi du mois, à 10 h. Gratuit. Ce mois-ci, on parle d'un roman policier. Café et croissants offerts.`,
        `${b("Cours d'informatique pour débutants")} : le lundi et le jeudi de 14 h à 16 h. Apprenez à envoyer un courriel et à faire des démarches en ligne. 30 € pour le mois. Apportez votre ordinateur portable si vous en avez un.`,
        `${b("Sortie au marché de producteurs")} : dimanche 19 octobre, départ à 8 h 30 devant la maison de quartier. Transport en minibus : 3 €. Places limitées à 12 personnes.`,
        "Accueil ouvert du mardi au samedi, de 9 h à 18 h. Téléphone : 04 72 00 00 00."),
      cau: [
        q("À l'atelier cuisine du monde, chaque semaine…", "un habitant montre une recette de son pays", ["un chef prépare un repas français", "on achète des produits au marché"], "« un habitant présente une recette de son pays »."),
        q("Pour l'atelier cuisine, il faut…", "s'inscrire à l'accueil", ["apporter les ingrédients", "payer 30 €"], "« Inscription obligatoire à l'accueil » và giá 5 € đã gồm nguyên liệu."),
        q("Le club de lecture a lieu…", "une fois par mois", ["chaque mercredi soir", "le lundi et le jeudi"], "« le premier samedi du mois »."),
        q("Au cours d'informatique, on apprend à…", "envoyer un courriel", ["réparer un ordinateur", "créer un site internet"], "« Apprenez à envoyer un courriel »."),
        q("Pour la sortie au marché, le rendez-vous est…", "devant la maison de quartier", ["devant le marché", "à la gare"], "« départ à 8 h 30 devant la maison de quartier »."),
        q("On peut aller à l'accueil…", "le samedi", ["le lundi", "le dimanche"], "« Accueil ouvert du mardi au samedi »."),
      ] },
    { id: "nhapmur4rwiy015", title: "Un jardin sur le toit de l'école", consigne: "<p>Vous lisez cet article dans le journal de votre ville. Lisez-le, puis répondez aux questions.</p>",
      readingText: p(
        b("Un jardin sur le toit de l'école"),
        "Depuis le mois de mars, les élèves de l'école Jules-Ferry, à Nantes, ont un jardin sur le toit de leur école. L'idée vient de Mme Benali, professeure de sciences : « Les enfants habitent en ville et beaucoup ne savent pas comment poussent les légumes. »",
        "Chaque classe s'occupe d'une partie du jardin. Les élèves plantent des tomates, des salades et des fraises. Ils arrosent les plantes deux fois par semaine, le mardi et le vendredi. Pendant les vacances d'été, ce sont les parents qui viennent arroser.",
        "En juin, les élèves ont récolté plus de trente kilos de légumes. La cantine de l'école les a utilisés pour préparer les repas. « Les enfants mangent plus de légumes quand ils les ont plantés eux-mêmes », explique le cuisinier, M. Garnier.",
        "Le projet a coûté 4 000 euros, payés par la mairie. L'année prochaine, l'école veut installer des ruches pour avoir du miel."),
      cau: [
        q("Qui a eu l'idée du jardin ?", "une professeure de l'école", ["le cuisinier de l'école", "les parents d'élèves"], "« L'idée vient de Mme Benali, professeure de sciences »."),
        v("Les élèves arrosent les plantes tous les jours.", false, "« Ils arrosent les plantes deux fois par semaine, le mardi et le vendredi »."),
        q("Pendant les vacances d'été, le jardin est arrosé par…", "les parents", ["les professeurs", "le cuisinier"], "« ce sont les parents qui viennent arroser »."),
        q("Qu'est-ce qu'on a fait avec les légumes récoltés ?", "On les a mangés à la cantine.", ["On les a vendus au marché.", "On les a donnés aux familles."], "« La cantine de l'école les a utilisés pour préparer les repas »."),
        v("D'après le cuisinier, les enfants mangent plus de légumes grâce au jardin.", true, "« Les enfants mangent plus de légumes quand ils les ont plantés eux-mêmes »."),
        v("Ce sont les parents qui ont payé le projet.", false, "« Le projet a coûté 4 000 euros, payés par la mairie »."),
      ] },
  ],
});
