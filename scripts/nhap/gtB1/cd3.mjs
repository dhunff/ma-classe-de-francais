/* Bài tập Chủ đề 3 Giáo trình B1: Voyager autrement. Lời giải bằng tiếng Pháp. Hội thoại và bài đọc lấy thẳng từ
 * src/content/giaoTrinh/b1/docCd3KyNang.js, đừng chép lại ở đây. Bảng OUI/NON (Đọc bài 1) dựng bằng `b` của gt_b1.mjs:
 * bốn tài liệu in ở phần ngữ liệu, vì bảng của màn Luyện tập chỉ hiện tên cột. */
import { HOI_THOAI, BAI_DOC } from "../../../src/content/giaoTrinh/b1/docCd3KyNang.js";

const CHON = ["Choisissez la bonne réponse.", "Chọn câu trả lời đúng."];
const HON = ["Répondez aux questions et complétez les phrases.", "Trả lời câu hỏi và điền vào chỗ trống."];
const DOI = ["Transformez les phrases comme indiqué.", "Biến đổi câu theo yêu cầu."];
const VIET = ["Écrivez un petit texte. Relisez-vous avant d'envoyer.", "Viết một đoạn ngắn. Đọc lại trước khi gửi."];
const DOC = ["Lisez l'article, puis répondez aux questions.", "Đọc bài báo rồi trả lời câu hỏi."];
const THOAI = ["Lisez le dialogue, puis répondez aux questions.", "Đọc hội thoại rồi trả lời câu hỏi."];
const van = (k) => BAI_DOC[k].van.map((p) => `<p>${p}</p>`).join("");
const thoai = (k) => HOI_THOAI[k].luot.map((l) => `<p><strong>${l.ai} :</strong> ${l.fr}</p>`).join("");
const vanBang = (tinh, ds) => `<p>${tinh}</p>` + ds.map(([ten, chu], i) => `<p><strong>Document ${i + 1}.</strong> <em>${ten}</em></p><p>${chu}</p>`).join("");

