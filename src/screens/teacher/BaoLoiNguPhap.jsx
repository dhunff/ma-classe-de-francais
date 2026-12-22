import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, RotateCcw, ExternalLink, Pencil, Flag, Inbox } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { THE_NEN, OMau, MAU_O, VachCho, TheTrong, DaiLoc, LoiKem } from "../../shared/TheNoiDung.jsx";
import { TAT_CA, timCau, laySua, napSuaNguPhap } from "../../content/nguPhap/index.js";
import SuaCauNguPhap from "./SuaCauNguPhap.jsx";
import BaoLoiBaiLuyen from "./BaoLoiBaiLuyen.jsx";

/* « Báo lỗi ngữ pháp » (16/10, migration 149): học sinh bấm « Báo lỗi câu này » ở
 * phần luyện tập của Học ngữ pháp; giáo viên xem, sửa nội dung trong mã nguồn
 * (src/content/nguPhap), rồi đánh dấu đã xử lý. Không có nút xoá: báo cáo là dấu
 * vết, đánh dấu xong là đủ. */
/* 09/12: màn có hai tab. « Ngữ pháp » là phần cũ dưới đây; « Bài luyện » là báo lỗi / góp ý
 * từ màn làm bài Đọc (BaoLoiBaiLuyen, migration 274). Tab nằm ở ?tab=bai để link thẳng được. */
export default function BaoLoiNguPhap() {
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
      <div className="mt-4">{tab === "bai" ? <BaoLoiBaiLuyen /> : <BaoLoiNguPhapDs />}</div>
    </div>
  );
}

