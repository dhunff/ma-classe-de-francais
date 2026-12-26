import React, { useEffect, useMemo, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { DaiLoc } from "../../shared/TheNoiDung.jsx";
import ChonNgay from "../../shared/ChonNgay.jsx";
import ChonGio from "../../shared/ChonGio.jsx";
import { goiLop, TEN_CHE_DO, TEN_KY } from "../../shared/kenhLop.js";
import { loadPracticeNhe } from "../../shared/exerciseStore.js";
import { loadExams } from "../../shared/examStore.js";
import { Bao, Hop, Nhan, NUT, O_NHAP } from "./chung.jsx";

/* Giao một bài cho một hay nhiều lớp (26/12): bài luyện, bài ngữ pháp, hoặc đề (cả đề hay một kỹ năng). */
const bo = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase();
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const sauNgay = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };

const napKho = {
  bai: async () => (await loadPracticeNhe()).map((e) => ({ id: e.id, ten: e.title, cap: e.level, phu: (e.skills ?? []).join(", ") })),
  ngu_phap: async () => (await import("../../content/nguPhap/index.js")).TAT_CA.map((b) => ({ id: b.ma, ten: tr(b.ten, b.tenFr, b.tenFr), cap: b.cap, phu: tr(b.tenFr, b.ten, b.ten) })),
  de: async () => (await loadExams()).filter((e) => e.is_published).map((e) => ({ id: e.id, ten: e.title, cap: String(e.level).replace("TCF_TP", "TCF Pháp"), ky: [...new Set(e.sections.map((s) => s.code))] })),
};

