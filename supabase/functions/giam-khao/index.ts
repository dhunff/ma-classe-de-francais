/* ═══════════════════════════════════════════════════════════════════════════
 * GIÁM KHẢO AI ĐỐI ĐÁP (10/12) — bài Nói ở Luyện tập
 * ═══════════════════════════════════════════════════════════════════════════
 *
 * Ba việc, chọn bằng `viec` trong body:
 *   · bat_dau  { exerciseId }                 → tạo phiên, giám khảo nói câu mở đầu
 *   · luot     { phienId, audio (base64), duoi } hoặc { phienId, chu } (gõ thay khi không có micro)
 *                                              → chép lời thí sinh, giám khảo đáp
 *   · cham     { phienId }                    → chấm cả phiên theo grille PO, hai giám khảo độc lập
 *
 * Luật hành xử của giám khảo, lời nhắc, phép kiểm: _shared/giamKhao.js (check:giamkhao). Ở đây chỉ có
 * quyền, hạn mức, chép lời, gọi mô hình và ghi bảng `giam_khao_phien` (migration 283).
 *
 * Từ 25/12 có thêm PHÒNG THI: `bat_dau { attemptId, phan, ma, the }` mở phiên cho MỘT phần của bài Nói
 * thi thử (khoá `thi~<attempt>~<phần>`, luật từng phần ở _shared/phanThiNoi.js). Phiên này không chấm ở đây:
 * cham-po / cham-tcf đọc các lượt lời rồi chấm cả bài. Phần `moLoi` (đóng vai, thẻ từ khoá, TCF tâche 2):
 * giám khảo im lặng, thí sinh nói lượt đầu. `luot { phienId, tiep: true }` = xin câu đáp cho lượt đã lưu mà
 * lần trước giám khảo hỏng, để không bắt nói lại.
 * Câu đáp quá 6 giây hoặc hỏng thì lấy câu soạn sẵn (cauDuPhong). Hết lượt, hoặc hết giờ (`het: true`), thì lời
 * đáp cuối được nối câu khép phần (cauKet) và `fin: true`. Hai việc riêng của phòng thi:
 *   · ket  { phienId, im }                    → khép phần khi hết giờ hoặc thí sinh sang phần sau
 *   · bu   { attemptId, phan, ma, the, tu, tep, chu } → trình duyệt đã tự hỏi bằng câu soạn sẵn vì không gọi được
 *     hàm này: chỉ gửi TÊN các tệp ghi âm, máy chủ tự dựng lại câu hỏi; máy chấm chép lời các tệp đó sau. `chu` = các lượt
 *     thí sinh GÕ (chỉ Thi tiêu chuẩn).
 *
 * ══ AN TOÀN ══
 * · Bài phải là bài luyện tập người gọi MỞ ĐƯỢC (can_open_exercise bằng chính JWT của họ), hoặc bài được
 *   giao có tên người gọi trong meta.assignedTo (rỗng = cả lớp), và có kiểu đối đáp (kieuCuaBai). Đề đọc từ database, không nhận từ client.
 * · Hàm này KHÔNG lưu bản ghi âm: gửi thẳng tới whisper rồi bỏ. Ở phòng thi, trình duyệt tự cất từng lượt vào
 *   thư mục của chính thí sinh (kho bai-noi) để nghe lại; ở đây chỉ ghi tên tệp, sau khi kiểm đúng thư mục.
 * · Lời thí sinh chỉ là dữ liệu: lời nhắc dặn bỏ qua mọi yêu cầu trong đó, và câu giám khảo trả về
 *   phải qua kiemLoiGiamKhao (không tiếng Việt, không chữa lỗi, không chấm giữa chừng, không lộ vai).
 * · Hạn mức: 3 phiên mới / 24 giờ cho học sinh thường, VIP qua tranVip. Một phiên tối đa TRAN_LUOT lượt.
 *
 * Biến môi trường: OPENAI_API_KEY; GK_AI_MODEL (mặc định như PE_AI_MODEL, rồi gpt-6-luna),
 * GK_TTS_MODEL (mặc định gpt-4o-mini-tts), PO_STT_MODEL (mặc định whisper-1).
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.112.4";
import { CORS, json } from "../_shared/cors.ts";
import { tranVip } from "../_shared/tranVip.ts";
import { dungLuotAi, voiHoanLuot } from "../_shared/hanMucAi.ts";
// @ts-ignore — JS thuần, dùng chung với trình duyệt và scripts/check-giamkhao.mjs
import { kieuCuaBai, soLuot, TRAN_LUOT, loiNhacGiamKhao, kiemLoiGiamKhao, loiPhongThi, boKhen, toiLuotTroNgai, soLanXinLai, loiNhacChamPhien, tongPhien, tieuChiPhien } from "../_shared/giamKhao.js";
// @ts-ignore
import { cauDuPhong, dungDuPhong, catTruocDuPhong, cauKet, xungHo, tepLuotHopLe, xinNhacLai, luotTinh, TRAN_NHAC, deCuaPhan, khoaPhienThi, tachPhienThi, TIEN_TO_THI, noiMocTu } from "../_shared/phanThiNoi.js";
// @ts-ignore
import { gopDiemPO } from "../_shared/gopDiemPO.js";
// @ts-ignore
import { goiMoHinh } from "../_shared/loiNhacPE.js";
// @ts-ignore
import { locLoi } from "../_shared/loiViet.js";
// @ts-ignore
import { doTroiChay, dongTroiChay, GOI_Y_CHEP_TU_DEM } from "../_shared/troiChay.js";

/* 26/12 (migration 326): phiên luyện thi và phòng thi đi qua ai_dung; HAN_MUC_PHIEN, HAN_MUC_THI chỉ còn dùng khi
   database chưa có 326. HAN_MUC_GT (giáo trình) giữ nguyên. */
