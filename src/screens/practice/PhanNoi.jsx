import React from "react";
import { Check, MessagesSquare, Layers, Store, Mic, Lightbulb, FileText, Tag, UserRound, ArrowRight } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { NutNghe } from "../../shared/docCau.jsx";
import { dichDe } from "../../content/dichDe.js";
import { boTien, tuKhoaThe, loiGiamKhao, tinhHuongChung, tachHuongDan, tachTaiLieuNoi } from "../../shared/phanNoi.js";
import DichDe from "./DichDe.jsx";

/* Giao diện bài Nói nhiều phần (01/01/2027, chủ dự án): thanh bước, cột trái theo đúng phần đang làm, đề của câu ở cột
 * phải. Luật tách phần ở shared/phanNoi.js. Số « 2/6 » trên thanh bước là thứ chủ dự án yêu cầu rõ. */

/* Tên phần theo đề thật từng trình độ. B1 đảo: phần 2 nhập vai, phần 3 nêu ý kiến. */
const LOAI = { A1: ["hoi", "the", "vai"], A2: ["hoi", "mot", "vai"], B1: ["hoi", "vai", "yKien"] };
const TEN = () => ({
  hoi: { ten: tr("Phỏng vấn", "Entretien", "Interview"), phap: "Entretien dirigé", Icon: MessagesSquare },
  the: { ten: tr("Bốc thẻ hỏi", "Questions", "Question cards"), phap: "Échange d'informations", Icon: Layers },
  mot: { ten: tr("Nói một mình", "Monologue", "Monologue"), phap: "Monologue suivi", Icon: Mic },
  vai: { ten: tr("Đóng vai", "Jeu de rôle", "Role play"), phap: "Dialogue simulé", Icon: Store },
  yKien: { ten: tr("Nêu ý kiến", "Point de vue", "Opinion"), phap: "Expression d'un point de vue", Icon: Lightbulb },
});
const loaiPhan = (level, so) => (LOAI[level] ?? LOAI.A2)[so - 1] ?? "hoi";
export function tenPhanNoi(level, so) {
  const loai = loaiPhan(level, so), t = TEN()[loai];
  return { ...t, loai, phap: loai === "vai" && level !== "A1" ? "Exercice en interaction" : t.phap };
}

const nenNhat = { background: "color-mix(in srgb, var(--mau-kn) 12%, transparent)" };

