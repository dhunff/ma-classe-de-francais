import React, { useEffect, useMemo, useState } from "react";
import { Check, Save, Loader2, X, ArrowLeft, CheckCheck, AlertTriangle, Tags } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { TheTrong, DaiLoc } from "../../shared/TheNoiDung.jsx";
import { mucCap, OCapGon, O_TimNhanh, PhuongAnGon, ThanhChonLo, THE_QT, THE_QT_GON } from "../../shared/TheQuanTri.jsx";
import { DaiKetQua, NUT_LO, NUT_LO_PHU, OChon, useChayLo, useChonLo } from "../../shared/chayLo.jsx";
import { chuanTim } from "../../shared/timKiemLuat.js";
import { choTrong } from "../../shared/choTrong.jsx";
import { dapAnCuaCau } from "../../shared/goiY.js";
import { DIEM_KIEN_THUC, NHOM_DIEM, SO_DIEM_TOI_DA } from "../../shared/diemKienThuc.js";
import { dsBaiNhanCau, nhanCauCuaBai, luuNhanCau, duyetNhanCauBai } from "../../shared/nhanCauDuLieu.js";

/* « Nhãn câu hỏi » (08/12, Phần E2, migration 265).
 *
 * Mỗi câu: kỹ năng, trình độ, 1 đến 2 điểm kiến thức (danh sách ở shared/diemKienThuc.js). Nhãn do
 * máy hoặc Claude gắn nằm ở « nháp » và chưa dùng cho học sinh; giáo viên sửa rồi « Duyệt » từng câu
 * hoặc « Duyệt cả bài » (chỉ duyệt câu đã đủ nhãn). Câu được đánh dấu « lệch trình độ » là câu người gắn
 * thấy dễ hoặc khó hẳn so với trình độ của bài.
 * 28/12: « Duyệt hết bài đã có nhãn » chạy lần lượt từng bài bằng đúng RPC của « Duyệt cả bài », nên câu thiếu
 * nhãn vẫn nằm lại ở nháp. */

const KY_NANG = () => [
  ["CO", tr("Nghe", "Compréhension orale", "Listening")],
  ["CE", tr("Đọc", "Compréhension écrite", "Reading")],
  ["PE", tr("Viết", "Production écrite", "Writing")],
  ["PO", tr("Nói", "Production orale", "Speaking")],
  ["MS", tr("Ngữ pháp, từ vựng", "Structures de la langue", "Grammar, vocabulary")],
];
const CAP = ["A0", "A1", "A2", "B1", "B2", "C1", "C2"];
const TEN_NHOM = () => ({
  ngu_phap: tr("Ngữ pháp", "Grammaire", "Grammar"),
  tu_vung: tr("Từ vựng", "Vocabulaire", "Vocabulary"),
  hieu: tr("Hiểu (Nghe, Đọc)", "Compréhension", "Comprehension"),
  viet: tr("Viết", "Écrit", "Writing"),
  noi: tr("Nói", "Oral", "Speaking"),
});
const tenDiem = (ma) => {
  const d = DIEM_KIEN_THUC.find((x) => x.ma === ma);
  return d ? tr(d.vi, d.fr, d.en) : ma;
};

