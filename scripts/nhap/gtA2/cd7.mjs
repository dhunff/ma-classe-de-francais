/* Bài tập Chủ đề 7 Giáo trình A2: Études et travail. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/a2/docCd7KyNang.js, đừng chép lại ở đây. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/a2/docCd7KyNang.js";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const thoai = (k) => HOI_THOAI[k].luot.map((l) => `<p><strong>${l.ai} :</strong> ${l.fr}</p>`).join("");
const thu = (de, a, objet, ds) => `<p><strong>De :</strong> ${de}<br /><strong>À :</strong> ${a}<br /><strong>Objet :</strong> ${objet}</p>` + ds.map((x) => `<p>${x}</p>`).join("");

export default ({ them, q, d, v, g }) => {
  const M = "a2-cd7-";
  /* ── Từ vựng ── */
  them({ id: "gta2cd7tv1", bai: M + "tv-thu-tu", ten: "Từ vựng: thư từ", consigne: HON, cau: () => [
    g("Associez chaque situation à une partie du courriel.", ["Vous dites de quoi parle le message.", "Vous ajoutez votre CV.", "Vous saluez une personne inconnue.", "Vous terminez poliment."], ["Cordialement", "la pièce jointe", "l'objet", "la boîte aux lettres", "Madame, Monsieur,"], [2, 1, 4, 0]),
    q("La personne qui envoie une lettre, c'est :", "l'expéditeur", ["le destinataire", "le facteur"]),
    q("Je vous remercie ___ votre aide.", "de", ["à", "par"]),
    q("À la fin d'un mail à un ami, on écrit :", "Bises", ["Cordialement, Monsieur", "Madame, Monsieur,"]),
    q("Tu as répondu ___ sa lettre ?", "à", ["de", "pour"]),
    d("N'oublie pas d'écrire l'___ du mail. (tiêu đề)", "objet"),
    d("J'ai ___ ton message hier soir. (nhận được, quá khứ)", "reçu"),
    d("Les photos sont en pièce ___ . (đính kèm)", "jointe"),
    d("Je vais ___ un courriel à la directrice. (gửi)", "envoyer"),
    d("Je m'___ pour mon retard. (xin lỗi, hiện tại)", "excuse"),
  ] });
  them({ id: "gta2cd7tv2", bai: M + "tv-nghe", dt: "TP", ten: "Từ vựng: nghề nghiệp", consigne: HON, cau: () => [
    g("Qui dit chaque phrase ?", ["« Vos factures sont prêtes. »", "« Je vous les coupe court ? »", "« Votre ordinateur marche de nouveau. »", "« Je vais vous défendre devant le juge. »"], ["une avocate", "un comptable", "un facteur", "une coiffeuse", "un informaticien"], [1, 3, 4, 0]),
    q("Mon frère est ___ .", "ingénieur", ["un ingénieur", "l'ingénieur"], "Sau être, nghề không có mạo từ."),
    q("C'est ___ avocate.", "une très bonne", ["très bonne", "la très bonne"], "Có tính từ thì dùng c'est un, c'est une."),
    q("Elle travaille seulement le matin. Elle est :", "à temps partiel", ["à temps plein", "à la retraite"]),
    q("À soixante-sept ans, il ne travaille plus. Il est :", "à la retraite", ["fonctionnaire", "patron"]),
    d("Dans cette ___ , on fabrique des vélos. (nhà máy)", "usine"),
    d("Quel est votre ___ ? Je suis boulanger. (nghề)", "métier"),
    d("La ___ connaît tous ses employés. (bà chủ)", "patronne"),
    d("Elle ___ bien sa vie : elle a un bon salaire. (kiếm sống, hiện tại)", "gagne"),
    d("Je travaille ___ serveur dans un café. (làm nghề)", "comme"),
  ] });
  them({ id: "gta2cd7tv3", bai: M + "tv-tim-viec", dt: "TP", ten: "Từ vựng: tìm việc", consigne: HON, cau: () => [
    g("Mettez chaque action avec le bon document ou le bon moment.", ["On y lit les postes libres.", "On y écrit ses diplômes et ses expériences.", "On y explique pourquoi on veut le poste.", "On le signe avant de commencer."], ["un contrat", "une lettre de motivation", "un salaire", "une offre d'emploi", "un CV"], [3, 4, 1, 0]),
    q("Il n'a plus de travail depuis juin. Il est :", "au chômage", ["en congé", "en réunion"]),
    q("Le restaurant ___ deux cuisiniers.", "embauche", ["emprunte", "emmène"]),
    q("L'argent qu'on reçoit chaque mois pour son travail, c'est :", "le salaire", ["le stage", "le poste"]),
    q("Un étudiant qui travaille deux mois pour apprendre fait :", "un stage", ["un congé", "un diplôme"]),
    d("Vous avez de l'___ dans la vente ? Oui, trois ans. (kinh nghiệm)", "expérience"),
    d("Elle a un ___ d'infirmière. (bằng cấp)", "diplôme"),
    d("J'ai un ___ d'embauche demain, j'ai le trac ! (buổi phỏng vấn)", "entretien"),
    d("Le ___ est libre à partir de mars. (vị trí công việc)", "poste"),
    d("Nous avons bien reçu votre ___ . (hồ sơ ứng tuyển)", "candidature"),
  ] });
  them({ id: "gta2cd7tv4", bai: M + "tv-cong-so", dt: "TP", ten: "Từ vựng: công sở", consigne: HON, cau: () => [
    g("Associez chaque problème à une réaction.", ["L'imprimante est en panne.", "Je suis débordée.", "Je suis fatigué, il est dix heures et demie.", "Je veux travailler chez moi le lundi."], ["Demande un jour de télétravail.", "Prends l'ascenseur.", "Donne-moi un de tes dossiers.", "On fait une pause ?", "Va photocopier au troisième étage."], [4, 2, 3, 0]),
    q("Une personne qui travaille avec moi, c'est :", "un collègue", ["un client", "un destinataire"]),
    q("Je m'occupe ___ clients étrangers.", "des", ["aux", "les"]),
    q("Il est en vacances cette semaine : il a pris :", "un congé", ["une tâche", "une réunion"]),
    q("« Je suis débordé » veut dire :", "J'ai trop de travail.", ["Je n'ai rien à faire.", "Je change de bureau."]),
    d("La ___ a duré deux heures et tout le monde a parlé. (cuộc họp)", "réunion"),
    d("L'___ n'a plus de papier. (máy in)", "imprimante"),
    d("Où est le ___ de monsieur Petit ? (hồ sơ)", "dossier"),
    d("Mes ___ changent : cette semaine, je finis à vingt heures. (giờ làm việc)", "horaires"),
    d("Mon ___ est au quatrième étage, à côté de l'ascenseur. (văn phòng)", "bureau"),
  ] });
  them({ id: "gta2cd7tv5", bai: M + "tv-hen-gap", dt: "TP", ten: "Từ vựng: hẹn gặp", consigne: HON, cau: () => [
    g("Associez chaque verbe à une phrase.", ["fixer", "annuler", "reporter", "confirmer"], ["On ne se verra pas, désolé.", "Oui, c'est bien demain à neuf heures.", "Disons lundi à dix heures.", "Je note votre nom sur la porte.", "Mardi, c'est impossible. Et jeudi ?"], [2, 0, 4, 1]),
    q("Elle arrive toujours à l'heure. Elle est :", "ponctuelle", ["disponible", "prise"]),
    q("Quinze heures, ça vous ___ ?", "convient", ["confirme", "annule"]),
    q("J'écris tous mes rendez-vous dans mon :", "agenda", ["contrat", "bulletin"]),
    q("« Patientez un instant » veut dire :", "Attendez un peu.", ["Revenez demain.", "Parlez moins fort."]),
    d("Je voudrais fixer un ___ avec le directeur. (cuộc hẹn)", "rendez-vous"),
    d("Êtes-vous ___ jeudi matin ? (rảnh)", "disponible|libre"),
    d("Madame Roy est absente. Voulez-vous laisser un ___ ? (lời nhắn)", "message"),
    d("Je ne peux pas venir, j'ai un ___ . (việc đột xuất)", "empêchement"),
    d("Désolé, mardi je suis ___ toute la journée. (bận, đã có hẹn)", "pris|prise|occupé|occupée"),
  ] });
  them({ id: "gta2cd7tv6", bai: M + "tv-truong", dt: "JR", ten: "Từ vựng: trường học", consigne: HON, cau: () => [
    g("Où vas-tu dans chaque situation ?", ["C'est la récréation.", "Le prof est absent.", "Il est midi et tu as faim.", "Tu cherches un roman."], ["à la cantine", "dans la cour", "au stade", "à la bibliothèque", "en salle de permanence"], [1, 4, 0, 3]),
    q("Après le collège, on va :", "au lycée", ["à l'école primaire", "en sixième"]),
    q("Le papier avec toutes tes notes du trimestre, c'est :", "le bulletin", ["l'emploi du temps", "le cahier de textes"]),
    q("L'élève qui parle pour toute la classe, c'est :", "le délégué", ["le surveillant", "le directeur"]),
    q("En France, 18 sur 20, c'est :", "une très bonne note", ["une mauvaise note", "la plus petite note"]),
    d("J'ai regardé mon emploi du ___ : on finit à quinze heures. (thời khoá biểu)", "temps"),
    d("Demain, on a un ___ de maths. Je dois réviser ! (bài kiểm tra)", "contrôle"),
    d("La ___ dure un quart d'heure : on joue au ballon. (giờ ra chơi)", "récréation|récré"),
    d("Le ___ ferme la grille à huit heures. (giám thị)", "surveillant"),
    d("J'ai eu une bonne ___ en histoire. (điểm)", "note"),
  ] });
  them({ id: "gta2cd7tv7", bai: M + "tv-mon-hoc", dt: "JR", ten: "Từ vựng: môn học", consigne: HON, cau: () => [
    g("Associez chaque activité à une matière.", ["On étudie la carte de l'Asie.", "On peint un paysage.", "On court dans le gymnase.", "On fait des divisions."], ["les arts plastiques", "les maths", "la musique", "l'histoire-géo", "l'EPS"], [3, 0, 4, 1]),
    q("Je suis bon ___ sciences.", "en", ["aux", "de"]),
    q("« J'ai réussi mon examen » veut dire :", "J'ai eu une note suffisante.", ["Je vais avoir un examen.", "J'ai oublié mon examen."]),
    q("Pour bien connaître un poème, je l'apprends :", "par cœur", ["par hasard", "par terre"]),
    q("Avant, il avait 8 sur 20. Maintenant, il a 14. Il a fait :", "des progrès", ["des devoirs", "des contrôles"]),
    d("Quelle est ta ___ préférée ? La biologie ! (môn học)", "matière"),
    d("Je dois ___ ma leçon avant le contrôle. (ôn lại)", "réviser|revoir"),
    d("Notre ___ sur les volcans a duré dix minutes. (bài thuyết trình)", "exposé"),
    d("Je suis ___ en dessin : mes chats ont l'air de vaches ! (dốt, kém)", "nul|nulle|mauvais|mauvaise"),
    d("L'anglais est ma première ___ vivante. (ngoại ngữ)", "langue"),
  ] });
  them({ id: "gta2cd7tv8", bai: M + "tv-huong-nghiep", dt: "JR", ten: "Từ vựng: nghề mơ ước", consigne: HON, cau: () => [
    g("Quel métier pour chaque personne ?", ["Tu aimes les animaux.", "Tu aimes dessiner des maisons.", "Tu aimes écrire et poser des questions.", "Tu es courageux et tu veux aider les gens en danger."], ["architecte", "pompier", "serveur", "vétérinaire", "journaliste"], [3, 0, 4, 1]),
    q("Je veux devenir ___ .", "pilote", ["un pilote", "le pilote"], "Sau devenir, nghề không có mạo từ."),
    q("Après le lycée, beaucoup d'élèves vont :", "à l'université", ["au collège", "en sixième"]),
    q("« Avoir le trac », c'est :", "avoir peur avant de parler", ["avoir trop chaud", "avoir une bonne idée"]),
    q("« Tu es doué pour la musique » veut dire :", "Tu apprends la musique facilement.", ["Tu n'aimes pas la musique.", "Tu dois faire de la musique."]),
    d("Plus ___ , je serai architecte. (sau này)", "tard"),
    d("J'ai fait un ___ d'observation dans une ferme. (kỳ thực tế)", "stage"),
    d("Mon ___ , c'est de voyager dans l'espace. (ước mơ)", "rêve"),
    d("Les ___ de médecine sont longues. (việc học, ngành học)", "études"),
    d("Quel ___ veux-tu faire ? (nghề)", "métier"),
  ] });
  them({ id: "gta2cd7tv9", bai: M + "tv-xin-phep", dt: "JR", ten: "Từ vựng: xin phép thầy cô", consigne: HON, cau: () => [
    g("Que dis-tu dans chaque situation ?", ["Tu n'as pas compris.", "Tu arrives en retard.", "Tu n'as pas de stylo.", "Tu n'as pas fini ton devoir."], ["Je peux emprunter ton stylo ?", "Je pourrais le rendre demain ?", "Vous pouvez répéter ?", "Bonnes vacances !", "Excusez-moi, j'ai raté mon bus."], [2, 4, 0, 1]),
    q("Avant de parler en classe, on lève :", "la main", ["la voix", "le pied"]),
    q("Hugo n'est pas là aujourd'hui. Il est :", "absent", ["en retard", "puni"]),
    q("« Tu me prêtes ta règle ? » veut dire :", "Je peux utiliser ta règle ?", ["Tu veux ma règle ?", "Tu as perdu ta règle ?"]),
    q("Le professeur me permet ___ sortir.", "de", ["à", "pour"]),
    d("Je suis en ___ : mon réveil n'a pas sonné. (muộn)", "retard"),
    d("Ma mère a écrit un mot d'___ pour le professeur. (xin phép, xin lỗi)", "excuse"),
    d("Je peux ___ aux toilettes, s'il vous plaît ? (đi)", "aller"),
    d("Vous devez ___ votre devoir lundi. (nộp)", "rendre"),
    d("Arrêtez de ___ et écoutez ! (nói chuyện riêng)", "bavarder|parler"),
  ] });

  /* ── Ngữ pháp ── */
  let N = M + "np-lich-su";
  them({ id: "gta2cd7np11", bai: N, ten: "Conditionnel lịch sự: chọn", consigne: CHON, cau: () => [
    q("Dans une boulangerie. Bonjour, je ___ deux croissants.", "voudrais", ["voudrai", "voulais"]),
    q("Excusez-moi, madame, ___ m'aider ?", "pourriez-vous", ["pourrez-tu", "pouviez-vous"]),
    q("Tu es fatigué. Tu ___ te coucher tôt.", "devrais", ["devras à", "devrais de"]),
    q("Nous ___ visiter votre école.", "aimerions", ["aimerons bien de", "aimerions de"]),
    q("Quelle demande est la plus polie ?", "Auriez-vous un stylo, s'il vous plaît ?", ["Vous avez un stylo ?", "Donnez-moi un stylo."]),
    q("« On pourrait manger ensemble » est :", "une proposition", ["un ordre", "un souvenir"]),
    q("« Tu devrais écrire au directeur » est :", "un conseil", ["une interdiction", "une excuse"]),
    q("Quelle phrase parle du futur et n'est pas une demande polie ?", "Je pourrai venir demain.", ["Je pourrais entrer ?", "Je voudrais entrer."], "Đuôi -ai là tương lai, đuôi -ais là lịch sự."),
  ] });
  them({ id: "gta2cd7np12", bai: N, ten: "Conditionnel lịch sự: chia động từ", consigne: ["Mettez le verbe au conditionnel de politesse.", "Chia động từ ở conditionnel lịch sự."], cau: () => [
    d("Je ___ parler à madame Roy, s'il vous plaît. (vouloir)", "voudrais"),
    d("___-vous répéter votre nom ? (pouvoir)", "Pourriez"),
    d("Tu ___ appeler tes parents. (devoir)", "devrais"),
    d("Mes parents ___ vous rencontrer. (aimer)", "aimeraient"),
    d("___-vous une minute, monsieur ? (avoir)", "Auriez"),
    d("Nous ___ un renseignement. (vouloir)", "voudrions"),
    d("On ___ faire une pause. (pouvoir)", "pourrait"),
    d("Est-ce que tu ___ un crayon ? (avoir)", "aurais"),
  ] });
  them({ id: "gta2cd7np13", bai: N, ten: "Nói lại cho lịch sự hơn", consigne: ["Dites la même chose plus poliment, avec le conditionnel. Écrivez toute la phrase.", "Nói lại lịch sự hơn bằng conditionnel. Viết cả câu."], cau: () => [
    d("Je veux un café. → ___", "Je voudrais un café.|Je voudrais un café|J'aimerais un café.|J'aimerais un café", "", true),
    d("Vous pouvez m'aider ? → ___", "Vous pourriez m'aider ?|Vous pourriez m'aider|Pourriez-vous m'aider ?|Pourriez-vous m'aider", "", true),
    d("Tu dois te reposer. → ___", "Tu devrais te reposer.|Tu devrais te reposer", "", true),
    d("Nous voulons une table. → ___", "Nous voudrions une table.|Nous voudrions une table", "", true),
    d("Avez-vous un plan ? → ___", "Auriez-vous un plan ?|Auriez-vous un plan", "", true),
    d("Tu peux fermer la porte ? → ___", "Tu pourrais fermer la porte ?|Tu pourrais fermer la porte|Pourrais-tu fermer la porte ?|Pourrais-tu fermer la porte", "", true),
  ] });
  them({ id: "gta2cd7np14", bai: N, ten: "Viết: xin thông tin một khoá học", consigne: VIET, cau: () => [
    v("Vous voulez suivre un cours (cuisine, informatique, musique...). Écrivez à l'école pour demander des renseignements : les horaires, le prix, le niveau, l'inscription. Utilisez au moins quatre verbes au conditionnel. (60 mots minimum)", "Madame, Monsieur, j'ai vu votre annonce et je voudrais suivre votre cours de pâtisserie. Pourriez-vous me donner quelques renseignements ? J'aimerais connaître les horaires, parce que je travaille jusqu'à dix-huit heures. Auriez-vous un cours le samedi matin ? Je suis débutante et je n'ai jamais fait de gâteau compliqué. Combien coûte le trimestre ? Enfin, est-ce que je pourrais m'inscrire sur Internet ? Je vous remercie d'avance de votre réponse. Cordialement, Lan Phạm"),
  ] });

  N = M + "np-que";
  them({ id: "gta2cd7np21", bai: N, ten: "Qui, que, où: chọn", consigne: CHON, cau: () => [
    q("Le collègue ___ travaille avec moi est belge.", "qui", ["que", "où"]),
    q("Le collègue ___ je préfère est belge.", "que", ["qui", "où"]),
    q("Voici la salle ___ nous avons cours.", "où", ["que", "qui"]),
    q("C'est un métier ___ elle adore.", "qu'", ["que", "qui"], "que rút gọn trước nguyên âm."),
    q("Les élèves ___ ont fini peuvent sortir.", "qui", ["que", "qu'"]),
    q("Je me souviens du jour ___ j'ai signé mon contrat.", "où", ["quand", "qui"], "Với thời gian, đại từ quan hệ là où."),
    q("Quelle phrase est correcte ?", "Le livre que je lis est drôle.", ["Le livre je lis est drôle.", "Le livre que je le lis est drôle."]),
    q("La lettre que j'ai ___ est dans ton sac.", "écrite", ["écrit", "écrire"], "Phân từ hợp với « la lettre » đứng trước que."),
  ] });
  them({ id: "gta2cd7np22", bai: N, ten: "Qui, que, où: điền", consigne: ["Complétez avec « qui », « que », « qu' » ou « où ».", "Điền « qui », « que », « qu' » hoặc « où »."], cau: () => [
    d("J'ai une voisine ___ est avocate.", "qui"),
    d("Montre-moi le dossier ___ tu as préparé.", "que"),
    d("L'usine ___ travaille mon père ferme en août.", "où"),
    d("La matière ___ il préfère, c'est la musique.", "qu'"),
    d("Le train ___ arrive vient de Lille.", "qui"),
    d("Les photos ___ vous m'avez envoyées sont superbes.", "que"),
    d("Le café ___ nous nous retrouvons est très calme.", "où"),
    d("Merci pour les conseils ___ m'ont beaucoup aidé.", "qui"),
  ] });
  them({ id: "gta2cd7np23", bai: N, ten: "Nối hai câu bằng qui, que, où", consigne: ["Faites une seule phrase avec « qui », « que » ou « où ». Complétez.", "Nối thành một câu bằng « qui », « que » hoặc « où ». Điền phần còn thiếu."], cau: () => [
    d("C'est un stage. Ce stage dure un mois. → C'est un stage ___ un mois.", "qui dure"),
    d("C'est un professeur. J'aime ce professeur. → C'est un professeur ___ .", "que j'aime"),
    d("C'est une ville. J'habite dans cette ville. → C'est une ville ___ .", "où j'habite"),
    d("Voici une collègue. Elle parle chinois. → Voici une collègue ___ chinois.", "qui parle"),
    d("J'ai un ordinateur. Tu connais cet ordinateur. → J'ai un ordinateur ___ .", "que tu connais"),
    d("C'est un poste. Il cherche ce poste. → C'est un poste ___ .", "qu'il cherche"),
  ] });
  them({ id: "gta2cd7np24", bai: N, ten: "Viết: người và nơi quan trọng", consigne: VIET, cau: () => [
    v("Présentez une personne et un endroit importants dans vos études ou votre travail. Utilisez au moins deux fois « qui », deux fois « que » et une fois « où ». (60 mots minimum)", "Monsieur Quang est le professeur que j'ai le plus aimé au lycée. C'est un homme calme qui explique tout avec des dessins. Les exercices qu'il nous donnait étaient difficiles, mais amusants. Après les cours, nous allions dans une petite bibliothèque où il y avait toujours du silence. Dans cet endroit, j'ai commencé à aimer les maths. Aujourd'hui, je suis ingénieur et j'ai encore le livre qui était toujours sur son bureau. Il me l'a offert le dernier jour."),
  ] });

  N = M + "np-cau-hoi";
  them({ id: "gta2cd7np31", bai: N, ten: "Quel, lequel, đảo ngữ: chọn", consigne: CHON, cau: () => [
    q("___ est votre profession ?", "Quelle", ["Quel", "Laquelle"]),
    q("J'ai deux stylos. ___ veux-tu ?", "Lequel", ["Quel", "Laquelle"]),
    q("___ langues parlez-vous ?", "Quelles", ["Quels", "Lesquelles"]),
    q("Voici trois photos. ___ préfères-tu ?", "Laquelle", ["Quelle", "Lequel"]),
    q("Votre fille ___ au lycée ?", "va-t-elle", ["va-elle", "va-t-il"]),
    q("Où ___ ?", "travaillez-vous", ["est-ce que travaillez-vous", "vous travaillez-vous"]),
    q("Le poste ___ libre ?", "est-il", ["est-t-il", "est-ce il"]),
    q("___ votre CV ?", "Avez-vous envoyé", ["Avez envoyé vous", "Envoyé avez-vous"]),
  ] });
  them({ id: "gta2cd7np32", bai: N, ten: "Quel và lequel: điền", consigne: ["Complétez avec une forme de « quel » ou de « lequel ».", "Điền một dạng của « quel » hoặc « lequel »."], cau: () => [
    d("À ___ heure commence la réunion ?", "quelle"),
    d("___ jour de la semaine préférez-vous ?", "Quel"),
    d("___ sont tes matières préférées ?", "Quelles"),
    d("Il y a deux bureaux libres. ___ choisissez-vous ?", "Lequel"),
    d("___ de ces deux robes est la moins chère ?", "Laquelle"),
    d("Tu as lu des romans français ? ___ ?", "Lesquels"),
    d("___ documents faut-il apporter ?", "Quels"),
    d("Dans ___ ville avez-vous étudié ?", "quelle", "ville giống cái."),
  ] });
  them({ id: "gta2cd7np33", bai: N, ten: "Đảo ngữ: viết lại câu hỏi", consigne: ["Posez la question avec l'inversion. Écrivez toute la phrase.", "Đặt câu hỏi bằng đảo ngữ. Viết cả câu."], cau: () => [
    d("Vous habitez ici ? → ___", "Habitez-vous ici ?|Habitez-vous ici", "", true),
    d("Est-ce que tu as un stage ? → ___", "As-tu un stage ?|As-tu un stage", "", true),
    d("Elle parle anglais ? → ___", "Parle-t-elle anglais ?|Parle-t-elle anglais", "Thêm -t- giữa hai nguyên âm.", true),
    d("Pourquoi est-ce que vous partez ? → ___", "Pourquoi partez-vous ?|Pourquoi partez-vous", "", true),
    d("Il a fini ? → ___", "A-t-il fini ?|A-t-il fini", "", true),
    d("Vous avez compris ? → ___", "Avez-vous compris ?|Avez-vous compris", "", true),
  ] });
  them({ id: "gta2cd7np34", bai: N, ten: "Viết: câu hỏi cho một buổi phỏng vấn", consigne: VIET, cau: () => [
    v("Vous préparez l'interview d'une personne qui a un métier intéressant. Écrivez un message à cette personne : présentez-vous et posez au moins six questions, avec « quel », « lequel » et l'inversion. (60 mots minimum)", "Bonjour Madame, je m'appelle Trang et je prépare un article sur les métiers de la mer. Pourriez-vous répondre à mes questions ? Quel est votre métier exactement ? Depuis quand travaillez-vous sur un bateau ? Quelles études avez-vous faites ? À quelle heure vous levez-vous ? Vous avez visité beaucoup de ports : lequel préférez-vous ? Votre famille est-elle parfois inquiète ? Enfin, pourriez-vous donner un conseil aux jeunes ? Je vous remercie de votre aide. Cordialement, Trang"),
  ] });

  N = M + "np-ce-mon";
  them({ id: "gta2cd7np41", bai: N, ten: "Ce, cet, mon, son, leur: chọn", consigne: CHON, cau: () => [
    q("___ ordinateur est en panne.", "Cet", ["Ce", "Cette"]),
    q("___ école a deux cents élèves.", "Mon", ["Ma", "Mes"], "Trước nguyên âm: mon, dù école giống cái."),
    q("Paul téléphone à ___ mère.", "sa", ["son", "leur"], "Hợp với mère, không hợp với Paul."),
    q("Mes voisins promènent ___ chien.", "leur", ["leurs", "son"]),
    q("Tu as fini ___ exercices ?", "ces", ["cet", "cettes"]),
    q("À qui est ce sac ? Il est ___ Julie.", "à", ["de la", "pour"]),
    q("Monsieur, vous avez oublié ___ clés !", "vos", ["votre", "leurs"]),
    q("Je préfère ce bureau-ci à ce bureau-___ .", "là", ["y", "ça"]),
  ] });
  them({ id: "gta2cd7np42", bai: N, ten: "Ce, cet, cette, ces: điền", consigne: ["Complétez avec « ce », « cet », « cette » ou « ces ».", "Điền « ce », « cet », « cette » hoặc « ces »."], cau: () => [
    d("___ réunion est trop longue.", "Cette"),
    d("___ hôtel cherche une réceptionniste.", "Cet"),
    d("___ métier est dangereux.", "Ce"),
    d("Je dois lire ___ trois dossiers avant midi.", "ces"),
    d("Qui est ___ homme avec un chapeau ?", "cet"),
    d("J'ai un contrôle ___ après-midi.", "cet|cette", "après-midi dùng được cả hai giống."),
  ] });
  them({ id: "gta2cd7np43", bai: N, ten: "Tính từ sở hữu: điền", consigne: ["Complétez avec l'adjectif possessif qui convient.", "Điền tính từ sở hữu thích hợp."], cau: () => [
    d("J'ai perdu ___ téléphone et je ne peux appeler personne. (của tôi)", "mon"),
    d("Marie part en vacances avec ___ père. (của cô ấy)", "son"),
    d("Les élèves rangent ___ affaires. (của họ)", "leurs"),
    d("Nous avons vendu ___ maison. (của chúng tôi)", "notre"),
    d("Thomas a oublié ___ adresse mail ! (của anh ấy)", "son", "adresse giống cái, nhưng bắt đầu bằng nguyên âm."),
    d("Madame, voici ___ contrat. (của bà)", "votre"),
    d("Tu viens avec ___ parents ? (của bạn)", "tes"),
    d("Les Martin adorent ___ nouvelle voiture. (của họ)", "leur"),
  ] });
  them({ id: "gta2cd7np44", bai: N, ten: "Viết: tả một căn phòng và đồ vật của ai", consigne: VIET, cau: () => [
    v("Décrivez un bureau, une salle de classe ou une chambre que plusieurs personnes partagent. À qui est chaque objet ? Utilisez au moins trois adjectifs démonstratifs et cinq possessifs. (60 mots minimum)", "Je partage ma chambre avec mes deux frères. Ce bureau, près de la fenêtre, est à moi : il y a mes livres et mon ordinateur. Cette grande armoire est à nous trois, mais Tuấn y met toutes ses chaussures ! Cet aquarium est à Minh. Ses poissons s'appellent Sel et Poivre. Ces affiches sur le mur sont à Tuấn aussi, il adore son équipe de basket. Nos parents n'entrent jamais : leur chambre est toujours rangée, la nôtre est un vrai marché !"),
  ] });

  N = M + "np-le-mien";
  them({ id: "gta2cd7np51", bai: N, ten: "Le mien, la tienne: chọn", consigne: CHON, cau: () => [
    q("Ce stylo est à toi ? Non, ___ est bleu.", "le mien", ["la mienne", "mon"]),
    q("Ma chaise est neuve. Et ___ ?", "la tienne", ["le tien", "ta"]),
    q("Paul a ses clés, mais Léa cherche ___ .", "les siennes", ["les siens", "la sienne"], "clés giống cái, số nhiều."),
    q("Voici mon numéro. Donnez-moi ___ .", "le vôtre", ["votre", "le votre"], "Đại từ có mạo từ và dấu mũ ô."),
    q("Mes parents sont sévères. ___ aussi ?", "Les tiens", ["Les tiennes", "Tes"]),
    q("Ils ont une grande salle, mais ___ est plus claire.", "la nôtre", ["notre", "le nôtre"]),
    q("Dans « La mienne est en panne », on peut parler :", "d'une imprimante", ["d'un ordinateur", "de deux téléphones"]),
    q("Quelle phrase est correcte ?", "C'est mon sac.", ["C'est le mien sac.", "C'est mien sac."]),
  ] });
  them({ id: "gta2cd7np52", bai: N, ten: "Đại từ sở hữu: điền", consigne: ["Remplacez les mots entre crochets par un pronom possessif.", "Thay phần trong ngoặc vuông bằng đại từ sở hữu."], cau: () => [
    d("Ton bureau est grand, [mon bureau] est petit. → ___ est petit.", "Le mien"),
    d("Ma note est bonne. Et [ta note] ? → Et ___ ?", "la tienne"),
    d("J'ai fini mes devoirs et Zoé a fini [ses devoirs]. → Zoé a fini ___ .", "les siens"),
    d("Voici mes photos. Montre-moi [tes photos]. → Montre-moi ___ .", "les tiennes"),
    d("Votre jardin est beau. [Notre jardin] est sec. → ___ est sec.", "Le nôtre"),
    d("Ma voiture est vieille, [leur voiture] est neuve. → ___ est neuve.", "La leur"),
    d("Mon stage dure un mois. Et [votre stage] ? → Et ___ ?", "le vôtre"),
    d("Tes collègues sont calmes, [mes collègues] chantent. → ___ chantent.", "Les miens|Les miennes"),
  ] });
  them({ id: "gta2cd7np53", bai: N, ten: "Trả lời bằng đại từ sở hữu", consigne: ["Complétez la réponse avec un pronom possessif.", "Hoàn thành câu trả lời bằng đại từ sở hữu."], cau: () => [
    d("C'est ton vélo ? Oui, c'est ___ .", "le mien"),
    d("C'est la veste de Marc ? Oui, c'est ___ .", "la sienne"),
    d("Ce sont vos valises, monsieur ? Oui, ce sont ___ .", "les miennes|les nôtres"),
    d("Ce sont les cahiers de Julie ? Oui, ce sont ___ .", "les siens"),
    d("C'est le chien de vos voisins ? Oui, c'est ___ .", "le leur"),
    d("C'est ma place ? Oui, c'est ___ .", "la tienne|la vôtre"),
  ] });
  them({ id: "gta2cd7np54", bai: N, ten: "Viết: so sánh hai người", consigne: VIET, cau: () => [
    v("Comparez votre vie de tous les jours avec la vie d'un ami : école ou travail, horaires, chambre, famille... Utilisez au moins quatre pronoms possessifs (le mien, la sienne...). (60 mots minimum)", "Mon ami Vincent habite à Lausanne et nous comparons souvent nos journées. Mon école commence à sept heures, la sienne à huit heures et quart : quelle chance ! Mes professeurs donnent beaucoup de devoirs, les siens un peu moins. Sa chambre est immense, mais la mienne est plus lumineuse. Il a un frère très bruyant. Le mien est calme, parce qu'il a seulement deux mois ! Nos repas sont différents aussi. Je préfère les nôtres, mais j'aimerais goûter son fromage."),
  ] });

  /* ── Giao tiếp ── */
  const ht = (k, dt, ten, cau) => them({ id: `gta2cd7${k}${dt.toLowerCase()}`, bai: M + "giao-tiep", dt, ten, consigne: ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."], van: thoai(k), cau });
  ht("ht1", "TP", "Hội thoại CĐ7, bài 1: phỏng vấn xin việc", () => [
    q("Quel est le métier de Tùng ?", "Réceptionniste", ["Cuisinier", "Professeur de langues"]), q("Pourquoi a-t-il déménagé ?", "Pour suivre sa femme", ["Pour trouver un hôtel", "Pour apprendre le français"]), q("Le travail de nuit est-il un problème pour lui ?", "Non, il connaît déjà", ["Oui, à cause de sa femme", "Oui, sauf le dimanche"]), q("Quand pourra-t-il être libre ?", "Un dimanche sur deux", ["Tous les dimanches", "Le vendredi"]), q("Que va faire madame Garcin ?", "Voir d'autres candidats", ["Signer le contrat", "Appeler l'hôtel de Hội An"]) ]);
  ht("ht2", "TP", "Hội thoại CĐ7, bài 2: dời lịch hẹn", () => [
    q("Pourquoi madame Lopez ne répond-elle pas ?", "Elle est en réunion", ["Elle est à Lyon", "Elle est en congé"]), q("Que veut madame Thảo ?", "Changer la date du rendez-vous", ["Annuler le rendez-vous", "Visiter les bureaux"]), q("Où sera-t-elle mercredi ?", "À Lyon", ["Dans le train de Nantes", "Chez Belvert"]), q("Quel est le nouveau rendez-vous ?", "Jeudi à 11 h", ["Jeudi à 16 h 30", "Mardi à 14 h"]), q("Que va recevoir madame Thảo ?", "Un courriel et un plan", ["Un billet de train", "Un contrat"]) ]);
  ht("ht3", "JR", "Hội thoại CĐ7, bài 1: để quên bài tập", () => [
    q("Où est le devoir de Hân ?", "Dans le bus", ["Chez elle", "Dans son sac"]), q("Qu'est-ce qui s'est passé la semaine dernière ?", "Son frère a dessiné sur sa carte", ["Elle a perdu un livre", "Elle était malade"]), q("Pourquoi madame Colin refuse-t-elle jeudi ?", "Elle corrige mercredi soir", ["Elle est absente jeudi", "Il y a un contrôle"]), q("Quand Hân rendra-t-elle son devoir ?", "Mercredi matin", ["Mercredi soir", "Jeudi"]), q("Quel conseil la prof lui donne-t-elle ?", "Appeler la compagnie de bus", ["Venir à pied", "Travailler avec son frère"]) ]);
  ht("ht4", "JR", "Hội thoại CĐ7, bài 2: chọn nơi đi thực tế", () => [
    q("Où Trúc fera-t-elle son stage ?", "Chez un photographe", ["Dans une clinique", "À la boulangerie"]), q("Quel est le problème de la boulangerie ?", "On commence trop tôt", ["C'est trop loin", "Il n'y a plus de place"]), q("Quel métier Rayan préfère-t-il ?", "Vétérinaire", ["Boulanger", "Photographe"]), q("Comment Trúc va-t-elle l'aider ?", "Elle lui enverra sa lettre", ["Elle téléphonera à la clinique", "Elle parlera à son oncle"]), q("Que doit faire Rayan avec la lettre ?", "Changer un mot", ["La lire en classe", "Ajouter une photo"]) ]);
  them({ id: "gta2cd7gt1", bai: M + "giao-tiep", ten: "Phản ứng đúng tình huống ở trường, chỗ làm", consigne: ["Que dites-vous dans chaque situation ?", "Bạn nói gì trong mỗi tình huống?"], cau: () => [
    q("Vous téléphonez à une entreprise.", "Je voudrais parler à monsieur Roche, s'il vous plaît.", ["Je veux monsieur Roche.", "Monsieur Roche, viens au téléphone !"]),
    q("On vous demande votre nom au téléphone.", "C'est de la part de Minh Lê.", ["C'est le mien.", "Je vous en prie, Minh Lê."]),
    q("Vous ne pouvez plus venir à un rendez-vous.", "Serait-il possible de le reporter ?", ["Je confirme le rendez-vous.", "Vous êtes en retard."]),
    q("Vous n'avez pas entendu la question.", "Pourriez-vous répéter, s'il vous plaît ?", ["Quelle bonne question !", "Pourquoi répétez-vous ?"]),
    q("Un ami est stressé avant un examen.", "Tu devrais te reposer un peu ce soir.", ["Tu voudrais un examen ?", "Félicitations pour ton examen !"]),
    q("On vous invite, mais vous travaillez.", "C'est gentil, mais malheureusement je travaille.", ["Avec plaisir, je travaille !", "Non."]),
    q("Quelqu'un vous a beaucoup aidé au travail.", "Je vous remercie de votre aide.", ["Je vous excuse.", "Vous devriez m'aider."]),
    q("Vous montrez deux salles à un collègue.", "Laquelle préfères-tu ?", ["Lequel préfères-tu ?", "Quelle préfères-tu ?"]),
  ] });

  /* ── Ngữ âm ── */
  them({ id: "gta2cd7na1", bai: M + "ngu-am", ten: "Ngữ âm và chính tả: Chủ đề 7", consigne: CHON, cau: () => [
    q("Quel mot se prononce comme « voudrais » ?", "voudrait", ["voudriez", "voudrions"]),
    q("Dans « Parle-t-elle ? », la lettre « t » :", "se prononce [t]", ["ne se prononce pas", "se prononce [d]"]),
    q("Dans « Prend-elle le bus ? », on entend entre les deux mots :", "[t]", ["[d]", "[z]"], "Khi nối âm, d đọc thành [t]."),
    q("« Quel » et « quelles » :", "se prononcent de la même façon", ["ont une voyelle différente", "ont une fin différente"]),
    q("Dans quel mot n'entend-on pas de voyelle nasale ?", "mienne", ["mien", "bien"]),
    q("Quelle phrase est bien écrite ?", "Ses collègues sont ici.", ["C'est collègues sont ici.", "S'est collègues sont ici."]),
    d("Bonjour, je ___ un renseignement, s'il vous plaît. (vouloir, lịch sự)", "voudrais", "Lịch sự: -ais, không phải -ai."),
    d("Voici mon adresse. Et la ___ , madame ? (của bà)", "vôtre", "Đại từ sở hữu có dấu mũ ô."),
  ] });

  /* ── Đọc hiểu ── */
  const DOC = ["Lisez le texte, puis répondez aux questions.", "Đọc bài rồi trả lời câu hỏi."];
  them({ id: "gta2cd7dh1", bai: M + "doc-hieu", ten: "Đọc: lớp học của người lớn", consigne: DOC, van: van("d1"), cau: () => [
    q("Pourquoi les chaises sont-elles trop basses ?", "Les élèves sont des adultes", ["Les tables sont trop hautes", "Elles sont cassées"]),
    q("Combien coûtent les cours ?", "Rien", ["Deux euros", "Le prix d'un livre"]),
    q("Quel était le métier de Paul ?", "Facteur", ["Professeur de maths", "Informaticien"]),
    q("Pourquoi Karim étudie-t-il ?", "Il veut un autre travail", ["Il aide ses petits-enfants", "Il veut devenir bénévole"]),
    q("Comment Denise se sentait-elle avant ?", "Elle avait honte", ["Elle avait le trac", "Elle était fière"], "« Avoir le trac » là chuyện của Paul."),
    q("Vrai ou faux ? Tout le monde peut commencer les cours tout de suite.", "Faux", ["Vrai"], "« Vingt personnes attendent une place. »"),
    q("Pour enseigner dans l'association, il faut :", "être patient", ["avoir un diplôme", "être à la retraite"]),
  ] });
  them({ id: "gta2cd7dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc: làm việc tại nhà", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Quel est le métier de la narratrice ?", "Traductrice", ["Journaliste", "Directrice"]), q("Que pensent ses amis ?", "Elle se lève tard", ["Elle travaille trop", "Elle s'ennuie"]), q("Qu'a fait le chat ?", "Il a coupé la caméra", ["Il a mangé le goûter", "Il a cassé l'écran"]), q("Où travaille-t-elle maintenant ?", "Dans la chambre", ["Dans la cuisine", "Dans le salon"]), q("Que fait-elle à dix-sept heures ?", "Elle va marcher", ["Elle s'habille", "Elle prend le métro"]), q("Vrai ou faux ? Elle voudrait travailler toujours à la maison.", "Faux", ["Vrai"], "« Je ne voudrais pas non plus rester toujours chez moi. »"), q("Qu'est-ce qu'elle aime le jeudi ?", "Prendre un café avec ses collègues", ["Finir plus tôt", "Travailler en pyjama"]) ] });
  them({ id: "gta2cd7dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc: một tuần ở sở thú", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Combien d'endroits ont répondu non ?", "Deux", ["Huit", "Onze"], "Tám nơi không trả lời, hai nơi từ chối."), q("Qu'a fait l'élève le premier jour ?", "Il a lavé des légumes", ["Il a nourri les lions", "Il a nettoyé les cages"]), q("Qui est Samia ?", "La soigneuse", ["La vétérinaire", "La directrice du zoo"]), q("Qu'est-ce qui s'est passé mercredi ?", "Un animal était malade", ["Une girafe est née", "Le zoo était fermé"]), q("Pourquoi la dame du bus a-t-elle changé de place ?", "L'élève sentait mauvais", ["Il parlait trop fort", "Il avait mal aux bras"]), q("Vrai ou faux ? Samia était contente de son travail.", "Vrai", ["Faux"], "« Tu devrais revenir cet été. »"), q("À la fin, l'élève :", "n'est plus sûr de vouloir être pilote", ["veut toujours être pilote", "ne veut plus travailler avec des animaux"]) ] });

  /* ── Luyện dạng đề ── */
  const V2 = ["Lisez le message et le sujet, puis écrivez votre réponse. Durée conseillée : 20 minutes.", "Đọc tin nhắn và đề bài rồi viết thư trả lời. Thời gian nên dùng: 20 phút."];
  them({ id: "gta2cd7vi1", bai: M + "de-viet-2", ten: "Viết bài 2: chuẩn bị một bức thư trả lời", consigne: CHON, cau: () => [
    q("Vous écrivez au directeur d'une école que vous ne connaissez pas. Vous commencez par :", "Monsieur,", ["Salut !", "Mon cher ami,"]),
    q("Vous avez commencé par « Bonjour Madame, ». Quelle phrase va avec ce début ?", "Pourriez-vous m'envoyer le programme ?", ["Tu peux m'envoyer le programme ?", "Envoie-moi vite le programme !"]),
    q("Quelle phrase refuse poliment une invitation ?", "Je suis désolé, mais je suis déjà pris ce jour-là.", ["Je ne viens pas.", "Je viendrai avec plaisir ce jour-là."]),
    q("Sujet : « Vous remerciez, vous acceptez et vous posez une question. » Quel texte répond à tout ?", "Merci beaucoup ! Je viendrai samedi. Où est la salle ?", ["Merci beaucoup ! Je viendrai samedi, c'est une très bonne idée.", "Je viendrai samedi. À quelle heure ? Et où est la salle ?"], "Hai bài kia thiếu câu hỏi hoặc thiếu lời cảm ơn."),
    q("Quelle phrase propose une autre solution ?", "On pourrait se voir dimanche.", ["Dimanche, j'ai vu Paul.", "Je ne suis pas libre samedi."]),
    q("Quelle fin va avec une lettre à un inconnu ?", "Cordialement,", ["Bises,", "Gros bisous,"]),
  ] });
  them({ id: "gta2cd7vi2tp", bai: M + "de-viet-2", dt: "TP", ten: "Viết bài 2: trả lời lời mời của đồng nghiệp", consigne: V2, cau: () => [
    v("Vous avez reçu ce message : « Bonjour ! Vendredi soir, nous faisons un petit repas pour accueillir Nora, notre nouvelle collègue. Rendez-vous à 19 h 30 chez moi. Vous viendrez ? Pourriez-vous apporter un dessert ? Philippe ». Vous répondez à Philippe : vous le remerciez, vous refusez, vous expliquez pourquoi et vous proposez autre chose. (60 mots minimum)", "Bonjour Philippe, Merci beaucoup pour votre invitation, c'est une très bonne idée d'accueillir Nora comme ça. Malheureusement, je ne pourrai pas venir vendredi soir. Mes parents arrivent de Cần Thơ à vingt heures et je dois aller les chercher à l'aéroport. Je suis vraiment désolée. Mais j'aimerais faire la connaissance de Nora ! On pourrait déjeuner tous ensemble lundi, au petit restaurant à côté du bureau. Et je peux quand même vous donner un gâteau vendredi matin. Bonne soirée à tous ! Cordialement, Thư"),
  ] });
  them({ id: "gta2cd7vi2jr", bai: M + "de-viet-2", dt: "JR", ten: "Viết bài 2: trả lời thư mời của câu lạc bộ", consigne: V2, cau: () => [
    v("Tu as reçu ce message : « Salut ! Mercredi après-midi, le club de théâtre du collège présente son spectacle dans la grande salle. Tu veux venir ? Après, on mangera des gâteaux ! Inès ». Tu réponds à Inès : tu la remercies, tu acceptes et tu poses deux questions sur l'après-midi. (60 mots minimum)", "Salut Inès, Merci beaucoup pour ton invitation ! Je viendrai avec plaisir mercredi. J'adore le théâtre et je ne t'ai jamais vue sur une scène. J'ai deux questions. À quelle heure est-ce que le spectacle commence ? J'ai un cours de piano jusqu'à quatorze heures trente. Et est-ce que je pourrais venir avec ma petite sœur ? Elle est très calme, promis ! Je peux aussi apporter un gâteau au chocolat. Tu as le trac ? Tu devrais bien dormir mardi soir. À mercredi ! Bises, My"),
  ] });
  them({ id: "gta2cd7vi3", bai: M + "de-viet-2", ten: "Viết bài 2: xin lỗi và đề nghị", consigne: ["Lisez le sujet, puis écrivez votre message. Durée conseillée : 20 minutes.", "Đọc đề rồi viết tin nhắn. Thời gian nên dùng: 20 phút."], cau: () => [
    v("Vous avez oublié le rendez-vous d'hier avec un ami français. Vous lui écrivez : vous vous excusez, vous expliquez ce qui s'est passé et vous proposez un nouveau rendez-vous. (60 mots minimum)", "Salut Adrien, Je suis vraiment désolé pour hier ! Je n'ai pas oublié notre amitié, seulement notre rendez-vous. J'avais beaucoup de travail et j'ai cru que nous étions mercredi. Quand j'ai vu tes messages, il était déjà vingt-deux heures. Tu m'as attendu longtemps ? J'ai honte ! On pourrait se voir samedi à midi, au même café. Cette fois, je t'invite et tu choisiras le dessert. J'ai déjà mis trois alarmes sur mon téléphone ! Dis-moi si ça te convient. À samedi, j'espère ! Long"),
  ] });
  const NOI = ["Préparez vos idées avec des mots-clés, puis parlez pendant deux minutes environ. Écoutez votre enregistrement.", "Chuẩn bị ý bằng từ khoá rồi nói khoảng hai phút. Nghe lại bài của mình."];
  const noi = (id, dt, ten, ds) => them({ id, bai: M + "de-noi-2", dt, ten, consigne: NOI, ghiAm: true, cau: () => ds.map(([h, m]) => v(h, m)) });
  noi("gta2cd7noi2tp", "TP", "Nói phần 2: công việc và việc học (vous)", [
    ["Votre journée de travail ou d'études. Décrivez une journée ordinaire. À quelle heure commencez-vous ? Que faites-vous ? Quel moment préférez-vous et pourquoi ?", "Je vais vous parler de ma journée de travail. Je suis vendeur dans un magasin de chaussures, au centre de Hải Phòng. Le matin, je me lève à sept heures et je prends mon scooter. Le magasin ouvre à neuf heures. D'abord, je range les boîtes et je prépare la vitrine. Ensuite, les clients arrivent. Il y a des gens très gentils et d'autres qui essaient quinze paires et qui partent sans rien ! À midi, je déjeune avec ma collègue Hoa, dans un petit restaurant de nouilles. Le moment que je préfère, c'est la fin de l'après-midi, parce que les étudiants viennent et l'ambiance est joyeuse. Je finis à dix-neuf heures. Je suis fatigué, mais j'aime parler avec les gens. Plus tard, j'aimerais ouvrir mon propre magasin. Voilà, j'ai terminé."],
    ["Le métier de vos rêves. Quel métier aimeriez-vous faire ? Pourquoi ? Quelles qualités faut-il avoir ? Qu'est-ce qui est difficile dans ce métier ?", "Je vais vous parler du métier de mes rêves : guide de montagne. Aujourd'hui, je travaille dans une banque et je reste assise toute la journée. J'aimerais travailler dehors, marcher et respirer un air pur. Il y a trois ans, je suis montée au Fansipan avec une guide. Elle connaissait toutes les plantes et elle nous racontait des histoires. Quel beau métier ! Pour le faire, il faut être en bonne santé, patient et prudent. Il faut aussi parler plusieurs langues, parce que les touristes viennent de partout. C'est difficile, bien sûr : il pleut souvent, on porte un sac lourd et on dort loin de sa famille. En plus, on ne travaille pas toute l'année. Alors, pour le moment, je garde mon poste à la banque et je marche le week-end. Voilà, j'ai terminé."],
  ]);
  noi("gta2cd7noi2jr", "JR", "Nói phần 2: trường lớp và nghề mơ ước (tu)", [
    ["Ta matière préférée. Quelle est ta matière préférée ? Pourquoi ? Comment est ton professeur ? Raconte un cours que tu as aimé.", "Je vais vous parler de ma matière préférée, l'histoire. J'ai deux cours par semaine, le mardi et le vendredi. Beaucoup de mes copains trouvent ça ennuyeux, mais moi, j'adore les vieilles histoires de rois et de batailles. Mon professeur s'appelle monsieur Dũng. Il est grand, il parle fort et il dessine très bien. Le mois dernier, il a apporté une pièce de monnaie qui avait deux cents ans ! Chaque élève l'a prise dans la main. Personne ne parlait. Ensuite, nous avons écrit la vie de cette pièce : à qui était-elle ? Qu'est-ce qu'on a acheté avec ? Mon texte était drôle et toute la classe a ri. J'ai eu une très bonne note. Plus tard, je voudrais travailler dans un musée. Voilà, j'ai terminé."],
    ["Ton métier plus tard. Quel métier voudrais-tu faire ? Pourquoi ? Dans quelles matières faut-il être bon ? Est-ce que tes parents sont d'accord ?", "Je vais vous parler du métier que je voudrais faire : cuisinière. Chez nous, tout le monde aime manger, mais personne n'aime cuisiner, alors je prépare souvent le dîner. Ma spécialité, ce sont les nems aux crevettes. Pour ce métier, il faut être organisé et rapide. Il faut aussi être bon en maths, pour les quantités, et en langues, parce que j'aimerais travailler dans un restaurant à l'étranger. Le problème, c'est les horaires : un cuisinier travaille le soir et le week-end. Au début, mon père n'était pas d'accord. Il voulait une fille médecin ! Puis il a goûté ma soupe au poisson et il a changé d'avis. L'été prochain, je ferai un stage dans la cuisine d'un hôtel. Voilà, j'ai terminé."],
  ]);
  const TB = ["Lisez le document, puis répondez aux six questions. Durée conseillée : 7 minutes.", "Đọc văn bản rồi trả lời sáu câu hỏi. Thời gian nên dùng: 7 phút."];
  them({ id: "gta2cd7doc1", bai: M + "de-doc-2", ten: "Đọc bài 2: email của trung tâm tiếng Pháp", consigne: TB, van: thu("Centre Voltaire", "Tous les étudiants", "votre cours du mercredi", [
    "Bonjour à toutes et à tous,",
    "Votre professeure, madame Bonnet, attend un bébé et elle s'arrêtera de travailler le 15 mars. Monsieur Haddad la remplacera jusqu'à l'été. Il a enseigné dix ans au Canada et il adore le théâtre : préparez-vous à jouer !",
    "À partir de cette date, le cours aura lieu dans la salle 8, au premier étage, parce que la salle 3 est trop petite. L'heure ne change pas : 18 h 30.",
    "Le mercredi 8 mars, nous aimerions dire au revoir à madame Bonnet. Pourriez-vous apporter quelque chose à boire ou à manger ? Nous avons déjà acheté un cadeau : c'est un secret, ne lui en parlez pas !",
    "Enfin, il reste quatre places pour l'examen de juin. Pour vous inscrire, passez au secrétariat avant le 20 mars avec une photo.",
    "Cordialement,<br />Sophie Arnal, secrétaire"]), cau: () => [
    q("Pourquoi Sophie Arnal écrit-elle ?", "Pour annoncer un changement de professeur", ["Pour annuler un cours", "Pour présenter une nouvelle école"]),
    q("Que sait-on de monsieur Haddad ?", "Il a travaillé à l'étranger", ["Il est acteur de théâtre", "Il a dix ans de moins"]),
    q("Qu'est-ce qui change le 15 mars ?", "La salle", ["L'heure", "Le jour"]),
    q("Que faut-il faire le 8 mars ?", "Apporter à boire ou à manger", ["Acheter un cadeau", "Passer un examen"], "Quà thì trung tâm đã mua rồi."),
    q("Qu'est-ce qu'il ne faut pas dire à madame Bonnet ?", "Il y a un cadeau pour elle", ["Un professeur la remplace", "La salle est trop petite"]),
    q("Jusqu'à quand peut-on s'inscrire à l'examen ?", "Avant le 20 mars", ["Avant le 15 mars", "Jusqu'en juin"]),
  ] });
  them({ id: "gta2cd7doc2tp", bai: M + "de-doc-2", dt: "TP", ten: "Đọc bài 2: email nhận thực tập", consigne: TB, van: thu("Hélène Vasseur", "Quốc Anh Đặng", "votre stage chez Imprimerie Vasseur", [
    "Bonjour Monsieur,",
    "Je vous remercie de votre candidature. Votre lettre m'a beaucoup plu et j'aimerais vous accueillir en stage du 2 mai au 30 juin. Vous travaillerez avec Marc Olivier, qui s'occupe de nos clients étrangers.",
    "Les horaires sont de 9 h à 17 h, avec une heure de pause à midi. Le vendredi, nous finissons à 15 h. Le premier jour, venez plutôt à 10 h : je vous présenterai toute l'équipe autour d'un café.",
    "Je ne peux pas vous donner un vrai salaire, mais vous recevrez 600 euros par mois et nous payons la moitié de votre carte de bus.",
    "Pourriez-vous me renvoyer le contrat signé avant le 20 avril ? Vous le trouverez en pièce jointe. J'ai aussi besoin d'une copie de votre passeport.",
    "Pour toute question, appelez Marc : il connaît mieux les dossiers que moi !",
    "Cordialement,<br />Hélène Vasseur, directrice"]), cau: () => [
    q("Pourquoi Hélène Vasseur écrit-elle ?", "Pour accepter un stagiaire", ["Pour chercher un client", "Pour refuser une candidature"]),
    q("Avec qui Quốc Anh travaillera-t-il ?", "Avec Marc Olivier", ["Avec la directrice", "Avec les clients vietnamiens"]),
    q("À quelle heure doit-il venir le premier jour ?", "À 10 h", ["À 9 h", "À 15 h"]),
    q("Quand finit-on plus tôt ?", "Le vendredi", ["Le lundi", "Tous les jours"]),
    q("Que paie l'entreprise ?", "Une partie des transports", ["Tous les repas", "Toute la carte de bus"], "« La moitié de votre carte de bus. »"),
    q("Que doit faire Quốc Anh avant le 20 avril ?", "Renvoyer un document signé", ["Commencer son stage", "Appeler la directrice"]),
  ] });
  them({ id: "gta2cd7doc2jr", bai: M + "de-doc-2", dt: "JR", ten: "Đọc bài 2: email của bạn trao đổi", consigne: TB, van: thu("Maël", "Diệp", "Bientôt chez toi !", [
    "Salut Diệp,",
    "Ça y est, ma prof nous a donné la date : notre classe arrivera à Hanoï le 11 octobre et je dormirai chez toi pendant une semaine ! J'ai trop hâte, mais j'ai aussi un peu peur. Je n'ai jamais pris l'avion.",
    "J'ai quelques questions. À quelle heure est-ce que tu te lèves pour aller au collège ? Ma prof dit que les cours commencent à sept heures. Chez nous, c'est à huit heures et demie, et je suis déjà fatigué ! Et ta cantine, elle est comment ? La mienne est horrible le lundi.",
    "Je suis allergique aux chats. Tu en as un, non ? Est-ce que tu pourrais le laisser chez ta tante cette semaine-là ? Je suis désolé de te demander ça.",
    "Ma mère voudrait offrir un cadeau à tes parents. Est-ce qu'ils aiment le chocolat, ou est-ce que du fromage serait mieux ? Moi, je pense que le fromage va sentir mauvais dans ma valise !",
    "Réponds-moi vite,<br />Maël"]), cau: () => [
    q("Pourquoi Maël vient-il à Hanoï ?", "C'est un voyage avec sa classe", ["Il rend visite à sa tante", "Il part en vacances avec sa mère"]),
    q("Pourquoi a-t-il un peu peur ?", "C'est son premier vol", ["Il ne connaît pas Diệp", "Il n'aime pas dormir ailleurs"]),
    q("À quelle heure commencent les cours de Maël ?", "À 8 h 30", ["À 7 h", "À 8 h"], "7 giờ là giờ học ở Việt Nam."),
    q("Que pense-t-il de sa cantine ?", "Elle est parfois très mauvaise", ["Elle est toujours bonne", "Elle est trop chère"]),
    q("Que demande-t-il à Diệp ?", "D'éloigner son chat", ["De venir à l'aéroport", "D'acheter du chocolat"]),
    q("Que pense Maël du fromage comme cadeau ?", "C'est une mauvaise idée", ["C'est une très bonne idée", "C'est trop cher"]),
  ] });

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  them({ id: "gta2cd7kt", bai: M + "kiem-tra", ten: "Kiểm tra Chủ đề 7: Études et travail", consigne: ["Répondez à toutes les questions, puis écrivez le texte.", "Trả lời tất cả các câu, rồi viết bài."],
    van: thu("Camille", "Tú", "Mon nouveau travail", [
      "Salut Tú,",
      "J'ai une grande nouvelle : j'ai trouvé un travail ! Tu te souviens, je cherchais depuis janvier. J'ai envoyé trente CV et j'ai eu seulement deux entretiens. Le premier s'est très mal passé : je me suis trompée d'étage et j'ai attendu vingt minutes chez le dentiste !",
      "Le deuxième, c'était à la bibliothèque municipale. La directrice m'a demandé : « Quel est le dernier livre que vous avez lu ? » J'ai parlé pendant un quart d'heure et elle m'a embauchée. Je commence lundi. Je m'occuperai des enfants le mercredi et le samedi. Les autres jours, je rangerai les livres. Je ne travaille pas le jeudi.",
      "Et toi, tes études ? Tu m'as dit que ton examen était en juin. Tu devrais venir réviser à la bibliothèque : c'est calme et le café est gratuit.",
      "Je voudrais fêter ça avec toi. Dimanche, je suis chez mes parents. Est-ce que jeudi soir te conviendrait ? Réponds-moi vite !",
      "Bises,<br />Camille"]), cau: () => [
    q("Vocabulaire. Je voudrais ___ un rendez-vous pour lundi.", "fixer", ["embaucher", "patienter"]),
    q("Vocabulaire. Je n'ai pas ___ à son mail.", "répondu", ["reçu", "envoyé"]),
    q("Vocabulaire. Elle veut devenir :", "architecte", ["une architecte", "l'architecte"]),
    q("Vocabulaire. Un étudiant découvre un métier pendant :", "un stage", ["un retard", "une punition"]),
    d("Vocabulaire. Quel est ton ___ ? Je suis pompier. (nghề)", "métier"),
    d("Vocabulaire. J'ai un ___ avec le directeur à dix heures. (cuộc hẹn)", "rendez-vous"),
    d("Vocabulaire. Désolée, je suis en ___ : le bus est tombé en panne. (muộn)", "retard"),
    d("Vocabulaire. Je vous ___ de votre aide. (cảm ơn, hiện tại)", "remercie"),
    q("Grammaire. Bonjour, je ___ un renseignement.", "voudrais", ["voudrai", "voulu"]),
    q("Grammaire. Voici le livre ___ je lis.", "que", ["qui", "où"]),
    q("Grammaire. J'ai deux sacs. ___ préfères-tu ?", "Lequel", ["Quel", "Laquelle"]),
    q("Grammaire. ___ ami habite à Lyon.", "Cet", ["Ce", "Cette"]),
    d("Grammaire. J'ai un cousin ___ travaille dans une usine. (đại từ quan hệ)", "qui"),
    d("Grammaire. ___-vous m'aider, s'il vous plaît ? (pouvoir, lịch sự)", "Pourriez"),
    d("Grammaire. ___ sont vos horaires ? (từ để hỏi)", "Quels"),
    d("Grammaire. Tu ___ te reposer un peu. (devoir, khuyên nhẹ)", "devrais"),
    d("Grammaire. Ma chambre est petite. Et la ___ ? (của bạn, tu)", "tienne"),
    d("Grammaire. Les élèves ont oublié ___ cahiers. (của họ)", "leurs"),
    q("Lecture. Pourquoi Camille écrit-elle ?", "Pour annoncer une bonne nouvelle", ["Pour chercher du travail", "Pour s'excuser"]),
    q("Lecture. Qu'est-ce qui s'est passé au premier entretien ?", "Elle est allée au mauvais étage", ["Elle avait mal aux dents", "Elle avait oublié son CV"]),
    q("Lecture. Où va-t-elle travailler ?", "Dans une bibliothèque", ["Dans une école", "Dans un café"]),
    q("Lecture. Quand s'occupera-t-elle des enfants ?", "Le mercredi et le samedi", ["Le jeudi", "Tous les jours"]),
    q("Lecture. Quel conseil donne-t-elle à Tú ?", "Venir étudier à la bibliothèque", ["Changer d'études", "Boire moins de café"]),
    q("Lecture. Vrai ou faux ? Elle propose de se voir dimanche.", "Faux", ["Vrai"], "Chủ nhật cô ấy ở nhà bố mẹ, cô ấy đề nghị tối thứ năm."),
    v("Écriture. Vous répondez à Camille : vous la félicitez, vous donnez des nouvelles de vos études ou de votre travail, et vous acceptez ou refusez son invitation de jeudi. (60 mots minimum)", "Salut Camille, Félicitations ! Je suis très content pour toi. Quelle histoire, le dentiste ! La directrice de la bibliothèque a fait un très bon choix. Moi, ça va, mais je suis débordé. Mon examen est le 12 juin et il y a encore trois livres que je n'ai pas ouverts. Alors oui, je viendrai réviser chez toi, surtout pour le café ! Jeudi soir, ça me convient parfaitement. On pourrait aller dans le petit restaurant vietnamien de ta rue. À quelle heure finis-tu ? À jeudi ! Bises, Tú"),
  ] });
};
