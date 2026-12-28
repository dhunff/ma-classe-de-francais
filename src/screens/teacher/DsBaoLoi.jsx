import React, { useState } from "react";
import { Check, Eraser, Inbox, RotateCcw } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { DaiLoc, LoiKem, TheTrong } from "../../shared/TheNoiDung.jsx";
import { O_TimNhanh, ThanhChonLo, THE_QT_GON } from "../../shared/TheQuanTri.jsx";
import { DaiKetQua, NUT_LO, NUT_LO_PHU, OChon, useChayLo, useChonLo } from "../../shared/chayLo.jsx";
import { chuanTim } from "../../shared/timKiemLuat.js";

/* Danh sách báo lỗi dùng chung cho hai tab của /admin/bao-loi-ngu-phap (28/12): lọc, tìm, chọn nhiều, đánh dấu lô.
 *   ghi(r, xong)   ghi MỘT báo cáo lên máy chủ rồi cập nhật `ds` ở cha; ném lỗi khi máy chủ không xác nhận
 *   daMat(r)       true CHỈ khi biết chắc câu gốc không còn. Chưa đọc xong hay đọc hỏng phải là false, nếu không
 *                  « Dọn nhanh » sẽ đóng nhầm báo lỗi đang cần sửa
 *   chuTim(r)      chữ để tìm;  the(r) = { dau, cau, nut, duoi } */
const maBC = (r) => r.id;

export default function DsBaoLoi({ ds, loi, moTa, ghi, daMat, chuTim, the }) {
  const [loc, setLoc] = useState("mo");          // mo | xong | tat
  const [tim, setTim] = useState("");
  const [loiGhi, setLoiGhi] = useState("");
  const [kq, setKq] = useState(null);
  const lo = useChayLo();

  const soMo = (ds ?? []).filter((r) => !r.da_xu_ly).length;
  const q = chuanTim(tim.trim());
  const hien = (ds ?? []).filter((r) => (loc === "tat" ? true : loc === "xong" ? r.da_xu_ly : !r.da_xu_ly) && (!q || chuanTim(chuTim(r)).includes(q)));
  const choXuLy = loc === "mo" ? hien : [];
  const lc = useChonLo(choXuLy, maBC);
  const mat = choXuLy.filter(daMat);
  const ten = (r) => chuTim(r).slice(0, 80);

  const mot = async (r, xong) => {
    setLoiGhi("");
    try { await ghi(r, xong); } catch (e) { setLoiGhi(e.message); }
  };
  const nhieu = async (muc, hoi) => {
    if (!muc.length || lo.dangChay || !window.confirm(hoi)) return;
    setKq(null); setLoiGhi("");
    const r = await lo.chay(muc, (x) => ghi(x, true), tr("Đang đánh dấu", "Traitement", "Marking"));
    if (!r) return;
    lc.boChon();
    setKq({ ...r, chu: tr(`Đã đánh dấu xử lý ${r.xong} báo cáo.`, `${r.xong} signalements marqués comme traités.`, `${r.xong} reports marked as handled.`) });
  };

  return (
    <div className="font-sans">
      <p className="m-0 text-xs leading-relaxed text-soft">{moTa}</p>
      <div className="mb-3 mt-3 flex flex-wrap items-center gap-2">
        <DaiLoc chon={loc} onChon={setLoc} muc={[["mo", ds ? tr(`Chưa xử lý (${soMo})`, `À traiter (${soMo})`, `Open (${soMo})`) : tr("Chưa xử lý", "À traiter", "Open")], ["xong", tr("Đã xử lý", "Traités", "Handled")], ["tat", tr("Tất cả", "Tous", "All")]]} />
        <O_TimNhanh value={tim} onChange={setTim} placeholder={tr("Tìm tên bài, câu, ghi chú", "Rechercher exercice, question, note", "Search exercise, question, note")} className="min-w-[200px] flex-1" />
      </div>
      <DaiKetQua kq={kq} ten={ten} onDong={() => setKq(null)} />
      {(loi || loiGhi) && <p role="alert" className="m-0 mb-3 rounded-xl bg-danger-soft p-3 text-sm text-danger">{loi || loiGhi}</p>}
      {(choXuLy.length > 0 || lo.dangChay) && (
        <ThanhChonLo soChon={lc.soChon} tongHien={choXuLy.length} onChonHet={lc.chonHet} onBoChon={lc.boChon} dangChay={lo.dangChay} tienDo={lo.tienDo} onDung={lo.dung}>
          {mat.length > 0 && (
            <button type="button" disabled={lo.dangChay} className={NUT_LO_PHU}
              onClick={() => nhieu(mat, tr(`Đánh dấu đã xử lý ${mat.length} báo cáo mà câu gốc đã sửa hoặc xoá?`, `Marquer comme traités ${mat.length} signalements dont la question n'existe plus ?`, `Mark ${mat.length} reports whose question no longer exists as handled?`))}>
              <Eraser size={13} /> {tr(`Dọn nhanh câu đã xoá/sửa (${mat.length})`, `Nettoyer les questions disparues (${mat.length})`, `Clear removed questions (${mat.length})`)}
            </button>
          )}
          <button type="button" disabled={lo.dangChay || !lc.soChon} className={NUT_LO}
            onClick={() => nhieu(lc.daChon, tr(`Đánh dấu đã xử lý ${lc.soChon} báo cáo đang chọn?`, `Marquer ${lc.soChon} signalements comme traités ?`, `Mark ${lc.soChon} selected reports as handled?`))}>
            <Check size={13} /> {tr(`Đánh dấu đã xử lý (${lc.soChon})`, `Marquer comme traité (${lc.soChon})`, `Mark as handled (${lc.soChon})`)}
          </button>
        </ThanhChonLo>
      )}
      {ds === null ? <p className="m-0 mt-6 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>
        : hien.length === 0 ? <TheTrong Icon={Inbox} tieuDe={q ? tr("Không có báo cáo nào khớp.", "Aucun signalement ne correspond.", "No matching reports.") : tr("Không có báo cáo nào ở mục này.", "Aucun signalement ici.", "No reports here.")} />
        : (
          <ul className="m-0 grid list-none gap-2.5 p-0">
            {hien.map((r) => {
              const x = the(r);
              return (
                <li key={r.id} className={`${THE_QT_GON} p-3.5`}>
                  <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
                    {loc === "mo" && <span className="flex pt-0.5"><OChon checked={lc.co(r)} onChange={() => lc.doi(r)} disabled={lo.dangChay} nhan={ten(r)} /></span>}
                    <div className="min-w-[200px] flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-soft">{x.dau}<span>{new Date(r.tao_luc).toLocaleString()}</span></div>
                      {x.cau}
                      {r.ghi_chu && <LoiKem className="mt-1.5 !text-xs">{r.ghi_chu}</LoiKem>}
                    </div>
                    <div className="ml-auto flex shrink-0 gap-2 sm:flex-col sm:items-stretch [&>button]:justify-center">
                      {x.nut}
                      {r.da_xu_ly
                        ? <button type="button" onClick={() => mot(r, false)} disabled={lo.dangChay} className={NUT_LO_PHU}><RotateCcw size={13} /> {tr("Mở lại", "Rouvrir", "Reopen")}</button>
                        : <button type="button" onClick={() => mot(r, true)} disabled={lo.dangChay} className={NUT_LO}><Check size={13} /> {tr("Đã xử lý", "Traité", "Handled")}</button>}
                    </div>
                  </div>
                  {x.duoi}
                </li>
              );
            })}
          </ul>
        )}
    </div>
  );
}
