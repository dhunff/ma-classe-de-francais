import React, { useEffect, useMemo, useRef, useState } from "react";
import { Shuffle, Hourglass, Check, ArrowRight, Lock, FileText, ChevronDown, Mic, Loader2, RotateCcw } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { DAU, chenKyTu } from "../../shared/BangDauPhap.jsx";
import { goiMacDinh } from "../practice/DoiDapGiamKhao.jsx";
import VanBanToSang, { quenVung } from "./VanBanToSang.jsx";
import { VachKeo, useManRong } from "./congCuThi.jsx";
import BanGiamKhao, { NUT_DEN, NUT_TRANG } from "./BanGiamKhao.jsx";
import { useBangThu } from "./bangThu.js";
import { duPhongCua, xungHo } from "../../../supabase/functions/_shared/phanThiNoi.js";
import { lapKeHoach, moMay, tiep, rutDe, chonDe, daCoDe, gianGio, conGiay, phanDaMo, phanSo, deDaBoc } from "./mayThiNoi.js";

/* BỘ ĐIỀU PHỐI PHÒNG THI NÓI (25/12, thay BocThamNoi). Theo quy chế từng kỳ thi (_shared/phanThiNoi.js):
 * bốc thăm → phòng chuẩn bị → từng phần trước giám khảo; máy trạng thái ở mayThiNoi.js.
 *
 * Cột trái là TỜ ĐỀ + GIẤY NHÁP, cột phải là phòng chuẩn bị rồi bàn giám khảo. Tờ đề giữ nguyên vết bút
 * tô sáng (VanBanToSang, `ben`), giấy nháp giữ nguyên chữ, từ lúc chuẩn bị tới lúc nói xong.
 *
 * Trạng thái ở sessionStorage: tải lại trang không được bốc lại hay thêm giờ. ExamMode đọc `deDaChon` lúc
 * nộp để gửi đề đã bốc (ket_thuc_po), rồi gọi `xoaPhongNoi`. */
