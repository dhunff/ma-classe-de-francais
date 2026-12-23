import React, { useState } from "react";
import { Link } from "react-router-dom";
import { PenLine, Mic, Sparkles, BookA, ShieldCheck, Target, AlertTriangle, Layers, ArrowRight, Award } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { useSeo } from "../../shared/seo.js";
import { GRILLE, tongDiem } from "../exam/delfGrille.js";
import { BAREME } from "../../shared/peBareme.js";
import { GRILLE_PO, mucCuaTieuChi } from "../../../supabase/functions/_shared/grillePO.js";
import KhungCongKhai, { useVaoHoc, HeroCongKhai, DaiChonTrenHero, HienDan } from "./KhungCongKhai.jsx";

/* Trang công khai « Grille DELF giải thích » (18/10; làm lại dạng Bento 21/12).
 *
 * Đọc THẲNG các bản thang đang dùng để chấm (delfGrille.js: số điểm bài viết;
 * peBareme.js: mốc từng tiêu chí bài viết; grillePO.js: bài nói), không chép ra bản
 * thứ ba: sửa thang một chỗ thì trang này đổi theo. Bản `adapted` thì nói rõ là
 * phỏng theo.
 *
 * Màu theo kỹ năng (Viết hổ phách, Nói tím) viết cứng có chủ ý, như LEVEL_COLORS:
 * nó là mã màu của kỹ năng, không phải màu giao diện. */
const CAP = ["A1", "A2", "B1", "B2", "C1"];

const MAU = {
  viet: { vien: "border-amber-300/70 dark:border-amber-400/30", nen: "from-amber-50 to-surface dark:from-amber-500/10 dark:to-surface", icon: "from-amber-400 to-orange-500", chu: "text-amber-700 dark:text-amber-300", thanh: "from-amber-400 to-orange-500", chip: "bg-amber-500/10 text-amber-800 dark:text-amber-200" },
  noi: { vien: "border-violet-300/70 dark:border-violet-400/30", nen: "from-violet-50 to-surface dark:from-violet-500/10 dark:to-surface", icon: "from-violet-500 to-indigo-600", chu: "text-violet-700 dark:text-violet-300", thanh: "from-violet-500 to-indigo-600", chip: "bg-violet-500/10 text-violet-800 dark:text-violet-200" },
};

/* Chỗ thí sinh Việt Nam hay mất điểm, theo mã tiêu chí. Lời khuyên sư phạm (không
   phải số liệu), viết ngắn. Mã không có ở đây thì thẻ không hiện hộp nhắc. */
