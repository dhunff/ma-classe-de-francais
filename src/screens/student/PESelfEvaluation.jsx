import React, { useEffect, useMemo, useState } from "react";
import { ghiSuKien } from "../../shared/suKien.js";
import {
  FileText, ScrollText, Info, CheckCircle2, RotateCcw,
  BookOpen, ChevronDown, ChevronUp, AlertTriangle, Loader2,
} from "lucide-react";
import { supabase } from "../../storageShim.js";
import { grilleToRubric, chuanHoaGrille, rubricCuaPhieu } from "../../shared/grilleRubric.js";
import { TEN_NHOM, THU_TU_NHOM } from "../../shared/peBareme.js";
import { xinGoiYAI, docGoiYAI } from "../../shared/chamPeAI.js";
import { BaiVietCoLoi } from "../practice/LoiVietAI.jsx";
import { tr } from "../../shared/i18n.jsx";

/* Tự chấm Production écrite — bố cục chia đôi màn hình.
 *
 * ══ VÌ SAO TỰ CHẤM, KHÔNG PHẢI MÁY CHẤM ══
 *
 * Giá trị không nằm ở con số. Nó nằm ở chỗ người học phải đọc lại bài mình MỘT
 * LẦN NỮA, lần này qua mắt của người chấm: "cohérence — mình có dùng connecteur
 * nào không, hay toàn 'et' với 'après'?". Một con số ai đó đưa cho không bắt ai
 * làm việc đó.
 *
 * ══ Ý TƯỞNG BỐ CỤC ══
 *
 * Người học phải đọc lại bài TRONG LÚC đi qua từng tiêu chí. Nếu bài viết cuộn
 * mất lên trên khi họ chấm tới tiêu chí thứ tám, họ sẽ chấm bằng trí nhớ — và
 * trí nhớ về bài mình vừa viết là thứ rộng lượng nhất trên đời.
 *
 * Nên: cột trái (đề + bài làm) cuộn ĐỘC LẬP với cột phải (thang chấm).
 *
 * ══ MÀU: DÙNG TOKEN, KHÔNG VIẾT HEX ══
 *
 * `bg-surface` chứ không phải `bg-[#1C1D22]`. Token tự đảo giữa bản sáng và bản
 * tối (xem styles/tokens.css), còn hex thì đóng đinh một bản và bản kia thành
 * chữ tối trên nền tối. `check:design` canh chỗ này.
 *
 *   bg-surface   →  #FFFFFF sáng  ·  #1E1E27 tối
 *   text-ink     →  #23232E sáng  ·  #E6E6EC tối
 *   text-soft    →  #6E7280 sáng  ·  #9A9AA8 tối
 *
 * ══ TAILWIND PREFLIGHT ĐANG TẮT ══
 *
 * `<button>` còn viền xám mặc định, `<h2>` còn margin. Nên mọi nút ở đây có
 * `border-0`, mọi tiêu đề có `m-0`.
 *
 * ══ CHẾ ĐỘ XEM THỬ ══
 *
 * Không có `answerId` nghĩa là không có gì để lưu — component dùng dữ liệu mẫu
 * và tắt nút lưu. Đó là cách `preview.html` dựng được màn này mà không cần đăng
 * nhập và không chạm vào dữ liệu thật.
 */

const SUJET_MAU =
  "Votre municipalité envisage de fermer la bibliothèque de quartier pour " +
  "financer un nouveau parking. Vous écrivez au maire pour exprimer votre " +
  "désaccord et proposer une alternative. (250 mots minimum)";

const COPIE_MAU = `Monsieur le Maire,

Je me permets de vous écrire au sujet du projet de fermeture de la bibliothèque
du quartier Saint-Michel, annoncé lors du conseil municipal du 12 mars. En tant
qu'habitante de ce quartier depuis huit ans, je souhaite vous faire part de mon
désaccord et vous soumettre une proposition.

Tout d'abord, il me semble important de rappeler que cette bibliothèque n'est pas
seulement un lieu où l'on emprunte des livres. Chaque mercredi, une quarantaine
d'enfants y participent à l'atelier de lecture, et les étudiants y trouvent un
espace de travail calme que beaucoup n'ont pas chez eux. Fermer ce lieu
reviendrait à supprimer le seul service public gratuit du quartier.

Certes, on pourrait objecter que le manque de places de stationnement gêne les
commerçants de la rue principale. Cette difficulté est réelle et je ne la
minimise pas. Toutefois, une étude menée en 2023 dans la ville voisine a montré
qu'un parking souterrain n'augmentait la fréquentation des commerces que de trois
pour cent, alors qu'une bibliothèque active attire un public quotidien.

C'est pourquoi je propose une solution intermédiaire : conserver la bibliothèque
et aménager le terrain vague situé derrière l'ancienne école. Ce terrain, qui
appartient déjà à la commune, permettrait de créer une trentaine de places sans
détruire un équipement culturel. Le coût serait d'ailleurs inférieur, puisqu'il
n'y aurait ni démolition ni dépollution à prévoir.

Je reste naturellement à votre disposition pour en discuter et vous remercie par
avance de l'attention que vous porterez à cette lettre.

Je vous prie d'agréer, Monsieur le Maire, l'expression de mes salutations
distinguées.

Claire Fontaine`;

