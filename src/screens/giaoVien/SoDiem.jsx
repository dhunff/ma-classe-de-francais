import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Download, MessageSquareText, NotebookPen, ShieldCheck, X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang, { NUT_DAI_CHINH } from "../../shared/DaiDauTrang.jsx";
import { DaiLoc, TheTrong } from "../../shared/TheNoiDung.jsx";
import { goiLop, ngayGio } from "../../shared/kenhLop.js";
import { AnhHs, Bao, Cho, chuDiem, docLop, Hong, maTT, O_NHAP, so, THE, TT, useDoc } from "./chung.jsx";
import ChamBai from "./ChamBai.jsx";

/* Sổ điểm (27/12, gv_so_diem của migration 333): hàng là học viên, cột là bài giao. Địa chỉ giữ lớp, bài, học viên đang mở
 * nên trang tổng quan trỏ thẳng được: ?lop= ?bai= ?hs= ?loc=cho. */
const diemO = (o) => (o.nhan_xet?.teacher_override_score != null ? `${so(o.nhan_xet.teacher_override_score)}/${so(o.nhan_xet.teacher_override_max)}`
  : o.phan?.length === 1 ? `${so(o.phan[0].diem)}/${so(o.phan[0].tong)}` : o.phan?.length ? o.phan.map((p) => `${p.code} ${so(p.diem)}/${so(p.tong)}`).join(", ") : chuDiem(o.tt));
const choXem = (o, b) => b.viet_noi && !!o.tt?.luc && !o.nhan_xet;
const HOP = { "": () => true, nop: (m) => m === "nop" || m === "muon", chua: (m) => m === "chua" || m === "dang", tre: (m) => m === "tre" || m === "muon", cho: (m, o, b) => choXem(o, b) };

