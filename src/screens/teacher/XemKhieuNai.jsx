import React, { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Check, RotateCcw, ChevronDown, Save, Loader2, Mic, PenLine, Scale } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { OMau, MAU_O, TheTrong, DaiLoc } from "../../shared/TheNoiDung.jsx";
import { O_TimNhanh, THE_QT_GON } from "../../shared/TheQuanTri.jsx";
import { NUT_LO, NUT_LO_PHU } from "../../shared/chayLo.jsx";
import { chuanTim } from "../../shared/timKiemLuat.js";
import { grilleToRubric, rubricCuaPhieu } from "../../shared/grilleRubric.js";
import { BaiVietCoLoi, thangLuyen } from "../practice/LoiVietAI.jsx";
import { chuThuan } from "../../../supabase/functions/_shared/loiViet.js";
import { GRILLE_PO, mucCuaTieuChi } from "../../../supabase/functions/_shared/grillePO.js";
import { KhoiTroiChay } from "../exam/GhiAmBaiNoi.jsx";

/* « Khiếu nại điểm AI » (06/11, giai đoạn 2 chấm AI, migration 196).
 *
 * Học sinh bấm « Tôi thấy điểm này chưa đúng » dưới phiếu AI chấm bài viết. Giáo viên đọc đề, bài
 * (lỗi AI tô sẵn), điểm AI từng tiêu chí, rồi:
 *   · « Giữ nguyên điểm AI »: AI đúng.
 *   · « Lưu điểm chấm lại »: điểm giáo viên từng tiêu chí. Bài thi thử thì điểm này THAY điểm AI.
 * Cả hai là dữ liệu có nhãn người chấm: `npm run check:chamai` dùng chúng để đo AI lệch bao nhiêu.
 *
 * Thang: bài luyện tập dùng thang DELF của trình độ (bỏ « fiche », như máy chủ); bài thi thử dùng
 * thang chuẩn của trình độ. Đề có thang giáo viên tự soạn thì tiêu chí lạ vẫn hiện bằng id, với
 * mức tối đa suy từ phiếu AI.
 *
 * 28/12: mỗi lúc chỉ MỘT khiếu nại mở (`mo` do màn cha giữ); mở ra là hai cột, trái đọc bài, phải chấm. Điểm và ghi
 * chú đang nhập dở vẫn còn khi thu gọn, vì thẻ không bị gỡ. */

const TRANG_THAI = {
  cho: () => [tr("Chờ xem", "À traiter", "Open"), "bg-warn-soft text-warn"],
  giu_nguyen: () => [tr("Giữ nguyên", "Confirmée", "Kept"), "bg-primary-soft text-primary"],
  da_cham_lai: () => [tr("Đã chấm lại", "Revue", "Re-marked"), "bg-ok-soft text-ok"],
};

function thangCua(r) {
  const goc = r.che_do === "exam" ? grilleToRubric(r.level || "B1") : thangLuyen(r.level || "B1");
  const tc = r.ket_qua?.tieu_chi ?? {};
  const theoId = new Map(rubricCuaPhieu(r.level || "B1", tc, goc).criteria.map((c) => [c.id, c]));
  return Object.keys(tc).map((id) => {
    const c = theoId.get(id);
    return c ? { id, name: c.name, name_fr: c.name_fr, max_score: c.max_score, step: c.step ?? 0.5 }
      : { id, name: id, name_fr: "", max_score: Math.max(Number(tc[id]?.diem) || 0, 1), step: 0.5 };
  });
}

const soVN = (n) => (n == null ? "?" : String(n).replace(".", ","));
const HAI_COT = "grid gap-4 border-0 border-t border-solid border-line p-3.5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]";
const NHAN_KHOI = "m-0 mb-1.5 text-xs font-extrabold text-ink";
const phieuAI = (r) => (r.__po ? r.ai_goi_y : r.ket_qua) ?? {};
const maKN = (r) => (r.__po ? `po-${r.attempt_id}` : String(r.id));

