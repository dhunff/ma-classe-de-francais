import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, RotateCcw, ExternalLink, Flag, Lightbulb, Inbox } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import { THE_NEN, OMau, MAU_O, VachCho, TheTrong, DaiLoc, LoiKem } from "../../shared/TheNoiDung.jsx";
import { GIAO_TRINH_A1 } from "../../content/giaoTrinh/a1/index.js";
import { GIAO_TRINH_A2 } from "../../content/giaoTrinh/a2/index.js";
import { GIAO_TRINH_B1 } from "../../content/giaoTrinh/b1/index.js";

/* « Báo lỗi / Góp ý » bài luyện (09/12, migration 274): học sinh gửi từ màn làm bài Đọc
 * (ManDoc), giáo viên đọc ở tab thứ hai của /admin/bao-loi-ngu-phap rồi đánh dấu đã
 * xử lý qua RPC xu_ly_bao_loi_bai. Không có nút xoá, như báo lỗi ngữ pháp (149).
 * bao_loi_bai.exercise_id KHÔNG có khoá ngoại tới exercises, nên PostgREST không nhúng
 * được: tên bài và đề câu đọc bằng hai truy vấn riêng rồi ghép ở đây.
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

export default function BaoLoiBaiLuyen({ thu = null }) {
  const nav = useNavigate();
  const [ds, setDs] = useState(thu ? thu.ds : null);
  const [bai, setBai] = useState(thu ? thu.bai : {});   // exercise_id → { title, level }
  const [cau, setCau] = useState(thu ? thu.cau : {});   // question_id → { so, prompt }
  const [loi, setLoi] = useState("");
  const [loc, setLoc] = useState("mo");                 // mo | xong | tat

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
        supabase.from("questions").select("id, exercise_id, ord, prompt").in("exercise_id", ids)
          .order("exercise_id").order("ord").order("id").limit(5000),
      ]);
      if (!con) return;
      if (rb.error || rc.error) setLoi((rb.error ?? rc.error).message);
      setBai(Object.fromEntries((rb.data ?? []).map((b) => [b.id, b])));
      const dem = {}, mc = {};
      for (const q of rc.data ?? []) {
        dem[q.exercise_id] = (dem[q.exercise_id] ?? 0) + 1;
        mc[q.id] = { so: dem[q.exercise_id], prompt: q.prompt };
      }
      setCau(mc);
    })();
    return () => { con = false; };
  }, [thu]);

  const danhDau = async (id, xong) => {
    if (!thu) {
      const { data, error } = await supabase.rpc("xu_ly_bao_loi_bai", { p_id: id, p_xong: xong });
      if (error || !data?.ok) { setLoi(error?.message ?? tr("Không cập nhật được.", "Mise à jour impossible.", "Could not update.")); return; }
    }
    setLoi("");
    setDs((x) => x.map((r) => (r.id === id ? { ...r, da_xu_ly: xong } : r)));
  };

  const hien = (ds ?? []).filter((r) => (loc === "tat" ? true : loc === "xong" ? r.da_xu_ly : !r.da_xu_ly));

  return (
    <div>
      <p className="m-0 text-sm text-soft">{tr("Học sinh báo lỗi hoặc góp ý từ màn làm bài Đọc. Mở bài để sửa, rồi đánh dấu đã xử lý.", "Signalements et suggestions envoyés depuis l'écran de lecture. Ouvrez l'exercice pour corriger, puis marquez comme traité.", "Reports and suggestions sent from the reading screen. Open the exercise to fix it, then mark as handled.")}</p>

      <div className="mt-4 flex">
        <DaiLoc chon={loc} onChon={setLoc} muc={[["mo", tr("Chưa xử lý", "À traiter", "Open")], ["xong", tr("Đã xử lý", "Traités", "Handled")], ["tat", tr("Tất cả", "Tous", "All")]]} />
      </div>

      {loi && <p className="m-0 mt-4 rounded-xl bg-danger-soft p-3 text-sm text-danger">{loi}</p>}
      {ds === null ? <p className="m-0 mt-6 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>
        : hien.length === 0 ? <TheTrong Icon={Inbox} tieuDe={tr("Không có báo cáo nào ở mục này.", "Aucun signalement ici.", "No reports here.")} />
        : (
          <ul className="m-0 mt-5 grid list-none gap-3 p-0">
            {hien.map((r) => {
              const gt = tenBaiGiaoTrinh(r.exercise_id);
              const b = gt ? { level: tr("Giáo trình A1", "Parcours A1", "A1 course"), title: gt } : bai[r.exercise_id];
              const c = r.question_id ? cau[r.question_id] : null;
              const de = c ? chuThuan(c.prompt) : "";
              return (
                <li key={r.id} className={`${THE_NEN} p-5`}>
                  {!r.da_xu_ly && <VachCho />}
                  <div className="flex items-start gap-3.5">
                    <OMau mau={r.da_xu_ly ? MAU_O.xam : r.loai === "gop_y" ? MAU_O.xanh : MAU_O.cam} Icon={r.da_xu_ly ? Check : r.loai === "gop_y" ? Lightbulb : Flag} className="h-11 w-11" />
                    <div className="min-w-0 flex-1">
                  <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-soft">
                    <span className="rounded-full bg-primary-soft px-2 py-0.5 font-bold text-primary">{tenLoai(r.loai)}</span>
                    <span>{b?.level ? `${b.level} · ` : ""}{new Date(r.tao_luc).toLocaleString()}</span>
                  </p>
                  <h3 lang="fr" className="m-0 mt-1.5 break-words text-base font-extrabold leading-snug text-ink">{b ? b.title : r.exercise_id}</h3>
                  {!r.question_id ? (
                    <p className="m-0 mt-2 text-xs font-bold text-soft">{tr("Về cả bài", "Concerne tout l'exercice", "About the whole exercise")}</p>
                  ) : c ? (
                    <div className="mt-2 text-sm text-ink">
                      <p className="m-0 font-bold">{tr(`Câu ${c.so}`, `Question ${c.so}`, `Question ${c.so}`)}</p>
                      {de && <p lang="fr" className="m-0 mt-0.5 line-clamp-3">{de}</p>}
                    </div>
                  ) : (
                    <p className="m-0 mt-2 text-xs font-bold text-soft">{tr("Câu này không còn trong bài (đã sửa hoặc xoá).", "Cette question n'existe plus (corrigée ou supprimée).", "This question no longer exists (fixed or removed).")}</p>
                  )}
                  {r.ghi_chu && <LoiKem className="mt-3">{r.ghi_chu}</LoiKem>}
                  <div className="mt-4 flex flex-wrap gap-2 border-0 border-t border-solid border-line pt-3">
                    {!gt && <button type="button" onClick={() => nav("/admin/exercices", { state: { moBai: r.exercise_id } })}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-primary px-3 py-1.5 font-sans text-xs font-bold text-on-primary"><ExternalLink size={13} /> {tr("Mở bài", "Ouvrir", "Open")}</button>}
                    {r.da_xu_ly ? (
                      <button type="button" onClick={() => danhDau(r.id, false)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-3 py-1.5 font-sans text-xs font-bold text-ink"><RotateCcw size={13} /> {tr("Mở lại", "Rouvrir", "Reopen")}</button>
                    ) : (
                      <button type="button" onClick={() => danhDau(r.id, true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-ok px-3 py-1.5 font-sans text-xs font-bold text-white"><Check size={13} /> {tr("Đã xử lý", "Traité", "Handled")}</button>
                    )}
                  </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
    </div>
  );
}
