/* Cửa hạn mức AI Viết và Nói (26/12/2026, migration 326). Mọi luật (tân thủ, tuần, ngày, gói 7 ngày, VIP cũ)
 * nằm ở hàm SQL ai_dung; ở đây chỉ hỏi, báo và HOÀN.
 *
 *   Deno.serve(voiHoanLuot(async (req, luot) => {
 *     …kiểm quyền, đọc bài…
 *     const cua = await dungLuotAi(admin, userId, "viet", luot, { khoa: attemptId });
 *     if (cua.chan) return cua.chan;        // hết lượt: 429
 *     if (cua.cu) { …hạn mức cũ… }          // database chưa có 326
 *
 * Hàm trả lỗi (hoặc ném) sau khi đã trừ thì lượt được trả lại: AI hỏng không phải lỗi của học sinh. */
import { json } from "./cors.ts";

export type LuotAi = { hoan: null | (() => Promise<void>) };

export const voiHoanLuot = (xuLy: (req: Request, luot: LuotAi) => Promise<Response>) => async (req: Request) => {
  const luot: LuotAi = { hoan: null };
  const tra = async () => { const h = luot.hoan; luot.hoan = null; if (h) await h(); };
  try {
    const r = await xuLy(req, luot);
    if (r.status >= 400) await tra();
    return r;
  } catch (e) { await tra(); throw e; }
};

const TEN = { viet: "lượt AI chấm bài Viết", noi: "buổi Nói với AI" };
const loiHet = (loai: "viet" | "noi", k: any) => {
  const ten = `${k.tran} ${TEN[loai]}`;
  if (k.nguon === "goi_7n") return `Bạn đã dùng hết ${ten} của gói VIP 7 ngày.`;
  if (k.nguon === "cu") return `Bạn đã dùng hết ${k.tran} lượt AI hôm nay (trần chung của gói VIP). Lượt mới mở lúc 0 giờ.`;
  if (k.nguon === "ngay") return `Bạn đã dùng hết ${ten} hôm nay. Lượt mới mở lúc 0 giờ.`;
  return `Bạn đã dùng hết ${ten} miễn phí của tuần này. Lượt mới mở lúc 0 giờ thứ Hai.`;
};

// deno-lint-ignore no-explicit-any
export async function dungLuotAi(admin: any, userId: string, loai: "viet" | "noi", luot: LuotAi, { khoa, muc }: { khoa?: string; muc?: string } = {}): Promise<{ chan?: Response; cu?: boolean; con?: number }> {
  const { data: k, error } = await admin.rpc("ai_dung", { p_user: userId, p_loai: loai, p_khoa: khoa ?? null, p_muc: muc ?? null });
  if (error || !k) {
    /* Chưa có hàm = chưa chạy 326: nơi gọi dùng hạn mức cũ. Lỗi khác cũng vậy: vẫn có một trần, không mở toang. */
    if (error?.code !== "PGRST202") console.error("[ai_dung]", error?.message);
    return { cu: true };
  }
  if (!k.ok) {
    return { chan: json(429, { ok: false, ma: k.goi === "FREE" ? "HET_LUOT" : "HET_LUOT_VIP", loai, nguon: k.nguon,
      han_muc: k.tran, moc_moi: k.moc_moi ?? null, thong_bao: loiHet(loai, k) }) };
  }
  if (k.moi) luot.hoan = async () => { await admin.rpc("ai_hoan", { p_user: userId, p_id: k.id }); };
  return { con: k.con };
}
