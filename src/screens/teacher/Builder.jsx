import React, { useState, useRef, useEffect, useMemo } from "react";
import { C, S, QTYPES, VF_OPTS, LEVEL_COLORS } from "../../shared/tokens.js";
import { dapAnTrung } from "../../shared/ghepCap.js";
import { SoanGhepCap, SoanPhieu, AnhPhuongAn, moiGhepCap, moiPhieu } from "./SoanDangMoi.jsx";
import { SKILLS, exSkills } from "../../shared/exercises.js";
import { uid, stripHtml, autoQ, tableauCells, fillAccepted } from "../../shared/questions.js";
import { useT, tr } from "../../shared/i18n.jsx";
import RichTextEditor from "../../editor/RichTextEditor.jsx";
import SoanBocTham from "./SoanBocTham.jsx";
import { Image as ImageIcon, X, Trash2, FileText, Target, Users, Check, Copy } from "lucide-react";

/* Tên kỹ năng hiển thị theo ngôn ngữ giao diện. Giá trị LƯU vẫn là chuỗi Pháp
   trong SKILLS (dữ liệu cũ + bộ chấm đọc chúng) — chỉ nhãn là dịch. */
const SKILL_KEY = {
  "Grammaire": "grammar", "Vocabulaire": "vocab", "Écoute": "listening", "Lecture": "reading",
  "Production écrite": "writing", "Production orale": "speaking", "Traduction": "translation", "Communication": "communication",
};

