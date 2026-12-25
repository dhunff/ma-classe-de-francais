import React, { useEffect, useRef, useState } from "react";
import { Mic, Square, Loader2, Volume2, AlertTriangle, Eye, EyeOff, ArrowRight, RotateCcw } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { phat as phatTieng } from "../practice/DoiDapGiamKhao.jsx";

/* BÀN GIÁM KHẢO của một phần thi Nói (25/12): cột phải của phòng thi.
 *
 * Giám khảo AI nói trước, thí sinh bấm nói rồi bấm gửi. Lời giám khảo đến từ Edge Function giam-khao theo
 * luật của đúng phần đang thi. Không mở được giám khảo (mất mạng, hết lượt, hàm chưa triển khai) thì bàn
 * chuyển sang GHI ÂM: thí sinh vẫn thi đủ phần này, bản ghi vẫn được chấm. Không có lối gõ chữ: đây là bài
 * thi nói. Màu đen trắng cố định như tờ đề (.de-giay). */
const NUT = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-none border-[1.5px] border-solid border-[#111] px-5 py-3 text-[14px] font-bold uppercase tracking-wide disabled:cursor-wait disabled:opacity-60";
export const NUT_DEN = `${NUT} bg-[#111] text-white hover:bg-[#333]`;
export const NUT_TRANG = `${NUT} bg-white text-[#111] hover:bg-[#f2f2f2]`;
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

const loiMic = (e) => (e?.name === "NotAllowedError"
  ? tr("Bạn đã từ chối quyền dùng micro. Bật lại trong cài đặt trang của trình duyệt.", "Vous avez refusé l'accès au micro. Réactivez-le dans les réglages du site.", "You denied microphone access. Re-enable it in the site settings.")
  : tr("Không mở được micro. Kiểm tra micro rồi thử lại.", "Impossible d'ouvrir le micro. Vérifiez-le et réessayez.", "Couldn't open the microphone. Check it and try again."));

export default function BanGiamKhao({ phan, de, attemptId, api, bang, daCo, onLuot, onBan, hetGio, onXong, nhanTiep, xemThu, cauHoiSan = null }) {
  const [luot, setLuot] = useState(daCo?.luot ?? []);
  const [phienId, setPhienId] = useState(daCo?.phienId ?? null);
  /* mo · nghe (tới lượt thí sinh) · ghi · gui · xong (giám khảo khép lại) · thu (ghi âm, không giám khảo) */
  const [tt, setTt] = useState(() => (xemThu ? "xem" : daCo?.thu ? "thu" : daCo?.fin ? "xong" : "mo"));
  const [dangThu, setDangThu] = useState(false);
  const [dangMo, setDangMo] = useState(false);   // đang xin micro: lần đầu trình duyệt hỏi quyền, có khi vài giây
  const [loi, setLoi] = useState("");
  const [giay, setGiay] = useState(0);
  const [hienChu, setHienChu] = useState(() => { try { return localStorage.getItem("mcf-gk-chu") !== "0"; } catch { return true; } });
  const am = useRef(null), con = useRef(true), cuoi = useRef(null), daXong = useRef(false), daGoi = useRef(false);
  const ttRef = useRef(tt); ttRef.current = tt;

  useEffect(() => { con.current = true; return () => { con.current = false; try { am.current?.pause(); } catch { /* */ } }; }, []);
  useEffect(() => { cuoi.current?.scrollIntoView?.({ block: "nearest" }); }, [luot.length, tt]);
  useEffect(() => { onLuot?.({ luot: luot.map(({ ai, chu }) => ({ ai, chu })), phienId, fin: tt === "xong", thu: tt === "thu" }); }, [luot, phienId, tt]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Mọi lời gọi máy chủ đều báo « đang bận » để đồng hồ phần thi đứng lại. */
  const goi = async (than) => { onBan?.(true); try { return await api(than); } catch { return { ok: false, ma: "MANG" }; } finally { onBan?.(false); } };

  const moPhien = async () => {
    setLoi(""); setTt("mo");
    const kq = attemptId ? await goi({ viec: "bat_dau", attemptId, phan: phan.so, ma: de?.ma, the: de?.the }) : { ok: false };
    if (!con.current) return;
    if (!kq?.ok) { setTt("thu"); return; }
    setPhienId(kq.phienId);
    if (kq.tiep) { setLuot(kq.luot ?? []); setTt(kq.fin ? "xong" : "nghe"); return; }
    setLuot([{ ai: "gk", chu: kq.replique, audio: kq.audio }]);
    phatTieng(kq.audio, am);
    setTt("nghe");
  };
  /* Lượt làm (attempt) mở không đồng bộ khi vào phần: chờ tối đa 6 giây rồi mới coi là không có. */
  useEffect(() => {
    if (tt !== "mo" || daGoi.current) return undefined;
    if (attemptId) { daGoi.current = true; moPhien(); return undefined; }
    const h = setTimeout(() => { daGoi.current = true; setTt("thu"); }, 6000);
    return () => clearTimeout(h);
  }, [tt, attemptId]); // eslint-disable-line react-hooks/exhaustive-deps

  const soHs = luot.filter((l) => l.ai === "hs").length;
  const toiDa = phan.docThoai && soHs === 0 ? phan.docThoai : phan.docThoai ? 180 : 120;

  const gui = async () => {
    if (ttRef.current !== "ghi") return;
    ttRef.current = "gui"; setTt("gui");
    const doan = await bang.thoiLuot();
    if (!doan) { if (con.current) { setLoi(tr("Không thu được tiếng. Kiểm tra micro rồi nói lại.", "Aucun son capté. Vérifiez le micro.", "No sound captured. Check your microphone.")); setTt("nghe"); } return; }
    const kq = await goi({ viec: "luot", phienId, ...doan });
    if (!con.current) return;
    if (!kq?.ok) {
      if (kq?.ma === "KHONG_NGHE_RO") { setLoi(tr("Giám khảo chưa nghe rõ. Nói lại gần micro hơn nhé.", "L'examinateur n'a pas bien entendu. Répétez plus près du micro.", "The examiner didn't hear clearly. Repeat closer to the mic.")); setTt("nghe"); return; }
      if (["PHIEN_DA_KET_THUC", "HET_LUOT_TRONG_PHIEN"].includes(kq?.ma)) { setTt("xong"); return; }
      /* Giám khảo hỏng giữa phần: phần còn lại ghi âm, những lượt đã nói vẫn được chấm. */
      setTt("thu"); return;
    }
    setLuot((l) => [...l, { ai: "hs", chu: kq.chep_loi }, { ai: "gk", chu: kq.replique, audio: kq.audio }]);
    phatTieng(kq.audio, am);
    setTt(kq.fin ? "xong" : "nghe");
  };
  const noi = async () => {
    if (dangMo) return;
    setLoi(""); setDangMo(true);
    try { am.current?.pause(); } catch { /* */ }
    try { await bang.batLuot(); setGiay(0); setTt("ghi"); } catch (e) { setLoi(loiMic(e)); } finally { setDangMo(false); }
  };
  const doiThu = async () => {
    if (dangMo) return;
    setLoi("");
    if (dangThu) { bang.nghi(); setDangThu(false); return; }
    setDangMo(true);
    try { await bang.noi(); setGiay(0); setDangThu(true); } catch (e) { setLoi(loiMic(e)); } finally { setDangMo(false); }
  };
  const chay = tt === "ghi" || dangThu;
  useEffect(() => { if (!chay) return undefined; const h = setInterval(() => setGiay((g) => g + 1), 1000); return () => clearInterval(h); }, [chay]);
  useEffect(() => { if (tt === "ghi" && giay >= toiDa) gui(); }, [giay]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Hết giờ của phần: câu đang nói dở được gửi nốt, rồi mới sang phần sau. */
  const roi = () => { if (daXong.current) return; daXong.current = true; bang.nghi(); onXong(); };
  useEffect(() => { if (!hetGio) return; if (tt === "ghi") gui(); else if (tt !== "gui" && tt !== "mo") roi(); }, [hetGio, tt]); // eslint-disable-line react-hooks/exhaustive-deps

  const doiHienChu = () => setHienChu((v) => { try { localStorage.setItem("mcf-gk-chu", v ? "0" : "1"); } catch { /* */ } return !v; });

  return (
    <div className="grid gap-4" data-ban-gk={tt}>
      {tt === "xem" && <p className="m-0 border border-dashed border-[#999] p-4 text-[14px] text-[#444]">{tr("Chế độ xem thử: ở đây giám khảo AI hỏi và học sinh trả lời bằng giọng nói. Ghi âm được tắt.", "Mode aperçu : ici l'examinateur IA interroge l'élève à l'oral. L'enregistrement est désactivé.", "Preview: here the AI examiner talks with the student. Recording is off.")}</p>}
      {tt === "mo" && <p role="status" className="m-0 flex items-center gap-2 text-[15px] text-[#444]"><Loader2 size={17} className="mcf-spin" aria-hidden /> {tr("Giám khảo đang vào phòng…", "L'examinateur arrive…", "The examiner is coming in…")}</p>}

      {luot.length > 0 && (
        <>
          <button type="button" onClick={doiHienChu} className="flex w-fit cursor-pointer items-center gap-1.5 justify-self-end border-0 bg-transparent p-0 text-[13px] font-bold text-[#555] underline hover:text-[#111]">
            {hienChu ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />} {hienChu ? tr("Ẩn chữ, chỉ nghe như thi thật", "Masquer le texte", "Hide text, listen only") : tr("Hiện chữ giám khảo", "Afficher le texte", "Show the examiner's text")}
          </button>
          <ol className="m-0 grid list-none gap-4 p-0" aria-live="polite">
            {luot.map((l, i) => (
              <li key={i} className={`border-0 border-l-[3px] border-solid pl-4 ${l.ai === "gk" ? "border-[#111]" : "border-[#bbb]"}`}>
                <span className="block text-[13px] font-bold text-[#555]">{l.ai === "gk" ? tr("Giám khảo", "Examinateur", "Examiner") : tr("Bạn", "Vous", "You")}</span>
                <div className="mt-0.5 flex items-start gap-2.5">
                  {l.ai === "gk" && l.audio && (
                    <button type="button" onClick={() => phatTieng(l.audio, am)} aria-label={tr("Nghe lại", "Réécouter", "Listen again")}
                      className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-[#111] text-white"><Volume2 size={15} aria-hidden /></button>
                  )}
                  <span lang="fr" className={`text-[16px] leading-relaxed ${l.ai === "gk" ? "font-semibold text-[#111]" : "text-[#333]"}`}>
                    {l.ai === "hs" || hienChu || !l.audio ? l.chu : "• • •"}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      {tt === "thu" && (
        <div className="grid gap-3">
          <p className="m-0 text-[15px] leading-relaxed text-[#333]">
            {luot.length ? tr("Mất kết nối với giám khảo AI. Hãy nói nốt phần này: bài nói vẫn được ghi âm để chấm.", "La connexion avec l'examinateur IA est perdue. Terminez cette partie : vous êtes enregistré·e pour l'évaluation.", "Lost the connection to the AI examiner. Finish this part: you're being recorded for grading.")
              : tr("Giám khảo AI hiện chưa vào phòng được. Bạn làm phần này bằng cách ghi âm: nói như đang ngồi trước giám khảo, bài vẫn được chấm.", "L'examinateur IA n'est pas disponible. Enregistrez-vous comme face à l'examinateur : vous serez évalué·e.", "The AI examiner isn't available. Record yourself as if facing the examiner: you'll still be graded.")}
          </p>
          {!luot.length && !dangThu && (
            <button type="button" onClick={moPhien} className="flex w-fit cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[13px] font-bold text-[#555] underline hover:text-[#111]"><RotateCcw size={13} aria-hidden /> {tr("Gọi lại giám khảo AI", "Rappeler l'examinateur IA", "Call the AI examiner again")}</button>
          )}
        </div>
      )}

      {loi && <p role="alert" className="m-0 flex items-start gap-2 border-[1.5px] border-solid border-[#c00] bg-[#fff1f1] p-3 text-[14px] font-bold text-[#c00]"><AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden /> {loi}</p>}

      {["nghe", "ghi", "gui", "thu"].includes(tt) && (
        <button type="button" disabled={tt === "gui"} onClick={tt === "thu" ? doiThu : tt === "ghi" ? gui : noi}
          className={`flex w-full items-center gap-4 rounded-none border-[1.5px] border-solid p-4 text-left ${chay ? "border-[#c00] bg-[#fff1f1] text-[#c00]" : "border-[#111] bg-[#f4f4f4] text-[#111] hover:bg-[#ececec]"} ${tt === "gui" ? "cursor-wait" : "cursor-pointer"}`}>
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-white ${chay ? "mcf-ghi-nhip bg-[#c00]" : "bg-[#111]"}`}>
            {chay ? <Square size={16} className="fill-current" aria-hidden /> : tt === "gui" ? <Loader2 size={19} className="mcf-spin" aria-hidden /> : <Mic size={21} aria-hidden />}
          </span>
          <span className="min-w-0 flex-1 text-[16px] font-bold">
            {dangMo ? tr("Đang mở micro…", "Ouverture du micro…", "Opening the microphone…") : tt === "gui" ? tr("Giám khảo đang nghe…", "L'examinateur vous écoute…", "The examiner is listening…")
              : tt === "ghi" ? tr("Đang nói, bấm khi nói xong", "Vous parlez, cliquez pour terminer", "Speaking, click when done")
                : dangThu ? tr("Đang ghi, bấm để tạm dừng", "Enregistrement, cliquez pour faire une pause", "Recording, click to pause")
                  : phan.docThoai && soHs === 0 ? tr("Bấm rồi trình bày bài nói", "Cliquez et présentez votre exposé", "Click and give your talk")
                    : phan.the ? tr("Bấm rồi đặt câu hỏi", "Cliquez et posez une question", "Click and ask a question") : tr("Bấm rồi trả lời", "Cliquez et répondez", "Click and answer")}
          </span>
          {chay && <span className="text-[16px] font-bold tabular-nums">{mmss(giay)}</span>}
        </button>
      )}

      {/* Câu hỏi tranh luận soạn sẵn (B2, C1): chỉ dùng khi không có giám khảo AI. */}
      {tt === "thu" && !luot.length && cauHoiSan}

      {tt !== "mo" && tt !== "gui" && tt !== "ghi" && !dangThu && (
        <button type="button" onClick={roi} className={`${tt === "xong" || tt === "xem" ? NUT_DEN : NUT_TRANG} mt-2 w-fit`}>{nhanTiep} <ArrowRight size={15} aria-hidden /></button>
      )}
      <div ref={cuoi} />
    </div>
  );
}