const LOI_MAT_DIEM = () => ({
  fiche: tr("Điền sai ô ngày sinh hoặc quốc tịch vì đọc lướt nhãn của phiếu.", "Erreurs sur la date de naissance ou la nationalité, faute d'avoir lu l'étiquette.", "Wrong date of birth or nationality from skimming the form labels."),
  consigne: tr("Bỏ sót một ý đề hỏi, hoặc viết thiếu số từ tối thiểu.", "Oublier un point demandé ou ne pas atteindre le nombre de mots.", "Missing one requested point or the word count."),
  coherence: tr("Câu nào cũng mở bằng « et », « mais »; thiếu từ nối đa dạng như « pourtant », « en effet ».", "Tout commencer par « et », « mais » ; peu de connecteurs variés.", "Starting every sentence with « et » or « mais »; few varied connectors."),
  sociolang: tr("Lẫn « tu » và « vous » trong cùng một thư, quên lời chào hoặc lời kết.", "Mélanger « tu » et « vous », oublier la formule d'appel ou de politesse.", "Mixing « tu » and « vous », forgetting the greeting or closing."),
  lexique: tr("Lặp một từ nhiều lần, dịch từng chữ từ tiếng Việt.", "Répéter le même mot, traduire mot à mot du vietnamien.", "Repeating one word, translating word for word."),
  etendue_lex: tr("Dùng mãi « bien », « chose », « faire »; thiếu từ đúng chủ đề.", "Abuser de « bien », « chose », « faire ».", "Overusing « bien », « chose », « faire »."),
  maitrise_lex: tr("Dùng từ sai nghĩa vì tra từ điển một chiều.", "Mots employés à contresens, pris d'un dictionnaire bilingue.", "Words used with the wrong meaning from a one-way dictionary."),
  orthographe: tr("Thiếu dấu (é, è, à), quên -s, -e khi hợp giống và số.", "Accents oubliés, accords en -s, -e manquants.", "Missing accents and -s, -e agreements."),
  phrases: tr("Câu quá dài nối bằng dấu phẩy, hoặc toàn câu đơn rất ngắn.", "Phrases trop longues avec des virgules, ou seulement des phrases très courtes.", "Run-on sentences, or only very short ones."),
  temps: tr("Lẫn passé composé và imparfait khi kể chuyện.", "Confusion passé composé / imparfait dans le récit.", "Mixing passé composé and imparfait when narrating."),
  morpho: tr("Sai hợp giống số, chia động từ không khớp chủ ngữ.", "Accords et conjugaisons qui ne suivent pas le sujet.", "Agreement and conjugation not matching the subject."),
  raconter: tr("Kể sự việc mà không có mốc thời gian rõ ràng.", "Raconter sans repères temporels clairs.", "Telling events without clear time markers."),
  impressions: tr("Chỉ kể, quên nói cảm nhận của mình.", "Raconter sans donner ses impressions.", "Narrating without giving impressions."),
  faits: tr("Liệt kê sự việc rời rạc, không có ví dụ cụ thể.", "Énumérer des faits sans exemple concret.", "Listing facts with no concrete example."),
  pensee: tr("Nêu ý kiến nhưng không giải thích vì sao.", "Donner son avis sans le justifier.", "Giving an opinion without justifying it."),
  argumenter: tr("Mỗi luận điểm thiếu ví dụ, hoặc chỉ một chiều mà không phản biện.", "Arguments sans exemple, ou sans contre-argument.", "Arguments with no example or no counter-argument."),
  entretien: tr("Trả lời một hai chữ, không phát triển câu trả lời.", "Répondre en un ou deux mots, sans développer.", "One- or two-word answers with no development."),
  echange: tr("Quên đặt câu hỏi lại cho giám khảo.", "Oublier de poser des questions à l'examinateur.", "Forgetting to ask the examiner questions."),
  dialogue: tr("Không chào, không cảm ơn khi nhập vai mua bán.", "Pas de salutation ni de remerciement dans le jeu de rôle.", "No greeting or thanks in the role play."),
  monologue: tr("Đọc thuộc lòng bài soạn sẵn, không có bố cục mở, thân, kết.", "Réciter un texte appris, sans plan clair.", "Reciting a memorised text with no clear structure."),
  interaction: tr("Im lặng khi không hiểu thay vì xin giám khảo nhắc lại.", "Rester silencieux au lieu de faire répéter.", "Going silent instead of asking to repeat."),
  point_de_vue: tr("Nêu ý kiến chung chung, không bảo vệ được khi bị hỏi lại.", "Avis trop vague, difficile à défendre.", "Vague opinion that cannot be defended."),
  expose: tr("Tóm tắt tài liệu quá dài, còn ít thời gian cho ý kiến riêng.", "Trop résumer les documents, pas assez de réflexion personnelle.", "Summarising the documents too long, little personal view."),
  phono: tr("Nuốt âm cuối, đọc sai âm mũi (an, on, in) và âm « u ».", "Finales avalées, voyelles nasales et « u » mal prononcés.", "Swallowed endings, nasal vowels and « u » mispronounced."),
});

const fmt = (v) => String(v).replace(".", ",");

