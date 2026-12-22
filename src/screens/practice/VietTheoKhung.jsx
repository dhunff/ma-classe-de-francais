import React, { useEffect, useRef, useState } from "react";
import { LayoutList, PenLine, Combine } from "lucide-react";
import KhungViet from "./KhungViet.jsx";
import { chanDan } from "../../shared/chanDan.js";
import { tr } from "../../shared/i18n.jsx";

/* « Viết tự do » ↔ « Viết theo khung chuẩn DELF/TCF » (22/12, Phần 4, theo chủ dự án).
 *
 * Khung chia bài thành 4 ô dẫn dắt, mỗi ô một gợi ý và các từ nối bấm vào là chèn vào cuối ô:
 *   · thư, tin nhắn thân mật (mặc định A1, A2): chào, các ý trả lời đề, câu hỏi/hẹn gặp, lời kết và ký tên;
 *   · bài luận quan điểm (mặc định B1 trở lên, TCF): Introduction, Argument 1 + Exemple, Argument 2 + Exemple, Conclusion.
 * « Ghép thành bài hoàn chỉnh » nối các ô (mỗi ô một đoạn) vào bài, rồi trở về Viết tự do để sửa lần cuối.
 * Bài nộp VẪN là một văn bản HTML như KhungViet (không đổi gì ở đường chấm). Các ô nhớ ở localStorage theo
 * `khoaNhap` (chỉ trên máy này), để lỡ tải lại trang không mất. Từ nối là nội dung tiếng Pháp, không dịch. */

const thoat = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const veHtml = (txt) => thoat(txt).replace(/\n/g, "<br>");

export const KHUNG = () => ({
  thu: {
    ten: tr("Thư, tin nhắn thân mật", "Message, lettre amicale", "Friendly message or letter"),
    o: [
      { ten: tr("1. Lời chào mở đầu", "1. Salutation et ouverture", "1. Greeting and opening"), goiY: tr("Chào người nhận, nói vì sao bạn viết.", "Saluez le destinataire et dites pourquoi vous écrivez.", "Greet the reader and say why you're writing."),
        noi: ["Salut", "Bonjour", "Cher", "Chère", "Comment ça va ?", "Je t'écris pour"] },
      { ten: tr("2. Các ý chính trả lời đề", "2. Les idées qui répondent à la consigne", "2. Main points answering the task"), goiY: tr("Trả lời lần lượt từng yêu cầu của đề, mỗi ý một hai câu.", "Répondez à chaque point de la consigne, une ou deux phrases par point.", "Answer each point of the task, one or two sentences each."),
        noi: ["D'abord", "Ensuite", "Aussi", "parce que", "mais", "Et puis"] },
      { ten: tr("3. Câu hỏi tương tác / hẹn gặp", "3. Question ou rendez-vous", "3. Question or meeting"), goiY: tr("Hỏi lại người nhận hoặc hẹn ngày giờ gặp.", "Posez une question ou proposez un rendez-vous.", "Ask a question back or suggest a time to meet."),
        noi: ["Tu es libre", "On se retrouve", "Qu'est-ce que tu en penses ?", "Tu peux venir ?", "À quelle heure"] },
      { ten: tr("4. Lời kết & ký tên", "4. Formule finale et signature", "4. Closing and signature"), goiY: tr("Chào kết thân mật, ký tên.", "Terminez par une formule amicale et signez.", "End with a friendly closing and sign."),
        noi: ["À bientôt !", "Bisous", "Amitiés", "Bonne journée", "Je t'embrasse"] },
    ],
  },
  luan: {
    ten: tr("Bài luận quan điểm", "Texte argumentatif", "Opinion essay"),
    o: [
      { ten: "Introduction", goiY: tr("Giới thiệu chủ đề, nêu vấn đề và quan điểm của bạn.", "Présentez le sujet, la question et votre position.", "Introduce the topic, the issue and your position."),
        noi: ["De nos jours", "Aujourd'hui", "On se demande souvent si", "À mon avis", "Selon moi"] },
      { ten: "Argument 1 + Exemple", goiY: tr("Lý lẽ thứ nhất, kèm một ví dụ cụ thể.", "Premier argument, avec un exemple précis.", "First argument, with a concrete example."),
        noi: ["D'abord", "Tout d'abord", "En premier lieu", "Par exemple", "En effet"] },
      { ten: "Argument 2 + Exemple", goiY: tr("Lý lẽ thứ hai (bổ sung hoặc đối lập), kèm ví dụ.", "Deuxième argument (complément ou nuance), avec un exemple.", "Second argument (adding or contrasting), with an example."),
        noi: ["En outre", "De plus", "Par ailleurs", "Cependant", "Pourtant", "Prenons l'exemple de"] },
      { ten: "Conclusion", goiY: tr("Tóm lại quan điểm, có thể mở rộng vấn đề.", "Résumez votre position, ouvrez éventuellement le débat.", "Sum up your position, possibly widen the debate."),
        noi: ["En conclusion", "Pour conclure", "En somme", "Finalement", "C'est pourquoi"] },
    ],
  },
});
export const kieuMacDinh = (level) => (["A1", "A2"].includes(String(level ?? "").toUpperCase().slice(0, 2)) ? "thu" : "luan");

const docNhap = (k) => { try { return JSON.parse(localStorage.getItem(`mcf-khung:${k}`) || "null"); } catch { return null; } };