function TheCau({ c, onLuu }) {
  const [kn, setKn] = useState(c.ky_nang ?? "");
  const [cap, setCap] = useState(c.cap ?? "");
  const [diem, setDiem] = useState(() => (Array.isArray(c.diem) ? c.diem : []));
  const [dang, setDang] = useState("");
  const [loi, setLoi] = useState("");
  const dapAn = dapAnCuaCau(c.type, c.answer_key, c.options);
  const daDuyet = c.trang_thai === "duyet";
  const nhom = TEN_NHOM();

  const them = (ma) => { if (ma && !diem.includes(ma) && diem.length < SO_DIEM_TOI_DA) { setDiem([...diem, ma]); setLoi(""); } };
  const luu = async (trangThai) => {
    if (trangThai === "duyet" && (!kn || diem.length < 1)) {
      setLoi(tr("Cần kỹ năng và ít nhất một điểm kiến thức.", "Il faut une compétence et au moins un point.", "A skill and at least one point are needed."));
      return;
    }
    setDang(trangThai); setLoi("");
    try {
      const d = await luuNhanCau(c.question_id, { ky_nang: kn, cap, diem }, trangThai);
      onLuu({ ...c, ky_nang: d.ky_nang, cap: d.cap, diem: d.diem, trang_thai: d.trang_thai, nguon: "giao_vien" });
    } catch (e) {
      setLoi(tr("Chưa lưu được: ", "Échec de l'enregistrement : ", "Could not save: ") + (e?.message || e));
    }
    setDang("");
  };

  const o = "h-8 min-w-0 cursor-pointer rounded-lg border border-solid border-line bg-surface px-2 font-sans text-xs text-ink";
  return (
    <article className={`${THE_QT_GON} min-w-0 p-3.5`}>
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-soft">
        <span className={`rounded-full px-2 py-0.5 ${daDuyet ? "bg-ok-soft text-ink" : "bg-warn-soft text-ink"}`}>
          {daDuyet ? tr("Đã duyệt", "Validé", "Approved") : tr("Nháp", "Brouillon", "Draft")}
        </span>
        <span className="rounded-full bg-surface2 px-2 py-0.5">{c.type}</span>
        {c.cap_lech && (
          <span className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-2 py-0.5 text-ink">
            <AlertTriangle size={12} /> {tr("Lệch trình độ bài", "Niveau décalé", "Off-level")}
          </span>
        )}
        {c.type !== "qcm" && dapAn.length > 0 && (
          <span className="ml-auto min-w-0 max-w-full truncate font-normal">{tr("Đáp án:", "Réponse :", "Answer:")} <strong lang="fr" className="rounded-md bg-ok-soft px-2 py-0.5 text-ok">{dapAn.join(" / ")}</strong></span>
        )}
      </div>
      <p lang="fr" className="m-0 mt-2 text-sm font-bold leading-snug text-ink">{choTrong(c.prompt) || <span className="text-soft">{tr("(không có đề riêng)", "(sans énoncé)", "(no prompt)")}</span>}</p>
      {c.type === "qcm" && Array.isArray(c.options) && <PhuongAnGon ds={c.options} dung={Number(c.answer_key?.answer)} />}
      {c.explanation && <p className="m-0 mt-1.5 text-xs leading-relaxed text-soft">{c.explanation}</p>}
      {c.ghi_chu && <p className="m-0 mt-1.5 rounded-xl bg-surface2 px-3 py-1.5 text-xs text-ink">{c.ghi_chu}</p>}

      <div className="mt-2.5 flex flex-wrap items-center gap-2 border-0 border-t border-solid border-line pt-2.5">
        <select value={kn} onChange={(e) => setKn(e.target.value)} aria-label={tr("Kỹ năng", "Compétence", "Skill")} className={o}>
          <option value="">{tr("Kỹ năng: chưa có", "Compétence : aucune", "Skill: none")}</option>
          {KY_NANG().map(([ma, ten]) => <option key={ma} value={ma}>{ten}</option>)}
        </select>
        <select value={cap} onChange={(e) => setCap(e.target.value)} aria-label={tr("Trình độ của câu", "Niveau de la question", "Question level")} className={o}>
          <option value="">{tr("Trình độ: chưa rõ", "Niveau : inconnu", "Level: unknown")}</option>
          {CAP.map((x) => <option key={x} value={x}>{x}</option>)}
        </select>
        {diem.map((ma) => (
          <span key={ma} className="inline-flex items-center gap-1 rounded-full bg-primary-soft py-0.5 pl-2.5 pr-1 text-xs font-semibold text-ink">
            {tenDiem(ma)}
            <button type="button" aria-label={tr("Bỏ nhãn", "Retirer", "Remove")} onClick={() => setDiem(diem.filter((x) => x !== ma))}
              className="grid h-5 w-5 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-soft hover:bg-surface"><X size={12} /></button>
          </span>
        ))}
        {diem.length < SO_DIEM_TOI_DA && (
          <select value="" onChange={(e) => them(e.target.value)} className={`${o} max-w-[200px]`}
            aria-label={tr(`Thêm điểm kiến thức (tối đa ${SO_DIEM_TOI_DA})`, `Ajouter un point (${SO_DIEM_TOI_DA} max)`, `Add a point (max ${SO_DIEM_TOI_DA})`)}>
            <option value="">{tr("+ Điểm kiến thức", "+ Point", "+ Point")}</option>
            {NHOM_DIEM.map((n) => (
              <optgroup key={n} label={nhom[n]}>
                {DIEM_KIEN_THUC.filter((d) => d.nhom === n && !diem.includes(d.ma)).map((d) => (
                  <option key={d.ma} value={d.ma}>{tr(d.vi, d.fr, d.en)}</option>
                ))}
              </optgroup>
            ))}
          </select>
        )}
        <span className="ml-auto flex items-center gap-2">
          <button type="button" onClick={() => luu("nhap")} disabled={!!dang} className={NUT_LO_PHU}>
            {dang === "nhap" ? <Loader2 size={13} className="mcf-spin" /> : <Save size={13} />} {tr("Lưu nháp", "Enregistrer le brouillon", "Save draft")}
          </button>
          <button type="button" onClick={() => luu("duyet")} disabled={!!dang} className={NUT_LO}>
            {dang === "duyet" ? <Loader2 size={13} className="mcf-spin" /> : <Check size={13} />} {tr("Duyệt", "Valider", "Approve")}
          </button>
        </span>
      </div>
      {loi && <p role="alert" className="m-0 mt-2 text-xs font-semibold text-danger">{loi}</p>}
    </article>
  );
}

