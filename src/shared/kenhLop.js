import { useEffect, useState } from "react";
import { supabase } from "../storageShim.js";
import { tr } from "./i18n.jsx";
import { datMaThayCo } from "./maThayCo.js";
import { DOI_TAC } from "./doiTac.js";

/* Kênh giáo viên đối tác (26/12, migration 330 đến 332): lớp, bài giao, đại sứ. Mọi quyền do hàm SQL giữ; ở đây chỉ gọi
 * và dịch mã lỗi. */
const LOI = () => ({
  KHONG_CO_QUYEN: tr("Tài khoản này không có quyền làm việc đó.", "Ce compte n'a pas ce droit.", "This account can't do that."),
  CHI_QUAN_TRI: tr("Chỉ quản trị viên dùng được mục này.", "Réservé à l'administrateur.", "Administrators only."),
  TEN_LOP: tr("Tên lớp cần từ 1 đến 80 ký tự.", "Le nom doit compter de 1 à 80 caractères.", "Class name must be 1 to 80 characters."),
  MA_SAI_DANG: tr("Mã gồm chữ không dấu và số: mã lớp đúng 6 ký tự, mã đại sứ từ 3 đến 20 ký tự và không bắt đầu bằng QUA.", "Lettres sans accent et chiffres : 6 caractères pour une classe, 3 à 20 pour un code ambassadeur (pas de QUA au début).", "Unaccented letters and digits: exactly 6 for a class, 3 to 20 for an ambassador code (not starting with QUA)."),
  MA_TRUNG: tr("Mã này đã có người dùng. Chọn mã khác.", "Ce code est déjà pris.", "That code is taken."),
  QUA_NHIEU_LOP: tr("Bạn đã có 50 lớp, không tạo thêm được.", "Limite de 50 classes atteinte.", "You've reached 50 classes."),
  KHONG_THAY_LOP: tr("Không tìm thấy lớp này.", "Classe introuvable.", "Class not found."),
  KHONG_THAY_HS: tr("Không tìm thấy học viên này. Kiểm lại @tên, hoặc xem họ còn ở lớp không.", "Élève introuvable. Vérifiez le @nom ou la liste de la classe.", "Student not found. Check the @username or the class list."),
  DA_DAT_MA: tr("Bạn đã đặt mã một lần rồi, không đổi được nữa.", "Vous avez déjà choisi votre code, il ne change plus.", "You've already chosen your code, it can't be changed."),
  CAN_GIAM_SAT: tr("Thầy cô yêu cầu thi đề này trong Phòng thi giám sát.", "Votre professeur demande la salle surveillée pour ce sujet.", "Your teacher requires the supervised room for this exam."),
  HS_DA_ROI: tr("Học viên đã rời lớp. Hãy gửi mã lớp để họ tự vào lại.", "L'élève a quitté la classe : envoyez-lui le code pour qu'il revienne.", "This student left. Send the class code so they can rejoin."),
  QUA_NHIEU_LOI_MOI: tr("Bạn đã gửi 100 lời mời trong 24 giờ. Hãy dùng mã lớp.", "100 invitations en 24 h. Utilisez plutôt le code.", "100 invites in 24 hours. Use the class code instead."),
  CHUA_DANG_NHAP: tr("Phiên đăng nhập đã hết. Đăng nhập lại rồi thử lần nữa.", "Session expirée. Reconnectez-vous.", "Session expired. Sign in again."),
  THU_QUA_NHIEU: tr("Bạn nhập sai mã nhiều lần. Thử lại sau một giờ.", "Trop d'essais. Réessayez dans une heure.", "Too many tries. Try again in an hour."),
  MA_LOP_SAI: tr("Không có lớp nào đang mở với mã này. Kiểm lại mã với thầy cô.", "Aucune classe ouverte avec ce code. Vérifiez auprès du professeur.", "No open class has this code. Check it with your teacher."),
  LOP_CUA_MINH: tr("Đây là lớp của chính bạn.", "C'est votre propre classe.", "This is your own class."),
  CHI_HOC_SINH: tr("Chỉ tài khoản học viên vào lớp được.", "Réservé aux comptes élèves.", "Only student accounts can join a class."),
  DA_BI_MOI_RA: tr("Giáo viên đã đưa bạn ra khỏi lớp này.", "Le professeur vous a retiré de cette classe.", "The teacher removed you from this class."),
  HAN_NOP: tr("Hạn nộp phải ở tương lai và trong vòng 90 ngày.", "L'échéance doit être dans les 90 prochains jours.", "The deadline must be within the next 90 days."),
  QUA_NHIEU_BAI: tr("Bạn đã giao rất nhiều bài hôm nay. Mai giao tiếp nhé.", "Trop de devoirs aujourd'hui. Reprenez demain.", "Too many assignments today. Continue tomorrow."),
  KHONG_THAY_BAI: tr("Bài này không còn trong kho.", "Cet exercice n'existe plus.", "That exercise no longer exists."),
  SAI_DU_LIEU: tr("Thông tin chưa hợp lệ. Kiểm lại tên bài, lớp và hạn nộp.", "Informations invalides : titre, classe, échéance.", "Something's invalid. Check title, class and deadline."),
  TRONG: tr("Hãy viết nhận xét hoặc nhập điểm trước khi lưu.", "Écrivez un commentaire ou une note.", "Write a comment or a score first."),
  DIEM_SAI: tr("Điểm phải từ 0 tới thang điểm.", "La note doit être entre 0 et le barème.", "Score must be between 0 and the maximum."),
  MA_KHONG_DUNG: tr("Mã không đúng.", "Code invalide.", "That code isn't valid."),
  MA_DA_DUNG: tr("Mã này đã được dùng.", "Ce code a déjà été utilisé.", "That code has been used."),
  GOI_DA_DUNG: tr("Gói 7 ngày chỉ dùng được một lần.", "L'offre 7 jours ne s'utilise qu'une fois.", "The 7-day plan can only be used once."),
  NGAN_HANG_SAI: tr("Điền đủ ngân hàng, số tài khoản và tên chủ tài khoản.", "Renseignez banque, compte et titulaire.", "Fill in bank, account number and holder."),
  CHUA_CO_NGAN_HANG: tr("Hãy lưu tài khoản nhận tiền trước.", "Enregistrez d'abord votre compte bancaire.", "Save your bank details first."),
  DUOI_MUC_RUT: tr("Số tiền rút còn dưới mức tối thiểu.", "Montant inférieur au minimum.", "That's below the minimum payout."),
  DANG_CHO_RUT: tr("Bạn đang có một yêu cầu rút tiền chờ xử lý.", "Une demande est déjà en attente.", "A payout request is already pending."),
  KHONG_DU_SO_DU: tr("Số dư chưa đủ.", "Solde insuffisant.", "Not enough balance."),
  KHONG_CO_GOI: tr("Gói này hiện không có.", "Offre indisponible.", "That plan isn't available."),
  CHUA_CO_TAI_KHOAN: tr("Email này chưa có tài khoản FRACILE. Nhờ họ đăng ký trước.", "Cette adresse n'a pas de compte FRACILE.", "That email has no FRACILE account yet."),
  LA_QUAN_TRI: tr("Tài khoản này là quản trị viên.", "Ce compte est administrateur.", "That account is an administrator."),
  THIEU_TEN: tr("Hãy điền tên hiển thị.", "Indiquez un nom.", "Enter a display name."),
  KHONG_THAY_DON: tr("Không tìm thấy đơn này.", "Demande introuvable.", "Application not found."),
  KHONG_THAY_DOI_TAC: tr("Không tìm thấy giáo viên này.", "Professeur introuvable.", "Teacher not found."),
  PHAN_TRAM: tr(`Hoa hồng từ 0 đến ${DOI_TAC.tranHoaHong}%.`, `Commission entre 0 et ${DOI_TAC.tranHoaHong} %.`, `Commission must be 0 to ${DOI_TAC.tranHoaHong}%.`),
  EMAIL_SAI: tr("Email chưa đúng. Kiểm lại giúp nhé.", "Adresse e-mail invalide.", "That email doesn't look right."),
  THIEU_NOI_DAY: tr("Hãy điền nơi giảng dạy và chọn quy mô lớp.", "Indiquez où vous enseignez et l'effectif.", "Tell us where you teach and pick a class size."),
  GUI_QUA_NHIEU: tr("Bạn đã gửi nhiều đơn rồi. FRACILE đang xem, mai hãy thử lại nếu cần.", "Trop de demandes envoyées. Réessayez demain.", "You've sent several applications already. Try again tomorrow if needed."),
});
export const loiLop = (ma) => LOI()[ma] ?? (ma === "PGRST202"
  ? tr("Phần này đang được mở trên máy chủ. Thử lại sau ít phút.", "Cette partie est en cours d'activation. Réessayez bientôt.", "This part is being switched on. Try again shortly.")
  : tr("Chưa làm được với máy chủ. Thử lại sau giây lát.", "Le serveur ne répond pas. Réessayez.", "The server didn't respond. Try again shortly."));

