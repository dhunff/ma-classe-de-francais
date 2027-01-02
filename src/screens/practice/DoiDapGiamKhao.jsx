import React, { useEffect, useRef, useState } from "react";
import { Mic, Square, Loader2, Volume2, Keyboard, Send, RotateCcw, AlertTriangle, GraduationCap, Eye, EyeOff, Sparkles } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import { docVaCho, dungDoc } from "../../shared/docCau.jsx";
import { tiengTuB64 } from "../../shared/tiengB64.js";
import { loiHetTuan, loiTranVip } from "../../shared/loiTranVip.js";
import { KhoiTroiChay } from "../exam/GhiAmBaiNoi.jsx";
import NutKhoe from "../../shared/NutKhoe.jsx";
import { theTuPhieu } from "../../shared/theChiaSe.js";
import { tieuChiPhien, kieuCuaBai } from "../../../supabase/functions/_shared/giamKhao.js";

/* ĐỐI ĐÁP VỚI GIÁM KHẢO AI (10/12, chủ dự án). Nằm ở cột phải màn chia đôi của bài Nói (PracticeHub),
 * thay cho các bộ ghi từng câu khi học sinh chọn chế độ này.
 *
 * Giám khảo nói trước (giọng đọc + chữ), học sinh bấm ghi rồi trả lời, máy chủ chép lời và giám khảo
 * đáp, cứ thế tới khi giám khảo khép lại; rồi chấm cả phiên theo grille PO (Edge Function giam-khao).
 * Không hiện số lượt (chủ dự án: không tự hiện số đếm). Kết quả phiên KHÔNG cộng vào điểm bài: điểm
 * bài vẫn đi đường ghi âm từng câu như cũ.
 *
 * `api(body)` thay lời gọi Edge Function ở trang xem thử. */

export const goiMacDinh = async (body) => {
  try {
    const { data, error } = await supabase.functions.invoke("giam-khao", { body });
    if (error) {
      let ct = null;
      try { ct = await error.context?.json?.(); } catch { /* bỏ qua */ }
      return ct ?? { ok: false, ma: "MANG" };
    }
    return data ?? { ok: false, ma: "MANG" };
  } catch { return { ok: false, ma: "MANG" }; }
};

const loiChu = (kq) => ({
  HET_LUOT: kq?.nguon ? loiHetTuan(kq, false) : tr(`Hôm nay bạn đã dùng hết lượt đối đáp với AI (${(kq?.han_muc ?? 3)} phiên mỗi 24 giờ). Gói VIP có nhiều lượt hơn.`, `Vous avez utilisé vos séances avec l'IA (${(kq?.han_muc ?? 3)} par 24 heures). L'offre VIP en compte davantage.`, `You've used your AI sessions (${(kq?.han_muc ?? 3)} per 24 hours). VIP gets more.`),
  HET_LUOT_VIP: loiTranVip(kq),
  KHONG_NGHE_RO: tr("Máy không nghe rõ câu vừa rồi. Nói lại gần micro hơn nhé.", "Je n'ai pas bien entendu. Rapprochez-vous du micro et recommencez.", "Couldn't hear that clearly. Move closer to the mic and try again."),
  CHUA_CAU_HINH_KHOA: tr("Máy chủ chưa có khoá AI. Đây là việc của người quản trị, thử lại cũng vậy.", "Le serveur n'a pas de clé IA. C'est à l'administrateur de la configurer.", "The server has no AI key. An administrator needs to set it."),
  KHONG_MO_DUOC_BAI: tr("Bạn chưa mở được bài này.", "Vous n'avez pas accès à cet exercice.", "You don't have access to this exercise."),
  PHIEN_QUA_NGAN: tr("Cần trả lời ít nhất hai lượt mới chấm được.", "Il faut au moins deux réponses pour évaluer.", "At least two answers are needed to grade."),
  DINH_DANG_KHONG_HO_TRO: tr("Trình duyệt ghi ra định dạng máy chủ không nhận. Hãy dùng Chrome hoặc Edge.", "Format d'enregistrement non pris en charge. Utilisez Chrome ou Edge.", "Recording format not supported. Use Chrome or Edge."),
}[kq?.ma] ?? tr("Có lỗi khi nói chuyện với giám khảo. Thử lại sau ít phút.", "Une erreur est survenue avec l'examinateur. Réessayez dans quelques minutes.", "Something went wrong with the examiner. Try again in a few minutes."));

