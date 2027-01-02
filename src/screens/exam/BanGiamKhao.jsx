import React, { useEffect, useRef, useState } from "react";
import { Mic, Loader2, Volume2, AlertTriangle, Eye, EyeOff, ArrowRight, CornerDownLeft, PencilLine, X, MessageCircle, Keyboard } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { coGiongPhap, docVaCho, dungDoc } from "../../shared/docCau.jsx";
import { tiengTuB64 } from "../../shared/tiengB64.js";
import { luotTinh, cauDuPhong } from "../../../supabase/functions/_shared/phanThiNoi.js";

/* BÀN GIÁM KHẢO của một phần thi Nói (25/12, « InteractiveExaminerDesk »): cột phải của phòng thi.
 *
 * Ai nói trước do quy chế quyết định (phanThiNoi.js): `moLoi` = thí sinh mở lời; `docThoai` = thí sinh trình
 * bày liền một mạch (pha A) rồi mới tranh biện (pha B). Còn lại giám khảo hỏi trước.
 *
 * GIÁM KHẢO KHÔNG BAO GIỜ CƯỚP LỜI: không có tự ngắt theo khoảng lặng. Lượt nói chỉ kết thúc khi thí sinh
 * bấm gửi (nút, Space, Enter, hoặc thả tay nếu đang nhấn giữ) hoặc khi chạm trần thời gian.
 *
 * Phòng thi giám sát: không bao giờ hiện chữ giám khảo, không nghe lại, không huỷ lượt; muốn nghe lại thì nói
 * « Pardon, pouvez-vous répéter ? » (máy chủ không tính là một lượt). Ngoại lệ duy nhất: máy không có tiếng
 * thì phải hiện chữ, nếu không thí sinh không biết câu hỏi là gì.
 *
 * PHÒNG THI KHÔNG BAO GIỜ TREO: máy chủ tự thay câu của AI bằng câu soạn sẵn khi AI nghĩ quá 6 giây. Còn khi
 * không gọi được cả máy chủ (mất mạng, hết lượt, quá hạn ở `HAN`), bàn chuyển sang HỎI TẠI CHỖ (`cb`): lấy câu
 * soạn sẵn kế tiếp (cauDuPhong, cùng hàm với máy chủ), đọc bằng giọng của máy, cất tệp ghi âm từng lượt. Cuối
 * phần, bộ điều phối báo máy chủ (`bu`) để các lượt đó vẫn được chép lời và chấm.
 *
 * GÕ CHỮ (26/12, `go`): chỉ ở Thi tiêu chuẩn, cho người không tiện nói hoặc máy không có mic. Lượt gõ gửi `chu`
 * thay cho tiếng, máy chủ tự kiểm chế độ thi. Phòng thi giám sát chỉ nhận lời nói.
 *
 * Màu đen trắng cố định như tờ đề. */