/* Thanh cuộn mảnh.
 *
 * Không cần plugin: Tailwind nhắm thẳng pseudo-element bằng biến thể tuỳ ý
 * `[&::-webkit-scrollbar]`. Firefox đi qua thuộc tính CSS chuẩn, nên cần cả
 * `[scrollbar-width:thin]` — hai dòng vì hai trình duyệt làm khác nhau. */
const THANH_CUON =
  "[scrollbar-width:thin] " +
  "[&::-webkit-scrollbar]:w-1.5 " +
  "[&::-webkit-scrollbar-track]:bg-transparent " +
  "[&::-webkit-scrollbar-thumb]:rounded-full " +
  "[&::-webkit-scrollbar-thumb]:bg-line-strong/40 " +
  "hover:[&::-webkit-scrollbar-thumb]:bg-line-strong/70";

/* Một tiêu chí, một thanh trượt.
 *
 * `step` lấy từ dữ liệu (0,5) chứ không viết cứng: thang DELF là các nấc nửa
 * điểm rời rạc, nên thanh trượt phải BÁM NẤC. Thanh trượt trơn gợi ý một độ
 * chính xác không có thật — không ai chấm được 2,37/4.
 *
 * Dưới thanh luôn hiện mô tả của nấc đang chọn. Đây là chỗ thanh trượt hay thua
 * nút bấm: kéo thì nhanh, nhưng nhanh tới mức người ta không đọc mốc nào cả. */