/* Định dạng ghi mà máy chủ nhận (OpenAI không nhận ogg): ưu tiên webm, rồi mp4 (Safari). */
export const dangGhi = () => ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) => window.MediaRecorder?.isTypeSupported?.(m)) ?? "";
export const duoiCua = (mime) => (/mp4/.test(mime) ? "mp4" : "webm");
export const doc64 = (blob) => new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1] ?? ""); r.readAsDataURL(blob); });

const dung = (ref) => { const a = ref.current; ref.current = null; try { a?.pause(); } catch { /* */ } a?.boUrl?.(); dungDoc(); };
/* Tệp tiếng không có hoặc không phát được thì đọc bằng giọng Pháp của máy; trình duyệt chặn tự phát thì chờ bấm loa. */
function phat({ audio, chu }, ref, bam = false) {
  dung(ref);
  let t;
  try { t = audio ? tiengTuB64(audio) : null; } catch { t = null; }
  if (!t) { docVaCho(chu, 0.9, { bam }); return; }
  const a = new Audio(t.url);
  a.boUrl = t.bo;
  ref.current = a;
  const hong = () => { if (ref.current === a) { dung(ref); docVaCho(chu, 0.9, { bam }); } };
  a.onerror = hong;
  a.onended = () => { if (ref.current === a) dung(ref); };
  a.play().catch((e) => { if (e?.name !== "NotAllowedError") hong(); });
}

