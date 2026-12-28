import React, { useEffect, useMemo, useState } from "react";
import { Check, CheckCheck, Ban, Save, Loader2, Plus, X, Lightbulb, Pencil } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { TheTrong, DaiLoc } from "../../shared/TheNoiDung.jsx";
import { mucCap, OCapGon, O_TimNhanh, PhuongAnGon, ThanhChonLo, THE_QT_GON } from "../../shared/TheQuanTri.jsx";
import { DaiKetQua, NUT_LO, NUT_LO_PHU, OChon, useChayLo, useChonLo } from "../../shared/chayLo.jsx";
import { choTrong } from "../../shared/choTrong.jsx";
import { chuanTim } from "../../shared/timKiemLuat.js";
import { dsGoiYGiaoVien, luuGoiY } from "../../shared/goiYDuLieu.js";
import { SO_BUOC_TOI_DA, DO_DAI_BUOC_TOI_DA, buocLoDapAn, kiemBuoc, dapAnCuaCau } from "../../shared/goiY.js";

/* « Duyệt gợi ý » (07/12, Phần D chặng 6, migration 259).
 *
 * Bản nháp do máy soạn (scripts/goi-y) nằm ở trạng thái « nháp »: học sinh KHÔNG thấy. Giáo viên đọc
 * câu hỏi + đáp án, sửa từng bước, rồi « Duyệt » (học sinh thấy) hoặc « Bỏ ». Bước chứa nguyên đáp án
 * thì không duyệt được: màn hình báo trước, máy chủ cũng từ chối (GOI_Y_LO_DAP_AN).
 *
 * 28/12: thẻ đóng sẵn ở chế độ đọc, chỉ mở khung sửa khi bấm hoặc khi gợi ý có lỗi. Duyệt hàng loạt chỉ lấy bản nháp
 * hợp lệ, dùng NỘI DUNG ĐÃ LƯU; thẻ đang sửa dở bị loại khỏi lô để không duyệt nhầm bản cũ. */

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

const buocCua = (r) => (Array.isArray(r.buoc) ? r.buoc : []).map(String);
/* Kiểm bản ĐÃ LƯU của một gợi ý: { k, lo, hopLe }. */
function xetGoiY(r, buoc = buocCua(r)) {
  const k = kiemBuoc(buoc);
  const lo = k.sach ? buocLoDapAn(k.sach, dapAnCuaCau(r.type, r.answer_key, r.options)) : -1;
  return { k, lo, hopLe: !k.loi && lo === -1 };
}
const loiGhi = (e) => (String(e?.message || e).includes("GOI_Y_LO_DAP_AN")
  ? tr("Máy chủ từ chối: một bước chứa đáp án.", "Refusé : une étape contient la réponse.", "Rejected: a step contains the answer.")
  : tr("Chưa lưu được: ", "Échec de l'enregistrement : ", "Could not save: ") + (e?.message || e));
const maCau = (r) => r.question_id;
const tenCau = (r) => `${r.title}: ${r.prompt}`;