function TheTieuChi({ ten, tenVi, moTa, max, tongPhan, moc, loi, mau, tre }) {
  return (
    <HienDan as="li" tre={tre} xucGiac className="rounded-2xl border border-solid border-line bg-surface p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="m-0 text-sm font-extrabold text-ink">{tenVi || ten}</p>
          {tenVi && <p lang="fr" className="m-0 mt-0.5 text-xs italic text-soft">{ten}</p>}
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold tabular-nums ${mau.chip}`}>{fmt(max)} / {tongPhan} {tr("đ", "pts", "pts")}</span>
      </div>
      {/* Thanh tỷ trọng: phần của tiêu chí trên tổng phần thi */}
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface2" role="img" aria-label={tr(`${fmt(max)} trên ${tongPhan} điểm`, `${fmt(max)} sur ${tongPhan} points`, `${fmt(max)} of ${tongPhan} points`)}>
        <div className={`h-full rounded-full bg-gradient-to-r ${mau.thanh}`} style={{ width: `${(max / tongPhan) * 100}%` }} />
      </div>
      {moTa && <p className="m-0 mt-3 text-sm leading-relaxed text-soft">{moTa}</p>}
      {moc?.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-soft">{tr("Mốc điểm:", "Paliers :", "Bands:")}</span>
          {moc.map((m) => (
            <span key={m.v} title={m.vi || ""} className="rounded-lg border border-solid border-line bg-surface2 px-2 py-0.5 text-[11px] font-extrabold tabular-nums text-ink">{fmt(m.v)}</span>
          ))}
        </div>
      )}
      {loi && (
        <p className="m-0 mt-3 flex items-start gap-2 rounded-xl bg-warn-soft px-3 py-2 text-xs leading-relaxed text-warn">
          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
          <span><b>{tr("Hay mất điểm:", "Erreur fréquente :", "Common slip:")}</b> {loi}</span>
        </p>
      )}
    </HienDan>
  );
}

function CotKyNang({ Icon, tieuDe, tieuDeFr, tong, mau, ghiChu, canhBao, children }) {
  return (
    <section className={`min-w-0 rounded-[2rem] border border-solid bg-gradient-to-b p-5 sm:p-6 ${mau.vien} ${mau.nen}`}>
      <h2 className="m-0 flex items-center gap-3 text-xl font-extrabold text-ink">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-md ${mau.icon}`}><Icon size={20} /></span>
        <span className="min-w-0">
          {tieuDe} <span className={`tabular-nums ${mau.chu}`}>· {tong} {tr("điểm", "points", "points")}</span>
          <span lang="fr" className="block text-xs font-semibold italic text-soft">{tieuDeFr}</span>
        </span>
      </h2>
      {ghiChu && <p className="m-0 mt-3 text-xs leading-relaxed text-soft">{ghiChu}</p>}
      {canhBao}
      <ul className="m-0 mt-4 grid list-none gap-3 p-0">{children}</ul>
    </section>
  );
}

