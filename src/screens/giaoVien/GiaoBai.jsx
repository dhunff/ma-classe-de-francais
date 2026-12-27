import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Check, ClipboardList, Eye, FileText, GraduationCap, Headphones, Loader2, Mic, PenLine, Plus, Search, Send, Settings, ShieldCheck, SpellCheck, Timer, Undo2 } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang, { NUT_DAI_CHINH } from "../../shared/DaiDauTrang.jsx";
import { DaiLoc, MAU_O, OMau, TheTrong } from "../../shared/TheNoiDung.jsx";
import ChonNgay from "../../shared/ChonNgay.jsx";
import ChonGio from "../../shared/ChonGio.jsx";
import { goiLop, ngayGio, TEN_CHE_DO, TEN_KY } from "../../shared/kenhLop.js";
import { loadPracticeNhe } from "../../shared/exerciseStore.js";
import { loadExams } from "../../shared/examStore.js";
import { doiLoc, dsMucLocGT, hienThanhGT, khopGT, LOC_TRONG, mucCuaMaBai, nhanBaiGT, thuTuMuc } from "../../content/giaoTrinh/mucLucGT.js";
import { AnhHs, Bao, Cho, docLop, Hong, Hop, Ngan, Nhan, NUT, NUT_PHU, O_NHAP, THE, useDoc } from "./chung.jsx";
import XemTruocBai from "./XemTruocBai.jsx";

/* Giao bài và kho đề (26/12, thành trang riêng 27/12). Trên cùng là bài đã giao; giao bài mới là ngăn ba bước:
 * cho ai, bài nào, hạn và cách làm. */
const bo = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const sauNgay = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };

/* ── Kho: gộp ba nguồn về một dạng { loai, id, ten, cap, thi, ky[], phu, gt? } để lọc chung. gt: bài của Giáo trình A1, A2 ── */
const KY_BAI = { "Écoute": "CO", Lecture: "CE", "Production écrite": "PE", "Écriture": "PE", "Production orale": "PO", Grammaire: "NP" };
const thiCua = (cap) => (/^TCF/.test(cap) ? "TCF" : /^C/.test(cap) ? "DALF" : "DELF");
const gtCua = (g) => (g ? { cap: g.cap, muc: mucCuaMaBai(g.maBai), maBai: g.maBai, doiTuong: g.doiTuong ?? null } : null);
/* Số đứng riêng phải khớp trọn số: tìm « chủ đề 2 » không được ra mọi bài « A2 ». */
const khopChu = (chu, t) => (/^\d+$/.test(t) ? new RegExp(`(^|[^a-z0-9])${t}(?![a-z0-9])`).test(chu) : chu.includes(t));
const napKho = {
  bai: async () => (await loadPracticeNhe()).map((e) => ({ loai: "bai", id: e.id, ten: e.title, cap: e.level, thi: thiCua(e.level), ky: [...new Set((e.skills ?? []).map((s) => KY_BAI[s]).filter(Boolean))], gt: gtCua(e.giaoTrinh), chuGT: nhanBaiGT(gtCua(e.giaoTrinh), tr), goc: e })),
  ngu_phap: async () => (await import("../../content/nguPhap/index.js")).TAT_CA.map((b) => ({ loai: "ngu_phap", id: b.ma, ten: tr(b.ten, b.tenFr, b.tenFr), cap: b.cap, thi: thiCua(b.cap), ky: ["NP"], phu: tr(b.tenFr, b.ten, b.ten), goc: b })),
  de: async () => (await loadExams()).filter((e) => e.is_published).map((e) => ({ loai: "de", id: e.id, ten: e.title, cap: e.level, thi: thiCua(e.level), ky: ["DE"], phan: [...new Set(e.sections.map((s) => s.code))] })),
};
const KY_LOC = () => [["", tr("Mọi kỹ năng", "Toutes", "All skills")], ["CO", tr("Nghe", "Écoute", "Listening")], ["CE", tr("Đọc", "Lecture", "Reading")], ["PE", tr("Viết", "Écrit", "Writing")], ["PO", tr("Nói", "Oral", "Speaking")], ["NP", tr("Ngữ pháp", "Grammaire", "Grammar")], ["DE", tr("Đề thi thử Full", "Examens blancs", "Full mock exams")]];
const HINH_KY = { CO: [Headphones, MAU_O.xanh], CE: [BookOpen, MAU_O.luc], PE: [PenLine, MAU_O.cam], PO: [Mic, MAU_O.tim], NP: [SpellCheck, MAU_O.hong], DE: [FileText, MAU_O.do] };
const tenCap = (c) => (c === "TCF" ? "TCF Canada" : c === "TCF_TP" ? "TCF Pháp" : c);

