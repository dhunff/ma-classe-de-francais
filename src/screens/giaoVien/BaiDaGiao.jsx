import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ChevronDown, ClipboardList, Loader2, Mic, Plus } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang, { NUT_DAI_CHINH } from "../../shared/DaiDauTrang.jsx";
import { MAU_O, OMau, THE_NEN, TheTrong } from "../../shared/TheNoiDung.jsx";
import { stripHtml } from "../../shared/questions.js";
import { duongNghe } from "../../shared/baiNoi.js";
import { goiLop, ngayGio, TEN_CHE_DO, TEN_KY } from "../../shared/kenhLop.js";
import { Bao, Cho, Nhan, NUT, NUT_PHU, O_NHAP } from "./chung.jsx";
import GiaoBai from "./GiaoBai.jsx";

/* Bài đã giao và bài làm của học viên (26/12). Máy chủ chỉ trả bài do chính giáo viên giao, của học viên đang ở lớp. */
const so = (n) => String(Math.round(Number(n) * 100) / 100).replace(".", ",");
export const chuDiem = (tt) => (tt?.diem != null && tt?.tong ? `${so(tt.diem)}/${so(tt.tong)}` : null);
const TT = (tt) => (tt?.xong ? [tt.muon ? tr("Nộp muộn", "Rendu en retard", "Late") : tr("Đã nộp", "Rendu", "Submitted"), tt.muon ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok"]
  : tt?.dang_lam ? [tr("Đang làm", "En cours", "In progress"), "bg-primary-soft text-primary"] : [tr("Chưa nộp", "Non rendu", "Not submitted"), "bg-surface2 text-soft"]);

export default function BaiDaGiao() {
  const { id } = useParams();
  const [ds, setDs] = useState(null);
  const [lop, setLop] = useState([]);
  const [bao, setBao] = useState(null);
  const [mo, setMo] = useState(false);
  const tai = useCallback(async () => {
    const [b, l] = await Promise.all([goiLop("gv_ds_bai_giao"), goiLop("gv_ds_lop")]);
    if (b.ok) setDs(b.ds); else { setDs([]); setBao({ loi: b.thongBao }); }
    if (l.ok) setLop(l.ds);
  }, []);
  useEffect(() => { tai(); }, [tai]);
  const dong = useCallback(() => setMo(false), []);
  const bai = id && ds ? ds.find((b) => b.id === id) : null;
  return (
    <div className="mx-auto max-w-5xl pb-28">
      <DaiDauTrang kieu="bai_giao" cam="lam-viec" gon tieuDe={bai ? bai.title : tr("Bài đã giao", "Devoirs donnés", "Assigned work")}
        moTa={bai ? tr(`Hạn ${ngayGio(bai.due_at)}. ${bai.lop.map((l) => l.name).join(", ")}`, `À rendre le ${ngayGio(bai.due_at)}. ${bai.lop.map((l) => l.name).join(", ")}`, `Due ${ngayGio(bai.due_at)}. ${bai.lop.map((l) => l.name).join(", ")}`)
          : tr("Theo dõi ai đã nộp, đọc bài viết, nghe bài nói và gửi nhận xét.", "Suivez les rendus, lisez, écoutez et commentez.", "See who submitted, read, listen and comment.")}>
        {!id && <button type="button" onClick={() => setMo(true)} className={NUT_DAI_CHINH}><Plus size={16} /> {tr("Giao bài mới", "Nouveau devoir", "New assignment")}</button>}
      </DaiDauTrang>
      <Bao bao={bao} />
      {ds === null ? <Cho /> : id ? (bai ? <ChiTietBai bai={bai} onDoi={tai} /> : <TheTrong Icon={ClipboardList} tieuDe={tr("Không tìm thấy bài này.", "Devoir introuvable.", "Assignment not found.")} />)
        : ds.length === 0 ? (!bao && <TheTrong Icon={ClipboardList} tieuDe={tr("Bạn chưa giao bài nào.", "Aucun devoir donné.", "Nothing assigned yet.")} />) : (
          <ul className="m-0 mt-5 grid list-none gap-3 p-0">
            {ds.map((b) => (
              <li key={b.id} className={`${THE_NEN} flex flex-wrap items-center gap-3 p-4`}>
                <OMau mau={b.is_active && new Date(b.due_at) > new Date() ? MAU_O.xanh : MAU_O.xam} Icon={ClipboardList} className="h-11 w-11" />
                <div className="min-w-[180px] flex-1">
                  <Link to={`/professeur/bai-giao/${b.id}`} className="text-base font-extrabold text-ink no-underline hover:text-primary">{b.title}</Link>
                  <p className="m-0 mt-0.5 text-xs text-soft">{b.lop.map((l) => l.name).join(", ")}. {b.is_active ? tr(`Hạn ${ngayGio(b.due_at)}`, `À rendre le ${ngayGio(b.due_at)}`, `Due ${ngayGio(b.due_at)}`) : tr("Đã thu hồi", "Annulé", "Withdrawn")}</p>
                </div>
                <span className="text-sm font-extrabold tabular-nums text-ink">{tr(`${b.da_xong}/${b.so_hs} đã nộp`, `${b.da_xong}/${b.so_hs} rendus`, `${b.da_xong}/${b.so_hs} submitted`)}</span>
                <Link to={`/professeur/bai-giao/${b.id}`} className={`${NUT_PHU} no-underline`}>{tr("Xem bài làm", "Voir", "View")}</Link>
              </li>))}
          </ul>)}
      {mo && <GiaoBai dsLop={lop} onDong={dong} onXong={() => { setMo(false); setBao({ xong: tr("Đã giao bài.", "Devoir envoyé.", "Assigned.") }); tai(); }} />}
    </div>
  );
}

function ChiTietBai({ bai, onDoi }) {
  const [hs, setHs] = useState(null);
  const [bao, setBao] = useState(null);
  const tai = useCallback(async () => { const r = await goiLop("gv_hs_bai_giao", { p_id: bai.id }); if (r.ok) setHs(r.ds); else { setHs([]); setBao({ loi: r.thongBao }); } }, [bai.id]);
  useEffect(() => { tai(); }, [tai]);
  const thuHoi = async () => {
    const mo = !bai.is_active;
    if (!mo && !window.confirm(tr("Thu hồi bài này? Học viên sẽ không thấy bài trong danh sách nữa, bài đã làm vẫn giữ.", "Annuler ce devoir ? Les travaux rendus sont conservés.", "Withdraw this assignment? Submitted work is kept."))) return;
    const r = await goiLop("gv_sua_bai_giao", { p_id: bai.id, p_title: bai.title, p_teacher_note: bai.teacher_note, p_due_at: bai.due_at, p_is_active: mo });
    if (r.ok) onDoi(); else setBao({ loi: r.thongBao });
  };
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Link to="/professeur/bai-giao" className="inline-flex flex-1 items-center gap-1.5 text-sm font-bold text-primary no-underline"><ArrowLeft size={15} /> {tr("Mọi bài đã giao", "Tous les devoirs", "All assignments")}</Link>
        <button type="button" onClick={thuHoi} className={NUT_PHU}>{bai.is_active ? tr("Thu hồi bài", "Annuler le devoir", "Withdraw") : tr("Mở lại bài", "Réactiver", "Reopen")}</button>
      </div>
      {(bai.teacher_note || bai.loai === "de") && (
        <p className="m-0 mb-4 rounded-2xl bg-surface2 p-4 text-sm leading-relaxed text-ink">{bai.teacher_note}{bai.loai === "de" && <span className="block font-bold">{bai.ky_nang ? TEN_KY()[bai.ky_nang] : tr("Cả đề", "Sujet complet", "Full exam")}, {TEN_CHE_DO(bai.recommended_mode)}</span>}</p>)}
      <Bao bao={bao} />
      {hs === null ? <Cho /> : hs.length === 0 ? <TheTrong Icon={ClipboardList} tieuDe={tr("Lớp chưa có học viên nào.", "Aucun élève dans la classe.", "No students in this class yet.")} />
        : <ul className="m-0 grid list-none gap-3 p-0">{hs.map((h) => <DongHs key={h.id} bai={bai} h={h} onLuu={tai} />)}</ul>}
    </>
  );
}