const HAN_MUC_PHIEN = 3;
/* Đóng vai trong Giáo trình A1 (20/12, chủ dự án chọn « hạn mức riêng »): bài id « gtdv-… » có
   meta.dongVaiGT, đếm riêng 8 phiên / 24 giờ, không ăn vào 3 phiên luyện thi. */
const HAN_MUC_GT = 8;
const TIEN_TO_GT = "gtdv-";
/* Phòng thi: mỗi phần một phiên, một bài Nói tối đa 3 phần. Tài khoản thường: đủ cho 4 bài thi / 24 giờ. */
const HAN_MUC_THI = 12;
/* Phòng thi: mô hình có tối đa 6 giây để nghĩ câu đáp, quá thì dùng câu soạn sẵn. */
const HAN_NGHI = 6000;
const TRAN_BYTE = 8 * 1024 * 1024;
const DUOI = new Set(["webm", "mp4", "m4a", "mp3", "wav", "mpeg"]); // OpenAI KHÔNG nhận ogg (nhan-xet-noi)
const TOC = { A1: 0.85, A2: 0.92, B1: 1, B2: 1.05, C1: 1.08 } as Record<string, number>;
const NHIP = { A1: " Parle lentement, en articulant bien.", A2: " Parle assez lentement et distinctement." } as Record<string, string>;