export default function GiaoBai() {
  const [ts, datTs] = useSearchParams();
  const [d, tai] = useDoc(() => goiLop("gv_ds_bai_giao"));
  const [lop, setLop] = useState(null);
  const [mo, setMo] = useState(null);      // null | { lop }
  const [sua, setSua] = useState(null);
  const [loc, setLoc] = useState("mo");
  const [bao, setBao] = useState(null);
  useEffect(() => { docLop().then(setLop); }, []);
  useEffect(() => { if (ts.get("moi")) { setMo({ lop: ts.get("lop") }); datTs({}, { replace: true }); } }, [ts]); // eslint-disable-line react-hooks/exhaustive-deps
  const dongSua = useCallback(() => setSua(null), []);
  const dangMo = (b) => b.is_active && new Date(b.due_at) > new Date();
  const ds = d?.ok ? d.ds.filter((b) => (loc === "mo" ? dangMo(b) : !dangMo(b))) : [];
  const doiMo = async (b) => {
    if (b.is_active && !window.confirm(tr("Thu hồi bài này? Học viên sẽ không thấy bài nữa, bài đã làm vẫn giữ.", "Annuler ce devoir ? Les travaux rendus sont conservés.", "Withdraw this assignment? Submitted work is kept."))) return;
    const r = await goiLop("gv_sua_bai_giao", { p_id: b.id, p_title: b.title, p_teacher_note: b.teacher_note, p_due_at: b.due_at, p_is_active: !b.is_active });
    if (r.ok) tai(); else setBao({ loi: r.thongBao });
  };
  return (
    <div className="mx-auto max-w-6xl pb-28">
      <DaiDauTrang kieu="gv_cong" cam="lam-viec" gon tieuDe={tr("Giao bài & Kho đề", "Devoirs et bibliothèque", "Assignments and library")}
        moTa={tr("Lấy bài luyện, ngữ pháp hay đề thi thử có sẵn trong kho FRACILE và giao cho lớp.", "Choisissez dans la bibliothèque FRACILE et donnez-le à la classe.", "Pick from the FRACILE library and assign it to your class.")}>
        <button type="button" onClick={() => setMo({})} className={NUT_DAI_CHINH}><Plus size={16} /> {tr("Giao bài tập mới", "Nouveau devoir", "New assignment")}</button>
      </DaiDauTrang>
      <Bao bao={bao} />
      {!d ? <Cho /> : !d.ok ? <Hong d={d} onLai={tai} /> : (
        <>
          <div className="mt-5 flex"><DaiLoc muc={[["mo", tr("Đang mở", "En cours", "Open")], ["cu", tr("Đã hết hạn hoặc thu hồi", "Terminés ou annulés", "Closed or withdrawn")]]} chon={loc} onChon={setLoc} /></div>
          {ds.length === 0 ? <div className="mt-5"><TheTrong Icon={ClipboardList} tieuDe={loc === "mo" ? tr("Chưa có bài nào đang mở.", "Aucun devoir en cours.", "No open assignments.") : tr("Chưa có bài nào kết thúc.", "Aucun devoir terminé.", "Nothing closed yet.")}>{loc === "mo" && tr("Bấm « Giao bài tập mới » để chọn bài trong kho.", "Cliquez sur « Nouveau devoir ».", "Click “New assignment” to pick one.")}</TheTrong></div> : (
            <ul className="m-0 mt-4 grid list-none gap-3 p-0">{ds.map((b) => <DongBai key={b.id} b={b} mo={dangMo(b)} onSua={() => setSua(b)} onDoi={() => doiMo(b)} />)}</ul>)}
        </>)}
      {sua && <HopSua b={sua} onDong={dongSua} onXong={() => { setSua(null); setBao({ xong: tr("Đã lưu.", "Enregistré.", "Saved.") }); tai(); }} />}
      {mo && <GiaoMoi dsLop={lop} lopSan={mo.lop} onDong={() => setMo(null)} onXong={(ten) => { setMo(null); setLoc("mo"); setBao({ xong: tr(`Đã giao « ${ten} ». Học viên nhận được thông báo.`, `« ${ten} » est envoyé, les élèves sont prévenus.`, `“${ten}” assigned. Students have been notified.`) }); tai(); }} />}
    </div>
  );
}