const NUT = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-none border-[1.5px] border-solid border-[#111] px-5 py-3 text-[14px] font-bold uppercase tracking-wide disabled:cursor-wait disabled:opacity-60";
export const NUT_DEN = `${NUT} bg-[#111] text-white hover:bg-[#333]`;
export const NUT_TRANG = `${NUT} bg-white text-[#111] hover:bg-[#f2f2f2]`;
const NUT_NHO = "inline-flex cursor-pointer items-center gap-1.5 rounded-none border border-solid border-[#999] bg-white px-3 py-1.5 text-[13px] font-bold text-[#111] hover:border-[#111] disabled:cursor-default disabled:opacity-50";
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
/* Chờ máy chủ tối đa bấy nhiêu giây rồi hỏi tại chỗ. Gồm cả tải tiếng lên và chép lời, nên dài hơn 6 giây nghĩ
   của AI; bài độc thoại nhiều phút thì chép lời lâu hơn hẳn. Đồng hồ phần thi đứng lại trong lúc chờ. */
const HAN = { mo: 14, luot: 20, docThoai: 75, ket: 6 };
const GIU_MS = 700;   // nhấn lâu hơn mức này thì thả tay là gửi; ngắn hơn là bấm bật, bấm lại để gửi

const loiMic = (e) => (e?.name === "NotAllowedError"
  ? tr("Bạn đã từ chối quyền dùng micro. Bật lại trong cài đặt trang của trình duyệt.", "Vous avez refusé l'accès au micro. Réactivez-le dans les réglages du site.", "You denied microphone access. Re-enable it in the site settings.")
  : tr("Không mở được micro. Kiểm tra micro rồi thử lại.", "Impossible d'ouvrir le micro. Vérifiez-le et réessayez.", "Couldn't open the microphone. Check it and try again."));

/* Tiếng giám khảo: biết khi nào đang nói, khi nào trình duyệt chặn tự phát. Không có tệp tiếng (câu hỏi tại chỗ,
   hoặc máy chủ đọc hỏng), hay tệp không phát được, thì dùng giọng Pháp của máy; máy không có giọng Pháp thì bàn hiện chữ. */
function useTieng() {
  const am = useRef(null), lan = useRef(0), boUrl = useRef(null);
  const [dangNoi, setDangNoi] = useState(false);
  const [chan, setChan] = useState(false);
  const [hong, setHong] = useState(false);
  const dung = () => { lan.current += 1; const a = am.current; am.current = null; if (a) { a.onended = null; a.onerror = null; try { a.pause(); } catch { /* */ } } boUrl.current?.(); boUrl.current = null; dungDoc(); setDangNoi(false); };
  const docMay = (chu, cham) => {
    if (!chu || !coGiongPhap()) return;
    const m = lan.current;
    setDangNoi(true);
    docVaCho(chu, cham ? 0.75 : 0.9).then(() => { if (lan.current === m) setDangNoi(false); });
  };
  const phat = ({ audio, chu }, cham = false) => {
    dung(); setChan(false); setHong(false);
    if (!audio) { docMay(chu, cham); return; }
    let t;
    try { t = tiengTuB64(audio); } catch { setHong(true); docMay(chu, cham); return; }
    boUrl.current = t.bo;
    const a = new Audio(t.url);
    a.playbackRate = cham ? 0.85 : 1;
    am.current = a;
    a.onended = () => { if (am.current === a) dung(); };
    const loiPhat = () => { if (am.current !== a) return; dung(); setHong(true); docMay(chu, cham); };
    a.onerror = loiPhat;
    setDangNoi(true);
    a.play().catch((e) => { if (e?.name !== "NotAllowedError") { loiPhat(); return; } if (am.current === a) { dung(); setChan(true); } });
  };
  /* Danh sách giọng của trình duyệt nạp trễ: hỏi sớm một lần. */
  useEffect(() => { coGiongPhap(); return dung; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { dangNoi, chan, hong, phat, dung };
}

/* Sóng âm THẬT của micro. Vẽ thẳng vào DOM theo khung hình, không qua state. */
function SongMic({ luong }) {
  const ref = useRef(null);
  useEffect(() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!luong || !AC) return undefined;
    let ac, h = 0;
    try {
      ac = new AC();
      const an = ac.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = 0.7;
      ac.createMediaStreamSource(luong).connect(an);
      const d = new window.Uint8Array(an.frequencyBinCount);
      const ve = () => {
        an.getByteFrequencyData(d);
        const o = ref.current?.children ?? [];
        for (let i = 0; i < o.length; i++) o[i].style.transform = `scaleY(${Math.max(0.08, d[3 + i * 3] / 255)})`;
        h = requestAnimationFrame(ve);
      };
      ve();
    } catch { /* máy không cho phân tích tiếng: thanh đứng yên, vẫn thu bình thường */ }
    return () => { cancelAnimationFrame(h); ac?.close?.().catch(() => {}); };
  }, [luong]);
  return <div ref={ref} aria-hidden data-song-mic className="flex h-12 min-w-0 flex-1 items-center gap-[3px]">{Array.from({ length: 32 }, (_, i) => <span key={i} className="h-full min-w-0 max-w-[6px] flex-1 origin-center rounded-full bg-[#c00]" style={{ transform: "scaleY(.08)" }} />)}</div>;
}

/* Chân dung giám khảo: nét vẽ đen trắng như tranh minh hoạ trên tờ đề, không phải ảnh người thật. */
function ChanDung({ noi }) {
  return (
    <div className="relative h-14 w-14 shrink-0 sm:h-[72px] sm:w-[72px]">
      {noi && <span aria-hidden className="absolute inset-0 rounded-full border-2 border-solid border-[#111] motion-safe:animate-ping" />}
      <svg viewBox="0 0 72 72" className="relative block h-full w-full rounded-full border-[1.5px] border-solid border-[#111] bg-[#eceff3]" role="img" aria-label={tr("Giám khảo", "Examinatrice", "Examiner")}>
        <circle cx="36" cy="11.5" r="6.5" fill="#33373f" />
        <path d="M19 37C16 18 26 13 36 13s20 5 17 24c-1 5-4 6-5 3l-1-9c-6 0-14-1-19-6-1 4-3 6-4 7l0 8c-1 3-4 2-5-3Z" fill="#33373f" />
        <path d="M30 44h12v11l-6 5-6-5Z" fill="#e3bfa3" />
        <path d="M24 29c4-1 8-3 10-6 4 4 9 5 14 5v8c0 8-6 14-12 14S24 44 24 36Z" fill="#f1d3ba" />
        <path d="M8 74c0-13 9-17 20-20l8 8 8-8c11 3 20 7 20 20Z" fill="#1e3a5f" />
        <path d="M28 54l8 8 8-8-2-2-6 5-6-5Z" fill="#fff" />
        <g fill="none" stroke="#111" strokeWidth="1.3"><circle cx="30.5" cy="35" r="4" /><circle cx="41.5" cy="35" r="4" /><path d="M34.5 35h3" /></g>
        <g fill="#111"><circle cx="30.5" cy="35.2" r="1.1" /><circle cx="41.5" cy="35.2" r="1.1" /></g>
        {noi ? <ellipse cx="36" cy="43.6" rx="2.8" ry="1.9" fill="#9d3b3b" /> : <path d="M32.5 42.8q3.5 2.6 7 0" fill="none" stroke="#9d3b3b" strokeWidth="1.5" strokeLinecap="round" />}
      </svg>
    </div>
  );
}

/* Mốc thời gian của bài độc thoại: khoảng khuyến nghị tô đậm, vạch chạy là lúc này. */
function MocDocThoai({ giay, toiDa, nen }) {
  const pt = (s) => `${Math.min(100, (s / toiDa) * 100)}%`;
  const phut = (s) => (s % 60 ? `${Math.floor(s / 60)} min ${s % 60}` : `${s / 60} min`);
  return (
    <div data-moc>
      <div className="flex items-baseline justify-between gap-3 text-[14px]">
        <span className="text-[#444]">{tr("Nên nói", "Durée conseillée", "Aim for")} <strong className="text-[#111]">{phut(nen[0])} – {phut(nen[1])}</strong></span>
        <strong className="text-[20px] tabular-nums">{mmss(giay)}</strong>
      </div>
      <div className="relative mt-1.5 h-3 border border-solid border-[#111] bg-white" role="progressbar" aria-valuemin={0} aria-valuemax={toiDa} aria-valuenow={giay} aria-label={tr("Thời gian trình bày", "Temps de parole", "Speaking time")}>
        <span className="absolute inset-y-0 bg-[#bbf7d0]" style={{ left: pt(nen[0]), right: `calc(100% - ${pt(nen[1])})` }} />
        <span className="absolute inset-y-0 left-0 bg-[#111]/55" style={{ width: pt(giay) }} />
      </div>
    </div>
  );
}

const oNhap = (el) => el?.closest?.("input, textarea, select, [contenteditable=true], a[href], [role=dialog]") || (el?.closest?.("button") && !el.closest("[data-mic]"));

export default function BanGiamKhao({ phan, ten, con: conGio = null, de, attemptId, api, bang, daCo, onLuot, onBan, hetGio, onXong, nhanTiep, xemThu, giamSat = false, khongMic = false, duPhong }) {
  const [luot, setLuot] = useState(daCo?.luot ?? []);
  const [phienId, setPhienId] = useState(daCo?.phienId ?? null);
  /* mo · nghe (tới lượt thí sinh) · ghi · gui · xong. `cb` = đang hỏi tại chỗ; các lượt đó mang cờ `cb`. */
  const [cb, setCb] = useState(() => !!daCo?.luot?.some((l) => l.cb));
  const [tt, setTt] = useState(() => (xemThu ? "xem" : daCo?.fin ? "xong" : daCo?.luot?.some((l) => l.cb) ? "nghe" : "mo"));
  const [dangMo, setDangMo] = useState(false);   // đang xin micro: lần đầu trình duyệt hỏi quyền, có khi vài giây
  const [loi, setLoi] = useState("");
  const [giay, setGiay] = useState(0);
  const [hienChu, setHienChu] = useState(khongMic && !giamSat);
  const [goBat, setGoBat] = useState(khongMic);
  const go = goBat && !giamSat;
  const [nhap, setNhap] = useState("");
  const tieng = useTieng();
  const con = useRef(true), daXong = useRef(false), daGoi = useRef(false), bamLuc = useRef(0), choGui = useRef(false);
  const ttRef = useRef(tt); ttRef.current = tt;
  const hetGioRef = useRef(false); hetGioRef.current = !!hetGio;

  useEffect(() => { con.current = true; return () => { con.current = false; }; }, []);
  useEffect(() => { onLuot?.({ luot: luot.map(({ ai, chu, nhac, cb: c, tep, go: g }) => ({ ai, chu, ...(nhac ? { nhac } : {}), ...(g ? { go: true } : {}), ...(c ? { cb: true, tep: tep ?? null } : {}) })), phienId, fin: tt === "xong" }); }, [luot, phienId, tt]); // eslint-disable-line react-hooks/exhaustive-deps

  const soHs = luotTinh(luot);
  const loiGk = [...luot].reverse().find((l) => l.ai === "gk" && l.chu);
  const phaA = !!phan.docThoai && soHs === 0;
  const toiDa = phaA ? phan.docThoai : phan.docThoai ? 180 : 120;
  /* Bộ đếm: phần có độc thoại thì đếm câu hỏi tranh biện, không đếm bài độc thoại. */
  const tongLuot = phan.docThoai ? phan.luot - 1 : phan.luot;
  const luotThu = Math.min(tongLuot, Math.max(1, soHs + (tt === "xong" ? 0 : 1) - (phan.docThoai ? 1 : 0)));

  /* Mọi lời gọi máy chủ đều báo « đang bận » để đồng hồ phần thi đứng lại, và đều có hạn chờ. */
  const goi = async (than, han) => {
    onBan?.(true);
    let h;
    try { return await Promise.race([api(than), new Promise((ok) => { h = setTimeout(() => ok({ ok: false, ma: "QUA_GIO" }), han * 1000); })]); }
    catch { return { ok: false, ma: "MANG" }; } finally { clearTimeout(h); onBan?.(false); }
  };

  /* ── Hỏi tại chỗ ── câu soạn sẵn kế tiếp, cho lượt vừa nói (`hs`) nếu có. */
  const hoiTaiCho = (truoc, hs = null) => {
    const ds = hs ? [...truoc, { ai: "hs", chu: "", ...hs, cb: true }] : truoc;
    const { chu, fin } = cauDuPhong(duPhong, ds);
    const l = { ai: "gk", chu, cb: true };
    setCb(true); setLuot([...ds, l]); tieng.phat(l);
    ttRef.current = fin ? "xong" : "nghe"; setTt(ttRef.current);
  };

  const moPhien = async () => {
    setLoi(""); setTt("mo");
    const kq = attemptId ? await goi({ viec: "bat_dau", attemptId, phan: phan.so, ma: de?.ma, the: de?.the }, HAN.mo) : { ok: false };
    if (!con.current) return;
    if (!kq?.ok) { hoiTaiCho([]); return; }
    setPhienId(kq.phienId);
    if (kq.tiep) {
      const ds = kq.luot ?? [];
      setLuot(ds);
      if (kq.fin) { setTt("xong"); return; }
      /* Tải lại trang đúng lúc chờ giám khảo đáp: xin câu đáp cho lượt đã lưu. Không thì nghe lại câu đang chờ. */
      if (ds.at(-1)?.ai === "hs") { await dap(kq.phienId, { tiep: true }, null, ds); return; }
      if (ds.at(-1)?.chu) tieng.phat(ds.at(-1));
      setTt("nghe"); return;
    }
    setLuot(kq.replique ? [{ ai: "gk", chu: kq.replique, audio: kq.audio }] : []);
    tieng.phat({ audio: kq.audio, chu: kq.replique });
    setTt("nghe");
  };
  /* Lượt làm (attempt) mở không đồng bộ khi vào phần: chờ tối đa 6 giây rồi hỏi tại chỗ. */
  useEffect(() => {
    if (tt !== "mo" || daGoi.current) return undefined;
    if (attemptId) { daGoi.current = true; moPhien(); return undefined; }
    const h = setTimeout(() => { daGoi.current = true; hoiTaiCho([]); }, 6000);
    return () => clearTimeout(h);
  }, [tt, attemptId]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Gửi một lượt và nhận câu đáp. Lỗi mạng nhanh thì thử lại một lần; vẫn hỏng hoặc quá hạn thì hỏi tại chỗ,
     câu vừa nói đã nằm trong tệp `tep`. `ds` = hội thoại trước lượt này (khi tải lại trang: đã gồm lượt đó). */
  const dap = async (id, than, tep, ds) => {
    ttRef.current = "gui"; setTt("gui");
    let kq = null;
    for (let lan = 0; lan < 2; lan++) {
      kq = await goi({ viec: "luot", phienId: id, ...than, ...(tep ? { tep } : {}), ...(hetGioRef.current ? { het: true } : {}) }, phaA ? HAN.docThoai : HAN.luot);
      if (!con.current) return;
      if (kq?.ok || kq?.ma !== "MANG") break;
    }
    if (kq?.ok) {
      const l = { ai: "gk", chu: kq.replique, audio: kq.audio };
      setLuot([...ds, ...(than.tiep ? [] : [{ ai: "hs", chu: kq.chep_loi, ...(than.chu ? { go: true } : {}), ...(kq.nhac ? { nhac: true } : {}) }]), l]);
      tieng.phat(l);
      setTt(kq.fin ? "xong" : "nghe");
      return;
    }
    if (kq?.ma === "KHONG_NGHE_RO" && !than.chu) { setLoi(tr("Giám khảo chưa nghe rõ. Nói lại gần micro hơn nhé.", "L'examinatrice n'a pas bien entendu. Répétez plus près du micro.", "The examiner didn't hear clearly. Repeat closer to the mic.")); setTt("nghe"); return; }
    if (["PHIEN_DA_KET_THUC", "HET_LUOT_TRONG_PHIEN"].includes(kq?.ma)) { setTt("xong"); return; }
    hoiTaiCho(ds, than.tiep ? null : { tep, ...(than.chu ? { chu: than.chu, go: true } : kq?.chep_loi ? { chu: kq.chep_loi } : {}) });
  };

  const gui = async () => {
    if (ttRef.current !== "ghi") return;
    ttRef.current = "gui"; setTt("gui");
    const d = await bang.thoiLuot();
    if (!con.current) return;
    if (!d) { setLoi(tr("Không thu được tiếng. Kiểm tra micro rồi nói lại.", "Aucun son capté. Vérifiez le micro.", "No sound captured. Check your microphone.")); setTt("nghe"); return; }
    const { blob, ...than } = d;
    const tep = await bang.catLuot({ blob, duoi: d.duoi, attemptId, so: phan.so });
    if (!con.current) return;
    if (cb) hoiTaiCho(luot, { tep }); else await dap(phienId, than, tep, luot);
  };
  const guiChu = async () => {
    const chu = nhap.replace(/[ \t]+/g, " ").trim();
    if (!chu || ttRef.current !== "nghe") return;
    setNhap(""); setLoi(""); tieng.dung();
    if (cb) hoiTaiCho(luot, { chu, go: true }); else await dap(phienId, { chu }, null, luot);
  };
  const huy = async () => {
    if (giamSat || phaA || ttRef.current !== "ghi") return;
    ttRef.current = "nghe";
    await bang.thoiLuot();
    if (con.current) setTt("nghe");
  };
  const noi = async () => {
    if (dangMo || tieng.dangNoi || ttRef.current !== "nghe") return;
    setLoi(""); setDangMo(true);
    try { await bang.batLuot(); setGiay(0); ttRef.current = "ghi"; setTt("ghi"); } catch (e) { setLoi(loiMic(e)); } finally { setDangMo(false); }
  };
  /* Nhấn giữ hoặc bấm. Nhấn xuống là bắt đầu; giữ lâu rồi thả tay là gửi; bấm nhanh thì bấm lần nữa mới gửi.
     Bài độc thoại không gửi bằng thả tay hay phím: chỉ nút « Tôi đã trình bày xong », tránh chạm nhầm mất bài. */
  const xuong = () => {
    if (ttRef.current === "ghi") { if (!phaA) gui(); return; }
    bamLuc.current = Date.now(); choGui.current = true;
    noi();
  };
  const len = () => { const giu = choGui.current && Date.now() - bamLuc.current > GIU_MS; choGui.current = false; if (giu && !phaA && ttRef.current === "ghi") gui(); };
  const phim = useRef({}); phim.current = { xuong, len, huy, gui, phaA, go };
  useEffect(() => {
    const dung = () => ["nghe", "ghi"].includes(ttRef.current) && !phim.current.go;
    const kd = (e) => {
      if (e.key === "Escape" && !giamSat && ttRef.current === "ghi") { phim.current.huy(); return; }
      if (e.key === "Enter" && ttRef.current === "ghi" && !phim.current.phaA && !oNhap(e.target)) { e.preventDefault(); phim.current.gui(); return; }
      if (e.code !== "Space" || !dung() || oNhap(e.target)) return;
      e.preventDefault();
      if (!e.repeat) phim.current.xuong();
    };
    const ku = (e) => { if (e.code !== "Space" || oNhap(e.target)) return; e.preventDefault(); phim.current.len(); };
    const tha = () => phim.current.len();
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
    window.addEventListener("pointerup", tha);
    return () => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); window.removeEventListener("pointerup", tha); };
  }, [giamSat]);

  const chay = tt === "ghi";
  useEffect(() => { if (!chay) return undefined; const d = Date.now(); const h = setInterval(() => setGiay(Math.floor((Date.now() - d) / 1000)), 250); return () => clearInterval(h); }, [chay]);
  useEffect(() => { if (tt === "ghi" && giay >= toiDa) gui(); }, [giay]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Sang phần sau. Phiên trên máy chủ còn mở (thí sinh tự bấm sang sớm) thì báo khép, không phải chờ. */
  const roi = () => {
    if (daXong.current) return;
    daXong.current = true; tieng.dung(); bang.nghi();
    if (!cb && phienId && tt === "nghe") api({ viec: "ket", phienId, im: true }).catch(() => {});
    onXong();
  };
  /* Đồng hồ phần thi về 0: câu đang nói dở được gửi nốt (kèm `het`, máy chủ khép luôn); không có câu dở thì giám
     khảo nói câu khép phần. Nghe xong mới sang. */
  const khep = async () => {
    ttRef.current = "gui"; setTt("gui");
    const kq = !cb && phienId ? await goi({ viec: "ket", phienId }, HAN.ket) : null;
    if (!con.current) return;
    const l = kq?.ok && kq.replique ? { ai: "gk", chu: kq.replique, audio: kq.audio } : { ai: "gk", chu: cauDuPhong({ ...duPhong, luot: 0 }, luot).chu };
    setLuot((ds) => [...ds, l]); tieng.phat(l); setTt("xong");
  };
  useEffect(() => {
    if (!hetGio || tieng.dangNoi) return undefined;
    if (tt === "ghi") { gui(); return undefined; }
    if (tt === "nghe" && go && nhap.trim()) { guiChu(); return undefined; }
    if (tt === "nghe") { khep(); return undefined; }
    if (tt !== "xong") { if (tt === "xem") roi(); return undefined; }
    const h = setTimeout(roi, loiGk && coChu(loiGk) ? 2500 : 400);   // chỉ có chữ thì để kịp đọc
    return () => clearTimeout(h);
  }, [hetGio, tt, tieng.dangNoi]); // eslint-disable-line react-hooks/exhaustive-deps

  const coChu = (l) => l.ai === "gk" && l.chu && (((!l.audio || tieng.hong) && !coGiongPhap()) || (!giamSat && hienChu));
  const nhatKy = !giamSat && hienChu;
  const loiCu = luot.filter((l) => l.chu && l !== loiGk).reverse();
  const cham = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse), (max-width: 1023px)").matches;
  const trangThai = tt === "mo" ? tr("Đang vào phòng…", "Arrive dans la salle…", "Coming in…")
    : tieng.dangNoi ? tr("Đang nói", "Parle", "Speaking")
      : tt === "gui" ? (soHs === 0 && phan.docThoai ? tr("Đang xem lại ghi chép và soạn câu hỏi…", "Relit ses notes et prépare ses questions…", "Reviewing notes and preparing questions…") : tr("Đang suy nghĩ…", "Réfléchit…", "Thinking…"))
        : tt === "ghi" ? (phaA ? tr("Đang ghi chép", "Prend des notes", "Taking notes") : tr("Đang lắng nghe bạn", "Vous écoute", "Listening to you"))
          : tt === "xong" ? tr("Phần này đã xong", "Cette partie est terminée", "This part is over") : tr("Chờ bạn trả lời", "Attend votre réponse", "Waiting for you");

  return (
    <div className="grid gap-4" data-ban-gk={tt}>
      {/* ── Đầu bàn: chân dung, sóng tiếng, đồng hồ, lượt ── */}
      <header className="flex items-center gap-3 border-[1.5px] border-solid border-[#111] bg-white p-3 sm:gap-4 sm:p-4">
        <ChanDung noi={tieng.dangNoi} />
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-[17px] font-bold leading-tight sm:text-[20px]">{ten}</h2>
          <p role="status" className="m-0 mt-1 flex items-center gap-2 text-[14px] text-[#444]">
            {["mo", "gui"].includes(tt) && <Loader2 size={14} className="mcf-spin shrink-0" aria-hidden />}
            {tieng.dangNoi && <span aria-hidden data-song-gk className="mcf-song-chay flex h-4 items-center gap-[2px]">{[60, 100, 70, 90, 50, 80].map((h, i) => <span key={i} className="w-[3px] rounded-full bg-[#111]" style={{ height: `${h}%`, animationDelay: `${i * 0.12}s` }} />)}</span>}
            <span className="min-w-0">{tr("Giám khảo", "Examinatrice", "Examiner")} : {trangThai}</span>
          </p>
        </div>
        <div className="shrink-0 text-right">
          {conGio != null && <div className={`text-[24px] font-bold leading-none tabular-nums sm:text-[28px] ${conGio <= 30 ? "text-[#c00]" : ""}`}>{mmss(conGio)}</div>}
          {tt !== "xem" && <div className="mt-1.5 text-[13px] text-[#444]" data-luot>{phaA ? tr("Phần trình bày", "Exposé", "Presentation") : <>{tr("Lượt trao đổi", "Échange", "Exchange")} <strong className="tabular-nums text-[#111]">{luotThu}/{tongLuot}</strong></>}</div>}
        </div>
      </header>

      {tt === "xem" && <p className="m-0 border border-dashed border-[#999] p-4 text-[14px] text-[#444]">{tr("Chế độ xem thử: ở đây giám khảo AI hỏi và học sinh trả lời bằng giọng nói. Ghi âm được tắt.", "Mode aperçu : ici l'examinateur IA interroge l'élève à l'oral. L'enregistrement est désactivé.", "Preview: here the AI examiner talks with the student. Recording is off.")}</p>}

      {/* ── Ai nói trước ── */}
      {phan.moLoi && soHs === 0 && !["mo", "xem", "xong"].includes(tt) && (
        <p data-mo-loi className="m-0 flex items-start gap-3 border-0 border-l-4 border-solid border-[#111] bg-[#fef9c3] p-4 text-[15.5px] leading-snug text-[#111]">
          <MessageCircle size={20} className="mt-0.5 shrink-0" aria-hidden />
          <span>{phan.kieu === "nhap_vai" && !phan.sanSang
            ? tr("Ở phần này, BẠN là người chủ động mở lời chào và nêu yêu cầu trước cho giám khảo!", "Dans cette partie, c'est VOUS qui saluez et prenez la parole en premier !", "In this part, YOU greet the examiner and speak first!")
            : tr("Ở phần này, BẠN là người chủ động mở lời chào và đặt câu hỏi trước cho giám khảo!", "Dans cette partie, c'est VOUS qui saluez et posez les questions en premier !", "In this part, YOU greet the examiner and ask questions first!")}</span>
        </p>
      )}

      {/* ── Lời giám khảo: nghe trước ── */}
      {loiGk && tt !== "ghi" && (tieng.chan || coChu(loiGk) || (!tieng.dangNoi && tt === "nghe")) && (
        <div data-loi-gk className="grid gap-3 border-0 border-l-[3px] border-solid border-[#111] pl-4">
          {tieng.chan ? (
            <button type="button" onClick={() => tieng.phat(loiGk)} className={`${NUT_DEN} w-fit`}><Volume2 size={16} aria-hidden /> {tr("Bấm để nghe giám khảo", "Cliquez pour écouter", "Click to hear the examiner")}</button>
          ) : coChu(loiGk) ? <p lang="fr" className="m-0 text-[17px] font-semibold leading-relaxed">{loiGk.chu}</p>
            : (
              <p className="m-0 text-[15.5px] leading-relaxed text-[#222]"><Volume2 size={16} className="mr-1.5 inline align-[-3px]" aria-hidden />
                {phaA ? tr("Giám khảo vừa mời bạn trình bày.", "L'examinatrice vous a invité·e à présenter.", "The examiner has invited you to present.")
                  : <>{phan.moLoi ? tr("Giám khảo vừa đáp lời bạn. Hãy nói tiếp bằng tiếng Pháp, hoặc nói", "L'examinatrice vous a répondu. Poursuivez en français, ou dites", "The examiner has replied. Carry on in French, or say") : tr("Giám khảo vừa đặt câu hỏi. Hãy trả lời bằng tiếng Pháp, hoặc nói", "L'examinatrice a parlé. Répondez en français, ou dites", "The examiner has spoken. Answer in French, or say")} <strong lang="fr">« Pardon, pouvez-vous répéter ? »</strong> {tr("nếu bạn cần nghe lại.", "si vous voulez réentendre.", "to hear it again.")}</>}</p>
            )}
        </div>
      )}
      {!giamSat && loiGk && (loiGk.audio || coGiongPhap()) && ["nghe", "xong"].includes(tt) && !tieng.chan && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setHienChu((v) => !v)} aria-pressed={hienChu} className={NUT_NHO}>{hienChu ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />} {hienChu ? tr("Ẩn chữ", "Masquer le texte", "Hide text") : tr("Hiện chữ câu hỏi", "Afficher le texte", "Show the text")}</button>
          <button type="button" disabled={tieng.dangNoi} onClick={() => tieng.phat(loiGk, true)} className={NUT_NHO}><span aria-hidden>🐢</span> {tr("Nghe lại chậm (0.85x)", "Réécouter lentement (0,85x)", "Replay slowly (0.85x)")}</button>
        </div>
      )}

      {cb && tt !== "xong" && (
        <p data-hoi-tai-cho className="m-0 border border-solid border-[#999] bg-[#f4f4f4] p-3 text-[14px] leading-snug text-[#333]">
          {go ? tr("Chưa kết nối được giám khảo AI: các câu hỏi tiếp theo lấy từ bộ câu soạn sẵn. Bạn cứ trả lời như bình thường.", "L'examinatrice IA est injoignable : les questions suivantes sont préparées à l'avance. Répondez normalement.", "Can't reach the AI examiner: the next questions come from a prepared list. Answer as usual.")
            : tr("Chưa kết nối được giám khảo AI: các câu hỏi tiếp theo lấy từ bộ câu soạn sẵn. Bạn cứ trả lời như bình thường, bài vẫn được ghi âm để chấm.", "L'examinatrice IA est injoignable : les questions suivantes sont préparées à l'avance. Répondez normalement, votre épreuve est enregistrée pour l'évaluation.", "Can't reach the AI examiner: the next questions come from a prepared list. Answer as usual; you're still recorded for grading.")}
        </p>
      )}
      {loi && <p role="alert" className="m-0 flex items-start gap-2 border-[1.5px] border-solid border-[#c00] bg-[#fff1f1] p-3 text-[14px] font-bold text-[#c00]"><AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden /> {loi}</p>}

      {/* ── Đang nói ── */}
      {chay && (
        <div className="grid gap-4 border-[1.5px] border-solid border-[#c00] bg-white p-4 sm:p-5" data-dang-noi={phaA ? "A" : "B"}>
          {phaA && (
            <>
              <p className="m-0 flex items-start gap-2.5 text-[15.5px] leading-snug text-[#222]"><PencilLine size={18} className="mt-0.5 shrink-0" aria-hidden /> {tr("Giám khảo đang chăm chú lắng nghe và ghi chép luận điểm của bạn (không ngắt lời)…", "L'examinatrice vous écoute attentivement et prend des notes, sans vous interrompre…", "The examiner is listening closely and taking notes, without interrupting…")}</p>
              <MocDocThoai giay={giay} toiDa={toiDa} nen={phan.nen ?? [Math.round(toiDa / 2), toiDa]} />
            </>
          )}
          <div className="flex items-center gap-4">
            <span className="mcf-ghi-nhip grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#c00] text-white"><Mic size={21} aria-hidden /></span>
            <SongMic luong={bang.luong()} />
            {!phaA && <span className="text-[20px] font-bold tabular-nums">{mmss(giay)}</span>}
          </div>
          {!phaA && toiDa - giay <= 15 && <p role="status" className="m-0 text-[14px] font-bold text-[#c00]">{tr("Sắp chạm giới hạn của một lượt nói, hãy kết câu.", "Limite de temps de parole bientôt atteinte, concluez.", "Turn limit is near, wrap up.")}</p>}
          <div className="flex flex-wrap items-center gap-2">
            {phaA ? <button type="button" onClick={gui} className={`${NUT_DEN} text-left`}>{phan.kieu === "tranh_luan" ? tr("Tôi đã trình bày xong: chuyển sang tranh biện với giám khảo", "J'ai terminé : passer au débat", "I'm done: move to the debate") : tr("Tôi đã trình bày xong: chuyển sang câu hỏi của giám khảo", "J'ai terminé : passer aux questions", "I'm done: move to the questions")} <ArrowRight size={16} className="shrink-0" aria-hidden /></button>
                : <>
                  <button type="button" onClick={gui} className={NUT_DEN}>{tr("Gửi câu trả lời", "Envoyer la réponse", "Send answer")} <CornerDownLeft size={16} aria-hidden /></button>
                  {!giamSat && <button type="button" onClick={huy} className={NUT_TRANG}><X size={15} aria-hidden /> {tr("Huỷ, nói lại", "Annuler et refaire", "Cancel and redo")} <kbd className="font-sans text-[12px] font-normal normal-case text-[#555]">Esc</kbd></button>}
                </>}
          </div>
          {!phaA && <p className="m-0 text-[13.5px] text-[#555]">{tr("Cứ nghỉ lấy hơi, tìm từ: giám khảo chỉ đáp khi bạn bấm gửi.", "Prenez votre temps : l'examinatrice ne répond que lorsque vous envoyez.", "Take your time: the examiner only replies once you send.")}</p>}
        </div>
      )}

      {/* ── Trả lời bằng bàn phím (chỉ Thi tiêu chuẩn) ── */}
      {!giamSat && tt === "nghe" && !tieng.chan && (
        <label data-bat-go className="flex w-fit cursor-pointer items-center gap-2.5 text-[14.5px] text-[#222]">
          <input type="checkbox" checked={goBat} onChange={(e) => { setGoBat(e.target.checked); setLoi(""); }} className="h-5 w-5 shrink-0 accent-[#111]" />
          <Keyboard size={17} className="shrink-0" aria-hidden /> {tr("Trả lời bằng bàn phím khi không tiện nói", "Répondre au clavier si vous ne pouvez pas parler", "Type your answers when you can't speak")}
        </label>
      )}
      {go && tt === "nghe" && !tieng.chan && (
        <div data-go-chu className="grid gap-3 border-[1.5px] border-solid border-[#111] bg-white p-4">
          <textarea lang="fr" value={nhap} onChange={(e) => setNhap(e.target.value)} rows={phaA ? 10 : 3} maxLength={phaA ? 6000 : 1500} spellCheck={false} autoFocus
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !phaA && !e.nativeEvent.isComposing) { e.preventDefault(); guiChu(); } }}
            aria-label={tr("Câu trả lời của bạn", "Votre réponse", "Your answer")}
            placeholder={phaA ? tr("Gõ bài trình bày của bạn bằng tiếng Pháp", "Écrivez votre exposé en français", "Type your talk in French") : tr("Gõ câu trả lời bằng tiếng Pháp", "Écrivez votre réponse en français", "Type your answer in French")}
            className="box-border w-full resize-y rounded-none border-[1.5px] border-solid border-[#999] bg-white p-3 font-sans text-[16.5px] leading-relaxed text-[#111] outline-none focus:border-[#111]" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="m-0 text-[13.5px] text-[#555]">{tr("Bài gõ chữ không chấm được phát âm.", "La prononciation ne peut pas être évaluée au clavier.", "Pronunciation can't be graded from typed answers.")}</p>
            <button type="button" onClick={guiChu} disabled={!nhap.trim()} className={`${NUT_DEN} disabled:cursor-not-allowed`}>{phaA ? tr("Tôi đã trình bày xong", "J'ai terminé", "I'm done") : tr("Gửi câu trả lời", "Envoyer la réponse", "Send answer")} <CornerDownLeft size={16} aria-hidden /></button>
          </div>
        </div>
      )}

      {/* ── Nút mic lớn ── */}
      {!go && tt === "nghe" && !tieng.chan && (
        <button type="button" data-mic disabled={tieng.dangNoi || dangMo} onPointerDown={(e) => { if (e.button === 0) xuong(); }}
          onClick={(e) => { if (e.detail === 0) { choGui.current = false; noi(); } }} onContextMenu={(e) => e.preventDefault()}
          className="flex w-full cursor-pointer touch-manipulation select-none flex-col items-center gap-3 rounded-none border-[1.5px] border-solid border-[#111] bg-[#f4f4f4] px-4 py-6 text-center text-[#111] hover:bg-[#ececec] disabled:cursor-default disabled:opacity-55">
          <span className="grid h-[72px] w-[72px] place-items-center rounded-full bg-[#111] text-white">{dangMo ? <Loader2 size={28} className="mcf-spin" aria-hidden /> : <Mic size={32} aria-hidden />}</span>
          <span className="text-[17px] font-bold">
            {dangMo ? tr("Đang mở micro…", "Ouverture du micro…", "Opening the microphone…")
              : tieng.dangNoi ? tr("Giám khảo đang nói…", "L'examinatrice parle…", "The examiner is speaking…")
                : phaA ? tr("Bấm để bắt đầu trình bày", "Cliquez pour commencer votre exposé", "Click to start your talk")
                  : cham ? (phan.moLoi && soHs === 0 ? tr("Nhấn giữ hoặc chạm để mở lời", "Maintenez ou touchez pour commencer", "Hold or tap to start") : tr("Nhấn giữ hoặc chạm để trả lời", "Maintenez ou touchez pour répondre", "Hold or tap to answer"))
                    : phan.moLoi && soHs === 0 ? tr("Nhấn giữ hoặc bấm Space để mở lời", "Maintenez ou appuyez sur Espace pour commencer", "Hold or press Space to start")
                      : tr("Nhấn giữ hoặc bấm Space để trả lời", "Maintenez ou appuyez sur Espace pour répondre", "Hold or press Space to answer")}
          </span>
        </button>
      )}

      {!["mo", "gui", "ghi"].includes(tt) && (
        <button type="button" onClick={roi} className={`${tt === "xong" || tt === "xem" ? NUT_DEN : NUT_TRANG} w-fit`}>{nhanTiep} <ArrowRight size={15} aria-hidden /></button>
      )}
      {/* Lời đã qua nằm DƯỚI nút mic: hội thoại dài ra cũng không đẩy nút đi. Mới nhất ở trên. */}
      {nhatKy && loiCu.length > 0 && (
        <ol className="m-0 grid list-none gap-3 p-0">
          {loiCu.map((l, i) => (
            <li key={i} className={`border-0 border-l-[3px] border-solid pl-4 ${l.ai === "gk" ? "border-[#111]" : "border-[#bbb]"}`}>
              <span className="block text-[13px] font-bold text-[#555]">{l.ai === "gk" ? tr("Giám khảo", "Examinatrice", "Examiner") : tr("Bạn", "Vous", "You")}</span>
              <span lang="fr" className={`text-[16px] leading-relaxed ${l.ai === "gk" ? "font-semibold text-[#111]" : "text-[#333]"}`}>{l.chu}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
