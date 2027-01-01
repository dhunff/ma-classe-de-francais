import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ExternalLink, Pencil } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { NUT_LO_PHU } from "../../shared/chayLo.jsx";
import { TAT_CA, timCau, laySua, napSuaNguPhap } from "../../content/nguPhap/index.js";
import SuaCauNguPhap from "./SuaCauNguPhap.jsx";
import BaoLoiBaiLuyen from "./BaoLoiBaiLuyen.jsx";
import DsBaoLoi from "./DsBaoLoi.jsx";

/* « Báo lỗi ngữ pháp » (16/10, migration 149): học sinh bấm « Báo lỗi câu này » ở
 * phần luyện tập của Học ngữ pháp; giáo viên xem, sửa nội dung trong mã nguồn
 * (src/content/nguPhap), rồi đánh dấu đã xử lý. Không có nút xoá: báo cáo là dấu
 * vết, đánh dấu xong là đủ. */
/* 09/12: màn có hai tab. « Ngữ pháp » là phần cũ dưới đây; « Bài luyện » là báo lỗi / góp ý
 * từ màn làm bài Đọc (BaoLoiBaiLuyen, migration 274). Tab nằm ở ?tab=bai để link thẳng được.
 * Prop `thu` = { nguPhap: [báo cáo], bai: dữ liệu của BaoLoiBaiLuyen } cho /preview.html. */
export default function BaoLoiNguPhap({ thu = null }) {
  const [tim, setTim] = useSearchParams();
  const tab = tim.get("tab") === "bai" ? "bai" : "ngu_phap";
  return (
    <div className="mx-auto max-w-5xl pb-16">
      <DaiDauTrang kieu="gv_duyet" cam="xin-loi" gon tieuDe={tr("Báo lỗi & góp ý", "Signalements", "Reports")} />
      <div role="tablist" className="inline-flex gap-1 rounded-full bg-surface2 p-1">
        {[["ngu_phap", tr("Học ngữ pháp", "Grammaire", "Grammar")], ["bai", tr("Bài luyện", "Exercices", "Exercises")]].map(([k, nhan]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTim(k === "bai" ? { tab: "bai" } : {}, { replace: true })}
            className={`h-9 cursor-pointer rounded-full border-0 px-4 font-sans text-sm font-bold ${tab === k ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft hover:text-ink"}`}>{nhan}</button>
        ))}
      </div>
      <div className="mt-4">{tab === "bai" ? <BaoLoiBaiLuyen thu={thu?.bai ?? null} /> : <BaoLoiNguPhapDs thu={thu?.nguPhap ?? null} />}</div>
    </div>
  );
}

const dapAnCua = (c) => (c.loai === "qcm" ? c.pa[c.dap] : c.loai === "vf" ? (c.dung ? "Vrai" : "Faux") : c.dap[0]);

