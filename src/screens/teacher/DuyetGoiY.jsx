import React, { useEffect, useState } from "react";
import { Lightbulb, Check, Ban, Save, Loader2, Plus, X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { choTrong } from "../../shared/choTrong.jsx";
import { dsGoiYGiaoVien, luuGoiY } from "../../shared/goiYDuLieu.js";
import { SO_BUOC_TOI_DA, DO_DAI_BUOC_TOI_DA, buocLoDapAn, kiemBuoc, dapAnCuaCau } from "../../shared/goiY.js";

/* « Duyệt gợi ý » (07/12, Phần D chặng 6, migration 259).
 *
 * Bản nháp do máy soạn (scripts/goi-y) nằm ở trạng thái « nháp »: học sinh KHÔNG thấy. Giáo viên đọc
 * câu hỏi + đáp án, sửa từng bước, rồi « Duyệt » (học sinh thấy) hoặc « Bỏ ». Bước chứa nguyên đáp án
 * thì không duyệt được: màn hình báo trước, máy chủ cũng từ chối (GOI_Y_LO_DAP_AN). */

const TRANG_THAI = {
  nhap: () => [tr("Nháp", "Brouillon", "Draft"), "bg-warn-soft text-ink"],
  duyet: () => [tr("Đã duyệt", "Validé", "Approved"), "bg-ok-soft text-ink"],
  bo: () => [tr("Đã bỏ", "Écarté", "Rejected"), "bg-surface2 text-soft"],
};

const LOI = {
  it: () => tr("Cần ít nhất một bước.", "Il faut au moins une étape.", "At least one step is needed."),
  nhieu: () => tr(`Tối đa ${SO_BUOC_TOI_DA} bước.`, `${SO_BUOC_TOI_DA} étapes maximum.`, `${SO_BUOC_TOI_DA} steps at most.`),
  dai: () => tr(`Mỗi bước tối đa ${DO_DAI_BUOC_TOI_DA} ký tự.`, `${DO_DAI_BUOC_TOI_DA} caractères maximum par étape.`, `${DO_DAI_BUOC_TOI_DA} characters max per step.`),
  gach_dai: () => tr("Nội dung học không dùng « — ».", "Pas de « — » dans le contenu.", "No « — » in learning content."),
};

function TheGoiY({ r, onLuu }) {
  const [buoc, setBuoc] = useState(() => (Array.isArray(r.buoc) ? r.buoc : []).map(String));
  const [dang, setDang] = useState("");
  const [loi, setLoi] = useState("");
  const [nhan, mau] = (TRANG_THAI[r.trang_thai] ?? TRANG_THAI.nhap)();
  const dapAn = dapAnCuaCau(r.type, r.answer_key, r.options);
  const k = kiemBuoc(buoc);
  const lo = k.sach ? buocLoDapAn(k.sach, dapAn) : -1;

  const luu = async (trangThai) => {
    if (k.loi) { setLoi(LOI[k.loi]()); return; }
    if (trangThai === "duyet" && lo >= 0) { setLoi(tr(`Bước ${lo + 1} chứa nguyên đáp án.`, `L'étape ${lo + 1} contient la réponse.`, `Step ${lo + 1} contains the answer.`)); return; }
    setDang(trangThai); setLoi("");
    try {
      const d = await luuGoiY(r.question_id, k.sach, trangThai);
      onLuu({ ...r, buoc: d.buoc, trang_thai: d.trang_thai });
    } catch (e) {
      setLoi(String(e?.message || e).includes("GOI_Y_LO_DAP_AN")
        ? tr("Máy chủ từ chối: một bước chứa đáp án.", "Refusé : une étape contient la réponse.", "Rejected: a step contains the answer.")
        : tr("Chưa lưu được: ", "Échec de l'enregistrement : ", "Could not save: ") + (e?.message || e));
    }
    setDang("");
  };

  return (
    <article className="rounded-3xl border border-solid border-line bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-soft">
        <span className={`rounded-full px-2 py-0.5 ${mau}`}>{nhan}</span>
        <span className="min-w-0 truncate">{r.title}</span>
        {r.level && <span className="rounded-full bg-surface2 px-2 py-0.5">{r.level}</span>}
        {r.nguon === "ai_nhap" && <span className="rounded-full bg-surface2 px-2 py-0.5">{tr("Máy soạn", "Rédigé par la machine", "Machine draft")}</span>}
      </div>
      <p lang="fr" className="m-0 mt-3 text-base font-bold leading-snug text-ink">{choTrong(r.prompt)}</p>
      {r.type === "qcm" && Array.isArray(r.options) && (
        <ul className="m-0 mt-2 grid list-none gap-1 p-0 text-sm text-ink" lang="fr">
          {r.options.map((o, j) => (
            <li key={j} className={Number(r.answer_key?.answer) === j ? "font-bold text-ok" : ""}>{String.fromCharCode(65 + j)}. {o}</li>
          ))}
        </ul>
      )}
      <p className="m-0 mt-2 text-sm text-ink">
        <strong>{tr("Đáp án:", "Réponse :", "Answer:")}</strong> <span lang="fr">{dapAn.join(" / ") || "?"}</span>
      </p>
      {r.explanation && <p className="m-0 mt-1 text-sm text-soft">{r.explanation}</p>}

      <div className="mt-4 grid gap-2">
        {buoc.map((b, i) => (
          <div key={i} className="flex items-start gap-2">
            <span className="mt-2 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-warn-soft text-xs font-extrabold text-ink">{i + 1}</span>
            <textarea value={b} rows={2} maxLength={DO_DAI_BUOC_TOI_DA}
              onChange={(e) => { const v = e.target.value; setBuoc((x) => x.map((y, j) => (j === i ? v : y))); setLoi(""); }}
              className={`min-w-0 flex-1 resize-y rounded-2xl border border-solid bg-surface px-3 py-2 font-sans text-sm text-ink outline-none focus:border-primary ${lo === i ? "border-danger" : "border-line"}`} />
            <button type="button" aria-label={tr("Xoá bước", "Supprimer l'étape", "Remove step")} onClick={() => setBuoc((x) => x.filter((_, j) => j !== i))}
              className="mt-1 grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft hover:bg-surface2"><X size={16} /></button>
          </div>
        ))}
        {buoc.length < SO_BUOC_TOI_DA && (
          <button type="button" onClick={() => setBuoc((x) => [...x, ""])}
            className="inline-flex w-fit cursor-pointer items-center gap-1 rounded-full border border-solid border-line bg-surface px-3 py-1 font-sans text-sm font-semibold text-ink hover:bg-surface2">
            <Plus size={14} /> {tr("Thêm bước", "Ajouter une étape", "Add a step")}
          </button>
        )}
      </div>
      {lo >= 0 && <p className="m-0 mt-2 text-sm font-semibold text-danger">{tr(`Bước ${lo + 1} chứa nguyên đáp án: sửa trước khi duyệt.`, `L'étape ${lo + 1} contient la réponse : corrigez avant de valider.`, `Step ${lo + 1} contains the answer: fix it before approving.`)}</p>}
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
        <button type="button" onClick={() => luu("bo")} disabled={!!dang}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-4 py-2 font-sans text-sm font-bold text-soft hover:bg-surface2 disabled:opacity-60">
          {dang === "bo" ? <Loader2 size={15} className="animate-spin" /> : <Ban size={15} />} {tr("Bỏ", "Écarter", "Reject")}
        </button>
      </div>
    </article>
  );
}

export default function DuyetGoiY({ thu = null }) {
  const [ds, setDs] = useState(thu);
  const [loi, setLoi] = useState("");
  const [loc, setLoc] = useState("nhap");
  useEffect(() => {
    if (thu) return;
    dsGoiYGiaoVien().then(setDs).catch((e) => setLoi(String(e?.message || e)));
  }, [thu]);
  const hien = (ds ?? []).filter((r) => loc === "tat_ca" || r.trang_thai === loc);
  const LOC = [["nhap", TRANG_THAI.nhap()[0]], ["duyet", TRANG_THAI.duyet()[0]], ["bo", TRANG_THAI.bo()[0]], ["tat_ca", tr("Tất cả", "Tous", "All")]];

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      <h1 className="m-0 flex items-center gap-2 text-2xl font-extrabold text-ink"><Lightbulb size={24} /> {tr("Duyệt gợi ý", "Indices à valider", "Hint review")}</h1>
      <p className="m-0 mt-2 text-sm leading-relaxed text-soft">
        {tr("Gợi ý mở từng bước khi học sinh bấm « Gợi ý », không bao giờ cho đáp án. Học sinh chỉ thấy gợi ý đã duyệt; trả lời đúng sau khi mở gợi ý được tính là « đúng nhờ gợi ý » và câu đó sẽ quay lại sớm hơn.",
          "Les indices s'ouvrent étape par étape, sans jamais donner la réponse. Les élèves ne voient que les indices validés ; une bonne réponse après un indice compte comme « réussie avec aide » et revient plus tôt en révision.",
          "Hints open one step at a time and never give the answer. Students only see approved hints; a correct answer after a hint counts as \"correct with help\" and comes back sooner for review.")}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {LOC.map(([ma, nhan]) => (
          <button key={ma} type="button" onClick={() => setLoc(ma)}
            className={`cursor-pointer rounded-full border-0 px-3 py-1.5 font-sans text-sm font-bold ${loc === ma ? "bg-primary text-white" : "bg-surface2 text-ink hover:bg-primary-soft"}`}>{nhan}</button>
        ))}
      </div>
      {loi && <p role="alert" className="m-0 mt-4 text-sm font-semibold text-danger">{tr("Không đọc được danh sách: ", "Lecture impossible : ", "Could not load: ")}{loi}</p>}
      {ds == null && !loi && <p className="m-0 mt-6 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>}
      {ds != null && hien.length === 0 && (
        <p className="m-0 mt-6 rounded-2xl bg-surface2 p-4 text-sm text-soft">
          {loc === "nhap" ? tr("Không còn bản nháp nào chờ duyệt.", "Aucun brouillon à valider.", "No drafts waiting.") : tr("Chưa có gợi ý nào ở mục này.", "Aucun indice ici.", "No hints here yet.")}
        </p>
      )}
      <div className="mt-4 grid gap-4">
        {hien.map((r) => (
          <TheGoiY key={r.question_id} r={r} onLuu={(m) => setDs((x) => x.map((y) => (y.question_id === m.question_id ? m : y)))} />
        ))}
      </div>
    </div>
  );
}
