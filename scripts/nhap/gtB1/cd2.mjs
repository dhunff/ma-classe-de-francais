/* Bài tập Chủ đề 2 Giáo trình B1: Vivre ensemble. Lời giải bằng tiếng Pháp. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/b1/docCd2KyNang.js, đừng chép lại ở đây. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/b1/docCd2KyNang.js";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const DOI = ["Transformez les phrases comme indiqué.", "Biến đổi câu theo yêu cầu."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const luotThoai = (ds) => ds.map(([ai, fr]) => `<p><strong>${ai} :</strong> ${fr}</p>`).join("");
const thoai = (k) => luotThoai(HOI_THOAI[k].luot.map((l) => [l.ai, l.fr]));

export default ({ them, q, d, v, g }) => {
  const M = "b1-cd2-";
  /* ── Từ vựng ── */
  them({ id: "gtb1cd2tv1", bai: M + "tv-gia-dinh", ten: "Từ vựng: gia đình và mối gắn bó", consigne: HON, cau: () => [
    g("Associez chaque phrase à la bonne explication.", ["J'ai une demi-sœur.", "Je suis fils unique.", "C'est l'aînée.", "C'est mon beau-père."], ["Il est marié avec ma mère.", "Elle est née la première.", "Nous avons le même père, mais pas la même mère.", "Elle habite avec ses cousins.", "Je n'ai ni frère ni sœur."], [2, 4, 1, 0]),
    q("Ma tante m'aide toujours. Je peux ___ elle.", "compter sur", ["compter avec", "ressembler à"], "« Compter sur quelqu'un » = savoir qu'il va nous aider."),
    q("« Il prend des nouvelles de sa grand-mère » veut dire :", "il demande comment elle va", ["il lui lit le journal", "il lui raconte sa vie"]),
    q("Je suis très proche ___ mon cousin.", "de", ["à", "avec"], "On dit « être proche de »."),
    q("Trois générations, c'est par exemple :", "une grand-mère, un père et une fille", ["trois sœurs", "deux parents et leur voisin"]),
    d("Tu as les mêmes yeux que ton père : tu lui ___ beaucoup. (giống)", "ressembles"),
    d("Le samedi, je m'___ de mes neveux. (chăm sóc)", "occupe"),
    d("Ma grand-mère a ___ cinq enfants toute seule. (nuôi dạy)", "élevé"),
    d("Nous aimons les mêmes films : nous avons des points ___. (chung)", "communs"),
    d("Pour le Têt, toute la famille se ___ chez mes parents. (tụ họp)", "réunit|retrouve"),
  ] });
  them({ id: "gtb1cd2tv2", bai: M + "tv-hang-xom", ten: "Từ vựng: hàng xóm láng giềng", consigne: HON, cau: () => [
    g("Associez chaque situation à une expression.", ["Il porte mes sacs jusqu'au troisième.", "Il écrit au gardien pour parler du bruit.", "Je lui dis bonjour dans l'escalier.", "Il me donne son échelle pour deux jours."], ["Il me prête quelque chose.", "On se croise.", "Il déménage.", "Il me donne un coup de main.", "Il se plaint."], [3, 4, 1, 0]),
    q("Je n'ai pas de vélo. J'en ai ___ un à ma voisine.", "emprunté", ["prêté", "supporté"], "Celui qui demande emprunte ; celui qui donne prête."),
    q("« Je ne supporte plus cette musique » veut dire :", "elle m'est devenue insupportable", ["je ne peux plus l'acheter", "je ne l'aide plus"]),
    q("Un voisin de palier habite :", "au même étage que moi", ["juste au-dessus de moi", "dans l'immeuble d'en face"]),
    q("La musique à trois heures du matin, c'est :", "un tapage nocturne", ["un coup de main", "une fête des voisins"]),
    d("Excusez-moi de vous ___, avez-vous du sel ? (làm phiền)", "déranger"),
    d("Elle rend toujours ___ à ses voisins. (giúp một việc)", "service"),
    d("Les travaux font beaucoup de ___. (tiếng ồn)", "bruit"),
    d("J'ai de bonnes ___ avec tous mes voisins. (quan hệ)", "relations"),
    d("Il se plaint tout le temps ___ bruit. (về)", "du", "« Se plaindre de » + le bruit = du bruit."),
  ] });
  them({ id: "gtb1cd2tv3", bai: M + "tv-viec-nha", ten: "Từ vựng: chia việc nhà", consigne: HON, cau: () => [
    g("Associez chaque problème à la tâche à faire.", ["Il y a de la poussière sur le tapis.", "Le sac de la cuisine est plein.", "Les assiettes sont sales.", "Les draps sont mouillés."], ["faire la vaisselle", "étendre le linge", "repasser les chemises", "passer l'aspirateur", "sortir les poubelles"], [3, 4, 0, 1]),
    q("Après le repas, on ___ la table.", "débarrasse", ["met", "repasse"], "On met la table avant le repas, on la débarrasse après."),
    q("« Il laisse traîner ses livres » veut dire :", "il ne les range pas", ["il les lit lentement", "il les prête à tout le monde"]),
    q("Une corvée, c'est :", "une tâche pénible", ["un repas de famille", "un produit pour le sol"]),
    q("Le travail est partagé équitablement. Donc :", "chacun en fait autant que les autres", ["une seule personne fait tout", "personne ne fait rien"]),
    d("Ce soir, c'est ton ___ de faire la vaisselle. (lượt)", "tour"),
    d("Range tes ___, on ne peut plus entrer dans ta chambre ! (đồ đạc)", "affaires"),
    d("Chacun doit ___ au ménage. (góp phần vào)", "participer"),
    d("J'ai l'___ de cuisiner le dimanche. (thói quen)", "habitude"),
    d("Je lave le linge et toi, tu l'___ sur le balcon. (phơi)", "étends"),
  ] });
  them({ id: "gtb1cd2tv4", bai: M + "tv-hoa-giai", ten: "Từ vựng: bất đồng và làm lành", consigne: HON, cau: () => [
    g("Associez chaque phrase à ce que fait la personne.", ["« C'est vrai, c'était ma faute. »", "« Tu ne m'aides jamais ! »", "« Tu fais le lundi, je fais le mardi. »", "« Ça suffit ! Tais-toi ! »"], ["Elle hausse le ton.", "Elle prend des nouvelles.", "Elle reconnaît ses torts.", "Elle propose un compromis.", "Elle fait un reproche."], [2, 4, 3, 0]),
    q("« Tu m'en veux ? » veut dire :", "tu es fâché contre moi ?", ["tu veux quelque chose de moi ?", "tu veux venir avec moi ?"]),
    q("Tu as dit la vérité : tu as ___.", "raison", ["tort", "un désaccord"]),
    q("Ils ne se parlaient plus, puis ils se sont pardonné. Ils se sont :", "réconciliés", ["disputés", "plaints"]),
    q("Il sait qu'il a tort, mais il dit le contraire. Il est :", "de mauvaise foi", ["d'accord", "de bonne humeur"]),
    d("Hier, je me suis ___ avec ma sœur, nous avons crié toutes les deux. (cãi nhau)", "disputée", "Le sujet est féminin : « toutes les deux »."),
    d("Après deux heures de discussion, on a trouvé un ___. (giải pháp dung hoà)", "compromis"),
    d("Monsieur, je vous présente mes ___. (lời xin lỗi)", "excuses"),
    d("On s'est mis d'___ sur la date. (thống nhất)", "accord"),
    d("Chacun doit faire un ___ pour que ça marche. (cố gắng)", "effort"),
  ] });
  them({ id: "gtb1cd2tv5", bai: M + "tv-o-ghep", dt: "TP", ten: "Từ vựng: ở ghép và thuê nhà", consigne: HON, cau: () => [
    g("Associez chaque mot à sa définition.", ["le loyer", "la caution", "le bail", "le préavis"], ["l'argent payé chaque mois", "le délai avant de quitter le logement", "le contrat signé avec le propriétaire", "la pièce où tout le monde se retrouve", "l'argent donné au début et rendu à la fin"], [0, 4, 2, 1]),
    q("Il loue son appartement à deux étudiants. Il est :", "propriétaire", ["locataire", "colocataire"], "L'appartement est à lui."),
    q("« 500 euros, charges comprises » veut dire que :", "les charges sont dans le prix", ["il faut payer les charges en plus", "il n'y a pas de charges"]),
    q("Je vis ___ colocation.", "en", ["à la", "dans une"], "On dit « vivre en colocation »."),
    q("On frappe avant d'entrer dans la chambre d'un colocataire pour respecter :", "son intimité", ["son loyer", "son préavis"]),
    d("Nous sommes quatre et nous partageons les ___ : l'eau, le gaz, Internet. (chi phí)", "frais"),
    d("Si tu invites des amis, tu dois nous ___ avant. (báo trước)", "prévenir"),
    d("Le salon et la cuisine sont des pièces ___. (dùng chung)", "communes"),
    d("Nous avons ___ le bail hier, avec le propriétaire. (ký)", "signé"),
    d("Chacun doit respecter les ___ de vie de la maison. (quy tắc)", "règles"),
  ] });
  them({ id: "gtb1cd2tv6", bai: M + "tv-chung-cu", dt: "TP", ten: "Từ vựng: cuộc sống trong chung cư", consigne: HON, cau: () => [
    g("Associez chaque problème à une phrase.", ["une fuite d'eau", "un ascenseur en panne", "un appartement mal isolé", "une cage d'escalier sale"], ["Je monte cinq étages à pied.", "On entend la radio du voisin.", "Personne n'a nettoyé les marches.", "La gardienne a reçu un colis.", "Mon plafond est tout mouillé."], [4, 0, 1, 2]),
    q("Le syndic, c'est :", "celui qui gère l'immeuble", ["celui qui répare les ascenseurs", "celui qui habite au dernier étage"]),
    q("Il habite au rez-de-chaussée. Pour aller chez lui, on :", "ne monte pas d'escalier", ["monte un étage", "prend l'ascenseur"]),
    q("L'entrée, l'escalier et la cour sont :", "les parties communes", ["les charges", "les locataires"]),
    q("« J'ai affiché un mot dans l'entrée » veut dire :", "j'ai mis un message écrit au mur", ["j'ai parlé à la gardienne", "j'ai appris un nouveau mot"]),
    d("La machine à laver ne marche plus : elle est en ___. (hỏng)", "panne"),
    d("Mes voisins effectuent des ___ dans leur cuisine. (sửa chữa)", "travaux"),
    d("C'est un ___ de six étages, sans ascenseur. (toà nhà)", "immeuble|bâtiment"),
    d("Pour ce problème, vous pouvez faire une ___ par écrit. (khiếu nại)", "réclamation"),
    d("L'eau a abîmé mon mur : j'ai déclaré un ___ des eaux. (thiệt hại)", "dégât"),
  ] });
  them({ id: "gtb1cd2tv7", bai: M + "tv-cha-me", dt: "JR", ten: "Từ vựng: cha mẹ, anh chị em", consigne: HON, cau: () => [
    g("Associez chaque phrase à la bonne explication.", ["Ma sœur est la chouchoute.", "On se chamaille.", "J'ai mon mot à dire.", "Je suis puni."], ["On me demande mon avis.", "Je ne peux pas sortir à cause d'une bêtise.", "C'est la préférée.", "On se dispute pour de petites choses.", "Je reçois de l'argent chaque mois."], [2, 3, 0, 1]),
    q("Mes parents m'autorisent ___ sortir le samedi.", "à", ["de", "pour"], "Autoriser quelqu'un à faire quelque chose."),
    q("Ils ___ interdisent de rentrer après minuit.", "lui", ["le", "l'"], "Interdire à quelqu'un : COI."),
    q("Le contraire de « sévère », dans la langue familière, c'est :", "cool", ["puni", "aîné"]),
    q("« J'ai négocié une heure de plus » veut dire :", "j'ai discuté et j'ai obtenu une heure", ["j'ai attendu une heure", "je suis rentré une heure trop tard"]),
    d("Je n'ai pas le ___ d'utiliser mon téléphone à table. (quyền, được phép)", "droit"),
    d("Mes parents me font ___ : ils ne lisent pas mes messages. (tin tưởng)", "confiance"),
    d("Avec mon argent de ___, je m'achète des mangas. (tiền tiêu vặt)", "poche"),
    d("Comme je suis l'aîné, je dois donner l'___. (làm gương)", "exemple"),
    d("Arrête d'___ ta sœur, elle travaille ! (trêu, làm phiền)", "embêter|ennuyer|agacer"),
  ] });
  them({ id: "gtb1cd2tv8", bai: M + "tv-noi-quy", dt: "JR", ten: "Từ vựng: nội quy và chung sống ở trường", consigne: HON, cau: () => [
    g("Associez chaque situation à sa conséquence ou à son nom.", ["Il a utilisé son téléphone en classe.", "Des élèves se moquent de lui tous les jours.", "Il était malade hier.", "Il est arrivé en retard trois fois."], ["C'est du harcèlement.", "Il apporte un mot d'excuse.", "Il a une heure de colle.", "Il donne l'exemple.", "Le professeur le lui a confisqué."], [4, 0, 1, 2]),
    q("Il est interdit ___ courir dans les couloirs.", "de", ["à", "pour"], "Il est interdit de + infinitif."),
    q("Le casque est obligatoire. Donc :", "on doit le porter", ["on peut le porter", "on ne doit pas le porter"]),
    q("Être tolérant, c'est :", "accepter les différences", ["accepter toutes les bêtises", "refuser les règles"]),
    q("Il ne peut pas venir au collège pendant trois jours. Il est :", "exclu", ["confisqué", "obligatoire"]),
    d("Toutes les règles de l'école sont dans le ___ intérieur. (nội quy)", "règlement"),
    d("Excusez-moi, je suis en ___, mon bus n'est pas passé. (trễ)", "retard"),
    d("Ces deux élèves parlent fort et ___ le cours. (phá, làm ồn)", "perturbent|dérangent"),
    d("Deux heures de colle ? Je trouve cette ___ trop dure. (hình phạt)", "sanction|punition"),
    d("Il s'est ___ deux jours sans prévenir. (vắng mặt)", "absenté"),
  ] });

  /* ── Ngữ pháp: COD, COI ── */
  let N = M + "np-cod-coi";
  them({ id: "gtb1cd2np11", bai: N, ten: "COD hay COI: chọn đại từ", consigne: CHON, cau: () => [
    q("Ma voisine est malade. Je ___ apporte une soupe.", "lui", ["la", "l'"], "Apporter quelque chose à quelqu'un."),
    q("Tes parents ? Je ___ connais bien.", "les", ["leur", "lui"], "Connaître quelqu'un : COD."),
    q("Mes amis m'ont écrit et je ___ ai répondu.", "leur", ["les", "l'"], "Répondre à quelqu'un."),
    q("Paul a besoin de nous. On va ___ aider.", "l'", ["lui", "leur"], "Aider quelqu'un : COD."),
    q("Mon grand-père est seul. Je ___ téléphone le dimanche.", "lui", ["le", "la"], "Téléphoner à quelqu'un."),
    q("Ta sœur t'attend. Tu ne ___ as pas prévenue ?", "l'", ["lui", "leur"], "Prévenir quelqu'un : COD. Le participe « prévenue » s'accorde."),
    q("Les voisins sont gentils. Je ___ fais confiance.", "leur", ["les", "en"], "Faire confiance à quelqu'un."),
    q("Où se place le pronom ? « Je ne peux pas ___ »", "les attendre", ["attendre les", "leur attendre"], "Le pronom se place devant l'infinitif."),
  ] });
  them({ id: "gtb1cd2np12", bai: N, ten: "Đại từ và sự hợp của phân từ", consigne: ["Complétez avec le participe passé du verbe entre parenthèses. Attention à l'accord.", "Điền phân từ quá khứ của động từ trong ngoặc. Chú ý sự hợp."], cau: () => [
    d("Ces fleurs ? Je les ai ___ (acheter) au marché.", "achetées", "Le COD « les » (ces fleurs) est placé avant.", true),
    d("Ma tante est venue et je lui ai ___ (montrer) le jardin.", "montré", "« Lui » est un COI : pas d'accord.", true),
    d("Tes clés ! Où est-ce que tu les as ___ (mettre) ?", "mises", "Le COD « les » (tes clés) est placé avant.", true),
    d("Mes cousins sont partis. Je leur ai ___ (écrire) hier.", "écrit", "« Leur » est un COI : pas d'accord.", true),
    d("La voisine ? Je l'ai ___ (voir) ce matin.", "vue", "Le COD « l' » (la voisine) est placé avant.", true),
    d("Nous avons ___ (inviter) nos amis.", "invité", "Le COD est placé après : pas d'accord.", true),
    d("Ces lettres, je ne les ai jamais ___ (ouvrir).", "ouvertes", "Le COD « les » (ces lettres) est placé avant.", true),
  ] });
  them({ id: "gtb1cd2np13", bai: N, ten: "Hai đại từ trong một câu", consigne: CHON, cau: () => [
    q("Tu me prêtes ton vélo ? Oui, je ___ prête.", "te le", ["le te", "te lui"], "Me, te, nous, vous se placent avant le, la, les."),
    q("Tu as rendu la clé au gardien ? Oui, je ___ ai rendue.", "la lui", ["lui la", "la leur"], "« La » se place avant « lui » ; « le gardien » est au singulier."),
    q("Qui vous a dit ça ? C'est Marc qui ___ a dit.", "nous l'", ["l'nous", "nous lui"], "« Nous » se place avant « l' »."),
    q("Tu as donné les photos à tes parents ? Oui, je ___ ai données.", "les leur", ["leur les", "les lui"], "« Les » se place avant « leur » ; « tes parents » est au pluriel."),
    q("Je viendrai demain, je ___ promets.", "te le", ["le te", "t'en"], "« Le » remplace toute l'idée : je viendrai."),
    q("Que remplace « l' » dans « Elle me l'a répété : un voisin, on ne le choisit pas » ?", "toute la phrase qui suit", ["la voisine qui parle à son ami", "le journal du matin"], "Ici, « l' » annonce une idée."),
  ] });
  them({ id: "gtb1cd2np14", bai: N, ten: "Viết: một người tôi trông cậy được", consigne: VIET, cau: () => [
    v("Présentez une personne sur qui vous pouvez compter. Dites comment vous l'avez connue, ce que vous faites pour elle et ce qu'elle fait pour vous. Utilisez au moins cinq pronoms (le, la, les, lui, leur). (70 mots minimum)", "Je peux toujours compter sur ma voisine, Hạnh. Je l'ai rencontrée il y a six ans, quand j'ai emménagé. Le premier soir, je n'avais pas de casserole et elle m'en a prêté une. Depuis, je la vois presque tous les jours. Je lui garde son chien quand elle voyage, et elle m'aide avec mes enfants. Ils l'adorent : elle leur raconte des histoires de fantômes ! Quand j'ai un problème, je l'appelle, et elle me répond toujours."),
  ] });

  /* ── Ngữ pháp: en, y, đại từ trung tính ── */
  N = M + "np-en-y";
  them({ id: "gtb1cd2np21", bai: N, ten: "en hay y?", consigne: CHON, cau: () => [
    q("Tu vas à la fête des voisins ? Oui, j'___ vais.", "y", ["en", "le"], "« Y » remplace un lieu."),
    q("Vous avez des frères ? Oui, j'___ ai deux.", "en", ["y", "les"], "Avec un nombre, on utilise « en »."),
    q("Le ménage ? Je m'___ occupe demain.", "en", ["y", "le"], "S'occuper de quelque chose."),
    q("Tu penses à tes examens ? Oui, j'___ pense tout le temps.", "y", ["en", "les"], "Penser à quelque chose."),
    q("Il reste du gâteau ? Non, il n'y ___ a plus.", "en", ["le", "y"], "« En » remplace « du gâteau »."),
    q("Elle a participé à la réunion ? Oui, elle ___ a participé.", "y", ["en", "l'"], "Participer à quelque chose."),
    q("Cette dispute ? N'___ parlons plus.", "en", ["y", "la"], "Parler de quelque chose."),
    q("Tu penses à ta grand-mère ? Oui, je pense souvent ___.", "à elle", ["y", "en"], "Pour une personne, on n'utilise pas « y »."),
  ] });
  them({ id: "gtb1cd2np22", bai: N, ten: "Đại từ thay cho cả một ý: le, en, y", consigne: ["Complétez avec le, l', en ou y.", "Điền le, l', en hoặc y."], cau: () => [
    d("Ils ont déménagé ? Je ne ___ savais pas.", "le", "Savoir quelque chose.", true),
    d("Partir vivre à la campagne ? J'___ réfléchis depuis un an.", "y", "Réfléchir à quelque chose.", true),
    d("Changer de colocataire ? Je n'___ ai pas envie.", "en", "Avoir envie de quelque chose.", true),
    d("Il est en colère, mais il ne ___ dit pas.", "le", "Dire quelque chose.", true),
    d("Tu crois qu'elle va s'excuser ? Moi, j'___ suis sûr.", "en", "Être sûr de quelque chose.", true),
    d("Vivre sans voiture, on s'___ habitue vite.", "y", "S'habituer à quelque chose.", true),
    d("Elle était timide, mais elle ne ___ est plus.", "l'", "« L' » remplace l'adjectif « timide », devant une voyelle.", true),
  ] });
  them({ id: "gtb1cd2np23", bai: N, ten: "Viết lại câu với en, y, le", consigne: DOI, cau: () => [
    d("Remplacez les mots « de son travail » par un pronom. « Il parle de son travail. » → Il ___.", "en parle", "Parler de quelque chose : en.", true),
    d("Remplacez les mots « à ce projet » par un pronom. « Je tiens à ce projet. » → J'___.", "y tiens", "Tenir à quelque chose : y.", true),
    d("Remplacez les mots « des œufs » par un pronom. « Elle a acheté des œufs. » → Elle ___.", "en a acheté", "Pas d'accord avec « en ».", true),
    d("Remplacez les mots « qu'il est malade » par un pronom. « Je sais qu'il est malade. » → Je ___.", "le sais", "« Le » remplace toute l'idée.", true),
    d("Remplacez les mots « chez le dentiste » par un pronom. « Il est allé chez le dentiste. » → Il ___.", "y est allé", "« Y » se place avant « être ».", true),
    d("Remplacez les mots « de voiture » par un pronom. « Nous n'avons pas de voiture. » → Nous ___.", "n'en avons pas", "La négation entoure le groupe pronom + verbe.", true),
  ] });
  them({ id: "gtb1cd2np24", bai: N, ten: "Viết: một nơi chung trong khu tôi ở", consigne: VIET, cau: () => [
    v("Présentez un lieu où les gens de votre quartier se retrouvent (un parc, un café, un marché, une cour). Dites ce qu'on y fait, ce qu'on y trouve et ce que vous en pensez. Utilisez en et y au moins quatre fois. (70 mots minimum)", "Près de chez moi, il y a un petit parc au bord d'un lac. J'y vais tous les matins avant le travail. Les personnes âgées y font de la gymnastique et les enfants y jouent au ballon. Il y a des bancs, mais il n'y en a pas assez, et on en parle souvent entre voisins. L'année dernière, on voulait y construire un restaurant. Heureusement, la ville y a renoncé. Ce que j'en pense ? Sans ce parc, on ne se connaîtrait pas."),
  ] });

  /* ── Ngữ pháp: mệnh lệnh ── */
  N = M + "np-menh-lenh";
  them({ id: "gtb1cd2np31", bai: N, ten: "Đại từ trong câu mệnh lệnh: chọn câu đúng", consigne: CHON, cau: () => [
    q("Tu veux le numéro de Léa ? ___", "Demande-le-lui !", ["Demande-lui-le !", "Le lui demande !"], "Après l'impératif : le, la, les, puis lui, leur."),
    q("Je ne comprends pas. ___", "Explique-moi !", ["Explique-me !", "M'explique !"], "Après l'impératif, « me » devient « moi »."),
    q("Le bébé dort. ___", "Ne le réveille pas !", ["Ne réveille-le pas !", "Réveille-le pas !"], "À la forme négative, le pronom est avant le verbe."),
    q("Il y a du thé. ___", "Prends-en !", ["En prends !", "Prends-y !"], "« En » remplace « du thé »."),
    q("Tu hésites à aller chez les voisins ? ___", "Vas-y !", ["Va-y !", "Va-en !"], "On ajoute un « s » devant « y »."),
    q("Ces livres sont à tes cousins. ___", "Rends-les-leur !", ["Rends-leur-les !", "Rends-les-lui !"], "« Tes cousins » : leur, placé après « les »."),
    q("C'est un secret. ___", "Ne le dis à personne !", ["Dis-le à personne !", "Ne dis-le à personne !"], "Négation : le pronom revient avant le verbe."),
    q("Vous êtes fatigués ? ___", "Reposez-vous !", ["Vous reposez !", "Reposez-toi !"]),
  ] });
  them({ id: "gtb1cd2np32", bai: N, ten: "Từ khẳng định sang phủ định và ngược lại", consigne: DOI, cau: () => [
    d("Mettez à la forme négative : « Appelle-le ! » → ___ !", "Ne l'appelle pas", "« Le » devient « l' » devant une voyelle.", true),
    d("Mettez à la forme affirmative : « Ne lui réponds pas ! » → ___ !", "Réponds-lui|Réponds lui", "Le pronom passe après le verbe.", true),
    d("Mettez à la forme négative : « Attendez-moi ! » → ___ !", "Ne m'attendez pas", "« Moi » redevient « m' ».", true),
    d("Mettez à la forme affirmative : « N'y va pas ! » (tu) → ___ !", "Vas-y|Vas y", "On ajoute un « s » devant « y ».", true),
    d("Mettez à la forme négative : « Achètes-en ! » (tu) → ___ !", "N'en achète pas", "Sans « en » après lui, le verbe perd son « s ».", true),
    d("Mettez à la forme affirmative : « Ne me le dis pas ! » → ___ !", "Dis-le-moi|Dis le moi", "Ordre : verbe, le, moi.", true),
  ] });
  them({ id: "gtb1cd2np33", bai: N, ten: "Trả lời bằng một câu mệnh lệnh", consigne: ["Complétez avec l'impératif du verbe entre parenthèses, à la personne indiquée.", "Điền động từ trong ngoặc ở mệnh lệnh, theo ngôi đã cho."], cau: () => [
    d("___ (être, tu) patient avec ton frère.", "Sois", "Impératif irrégulier de « être ».", true),
    d("N'___ (avoir, vous) pas peur, il est gentil.", "ayez", "Impératif irrégulier de « avoir ».", true),
    d("___ (ranger, tu) ta chambre avant de sortir.", "Range", "Verbe en -er : pas de « s » à « tu ».", true),
    d("Ne vous ___ (inquiéter, vous) pas, tout va bien.", "inquiétez", "", true),
    d("___ (faire, vous) comme chez vous !", "Faites", "", true),
    d("___ (savoir, vous) que ma porte est toujours ouverte.", "Sachez", "Impératif irrégulier de « savoir ».", true),
  ] });
  them({ id: "gtb1cd2np34", bai: N, ten: "Viết: tờ giấy dán trong bếp chung", consigne: VIET, cau: () => [
    v("Vous partagez une cuisine avec trois personnes. Écrivez un mot amusant et poli à afficher sur le frigo : donnez au moins cinq consignes à l'impératif, dont trois avec un pronom. (60 mots minimum)", "Chers amis de la cuisine, Cette assiette sale est là depuis lundi : lavez-la, elle se sent seule ! Le lait est à Minh, demandez-lui avant d'en prendre. Il reste du riz ? Mangez-en, mais ne le laissez pas sécher dans la casserole. Les poubelles sont pleines ? Sortez-les, elles ont besoin d'air. Et si quelque chose vous énerve, dites-le-moi avec le sourire. Merci à tous !"),
  ] });

  /* ── Ngữ pháp: conditionnel ── */
  N = M + "np-conditionnel";
  them({ id: "gtb1cd2np41", bai: N, ten: "Chia động từ ở conditionnel présent", consigne: ["Mettez le verbe entre parenthèses au conditionnel présent.", "Chia động từ trong ngoặc ở conditionnel présent."], cau: () => [
    d("___-vous (pouvoir) fermer la fenêtre, s'il vous plaît ?", "Pourriez", "Radical du futur + terminaison de l'imparfait.", true),
    d("Tu ___ (devoir) lui présenter tes excuses.", "devrais", "", true),
    d("Nous ___ (aimer) visiter l'appartement.", "aimerions", "", true),
    d("À ta place, j'___ (aller) voir le gardien.", "irais", "Radical irrégulier : ir-.", true),
    d("Il ___ (falloir) prévenir les voisins avant la fête.", "faudrait", "Radical irrégulier : faudr-.", true),
    d("___-vous (avoir) une minute ?", "Auriez", "Radical irrégulier : aur-.", true),
    d("Mes parents ___ (être) contents de te voir.", "seraient", "Radical irrégulier : ser-.", true),
    d("On ___ (faire) les courses ensemble, ce serait plus simple.", "ferait", "Radical irrégulier : fer-.", true),
  ] });
  them({ id: "gtb1cd2np42", bai: N, ten: "Nhờ, khuyên hay đề nghị?", consigne: CHON, cau: () => [
    g("Associez chaque phrase à son intention.", ["Tu devrais te reposer.", "Pourriez-vous répéter ?", "On pourrait dîner ensemble.", "J'aimerais vivre à la mer."], ["un ordre", "un souhait", "une demande polie", "un conseil", "une proposition"], [3, 2, 4, 1]),
    q("Et si on ___ les voisins ?", "invitait", ["inviterait", "invitera"], "Après « si », on utilise l'imparfait pour proposer."),
    q("À ta place, ___ la vérité.", "je dirais", ["tu dirais", "tu devrais"], "« À ta place » : je me mets à ta place, donc « je »."),
    q("Quelle demande est la plus polie ?", "Pourriez-vous m'aider ?", ["Aidez-moi !", "Vous m'aidez, oui ou non ?"]),
    q("« Vous devriez partir plus tôt » est :", "un conseil", ["un ordre", "un reproche au passé"], "Au conditionnel, « devoir » exprime un conseil."),
    q("Demain, je ___ te voir à six heures, c'est sûr.", "viendrai", ["viendrais", "venais"], "« C'est sûr » : un fait futur, donc le futur simple."),
    q("Ça te ___ de cuisiner ce soir ?", "dirait", ["dirai", "disais"], "« Ça te dirait de » sert à proposer."),
  ] });
  them({ id: "gtb1cd2np43", bai: N, ten: "Nói lại cho lịch sự hơn", consigne: DOI, cau: () => [
    d("Rendez la demande polie avec « pouvoir » au conditionnel : « Baissez la musique ! » → ___ baisser la musique ?", "Pourriez-vous|Est-ce que vous pourriez|Vous pourriez", "", true),
    d("Donnez un conseil avec « devoir » au conditionnel : « Parle à ta mère ! » → Tu ___ à ta mère.", "devrais parler", "Devoir + infinitif, sans « de ».", true),
    d("Rendez la phrase polie avec « vouloir » au conditionnel : « Je veux un renseignement. » → Je ___ un renseignement.", "voudrais", "", true),
    d("Proposez avec « et si » : « On va au parc ? » → Et si on ___ au parc ?", "allait", "Après « et si » : imparfait.", true),
    d("Donnez un conseil : « Appelle-le ! » → À ta place, je ___.", "l'appellerais", "Conditionnel de « appeler » : deux « l ».", true),
    d("Proposez avec « pouvoir » au conditionnel : « Partageons les frais ! » → On ___ les frais.", "pourrait partager", "", true),
  ] });
  them({ id: "gtb1cd2np44", bai: N, ten: "Viết: lời khuyên cho một người bạn", consigne: VIET, cau: () => [
    v("Un ami vous écrit : « Mon colocataire ne range jamais rien et je n'ose pas lui parler. Que faire ? » Répondez-lui : donnez au moins quatre conseils ou propositions au conditionnel. (70 mots minimum)", "Salut Nam, Je comprends ton problème, j'ai vécu la même chose l'année dernière. À ta place, je lui parlerais vite, avant d'être vraiment en colère. Tu devrais choisir un moment calme, par exemple après le dîner. Il vaudrait mieux éviter les reproches : dis-lui simplement ce qui te gêne. Vous pourriez aussi faire un planning et l'afficher dans la cuisine. Et si vous rangiez ensemble le samedi, en musique ? Tiens-moi au courant ! Bises, Lan"),
  ] });

  /* ── Nói và viết có lập luận ── */
  N = M + "lap-luan";
  them({ id: "gtb1cd2ll1", bai: N, ten: "Lập luận: nhượng bộ rồi đề nghị", consigne: CHON, cau: () => [
    q("___ tu rentres tard, mais tu pourrais cuisiner le week-end.", "C'est vrai que", ["De cette façon,", "Sinon,"], "On reconnaît d'abord un fait, puis « mais »."),
    q("Préviens-moi si tu es en retard, ___ je m'inquiète.", "sinon", ["par contre", "dans ce cas"], "« Sinon » = si tu ne le fais pas."),
    q("On écrit les règles sur une feuille. ___, personne ne les oublie.", "De cette façon", ["En revanche", "C'est vrai que"], "« De cette façon » introduit le résultat."),
    q("J'aime bien mes voisins. ___, je ne supporte pas leur chien.", "Par contre", ["Comme ça", "Dans ce cas"], "Les deux idées s'opposent."),
    q("Tu travailles samedi ? ___, on peut faire les courses dimanche.", "Dans ce cas", ["Sinon", "En revanche"], "On adapte la solution à la nouvelle information."),
    q("Je propose ___ changer les horaires.", "de", ["à", "pour"], "Proposer de + infinitif."),
    q("Quelle réponse montre qu'on a écouté l'autre ?", "Tu as raison sur ce point, mais on pourrait essayer un mois.", ["Non, c'est moi qui décide.", "Je vais répéter ma proposition jusqu'à ce que tu dises oui."], "Elle reconnaît l'argument et propose un compromis."),
  ] });
  them({ id: "gtb1cd2ll2", bai: N, ten: "Lập luận: mỗi câu làm việc gì?", consigne: ["Associez chaque phrase à son rôle dans la discussion.", "Ghép mỗi câu với vai trò của nó trong cuộc thảo luận."], cau: () => [
    g("Avoir un chien dans un appartement", ["Je propose d'adopter un petit chien.", "Comme ça, les enfants apprendront à s'occuper d'un animal.", "Chez mon oncle, par exemple, ça se passe très bien.", "C'est vrai qu'il faut le sortir tous les jours."], ["une raison", "une excuse", "un argument de l'autre", "une proposition", "un exemple"], [3, 0, 4, 2]),
    g("Installer un silence après 22 heures dans la colocation", ["Et si on baissait le son après 22 heures ?", "Tout le monde dormirait mieux.", "Tu as raison, c'est difficile le vendredi.", "Dans ce cas, le vendredi, on dirait minuit."], ["un compromis", "un avantage", "un reproche", "une proposition", "un argument reconnu"], [3, 1, 4, 0]),
  ] });
  them({ id: "gtb1cd2ll3", bai: N, ten: "Viết năm câu: đề nghị, nhượng bộ, giải pháp", consigne: ["Répondez à chaque situation en cinq phrases environ : une proposition, une raison, un exemple, un argument de l'autre, une solution.", "Trả lời mỗi tình huống bằng khoảng năm câu: một đề nghị, một lý do, một ví dụ, một ý của người kia, một giải pháp."], cau: () => [
    v("Vous voulez organiser une fête des voisins. Une voisine trouve que c'est trop de travail. Que lui dites-vous ? (50 mots minimum)", "Je propose d'organiser une petite fête dans la cour au mois de mai. De cette façon, les nouveaux habitants pourraient rencontrer tout le monde. Dans l'immeuble de ma sœur, par exemple, les gens se rendent plus de services depuis la première fête. C'est vrai que c'est beaucoup de travail pour une seule personne, mais on pourrait partager les tâches. Chacun apporterait un plat, et je m'occuperais des tables."),
    v("Vous voulez dîner sans téléphone à la maison. Un membre de votre famille n'est pas d'accord. Que lui dites-vous ? (50 mots minimum)", "Et si on laissait nos téléphones dans l'entrée pendant le dîner ? On se verrait vraiment, au moins une fois par jour. Hier, par exemple, j'ai posé une question et personne ne m'a répondu. Je comprends ton inquiétude : tu attends parfois un appel important. Dans ce cas, préviens-nous avant, et garde ton téléphone ce soir-là. On pourrait essayer pendant une semaine."),
  ] });

  /* ── Giao tiếp ── */
  const ht = (k, dt, ten, cau) => them({ id: `gtb1cd2${k}${dt.toLowerCase()}`, bai: M + "giao-tiep", dt, ten, consigne: ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."], van: thoai(k), cau });
  ht("ht1", "TP", "Hội thoại 1: bữa tiệc tầng trên", () => [
    q("Pourquoi Mme Arnaud vient-elle voir Dũng ?", "Elle ne peut pas dormir.", ["Elle veut participer à la fête.", "Elle cherche l'ascenseur."], "Il est minuit passé et elle se lève à cinq heures."),
    q("Pourquoi n'était-elle pas au courant de la fête ?", "L'ascenseur ne marchait pas.", ["Dũng avait oublié de prévenir.", "Elle était en voyage."], "Le mot était dans l'ascenseur, en panne depuis mardi."),
    q("Qu'est-ce qui la gêne le plus ?", "Les gens qui dansent", ["La musique trop forte", "Les voix dans l'escalier"], "« C'est quand vous dansez : mon plafond tremble. »"),
    q("Quelle solution Dũng propose-t-il ?", "Changer de pièce", ["Arrêter la fête", "Finir à une heure"], "Ils vont s'installer dans la cuisine."),
    q("Que demande Mme Arnaud pour la prochaine fois ?", "Être avertie en personne", ["Être invitée à la fête", "Recevoir un mot dans l'ascenseur"], "« Prévenez-moi directement. »"),
    q("À la fin, Mme Arnaud est :", "amusée", ["encore fâchée", "inquiète"], "Elle plaisante avec le gâteau au chocolat."),
  ]);
  ht("ht2", "TP", "Hội thoại 2: ai đi chợ?", () => [
    q("Quel est le sujet de la discussion ?", "Les courses", ["Le loyer", "Le ménage"]),
    q("Que reproche Émilie à Hoàng ?", "Il n'a pas fait sa part des courses.", ["Il ne paie pas sa part.", "Il rentre trop tard et fait du bruit."], "Elle les a faites trois fois de suite."),
    q("Pourquoi Hoàng n'a-t-il rien dit ?", "Il avait honte.", ["Il était en colère.", "Il avait oublié."]),
    q("Pour Émilie, le vrai problème, c'est :", "le temps et les sacs lourds", ["l'argent", "le prix des fruits"], "« L'argent, ce n'est pas le problème. »"),
    q("Qu'est-ce que Hoàng fera désormais ?", "Il commandera sur Internet.", ["Il ira au marché.", "Il sortira plus tôt du travail."], "Livraison le samedi matin."),
    q("Pourquoi Émilie n'est-elle pas rassurée pour le dîner ?", "Hoàng n'a pas bien cuisiné la dernière fois.", ["Il a oublié d'acheter quelque chose à manger.", "Elle n'aime pas les fruits."], "Ils avaient mangé des pâtes froides."),
  ]);
  ht("ht3", "JR", "Hội thoại 1: ba ngày ở biển", () => [
    q("Que veut Vy ?", "Partir trois jours avec une amie", ["Inviter Manon à la maison", "Changer d'école"]),
    q("Quelle est la première inquiétude du père ?", "Il ne connaît pas la famille.", ["Le voyage coûte cher.", "La mer est dangereuse."], "« Avec des gens que je n'ai jamais rencontrés ? »"),
    q("Où le père a-t-il parlé avec la mère de Manon ?", "À une réunion de l'école", ["Au bord de la piscine", "Au cours d'un appel téléphonique"], "Elle habite près de la piscine, mais ils se sont parlé à la réunion."),
    q("Pourquoi les révisions ne sont-elles pas un problème ?", "L'examen a lieu avant le départ.", ["Vy révisera à la mer.", "Il n'y a pas d'examen cette année."], "L'examen est le 28 juin et le départ, début juillet."),
    q("Qui gardera le petit frère ?", "La grand-mère", ["Le père", "La mère de Manon"]),
    q("Quelle est la réponse du père à la fin ?", "Il veut encore réfléchir.", ["Il accepte tout de suite.", "Il refuse."], "Il ne dit ni oui ni non : il va appeler et en reparler avec la mère."),
  ]);
  ht("ht4", "JR", "Hội thoại 2: hai anh em chung phòng", () => [
    q("Pourquoi Kiên est-il fâché au début ?", "Mathis a pris son chargeur.", ["Mathis a cassé son téléphone.", "Mathis a perdu son match."]),
    q("Pour Kiên, emprunter, c'est :", "demander d'abord", ["rendre le lendemain", "laisser un message"], "« Emprunter, c'est demander avant. »"),
    q("Que reproche Mathis à Kiên ?", "De parler trop tard le soir", ["De ne pas ranger", "De prendre ses affaires"], "Il parle avec ses amis jusqu'à minuit."),
    q("Pourquoi Kiên ne savait-il pas que Mathis était gêné ?", "Il ne l'avait pas entendu.", ["Mathis n'avait jamais rien dit.", "Il dormait déjà."], "Il avait son casque."),
    q("Que fera Kiên à partir de vingt-deux heures ?", "Il ira parler dans une autre pièce.", ["Il éteindra toutes les lumières.", "Il prêtera son casque à son frère."], "Il parlera dans le salon."),
    q("Pourquoi la dernière question de Mathis est-elle amusante ?", "Il demande encore à emprunter quelque chose.", ["Il refuse le marché qu'il vient d'accepter.", "Il ne sait pas écrire son nom."], "« Tu me prêtes un stylo ? » Mais cette fois, il demande avant !"),
  ]);
  them({ id: "gtb1cd2gt1", bai: M + "giao-tiep", ten: "Phản ứng đúng trong từng tình huống", consigne: ["Que dites-vous ? Choisissez la réaction la mieux adaptée.", "Bạn nói gì? Chọn cách phản ứng hợp nhất."], cau: () => [
    q("Vous frappez chez un voisin que vous ne connaissez pas.", "Excusez-moi de vous déranger.", ["Salut, t'es là ?", "Enfin, vous ouvrez !"]),
    q("Votre ami est vexé depuis hier.", "Tu m'en veux ?", ["Qu'est-ce que tu veux acheter ?", "Tu as raison d'être en retard."]),
    q("On vous propose de sortir, mais vous êtes fatigué.", "C'est gentil, mais je préfère me reposer.", ["Ça me va, on se retrouve à quelle heure ?", "Tu devrais te reposer un peu."]),
    q("Vous avez oublié un rendez-vous.", "Je suis désolé, ça m'est complètement sorti de la tête.", ["Ne t'inquiète pas, je te pardonne, ce n'est pas si grave.", "Je te l'avais bien dit !"]),
    q("Une collègue critique votre idée. Une partie de sa critique est juste.", "Vous avez raison sur ce point, mais on pourrait l'améliorer.", ["Vous n'y connaissez rien.", "Puisque c'est comme ça, je ne proposerai plus jamais rien."]),
    q("Vous voulez conseiller un ami timide.", "À ta place, je lui écrirais un petit mot.", ["À ta place, tu lui écris.", "Pourriez-vous m'écrire un petit mot ?"]),
    q("La discussion est finie, tout le monde est d'accord.", "Parfait, on fait comme ça.", ["Je ne suis pas tout à fait d'accord.", "Je viens vous voir au sujet du bruit."]),
    q("Vous n'avez pas compris ce que dit votre interlocuteur.", "Pardon, vous voulez dire que c'est trop cher ?", ["Oui, oui, bien sûr, je suis tout à fait d'accord.", "Peu importe, continuons."], "On vérifie en reformulant."),
  ] });

  /* ── Ngữ âm ── */
  them({ id: "gtb1cd2na1", bai: M + "ngu-am", ten: "Ngữ âm và chính tả: đại từ, conditionnel", consigne: CHON, cau: () => [
    q("Dans quelle phrase entend-on le son [z] entre le pronom et le verbe ?", "Je les aime.", ["Je les vois.", "Je l'aime."], "Liaison devant une voyelle : les‿aime."),
    q("« Vas-y » se prononce avec le son :", "[z] au milieu", ["[s] au milieu", "[v] au milieu"], "Le « s » se prononce [z] devant « y »."),
    q("Choisissez la bonne orthographe : « Je ___ parle souvent. » (à mes amis)", "leur", ["leurs", "l'heure"], "Devant un verbe, « leur » ne prend jamais de « s »."),
    q("Choisissez la bonne orthographe : « Mes voisins adorent ___ enfants. »", "leurs", ["leur", "l'heure"], "Devant un nom pluriel, « leurs » prend un « s »."),
    q("Choisissez la bonne orthographe : « Ce film, je ___ vu deux fois. »", "l'ai", ["les", "l'est"], "Pronom « l' » + ai."),
    q("Choisissez la bonne orthographe : « J'___ te parler une minute. »", "aimerais", ["aimerai", "aimeré"], "Demande polie : conditionnel, donc -ais."),
    q("Quelle forme contient le son [j] (comme dans « yoga ») à la fin ?", "nous pourrions", ["nous pourrons", "je pourrais"], "Conditionnel : -ions se prononce [jɔ̃]."),
    q("Dans « Dites-le-moi ! », quel mot porte l'accent ?", "moi", ["le", "dites"], "L'accent tombe sur la dernière syllabe du groupe."),
  ] });

  /* ── Đọc hiểu ── */
  const DOC = ["Lisez le texte de la leçon, repris ici, puis répondez aux questions.", "Đọc bài đọc (chép lại ở đây) rồi trả lời câu hỏi."];
  them({ id: "gtb1cd2dh1", bai: M + "doc-hieu", ten: "Đọc hiểu: căn phòng đổi lấy chút hiện diện", consigne: DOC, van: van("d1"), cau: () => [
    q("Comment Baptiste paie-t-il sa chambre ?", "En passant du temps avec Jacqueline", ["En faisant le ménage", "En lui donnant des cours de piano"], "Il dîne avec elle trois soirs par semaine et il est présent la nuit."),
    q("Qui a eu l'idée de cette colocation ?", "La fille de Jacqueline", ["Baptiste", "Jacqueline"]),
    q("Au début, comment Jacqueline imaginait-elle l'étudiant ?", "Fêtard et gourmand", ["Triste et silencieux", "Sérieux et sévère"], "Elle pensait qu'il allait « faire la fête et vider » son réfrigérateur."),
    q("Vrai ou faux ? En réalité, c'est Jacqueline qui fait du bruit.", "Vrai", ["Faux"], "« C'est moi qui l'empêche de dormir : j'écoute la radio très fort ! »"),
    q("Pourquoi une autre étudiante est-elle partie ?", "Elle ne se sentait pas libre.", ["Le loyer avait augmenté.", "Elle avait fini ses études."], "Elle se sentait surveillée."),
    q("Qu'est-ce que l'association a changé ensuite ?", "On se rencontre et on essaie avant de s'engager.", ["Les étudiants paient un petit loyer.", "Les étudiants ne peuvent plus partir le week-end."], "Deux rencontres avant de signer et un essai d'un mois."),
    q("Que signifie « on n'en a pas envie » dans la dernière phrase ?", "On n'a pas envie de cuisiner.", ["On n'a pas envie de manger.", "On n'a pas envie d'être seul."], "« En » remplace « cuisiner »."),
  ] });
  them({ id: "gtb1cd2dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc hiểu: ta còn biết hàng xóm không?", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Quel est le sujet de l'article ?", "Les relations entre voisins en ville", ["Le prix des logements en ville", "Le métier de gardien"]),
    q("Selon Farid Mansour, qu'est-ce qui a changé ?", "On s'intéresse moins aux autres.", ["On reçoit moins de colis.", "On déménage plus souvent."], "Avant, on demandait des nouvelles de la dame du sixième ; aujourd'hui, on demande où est le colis."),
    q("Pourquoi personne n'a aidé tout de suite le monsieur blessé ?", "Son voisin s'était trompé sur le bruit.", ["Son voisin était parti en vacances à la mer.", "Il n'avait pas appelé."], "Il croyait que c'était la télévision."),
    q("Que pense Irène Costa de la distance entre voisins ?", "Elle peut être une marque de respect.", ["C'est toujours de l'indifférence.", "Elle est dangereuse pour les enfants."], "« C'est aussi une forme de respect. »"),
    q("La fête organisée par Lucie Perrin :", "a plu, mais n'a rien changé", ["n'a intéressé personne", "a lieu tous les mois"], "« Et le lendemain, plus rien. »"),
    q("Pourquoi l'étagère fonctionne-t-elle ?", "Elle crée de petites rencontres régulières.", ["Elle permet aux habitants de gagner de l'argent.", "Elle remplace le gardien."], "« Les gens s'arrêtent, ils regardent, ils discutent deux minutes. »"),
    q("Quelle est la conclusion de l'auteur ?", "Il suffit de se connaître un peu.", ["Il faut devenir amis avec tous ses voisins.", "Il vaut mieux vivre à la campagne."], "« Il faut seulement cesser d'être des inconnus. »"),
  ] });
  them({ id: "gtb1cd2dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc hiểu: chung phòng, may mắn hay hình phạt?", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Quel est le moment le plus difficile pour Chloé ?", "Le soir, quand sa sœur se couche", ["Le matin, avant l'école", "Le week-end, quand elle travaille"], "Sa sœur éteint à vingt et une heures."),
    q("Pourquoi Chloé a-t-elle refusé le canapé du salon ?", "Elle aime parler avec sa sœur le soir.", ["Le salon est trop bruyant.", "Ses parents n'étaient pas d'accord."], "« On se raconte notre journée dans le noir. Ça me manquerait. »"),
    q("Qu'ont fait Malik et son frère ?", "Ils ont séparé la pièce en deux.", ["Ils ont changé de chambre.", "Ils ont vendu leurs livres."], "Une grande bibliothèque est au milieu de la pièce."),
    q("Vrai ou faux ? Leur solution a réduit les disputes.", "Vrai", ["Faux"], "« On se dispute beaucoup moins. »"),
    q("Selon Anne Vidal, quel est l'avantage de partager sa chambre ?", "On apprend à négocier.", ["On dort mieux.", "On dépense moins."]),
    q("Quel conseil donne-t-elle aux parents ?", "Laisser à l'adolescent un petit espace personnel", ["Interdire complètement le téléphone dans la chambre", "Donner une chambre à chaque enfant"], "« Un bureau, un tiroir qui ferme à clé. »"),
    q("Que veut dire Tom à la fin ?", "Être seul a aussi des inconvénients.", ["Ses copains sont trop jaloux de sa chambre.", "Il voudrait déménager."], "Il envie ses copains quand il y a de l'orage."),
  ] });

  /* ── Dạng đề: Nói phần 2 ── */
  const NOI = ["Jouez la scène : enregistrez une réponse pour chaque réplique de votre interlocuteur.", "Đóng vai: ghi âm một câu trả lời cho mỗi lượt lời của người đối diện."];
  const noi = (id, dt, ten, ds) => them({ id, bai: M + "de-noi-2", dt, ten, consigne: NOI, ghiAm: true, cau: () => ds.map(([p, m]) => v(p, m)) });
  noi("gtb1cd2noi1tp", "TP", "Nói phần 2: những gói hàng của hàng xóm", [
    ["Situation : votre voisin fait livrer tous ses colis chez vous sans vous demander. Vous allez le voir. Saluez-le et expliquez pourquoi vous venez.", "Bonsoir, excusez-moi de vous déranger. Je suis votre voisin du deuxième. Je viens vous voir au sujet de vos colis. Depuis un mois, le livreur les dépose tous chez moi, et j'en ai reçu quatre cette semaine."],
    ["Votre voisin : « Ah oui, je leur ai donné votre nom, parce que vous êtes toujours chez vous ! »", "C'est vrai que je travaille à la maison, mais justement, je travaille ! Quand on sonne pendant une réunion, je dois tout arrêter. La prochaine fois, parlez-m'en avant, s'il vous plaît."],
    ["Votre voisin : « Mais moi, je rentre à vingt heures. Je ne peux pas faire autrement. »", "Je comprends, ce n'est pas facile. Vous pourriez peut-être choisir un point relais. Il y en a un à la boulangerie, et elle ferme à vingt et une heures. Vous y passeriez en rentrant."],
    ["Votre voisin : « Le point relais, j'y ai pensé, mais certains colis sont très lourds. »", "Dans ce cas, on pourrait trouver un compromis. Pour les gros colis, prévenez-moi la veille par message, et je m'en occuperai si je suis libre. Pour les autres, vous utiliseriez le point relais. Ça vous va ?"],
    ["Votre voisin : « D'accord, ça me semble juste. Je suis désolé, je ne pensais pas que ça vous gênait. » Terminez la conversation.", "Ne vous inquiétez pas, je ne vous en veux pas. Alors, on fait comme ça : un message la veille pour les gros colis. Voici mon numéro. Merci de votre compréhension, et bonne soirée !"],
  ]);
  noi("gtb1cd2noi1jr", "JR", "Nói phần 2: xin tự đạp xe đi học", [
    ["Situation : ton père t'accompagne au lycée en voiture tous les matins. Tu voudrais y aller seul à vélo. Commence la conversation et explique ce que tu veux.", "Papa, tu as cinq minutes ? Je voudrais te parler de quelque chose. J'aimerais aller au lycée à vélo, tout seul. C'est à deux kilomètres, et presque tous mes copains y vont comme ça."],
    ["Ton père : « À vélo ? Avec toutes ces voitures ? Il n'en est pas question. »", "Je comprends ton inquiétude, mais il y a une piste cyclable depuis septembre, et elle passe derrière le parc. Je l'ai prise samedi avec Hugo : on ne traverse qu'une seule grande rue."],
    ["Ton père : « Et quand il pleut ? Et l'hiver, quand il fait nuit ? »", "Tu as raison, l'hiver, c'est plus dangereux. Dans ce cas, quand il pleut ou quand il fait nuit, tu pourrais continuer à m'emmener. Et je porterais toujours mon casque et un gilet jaune."],
    ["Ton père : « La semaine dernière, tu es parti en retard deux fois avec moi. Alors, tout seul... »", "C'est vrai, je le reconnais. Mais si je suis responsable de l'heure, je ferai plus attention. Et si on faisait un essai de deux semaines ? Si j'arrive en retard une seule fois, on arrête."],
    ["Ton père : « Bon. Deux semaines, mais on fait le trajet ensemble dimanche. » Termine la conversation.", "Super, merci papa ! On le fait dimanche matin, d'accord. Et je t'enverrai un message en arrivant tous les jours, je te le promets. Tu verras, tu vas gagner une demi-heure le matin !"],
  ]);
  them({ id: "gtb1cd2noi0", bai: M + "de-noi-2", ten: "Nói phần 2: chiến thuật từng lượt lời", consigne: CHON, cau: () => [
    q("Combien de temps dure l'exercice en interaction du DELF B1 ?", "3 à 4 minutes", ["1 à 2 minutes", "10 minutes"]),
    q("L'examinateur refuse votre première proposition. Que faites-vous ?", "Vous reconnaissez son problème et vous proposez autre chose.", ["Vous répétez la même proposition, mais plus fort et plus vite.", "Vous changez de sujet."], "Son refus fait partie du jeu."),
    q("L'examinateur joue le directeur d'une piscine. Vous lui dites :", "vous", ["tu", "tu au début, puis vous"]),
    q("Quelle phrase ouvre le mieux une réclamation ?", "Je viens vous voir au sujet de mon inscription.", ["Vous avez encore fait une erreur !", "Je ne suis pas content, et vous savez pourquoi."]),
    q("Vous ne comprenez pas un mot. La meilleure réaction :", "« Qu'est-ce que vous entendez par là ? »", ["Rester silencieux et attendre la suite de l'échange", "« Oui, d'accord. »"], "Demander une explication est normal et montre que vous savez communiquer."),
    q("Quelle phrase conclut le mieux l'échange ?", "Alors, on se retrouve samedi à dix heures. Merci beaucoup !", ["Voilà, j'ai fini, je n'ai plus rien à vous dire sur ce sujet.", "Je ne sais pas, on verra."], "On rappelle ce qui a été décidé."),
  ] });

  /* ── Dạng đề: Nghe bài 1 (đọc lời hội thoại, chưa có audio) ── */
  const NGHE = ["Lisez la conversation comme si vous l'entendiez, puis répondez aux six questions.", "Đọc lời hội thoại như thể bạn đang nghe, rồi trả lời sáu câu hỏi."];
  them({ id: "gtb1cd2ng1", bai: M + "de-nghe-1", ten: "Nghe bài 1: món quà cho bà", consigne: NGHE, van: luotThoai([
    ["Inès", "Allô, Romain ? Tu as deux minutes ? C'est pour les quatre-vingts ans de mamie."],
    ["Romain", "Ah, tu tombes bien ! Je voulais t'en parler. Tout le monde est d'accord pour le restaurant ?"],
    ["Inès", "Non, justement. J'ai appelé papa hier. Il dit que mamie n'entend plus rien dès qu'il y a du bruit. À Noël, elle avait passé le repas à sourire sans rien comprendre."],
    ["Romain", "C'est vrai, la pauvre. Alors, chez toi ? Tu as un jardin."],
    ["Inès", "J'y ai pensé, mais on sera vingt-deux, et en mars, il peut pleuvoir. Et si on louait la petite salle de la mairie ? Elle coûte quatre-vingts euros la journée."],
    ["Romain", "Pas mal. Je peux m'en occuper, je travaille juste à côté. Et le cadeau ? L'année dernière, on lui avait offert une tablette, et elle est toujours dans la boîte."],
    ["Inès", "C'est toi qui avais insisté ! Moi, j'aimerais quelque chose de plus personnel. Tu te souviens de ses cahiers de recettes ?"],
    ["Romain", "Ceux qui tombent en morceaux ? Bien sûr, elle ne nous laisse pas les toucher."],
    ["Inès", "Papa pourrait les lui emprunter discrètement. On les taperait à l'ordinateur, on ajouterait des photos de famille, et on en ferait imprimer un exemplaire pour chacun."],
    ["Romain", "Génial ! Mais son écriture est impossible à lire."],
    ["Inès", "Tante Odile la lit très bien, elle a cuisiné avec elle pendant trente ans. Je lui en ai déjà parlé, elle est ravie."],
    ["Romain", "Alors, je n'ai rien à faire, moi ?"],
    ["Inès", "Si ! Tu dessines bien : fais-nous la couverture. Et surtout, ne dis rien à mamie. Tu la vois tous les dimanches, et tu n'as jamais su garder un secret !"],
    ["Romain", "Moi ? D'accord, d'accord. Dimanche, je lui parlerai seulement du temps qu'il fait."],
  ]), cau: () => [
    q("De quoi parlent Inès et Romain ?", "De l'organisation d'un anniversaire", ["Des problèmes de santé de leur père", "D'un repas de Noël"]),
    q("Pourquoi n'iront-ils pas au restaurant ?", "Leur grand-mère y entend mal.", ["C'est trop cher.", "Il n'y a plus de place."], "Elle n'entend plus rien dès qu'il y a du bruit."),
    q("Où aura lieu la fête ?", "Dans une salle louée", ["Dans le jardin d'Inès", "Chez leur grand-mère"], "Ils choisissent la petite salle de la mairie."),
    q("Que sait-on du cadeau de l'année dernière ?", "Il n'a jamais servi.", ["Il a été très utile.", "Il est tombé en morceaux."], "La tablette est toujours dans la boîte."),
    q("Quel cadeau vont-ils préparer ?", "Un livre de recettes de famille", ["Un album de dessins d'enfants", "Un cours de cuisine avec un chef"]),
    q("Pourquoi Inès fait-elle une remarque à Romain à la fin ?", "Elle a peur qu'il parle trop.", ["Il oublie toujours les dates.", "Il ne voit pas assez sa grand-mère."], "« Tu n'as jamais su garder un secret ! »"),
  ] });
  them({ id: "gtb1cd2ng2tp", bai: M + "de-nghe-1", dt: "TP", ten: "Nghe bài 1: cô chủ nhà muốn bán căn hộ", consigne: NGHE, van: luotThoai([
    ["Antoine", "Tu as l'air fatiguée, Mai. Encore les travaux chez tes voisins ?"],
    ["Mai", "Non, les travaux sont finis, enfin ! C'est ma propriétaire. Elle m'a écrit hier : elle vend l'appartement."],
    ["Antoine", "Oh non ! Tu dois partir quand ?"],
    ["Mai", "Dans six mois, à la fin du bail. Ce n'est pas demain, mais j'y habite depuis sept ans. Je connais tout le monde, et l'école de ma fille est en face."],
    ["Antoine", "Et tu ne pourrais pas l'acheter, toi ?"],
    ["Mai", "J'y ai réfléchi toute la nuit. Le prix est correct, mais avec mon salaire, la banque ne me prêtera jamais assez."],
    ["Antoine", "À ta place, je lui demanderais quand même un rendez-vous. À la banque, je veux dire. Ma sœur gagnait moins que toi quand elle a acheté."],
    ["Mai", "C'est vrai ? Elle avait des économies, peut-être."],
    ["Antoine", "Un peu, mais surtout, elle avait trouvé une aide de la ville pour les familles qui achètent leur premier logement. Je peux lui demander le nom du service."],
    ["Mai", "Je veux bien, merci. Tu sais, ma voisine du dessus m'a proposé autre chose. Son fils part à l'étranger, et son appartement sera libre en septembre. Même immeuble, même loyer."],
    ["Antoine", "Mais c'est parfait ! Pourquoi tu hésites ?"],
    ["Mai", "Il n'a qu'une chambre. Ma fille a onze ans, elle a besoin de la sienne. Moi, je dormirais dans le salon..."],
    ["Antoine", "Pendant un an, peut-être, mais pas pendant dix ! Commence par la banque. Si ça ne marche pas, tu garderas l'autre solution."],
    ["Mai", "Tu as raison. Je les appelle demain matin. Et je dis à ma voisine de m'attendre jusqu'à la fin du mois."],
  ]), cau: () => [
    q("Pourquoi Mai est-elle inquiète ?", "Son logement va être vendu.", ["Son loyer va augmenter.", "Ses voisins font des travaux."], "Les travaux sont finis ; sa propriétaire vend l'appartement."),
    q("Pourquoi Mai aimerait-elle rester là ?", "Sa vie et l'école de sa fille y sont.", ["Son bureau est en face.", "L'appartement est très grand."]),
    q("Que pense d'abord Mai d'un achat ?", "Elle n'aura pas assez d'argent.", ["Le prix est trop élevé pour le quartier.", "L'appartement est en mauvais état."], "Le prix est correct, mais la banque ne lui prêtera pas assez, pense-t-elle."),
    q("Comment la sœur d'Antoine a-t-elle pu acheter ?", "La ville l'a aidée.", ["Sa famille lui a prêté de l'argent.", "Elle avait un gros salaire."], "Une aide de la ville pour un premier logement."),
    q("Quel est le défaut de l'appartement proposé par la voisine ?", "Il est trop petit.", ["Il est trop loin.", "Il est plus cher."], "Il n'a qu'une chambre."),
    q("Que décide Mai ?", "De contacter d'abord la banque", ["De louer l'autre appartement tout de suite", "De quitter la ville"], "Elle appelle demain matin et demande à sa voisine d'attendre."),
  ] });
  them({ id: "gtb1cd2ng2jr", bai: M + "de-nghe-1", dt: "JR", ten: "Nghe bài 1: bất đồng về phòng câu lạc bộ", consigne: NGHE, van: luotThoai([
    ["Jeanne", "Bilal ! Tu sais que votre groupe de musique a encore pris la salle du club, hier ?"],
    ["Bilal", "Bien sûr, on répète le mercredi. Le concert est dans trois semaines !"],
    ["Jeanne", "Le mercredi, c'est nous, le club de théâtre. On a attendu dans le couloir pendant quarante minutes, et on est tous rentrés chez nous."],
    ["Bilal", "Attends, M. Perrot nous a donné la salle en septembre. Il me l'a dit lui-même."],
    ["Jeanne", "À nous aussi, il l'avait promise ! Regarde, j'ai gardé son message."],
    ["Bilal", "Ah... Il a écrit la même chose aux deux clubs. Il a dû se tromper. Je suis désolé pour hier, je croyais que vous étiez en retard."],
    ["Jeanne", "Ce n'est pas ta faute. Mais comment on fait ? Nous, on joue le 15 mai, et on n'a pas encore appris la dernière scène."],
    ["Bilal", "Vous pourriez répéter dans la cour, il fait beau maintenant."],
    ["Jeanne", "On a essayé une fois. Les élèves nous regardaient et ils riaient, on oubliait nos textes."],
    ["Bilal", "Et si on partageait ? Une semaine pour vous, une semaine pour nous."],
    ["Jeanne", "Ça ne suffira pas avant le spectacle. Et la salle de dessin, au premier étage ? Elle est vide le mercredi."],
    ["Bilal", "On ne peut pas y mettre la batterie, il y a trop d'escaliers. Mais vous, vous n'avez pas d'instruments !"],
    ["Jeanne", "C'est vrai. Il faudrait seulement pousser les tables. Mais on a besoin de la grande salle pour la dernière répétition."],
    ["Bilal", "Après le concert, on vous la laisse jusqu'au 15 mai. On va le dire ensemble à M. Perrot ?"],
    ["Jeanne", "Oui, et cette fois, on lui demande de l'écrire dans le planning !"],
  ]), cau: () => [
    q("Quel est le problème ?", "Deux clubs utilisent la même salle.", ["Un élève a cassé un instrument de musique.", "Un concert a été annulé."]),
    q("Qui est responsable de la confusion ?", "M. Perrot", ["Bilal", "Jeanne"], "Il a écrit la même chose aux deux clubs."),
    q("Comment Bilal réagit-il quand il lit le message ?", "Il présente ses excuses.", ["Il se met en colère.", "Il dit que Jeanne ment."], "« Je suis désolé pour hier. »"),
    q("Pourquoi le club de théâtre ne veut-il pas répéter dans la cour ?", "Les autres élèves les gênent.", ["Il fait trop froid.", "Il y a trop d'escaliers."], "Les élèves regardaient et riaient."),
    q("Où le club de théâtre va-t-il répéter pour le moment ?", "Dans la salle de dessin", ["Dans la grande salle", "Dans le couloir"], "Il faudra seulement pousser les tables."),
    q("Que veulent-ils demander à M. Perrot ?", "De noter leur accord", ["De changer la date du concert", "D'acheter une nouvelle batterie"], "« On lui demande de l'écrire dans le planning ! »"),
  ] });

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  const THU = "<p><strong>Courrier des lecteurs : « Mon voisin joue du piano »</strong></p><p>Il y a deux ans, un étudiant du conservatoire s'est installé au-dessus de chez moi. Le premier matin, à huit heures, j'ai entendu les mêmes dix notes, jouées quarante fois. J'ai cru devenir fou. Je travaille la nuit, dans un hôpital, et je me couche à sept heures.</p><p>J'ai d'abord fait ce qu'il ne faut pas faire : j'ai frappé au plafond avec un balai. Il s'est arrêté, puis il a recommencé, moins fort. Le lendemain, je lui ai laissé un mot assez sec dans sa boîte aux lettres. Il ne m'a pas répondu, et pendant une semaine, je n'ai plus rien entendu. Je devais être content. En fait, j'avais un peu honte.</p><p>Alors je suis monté. C'est un garçon de dix-neuf ans qui m'a ouvert, très pâle. Il préparait un concours et il n'osait plus toucher son piano. Je lui ai expliqué mes horaires, il m'a montré les siens. Nous avons trouvé un compromis en cinq minutes : il joue à partir de quinze heures, et je l'avertis quand je suis en congé, car ces jours-là, il peut commencer plus tôt.</p><p>Il a raté son concours cette année-là, et il l'a réussi l'année suivante. Il m'a invité à son premier concert. J'y ai reconnu les dix notes du premier matin : elles étaient au milieu d'un morceau magnifique. Aujourd'hui, il a déménagé, et le matin, je trouve l'immeuble trop silencieux.</p><p><em>Gérard, Lille</em></p>";
  them({ id: "gtb1cd2kt", bai: M + "kiem-tra", ten: "Kiểm tra cuối Chủ đề 2: Vivre ensemble", consigne: ["Répondez à toutes les questions. Pour la partie lecture, lisez la lettre de Gérard.", "Trả lời mọi câu hỏi. Ở phần đọc, đọc lá thư của Gérard."], van: THU, cau: () => [
    q("Vocabulaire. Je n'ai pas d'échelle, je vais en ___ une à mon voisin.", "emprunter", ["prêter", "supporter"], "Celui qui demande emprunte."),
    q("Vocabulaire. « Elle m'en veut » veut dire :", "elle est fâchée contre moi", ["elle a besoin de moi", "elle me ressemble"]),
    q("Vocabulaire. Il sait qu'il s'est trompé et il le dit. Il :", "reconnaît ses torts", ["hausse le ton", "est de mauvaise foi"]),
    q("Vocabulaire. Après le dîner, qui ___ la vaisselle ?", "fait", ["passe", "sort"], "On dit « faire la vaisselle »."),
    d("Vocabulaire. Tu peux ___ sur moi, je serai là. (trông cậy)", "compter"),
    d("Vocabulaire. Je suis très ___ de ma sœur, je lui raconte tout. (thân thiết)", "proche"),
    d("Vocabulaire. Personne n'était d'accord, puis on a trouvé un ___. (giải pháp dung hoà)", "compromis"),
    d("Vocabulaire. C'est ton ___ de sortir les poubelles, je l'ai fait hier. (lượt)", "tour"),
    q("Grammaire. Mes voisins sont en vacances. Je ___ ai promis d'arroser leurs plantes.", "leur", ["les", "en"], "Promettre à quelqu'un."),
    q("Grammaire. Ta mère est là, va ___ aider.", "l'", ["lui", "y"], "Aider quelqu'un : COD."),
    d("Grammaire. Les photos ? Je les ai ___ (prendre) hier.", "prises", "Le COD « les » (les photos) est placé avant.", true),
    q("Grammaire. Déménager ? Nous ___ pensons souvent.", "y", ["en", "le"], "Penser à quelque chose."),
    q("Grammaire. Il est marié ? Je ne ___ savais pas.", "le", ["en", "y"], "« Le » remplace toute l'idée."),
    d("Grammaire. Des enfants ? Elle ___ a trois. (đại từ)", "en", "Avec un nombre, on utilise « en ».", true),
    q("Grammaire. C'est important, ___ !", "dis-le-moi", ["dis-moi-le", "le me dis"], "Verbe, puis le, puis moi."),
    q("Grammaire. Il est timide, ___.", "ne lui pose pas cette question", ["ne pose-lui pas cette question", "pose pas lui cette question"], "À la forme négative, le pronom est avant le verbe."),
    d("Grammaire. ___-vous (pouvoir) parler moins fort, s'il vous plaît ?", "Pourriez", "Demande polie au conditionnel.", true),
    q("Grammaire. Et si on ___ une pause ?", "faisait", ["ferait", "fera"], "Après « et si » : imparfait."),
    q("Lecture. Pourquoi le piano gênait-il Gérard le matin ?", "Il dormait à cette heure-là.", ["Il étudiait la musique.", "Il recevait des malades chez lui."], "Il travaille la nuit et se couche à sept heures."),
    q("Lecture. Que s'est-il passé après le mot dans la boîte aux lettres ?", "Le jeune homme a cessé de jouer.", ["Le jeune homme a répondu.", "Le jeune homme a joué plus fort."], "« Pendant une semaine, je n'ai plus rien entendu. »"),
    q("Lecture. Pourquoi Gérard est-il monté ?", "Il regrettait sa façon de faire.", ["Il voulait se plaindre encore.", "Il était invité à un concert."], "Il avait un peu honte."),
    q("Lecture. Quand le jeune homme peut-il jouer plus tôt ?", "Quand Gérard ne travaille pas", ["Quand Gérard est à l'hôpital", "Avant un concours"], "Gérard l'avertit quand il est en congé."),
    q("Lecture. Vrai ou faux ? Le jeune homme a réussi son concours du premier coup.", "Faux", ["Vrai"], "Il l'a raté une fois et l'a réussi l'année suivante."),
    q("Lecture. Que ressent Gérard aujourd'hui ?", "Le piano lui manque.", ["Il est enfin tranquille et content.", "Il est fâché que son voisin soit parti."], "Il trouve l'immeuble trop silencieux."),
    v("Écriture. Vous répondez à Gérard dans le même journal. Vous racontez un désaccord avec un voisin, un ami ou un membre de votre famille, vous dites comment vous l'avez réglé et vous donnez un conseil aux lecteurs. (80 mots minimum)", "Bonjour Gérard, Votre lettre m'a fait sourire, parce que j'ai connu une situation semblable. Mon frère et moi, nous partagions une voiture. Il me la rendait toujours sans essence, et je lui en voulais beaucoup. Un matin, je suis arrivée en retard à un examen à cause de lui, et nous nous sommes disputés. Le soir, nous en avons parlé calmement. Depuis, celui qui prend la voiture fait le plein. À la place des lecteurs, je n'attendrais pas la colère : un problème, il vaut mieux en parler quand il est encore petit."),
  ] });
};