/* /preview.html đặt dữ liệu giả ở đây, app thật không bao giờ gọi. */
let thu = null;
export const datKenhThu = (d) => { thu = d; };

/* Hàm trả { ok, … }: trả nguyên khi được, { ok:false, ma, thongBao } khi hỏng. */
export async function goiLop(ham, thamSo) {
  const { data, error } = thu ? { data: thu[ham] ?? { ok: true } } : await supabase.rpc(ham, thamSo).then((r) => r, (e) => ({ error: e }));
  if (!error && data?.ok) return data;
  const ma = data?.ma ?? error?.code ?? "MANG";
  return { ok: false, ma, thongBao: loiLop(ma) };
}
/* Hàm trả thẳng danh sách; null = không đọc được (khác với danh sách rỗng). */
async function doc(ham) {
  if (thu) return thu[ham] ?? null;
  const { data, error } = await supabase.rpc(ham).then((r) => r, (e) => ({ error: e }));
  return error ? null : data;
}

/* ── Phía học viên ── */
const SU_KIEN = "fracile:lop-doi";
let dang = null, cuaAi = null, luc = 0;
async function napLop() {
  const ai = thu ? "thu" : (await supabase.auth.getSession().catch(() => ({}))).data?.session?.user?.id ?? null;
  if (!ai) return { lop: null, bai: null };
  if (!dang || cuaAi !== ai || Date.now() - luc > 60_000) {
    cuaAi = ai; luc = Date.now();
    dang = Promise.all([doc("lop_cua_toi"), doc("bai_giao_cua_toi")]).then(([lop, bai]) => ({ lop, bai }));
  }
  return dang;
}
/* exerciseStore nghe cùng sự kiện để bỏ kho nhớ tạm: vào lớp là vài bài trả phí được mở. */
export const lamMoiLop = () => { dang = null; window.dispatchEvent(new Event(SU_KIEN)); };
/* { lop, bai }: undefined = đang hỏi, null = không đọc được. */
export function useLopCuaToi(bat = true) {
  const [d, setD] = useState({ lop: undefined, bai: undefined });
  useEffect(() => {
    if (!bat) return undefined;
    let con = true;
    const nap = () => napLop().then((x) => { if (con) setD(x); }, () => { if (con) setD({ lop: null, bai: null }); });
    nap();
    window.addEventListener(SU_KIEN, nap);
    return () => { con = false; window.removeEventListener(SU_KIEN, nap); };
  }, [bat]);
  return d;
}
/* Bài lớp giao còn hạn thì mở được kể cả bài trả phí, đề VIP. Máy chủ quyết, ở đây chỉ gỡ ổ khoá trên màn hình. */
export const conHan = (b) => !!b?.con_han && new Date(b.due_at) > new Date();
export const deDuocGiao = (ds, deId, ky) => (ds ?? []).some((b) => b.loai === "de" && b.exam_id === deId && conHan(b) && (ky === undefined || !b.ky_nang || b.ky_nang === ky));

