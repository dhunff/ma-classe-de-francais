/* QUY CHẾ PHẦN THI NÓI theo từng kỳ thi (25/12, chủ dự án: « bộ điều phối State Machine chuẩn bị và đạo cụ
 * bàn thi Nói »). MỘT nguồn cho ba chỗ: màn thi (screens/exam/mayThiNoi.js), giám khảo AI (Edge Function
 * giam-khao) và máy chấm (cham-po, cham-tcf). Thuần JS, `npm run check:phongnoi` đọc thẳng.
 *
 * Luật chuẩn bị (cùng nguồn với FormatDe.jsx, FEI):
 *   A1, A2  10 phút đầu giờ cho phần 2 và 3; phần 1 không chuẩn bị, không báo trước.
 *   B1      10 phút CHỈ cho phần 3; thẻ tình huống phần 2 mở ngay tại bàn thi, đọc nhanh 30 giây.
 *   B2, C1  bốc 2 chọn 1, rồi 30 / 60 phút chuẩn bị.
 *   TCF     không có phòng chuẩn bị; tâche 2 có 2 phút chuẩn bị TẠI BÀN, nằm TRONG 12 phút của bài thi.
 *
 * `bt` = vị trí của phần trong meta.bocTham.phan (null = phần không có đề bốc). `giay` = thời lượng tối đa
 * của phần. `docThoai` = số giây tối đa của lượt nói ĐẦU (độc thoại), `nen` = khoảng thời gian khuyến nghị
 * của độc thoại đó. `luot` = số lượt lời của thí sinh (tính cả độc thoại). `moLoi` = THÍ SINH nói trước:
 * giám khảo im lặng tới khi nghe lượt đầu. `troNgai` = phần đóng vai có MỘT trở ngại bất ngờ (lượt 2 hoặc 3). */

const NHAC_LAI = "Le candidat a le droit de demander de répéter ou de reformuler : tu le fais volontiers, sans remarque ni reproche.";
const HOI_KET = "Clôture : la formule de fin est ajoutée automatiquement après ta réplique. N'annonce donc jamais toi-même la fin ni la suite, et n'évalue jamais.";
/* Tranh biện: bám vào đúng một luận điểm thí sinh vừa nêu, hỏi ngược chiều. */
const DEBAT = [
  "La PREMIÈRE intervention du candidat est son exposé complet : ta première question reprend UN argument PRÉCIS de cet exposé, cité brièvement, et le met en doute (« Vous venez de dire que…, mais que répondez-vous à ceux qui pensent que… ? »).",
  "Ensuite, une seule idée par question, en rebondissant sur sa dernière réponse. Varie : une objection, une demande d'exemple (« Pouvez-vous donner un exemple concret pour illustrer ce point ? »), une conséquence, une limite. Ne lui attribue jamais une idée qu'il n'a pas exprimée.",
];

const ENTRETIEN = (them) => ({
  kieu: "tro_chuyen", bt: null,
  luat: ["PARTIE : entretien dirigé, SANS préparation.", "Ouverture : salue le candidat et demande-lui de se présenter.",
    "Ensuite, pose des questions sur des sujets familiers en rebondissant sur ce qu'il vient de dire.", ...them],
});