export default function DoiDapGiamKhao({ ex, mau = "var(--mcf-primary)", api = goiMacDinh, dangNhap = true }) {
  const cap = ex.level;
  const kieuBai = kieuCuaBai(ex) ?? "tro_chuyen";
  const [phien, setPhien] = useState(null);       // { phienId, kieu }
  const [luot, setLuot] = useState([]);           // [{ ai: "gk"|"hs", chu, audio? }]
  const [trangThai, setTrangThai] = useState("cho");   // cho · bat_dau · nghe · ghi · gui · xong · cham · ket_qua
  const [loi, setLoi] = useState("");
  const [ketQua, setKetQua] = useState(null);
  const [go, setGo] = useState(false);
  const [chuGo, setChuGo] = useState("");
  const [giay, setGiay] = useState(0);
  const [hienChu, setHienChu] = useState(() => { try { return localStorage.getItem("mcf-gk-chu") !== "0"; } catch { return true; } });
  const amRef = useRef(null), mayRef = useRef(null), manhRef = useRef([]), dongHoRef = useRef(null), cuoiRef = useRef(null);
  const toiDaGiay = cap === "B2" || cap === "C1" ? 180 : 120;

  useEffect(() => () => {
    try { mayRef.current?.stop(); } catch { /* */ }
    mayRef.current?.stream?.getTracks?.().forEach((t) => t.stop());
    clearInterval(dongHoRef.current);
    dung(amRef);
  }, []);
  useEffect(() => { cuoiRef.current?.scrollIntoView?.({ block: "nearest" }); }, [luot.length, trangThai]);
  const doiHienChu = () => setHienChu((v) => { try { localStorage.setItem("mcf-gk-chu", v ? "0" : "1"); } catch { /* */ } return !v; });

  const nhanLuotGk = (kq) => {
    setLuot((l) => [...l, { ai: "gk", chu: kq.replique, audio: kq.audio }]);
    phat({ audio: kq.audio, chu: kq.replique }, amRef);
    setTrangThai(kq.fin ? "xong" : "nghe");
  };

  const batDau = async () => {
    setLoi(""); setKetQua(null); setLuot([]); setTrangThai("bat_dau");
    const kq = await api({ viec: "bat_dau", exerciseId: ex.id });
    if (!kq?.ok) { setLoi(loiChu(kq)); setTrangThai("cho"); return; }
    setPhien({ phienId: kq.phienId, kieu: kq.kieu });
    nhanLuotGk(kq);
  };

  const gui = async (than) => {
    setLoi(""); setTrangThai("gui");
    const kq = await api({ viec: "luot", phienId: phien.phienId, ...than });
    if (!kq?.ok) {
      if (kq?.chep_loi) setLuot((l) => [...l, { ai: "hs", chu: kq.chep_loi }]);
      setLoi(loiChu(kq)); setTrangThai("nghe"); return;
    }
    setLuot((l) => [...l, { ai: "hs", chu: kq.chep_loi, go: !!than.chu }]);
    nhanLuotGk(kq);
  };

  const batGhi = async () => {
    setLoi("");
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { setGo(true); setLoi(tr("Trình duyệt này không ghi âm được: bạn gõ câu trả lời thay nhé.", "Ce navigateur ne peut pas enregistrer : tapez votre réponse.", "This browser can't record: type your answer instead.")); return; }
    try {
      dung(amRef);
      const luong = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = dangGhi();
      const may = new MediaRecorder(luong, mime ? { mimeType: mime } : undefined);
      manhRef.current = [];
      may.ondataavailable = (e) => { if (e.data?.size) manhRef.current.push(e.data); };
      may.onstop = async () => {
        luong.getTracks().forEach((t) => t.stop());
        clearInterval(dongHoRef.current);
        const blob = new Blob(manhRef.current, { type: may.mimeType });
        if (blob.size < 1000) { setLoi(loiChu({ ma: "KHONG_NGHE_RO" })); setTrangThai("nghe"); return; }
        gui({ audio: await doc64(blob), duoi: duoiCua(may.mimeType) });
      };
      mayRef.current = may;
      may.start();
      setGiay(0); setTrangThai("ghi");
      dongHoRef.current = setInterval(() => setGiay((g) => { if (g + 1 >= toiDaGiay) { try { may.stop(); } catch { /* */ } } return g + 1; }), 1000);
    } catch {
      setLoi(tr("Không mở được micro. Cho phép trình duyệt dùng micro rồi thử lại, hoặc gõ câu trả lời.", "Micro inaccessible. Autorisez le micro ou tapez votre réponse.", "Couldn't open the microphone. Allow it or type your answer."));
    }
  };
  const dungGhi = () => { try { mayRef.current?.stop(); } catch { /* */ } };

  const cham = async () => {
    setLoi(""); setTrangThai("cham");
    const kq = await api({ viec: "cham", phienId: phien.phienId });
    if (!kq?.ok) { setLoi(loiChu(kq)); setTrangThai("xong"); return; }
    setKetQua(kq.ket_qua); setTrangThai("ket_qua");
  };

  const soHs = luot.filter((l) => l.ai === "hs").length;
  const moTaKieu = {
    tro_chuyen: tr("Giám khảo hỏi về bạn và hỏi tiếp theo câu trả lời, như phần trò chuyện của đề thi.", "L'examinateur vous pose des questions et rebondit sur vos réponses, comme dans l'entretien dirigé.", "The examiner asks about you and follows up on your answers, like the guided interview."),
    nhap_vai: tr("Giám khảo đóng vai người kia trong tình huống bên trái và sẽ gây một trở ngại nhỏ. Bạn xử lý như ngoài đời.", "L'examinateur joue l'autre personne de la situation et créera une petite difficulté. Réagissez comme dans la vraie vie.", "The examiner plays the other person in the situation and will create a small complication. Handle it as in real life."),
    tranh_luan: tr("Giám khảo phản biện quan điểm của bạn, đòi lý lẽ và ví dụ. Bạn giữ hoặc nhấn sắc thái quan điểm.", "L'examinateur conteste votre point de vue et demande des arguments et des exemples.", "The examiner challenges your view and asks for arguments and examples."),
  };

  if (!dangNhap) {
    return <p className="m-0 rounded-2xl bg-surface2 px-4 py-3 text-sm font-semibold text-soft">{tr("Đăng nhập để đối đáp với giám khảo AI.", "Connectez-vous pour parler avec l'examinateur IA.", "Sign in to talk with the AI examiner.")}</p>;
  }

  return (
    <div className="grid gap-3" data-doi-dap-gk>
      {trangThai === "cho" && (
        <div className="rounded-2xl border border-solid border-line bg-surface p-5">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white" style={{ background: mau }}><GraduationCap size={22} aria-hidden /></span>
            <div className="min-w-0 flex-1">
              <p className="m-0 text-base font-extrabold text-ink">{tr("Đối đáp với giám khảo AI", "Face à l'examinateur IA", "Talk with the AI examiner")}</p>
              <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{moTaKieu[kieuBai]}</p>
              <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{tr("Giám khảo nói tiếng Pháp, không chữa lỗi giữa chừng. Hết phiên, bạn được chấm theo grille chính thức kèm nhận xét.", "L'examinateur parle français et ne corrige pas pendant l'échange. À la fin, vous êtes évalué·e selon la grille officielle.", "The examiner speaks French and doesn't correct you during the exchange. At the end you're graded on the official grid.")}</p>
            </div>
          </div>
          <button type="button" onClick={batDau}
            className="mt-4 flex h-11 cursor-pointer items-center gap-2 rounded-xl border-0 px-5 font-sans text-sm font-extrabold text-white shadow-md" style={{ background: mau }}>
            <Mic size={17} aria-hidden /> {tr("Bắt đầu", "Commencer", "Start")}
          </button>
        </div>
      )}
      {trangThai === "bat_dau" && <p className="m-0 flex items-center gap-2 text-sm font-semibold text-soft"><Loader2 size={16} className="mcf-spin" aria-hidden /> {tr("Giám khảo đang vào phòng…", "L'examinateur arrive…", "The examiner is coming in…")}</p>}

      {luot.length > 0 && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-extrabold text-ink">{tr("Phòng thi", "Salle d'examen", "Exam room")}</span>
          <button type="button" onClick={doiHienChu} className="flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 py-1 font-sans text-xs font-bold text-soft hover:bg-surface2">
            {hienChu ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />} {hienChu ? tr("Ẩn chữ giám khảo", "Masquer le texte", "Hide examiner text") : tr("Hiện chữ giám khảo", "Afficher le texte", "Show examiner text")}
          </button>
        </div>
      )}
      {luot.map((l, i) => (
        <div key={i} className={"flex " + (l.ai === "hs" ? "justify-end" : "justify-start")}>
          <div className={"max-w-[88%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed " + (l.ai === "hs" ? "rounded-br-md bg-surface2 text-ink" : "rounded-bl-md border border-solid border-line bg-surface text-ink")}>
            <span className="mb-1 block text-[11px] font-extrabold uppercase tracking-wide text-soft">
              {l.ai === "hs" ? (l.go ? tr("Bạn (gõ)", "Vous (tapé)", "You (typed)") : tr("Bạn", "Vous", "You")) : tr("Giám khảo", "Examinateur", "Examiner")}
            </span>
            {l.ai === "gk" ? (
              <div className="flex items-start gap-2">
                {l.audio && (
                  <button type="button" onClick={() => phat(l, amRef, true)} aria-label={tr("Nghe lại", "Réécouter", "Listen again")}
                    className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 text-white" style={{ background: mau }}>
                    <Volume2 size={15} aria-hidden />
                  </button>
                )}
                {hienChu || !l.audio ? <span lang="fr">{l.chu}</span> : <span className="select-none text-soft">• • •</span>}
              </div>
            ) : <span lang="fr">{l.chu || tr("(không nghe rõ)", "(inaudible)", "(inaudible)")}</span>}
          </div>
        </div>
      ))}

      {loi && <p className="m-0 flex items-start gap-2 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-semibold text-danger"><AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden /> {loi}</p>}

      {(trangThai === "nghe" || trangThai === "ghi" || trangThai === "gui") && (
        <div className="rounded-2xl border border-solid border-line bg-surface p-3">
          {!go ? (
            <button type="button" onClick={trangThai === "ghi" ? dungGhi : batGhi} disabled={trangThai === "gui"}
              className={"flex w-full items-center gap-3 rounded-2xl border-0 p-2 pr-4 text-left font-sans " + (trangThai === "ghi" ? "bg-danger-soft" : "bg-surface2") + (trangThai === "gui" ? " cursor-wait" : " cursor-pointer")}>
              <span className={"grid h-11 w-11 shrink-0 place-items-center rounded-full text-white shadow-md " + (trangThai === "ghi" ? "mcf-ghi-nhip bg-danger" : "")} style={trangThai === "ghi" ? undefined : { background: mau }}>
                {trangThai === "ghi" ? <Square size={15} className="fill-current" aria-hidden /> : trangThai === "gui" ? <Loader2 size={18} className="mcf-spin" aria-hidden /> : <Mic size={20} aria-hidden />}
              </span>
              <span className={"text-sm font-bold " + (trangThai === "ghi" ? "text-danger" : "text-ink")}>
                {trangThai === "ghi" ? tr("Đang nghe bạn nói, bấm để gửi", "Je vous écoute, cliquez pour envoyer", "Listening, click to send")
                  : trangThai === "gui" ? tr("Giám khảo đang nghe…", "L'examinateur réfléchit…", "The examiner is listening…")
                    : tr("Bấm rồi trả lời giám khảo", "Cliquez et répondez", "Click and answer")}
              </span>
              {trangThai === "ghi" && <span className="ml-auto text-xs font-bold tabular-nums text-danger">{String(Math.floor(giay / 60)).padStart(2, "0")}:{String(giay % 60).padStart(2, "0")}</span>}
            </button>
          ) : (
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const c = chuGo.trim(); if (c) { setChuGo(""); gui({ chu: c }); } }}>
              <input lang="fr" value={chuGo} onChange={(e) => setChuGo(e.target.value)} disabled={trangThai === "gui"} placeholder={tr("Gõ câu trả lời bằng tiếng Pháp…", "Tapez votre réponse en français…", "Type your answer in French…")}
                className="min-w-0 flex-1 rounded-xl border border-solid border-line bg-surface px-3 py-2 font-sans text-sm text-ink" />
              <button type="submit" disabled={trangThai === "gui"} aria-label={tr("Gửi", "Envoyer", "Send")} className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl border-0 text-white" style={{ background: mau }}>
                {trangThai === "gui" ? <Loader2 size={16} className="mcf-spin" aria-hidden /> : <Send size={16} aria-hidden />}
              </button>
            </form>
          )}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            {trangThai !== "ghi" && (
              <button type="button" onClick={() => setGo((g) => !g)} className="flex cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent px-2 py-1 font-sans text-xs font-bold text-soft hover:bg-surface2">
                {go ? <Mic size={13} aria-hidden /> : <Keyboard size={13} aria-hidden />} {go ? tr("Nói thay vì gõ", "Parler plutôt", "Speak instead") : tr("Gõ thay vì nói", "Taper plutôt", "Type instead")}
              </button>
            )}
            {soHs >= 2 && trangThai === "nghe" && (
              <button type="button" onClick={cham} className="cursor-pointer rounded-lg border-0 bg-transparent px-2 py-1 font-sans text-xs font-bold text-soft underline hover:text-ink">
                {tr("Dừng và chấm", "Arrêter et évaluer", "Stop and grade")}
              </button>
            )}
          </div>
        </div>
      )}

      {trangThai === "xong" && (
        <button type="button" onClick={cham} className="flex h-11 w-fit cursor-pointer items-center gap-2 rounded-xl border-0 px-5 font-sans text-sm font-extrabold text-white shadow-md" style={{ background: mau }}>
          <GraduationCap size={17} aria-hidden /> {tr("Chấm phiên này", "Évaluer cette séance", "Grade this session")}
        </button>
      )}
      {trangThai === "cham" && <p className="m-0 flex items-center gap-2 text-sm font-semibold text-soft"><Loader2 size={16} className="mcf-spin" aria-hidden /> {tr("Hai giám khảo đang chấm độc lập…", "Deux examinateurs évaluent séparément…", "Two examiners are grading independently…")}</p>}
      {ketQua && <PhieuPhien kq={ketQua} cap={cap} de={ex.title} kieu={phien?.kieu ?? kieuBai} mau={mau} />}
      {(trangThai === "ket_qua" || (trangThai === "xong" && loi)) && (
        <button type="button" onClick={batDau} className="flex h-10 w-fit cursor-pointer items-center gap-2 rounded-xl border border-solid border-line bg-surface px-4 font-sans text-sm font-bold text-ink hover:bg-surface2">
          <RotateCcw size={15} aria-hidden /> {tr("Đối đáp lại", "Recommencer", "Start again")}
        </button>
      )}
      <div ref={cuoiRef} />
    </div>
  );
}


