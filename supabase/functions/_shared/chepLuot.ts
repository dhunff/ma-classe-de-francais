/* Chép lời các lượt nói ở phòng thi mà lúc thi chưa chép được (25/12): lượt hỏi bằng câu soạn sẵn khi giám khảo
 * AI không vào được chỉ có TỆP ghi âm (`tep`), chưa có chữ. Máy chấm gọi hàm này trước khi chấm, rồi ghi lại vào
 * phiên để lần sau không phải nghe lại. Lượt nghe không ra lời thì mang cờ `da_nghe`, không nghe lại nữa. */
// @ts-ignore — JS thuần
import { GOI_Y_CHEP_TU_DEM } from "./troiChay.js";

const TRAN_BYTE = 25 * 1024 * 1024;
const gon = (x: string) => x.toLowerCase().replace(/[^\p{L}]/gu, "");

export async function chepLuotThieu(admin: any, rows: any[], khoa: string) {
  const model = Deno.env.get("PO_STT_MODEL") || "whisper-1";
  await Promise.all((rows ?? []).map(async (r: any) => {
    const thieu = (r.luot ?? []).filter((l: any) => l.ai === "hs" && !l.chu && l.tep && !l.da_nghe).slice(0, 12);
    if (!thieu.length) return;
    const kq = await Promise.all(thieu.map(async (l: any) => {
      const { data: f } = await admin.storage.from("bai-noi").download(l.tep);
      if (!f || f.size > TRAN_BYTE) return false;
      const fd = new FormData();
      fd.append("file", f, l.tep.split("/").pop()); fd.append("model", model); fd.append("language", "fr");
      if (model === "whisper-1") { fd.append("response_format", "verbose_json"); fd.append("timestamp_granularities[]", "word"); fd.append("prompt", GOI_Y_CHEP_TU_DEM); }
      const p = await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { authorization: `Bearer ${khoa}` }, body: fd }).catch(() => null);
      if (!p?.ok) return false;
      const b: any = await p.json().catch(() => null);
      const chu = String(b?.text ?? "").trim();
      l.da_nghe = true;
      if (chu.length < 2 || gon(chu).includes(gon(GOI_Y_CHEP_TU_DEM))) return true;
      l.chu = chu.slice(0, 12000);
      if (Array.isArray(b?.words)) l.words = b.words.slice(0, 2500).map((w: any) => ({ word: w.word, start: w.start, end: w.end }));
      return true;
    }));
    if (kq.some(Boolean)) await admin.from("giam_khao_phien").update({ luot: r.luot }).eq("id", r.id);
    /* Tệp chưa tải được hay máy chép lỗi: coi như phần dở, máy chấm nghe thêm bản ghi cả buổi. */
    if (kq.some((x: boolean) => !x)) r.trang_thai = "dang";
  }));
  return rows;
}