export const QUY_CHE = {
  A1: { truoc: [2, 3], phan: [
    { so: 1, ten: "1. Entretien dirigé", giay: 90, luot: 5, ...ENTRETIEN(["Questions très simples : nom, âge, nationalité, famille, goûts, activités."]) },
    { so: 2, bt: 0, giay: 150, luot: 6, kieu: "tro_chuyen", the: true, moLoi: true, luat: [
      "PARTIE : échange d'informations. C'est LE CANDIDAT qui pose les questions, à partir des mots de ses cartes ; toi, tu réponds.",
      "Exception à la règle de la question unique : ici tu ne poses PAS de question. Tu réponds en une ou deux phrases très simples, puis tu laisses le candidat poser la question suivante (« Question suivante ? » est permis).",
      "C'est le candidat qui parle en premier : tu n'ouvres pas l'échange, tu réponds à sa première question.",
      "Tu réponds comme une personne ordinaire qui a une vie simple et crédible (famille, travail, loisirs), toujours cohérente d'une réponse à l'autre.",
      "Le candidat dit seulement le mot sans former une question : invite-le à faire une phrase, sans donner la question."] },
    { so: 3, bt: 1, giay: 180, luot: 6, kieu: "nhap_vai", tien: true, moLoi: true, troNgai: true, luat: [
      "PARTIE : dialogue simulé. Tu joues le vendeur, l'employé ou le serveur de la situation ; le candidat est le client.",
      "C'est le candidat qui entre et parle en premier : salue-le en retour dans ton rôle, réponds aux questions sur les produits, les quantités et les prix, puis annonce le total et encaisse.",
      "Si une liste de prix est donnée, tu respectes EXACTEMENT ces prix. Le candidat paie avec de faux billets et de fausses pièces en euros : s'il annonce combien il donne, tu rends la monnaie."] },
  ] },
  A2: { truoc: [2, 3], phan: [
    { so: 1, ten: "1. Entretien dirigé", giay: 90, luot: 5, ...ENTRETIEN(["Famille, études ou travail, loisirs, habitudes."]) },
    { so: 2, bt: 0, giay: 150, luot: 3, kieu: "tro_chuyen", docThoai: 120, nen: [90, 120], luat: [
      "PARTIE : monologue suivi. Ouverture : invite le candidat à parler du sujet qu'il a choisi, sans lui poser d'autre question.",
      "Quand il a terminé, pose une ou deux questions simples sur ce qu'il vient de dire."] },
    { so: 3, bt: 1, giay: 240, luot: 7, kieu: "nhap_vai", moLoi: true, troNgai: true, luat: [
      "PARTIE : exercice en interaction. Tu joues l'AUTRE personne de la situation, du début à la fin, avec le registre qui convient.",
      "C'est le candidat qui parle en premier : réponds-lui dans ton rôle. Tu ne règles pas le problème à la place du candidat."] },
  ] },
  B1: { truoc: [3], phan: [
    { so: 1, ten: "1. Entretien dirigé", giay: 180, luot: 6, ...ENTRETIEN(["Travail ou études, centres d'intérêt, expériences passées, projets."]) },
    { so: 2, bt: 0, giay: 240, luot: 7, kieu: "nhap_vai", moLoi: true, troNgai: true, docNhanh: 30, luat: [
      "PARTIE : exercice en interaction, SANS préparation. Tu joues l'AUTRE personne de la situation, du début à la fin.",
      "C'est le candidat qui parle en premier : réponds-lui dans ton rôle. Tu n'es pas d'accord au départ et tu résistes un peu avant d'accepter un argument valable ou un compromis.",
      "Tu ne règles pas le problème à la place du candidat."] },
    { so: 3, bt: 1, giay: 420, luot: 5, kieu: "tranh_luan", docThoai: 240, nen: [120, 180], luat: [
      ...DEBAT,
      "PARTIE : expression d'un point de vue à partir d'un document déclencheur. Ouverture : invite le candidat à dégager le thème du document et à présenter son opinion, puis laisse-le parler (environ trois minutes).",
      "Quand il a terminé son exposé, pose des questions courtes qui l'amènent à préciser, justifier ou illustrer son opinion."] },
  ] },
  B2: { truoc: [1], phan: [
    { so: 1, bt: 0, giay: 1200, luot: 6, kieu: "tranh_luan", docThoai: 420, nen: [300, 420], luat: [
      ...DEBAT,
      "PARTIE UNIQUE en deux temps. 1) Monologue suivi : invite le candidat à dégager le problème soulevé par le document choisi et à présenter son point de vue argumenté (5 à 7 minutes) ; ne l'interromps pas.",
      "2) Débat : dès qu'il a terminé, joue le contradicteur. Oppose un contre-argument précis tiré de ce qu'il a dit, demande une justification ou un exemple, pousse-le à nuancer. Change d'angle quand un argument est épuisé."] },
  ] },
  C1: { truoc: [1], phan: [
    { so: 1, bt: 0, giay: 1800, luot: 6, kieu: "tranh_luan", docThoai: 720, nen: [600, 720], luat: [
      ...DEBAT,
      "PARTIE UNIQUE en deux temps. 1) Exposé : invite le candidat à présenter son exposé structuré sur le thème choisi (10 à 12 minutes) ; ne l'interromps pas.",
      "2) Entretien avec le jury : dès qu'il a terminé, interroge-le de façon exigeante sur sa problématique, ses exemples, les limites de son raisonnement."] },
  ] },
};
const TCF = { truoc: [], phan: [
  { so: 1, ten: "Tâche 1. Entretien dirigé", giay: 120, luot: 5, ...ENTRETIEN(["Famille, travail ou études, loisirs, projets."]) },
  { so: 2, bt: 0, giay: 210, luot: 8, kieu: "nhap_vai", moLoi: true, troNgai: true, sanSang: 120, luat: [
    "TÂCHE 2 : exercice en interaction. Le sujet est écrit à la première personne : c'est TOI qui es cette personne. Le candidat doit t'interroger pour obtenir des informations.",
    "Exception à la règle de la question unique : tu réponds aux questions en une ou deux phrases, sans en poser, et sans donner d'avance des informations qu'on ne t'a pas demandées.",
    "C'est le candidat qui parle en premier : réponds à son salut et à sa première question."] },
  { so: 3, bt: 1, giay: 270, luot: 5, kieu: "tranh_luan", docThoai: 150, nen: [90, 120], luat: [
    ...DEBAT,
    "TÂCHE 3 : expression d'un point de vue, SANS préparation. Ouverture : lis la question du sujet, puis invite le candidat à donner son opinion.",
    "Ensuite, demande des justifications et des exemples, oppose un contre-argument."] },
] };
QUY_CHE.TCF = TCF;
QUY_CHE.TCF_TP = TCF;