function PhieuPhien({ kq, cap, de, kieu, mau }) {
  const ds = tieuChiPhien(cap, kieu);
  /* Tên ngắn để in lên thẻ; tiêu chí còn lại là phần nhiệm vụ, tên trên grille dài cả câu. */
  const tenNgan = { lexique: tr("Từ vựng", "Lexique", "Vocabulary"), morpho: tr("Ngữ pháp", "Morphosyntaxe", "Grammar"), phono: tr("Phát âm", "Phonologie", "Pronunciation") };
  /* Phiên TCF chỉ có mức ước lượng, không có điểm: không có gì đúng để in lên thẻ nên không có nút. */
  const the = theTuPhieu({ code: "PO", level: cap, de, diem: kq.tong?.tong, thang: kq.tong?.toiDa, loi: kq.tong_quat,
    chiSo: ds.map((c) => ({ ten: tenNgan[c.id] ?? tr("Đối đáp", "Interaction", "Interaction"), diem: kq.diem?.[c.id], toiDa: c.max })) });
  return (
    <div className="rounded-2xl border border-solid border-line bg-surface p-5">
      <p className="m-0 text-base font-extrabold text-ink">{tr("Phiếu chấm phiên đối đáp", "Évaluation de la séance", "Session evaluation")}</p>
      {kq.tong && <p className="m-0 mt-1 text-2xl font-extrabold tabular-nums" style={{ color: mau }}>{String(kq.tong.tong).replace(".", ",")} <span className="text-base text-soft">/ {kq.tong.toiDa}</span></p>}
      <div className="mt-2 empty:hidden"><NutKhoe icon={Sparkles} the={the}>{tr("Tạo thẻ khoe điểm Story", "Créer ma carte story", "Create a story card")}</NutKhoe></div>
      {kq.muc && <p className="m-0 mt-1 text-sm font-bold text-ink">{tr("Mức ước lượng:", "Niveau estimé :", "Estimated level:")} {kq.muc}</p>}
      {kq.cham_doi?.chua_chac && <p className="m-0 mt-2 text-xs font-semibold text-warn">{tr("Hai giám khảo AI chấm lệch nhau nhiều: điểm này chỉ nên xem để tham khảo.", "Les deux examinateurs IA divergent fortement : note indicative.", "The two AI examiners disagreed a lot: treat this as indicative.")}</p>}
      {kq.co_go && <p className="m-0 mt-2 text-xs font-semibold text-soft">{tr("Có lượt bạn gõ chữ thay vì nói: phần phát âm chỉ tính trên các lượt nói.", "Certaines réponses ont été tapées : la phonologie ne porte que sur les réponses orales.", "Some answers were typed: pronunciation only covers the spoken ones.")}</p>}
      {kq.tong_quat && <p className="m-0 mt-3 text-[15px] leading-relaxed text-ink">{kq.tong_quat}</p>}
      {kq.diem && (
        <div className="mt-3 grid gap-2">
          {ds.map((c) => (
            <div key={c.id} className="rounded-xl bg-surface2 px-3 py-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold text-ink">{c.vi}</span>
                <span className="shrink-0 text-sm font-extrabold tabular-nums text-ink">{String(kq.diem[c.id]).replace(".", ",")} / {c.max}</span>
              </div>
              {kq.ly_do?.[c.id] && <p className="m-0 mt-0.5 text-[13px] leading-snug text-soft">{kq.ly_do[c.id]}</p>}
            </div>
          ))}
        </div>
      )}
      {kq.troi_chay && <div className="mt-3"><KhoiTroiChay tc={kq.troi_chay} /></div>}
      {kq.loi?.length > 0 && (
        <div className="mt-3">
          <p className="m-0 text-sm font-extrabold text-ink">{tr("Lỗi cần sửa", "À corriger", "To fix")}</p>
          <ul className="m-0 mt-1 grid gap-1.5 pl-5">
            {kq.loi.map((l, i) => <li key={i} className="text-sm leading-snug text-ink"><span lang="fr" className="text-danger line-through">{l.trich}</span> → <span lang="fr" className="font-bold text-ok">{l.sua}</span>{l.giai_thich && <span className="text-soft">: {l.giai_thich}</span>}</li>)}
          </ul>
        </div>
      )}
      {kq.cau_hay?.length > 0 && (
        <div className="mt-3">
          <p className="m-0 text-sm font-extrabold text-ink">{tr("Câu nên dùng lần sau", "Phrases à réutiliser", "Phrases to reuse")}</p>
          <ul className="m-0 mt-1 grid gap-1.5 pl-5">
            {kq.cau_hay.map((c, i) => <li key={i} className="text-sm leading-snug text-ink"><span lang="fr" className="font-bold">{c.cau}</span>{c.khi_nao && <span className="text-soft">: {c.khi_nao}</span>}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