/* Dòng đầu của thẻ, chung cho bài viết và phần nói. Nút « Giữ điểm AI » nằm NGOÀI nút mở thẻ. */
function DauKhieuNai({ r, mo, onMo, ten, phu, diemAI, tongAI, dang, onGiu }) {
  const [nhan, mau] = (TRANG_THAI[r.trang_thai] ?? TRANG_THAI.cho)();
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-2.5">
      <button type="button" onClick={onMo} aria-expanded={mo}
        className="flex min-w-0 flex-1 basis-[260px] cursor-pointer items-center gap-3 border-0 bg-transparent p-0 text-left font-sans">
        <OMau mau={r.__po ? MAU_O.tim : MAU_O.cam} Icon={r.__po ? Mic : PenLine} className="h-8 w-8 !rounded-xl [&>svg]:h-4 [&>svg]:w-4" />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-soft">
            <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${mau}`}>{nhan}</span>
            <span className="text-sm font-extrabold text-ink">{r.hoc_sinh || tr("Học sinh", "Élève", "Student")}</span>
            <span>{phu}</span>
            <span lang="fr" className="min-w-0 max-w-full truncate font-bold text-ink">{ten}</span>
            {phieuAI(r).cham_doi?.chua_chac && <span className="inline-flex items-center gap-1 rounded-full bg-warn-soft px-2 py-0.5 text-[11px] font-bold text-ink"><AlertTriangle size={11} /> {tr("AI chấm đôi lệch", "Corrections IA divergentes", "AI markings disagree")}</span>}
          </span>
          {!mo && <span className="mt-0.5 line-clamp-1 text-xs text-soft">« {r.ly_do} »</span>}
        </span>
      </button>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <span className="text-sm font-extrabold tabular-nums text-ink">
          <span className="text-xs font-bold text-soft">AI </span>{soVN(diemAI)}<span className="text-xs font-semibold text-soft">/{soVN(tongAI)}</span>
          {r.trang_thai === "da_cham_lai" && <span className="ml-1.5 text-ok">{tr("GV", "Prof", "Teacher")} {soVN(Number(r.tong_gv))}</span>}
        </span>
        {r.trang_thai === "cho" && !mo && (
          <button type="button" onClick={onGiu} disabled={!!dang} className={NUT_LO_PHU}>
            {dang === "giu_nguyen" ? <Loader2 size={13} className="mcf-spin" /> : <Check size={13} />} {tr("Giữ điểm AI", "Garder la note IA", "Keep AI score")}
          </button>
        )}
        <button type="button" onClick={onMo} aria-label={mo ? tr("Thu gọn", "Réduire", "Collapse") : tr("Mở", "Ouvrir", "Open")}
          className="grid h-8 w-8 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-soft hover:bg-surface2">
          <ChevronDown size={16} className={`transition-transform ${mo ? "rotate-180" : ""}`} />
        </button>
      </div>
    </div>
  );
}

/* Ghi chú và các nút lưu, chung cho hai loại. */
function ChanKhieuNai({ r, ghiChu, setGhiChu, nhac, loi, dang, luu, du = true }) {
  return (
    <>
      <label className="grid gap-1.5">
        <span className="text-xs font-extrabold text-ink">{tr("Ghi chú cho học sinh (không bắt buộc)", "Message à l'élève (facultatif)", "Note to the student (optional)")}</span>
        <textarea value={ghiChu} onChange={(e) => setGhiChu(e.target.value.slice(0, 1000))} rows={2}
          className="w-full resize-y rounded-xl border border-solid border-line bg-surface2 p-2.5 font-sans text-[13px] text-ink" />
      </label>
      {nhac && <p className="m-0 text-[11px] text-soft">{nhac}</p>}
      {loi && <p role="alert" className="m-0 rounded-xl bg-danger-soft p-2.5 text-xs text-danger">{loi}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => luu("da_cham_lai")} disabled={!!dang || !du} className={NUT_LO}>
          {dang === "da_cham_lai" ? <Loader2 size={13} className="mcf-spin" /> : <Save size={13} />} {du ? tr("Lưu điểm chấm lại", "Enregistrer ma note", "Save my score") : tr("Chọn đủ mức mọi tiêu chí", "Notez tous les critères", "Rate every criterion")}
        </button>
        <button type="button" onClick={() => luu("giu_nguyen")} disabled={!!dang} className={NUT_LO_PHU}><Check size={13} /> {tr("Giữ nguyên điểm AI", "Confirmer la note de l'IA", "Keep the AI score")}</button>
        {r.trang_thai !== "cho" && <button type="button" onClick={() => luu("cho")} disabled={!!dang} className={NUT_LO_PHU}><RotateCcw size={13} /> {tr("Mở lại", "Rouvrir", "Reopen")}</button>}
      </div>
    </>
  );
}

function LyDo({ r }) {
  return (
    <div>
      <p className={NHAN_KHOI}>{tr("Học sinh viết", "L'élève écrit", "The student says")} <span className="font-normal text-soft">· {new Date(r.tao_luc).toLocaleString()}</span></p>
      <p className="m-0 border-0 border-l-[3px] border-solid border-primary/40 pl-3 text-[13px] leading-relaxed text-ink">« {r.ly_do} »</p>
    </div>
  );
}

function CoLech({ cd }) {
  if (!cd?.chua_chac) return null;
  return <p className="m-0 rounded-xl bg-warn-soft px-3 py-2 text-xs text-ink">{tr("Máy chủ đã gắn cờ « điểm chưa chắc »: các lượt AI chấm lệch nhau", "Note signalée incertaine : corrections IA divergentes", "Flagged uncertain: AI markings disagreed")} ({(cd.tong_cac_luot ?? []).join(" / ")}).</p>;
}

const hoiGiu = () => window.confirm(tr("Giữ nguyên điểm AI cho bài này?", "Confirmer la note de l'IA pour cette copie ?", "Keep the AI score for this work?"));

function TheKhieuNai({ r, onXong, mo, onMo, gia }) {
  const thang = useMemo(() => thangCua(r), [r]);
  const ai = r.ket_qua?.tieu_chi ?? {};
  const [diem, setDiem] = useState(() => Object.fromEntries(thang.map((c) => [c.id, r.diem_gv?.[c.id] ?? ai[c.id]?.diem ?? 0])));
  const [ghiChu, setGhiChu] = useState(r.ghi_chu_gv ?? "");
  const [dang, setDang] = useState("");
  const [loi, setLoi] = useState("");
  const tongGV = thang.reduce((n, c) => n + (Number(diem[c.id]) || 0), 0);
  const raw = typeof r.raw === "string" ? r.raw : r.raw == null ? "" : String(r.raw);
  const deBai = [chuThuan(r.consigne), chuThuan(r.prompt)].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).join("\n");

  const luu = async (trangThai) => {
    setDang(trangThai); setLoi("");
    if (gia) { onXong(trangThai); return; }
    const { data, error } = await supabase.rpc("xu_ly_khieu_nai", {
      p_id: r.id, p_trang_thai: trangThai,
      p_diem: trangThai === "da_cham_lai" ? Object.fromEntries(thang.map((c) => [c.id, Number(diem[c.id]) || 0])) : null,
      p_thang: trangThai === "da_cham_lai" ? thang : null,
      p_ghi_chu: ghiChu.trim(),
    });
    setDang("");
    if (error || !data?.ok) { setLoi(error?.message ?? tr("Không lưu được.", "Enregistrement impossible.", "Could not save.")); return; }
    onXong();
  };

  return (
    <li className={THE_QT_GON}>
      <DauKhieuNai r={r} mo={mo} onMo={onMo} dang={dang} onGiu={() => hoiGiu() && luu("giu_nguyen")}
        ten={r.tieu_de || tr("Bài viết", "Production écrite", "Writing")} diemAI={r.ket_qua?.tong} tongAI={r.ket_qua?.tong_toi_da}
        phu={`${r.level} · ${r.che_do === "exam" ? tr("Thi thử", "Examen blanc", "Mock exam") : tr("Luyện tập", "Entraînement", "Practice")}`} />
      {loi && !mo && <p role="alert" className="m-0 mx-3.5 mb-3 rounded-xl bg-danger-soft p-2.5 text-xs text-danger">{loi}</p>}

      {mo && (
        <div className={HAI_COT}>
          <div className="grid min-w-0 content-start gap-4 lg:max-h-[460px] lg:overflow-y-auto lg:pr-1">
            <LyDo r={r} />
            <CoLech cd={r.ket_qua?.cham_doi} />
            {deBai && (
              <div>
                <p className="m-0 mb-1.5 text-xs font-extrabold text-ink">{tr("Đề bài", "Consigne", "Task")}</p>
                <p lang="fr" className="m-0 whitespace-pre-line rounded-xl bg-surface2 p-3 text-[13px] leading-relaxed text-ink">{deBai}</p>
              </div>
            )}
            <div>
              <p className="m-0 mb-1.5 text-xs font-extrabold text-ink">{tr("Bài làm (lỗi AI tô sẵn)", "Copie (erreurs relevées par l'IA)", "Text (AI-flagged errors)")}</p>
              <BaiVietCoLoi baiLam={raw} loi={Array.isArray(r.ket_qua?.loi) ? r.ket_qua.loi : []} gon />
            </div>
          </div>
          <div className="grid min-w-0 content-start gap-3">
            <div>
              <p className="m-0 mb-1.5 text-xs font-extrabold text-ink">{tr("Điểm từng tiêu chí", "Note par critère", "Score per criterion")}</p>
              <ul className="m-0 grid list-none gap-1.5 p-0">
                {thang.map((c) => {
                  const t = ai[c.id] ?? {};
                  const biBao = (r.tieu_chi ?? []).includes(c.id);
                  return (
                    <li key={c.id} className={`grid grid-cols-[1fr_auto_auto] items-center gap-3 rounded-xl px-3 py-2 ${biBao ? "bg-warn-soft" : "bg-surface2"}`}>
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-bold text-ink">{c.name}</span>
                        {(t.can_cai_thien || t.nhan_xet) && <span className="block text-[11px] leading-snug text-soft">{t.can_cai_thien || t.nhan_xet}</span>}
                      </span>
                      <span className="text-xs tabular-nums text-soft">AI {t.diem ?? "?"}</span>
                      <label className="flex items-center gap-1 text-xs tabular-nums text-soft">
                        <input type="number" min={0} max={c.max_score} step={c.step} value={diem[c.id]}
                          onChange={(e) => setDiem((x) => ({ ...x, [c.id]: Math.min(c.max_score, Math.max(0, Number(e.target.value))) }))}
                          aria-label={`${c.name}, ${tr("điểm giáo viên", "note du professeur", "teacher score")}`}
                          className="w-16 rounded-lg border border-solid border-line bg-surface px-2 py-1 text-right font-sans text-sm font-bold text-ink" />
                        /{c.max_score}
                      </label>
                    </li>
                  );
                })}
              </ul>
              <p className="m-0 mt-2 text-right text-sm font-extrabold tabular-nums text-ink">{tr("Tổng giáo viên", "Total professeur", "Teacher total")}: {tongGV}</p>
            </div>
            <ChanKhieuNai r={r} ghiChu={ghiChu} setGhiChu={setGhiChu} loi={loi} dang={dang} luu={luu}
              nhac={r.che_do === "exam" && tr("Bài thi thử: « Lưu điểm chấm lại » sẽ thay điểm AI bằng điểm của bạn.", "Examen blanc : votre note remplacera celle de l'IA.", "Mock exam: your score will replace the AI score.")} />
          </div>
        </div>
      )}
    </li>
  );
}

/* ── Khiếu nại phần NÓI thi thử (giai đoạn 5, migration 198) ──
   Giáo viên nghe lại bản ghi (policy bai_noi_giao_vien_doc), đọc bản chép lời có lỗi tô sẵn và độ
   trôi chảy máy đo, rồi chọn lại từng tiêu chí ĐÚNG các mức in trên grille PO. Máy chủ kiểm lại
   bằng _thang_po; « Lưu điểm chấm lại » thay điểm phần nói của lượt thi. */
function TheKhieuNaiPO({ r, onXong, mo, onMo, gia }) {
  const g = GRILLE_PO[r.cap];
  const ai = r.ai_goi_y ?? {};
  const [diem, setDiem] = useState(() => Object.fromEntries((g?.criteres ?? []).map((c) => [c.id, r.diem_gv?.[c.id] ?? ai.diem?.[c.id] ?? null])));
  const [ghiChu, setGhiChu] = useState(r.ghi_chu_gv ?? "");
  const [url, setUrl] = useState(null);
  const [dang, setDang] = useState("");
  const [loi, setLoi] = useState("");
  const tongAi = Object.values(ai.diem ?? {}).reduce((n, x) => n + Number(x || 0), 0);
  const du = (g?.criteres ?? []).every((c) => diem[c.id] != null);
  const tongGV = (g?.criteres ?? []).reduce((n, c) => n + (Number(diem[c.id]) || 0), 0);

  useEffect(() => {
    if (!mo || url !== null) return;
    if (!ai.tep || !r.exam_id || r.__thu) { setUrl(false); return; }
    supabase.storage.from("bai-noi").createSignedUrl(`${r.user_id}/${r.exam_id}/${ai.tep}`, 3600)
      .then(({ data }) => setUrl(data?.signedUrl ?? false), () => setUrl(false));
  }, [mo]); // eslint-disable-line react-hooks/exhaustive-deps

  const luu = async (trangThai) => {
    setDang(trangThai); setLoi("");
    if (gia) { onXong(trangThai); return; }
    const { data, error } = await supabase.rpc("xu_ly_khieu_nai_po", {
      p_attempt: r.attempt_id, p_trang_thai: trangThai,
      p_diem: trangThai === "da_cham_lai" ? diem : null, p_ghi_chu: ghiChu.trim(),
    });
    setDang("");
    if (error || !data?.ok) { setLoi(error?.message ?? tr("Không lưu được.", "Enregistrement impossible.", "Could not save.")); return; }
    onXong();
  };

  return (
    <li className={THE_QT_GON}>
      <DauKhieuNai r={r} mo={mo} onMo={onMo} dang={dang} onGiu={() => hoiGiu() && luu("giu_nguyen")}
        ten={r.tieu_de || tr("Bài nói", "Production orale", "Speaking")} diemAI={tongAi} tongAI={25}
        phu={`${r.cap} · ${tr("Phần nói thi thử", "Oral d'examen blanc", "Mock exam speaking")}`} />
      {loi && !mo && <p role="alert" className="m-0 mx-3.5 mb-3 rounded-xl bg-danger-soft p-2.5 text-xs text-danger">{loi}</p>}

      {mo && (
        <div className={HAI_COT}>
          <div className="grid min-w-0 content-start gap-4 lg:max-h-[460px] lg:overflow-y-auto lg:pr-1">
            <LyDo r={r} />
            <CoLech cd={ai.cham_doi} />
            <div>
              <p className="m-0 mb-1.5 text-xs font-extrabold text-ink">{tr("Bản ghi", "Enregistrement", "Recording")}</p>
              {url ? <audio controls src={url} className="w-full" />
                : url === false || !ai.tep ? <p className="m-0 text-xs text-soft">{tr("Không mở được bản ghi.", "Enregistrement indisponible.", "Recording unavailable.")}</p>
                : <p className="m-0 text-xs text-soft"><Loader2 size={12} className="mcf-spin inline" /> {tr("Đang mở bản ghi…", "Chargement…", "Loading…")}</p>}
            </div>
            {Array.isArray(r.de_boc) && r.de_boc.length > 0 && (
              <div className="grid gap-2">
                {r.de_boc.map((d, i) => (
                  <div key={i} className="rounded-xl bg-surface2 p-3">
                    <p className="m-0 text-[11px] font-extrabold text-soft">{d.phan} · {tr("đề đã bốc", "sujet tiré", "drawn task")} {d.ma}</p>
                    <div lang="fr" className="mt-1 text-[13px] text-ink [&_p]:m-0" dangerouslySetInnerHTML={{ __html: d.html }} />
                  </div>
                ))}
              </div>
            )}
            {ai.chep_loi && (
              <div>
                <p className="m-0 mb-1.5 text-xs font-extrabold text-ink">{tr("Bản chép lời (lỗi AI tô sẵn)", "Transcription (erreurs relevées par l'IA)", "Transcript (AI-flagged errors)")}</p>
                <BaiVietCoLoi baiLam={ai.chep_loi} loi={Array.isArray(ai.loi) ? ai.loi : []} gon />
              </div>
            )}
            <KhoiTroiChay tc={ai.troi_chay} nx={ai.troi_chay_nx} />
          </div>
          <div className="grid min-w-0 content-start gap-3">
            {g && (
              <div>
                <p className="m-0 mb-1.5 text-xs font-extrabold text-ink">{tr("Chấm lại theo grille", "Notation sur la grille", "Re-mark on the grid")} {r.cap}</p>
                <ul className="m-0 grid list-none gap-2 p-0">
                  {g.criteres.map((c) => {
                    const biBao = (r.tieu_chi ?? []).includes(c.id);
                    return (
                      <li key={c.id} className={`rounded-xl px-3 py-2 ${biBao ? "bg-warn-soft" : "bg-surface2"}`}>
                        <p className="m-0 text-[13px] font-bold text-ink">{c.vi} <span className="font-normal text-soft">· AI {ai.diem?.[c.id] ?? "?"}</span></p>
                        {ai.ly_do?.[c.id] && <p className="m-0 text-[11px] text-soft">{ai.ly_do[c.id]}</p>}
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {mucCuaTieuChi(r.cap, c).map((m) => (
                            <button key={m.v} type="button" onClick={() => setDiem((x) => ({ ...x, [c.id]: m.v }))} aria-pressed={diem[c.id] === m.v}
                              title={m.fr ? `${m.fr} · ${m.vi}` : undefined}
                              className={`cursor-pointer rounded-lg border border-solid px-2.5 py-1 font-sans text-xs font-bold tabular-nums ${diem[c.id] === m.v ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink"}`}>
                              {String(m.v).replace(".", ",")}
                            </button>
                          ))}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p className="m-0 mt-2 text-right text-sm font-extrabold tabular-nums text-ink">{tr("Tổng giáo viên", "Total professeur", "Teacher total")}: {String(tongGV).replace(".", ",")}/25</p>
              </div>
            )}
            <ChanKhieuNai r={r} ghiChu={ghiChu} setGhiChu={setGhiChu} loi={loi} dang={dang} luu={luu} du={du}
              nhac={tr("« Lưu điểm chấm lại » thay điểm phần nói của lượt thi bằng điểm của bạn; học sinh không tự chấm đè lên được nữa.", "Votre note remplace celle de l'oral ; l'élève ne peut plus la modifier.", "Your score replaces the speaking score; the student can no longer overwrite it.")} />
          </div>
        </div>
      )}
    </li>
  );
}