/* Hai phút chuẩn bị của TCF nằm TRONG 12 phút của bài thi, không cộng thêm vào thời gian ngồi thi. */
export const chuanBiNgoaiGio = (cap) => cap !== "TCF" && cap !== "TCF_TP";

const chu = (x) => String(x ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

/* Bộ thẻ từ khoá của A1 phần 2: gộp mọi từ trong các nhóm « a • b • c » của đề, bỏ từ trùng. */
export function boTheA1(ph) {
  const ds = (ph?.sujets ?? []).flatMap((s) => chu(s?.html).split("•").map((x) => x.trim()).filter(Boolean));
  return [...new Set(ds)];
}
export const SO_THE = 6;

/* Các phần của một bài Nói: theo quy chế khi đề đúng khuôn, còn đề giáo viên soạn khác khuôn (số phần bốc
   thăm không khớp, hoặc trình độ chưa có quy chế) thì mọi phần bốc thăm đều được chuẩn bị đầu giờ. */
export function phanCuaDe(cap, bt) {
  const ds = bt?.phan ?? [];
  const q = QUY_CHE[cap];
  if (q && q.phan.filter((p) => p.bt != null).length === ds.length) {
    return { truoc: q.truoc, phan: q.phan.map((p) => ({
      ...p, ten: p.bt == null ? p.ten : ds[p.bt].ten || `Partie ${p.so}`,
      the: !!p.the && boTheA1(ds[p.bt]).length >= SO_THE,
      ...(p.sanSang ? { sanSang: Number(bt.chuanBi) > 0 ? Number(bt.chuanBi) * 60 : p.sanSang } : {}),
    })), chuan: true };
  }
  return { truoc: ds.map((_, i) => i + 1), chuan: false,
    phan: ds.map((p, i) => ({ so: i + 1, bt: i, ten: p.ten || `Partie ${i + 1}`, giay: null, luot: 6, kieu: "tranh_luan", luat: ["Suis la consigne du sujet : invite le candidat à parler, puis pose des questions sur ce qu'il a dit."] })) };
}

/* ── Phiên giám khảo AI của phòng thi ──
   Nằm chung bảng giam_khao_phien (exercise_id là chữ, không khoá ngoại): `thi~<attemptId>~<số phần>`. */
export const TIEN_TO_THI = "thi~";
export const khoaPhienThi = (attemptId, so) => `${TIEN_TO_THI}${attemptId}~${so}`;
export function tachPhienThi(id) {
  const m = /^thi~([0-9a-f-]{36})~(\d)$/.exec(String(id ?? ""));
  return m ? { attemptId: m[1], so: Number(m[2]) } : null;
}

/* ── Xưng hô ── Đề Junior thì giám khảo gọi thí sinh là « tu », còn lại là « vous ». Trong vai thì theo vai. */
export const xungHo = (...ten) => (/\[JR\]|\bjunior\b|\bscolaire\b/i.test(ten.join(" ")) ? "tu" : "vous");
const xung = (cau, x) => cau.replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, v, t) => (x === "tu" ? t : v));