export default function GiaoBai({ lopSan, dsLop, onDong, onXong }) {
  const mo = (dsLop ?? []).filter((l) => l.is_active);
  const [loai, setLoai] = useState("bai");
  const [kho, setKho] = useState({});
  const [tim, setTim] = useState("");
  const [cap, setCap] = useState("");
  const [bai, setBai] = useState(null);
  const [ky, setKy] = useState("");
  const [lops, setLops] = useState(() => (lopSan ? [lopSan] : mo.length === 1 ? [mo[0].id] : []));
  const [ten, setTen] = useState("");
  const [ghiChu, setGhiChu] = useState("");
  const [ngay, setNgay] = useState(() => ymd(sauNgay(7)));
  const [gio, setGio] = useState("21:00");
  const [cheDo, setCheDo] = useState("tieu_chuan");
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);

  useEffect(() => {
    if (kho[loai]) return undefined;
    let con = true;
    napKho[loai]().then((ds) => { if (con) setKho((k) => ({ ...k, [loai]: ds })); }, () => { if (con) setKho((k) => ({ ...k, [loai]: "hong" })); });
    return () => { con = false; };
  }, [loai]); // eslint-disable-line react-hooks/exhaustive-deps
  const ds = Array.isArray(kho[loai]) ? kho[loai] : null;
  const caps = useMemo(() => [...new Set((ds ?? []).map((x) => x.cap).filter(Boolean))].sort(), [ds]);
  const hien = useMemo(() => {
    const q = bo(tim).trim().split(/\s+/).filter(Boolean);
    return (ds ?? []).filter((x) => (!cap || x.cap === cap) && q.every((t) => bo(`${x.ten} ${x.phu ?? ""}`).includes(t))).slice(0, 60);
  }, [ds, tim, cap]);
  const chon = (x) => { setBai(x); setKy(""); setTen(x.ten); setBao(null); };
  const doiKy = (k) => { setKy(k); setTen(k ? `${bai.ten} : ${TEN_KY()[k]}` : bai.ten); };

  const giao = async (e) => {
    e.preventDefault(); if (dang) return;
    if (!bai) { setBao({ loi: tr("Chọn một bài trong danh sách trước.", "Choisissez d'abord un exercice.", "Pick an exercise first.") }); return; }
    if (!lops.length) { setBao({ loi: tr("Chọn ít nhất một lớp.", "Choisissez au moins une classe.", "Pick at least one class.") }); return; }
    const han = new Date(`${ngay}T${gio}:00`);
    if (!(han > new Date())) { setBao({ loi: tr("Hạn nộp phải ở tương lai.", "L'échéance doit être à venir.", "The deadline must be in the future.") }); return; }
    setDang(true); setBao(null);
    const r = await goiLop("gv_giao_bai", { p_lops: lops, p_loai: loai, p_ref: String(bai.id), p_title: ten.trim() || bai.ten, p_due_at: han.toISOString(), p_ky_nang: loai === "de" && ky ? ky : null, p_teacher_note: ghiChu, p_recommended_mode: loai === "de" ? cheDo : "tieu_chuan" });
    setDang(false);
    if (r.ok) onXong(r); else setBao({ loi: r.thongBao });
  };

  return (
    <Hop tieuDe={tr("Giao bài", "Donner un devoir", "Assign work")} onDong={onDong} rong="max-w-4xl">
      <form onSubmit={giao} className="grid gap-5 md:grid-cols-2">
        <div className="grid min-w-0 content-start gap-3">
          <DaiLoc muc={[["bai", tr("Bài luyện", "Exercices", "Exercises")], ["ngu_phap", tr("Ngữ pháp", "Grammaire", "Grammar")], ["de", tr("Đề thi thử", "Examens blancs", "Mock exams")]]} chon={loai} onChon={(k) => { setLoai(k); setBai(null); setCap(""); setTim(""); setTen(""); }} />
          <div className="flex gap-2">
            <label className="relative min-w-0 flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-soft" aria-hidden />
              <input value={tim} onChange={(e) => setTim(e.target.value)} aria-label={tr("Tìm bài", "Rechercher", "Search")} placeholder={tr("Tìm theo tên bài", "Rechercher un titre", "Search by title")} className={`${O_NHAP} !pl-9`} /></label>
            <select value={cap} onChange={(e) => setCap(e.target.value)} aria-label={tr("Trình độ", "Niveau", "Level")} className={`${O_NHAP} !w-auto`}><option value="">{tr("Mọi trình độ", "Tous niveaux", "All levels")}</option>{caps.map((c) => <option key={c}>{c}</option>)}</select>
          </div>
          <ul role="listbox" aria-label={tr("Kho bài", "Bibliothèque", "Library")} className="m-0 grid h-64 list-none content-start gap-1 overflow-y-auto rounded-2xl border border-solid border-line p-1.5 md:h-[340px]">
            {kho[loai] === "hong" ? <li className="p-3 text-sm text-danger">{tr("Không tải được kho bài. Đóng hộp này rồi mở lại.", "Bibliothèque indisponible. Rouvrez cette fenêtre.", "Couldn't load the library. Reopen this window.")}</li>
              : !ds ? <li className="p-3 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</li>
              : hien.length === 0 ? <li className="p-3 text-sm text-soft">{tr("Không có bài nào khớp.", "Aucun résultat.", "No matches.")}</li>
              : hien.map((x) => (
                <li key={x.id} role="option" aria-selected={bai?.id === x.id}>
                  <button type="button" onClick={() => chon(x)} className={`w-full cursor-pointer rounded-xl border-0 px-3 py-2 text-left font-sans text-sm ${bai?.id === x.id ? "bg-primary text-on-primary" : "bg-transparent text-ink hover:bg-surface2"}`}>
                    <b>{x.ten}</b><span className={`block text-xs ${bai?.id === x.id ? "text-on-primary" : "text-soft"}`}>{[x.cap, x.phu].filter(Boolean).join(", ")}</span>
                  </button>
                </li>))}
          </ul>
        </div>
        <div className="grid min-w-0 content-start gap-4">
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-1.5 p-0 text-xs font-extrabold text-ink">{tr("Giao cho lớp", "Classes", "Classes")}</legend>
            {mo.length === 0 ? <p className="m-0 text-sm text-soft">{tr("Bạn chưa có lớp nào đang mở.", "Aucune classe ouverte.", "You have no open class.")}</p> : (
              <div className="grid max-h-28 gap-1.5 overflow-y-auto">{mo.map((l) => (
                <label key={l.id} className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink"><input type="checkbox" checked={lops.includes(l.id)} onChange={(e) => setLops((v) => (e.target.checked ? [...v, l.id] : v.filter((i) => i !== l.id)))} />{l.name}</label>))}</div>)}
          </fieldset>
          {loai === "de" && bai && (
            <div className="grid gap-3 sm:grid-cols-2">
              <Nhan ten={tr("Phần thi", "Épreuve", "Section")}><select value={ky} onChange={(e) => doiKy(e.target.value)} className={O_NHAP}><option value="">{tr("Cả đề", "Sujet complet", "Full exam")}</option>{bai.ky.map((k) => <option key={k} value={k}>{TEN_KY()[k] ?? k}</option>)}</select></Nhan>
              <Nhan ten={tr("Cách thi khuyên dùng", "Mode conseillé", "Recommended mode")}><select value={cheDo} onChange={(e) => setCheDo(e.target.value)} className={O_NHAP}>{["tieu_chuan", "giam_sat"].map((m) => <option key={m} value={m}>{TEN_CHE_DO(m)}</option>)}</select></Nhan>
            </div>)}
          <Nhan ten={tr("Tên bài giao", "Titre du devoir", "Assignment title")}><input value={ten} maxLength={200} onChange={(e) => setTen(e.target.value)} className={O_NHAP} /></Nhan>
          <Nhan ten={tr("Lời dặn (không bắt buộc)", "Consigne (facultatif)", "Note (optional)")}><textarea rows={3} maxLength={2000} value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} className={O_NHAP} /></Nhan>
          <div>
            <p className="m-0 mb-1.5 text-xs font-extrabold text-ink">{tr("Hạn nộp", "Échéance", "Deadline")}</p>
            <div className="grid grid-cols-2 gap-2"><ChonNgay className={O_NHAP} value={ngay} onChange={setNgay} min={ymd(new Date())} max={ymd(sauNgay(89))} /><ChonGio className={O_NHAP} value={gio} onChange={setGio} /></div>
          </div>
          <p className="m-0 text-xs leading-relaxed text-soft">{tr("Trong hạn, học viên chưa có VIP vẫn mở được bài này. Lượt AI chấm vẫn tính theo gói của học viên.", "Jusqu'à l'échéance, les élèves sans VIP y ont accès. Les corrections IA suivent leur propre quota.", "Until the deadline, non-VIP students can open it. AI reviews still use their own quota.")}</p>
          <Bao bao={bao} />
          <button type="submit" disabled={dang} className={NUT}>{dang && <Loader2 size={15} className="mcf-spin" />}{tr("Giao bài", "Envoyer", "Assign")}</button>
        </div>
      </form>
    </Hop>
  );
}