export default function GrilleDelf({ lang, langs, onLang }) {
  const vao = useVaoHoc();
  const [cap, setCap] = useState("B1");
  const pe = GRILLE[cap];
  const po = GRILLE_PO[cap];
  const tongPE = tongDiem(cap);
  const tongPO = (po?.criteres ?? []).reduce((n, c) => n + c.max, 0);
  const loiMat = LOI_MAT_DIEM();
  // Chữ thuần trong delfGrille.js (không phải HTML của đề), nên dựng như văn bản.
  const yeuCauPE = pe?.consigne ?? "";
  /* Mốc bài viết từ peBareme: [[điểm, mô tả]] → [{ v, vi }] tăng dần. */
  const mocPE = (id) => (BAREME[cap]?.[id] ?? []).map(([v, vi]) => ({ v, vi })).sort((a, b) => a.v - b.v);

  useSeo({
    tieuDe: tr("Grille DELF A1–C1 giải thích bằng tiếng Việt · FRACILE", "Grilles DELF A1–C1 expliquées · FRACILE", "DELF A1–C1 grading grids explained · FRACILE"),
    moTa: tr("Thang chấm bài Viết và bài Nói DELF A1, A2, B1, B2, DALF C1: từng tiêu chí, số điểm, giám khảo nhìn vào đâu. Giải thích bằng tiếng Việt.",
      "Grilles d'évaluation de la production écrite et orale, DELF A1 à DALF C1 : chaque critère et ses points.",
      "DELF A1 to DALF C1 writing and speaking grids: every criterion and its points, explained in Vietnamese."),
    duongDan: "/grille-delf",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      name: "Grille DELF A1–C1 giải thích",
      inLanguage: ["vi", "fr"],
      educationalLevel: CAP,
      url: "https://www.fracile.vn/grille-delf",
      provider: { "@type": "Organization", name: "FRACILE", url: "https://www.fracile.vn" },
    },
  });

  const quyTac = [
    [Target, tr("Tổng điểm", "Note totale", "Total score"), "≥ 50/100", tr("Cộng bốn phần Nghe, Đọc, Viết, Nói.", "Somme des quatre épreuves.", "Sum of the four papers.")],
    [ShieldCheck, tr("Điểm liệt mỗi kỹ năng", "Note éliminatoire", "Minimum per paper"), "< 5/25", tr("Một phần dưới 5 là trượt, dù tổng cao.", "Moins de 5 à une épreuve : échec.", "Below 5 in any paper means a fail.")],
    [Layers, tr("Chấm theo bậc năng lực", "Niveaux du CECRL", "CEFR-based"), "CECRL", tr("Giám khảo so bài với mô tả của trình độ thi.", "Le correcteur compare au niveau visé.", "Graded against the target level.")],
  ];

  return (
    <KhungCongKhai heroToi lang={lang} langs={langs} onLang={onLang}>
      <HeroCongKhai Icon={Award} cam="hoc"
        nhan={tr("Chuẩn France Éducation international", "Standard France Éducation international", "France Éducation international standard")}
        tieuDe={tr("Grille DELF & DALF: Giám khảo chấm bài thế nào?", "Grilles DELF & DALF : comment le correcteur note-t-il ?", "DELF & DALF grids: how do examiners grade?")}
        moTa={tr("Mỗi phần thi chấm trên 25 điểm. Bài Viết và bài Nói chấm theo một tờ grille: mỗi tiêu chí một số điểm. Biết giám khảo nhìn vào đâu là biết mình cần luyện gì.",
          "Chaque épreuve est notée sur 25. L'écrit et l'oral sont évalués avec une grille : des points par critère.",
          "Each paper is scored out of 25. Writing and speaking use a grid: points for each criterion.")}>
        <DaiChonTrenHero ds={CAP.map((c) => [c, c === "C1" ? "DALF C1" : `DELF ${c}`])} chon={cap} onChon={setCap} nhanNhom={tr("Chọn trình độ", "Niveau", "Level")} />
      </HeroCongKhai>

      <main className="mx-auto max-w-7xl px-5 py-12">
        {/* Quy tắc đậu / điểm liệt */}
        <div className="grid gap-3 sm:grid-cols-3">
          {quyTac.map(([Icon, ten, so, mo], i) => (
            <HienDan key={ten} tre={i * 55} xucGiac className="rounded-3xl border border-solid border-line bg-surface p-5 shadow-sm">
              <p className="m-0 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-soft"><Icon size={15} className="text-primary" /> {ten}</p>
              <p className="m-0 mt-2 text-3xl font-extrabold tabular-nums tracking-tight text-ink">{so}</p>
              <p className="m-0 mt-1 text-sm text-soft">{mo}</p>
            </HienDan>
          ))}
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-2">
          <CotKyNang key={`pe-${cap}`} Icon={PenLine} tieuDe={tr("Bài Viết", "Écrit", "Writing")} tieuDeFr="Production écrite" tong={tongPE} mau={MAU.viet}
            ghiChu={pe && <><span lang="fr" className="italic">{yeuCauPE}</span>{pe.minWords ? ` · ${tr("tối thiểu", "minimum", "minimum")} ${pe.minWords} ${tr("từ", "mots", "words")}` : ""}</>}
            canhBao={pe?.adapted && (
              <p className="m-0 mt-3 rounded-xl bg-warn-soft px-3 py-2 text-xs leading-relaxed text-warn">
                {tr("Bản phỏng theo, quy về 25 điểm để tự chấm. Đề thật ở trình độ này chia bài Viết thành nhiều bài nhỏ với thang riêng.",
                  "Version adaptée, ramenée sur 25 pour l'auto-évaluation.",
                  "Adapted version, scaled to 25 for self-assessment.")}
              </p>
            )}>
            {(pe?.criteres ?? []).map((c, i) => (
              <TheTieuChi key={c.id} ten={c.label} tenVi={tr(c.label_vi, c.label, c.label)} moTa={tr(c.aide_vi, c.aide, c.aide)}
                max={c.max} tongPhan={tongPE} moc={mocPE(c.id)} loi={loiMat[c.id]} mau={MAU.viet} tre={Math.min(i, 6) * 55} />
            ))}
          </CotKyNang>

          <CotKyNang key={`po-${cap}`} Icon={Mic} tieuDe={tr("Bài Nói", "Oral", "Speaking")} tieuDeFr="Production orale" tong={tongPO} mau={MAU.noi}
            ghiChu={po?.kieu === "nua"
              ? tr("Mỗi tiêu chí chấm theo nửa điểm, từ 0 tới mức tối đa.", "Chaque critère est noté par demi-points.", "Each criterion is scored in half points.")
              : tr("Mỗi tiêu chí có bốn mức: không trả lời, dưới mức, đạt mức, trên mức. Mỗi mức ứng với một số điểm.", "Chaque critère a quatre niveaux, chacun correspondant à des points.", "Each criterion has four bands, each mapped to points.")}>
            {(po?.criteres ?? []).map((c, i) => (
              <TheTieuChi key={c.id} ten={c.label} tenVi={tr(c.vi, c.label, c.label)} max={c.max} tongPhan={tongPO}
                moc={po.kieu === "nua" ? [] : mucCuaTieuChi(cap, c)} loi={loiMat[c.id]} mau={MAU.noi} tre={Math.min(i, 6) * 55} />
            ))}
          </CotKyNang>
        </div>

        {/* CTA */}
        <HienDan className="relative mt-12 overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-primary to-sky-500 p-6 text-white shadow-[0_20px_50px_rgba(37,99,235,0.28)] sm:p-8">
          <span aria-hidden className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-white/10" />
          <div className="relative grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="min-w-0">
              <p className="m-0 text-xl font-extrabold leading-snug sm:text-2xl" style={{ textWrap: "balance" }}>{tr("Làm thử bài Viết & Nói có AI chấm theo đúng grille này", "Essayez l'écrit et l'oral notés par l'IA avec cette grille", "Try writing and speaking graded by AI with this grid")}</p>
              <p className="m-0 mt-2 text-sm text-white/85">{tr("AI gợi ý điểm từng tiêu chí, bạn đối chiếu rồi tự chấm. Đề 1 mỗi trình độ miễn phí.", "L'IA propose une note par critère, vous validez. Sujet 1 gratuit.", "AI suggests a score per criterion, you confirm. Paper 1 is free.")}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to={vao ? "/etudiant/entrainement" : "/login?dang-ky=1"} className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-extrabold text-primary no-underline shadow-lg transition-transform hover:-translate-y-0.5"><Sparkles size={15} /> {tr("Làm thử miễn phí", "Essayer gratuitement", "Try for free")} <ArrowRight size={15} /></Link>
              <Link to="/ngu-phap" className="inline-flex items-center gap-2 rounded-2xl border border-solid border-white/40 px-5 py-2.5 text-sm font-bold text-white no-underline transition-colors hover:bg-white/10"><BookA size={15} /> {tr("Học ngữ pháp", "Grammaire", "Grammar")}</Link>
            </div>
          </div>
        </HienDan>
      </main>
    </KhungCongKhai>
  );
}