/* ── Câu khép phần ── soạn sẵn, máy chủ tự nối vào sau lời đáp cuối, nên phần thi nào cũng khép đúng nghi thức. */
export function cauKet(cap, so) {
  const ds = QUY_CHE[cap]?.phan ?? [];
  if (!ds.length || so === ds[ds.length - 1].so) return "Merci beaucoup, l'épreuve orale est terminée. Bonne journée !";
  return LA_TCF(cap) ? "Merci. Nous passons à la tâche suivante." : "Merci. Nous passons à la partie suivante.";
}

/* ── CÂU DỰ PHÒNG ── Giám khảo AI chậm quá hoặc không vào được thì hỏi tiếp bằng câu soạn sẵn: `hoiLai` của
   chính đề (B2, C1: giáo viên soạn), không có thì bộ chung bên dưới. Phần tử đầu là lời mở (phần thí sinh mở
   lời thì không có). {vous|tu} = hai cách xưng hô. Câu đóng vai tránh xưng hô vì vai mỗi đề mỗi khác. */
const DU_PHONG = {
  A1: {
    1: ["Bonjour ! {Présentez-vous|Présente-toi}, s'il {vous|te} plaît.", "{Vous habitez|Tu habites} où ?", "Qu'est-ce que {vous aimez|tu aimes} faire le week-end ?", "{Parlez-moi de votre|Parle-moi de ta} famille.", "Qu'est-ce que {vous aimez|tu aimes} manger ?"],
    2: ["Oui, beaucoup ! Question suivante, s'il {vous|te} plaît.", "Ça dépend des jours. {Vous avez|Tu as} une autre question ?", "Oui, avec ma famille. Question suivante ?", "Non, pas souvent. {Vous avez|Tu as} une autre question ?", "Oui, le week-end. Question suivante ?"],
    3: ["Bonjour ! Oui, bien sûr. Et avec ça ?", "Ah, désolée, il n'y en a plus aujourd'hui. Autre chose à la place ?", "D'accord. Combien, s'il vous plaît ?", "Très bien. C'est tout ?", "D'accord. Le paiement, c'est en espèces ou par carte ?"],
  },
  A2: {
    1: ["Bonjour ! {Pouvez-vous vous|Peux-tu te} présenter, s'il {vous|te} plaît ?", "Qu'est-ce que {vous faites|tu fais} pendant {votre|ton} temps libre ?", "{Racontez-moi votre|Raconte-moi ton} dernier week-end.", "Comment est {votre|ton} quartier ?", "Qu'est-ce que {vous allez|tu vas} faire pendant les prochaines vacances ?"],
    2: ["{Vous pouvez|Tu peux} commencer. Je {vous|t'}écoute.", "Merci. {Pouvez-vous|Peux-tu} me donner un exemple ?", "D'accord. Et pourquoi est-ce important pour {vous|toi} ?"],
    3: ["Bonjour ! D'accord. Et c'est pour quand ?", "Ah, à ce moment-là, ce n'est pas possible. Il y a une autre solution ?", "D'accord. Et pourquoi ?", "Je comprends. On fait comment, alors ?", "D'accord. Et ça coûte combien, environ ?", "Bon, ça me va. Autre chose ?"],
  },
  B1: {
    1: ["Bonjour. {Pouvez-vous vous présenter, me parler de vous, de votre famille, de vos études ou de votre travail|Peux-tu te présenter, me parler de toi, de ta famille, de tes études} ?", "Qu'est-ce qui {vous|te} plaît le plus dans {vos|tes} activités de tous les jours ?", "{Racontez-moi|Raconte-moi} un bon souvenir de voyage ou de vacances.", "Quels sont {vos|tes} projets pour les prochaines années ?", "Pourquoi {avez-vous|as-tu} choisi d'apprendre le français ?", "Si {vous aviez|tu avais} plus de temps libre, que {feriez-vous|ferais-tu} ?"],
    2: ["Ah bon ? Je ne suis pas vraiment d'accord. Pourquoi cette idée ?", "Je comprends, mais ça me pose un problème. Quelle serait la solution ?", "Hum, je ne suis pas encore convaincue. Il y a un autre argument ?", "D'accord, mais si ça ne marche pas, on fait quoi ?", "C'est vrai, mais il faut penser aux autres aussi. Qu'est-ce qu'on leur dit ?", "Bon, on peut trouver un compromis. Lequel ?"],
    3: ["De quoi parle ce document, et quelle est {votre|ton} opinion ? Je {vous|t'}écoute.", "Merci. {Pouvez-vous|Peux-tu} donner un exemple concret pour illustrer ce point ?", "Que {répondez-vous|réponds-tu} à ceux qui pensent le contraire ?", "Est-ce que la situation est la même dans {votre|ton} pays ?", "Qu'est-ce qu'on pourrait faire pour améliorer les choses ?"],
  },
  B2: { 1: ["Bonjour. {Présentez votre|Présente ton} point de vue sur le document choisi. Je {vous|t'}écoute.", "Merci. {Pouvez-vous|Peux-tu} donner un exemple concret pour illustrer {votre|ton} argument principal ?", "Que {répondez-vous|réponds-tu} à ceux qui défendent la position inverse ?", "Quelles seraient les conséquences si tout le monde suivait {votre|ton} idée ?", "N'y a-t-il pas des cas où {votre|ton} argument ne tient pas ?", "Finalement, quelle solution {vous paraît|te paraît} la plus réaliste ?"] },
  C1: { 1: ["Bonjour. Nous {vous|t'}écoutons : {présentez votre|présente ton} exposé.", "Merci. {Pourriez-vous|Pourrais-tu} préciser la problématique que {vous avez|tu as} retenue, et pourquoi celle-ci ?", "Quelle est, selon {vous|toi}, la principale limite de {votre|ton} raisonnement ?", "Que {répondriez-vous|répondrais-tu} à un contradicteur qui jugerait {votre|ton} thèse trop optimiste ?", "Sur quel exemple précis {appuieriez-vous votre|appuierais-tu ta} position ?", "Cette analyse vaut-elle aussi dans d'autres pays ou d'autres époques ?"] },
  TCF: {
    1: ["Bonjour. Pouvez-vous vous présenter, s'il vous plaît ?", "Parlez-moi de votre travail ou de vos études.", "Que faites-vous pendant votre temps libre ?", "Décrivez-moi la ville ou le quartier où vous habitez.", "Quels sont vos projets pour les prochaines années ?"],
    2: ["Bonjour ! Oui, bien sûr. Qu'est-ce que vous voulez savoir ?", "Pour cela, il n'y a plus de place cette semaine. La semaine prochaine, c'est possible. Autre question ?", "Je n'ai pas le détail ici, mais c'est assez simple. Que voulez-vous savoir d'autre ?", "C'est une bonne idée de demander : cela dépend du moment. Vous avez une autre question ?", "Non, ce n'est pas obligatoire. Autre chose ?", "Oui, c'est ouvert aux débutants. Vous avez une autre question ?", "Le plus simple, c'est de venir voir sur place. Une dernière question ?"],
    3: ["Lisez la question du sujet, puis donnez-moi votre opinion. Je vous écoute.", "Merci. Pouvez-vous donner un exemple concret pour illustrer ce point ?", "Que répondez-vous à ceux qui pensent le contraire ?", "Est-ce la même chose dans votre pays ?", "Quelle serait, selon vous, la meilleure solution ?"],
  },
};
/* Đề giáo viên soạn khác khuôn quy chế: câu hỏi mở dùng được cho mọi chủ đề. */
const DU_PHONG_CHUNG = ["{Vous pouvez|Tu peux} commencer. Je {vous|t'}écoute.", "{Pouvez-vous|Peux-tu} donner un exemple ?", "Et pourquoi, à {votre|ton} avis ?", "Que {répondez-vous|réponds-tu} à ceux qui pensent le contraire ?", "Est-ce la même chose dans {votre|ton} pays ?", "{Voulez-vous|Veux-tu} ajouter quelque chose ?"];

