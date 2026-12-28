import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import { NUT_LO_PHU } from "../../shared/chayLo.jsx";
import DsBaoLoi from "./DsBaoLoi.jsx";
import { GIAO_TRINH_A1 } from "../../content/giaoTrinh/a1/index.js";
import { GIAO_TRINH_A2 } from "../../content/giaoTrinh/a2/index.js";
import { GIAO_TRINH_B1 } from "../../content/giaoTrinh/b1/index.js";

/* « Báo lỗi / Góp ý » bài luyện (09/12, migration 274): học sinh gửi từ màn làm bài Đọc
 * (ManDoc), giáo viên đọc ở tab thứ hai của /admin/bao-loi-ngu-phap rồi đánh dấu đã
 * xử lý qua RPC xu_ly_bao_loi_bai. Không có nút xoá, như báo lỗi ngữ pháp (149).
 * bao_loi_bai.exercise_id KHÔNG có khoá ngoại tới exercises, nên PostgREST không nhúng
 * được: tên bài và đề câu đọc bằng hai truy vấn riêng rồi ghép ở đây.
 * Câu của các bài đọc theo trang 1000 dòng (trần của PostgREST): đọc thiếu thì câu còn nguyên sẽ trông như đã xoá,
 * nên `docDu` chỉ bật khi đọc hết, và « Dọn nhanh » chỉ tính khi đó.
 * Prop `thu` = dữ liệu giả cho /preview.html: { ds, bai, cau }. */

const tenLoai = (l) => ({
  sai_de: tr("Sai đề", "Énoncé erroné", "Wrong prompt"),
  sai_dap_an: tr("Sai đáp án", "Réponse erronée", "Wrong answer"),
  chinh_ta: tr("Lỗi chính tả", "Faute de frappe", "Typo"),
  gop_y: tr("Góp ý", "Suggestion", "Suggestion"),
  khac: tr("Khác", "Autre", "Other"),
}[l] ?? l);

/* Báo lỗi trang bài giáo trình (migration 285) mang mã « gt:<mã bài> »: tên bài tìm trong nội dung giáo trình,
   không có trong bảng exercises nên không có nút « Mở bài » (giáo trình soạn trong src/content/giaoTrinh). */
function tenBaiGiaoTrinh(id) {
  if (!String(id).startsWith("gt:")) return null;
  const ma = String(id).slice(3);
  let ten = null;
  const tim = (x) => {
    if (ten || !x || typeof x !== "object") return;
    if (Array.isArray(x)) { x.forEach(tim); return; }
    if (x.ma === ma && typeof x.ten === "string") { ten = x.ten; return; }
    Object.values(x).forEach(tim);
  };
  tim(GIAO_TRINH_A1); tim(GIAO_TRINH_A2); tim(GIAO_TRINH_B1);
  return ten ?? ma;
}

