import React, { useEffect, useMemo, useState } from "react";
import { ChevronDown, Check, Loader2, Rocket, BookOpen, Headphones, AlertTriangle } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { loadAssignments } from "../../shared/exerciseStore.js";
import { useT, tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { DaiLoc, TheTrong } from "../../shared/TheNoiDung.jsx";
import { mucCap, OCapGon, O_TimNhanh, ThanhChonLo, THE_QT_GON } from "../../shared/TheQuanTri.jsx";
import { DaiKetQua, NUT_LO, NUT_LO_PHU, OChon, useChayLo, useChonLo } from "../../shared/chayLo.jsx";
import { laNhap } from "../../shared/hangDoiQuanTri.js";
import { chuanTim } from "../../shared/timKiemLuat.js";
import { dsMucLocGT, mucCuaMaBai, nhanBaiGT } from "../../content/giaoTrinh/mucLucGT.js";

/* Duyệt bài nháp (02/10) — /admin/duyet-nhap.
 *
 * Nháp do scripts/nhap/ soạn sẵn: kho 'assignment', tiêu đề « [NHÁP] … »,
 * giao cho người nhận giả `__nhap__` nên học sinh không thấy.
 *
 * Màn này cho giáo viên ĐỌC TRỌN một bài — ngữ liệu, câu hỏi, đáp án tô xanh,
 * lời giải — rồi bấm « Xuất bản ». Xuất bản là RPC `xuat_ban_nhap` (113): một
 * lệnh UPDATE, không đi qua saveExercise (lối đó xoá rồi chèn lại câu hỏi).
 * Máy chủ trả biên nhận; chỉ khi biên nhận nói `store = practice` thì bài mới
 * rời danh sách.
 *
 * Đáp án đọc được ở đây vì loadAssignments() với vai giáo viên gọi
 * get_answer_keys (040). Thiếu đáp án (RPC hỏng) thì màn hình NÓI RA, vì
 * duyệt một bài mà không thấy đáp án là duyệt mù.
 *
 * Muốn SỬA câu chữ thì mở bài trong Thư viện bài tập — màn này chỉ đọc và
 * xuất bản, không dựng lại trình soạn thứ hai.
 *
 * 28/12: thẻ một dòng, lọc theo Giáo trình, xuất bản hàng loạt. Bài THIẾU ĐÁP ÁN không bao giờ được xuất bản từ
 * màn này: khoá ô chọn, khoá nút, và `ghiXuatBan` từ chối lần cuối. Prop `thu` = nháp giả cho /preview.html. */

/* Thiếu đáp án thì học sinh làm đúng vẫn bị chấm sai. Tính cho MỌI bài ngay khi nạp, không đợi mở ra đọc. */
export function baiThieuDapAn(b) {
  const cau = b?.questions || [];
  return cau.length === 0 || cau.some((q) =>
    (q.type === "qcm" && q.answer == null)
    || ((q.type === "fill" || q.type === "conj") && !q.accepted && q.answer == null)
    || ((q.type === "apparier" || q.type === "tableau") && q.answers == null)
    || (q.type === "ordre" && q.__daXao));
}

const tenBai = (b) => String(b.title || "").replace(/^\[NHÁP\]\s*/, "");
const mucGT = (b) => (b.giaoTrinh ? `${b.giaoTrinh.cap}:${b.giaoTrinh.muc ?? mucCuaMaBai(b.giaoTrinh.maBai)}` : "");
const maBai = (b) => b.id;
const THU_TU = ["A1", "A2", "B1", "B2", "B2+", "C1"];
const hangCap = (b) => { const i = THU_TU.indexOf(b.level); return i < 0 ? 99 : i; };

export default function DuyetNhap({ thu = null }) {
  const t = useT();
  const [ds, setDs] = useState(thu);       // null = đang tải, false = lỗi
  const [mo, setMo] = useState(null);
  const [dang, setDang] = useState({});
  const [baoLoi, setBaoLoi] = useState("");
  const [kq, setKq] = useState(null);
  const [cap, setCap] = useState("");
  const [gt, setGt] = useState("");         // "" mọi bài · "gt" mọi bài giáo trình · « A2:cd4 »
  const [tim, setTim] = useState("");
  const lo = useChayLo();

  useEffect(() => {
    if (thu) return;
    loadAssignments().then((bai) => setDs(Array.isArray(bai) ? bai.filter(laNhap) : false)).catch(() => setDs(false));
  }, [thu]);

  const thieu = useMemo(() => new Set((ds || []).filter(baiThieuDapAn).map(maBai)), [ds]);
  const dangLoc = !!(cap || gt || tim.trim());
  const hien = useMemo(() => {
    const q = chuanTim(tim.trim());
    return (ds || []).filter((b) => (!cap || b.level === cap)
      && (!gt || (gt === "gt" ? !!b.giaoTrinh : mucGT(b) === gt))
      && (!q || chuanTim(tenBai(b)).includes(q)))
      .sort((a, b) => hangCap(a) - hangCap(b));
  }, [ds, cap, gt, tim]);
  const hopLe = useMemo(() => hien.filter((b) => !thieu.has(b.id)), [hien, thieu]);
  const lc = useChonLo(hopLe, maBai);
  const boQua = hien.length - hopLe.length;

  // Chỉ mời chọn chủ đề đang có nháp; đổi trình độ thì bỏ chủ đề của trình độ khác.
  const coMuc = useMemo(() => new Set((ds || []).map(mucGT).filter(Boolean)), [ds]);
  const mucLoc = dsMucLocGT(cap, tr).filter(([m]) => coMuc.has(m));
  const doiCap = (c) => { setCap(c); if (c && gt.includes(":") && !gt.startsWith(`${c}:`)) setGt("gt"); };

  /* Ném lỗi khi máy chủ không xác nhận bài đã sang kho luyện tập; bài chỉ rời danh sách khi có biên nhận. */
  const ghiXuatBan = async (b) => {
    if (baiThieuDapAn(b)) throw new Error(tr("Bài thiếu đáp án", "Réponses manquantes", "Missing answers"));
    if (thu) await new Promise((r) => setTimeout(r, 400));
    else {
      const { data, error } = await supabase.rpc("xuat_ban_nhap", { p_id: String(b.id) });
      if (error || !data?.ok || data.store !== "practice") throw new Error(error?.message || data?.loi || "?");
    }
    setDs((x) => x.filter((y) => y.id !== b.id));
    setMo((m) => (m === b.id ? null : m));
  };

  const xuatBan = async (b) => {
    if (dang[b.id] || lo.dangChay) return;
    setDang((d) => ({ ...d, [b.id]: true })); setBaoLoi("");
    try {
      await ghiXuatBan(b);
      setKq({ chu: tr(`Đã xuất bản « ${tenBai(b)} ».`, `« ${tenBai(b)} » publié.`, `"${tenBai(b)}" published.`), loi: [] });
    } catch (e) { setBaoLoi(t("drafts.err", { msg: e.message })); }
    setDang((d) => ({ ...d, [b.id]: false }));
  };

  const xuatBanLo = async (bai, boQuaThieu) => {
    if (!bai.length || lo.dangChay) return;
    const n = bai.length;
    const hoi = tr(`Đưa ${n} bài vào Thư viện luyện tập? Học sinh sẽ thấy ngay.`, `Publier ${n} exercices dans la bibliothèque ? Les élèves les verront aussitôt.`, `Publish ${n} exercises to the practice library? Students will see them right away.`)
      + (boQuaThieu ? `\n\n${tr(`Bỏ qua ${boQuaThieu} bài thiếu đáp án.`, `${boQuaThieu} sans réponses seront ignorés.`, `${boQuaThieu} without answers will be skipped.`)}` : "");
    if (!window.confirm(hoi)) return;
    setBaoLoi(""); setKq(null);
    const r = await lo.chay(bai, ghiXuatBan, tr("Đang xuất bản", "Publication", "Publishing"));
    if (!r) return;
    lc.boChon();
    setKq({ ...r, chu: tr(`Đã xuất bản ${r.xong} bài vào Thư viện luyện tập.`, `${r.xong} exercices publiés.`, `${r.xong} exercises published.`) });
  };

  const o = "h-9 min-w-0 max-w-full cursor-pointer rounded-full border border-solid border-line bg-surface px-3 font-sans text-xs font-bold text-ink sm:text-sm";
  return (
    <div className="mx-auto max-w-5xl pb-16 font-sans">
      <DaiDauTrang kieu="gv_duyet" cam="ok" gon tieuDe={t("nav.drafts")} moTa={t("drafts.subtitle")} />

      {ds === null ? (
        <div className="space-y-2">{[0, 1, 2].map((i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-surface2" />)}</div>
      ) : ds === false ? (
        <p className="text-sm text-danger">{t("drafts.load_error")}</p>
      ) : (
        <>
          {ds.length > 0 && (
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <DaiLoc muc={mucCap(ds)} chon={cap} onChon={doiCap} />
              <select value={gt} onChange={(e) => setGt(e.target.value)} aria-label={tr("Giáo trình / Chủ đề", "Parcours / Thème", "Course / Topic")} className={o}>
                <option value="">{tr("Tất cả bài", "Tous les exercices", "All exercises")}</option>
                <option value="gt" disabled={!coMuc.size}>{tr("Chỉ bài Giáo trình", "Parcours seulement", "Course exercises only")}</option>
                {mucLoc.map(([m, nhan]) => <option key={m} value={m}>{nhan}</option>)}
              </select>
              <O_TimNhanh value={tim} onChange={setTim} placeholder={tr("Tìm theo tiêu đề", "Rechercher un titre", "Search titles")} className="min-w-[180px] flex-1" />
            </div>
          )}
          <DaiKetQua kq={kq} ten={tenBai} onDong={() => setKq(null)} />
          {baoLoi && <p className="m-0 mb-3 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-semibold text-danger" role="alert">{baoLoi}</p>}

          {(hien.length > 0 || lo.dangChay) && (
            <ThanhChonLo soChon={lc.soChon} tongHien={hopLe.length} onChonHet={lc.chonHet} onBoChon={lc.boChon}
              dangChay={lo.dangChay} tienDo={lo.tienDo} onDung={lo.dung}>
              {lc.soChon > 0 && (
                <button type="button" onClick={() => xuatBanLo(lc.daChon, 0)} disabled={lo.dangChay} className={NUT_LO}>
                  <Rocket size={13} /> {tr(`Xuất bản đã chọn (${lc.soChon})`, `Publier la sélection (${lc.soChon})`, `Publish selected (${lc.soChon})`)}
                </button>
              )}
              <button type="button" onClick={() => xuatBanLo(hopLe, boQua)} disabled={lo.dangChay || !hopLe.length} className={NUT_LO_PHU}>
                {dangLoc
                  ? tr(`Xuất bản tất cả đang lọc (${hopLe.length})`, `Publier tous les filtrés (${hopLe.length})`, `Publish all filtered (${hopLe.length})`)
                  : tr(`Xuất bản tất cả nháp (${hopLe.length})`, `Publier tous les brouillons (${hopLe.length})`, `Publish all drafts (${hopLe.length})`)}
              </button>
            </ThanhChonLo>
          )}

          {!ds.length ? <TheTrong Icon={Check} tieuDe={t("drafts.empty")} />
            : !hien.length ? <TheTrong Icon={BookOpen} tieuDe={tr("Không có nháp nào khớp bộ lọc.", "Aucun brouillon ne correspond.", "No drafts match the filter.")} /> : (
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {hien.map((b) => {
                const ten = tenBai(b), la = thieu.has(b.id), dangMo = mo === b.id;
                const chip = "inline-flex items-center gap-1 rounded-full bg-surface2 px-2 py-0.5 font-bold";
                return (
                  <li key={b.id} className={THE_QT_GON}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-2.5">
                      <OChon checked={lc.co(b) && !la} onChange={() => lc.doi(b)} disabled={la || lo.dangChay} nhan={ten}
                        title={la ? tr("Thiếu đáp án, không xuất bản được", "Réponses manquantes", "Missing answers") : undefined} />
                      <OCapGon cap={b.level} />
                      <div className="min-w-[180px] flex-1">
                        <p lang="fr" title={ten} className="m-0 truncate text-sm font-extrabold text-ink">{ten}</p>
                        <p className="m-0 mt-0.5 flex flex-wrap items-center gap-1.5 text-[11.5px] text-soft">
                          <span>{[(b.skills || []).join(", "), t("drafts.q_count", { n: b.questions?.length || 0 })].filter(Boolean).join(" · ")}</span>
                          {b.readingText && <span className={chip}><BookOpen size={11} /> {tr("Văn bản", "Texte", "Text")}</span>}
                          {b.audioUrl && <span className={chip}><Headphones size={11} /> Audio</span>}
                          {b.giaoTrinh && <span className="rounded-full bg-primary-soft px-2 py-0.5 font-bold text-primary">{nhanBaiGT(b.giaoTrinh, tr)}</span>}
                          {la && <span className="inline-flex items-center gap-1 rounded-full bg-warn-soft px-2 py-0.5 font-bold text-ink"><AlertTriangle size={11} /> {tr("Thiếu đáp án", "Réponses manquantes", "Missing answers")}</span>}
                        </p>
                      </div>
                      <div className="ml-auto flex shrink-0 items-center gap-2">
                        <button type="button" onClick={() => setMo(dangMo ? null : b.id)} aria-expanded={dangMo} className={NUT_LO_PHU}>
                          {dangMo ? tr("Đóng đề", "Fermer", "Close") : tr("Xem đề", "Voir", "View")} <ChevronDown size={14} className={`transition-transform ${dangMo ? "rotate-180" : ""}`} />
                        </button>
                        <button type="button" onClick={() => xuatBan(b)} disabled={la || !!dang[b.id] || lo.dangChay} className={NUT_LO}>
                          {dang[b.id] ? <Loader2 size={13} className="mcf-spin" /> : <Rocket size={13} />} {t("drafts.publish")}
                        </button>
                      </div>
                    </div>
                    {dangMo && <XemBai b={b} t={t} />}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

/* Xem trọn một bài: ngữ liệu, câu hỏi, đáp án tô xanh, lời giải. */
function XemBai({ b, t }) {
  return (
    <div className="border-0 border-t border-solid border-line bg-surface2/40 p-3.5">
      {baiThieuDapAn(b) && <p className="m-0 mb-3 rounded-xl bg-warn-soft px-3 py-2 text-sm font-semibold text-ink">{t("drafts.no_keys")}</p>}
      {/* consigne có thể là HTML từ trình soạn (giống ExamMode) — dựng dạng chữ
          thô sẽ in ra thẻ <p> nguyên văn. */}
      {b.consigne && <div className="mb-3 text-sm italic text-soft" dangerouslySetInnerHTML={{ __html: b.consigne }} />}
      {b.readingText && (
        <div className="mb-4 rounded-xl border border-solid border-line bg-surface p-3.5 text-sm leading-relaxed text-ink">
          <p className="m-0 mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-soft"><BookOpen size={13} />{t("drafts.text")}</p>
          {/* Ngữ liệu do chính dự án soạn (scripts/nhap), chỉ giáo viên thấy màn này. */}
          <div lang="fr" dangerouslySetInnerHTML={{ __html: b.readingText }} />
        </div>
      )}
      <ol className="m-0 flex list-none flex-col gap-2 p-0">
        {(b.questions || []).map((q, so) => (
          <li key={q.id} className="flex items-start gap-2.5 rounded-xl border border-solid border-line bg-surface p-2.5 text-xs sm:text-sm text-ink">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-lg bg-primary-soft text-xs font-extrabold text-primary">{so + 1}</span>
            <div className="min-w-0 flex-1">
            <p className="m-0 font-semibold" lang="fr">{q.prompt}</p>
            {q.type === "qcm" ? (
              <ul className="m-0 mt-1 flex list-none flex-wrap gap-1.5 p-0">
                {(q.options || []).map((o, i) => (
                  <li key={i} className={`rounded-lg px-2.5 py-1 text-xs ${i === q.answer ? "bg-ok-soft font-bold text-ok" : "bg-surface2 text-soft"}`}>
                    {i === q.answer && <Check size={11} className="mr-1 inline" />}{o}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 mt-1 text-xs"><span className="rounded-lg bg-ok-soft px-2.5 py-1 font-bold text-ok">{String(q.accepted ?? q.answer ?? "—").split("|").join(" / ")}</span></p>
            )}
            {q.explanation && <p className="m-0 mt-1 text-xs text-soft">{q.explanation}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