export default function VietTheoKhung({ level, value, onChange, readOnly = false, cao = false, khoaNhap = null }) {
  const daLuu = khoaNhap ? docNhap(khoaNhap) : null;
  const [cheDo, setCheDo] = useState(daLuu?.cheDo === "khung" ? "khung" : "tu_do");
  const [kieu, setKieu] = useState(daLuu?.kieu ?? kieuMacDinh(level));
  const [o, setO] = useState(() => (Array.isArray(daLuu?.o) ? daLuu.o : ["", "", "", ""]));
  const [canhDan, setCanhDan] = useState(false);
  const [bao, setBao] = useState("");
  const refs = useRef([]);
  useEffect(() => {
    if (!khoaNhap) return;
    try { localStorage.setItem(`mcf-khung:${khoaNhap}`, JSON.stringify({ cheDo, kieu, o })); } catch { /* bộ nhớ bị chặn */ }
  }, [khoaNhap, cheDo, kieu, o]);
  useEffect(() => { if (!bao) return undefined; const h = setTimeout(() => setBao(""), 4000); return () => clearTimeout(h); }, [bao]);

  if (readOnly) return <KhungViet cao={cao} value={value} readOnly onChange={onChange} />;
  const K = KHUNG()[kieu];
  const sua = (i, chu) => setO((p) => p.map((x, j) => (j === i ? chu : x)));
  const chen = (i, tu) => {
    const cu = o[i];
    const moi = cu && !/\s$/.test(cu) ? `${cu} ${tu}` : `${cu}${tu}`;
    sua(i, moi + " ");
    requestAnimationFrame(() => { const t = refs.current[i]; if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } });
  };
  const ghep = () => {
    const bai = o.map((x) => x.trim()).filter(Boolean).join("\n\n");
    if (!bai) { setBao(tr("Viết vào ít nhất một ô trước đã.", "Écrivez d'abord dans au moins une partie.", "Write in at least one part first.")); return; }
    onChange(veHtml(bai));
    setCheDo("tu_do");
    setBao(tr("Đã ghép các ô thành bài. Đọc lại và sửa lần cuối ở đây.", "Les parties sont réunies. Relisez et corrigez ici.", "Your parts are combined. Reread and polish here."));
  };
  const tab = (ma, Icon, chu) => (
    <button type="button" onClick={() => setCheDo(ma)} aria-pressed={cheDo === ma}
      className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 px-3.5 py-1.5 font-sans text-xs font-extrabold transition ${cheDo === ma ? "bg-primary text-on-primary shadow-sm" : "bg-transparent text-soft hover:text-ink"}`}>
      <Icon size={14} /> {chu}
    </button>
  );
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <div role="group" aria-label={tr("Cách viết", "Mode d'écriture", "Writing mode")} className="inline-flex rounded-full bg-surface2 p-1">
          {tab("tu_do", PenLine, tr("Viết tự do", "Écriture libre", "Free writing"))}
          {tab("khung", LayoutList, tr("Viết theo khung chuẩn DELF/TCF", "Plan guidé DELF/TCF", "Guided DELF/TCF outline"))}
        </div>
        {cheDo === "khung" && (
          <select value={kieu} onChange={(e) => setKieu(e.target.value)} aria-label={tr("Loại bài", "Type de texte", "Text type")}
            className="rounded-full border border-solid border-line bg-surface px-3 py-1.5 font-sans text-xs font-bold text-ink">
            {Object.entries(KHUNG()).map(([ma, k]) => <option key={ma} value={ma}>{k.ten}</option>)}
          </select>
        )}
      </div>
      {bao && <p role="status" className="m-0 mb-2 rounded-xl bg-primary-soft px-3 py-2 text-xs font-bold text-ink">{bao}</p>}
      {cheDo === "tu_do" ? (
        <KhungViet cao={cao} value={value} onChange={onChange} />
      ) : (
        <div className="grid gap-3">
          {K.o.map((x, i) => (
            <div key={`${kieu}-${i}`} className="rounded-2xl border border-solid border-line bg-surface p-3 focus-within:border-primary">
              <p className="m-0 text-sm font-extrabold text-ink">{x.ten}</p>
              <p className="m-0 mt-0.5 text-xs text-soft">{x.goiY}</p>
              <div className="mt-2 flex flex-wrap gap-1.5" aria-label={tr("Từ nối gợi ý", "Connecteurs suggérés", "Suggested linking words")}>
                {x.noi.map((t) => (
                  <button key={t} type="button" lang="fr" onClick={() => chen(i, t)}
                    className="cursor-pointer rounded-full border border-solid border-primary/30 bg-primary-soft px-2.5 py-0.5 font-sans text-xs font-bold text-primary hover:border-primary">+ {t}</button>
                ))}
              </div>
              <textarea ref={(el) => { refs.current[i] = el; }} lang="fr" value={o[i] ?? ""} rows={i === 1 || i === 2 ? 4 : 3}
                onChange={(e) => sua(i, e.target.value)} {...chanDan(() => setCanhDan(true))}
                className="mt-2 block w-full resize-y rounded-xl border border-solid border-line bg-bg px-3 py-2 font-sans text-[15px] leading-relaxed text-ink outline-none focus:border-primary" />
            </div>
          ))}
          {canhDan && <p className="m-0 text-xs font-bold text-danger">{tr("Không được dán chữ vào bài viết: hãy tự gõ câu trả lời.", "Coller du texte est interdit : rédigez vous-même votre réponse.", "Pasting is not allowed: type your answer yourself.")}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={ghep}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-0 bg-primary px-4 py-2.5 font-sans text-sm font-extrabold text-on-primary shadow-sm">
              <Combine size={16} /> {tr("Ghép thành bài hoàn chỉnh", "Assembler le texte complet", "Combine into a full text")}
            </button>
            <span className="text-xs text-soft">{tr("Bài ghép sẽ thay nội dung đang có ở ô Viết tự do.", "Le texte assemblé remplace le contenu de l'écriture libre.", "The combined text replaces what's in free writing.")}</span>
          </div>
        </div>
      )}
    </div>
  );
}
