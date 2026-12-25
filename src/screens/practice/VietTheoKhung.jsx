import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { LayoutList, PenLine, Combine } from "lucide-react";
import { KHUNG_THEO_CAP, capCua, kieuMacDinh, soTuToiThieu, demTuKhung, dongTheoDe, khopO } from "../../shared/khungViet.js";
import { KHUNG } from "./khungVietMau.jsx";
import KhungViet from "./KhungViet.jsx";
import { chanDan } from "../../shared/chanDan.js";
import { tr } from "../../shared/i18n.jsx";

/* « Viết tự do » ↔ « Viết theo khung » (22/12, Phần 4, theo chủ dự án).
 *
 * 25/12 (chủ dự án): chỉ hiện khung của ĐÚNG trình độ bài tập, chọn sẵn theo lời đề (shared/khungViet.js), mỗi loại đề
 * viết trong kho có một khung (khungVietMau.jsx). Đề không phải bài viết (viết lại câu, nối câu) thì không có khung.
 * Trình bày như tờ giấy thi: lề đỏ bên trái ghi số phần, dòng kẻ để viết, mẫu câu là chữ bấm được.
 *
 * « Ghép thành bài » nối các ô vào bài rồi trở về Viết tự do để sửa lần cuối. Bài nộp VẪN là một văn bản HTML như
 * KhungViet (không đổi gì ở đường chấm). Các ô nhớ ở localStorage theo `khoaNhap` (chỉ trên máy này). Đổi khung hay mở
 * nháp cũ có nhiều ô hơn thì chữ dư dồn vào ô cuối (khopO), không mất. */

const thoat = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const veHtml = (txt) => thoat(txt).replace(/\n/g, "<br>");
const LA_MA = ["I", "II", "III", "IV", "V", "VI"];

const docNhap = (k) => { try { return JSON.parse(localStorage.getItem(`mcf-khung:${k}`) || "null"); } catch { return null; } };

/* Các phần của khung: khung theo dòng lấy số dòng và tên dòng trong đề. */
function phanCua(kieu, cap, deBai, cauHoi) {
  const K = KHUNG(cap)[kieu];
  if (!K) return null;
  if (!K.dong) return { ...K, noi: K.noi ?? "\n\n" };
  const { n, nhan } = dongTheoDe(kieu, deBai, cauHoi);
  return { ...K, o: Array.from({ length: n }, (_, i) => ({ ten: nhan[i] ?? "" })) };
}

/* Dòng kẻ như giấy thi: ô tự cao theo chữ, không phải kéo góc. */
function OKe({ value, dong = 1, refO, ...o }) {
  const r = useRef(null);
  const cao = () => { const t = r.current; if (!t) return; t.style.height = "auto"; t.style.height = `${Math.max(t.scrollHeight, dong * 34)}px`; };
  useLayoutEffect(cao, [value, dong]);
  /* Đổi bề ngang (xoay máy, kéo vạch chia, đổi cỡ chữ) thì chữ xuống dòng khác đi: đo lại. */
  useEffect(() => {
    let rong = 0;
    const ro = new ResizeObserver(([m]) => { if (Math.abs(m.contentRect.width - rong) > 1) { rong = m.contentRect.width; cao(); } });
    ro.observe(r.current);
    return () => ro.disconnect();
  }, []);
  return <textarea ref={(el) => { r.current = el; refO?.(el); }} lang="fr" rows={dong} value={value} {...o}
    className="mcf-dong-ke block w-full resize-none overflow-hidden border-0 bg-transparent p-0 font-sans text-[17px] text-ink outline-none" />;
}

