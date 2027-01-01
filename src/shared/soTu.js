import { supabase } from "../storageShim.js";
import { chamTheChung } from "./theGhiNho.js";
import { ngayCong } from "./sm2.js";
import { ghepLich, maBoThe } from "./theGiaoTrinh.js";

/* Sổ từ mới + tô sáng (migration 151, 152). Một bảng: loai 'tu' = từ ghi vào
 * sổ, 'to' = đoạn tô sáng. RLS chỉ trả dòng của chính người đang đăng nhập.
 * Trả `null` khi KHÔNG ĐỌC ĐƯỢC, `[]` khi chưa có gì. */
const COT_CU = "id, exercise_id, ten_bai, loai, tu, nghia, ghi_chu, tao_luc";
/* Cột `mau` (màu đoạn tô, migration 274). Database chưa có cột thì đọc lại bằng bộ cột cũ. */
const COT = COT_CU + ", mau";

export async function docSoTu(exerciseId) {
  const doc = (cot) => {
    let q = supabase.from("so_tu").select(cot).order("tao_luc", { ascending: false });
    if (exerciseId) q = q.eq("exercise_id", exerciseId);
    return q;
  };
  let { data, error } = await doc(COT);
  if (error) ({ data, error } = await doc(COT_CU));
  return error ? null : data;
}

/* Trả về chính dòng vừa ghi; `null` nghĩa là CHƯA lưu. */
export async function themTu({ exerciseId, tenBai, loai = "tu", tu, nghia, ghiChu, mau }) {
  const dong = { exercise_id: exerciseId ?? null, ten_bai: tenBai ?? null, loai, tu: tu.trim(), nghia: nghia?.trim() || null, ghi_chu: ghiChu?.trim() || null };
  const ghi = (d, cot) => supabase.from("so_tu").insert(d).select(cot).single();
  let { data, error } = mau ? await ghi({ ...dong, mau }, COT) : await ghi(dong, COT_CU);
  if (error && mau) ({ data, error } = await ghi(dong, COT_CU));   // chưa có cột mau (trước 274)
  return error ? null : data;
}

/* Sửa ghi chú hoặc màu của một đoạn tô (màn Đọc chia đôi, 09/12). Đối chiếu dòng máy chủ trả lại. */
export async function suaDoanTo(id, { ghiChu, mau }) {
  const moi = {};
  if (ghiChu !== undefined) moi.ghi_chu = ghiChu?.trim() || null;
  if (mau !== undefined) moi.mau = mau;
  const { data, error } = await supabase.from("so_tu").update(moi).eq("id", id).select(mau !== undefined ? COT : COT_CU);
  return !error && data?.length === 1 ? data[0] : null;
}

export async function xoaTu(id) {
  const { data, error } = await supabase.from("so_tu").delete().eq("id", id).select("id");
  return !error && data?.length === 1;
}

/* Ôn sổ từ bằng SM-2 (migration 157). Trả thẻ đúng khuôn LuyenBoThe dùng
 * (card_id, matTruoc, matSau, due_at, ease, reps, lapses, interval_days).
 * `null` = không đọc được. */
export async function docTheSoTu() {
  const { data, error } = await supabase.from("so_tu")
    .select("id, tu, nghia, ghi_chu, ten_bai, tao_luc, due_at, interval_days, ease, reps, lapses")
    .eq("loai", "tu").order("due_at");
  if (error) return null;
  return (data ?? []).map((r) => ({ card_id: r.id, id: r.id, matTruoc: r.tu, matSau: r.nghia || "(chưa ghi nghĩa)", viDu: r.ghi_chu || r.ten_bai || "",
    /* 17/11: thêm cho màn « Flashcard »: nghĩa thô (để sửa), ghi chú, nhóm (cột ten_bai), ngày tạo. */
    nghia: r.nghia || "", ghiChu: r.ghi_chu || "", nhom: r.ten_bai || "", taoLuc: r.tao_luc,
    due_at: r.due_at, interval_days: r.interval_days, ease: r.ease, reps: r.reps, lapses: r.lapses }));
}

/* Sửa chữ trên một thẻ (17/11). KHÔNG đụng lịch ôn. Trả true chỉ khi máy chủ trả lại đúng dòng
   mang chữ vừa ghi: ghi mà không đối chiếu là lỗi đã giấu lịch ôn ba tuần (CLAUDE.md). */
export async function suaTu(id, { tu, nghia, ghiChu, nhom }) {
  const moi = { tu: tu.trim(), nghia: nghia.trim(), ghi_chu: ghiChu?.trim() || null, ten_bai: nhom?.trim() || null };
  const { data, error } = await supabase.from("so_tu").update(moi).eq("id", id).select("id, tu, nghia");
  return !error && data?.length === 1 && data[0].tu === moi.tu && data[0].nghia === moi.nghia;
}

/* Một lần ôn (06/12, Phần D chặng 4): đi qua cham_muc_on('so_tu'), lịch tính ở máy chủ. Trước đó
   trình duyệt tự tính SM-2 rồi UPDATE thẳng so_tu, tức học sinh tự đặt được lịch của mình. */
export async function onTheSoTu(the, q) {
  return chamTheChung("so_tu", the, q);
}

/* Nguồn thẻ của một chủ đề Giáo trình cho LuyenBoThe (01/01/2027, xem theGiaoTrinh.js). `ds`: thẻ của các bài đã học.
   Dòng so_tu tạo ở lần chấm đầu và nhớ id ngay, nên chấm hỏng rồi bấm lại không đẻ dòng thứ hai. */
export function nguonTheGiaoTrinh(maCd, tenChuDe, ds) {
  const exerciseId = maBoThe(maCd), idCua = new Map();
  const dongCua = async (the) => {
    if (the.id || idCua.has(the.matTruoc)) return the.id || idCua.get(the.matTruoc);
    const d = await themTu({ exerciseId, tenBai: tenChuDe, tu: the.matTruoc, nghia: the.matSau, ghiChu: the.viDu });
    if (d) idCua.set(the.matTruoc, d.id);
    return d?.id ?? null;
  };
  return {
    doc: async () => {
      const { data, error } = await supabase.from("so_tu").select("id, tu, due_at, interval_days, ease, reps, lapses")
        .eq("exercise_id", exerciseId).eq("loai", "tu").order("tao_luc", { ascending: false });
      return error ? null : ghepLich(ds, data ?? [], ngayCong(0));
    },
    cham: async (the, q) => {
      const id = await dongCua(the);
      if (!id) return { ok: false, loi: "chưa tạo được thẻ trên máy chủ" };
      const kq = await onTheSoTu({ ...the, card_id: id }, q);
      return kq.ok ? { ...kq, moi: { ...kq.moi, id } } : kq;
    },
    /* Ghi chú của học sinh vào đúng thẻ này, không tạo bản thứ hai. Trả id, hoặc null khi chưa lưu. */
    ghiChu: async (the, chu) => {
      const id = await dongCua(the);
      return id && (await suaTu(id, { tu: the.matTruoc, nghia: the.matSau, ghiChu: chu, nhom: tenChuDe })) ? id : null;
    },
  };
}
