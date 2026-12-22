import React, { useEffect, useRef, useState } from "react";
import { LayoutList, PenLine, Combine } from "lucide-react";
import { kieuMacDinh as kieuTheoDe, soTuToiThieu, demTuKhung } from "../../shared/khungViet.js";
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
 * `khoaNhap` (chỉ trên máy này), để lỡ tải lại trang không mất. Từ nối là nội dung tiếng Pháp, không dịch.
 *
 * 22/12 (Phần 3): ba khung chọn bằng dải nút ở đầu tab (thư thân mật A1–A2, thư trang trọng B1–B2, bài luận
 * B2–C1 & TCF), mặc định theo DẠNG ĐỀ (`deBai`, xem shared/khungViet.js); bộ đếm tổng số từ cộng mọi ô;
 * thanh hành động (Ghép + `hanhDong` của nơi gọi, ví dụ « Gửi AI chấm lại ») dính đáy vùng cuộn. */

const thoat = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const veHtml = (txt) => thoat(txt).replace(/\n/g, "<br>");

export const KHUNG = () => ({
  thu: {
    ten: tr("Tin nhắn / Thư thân mật (A1–A2)", "Message / lettre amicale (A1–A2)", "Friendly message / letter (A1–A2)"),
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
  trang_trong: {
    ten: tr("Thư trang trọng / Courrier des lecteurs (B1–B2)", "Lettre formelle / courrier des lecteurs (B1–B2)", "Formal letter / letter to the editor (B1–B2)"),
    o: [
      { ten: tr("1. Tiêu đề & Lời chào trang trọng", "1. Objet et formule d'appel", "1. Subject line and formal greeting"), goiY: tr("Ghi đối tượng thư (Objet) và lời chào trang trọng.", "Indiquez l'objet de la lettre et une formule d'appel.", "State the subject and use a formal greeting."),
        noi: ["Objet :", "Madame, Monsieur,", "Monsieur le Maire,", "Madame la Directrice,", "Chère rédaction,"] },
      { ten: tr("2. Lý do viết thư (Introduction)", "2. Raison de la lettre (introduction)", "2. Reason for writing (introduction)"), goiY: tr("Giới thiệu bản thân ngắn gọn và nói rõ vì sao bạn viết.", "Présentez-vous brièvement et dites pourquoi vous écrivez.", "Briefly introduce yourself and say why you are writing."),
        noi: ["Je me permets de vous écrire", "Suite à l'article paru", "En tant que", "Je souhaite attirer votre attention sur", "J'ai appris que"] },
      { ten: tr("3. Luận điểm & Ví dụ thực tế", "3. Arguments et exemples concrets", "3. Arguments and real examples"), goiY: tr("Hai, ba lý lẽ, mỗi lý lẽ kèm một ví dụ cụ thể.", "Deux ou trois arguments, chacun avec un exemple précis.", "Two or three arguments, each with a concrete example."),
        noi: ["Tout d'abord", "En effet", "Par exemple", "De plus", "Cependant", "Il est indéniable que"] },
      { ten: tr("4. Đề xuất / Kết luận & Lời chào kết thư", "4. Propositions, conclusion et formule de politesse", "4. Proposals, conclusion and formal closing"), goiY: tr("Đưa ra đề xuất, kết luận, rồi lời chào kết trang trọng và ký tên.", "Faites une proposition, concluez, puis formule de politesse et signature.", "Make a proposal, conclude, then a formal closing and signature."),
        noi: ["Je vous propose de", "Il serait souhaitable que", "Dans l'attente de votre réponse,", "Je vous prie d'agréer, Madame, Monsieur, l'expression de mes salutations distinguées.", "Veuillez agréer, Madame, Monsieur, mes sincères salutations."] },
    ],
  },
  luan: {
    ten: tr("Bài luận nghị luận / Essai argumenté (B2–C1 & TCF)", "Essai argumenté (B2–C1 & TCF)", "Argumentative essay (B2–C1 & TCF)"),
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
export const kieuMacDinh = (level, deBai = "") => kieuTheoDe(level, deBai);

const docNhap = (k) => { try { return JSON.parse(localStorage.getItem(`mcf-khung:${k}`) || "null"); } catch { return null; } };

export default function VietTheoKhung({ level, value, onChange, readOnly = false, cao = false, khoaNhap = null, deBai = "", hanhDong = null }) {
  const daLuu = khoaNhap ? docNhap(khoaNhap) : null;
  const [cheDo, setCheDo] = useState(daLuu?.cheDo === "khung" ? "khung" : "tu_do");
  /* Nháp cũ còn ô trống hết thì chọn lại theo dạng đề (bản cũ lưu « luan » cho cả đề thư trang trọng). */
  const nhapCoChu = Array.isArray(daLuu?.o) && daLuu.o.some((x) => String(x ?? "").trim());
  const [kieu, setKieu] = useState(nhapCoChu && KHUNG()[daLuu?.kieu] ? daLuu.kieu : kieuMacDinh(level, deBai));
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
  const K = KHUNG()[kieu] ?? KHUNG().luan;
  const toi = soTuToiThieu(level, deBai);
  const soTu = demTuKhung(o);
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
      </div>
      {cheDo === "khung" && (
        <div role="radiogroup" aria-label={tr("Mẫu khung theo dạng đề", "Modèle selon le type de sujet", "Template by task type")} className="mb-2 flex flex-wrap gap-1.5">
          {Object.entries(KHUNG()).map(([ma, k]) => (
            <button key={ma} type="button" role="radio" aria-checked={kieu === ma} onClick={() => setKieu(ma)}
              className={`cursor-pointer rounded-full border border-solid px-3 py-1 font-sans text-xs font-bold transition ${kieu === ma ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-soft hover:text-ink"}`}>
              {k.ten}
            </button>
          ))}
        </div>
      )}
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
        </div>
      )}
      {/* Thanh hành động dính đáy vùng cuộn: tổng số từ (mọi ô của khung, hoặc bài viết tự do), nút Ghép,
          và nút của nơi gọi. Màn 1440 × 900 vẫn thấy ngay mà không phải cuộn xuống cuối các ô. */}
      <div className="sticky bottom-0 z-10 mt-3 flex flex-wrap items-center gap-2 border-0 border-t border-solid border-line bg-surface/95 py-3 backdrop-blur">
        {cheDo === "khung" && <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold tabular-nums ${toi && soTu >= toi ? "bg-ok-soft text-ok" : "bg-surface2 text-ink"}`} aria-live="polite">
          {toi ? tr(`Tổng: ${soTu} / ${toi} từ tối thiểu`, `Total : ${soTu} / ${toi} mots minimum`, `Total: ${soTu} / ${toi} words minimum`) : tr(`Tổng: ${soTu} từ`, `Total : ${soTu} mots`, `Total: ${soTu} words`)}
        </span>}
        {cheDo === "khung" && (
          <button type="button" onClick={ghep} title={tr("Bài ghép sẽ thay nội dung đang có ở ô Viết tự do.", "Le texte assemblé remplace le contenu de l'écriture libre.", "The combined text replaces what's in free writing.")}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-0 bg-surface2 px-3.5 py-2 font-sans text-sm font-extrabold text-ink hover:bg-primary-soft">
            <Combine size={16} /> {tr("Ghép sang bài hoàn chỉnh", "Assembler le texte complet", "Combine into a full text")}
          </button>
        )}
        <span className="ml-auto flex flex-wrap items-center gap-2">{hanhDong}</span>
      </div>
    </div>
  );
}