function DongBai({ b, mo, onSua, onDoi }) {
  const [Icon, mau] = HINH_KY[b.loai === "de" ? "DE" : b.loai === "ngu_phap" ? "NP" : "CE"];
  const pt = b.so_hs ? Math.round((100 * b.da_xong) / b.so_hs) : 0;
  return (
    <li className={`${THE} flex flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:p-5`}>
      <OMau mau={mo ? mau : MAU_O.xam} Icon={b.loai === "bai" ? ClipboardList : Icon} className="h-11 w-11 [&>svg]:h-5 [&>svg]:w-5" />
      <div className="min-w-[220px] flex-1">
        <h2 className="m-0 text-base font-extrabold leading-snug"><Link to={`/professeur/notes?bai=${b.id}`} className="text-ink no-underline hover:text-primary">{b.title}</Link></h2>
        <p className="m-0 mt-1 text-sm text-soft">{b.lop.map((l) => l.name).join(", ")}{b.rieng && ` (${tr("học viên được chọn", "élèves choisis", "chosen students")})`}. {b.is_active ? tr(`Hạn ${ngayGio(b.due_at)}`, `À rendre le ${ngayGio(b.due_at)}`, `Due ${ngayGio(b.due_at)}`) : tr("Đã thu hồi", "Annulé", "Withdrawn")}</p>
        {b.recommended_mode === "giam_sat" && <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-extrabold text-primary"><ShieldCheck size={13} /> {tr("Bắt buộc phòng giám sát", "Salle surveillée obligatoire", "Supervised room required")}</span>}
      </div>
      <div className="w-36"><p className="m-0 text-sm font-extrabold tabular-nums text-ink">{tr(`${b.da_xong}/${b.so_hs} đã nộp`, `${b.da_xong}/${b.so_hs} rendus`, `${b.da_xong}/${b.so_hs} submitted`)}</p>
        <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-surface2"><span className="block h-full rounded-full bg-primary" style={{ width: `${pt}%` }} /></span></div>
      <div className="flex gap-2">
        {b.is_active && <button type="button" onClick={onSua} className={NUT_PHU}><Settings size={15} /> {tr("Sửa", "Modifier", "Edit")}</button>}
        <button type="button" onClick={onDoi} className={NUT_PHU}><Undo2 size={15} /> {b.is_active ? tr("Thu hồi", "Annuler", "Withdraw") : tr("Mở lại", "Réactiver", "Reopen")}</button>
      </div>
    </li>
  );
}

const OHan = ({ ngay, setNgay, gio, setGio }) => (
  <div>
    <p className="m-0 mb-1.5 text-xs font-extrabold text-ink">{tr("Hạn nộp", "Échéance", "Deadline")}</p>
    <div className="grid grid-cols-2 gap-2"><ChonNgay className={O_NHAP} value={ngay} onChange={setNgay} min={ymd(new Date())} max={ymd(sauNgay(89))} /><ChonGio className={O_NHAP} value={gio} onChange={setGio} /></div>
  </div>
);
const loiHan = () => tr("Hạn nộp phải ở tương lai.", "L'échéance doit être à venir.", "The deadline must be in the future.");

function HopSua({ b, onDong, onXong }) {
  const han = new Date(b.due_at);
  const [ten, setTen] = useState(b.title);
  const [ghiChu, setGhiChu] = useState(b.teacher_note ?? "");
  const [ngay, setNgay] = useState(ymd(han));
  const [gio, setGio] = useState(hm(han));
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);
  const luu = async (e) => {
    e.preventDefault(); if (dang) return;
    const moi = new Date(`${ngay}T${gio}:00`);
    if (!(moi > new Date())) { setBao({ loi: loiHan() }); return; }
    setDang(true); setBao(null);
    const r = await goiLop("gv_sua_bai_giao", { p_id: b.id, p_title: ten.trim() || b.title, p_teacher_note: ghiChu, p_due_at: moi.toISOString(), p_is_active: b.is_active });
    setDang(false);
    if (r.ok) onXong(); else setBao({ loi: r.thongBao });
  };
  return (
    <Hop tieuDe={tr("Sửa bài đã giao", "Modifier le devoir", "Edit assignment")} onDong={onDong}>
      <form onSubmit={luu} className="grid gap-4">
        <Nhan ten={tr("Tên bài giao", "Titre du devoir", "Assignment title")}><input value={ten} maxLength={200} onChange={(e) => setTen(e.target.value)} className={O_NHAP} /></Nhan>
        <OHan {...{ ngay, setNgay, gio, setGio }} />
        <Nhan ten={tr("Lời dặn", "Consigne", "Note")}><textarea rows={3} maxLength={2000} value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} className={O_NHAP} /></Nhan>
        <Bao bao={bao} />
        <button type="submit" disabled={dang} className={NUT}>{dang && <Loader2 size={15} className="mcf-spin" />}{tr("Lưu", "Enregistrer", "Save")}</button>
      </form>
    </Hop>
  );
}