/* Thầy cô bắt buộc thi trong phòng giám sát (333): đúng luật `_can_giam_sat`, đã nộp rồi thì thi kiểu nào cũng được. */
export const phaiGiamSat = (ds, deId, ky) => (ds ?? []).some((b) => b.loai === "de" && b.exam_id === deId && conHan(b) && b.recommended_mode === "giam_sat" && !b.tt?.xong && (!b.ky_nang || !ky || b.ky_nang === ky));

export async function taiMaThayCo() {
  const m = await doc("ma_gv_cua_toi");
  datMaThayCo(m);
  return m;
}

/* Quản trị và giáo viên đối tác xem toàn bộ kho như VIP mà không có ngày hết hạn trong hồ sơ, nên màn nào đọc thẳng
   vip_den phải hỏi thêm câu này. Học viên không tốn lời gọi nào. */
export async function moHetTheoVai() {
  try {
    const vai = (await supabase.auth.getSession()).data?.session?.user?.app_metadata?.role;
    if (vai === "admin" || vai === "prof") return true;
    if (vai !== "teacher") return false;
    return !!(await supabase.rpc("toi_la_vip")).data?.vip;
  } catch { return false; }
}

export const linkMoi = (ma) => `${typeof window !== "undefined" ? window.location.origin : "https://www.fracile.vn"}/etudiant/devoirs?join=${ma}`;
export const ngayGio = (d) => new Date(d).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" });
export const TEN_KY = () => ({ CO: tr("Nghe", "Compréhension orale", "Listening"), CE: tr("Đọc", "Compréhension écrite", "Reading"), PE: tr("Viết", "Production écrite", "Writing"), PO: tr("Nói", "Production orale", "Speaking"), MS: tr("Cấu trúc", "Structures", "Structures") });
export const TEN_CHE_DO = (m) => (m === "giam_sat" ? tr("Phòng thi giám sát", "Salle surveillée", "Supervised room") : tr("Thi tiêu chuẩn", "Mode standard", "Standard mode"));
export const so = (n) => String(Math.round(Number(n) * 100) / 100).replace(".", ",");
export const chuDiem = (tt) => (tt?.diem != null && tt?.tong ? `${so(tt.diem)}/${so(tt.tong)}` : null);