function DongHs({ bai, h, onLuu }) {
  const [mo, setMo] = useState(false);
  const [lam, setLam] = useState(null);
  const [chu, mau] = TT(h.tt);
  const bam = async () => {
    setMo(!mo);
    if (!mo && !lam?.ok) setLam(await goiLop("gv_bai_lam", { p_id: bai.id, p_hs: h.id }));
  };
  const nx = h.nhan_xet;
  return (
    <li className={THE_NEN}>
      <button type="button" onClick={bam} aria-expanded={mo} className="flex w-full cursor-pointer flex-wrap items-center gap-3 border-0 bg-transparent p-4 text-left font-sans">
        <span className="min-w-[140px] flex-1 text-base font-extrabold text-ink">{h.ten}</span>
        {(nx?.teacher_override_score != null || chuDiem(h.tt)) && <span className="text-sm font-extrabold tabular-nums text-ink">{nx?.teacher_override_score != null ? tr(`Bạn chấm ${so(nx.teacher_override_score)}/${so(nx.teacher_override_max)}`, `Votre note ${so(nx.teacher_override_score)}/${so(nx.teacher_override_max)}`, `Your score ${so(nx.teacher_override_score)}/${so(nx.teacher_override_max)}`) : chuDiem(h.tt)}</span>}
        <span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${mau}`}>{chu}</span>
        <ChevronDown size={18} className={`text-soft transition-transform ${mo ? "rotate-180" : ""}`} />
      </button>
      {mo && <div className="grid gap-4 border-0 border-t border-solid border-line p-4">
        {!lam ? <Cho /> : !lam.ok ? <Bao bao={{ loi: lam.thongBao }} /> : <BaiLam d={lam} loai={bai.loai} />}
        <NhanXet bai={bai} h={h} onLuu={onLuu} />
      </div>}
    </li>
  );
}

const chuTraLoi = (raw) => (raw == null || raw === "" ? null : typeof raw === "string" ? raw : typeof raw === "number" ? String.fromCharCode(65 + raw) : typeof raw?.text === "string" ? raw.text : null);
function DiemAI({ ai }) {
  if (!ai) return null;
  const tong = ai.tong != null ? ai.tong : ai.diem && typeof ai.diem === "object" ? Object.values(ai.diem).reduce((n, x) => n + (Number(x) || 0), 0) : ai.diem;
  const max = ai.tong_toi_da ?? null;
  const loi = ai.tong_quat ?? ai.nhan_xet;
  return (
    <div className="mt-2 rounded-xl bg-primary-soft p-3 text-sm text-ink">
      <b>{tr("AI chấm", "Correction IA", "AI review")}{Number.isFinite(Number(tong)) && tong !== null ? `: ${so(tong)}${max ? `/${so(max)}` : ""}` : ""}</b>
      {typeof loi === "string" && loi && <p className="m-0 mt-1 leading-relaxed">{loi}</p>}
    </div>
  );
}
function BaiLam({ d, loai }) {
  if (!d.phan.length && !d.ghi_am.length) return (
    <p className="m-0 text-sm text-soft">{d.tt?.xong ? (loai === "ngu_phap"
      ? tr("Bài ngữ pháp chỉ lưu điểm, không lưu từng câu trả lời.", "La grammaire n'enregistre que la note.", "Grammar lessons only store the score.")
      : tr("Chỉ có điểm, chưa có chi tiết từng câu.", "Seule la note est disponible.", "Only the score is available."))
      : tr("Học viên chưa nộp bài này.", "L'élève n'a pas encore rendu ce travail.", "Nothing submitted yet.")}</p>);
  return (
    <>
      {d.phan.map((p) => (
        <section key={p.attempt_id} className="rounded-2xl border border-solid border-line p-4">
          <p className="m-0 flex flex-wrap items-baseline gap-x-3 text-sm font-extrabold text-ink"><span>{p.code ? `${TEN_KY()[p.code] ?? p.code} : ` : ""}{p.title}</span>
            {p.max > 0 && <span className="tabular-nums">{so(p.score)}/{so(p.max)}</span>}<span className="text-xs font-medium text-soft">{ngayGio(p.finished_at)}</span></p>
          {p.po && <DiemAI ai={p.po.ai ?? { diem: p.po.diem }} />}
          {p.tcf && <DiemAI ai={{ tong: p.tcf.diem, tong_toi_da: 20, tong_quat: p.tcf.ai?.tong_quat ?? p.tcf.cap }} />}
          <ol className="m-0 mt-3 grid list-none gap-3 p-0">
            {p.cau.map((c, i) => { const tl = chuTraLoi(c.raw); return (
              <li key={c.id} className="border-0 border-t border-solid border-line pt-3 text-sm">
                <p lang="fr" className="m-0 font-semibold text-ink">{i + 1}. {stripHtml(c.de ?? "").slice(0, 400)}</p>
                {tl ? <p lang="fr" className={`m-0 mt-1 whitespace-pre-wrap leading-relaxed ${c.dung === false ? "text-danger" : c.dung ? "text-ok" : "text-ink"}`}>{tl}</p>
                  : <p className={`m-0 mt-1 font-bold ${c.dung ? "text-ok" : "text-soft"}`}>{c.raw == null || c.raw === "" ? tr("Bỏ trống", "Sans réponse", "Blank") : c.dung ? tr("Đúng", "Juste", "Correct") : c.dung === false ? tr("Sai", "Faux", "Wrong") : tr("Đã trả lời", "Répondu", "Answered")}</p>}
                <DiemAI ai={c.ai} />
              </li>); })}
          </ol>
        </section>))}
      {d.ghi_am.length > 0 && (
        <section className="rounded-2xl border border-solid border-line p-4">
          <p className="m-0 text-sm font-extrabold text-ink">{tr("Bản ghi âm", "Enregistrements", "Recordings")}</p>
          <ul className="m-0 mt-2 grid list-none gap-3 p-0">{d.ghi_am.map((g) => <GhiAm key={g.path} g={g} />)}</ul>
        </section>)}
    </>
  );
}
function GhiAm({ g }) {
  const [url, setUrl] = useState(null);
  const mo = async () => setUrl((await duongNghe(g.path)) ?? false);
  return (
    <li className="text-sm">
      {url ? <audio controls autoPlay src={url} className="h-10 w-full max-w-md" /> : <button type="button" onClick={mo} className={NUT_PHU}><Mic size={15} /> {tr("Nghe bản ghi", "Écouter", "Listen")} {ngayGio(g.luc)}</button>}
      {url === false && <span className="ml-2 font-semibold text-danger">{tr("Không mở được bản ghi.", "Enregistrement introuvable.", "Couldn't open it.")}</span>}
      {g.ai?.chep_loi && <p lang="fr" className="m-0 mt-2 whitespace-pre-wrap leading-relaxed text-ink">{g.ai.chep_loi}</p>}
      <DiemAI ai={g.ai?.ket_qua && { ...g.ai.ket_qua, tong_toi_da: g.ai.ket_qua.diem != null && typeof g.ai.ket_qua.diem !== "object" ? 10 : null }} />
    </li>
  );
}

function NhanXet({ bai, h, onLuu }) {
  const nx = h.nhan_xet;
  const [chu, setChu] = useState(nx?.teacher_feedback ?? "");
  const [diem, setDiem] = useState(nx?.teacher_override_score ?? "");
  const [max, setMax] = useState(nx?.teacher_override_max ?? (h.tt?.tong || 25));
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);
  const luu = async (e) => {
    e.preventDefault(); if (dang) return;
    const d = String(diem).trim() === "" ? null : Number(String(diem).replace(",", "."));
    if (d !== null && !Number.isFinite(d)) { setBao({ loi: tr("Điểm phải là một con số.", "La note doit être un nombre.", "The score must be a number.") }); return; }
    setDang(true); setBao(null);
    const r = await goiLop("gv_nhan_xet", { p_id: bai.id, p_hs: h.id, p_feedback: chu, p_score: d, p_max: d === null ? null : Number(max) });
    setDang(false);
    if (r.ok) { setBao({ xong: tr("Đã gửi nhận xét cho học viên.", "Commentaire envoyé à l'élève.", "Feedback sent to the student.") }); onLuu(); } else setBao({ loi: r.thongBao });
  };
  return (
    <form onSubmit={luu} className="grid gap-3 rounded-2xl bg-surface2 p-4">
      <Nhan ten={tr("Nhận xét của bạn", "Votre commentaire", "Your feedback")}><textarea rows={3} maxLength={4000} value={chu} onChange={(e) => setChu(e.target.value)} className={`${O_NHAP} !bg-surface`} /></Nhan>
      <div className="flex flex-wrap items-end gap-3">
        <Nhan ten={tr("Điểm bạn chấm (không bắt buộc)", "Votre note (facultatif)", "Your score (optional)")}>
          <span className="flex items-center gap-2 text-sm font-bold text-ink"><input inputMode="decimal" value={diem} onChange={(e) => setDiem(e.target.value)} className={`${O_NHAP} !w-20 !bg-surface`} />/<input inputMode="decimal" aria-label={tr("Thang điểm", "Barème", "Out of")} value={max} onChange={(e) => setMax(e.target.value)} className={`${O_NHAP} !w-20 !bg-surface`} /></span>
        </Nhan>
        <button type="submit" disabled={dang} className={NUT}>{dang && <Loader2 size={15} className="mcf-spin" />}{tr("Gửi nhận xét", "Envoyer", "Send feedback")}</button>
      </div>
      <Bao bao={bao} />
    </form>
  );
}