/* ── Ngăn giao bài ba bước ── */
function GiaoMoi({ dsLop, lopSan, onDong, onXong }) {
  const mo = dsLop?.ok ? dsLop.ds.filter((l) => l.is_active) : [];
  const [buoc, setBuoc] = useState(1);
  const [lops, setLops] = useState(() => (lopSan ? [lopSan] : []));
  const [rieng, setRieng] = useState(false);
  const [hs, setHs] = useState([]);
  const [bai, setBai] = useState(null);
  const [ky, setKy] = useState("");
  const [ten, setTen] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [ngay, setNgay] = useState(() => ymd(sauNgay(7)));
  const [gio, setGio] = useState("21:00");
  const [cheDo, setCheDo] = useState("tieu_chuan");
  const [xem, setXem] = useState(null);
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);
  const lopChon = lops.length || mo.length !== 1 ? lops : [mo[0].id];
  const dongXem = useCallback(() => setXem(null), []);

  const thieu = (b) => (b >= 1 && !lopChon.length ? [1, tr("Chọn ít nhất một lớp.", "Choisissez au moins une classe.", "Pick at least one class.")]
    : b >= 1 && rieng && !hs.length ? [1, tr("Chọn ít nhất một học viên, hoặc chuyển về « Cả lớp ».", "Choisissez au moins un élève.", "Pick at least one student, or switch to the whole class.")]
      : b >= 2 && !bai ? [2, tr("Chọn một bài trong kho.", "Choisissez un exercice.", "Pick something from the library.")] : null);
  const toi = (b) => { const t = b > 1 ? thieu(b - 1) : null; if (t) { setBuoc(t[0]); setBao({ loi: t[1] }); } else { setBuoc(b); setBao(null); } };
  const chon = (x) => { setBai(x); setKy(""); setTen(x.ten); setCheDo("tieu_chuan"); setBao(null); };
  const doiKy = (k) => { setKy(k); setTen(k ? `${bai.ten} : ${TEN_KY()[k]}` : bai.ten); };
  const giao = async () => {
    if (dang) return;
    const t = thieu(3); if (t) { setBuoc(t[0]); setBao({ loi: t[1] }); return; }
    const han = new Date(`${ngay}T${gio}:00`);
    if (!(han > new Date())) { setBao({ loi: loiHan() }); return; }
    setDang(true); setBao(null);
    const r = await goiLop("gv_giao_bai", { p_lops: lopChon, p_loai: bai.loai, p_ref: String(bai.id), p_title: ten.trim() || bai.ten, p_due_at: han.toISOString(), p_ky_nang: bai.loai === "de" && ky ? ky : null, p_teacher_note: ghiChu, p_recommended_mode: bai.loai === "de" ? cheDo : "tieu_chuan", ...(rieng ? { p_hs: hs } : {}) });
    setDang(false);
    if (r.ok) onXong(ten.trim() || bai.ten); else setBao({ loi: r.thongBao });
  };
  const BUOC = [tr("Giao cho ai", "Pour qui", "Who"), tr("Chọn bài", "Quel exercice", "What"), tr("Hạn và cách làm", "Échéance", "When and how")];

  return (
    <Ngan tieuDe={tr("Giao bài tập mới", "Nouveau devoir", "New assignment")} onDong={onDong} rong="max-w-4xl"
      phu={<ol className="m-0 mt-2 flex list-none flex-wrap gap-x-4 gap-y-1 p-0">{BUOC.map((b, i) => (
        <li key={b}><button type="button" onClick={() => toi(i + 1)} aria-current={buoc === i + 1 ? "step" : undefined} className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 font-sans text-sm font-extrabold ${buoc === i + 1 ? "text-primary" : "text-soft"}`}>
          <span className={`grid h-6 w-6 place-items-center rounded-full text-xs ${buoc === i + 1 ? "bg-primary text-on-primary" : buoc > i + 1 ? "bg-ok-soft text-ok" : "bg-surface2 text-soft"}`}>{buoc > i + 1 ? <Check size={13} /> : i + 1}</span>{b}</button></li>))}</ol>}
      chan={<div className="grid gap-3">
        <Bao bao={bao} />
        {buoc === 2 && bai && <p className="m-0 truncate text-sm text-soft">{tr("Đang chọn:", "Choisi :", "Selected:")} <b className="text-ink">{bai.ten}</b></p>}
        <div className="flex items-center justify-between gap-3">
          {buoc > 1 ? <button type="button" onClick={() => toi(buoc - 1)} className={NUT_PHU}><ArrowLeft size={15} /> {tr("Quay lại", "Retour", "Back")}</button> : <span />}
          {buoc < 3 ? <button type="button" onClick={() => toi(buoc + 1)} className={NUT}>{tr("Tiếp tục", "Continuer", "Continue")} <ArrowRight size={15} /></button>
            : <button type="button" onClick={giao} disabled={dang} className={NUT}>{dang ? <Loader2 size={15} className="mcf-spin" /> : <Send size={15} />} {tr("Giao bài ngay", "Envoyer maintenant", "Assign now")}</button>}
        </div>
      </div>}>
      {buoc === 1 && (!dsLop ? <Cho /> : !dsLop.ok ? <Bao bao={{ loi: dsLop.thongBao }} /> : mo.length === 0 ? (
        <TheTrong Icon={ClipboardList} tieuDe={tr("Bạn chưa có lớp nào đang mở.", "Aucune classe ouverte.", "You have no open class.")}><Link to="/professeur/classes?moi=1" className="font-bold text-primary">{tr("Tạo lớp học mới", "Créer une classe", "Create a class")}</Link></TheTrong>
      ) : <ChonNguoi mo={mo} lops={lopChon} setLops={(v) => { setLops(v); setHs([]); }} {...{ rieng, setRieng, hs, setHs }} />)}
      <div className={buoc === 2 ? "" : "hidden"}><KhoBai bat={buoc === 2} chon={bai} onChon={chon} onXem={setXem} /></div>
      {buoc === 3 && bai && (
        <div className="mx-auto grid max-w-2xl gap-5">
          <div className={`${THE} flex items-center gap-3 p-4`}>
            <div className="min-w-0 flex-1"><p className="m-0 text-sm text-soft">{rieng ? tr(`${hs.length} học viên được chọn`, `${hs.length} élève(s)`, `${hs.length} chosen student(s)`) : mo.filter((l) => lopChon.includes(l.id)).map((l) => l.name).join(", ")}</p><p className="m-0 mt-0.5 font-extrabold text-ink">{bai.ten}</p></div>
            <button type="button" onClick={() => setXem(bai)} className={NUT_PHU}><Eye size={15} /> {tr("Xem trước đề", "Aperçu", "Preview")}</button>
          </div>
          {bai.loai === "de" && <>
            <Nhan ten={tr("Giao phần nào của đề", "Partie du sujet", "Which part")}><select value={ky} onChange={(e) => doiKy(e.target.value)} className={O_NHAP}><option value="">{tr("Cả đề", "Sujet complet", "Full exam")}</option>{bai.phan.map((k) => <option key={k} value={k}>{TEN_KY()[k] ?? k}</option>)}</select></Nhan>
            <fieldset className="m-0 border-0 p-0">
              <legend className="mb-1.5 p-0 text-xs font-extrabold text-ink">{tr("Chế độ thi", "Mode d'examen", "Exam mode")}</legend>
              <div className="grid gap-3 sm:grid-cols-2">{[["tieu_chuan", Timer, tr("Học viên tự chọn phòng thi.", "L'élève choisit sa salle.", "Students choose their room.")], ["giam_sat", ShieldCheck, tr("Bắt buộc. Kết quả có dấu Liêm chính và số lần rời màn hình.", "Obligatoire, avec sceau d'intégrité et incidents.", "Required. Results carry the integrity seal and incidents.")]].map(([m, Ic, mt]) => (
                <button key={m} type="button" onClick={() => setCheDo(m)} aria-pressed={cheDo === m} className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-solid p-4 text-left font-sans ${cheDo === m ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-primary/50"}`}>
                  <Ic size={20} className="mt-0.5 shrink-0 text-primary" /><span><b className="block text-sm text-ink">{TEN_CHE_DO(m)}</b><span className="mt-0.5 block text-sm leading-snug text-soft">{mt}</span></span></button>))}</div>
            </fieldset></>}
          <OHan {...{ ngay, setNgay, gio, setGio }} />
          <Nhan ten={tr("Tên bài giao", "Titre du devoir", "Assignment title")}><input value={ten} maxLength={200} onChange={(e) => setTen(e.target.value)} className={O_NHAP} /></Nhan>
          <Nhan ten={tr("Lời dặn (không bắt buộc)", "Consigne (facultatif)", "Note (optional)")}><textarea rows={3} maxLength={2000} value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} className={O_NHAP} /></Nhan>
          <p className="m-0 text-sm leading-relaxed text-soft">{tr("Trong hạn, học viên chưa có VIP vẫn mở được bài này. Lượt AI chấm vẫn tính theo gói của học viên.", "Jusqu'à l'échéance, les élèves sans VIP y ont accès. Les corrections IA suivent leur offre.", "Until the deadline, students without VIP can open it. AI marking still counts against their own plan.")}</p>
        </div>)}
      {xem && <XemTruocBai bai={xem} onDong={dongXem} />}
    </Ngan>
  );
}