function BaoLoiNguPhapDs({ thu }) {
  const [ds, setDs] = useState(thu);
  const [loi, setLoi] = useState("");
  const [, setPbSua] = useState(0);              // lớp đè giáo viên sửa (166): nạp xong thì vẽ lại
  const [daNapSua, setDaNapSua] = useState(!!thu);
  const [dangSua, setDangSua] = useState(null);  // báo cáo đang mở khung sửa
  /* Báo cáo có thể mang đề ĐÃ SỬA: chưa nạp lớp đè thì timCau không thấy câu đó, và nó trông như đã xoá. Bản số 0
     nghĩa là chưa nạp được lần nào. */
  const nhanBan = (v) => { setPbSua(v); if (v > 0) setDaNapSua(true); };
  useEffect(() => { if (!thu) napSuaNguPhap(supabase).then(nhanBan); }, [thu]);
  const veVe = (r) => supabase.from("ngu_phap_sua").delete().eq("ma_bai", r.ma_bai).eq("cau_goc", r.cau)
    .then(() => napSuaNguPhap(supabase, { lamMoi: true })).then(nhanBan);
  const tenBai = useMemo(() => Object.fromEntries(TAT_CA.map((b) => [b.ma, `${b.cap} · ${b.tenDay}`])), []);

  useEffect(() => {
    if (thu) return;
    supabase.from("ngu_phap_bao_loi").select("id, ma_bai, cau, ghi_chu, tao_luc, da_xu_ly").order("tao_luc", { ascending: false }).limit(300)
      .then(({ data, error }) => { setLoi(error?.message ?? ""); setDs(data ?? []); });
  }, [thu]);

  const ghi = async (r, xong) => {
    if (thu) await new Promise((ok) => setTimeout(ok, 400));
    else {
      const { data, error } = await supabase.rpc("xu_ly_bao_loi_ngu_phap", { p_id: r.id, p_xong: xong });
      if (error || !data?.ok) throw new Error(error?.message ?? tr("Không cập nhật được.", "Mise à jour impossible.", "Could not update."));
    }
    setDs((x) => x.map((y) => (y.id === r.id ? { ...y, da_xu_ly: xong } : y)));
  };

  const daMat = (r) => daNapSua && !timCau(r.ma_bai, r.cau) && !laySua(r.ma_bai, r.cau)?.an;
  const chuTim = (r) => `${tenBai[r.ma_bai] ?? r.ma_bai} ${r.cau} ${r.ghi_chu ?? ""}`;
  const the = (r) => {
    const cau = timCau(r.ma_bai, r.cau);
    return {
      dau: (
        <>
          <span className="font-bold text-ink">{tenBai[r.ma_bai] ?? r.ma_bai}</span>
          <Link to={`/admin/ngu-phap/${r.ma_bai}`} className="inline-flex items-center gap-1 font-bold text-primary no-underline"><ExternalLink size={12} /> {tr("Mở bài", "Ouvrir", "Open")}</Link>
        </>
      ),
      cau: (
        <>
          <p lang="fr" className="m-0 mt-1 break-words text-sm font-extrabold leading-snug text-ink">{r.cau}</p>
          {cau ? (
            <p className="m-0 mt-1 text-xs text-soft">{tr("Đáp án hiện tại", "Réponse actuelle", "Current answer")}: <strong lang="fr" className="rounded-md bg-ok-soft px-2 py-0.5 text-ok">{dapAnCua(cau)}</strong></p>
          ) : laySua(r.ma_bai, r.cau)?.an ? (
            <p className="m-0 mt-1 text-xs font-bold text-soft">{tr("Câu này đang bị ẩn.", "Question masquée.", "Question hidden.")} <button type="button" onClick={() => veVe(r)} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-xs font-bold text-primary underline">{tr("Hiện lại", "Réafficher", "Show again")}</button></p>
          ) : daNapSua && (
            <p className="m-0 mt-1 text-xs font-bold text-ok">{tr("Câu này không còn trong nội dung (đã sửa hoặc xoá).", "Cette question n'existe plus (corrigée ou supprimée).", "This question no longer exists (fixed or removed).")}</p>
          )}
        </>
      ),
      nut: cau && <button type="button" onClick={() => setDangSua(r.id)} className={NUT_LO_PHU}><Pencil size={13} /> {tr("Sửa câu", "Modifier", "Edit")}</button>,
      duoi: dangSua === r.id && <SuaCauNguPhap ma={r.ma_bai} goc={r.cau} onDong={() => setDangSua(null)} onXong={() => { setDangSua(null); setPbSua((x) => x + 1); }} />,
    };
  };

  return <DsBaoLoi ds={ds} loi={loi} ghi={ghi} daMat={daMat} chuTim={chuTim} the={the}
    moTa={tr("Câu luyện trong « Học ngữ pháp » bị học sinh báo sai. Bấm « Sửa câu » để sửa ngay, rồi đánh dấu đã xử lý.", "Exercices signalés dans « Grammaire ». Cliquez sur « Modifier », puis marquez comme traité.", "Exercises reported in Grammar. Click Edit to fix, then mark as handled.")} />;
}
