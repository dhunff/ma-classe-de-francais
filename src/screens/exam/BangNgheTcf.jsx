import React, { useEffect, useRef, useState } from "react";
import { Headphones, Volume2, PenLine, Check, AlertTriangle } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { ghiSuKien } from "../../shared/suKien.js";
import { tr } from "../../shared/i18n.jsx";
import { chayBang, tenTepSoCau } from "../../shared/bangNgheTcf.js";
import { usePhong } from "./congCuThi.jsx";

/* Bộ phát DUY NHẤT của phần Nghe TCF (luật chạy ở shared/bangNgheTcf.js). Một thẻ audio cho cả băng: điện thoại
   chỉ cho phát tự động trên đúng thẻ đã được người dùng bấm. Tệp tải về trước thành blob nên mất mạng giữa đoạn
   không làm đứt câu đang nghe. */
const KHO = "/am-thanh/tcf/";   // « Question N » đã chỉnh to đều (scripts/nhap/tcf_chuan_am_so_cau.mjs)

/* Đoạn im lặng rất ngắn, phát ngay trong cú bấm để trình duyệt cho phép các lần phát sau. */
const tiengIm = () => {
  const n = 800, b = new DataView(new ArrayBuffer(44 + n));
  const chu = (o, s) => [...s].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  chu(0, "RIFF"); b.setUint32(4, 36 + n, true); chu(8, "WAVEfmt "); b.setUint32(16, 16, true);
  b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true);
  b.setUint16(32, 1, true); b.setUint16(34, 8, true); chu(36, "data"); b.setUint32(40, n, true);
  for (let i = 0; i < n; i++) b.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([b.buffer], { type: "audio/wav" }));
};