export function ThanhBuocNoi({ phan, phanDang, level, onChon }) {
  const ba = phan.length > 2;   // điện thoại: ba ô hẹp nên tên phần xuống dòng dưới số, đừng cắt chữ
  return (
    <nav aria-label={tr("Các phần của bài nói", "Parties de l'épreuve", "Parts of the test")} className="shrink-0 border-0 border-b border-solid border-line bg-surface px-2 py-2 sm:px-4">
      <ol className={"m-0 mx-auto grid max-w-5xl list-none gap-1.5 p-0 sm:gap-2.5 " + (phan.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
        {phan.map((p) => {
          const t = tenPhanNoi(level, p.so), dang = p.so === phanDang, n = p.cau.filter((c) => c.xong).length, xong = n === p.cau.length;
          return (
            <li key={p.so} className="min-w-0">
              <button type="button" onClick={() => onChon(p.so)} aria-current={dang ? "step" : undefined}
                aria-label={tr(`Phần ${p.so}: ${t.ten}, đã ghi ${n} trên ${p.cau.length} câu`, `Partie ${p.so} : ${t.ten}, ${n} réponses sur ${p.cau.length}`, `Part ${p.so}: ${t.ten}, ${n} of ${p.cau.length} recorded`)}
                className={"flex h-full w-full cursor-pointer items-center rounded-2xl " + (ba ? "flex-wrap justify-between gap-x-1 gap-y-1 sm:flex-nowrap " : "gap-2 ") + "border-2 border-solid px-2 py-1.5 text-left font-sans text-ink transition-colors sm:gap-3 sm:px-3 sm:py-2 " + (dang ? "" : "border-line bg-surface hover:bg-surface2")}
                style={dang ? { ...nenNhat, borderColor: "var(--mau-kn)" } : undefined}>
                <span className={"grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-extrabold sm:h-9 sm:w-9 " + (xong ? "bg-ok text-on-primary" : dang ? "text-white" : "bg-surface2 text-soft")}
                  style={dang && !xong ? { background: "var(--mau-kn)" } : undefined}>{xong ? <Check size={17} strokeWidth={3} /> : p.so}</span>
                <span className={"min-w-0 " + (ba ? "order-last w-full sm:order-none sm:w-auto sm:flex-1" : "flex-1")}>
                  <span className="block truncate text-[13px] font-extrabold leading-tight sm:text-[15px]">{tr("Phần", "Partie", "Part")} {p.so}<span className="hidden lg:inline"> · {t.ten}</span></span>
                  <span className="mt-0.5 block truncate text-[11px] leading-tight text-soft lg:hidden">{t.ten}</span>
                  <span lang="fr" className="mt-0.5 hidden truncate text-xs leading-tight text-soft lg:block">{t.phap}</span>
                </span>
                <span className={"shrink-0 text-xs font-bold tabular-nums sm:text-sm " + (xong ? "text-ok" : "text-soft")}>{n}/{p.cau.length}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

const HUONG_DAN = () => ({
  hoi: tr("Trả lời câu hỏi của giám khảo bằng câu trọn vẹn, rõ ràng.", "Répondez à l'examinateur par des phrases complètes.", "Answer the examiner in full, clear sentences."),
  the: tr("Với mỗi thẻ đã bốc, đặt MỘT câu hỏi đầy đủ cho giám khảo (dùng « vous », có động từ).", "Pour chaque carte, posez UNE question complète (avec « vous » et un verbe).", "For each card, ask ONE full question (use « vous » and a verb)."),
  mot: tr("Nói một mình về đề của bạn, khoảng hai phút.", "Parlez seul du sujet pendant deux minutes environ.", "Speak on your own about the topic for about two minutes."),
  vai: tr("Đọc tình huống, rồi ghi âm câu đáp cho từng lời của giám khảo.", "Lisez la situation, puis répondez à chaque réplique de l'examinateur.", "Read the situation, then record a reply to each of the examiner's lines."),
  yKien: tr("Nói tài liệu bàn về điều gì, rồi nêu ý kiến của bạn.", "Dégagez le thème, puis donnez votre opinion.", "Say what the document is about, then give your opinion."),
});
const NHO = () => ({
  hoi: [
    tr("Trả lời thành câu đầy đủ, không chỉ nói một từ.", "Faites une phrase complète, pas un seul mot.", "Use a full sentence, not a single word."),
    tr("Có thể thêm một chi tiết ngắn về bạn.", "Ajoutez un petit détail personnel.", "Add one short detail about yourself."),
    tr("Nghe lại, chưa ưng thì ghi lại.", "Réécoutez-vous et recommencez si besoin.", "Listen back and record again if needed."),
  ],
  mot: [
    tr("Trả lời lần lượt các câu hỏi nhỏ trong đề.", "Répondez aux petites questions du sujet, dans l'ordre.", "Answer the small questions in the topic in order."),
    tr("Mỗi ý nói khoảng hai câu, kèm một ví dụ.", "Deux phrases par idée, avec un exemple.", "About two sentences per idea, with an example."),
  ],
  vai: [
    tr("Đáp đúng lời giám khảo trước, rồi hỏi lại một câu.", "Répondez d'abord, puis posez une question.", "Reply first, then ask something back."),
    tr("Nhớ chào, cảm ơn và dùng « s'il vous plaît » khi cần.", "Pensez à saluer, à remercier et à dire « s'il vous plaît ».", "Remember to greet, thank and say « s'il vous plaît »."),
  ],
  yKien: [
    tr("Nêu chủ đề của tài liệu trong một hai câu.", "Présentez le thème en une ou deux phrases.", "State the topic in one or two sentences."),
    tr("Mỗi lý do kèm một ví dụ.", "Un exemple pour chaque argument.", "Give an example for each reason."),
  ],
});

function TheNoiDung({ Icon, ten, children, nen = "border border-solid border-line bg-surface" }) {
  return (
    <section className={"mt-4 rounded-2xl p-4 " + nen}>
      <h2 className="m-0 flex items-center gap-2 text-[15px] font-extrabold text-ink"><Icon size={17} className="shrink-0 text-soft" />{ten}</h2>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

/* Cột trái: chỉ nội dung của phần đang làm. Tài liệu phần nhập vai KHÔNG hiện ở hai phần đầu. */
export function DePhanNoi({ ex, phan, phanDang, cauDang, onCau, onGhiAm }) {
  const p = phan.find((x) => x.so === phanDang) ?? phan[0];
  const t = tenPhanNoi(ex.level, p.so);
  const hd = tachHuongDan(ex.consigne);
  const dich = tachHuongDan(dichDe(ex.consigne)).phan[p.so];
  const the = p.cau.map((c) => ({ c, chu: tuKhoaThe(c.deGoc) }));
  const coThe = the.every((x) => x.chu);
  const laVai = t.loai === "vai" || t.loai === "yKien";
  /* Tài liệu thuộc phần nhập vai; bài không có phần đó thì để ở phần cuối, đừng làm mất nó. */
  const phanTL = phan.find((x) => ["vai", "yKien"].includes(tenPhanNoi(ex.level, x.so).loai) && x.so === phan[phan.length - 1].so) ?? phan[phan.length - 1];
  const coTL = p.so === phanTL.so && !!ex.readingText;
  const tl = coTL ? tachTaiLieuNoi(ex.readingText) : null;
  const tinhHuong = laVai && !ex.readingText ? tinhHuongChung(p.cau, (c) => c.deGoc) : "";
  const nho = coThe || tl ? null : NHO()[t.loai];
  return (
    <div key={p.so}>
      <div className="rounded-2xl border border-solid border-line bg-surface px-5 py-4">
        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold text-white" style={{ background: "var(--mau-kn)" }}>
          <t.Icon size={14} />{tr("Phần", "Partie", "Part")} {p.so} / {phan.length} · <span lang="fr">{t.phap}</span>
        </span>
        <p lang={/^Partie/.test(String(ex.consigne).replace(/<[^>]+>/g, "").trim()) ? "fr" : undefined} className="m-0 mt-2.5 text-[16.5px] leading-relaxed text-ink">{hd.phan[p.so] ?? HUONG_DAN()[t.loai]}</p>
        {hd.chung && <p className="m-0 mt-1.5 text-sm leading-relaxed text-soft">{hd.chung}</p>}
        {dich && hd.phan[p.so] && <DichDe ex={ex} vi={dich} />}
      </div>

      {coThe && (
        <TheNoiDung Icon={Layers} ten={tr("Thẻ của bạn", "Vos cartes", "Your cards")} nen="bg-transparent !px-0">
          <div className="grid grid-cols-2 gap-3 pt-3">
            {the.map(({ c, chu }) => {
              const dang = c.id === cauDang;
              return (
                <button key={c.id} type="button" onClick={() => onCau(c.id)} aria-current={dang ? "true" : undefined}
                  className={"relative grid min-h-[5.5rem] cursor-pointer place-items-center rounded-2xl border-2 border-solid bg-surface px-3 py-4 text-center font-sans text-ink transition motion-reduce:transition-none " + (dang ? "-translate-y-1 shadow-lg motion-reduce:translate-y-0" : "border-line hover:-translate-y-0.5 hover:shadow-md motion-reduce:hover:translate-y-0")}
                  style={dang ? { borderColor: "var(--mau-kn)" } : undefined}>
                  <span lang="fr" className="break-words font-display text-lg font-extrabold leading-tight sm:text-xl">{chu}</span>
                  {dang && <span className="absolute -top-2.5 left-3 rounded-full px-2 py-0.5 text-[11px] font-extrabold text-white" style={{ background: "var(--mau-kn)" }}>{tr("Đang hỏi", "En cours", "Now")}</span>}
                  {c.xong && <span role="img" aria-label={tr("Đã ghi âm", "Enregistré", "Recorded")} className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-ok text-on-primary"><Check size={14} strokeWidth={3} /></span>}
                </button>
              );
            })}
          </div>
        </TheNoiDung>
      )}

      {tinhHuong && (
        <TheNoiDung Icon={FileText} ten={tr("Tình huống", "La situation", "The situation")}>
          <p lang="fr" className="m-0 text-[16.5px] leading-relaxed text-ink">{tinhHuong.replace(/\s*L['’]examinateur[^.«]*:\s*$/, "")}</p>
        </TheNoiDung>
      )}

      {tl && <>
        <TheNoiDung Icon={FileText} ten={<>{tr("Thẻ thí sinh", "Votre carte", "Your card")} <span lang="fr" className="font-semibold text-soft">({tl.tenThe})</span></>}>
          <div lang="fr" className="text-[16.5px] leading-relaxed text-ink [&_em]:not-italic" dangerouslySetInnerHTML={{ __html: tl.tinhHuong }} />
        </TheNoiDung>
        <TheNoiDung Icon={Tag} ten={<>{tr("Bảng giá, thông tin", "Informations", "Prices and information")} <span lang="fr" className="font-semibold text-soft">({tl.tenBang})</span></>} nen="bg-surface2">
          <ul lang="fr" className="m-0 list-none p-0">
            {tl.dong.map(([mon, gia], i) => (
              <li key={i} className={"flex items-baseline justify-between gap-4 py-2.5 text-[16.5px] leading-snug text-ink " + (i ? "border-0 border-t border-solid border-line" : "")}>
                <span className="min-w-0" dangerouslySetInnerHTML={{ __html: mon }} />
                {gia && <strong className="max-w-[45%] shrink-0 text-right font-extrabold tabular-nums" dangerouslySetInnerHTML={{ __html: gia }} />}
              </li>
            ))}
          </ul>
        </TheNoiDung>
      </>}
      {coTL && !tl && <div lang="fr" className="mcf-van-ban mt-5 text-ink" style={{ lineHeight: 1.85, fontSize: 16.5 }} dangerouslySetInnerHTML={{ __html: ex.readingText }} />}
      {ex.imageUrl && p.so === phanTL.so && <img src={ex.imageUrl} alt="" className="mx-auto mt-5 block h-auto max-w-full rounded-2xl border border-solid border-line object-contain" />}

      {nho && (
        <TheNoiDung Icon={Lightbulb} ten={tr("Trước khi bấm ghi âm", "Avant d'enregistrer", "Before you record")}>
          <ul className="m-0 grid list-none gap-2 p-0">
            {nho.map((x, i) => <li key={i} className="flex items-start gap-2.5 text-[15px] leading-relaxed text-ink"><Check size={17} strokeWidth={2.75} className="mt-1 shrink-0 text-ok" />{x}</li>)}
          </ul>
        </TheNoiDung>
      )}

      <button type="button" onClick={onGhiAm} className="mt-5 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-0 px-5 font-sans text-sm font-extrabold text-white lg:hidden" style={{ background: "var(--mau-kn)" }}>
        {tr("Vào phần ghi âm", "Passer à l'enregistrement", "Go to recording")}<ArrowRight size={16} />
      </button>
    </div>
  );
}

/* Đề của một câu ở cột phải: bỏ « Phần 2. », thẻ từ thành thẻ lớn, lời giám khảo thành bóng thoại có nút nghe. */
export function DeCauNoi({ prompt }) {
  const the = tuKhoaThe(prompt);
  if (the) return (
    <div>
      <p lang="fr" className="m-0 text-[15px] font-medium text-soft">{boTien(prompt).replace(/\s*:\s*«.*$/s, "")}</p>
      <p lang="fr" className="m-0 mt-3 inline-block min-w-[13rem] rounded-2xl border-2 border-solid bg-surface px-7 py-5 text-center font-display text-2xl font-extrabold leading-tight text-ink shadow-md sm:text-3xl" style={{ borderColor: "var(--mau-kn)" }}>{the}</p>
    </div>
  );
  const gk = loiGiamKhao(prompt);
  if (!gk) return <p lang="fr" className="m-0">{boTien(prompt)}</p>;
  return (
    <div lang="fr">
      {gk.truoc && <p className="m-0 mb-3">{gk.truoc}</p>}
      <div className="flex items-end gap-2.5">
        <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white" style={{ background: "var(--mau-kn)" }}><UserRound size={20} /></span>
        <div className="min-w-0 rounded-2xl rounded-bl-md bg-surface2 px-4 py-3">
          <p className="m-0 text-xs font-extrabold leading-tight text-soft">{"L'examinateur"}</p>
          <div className="mt-1 flex items-center gap-2"><p className="m-0 min-w-0 leading-relaxed">{gk.loi}</p><NutNghe cau={gk.loi} lon /></div>
        </div>
      </div>
      {gk.sau && <p className="m-0 mt-3 font-bold">{gk.sau}</p>}
    </div>
  );
}