/* Đề bài soạn trong trình soạn là HTML: chỉ lấy chữ. */
const chuThuan = (h) => String(h ?? "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const maBai = (b) => b.exercise_id;

function ChiTietBai({ exId, thu, onVe, onDoi }) {
  const [d, setD] = useState(thu?.[exId] ?? null);
  const [loi, setLoi] = useState("");
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState("");
  const [loc, setLoc] = useState("tat_ca");
  useEffect(() => {
    if (thu) return;
    nhanCauCuaBai(exId).then(setD).catch((e) => setLoi(String(e?.message || e)));
  }, [exId, thu]);
  const capNhat = (m) => setD((x) => {
    const cau = x.cau.map((y) => (y.question_id === m.question_id ? m : y));
    onDoi?.(exId, cau);
    return { ...x, cau };
  });
  const duyetCa = async () => {
    setDang(true); setBao(""); setLoi("");
    try {
      const r = await duyetNhanCauBai(exId);
      const moi = await nhanCauCuaBai(exId);
      setD(moi); onDoi?.(exId, moi.cau);
      setBao(r.con_thieu
        ? tr(`Đã duyệt ${r.duyet} câu. Còn ${r.con_thieu} câu thiếu nhãn, cần sửa từng câu.`, `${r.duyet} validées. ${r.con_thieu} incomplètes à corriger.`, `${r.duyet} approved. ${r.con_thieu} incomplete to fix.`)
        : tr(`Đã duyệt ${r.duyet} câu.`, `${r.duyet} validées.`, `${r.duyet} approved.`));
    } catch (e) { setLoi(String(e?.message || e)); }
    setDang(false);
  };

  const chua = (d?.cau ?? []).filter((c) => c.trang_thai !== "duyet");
  const thieu = (d?.cau ?? []).filter((c) => !(c.diem ?? []).length);
  const hien = loc === "chua" ? chua : loc === "thieu" ? thieu : d?.cau ?? [];

  return (
    <div>
      <button type="button" onClick={onVe}
        className="inline-flex cursor-pointer items-center gap-1 rounded-full border-0 bg-transparent px-0 py-1 font-sans text-sm font-bold text-primary">
        <ArrowLeft size={16} /> {tr("Danh sách bài", "Liste des exercices", "Exercise list")}
      </button>
      {loi && <p role="alert" className="m-0 mt-3 text-sm font-semibold text-danger">{loi}</p>}
      {!d && !loi && <p className="m-0 mt-4 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>}
      {d && (
        <>
          <div className={`${THE_QT} mt-2 p-3.5`}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <OCapGon cap={d.bai?.level} />
              <div className="min-w-[180px] flex-1">
                <h2 lang="fr" className="m-0 text-base font-extrabold leading-snug text-ink">{d.bai?.title}</h2>
                <p className="m-0 mt-0.5 text-xs text-soft">
                  {[d.bai?.store, d.bai?.co_audio && tr("có audio", "audio", "audio"), d.bai?.co_van_ban && tr("có văn bản", "texte", "text")].filter(Boolean).join(" · ")}
                </p>
              </div>
              <button type="button" onClick={duyetCa} disabled={dang} className={NUT_LO}
                title={tr("Chỉ duyệt câu nháp đã đủ nhãn.", "Seules les questions complètes sont validées.", "Only complete drafts are approved.")}>
                {dang ? <Loader2 size={13} className="mcf-spin" /> : <CheckCheck size={14} />} {tr("Duyệt cả bài", "Tout valider", "Approve all")}
              </button>
            </div>
            {chuThuan(d.bai?.consigne) && <p lang="fr" className="m-0 mt-2 text-xs leading-relaxed text-ink">{chuThuan(d.bai.consigne)}</p>}
            {bao && <p role="status" className="m-0 mt-2 text-xs font-semibold text-ink">{bao}</p>}
          </div>
          <div className="mt-3 flex">
            <DaiLoc chon={loc} onChon={setLoc} muc={[
              ["tat_ca", tr(`Tất cả (${d.cau.length})`, `Toutes (${d.cau.length})`, `All (${d.cau.length})`)],
              ["chua", tr(`Chưa duyệt (${chua.length})`, `À valider (${chua.length})`, `To review (${chua.length})`)],
              ["thieu", tr(`Thiếu điểm KT (${thieu.length})`, `Sans point (${thieu.length})`, `Untagged (${thieu.length})`)]]} />
          </div>
          {hien.length === 0 && <TheTrong Icon={Tags} tieuDe={tr("Không có câu nào ở mục này.", "Aucune question ici.", "No questions here.")} />}
          <div className="mt-3 grid gap-2.5">
            {hien.map((c) => <TheCau key={c.question_id + c.trang_thai} c={c} onLuu={capNhat} />)}
          </div>
        </>
      )}
    </div>
  );
}

export default function DuyetNhanCau({ thu = null }) {
  const [ds, setDs] = useState(thu?.ds ?? null);
  const [loi, setLoi] = useState("");
  const [loc, setLoc] = useState("chua");
  const [tim, setTim] = useState("");
  const [cap, setCap] = useState("");
  const [mo, setMo] = useState(null);
  const [kq, setKq] = useState(null);
  const lo = useChayLo();
  useEffect(() => {
    if (thu) return;
    dsBaiNhanCau().then(setDs).catch((e) => setLoi(String(e?.message || e)));
  }, [thu]);
  const theoTab = useMemo(() => (ds ?? []).filter((b) => loc === "tat_ca" || (loc === "chua" ? b.duyet < b.tong : b.duyet === b.tong)), [ds, loc]);
  const hien = useMemo(() => {
    const q = chuanTim(tim.trim());
    return theoTab.filter((b) => (!cap || b.level === cap) && (!q || chuanTim(b.title).includes(q)));
  }, [theoTab, cap, tim]);
  // Bài còn câu nháp ĐÃ có điểm kiến thức. Câu thiếu nhãn do máy chủ bỏ qua.
  const coTheDuyet = useMemo(() => hien.filter((b) => b.duyet < b.tong && b.co_diem > b.duyet), [hien]);
  const lc = useChonLo(coTheDuyet, maBai);

  const duyetBai = async (b) => {
    const r = thu ? await new Promise((ok) => setTimeout(() => ok({ duyet: b.co_diem - b.duyet, con_thieu: b.tong - b.co_diem }), 400)) : await duyetNhanCauBai(b.exercise_id);
    setDs((x) => x.map((y) => (y.exercise_id === b.exercise_id ? { ...y, duyet: Math.min(y.tong, y.duyet + r.duyet) } : y)));
    return r;
  };
  const duyetLo = async (muc, hoi) => {
    if (!muc.length || lo.dangChay) return;
    const n = muc.length;
    if (hoi && !window.confirm(tr(`Duyệt nhãn của ${n} bài? Chỉ câu đã đủ nhãn được duyệt, câu thiếu nhãn vẫn ở nháp.`, `Valider les étiquettes de ${n} exercices ? Les questions incomplètes restent en brouillon.`, `Approve tags for ${n} exercises? Incomplete questions stay as drafts.`))) return;
    setKq(null);
    let cau = 0, thieu = 0;
    const r = await lo.chay(muc, async (b) => { const x = await duyetBai(b); cau += x.duyet; thieu += x.con_thieu; }, tr("Đang duyệt", "Validation", "Approving"));
    if (!r) return;
    lc.boChon();
    setKq({ ...r, chu: tr(`Đã duyệt ${cau} câu ở ${r.xong} bài.`, `${cau} questions validées dans ${r.xong} exercices.`, `${cau} questions approved in ${r.xong} exercises.`)
      + (thieu ? ` ${tr(`Còn ${thieu} câu thiếu nhãn, cần sửa từng câu.`, `${thieu} incomplètes à corriger.`, `${thieu} incomplete to fix.`)}` : "") });
  };
  const doi = (exId, cau) => setDs((x) => (x ?? []).map((b) => (b.exercise_id !== exId ? b : {
    ...b, duyet: cau.filter((c) => c.trang_thai === "duyet").length, co_diem: cau.filter((c) => (c.diem ?? []).length > 0).length,
  })));
  const LOC = [["chua", tr("Còn câu chưa duyệt", "À valider", "To review")], ["xong", tr("Đã duyệt hết", "Validés", "Done")], ["tat_ca", tr("Tất cả", "Tous", "All")]];

  return (
    <div className="mx-auto max-w-5xl pb-16 font-sans">
      {!mo && <DaiDauTrang kieu="gv_duyet" cam="hoc" gon tieuDe={tr("Nhãn câu hỏi", "Étiquettes des questions", "Question tags")}
        moTa={tr("Mỗi câu mang kỹ năng, trình độ và 1 đến 2 điểm kiến thức. Nhãn nháp do máy gắn chưa được dùng; sau khi duyệt, nhãn sẽ dùng để biết học sinh yếu ở đâu và dẫn tới đúng bài cần học.",
          "Chaque question porte une compétence, un niveau et 1 à 2 points de connaissance. Les brouillons ne sont pas utilisés ; une fois validées, les étiquettes servent à repérer les points faibles et à orienter vers la bonne leçon.",
          "Each question carries a skill, a level and 1 to 2 knowledge points. Drafts are not used; once approved, tags show where students struggle and point them to the right lesson.")} />}
      {mo ? (
        <div className="mt-4"><ChiTietBai exId={mo} thu={thu?.bai} onVe={() => setMo(null)} onDoi={doi} /></div>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <DaiLoc muc={LOC} chon={loc} onChon={(l) => { setLoc(l); setCap(""); }} />
            {theoTab.length > 0 && <DaiLoc muc={mucCap(theoTab)} chon={cap} onChon={setCap} />}
            <O_TimNhanh value={tim} onChange={setTim} placeholder={tr("Tìm theo tên bài", "Rechercher un exercice", "Search exercises")} className="min-w-[180px] flex-1" />
          </div>
          <DaiKetQua kq={kq} ten={(b) => b.title} onDong={() => setKq(null)} />
          {(coTheDuyet.length > 0 || lo.dangChay) && (
            <ThanhChonLo soChon={lc.soChon} tongHien={coTheDuyet.length} onChonHet={lc.chonHet} onBoChon={lc.boChon} dangChay={lo.dangChay} tienDo={lo.tienDo} onDung={lo.dung}>
              {lc.soChon > 0 && <button type="button" onClick={() => duyetLo(lc.daChon, true)} disabled={lo.dangChay} className={NUT_LO}><Check size={13} /> {tr(`Duyệt đã chọn (${lc.soChon})`, `Valider la sélection (${lc.soChon})`, `Approve selected (${lc.soChon})`)}</button>}
              <button type="button" onClick={() => duyetLo(coTheDuyet, true)} disabled={lo.dangChay || !coTheDuyet.length} className={NUT_LO_PHU}><CheckCheck size={14} /> {tr(`Duyệt hết bài đã có nhãn (${coTheDuyet.length})`, `Valider tous les étiquetés (${coTheDuyet.length})`, `Approve all tagged (${coTheDuyet.length})`)}</button>
            </ThanhChonLo>
          )}
          {loi && <p role="alert" className="m-0 mt-4 text-sm font-semibold text-danger">{tr("Không đọc được danh sách: ", "Lecture impossible : ", "Could not load: ")}{loi}</p>}
          {ds == null && !loi && <p className="m-0 mt-6 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>}
          {ds != null && hien.length === 0 && (
            <TheTrong Icon={Tags} tieuDe={tr("Không có bài nào ở mục này.", "Aucun exercice ici.", "No exercises here.")} />
          )}
          <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {hien.slice(0, 200).map((b) => {
              const duyetDuoc = b.duyet < b.tong && b.co_diem > b.duyet;
              return (
                <li key={b.exercise_id} className={`${THE_QT_GON} flex min-w-0 flex-col p-3.5`}>
                  {/* Nút phủ cả thẻ để mở bài; ô chọn và « Duyệt nhanh » nằm trên nó, không lồng nút trong nút. */}
                  <button type="button" onClick={() => setMo(b.exercise_id)} aria-label={b.title} className="absolute inset-0 cursor-pointer rounded-[inherit] border-0 bg-transparent p-0" />
                  <div className="flex items-center gap-2.5">
                    {duyetDuoc && <span className="relative z-10 flex"><OChon checked={lc.co(b)} onChange={() => lc.doi(b)} disabled={lo.dangChay} nhan={b.title} /></span>}
                    <OCapGon cap={b.level} />
                    <div className="min-w-0 flex-1">
                      <p lang="fr" title={b.title} className="m-0 line-clamp-1 text-sm font-extrabold leading-snug text-ink">{b.title}</p>
                      <p className="m-0 truncate text-[11.5px] text-soft">{[b.ky_nang, b.store].filter(Boolean).join(" · ")}</p>
                    </div>
                  </div>
                  <span aria-hidden className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-surface2">
                    <span className={`block h-full rounded-full ${b.duyet >= b.tong ? "bg-ok" : "bg-primary"}`} style={{ width: `${b.tong ? (b.duyet / b.tong) * 100 : 0}%` }} />
                  </span>
                  <div className="mt-1.5 flex min-h-[26px] flex-wrap items-center gap-x-2 text-[11.5px] font-bold text-soft">
                    <span className="tabular-nums">{tr(`${b.duyet}/${b.tong} đã duyệt`, `${b.duyet}/${b.tong} validées`, `${b.duyet}/${b.tong} approved`)}</span>
                    {b.co_diem < b.tong && <span className="text-warn">{tr(`${b.tong - b.co_diem} chưa có điểm`, `${b.tong - b.co_diem} sans point`, `${b.tong - b.co_diem} untagged`)}</span>}
                    {duyetDuoc && (
                      <button type="button" onClick={() => duyetLo([b], false)} disabled={lo.dangChay}
                        className="relative z-10 ml-auto inline-flex h-[26px] cursor-pointer items-center gap-1 rounded-full border border-solid border-line bg-surface px-2.5 font-sans text-[11.5px] font-bold text-primary hover:border-primary disabled:opacity-50"><Check size={12} /> {tr("Duyệt nhanh", "Valider", "Quick approve")}</button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          {hien.length > 200 && <p className="m-0 mt-3 text-xs text-soft">{tr("Chỉ hiện 200 bài đầu: dùng ô tìm để lọc.", "200 premiers affichés : utilisez la recherche.", "First 200 shown: use search.")}</p>}
        </>
      )}
    </div>
  );
}