export default function BangNgheTcf({ ds, attemptId, xemThu = false, onCau, onDaPhat }) {
  const the = useRef(null);
  const song = useRef(true);
  const kho = useRef(new Map());
  const daPhat = useRef(new Set());
  const daXin = useRef(new Set());
  const thoat = useRef(null);      // huỷ lượt chờ / lượt phát đang treo khi rời phần thi
  const [dangChay, setDangChay] = useState(false);
  const [tt, setTt] = useState(null);          // { cau, pha }
  const [loi, setLoi] = useState("");
  const [ngung, setNgung] = useState(false);   // máy tự dừng tiếng (cuộc gọi, rút tai nghe)
  const [hetBang, setHetBang] = useState(false);
  const [daBatDau, setDaBatDau] = useState(false);
  const [docXong, setDocXong] = useState(xemThu);

  const amLuong = usePhong()?.amLuong ?? 100;
  useEffect(() => { if (the.current) the.current.volume = Math.max(0, Math.min(1, amLuong / 100)); }, [amLuong]);

  useEffect(() => {
    song.current = true;
    return () => {
      song.current = false;
      thoat.current?.();
      for (const p of kho.current.values()) p.then((u) => URL.revokeObjectURL(u), () => {});
      kho.current.clear();
    };
  }, []);

  const capNhatDaPhat = () => onDaPhat?.(new Set(daPhat.current));

  /* Tải lại trang giữa chừng: máy chủ vẫn nhớ câu nào đã phát. */
  useEffect(() => {
    if (xemThu || !attemptId) return undefined;
    let con = true;
    supabase.from("attempts").select("audio_plays").eq("id", attemptId).maybeSingle().then(({ data }) => {
      if (!con) return;
      for (const c of ds) if (Number(data?.audio_plays?.[c.id] ?? 0) > 0 && !daXin.current.has(c.id)) daPhat.current.add(c.id);
      if (daPhat.current.size) { setDaBatDau(true); capNhatDaPhat(); }
      if (ds.every((c) => daPhat.current.has(c.id))) setHetBang(true);
      setDocXong(true);
    });
    return () => { con = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId, xemThu]);

  const tai = (url) => {
    if (!kho.current.has(url)) {
      const p = fetch(url).then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.blob(); }).then((b) => URL.createObjectURL(b));
      p.catch(() => kho.current.delete(url));   // hỏng thì quên đi để lần sau tải lại được
      kho.current.set(url, p);
    }
    return kho.current.get(url);
  };
  const taiSoCau = (n) => tai(`${KHO}${tenTepSoCau(n)}.mp3`);

  const phat = (url) => new Promise((xong, hong) => {
    const a = the.current;
    if (!a) { hong(new Error("khong co the")); return; }
    const don = () => { a.onended = a.onerror = a.onpause = a.onplay = null; thoat.current = null; setNgung(false); };
    a.onended = () => { don(); xong(); };
    a.onerror = () => { don(); hong(new Error("audio")); };
    a.onplay = () => setNgung(false);
    a.onpause = () => { if (!a.ended && song.current) setNgung(true); };
    thoat.current = () => { don(); a.pause(); hong(new Error("dung")); };
    a.src = url;
    a.play().catch((e) => { don(); hong(e); });
  });
  const nghi = (ms) => new Promise((xong) => {
    const id = setTimeout(() => { thoat.current = null; xong(); }, ms);
    thoat.current = () => { clearTimeout(id); xong(); };
  });
  const xin = async (id) => {
    if (xemThu) return true;
    const { data, error } = await supabase.rpc("exam_play_audio", { p_attempt: attemptId, p_question: id });
    if (error) { console.warn("[exam] exam_play_audio hỏng:", error.message); throw error; }
    if (data?.allowed) { ghiSuKien("nghe_audio", { questionId: id, attemptId, duLieu: { lan: 1, nguon: "thi" } }); return true; }
    if (data?.reason === "limit") return false;
    throw new Error(data?.reason || "khong ghi nhan");   // không phải hết lượt: đừng lặng lẽ bỏ qua cả băng
  };

  const chay = async () => {
    if (dangChay || !docXong || hetBang) return;
    setDangChay(true); setDaBatDau(true); setLoi("");
    const im = tiengIm();
    await phat(im).catch(() => {});
    URL.revokeObjectURL(im);
    const kq = await chayBang({
      ds, daPhat: daPhat.current, daXin: daXin.current, tai, taiSoCau, xin, phat, nghi,
      dung: () => !song.current,
      bao: (x) => { if (!song.current) return; setTt(x); capNhatDaPhat(); if (x.pha === "so") onCau?.(x.cau.id); },
    });
    if (!song.current) return;
    setDangChay(false); setTt(null); capNhatDaPhat(); onCau?.(null);
    if (kq.xong) setHetBang(true);
    if (kq.loi) setLoi(kq.loi === "mang"
      ? tr("Mất kết nối nên băng đang dừng. Bấm « Nghe tiếp » để đi tiếp từ câu này, bạn không bị mất lượt nghe.", "Connexion perdue : l'écoute est suspendue. Cliquez sur « Reprendre » pour repartir de cette question, sans perdre l'écoute.", "Connection lost: the recording is paused. Click \"Resume\" to continue from this question without losing it.")
      : tr("Trình duyệt chưa phát được câu này. Bấm « Nghe tiếp » để thử lại.", "Le navigateur n'a pas pu lire cette question. Cliquez sur « Reprendre ».", "The browser couldn't play this question. Click \"Resume\" to try again."));
  };

  const mo = !xemThu && (!attemptId || !docXong);
  const Hinh = hetBang ? Check : tt?.pha === "nghe" || tt?.pha === "so" ? Volume2 : tt?.pha === "tra_loi" ? PenLine : Headphones;
  const chu = hetBang ? tr("Đã phát hết phần Nghe", "Écoute terminée", "Listening finished")
    : tt ? `Question ${tt.cau.so}`
    : tr("Phần Nghe phát liền một mạch", "L'écoute se déroule sans interruption", "The recording plays straight through");
  const phu = hetBang ? tr("Bạn còn thời gian thì xem lại câu trả lời rồi nộp phần này.", "S'il vous reste du temps, relisez vos réponses puis rendez cette partie.", "If you have time left, review your answers, then submit this part.")
    : ngung ? tr("Tiếng đang bị dừng.", "Le son est suspendu.", "The sound is paused.")
    : tt?.pha === "nghe" ? tr("Đang phát, chỉ nghe một lần", "Lecture en cours, une seule écoute", "Playing, one listen only")
    : tt?.pha === "tra_loi" ? tr("Chọn câu trả lời, câu sau sắp bắt đầu", "Choisissez votre réponse, la question suivante va commencer", "Choose your answer, the next question is about to start")
    : tt ? tr("Chuẩn bị nghe", "Préparez-vous à écouter", "Get ready to listen")
    : tr("Bấm một lần, mọi câu tự chạy lần lượt. Không dừng, không nghe lại.", "Un seul clic : toutes les questions s'enchaînent, sans pause ni seconde écoute.", "One click: all questions play in order, with no pause and no replay.");
  const nut = ngung || !dangChay;

  return (
    <div data-bang-nghe className="sticky top-14 z-10 mb-4 border border-solid border-[#111] bg-white px-3 py-2.5 font-sans text-[#111]">
      <audio ref={the} preload="auto" />
      <div className="flex flex-wrap items-center gap-3">
        <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#111] text-white"><Hinh size={19} /></span>
        <div className="min-w-0 flex-1 basis-44" aria-live="polite">
          <p className="m-0 text-[15px] font-bold leading-snug">{chu}</p>
          <p className="m-0 text-[13px] leading-snug text-[#444]">{phu}</p>
        </div>
        {nut && !hetBang && (
          <button type="button" onClick={ngung ? () => the.current?.play().catch(() => {}) : chay} disabled={mo}
            className="h-10 shrink-0 cursor-pointer rounded-none border-0 bg-[#111] px-4 font-sans text-[14px] font-bold text-white transition hover:bg-[#333] disabled:cursor-wait disabled:opacity-60">
            {mo ? tr("Đang mở bài thi…", "Ouverture de l'examen…", "Opening the exam…")
              : daBatDau ? tr("Nghe tiếp", "Reprendre", "Resume") : tr("Bắt đầu nghe", "Lancer l'écoute", "Start listening")}
          </button>
        )}
      </div>
      {loi && <p role="alert" className="m-0 mt-2 flex items-start gap-1.5 text-[13px] font-semibold text-[#b91c1c]"><AlertTriangle size={15} aria-hidden className="mt-0.5 shrink-0" />{loi}</p>}
    </div>
  );
}
