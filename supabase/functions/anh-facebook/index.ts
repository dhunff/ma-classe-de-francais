/* Edge Function `anh-facebook` — lấy ảnh Facebook làm ảnh đại diện (21/12/2026, theo chủ dự án).
 *
 * Vì sao không để nguyên URL Facebook trong profiles.avatar: link ảnh Facebook
 * (platform-lookaside.fbsbx.com, scontent-…fbcdn.net) mang chữ ký có hạn, vài tuần
 * sau trả 403 và ảnh vỡ. Nên hàm này tải ảnh về rồi ghi vào kho công khai
 * `anh-dai-dien/<user_id>.jpg` (migration 303), avatar trỏ tới đó.
 *
 * Client gọi sau khi đăng nhập, body rỗng. URL ảnh đọc từ identity Facebook của
 * chính người gọi ở máy chủ (auth.getUser), KHÔNG nhận từ client: nhận URL từ
 * client là cho người ta bắt máy chủ tải tệp tuỳ ý.
 *
 * Chỉ ghi khi avatar đang trống hoặc vẫn là link Facebook: người đã tự chọn con
 * vật hay ảnh khác thì giữ nguyên. */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.112.4";
import { CORS, json } from "../_shared/cors.ts";

const LA_LINK_FB = /^https:\/\/([a-z0-9-]+\.)*(fbsbx\.com|fbcdn\.net|facebook\.com)\//i;
const LOAI = ["image/jpeg", "image/png", "image/webp"];
const TOI_DA = 2 * 1024 * 1024;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { ok: false, ma: "POST" });

  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return json(401, { ok: false, ma: "CHUA_DANG_NHAP" });
  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: u, error: loiU } = await admin.auth.getUser(token);
  const nguoi = u?.user;
  if (loiU || !nguoi?.id) return json(401, { ok: false, ma: "CHUA_DANG_NHAP" });

  const fb = (nguoi.identities ?? []).find((x) => x.provider === "facebook");
  if (!fb) return json(200, { ok: true, ma: "KHONG_PHAI_FACEBOOK" });
  const d = (fb.identity_data ?? {}) as Record<string, unknown>;
  const nguon = String(d.avatar_url || d.picture || "").trim();
  if (!LA_LINK_FB.test(nguon)) return json(200, { ok: true, ma: "KHONG_CO_ANH" });

  const { data: hs } = await admin.from("profiles").select("avatar").eq("id", nguoi.id).maybeSingle();
  const hienTai = hs?.avatar ?? null;
  if (hienTai && !LA_LINK_FB.test(hienTai)) return json(200, { ok: true, ma: "DA_CO_ANH" });

  let tep: Uint8Array, loai: string;
  try {
    const r = await fetch(nguon, { redirect: "follow" });
    loai = (r.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
    if (!r.ok || !LOAI.includes(loai)) return json(200, { ok: false, ma: "TAI_ANH_HONG" });
    tep = new Uint8Array(await r.arrayBuffer());
    if (!tep.length || tep.length > TOI_DA) return json(200, { ok: false, ma: "TAI_ANH_HONG" });
  } catch {
    return json(200, { ok: false, ma: "TAI_ANH_HONG" });
  }

  const duong = `${nguoi.id}.jpg`;
  const { error: loiTai } = await admin.storage.from("anh-dai-dien")
    .upload(duong, tep, { contentType: loai, upsert: true, cacheControl: "86400" });
  if (loiTai) return json(500, { ok: false, ma: "GHI_KHO_HONG", loi: loiTai.message });

  // ?v= để trình duyệt không giữ ảnh cũ khi tải lại sau này.
  const anh = `${url}/storage/v1/object/public/anh-dai-dien/${duong}?v=${Date.now()}`;
  const { error: loiGhi } = await admin.from("profiles").update({ avatar: anh }).eq("id", nguoi.id);
  if (loiGhi) return json(500, { ok: false, ma: "GHI_HO_SO_HONG", loi: loiGhi.message });
  return json(200, { ok: true, ma: "DA_CAP_NHAT", avatar: anh });
});