export default ({ them, q, d, v, g, b }) => {
  const M = "b1-cd3-";
  /* ── Từ vựng ── */
  them({ id: "gtb1cd3tv1", bai: M + "tv-luu-tru", ten: "Từ vựng: chỗ ở khi đi xa", consigne: HON, cau: () => [
    g("Associez chaque personne à son hébergement.", ["Je veux partager une chambre et rencontrer d'autres jeunes.", "Nous sommes huit et nous voulons cuisiner nous-mêmes.", "J'aimerais un petit déjeuner préparé par la propriétaire.", "On vous prête notre appartement et vous nous prêtez le vôtre."], ["une chambre d'hôtes", "un échange de maisons", "une auberge de jeunesse", "un hôtel quatre étoiles", "un gîte"], [2, 4, 0, 1]),
    q("La chambre ___ la mer : on voit les bateaux du lit.", "donne sur", ["donne à", "regarde à"], "On dit « donner sur »."),
    q("« L'hôtel est complet » veut dire :", "il n'y a plus de place", ["tout est compris dans le prix", "il a tous les services"]),
    q("On verse un acompte :", "au moment de la réservation", ["après le séjour", "quand on a cassé un objet"], "C'est une partie du prix, payée à l'avance."),
    q("En demi-pension, on a :", "le petit déjeuner et le dîner", ["la moitié d'une chambre", "seulement le déjeuner"]),
    d("Si vous changez d'avis, vous pouvez ___ sans frais. (huỷ)", "annuler"),
    d("Nous avons ___ chez l'habitant, dans un petit village. (ở tạm)", "logé|dormi"),
    d("Le petit déjeuner est ___ dans le prix. (bao gồm)", "compris|inclus"),
    d("Le camping se trouve en pleine ___, loin de tout. (thiên nhiên)", "nature"),
    d("Bon ___ dans notre région ! (kỳ nghỉ, chuyến lưu lại)", "séjour"),
  ] });
  them({ id: "gtb1cd3tv2", bai: M + "tv-co-trach-nhiem", ten: "Từ vựng: du lịch có trách nhiệm", consigne: HON, cau: () => [
    g("Associez chaque action à une idée.", ["Je pars en novembre.", "J'achète mon fromage à la ferme.", "Je remporte mes déchets.", "Je mets deux jours pour aller à Rome."], ["voyager lentement", "ne pas laisser de traces", "profiter du tourisme de masse", "partir hors saison", "aider un producteur local"], [3, 4, 1, 0]),
    q("Le tourisme ___ aux commerçants du village.", "profite", ["envahit", "évite"], "« Profiter à quelqu'un » = lui être utile."),
    q("En août, les touristes ___ la petite plage.", "envahissent", ["envahient", "envahent"], "« Envahir » se conjugue comme « finir »."),
    q("Sur un site protégé, on doit surtout :", "suivre les règles", ["payer très cher", "porter un casque"]),
    q("« Éviter la foule », c'est :", "aller là où il y a peu de monde", ["se perdre au milieu des gens", "voyager en grand groupe"]),
    d("Le tourisme fait ___ toute la vallée. (nuôi sống)", "vivre"),
    d("L'île ___ le nombre de visiteurs à cent par jour. (giới hạn)", "limite"),
    d("Nous avons pris le ___ de nuit pour Venise. (tàu hoả)", "train"),
    d("Chaque voyage a un ___ sur l'environnement. (tác động)", "impact|effet"),
    d("On doit ___ la nature et les habitants. (tôn trọng)", "respecter"),
  ] });
  them({ id: "gtb1cd3tv3", bai: M + "tv-khac-biet", ten: "Từ vựng: khác biệt văn hoá", consigne: HON, cau: () => [
    g("Associez chaque situation à une expression.", ["J'ai offert des chrysanthèmes à mon hôtesse : en France, c'est la fleur des tombes !", "Je pensais que les Anglais étaient tous froids. J'avais tort.", "Il a compris « jeudi » et moi « lundi ».", "Je pense à la soupe de ma mère et j'ai envie de pleurer."], ["un malentendu", "le mal du pays", "une gaffe", "une coutume", "un préjugé"], [2, 4, 0, 1]),
    q("Je me suis vite adapté ___ la vie à Montréal.", "à", ["de", "avec"], "S'adapter à."),
    q("Se déchausser, c'est enlever :", "ses chaussures", ["son manteau", "son chapeau"]),
    q("Au marché, elle demande un prix plus bas. Elle :", "marchande", ["fait la bise", "se déchausse"]),
    q("« Je suis à l'aise avec eux » veut dire :", "je me sens bien", ["je suis assis à côté", "je leur dois de l'argent"]),
    d("Pour dire bonjour, il m'a ___ la main. (bắt tay)", "serré"),
    d("J'ai été ___ par le silence dans le bus. (ngạc nhiên, một bạn nam nói)", "surpris|étonné"),
    d("Ils ont l'___ de dîner très tôt. (thói quen)", "habitude"),
    d("Offrir du thé aux visiteurs est une ___ du village. (phong tục)", "coutume|tradition"),
    d("Les bonnes ___ ne sont pas les mêmes partout. (phép lịch sự)", "manières"),
  ] });
  them({ id: "gtb1cd3tv4", bai: M + "tv-su-co", ten: "Từ vựng: sự cố và khiếu nại", consigne: HON, cau: () => [
    g("Associez chaque problème à une phrase.", ["Le premier train avait trente minutes de retard.", "Mon sac était ouvert et mon argent n'était plus là.", "Il y a de la fumée sous le capot du car.", "Le site annonçait une piscine : il n'y en a pas."], ["Nous sommes tombés en panne.", "L'hôtel ne correspond pas à la description.", "J'ai raté ma correspondance.", "On m'a offert un dédommagement.", "Je me suis fait voler."], [2, 4, 0, 1]),
    q("Je voudrais ___ une réclamation.", "faire", ["mettre", "donner"], "On dit « faire une réclamation »."),
    q("Nous avons été déçus ___ l'accueil.", "par", ["à", "sur"], "Déçu par quelque chose."),
    q("Un remboursement, c'est :", "l'argent qu'on vous rend", ["l'argent que vous prêtez", "une somme versée à l'avance"]),
    q("« Dans les plus brefs délais » veut dire :", "très vite", ["en quelques mots", "à la fin du mois"]),
    d("Notre vol a été ___ à cause du brouillard. (huỷ)", "annulé"),
    d("La compagnie a ___ ma valise. (làm thất lạc)", "égaré|perdu"),
    d("Je ___ une copie de la facture à ce courrier. (gửi kèm)", "joins"),
    d("Pour s'excuser, l'hôtel a fait un ___ commercial. (cử chỉ, ưu đãi)", "geste"),
    d("Nous sommes en retard, nous avons eu un ___. (chuyện ngoài dự tính)", "imprévu"),
  ] });
  them({ id: "gtb1cd3tv5", bai: M + "tv-tu-to-chuc", dt: "TP", ten: "Từ vựng: tự tổ chức chuyến đi", consigne: HON, cau: () => [
    g("Associez chaque étape à une phrase.", ["fixer un budget", "comparer les prix", "faire un itinéraire", "voyager léger"], ["Un petit sac à dos, c'est tout.", "Mille euros, pas un de plus.", "J'ai un visa de trois mois.", "D'abord Porto, puis Lisbonne, enfin Faro.", "Ce site est moins cher que l'autre."], [1, 4, 3, 0]),
    q("Nous sommes ___ par une agence pour ce voyage.", "passés", ["allés", "faits"], "« Passer par une agence »."),
    q("L'été prochain, je ___ mon oncle à Lille.", "rendrai visite à", ["visiterai", "ferai visite"], "On visite un lieu, on rend visite à une personne."),
    q("« On achètera les tickets sur place » veut dire :", "quand on sera arrivés", ["avant de partir", "sur Internet"]),
    q("Il n'a rien préparé, il décide au dernier moment. Il :", "improvise", ["dépasse le budget", "compare"]),
    d("Mon passeport n'est plus ___ depuis mars. (còn hiệu lực)", "valable|valide"),
    d("Une ___ voyage peut payer le médecin à l'étranger. (bảo hiểm)", "assurance"),
    d("La première ___ du voyage est Hué. (chặng)", "étape"),
    d("On peut ___ une voiture à l'aéroport. (thuê)", "louer"),
    d("Je fais ma ___ de visa en ligne. (đơn xin)", "demande"),
  ] });
  them({ id: "gtb1cd3tv6", bai: M + "tv-trao-doi", dt: "JR", ten: "Từ vựng: trao đổi học sinh", consigne: HON, cau: () => [
    g("Associez chaque mot à sa définition.", ["la famille d'accueil", "l'accompagnatrice", "l'autorisation parentale", "la correspondante"], ["l'adulte qui voyage avec le groupe", "la fille avec qui on fait l'échange", "le document signé par les parents", "le journal du voyage", "les personnes chez qui on dort"], [4, 0, 2, 1]),
    q("Au printemps, nous ___ nos correspondants chez nous.", "accueillerons", ["accueillirons", "accueillions"], "Futur : j'accueillerai."),
    q("« Tu te débrouilles bien » veut dire :", "tu trouves des solutions seul", ["tu parles trop vite", "tu ranges bien ta chambre"]),
    q("Le premier soir, je n'osais pas parler. J'étais :", "intimidé", ["bruyant", "débrouillard"]),
    q("On a gardé le contact : on :", "s'écrit encore", ["ne se parle plus", "s'est disputés"]),
    d("J'ai fait beaucoup de ___ en anglais. (tiến bộ)", "progrès"),
    d("Le matin, on ___ les cours avec eux. (theo học, suivre)", "suit"),
    d("Jeudi, il y a une ___ au musée. (buổi tham quan)", "sortie|visite"),
    d("L'échange ___ dure deux semaines. (thuộc nhà trường)", "scolaire"),
    d("J'ai ___ une boîte de thé à mes hôtes. (tặng)", "offert|donné"),
  ] });

  /* ── Ngữ pháp 1: futur proche, futur simple ── */
  let N = M + "np-tuong-lai";
  them({ id: "gtb1cd3np11", bai: N, ten: "Futur proche hay futur simple?", consigne: CHON, cau: () => [
    q("Attention, le vase ___ !", "va tomber", ["tombera", "est tombé"], "On voit que l'action est sur le point d'arriver."),
    q("Un jour, peut-être, les gens ___ sur la Lune.", "habiteront", ["vont juste habiter", "habitaient"], "Prévision lointaine : futur simple."),
    q("Quand tu ___ là-bas, envoie-moi une photo.", "seras", ["es", "étais"], "« Quand » + futur pour parler de l'avenir."),
    q("Si tu ___ le temps, passe nous voir.", "as", ["auras", "aurais"], "Après « si » : présent."),
    q("Dès que nous ___ l'adresse, nous vous l'enverrons.", "aurons", ["avons eu", "avions"], "« Dès que » + futur."),
    q("Demain, je ___ à six heures, c'est décidé.", "pars", ["partais", "suis parti"], "Le présent peut exprimer un futur certain."),
    q("Quelle phrase est correcte ?", "Nous n'allons pas prendre l'avion.", ["Nous allons ne prendre pas l'avion.", "Nous n'allons prendre pas l'avion."], "« Ne... pas » entoure le verbe « aller »."),
    q("Tant que tu ___ malade, tu resteras au lit.", "seras", ["as été", "étais"], "« Tant que » + futur."),
  ] });
  them({ id: "gtb1cd3np12", bai: N, ten: "Chia động từ ở futur simple", consigne: ["Mettez le verbe entre parenthèses au futur simple.", "Chia động từ trong ngoặc ở futur simple."], cau: () => [
    d("Demain, nous ___ le musée. (visiter)", "visiterons", "", true), d("Je t'___ une carte postale. (envoyer)", "enverrai", "", true), d("Vous ___ faire une pause. (pouvoir)", "pourrez", "", true),
    d("Ils ___ par le train de nuit. (venir)", "viendront", "", true), d("Tu ___ le bus numéro douze. (prendre)", "prendras", "Prendre perd son « e » final.", true), d("Il ___ réserver très tôt. (falloir)", "faudra", "", true),
    d("On ___ la vérité un jour. (savoir)", "saura", "", true), d("Elles ___ à pied. (aller)", "iront", "", true), d("Je ___ mes vieux amis à Dakar. (voir)", "verrai", "", true),
  ] });
  them({ id: "gtb1cd3np13", bai: N, ten: "Đổi câu sang tương lai", consigne: DOI, cau: () => [
    d("Je vais réserver l'hôtel. (futur simple) → Je ___ l'hôtel.", "réserverai", "", true),
    d("Nous ferons nos valises. (futur proche) → Nous ___ nos valises.", "allons faire", "Aller au présent + infinitif.", true),
    d("Si j'arrive tôt, je t'appellerai. (avec quand) → Quand j'___ tôt, je t'appellerai.", "arriverai", "Après « quand », le futur.", true),
    d("Quand il fera beau, on sortira. (avec si) → S'il ___ beau, on sortira.", "fait", "Après « si », le présent.", true),
    d("Elle va être contente. (futur simple) → Elle ___ contente.", "sera", "", true),
    d("Tu verras le port. (futur proche) → Tu ___ le port.", "vas voir", "", true),
    d("Ils ont une grande chambre. (futur simple) → Ils ___ une grande chambre.", "auront", "", true),
  ] });
  them({ id: "gtb1cd3np14", bai: N, ten: "Viết: chuyến đi trong mơ", consigne: VIET, cau: () => [
    v("Décrivez un voyage que vous ferez un jour : où vous irez, avec qui, comment vous voyagerez et ce que vous ferez là-bas. Utilisez le futur simple et au moins une phrase avec « quand ». (70 mots minimum)", "Un jour, je traverserai le Japon à vélo avec ma sœur. Nous partirons au printemps, quand les cerisiers seront en fleurs. Nous roulerons lentement et nous dormirons dans de petites auberges. Le matin, nous mangerons du poisson et du riz, comme les gens du pays. Quand nous serons fatiguées, nous prendrons un bain chaud. Je parlerai un peu japonais, et ma sœur dessinera tout dans son carnet. À la fin, nous vendrons nos vélos et nous rentrerons avec beaucoup d'histoires."),
  ] });

  /* ── Ngữ pháp 2: futur antérieur ── */
  N = M + "np-futur-anterieur";
  them({ id: "gtb1cd3np21", bai: N, ten: "Việc nào xong trước trong tương lai?", consigne: CHON, cau: () => [
    q("Quand j'___ ce livre, je te le prêterai.", "aurai lu", ["ai lu", "avais lu"], "La lecture sera finie avant le prêt."),
    q("Dès qu'elle ___, nous passerons à table.", "sera arrivée", ["aura arrivée", "est arrivée"], "« Arriver » se conjugue avec « être »."),
    q("D'ici dimanche, ils ___ la peinture.", "auront terminé", ["terminaient", "avaient terminé"], "L'action sera finie avant dimanche."),
    q("Si tu ___ avant midi, on pourra partir.", "as fini", ["auras fini", "aurais fini"], "Pas de futur après « si »."),
    q("« Quand il aura mangé, il sortira. » Que fait-il d'abord ?", "Il mange.", ["Il sort.", "Il fait les deux en même temps."]),
    q("Une fois que les invités ___, on fera la vaisselle.", "seront partis", ["auront partis", "seront partir"], "« Partir » se conjugue avec « être »."),
    q("Quand tu auras payé, tu ___ un billet.", "recevras", ["as reçu", "recevais"], "La deuxième action est au futur simple."),
    q("Il n'est toujours pas là ? Il ___ son bus.", "aura raté", ["ratera", "va rater"], "On suppose qu'une action est déjà arrivée."),
  ] });
  them({ id: "gtb1cd3np22", bai: N, ten: "Chia động từ ở futur antérieur", consigne: ["Mettez le verbe entre parenthèses au futur antérieur.", "Chia động từ trong ngoặc ở futur antérieur."], cau: () => [
    d("Quand tu ___ tes devoirs, tu pourras jouer. (finir)", "auras fini", "", true), d("Dès que nous ___, nous partirons. (manger)", "aurons mangé", "", true),
    d("Quand Léa et Zoé ___, on commencera. (arriver)", "seront arrivées", "Accord avec « Léa et Zoé ».", true), d("Dans deux heures, le train ___ la frontière. (passer)", "aura passé", "Avec un COD, « passer » prend « avoir ».", true),
    d("Une fois que vous ___ la lettre, envoyez-la. (écrire)", "aurez écrit", "", true), d("Quand la pluie ___, on sortira. (s'arrêter)", "se sera arrêtée", "Verbe pronominal : « être » et accord.", true),
    d("D'ici demain, j'___ une solution. (trouver)", "aurai trouvé", "", true), d("Dès qu'il ___ son passeport, il achètera son billet. (recevoir)", "aura reçu", "", true),
  ] });
  them({ id: "gtb1cd3np23", bai: N, ten: "Nối hai việc bằng quand, dès que", consigne: DOI, cau: () => [
    d("D'abord je réserve, puis je t'écris. → Quand j'___ , je t'écrirai.", "aurai réservé", "", true),
    d("D'abord ils se reposent, puis ils visitent. → Quand ils se ___ , ils visiteront la ville.", "seront reposés", "", true),
    d("D'abord on dîne, puis on sort. → Dès qu'on ___ , on sortira.", "aura dîné", "", true),
    d("D'abord Anna rentre, puis elle m'appelle. → Quand Anna sera rentrée, elle m'___ .", "appellera", "La deuxième action : futur simple.", true),
    d("D'abord tu signes, puis tu paies. → Une fois que tu ___ , tu paieras.", "auras signé", "", true),
    d("D'abord vous lavez les draps, puis vous partez. → Quand vous aurez lavé les draps, vous ___ .", "partirez", "", true),
  ] });
  them({ id: "gtb1cd3np24", bai: N, ten: "Viết: lời dặn trước khi tôi đi vắng", consigne: VIET, cau: () => [
    v("Vous partez une semaine. Un ami va garder votre logement. Écrivez-lui un message : ce qu'il fera chaque jour, et dans quel ordre. Utilisez au moins trois fois le futur antérieur avec « quand », « dès que » ou « une fois que ». (70 mots minimum)", "Salut Rémi, Quand tu liras ce mot, je serai déjà parti à l'aéroport. Dès que tu auras posé tes affaires, donne à manger au chat : il sera de mauvaise humeur ! Une fois que tu auras arrosé les plantes, ferme bien le balcon. Le jeudi, tu sortiras les poubelles quand les voisins auront sorti les leurs. Dans le frigo, il y a une tarte pour toi. Quand tu l'auras goûtée, tu me diras si elle est bonne. Je t'appellerai mercredi. Merci mille fois !"),
  ] });

  /* ── Ngữ pháp 3: thời gian ── */
  N = M + "np-thoi-gian";
  them({ id: "gtb1cd3np31", bai: N, ten: "Giới từ chỉ thời gian", consigne: CHON, cau: () => [
    q("Je pars au Maroc ___ dix jours, du 3 au 13.", "pour", ["depuis", "il y a"], "Durée prévue."),
    q("Le bus arrive ___ cinq minutes, dépêche-toi !", "dans", ["en", "après"], "On compte à partir de maintenant."),
    q("Ils ont traversé le désert ___ une semaine : un record !", "en", ["dans", "depuis"], "« En » : le temps nécessaire pour finir."),
    q("Le guichet est ouvert ___ dix-neuf heures.", "jusqu'à", ["d'ici", "dès que"]),
    q("___ mon arrivée, tout le monde a été gentil avec moi.", "Dès", ["Dans", "Pour"], "« Dès » : à partir de ce moment, tout de suite."),
    q("Elle vit en Belgique ___ 2019 et elle y est toujours.", "depuis", ["pendant", "en"], "L'action continue."),
    q("Il a plu ___ toute la nuit.", "pendant", ["pour", "dans"], "Durée terminée."),
    q("Nous avons visité Prague ___ trois ans.", "il y a", ["depuis", "dans"], "Moment du passé."),
    q("___ la fin du mois, vous recevrez une réponse.", "D'ici", ["Depuis", "Pendant que"], "Avant cette date limite."),
  ] });
  them({ id: "gtb1cd3np32", bai: N, ten: "Liên từ chỉ thời gian", consigne: CHON, cau: () => [
    q("___ je dormais, on a volé mon sac.", "Pendant que", ["Pendant", "Tant que"], "Une phrase avec un verbe suit : « pendant que »."),
    q("Le téléphone a sonné ___ je fermais la porte.", "au moment où", ["avant de", "une fois"], "Les deux actions arrivent au même instant."),
    q("___ tu n'auras pas de visa, tu ne pourras pas partir.", "Tant que", ["Dès que", "Pendant"], "La situation dure et bloque l'autre action."),
    q("___ il habite à la campagne, il dort mieux.", "Depuis qu'", ["Depuis", "Jusqu'à"], "« Depuis que » + sujet + verbe."),
    q("___ je passe devant cette gare, je pense à toi.", "Chaque fois que", ["Une fois que", "Au moment"], "L'action se répète."),
    q("___ nous sommes arrivés, le propriétaire dînait.", "Lorsque", ["Pendant", "Avant"], "« Lorsque » = « quand », plus soutenu."),
    q("___ avoir payé, gardez votre ticket.", "Après", ["Après que", "Avant de"], "« Après » + infinitif passé."),
    q("Lisez les avis ___ réserver.", "avant de", ["avant", "après"], "« Avant de » + infinitif."),
  ] });
  them({ id: "gtb1cd3np33", bai: N, ten: "Avant de, après avoir: viết lại câu", consigne: DOI, cau: () => [
    d("Nous avons mangé, puis nous avons marché. → Après ___ , nous avons marché.", "avoir mangé", "", true),
    d("Elle est arrivée, puis elle a téléphoné. → Après être ___ , elle a téléphoné.", "arrivée", "Accord avec « elle ».", true),
    d("Il ferme le gaz, puis il sort. → Il ferme le gaz avant de ___ .", "sortir", "", true),
    d("J'ai lu le contrat, puis j'ai signé. → Après ___ le contrat, j'ai signé.", "avoir lu", "", true),
    d("Ils ont visité Rome et, ensuite, Naples. → Ils ont visité Rome avant de ___ Naples.", "visiter", "", true),
    d("Il pleuvait, et au même moment nous roulions. → Il pleuvait ___ que nous roulions.", "pendant", "", true),
    d("Je suis parti tout de suite après son appel. → Je suis parti dès ___ m'a appelé. (chủ ngữ là elle)", "qu'elle", "« Dès que » + elle.", true),
  ] });
  them({ id: "gtb1cd3np34", bai: N, ten: "Viết: một ngày trên đường", consigne: VIET, cau: () => [
    v("Racontez une journée de voyage, du départ à l'arrivée. Utilisez au moins quatre de ces mots : avant de, après avoir, pendant que, au moment où, dès que, jusqu'à. (70 mots minimum)", "L'année dernière, je suis allée à Đà Lạt en car. Avant de partir, j'ai acheté des mandarines pour la route. Pendant que les autres dormaient, je regardais les montagnes. Au moment où le soleil se levait, le car est tombé en panne. Après avoir attendu une heure, nous avons bu un café chez une vieille dame. Dès que le chauffeur a réparé le moteur, tout le monde a applaudi. J'ai parlé avec ma voisine jusqu'à l'arrivée."),
  ] });

  /* ── Ngữ pháp 4: tính từ ── */
  N = M + "np-tinh-tu";
  them({ id: "gtb1cd3np41", bai: N, ten: "Tính từ đứng trước hay đứng sau?", consigne: CHON, cau: () => [
    q("Nous avons loué :", "une petite voiture rouge", ["une rouge petite voiture", "une voiture petite rouge"], "Taille avant le nom, couleur après."),
    q("C'est un ___ endroit pour se reposer.", "bel", ["beau", "belle"], "Devant une voyelle : « bel »."),
    q("Il y a ___ plages au nord de l'île.", "de belles", ["des belles", "de beaux"], "Adjectif pluriel avant le nom : « de »."),
    q("Nous avons pris un ___ avion.", "vieil", ["vieux", "vieille"], "Devant une voyelle : « vieil »."),
    q("Quelle phrase est correcte ?", "J'ai rencontré un guide italien.", ["J'ai rencontré un italien guide.", "J'ai rencontré l'italien un guide."], "La nationalité se place après le nom."),
    q("C'est la ___ que je prends le train de nuit.", "première fois", ["fois première", "premier fois"], "Les nombres se placent avant."),
    q("Ils ont un ___ itinéraire.", "nouvel", ["nouveau", "nouvelle"], "Devant une voyelle : « nouvel »."),
    q("C'était un lieu ___ .", "calme et sauvage", ["calme sauvage et", "et calme sauvage"], "Deux adjectifs après le nom : « et »."),
  ] });
  them({ id: "gtb1cd3np42", bai: N, ten: "Tính từ đổi chỗ, đổi nghĩa", consigne: CHON, cau: () => [
    q("« Mon ancien hôtel » est :", "l'hôtel où j'allais avant", ["un hôtel très vieux", "un hôtel fermé la nuit"], "Avant le nom : d'autrefois."),
    q("« Une chambre propre » est :", "une chambre bien nettoyée", ["une chambre pour moi seul", "une chambre très chère"], "Après le nom : pas sale."),
    q("« Le pauvre homme ! Il a perdu sa valise. » On pense que :", "sa situation est triste", ["il n'a pas d'argent", "il est mal habillé"], "Avant le nom : qui fait de la peine."),
    q("« Un homme grand » :", "mesure peut-être deux mètres", ["est très célèbre", "a beaucoup de pouvoir"], "Après le nom : la taille."),
    q("« La semaine dernière » est :", "celle qui vient de passer", ["la fin du voyage", "une semaine sans travail"]),
    q("« Il n'y avait qu'un seul voyageur » :", "une personne était là", ["quelqu'un se sentait triste", "tout le monde était parti"], "Avant le nom : unique."),
    q("Ce restaurant n'est pas pour nous, c'est ___ .", "un endroit cher", ["un cher endroit", "une chère endroit"], "Le prix : après le nom."),
    q("« Quelle drôle d'idée ! » L'idée est :", "bizarre", ["amusante", "excellente"], "« Drôle de » = étrange."),
  ] });
  them({ id: "gtb1cd3np43", bai: N, ten: "Đặt tính từ vào đúng chỗ", consigne: ["Complétez avec l'adjectif entre parenthèses. Attention à la forme.", "Điền tính từ trong ngoặc. Chú ý dạng của từ."], cau: () => [
    d("Nous avons passé une ___ soirée. (bon)", "bonne", "", true), d("J'ai dormi dans un ___ hôtel du port. (vieux)", "vieil", "Devant un h muet.", true),
    d("Il y a de ___ maisons au bord du canal. (joli)", "jolies", "", true), d("Les plages ___ sont au sud. (protégé)", "protégées", "", true),
    d("C'est un très ___ arbre. (beau)", "bel", "Devant une voyelle.", true), d("Elle porte une valise ___ . (blanc)", "blanche", "", true),
    d("J'ai apporté mes ___ draps. (propre, của riêng tôi)", "propres", "", true), d("Nous avons trouvé une ___ adresse. (nouveau)", "nouvelle", "", true),
  ] });
  them({ id: "gtb1cd3np44", bai: N, ten: "Viết: một nơi đáng ghé qua", consigne: VIET, cau: () => [
    v("Présentez un lieu que vous aimez à un voyageur : où il se trouve, comment il est, qui on y rencontre et pourquoi il vaut le détour. Utilisez au moins six adjectifs, certains avant le nom, d'autres après. (70 mots minimum)", "À vingt minutes de chez moi, il y a un petit port tranquille que les touristes ne connaissent pas. On y voit de vieux bateaux bleus et de longues tables en bois. Une dame âgée y prépare une soupe délicieuse et pas chère du tout. Le soir, l'eau devient rose, et de jeunes musiciens jouent des chansons anciennes. Mon ancien professeur y passe tous ses dimanches. C'est un bel endroit pour ne rien faire, et c'est la meilleure raison d'y aller."),
  ] });

  /* ── Lập luận ── */
  N = M + "lap-luan";
  them({ id: "gtb1cd3ll1", bai: N, ten: "Lập luận: cân hai phía", consigne: CHON, cau: () => [
    q("D'un côté, l'avion est rapide. ___ , il pollue beaucoup.", "D'un autre côté", ["C'est pourquoi", "Par exemple"], "On oppose deux aspects."),
    q("Le principal avantage, c'est ___ on choisit son rythme.", "qu'", ["de", "parce"], "« C'est que » + phrase."),
    q("Tout dépend ___ budget.", "du", ["le", "au"], "Dépendre de."),
    q("Le gîte est loin de tout. ___ , il faut une voiture.", "C'est pourquoi", ["Pourtant", "D'un côté"], "On donne une conséquence."),
    q("Le voyage était fatigant. ___ , je le referais demain.", "Pourtant", ["C'est pourquoi", "De plus"], "On oppose deux idées."),
    q("Quelle phrase conclut le mieux ?", "Finalement, je préfère partir hors saison, car tout est plus calme.", ["Finalement, il y a des avantages, et aussi des inconvénients dans tous les voyages.", "Finalement, je vais d'abord vous présenter le sujet."], "Une conclusion donne un choix et une raison."),
    q("Quel argument est le plus précis ?", "En train, je dors et j'arrive au centre-ville.", ["Le train, c'est vraiment beaucoup mieux que tout le reste.", "Le train est un moyen de transport."], "Il donne deux faits concrets."),
    q("L'hôtel est cher, ___ en été.", "surtout", ["cependant", "finalement"], "« Surtout » met une idée en valeur."),
  ] });
  them({ id: "gtb1cd3ll2", bai: N, ten: "Lập luận: xếp ý vào khung", consigne: ["Associez chaque phrase à son rôle.", "Ghép mỗi câu với vai trò của nó."], cau: () => [
    g("Sujet : vaut-il mieux dormir à l'hôtel ou chez l'habitant ?", ["On se demande souvent où dormir quand on voyage.", "Chez l'habitant, on découvre la vraie vie du pays.", "Cependant, on a moins d'intimité.", "Finalement, je choisis l'habitant pour les longs séjours."], ["un avantage", "un exemple chiffré", "la question", "la conclusion", "un inconvénient"], [2, 0, 4, 3]),
    g("Sujet : faut-il réserver à l'avance ?", ["Réserver, c'est plus rassurant.", "L'an dernier, par exemple, j'ai payé deux fois moins cher.", "D'un autre côté, on ne peut plus changer d'avis.", "Tout dépend de la saison."], ["une nuance pour finir", "un premier avantage", "un souvenir d'enfance", "un exemple", "l'autre aspect"], [1, 3, 4, 0]),
  ] });
  them({ id: "gtb1cd3ll3", bai: N, ten: "Viết tám câu: so sánh hai lựa chọn", consigne: ["Répondez à la question en huit phrases environ : la question, un avantage, un inconvénient, l'autre choix, votre conclusion.", "Trả lời câu hỏi bằng khoảng tám câu: câu hỏi, một cái lợi, một cái dở, lựa chọn kia, câu chốt của bạn."], cau: () => [
    v("Vaut-il mieux partir loin une fois par an ou partir près de chez soi plusieurs fois ? (80 mots minimum)", "Vaut-il mieux un grand voyage ou plusieurs petits ? D'un côté, partir loin permet d'oublier complètement son quotidien. On découvre une autre langue, d'autres goûts et d'autres paysages. Cependant, un grand voyage coûte cher et demande beaucoup de préparation. D'un autre côté, les petits voyages sont plus simples. Le mois dernier, par exemple, j'ai passé deux jours chez une amie, à une heure de train, et je suis rentrée très reposée. En plus, on pollue moins. Finalement, je préfère partir souvent et tout près, parce que j'ai besoin de pauses toute l'année."),
  ] });

  /* ── Giao tiếp ── */
  const cauThoai = (id, dt, ten, k, cau) => them({ id, bai: M + "giao-tiep", dt, ten, consigne: THOAI, van: thoai(k), cau });
  cauThoai("gtb1cd3ht1tp", "TP", "Hội thoại: chiếc vali đi nhầm nước", "ht1", () => [
    q("Où est la valise de Mme Delmas ?", "Dans un autre pays", ["Dans l'avion de Hanoï", "Au premier étage"], "« Elle est à Lisbonne. »"),
    q("Quand la recevra-t-elle ?", "Le lendemain soir", ["Trois semaines plus tard", "Le lendemain matin"], "« Demain soir, normalement. »"),
    q("Pourquoi est-elle inquiète ?", "Elle n'a pas la bonne tenue pour son travail.", ["Elle a perdu son étiquette et elle ne retrouve plus son hôtel.", "Elle va rater son avion."], "Elle a une conférence et elle est en sandales."),
    q("Que doit-elle garder ?", "Les preuves de ses achats", ["Son billet de retour", "La clé de sa chambre"], "« Gardez bien les factures. »"),
    q("Que va-t-elle faire maintenant ?", "Acheter des chaussures", ["Prendre la navette", "Écrire à la compagnie"], "Elle demande où est le magasin le plus proche."),
    d("Complétez : Dès qu'elle ___ atterri, on vous la livrera à l'hôtel.", "aura", "Futur antérieur.", true),
  ]);
  cauThoai("gtb1cd3ht2tp", "TP", "Hội thoại: kỳ nghỉ không máy bay", "ht2", () => [
    q("Que propose Yann ?", "Un voyage plus lent", ["Un autre pays", "Des vacances à la maison"], "En train, puis en bateau, mais toujours en Grèce."),
    q("Quelle est la première objection de Diệu ?", "Le trajet est trop long.", ["Le bateau est trop cher.", "Elle a peur de l'avion."], "« Trois jours de voyage... On n'a que deux semaines ! »"),
    q("Pourquoi parle-t-elle de la pluie ?", "Elle ne croit pas trop aux promesses de Yann.", ["Elle a lu la météo de la Grèce pour le mois d'août.", "Elle adore les orages."], "Il avait promis des étoiles, et il a plu six jours."),
    q("Quel argument Yann donne-t-il sur le prix ?", "L'avion est plus cher en août.", ["Le train est gratuit pour les couples.", "La cabine est offerte."], "« Ça coûtera moins cher que l'avion en août. »"),
    q("Que décident-ils à la fin ?", "Bateau à l'aller et au retour", ["Bateau à l'aller, avion au retour", "Avion à l'aller et au retour"], "« Bateau dans les deux sens. »"),
    q("Quelle condition Diệu pose-t-elle ?", "Elle choisira la cabine.", ["Elle choisira les restaurants.", "Ils partiront trois semaines."]),
  ]);
  cauThoai("gtb1cd3ht3jr", "JR", "Hội thoại: đón bạn trao đổi", "ht3", () => [
    q("Quand le correspondant arrive-t-il ?", "Trois jours plus tard", ["Le soir même", "Une semaine plus tard"], "« Ton correspondant arrive dans trois jours. »"),
    q("Quand An rangera-t-il la chambre ?", "Après son travail pour l'école", ["Avant de passer à table le soir", "Samedi matin"], "« Dès que j'aurai fini mon exposé. »"),
    q("Quel est le problème avec les repas ?", "Le correspondant n'aime pas le poisson.", ["La mère ne sait pas cuisiner.", "Le correspondant ne mange pas le soir avec les autres."], "« Tout sauf le poisson. »"),
    q("De quoi An a-t-il peur ?", "De ne pas savoir quoi dire", ["De mal dormir", "De perdre au ping-pong"], "Il a peur du silence entre eux."),
    q("Qui est Paolo ?", "L'ancien correspondant du père", ["Le frère du correspondant", "Un voisin écossais"], "Le père est allé chez lui, et Paolo est venu à son mariage."),
    q("Pourquoi An veut-il réparer la table ?", "Le jeu aide à devenir amis.", ["Il veut la vendre au marché aux puces.", "Son père le lui a demandé."], "Son père et Paolo sont devenus amis grâce au ping-pong."),
  ]);
  cauThoai("gtb1cd3ht4jr", "JR", "Hội thoại: lạc đoàn", "ht4", () => [
    q("Pourquoi Bảo a-t-il perdu le groupe ?", "Il s'était arrêté pour une photo.", ["Il avait raté le bus.", "Il voulait acheter un livre."], "« Je prenais une photo... »"),
    q("Quel détail aide Mme Fournier ?", "La librairie avec un chat", ["Le numéro du bus", "La couleur de la fontaine"], "Elle répond : « Parfait, je connais. »"),
    q("Que doit faire Bảo ?", "Attendre sur place", ["Rejoindre le musée à pied", "Prendre un taxi"], "« Reste là, ne bouge pas. »"),
    q("Que font les autres élèves ?", "Ils ont commencé la visite.", ["Ils attendent dans le bus.", "Ils cherchent Bảo dans les rues."], "« Les autres visitent déjà le musée avec M. Haddad. »"),
    q("Comment réagit Mme Fournier ?", "Elle reste calme.", ["Elle est très en colère.", "Elle appelle ses parents."], "Elle lui dit qu'il a bien fait d'appeler."),
    d("Complétez : J'arrive ___ un quart d'heure.", "dans", "À partir de maintenant : « dans ».", true),
  ]);
  them({ id: "gtb1cd3gt1", bai: M + "giao-tiep", ten: "Nói gì khi có chuyện trên đường?", consigne: ["Que dites-vous ? Choisissez la réaction la mieux adaptée.", "Bạn nói gì? Chọn cách phản ứng hợp nhất."], cau: () => [
    q("Votre chambre d'hôtel est très bruyante. À la réception :", "Serait-il possible de changer de chambre ?", ["Votre hôtel est nul, je m'en vais !", "Je vous prie d'agréer mes salutations."]),
    q("On vous dit : « Nous n'avons plus de chambre. » Vous cherchez une solution :", "Que me proposez-vous ?", ["Ça vaut le détour.", "Tant mieux pour vous."]),
    q("Vous entrez chez des gens et vous voyez des chaussures à la porte :", "Est-ce qu'il faut se déchausser ?", ["Qui a laissé tout ça ici ?", "Elles coûtent combien ?"]),
    q("Vous avez tutoyé une vieille dame. Elle semble surprise :", "Excusez-moi, je ne savais pas.", ["Ne vous inquiétez pas pour moi.", "C'est votre faute."]),
    q("Votre ami veut la mer, vous voulez la montagne :", "On coupe la poire en deux ?", ["On a raté la correspondance ?", "On verse un acompte ?"]),
    q("Votre amie a peur de prendre l'avion :", "Ne t'inquiète pas, tout ira bien.", ["Tu exagères toujours, vraiment.", "Moi, j'ai vu un film horrible sur un avion."]),
    q("Vous êtes perdu et vous téléphonez. Le plus utile :", "Je suis devant une pharmacie, rue Pasteur.", ["Je suis quelque part, il y a des maisons.", "Je suis très fatigué."]),
    q("Vous recommandez un village à un ami :", "Ça vaut vraiment le détour.", ["Ça ne correspond pas à la description.", "Ça se fait voler."]),
  ] });

  /* ── Ngữ âm ── */
  them({ id: "gtb1cd3na1", bai: M + "ngu-am", ten: "Ngữ âm và chính tả: tương lai, tính từ", consigne: CHON, cau: () => [
    q("Dans « nous resterons », on prononce d'habitude :", "rest'rons", ["res-té-rons", "res-trois"], "Le « e » devant « r » disparaît souvent à l'oral."),
    q("Dans « un petit hôtel », on entend entre les deux mots :", "[t]", ["[z]", "rien du tout"], "La liaison est obligatoire."),
    q("Dans « un grand homme », le « d » se prononce :", "[t]", ["[d]", "[z]"], "En liaison, « d » se prononce [t]."),
    q("« Un vieil ami » se prononce comme :", "« une vieille amie »", ["« un vieux ami »", "« une ville amie »"], "« Vieil » et « vieille » ont le même son."),
    q("___ à moi, je reste ici.", "Quant", ["Quand", "Qu'en"], "« Quant à » = pour ma part."),
    q("Ce film, ___ penses-tu ?", "qu'en", ["quand", "quant"], "Penser quelque chose de ce film : « en »."),
    q("Elle est ___ à partir.", "prête", ["près", "prêtre"], "Être prêt à + infinitif."),
    q("Demain, je ___ tôt.", "partirai", ["partirez", "partiré"], "Avec « je », le futur se termine par « ai »."),
  ] });

  /* ── Đọc hiểu ── */
  them({ id: "gtb1cd3dh1", bai: M + "doc-hieu", ten: "Đọc hiểu: ngôi làng không muốn đẹp nữa", consigne: DOC, van: van("d1"), cau: () => [
    q("Pourquoi le village est-il devenu célèbre ?", "Grâce à une image sur Internet", ["Grâce à sa boulangerie", "Grâce à un film tourné sur place"], "« Une photo a fait le tour d'Internet. »"),
    q("Que reproche-t-on aux premiers visiteurs ?", "Ils gênaient les habitants et achetaient peu.", ["Ils restaient trop longtemps au café et au gîte.", "Ils coupaient les roses."], "Ils entraient dans les jardins et « repartaient sans rien acheter »."),
    q("Qu'a trouvé Odette un matin ?", "Des inconnus chez elle", ["Un musée fermé", "Des fleurs sur sa fenêtre"], "« J'ai trouvé une famille dans ma cuisine. »"),
    q("Qu'a décidé la mairie ?", "D'éloigner les voitures", ["De faire payer l'entrée", "De fermer la route"], "Le parking est maintenant à trois kilomètres."),
    q("Quel est le résultat ?", "Les gens viennent moins nombreux et restent plus longtemps.", ["Le village a perdu tous ses touristes et son gîte a fermé.", "Il y a plus de visiteurs qu'avant."], "« Cinq fois moins nombreux, mais ils passent la journée sur place »."),
    q("Qui n'est pas satisfait ?", "Le patron du café", ["Bastien Roche", "Odette"], "« Il vend moins de bouteilles d'eau qu'avant. »"),
    q("Pourquoi Odette offre-t-elle le café au jeune couple ?", "Ils ont été polis.", ["Ils étaient perdus.", "Ils voulaient acheter sa maison."], "Ils ont frappé avant d'entrer."),
  ] });
  them({ id: "gtb1cd3dh2tp", bai: M + "doc-hieu", dt: "TP", ten: "Đọc hiểu: đi du lịch không điện thoại", consigne: DOC, van: van("d2tp"), cau: () => [
    q("Que font les clients au début du voyage ?", "Ils donnent leur téléphone.", ["Ils achètent un appareil neuf.", "Ils éteignent leur téléphone."], "« Vous remettez votre téléphone au guide. »"),
    q("Qui sont les clients de l'agence ?", "Une moitié a moins de trente-cinq ans.", ["Ce sont surtout des retraités nostalgiques.", "Ce sont tous des journalistes."], "« La moitié de nos clients ont moins de trente-cinq ans. »"),
    q("Comment se comportait Karim les deux premiers jours ?", "Il cherchait souvent son téléphone.", ["Il dormait beaucoup.", "Il voulait déjà rentrer chez lui."], "« Toutes les cinq minutes »."),
    q("Pourquoi Karim est-il content de s'être perdu ?", "Il a vécu une belle rencontre.", ["Il a trouvé un hôtel moins cher.", "Il a acheté un costume."], "Il a bu du thé avec un tailleur et ses fils."),
    q("Que pense Paul Anselme ?", "On peut simplement éteindre son téléphone.", ["Le téléphone est l'ennemi du voyageur.", "L'agence n'est pas assez chère."], "« Il suffit de l'éteindre. »"),
    q("Que font la plupart des clients à la fin ?", "Ils rallument vite leur téléphone.", ["Ils attendent d'être chez eux.", "Ils laissent leur téléphone au guide."], "Un sur trois attend ; « les autres l'ouvrent dans le taxi »."),
    q("Vrai ou faux ? Karim a attendu d'être chez lui pour ouvrir l'enveloppe.", "Faux", ["Vrai"], "« Karim fait partie du second groupe. »"),
  ] });
  them({ id: "gtb1cd3dh2jr", bai: M + "doc-hieu", dt: "JR", ten: "Đọc hiểu: ba tháng ở nhà người khác", consigne: DOC, van: van("d2jr"), cau: () => [
    q("Pourquoi Clémence avait-elle choisi la Finlande ?", "Pour la neige", ["Pour le silence", "Pour la langue"], "Elle avait choisi ce pays « pour la neige »."),
    q("Que croyait-elle au début ?", "Que la famille ne l'aimait pas", ["Que la famille était trop bruyante", "Que la nourriture était mauvaise"], "« Je croyais qu'ils ne m'aimaient pas ! »"),
    q("Que signifie le silence pour sa mère d'accueil ?", "On est bien ensemble.", ["On est en colère.", "On n'a rien à dire à une étrangère."], "« Se taire ensemble, c'est se sentir bien ensemble »."),
    q("Comment Ismaël passait-il les récréations au début ?", "Seul, avec un livre", ["À la cuisine", "Avec son professeur"], "« Dans les toilettes avec son livre »."),
    q("Quel marché son professeur lui a-t-il proposé ?", "Essayer une activité avant de décider", ["Rentrer chez lui tout de suite", "Changer de famille pendant quinze jours"], "S'inscrire à une activité et « attendre quinze jours »."),
    q("Quelle difficulté ont-ils eue au retour ?", "Du retard en mathématiques", ["Des disputes avec leurs parents", "Des problèmes d'argent"], "Ils « ont dû rattraper les cours de mathématiques »."),
    q("Que conseille Hélène Brunet ?", "De ne pas partir pour échapper à un problème", ["De partir avec un ami", "De choisir le pays le plus lointain possible"], "« Ne partez pas pour fuir un problème. »"),
  ] });

  /* ── Dạng đề: Đọc bài 1, bảng OUI / NON ── */
  const BANG = ["Lisez la situation et les quatre documents. Pour chaque critère, cochez OUI ou NON.", "Đọc tình huống và bốn tài liệu. Với từng yêu cầu, đánh dấu OUI hoặc NON."];
  them({ id: "gtb1cd3doc0", bai: M + "de-doc-1", ten: "Đọc bài 1: nhận ra cách nói khác", consigne: ["Le document ne reprend jamais les mots du critère. Trouvez la bonne réponse.", "Tài liệu không bao giờ lặp lại từ của yêu cầu. Tìm câu trả lời đúng."], cau: () => [
    g("Associez chaque critère à la phrase du document.", ["C'est gratuit pour les enfants.", "C'est près du centre.", "C'est ouvert toute l'année.", "On peut venir sans voiture."], ["À deux pas de la place du marché.", "Une navette part de la gare.", "Les moins de douze ans ne paient pas.", "Le parking est surveillé.", "Nous vous accueillons été comme hiver."], [2, 0, 4, 1]),
    q("Critère : 60 euros maximum pour deux. Document : « 35 euros par personne ».", "NON", ["OUI"], "35 × 2 = 70 euros."),
    q("Critère : venir un lundi. Document : « Ouvert tous les jours, sauf le premier de la semaine ».", "NON", ["OUI"], "Le premier jour de la semaine est le lundi."),
    q("Critère : emmener son chien. Document : « Vos compagnons à quatre pattes sont les bienvenus ».", "OUI", ["NON"], "Les « compagnons à quatre pattes » sont les animaux."),
    q("Critère : dîner sur place. Le document ne parle pas de repas.", "NON", ["OUI"], "Si le document n'en parle pas, on coche NON."),
    q("Critère : réserver au dernier moment. Document : « Inscription obligatoire quinze jours avant ».", "NON", ["OUI"], "Quinze jours avant, ce n'est pas le dernier moment."),
    q("Critère : faire du sport. Document : « Canoë et vélos sont à votre disposition ».", "OUI", ["NON"], "Le canoë et le vélo sont des sports."),
  ] });
  const BANG_BA = [
    ["gtb1cd3doc1", null, "Đọc bài 1: cuối tuần của cả nhà", "Au mois de mai, vous partez en week-end avec un autre adulte et deux enfants de six et neuf ans. Vous cherchez un hébergement qui coûte moins de 100 euros la nuit pour quatre. Vous n'avez pas de voiture. Vous voulez une activité pour les enfants sur place et vous souhaitez pouvoir annuler gratuitement la veille.",
      ["Moins de 100 euros la nuit pour quatre", "Accessible sans voiture", "Activité pour les enfants sur place", "Annulation gratuite la veille"], [
      ["Les Cabanes du Hibou", "Dormir dans un arbre, à six mètres du sol ! Nos cabanes accueillent quatre personnes pour 140 euros la nuit, petit déjeuner compris. Un car relie la gare au parc trois fois par jour, et l'arrêt se trouve devant l'entrée. Pendant que vous lisez sur la terrasse, nos animateurs emmènent les petits, dès cinq ans, à la recherche des traces d'animaux. À la tombée de la nuit, on écoute les chouettes avec une lampe rouge, pour ne pas les déranger. Attention : nous préparons chaque cabane avec soin, et toute réservation annulée moins de dix jours avant l'arrivée reste due en entier.", "NOON"],
      ["Le Gîte de la Source", "Cette ancienne école de village est devenue un gîte confortable pour six personnes, à 85 euros la nuit. Vous dormirez dans la salle de classe, sous une vraie carte du monde de 1950. Le lieu est parfait pour se reposer : ni télévision, ni réseau, ni piscine, seulement le bruit de l'eau. Pour les jeux et les sorties, il faut aller en ville, à vingt kilomètres. Aucun transport en commun ne passe par ici, mais le parking est grand. Un empêchement de dernière minute ? Prévenez-nous au plus tard la veille, et nous vous rendrons votre argent sans poser de questions.", "ONNO"],
      ["L'Auberge du Canal", "À sept minutes à pied de la gare, l'auberge du Canal propose des chambres familiales de quatre lits à 78 euros. La cuisine est ouverte à tous et les draps sont fournis. Chaque samedi matin, toute l'année, Mireille apprend aux enfants de cinq à dix ans à fabriquer du pain, qu'ils dégustent ensuite tout chaud. Pendant ce temps, les parents peuvent emprunter un vélo. Vous n'êtes pas sûrs de vos dates ? Pas de souci : vous pouvez changer d'avis jusqu'à la veille, cela ne vous coûtera rien. Seul inconvénient, la rue est animée le soir : demandez une chambre côté cour.", "OOOO"],
      ["Le Camping des Dunes", "Une tente déjà montée, de vrais lits et la mer au bout du chemin : le camping des Dunes vous attend d'avril à octobre. Comptez 23 euros par personne et par nuit, au même tarif pour les petits et les grands. La navette qui relie la gare à la plage circule toutes les heures, même le dimanche. En juillet et en août seulement, un club accueille les enfants pour des jeux et des spectacles. Au printemps, l'ambiance est plus calme, idéale pour lire et marcher. Pour réserver, versez un acompte de trente pour cent. Il n'est pas remboursé si vous annulez.", "OONN"]],
      "Critère 1 : le document 1 coûte 140 euros ; le document 4 coûte 23 × 4 = 92 euros. Critère 2 : document 2, « aucun transport en commun ne passe par ici ». Critère 3 : document 4, le club ouvre « en juillet et en août seulement » et vous partez en mai. Critère 4 : on peut annuler la veille dans les documents 2 et 3 ; dans le document 4, l'acompte « n'est pas remboursé ».",
      ["Quel document remplit tous les critères ?", "Document 3", ["Document 1", "Document 4"], "Ses quatre cases sont OUI."]],
    ["gtb1cd3doc2tp", "TP", "Đọc bài 1: chọn một chuyến đi theo đoàn", "En octobre, vous voulez partir une semaine avec une amie. Vous cherchez un voyage en petit groupe, dix personnes au maximum. Vous refusez de prendre l'avion. Vous voulez dormir au moins une nuit chez l'habitant et garder au moins une journée libre.",
      ["Dix personnes au maximum", "Voyage sans avion", "Au moins une nuit chez l'habitant", "Au moins une journée libre"], [
      ["La Slovénie à pied", "Sept jours de marche entre lacs et forêts, avec une guide qui connaît chaque sentier. Nous partons de Strasbourg en train de nuit, et vous ouvrirez les yeux devant les Alpes. Le groupe ne dépasse jamais huit marcheurs. Le soir, vous dînerez et dormirez dans des refuges de montagne, simples et chaleureux, tenus par un club de randonnée. Vos bagages voyagent en camionnette : vous ne porterez que votre pique-nique. Le programme est complet du premier au dernier jour, du petit déjeuner au dîner, alors prévoyez de bonnes chaussures ! Prix par personne : 690 euros, transport et repas compris.", "OONN"],
      ["Saveurs de Sicile", "Vous aimez cuisiner ? Rosalia vous ouvre la porte de sa maison de famille, au pied de l'Etna. Pendant cinq nuits, vous vivrez avec elle, ses trois chats et ses citronniers. Vous préparerez ensemble les plats de sa grand-mère, puis vous les mangerez sous la vigne. Elle ne reçoit que six invités à la fois, car sa table n'est pas plus grande ! Le mercredi et le vendredi, rien n'est prévu : vous ferez ce qu'il vous plaira. Le prix de 850 euros comprend les cours, les repas et le vol direct depuis Lyon. Il reste deux places du 11 au 17 octobre.", "ONOO"],
      ["La Bretagne en grand", "Montez à bord de notre car tout confort au départ de Paris et découvrez la côte bretonne sans fatigue ! Avec trente-cinq autres voyageurs, vous visiterez des phares, une ferme d'algues et deux villages de pêcheurs. Chaque soir, vous retrouverez votre chambre dans un hôtel trois étoiles face à la mer. Notre accompagnateur, Yves, connaît toutes les légendes du pays, et il les chante ! Le jeudi, chacun profite de sa journée comme il le souhaite : marché, plage ou sieste. Le prix, 590 euros, comprend le transport, les hôtels et les petits déjeuners. Les autres repas sont à votre charge.", "NONO"],
      ["Bergers du Pays basque", "Que fait un berger toute la journée ? Pour le savoir, retrouvez-nous à la gare de Bayonne, où votre train vous déposera, et suivez le troupeau ! Nous formons des groupes de douze à quinze personnes. Les deux premières nuits, vous dormirez chez les fermiers, dans leur propre maison. Les nuits suivantes, un gîte vous attend dans la vallée. Vous apprendrez à faire du fromage, à guider les chiens et à lire le ciel. Les moutons ne connaissent pas les vacances : les activités s'enchaînent chaque jour, de sept heures à vingt heures. Prix : 540 euros, repas compris.", "NOON"]],
      "Critère 1 : huit personnes dans le document 1, six dans le document 2 ; les deux autres groupes sont plus grands. Critère 2 : seul le document 2 comprend un « vol direct depuis Lyon ». Critère 3 : document 2, « vous vivrez avec elle », et document 4, « chez les fermiers » ; les autres proposent des refuges ou un hôtel. Critère 4 : le document 2 laisse deux jours libres et le document 3 le jeudi ; dans le document 1, « le programme est complet ».",
      ["Quel document remplit trois critères ?", "Document 2", ["Document 1", "Document 3"], "Seul le voyage en avion pose problème."]],
    ["gtb1cd3doc2jr", "JR", "Đọc bài 1: chọn trại hè ngoại ngữ", "En juillet, ton cousin et toi, vous avez quinze ans et vous voulez faire un séjour linguistique. Vos parents peuvent payer 500 euros par semaine et par personne. Vous ne voulez pas de cours l'après-midi. Vous souhaitez loger dans une famille et faire du sport.",
      ["500 euros par semaine au maximum", "Pas de cours l'après-midi", "Logement dans une famille", "Sport proposé"], [
      ["Édimbourg Juniors", "Viens parler anglais entre collines et châteaux ! Les cours ont lieu de neuf heures à midi, par groupes de dix, avec des professeurs qui aiment rire. Après le déjeuner, tu poses ton cahier et tu choisis : escalade, kayak ou rugby sans contact. Tu dormiras dans une résidence d'étudiants, avec des jeunes de douze pays, et chaque étage prépare un spectacle pour la dernière soirée. Le séjour d'une semaine coûte 460 euros, repas et activités compris. Emporte un imperméable : là-bas, on dit que l'été est le plus beau jour de l'année ! Âge : quatorze à dix-sept ans.", "OONO"],
      ["Casa Sol, à Valence", "Chez Casa Sol, l'espagnol s'apprend partout, même à table. Tu vivras chez Carmen, chez Luis ou chez une autre famille du quartier, et tu partageras leurs repas, à l'heure espagnole : le dîner commence à vingt-deux heures ! Les cours durent quatre heures par jour, deux le matin et deux après la sieste. Vers dix-neuf heures, quand il fait moins chaud, tout le monde se retrouve sur la plage pour un match de football ou de volley. Le prix est de 540 euros par semaine. Il comprend le logement, les repas et le matériel. Âge : treize à seize ans.", "NNOO"],
      ["Malte, un été en anglais", "Une île, du soleil et de l'anglais du matin au soir ! À Malte, tu seras accueilli par une famille habituée à recevoir des jeunes, et tu auras une chambre avec un autre élève. En classe de neuf heures à midi, tu prépareras un petit journal radio. L'après-midi, on visite des temples très anciens, on apprend à photographier ou à cuisiner. Les sportifs devront attendre l'année prochaine : notre terrain est en travaux et la piscine est fermée. La semaine coûte 480 euros, tout compris, sauf l'avion. Âge : quatorze à dix-huit ans. Un accompagnateur parle français.", "OOON"],
      ["Berlin, c'est maintenant", "Deux semaines à Berlin pour parler allemand sans avoir peur de se tromper ! Une famille t'ouvrira sa porte et te prêtera même un vélo. Chaque jour, l'école finit à midi et demi. Ensuite, la ville est à toi, avec ton groupe et un animateur : musées, marchés, studios de musique. Deux fois par semaine, tu pourras aussi nager dans un lac ou essayer le tennis de table, le sport préféré des parcs berlinois. Le séjour complet de deux semaines coûte 1 100 euros, repas compris. On ne peut pas s'inscrire pour une seule semaine. Âge : quinze à dix-sept ans.", "NOOO"]],
      "Critère 1 : le document 2 coûte 540 euros ; le document 4 coûte 1 100 euros pour deux semaines, donc 550 euros par semaine. Critère 2 : dans le document 2, il y a deux heures de cours « après la sieste ». Critère 3 : le document 1 propose « une résidence d'étudiants ». Critère 4 : document 3, « notre terrain est en travaux et la piscine est fermée ».",
      ["Si vous acceptez de ne pas faire de sport, quel séjour choisissez-vous ?", "Document 3", ["Document 1", "Document 2"], "Il remplit les trois autres critères."]],
  ];
  for (const [id, dt, ten, tinh, tieuChi, ds, chu, cuoi] of BANG_BA) them({ id, bai: M + "de-doc-1", ...(dt ? { dt } : {}), ten, consigne: BANG, van: vanBang(tinh, ds), cau: () => [
    b("Cochez OUI ou NON pour chaque critère et chaque document.", ds.map((x, i) => `Document ${i + 1}`), tieuChi, ds.map((x) => x[2]), chu),
    q(...cuoi),
  ] });

  /* ── Dạng đề: viết thư ── */
  them({ id: "gtb1cd3viet0", bai: M + "de-viet", ten: "Viết thư: mỗi câu ở phần nào?", consigne: ["Associez et choisissez pour construire une lettre efficace.", "Ghép và chọn để dựng một lá thư hiệu quả."], cau: () => [
    g("Où placez-vous ces phrases dans une lettre de réclamation ?", ["Je vous écris au sujet de mon séjour du 3 au 5 mai.", "En arrivant, nous avons trouvé la piscine fermée.", "Mes enfants ont été très déçus.", "Je vous demande donc le remboursement d'une nuit."], ["la demande", "les faits", "l'adresse", "l'ouverture", "les conséquences"], [3, 1, 4, 0]),
    q("Le sujet dit : « Racontez votre séjour, dites ce qui vous a surpris et donnez des conseils. » Combien de parties faut-il ?", "Trois", ["Une", "Cinq"], "Racontez, dites, donnez : trois verbes, trois parties."),
    q("Vous écrivez à un hôtel. Comment finissez-vous ?", "Je vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.", ["Je vous embrasse très fort, ainsi que toute l'équipe de l'hôtel.", "À plus !"]),
    q("Vous écrivez à une amie. Comment commencez-vous ?", "Salut Emma,", ["Madame,", "Objet : mon séjour"]),
    q("Quelle demande est claire et polie ?", "Je vous demande de me rembourser la deuxième nuit.", ["Vous devez faire quelque chose, et vite, sinon attention à vous !", "J'aimerais bien quelque chose."], "On dit exactement ce qu'on veut."),
    q("Quelle phrase oppose la promesse et la réalité ?", "Vous annonciez une vue sur la mer, mais la fenêtre donnait sur un mur.", ["La chambre était petite, sombre, froide, triste et vraiment pas agréable.", "Nous sommes arrivés à dix-huit heures."]),
  ] });
  them({ id: "gtb1cd3viet1tp", bai: M + "de-viet", dt: "TP", ten: "Viết: thư khiếu nại một chuyến tham quan", consigne: VIET, cau: () => [
    v("Vous avez réservé une excursion d'une journée en bateau. Rien ne s'est passé comme prévu. Vous écrivez à l'agence. Vous racontez les problèmes, vous dites ce que vous avez ressenti et vous demandez un dédommagement. (120 mots minimum)", "Objet : excursion en bateau du 18 août\n\nMadame, Monsieur,\n\nJe vous écris au sujet de l'excursion aux îles que j'avais réservée pour le 18 août, pour deux personnes.\n\nVotre site annonçait un départ à neuf heures, un déjeuner de poisson et trois îles. Le bateau est parti à onze heures, sans explication. Après avoir visité la première île en vingt minutes, nous avons appris que le moteur était en panne. Nous sommes restés au port jusqu'au soir. Quant au déjeuner, on nous a donné un paquet de biscuits.\n\nNous avons été très déçus, surtout parce que nous fêtions nos dix ans de mariage. Le guide était gentil, mais il ne pouvait répondre à aucune question.\n\nC'est pourquoi je vous demande de nous rembourser la moitié du prix, soit soixante euros. Vous trouverez une copie de nos billets en pièce jointe.\n\nJe vous prie d'agréer, Madame, Monsieur, mes salutations distinguées.\n\nMinh Phạm"),
  ] });
  them({ id: "gtb1cd3viet1jr", bai: M + "de-viet", dt: "JR", ten: "Viết: email kể chuyến đi cùng lớp", consigne: VIET, cau: () => [
    v("Tu rentres d'un voyage avec ta classe. Tu écris un mail à ton correspondant ou à ta correspondante. Tu racontes le voyage et un moment inattendu, tu dis ce qui t'a surpris et tu lui donnes des conseils pour préparer sa visite chez toi. (120 mots minimum)", "Salut Hugo,\n\nÇa y est, je suis rentrée de Hội An ! Nous avons passé quatre jours là-bas avec notre professeure d'histoire. Notre auberge donnait sur la rivière, et le soir, il y avait des lanternes partout.\n\nLe deuxième jour, au moment où nous prenions une photo de groupe, une énorme pluie est tombée. Nous avons couru dans la première maison ouverte. Une vieille dame nous a offert du thé et elle nous a appris à fabriquer une lanterne. C'était mieux que le musée !\n\nCe qui m'a le plus surprise, c'est le silence de la vieille ville le matin, avant l'arrivée des touristes.\n\nQuand tu viendras au Vietnam, emporte des chaussures légères et un imperméable. Apprends aussi à dire merci : les gens seront ravis. Dès que tu auras tes dates, écris-moi !\n\nBises,\nMai"),
  ] });

  /* ── Kiểm tra cuối chủ đề: 24 câu máy chấm + 1 bài viết ── */
  const CHUYEN = "<p><strong>Carnet de voyage : « Trois jours sans valise »</strong></p><p>Je m'appelle Lucie et j'aime tout prévoir. Pour mon voyage en Écosse, j'avais préparé une liste de quarante-deux objets. Ma valise pesait vingt-trois kilos. Elle n'est jamais arrivée à Inverness.</p><p>Le premier soir, j'ai pleuré dans ma chambre d'hôtes. Moira, la propriétaire, a frappé à la porte. Elle m'a tendu un pull de son fils, immense, et des bottes trop grandes. « Demain, vous n'aurez rien à porter, m'a-t-elle dit. Profitez-en, marchez ! »</p><p>Alors, j'ai marché. Sans mon guide, j'ai demandé mon chemin. Sans mon parapluie, j'ai attendu la fin d'une averse chez un pêcheur qui m'a appris trois mots de gaélique. Sans mon appareil photo, j'ai regardé.</p><p>Le quatrième jour, la compagnie m'a rapporté ma valise. J'étais presque déçue. J'y ai pris une brosse à dents et un livre, et je l'ai laissée chez Moira jusqu'à la fin du séjour.</p><p>Depuis, je voyage avec un petit sac. Et chaque hiver, je mets le pull du fils de Moira. J'avais voulu le lui rendre, mais elle avait refusé : « Quand vous reviendrez, vous me le rapporterez. »</p>";
  them({ id: "gtb1cd3kt", bai: M + "kiem-tra", ten: "Kiểm tra cuối Chủ đề 3: Voyager autrement", consigne: ["Répondez à toutes les questions. Pour la partie lecture, lisez le carnet de Lucie.", "Trả lời mọi câu hỏi. Ở phần đọc, đọc sổ tay của Lucie."], van: CHUYEN, cau: () => [
    q("Vocabulaire. Notre chambre ___ un jardin.", "donne sur", ["correspond à", "profite de"], "« Donner sur » : avoir une vue sur."),
    q("Vocabulaire. Vous pouvez annuler sans frais. Cela veut dire que :", "vous ne paierez rien", ["vous paierez la moitié", "vous devez appeler"]),
    q("Vocabulaire. Le tourisme fait vivre la région. Il :", "donne du travail aux habitants", ["attire des animaux sauvages dans les villages", "abîme les plages"]),
    q("Vocabulaire. J'ai raté ma ___ à Lyon : le deuxième train était parti.", "correspondance", ["réclamation", "coutume"]),
    d("Vocabulaire. Il a compris « treize » et moi « seize » : c'était un ___ . (sự hiểu lầm)", "malentendu"),
    d("Vocabulaire. Les prix baissent hors ___ . (mùa cao điểm)", "saison"),
    d("Vocabulaire. Je demande le ___ de la deuxième nuit. (hoàn tiền)", "remboursement"),
    d("Vocabulaire. Elle s'est vite ___ à la vie du pays. (thích nghi)", "adaptée|habituée"),
    q("Grammaire. Quand tu ___ à Nice, appelle-moi.", "seras", ["es", "serais"], "« Quand » + futur."),
    q("Grammaire. S'il ___ demain, on ira au musée.", "pleut", ["pleuvra", "pleuvrait"], "Après « si » : présent."),
    d("Grammaire. L'an prochain, nous ___ (faire) le tour de l'île à vélo. (futur simple)", "ferons", "", true),
    d("Grammaire. Dès que j'___ (finir) mes examens, je partirai. (futur antérieur)", "aurai fini", "", true),
    q("Grammaire. Quand elles ___ , on commencera la visite.", "seront arrivées", ["auront arrivé", "seront arrivé"], "« Être » et accord avec « elles »."),
    q("Grammaire. Je pars en Inde ___ un mois.", "pour", ["depuis", "il y a"], "Durée prévue."),
    q("Grammaire. ___ nous dînions, il a commencé à neiger.", "Pendant que", ["Pendant", "Avant de"], "« Pendant que » + sujet + verbe."),
    d("Grammaire. Après ___ (visiter) le château, nous avons pique-niqué.", "avoir visité", "« Après » + infinitif passé.", true),
    q("Grammaire. C'est un très ___ endroit.", "bel", ["beau", "belle"], "Devant une voyelle."),
    q("Grammaire. « Ma propre chambre » est :", "une chambre pour moi seul", ["une chambre très bien nettoyée", "une chambre d'hôtel"], "Avant le nom : qui m'appartient."),
    q("Lecture. Que sait-on de Lucie avant ce voyage ?", "Elle organisait tout.", ["Elle voyageait léger.", "Elle connaissait l'Écosse."], "« J'aime tout prévoir. »"),
    q("Lecture. Comment Moira voit-elle la perte de la valise ?", "Comme une chance", ["Comme une faute", "Comme un mensonge"], "« Profitez-en, marchez ! »"),
    q("Lecture. Pourquoi Lucie a-t-elle parlé avec un pêcheur ?", "Elle attendait que la pluie s'arrête chez lui.", ["Elle voulait acheter du poisson pour Moira et son fils.", "Elle cherchait sa valise."], "Elle a attendu « la fin d'une averse » chez lui."),
    q("Lecture. Qu'a-t-elle fait quand la valise est arrivée ?", "Elle a pris deux objets.", ["Elle a tout déballé.", "Elle l'a renvoyée."], "Elle a pris « une brosse à dents et un livre »."),
    q("Lecture. Vrai ou faux ? Lucie voyage encore avec une grosse valise.", "Faux", ["Vrai"], "« Depuis, je voyage avec un petit sac. »"),
    q("Lecture. Pourquoi Moira a-t-elle refusé le pull ?", "Elle espère revoir Lucie.", ["Il était trop abîmé.", "Son fils ne l'aimait plus."], "« Quand vous reviendrez, vous me le rapporterez. »"),
    v("Écriture. Vous répondez à Lucie sur son blog. Vous racontez un imprévu pendant un voyage ou une sortie, vous dites ce que vous avez ressenti et vous donnez un conseil aux voyageurs. (80 mots minimum)", "Bonjour Lucie, Votre histoire m'a fait sourire. L'été dernier, je suis parti à Huế avec deux amis. Au moment où nous arrivions à la gare, notre train est parti sans nous ! J'étais furieux, car j'avais tout organisé. Après avoir crié un peu, nous avons pris un vieux bus avec des poules et des sacs de riz. Une dame nous a offert des bananes et elle nous a raconté sa vie. J'ai ressenti une vraie joie. Mon conseil : quand vous aurez un problème, respirez, puis regardez autour de vous. La suite sera peut-être meilleure que votre programme."),
  ] });
};