/* `thu`: danh sách dựng sẵn cho /preview.html (không gọi mạng). */
export default function XemKhieuNai({ thu }) {
  const [ds, setDs] = useState(thu ?? null);
  const [loi, setLoi] = useState("");
  const [loc, setLoc] = useState("cho");   // cho | xong | tat
  const [loai, setLoai] = useState("");    // "" | pe | po
  const [tim, setTim] = useState("");
  const [moId, setMoId] = useState(null);  // khiếu nại DUY NHẤT đang mở
  const daMoDau = useRef(false);
  /* Vừa tải xong thì mở sẵn mục chờ đầu tiên, đúng một lần: xử lý xong một bài không tự bật bài khác. */
  useEffect(() => {
    if (!ds || daMoDau.current) return;
    daMoDau.current = true;
    const dau = ds.find((r) => r.trang_thai === "cho");
    if (dau) setMoId(maKN(dau));
  }, [ds]);

  const tai = async () => {
    if (thu) return;
    /* Bài viết (196) và phần nói (198) chung một hàng đợi, mới nhất trước. Phần nói đọc hỏng (chưa áp
       198) thì vẫn hiện phần viết. */
    const [viet, noi] = await Promise.all([
      supabase.rpc("ds_khieu_nai", { p_trang_thai: null }),
      supabase.rpc("ds_khieu_nai_po"),
    ]);
    if (viet.error) { setLoi(viet.error.message); setDs([]); return; }
    const gop = [...(viet.data ?? []), ...(noi.error ? [] : (noi.data ?? []).map((x) => ({ ...x, __po: true })))]
      .sort((a, b) => (a.trang_thai === "cho") === (b.trang_thai === "cho") ? new Date(b.tao_luc) - new Date(a.tao_luc) : a.trang_thai === "cho" ? -1 : 1);
    setLoi(""); setDs(gop);
  };
  useEffect(() => { tai(); }, []);

  const q = chuanTim(tim.trim());
  const hien = (ds ?? []).filter((r) => (loc === "tat" ? true : loc === "cho" ? r.trang_thai === "cho" : r.trang_thai !== "cho")
    && (!loai || (loai === "po") === !!r.__po) && (!q || chuanTim(`${r.hoc_sinh ?? ""} ${r.tieu_de ?? ""}`).includes(q)));
  const soCho = (ds ?? []).filter((r) => r.trang_thai === "cho").length;

  return (
    <div className="mx-auto max-w-5xl pb-16 font-sans">
      <DaiDauTrang kieu="gv_duyet" cam="suy-nghi" gon tieuDe={tr("Khiếu nại điểm AI", "Contestations de notes IA", "AI score appeals")}
        moTa={tr("Học sinh thấy điểm AI chấm bài viết chưa đúng. Đọc bài, chấm lại từng tiêu chí hoặc giữ nguyên điểm AI. Mỗi bài bạn xem lại giúp đo độ chính xác của AI.", "Élèves contestant une note de l'IA. Relisez, notez critère par critère ou confirmez. Chaque relecture sert à mesurer la fiabilité de l'IA.", "Students disputing an AI writing score. Review, re-mark per criterion or confirm. Each review helps measure AI accuracy.")} />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <DaiLoc chon={loc} onChon={setLoc} muc={[["cho", ds ? tr(`Chờ xem (${soCho})`, `À traiter (${soCho})`, `Open (${soCho})`) : tr("Chờ xem", "À traiter", "Open")], ["xong", tr("Đã xử lý", "Traitées", "Handled")], ["tat", tr("Tất cả", "Toutes", "All")]]} />
        <DaiLoc chon={loai} onChon={setLoai} muc={[["", tr("Mọi loại", "Tous types", "All types")], ["pe", tr("Bài viết (PE)", "Écrit (PE)", "Writing (PE)")], ["po", tr("Bài nói (PO)", "Oral (PO)", "Speaking (PO)")]]} />
        <O_TimNhanh value={tim} onChange={setTim} placeholder={tr("Tìm học sinh hoặc tên bài", "Rechercher un élève, un exercice", "Search student or exercise")} className="min-w-[180px] flex-1" />
      </div>

      {loi && <p className="m-0 mt-4 rounded-xl bg-danger-soft p-3 text-sm text-danger">{loi}</p>}
      {ds === null ? <p className="m-0 mt-6 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>
        : hien.length === 0 ? <TheTrong Icon={Scale} tieuDe={tr("Không có khiếu nại nào ở mục này.", "Aucune contestation ici.", "No appeals here.")} />
        : (
          <ul className="m-0 grid list-none gap-2.5 p-0">
            {hien.map((r) => {
              const id = maKN(r);
              const xong = thu ? (tt) => setDs((x) => x.map((y) => (maKN(y) === id ? { ...y, trang_thai: tt } : y))) : tai;
              const chung = { r, gia: !!thu, onXong: xong, mo: moId === id, onMo: () => setMoId(moId === id ? null : id) };
              return r.__po ? <TheKhieuNaiPO key={`${id}-${r.trang_thai}`} {...chung} /> : <TheKhieuNai key={`${id}-${r.trang_thai}`} {...chung} />;
            })}
          </ul>
        )}
    </div>
  );
}