function ThanhTieuChi({ c, gia, onChange, nhacNho, goiY }) {
  const chuaCham = gia == null;
  const v = chuaCham ? 0 : gia;

  /* ══ CHƯA CHẤM ≠ CHẤM 0 ĐIỂM ══
   *
   * Bản đầu vẽ hai trạng thái này GIỐNG HỆT NHAU: núm ở vị trí 0, vệt màu
   * trống. Ai muốn cho một tiêu chí 0 điểm sẽ nhìn vào đó và tưởng mình đã
   * chọn xong — trong khi `diem[c.id]` vẫn là undefined, `daCham` không đếm nó,
   * và nút Lưu không bao giờ mở khoá.
   *
   * Người dùng thì không thấy gì sai: mọi thanh trượt đều ở đúng chỗ họ muốn.
   * Họ bấm Lưu, nút xám, và bỏ cuộc.
   *
   * Nên: chưa chấm thì núm mờ đi và có viền nhắc; chấm 0 thì núm đậm như mọi
   * giá trị khác. Hai trạng thái phải phân biệt được mà không cần đọc chữ. */
  const vien = chuaCham
    ? (nhacNho ? "ring-2 ring-warn" : "ring-1 ring-line")
    : "ring-1 ring-line";

  /* Nấc đang áp dụng = mốc cao nhất mà điểm còn với tới. `bareme` xếp giảm dần
     nên chỉ cần tìm phần tử đầu tiên thoả. Thang không có mốc (A1/A2, hoặc
     thang giáo viên tự soạn) thì lùi về `description`. */
  const nac = c.bareme?.find(([at]) => v >= at) ?? null;
  const phanTram = (v / c.max_score) * 100;

  return (
    <li id={`tc-${c.id}`} className={"rounded-md bg-surface p-5 " + vien}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h4 className="m-0 text-sm font-bold leading-snug text-ink">{c.name}</h4>
          <p className="m-0 mt-1 text-xs leading-relaxed text-soft">{c.description}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
            chuaCham ? "bg-surface2 text-soft" : "bg-primary-soft text-primary"
          }`}
        >
          {chuaCham ? tr(`chưa chấm · /${c.max_score}`, `non noté · /${c.max_score}`, `not scored · /${c.max_score}`) : `${v} / ${c.max_score}`}
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={c.max_score}
        step={c.step}
        value={v}
        aria-label={tr(`${c.name}, tối đa ${c.max_score} điểm`, `${c.name}, ${c.max_score} points max`, `${c.name}, max ${c.max_score} points`)}
        onChange={(e) => onChange(Number(e.target.value))}
        /* ══ VÌ SAO CẦN CẢ pointerUp/keyUp, KHÔNG CHỈ onChange ══
         *
         * Thanh chưa chấm hiển thị ở vị trí 0. Người dùng muốn cho 0 điểm sẽ
         * kéo tới 0 — nhưng giá trị của input VỐN ĐÃ là "0", nên React thấy
         * không có gì đổi và KHÔNG gọi onChange. Điểm 0 không bao giờ ghi được.
         *
         * Hậu quả không phải là một ô hiển thị sai: `daCham` không đếm tiêu chí
         * đó, nút Lưu khoá vĩnh viễn, và người dùng không có cách nào thoát ra.
         * Đã xảy ra thật — một buổi tự chấm mất trắng, không dòng nào vào DB.
         *
         * `onChange` bắt mọi lần đổi giá trị; hai handler này bắt lần TƯƠNG TÁC
         * kết thúc, kể cả khi giá trị không đổi. Gọi trùng nhau vô hại: cùng
         * ghi một con số vào cùng một khoá. */
        onPointerUp={(e) => onChange(Number(e.currentTarget.value))}
        onKeyUp={(e) => onChange(Number(e.currentTarget.value))}
        className={"mt-4 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface2 accent-primary "
          + (chuaCham ? "opacity-40 " : "") +
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"}
        style={{
          /* Vệt màu bên trái núm. `input[type=range]` không có phần tử riêng cho
             nó ở mọi trình duyệt, nên vẽ bằng gradient trên chính nền. */
          backgroundImage: chuaCham
            ? "none"
            : `linear-gradient(to right, rgb(var(--mcf-primary-rgb)) ${phanTram}%, transparent ${phanTram}%)`,
        }}
      />

      <div className="mt-1.5 flex justify-between text-[10px] font-semibold tabular-nums text-soft">
        <span>0</span>
        <span>{c.max_score}</span>
      </div>

      {nac && (
        <p className="m-0 mt-3 flex items-start gap-2 rounded-sm bg-surface2 px-3 py-2 text-xs leading-relaxed text-soft">
          <Info size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            {chuaCham ? (
              <>{tr("Kéo thanh trượt để chấm. Mốc cao nhất:", "Faites glisser pour noter. Niveau le plus haut :", "Drag to score. Top band:")} <strong className="text-ink">{c.bareme[0][1]}</strong>.</>
            ) : (
              <><strong className="text-ink">{nac[0]} {tr("điểm", "points", "points")}</strong> — {nac[1]}</>
            )}
          </span>
        </p>
      )}

      {/* ══ GỢI Ý CỦA AI — ĐỀ XUẤT, KHÔNG PHẢI ĐIỂM ══
       *
       * KHÔNG tự điền vào thanh trượt. Điền sẵn thì thao tác duy nhất còn lại
       * là bấm Lưu, và cả màn hình này — vốn tồn tại để bắt người học đọc lại
       * bài mình qua mắt người chấm — rút xuống thành một cú bấm. Con số vẫn
       * ra đúng, còn thứ đáng giá thì mất sạch.
       *
       * Nên gợi ý nằm CẠNH thanh trượt, và muốn dùng thì phải bấm « dùng ».
       * Một cú bấm là đủ để không phiền, và đủ để là một quyết định. */
      goiY && (
        <div className="m-0 mt-3 rounded-sm bg-primary-soft px-3 py-2.5">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 text-xs font-bold text-primary">
              {tr("AI đề xuất", "Proposition IA", "AI suggests")} {goiY.diem} / {c.max_score}
            </span>
            {gia !== goiY.diem && (
              <button
                type="button"
                onClick={() => onChange(goiY.diem)}
                className="shrink-0 rounded-full border-0 bg-primary px-3 py-1 text-left font-sans text-[11px] font-bold text-white"
              >
                {tr("dùng số này", "utiliser", "use this")}
              </button>
            )}
          </div>
          {goiY.nhan_xet && (
            <p className="m-0 mt-1.5 text-xs leading-relaxed text-ink">{goiY.nhan_xet}</p>
          )}
        </div>
      )}
    </li>
  );
}

export default function PESelfEvaluation({
  answerId, questionId, level = "B2",
  deBai, boiCanh, baiLam, daCo, rubric: rubricNgoai, onXong,
  /* Gợi ý AI giả, CHỈ cho /preview.html. Không có nó thì khối gợi ý — vốn bị
     `!xemThu` chặn — không bao giờ hiện ở trang xem thử, và cách duy nhất để
     nhìn thấy nó là đăng nhập bằng một tài khoản có bài đã nộp.
     Cùng nếp với `chuoiFixture` ở StudentDashboard: dữ liệu giả sống trong
     preview.jsx, component chỉ mở một khe để nhận. */
  goiYThu,
}) {
  /* Không có `answerId` → chế độ xem thử: dữ liệu mẫu, không lưu được. */
  const xemThu = !answerId;
  /* Thang giáo viên soạn là JSON đông cứng, có thể cũ hơn thang chuẩn hôm nay —
     nhãn và mô tả còn tiếng Pháp, cờ `official` còn sai. `chuanHoaGrille` nâng
     đúng những phần giáo viên chưa đụng vào và tính lại cờ; phần họ tự viết thì
     giữ nguyên. Xem shared/grilleRubric.js. */
  const rubric = useMemo(
    () => (rubricNgoai ? chuanHoaGrille(rubricNgoai, level) : grilleToRubric(level)),
    [rubricNgoai, level],
  );

  /* Câu lệnh của CÂU HỎI ("Vous écrivez au président…") — khác `boiCanh`, vốn
     là consigne của BÀI ("Depuis une dizaine d'années, vous êtes membre…").
     Hai thứ giờ cùng có mặt trên màn, nên không được đặt trùng tên.
     Đã đo: 0 trong 433 câu có HTML ở `prompt`, nên chữ thuần ở đây là đúng. */
  const cauLenh = (xemThu ? SUJET_MAU : deBai) || tr("(đề bài không còn trong hệ thống)", "(consigne introuvable)", "(prompt no longer available)");
  const copie = String((xemThu ? COPIE_MAU : baiLam) ?? "");

  /* Khoá theo `id` của tiêu chí, KHÔNG theo chỉ số mảng. Giáo viên sửa thang
     sau khi đã có người chấm thì `id` là thứ còn neo được; chỉ số mảng sẽ lặng
     lẽ gán điểm của tiêu chí này sang tiêu chí khác. */
  const [diem, setDiem] = useState(() => {
    const d = {};
    for (const c of rubric.criteria) {
      const cu = daCo?.[c.id];
      /* Bản tự chấm theo thang trước 27/12: cùng mã mà khác điểm tối đa thì chấm lại, đừng đọc 2/2 thành 2/5. */
      if (cu?.note != null && (cu.max == null || Number(cu.max) === c.max_score)) d[c.id] = Number(cu.note);
    }
    return d;
  });
  const [dangLuu, setDangLuu] = useState(false);
  const [daLuu, setDaLuu] = useState(false);
  const [loi, setLoi] = useState("");
  /* Bật khi người dùng bấm Lưu lúc chưa chấm đủ. Chỉ khi ĐÓ mới tô viền nhắc —
     tô sẵn từ đầu thì cả màn hình vàng khè ngay lúc chưa ai làm gì sai, và
     người dùng học cách bỏ qua màu đó trước khi nó có ích. */
  const [nhacThieu, setNhacThieu] = useState(false);
  const [baiMau, setBaiMau] = useState(null);   // null = chưa xin
  const [moMau, setMoMau] = useState(false);

  /* ══ GỢI Ý CỦA AI ══
   *
   * BA trạng thái, không hai: `undefined` = chưa hỏi xong, `null` = đã hỏi và
   * CHƯA có gợi ý nào, object = có. Gộp hai cái đầu thì một lần mất mạng hiện
   * ra y hệt "chưa từng xin" — và người vừa xin gợi ý ba phút trước sẽ tưởng
   * nó biến mất. Cùng lỗi mà màn « Đăng ký tư vấn » đã dính hai lần. */
  const [goiY, setGoiY] = useState(goiYThu ?? undefined);
  const [dangXin, setDangXin] = useState(false);
  const [loiAI, setLoiAI] = useState("");
  const [conLai, setConLai] = useState(null);

  useEffect(() => {
    if (xemThu || !answerId) { setGoiY(goiYThu ?? null); return; }
    let con = true;
    docGoiYAI(answerId).then((v) => {
      if (!con) return;
      /* `undefined` từ `docGoiYAI` nghĩa là KHÔNG ĐỌC ĐƯỢC. Giữ nguyên
         `undefined` ở đây để giao diện nói đúng chuyện đó thay vì im lặng
         hiện nút như thể chưa ai xin bao giờ. */
      /* Gợi ý theo thang cũ không dùng được cho thang đang hiện: coi như chưa có, học sinh xin lại được. */
      const cu = v?.goiY && rubricCuaPhieu(level, v.goiY.tieu_chi, rubric) !== rubric;
      setGoiY(v === undefined ? undefined : (cu ? null : v?.goiY ?? null));
    });
    return () => { con = false; };
  }, [answerId, xemThu, goiYThu, level, rubric]);

  const xinGoiY = async () => {
    if (xemThu || dangXin) return;
    setDangXin(true); setLoiAI("");
    const kq = await xinGoiYAI(answerId, rubric);
    setDangXin(false);
    if (!kq.ok) { setLoiAI(kq.thongBao); return; }
    setGoiY(kq.goiY);
    setConLai(kq.conLai);
    /* Ghi hỏng thì nói ra. "Mở lại thấy mất" mà không ai báo trước là một bí ẩn
       người dùng phải tự giải. */
    if (!kq.daLuu) setLoiAI(tr("Đã chấm xong nhưng KHÔNG lưu được — đóng màn này là mất.", "Noté mais NON enregistré : fermer cet écran perdra la note.", "Scored but NOT saved — closing this screen loses it."));
  };

  const dat = (id, v) => { setDiem((cu) => ({ ...cu, [id]: v })); setDaLuu(false); };

  const { tong, daCham } = useMemo(() => {
    const vals = rubric.criteria.map((c) => diem[c.id]).filter((v) => v != null);
    return {
      /* Nhân đôi rồi chia đôi: cộng nhiều số 0,5 trong dấu phẩy động có thể ra
         17.499999999999996, và ô điểm sẽ hiện đúng như vậy. */
      tong: Math.round(vals.reduce((n, v) => n + v, 0) * 2) / 2,
      daCham: vals.length,
    };
  }, [diem, rubric]);

  const xong = daCham === rubric.criteria.length;
  const conThieu = rubric.criteria.filter((c) => diem[c.id] == null);
  const soTu = copie.trim() ? copie.trim().split(/\s+/).length : 0;

  /* Bài mẫu tải khi người dùng MỞ, không tải sẵn. Tải sẵn thì nó nằm trong bộ
     nhớ trang ngay lúc học sinh chưa muốn xem — và mở DevTools là thấy.
     Nằm ở `questions.answer_key.model`, cột không cấp SELECT cho trình duyệt;
     RPC `get_model_answer` (migration 030) mở đúng một khe: đã nộp thì đọc được. */
  const xinBaiMau = async () => {
    if (!moMau) ghiSuKien("xem_loi_giai", { questionId, duLieu: { nguon: "bai_mau_pe" } });
    setMoMau((v) => !v);
    if (baiMau !== null || !questionId) return;
    const { data, error } = await supabase.rpc("get_model_answer", { p_question: questionId });
    setBaiMau(error ? "" : String(data ?? ""));
  };

  const luu = async () => {
    if (xemThu) return;
    setDangLuu(true); setLoi("");
    const breakdown = {};
    for (const c of rubric.criteria) {
      breakdown[c.id] = { note: diem[c.id], max: c.max_score, label: c.name };
    }
    const { data, error } = await supabase.rpc("save_self_assessment", {
      p_answer: answerId, p_score: tong, p_max: rubric.total, p_breakdown: breakdown,
    });
    setDangLuu(false);
    if (error || !data?.ok) {
      setLoi(tr("Không lưu được: ", "Enregistrement impossible : ", "Couldn't save: ") + (data?.reason ?? error?.message ?? tr("lỗi không rõ", "erreur inconnue", "unknown error")));
      return;
    }
    setDaLuu(true);
    onXong?.(tong, breakdown);
  };

  return (
    /* ══ CƠ CHẾ CHIA ĐÔI ══
     *
     * `items-start` là dòng quan trọng nhất. Mặc định grid kéo mọi ô cao bằng
     * nhau (`stretch`), và một cột cao bằng cột cạnh nó thì KHÔNG BAO GIỜ sticky
     * được — nó đã chạm đáy vùng cuộn rồi, không còn chỗ để dính. */
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">

      {/* ── CỘT TRÁI: đề bài + bài làm ── */}
      <section className="lg:sticky lg:top-0">
        <div className="rounded-md bg-surface ring-1 ring-line">
          <header className="flex items-center gap-2.5 border-b border-line px-5 py-4">
            <ScrollText size={16} className="text-primary" aria-hidden="true" />
            <h2 className="m-0 text-sm font-bold text-ink">{tr("Đề bài", "Consigne", "Prompt")}</h2>
            <span className="ml-auto rounded-full bg-surface2 px-2.5 py-1 text-[11px] font-bold text-soft">
              {rubric.level}
              {rubric.min_words ? tr(` · tối thiểu ${rubric.min_words} từ`, ` · ${rubric.min_words} mots minimum`, ` · at least ${rubric.min_words} words`) : ""}
            </span>
          </header>
          {/* Bối cảnh đề trước, câu lệnh sau — đúng thứ tự học sinh đã đọc lúc
             làm bài. `consigne` là HTML do trình soạn sinh ra; dựng bằng chữ
             thuần thì học sinh đọc phải `<div style="text-align: center;">`.
             Cùng mức tin cậy với `readingText` ở ExamMode: giáo viên soạn, nằm
             sau `is_teacher()`. */}
          {boiCanh && (
            <div className="border-b border-line px-5 py-4 text-sm italic leading-relaxed text-soft"
                 dangerouslySetInnerHTML={{ __html: boiCanh }} />
          )}
          <p className="m-0 px-5 py-4 text-sm italic leading-relaxed text-soft">{cauLenh}</p>
        </div>

        <div className="mt-4 flex flex-col rounded-md bg-surface ring-1 ring-line">
          <header className="flex items-center gap-2.5 border-b border-line px-5 py-4">
            <FileText size={16} className="text-primary" aria-hidden="true" />
            <h2 className="m-0 text-sm font-bold text-ink">{tr("Bài làm của bạn", "Votre copie", "Your writing")}</h2>
            {soTu > 0 && (
              <span
                className={`ml-auto rounded-full px-2.5 py-1 text-[11px] font-bold tabular-nums ${
                  !rubric.min_words || soTu >= rubric.min_words
                    ? "bg-ok-soft text-ok"
                    : "bg-warn-soft text-warn"
                }`}
              >
                {soTu} {tr("từ", "mots", "words")}
              </span>
            )}
          </header>

          {/* Vùng cuộn ĐỘC LẬP.
             `max-h` chứ không phải `h`: bài ngắn thì thẻ co lại theo nội dung,
             không để một khoảng trống cao 60vh bên dưới. */}
          <div className={`max-h-[min(60vh,640px)] overflow-y-auto px-5 py-4 ${THANH_CUON}`}>
            {copie.trim() ? (
              /* 06/11: gợi ý AI có danh sách lỗi thì tô ngay trên bài. */
              Array.isArray(goiY?.loi) ? <BaiVietCoLoi baiLam={copie} loi={goiY.loi} gon />
                : <pre className="m-0 whitespace-pre-wrap font-sans text-sm leading-7 text-ink">{copie}</pre>
            ) : (
              <p className="m-0 text-sm italic text-soft">{tr("(bạn nộp bài trống)", "(copie vide)", "(blank submission)")}</p>
            )}
          </div>
        </div>

        {/* Bài mẫu đặt SAU phần bài làm, và phải bấm mới hiện. Đọc bài mẫu trước
            rồi mới chấm thì người ta chấm bài mẫu chứ không chấm bài mình. */}
        {questionId && (
          <div className="mt-4">
            <button
              type="button"
              onClick={xinBaiMau}
              className="flex w-full items-center gap-2 rounded-md border-0 bg-surface px-5 py-3.5
                         text-sm font-bold text-ink ring-1 ring-line transition hover:bg-surface2"
            >
              <BookOpen size={15} className="text-primary" aria-hidden="true" />
              {moMau ? tr("Ẩn bài mẫu", "Masquer le modèle", "Hide model answer") : tr("Xem bài mẫu tham khảo", "Voir un modèle de copie", "See a model answer")}
              {moMau
                ? <ChevronUp size={15} className="ml-auto text-soft" aria-hidden="true" />
                : <ChevronDown size={15} className="ml-auto text-soft" aria-hidden="true" />}
            </button>

            {moMau && (
              <div className={`mt-2 max-h-[40vh] overflow-y-auto rounded-md bg-surface px-5 py-4 ring-1 ring-line ${THANH_CUON}`}>
                {baiMau === null ? (
                  <p className="m-0 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>
                ) : baiMau.trim() ? (
                  <pre className="m-0 whitespace-pre-wrap font-sans text-sm leading-7 text-ink">{baiMau}</pre>
                ) : (
                  <p className="m-0 text-sm italic text-soft">
                    {tr("Đề này chưa có bài mẫu. Hãy hỏi giáo viên.", "Pas de modèle pour ce sujet. Demandez à l'enseignant.", "No model answer for this prompt. Ask your teacher.")}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* ── CỘT PHẢI: thang chấm ── */}
      <section className="flex min-h-0 flex-col">
        <div className="mb-4">
          <h2 className="m-0 text-base font-bold text-ink">
            {tr("Tự chấm theo tiêu chí DELF", "Auto-évaluation selon la grille DELF", "Self-assess with the DELF grid")} {rubric.level}
          </h2>
          <p className="m-0 mt-1 text-xs leading-relaxed text-soft">
            {tr("Đọc lại bài bên trái theo từng tiêu chí một. Giá trị không nằm ở con số cuối — nó nằm ở chỗ bạn đọc bài mình một lần nữa qua mắt người chấm.", "Relisez votre copie critère par critère. L'intérêt n'est pas la note finale, mais de vous relire avec l'œil du correcteur.", "Reread your writing one criterion at a time. The value isn't the final number — it's rereading through an examiner's eyes.")}
          </p>
        </div>

        {/* A1/A2 là thang phỏng theo, và thang giáo viên tự sửa cũng vậy. Nói ra,
            đừng để người học tưởng con số này là điểm chính thức của kỳ thi. */}
        {!rubric.official && (
          <p className="m-0 mb-4 flex items-start gap-2 rounded-md bg-warn-soft px-4 py-3 text-xs leading-relaxed text-warn">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              {rubric.adapted
                ? tr(`Thang ${rubric.level} ở đây là bản phỏng theo, quy về ${rubric.total} điểm. Đề thi thật chia phần viết thành hai bài tập với thang riêng.`, `La grille ${rubric.level} est une adaptation sur ${rubric.total} points. L'examen réel divise l'écrit en deux exercices avec leurs propres grilles.`, `The ${rubric.level} grid here is adapted to ${rubric.total} points. The real exam splits writing into two tasks with their own grids.`)
                : tr("Thang này do giáo viên tuỳ chỉnh, không phải thang DELF chính thức.", "Grille personnalisée par l'enseignant, pas la grille officielle du DELF.", "Grid customised by the teacher, not the official DELF grid.")}
            </span>
          </p>
        )}

        {/* ══ KHỐI GỢI Ý AI ══
            Đặt TRƯỚC danh sách tiêu chí vì đây là chỗ người ta quyết định có
            dùng nó hay không; nhét xuống cuối thì họ chấm xong mới thấy. */}
        {(!xemThu || goiYThu) && (
          <div className="mb-6 rounded-md bg-surface p-4 ring-1 ring-line">
            {goiY === undefined ? (
              /* KHÔNG ĐỌC ĐƯỢC — khác hẳn "chưa xin bao giờ". Hiện nút ở đây
                 là mời người ta xin lại một gợi ý có thể đã tồn tại, và tiêu
                 một lượt trong hạn mức cho việc đó. */
              <p className="m-0 text-xs leading-relaxed text-soft">
                {tr("Chưa hỏi được máy chủ xem bài này đã có gợi ý chưa. Tải lại trang rồi thử lại — đừng xin mới vội, có thể bạn đã có một bản rồi.", "Impossible de vérifier si une proposition existe déjà. Rechargez la page avant d'en demander une nouvelle.", "Couldn't check whether a suggestion already exists. Reload the page before asking for a new one.")}
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="m-0 flex items-center gap-1.5 text-sm font-bold text-ink">
                      {tr("Gợi ý chấm từ AI", "Proposition de note de l'IA", "AI grading suggestion")}
                    </h3>
                    <p className="m-0 mt-1 text-xs leading-relaxed text-soft">
                      {goiY
                        ? tr(`Chấm được ${goiY.so_cham_duoc}/${goiY.so_tieu_chi} tiêu chí · đề xuất ${goiY.tong}/${goiY.tong_toi_da}. Điểm cuối vẫn do bạn chốt.`, `${goiY.so_cham_duoc}/${goiY.so_tieu_chi} critères notés · proposition ${goiY.tong}/${goiY.tong_toi_da}. C'est vous qui décidez de la note finale.`, `${goiY.so_cham_duoc}/${goiY.so_tieu_chi} criteria scored · suggests ${goiY.tong}/${goiY.tong_toi_da}. The final score is yours.`)
                        : tr("Một lượt đọc bài của bạn theo đúng thang bên dưới. Đây là đề xuất để đối chiếu, không phải điểm chính thức.", "Une lecture de votre copie selon la grille ci-dessous. C'est une proposition à comparer, pas une note officielle.", "A read of your writing against the grid below. It's a suggestion to compare, not an official score.")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={xinGoiY}
                    disabled={dangXin}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-0 bg-primary px-4 py-2 text-left font-sans text-xs font-bold text-white disabled:opacity-60"
                  >
                    {dangXin
                      ? <><Loader2 size={13} className="animate-spin" aria-hidden="true" /> {tr("Đang chấm…", "Correction…", "Grading…")}</>
                      : <>{goiY ? tr("Xin lại", "Redemander", "Ask again") : tr("Xin gợi ý", "Demander une proposition", "Ask for a suggestion")}</>}
                  </button>
                </div>

                {/* Tiêu chí AI KHÔNG chấm được thì nói ra. Im lặng ở đây thì
                    người học tưởng mọi mục đều đã được xem, và bỏ qua đúng
                    những mục không ai xem hộ. */}
                {goiY && goiY.so_cham_duoc < goiY.so_tieu_chi && (
                  <p className="m-0 mt-3 flex items-start gap-2 rounded-sm bg-warn-soft px-3 py-2 text-xs leading-relaxed text-warn">
                    <AlertTriangle size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>
                      {goiY.so_tieu_chi - goiY.so_cham_duoc} {tr("tiêu chí không có gợi ý — máy chấm trả về giá trị không khớp thang nên bị bỏ. Những mục đó bạn tự chấm như bình thường.", "critère(s) sans proposition (valeur hors grille). Notez-les vous-même.", "criteria without a suggestion (value outside the grid). Score them yourself.")}
                    </span>
                  </p>
                )}

                {goiY?.tong_quat && (
                  <p className="m-0 mt-3 whitespace-pre-wrap rounded-sm bg-surface2 px-3 py-2.5 text-xs leading-relaxed text-ink">
                    {goiY.tong_quat}
                  </p>
                )}

                {loiAI && (
                  <p className="m-0 mt-3 flex items-start gap-2 rounded-sm bg-danger-soft px-3 py-2 text-xs leading-relaxed text-danger">
                    <AlertTriangle size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{loiAI}</span>
                  </p>
                )}

                {conLai != null && !loiAI && (
                  <p className="m-0 mt-2 text-[11px] text-soft">{tr("Còn", "Il reste", "Remaining:")} {conLai} {tr("lượt AI chấm bài Viết.", "correction(s) IA de l'écrit.", "AI writing review(s).")}</p>
                )}
              </>
            )}
          </div>
        )}

        {THU_TU_NHOM.map((cat) => {
          const list = rubric.criteria.filter((c) => c.category === cat);
          if (!list.length) return null;
          const sum = list.reduce((n, c) => n + c.max_score, 0);
          return (
            <div key={cat} className="mb-6">
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h3 className="m-0 text-[11px] font-bold uppercase tracking-widest text-soft">
                  {TEN_NHOM[cat]}
                </h3>
                <span className="text-[11px] font-bold tabular-nums text-soft">{sum} {tr("điểm", "points", "points")}</span>
              </div>
              <ul className="m-0 flex list-none flex-col gap-3 p-0">
                {list.map((c) => (
                  <ThanhTieuChi key={c.id} c={c} gia={diem[c.id]}
                    nhacNho={nhacThieu} onChange={(v) => dat(c.id, v)}
                    goiY={goiY?.tieu_chi?.[c.id]} />
                ))}
              </ul>
            </div>
          );
        })}

        {/* ── Chân cột: tổng điểm ──
           `sticky bottom-0` dính vào ĐÁY vùng cuộn.

           ⚠️ Bẫy: `position: sticky` chết lặng nếu BẤT KỲ tổ tiên nào có
           `overflow: hidden`. Vỏ app (AppLayout) khoá tràn ở tấm thẻ và chỉ cho
           `<main>` cuộn — nên phần tử này dính theo `<main>`, không theo cửa sổ.
           Nếu một ngày nó ngừng dính, hãy đi ngược cây DOM tìm `overflow-hidden`
           chứ đừng sửa `bottom`. */}
        <div className="sticky bottom-0 -mx-1 mt-2 px-1 pb-1">
          <div className="rounded-md bg-surface p-4 shadow-md ring-1 ring-line">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-widest text-soft">
                  {tr("Tổng điểm", "Total", "Total")}
                </span>
                <p className="m-0 mt-0.5 text-2xl font-extrabold tabular-nums leading-none text-ink">
                  {daCham === 0 ? "—" : tong}
                  <span className="ml-1 text-sm font-bold text-soft">/ {rubric.total}</span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                {daCham > 0 && (
                  <button
                    type="button"
                    onClick={() => { setDiem({}); setDaLuu(false); setLoi(""); }}
                    className="flex items-center gap-1.5 rounded-full border-0 bg-surface2 px-3 py-2
                               text-xs font-bold text-soft transition hover:text-ink"
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    {tr("Chấm lại", "Renoter", "Rescore")}
                  </button>
                )}
                <button
                  type="button"
                  disabled={dangLuu || daLuu || xemThu}
                  onClick={() => {
                    /* Nút bị KHOÁ là một ngõ cụt: người dùng bấm, không có gì
                       xảy ra, không ai nói vì sao. Ở đây điều đó tệ gấp đôi, vì
                       thanh trượt chưa chấm trông y như đã chấm 0 — người dùng
                       tin mình đã làm xong và nút thì im lặng.

                       Nay nút luôn bấm được. Thiếu thì nó tô viền những tiêu
                       chí còn trống và cuộn tới cái đầu tiên. */
                    if (!xong) {
                      setNhacThieu(true);
                      setLoi("");
                      document.getElementById(`tc-${conThieu[0].id}`)
                        ?.scrollIntoView({ behavior: "smooth", block: "center" });
                      return;
                    }
                    luu();
                  }}
                  className="flex items-center gap-1.5 rounded-full border-0 bg-primary px-4 py-2
                             text-xs font-bold text-on-primary transition
                             disabled:cursor-not-allowed disabled:bg-surface2 disabled:text-soft"
                >
                  <CheckCircle2 size={14} aria-hidden="true" />
                  {dangLuu ? tr("Đang lưu…", "Enregistrement…", "Saving…") : daLuu ? tr("Đã lưu", "Enregistré", "Saved") : tr("Lưu bản tự chấm", "Enregistrer mon auto-évaluation", "Save my self-assessment")}
                </button>
              </div>
            </div>

            {/* Thanh tiến độ đo SỐ TIÊU CHÍ ĐÃ CHẤM, không đo điểm. Người dùng cần
                biết còn bao nhiêu việc, không phải mình đang được bao nhiêu. */}
            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-surface2">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-300"
                style={{ width: `${(daCham / rubric.criteria.length) * 100}%` }}
              />
            </div>

            <p className="m-0 mt-2 text-[11px] font-semibold text-soft">
              {xemThu
                ? tr("Chế độ xem thử — dữ liệu mẫu, không lưu được.", "Mode aperçu : données d'exemple, non enregistrables.", "Preview mode — sample data, can't be saved.")
                : xong
                  ? tr("Đã chấm đủ tiêu chí.", "Tous les critères sont notés.", "All criteria scored.")
                  : tr(`Còn ${conThieu.length} tiêu chí chưa chấm: ${
                      conThieu.slice(0, 3).map((c) => c.name).join(", ")}${
                      conThieu.length > 3 ? "…" : ""}`, `${conThieu.length} critère(s) non noté(s) : ${conThieu.slice(0, 3).map((c) => c.name).join(", ")}${conThieu.length > 3 ? "…" : ""}`, `${conThieu.length} criteria not scored: ${conThieu.slice(0, 3).map((c) => c.name).join(", ")}${conThieu.length > 3 ? "…" : ""}`)}
            </p>

            {loi && <p className="m-0 mt-2 text-xs font-bold text-danger">{loi}</p>}
          </div>
        </div>
      </section>
    </div>
  );
}