export const khoaBoc = (id) => `po-boc:${id}`;
const khoaNhap = (id) => `po-nhap:${id}`;
const vungCua = (khoa, so, ma) => `po:${khoa}:${so}:${ma ?? ""}`;
const doc = (k) => { try { return JSON.parse(sessionStorage.getItem(k) || "null"); } catch { return null; } };
const ghi = (k, v) => { try { sessionStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch { /* bộ nhớ bị chặn: vẫn chạy */ } };

export function deDaChon(ex, id) {
  const st = doc(khoaBoc(id));
  return st?.v === 2 && ex?.bocTham ? deDaBoc(st, ex.bocTham, lapKeHoach(st.cap, ex.bocTham)) : null;
}
export function xoaPhongNoi(id) {
  try { sessionStorage.removeItem(khoaBoc(id)); sessionStorage.removeItem(khoaNhap(id)); } catch { /* */ }
  quenVung(`po:${id}:`);
}

const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const phutChu = (s) => (s < 60 ? `${s} s` : s % 60 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")}` : `${s / 60} min`);

/* Tiền euro giả như trong phòng thi A1: màu theo tờ và đồng thật, không in hình tờ tiền. */
const TIEN = [[50, "#e8a15c"], [20, "#8fb3dc"], [10, "#e29a93"], [5, "#b9bdb6"], [2, "#d9b85a"], [1, "#e3cf8a"], [0.5, "#dcb84f"], [0.2, "#dcb84f"], [0.1, "#dcb84f"]];
const euro = (n) => `${(Math.round(n * 100) / 100).toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })} €`;
function ViTien() {
  const [dua, setDua] = useState([]);
  const tong = dua.reduce((n, x) => n + x, 0);
  return (
    <div className="mt-4">
      <p className="m-0 text-[14px] font-bold">Votre argent <span className="font-normal text-[#555]">({tr("bấm để đưa tiền", "cliquez pour payer", "click to pay")})</span></p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {TIEN.map(([v, mau]) => (
          <button key={v} type="button" onClick={() => setDua((d) => [...d, v])} aria-label={euro(v)}
            className={`grid cursor-pointer place-items-center border border-solid border-black/40 p-0 font-bold text-[#111] hover:brightness-95 ${v >= 5 ? "h-9 w-[58px] rounded-[3px] text-[16px]" : v >= 1 ? "h-10 w-10 rounded-full text-[13px]" : "h-8 w-8 rounded-full text-[10px]"}`} style={{ background: mau }}>
            {v >= 1 ? `${v} €` : `${v * 100} c`}
          </button>
        ))}
      </div>
      {dua.length > 0 && (
        <p className="m-0 mt-2 flex items-center gap-3 text-[15px]"><span>Vous donnez : <strong className="tabular-nums">{euro(tong)}</strong></span>
          <button type="button" onClick={() => setDua([])} className="inline-flex cursor-pointer items-center gap-1 border-0 bg-transparent p-0 text-[13px] font-bold text-[#555] underline"><RotateCcw size={12} aria-hidden /> {tr("Lấy lại", "Reprendre", "Take back")}</button>
        </p>
      )}
    </div>
  );
}

function BangGia({ ds }) {
  return (
    <table className="mt-3 w-full border-collapse text-[15px]" lang="fr">
      <tbody>{ds.map((g, i) => (
        <tr key={i}><td className="border border-solid border-[#999] px-3 py-1.5">{g.ten}</td><td className="w-28 border border-solid border-[#999] px-3 py-1.5 text-right font-bold tabular-nums">{g.gia}</td></tr>
      ))}</tbody>
    </table>
  );
}

function GiayNhapNoi({ chu, setChu, cao }) {
  const o = useRef(null);
  return (
    <div data-khong-bang-dau className={cao ? "flex min-h-0 flex-1 flex-col" : ""}>
      <div role="toolbar" aria-label={tr("Ký tự tiếng Pháp", "Caractères français", "French characters")} onMouseDown={(e) => e.preventDefault()} className="mb-2 flex flex-wrap gap-1">
        {DAU.map((c) => (
          <button key={c} type="button" onClick={() => o.current && chenKyTu(o.current, c)}
            className="h-8 w-8 cursor-pointer rounded-none border border-solid border-[#bbb] bg-white p-0 text-[15px] font-bold text-[#111] hover:border-[#111] hover:bg-[#f4f4f4]">{c}</button>
        ))}
      </div>
      <textarea ref={o} lang="fr" data-nhap-noi value={chu} onChange={(e) => setChu(e.target.value)} rows={cao ? 14 : Math.min(16, Math.max(6, chu.split("\n").length + 1))}
        aria-label={tr("Giấy nháp", "Brouillon", "Scratch paper")} placeholder={tr("Từ khoá, dàn ý, câu mở đầu…", "Mots-clés, plan, phrase d'introduction…", "Keywords, outline, opening sentence…")}
        className={`de-dong-ke block w-full resize-y text-[16px] ${cao ? "min-h-[320px] flex-1" : ""}`} />
    </div>
  );
}

export default function OralExamStageController({ ex, cap, khoa, examId, attemptId, xemThu = false, giamSat = false, khongGio = false, khongMic = false, onGio, nopRef, onHet, tenDe = "", zoom, doRong, setDoRong, api = goiMacDinh, luuTep, khoLuot }) {
  const bt = ex.bocTham;
  const kh = useMemo(() => lapKeHoach(cap, bt), [cap, bt]);
  const k = khoaBoc(khoa);
  const moi = () => ({ ...moMay(kh, bt, { attempt: attemptId }), cap });
  /* Giáo viên xem thử: luôn bắt đầu lại, không nối vào lần xem trước. */
  const [st, setSt] = useState(() => { if (xemThu) xoaPhongNoi(khoa); const c = doc(k); return c?.v === 2 && c.cap === cap && c.i < kh.chang.length ? c : moi(); });
  const doi = (f) => setSt((s) => { const n = f(s); if (n !== s) ghi(k, n); return n; });
  useEffect(() => { ghi(k, st); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  /* Lượt làm mới (đã nộp hoặc bỏ lượt trước): không dùng lại đề đã bốc của lượt cũ. */
  useEffect(() => {
    if (!attemptId || st.attempt === attemptId) return;
    if (st.attempt) { xoaPhongNoi(khoa); setChuState(""); doi(moi); } else doi((s) => ({ ...s, attempt: attemptId }));
  }, [attemptId]); // eslint-disable-line react-hooks/exhaustive-deps

  const [chu, setChuState] = useState(() => { try { return sessionStorage.getItem(khoaNhap(khoa)) || ""; } catch { return ""; } });
  const setChu = (v) => { setChuState(v); ghi(khoaNhap(khoa), v); };

  const c = kh.chang[st.i];
  const phan = c.loai === "noi" || c.loai === "sanSang" || c.loai === "docNhanh" ? phanSo(kh, c.phan[0]) : null;
  const sang = () => { phat("batDau"); doi((s) => tiep(s, kh, bt)); };

  /* ── Đồng hồ của chặng ── « Không giới hạn giờ » thì không đếm. Lúc chờ máy chủ: đứng lại. */
  const [con, setCon] = useState(() => conGiay(st));
  const [het, setHet] = useState(false);
  const ban = useRef(0);
  const onBan = (b) => { if (b) ban.current = Date.now(); else if (ban.current) { const ms = Date.now() - ban.current; ban.current = 0; doi((s) => gianGio(s, ms)); } };
  useEffect(() => { setHet(false); }, [st.i]);
  useEffect(() => {
    if (khongGio || st.het == null) { setCon(null); return undefined; }
    const nhip = () => {
      if (ban.current) return;
      const s = conGiay(st);
      setCon(s);
      if (s > 0) return;
      if (c.loai === "noi") setHet(true); else sang();
    };
    nhip();
    const h = setInterval(nhip, 250);
    return () => clearInterval(h);
  }, [st.i, st.het, khongGio]); // eslint-disable-line react-hooks/exhaustive-deps
  const daBao = useRef(-1);
  useEffect(() => { if (con === 60 && c.loai === "chuanBi" && daBao.current !== st.i) { daBao.current = st.i; phat("sapHet"); } }, [con]); // eslint-disable-line react-hooks/exhaustive-deps

  const tenPhan = (p) => String(p.ten).replace(/\s*\([^)]*\)\s*$/, "");
  const nhanChang = (x) => ({
    boc: tr("Bốc thăm", "Tirage au sort", "Draw"),
    chuanBi: tr("Chuẩn bị", "Préparation", "Preparation"),
    docNhanh: tr("Đọc tình huống", "Lecture du sujet", "Read the task"),
    sanSang: tr("Chuẩn bị tại bàn", "Préparation sur place", "Prep at the desk"),
    noi: x.phan.length ? tenPhan(phanSo(kh, x.phan[0])) : "",
    xong: tr("Nộp bài", "Fin", "Finish"),
  }[x.loai]);
  useEffect(() => { onGio?.({ giay: con, nhan: nhanChang(c), loai: c.loai }); }, [con, st.i]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Băng thu ── */
  const bang = useBangThu({ examId, exerciseId: ex.id, tat: xemThu, ...(luuTep ? { luuTep } : {}), ...(khoLuot ? { khoLuot } : {}) });
  /* Phần nào phải hỏi tại chỗ thì báo máy chủ TÊN các tệp ghi âm, để máy chấm chép lời và chấm như thường. */
  const stRef = useRef(st); stRef.current = st;
  const daBu = useRef(new Set());
  const guiBu = () => Promise.all(Object.entries(stRef.current.phien ?? {}).map(async ([so, p]) => {
    const tu = p.luot?.findIndex((l) => l.cb) ?? -1, hs = tu < 0 ? [] : p.luot.slice(tu).filter((l) => l.ai === "hs");
    /* Lượt gõ (26/12) đi riêng ở `chu`, `tep` chỉ có tên tệp. Không có tệp nào thì gửi [] : máy chủ bản cũ sẽ từ
       chối, thay vì ghi các lượt gõ thành « im lặng ». */
    const go = hs.some((l) => l.go), tep = go && !hs.some((l) => l.tep) ? [] : hs.map((l) => l.tep ?? null);
    if (!hs.length || daBu.current.has(so) || !attemptId || xemThu) return;
    const q = phanSo(kh, Number(so));
    const kq = await api({ viec: "bu", attemptId, phan: Number(so), tu: p.luot.slice(0, tu).filter((l) => l.ai === "hs").length, tep, ...(go ? { chu: hs.map((l) => (l.go ? l.chu : null)) } : {}), ...(q.the ? { the: stRef.current.the } : q.bt == null ? {} : { ma: stRef.current.chon[q.bt] }) }).catch(() => null);
    if (kq?.ok) daBu.current.add(so);
  }));
  const [luu, setLuu] = useState("");   // "" · dang · loi
  const luuBang = async () => { setLuu("dang"); const [kq] = await Promise.all([bang.luu(), guiBu()]); setLuu(kq?.ok ? "" : "loi"); return kq; };
  /* Nút « Nộp » ở thanh dưới chờ bản ghi lên xong (tối đa 20 giây) rồi mới nộp. */
  useEffect(() => { if (!nopRef) return undefined; nopRef.current = async () => { bang.nghi(); await Promise.race([luuBang(), new Promise((r) => setTimeout(r, 20000))]); }; return () => { nopRef.current = null; }; });
  const xongPhan = () => { luuBang(); sang(); };

  /* Chặng cuối: còn 60 giây để nộp, hết thì tự nộp (như mọi phần thi khác). */
  const [conNop, setConNop] = useState(60);
  useEffect(() => {
    if (c.loai !== "xong" || khongGio || xemThu) return undefined;
    const dau = Date.now();
    const h = setInterval(() => { const s = 60 - Math.floor((Date.now() - dau) / 1000); setConNop(Math.max(0, s)); if (s <= 0) { clearInterval(h); onHet?.(); } }, 500);
    return () => clearInterval(h);
  }, [c.loai]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Tờ đề ── */
  const daMo = phanDaMo(st, kh);
  const deCua = (p) => (p.bt == null ? null : p.the ? { the: st.the } : bt.phan[p.bt].sujets.find((s) => s.ma === st.chon[p.bt]));
  const doiHoi = (t) => doi((s) => ({ ...s, daHoi: s.daHoi.includes(t) ? s.daHoi.filter((x) => x !== t) : [...s.daHoi, t] }));
  const TheDe = (p) => {
    const de = deCua(p), ph = p.bt == null ? null : bt.phan[p.bt], dang = phan?.so === p.so;
    return (
      <section key={p.so} data-phan={p.so} className={`border-[1.5px] border-solid bg-white p-4 ${dang || !phan ? "border-[#111]" : "border-[#bbb]"}`}>
        <h3 className="m-0 text-[15px] font-bold text-[#111]">{p.ten}</h3>
        {/* Phỏng vấn cá nhân: như thi thật, KHÔNG in trước câu hỏi nào. */}
        {p.bt == null && (
          <div data-phong-van className="mt-3 flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-[1.5px] border-solid border-[#111]"><Mic size={20} aria-hidden /></span>
            <p className="m-0 text-[16px] leading-snug text-[#222]"><strong className="block text-[17px]">{tr("Phần phỏng vấn cá nhân", "Entretien personnel", "Personal interview")}</strong>{tr("Lắng nghe câu hỏi của giám khảo và trả lời tự nhiên.", "Écoutez les questions de l'examinatrice et répondez naturellement.", "Listen to the examiner's questions and answer naturally.")}</p>
          </div>
        )}
        {ph?.cachLam && <p lang="fr" className="m-0 mt-1 text-[14px] italic text-[#444]">{ph.cachLam}</p>}
        {p.the && (
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {(st.the ?? []).map((t) => {
              const roi = st.daHoi.includes(t), bam = c.loai === "noi" && dang;
              return (
                <button key={t} type="button" lang="fr" disabled={!bam} aria-pressed={roi} onClick={() => doiHoi(t)}
                  className={`relative grid min-h-[84px] place-items-center rounded-none border-[1.5px] border-solid px-2 pb-6 pt-3 text-center text-[18px] font-bold ${bam ? "cursor-pointer" : "cursor-default"} ${roi ? "border-[#15803d] bg-[#f0fdf4] text-[#15803d]" : "border-[#111] bg-white text-[#111]"}`}>
                  {t}
                  {(roi || bam) && <span className={`absolute inset-x-0 bottom-1.5 text-[12px] font-bold ${roi ? "text-[#15803d]" : "text-[#777]"}`}>{roi ? `✓ ${tr("Đã hỏi", "Posée", "Asked")}` : tr("Đánh dấu đã hỏi", "Marquer posée", "Mark as asked")}</span>}
                </button>
              );
            })}
          </div>
        )}
        {de?.html && (
          <VanBanToSang key={vungCua(khoa, p.so, de.ma)} exId={vungCua(khoa, p.so, de.ma)} ben nhom html={de.html}
            className="mt-2 text-[16.5px] leading-relaxed text-[#111] [&_p]:m-0 [&_p+p]:mt-2.5" />
        )}
        {de?.bangGia?.length > 0 && <BangGia ds={de.bangGia} />}
        {p.tien && <ViTien />}
      </section>
    );
  };
  /* Phần đang thi nằm trên cùng, các phần đã mở khác ở dưới. */
  const dsDe = daMo.map((so) => phanSo(kh, so)).sort((a, b) => (b.so === phan?.so) - (a.so === phan?.so) || a.so - b.so)
    .filter((p) => p.bt != null || p.so === phan?.so);
  const kin = kh.phan.filter((p) => !daMo.includes(p.so));

  /* ── Các chặng, chỗ đang đứng ── */
  const day = (
    <ol aria-label={tr("Các bước của phần thi Nói", "Étapes de l'épreuve orale", "Speaking exam steps")} className="no-scrollbar m-0 flex list-none gap-0 overflow-x-auto border-0 border-b-[1.5px] border-solid border-[#111] bg-white p-0">
      {kh.chang.map((x, i) => (
        <li key={i} aria-current={i === st.i ? "step" : undefined} ref={i === st.i ? (el) => el?.scrollIntoView?.({ block: "nearest", inline: "nearest" }) : undefined}
          className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap px-3.5 py-2.5 text-[13.5px] ${i === st.i ? "bg-[#111] font-bold text-white" : i < st.i ? "text-[#555]" : "text-[#777]"}`}>
          {i < st.i && <Check size={14} aria-hidden />}{nhanChang(x)}{x.giay && x.loai !== "boc" ? <span className="tabular-nums opacity-75">{phutChu(x.giay)}</span> : null}
        </li>
      ))}
    </ol>
  );

  /* ── Chọn một trong các đề đã rút (dùng cho bốc thăm và B1 phần 2) ── */
  const ChonSujet = (p) => {
    const ds = st.rut[p.bt] ?? [], ph = bt.phan[p.bt];
    return (
      <div className={`grid gap-3 ${ds.length > 1 ? "lg:grid-cols-2" : ""}`}>
        {ds.map((ma, i) => {
          const s = ph.sujets.find((x) => x.ma === ma), chon = st.chon[p.bt] === ma;
          return (
            <div key={ma} className={`flex flex-col border-[1.5px] border-solid bg-white p-4 ${chon ? "border-[#111] shadow-[4px_4px_0_#111]" : "border-[#999]"}`}>
              <p className="m-0 text-[14px] font-bold text-[#555]">{ds.length > 1 ? `Sujet ${i + 1}` : "Sujet"}</p>
              <div lang="fr" className="mt-1 flex-1 text-[15.5px] leading-relaxed text-[#111] [&_p]:m-0 [&_p+p]:mt-2" dangerouslySetInnerHTML={{ __html: s?.html ?? "" }} />
              {ds.length > 1 && (
                <button type="button" aria-pressed={chon} onClick={() => doi((x) => chonDe(x, kh, p.so, ma))} className={`${chon ? NUT_DEN : NUT_TRANG} mt-4 w-fit py-2`}>
                  {chon ? <><Check size={15} aria-hidden /> {tr("Đã chọn", "Choisi", "Chosen")}</> : tr("Chọn thi đề này", "Choisir ce sujet", "Choose this one")}
                </button>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  /* ── 1. BỐC THĂM ── */
  const manBoc = () => {
    const ds = c.phan.map((so) => phanSo(kh, so)), du = ds.every((p) => daCoDe(st, kh, p.so));
    const sau = kh.chang[st.i + 1];
    return (
      <article className="de-giay mx-auto w-full max-w-[1000px]">
        <div className="grid gap-7 px-5 py-6 sm:px-10" style={zoom}>
          <div className={`flex items-center gap-3 border-[1.5px] border-solid p-3 ${con != null && con <= 10 ? "border-[#c00] bg-[#fff1f1] text-[#c00]" : "border-[#111] bg-[#f4f4f4] text-[#111]"}`}>
            <Shuffle size={18} aria-hidden />
            <p className="m-0 min-w-0 flex-1 text-[14.5px] font-bold">{khongGio ? tr("Bốc thăm rồi chọn đề của bạn.", "Tirez au sort, puis choisissez votre sujet.", "Draw, then choose your topic.") : tr("Bốc thăm và chọn đề trong 30 giây. Hết giờ sẽ tự chọn đề đầu tiên.", "Tirez et choisissez en 30 secondes. Ensuite, le premier sujet est retenu.", "Draw and choose within 30 seconds. Then the first topic is kept.")}</p>
            {con != null && <span className="text-[26px] font-bold tabular-nums">{mmss(con)}</span>}
          </div>
          {ds.map((p) => {
            const ph = bt.phan[p.bt], roi = p.the ? st.the.length > 0 : !!st.rut[p.bt], n = Math.min(ph.soRut ?? 1, ph.sujets.length);
            return (
              <section key={p.so}>
                <h3 className="m-0 text-[18px] font-bold">{p.ten}</h3>
                <p className="m-0 mt-0.5 text-[14.5px] text-[#444]">{p.the ? tr("Bốc 6 thẻ từ khoá. Các thẻ khác giữ úp.", "Tirez 6 cartes. Les autres restent cachées.", "Draw 6 cards. The others stay face down.")
                  : n === 1 ? tr("Bốc thăm một đề.", "Tirez au sort un sujet.", "Draw one topic.") : tr("Bốc thăm hai đề rồi chọn một.", "Tirez au sort deux sujets, puis choisissez-en un.", "Draw two topics, then choose one.")}</p>
                <div className="mt-3">
                  {!roi ? (
                    <div className="flex flex-wrap items-center gap-3">
                      {Array.from({ length: p.the ? 6 : Math.min(4, ph.sujets.length) }, (_, i) => (
                        <span key={i} aria-hidden className="grid h-20 w-14 place-items-center border-[1.5px] border-solid border-[#111] bg-[repeating-linear-gradient(45deg,#222_0_6px,#3a3a3a_6px_12px)] text-lg font-bold text-white">?</span>
                      ))}
                      <button type="button" onClick={() => { phat("lat"); doi((s) => rutDe(s, kh, bt, p.so)); }} className={NUT_DEN}><Shuffle size={15} aria-hidden /> {tr("Bốc thăm", "Tirer au sort", "Draw")}</button>
                    </div>
                  ) : p.the ? (
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">{st.the.map((t) => <span key={t} lang="fr" className="grid min-h-[72px] place-items-center border-[1.5px] border-solid border-[#111] bg-white px-2 text-center text-[16px] font-bold">{t}</span>)}</div>
                  ) : ChonSujet(p)}
                </div>
              </section>
            );
          })}
          <button type="button" disabled={!du} onClick={sang} className={`${NUT_DEN} w-fit disabled:cursor-not-allowed disabled:border-[#bbb] disabled:bg-[#bbb] disabled:opacity-100`}>
            <Hourglass size={15} aria-hidden /> {!du ? tr("Bốc thăm và chọn đề trước", "Tirez et choisissez d'abord", "Draw and choose first")
              : sau?.loai === "chuanBi" ? `${tr("Vào chuẩn bị ngay", "Commencer la préparation", "Start preparing")} (${phutChu(sau.giay)})` : tr("Vào bàn giám khảo", "Rejoindre l'examinateur", "Go to the examiner")}
          </button>
        </div>
      </article>
    );
  };

  /* ── Cột phải ── */
  const dongHo = (tieuDe, mo) => (
    <div className="flex flex-wrap items-center gap-4 border-[1.5px] border-solid border-[#111] bg-[#f4f4f4] p-4">
      <Hourglass size={22} aria-hidden />
      <div className="min-w-0 flex-1"><p className="m-0 text-[16px] font-bold">{tieuDe}</p><p className="m-0 text-[14px] leading-snug text-[#444]">{mo}</p></div>
      {con != null && <span className="text-[34px] font-bold leading-none tabular-nums">{mmss(con)}</span>}
    </div>
  );
  const phaiChuanBi = () => (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      {dongHo(c.loai === "chuanBi" ? tr("Phòng chuẩn bị", "Salle de préparation", "Preparation room") : tr("Chuẩn bị tại bàn", "Préparation sur place", "Prep at the desk"),
        tr("Ghi dàn ý vào giấy nháp. Giấy nháp và chỗ bạn tô sáng sẽ theo bạn vào bàn giám khảo.", "Notez votre plan. Votre brouillon et vos passages surlignés vous suivront devant l'examinateur.", "Write your outline. Your notes and highlights come with you to the examiner."))}
      {c.loai === "chuanBi" && kin.length > 0 && (
        <p className="m-0 flex items-start gap-2 text-[14px] text-[#444]"><Lock size={15} className="mt-0.5 shrink-0" aria-hidden />
          <span>{tr("Thi không chuẩn bị, đề giữ kín tới lượt:", "Sans préparation, sujet communiqué le moment venu :", "No preparation, kept sealed until its turn:")} {kin.map(tenPhan).join(" ; ")}</span></p>
      )}
      <GiayNhapNoi chu={chu} setChu={setChu} cao />
      <button type="button" onClick={sang} className={`${NUT_DEN} w-fit`}>{c.loai === "chuanBi" ? tr("Kết thúc chuẩn bị sớm, vào bàn giám khảo", "Terminer et rejoindre l'examinateur", "Finish early, go to the examiner") : tr("Sẵn sàng, bắt đầu", "Je suis prêt·e", "I'm ready")} <ArrowRight size={15} aria-hidden /></button>
    </div>
  );
  const phaiDocNhanh = () => (
    <div className="grid gap-4">
      {dongHo(tr("Đọc nhanh tình huống", "Lisez la situation", "Read the situation"), tr("Phần này không có giờ chuẩn bị. Hết 30 giây là vào đối đáp ngay.", "Cette partie est sans préparation : l'échange commence après 30 secondes.", "There's no preparation: the exchange starts after 30 seconds."))}
      {ChonSujet(phan)}
      <button type="button" disabled={!daCoDe(st, kh, phan.so)} onClick={sang} className={`${NUT_DEN} w-fit disabled:cursor-not-allowed`}>{tr("Đối đáp ngay", "Commencer l'échange", "Start the exchange")} <ArrowRight size={15} aria-hidden /></button>
    </div>
  );
  const sau = kh.chang[st.i + 1];
  const nhanTiep = sau?.loai === "xong" ? tr("Kết thúc phần thi Nói", "Terminer l'épreuve orale", "Finish the speaking exam") : `${tr("Sang", "Passer à", "Go to")} ${sau?.phan.length ? tenPhan(phanSo(kh, sau.phan[0])) : ""}`;
  const phaiNoi = () => (
    <div className="grid gap-4">
      <BanGiamKhao key={`${st.attempt ?? ""}:${phan.so}`} phan={phan} ten={tenPhan(phan)} con={con} giamSat={giamSat} khongMic={khongMic} de={phan.bt == null ? null : phan.the ? { the: st.the } : { ma: st.chon[phan.bt] }}
        attemptId={attemptId} api={api} bang={bang} duPhong={duPhongCua(cap, phan, phan.bt == null || phan.the ? null : deCua(phan), xungHo(tenDe, ex.title))} daCo={st.phien[phan.so]} hetGio={het} xemThu={xemThu} onBan={onBan} onXong={xongPhan} nhanTiep={nhanTiep}
        onLuot={(v) => { if (v.luot.length) doi((s) => ({ ...s, phien: { ...s.phien, [phan.so]: v } })); }} />
    </div>
  );
  const phaiXong = () => (
    <div className="grid gap-4">
      <h2 className="m-0 text-[22px] font-bold">{tr("Phần thi Nói đã xong", "L'épreuve orale est terminée", "The speaking exam is over")}</h2>
      {luu === "dang" ? <p role="status" className="m-0 flex items-center gap-2 text-[15px]"><Loader2 size={16} className="mcf-spin" aria-hidden /> {tr("Đang gửi bản ghi…", "Envoi de l'enregistrement…", "Uploading the recording…")}</p>
        : luu === "loi" ? (
          <div className="grid gap-3 border-[1.5px] border-solid border-[#c00] bg-[#fff1f1] p-4 text-[#c00]">
            <p className="m-0 text-[15px] font-bold">{tr("Bản ghi chưa gửi được. Kiểm tra mạng rồi gửi lại trước khi nộp.", "L'enregistrement n'est pas parti. Vérifiez la connexion et renvoyez-le avant de rendre.", "The recording didn't upload. Check your connection and resend before submitting.")}</p>
            <button type="button" onClick={luuBang} className={`${NUT_TRANG} w-fit`}>{tr("Gửi lại", "Renvoyer", "Resend")}</button>
          </div>
        ) : <p className="m-0 text-[15.5px] leading-relaxed text-[#333]">{tr("Bấm « Nộp » ở thanh dưới cùng để gửi bài.", "Cliquez sur « Rendre » en bas de l'écran pour envoyer votre épreuve.", "Click « Submit » at the bottom to send it.")}{!khongGio && !xemThu && <> {tr("Tự nộp sau", "Envoi automatique dans", "Auto-submits in")} <strong className="tabular-nums">{conNop} s</strong>.</>}</p>}
    </div>
  );

  /* ── Hai cột ── */
  const rong = useManRong(1024);
  const khungRef = useRef(null);
  /* Điện thoại: đạo cụ là ngăn thu gọn ở trên, bàn đối đáp ở dưới. Lúc chuẩn bị thì mở sẵn, lúc nói thì gọn lại. */
  const [moDaoCu, setMoDaoCu] = useState(false);
  useEffect(() => { setMoDaoCu(c.loai === "chuanBi" || c.loai === "sanSang"); }, [st.i]); // eslint-disable-line react-hooks/exhaustive-deps
  const deNay = phan && deCua(phan)?.html;
  const tomDaoCu = deNay ? deNay.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "";
  const nhay = (ten) => khungRef.current?.querySelector(`[data-muc="${ten}"]`)?.scrollIntoView({ block: "start", behavior: "smooth" });
  if (c.loai === "boc") return <div className="grid gap-0">{day}{manBoc()}</div>;

  const nhapBenTrai = c.loai === "noi" || c.loai === "docNhanh" || c.loai === "xong";
  const cotTrai = (
    <div data-muc="de" className="grid gap-4 px-5 py-6 sm:px-8" style={zoom}>
      {rong && <h2 className="m-0 text-[20px] font-bold leading-tight">{nhapBenTrai ? tr("Tờ đề và dàn ý nháp của bạn", "Votre sujet et votre brouillon", "Your topic and notes") : tr("Tờ đề", "Votre sujet", "Your topic")}</h2>}
      {/* Cả hai luôn nằm trong cột; hai nút này chỉ cuộn tới nhanh khi tờ đề dài. */}
      {nhapBenTrai && (
        <div className="sticky top-0 z-[5] -mx-1 flex gap-2 bg-white px-1 py-1.5">
          {[["de", tr("Đạo cụ phần thi", "Supports", "Materials")], ["nhap", tr("Giấy nháp", "Brouillon", "Notes")]].map(([ma, nhan]) => (
            <button key={ma} type="button" onClick={() => nhay(ma)} className="cursor-pointer rounded-none border border-solid border-[#999] bg-white px-3 py-1.5 text-[13.5px] font-bold text-[#111] hover:border-[#111]">{nhan}</button>
          ))}
        </div>
      )}
      {/* Lời dặn chung chỉ hiện khi không có phần nào phải giữ kín (B2, C1). */}
      {ex.consigne && kin.length === 0 && kh.phan.length === 1 && <VanBanToSang key={`cs:${khoa}`} exId={vungCua(khoa, 0, "cs")} ben nhom html={ex.consigne} className="text-[15px] leading-snug text-[#333] [&_p]:m-0 [&_p+p]:mt-2" />}
      {(c.loai === "docNhanh" ? dsDe.filter((p) => p.so !== phan.so) : dsDe).map(TheDe)}
      {nhapBenTrai && (
        <section data-muc="nhap" className="scroll-mt-14">
          <h3 className="m-0 mb-2 text-[16px] font-bold">{tr("Giấy nháp", "Brouillon", "Scratch paper")}</h3>
          <GiayNhapNoi chu={chu} setChu={setChu} />
        </section>
      )}
    </div>
  );
  const cotPhai = (
    <div className="flex min-h-full flex-col px-5 py-6 sm:px-8" style={zoom}>
      {c.loai === "chuanBi" || c.loai === "sanSang" ? phaiChuanBi() : c.loai === "docNhanh" ? phaiDocNhanh() : c.loai === "noi" ? phaiNoi() : phaiXong()}
    </div>
  );

  /* MỘT cây cho cả hai bố cục: xoay máy hay kéo cửa sổ qua 1024px không được dựng lại bàn giám khảo (mất câu
     đang nói). Ngăn đạo cụ trên điện thoại chỉ bị ẩn, nên chữ nháp và vết bút còn nguyên. */
  const cot = `de-giay min-w-0 ${rong ? "mcf-scroll overflow-y-auto" : ""}`;
  return (
    <div className={rong ? "flex min-h-0 flex-1 flex-col" : ""}>
      {day}
      {!rong && (
        <div key="dao-cu" className="sticky top-14 z-10 border-0 border-b-[1.5px] border-solid border-[#111] bg-white">
          <button type="button" aria-expanded={moDaoCu} onClick={() => setMoDaoCu((v) => !v)} className="flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-4 py-3 text-left text-[#111]">
            <FileText size={18} className="shrink-0" aria-hidden />
            <span className="min-w-0 flex-1"><span className="block text-[15px] font-bold">{tr("Đạo cụ và giấy nháp", "Supports et brouillon", "Materials and notes")}</span>
              {!moDaoCu && tomDaoCu && <span lang="fr" className="block truncate text-[13.5px] text-[#555]">{tomDaoCu}</span>}</span>
            <ChevronDown size={18} className={`shrink-0 transition-transform ${moDaoCu ? "rotate-180" : ""}`} aria-hidden />
          </button>
          {/* A1 phần 2: thẻ từ khoá luôn trong tầm tay, không phải mở ngăn. */}
          {!moDaoCu && c.loai === "noi" && phan.the && (
            <div className="grid grid-cols-3 gap-1.5 px-4 pb-3">{(st.the ?? []).map((x) => { const roi = st.daHoi.includes(x); return <button key={x} type="button" lang="fr" aria-pressed={roi} onClick={() => doiHoi(x)} className={`min-h-10 cursor-pointer truncate rounded-none border border-solid px-1.5 text-[14px] font-bold ${roi ? "border-[#15803d] bg-[#f0fdf4] text-[#15803d]" : "border-[#111] bg-white text-[#111]"}`}>{roi ? "✓ " : ""}{x}</button>; })}</div>
          )}
        </div>
      )}
      <div key="ban" ref={khungRef} className={rong ? "flex min-h-0 flex-1" : ""}>
        <article key="trai" className={`${cot} ${!rong && c.loai === "noi" ? "max-h-[50dvh] overflow-y-auto border-0 border-b-[1.5px] border-solid border-[#111]" : ""}`} hidden={!rong && !moDaoCu} style={rong ? { width: `${doRong}%` } : undefined}>{cotTrai}</article>
        {rong && <VachKeo key="vach" giaTri={doRong} khungRef={khungRef} onDoi={setDoRong} />}
        <article key="phai" className={`${cot} ${rong ? "flex-1" : ""}`} >{cotPhai}</article>
      </div>
    </div>
  );
}