/* Câu tiếp theo của giám khảo khi không có AI. Thuần và cố định: trình duyệt hỏi câu nào thì máy chủ dựng lại
   đúng câu đó, khỏi phải tin lời khai của trình duyệt. `dp` = { cap, so, xung, hoiLai, luot, moLoi }. */
export function cauDuPhong(dp, luot) {
  const n = luotTinh(luot);
  if (n >= dp.luot) return { chu: cauKet(dp.cap, dp.so), fin: true };
  const chung = DU_PHONG[dp.cap === "TCF_TP" ? "TCF" : dp.cap]?.[dp.so] ?? DU_PHONG_CHUNG;
  const rieng = (dp.hoiLai ?? []).map((h) => chu(h)).filter(Boolean);
  if (n > 0 && rieng.length) return { chu: rieng[n - 1] ?? xung(chung[1 + ((n - 1 - rieng.length) % (chung.length - 1))], dp.xung), fin: false };
  const i = dp.moLoi ? n - 1 : n;
  return { chu: i < 0 ? "" : xung(chung[Math.min(i, chung.length - 1)], dp.xung), fin: false };
}
/* Thông tin để hỏi dự phòng, dựng từ đề (trình duyệt và máy chủ dùng chung). */
export const duPhongCua = (cap, p, sujet, x) => ({ cap, so: p.so, luot: p.luot, moLoi: !!p.moLoi, xung: x, hoiLai: Array.isArray(sujet?.hoiLai) ? sujet.hoiLai : [] });
/* Phần đầu còn giữ khi bàn thi chuyển sang hỏi tại chỗ: tới hết câu đáp của lượt thí sinh thứ `n`. Đếm theo lượt
   thí sinh chứ không theo vị trí, vì phiên ở máy chủ có thêm một dòng đầu (đề đã bốc) và có thể đã ghi cả lượt mà
   trình duyệt tưởng là hỏng. */