export default function SoDiem() {
  const [ts, datTs] = useSearchParams();
  const doi = useCallback((x) => datTs((p) => { const q = new URLSearchParams(p); for (const [k, v] of Object.entries(x)) if (v) q.set(k, v); else q.delete(k); return q; }, { replace: true }), [datTs]);
  const [lops, taiLop] = useDoc(docLop);
  const [d, setD] = useState(null);
  const [bao, setBao] = useState(null);
  const lopTs = ts.get("lop"), baiTs = ts.get("bai"), hsTs = ts.get("hs"), loc = HOP[ts.get("loc") ?? ""] ? ts.get("loc") ?? "" : "";
  const lop = lops?.ok ? lops.ds.find((l) => l.id === lopTs) : null;

  /* Chưa biết lớp: có ?bai= thì tìm lớp của bài đó, không thì lấy lớp đầu. */
  useEffect(() => {
    if (!lops?.ok || !lops.ds.length || lop) return undefined;
    let con = true;
    (async () => {
      const r = baiTs ? await goiLop("gv_ds_bai_giao") : null;
      const l = r?.ok && r.ds.find((b) => b.id === baiTs)?.lop[0]?.id;
      if (con) doi({ lop: l || lops.ds[0].id });
    })();
    return () => { con = false; };
  }, [lops, lop, baiTs]); // eslint-disable-line react-hooks/exhaustive-deps

  const luot = useRef(0);
  const tai = useCallback(async () => { if (!lop?.id) return; const n = ++luot.current; const r = await goiLop("gv_so_diem", { p_lop: lop.id }); if (n === luot.current) setD({ ...r, lop: lop.id }); }, [lop?.id]);
  useEffect(() => { setD(null); tai(); }, [tai]);

  const o = d?.ok ? Object.fromEntries(d.o.map((x) => [`${x.bai}|${x.hs}`, x])) : {};
  const baiChon = d?.ok ? d.bai.find((b) => b.id === baiTs) : null;
  const bais = d?.ok ? (baiChon ? [baiChon] : d.bai) : [];
  const khop = (b, h) => { const x = o[`${b.id}|${h.id}`]; return x && HOP[loc](maTT(x.tt, b.due_at), x, b); };
  const hss = d?.ok ? d.hs.filter((h) => !loc || bais.some((b) => khop(b, h))) : [];
  const cots = loc && !baiChon ? bais.filter((b) => hss.some((h) => khop(b, h))) : bais;

  const xuat = () => {
    if (!d?.ok || !d.hs.length || !d.bai.length) { setBao({ loi: tr("Lớp này chưa có điểm để xuất.", "Rien à exporter.", "Nothing to export yet.") }); return; }
    setBao(null);
    const dong = [[tr("Học viên", "Élève", "Student"), "@username", ...cots.flatMap((b) => [b.title, `${b.title} (${tr("điểm", "note", "score")})`])],
      ...hss.map((h) => [h.ten, h.username ?? "", ...cots.flatMap((b) => { const x = o[`${b.id}|${h.id}`]; return x ? [TT(maTT(x.tt, b.due_at))[0], diemO(x) ?? ""] : ["", ""]; })])];
    /* « 12/20 » bị Excel đổi thành ngày tháng, còn ô mở đầu bằng = + - @ bị coi là công thức: cả hai đều bọc thành chữ. */
    const oCsv = (v) => { const s = String(v ?? ""); const t = /^\d+([,.]\d+)?\/\d/.test(s) ? `="${s}"` : /^[=+\-@\t\r]/.test(s) ? `'${s}` : s; return `"${t.replace(/"/g, '""')}"`; };
    const url = URL.createObjectURL(new Blob(["\ufeff" + dong.map((r) => r.map(oCsv).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `so-diem-${(lop.name || "lop").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").replace(/[^A-Za-z0-9]+/g, "-").toLowerCase()}.csv`;
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  return (
    <div className="mx-auto max-w-7xl pb-28">
      <DaiDauTrang kieu="gv_cong" cam="phap" gon tieuDe={tr("Sổ điểm & Chấm bài", "Notes et corrections", "Gradebook and marking")}
        moTa={tr("Bấm vào một ô để đọc bài viết, nghe bài nói và ghi lời phê.", "Cliquez sur une case pour lire, écouter et commenter.", "Click a cell to read, listen and comment.")}>
        <button type="button" onClick={xuat} className={NUT_DAI_CHINH}><Download size={16} /> {tr("Xuất CSV / Excel điểm lớp", "Exporter en CSV / Excel", "Export CSV / Excel")}</button>
      </DaiDauTrang>
      <Bao bao={bao} />
      {!lops ? <Cho /> : !lops.ok ? <Hong d={lops} onLai={taiLop} /> : lops.ds.length === 0 ? (
        <TheTrong Icon={NotebookPen} tieuDe={tr("Bạn chưa có lớp nào.", "Aucune classe.", "No classes yet.")}><Link to="/professeur/classes?moi=1" className="font-bold text-primary">{tr("Tạo lớp học mới", "Créer une classe", "Create a class")}</Link></TheTrong>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <select value={lop?.id ?? ""} onChange={(e) => doi({ lop: e.target.value, bai: null, hs: null })} aria-label={tr("Lớp", "Classe", "Class")} className={`${O_NHAP} !w-auto max-w-full !bg-surface font-bold`}>{!lop && <option value="" />}{lops.ds.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select>
            <DaiLoc chon={loc} onChon={(v) => doi({ loc: v })} muc={[["", tr("Mọi bài", "Tout", "All")], ["nop", tr("Đã nộp", "Rendus", "Submitted")], ["chua", tr("Chưa nộp", "Non rendus", "Not submitted")], ["tre", tr("Trễ hạn", "En retard", "Late")], ["cho", tr("Chờ nhận xét", "À commenter", "Needs feedback")]]} />
            {baiChon && <button type="button" onClick={() => doi({ bai: null })} className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full border-0 bg-primary-soft px-4 py-2 font-sans text-sm font-bold text-primary"><span className="truncate">{baiChon.title}</span><X size={14} className="shrink-0" aria-label={tr("Xem mọi bài", "Tous les devoirs", "Show all")} /></button>}
          </div>
          {!d ? <Cho /> : !d.ok ? <Hong d={d} onLai={tai} /> : d.bai.length === 0 || d.hs.length === 0 ? (
            <div className="mt-5"><TheTrong Icon={NotebookPen} tieuDe={d.hs.length === 0 ? tr("Lớp chưa có học viên nào.", "Aucun élève dans la classe.", "No students in this class yet.") : tr("Lớp này chưa được giao bài nào.", "Aucun devoir pour cette classe.", "No assignments for this class yet.")}>{d.hs.length > 0 && <Link to={`/professeur/devoirs?moi=1&lop=${lop.id}`} className="font-bold text-primary">{tr("Giao bài tập mới", "Nouveau devoir", "New assignment")}</Link>}</TheTrong></div>
          ) : hss.length === 0 ? <p className={`${THE} m-0 mt-5 p-6 text-center text-sm text-soft`}>{loc === "cho" ? tr("Không còn bài nào chờ nhận xét ở lớp này.", "Rien à commenter dans cette classe.", "Nothing waiting for feedback in this class.") : tr("Không có học viên nào ở trạng thái này.", "Aucun élève dans cet état.", "No students match this filter.")}</p> : (
            <div className={`${THE} mt-5 overflow-x-auto`} tabIndex={0} role="region" aria-label={tr("Bảng điểm", "Tableau des notes", "Gradebook table")}>
              <table className="w-full border-separate border-spacing-0 text-left text-sm">
                <thead><tr>
                  <th scope="col" className="sticky left-0 z-10 min-w-[150px] rounded-tl-3xl border-0 border-b border-solid border-line bg-surface p-4 text-sm font-extrabold text-ink sm:min-w-[210px]">{tr("Học viên", "Élève", "Student")}</th>
                  {cots.map((b) => (
                    <th key={b.id} scope="col" className="min-w-[150px] max-w-[220px] border-0 border-b border-solid border-line p-3 align-bottom font-normal">
                      <button type="button" onClick={() => doi({ bai: baiChon ? null : b.id })} className="line-clamp-2 w-full cursor-pointer border-0 bg-transparent p-0 text-left font-sans text-sm font-extrabold leading-snug text-ink hover:text-primary" title={b.title}>{b.title}</button>
                      <span className="mt-1 block text-xs text-soft">{b.is_active ? ngayGio(b.due_at) : tr("Đã thu hồi", "Annulé", "Withdrawn")}</span>
                    </th>))}
                </tr></thead>
                <tbody>{hss.map((h) => (
                  <tr key={h.id}>
                    <th scope="row" className="sticky left-0 z-10 border-0 border-b border-solid border-line bg-surface px-4 py-2.5 font-normal"><span className="flex items-center gap-2.5"><span className="max-sm:hidden"><AnhHs h={h} size={34} /></span><span className="min-w-0 max-w-[160px] truncate text-sm font-extrabold text-ink" title={h.ten}>{h.ten}</span></span></th>
                    {cots.map((b) => <OBang key={b.id} b={b} o={o[`${b.id}|${h.id}`]} mo={!loc || khop(b, h)} onBam={() => doi({ bai: baiChon ? b.id : null, cham: b.id, hs: h.id })} ten={h.ten} />)}
                  </tr>))}</tbody>
              </table>
            </div>)}
        </>)}
      {hsTs && (ts.get("cham") || baiTs) && <ChamBai key={`${ts.get("cham") || baiTs}${hsTs}`} bai={ts.get("cham") || baiTs} hs={hsTs} onDong={() => doi({ hs: null, cham: null })} onLuu={tai} />}
    </div>
  );
}

function OBang({ b, o, mo, onBam, ten }) {
  if (!o) return <td className="border-0 border-b border-solid border-line p-1.5"><span className="block px-2.5 text-xs text-soft">{tr("Không giao", "Non concerné", "Not assigned")}</span></td>;
  const ma = maTT(o.tt, b.due_at), [chu, mau] = TT(ma), diem = diemO(o);
  return (
    <td className={`border-0 border-b border-solid border-line p-1.5 ${mo ? "" : "opacity-35"}`}>
      <button type="button" onClick={onBam} aria-label={`${ten}, ${b.title}, ${chu}${diem ? `, ${diem}` : ""}`} className="grid min-h-14 w-full cursor-pointer content-center justify-items-start gap-1 rounded-2xl border-0 bg-transparent px-2.5 py-2 text-left font-sans outline-none hover:bg-surface2 focus-visible:ring-2 focus-visible:ring-primary">
        {diem && <span className="flex items-center gap-1.5 text-sm font-extrabold tabular-nums leading-tight text-ink">{diem}
          {o.giam_sat?.liem_chinh && <ShieldCheck size={15} className="shrink-0 text-ok" aria-label={tr("Có dấu Liêm chính", "Sceau d'intégrité", "Integrity seal")} />}
          {o.nhan_xet && <MessageSquareText size={15} className="shrink-0 text-primary" aria-label={tr("Đã nhận xét", "Commenté", "Commented")} />}</span>}
        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${choXem(o, b) ? "bg-primary-soft text-primary" : mau}`}>{choXem(o, b) ? tr("Chờ nhận xét", "À commenter", "Needs feedback") : chu}</span>
      </button>
    </td>
  );
}