function BaoLoiNguPhapDs() {
  const [ds, setDs] = useState(null);
  const [loi, setLoi] = useState("");
  const [loc, setLoc] = useState("mo");          // mo | xong | tat
  const [, setPbSua] = useState(0);              // lớp đè giáo viên sửa (166): nạp xong thì vẽ lại
  const [dangSua, setDangSua] = useState(null);  // báo cáo đang mở khung sửa
  useEffect(() => { napSuaNguPhap(supabase).then(setPbSua); }, []);
  const veVe = (r) => supabase.from("ngu_phap_sua").delete().eq("ma_bai", r.ma_bai).eq("cau_goc", r.cau)
    .then(() => napSuaNguPhap(supabase, { lamMoi: true })).then(setPbSua);
  const tenBai = useMemo(() => Object.fromEntries(TAT_CA.map((b) => [b.ma, `${b.cap} · ${b.ten}`])), []);

  const tai = async () => {
    const { data, error } = await supabase.from("ngu_phap_bao_loi").select("id, ma_bai, cau, ghi_chu, tao_luc, da_xu_ly").order("tao_luc", { ascending: false }).limit(300);
    if (error) { setLoi(error.message); setDs([]); return; }
    setLoi(""); setDs(data ?? []);
  };
  useEffect(() => { tai(); }, []);

  const danhDau = async (id, xong) => {
    const { data, error } = await supabase.rpc("xu_ly_bao_loi_ngu_phap", { p_id: id, p_xong: xong });
    if (error || !data?.ok) { setLoi(error?.message ?? tr("Không cập nhật được.", "Mise à jour impossible.", "Could not update.")); return; }
    setDs((x) => x.map((r) => (r.id === id ? { ...r, da_xu_ly: xong } : r)));
  };

  const hien = (ds ?? []).filter((r) => (loc === "tat" ? true : loc === "xong" ? r.da_xu_ly : !r.da_xu_ly));
  const soMo = (ds ?? []).filter((r) => !r.da_xu_ly).length;

  return (
    <div>
      <p className="m-0 text-sm text-soft">{tr("Câu luyện trong « Học ngữ pháp » bị học sinh báo sai. Bấm « Sửa câu » để sửa ngay, rồi đánh dấu đã xử lý.", "Exercices signalés dans « Grammaire ». Cliquez sur « Modifier », puis marquez comme traité.", "Exercises reported in Grammar. Click Edit to fix, then mark as handled.")}</p>

      <div className="mt-4 flex">
        <DaiLoc chon={loc} onChon={setLoc} muc={[["mo", tr(`Chưa xử lý (${soMo})`, `À traiter (${soMo})`, `Open (${soMo})`)], ["xong", tr("Đã xử lý", "Traités", "Handled")], ["tat", tr("Tất cả", "Tous", "All")]]} />
      </div>

      {loi && <p className="m-0 mt-4 rounded-xl bg-danger-soft p-3 text-sm text-danger">{loi}</p>}
      {ds === null ? <p className="m-0 mt-6 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>
        : hien.length === 0 ? <TheTrong Icon={Inbox} tieuDe={tr("Không có báo lỗi nào ở mục này.", "Aucun signalement ici.", "No reports here.")} />
        : (
          <ul className="m-0 mt-5 grid list-none gap-3 p-0">
            {hien.map((r) => {
              const cau = timCau(r.ma_bai, r.cau);
              return (
                <li key={r.id} className={`${THE_NEN} p-5`}>
                  {!r.da_xu_ly && <VachCho />}
                  <div className="flex items-start gap-3.5">
                    <OMau mau={r.da_xu_ly ? MAU_O.xam : MAU_O.cam} Icon={r.da_xu_ly ? Check : Flag} className="h-11 w-11" />
                    <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-soft">
                    <span className="font-bold text-ink">{tenBai[r.ma_bai] ?? r.ma_bai}</span>
                    <span>· {new Date(r.tao_luc).toLocaleString()}</span>
                    <Link to={`/professeur/ngu-phap/${r.ma_bai}`} className="inline-flex items-center gap-1 font-bold text-primary no-underline"><ExternalLink size={12} /> {tr("Mở bài", "Ouvrir", "Open")}</Link>
                  </div>
                  <p lang="fr" className="m-0 mt-1.5 break-words text-base font-extrabold leading-snug text-ink">{r.cau}</p>
                  {cau ? (
                    <p className="m-0 mt-2 text-xs text-soft">{tr("Đáp án hiện tại", "Réponse actuelle", "Current answer")}: <strong lang="fr" className="rounded-md bg-ok-soft px-2 py-0.5 text-sm text-ok">{cau.loai === "qcm" ? cau.pa[cau.dap] : cau.loai === "vf" ? (cau.dung ? "Vrai" : "Faux") : cau.dap[0]}</strong></p>
                  ) : laySua(r.ma_bai, r.cau)?.an ? (
                    <p className="m-0 mt-1 text-xs font-bold text-soft">{tr("Câu này đang bị ẩn.", "Question masquée.", "Question hidden.")} <button type="button" onClick={() => veVe(r)} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-xs font-bold text-primary underline">{tr("Hiện lại", "Réafficher", "Show again")}</button></p>
                  ) : (
                    <p className="m-0 mt-1 text-xs font-bold text-ok">{tr("Câu này không còn trong nội dung (đã sửa hoặc xoá).", "Cette question n'existe plus (corrigée ou supprimée).", "This question no longer exists (fixed or removed).")}</p>
                  )}
                  {r.ghi_chu && <LoiKem className="mt-3">{r.ghi_chu}</LoiKem>}
                  {dangSua === r.id && <SuaCauNguPhap ma={r.ma_bai} goc={r.cau} onDong={() => setDangSua(null)} onXong={() => { setDangSua(null); setPbSua((x) => x + 1); }} />}
                  <div className="mt-4 flex flex-wrap gap-2 border-0 border-t border-solid border-line pt-3">
                    {cau && <button type="button" onClick={() => setDangSua(r.id)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-primary px-3 py-1.5 font-sans text-xs font-bold text-on-primary"><Pencil size={13} /> {tr("Sửa câu", "Modifier", "Edit")}</button>}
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
