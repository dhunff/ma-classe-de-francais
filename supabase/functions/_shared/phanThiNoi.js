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
 * giám khảo im lặng tới khi nghe lượt đầu. */

const NHAC_LAI = "Le candidat te demande de répéter ou dit qu'il n'a pas entendu : redis ta dernière intervention presque mot pour mot, sans rien ajouter.";
const HOI_KET = "Clôture : remercie simplement le candidat et annonce la suite (« Merci. Nous passons à la suite. »), sans jamais évaluer.";

const ENTRETIEN = (them) => ({
  kieu: "tro_chuyen", bt: null,
  luat: ["PARTIE : entretien dirigé, SANS préparation.", "Ouverture : salue le candidat et demande-lui de se présenter.",
    "Ensuite, pose des questions sur des sujets familiers en rebondissant sur ce qu'il vient de dire.", ...them],
});

export const QUY_CHE = {
  A1: { truoc: [2, 3], phan: [
    { so: 1, ten: "1. Entretien dirigé", giay: 90, luot: 4, ...ENTRETIEN(["Questions très simples : nom, âge, nationalité, famille, goûts, activités."]) },
    { so: 2, bt: 0, giay: 150, luot: 6, kieu: "tro_chuyen", the: true, moLoi: true, luat: [
      "PARTIE : échange d'informations. C'est LE CANDIDAT qui pose les questions, à partir des mots de ses cartes ; toi, tu réponds.",
      "Exception à la règle de la question unique : ici tu ne poses PAS de question. Tu réponds en une ou deux phrases très simples, puis tu laisses le candidat poser la question suivante (« Question suivante ? » est permis).",
      "C'est le candidat qui parle en premier : tu n'ouvres pas l'échange, tu réponds à sa première question.",
      "Tu réponds comme une personne ordinaire qui a une vie simple et crédible (famille, travail, loisirs), toujours cohérente d'une réponse à l'autre.",
      "Le candidat dit seulement le mot sans former une question : invite-le à faire une phrase, sans donner la question."] },
    { so: 3, bt: 1, giay: 180, luot: 6, kieu: "nhap_vai", tien: true, moLoi: true, luat: [
      "PARTIE : dialogue simulé. Tu joues le vendeur, l'employé ou le serveur de la situation ; le candidat est le client.",
      "C'est le candidat qui entre et parle en premier : salue-le en retour dans ton rôle, réponds aux questions sur les produits, les quantités et les prix, puis annonce le total et encaisse.",
      "Si une liste de prix est donnée, tu respectes EXACTEMENT ces prix. Le candidat paie avec de faux billets et de fausses pièces en euros : s'il annonce combien il donne, tu rends la monnaie.",
      "Au niveau A1, une seule petite difficulté au maximum (un produit épuisé)."] },
  ] },
  A2: { truoc: [2, 3], phan: [
    { so: 1, ten: "1. Entretien dirigé", giay: 90, luot: 4, ...ENTRETIEN(["Famille, études ou travail, loisirs, habitudes."]) },
    { so: 2, bt: 0, giay: 150, luot: 3, kieu: "tro_chuyen", docThoai: 120, nen: [90, 120], luat: [
      "PARTIE : monologue suivi. Ouverture : invite le candidat à parler du sujet qu'il a choisi, sans lui poser d'autre question.",
      "Quand il a terminé, pose une ou deux questions simples sur ce qu'il vient de dire."] },
    { so: 3, bt: 1, giay: 240, luot: 7, kieu: "nhap_vai", moLoi: true, luat: [
      "PARTIE : exercice en interaction. Tu joues l'AUTRE personne de la situation, du début à la fin, avec le registre qui convient.",
      "C'est le candidat qui parle en premier : réponds-lui dans ton rôle. Tu introduis UNE petite difficulté réaliste. Tu ne règles pas le problème à la place du candidat."] },
  ] },
  B1: { truoc: [3], phan: [
    { so: 1, ten: "1. Entretien dirigé", giay: 180, luot: 5, ...ENTRETIEN(["Travail ou études, centres d'intérêt, expériences passées, projets."]) },
    { so: 2, bt: 0, giay: 240, luot: 7, kieu: "nhap_vai", moLoi: true, docNhanh: 30, luat: [
      "PARTIE : exercice en interaction, SANS préparation. Tu joues l'AUTRE personne de la situation, du début à la fin.",
      "C'est le candidat qui parle en premier : réponds-lui dans ton rôle. Tu n'es pas d'accord au départ et tu résistes un peu avant d'accepter un argument valable ou un compromis.",
      "Tu ne règles pas le problème à la place du candidat."] },
    { so: 3, bt: 1, giay: 420, luot: 5, kieu: "tranh_luan", docThoai: 240, nen: [120, 180], luat: [
      "La PREMIÈRE intervention du candidat est son exposé complet : ta première question reprend un argument ou un exemple PRÉCIS de cet exposé, et les suivantes rebondissent sur ses réponses.",
      "PARTIE : expression d'un point de vue à partir d'un document déclencheur. Ouverture : invite le candidat à dégager le thème du document et à présenter son opinion, puis laisse-le parler (environ trois minutes).",
      "Quand il a terminé son exposé, pose des questions courtes qui l'amènent à préciser, justifier ou illustrer son opinion."] },
  ] },
  B2: { truoc: [1], phan: [
    { so: 1, bt: 0, giay: 1200, luot: 7, kieu: "tranh_luan", docThoai: 420, nen: [300, 420], luat: [
      "La PREMIÈRE intervention du candidat est son exposé complet : ta première question reprend un argument ou un exemple PRÉCIS de cet exposé, et les suivantes rebondissent sur ses réponses.",
      "PARTIE UNIQUE en deux temps. 1) Monologue suivi : invite le candidat à dégager le problème soulevé par le document choisi et à présenter son point de vue argumenté (5 à 7 minutes) ; ne l'interromps pas.",
      "2) Débat : dès qu'il a terminé, joue le contradicteur. Oppose un contre-argument précis tiré de ce qu'il a dit, demande une justification ou un exemple, pousse-le à nuancer. Change d'angle quand un argument est épuisé."] },
  ] },
  C1: { truoc: [1], phan: [
    { so: 1, bt: 0, giay: 1800, luot: 7, kieu: "tranh_luan", docThoai: 720, nen: [600, 720], luat: [
      "La PREMIÈRE intervention du candidat est son exposé complet : ta première question reprend un argument ou un exemple PRÉCIS de cet exposé, et les suivantes rebondissent sur ses réponses.",
      "PARTIE UNIQUE en deux temps. 1) Exposé : invite le candidat à présenter son exposé structuré sur le thème choisi (10 à 12 minutes) ; ne l'interromps pas.",
      "2) Entretien avec le jury : dès qu'il a terminé, interroge-le de façon exigeante sur sa problématique, ses exemples, les limites de son raisonnement."] },
  ] },
};
const TCF = { truoc: [], phan: [
  { so: 1, ten: "Tâche 1. Entretien dirigé", giay: 120, luot: 4, ...ENTRETIEN(["Famille, travail ou études, loisirs, projets."]) },
  { so: 2, bt: 0, giay: 210, luot: 8, kieu: "nhap_vai", moLoi: true, sanSang: 120, luat: [
    "TÂCHE 2 : exercice en interaction. Le sujet est écrit à la première personne : c'est TOI qui es cette personne. Le candidat doit t'interroger pour obtenir des informations.",
    "Exception à la règle de la question unique : tu réponds aux questions en une à trois phrases, sans en poser, et sans donner d'avance des informations qu'on ne t'a pas demandées.",
    "C'est le candidat qui parle en premier : réponds à son salut et à sa première question."] },
  { so: 3, bt: 1, giay: 270, luot: 5, kieu: "tranh_luan", docThoai: 150, nen: [90, 120], luat: [
    "La PREMIÈRE intervention du candidat est son exposé complet : ta première question reprend un argument ou un exemple PRÉCIS de cet exposé, et les suivantes rebondissent sur ses réponses.",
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

/* Đề của một phần, lấy từ dữ liệu đề trên MÁY CHỦ; client chỉ gửi mã đề và các thẻ đã rút, sai thì null. */
export function deCuaPhan({ cap, bocTham, consigne, tieuDe, so, ma, the }) {
  const kh = phanCuaDe(cap, bocTham);
  const p = kh.phan.find((x) => x.so === so);
  if (!p) return null;
  let tinhHuong = null;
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
      tinhHuong = chu(s.html);
      if (Array.isArray(s.bangGia) && s.bangGia.length) tinhHuong += ` Liste de prix affichée : ${s.bangGia.map((g) => `${chu(g.ten)} ${chu(g.gia)}`).join(" ; ")}.`;
    }
  }
  return { kieu: p.kieu, so: p.so, moLoi: !!p.moLoi, docThoai: !!p.docThoai, de: { tieuDe: `${tieuDe ?? ""} ${p.ten}`.trim(), consigne: p.bt == null ? "" : chu(bocTham.phan[p.bt]?.cachLam) || chu(consigne),
    tinhHuong, cauHoi: [], soLuot: p.luot, luat: [...p.luat, NHAC_LAI, HOI_KET] } };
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
export function vanPhienThi(cap, phien, [gk, hs] = ["EXAMINATEUR", "CANDIDAT"]) {
  return [...(phien ?? [])].map((p) => ({ ...p, so: tachPhienThi(p.exercise_id)?.so ?? 0 })).sort((a, b) => a.so - b.so)
    .map((p) => {
      const ten = QUY_CHE[cap]?.phan.find((x) => x.so === p.so)?.ten;
      return `### ${ten ?? (LA_TCF(cap) ? `Tâche ${p.so}` : `Partie ${p.so}`)}\n${(p.luot ?? []).filter((l) => l.ai === "hs" || l.chu).map((l) => `${l.ai === "gk" ? gk : hs} : ${l.chu || "(silence)"}`).join("\n")}`;
    }).join("\n\n");
}
const LA_TCF = (cap) => cap === "TCF" || cap === "TCF_TP";
/* Phiên có lời thí sinh, và `du` = mọi phần đều có phiên đã khép lại. Chưa đủ (thiếu phần, hoặc phiên đứt giữa
   chừng rồi thí sinh ghi âm nốt) thì máy chấm phải nghe thêm bản ghi cả buổi. */
export function tomPhienThi(cap, rows) {
  const phien = (rows ?? []).filter((r) => tachPhienThi(r.exercise_id) && (r.luot ?? []).some((l) => l.ai === "hs" && l.chu));
  const co = new Set(phien.map((r) => tachPhienThi(r.exercise_id).so));
  return { phien, du: phien.length > 0 && (QUY_CHE[cap]?.phan ?? []).every((p) => co.has(p.so)) && phien.every((r) => r.trang_thai === "xong") };
}