export function catTruocDuPhong(luot, n) {
  let dem = 0;
  const k = (luot ?? []).findIndex((l) => l.ai === "hs" && ++dem > n);
  return k < 0 ? [...(luot ?? [])] : luot.slice(0, k);
}
/* Dựng lại đoạn hội thoại dự phòng từ danh sách lượt của thí sinh: tên tệp ghi âm, { chu } nếu lượt đó được gõ
   (Thi tiêu chuẩn), null = lượt không có gì. */
export function dungDuPhong(dp, dau, tep) {
  const ra = [...dau];
  if (!ra.some((l) => l.chu) && !dp.moLoi) ra.push({ ai: "gk", ...boFin(cauDuPhong(dp, ra)), dp: true });
  if (ra.at(-1)?.ai === "hs") ra.push({ ai: "gk", ...boFin(cauDuPhong(dp, ra)), dp: true });
  for (const t of tep) {
    ra.push({ ai: "hs", chu: "", dp: true, ...(t?.chu ? { chu: t.chu, go: true } : t ? { tep: t } : {}) });
    ra.push({ ai: "gk", ...boFin(cauDuPhong(dp, ra)), dp: true });
  }
  return ra;
}
const boFin = ({ chu: c }) => ({ chu: c });

/* Tệp ghi âm của từng lượt: thư mục con `gk`, nên không lẫn với bản ghi cả buổi khi liệt kê. */
export const tenTepLuot = (uid, examId, attemptId, so, moc, duoi) => `${uid}/${examId}/gk/${attemptId}-${so}-${moc}.${duoi}`;
export const tepLuotHopLe = (tep, uid, examId, attemptId, so) => typeof tep === "string"
  && tep.startsWith(`${uid}/${examId}/gk/${attemptId}-${so}-`) && /-\d{10,}\.(webm|mp4|m4a)$/.test(tep) && !tep.includes("..");