function Builder({ draft, setDraft, publish, cancel, accounts, classes = [] }) {
  /* useT() đã được import từ lâu nhưng chưa bao giờ được gọi, trong khi t()
     được dùng ở 11 chỗ — nên mở trình soạn bài tập là ném ReferenceError ngay
     lúc render. check:imports không bắt được: nó kiểm định danh có được import
     hay không, mà useT thì có; thiếu là lời gọi. */
  const t = useT();
  const dSkills = draft.skills && draft.skills.length ? draft.skills : draft.skill ? [draft.skill] : [];
  const toggleSkill = (sk) => {
    const next = dSkills.includes(sk) ? dSkills.filter((x) => x !== sk) : [...dSkills, sk];
    setDraft({ ...draft, skills: next, skill: next[0] || "",
      audioUrl: next.includes("Écoute") ? draft.audioUrl : "",
      readingText: next.includes("Lecture") ? draft.readingText : "" });
  };
  const [studentSearch, setStudentSearch] = useState("");
  const classMembers = new Set();
  (draft.assignedClasses || []).forEach((cid) => accounts.filter((a) => a.classId === cid).forEach((a) => classMembers.add(a.name)));
  const mergedTargets = new Set([...classMembers, ...(draft.assignedExtra || [])]);
  const className = (cid) => classes.find((c) => c.id === cid)?.name;
  const jsonFileRef = React.useRef(null);
  const [jsonModal, setJsonModal] = useState(false);
  const [jsonText, setJsonText] = useState("");
  const [jsonMsg, setJsonMsg] = useState("");
  const [toast, setToast] = useState(null); // {type:'ok'|'err', msg}
  const showToast = (type, msg) => { setToast({ type, msg }); setTimeout(() => setToast(null), 3500); };

  /* ---- Import JSON : auto-remplissage complet du formulaire ---- */
  const handleImportJSON = (raw) => {
    try {
      const data = JSON.parse(raw);
      const LEVELS = Object.keys(LEVEL_COLORS);

      // -- questions mapping (IDs régénérés OBLIGATOIREMENT) --
      const normVF = (r) => {
        if (typeof r === "number") return Math.min(2, Math.max(0, r));
        const t = String(r || "").toLowerCase();
        if (t.startsWith("v")) return 0;
        if (t.startsWith("f")) return 1;
        return 2; // ONSP / "on ne sait pas" / "?"
      };
      /* Lời giải thích khi sai. Gắn SAU switch cho mọi dạng câu, thay vì nhắc
         lại trong từng nhánh — thêm dạng câu mới mà quên một nhánh thì giải
         thích im lặng biến mất, đúng kiểu lỗi không ai phát hiện. */
      const withExplanation = (q, it) => q && {
        ...q,
        explanation: String(it.explication ?? it.explanation ?? it.justification_pedagogique ?? "").trim(),
      };

      const qs = (Array.isArray(data.questions) ? data.questions : []).map((it) => {
        try {
        const prompt = String(it.question ?? it.prompt ?? it.enonce ?? "").trim();
        if (!prompt) return null;
        const type = String(it.type || "").toUpperCase();
        return withExplanation((() => {
        switch (type) {
          case "QCM": case "MCQ": {
            const rawOpts = it.options || it.choix || [];
            let options, answer;
            if (rawOpts.length && typeof rawOpts[0] === "object" && rawOpts[0] !== null) {
              // Gemini format : [{id, texte, isCorrect}]
              options = rawOpts.map((o) => String(o.texte ?? o.text ?? o.label ?? ""));
              const ci = rawOpts.findIndex((o) => o.isCorrect === true || o.correct === true);
              answer = ci >= 0 ? ci : 0;
            } else {
              options = rawOpts.map((o) => String(o));
              answer = it.reponse ?? it.answer ?? it.reponse_correcte ?? 0;
              if (typeof answer === "string") answer = Math.max(0, options.indexOf(answer));
            }
            if (options.length < 2) return null;
            const imgs = it.images || it.optionImages;
            return { id: uid(), type: "qcm", prompt, options, answer: Math.min(answer, options.length - 1),
              ...(Array.isArray(imgs) ? { optionImages: options.map((_, k) => String(imgs[k] ?? "")) } : {}) };
          }
          case "TEXTE_A_TROUS": case "FILL": {
            let fa = it.reponse ?? it.reponse_attendue ?? it.answer ?? it.accepted ?? "";
            if (!fa && it.reponses_attendues && typeof it.reponses_attendues === "object")
              fa = Object.values(it.reponses_attendues).join("|");
            return { id: uid(), type: "fill", prompt, accepted: String(fa) };
          }
          case "CONJUGAISON": case "CONJ":
            return { id: uid(), type: "conj", prompt, accepted: String(it.reponse ?? it.reponse_attendue ?? it.answer ?? it.accepted ?? "") };
          case "VRAI_FAUX_ONSP": case "VF": case "VRAI_FAUX":
            return { id: uid(), type: "vf", prompt, answer: normVF(it.reponse ?? it.reponse_correcte ?? it.answer),
              justification: String(it.justification ?? it.justification_attendue ?? "") };
          case "TABLEAU_COMPARAISON": case "TABLEAU": {
            const colonnes = (it.colonnes || []).map((c) => ({ id: uid(), titre: String(c.titre ?? c.title ?? c) }));
            const criteres = (it.criteres || []).map((c) => ({ id: uid(), texte: String(c.texte ?? c.text ?? c) }));
            if (!colonnes.length || !criteres.length) return null;
            // remap réponses_attendues (clés "crit_x_col_y" d'origine) -> nouvelles clés
            const srcCols = (it.colonnes || []).map((c) => c.id);
            const srcCrits = (it.criteres || []).map((c) => c.id);
            const rep = it.reponses_attendues || it.answers || {};
            const answers = {};
            criteres.forEach((cr, ci) => colonnes.forEach((co, oi) => {
              const srcKey = `${srcCrits[ci]}_${srcCols[oi]}`;
              const v = String(rep[srcKey] || "").toUpperCase();
              if (v === "OUI" || v === "NON") answers[`${cr.id}_${co.id}`] = v;
            }));
            return { id: uid(), type: "tableau", prompt, colonnes, criteres, answers };
          }
          case "ORDONNANCEMENT": case "ORDRE": {
            const elements = (it.elements_corrects || it.elements || []).map((e) => ({ id: uid(), texte: String(e.texte ?? e.text ?? e) }));
            if (elements.length < 2) return null;
            return { id: uid(), type: "ordre", prompt, elements };
          }
          case "APPARIEMENT": case "APPARIER": case "MATCHING": {
            /* { items: ["Dialogue 1",…], choix: ["Situation A",…], reponses: [indexChoix pour chaque item] } */
            const items = (it.items || it.documents || []).map((x) => ({ id: uid(), texte: String(x.texte ?? x.text ?? x) }));
            const choix = (it.choix || it.situations || []).map((x) => ({ id: uid(), texte: String(x.texte ?? x.text ?? x) }));
            if (!items.length || choix.length < 2) return null;
            const rep = it.reponses || it.answers || [];
            const answers = {};
            items.forEach((x, k) => {
              let r = rep[k];
              if (typeof r === "string" && /^[A-Za-z]$/.test(r)) r = r.toUpperCase().charCodeAt(0) - 65;
              if (Number.isInteger(r) && choix[r]) answers[x.id] = choix[r].id;
            });
            return { id: uid(), type: "apparier", prompt, items, choix, answers };
          }
          case "FORMULAIRE": case "FORM": {
            const champs = (it.champs || it.fields || []).map((x) => ({ id: uid(), nhan: String(x.nhan ?? x.label ?? x) }));
            return champs.length ? { id: uid(), type: "formulaire", prompt, champs } : null;
          }
          case "REPONSE_LIBRE": case "OPEN":
            return { id: uid(), type: "open", prompt, model: String(it.corrige_type ?? it.reponse_suggeree ?? it.model ?? "") };
          default: {
            // Suy luận type khi AI ghi sai/thiếu "type"
            if (Array.isArray(it.elements_corrects) || Array.isArray(it.elements)) {
              const elements = (it.elements_corrects || it.elements).map((e) => ({ id: uid(), texte: String(e.texte ?? e.text ?? e) }));
              return elements.length >= 2 ? { id: uid(), type: "ordre", prompt, elements } : null;
            }
            if (Array.isArray(it.criteres) && Array.isArray(it.colonnes)) return null; // tableau thiếu type — bỏ qua an toàn
            if (Array.isArray(it.options) && it.options.length >= 2) {
              const rawOpts = it.options;
              let options, answer;
              if (typeof rawOpts[0] === "object" && rawOpts[0] !== null) {
                options = rawOpts.map((o) => String(o.texte ?? o.text ?? o.label ?? ""));
                const ci = rawOpts.findIndex((o) => o.isCorrect === true || o.correct === true);
                answer = ci >= 0 ? ci : 0;
              } else { options = rawOpts.map(String); answer = 0; }
              return { id: uid(), type: "qcm", prompt, options, answer };
            }
            if (it.corrige_type != null || it.model != null) return { id: uid(), type: "open", prompt, model: String(it.corrige_type ?? it.model ?? "") };
            if (it.reponse_attendue != null || it.reponses_attendues != null || it.reponse != null) {
              let fa = it.reponse ?? it.reponse_attendue ?? "";
              if (!fa && it.reponses_attendues && typeof it.reponses_attendues === "object") fa = Object.values(it.reponses_attendues).join("|");
              return { id: uid(), type: "fill", prompt, accepted: String(fa) };
            }
            return null;
          }
        }
        })(), it);
        } catch (qe) { return null; } // 1 câu lỗi không làm hỏng cả import
      }).filter(Boolean);

      if (!qs.length) throw new Error(tr("Không có câu hỏi hợp lệ", "Aucune question valide", "No valid questions"));

      // -- infos générales --
      const rawSkills = data.competences ?? data.skills ?? [];
      const skills = (Array.isArray(rawSkills) ? rawSkills : [rawSkills]).filter((k) => SKILLS.includes(k));
      const lv = data.niveau ?? data.level;
      const consigne = data.consigne_generale ?? data.consigne ?? "";

      setDraft({
        ...draft,
        title: String(data.titre ?? data.title ?? draft.title),
        level: LEVELS.includes(lv) ? lv : draft.level,
        ...(skills.length ? { skills, skill: skills[0] } : {}),
        consigne: consigne ? (/</.test(consigne) ? consigne : `<p>${consigne}</p>`) : draft.consigne,
        readingText: String(data.texte_support ?? data.readingText ?? draft.readingText ?? ""),
        audioUrl: String(data.audio_url ?? data.audioUrl ?? draft.audioUrl ?? ""),
        questions: qs,
      });
      setJsonModal(false);
      showToast("ok", tr(`✅ Import thành công ${qs.length} question${qs.length > 1 ? "s" : ""} !`, `✅ ${qs.length} question${qs.length > 1 ? "s" : ""} importée(s) !`, `✅ Imported ${qs.length} question${qs.length > 1 ? "s" : ""}!`));
    } catch (e) {
      setJsonMsg(tr("❌ Lỗi định dạng JSON ! Vui lòng kiểm tra lại cấu trúc (thiếu ngoặc, dư dấu phẩy, thiếu trường questions…).", "❌ JSON invalide ! Vérifiez la structure (accolades, virgules, champ questions…).", "❌ Invalid JSON! Check the structure (brackets, commas, questions field…)."));
    }
  };

  const onJsonFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { setJsonText(String(reader.result || "")); setJsonMsg("📂 Fichier chargé — cliquez sur « Importer »."); };
    reader.onerror = () => setJsonMsg("❌ Impossible de lire le fichier.");
    reader.readAsText(file);
    if (jsonFileRef.current) jsonFileRef.current.value = "";
  };
  const [imgMsg, setImgMsg] = useState("");

  // Đọc file ảnh → base64 (giới hạn 1,5 MB để không vượt hạn mức lưu trữ)
  const handleImageFile = (file) => {
    setImgMsg("");
    if (!file.type.startsWith("image/")) { setImgMsg("⚠ Fichier non valide — choisissez une image."); return; }
    if (file.size > 800 * 1024) { setImgMsg("⚠ Image trop lourde (>800 Ko). Compressez-la (tinypng.com) ou collez une URL publique (Supabase Storage)."); return; }
    const reader = new FileReader();
    reader.onload = () => setDraft((d) => ({ ...d, imageUrl: reader.result }));
    reader.readAsDataURL(file);
  };


  const addQ = (type) => {
    const base = { id: uid(), type, prompt: "" };
    const q = type === "qcm" ? { ...base, options: ["", "", "", ""], answer: 0 }
      : type === "open" ? { ...base, model: "" }
      : { ...base, accepted: "" }; // fill & conj
    setDraft({ ...draft, questions: [...draft.questions, q] });
  };
  const setQ = (id, patch) => setDraft({ ...draft, questions: draft.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)) });
  const delQ = (id) => setDraft({ ...draft, questions: draft.questions.filter((q) => q.id !== id) });
  // ⧉ Nhân bản 1 câu hỏi : DEEP CLONE + id mới, options được copy giá trị mới hoàn toàn
  const duplicateQuestion = (id) => {
    const idx = draft.questions.findIndex((q) => q.id === id);
    if (idx < 0) return;
    const src = draft.questions[idx];
    const clone = typeof structuredClone === "function" ? structuredClone(src) : JSON.parse(JSON.stringify(src));
    clone.id = uid();
    if (Array.isArray(clone.options)) clone.options = clone.options.map((o) => String(o)); // mảng options mới, độc lập
    const qs = [...draft.questions];
    qs.splice(idx + 1, 0, clone);
    setDraft({ ...draft, questions: qs });
  };

  /* Điều kiện xuất bản, kèm lý do.

     Trước đây nút chỉ bị làm mờ và vô hiệu hoá, không nói thiếu gì — người
     dùng bấm mãi mà không có phản hồi nào. Giữ nguyên các điều kiện, nhưng
     liệt kê ra thành câu đọc được. */
  const missing = [];
  if (!draft.title.trim()) missing.push(t("builder.need_title"));
  if (draft.questions.length === 0) missing.push(t("builder.need_question"));
  if (dSkills.length === 0) missing.push(t("builder.need_skill"));
  if (draft.targeted && mergedTargets.size === 0) missing.push(t("builder.need_target"));
  /* Tick « bài trả phí » mà bỏ trống ô giá là cấu hình nửa vời, và trước đây
     nó âm thầm biến bài thành MIỄN PHÍ (xem shared/premium.js). Nay bài vẫn
     khoá, nhưng học sinh không mua được — nên chặn ngay từ lúc soạn, đừng để
     tạo ra được trạng thái đó. */
  if (draft.isPremium && !(Number(draft.price) > 0)) missing.push(t("builder.need_price"));
  draft.questions.forEach((q, i) => {
    const n = i + 1;
    if (!q.prompt.trim()) missing.push(t("builder.need_prompt", { n }));
    if (q.type === "qcm" && !(q.options.length >= 2 && q.options.every((o) => o.trim())))
      missing.push(t("builder.need_options", { n }));
    if ((q.type === "fill" || q.type === "conj") && !String(fillAccepted(q)).trim())
      missing.push(t("builder.need_answer", { n }));
    if (q.type === "apparier" && ((q.choix || []).filter((c) => c.texte.trim()).length < 2
      || !(q.items || []).length || (q.items || []).some((it) => !q.answers?.[it.id])))
      missing.push(tr(`Câu ${n} : ghép cặp cần ≥ 2 phương án và đáp án cho mọi mục`, `Question ${n} : l'appariement exige ≥ 2 choix et une réponse par élément`, `Question ${n}: matching needs ≥ 2 options and an answer for every item`));
    if (q.type === "apparier" && dapAnTrung(q))
      missing.push(tr(`Câu ${n} : hai mục đang chung một đáp án, mỗi phương án chỉ dùng được một lần`, `Question ${n} : deux éléments ont la même réponse, chaque choix ne sert qu'une fois`, `Question ${n}: two items share the same answer, each option can be used only once`));
    if (q.type === "formulaire" && !(q.champs || []).some((c) => c.nhan.trim()))
      missing.push(tr(`Câu ${n} : phiếu cần ít nhất một ô`, `Question ${n} : le formulaire doit avoir au moins un champ`, `Question ${n}: the form needs at least one field`));
  });
  const ready = missing.length === 0;

  const tenDang = (type) => ({ qcm: t("bd.t_qcm"), fill: t("bd.t_fill"), conj: t("bd.t_conj"), open: t("bd.t_open"), vf: t("bd.t_vf"),
    tableau: t("bd.t_tableau"), ordre: t("bd.t_ordre"), apparier: tr("Nối cặp", "Appariement", "Matching"), formulaire: tr("Điền phiếu", "Formulaire", "Form") }[type] ?? QTYPES[type]);
  const hint = {
    fill: t("bd.fill_hint"),
    conj: t("bd.conj_hint"),
  };

  return (
    <div lang="fr">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <h2 style={{ ...S.display, marginTop: 0, marginBottom: 0 }}>{draft.title ? t("bd.edit_title") : t("bd.new_title")}</h2>
        <button style={{ ...S.btn(false), display: "inline-flex", alignItems: "center", gap: 8 }}
          onClick={() => { setJsonModal(true); setJsonText(""); setJsonMsg(""); }}>
          🪄 Import JSON
        </button>
      </div>
      <section className="mcf-card" style={{ ...S.card, marginBottom: 16 }}>
        <div className="mb-4 flex items-start gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-white">1</span>
          <div className="min-w-0">
            <h3 className="m-0 text-base font-extrabold text-ink">{tr("Thông tin chung", "Informations générales", "General")}</h3>
            <p className="m-0 mt-0.5 text-xs text-soft">{tr("Loại bài, tiêu đề, trình độ và kỹ năng.", "Type, titre, niveau et compétences.", "Type, title, level and skills.")}</p>
          </div>
        </div>
        <div style={S.label}>{t("bd.type_label")}</div>
          <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap" }}>
            {[["assignment", t("bd.type_homework"), FileText], ["practice", t("bd.type_practice"), Target]].map(([v, l, Icon]) => {
              const on = (draft.usageType || "assignment") === v;
              return (
                <label key={v} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 14, cursor: "pointer",
                  padding: "9px 18px", borderRadius: 999, fontWeight: 700,
                  border: `1.5px solid ${on ? C.primary : C.line}`,
                  background: on ? C.primarySoft : "var(--mcf-surface)", color: on ? C.primary : C.ink }}>
                  <input type="radio" checked={on} style={{ display: "none" }}
                    onChange={() => setDraft({ ...draft, usageType: v, ...(v === "practice" ? { deadline: "", targeted: false } : {}) })} />
                  <Icon size={16} /> {l}
                </label>
              );
            })}
          </div>
          {(draft.usageType || "assignment") === "practice" && (
            <div style={{ fontSize: 12.5, color: C.soft, marginTop: 6 }}>{t("bd.practice_note")}</div>
          )}

        <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <div style={S.label}>{t("bd.title_label")}</div>
            <input style={{ ...S.input, marginTop: 6 }} value={draft.title} placeholder="ex. Passé composé : les transports"
              onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          </div>
          <div>
            <div style={S.label}>{t("bd.level_label")}</div>
            <select style={{ ...S.input, marginTop: 6 }} value={draft.level} onChange={(e) => setDraft({ ...draft, level: e.target.value })}>
              {Object.keys(LEVEL_COLORS).map((l) => <option key={l}>{l}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-4">
          <div style={S.label}>{t("bd.skills_label")}</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
              {SKILLS.map((sk) => {
                const on = dSkills.includes(sk);
                return (
                  <label key={sk} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, cursor: "pointer",
                    padding: "8px 16px", borderRadius: 999, fontWeight: 700,
                    border: `1.5px solid ${on ? C.primary : C.line}`,
                    background: on ? C.primarySoft : "var(--mcf-surface)", color: on ? C.primary : C.ink }}>
                    <input type="checkbox" checked={on} style={{ display: "none" }} onChange={() => toggleSkill(sk)} />
                    {on && <Check size={14} />}{t(`bd.sk_${SKILL_KEY[sk] ?? "other"}`)}
                  </label>
                );
              })}
            </div>
        </div>
      </section>
      <section className="mcf-card" style={{ ...S.card, marginBottom: 16 }}>
        <div className="mb-4 flex items-start gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-white">2</span>
          <div className="min-w-0">
            <h3 className="m-0 text-base font-extrabold text-ink">{tr("Đề bài và tài liệu", "Consigne et documents", "Instructions and materials")}</h3>
            <p className="m-0 mt-0.5 text-xs text-soft">{tr("Hướng dẫn cho học sinh, rồi tài liệu đi kèm theo kỹ năng đã chọn.", "Consigne, puis documents selon les compétences choisies.", "Instructions, then materials for the chosen skills.")}</p>
          </div>
        </div>
        <div style={S.label}>{t("bd.instruction_label")}</div>
        <div style={{ marginTop: 6 }}>
          <RichTextEditor minHeight={110} value={draft.consigne || ""}
            onChange={(html) => setDraft({ ...draft, consigne: stripHtml(html) ? html : "" })} />
        </div>
        {dSkills.includes("Écoute") && (
        <div style={{ marginTop: 12 }}>
          <div style={S.label}>{t("bd.audio_label")}</div>
          <input style={{ ...S.input, marginTop: 6 }} value={draft.audioUrl} placeholder="https://…/audio.mp3"
            onChange={(e) => setDraft({ ...draft, audioUrl: e.target.value })} />
          <div style={{ fontSize: 12, color: C.soft, marginTop: 5 }}>{t("bd.audio_hint")}</div>
        </div>
        )}

        {dSkills.includes("Lecture") && (
        <div style={{ marginTop: 12 }}>
          <div style={S.label}>{t("bd.reading_label")}</div>
          <textarea style={{ ...S.input, marginTop: 6, minHeight: 110, resize: "vertical" }} value={draft.readingText || ""}
            placeholder={t("bd.reading_ph")}
            onChange={(e) => setDraft({ ...draft, readingText: e.target.value })} />
        </div>
        )}

        {/* Bốc thăm đề nói (19/10): chỉ bài Production orale. */}
        {dSkills.includes("Production orale") && (
          <SoanBocTham bocTham={draft.bocTham} level={draft.level}
            onChange={(bt) => setDraft({ ...draft, bocTham: bt })} />
        )}

        {/* 🖼 Image d'illustration (optionnel) — URL hoặc kéo thả file */}
        <div style={{ marginTop: 14 }}>
          <div style={{ ...S.label, display: "flex", alignItems: "center", gap: 6 }}><ImageIcon size={14} /> {t("bd.image_label")}</div>
          <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap", alignItems: "stretch" }}>
            <input style={{ ...S.input, flex: "1 1 260px" }} value={draft.imageUrl || ""}
              placeholder="https://…/image.jpg"
              onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })} />
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleImageFile(f);
              }}
              style={{ flex: "1 1 240px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                gap: 6, padding: "14px 16px", borderRadius: 20, cursor: "pointer",
                border: `2px dashed ${C.line}`, background: "var(--mcf-surface2)", color: C.soft, fontSize: 12.5, textAlign: "center" }}>
              <ImageIcon size={22} color={C.soft} />
              Collez l'URL de l'image ou téléversez un fichier
              <input type="file" accept="image/*" style={{ display: "none" }}
                onChange={(e) => e.target.files?.[0] && handleImageFile(e.target.files[0])} />
            </label>
          </div>
          {imgMsg && <div style={{ fontSize: 12.5, color: C.danger, marginTop: 6 }}>{imgMsg}</div>}
          {draft.imageUrl && (
            <div style={{ position: "relative", display: "inline-block", marginTop: 12 }}>
              <img src={draft.imageUrl} alt="aperçu"
                onError={(e) => { e.currentTarget.style.opacity = 0.3; }}
                style={{ maxHeight: 160, maxWidth: "100%", borderRadius: 16, boxShadow: "0 4px 14px rgba(17,24,39,.12)", objectFit: "contain", display: "block" }} />
              <button title={t("bd.remove_image")} onClick={() => setDraft({ ...draft, imageUrl: "" })}
                style={{ position: "absolute", top: -10, right: -10, width: 28, height: 28, borderRadius: "50%",
                  border: "none", background: C.danger, color: "#fff", cursor: "pointer", display: "grid",
                  placeItems: "center", boxShadow: "0 4px 10px rgba(222,75,75,.4)" }}>
                <X size={15} />
              </button>
            </div>
          )}
        </div>

        {(draft.usageType || "assignment") === "practice" && (
          <div style={{ marginTop: 12, display: "grid", gap: 12, background: "var(--mcf-surface2)", border: `1px solid ${C.line}`, borderRadius: 16, padding: "14px 16px" }}>
            <div>
              <div style={S.label}>{t("bd.vocab_label")}</div>
              <textarea style={{ ...S.input, marginTop: 6, minHeight: 80, resize: "vertical" }}
                value={draft.vocabulaire || ""} placeholder={"la forêt = khu rừng\nprotéger = bảo vệ\u2026"}
                onChange={(e) => setDraft({ ...draft, vocabulaire: e.target.value })} />
            </div>
            <div>
              <div style={S.label}>{t("bd.tips_label")}</div>
              <textarea data-khong-bang-dau style={{ ...S.input, marginTop: 6, minHeight: 80, resize: "vertical" }}
                value={draft.explications || ""} placeholder={"Rappel : « grâce à » = cause positive ; « à cause de » = cause négative\u2026"}
                onChange={(e) => setDraft({ ...draft, explications: e.target.value })} />
            </div>
          </div>
        )}
      </section>
      <section className="mcf-card" style={{ ...S.card, marginBottom: 16 }}>
        <div className="mb-4 flex items-start gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-white">3</span>
          <div className="min-w-0">
            <h3 className="m-0 text-base font-extrabold text-ink">{tr("Cài đặt", "Paramètres", "Settings")}</h3>
            <p className="m-0 mt-0.5 text-xs text-soft">{tr("Hạn nộp, thời gian làm bài, bài trả phí và người nhận.", "Échéance, durée, accès payant et destinataires.", "Deadline, time limit, paid access and recipients.")}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-start gap-4">
          {(draft.usageType || "assignment") !== "practice" && (
          <div>
            <div style={S.label}>{t("bd.deadline_label")}</div>
            <input type="datetime-local" style={{ ...S.input, marginTop: 6 }} value={draft.deadline}
              onChange={(e) => setDraft({ ...draft, deadline: e.target.value })} />
          </div>
          )}
          <div>
            <div style={S.label}>{t("bd.time_limit_label")}</div>
            <input type="number" min="1" style={{ ...S.input, marginTop: 6, width: 110 }} value={draft.timeLimit || ""}
              placeholder="∞" onChange={(e) => setDraft({ ...draft, timeLimit: e.target.value })} />
          </div>

          {/* Bài trả phí. Giá chỉ hiện khi đã bật, để không ai vô tình đặt giá
              cho một bài đang miễn phí. */}
          <div>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
              <input type="checkbox" checked={!!draft.isPremium}
                onChange={(e) => setDraft({ ...draft, isPremium: e.target.checked, price: e.target.checked ? draft.price : "" })} />
              {t("pay.premium")}
            </label>
            {draft.isPremium && (
              <input type="number" min="0" step="1000" style={{ ...S.input, marginTop: 6, width: 150 }}
                value={draft.price || ""} placeholder={t("pay.price")}
                onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
            )}
            {draft.isPremium && (
              /* Để trống = bài này KHÔNG đổi bằng XP được, chỉ mua. */
              <input type="number" min="1" step="10" style={{ ...S.input, marginTop: 6, width: 150 }}
                value={draft.xpCost || ""} placeholder={t("xp.cost_ph")}
                onChange={(e) => setDraft({ ...draft, xpCost: e.target.value === "" ? undefined : Math.max(1, Math.round(Number(e.target.value))) })} />
            )}
          </div>
        </div>
        {accounts.length > 0 && (draft.usageType || "assignment") !== "practice" && (
        <div style={{ marginTop: 14 }}>
          <div style={S.label}>{t("bd.assignees_label")}</div>

          {/* Cấp 1 : tất cả */}
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14.5, fontWeight: 700, cursor: "pointer", marginTop: 10 }}>
            <input type="checkbox" checked={!draft.targeted}
              onChange={(e) => setDraft({ ...draft, targeted: !e.target.checked })} />
            <Users size={16} /> {t("bd.assignees_all")}
          </label>

          {draft.targeted && (
            <div style={{ marginTop: 12, background: "var(--mcf-surface2)", border: `1px solid ${C.line}`, borderRadius: 16, padding: "14px 16px", display: "grid", gap: 14 }}>
              {/* Cấp « theo lớp » đã gỡ 07/10: không còn tạo lớp. */}
              {/* Cấp 3 : chọn đích danh */}
              <div>
                <div style={{ ...S.label, fontSize: 10.5 }}>{t("bd.by_student")}</div>
                <input style={{ ...S.input, marginTop: 8, maxWidth: 320 }} value={studentSearch}
                  placeholder="🔍 Rechercher un élève…" onChange={(e) => setStudentSearch(e.target.value)} />
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10, maxHeight: 180, overflowY: "auto" }} className="mcf-scroll">
                  {accounts
                    .filter((a) => a.name.toLowerCase().includes(studentSearch.trim().toLowerCase()))
                    .map((a) => {
                      const viaClass = classMembers.has(a.name);
                      const on = viaClass || (draft.assignedExtra || []).includes(a.name);
                      return (
                        <label key={a.name} title={viaClass ? t("bd.via_class") : ""}
                          style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, cursor: viaClass ? "default" : "pointer",
                            padding: "7px 14px", borderRadius: 999, fontWeight: 600, opacity: viaClass ? 0.65 : 1,
                            border: `1.5px solid ${on ? C.primary : C.line}`,
                            background: on ? C.primarySoft : "var(--mcf-surface)", color: on ? C.primary : C.ink }}>
                          <input type="checkbox" checked={on} disabled={viaClass} style={{ display: "none" }}
                            onChange={() => setDraft({ ...draft, assignedExtra: on ? (draft.assignedExtra || []).filter((n) => n !== a.name) : [...(draft.assignedExtra || []), a.name] })} />
                          {on ? "✓ " : ""}{a.name}{a.classId && className(a.classId) ? ` (${className(a.classId)})` : ""}
                        </label>
                      );
                    })}
                </div>
              </div>

              <div style={{ fontSize: 13, fontWeight: 700, color: mergedTargets.size ? C.ok : C.warn }}>
                {mergedTargets.size
                  ? `✓ ${mergedTargets.size} élève${mergedTargets.size > 1 ? "s" : ""} sélectionné${mergedTargets.size > 1 ? "s" : ""}`
                  : tr("⚠ Chưa chọn học sinh nào.", "⚠ Aucun élève sélectionné — cochez une classe ou un élève.", "⚠ No students selected.")}
              </div>
            </div>
          )}
        </div>
        )}
      </section>
      <div className="mb-3 mt-6 flex items-center gap-3">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-white">4</span>
        <h3 className="m-0 text-base font-extrabold text-ink">{tr("Câu hỏi", "Questions", "Questions")} ({draft.questions.length})</h3>
      </div>
      {!draft.questions.length && (
        <p className="m-0 mb-4 rounded-2xl bg-surface2 p-4 text-sm text-soft">{dSkills.some((k) => k === "Production écrite" || k === "Production orale")
          ? tr("Bài Viết / Nói không bắt buộc có câu hỏi: đề bài nằm ở phần 2. Có thể thêm một câu « Tự luận » để học sinh nộp bài.", "Pour la PE / PO, la consigne suffit ; ajoutez une « Réponse libre » si besoin.", "Writing/speaking tasks don't need questions; add an Open answer if needed.")
          : tr("Chưa có câu hỏi. Chọn dạng câu ở khung bên dưới.", "Aucune question. Choisissez un type ci-dessous.", "No questions yet. Pick a type below.")}</p>
      )}
      {draft.questions.map((q, i) => (
        <div key={q.id} className="mcf-card" style={{ ...S.card, marginBottom: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={S.label}>{tr("Câu", "Question", "Question")} {i + 1} · {tenDang(q.type)}{autoQ(q) ? tr(" · chấm tự động", " · corrigé automatique", " · auto-graded") : ""}</span>
            <div style={{ display: "flex", gap: 14 }}>
              <button style={{ background: "none", border: "none", color: C.primary, cursor: "pointer", fontWeight: 700, fontFamily: "inherit" }} onClick={() => duplicateQuestion(q.id)}><Copy size={13} style={{ verticalAlign: -2 }} /> {t("bd.duplicate")}</button>
              <button style={{ background: "none", border: "none", color: C.danger, cursor: "pointer", fontWeight: 700, fontFamily: "inherit" }} onClick={() => delQ(q.id)}>{t("bd.remove")}</button>
            </div>
          </div>
          <textarea style={{ ...S.input, minHeight: 54, resize: "vertical" }} value={q.prompt}
            placeholder={q.type === "fill" || q.type === "conj" ? hint[q.type] : q.type === "qcm" ? t("bd.q_prompt_ph") : t("bd.q_open_ph")}
            onChange={(e) => setQ(q.id, { prompt: e.target.value })} />
          {q.type === "qcm" && (
            <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
              {q.options.map((o, j) => (
                <React.Fragment key={j}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input type="radio" checked={q.answer === j} onChange={() => setQ(q.id, { answer: j })} title={t("bd.correct")} />
                  <span style={{ fontWeight: 700, width: 20 }}>{String.fromCharCode(65 + j)}.</span>
                  <input style={S.input} value={o} placeholder={`Option ${String.fromCharCode(65 + j)}`}
                    onChange={(e) => setQ(q.id, { options: q.options.map((x, k) => (k === j ? e.target.value : x)) })} />
                  <button type="button" title={q.options.length > 2 ? t("bd.del_option") : t("bd.min_options")}
                    disabled={q.options.length <= 2}
                    onClick={() => {
                      const options = q.options.filter((_, k) => k !== j);
                      const answer = q.answer === j ? 0 : q.answer > j ? q.answer - 1 : q.answer;
                      setQ(q.id, Array.isArray(q.optionImages)
                        ? { options, answer, optionImages: q.optionImages.filter((_, k) => k !== j) }
                        : { options, answer });
                    }}
                    style={{ border: "none", background: "transparent", cursor: q.options.length > 2 ? "pointer" : "not-allowed",
                      opacity: q.options.length > 2 ? 0.55 : 0.18, padding: 6, display: "grid", placeItems: "center" }}
                    onMouseEnter={(e) => { if (q.options.length > 2) e.currentTarget.style.opacity = 1; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = q.options.length > 2 ? 0.55 : 0.18; }}>
                    <Trash2 size={17} color={C.danger} />
                  </button>
                </div>
                <AnhPhuongAn q={q} j={j} setQ={setQ} />
                </React.Fragment>
              ))}
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <button type="button" disabled={q.options.length >= 6}
                  onClick={() => setQ(q.id, { options: [...q.options, ""] })}
                  style={{ ...S.btn(false), padding: "7px 16px", fontSize: 13, opacity: q.options.length >= 6 ? 0.4 : 1 }}>
                  + {tr("Thêm phương án", "Ajouter une option", "Add an option")}
                </button>
                <button type="button" onClick={() => setQ(q.id, { optionImages: Array.isArray(q.optionImages) ? undefined : q.options.map(() => "") })}
                  style={{ ...S.btn(false), padding: "7px 16px", fontSize: 13 }}>
                  {Array.isArray(q.optionImages) ? tr("Bỏ hình phương án", "Retirer les images", "Remove option images") : tr("Phương án có hình", "Choix avec images", "Options with images")}
                </button>
                <span style={{ fontSize: 12, color: C.soft }}>{t("bd.qcm_hint")}</span>
              </div>
            </div>
          )}
          {(q.type === "fill" || q.type === "conj") && (
            <div style={{ marginTop: 10 }}>
              <div style={S.label}>{t("bd.accepted_label")}</div>
              <input style={{ ...S.input, marginTop: 6 }} value={fillAccepted(q)} placeholder="ex. suis allé|suis allée"
                onChange={(e) => setQ(q.id, { accepted: e.target.value })} />
            </div>
          )}
          {/* Giải thích RIÊNG cho câu này, hiện ra khi học sinh trả lời sai.
              Không có ô này thì trường `explanation` mà bộ chấm đọc không có
              đường nào để nhập, và hộp giải thích không bao giờ hiện — đúng
              tình trạng của cả 415 câu trong thư viện hiện nay.

              Khác ô « Explications / Tips » ở đầu bài: ô kia nói về cả bài và
              hiện cho mọi người; ô này chỉ bật lên cho người vừa làm sai đúng
              câu đó. */}
          {autoQ(q) && (
            <div style={{ marginTop: 10 }}>
              <div style={S.label}>{t("bd.explain_label")}</div>
              <textarea data-khong-bang-dau
                style={{ ...S.input, marginTop: 6, minHeight: 60, resize: "vertical", fontFamily: "inherit" }}
                value={q.explanation || ""}
                placeholder="ex. Après « bien que », il faut le subjonctif."
                onChange={(e) => setQ(q.id, { explanation: e.target.value })}
              />
            </div>
          )}
          {q.type === "ordre" && (
            <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input style={{ ...S.input, flex: "1 1 280px" }} value={q.sentence || ""}
                  placeholder={t("bd.ordre_ph")}
                  onChange={(e) => setQ(q.id, { sentence: e.target.value })} />
                <button style={S.btn(false)} onClick={() => {
                  const parts = (q.sentence || "").trim().split(/\s+/).filter(Boolean);
                  if (parts.length) setQ(q.id, { elements: parts.map((t) => ({ id: uid(), texte: t })) });
                }}>{t("bd.gen_blocks")}</button>
              </div>
              {(q.elements || []).length > 0 && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {q.elements.map((el, i) => (
                    <span key={el.id} style={{ display: "inline-flex", alignItems: "center", gap: 4,
                      padding: "6px 8px", borderRadius: 12, background: "var(--mcf-surface)",
                      borderStyle: "solid", borderColor: C.line, borderWidth: "1.5px 1.5px 4px 1.5px" }}>
                      <input value={el.texte}
                        style={{ border: "none", background: "transparent", fontWeight: 700, fontSize: 13.5,
                          width: Math.max(30, el.texte.length * 8 + 12), color: "var(--mcf-ink)", outline: "none", fontFamily: "inherit" }}
                        onChange={(e) => setQ(q.id, { elements: q.elements.map((x) => x.id === el.id ? { ...x, texte: e.target.value } : x) })} />
                      {i > 0 && (
                        <button title={t("bd.merge_block")}
                          onClick={() => { const els = [...q.elements]; els[i - 1] = { ...els[i - 1], texte: els[i - 1].texte + " " + el.texte }; els.splice(i, 1); setQ(q.id, { elements: els }); }}
                          style={{ border: "none", background: "transparent", cursor: "pointer", color: C.primary, fontWeight: 800, padding: 0 }}>⇤</button>
                      )}
                      {q.elements.length > 2 && (
                        <button title={t("bd.del_block")}
                          onClick={() => setQ(q.id, { elements: q.elements.filter((x) => x.id !== el.id) })}
                          style={{ border: "none", background: "transparent", cursor: "pointer", color: C.danger, fontWeight: 800, padding: 0 }}>✕</button>
                      )}
                    </span>
                  ))}
                </div>
              )}
              <div style={{ fontSize: 12, color: C.soft }}>{t("bd.ordre_hint")}</div>
            </div>
          )}
          {q.type === "apparier" && <SoanGhepCap q={q} setQ={setQ} />}
          {q.type === "formulaire" && <SoanPhieu q={q} setQ={setQ} />}
          {q.type === "tableau" && (
            <div style={{ marginTop: 10, display: "grid", gap: 12 }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button style={{ ...S.btn(false), fontSize: 12.5, padding: "7px 14px" }}
                  onClick={() => setQ(q.id, { colonnes: [...q.colonnes, { id: uid(), titre: `Élément ${q.colonnes.length + 1}` }] })}>{t("bd.add_column")}</button>
                <button style={{ ...S.btn(false), fontSize: 12.5, padding: "7px 14px" }}
                  onClick={() => setQ(q.id, { criteres: [...q.criteres, { id: uid(), texte: `Critère ${q.criteres.length + 1}` }] })}>{t("bd.add_criterion")}</button>
              </div>

              {/* Éditer les titres de colonnes */}
              <div style={{ display: "grid", gap: 6 }}>
                {q.colonnes.map((co, ci) => (
                  <div key={co.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span style={{ fontSize: 12, color: C.soft, minWidth: 60 }}>Élément {ci + 1}</span>
                    <input style={{ ...S.input, flex: 1 }} value={co.titre}
                      onChange={(e) => setQ(q.id, { colonnes: q.colonnes.map((x) => x.id === co.id ? { ...x, titre: e.target.value } : x) })} />
                    {q.colonnes.length > 1 && (
                      <button title="Supprimer" onClick={() => { const rm = q.colonnes.filter((x) => x.id !== co.id); const na = { ...q.answers }; q.criteres.forEach((cr) => delete na[`${cr.id}_${co.id}`]); setQ(q.id, { colonnes: rm, answers: na }); }}
                        style={{ border: "none", background: "transparent", color: C.danger, cursor: "pointer" }}>🗑</button>
                    )}
                  </div>
                ))}
              </div>

              {/* Preview + set corrigé */}
              <div style={{ overflowX: "auto" }} className="mcf-scroll">
                <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 380, fontSize: 13 }}>
                  <thead>
                    <tr>
                      <th style={{ border: `1px solid ${C.line}`, padding: 8, textAlign: "left", background: "var(--mcf-surface2)" }}>{t("bd.criterion")}</th>
                      {q.colonnes.map((co) => <th key={co.id} style={{ border: `1px solid ${C.line}`, padding: 8, background: "var(--mcf-surface2)" }}>{co.titre}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {q.criteres.map((cr) => (
                      <tr key={cr.id}>
                        <td style={{ border: `1px solid ${C.line}`, padding: 6 }}>
                          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                            <input style={{ ...S.input, flex: 1, padding: "6px 10px", fontSize: 12.5 }} value={cr.texte}
                              onChange={(e) => setQ(q.id, { criteres: q.criteres.map((x) => x.id === cr.id ? { ...x, texte: e.target.value } : x) })} />
                            {q.criteres.length > 1 && (
                              <button title="Supprimer" onClick={() => { const rm = q.criteres.filter((x) => x.id !== cr.id); const na = { ...q.answers }; q.colonnes.forEach((co) => delete na[`${cr.id}_${co.id}`]); setQ(q.id, { criteres: rm, answers: na }); }}
                                style={{ border: "none", background: "transparent", color: C.danger, cursor: "pointer" }}>🗑</button>
                            )}
                          </div>
                        </td>
                        {q.colonnes.map((co) => {
                          const key = `${cr.id}_${co.id}`;
                          return (
                            <td key={co.id} style={{ border: `1px solid ${C.line}`, padding: 6, textAlign: "center" }}>
                              <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                                {["OUI", "NON"].map((v) => (
                                  <label key={v} style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 12, fontWeight: 700, cursor: "pointer",
                                    color: q.answers?.[key] === v ? (v === "OUI" ? C.ok : C.danger) : C.soft }}>
                                    <input type="radio" checked={q.answers?.[key] === v}
                                      onChange={() => setQ(q.id, { answers: { ...q.answers, [key]: v } })} />
                                    {v}
                                  </label>
                                ))}
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ fontSize: 12, color: C.soft }}>{t("bd.tableau_hint")}</div>
            </div>
          )}
          {q.type === "vf" && (
            <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                {VF_OPTS.map((o, j) => (
                  <label key={j} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 14.5, cursor: "pointer", fontWeight: q.answer === j ? 700 : 500 }}>
                    <input type="radio" checked={q.answer === j}
                      onChange={() => setQ(q.id, { answer: j, justification: j === 2 ? "" : q.justification })} />
                    {o}
                  </label>
                ))}
              </div>
              {q.answer !== 2 && (
                <div>
                  <div style={S.label}>{t("bd.justif_label")}</div>
                  <textarea style={{ ...S.input, marginTop: 6, minHeight: 50, resize: "vertical" }}
                    value={q.justification || ""}
                    placeholder="ex. « Le taux de fécondité a chuté de 22 % depuis 2007. »"
                    onChange={(e) => setQ(q.id, { justification: e.target.value })} />
                </div>
              )}
            </div>
          )}
          {q.type === "open" && (
            <div style={{ marginTop: 10 }}>
              <div style={S.label}>{t("bd.model_label")}</div>
              <textarea style={{ ...S.input, marginTop: 6, minHeight: 44, resize: "vertical" }} value={q.model}
                onChange={(e) => setQ(q.id, { model: e.target.value })} />
            </div>
          )}
        </div>
      ))}

      {/* Thêm câu hỏi (19/10): chia 3 nhóm theo cách học sinh trả lời, mỗi dạng một dòng mô tả.
          « Điền chỗ trống » và « Chia động từ » cùng cách soạn nhưng giữ cả hai: chúng là hai dạng
          khác nhau trong dữ liệu và trong bộ lọc bài. */}
      <div className="mcf-card mb-6" style={{ ...S.card }}>
        <p className="m-0 text-sm font-extrabold text-ink">{tr("Thêm câu hỏi", "Ajouter une question", "Add a question")}</p>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {[
            [tr("Chọn đáp án", "Choisir", "Choose"), [
              [t("bd.t_qcm"), tr("Chọn 1 trong 2 đến 6 phương án", "1 bonne réponse parmi 2 à 6", "Pick 1 of 2 to 6"), () => addQ("qcm")],
              [t("bd.t_vf"), tr("Đúng, sai hay không rõ, kèm căn cứ", "Vrai, faux ou on ne sait pas", "True, false or unknown"), () => setDraft({ ...draft, questions: [...draft.questions, { id: uid(), type: "vf", prompt: "", answer: 0, justification: "" }] })],
              [t("bd.t_tableau"), tr("Tích CÓ / KHÔNG theo từng tiêu chí", "OUI / NON par critère", "YES / NO per criterion"), () => setDraft({ ...draft, questions: [...draft.questions, { id: uid(), type: "tableau", prompt: "Pour chaque élément, cochez OUI ou NON selon le critère.", colonnes: [{ id: uid(), titre: "Élément 1" }, { id: uid(), titre: "Élément 2" }], criteres: [{ id: uid(), texte: "Critère 1" }], answers: {} }] })],
            ]],
            [tr("Điền và viết", "Compléter et écrire", "Fill and write"), [
              [t("bd.t_fill"), tr("Một ô trống, nhiều cách viết đúng", "Un trou, plusieurs réponses", "One blank, several answers"), () => addQ("fill")],
              [t("bd.t_conj"), tr("Điền dạng đúng của động từ", "Forme correcte du verbe", "Correct verb form"), () => addQ("conj")],
              [tr("Điền phiếu", "Formulaire", "Form"), tr("Điền các ô của một tờ phiếu", "Remplir les champs d'une fiche", "Fill in a form"), () => setDraft({ ...draft, questions: [...draft.questions, moiPhieu()] })],
              [t("bd.t_open"), tr("Viết tự do, dịch, bài viết dài", "Réponse libre, traduction, rédaction", "Free answer, translation, essay"), () => addQ("open")],
            ]],
            [tr("Sắp xếp và nối", "Ordonner et associer", "Order and match"), [
              [t("bd.t_ordre"), tr("Xếp các khối thành câu đúng", "Remettre les mots en ordre", "Put words in order"), () => setDraft({ ...draft, questions: [...draft.questions, { id: uid(), type: "ordre", prompt: "Mettez les mots dans le bon ordre pour former une phrase.", sentence: "", elements: [] }] })],
              [tr("Nối cặp", "Appariement", "Matching"), tr("Nối mỗi mục với một phương án", "Associer chaque élément", "Match each item"), () => setDraft({ ...draft, questions: [...draft.questions, moiGhepCap()] })],
            ]],
          ].map(([nhom, ds]) => (
            <div key={nhom}>
              <p className="m-0 mb-2 text-[11px] font-extrabold uppercase tracking-wide text-soft">{nhom}</p>
              <div className="grid gap-1.5">
                {ds.map(([ten, mo, bam]) => (
                  <button key={ten} type="button" onClick={bam}
                    className="flex cursor-pointer items-start gap-2 rounded-xl border border-solid border-line bg-surface px-3 py-2 text-left font-sans hover:border-primary hover:bg-primary-soft">
                    <span className="mt-0.5 text-base font-extrabold leading-none text-primary">+</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-ink">{ten}</span>
                      <span className="block text-xs text-soft">{mo}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      {/* 🪄 Modal Import JSON */}
      {jsonModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(17,24,39,.55)", display: "grid", placeItems: "center", padding: 16, zIndex: 250 }}
          onClick={() => setJsonModal(false)}>
          <div className="mcf-card" style={{ ...S.card, width: "100%", maxWidth: 640, maxHeight: "88vh", overflowY: "auto" }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ ...S.display, fontSize: 20, marginTop: 0, display: "flex", alignItems: "center", gap: 10 }}>{t("bd.json_title")}</h3>
            <div style={{ fontSize: 13, color: C.soft, marginBottom: 10 }}>
              Collez le JSON généré par une IA, ou chargez un fichier <b>.json</b>. Champs : <code>titre, niveau, competences[], consigne_generale, texte_support, audio_url, questions[]</code> — types : <code>QCM, TEXTE_A_TROUS, CONJUGAISON, VRAI_FAUX_ONSP, REPONSE_LIBRE</code>.
            </div>

            <textarea value={jsonText} onChange={(e) => { setJsonText(e.target.value); setJsonMsg(""); }} spellCheck={false}
              placeholder={'{\n  "titre": "Les transports",\n  "niveau": "B1",\n  "competences": ["Grammaire"],\n  "questions": [\n    { "type": "QCM", "question": "…", "options": ["a","b","c"], "reponse": 0 }\n  ]\n}'}
              style={{ width: "100%", minHeight: 240, boxSizing: "border-box", borderRadius: 14, border: `1.5px solid ${C.line}`,
                background: "#0B1120", color: "#4ADE80", fontFamily: "'Consolas','Menlo',monospace", fontSize: 13,
                padding: 16, resize: "vertical", lineHeight: 1.55 }} />

            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
              <input ref={jsonFileRef} type="file" accept=".json,application/json" style={{ display: "none" }}
                onChange={(e) => onJsonFile(e.target.files?.[0])} />
              <button style={S.btn(false)} onClick={() => jsonFileRef.current?.click()}>{t("bd.json_load")}</button>
              <span style={{ fontSize: 12, color: C.soft }}>{t("bd.json_or")}</span>
            </div>

            {jsonMsg && (
              <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 12, fontSize: 13.5, fontWeight: 600,
                background: jsonMsg.startsWith("❌") ? C.dangerSoft : C.primarySoft,
                color: jsonMsg.startsWith("❌") ? C.danger : C.primary }}>{jsonMsg}</div>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button style={{ ...S.btn(true), opacity: jsonText.trim() ? 1 : 0.4, pointerEvents: jsonText.trim() ? "auto" : "none" }}
                onClick={() => handleImportJSON(jsonText)}>{t("bd.json_import")}</button>
              <button style={S.btn(false)} onClick={() => setJsonModal(false)}>{t("bd.cancel")}</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", zIndex: 9999,
          background: toast.type === "ok" ? C.ok : C.danger, color: "#fff", padding: "12px 26px", borderRadius: 999,
          fontWeight: 700, fontSize: 14, boxShadow: "0 10px 30px rgba(17,24,39,.35)" }}>
          {toast.msg}
        </div>
      )}

      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 border-0 border-t border-solid border-line bg-bg/95 px-1 py-3 backdrop-blur" style={{ display: "flex" }}>
        <button style={{ ...S.btn(true), opacity: ready ? 1 : 0.4 }} disabled={!ready}
          aria-describedby={ready ? undefined : "builder-missing"} onClick={publish}>{t("bd.publish")}</button>
        {!ready && (
          <p id="builder-missing" role="status"
            className="m-0 min-w-0 flex-1 rounded-md bg-warn-soft px-3 py-2 text-sm leading-relaxed text-warn">
            <span className="font-bold">{t("builder.missing")}</span>{" "}
            {missing.join(" · ")}
          </p>
        )}
        <button style={S.btn(false)} onClick={cancel}>{t("bd.cancel")}</button>
      </div>
    </div>
  );
}


export default Builder;