function TheGoiY({ r, ghi, onDo, chonDuoc, chon, onChon, khoa }) {
  const [buoc, setBuoc] = useState(() => buocCua(r));
  const [dang, setDang] = useState("");
  const [loi, setLoi] = useState("");
  const [nhan, mau] = (TRANG_THAI[r.trang_thai] ?? TRANG_THAI.nhap)();
  const dapAn = dapAnCuaCau(r.type, r.answer_key, r.options);
  const { k, lo } = xetGoiY(r, buoc);
  const [dangSua, setDangSua] = useState(lo >= 0 || !!k.loi);
  const daDoi = buoc.join("\n") !== buocCua(r).join("\n");
  useEffect(() => { onDo(r.question_id, daDoi); }, [daDoi]); // eslint-disable-line react-hooks/exhaustive-deps

  const luu = async (trangThai) => {
    if (k.loi) { setLoi(LOI[k.loi]()); setDangSua(true); return; }
    if (trangThai === "duyet" && lo >= 0) { setLoi(tr(`Bước ${lo + 1} chứa nguyên đáp án.`, `L'étape ${lo + 1} contient la réponse.`, `Step ${lo + 1} contains the answer.`)); setDangSua(true); return; }
    setDang(trangThai); setLoi("");
    try {
      const d = await ghi(r, k.sach, trangThai);
      setBuoc((d.buoc ?? k.sach).map(String)); setDangSua(false);
    } catch (e) { setLoi(loiGhi(e)); }
    setDang("");
  };
  const ban = !!dang || khoa;
  const bieu = (ma, Icon) => (dang === ma ? <Loader2 size={13} className="mcf-spin" /> : <Icon size={13} />);

  return (
    <article className={`${THE_QT_GON} min-w-0 p-3.5`}>
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2">
        {onChon && <OChon checked={chon} onChange={onChon} disabled={!chonDuoc || khoa} nhan={tenCau(r)}
          title={chonDuoc ? undefined : tr("Cần sửa hoặc lưu trước khi chọn", "À corriger ou enregistrer d'abord", "Fix or save it first")} />}
        <OCapGon cap={r.level} />
        <div className="flex min-w-[140px] flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span title={r.title} className="min-w-0 max-w-full truncate font-bold text-soft">{r.title}</span>
          <span className={`rounded-full px-2 py-0.5 font-bold ${mau}`}>{nhan}</span>
          {r.nguon === "ai_nhap" && <span className="rounded-full bg-surface2 px-2 py-0.5 font-bold text-soft">{tr("Máy soạn", "Rédigé par la machine", "Machine draft")}</span>}
          {daDoi && <span className="rounded-full bg-warn-soft px-2 py-0.5 font-bold text-ink">{tr("Chưa lưu", "Non enregistré", "Unsaved")}</span>}
        </div>
        <span className="min-w-0 max-w-full truncate text-xs text-soft">{tr("Đáp án:", "Réponse :", "Answer:")} <strong lang="fr" className="rounded-md bg-ok-soft px-2 py-0.5 text-ok">{dapAn.join(" / ") || "?"}</strong></span>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <button type="button" onClick={() => luu("duyet")} disabled={ban} className={NUT_LO}>{bieu("duyet", Check)} {tr("Duyệt", "Valider", "Approve")}</button>
          <button type="button" onClick={() => setDangSua(!dangSua)} aria-expanded={dangSua} className={NUT_LO_PHU}><Pencil size={12} /> {dangSua ? tr("Thu gọn", "Réduire", "Collapse") : tr("Sửa", "Modifier", "Edit")}</button>
          <button type="button" onClick={() => luu("bo")} disabled={ban}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border-0 bg-transparent px-2 font-sans text-xs font-bold text-soft hover:bg-surface2 disabled:opacity-50">{bieu("bo", Ban)} {tr("Bỏ", "Écarter", "Reject")}</button>
        </div>
      </div>

      <p lang="fr" className="m-0 mt-2 text-sm font-bold leading-snug text-ink">{choTrong(r.prompt)}</p>
      {r.type === "qcm" && Array.isArray(r.options) && <PhuongAnGon ds={r.options} dung={Number(r.answer_key?.answer)} />}
      {r.explanation && <p className="m-0 mt-1.5 text-xs leading-relaxed text-soft">{r.explanation}</p>}

      {!dangSua ? (
        <button type="button" onClick={() => setDangSua(true)} title={tr("Bấm để sửa các bước", "Cliquer pour modifier", "Click to edit")}
          className="mt-2 block w-full cursor-pointer rounded-xl border-0 bg-surface2/70 px-3 py-2 text-left font-sans text-xs leading-relaxed text-ink hover:bg-surface2">
          {buoc.map((b, i) => <span key={i} className="block"><span aria-hidden className="mr-1 font-extrabold text-soft">{"①②③"[i] ?? "•"}</span>{b}</span>)}
        </button>
      ) : (
        <div className="mt-2 grid gap-2 rounded-xl bg-surface2/70 p-3">
          {buoc.map((b, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="mt-2 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-warn-soft text-[11px] font-extrabold text-ink">{i + 1}</span>
              <textarea value={b} rows={2} maxLength={DO_DAI_BUOC_TOI_DA} aria-label={tr(`Bước ${i + 1}`, `Étape ${i + 1}`, `Step ${i + 1}`)}
                onChange={(e) => { const v = e.target.value; setBuoc((x) => x.map((y, j) => (j === i ? v : y))); setLoi(""); }}
                className={`min-w-0 flex-1 resize-y rounded-xl border border-solid bg-surface px-3 py-2 font-sans text-xs text-ink outline-none focus:border-primary sm:text-sm ${lo === i ? "border-danger" : "border-line"}`} />
              <button type="button" aria-label={tr("Xoá bước", "Supprimer l'étape", "Remove step")} onClick={() => setBuoc((x) => x.filter((_, j) => j !== i))}
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-soft hover:bg-surface"><X size={15} /></button>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            {buoc.length < SO_BUOC_TOI_DA && <button type="button" onClick={() => setBuoc((x) => [...x, ""])} className={NUT_LO_PHU}><Plus size={13} /> {tr("Thêm bước", "Ajouter une étape", "Add a step")}</button>}
            <button type="button" onClick={() => luu("nhap")} disabled={ban} className={NUT_LO_PHU}>{bieu("nhap", Save)} {tr("Lưu nháp", "Enregistrer le brouillon", "Save draft")}</button>
          </div>
        </div>
      )}
      {k.loi && !loi && <p className="m-0 mt-2 text-xs font-semibold text-danger">{LOI[k.loi]()}</p>}
      {lo >= 0 && !loi && <p className="m-0 mt-2 text-xs font-semibold text-danger">{tr(`Bước ${lo + 1} chứa nguyên đáp án: sửa trước khi duyệt.`, `L'étape ${lo + 1} contient la réponse : corrigez avant de valider.`, `Step ${lo + 1} contains the answer: fix it before approving.`)}</p>}
      {loi && <p role="alert" className="m-0 mt-2 text-xs font-semibold text-danger">{loi}</p>}
    </article>
  );
}

export default function DuyetGoiY({ thu = null }) {
  const [ds, setDs] = useState(thu);
  const [loi, setLoi] = useState("");
  const [loc, setLoc] = useState("nhap");
  const [cap, setCap] = useState("");
  const [tim, setTim] = useState("");
  const [dangDo, setDangDo] = useState({});   // question_id → thẻ có chữ chưa lưu
  const [kq, setKq] = useState(null);
  const lo = useChayLo();
  useEffect(() => {
    if (thu) return;
    dsGoiYGiaoVien().then(setDs).catch((e) => setLoi(String(e?.message || e)));
  }, [thu]);

  const theoTab = useMemo(() => (ds ?? []).filter((r) => loc === "tat_ca" || r.trang_thai === loc), [ds, loc]);
  const hien = useMemo(() => {
    const q = chuanTim(tim.trim());
    return theoTab.filter((r) => (!cap || r.level === cap) && (!q || chuanTim(`${r.title} ${r.prompt}`).includes(q)));
  }, [theoTab, cap, tim]);
  const dsHopLe = useMemo(() => hien.filter((r) => r.trang_thai === "nhap" && !dangDo[r.question_id] && xetGoiY(r).hopLe), [hien, dangDo]);
  const lc = useChonLo(dsHopLe, maCau);
  const dem = (tt) => (ds ?? []).filter((r) => r.trang_thai === tt).length;
  const canSua = hien.filter((r) => r.trang_thai === "nhap").length - dsHopLe.length;

  const ghi = async (r, sach, trangThai) => {
    const d = thu ? await new Promise((ok) => setTimeout(() => ok({ buoc: sach, trang_thai: trangThai }), 400)) : await luuGoiY(r.question_id, sach, trangThai);
    setDs((x) => x.map((y) => (y.question_id === r.question_id ? { ...y, buoc: d.buoc, trang_thai: d.trang_thai } : y)));
    return d;
  };
  const chayLo = async (muc, trangThai) => {
    if (!muc.length || lo.dangChay) return;
    const n = muc.length, duyet = trangThai === "duyet";
    const conSua = duyet && muc === dsHopLe && canSua ? `\n\n${tr(`Để lại ${canSua} bản cần sửa tay.`, `${canSua} à corriger resteront ici.`, `${canSua} need manual fixes and will stay.`)}` : "";
    if (!window.confirm((duyet
      ? tr(`Duyệt ${n} gợi ý? Học sinh sẽ thấy ngay.`, `Valider ${n} indices ? Les élèves les verront aussitôt.`, `Approve ${n} hints? Students will see them right away.`)
      : tr(`Bỏ ${n} gợi ý? Bạn vẫn tìm lại được ở mục « Đã bỏ ».`, `Écarter ${n} indices ? Ils restent dans « Écarté ».`, `Reject ${n} hints? They stay under "Rejected".`)) + conSua)) return;
    setKq(null);
    const kqLo = await lo.chay(muc, async (r) => {
      const k = kiemBuoc(buocCua(r));
      if (!xetGoiY(r).hopLe) throw new Error(tr("Gợi ý chưa hợp lệ", "Indice invalide", "Invalid hint"));
      try { await ghi(r, k.sach, trangThai); } catch (e) { throw new Error(loiGhi(e)); }
    }, duyet ? tr("Đang duyệt", "Validation", "Approving") : tr("Đang bỏ", "Rejet", "Rejecting"));
    if (!kqLo) return;
    lc.boChon();
    setKq({ ...kqLo, chu: (duyet
      ? tr(`Đã duyệt ${kqLo.xong} gợi ý.`, `${kqLo.xong} indices validés.`, `${kqLo.xong} hints approved.`)
      : tr(`Đã bỏ ${kqLo.xong} gợi ý.`, `${kqLo.xong} indices écartés.`, `${kqLo.xong} hints rejected.`))
      + (conSua ? ` ${tr(`Còn ${canSua} bản cần sửa tay.`, `${canSua} à corriger à la main.`, `${canSua} still need manual fixes.`)}` : "") });
  };

  const LOC = [...["nhap", "duyet", "bo"].map((tt) => [tt, ds ? `${TRANG_THAI[tt]()[0]} (${dem(tt)})` : TRANG_THAI[tt]()[0]]), ["tat_ca", tr("Tất cả", "Tous", "All")]];
  const coLo = loc === "nhap" && (hien.length > 0 || lo.dangChay);

  return (
    <div className="mx-auto max-w-5xl pb-16 font-sans">
      <DaiDauTrang kieu="gv_duyet" cam="suy-nghi" gon tieuDe={tr("Duyệt gợi ý", "Indices à valider", "Hint review")}
        moTa={tr("Gợi ý mở từng bước khi học sinh bấm « Gợi ý », không bao giờ cho đáp án. Học sinh chỉ thấy gợi ý đã duyệt; trả lời đúng sau khi mở gợi ý được tính là « đúng nhờ gợi ý » và câu đó sẽ quay lại sớm hơn.",
          "Les indices s'ouvrent étape par étape, sans jamais donner la réponse. Les élèves ne voient que les indices validés ; une bonne réponse après un indice compte comme « réussie avec aide » et revient plus tôt en révision.",
          "Hints open one step at a time and never give the answer. Students only see approved hints; a correct answer after a hint counts as \"correct with help\" and comes back sooner for review.")} />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <DaiLoc muc={LOC} chon={loc} onChon={(l) => { setLoc(l); setCap(""); }} />
        {theoTab.length > 0 && <DaiLoc muc={mucCap(theoTab)} chon={cap} onChon={setCap} />}
        <O_TimNhanh value={tim} onChange={setTim} placeholder={tr("Tìm tên bài hoặc nội dung câu", "Rechercher un exercice, une question", "Search exercise or question")} className="min-w-[200px] flex-1" />
      </div>
      <DaiKetQua kq={kq} ten={tenCau} onDong={() => setKq(null)} />
      {coLo && (
        <ThanhChonLo soChon={lc.soChon} tongHien={dsHopLe.length} onChonHet={lc.chonHet} onBoChon={lc.boChon} dangChay={lo.dangChay} tienDo={lo.tienDo} onDung={lo.dung}>
          {lc.soChon > 0 && (
            <>
              <button type="button" onClick={() => chayLo(lc.daChon, "bo")} disabled={lo.dangChay} className={NUT_LO_PHU}><X size={13} /> {tr("Bỏ đã chọn", "Écarter la sélection", "Reject selected")}</button>
              <button type="button" onClick={() => chayLo(lc.daChon, "duyet")} disabled={lo.dangChay} className={NUT_LO}><Check size={13} /> {tr(`Duyệt đã chọn (${lc.soChon})`, `Valider la sélection (${lc.soChon})`, `Approve selected (${lc.soChon})`)}</button>
            </>
          )}
          <button type="button" onClick={() => chayLo(dsHopLe, "duyet")} disabled={lo.dangChay || !dsHopLe.length} className={NUT_LO_PHU}><CheckCheck size={14} /> {tr(`Duyệt hết hợp lệ (${dsHopLe.length})`, `Valider tous les valides (${dsHopLe.length})`, `Approve all valid (${dsHopLe.length})`)}</button>
        </ThanhChonLo>
      )}
      {loi && <p role="alert" className="m-0 mt-4 text-sm font-semibold text-danger">{tr("Không đọc được danh sách: ", "Lecture impossible : ", "Could not load: ")}{loi}</p>}
      {ds == null && !loi && <p className="m-0 mt-6 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>}
      {ds != null && hien.length === 0 && (
        <TheTrong Icon={loc === "nhap" ? Check : Lightbulb}
          tieuDe={theoTab.length ? tr("Không có gợi ý nào khớp bộ lọc.", "Aucun indice ne correspond.", "No hints match the filter.")
            : loc === "nhap" ? tr("Không còn bản nháp nào chờ duyệt.", "Aucun brouillon à valider.", "No drafts waiting.") : tr("Chưa có gợi ý nào ở mục này.", "Aucun indice ici.", "No hints here yet.")} />
      )}
      <div className="grid gap-2.5">
        {hien.map((r) => (
          <TheGoiY key={r.question_id} r={r} ghi={ghi} khoa={lo.dangChay} onDo={(id, co) => setDangDo((x) => (!!x[id] === co ? x : { ...x, [id]: co }))}
            onChon={loc === "nhap" ? () => lc.doi(r) : null} chonDuoc={dsHopLe.includes(r)} chon={dsHopLe.includes(r) && lc.co(r)} />
        ))}
      </div>
    </div>
  );
}