/* Đề của một phần, lấy từ dữ liệu đề trên MÁY CHỦ; client chỉ gửi mã đề và các thẻ đã rút, sai thì null. */
export function deCuaPhan({ cap, bocTham, consigne, tieuDe, so, ma, the, xung: x = "vous", hat = "" }) {
  const kh = phanCuaDe(cap, bocTham);
  const p = kh.phan.find((x) => x.so === so);
  if (!p) return null;
  let tinhHuong = null, sujet = null;
  if (p.bt != null) {
    const ph = bocTham.phan[p.bt];
    if (p.the) {
      const bo = new Set(boTheA1(ph));
      const ds = [...new Set(Array.isArray(the) ? the.map(String) : [])].filter((t) => bo.has(t));
      if (ds.length !== SO_THE) return null;
      tinhHuong = `Mots des cartes du candidat : ${ds.join(", ")}.`;
    } else {
      const s = (ph?.sujets ?? []).find((x) => String(x?.ma) === String(ma));
      if (!s) return null;
      sujet = s;
      tinhHuong = chu(s.html);
      if (Array.isArray(s.bangGia) && s.bangGia.length) tinhHuong += ` Liste de prix affichée : ${s.bangGia.map((g) => `${chu(g.ten)} ${chu(g.gia)}`).join(" ; ")}.`;
    }
  }
  return { kieu: p.kieu, so: p.so, moLoi: !!p.moLoi, docThoai: !!p.docThoai, duPhong: duPhongCua(cap, p, sujet, x), de: { tieuDe: `${tieuDe ?? ""} ${p.ten}`.trim(), consigne: p.bt == null ? "" : chu(bocTham.phan[p.bt]?.cachLam) || chu(consigne),
    tinhHuong, cauHoi: [], soLuot: p.luot, xung: x, troNgai: p.troNgai ? 2 + (parseInt(String(hat).slice(0, 1), 16) || 0) % 2 : null, luat: [...p.luat, NHAC_LAI, HOI_KET] } };
}

/* « Pardon, pouvez-vous répéter ? » : quyền của thí sinh trong phòng thi thật, không tính là một lượt trao
   đổi (tối đa 4 lần mỗi phần, quá đó thì tính, để phiên không kéo dài vô hạn). */
export const TRAN_NHAC = 4;
export const xinNhacLai = (chu) => {
  const x = String(chu ?? "").toLowerCase();
  return x.split(/\s+/).filter(Boolean).length <= 16
    && /(r[ée]p[ée]t(er|ez)|redire|reformuler|pas (très |bien |tout )*(compris|entendu)|comprends pas)/.test(x);
};
export const luotTinh = (luot) => (luot ?? []).filter((l) => l.ai === "hs" && !l.nhac).length;

/* ── Cho máy chấm ── */
export const loiThiSinh = (phien) => (phien ?? []).flatMap((p) => (p.luot ?? []).filter((l) => l.ai === "hs" && l.chu).map((l) => l.chu));

/* Các lượt nói nối thành một dòng thời gian liền (lượt sau bắt đầu 0,3 s sau lượt trước), để khoảng lặng
   giữa hai lượt không bị tính là ngập ngừng. */
export function noiMocTu(luot) {
  let lech = 0; const tu = [];
  for (const l of luot ?? []) {
    if (l.ai !== "hs" || !Array.isArray(l.words) || !l.words.length) continue;
    const dau = l.words[0].start ?? 0;
    for (const w of l.words) tu.push({ word: w.word, start: w.start - dau + lech, end: w.end - dau + lech });
    lech = tu[tu.length - 1].end + 0.3;
  }
  return tu;
}

