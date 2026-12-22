import React, { useEffect, useMemo, useState } from "react";
import { Check, Save, Loader2, X, ArrowLeft, Search, CheckCheck, AlertTriangle, Tags } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { THE_NEN, THE_BAM, OCap, HinhChim, VachCho, TheTrong, DaiLoc, PhuongAnGV } from "../../shared/TheNoiDung.jsx";
import { choTrong } from "../../shared/choTrong.jsx";
import { dapAnCuaCau } from "../../shared/goiY.js";
import { DIEM_KIEN_THUC, NHOM_DIEM, SO_DIEM_TOI_DA } from "../../shared/diemKienThuc.js";
import { dsBaiNhanCau, nhanCauCuaBai, luuNhanCau, duyetNhanCauBai } from "../../shared/nhanCauDuLieu.js";

/* « Nhãn câu hỏi » (08/12, Phần E2, migration 265).
 *
 * Mỗi câu: kỹ năng, trình độ, 1 đến 2 điểm kiến thức (danh sách ở shared/diemKienThuc.js). Nhãn do
 * máy hoặc Claude gắn nằm ở « nháp » và chưa dùng cho học sinh; giáo viên sửa rồi « Duyệt » từng câu
 * hoặc « Duyệt cả bài » (chỉ duyệt câu đã đủ nhãn). Câu được đánh dấu « lệch trình độ » là câu người gắn
 * thấy dễ hoặc khó hẳn so với trình độ của bài. */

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

  return (
    <article className={`${THE_NEN} min-w-0 p-5`}>
      {!daDuyet && <VachCho />}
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
      </div>
      <p lang="fr" className="m-0 mt-3 text-base font-bold leading-snug text-ink">{choTrong(c.prompt) || <span className="text-soft">{tr("(không có đề riêng)", "(sans énoncé)", "(no prompt)")}</span>}</p>
      {c.type === "qcm" && Array.isArray(c.options) && (
        <PhuongAnGV ds={c.options} dung={Number(c.answer_key?.answer)} />
      )}
      {c.type !== "qcm" && dapAn.length > 0 && (
        <p className="m-0 mt-3 text-sm text-soft">{tr("Đáp án:", "Réponse :", "Answer:")} <strong lang="fr" className="rounded-md bg-ok-soft px-2 py-0.5 text-ok">{dapAn.join(" / ")}</strong></p>
      )}
      {c.explanation && <p className="m-0 mt-2 text-sm leading-relaxed text-soft">{c.explanation}</p>}
      {c.ghi_chu && <p className="m-0 mt-2 rounded-2xl bg-surface2 px-3 py-2 text-sm text-ink">{c.ghi_chu}</p>}

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="grid min-w-0 gap-1 text-xs font-bold text-soft">
          {tr("Kỹ năng", "Compétence", "Skill")}
          <select value={kn} onChange={(e) => setKn(e.target.value)}
            className="rounded-2xl border border-solid border-line bg-surface px-3 py-2 font-sans text-sm text-ink">
            <option value="">{tr("(chưa có)", "(aucune)", "(none)")}</option>
            {KY_NANG().map(([ma, ten]) => <option key={ma} value={ma}>{ten}</option>)}
          </select>
        </label>
        <label className="grid min-w-0 gap-1 text-xs font-bold text-soft">
          {tr("Trình độ của câu", "Niveau de la question", "Question level")}
          <select value={cap} onChange={(e) => setCap(e.target.value)}
            className="rounded-2xl border border-solid border-line bg-surface px-3 py-2 font-sans text-sm text-ink">
            <option value="">{tr("(chưa rõ)", "(inconnu)", "(unknown)")}</option>
            {CAP.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-3">
        <p className="m-0 text-xs font-bold text-soft">{tr(`Điểm kiến thức (tối đa ${SO_DIEM_TOI_DA})`, `Points de connaissance (${SO_DIEM_TOI_DA} max)`, `Knowledge points (max ${SO_DIEM_TOI_DA})`)}</p>
        <div className="mt-1 flex flex-wrap gap-2">
          {diem.map((ma) => (
            <span key={ma} className="inline-flex items-center gap-1 rounded-full bg-primary-soft py-1 pl-3 pr-1 text-sm font-semibold text-ink">
              {tenDiem(ma)}
              <button type="button" aria-label={tr("Bỏ nhãn", "Retirer", "Remove")} onClick={() => setDiem(diem.filter((x) => x !== ma))}
                className="grid h-6 w-6 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft hover:bg-surface"><X size={14} /></button>
            </span>
          ))}
          {diem.length < SO_DIEM_TOI_DA && (
            <select value="" onChange={(e) => them(e.target.value)}
              className="min-w-0 rounded-full border border-solid border-line bg-surface px-3 py-1 font-sans text-sm text-ink">
              <option value="">{tr("+ Thêm điểm kiến thức", "+ Ajouter un point", "+ Add a point")}</option>
              {NHOM_DIEM.map((n) => (
                <optgroup key={n} label={nhom[n]}>
                  {DIEM_KIEN_THUC.filter((d) => d.nhom === n && !diem.includes(d.ma)).map((d) => (
                    <option key={d.ma} value={d.ma}>{tr(d.vi, d.fr, d.en)}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          )}
        </div>
      </div>
      {loi && <p role="alert" className="m-0 mt-2 text-sm font-semibold text-danger">{loi}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => luu("duyet")} disabled={!!dang}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-primary px-4 py-2 font-sans text-sm font-bold text-white disabled:opacity-60">
          {dang === "duyet" ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} {tr("Duyệt", "Valider", "Approve")}
        </button>
        <button type="button" onClick={() => luu("nhap")} disabled={!!dang}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-line bg-surface px-4 py-2 font-sans text-sm font-bold text-ink disabled:opacity-60">
          {dang === "nhap" ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} {tr("Lưu nháp", "Enregistrer le brouillon", "Save draft")}
        </button>
      </div>
    </article>
  );
}

function ChiTietBai({ exId, thu, onVe, onDoi }) {
  const [d, setD] = useState(thu?.[exId] ?? null);
  const [loi, setLoi] = useState("");
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState("");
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
          <div className={`${THE_NEN} mt-3 p-5`}>
          <HinhChim Icon={Tags} />
          <div className="flex items-center gap-3.5">
          <OCap cap={d.bai?.level} />
          <div className="min-w-0 flex-1">
          <h2 className="m-0 text-xl font-extrabold leading-snug text-ink">{d.bai?.title}</h2>
          <p className="m-0 mt-1 text-sm text-soft">
            {[d.bai?.level, d.bai?.store, d.bai?.co_audio && tr("có audio", "audio", "audio"), d.bai?.co_van_ban && tr("có văn bản", "texte", "text")].filter(Boolean).join(" · ")}
          </p>
          </div>
          </div>
          {d.bai?.consigne && <p lang="fr" className="m-0 mt-3 text-sm text-ink">{d.bai.consigne}</p>}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={duyetCa} disabled={dang}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-primary px-4 py-2 font-sans text-sm font-bold text-white disabled:opacity-60">
              {dang ? <Loader2 size={15} className="animate-spin" /> : <CheckCheck size={15} />} {tr("Duyệt cả bài", "Tout valider", "Approve all")}
            </button>
            <span className="text-xs text-soft">{tr("Chỉ duyệt câu nháp đã đủ nhãn.", "Seules les questions complètes sont validées.", "Only complete drafts are approved.")}</span>
          </div>
          {bao && <p role="status" className="m-0 mt-2 text-sm font-semibold text-ink">{bao}</p>}
          </div>
          <div className="mt-4 grid gap-4">
            {d.cau.map((c) => <TheCau key={c.question_id + c.trang_thai} c={c} onLuu={capNhat} />)}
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
  const [mo, setMo] = useState(null);
  useEffect(() => {
    if (thu) return;
    dsBaiNhanCau().then(setDs).catch((e) => setLoi(String(e?.message || e)));
  }, [thu]);
  const hien = useMemo(() => {
    const q = tim.trim().toLowerCase();
    return (ds ?? []).filter((b) => (loc === "tat_ca" || (loc === "chua" ? b.duyet < b.tong : b.duyet === b.tong))
      && (!q || String(b.title ?? "").toLowerCase().includes(q)));
  }, [ds, loc, tim]);
  const doi = (exId, cau) => setDs((x) => (x ?? []).map((b) => (b.exercise_id !== exId ? b : {
    ...b, duyet: cau.filter((c) => c.trang_thai === "duyet").length, co_diem: cau.filter((c) => (c.diem ?? []).length > 0).length,
  })));
  const LOC = [["chua", tr("Còn câu chưa duyệt", "À valider", "To review")], ["xong", tr("Đã duyệt hết", "Validés", "Done")], ["tat_ca", tr("Tất cả", "Tous", "All")]];

  return (
    <div className="mx-auto max-w-5xl pb-16">
      {!mo && <DaiDauTrang kieu="gv_duyet" cam="hoc" gon tieuDe={tr("Nhãn câu hỏi", "Étiquettes des questions", "Question tags")}
        moTa={tr("Mỗi câu mang kỹ năng, trình độ và 1 đến 2 điểm kiến thức. Nhãn nháp do máy gắn chưa được dùng; sau khi duyệt, nhãn sẽ dùng để biết học sinh yếu ở đâu và dẫn tới đúng bài cần học.",
          "Chaque question porte une compétence, un niveau et 1 à 2 points de connaissance. Les brouillons ne sont pas utilisés ; une fois validées, les étiquettes servent à repérer les points faibles et à orienter vers la bonne leçon.",
          "Each question carries a skill, a level and 1 to 2 knowledge points. Drafts are not used; once approved, tags show where students struggle and point them to the right lesson.")} />}
      {mo ? (
        <div className="mt-4"><ChiTietBai exId={mo} thu={thu?.bai} onVe={() => setMo(null)} onDoi={doi} /></div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <DaiLoc muc={LOC} chon={loc} onChon={setLoc} />
            <label className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full border border-solid border-line bg-surface px-4 py-2.5 shadow-sm">
              <Search size={15} className="shrink-0 text-soft" />
              <input value={tim} onChange={(e) => setTim(e.target.value)} placeholder={tr("Tìm theo tên bài", "Rechercher un exercice", "Search exercises")}
                className="min-w-0 flex-1 border-0 bg-transparent font-sans text-sm text-ink outline-none" />
            </label>
          </div>
          {loi && <p role="alert" className="m-0 mt-4 text-sm font-semibold text-danger">{tr("Không đọc được danh sách: ", "Lecture impossible : ", "Could not load: ")}{loi}</p>}
          {ds == null && !loi && <p className="m-0 mt-6 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>}
          {ds != null && hien.length === 0 && (
            <TheTrong Icon={Tags} tieuDe={tr("Không có bài nào ở mục này.", "Aucun exercice ici.", "No exercises here.")} />
          )}
          <ul className="m-0 mt-4 grid list-none gap-3 p-0 md:grid-cols-2">
            {hien.slice(0, 200).map((b) => (
              <li key={b.exercise_id} className="min-w-0">
                <button type="button" onClick={() => setMo(b.exercise_id)}
                  className={`${THE_BAM} flex h-full w-full cursor-pointer items-center gap-3.5 p-4 text-left font-sans`}>
                  <OCap cap={b.level} />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm font-extrabold leading-snug text-ink">{b.title}</span>
                    <span className="mt-0.5 block text-xs text-soft">{[b.ky_nang, b.store].filter(Boolean).join(" · ")}</span>
                    <span aria-hidden className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-surface2">
                      <span className={`block h-full rounded-full ${b.duyet >= b.tong ? "bg-ok" : "bg-primary"}`} style={{ width: `${b.tong ? (b.duyet / b.tong) * 100 : 0}%` }} />
                    </span>
                    <span className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-xs font-bold text-soft">
                      <span>{tr(`${b.duyet}/${b.tong} đã duyệt`, `${b.duyet}/${b.tong} validées`, `${b.duyet}/${b.tong} approved`)}</span>
                      {b.co_diem < b.tong && <span className="text-warn">{tr(`${b.tong - b.co_diem} chưa có điểm`, `${b.tong - b.co_diem} sans point`, `${b.tong - b.co_diem} untagged`)}</span>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {hien.length > 200 && <p className="m-0 mt-3 text-xs text-soft">{tr("Chỉ hiện 200 bài đầu: dùng ô tìm để lọc.", "200 premiers affichés : utilisez la recherche.", "First 200 shown: use search.")}</p>}
        </>
      )}
    </div>
  );
}