Deno.serve(voiHoanLuot(async (req, luotAi) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json(405, { ok: false, ma: "SAI_PHUONG_THUC" });
  const KHOA = Deno.env.get("OPENAI_API_KEY");
  if (!KHOA) return json(503, { ok: false, ma: "CHUA_CAU_HINH_KHOA" });

  const authHeader = req.headers.get("Authorization") ?? "";
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (!token) return json(401, { ok: false, ma: "CHUA_DANG_NHAP" });
  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: u } = await admin.auth.getUser(token);
  const userId = u?.user?.id;
  if (!userId) return json(401, { ok: false, ma: "CHUA_DANG_NHAP" });

  let than: any = null;
  try { than = await req.json(); } catch { /* kiểm dưới */ }
  const viec = String(than?.viec ?? "");
  const model = Deno.env.get("GK_AI_MODEL") || Deno.env.get("PE_AI_MODEL") || "gpt-6-luna";

  /* Đọc đề từ database: tiêu đề, consigne, tình huống (reading_text), các câu của bài. */
  const docDe = async (exerciseId: string) => {
    const { data: ex } = await admin.from("exercises").select("id, title, level, consigne, reading_text, store, meta").eq("id", exerciseId).maybeSingle();
    if (!ex || (ex.store !== "practice" && ex.store !== "assignment")) return null;
    const { data: qs } = await admin.from("questions").select("prompt, ord").eq("exercise_id", exerciseId).order("ord");
    return { ex, de: { tieuDe: ex.title, consigne: ex.consigne, tinhHuong: ex.reading_text, cauHoi: (qs ?? []).map((q: any) => q.prompt).filter(Boolean).slice(0, 10), soLuot: ex.meta?.soLuot } };
  };

  /* Phòng thi: lượt làm phải là của người gọi, đang mở, đúng phần Nói của một đề. Đề đọc từ database;
     client chỉ gửi mã đề đã bốc (deCuaPhan từ chối mã lạ). `mo` = còn được nói tiếp không. */
  const docDeThi = async (attemptId: string, so: number, chon: { ma?: unknown; the?: unknown }) => {
    const { data: att } = await admin.from("attempts").select("id, exam_id, exercise_id, finished_at, mode").eq("id", attemptId).eq("user_id", userId).maybeSingle();
    if (!att?.exam_id || att.mode !== "exam") return null;
    const [{ data: de }, { data: phan }, { data: ex }] = await Promise.all([
      admin.from("exams").select("level, title").eq("id", att.exam_id).maybeSingle(),
      admin.from("exam_sections").select("code").eq("exam_id", att.exam_id).eq("exercise_id", att.exercise_id).eq("code", "PO").limit(1).maybeSingle(),
      admin.from("exercises").select("title, consigne, meta").eq("id", att.exercise_id).maybeSingle(),
    ]);
    if (!de || !phan || !ex?.meta?.bocTham) return null;
    const cap = String(de.level ?? "B1");
    const d = deCuaPhan({ cap, bocTham: ex.meta.bocTham, consigne: ex.consigne, tieuDe: ex.title, so, ma: chon.ma, the: chon.the, xung: xungHo(de.title, ex.title), hat: attemptId });
    return d ? { ...d, cap, examId: att.exam_id, mo: !att.finished_at } : null;
  };

  /* Chế độ của lượt thi đọc ở luot_thi (bat_dau_thi ghi), không tin client. Không có dòng nào thì không cho gõ. */
  const duocGo = async (examId: string) => {
    const { data } = await admin.from("luot_thi").select("che_do").eq("user_id", userId).eq("exam_id", examId).order("bat_dau", { ascending: false }).limit(1).maybeSingle();
    return !!data && data.che_do !== "cuc_cang";
  };

  /* Giám khảo nghĩ câu đáp: gọi mô hình, kiểm, gọi lại MỘT lần nếu hỏng. `han` (ms) là hạn cho cả hai lần;
     phòng thi (`de.luat`) còn đòi tối đa hai câu: lần hai vẫn dài thì dùng tạm câu dài, hơn là im lặng. */
  const nghi = async (cap: string, kieu: string, de: any, luot: any[], han = 0) => {
    const { heThong, nguoiDung } = loiNhacGiamKhao({ cap, kieu, de, luot });
    const dau = Date.now();
    let tam: any = null;
    for (let lan = 0; lan < 2; lan++) {
      const con = han ? han - (Date.now() - dau) : 0;
      if (han && con < 1200) break;
      const r: any = await goiMoHinh({ model, khoa: KHOA, heThong, nguoiDung, maxTok: 600, effort: "low", hanMs: con });
      const kq: any = r.ok ? kiemLoiGiamKhao(r.tho) : null;
      if (!kq?.ok) continue;
      const loi = de?.luat?.length ? loiPhongThi(kq.replique, kieu) : null;
      if (!loi) return kq;
      const sach = loi === "KHEN" ? boKhen(kq.replique, kieu) : kq.replique;
      if (sach) tam = { ...kq, replique: sach };
    }
    return tam;
  };
  const doc = async (cap: string, kieu: string, chu: string, han = 0) => {
    let audio = "";
    try {
      const r = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST", ...(han ? { signal: AbortSignal.timeout(han) } : {}),
        headers: { Authorization: `Bearer ${KHOA}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: Deno.env.get("GK_TTS_MODEL") || "gpt-4o-mini-tts", voice: kieu === "nhap_vai" ? "coral" : "sage",
          input: chu, response_format: "mp3", speed: TOC[cap] ?? 1,
          instructions: (kieu === "nhap_vai"
            ? "Parle en français de France, comme le personnage d'un jeu de rôle, ton naturel et vivant, débit clair."
            : "Parle en français de France, comme un examinateur du DELF : ton calme, neutre et bienveillant, débit clair.") + (NHIP[cap] ?? ""),
        }),
      });
      if (r.ok) {
        const bin = new Uint8Array(await r.arrayBuffer());
        let s = ""; for (let i = 0; i < bin.length; i += 0x8000) s += String.fromCharCode(...bin.subarray(i, i + 0x8000));
        audio = btoa(s);
      }
    } catch { /* không đọc được thì vẫn hiện chữ */ }
    return audio;
  };

  const luotGiamKhao = async (cap: string, kieu: string, de: any, luot: any[]) => {
    const kq = await nghi(cap, kieu, de, luot);
    return kq ? { replique: kq.replique, fin: kq.fin, audio: await doc(cap, kieu, kq.replique) } : null;
  };

  const capCua = (ex: any) => String(ex.level ?? "B1");

  // ── bat_dau ở PHÒNG THI ──
  if (viec === "bat_dau" && than?.attemptId) {
    const attemptId = String(than.attemptId), so = Number(than?.phan);
    const khoa = khoaPhienThi(attemptId, so);
    if (!tachPhienThi(khoa)) return json(400, { ok: false, ma: "THIEU_THAM_SO" });
    /* Tải lại trang giữa phần thi: trả lại phiên đang dở, không mở phiên mới. */
    const { data: cu } = await admin.from("giam_khao_phien").select("id, kieu, luot, trang_thai").eq("exercise_id", khoa).eq("user_id", userId).order("created_at").limit(1).maybeSingle();
    if (cu) return json(200, { ok: true, phienId: cu.id, kieu: cu.kieu, tiep: true, fin: cu.trang_thai !== "dang",
      luot: (cu.luot ?? []).map(({ ai, chu, nhac }: any) => ({ ai, chu, ...(nhac ? { nhac } : {}) })) });
    const chon = { ma: than?.ma == null ? undefined : String(than.ma).slice(0, 40), the: Array.isArray(than?.the) ? than.the.slice(0, 10).map((x: unknown) => String(x).slice(0, 60)) : undefined };
    const d = await docDeThi(attemptId, so, chon);
    if (!d?.mo) return json(403, { ok: false, ma: "KHONG_MO_DUOC_BAI" });
    const { data: hs } = await admin.from("profiles").select("vip_den").eq("id", userId).maybeSingle();
    const laVip = !!hs?.vip_den && new Date(hs.vip_den).getTime() > Date.now();
    /* Khoá là LƯỢT LÀM: ba phần của bài Nói, rồi cham-po / cham-tcf của bài đó, là một buổi. */
    const cua = await dungLuotAi(admin, userId, "noi", luotAi, { khoa: attemptId });
    if (cua.chan) return cua.chan;
    if (cua.cu && laVip) { const tran = await tranVip(admin, userId, "giam-khao"); if (tran) return tran; }
    else if (cua.cu) {
      const { count } = await admin.from("giam_khao_phien").select("id", { count: "exact", head: true }).eq("user_id", userId)
        .like("exercise_id", TIEN_TO_THI + "%").is("luot->0->>bu", null).gte("created_at", new Date(Date.now() - 24 * 3600_000).toISOString());
      if ((count ?? 0) >= HAN_MUC_THI) return json(429, { ok: false, ma: "HET_LUOT", han_muc: HAN_MUC_THI });
    }
    let gk = { replique: "", audio: "" };
    if (!d.moLoi) {
      const replique = (await nghi(d.cap, d.kieu, d.de, [], HAN_NGHI))?.replique ?? cauDuPhong(d.duPhong, []).chu;
      gk = { replique, audio: await doc(d.cap, d.kieu, replique, HAN_NGHI) };
    }
    /* Mã đề đã bốc đi cùng lượt mở đầu: các lượt sau dựng lại đúng đề đó mà không cần client gửi lại. */
    const { data: ph, error } = await admin.from("giam_khao_phien")
      .insert({ user_id: userId, exercise_id: khoa, cap: d.cap, kieu: d.kieu, luot: [{ ai: "gk", chu: gk.replique, chon }] }).select("id").single();
    if (error || !ph) return json(500, { ok: false, ma: "LUU_LOI", chi_tiet: error?.message });
    return json(200, { ok: true, phienId: ph.id, kieu: d.kieu, cap: d.cap, replique: gk.replique, audio: gk.audio, fin: false });
  }

  // ── bu ── (phòng thi) phần được hỏi bằng câu soạn sẵn ở trình duyệt: ghi lại để máy chấm chép lời và chấm.
  if (viec === "bu") {
    const attemptId = String(than?.attemptId ?? ""), so = Number(than?.phan);
    const khoa = khoaPhienThi(attemptId, so);
    const tep: unknown[] = Array.isArray(than?.tep) ? than.tep.slice(0, TRAN_LUOT) : [];
    const go: unknown[] = Array.isArray(than?.chu) ? than.chu.slice(0, TRAN_LUOT) : [];
    const n = Math.max(tep.length, go.length);
    if (!tachPhienThi(khoa) || !n) return json(400, { ok: false, ma: "THIEU_THAM_SO" });
    const { data: cu } = await admin.from("giam_khao_phien").select("id, luot").eq("exercise_id", khoa).eq("user_id", userId).order("created_at").limit(1).maybeSingle();
    const chon = cu?.luot?.[0]?.chon ?? { ma: than?.ma == null ? undefined : String(than.ma).slice(0, 40), the: Array.isArray(than?.the) ? than.the.slice(0, 10).map((x: unknown) => String(x).slice(0, 60)) : undefined };
    const d: any = await docDeThi(attemptId, so, chon);
    if (!d?.mo) return json(403, { ok: false, ma: "KHONG_MO_DUOC_BAI" });
    const dau = cu ? catTruocDuPhong(cu.luot, Math.max(0, Number(than?.tu) || 0)) : [{ ai: "gk", chu: "", chon, bu: true }];
    const goDuoc = go.some((x) => typeof x === "string" && x.trim()) && await duocGo(d.examId);
    const luot = dungDuPhong(d.duPhong, dau, Array.from({ length: n }, (_, i) => {
      const chu = goDuoc && typeof go[i] === "string" ? String(go[i]).replace(/\s+/g, " ").trim().slice(0, 6000) : "";
      return chu ? { chu } : tepLuotHopLe(tep[i], userId, d.examId, attemptId, so) ? tep[i] : null;
    }));
    const { error } = cu
      ? await admin.from("giam_khao_phien").update({ luot, trang_thai: "xong", cap_nhat: new Date().toISOString() }).eq("id", cu.id)
      : await admin.from("giam_khao_phien").insert({ user_id: userId, exercise_id: khoa, cap: d.cap, kieu: d.kieu, luot, trang_thai: "xong" });
    return error ? json(500, { ok: false, ma: "LUU_LOI", chi_tiet: error.message }) : json(200, { ok: true });
  }

  // ── bat_dau ──
  if (viec === "bat_dau") {
    const exerciseId = String(than?.exerciseId ?? "");
    const asCaller = createClient(url, Deno.env.get("SUPABASE_ANON_KEY") ?? "", { global: { headers: { Authorization: authHeader } } });
    const d = await docDe(exerciseId);
    /* Quyền mở: bài luyện tập qua can_open_exercise (tường phí); bài được giao (10/12) thì người gọi phải
       nằm trong meta.assignedTo (tên hồ sơ, rỗng = cả lớp, như shared/exercises.js › assignedTo) hoặc là giáo viên. */
    const laGT = exerciseId.startsWith(TIEN_TO_GT) && d?.ex.meta?.dongVaiGT === true;
    if (laGT) {
      /* Bài đóng vai giáo trình: ai đăng nhập cũng mở được (assignedTo « __giao_trinh__ » chỉ để giấu khỏi Bài được giao). */
    } else if (d?.ex.store === "assignment") {
      const { data: laGv } = await asCaller.rpc("is_teacher");
      const { data: hs0 } = await admin.from("profiles").select("name").eq("id", userId).maybeSingle();
      const giao = Array.isArray(d.ex.meta?.assignedTo) ? d.ex.meta.assignedTo : [];
      if (laGv !== true && !(giao.length === 0 || (hs0?.name && giao.includes(hs0.name)))) return json(403, { ok: false, ma: "KHONG_MO_DUOC_BAI" });
    } else {
      const { data: duocMo } = await asCaller.rpc("can_open_exercise", { ex_id: exerciseId });
      if (duocMo !== true) return json(403, { ok: false, ma: "KHONG_MO_DUOC_BAI" });
    }
    const kieu = d ? kieuCuaBai({ meta: d.ex.meta }) : null;
    if (!d || !kieu) return json(400, { ok: false, ma: "BAI_KHONG_CO_DOI_DAP" });

    const { data: hs } = await admin.from("profiles").select("vip_den").eq("id", userId).maybeSingle();
    const laVip = !!hs?.vip_den && new Date(hs.vip_den).getTime() > Date.now();
    let dem = admin.from("giam_khao_phien").select("id", { count: "exact", head: true })
      .eq("user_id", userId).gte("created_at", new Date(Date.now() - 24 * 3600_000).toISOString());
    dem = laGT ? dem.like("exercise_id", TIEN_TO_GT + "%") : dem.not("exercise_id", "like", TIEN_TO_GT + "%").not("exercise_id", "like", TIEN_TO_THI + "%");
    const { count } = await dem;
    const hanMuc = laGT ? HAN_MUC_GT : HAN_MUC_PHIEN;
    const cua: { chan?: Response; cu?: boolean } = laGT ? { cu: true } : await dungLuotAi(admin, userId, "noi", luotAi);
    if (cua.chan) return cua.chan;
    if (cua.cu && !laVip && (count ?? 0) >= hanMuc) return json(429, { ok: false, ma: "HET_LUOT", han_muc: hanMuc });
    if (cua.cu && laVip) { const tran = await tranVip(admin, userId, "giam-khao"); if (tran) return tran; }

    const cap = capCua(d.ex);
    const gk = await luotGiamKhao(cap, kieu, d.de, []);
    if (!gk) return json(502, { ok: false, ma: "AI_TRA_LOI_LOI" });
    const luot = [{ ai: "gk", chu: gk.replique }];
    const { data: ph, error } = await admin.from("giam_khao_phien")
      .insert({ user_id: userId, exercise_id: exerciseId, cap, kieu, luot }).select("id").single();
    if (error || !ph) return json(500, { ok: false, ma: "LUU_LOI", chi_tiet: error?.message });
    return json(200, { ok: true, phienId: ph.id, kieu, cap, so_luot: soLuot(kieu, cap, d.de.soLuot), replique: gk.replique, audio: gk.audio, fin: false });
  }

  // Hai việc sau cần một phiên của CHÍNH người gọi.
  const phienId = String(than?.phienId ?? "");
  const { data: ph } = await admin.from("giam_khao_phien").select("*").eq("id", phienId).eq("user_id", userId).maybeSingle();
  if (!ph) return json(404, { ok: false, ma: "KHONG_THAY_PHIEN" });
  const thi = tachPhienThi(ph.exercise_id);

  // ── ket ── (phòng thi) hết giờ, hoặc thí sinh bấm sang phần sau: khép phiên bằng câu soạn sẵn.
  if (viec === "ket") {
    if (!thi) return json(400, { ok: false, ma: "VIEC_KHONG_HOP_LE" });
    if (ph.trang_thai !== "dang") return json(200, { ok: true, replique: "", audio: "", fin: true });
    const replique = cauKet(ph.cap, thi.so);
    const [, audio] = await Promise.all([
      admin.from("giam_khao_phien").update({ luot: [...ph.luot, { ai: "gk", chu: replique }], trang_thai: "xong", cap_nhat: new Date().toISOString() }).eq("id", ph.id),
      than?.im === true ? Promise.resolve("") : doc(ph.cap, ph.kieu, replique, 4000),
    ]);
    return json(200, { ok: true, replique, audio, fin: true });
  }

  // ── luot ──
  if (viec === "luot") {
    if (ph.trang_thai !== "dang") return json(409, { ok: false, ma: "PHIEN_DA_KET_THUC" });
    const luot: any[] = Array.isArray(ph.luot) ? ph.luot : [];
    const soHs = luotTinh(luot);
    const dapLai = !!thi && than?.tiep === true && luot[luot.length - 1]?.ai === "hs";
    const d: any = thi ? await docDeThi(thi.attemptId, thi.so, luot[0]?.chon ?? {}) : await docDe(ph.exercise_id);
    if (!d) return json(404, { ok: false, ma: "KHONG_THAY_BAI" });
    if (thi && !d.mo) return json(409, { ok: false, ma: "PHIEN_DA_KET_THUC" });
    const toiDa = soLuot(ph.kieu, ph.cap, d.de.soLuot);
    if (soHs >= toiDa && !dapLai) return json(409, { ok: false, ma: "HET_LUOT_TRONG_PHIEN" });

    let chu = "", words: any[] | null = null, go = false;
    if (dapLai) chu = String(luot[luot.length - 1].chu ?? "");
    else if (typeof than?.audio === "string" && than.audio) {
      const duoi = String(than?.duoi ?? "webm").toLowerCase();
      if (!DUOI.has(duoi)) return json(400, { ok: false, ma: "DINH_DANG_KHONG_HO_TRO" });
      let bin: Uint8Array;
      try { bin = Uint8Array.from(atob(than.audio), (c) => c.charCodeAt(0)); } catch { return json(400, { ok: false, ma: "AUDIO_HONG" }); }
      if (bin.length > TRAN_BYTE) return json(413, { ok: false, ma: "BAN_GHI_QUA_LON" });
      const modelStt = Deno.env.get("PO_STT_MODEL") || "whisper-1";
      const fd = new FormData();
      fd.append("file", new File([bin], `luot.${duoi}`), `luot.${duoi}`);
      fd.append("model", modelStt);
      fd.append("language", "fr");
      if (modelStt === "whisper-1") {
        fd.append("response_format", "verbose_json");
        fd.append("timestamp_granularities[]", "word");
        fd.append("prompt", GOI_Y_CHEP_TU_DEM);
      }
      const r = await fetch("https://api.openai.com/v1/audio/transcriptions", { method: "POST", headers: { authorization: `Bearer ${KHOA}` }, body: fd }).catch(() => null);
      if (!r?.ok) return json(502, { ok: false, ma: "AI_TRA_LOI_LOI", buoc: "chep_loi" });
      const kq: any = await r.json().catch(() => null);
      chu = String(kq?.text ?? "").trim();
      const gon = (x: string) => x.toLowerCase().replace(/[^\p{L}]/gu, "");
      if (gon(chu).includes(gon(GOI_Y_CHEP_TU_DEM))) chu = "";
      words = Array.isArray(kq?.words) ? kq.words.map((w: any) => ({ word: w.word, start: w.start, end: w.end })) : null;
    } else if (typeof than?.chu === "string" && than.chu.trim()) {
      /* Phòng thi giám sát chỉ nhận lời NÓI; Thi tiêu chuẩn cho gõ khi không có mic (26/12). */
      if (thi && !(await duocGo(d.examId))) return json(403, { ok: false, ma: "CHI_NHAN_LOI_NOI" });
      chu = than.chu.replace(/\s+/g, " ").trim().slice(0, thi ? 6000 : 1500);
      go = true;
    }
    /* Không nghe được gì: không tính là một lượt, để thí sinh nói lại. */
    if (!go && chu.length < 2) return json(422, { ok: false, ma: "KHONG_NGHE_RO" });
    if (go && chu.length < 1) return json(400, { ok: false, ma: "TRONG" });

    const nhac = dapLai ? luot[luot.length - 1].nhac === true : !!thi && xinNhacLai(chu) && luot.some((l) => l.ai === "gk" && l.chu) && luot.filter((l) => l.nhac).length < TRAN_NHAC;
    const tep = thi && !dapLai && tepLuotHopLe(than?.tep, userId, d.examId, thi.attemptId, thi.so) ? than.tep : null;
    const moi = dapLai ? luot : [...luot, { ai: "hs", chu: chu.slice(0, thi ? 12000 : 3000), ...(tep ? { tep } : {}), ...(nhac ? { nhac: true } : {}), ...(go ? { go: true } : {}), ...(words ? { words: words.slice(0, thi ? 2500 : 1500) } : {}) }];
    const het = (!nhac && luotTinh(moi) >= toiDa) || (!!thi && than?.het === true);
    const gon = moi.map(({ ai, chu, nhac, tn }: any) => ({ ai, chu, nhac, tn }));
    const ghi = (ds: any[], xong: boolean) => admin.from("giam_khao_phien").update({ luot: ds, trang_thai: xong ? "xong" : "dang", cap_nhat: new Date().toISOString() }).eq("id", ph.id);

    if (thi) {
      /* Hết giờ của phần thì khép ngay, khỏi nghĩ thêm một câu không ai kịp trả lời. */
      const kq: any = than?.het === true ? null : await nghi(ph.cap, ph.kieu, d.de, gon, HAN_NGHI);
      const ketThuc = het || (kq?.fin === true && !nhac && luotTinh(moi) >= (d.docThoai ? 5 : 4));
      /* Mô hình chậm hoặc hỏng: xin nhắc lại thì đọc lại câu trước, còn không thì câu soạn sẵn kế tiếp. */
      const thay = () => (nhac ? [...luot].reverse().find((l: any) => l.ai === "gk" && l.chu)?.chu : cauDuPhong(d.duPhong, moi).chu) ?? "";
      const replique = [kq ? kq.replique : ketThuc ? "" : thay(), ketThuc ? cauKet(ph.cap, thi.so) : ""].filter(Boolean).join(" ");
      const soNoi = luotTinh(moi);
      const tn = !!kq && !ketThuc && toiLuotTroNgai({ de: d.de, luot: gon, soHs: soNoi, conLai: toiDa - soNoi, xinLai: soLanXinLai(gon) });
      const [, audio] = await Promise.all([
        ghi([...moi, { ai: "gk", chu: replique, ...(kq ? {} : { dp: true }), ...(tn ? { tn: true } : {}) }], ketThuc),
        doc(ph.cap, ph.kieu, replique, HAN_NGHI),
      ]);
      return json(200, { ok: true, chep_loi: chu, replique, audio, fin: ketThuc, ...(nhac ? { nhac: true } : {}) });
    }

    const gk = await luotGiamKhao(ph.cap, ph.kieu, d.de, gon);
    if (!gk) {
      /* Giám khảo hỏng: vẫn giữ lời thí sinh vừa nói để không mất lượt. */
      await ghi(moi, false);
      return json(502, { ok: false, ma: "AI_TRA_LOI_LOI", chep_loi: chu });
    }
    const ketThuc = het || (gk.fin && luotTinh(moi) >= 3);
    await ghi([...moi, { ai: "gk", chu: gk.replique }], ketThuc);
    return json(200, { ok: true, chep_loi: chu, replique: gk.replique, audio: gk.audio, fin: ketThuc });
  }

  // ── cham ──
  if (viec === "cham") {
    if (thi) return json(400, { ok: false, ma: "PHIEN_THI_CHAM_CHUNG" });
    if (ph.ket_qua) return json(200, { ok: true, ket_qua: ph.ket_qua, da_co: true });
    const luot: any[] = Array.isArray(ph.luot) ? ph.luot : [];
    const loiHs = luot.filter((l) => l.ai === "hs");
    if (loiHs.length < 2) return json(400, { ok: false, ma: "PHIEN_QUA_NGAN", thong_bao: "Cần ít nhất hai lượt trả lời để chấm." });
    const d = await docDe(ph.exercise_id);
    if (!d) return json(404, { ok: false, ma: "KHONG_THAY_BAI" });

    /* Độ trôi chảy: nối các lượt nói thành một dòng thời gian liền (mỗi lượt sau bắt đầu 0,3 s sau lượt
       trước), để khoảng lặng GIỮA hai lượt không bị tính là ngập ngừng. Lượt gõ thì bỏ. */
    const tu: any[] = noiMocTu(loiHs);
    const troiChay: any = tu.length >= 20 ? doTroiChay(tu, ["TCF", "TCF_TP"].includes(ph.cap) ? "B1" : ph.cap) : { du_lieu: false };
    const dongTC = troiChay.du_lieu ? dongTroiChay(troiChay) : "";

    const { heThong, heThongDiem, nguoiDung } = loiNhacChamPhien({ cap: ph.cap, kieu: ph.kieu, de: d.de, luot: luot.map(({ ai, chu }) => ({ ai, chu })), dongTroiChay: dongTC });
    const goi = (h: string, maxTok: number) => goiMoHinh({ model, khoa: KHOA, heThong: h, nguoiDung, maxTok, effort: "low" });
    const [l1, l2]: any[] = await Promise.all([goi(heThong, 3000), heThongDiem ? goi(heThongDiem, 600) : Promise.resolve({ ok: false })]);
    if (!l1.ok) return json(502, { ok: false, ma: "AI_TRA_LOI_LOI", buoc: "cham" });
    const kq: any = l1.tho;
    const tieuChi = tieuChiPhien(ph.cap, ph.kieu).map((c: any) => c.id);
    let diem: any = null, chamDoi: any = null;
    if (tieuChi.length) {
      const cacLuot: any[] = [kq, ...(l2.ok ? [l2.tho] : [])];
      let gop: any = gopDiemPO(ph.cap, cacLuot);
      if (gop.can_luot_ba) { const l3: any = await goi(heThongDiem!, 600); if (l3.ok) { cacLuot.push(l3.tho); gop = gopDiemPO(ph.cap, cacLuot); } }
      diem = Object.fromEntries(tieuChi.filter((id) => typeof gop.diem[id] === "number").map((id) => [id, gop.diem[id]]));
      if (Object.keys(diem).length !== tieuChi.length) return json(502, { ok: false, ma: "AI_TRA_VE_SAI_KHUON" });
      chamDoi = { so_luot: gop.so_luot, lech_lon_nhat: gop.lech_lon_nhat, chua_chac: gop.chua_chac };
    }
    const chuoi = (x: unknown, n: number) => (typeof x === "string" ? x.trim().slice(0, n) : "");
    const lyDo: Record<string, string> = {};
    for (const id of tieuChi) if (typeof kq.ly_do?.[id] === "string") lyDo[id] = chuoi(kq.ly_do[id], 400);
    const vanHs = loiHs.map((l) => l.chu).join("\n");
    const ketQua = {
      ...(diem ? { diem, ly_do: lyDo, tong: tongPhien(ph.cap, ph.kieu, diem), cham_doi: chamDoi } : { muc: /^(A1|A2|B1|B2|C1|C2)$/.test(kq.muc) ? kq.muc : null }),
      tong_quat: chuoi(kq.tong_quat, 1200),
      loi: locLoi(kq.loi, vanHs).loi.filter((l: any) => l.loai !== "orthographe" && l.loai !== "ponctuation").slice(0, 8),
      cau_hay: (Array.isArray(kq.cau_hay) ? kq.cau_hay : []).map((x: any) => ({ cau: chuoi(x?.cau, 300), khi_nao: chuoi(x?.khi_nao, 200) })).filter((x: any) => x.cau).slice(0, 3),
      co_go: loiHs.some((l) => l.go),
      ...(troiChay.du_lieu ? { troi_chay: troiChay } : {}),
      model,
    };
    await admin.from("giam_khao_phien").update({ ket_qua: ketQua, trang_thai: "xong", cap_nhat: new Date().toISOString() }).eq("id", ph.id);
    return json(200, { ok: true, ket_qua: ketQua });
  }

  return json(400, { ok: false, ma: "VIEC_KHONG_HOP_LE" });
}));