// Đề câu có thể là HTML (bài Đọc): bỏ thẻ, gộp khoảng trắng.
const chuThuan = (s) => String(s ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

const TRANG = 1000;
async function docMoiCau(ids) {
  const ra = [];
  for (let k = 0; ; k += TRANG) {
    const { data, error } = await supabase.from("questions").select("id, exercise_id, ord, prompt").in("exercise_id", ids)
      .order("exercise_id").order("ord").order("id").range(k, k + TRANG - 1);
    if (error) throw error;
    ra.push(...(data ?? []));
    if ((data?.length ?? 0) < TRANG) return ra;
  }
}

export default function BaoLoiBaiLuyen({ thu = null }) {
  const nav = useNavigate();
  const [ds, setDs] = useState(thu ? thu.ds : null);
  const [bai, setBai] = useState(thu ? thu.bai : {});   // exercise_id → { title, level }
  const [cau, setCau] = useState(thu ? thu.cau : {});   // question_id → { so, prompt }
  const [docDu, setDocDu] = useState(!!thu);
  const [loi, setLoi] = useState("");

  useEffect(() => {
    if (thu) return;
    let con = true;
    (async () => {
      const { data, error } = await supabase.from("bao_loi_bai")
        .select("id, exercise_id, question_id, loai, ghi_chu, tao_luc, da_xu_ly")
        .order("tao_luc", { ascending: false }).order("id", { ascending: false }).limit(300);
      if (!con) return;
      if (error) { setLoi(error.message); setDs([]); return; }
      const rows = data ?? [];
      setLoi(""); setDs(rows);
      const ids = [...new Set(rows.map((r) => r.exercise_id))];
      if (!ids.length) return;
      // Số câu = vị trí trong bài (như ManDoc đánh « Câu 1, 2… »), nên đọc mọi câu của các bài này.
      const [rb, rc] = await Promise.all([
        supabase.from("exercises").select("id, title, level").in("id", ids),
        docMoiCau(ids).then((dong) => ({ dong }), (e) => ({ error: e })),
      ]);
      if (!con) return;
      if (rb.error || rc.error) setLoi((rb.error ?? rc.error).message);
      setBai(Object.fromEntries((rb.data ?? []).map((b) => [b.id, b])));
      const dem = {}, mc = {};
      for (const q of rc.dong ?? []) {
        dem[q.exercise_id] = (dem[q.exercise_id] ?? 0) + 1;
        mc[q.id] = { so: dem[q.exercise_id], prompt: q.prompt };
      }
      setCau(mc); setDocDu(!rc.error);
    })();
    return () => { con = false; };
  }, [thu]);

  const ghi = async (r, xong) => {
    if (thu) await new Promise((ok) => setTimeout(ok, 400));
    else {
      const { data, error } = await supabase.rpc("xu_ly_bao_loi_bai", { p_id: r.id, p_xong: xong });
      if (error || !data?.ok) throw new Error(error?.message ?? tr("Không cập nhật được.", "Mise à jour impossible.", "Could not update."));
    }
    setDs((x) => x.map((y) => (y.id === r.id ? { ...y, da_xu_ly: xong } : y)));
  };

  const laGT = (r) => String(r.exercise_id).startsWith("gt:");
  const tenGT = useMemo(() => new Map((ds ?? []).filter(laGT).map((r) => [r.exercise_id, tenBaiGiaoTrinh(r.exercise_id)])), [ds]);
  const tenCua = (r) => tenGT.get(r.exercise_id) ?? bai[r.exercise_id]?.title ?? r.exercise_id;
  // Trang giáo trình không nằm trong bảng questions, nên không bao giờ kết luận được là câu đã mất.
  const daMat = (r) => docDu && !!r.question_id && !laGT(r) && !cau[r.question_id];
  const chuTim = (r) => `${tenCua(r)} ${chuThuan(cau[r.question_id]?.prompt)} ${r.ghi_chu ?? ""}`;
  const the = (r) => {
    const gt = laGT(r), c = r.question_id ? cau[r.question_id] : null, de = c ? chuThuan(c.prompt) : "";
    const cap = gt ? tr("Giáo trình", "Parcours", "Course") : bai[r.exercise_id]?.level;
    return {
      dau: (
        <>
          <span className={`rounded-full px-2 py-0.5 font-bold ${r.loai === "gop_y" ? "bg-primary-soft text-primary" : "bg-warn-soft text-ink"}`}>{tenLoai(r.loai)}</span>
          <span className="font-bold text-ink">{cap ? `${cap} · ` : ""}<span lang="fr">{tenCua(r)}</span></span>
        </>
      ),
      cau: !r.question_id ? <p className="m-0 mt-1 text-xs font-bold text-soft">{tr("Về cả bài", "Concerne tout l'exercice", "About the whole exercise")}</p>
        : c ? <p className="m-0 mt-1 line-clamp-2 text-sm leading-snug text-ink"><strong>{tr(`Câu ${c.so}`, `Question ${c.so}`, `Question ${c.so}`)}</strong>{de && <span lang="fr">{" : "}{de}</span>}</p>
        : daMat(r) && <p className="m-0 mt-1 text-xs font-bold text-ok">{tr("Câu này không còn trong bài (đã sửa hoặc xoá).", "Cette question n'existe plus (corrigée ou supprimée).", "This question no longer exists (fixed or removed).")}</p>,
      nut: !gt && <button type="button" onClick={() => nav("/admin/exercices", { state: { moBai: r.exercise_id } })} className={NUT_LO_PHU}><ExternalLink size={13} /> {tr("Mở bài", "Ouvrir", "Open")}</button>,
    };
  };

  return <DsBaoLoi ds={ds} loi={loi} ghi={ghi} daMat={daMat} chuTim={chuTim} the={the}
    moTa={tr("Học sinh báo lỗi hoặc góp ý từ màn làm bài Đọc. Mở bài để sửa, rồi đánh dấu đã xử lý.", "Signalements et suggestions envoyés depuis l'écran de lecture. Ouvrez l'exercice pour corriger, puis marquez comme traité.", "Reports and suggestions sent from the reading screen. Open the exercise to fix it, then mark as handled.")} />;
}