function ChonNguoi({ mo, lops, setLops, rieng, setRieng, hs, setHs }) {
  const [ds, setDs] = useState({});       // id lớp → kết quả gv_hs_lop
  const khoa = lops.join();
  useEffect(() => {
    if (!rieng) return undefined;
    let con = true;
    khoa.split(",").filter(Boolean).forEach((l) => { if (!ds[l]?.ok) goiLop("gv_hs_lop", { p_lop: l }).then((r) => { if (con) setDs((d) => ({ ...d, [l]: r })); }); });
    return () => { con = false; };
  }, [rieng, khoa]); // eslint-disable-line react-hooks/exhaustive-deps
  const bat = (v, x) => (v.includes(x) ? v.filter((i) => i !== x) : [...v, x]);
  return (
    <div className="grid gap-5">
      <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">{mo.map((l) => { const co = lops.includes(l.id); return (
        <li key={l.id}><label className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-solid p-4 ${co ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-primary/50"}`}>
          <input type="checkbox" checked={co} onChange={() => setLops(bat(lops, l.id))} className="h-5 w-5 shrink-0" />
          <span className="min-w-0"><b className="block text-base leading-snug text-ink">{l.name}</b><span className="text-sm text-soft">{[l.target_exam, tr(`${l.so_hs} học viên`, `${l.so_hs} élève(s)`, `${l.so_hs} student(s)`)].filter(Boolean).join(", ")}</span></span>
        </label></li>); })}</ul>
      {lops.length > 0 && <div className="flex"><DaiLoc muc={[["", tr("Cả lớp", "Toute la classe", "Whole class")], ["1", tr("Chọn từng học viên", "Certains élèves", "Chosen students")]]} chon={rieng ? "1" : ""} onChon={(v) => setRieng(!!v)} /></div>}
      {rieng && mo.filter((l) => lops.includes(l.id)).map((l) => { const r = ds[l.id]; const trong = r?.ok ? r.ds.filter((h) => h.status === "active") : []; return (
        <section key={l.id} className={`${THE} p-4`}>
          <h3 className="m-0 mb-2 text-sm font-extrabold text-ink">{l.name}</h3>
          {!r ? <Cho /> : !r.ok ? <Bao bao={{ loi: r.thongBao }} /> : trong.length === 0 ? <p className="m-0 text-sm text-soft">{tr("Lớp này chưa có học viên.", "Aucun élève.", "No students yet.")}</p> : (
            <ul className="m-0 grid list-none gap-1 p-0 sm:grid-cols-2">{trong.map((h) => (
              <li key={h.id}><label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-ink hover:bg-surface2"><input type="checkbox" checked={hs.includes(h.id)} onChange={() => setHs(bat(hs, h.id))} className="h-4 w-4 shrink-0" /><AnhHs h={h} size={30} /><span className="min-w-0 truncate">{h.ten}</span></label></li>))}</ul>)}
        </section>); })}
    </div>
  );
}

const MOI_LAN = 40;
function KhoBai({ bat, chon, onChon, onXem }) {
  const [kho, setKho] = useState(null);     // null = đang tải; { ds, hong: [loại không tải được] }
  const [lan, setLan] = useState(0);
  const [loc, setLoc] = useState(LOC_TRONG);
  const [tim, setTim] = useState("");
  const [so, setSo] = useState(MOI_LAN);
  const canNap = bat || !!kho;
  useEffect(() => {
    if (!canNap) return undefined;
    let con = true;
    Promise.allSettled(Object.values(napKho).map((f) => f())).then((r) => { if (con) setKho({ ds: r.flatMap((x) => x.value ?? []), hong: r.some((x) => x.status === "rejected") }); });
    return () => { con = false; };
  }, [canNap, lan]);
  const doi = (k, v) => { setLoc((l) => doiLoc(l, k, v)); setSo(MOI_LAN); };
  /* Mục chưa có bài nào trong kho (Khối B của A2) thì không cho chọn, khỏi rơi vào danh sách rỗng. */
  const mucCo = useMemo(() => new Set((kho?.ds ?? []).filter((x) => x.gt).map((x) => `${x.gt.cap}:${x.gt.muc}`)), [kho]);
  const hien = useMemo(() => {
    const q = bo(tim).trim().split(/\s+/).filter(Boolean);
    return (kho?.ds ?? []).filter((x) => khopGT(x.gt, loc) && (!loc.thi || x.thi === loc.thi) && (!loc.cap || String(x.cap).startsWith(loc.cap)) && (!loc.ky || x.ky.includes(loc.ky) || (loc.ky !== "DE" && x.phan?.length === 1 && x.phan[0] === loc.ky)) && q.every((t) => khopChu(bo(`${x.ten} ${x.phu ?? ""} ${x.chuGT ?? ""}`), t)))
      .sort((a, b) => String(a.cap).localeCompare(String(b.cap)) || (loc.gt ? thuTuMuc(a.gt.muc) - thuTuMuc(b.gt.muc) : 0) || a.ten.localeCompare(b.ten, "vi", { numeric: true }));
  }, [kho, tim, loc]);
  const nut = (co) => `min-h-9 cursor-pointer rounded-full border border-solid px-3.5 py-1.5 font-sans text-sm font-bold ${co ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-soft hover:border-primary/50 hover:text-ink"}`;
  return (
    <>
      <div className="grid gap-3">
        <label className="relative block"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-soft" aria-hidden />
          <input value={tim} onChange={(e) => { setTim(e.target.value); setSo(MOI_LAN); }} aria-label={tr("Tìm bài", "Rechercher", "Search")} placeholder={tr("Tìm theo tên bài hoặc chủ đề", "Rechercher un titre ou un thème", "Search by title or topic")} className={`${O_NHAP} !bg-surface !pl-10`} /></label>
        <div role="group" aria-label={tr("Kỳ thi và trình độ", "Examen et niveau", "Exam and level")} className="flex flex-wrap gap-2">
          {["DELF", "DALF", "TCF"].map((x) => <button key={x} type="button" aria-pressed={loc.thi === x} onClick={() => doi("thi", x)} className={nut(loc.thi === x)}>{x}</button>)}
          <span aria-hidden className="mx-1 w-px self-stretch bg-line" />
          {["A1", "A2", "B1", "B2", "C1"].map((x) => <button key={x} type="button" aria-pressed={loc.cap === x} onClick={() => doi("cap", x)} className={nut(loc.cap === x)}>{x}</button>)}
          <span aria-hidden className="mx-1 w-px self-stretch bg-line" />
          <button type="button" aria-pressed={loc.gt} onClick={() => doi("gt")} className={`inline-flex items-center gap-1.5 ${nut(loc.gt)}`}><GraduationCap size={16} aria-hidden /> {tr("Theo Giáo trình", "Parcours", "Course units")}</button>
        </div>
        {hienThanhGT(loc) && (
          <div role="group" aria-label={tr("Lọc theo giáo trình", "Filtrer par parcours", "Filter by course")} className="flex flex-wrap items-center gap-2 rounded-2xl border border-solid border-line bg-surface p-2.5">
            <select value={loc.muc} onChange={(e) => doi("muc", e.target.value)} aria-label={tr("Chủ đề giáo trình", "Thème du parcours", "Course topic")} className={`${O_NHAP} min-w-0 sm:!w-auto sm:max-w-sm sm:flex-1`}>
              <option value="">{tr("Mọi chủ đề giáo trình", "Tous les thèmes", "All course topics")}</option>
              {dsMucLocGT(loc.cap, tr).map(([m, t]) => { const rong = !!kho && !mucCo.has(m); return <option key={m} value={m} disabled={rong}>{t}{rong && ` (${tr("chưa có bài", "bientôt", "coming soon")})`}</option>; })}
            </select>
            {[["", tr("Cả TP & JR", "TP et JR", "TP & JR")], ["TP", "Tout public [TP]"], ["JR", "Junior [JR]"]].map(([m, t]) => <button key={m} type="button" aria-pressed={loc.gt && loc.dt === m} onClick={() => doi("dt", m)} className={nut(loc.gt && loc.dt === m)}>{t}</button>)}
          </div>)}
        <div role="group" aria-label={tr("Kỹ năng", "Compétence", "Skill")} className="flex flex-wrap gap-2">{KY_LOC().slice(1).map(([k, t]) => <button key={k} type="button" aria-pressed={loc.ky === k} onClick={() => doi("ky", k)} className={nut(loc.ky === k)}>{t}</button>)}</div>
      </div>
      {!kho ? <Cho /> : (
        <>
          {kho.hong && <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-warn-soft p-3 text-sm font-semibold text-warn"><span className="flex-1">{tr("Một phần kho chưa tải được.", "Une partie de la bibliothèque est indisponible.", "Part of the library didn't load.")}</span><button type="button" onClick={() => { setKho(null); setLan(lan + 1); }} className={NUT_PHU}>{tr("Thử lại", "Réessayer", "Try again")}</button></div>}
          {hien.length === 0 ? <p className="m-0 mt-6 text-center text-sm text-soft">{tr("Không có bài nào khớp. Bỏ bớt bộ lọc thử xem.", "Aucun résultat. Retirez un filtre.", "No matches. Try removing a filter.")}</p> : (
            <ul className="m-0 mt-4 grid list-none gap-2 p-0">{hien.slice(0, so).map((x) => { const co = chon?.loai === x.loai && chon.id === x.id; const [Icon, mau] = HINH_KY[x.ky[0]] ?? [ClipboardList, MAU_O.xam]; return (
              <li key={x.loai + x.id} className={`flex items-center gap-2 rounded-2xl border-2 border-solid bg-surface pr-3 ${co ? "border-primary" : "border-line hover:border-primary/50"}`}>
                <button type="button" onClick={() => onChon(x)} aria-pressed={co} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 border-0 bg-transparent p-3 text-left font-sans">
                  <OMau mau={mau} Icon={co ? Check : Icon} className="h-10 w-10 [&>svg]:h-5 [&>svg]:w-5" />
                  <span className="min-w-0"><b className="block text-sm leading-snug text-ink">{x.ten}</b><span className="block text-xs text-soft">{[tenCap(x.cap), x.phu ?? x.ky.map((k) => KY_LOC().find(([m]) => m === k)?.[1]).filter(Boolean).join(", ")].filter(Boolean).join(", ")}</span>{x.chuGT && <span className="mt-0.5 block text-xs font-semibold text-primary">{x.chuGT}</span>}</span>
                </button>
                <button type="button" onClick={() => onXem(x)} className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-surface2 px-3.5 font-sans text-sm font-bold text-ink hover:text-primary" aria-label={`${tr("Xem trước đề", "Aperçu", "Preview")} : ${x.ten}`}><Eye size={15} /><span className="max-sm:hidden">{tr("Xem trước đề", "Aperçu", "Preview")}</span></button>
              </li>); })}</ul>)}
          {hien.length > so && <div className="mt-4 text-center"><button type="button" onClick={() => setSo(so + MOI_LAN)} className={NUT_PHU}>{tr("Xem thêm", "Voir plus", "Show more")}</button></div>}
        </>)}
    </>
  );
}