export default function VietTheoKhung({ level, value, onChange, readOnly = false, cao = false, khoaNhap = null, deBai = "", cauHoi = "", hanhDong = null }) {
  const daLuu = khoaNhap ? docNhap(khoaNhap) : null;
  const cap = capCua(level), hopDe = kieuMacDinh(level, deBai, cauHoi);
  const [cheDo, setCheDo] = useState(daLuu?.cheDo === "khung" ? "khung" : "tu_do");
  /* Chỉ giữ khung đã chọn khi nó thuộc trình độ này và nháp đã có chữ; còn lại chọn theo đề. */
  const nhapCoChu = Array.isArray(daLuu?.o) && daLuu.o.some((x) => String(x ?? "").trim());
  const [kieu, setKieu] = useState(nhapCoChu && KHUNG_THEO_CAP[cap].includes(daLuu?.kieu) ? daLuu.kieu : hopDe);
  const [oLuu, setO] = useState(() => (Array.isArray(daLuu?.o) ? daLuu.o : []));
  const [canhDan, setCanhDan] = useState(false);
  const [bao, setBao] = useState("");
  const refs = useRef([]), oCuoi = useRef(0);
  useEffect(() => {
    if (!khoaNhap) return;
    try { localStorage.setItem(`mcf-khung:${khoaNhap}`, JSON.stringify({ cheDo, kieu, o: oLuu })); } catch { /* bộ nhớ bị chặn */ }
  }, [khoaNhap, cheDo, kieu, oLuu]);
  useEffect(() => { if (!bao) return undefined; const h = setTimeout(() => setBao(""), 4000); return () => clearTimeout(h); }, [bao]);

  if (readOnly) return <KhungViet cao={cao} value={value} readOnly onChange={onChange} />;
  const K = hopDe && kieu ? phanCua(kieu, cap, deBai, cauHoi) : null;
  const coKhung = !!K?.o.length, khung = coKhung && cheDo === "khung";
  const o = khopO(oLuu, K?.o.length ?? 0);
  const toi = soTuToiThieu(level, deBai, kieu, cauHoi);
  const soTu = demTuKhung(o);
  const sua = (i, chu) => setO(o.map((x, j) => (j === i ? chu : x)));
  const chen = (i, tu) => {
    const cu = o[i];
    sua(i, `${cu}${cu && !/\s$/.test(cu) ? " " : ""}${tu} `);
    requestAnimationFrame(() => { const t = refs.current[i]; if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } });
  };
  const ghep = () => {
    const bai = o.map((x, i) => (!x.trim() ? "" : kieu === "phieu" ? `${K.o[i].ten} : ${x.trim()}` : x.trim())).filter(Boolean).join(K.noi);
    if (!bai) { setBao(tr("Viết vào ít nhất một phần trước đã.", "Écrivez d'abord dans au moins une partie.", "Write in at least one part first.")); return; }
    onChange(veHtml(bai));
    setCheDo("tu_do");
    setBao(tr("Đã ghép các phần thành bài. Đọc lại và sửa lần cuối ở đây.", "Les parties sont réunies. Relisez et corrigez ici.", "Your parts are combined. Reread and polish here."));
  };
  const tab = (ma, Icon, chu) => (
    <button type="button" onClick={() => setCheDo(ma)} aria-pressed={cheDo === ma}
      className={`-mb-px inline-flex h-10 cursor-pointer items-center gap-1.5 border-0 border-b-2 border-solid bg-transparent px-0.5 font-sans text-sm font-bold transition-colors ${cheDo === ma ? "border-ink text-ink" : "border-transparent text-soft hover:text-ink"}`}>
      <Icon size={15} aria-hidden /> {chu}
    </button>
  );
  const mauCau = (ds, chenVao) => !!ds?.length && (
    <p className="m-0 mt-1 flex flex-wrap items-baseline gap-x-3.5 gap-y-0.5 text-[15px]" lang="fr" aria-label={tr("Mẫu câu, bấm để chèn", "Formules à insérer", "Phrases to insert")}>
      {ds.map((t) => (
        <button key={t} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => chenVao(t)}
          className="cursor-pointer border-0 bg-transparent p-0 text-left font-sans text-[15px] italic leading-7 text-primary underline decoration-primary/30 decoration-1 underline-offset-4 hover:decoration-primary">{t}</button>
      ))}
    </p>
  );
  const so = (chuSo) => <span aria-hidden className="pr-3 text-right text-[15px] font-bold tabular-nums text-soft" style={{ lineHeight: "34px" }}>{chuSo}</span>;
  return (
    <div>
      {coKhung && (
        <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2 border-0 border-b border-solid border-line">
          <div role="group" aria-label={tr("Cách viết", "Mode d'écriture", "Writing mode")} className="flex gap-6">
            {tab("tu_do", PenLine, tr("Viết tự do", "Écriture libre", "Free writing"))}
            {tab("khung", LayoutList, tr("Viết theo khung", "Plan guidé", "Guided outline"))}
          </div>
          {khung && (
            <label className="ml-auto flex min-w-0 items-center gap-2 py-1 text-sm text-soft">
              <span className="shrink-0">{tr("Dạng bài", "Type de texte", "Text type")}{cap === "TCF" ? "" : ` ${cap}`}</span>
              <select value={kieu} onChange={(e) => setKieu(e.target.value)} className="h-9 min-w-0 cursor-pointer rounded-lg border border-solid border-line bg-surface px-2 font-sans text-sm font-bold text-ink">
                {KHUNG_THEO_CAP[cap].filter((ma) => ma === kieu || phanCua(ma, cap, deBai, cauHoi)?.o.length).map((ma) => <option key={ma} value={ma}>{KHUNG(cap)[ma].ten}</option>)}
              </select>
            </label>
          )}
        </div>
      )}
      {bao && <p role="status" className="m-0 mb-3 border-0 border-l-2 border-solid border-primary bg-primary-soft px-3 py-2 text-sm font-semibold text-ink">{bao}</p>}
      {!khung ? <KhungViet cao={cao} value={value} onChange={onChange} /> : (
        <div className="relative">
          {/* Lề đỏ của giấy thi, chạy suốt các phần. */}
          <span aria-hidden className="absolute inset-y-0 left-10 w-px bg-danger/40" />
          {K.dong && K.cau && <div className="mb-3 pl-14">{mauCau(K.cau, (t) => chen(Math.min(oCuoi.current, o.length - 1), t))}</div>}
          {K.o.map((x, i) => {
            const tenO = x.ten || (kieu === "cau_hoi" ? tr(`Câu hỏi ${i + 1}`, `Question ${i + 1}`, `Question ${i + 1}`) : kieu === "hoi_thoai" ? tr(`Lượt lời ${i + 1}`, `Réplique ${i + 1}`, `Line ${i + 1}`) : tr(`Câu ${i + 1}`, `Phrase ${i + 1}`, `Sentence ${i + 1}`));
            const oKe = <OKe value={o[i]} dong={K.dong ? 1 : 2} refO={(el) => { refs.current[i] = el; }} aria-label={tenO} onFocus={() => { oCuoi.current = i; }}
              onChange={(e) => sua(i, e.target.value)} {...chanDan(() => setCanhDan(true))} />;
            return (
              <div key={`${kieu}-${i}`} className={"grid grid-cols-[2.5rem_minmax(0,1fr)] " + (K.dong ? "pb-3" : "pb-7 last:pb-2")}>
                {so(K.dong ? (kieu === "hoi_thoai" ? (i % 2 ? "B" : "A") : i + 1) : LA_MA[i])}
                <div className="min-w-0 pl-4">
                  {K.dong ? (x.ten ? <p className="m-0 text-[15px] font-semibold text-soft" style={{ lineHeight: "34px" }}>{x.ten}</p> : null) : (
                    <div className="mb-1">
                      <h4 className="m-0 text-[17px] font-extrabold text-ink" style={{ lineHeight: "34px" }}>{x.ten}</h4>
                      <p className="m-0 text-sm leading-relaxed text-soft">{x.goiY}</p>
                      {mauCau(x.cau, (t) => chen(i, t))}
                    </div>
                  )}
                  {oKe}
                </div>
              </div>
            );
          })}
          {canhDan && <p className="m-0 pl-14 text-xs font-bold text-danger">{tr("Không được dán chữ vào bài viết: hãy tự gõ câu trả lời.", "Coller du texte est interdit : rédigez vous-même votre réponse.", "Pasting is not allowed: type your answer yourself.")}</p>}
        </div>
      )}
      {/* Thanh hành động dính đáy vùng cuộn: tổng số từ của khung, nút Ghép, và nút của nơi gọi. */}
      {(khung || hanhDong) && (
        <div className="sticky bottom-0 z-10 mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-0 border-t border-solid border-line bg-surface/95 py-3 backdrop-blur">
          {khung && kieu !== "phieu" && <span className={`whitespace-nowrap text-sm font-bold tabular-nums ${toi && soTu >= toi ? "text-ok" : "text-soft"}`} aria-live="polite">
            {toi ? tr(`${soTu} / ${toi} từ tối thiểu`, `${soTu} / ${toi} mots minimum`, `${soTu} / ${toi} words minimum`) : tr(`${soTu} từ`, `${soTu} mots`, `${soTu} words`)}
          </span>}
          {khung && (
            <button type="button" onClick={ghep} title={tr("Bài ghép sẽ thay nội dung đang có ở ô Viết tự do.", "Le texte assemblé remplace le contenu de l'écriture libre.", "The combined text replaces what's in free writing.")}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border-0 bg-primary-soft px-4 font-sans text-sm font-extrabold text-primary">
              <Combine size={16} aria-hidden /> {tr("Ghép thành bài", "Assembler le texte", "Combine into a text")}
            </button>
          )}
          <span className="ml-auto flex flex-wrap items-center gap-2">{hanhDong}</span>
        </div>
      )}
    </div>
  );
}