/* Hội thoại các phần, xếp theo số phần. `nhan` = tên hai vai. */
export function vanPhienThi(cap, phien, [gk, hs] = ["EXAMINATEUR", "CANDIDAT"], soLieu = false) {
  return [...(phien ?? [])].map((p) => ({ ...p, so: tachPhienThi(p.exercise_id)?.so ?? 0 })).sort((a, b) => a.so - b.so)
    .map((p) => {
      const ten = QUY_CHE[cap]?.phan.find((x) => x.so === p.so)?.ten;
      return `### ${ten ?? (LA_TCF(cap) ? `Tâche ${p.so}` : `Partie ${p.so}`)}\n${soLieu ? `${soLieuPhan(cap, p)}\n` : ""}${(p.luot ?? []).filter((l) => l.ai === "hs" || l.chu).map((l) => `${l.ai === "gk" ? gk : hs} : ${l.chu || "(silence)"}`).join("\n")}`;
    }).join("\n\n");
}
const LA_TCF = (cap) => cap === "TCF" || cap === "TCF_TP";
/* Số đo của máy cho giám khảo chấm: thời gian nói, số lượt, thẻ đã rút. */
function soLieuPhan(cap, p) {
  const hs = (p.luot ?? []).filter((l) => l.ai === "hs"), q = QUY_CHE[cap]?.phan.find((x) => x.so === p.so);
  const giay = Math.round(hs.reduce((n, l) => n + (l.words?.length ? l.words[l.words.length - 1].end - (l.words[0].start ?? 0) : 0), 0));
  const the = p.luot?.[0]?.chon?.the;
  return `(mesures de la machine : ${hs.some((l) => l.words?.length) ? `temps de parole du candidat ${Math.floor(giay / 60)} min ${giay % 60} s ; ` : ""}interventions ${hs.filter((l) => l.chu && !l.nhac).length}${q ? ` sur ${q.luot} prévues` : ""}${Array.isArray(the) && the.length ? ` ; cartes tirées : ${the.map(chu).join(", ")}` : ""}${hs.some((l) => l.go) ? " ; réponses tapées au clavier : ne rien supposer de la prononciation ni de la fluidité" : ""})`;
}
/* Tên phần thi để in lại ở phiếu chấm (đề giáo viên soạn có thể đặt tên khác, nhưng thứ tự là của quy chế). */
const TEN_PHAN = {
  A1: ["1. Entretien dirigé", "2. Échange d'informations", "3. Dialogue simulé"],
  A2: ["1. Entretien dirigé", "2. Monologue suivi", "3. Exercice en interaction"],
  B1: ["1. Entretien dirigé", "2. Exercice en interaction", "3. Monologue suivi"],
  B2: ["Monologue suivi et débat"], C1: ["Exposé et entretien"],
  TCF: ["Tâche 1. Entretien dirigé", "Tâche 2. Exercice en interaction", "Tâche 3. Expression d'un point de vue"],
};
export const tenPhan = (cap, so) => TEN_PHAN[cap === "TCF_TP" ? "TCF" : cap]?.[so - 1] ?? `Partie ${so}`;
/* Biên bản để xem lại: từng phần, từng lượt, kèm tệp ghi âm của lượt. */
export const kichBan = (cap, phien) => [...(phien ?? [])].map((p) => ({ so: tachPhienThi(p.exercise_id)?.so ?? 0, luot: p.luot ?? [] })).sort((a, b) => a.so - b.so)
  .map(({ so, luot }) => ({ so, luot: luot.filter((l) => l.chu || l.tep).map((l) => ({ ai: l.ai, chu: String(l.chu ?? "").slice(0, 12000), ...(l.tep ? { tep: l.tep } : {}), ...(l.go ? { go: true } : {}) })) }))
  .filter((p) => p.luot.length);
/* Phiên có lời thí sinh, và `du` = mọi phần đều có phiên đã khép lại. Chưa đủ (thiếu phần, hoặc phiên đứt giữa
   chừng rồi thí sinh ghi âm nốt) thì máy chấm phải nghe thêm bản ghi cả buổi. */
export function tomPhienThi(cap, rows) {
  const coLoi = (r) => (r.luot ?? []).some((l) => l.ai === "hs" && l.chu);
  const thi = (rows ?? []).filter((r) => tachPhienThi(r.exercise_id));
  /* Phần đã khép mà thí sinh không nói gì vẫn là một phần đã thi: khỏi nghe lại cả buổi để tìm. */
  const phien = thi.some(coLoi) ? thi.filter((r) => coLoi(r) || r.trang_thai === "xong") : [];
  const co = new Set(phien.map((r) => tachPhienThi(r.exercise_id).so));
  return { phien, du: phien.length > 0 && (QUY_CHE[cap]?.phan ?? []).every((p) => co.has(p.so)) && phien.every((r) => r.trang_thai === "xong") };
}
