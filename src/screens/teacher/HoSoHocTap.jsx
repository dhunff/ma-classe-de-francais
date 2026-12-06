import React, { useEffect, useState } from "react";
import { Activity, Loader2, CircleAlert, RefreshCw } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import {
  giaTri, choPhanE, phanTram, mucH1, mucH3, mucT6, datPhanDelf, tenTieuChi, sapKyNang,
} from "../../shared/chiSo.js";

/* « Hồ sơ học tập » ở trang chi tiết học sinh của GIÁO VIÊN (Phần A bước 6, migration 247).
 *
 * Quyết định Q3: học sinh KHÔNG xem các chỉ số này. Component chỉ được gắn ở màn giáo viên
 * (check:chiso canh không màn học sinh nào import nó), và RPC chỉ trả cho is_teacher().
 *
 * Mọi giá trị đọc qua giaTri(): dưới ngưỡng mẫu thì hiện « Chưa đủ dữ liệu » kèm số mẫu và
 * ngưỡng, KHÔNG hiện số. Định nghĩa từng chỉ số: docs/phan-tich-A-muc-tieu.md.
 *
 * `duLieu`: dữ liệu dựng sẵn cho /preview.html, không gọi mạng. */

const tenKN = (k) => ({
  CO: tr("Nghe", "Compréhension orale", "Listening"),
  CE: tr("Đọc", "Compréhension écrite", "Reading"),
  PE: tr("Viết", "Production écrite", "Writing"),
  PO: tr("Nói", "Production orale", "Speaking"),
  MS: tr("Cấu trúc ngôn ngữ", "Structures de la langue", "Language structures"),
  GRAM: tr("Ngữ pháp", "Grammaire", "Grammar"),
  VOC: tr("Từ vựng", "Vocabulaire", "Vocabulary"),
  TRAD: tr("Dịch", "Traduction", "Translation"),
}[k] || tr("Khác", "Autre", "Other"));

const Pill = ({ mau, children }) => (
  <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${mau}`}>{children}</span>
);

/* Một ô chỉ số. `ve(g)` dựng phần giá trị khi đủ mẫu; không đủ thì ô tự nói lý do. */
function O({ ten, mo, o, ve }) {
  const g = giaTri(o);
  return (
    <div className="rounded-2xl border border-solid border-line bg-surface p-4">
      <p className="m-0 text-xs font-bold text-soft">{ten}</p>
      {choPhanE(o) ? (
        <p className="m-0 mt-2 text-sm italic text-soft">{tr("Chờ Phần E (gắn nhãn điểm kiến thức).", "En attente de la partie E (étiquetage des points de connaissance).", "Waiting for part E (knowledge tagging).")}</p>
      ) : g == null ? (
        <p className="m-0 mt-2 text-sm text-soft">
          {tr("Chưa đủ dữ liệu", "Données insuffisantes", "Not enough data")}
          {o && typeof o.so_mau === "number" && (
            <span className="tabular-nums"> · {o.so_mau}/{o.nguong} {tr("mẫu", "échantillons", "samples")}</span>
          )}
        </p>
      ) : (
        <>
          <div className="mt-1">{ve(g)}</div>
          <p className="m-0 mt-2 text-[11px] text-soft tabular-nums">{o.so_mau} {mo}</p>
        </>
      )}
    </div>
  );
}

const So = ({ children }) => <span className="text-2xl font-extrabold tabular-nums text-ink">{children}</span>;

function DsTieuChi({ g, loai }) {
  const ten = (id) => { const t = tenTieuChi(id, loai); return tr(t.vi, t.fr, t.fr); };
  const ds = Array.isArray(g.cac_tieu_chi) ? g.cac_tieu_chi.slice(0, 3) : [];
  return (
    <div>
      <p className="m-0 text-sm font-bold text-ink">{ten(g.thap_nhat?.tieu_chi)}</p>
      <p className="m-0 text-xs text-soft tabular-nums">{phanTram(g.thap_nhat?.ti_le)} % {tr("điểm tối đa", "du maximum", "of max")}</p>
      {ds.length > 1 && (
        <ul className="m-0 mt-2 grid list-none gap-1 p-0">
          {ds.slice(1).map((x) => (
            <li key={x.tieu_chi} className="flex min-w-0 justify-between gap-2 text-xs text-soft">
              <span className="min-w-0 truncate">{ten(x.tieu_chi)}</span>
              <span className="shrink-0 whitespace-nowrap tabular-nums">{phanTram(x.ti_le)} %</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function HoSoHocTap({ userId, duLieu = null }) {
  const [kq, setKq] = useState(duLieu);
  const [loi, setLoi] = useState("");
  const [dangTai, setDangTai] = useState(!duLieu);
  const [lan, setLan] = useState(0);

  useEffect(() => {
    if (duLieu || !userId) { setDangTai(false); return undefined; }
    let con = true;
    setDangTai(true); setLoi("");
    supabase.rpc("chi_so_hoc_sinh", { p_user: userId }).then(({ data, error }) => {
      if (!con) return;
      if (error) {
        const chuaCo = error.code === "PGRST202" || error.code === "42883";
        setLoi(chuaCo
          ? tr("Máy chủ chưa có hàm chi_so_hoc_sinh: cần chạy migration 247.", "La fonction chi_so_hoc_sinh n'existe pas encore : migration 247 à exécuter.", "chi_so_hoc_sinh is missing on the server: run migration 247.")
          : `${tr("Không đọc được chỉ số", "Lecture des indicateurs impossible", "Could not read metrics")}: ${error.message}`);
      } else if (!data?.ok) {
        setLoi(tr("Không tìm thấy hồ sơ học sinh này.", "Profil introuvable.", "Profile not found."));
      } else setKq(data);
      setDangTai(false);
    });
    return () => { con = false; };
  }, [userId, duLieu, lan]);

  return (
    <section className="rounded-2xl border border-solid border-line bg-surface2 p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="m-0 flex items-center gap-2 text-[17px] font-extrabold text-ink">
            <Activity size={18} className="text-primary" /> {tr("Hồ sơ học tập", "Profil d'apprentissage", "Learning profile")}
          </h3>
          <p className="m-0 mt-1 text-xs text-soft">
            {tr("Chỉ giáo viên thấy. Chỉ số dưới ngưỡng mẫu không hiện số. Ngưỡng diễn giải là giả định, chưa kiểm bằng dữ liệu.",
              "Visible par l'enseignant uniquement. Sous le seuil d'échantillons, aucun chiffre n'est affiché. Les seuils d'interprétation sont des hypothèses.",
              "Teachers only. Below the sample threshold no number is shown. Interpretation thresholds are assumptions.")}
          </p>
        </div>
        {!duLieu && userId && (
          <button type="button" onClick={() => setLan((x) => x + 1)} disabled={dangTai}
            className="inline-flex items-center gap-1.5 rounded-full border-0 bg-surface px-3 py-1.5 text-xs font-bold text-ink">
            <RefreshCw size={13} className={dangTai ? "animate-spin" : ""} /> {tr("Tải lại", "Actualiser", "Refresh")}
          </button>
        )}
      </div>

      {!userId && !duLieu ? (
        <p className="m-0 mt-4 text-sm text-soft">{tr("Học sinh này chưa đăng ký tài khoản, nên chưa có dữ liệu.", "Cet élève n'a pas encore de compte : aucune donnée.", "This student has no account yet: no data.")}</p>
      ) : dangTai ? (
        <p className="m-0 mt-4 flex items-center gap-2 text-sm text-soft"><Loader2 size={15} className="animate-spin" /> {tr("Đang tính…", "Calcul…", "Computing…")}</p>
      ) : loi ? (
        <p className="m-0 mt-4 flex items-start gap-2 rounded-xl bg-danger-soft p-3 text-sm text-danger"><CircleAlert size={16} className="mt-0.5 shrink-0" /> {loi}</p>
      ) : kq ? (
        <div className="mt-4 grid gap-5">
          {/* ── Hành vi ── */}
          <div>
            <p className="m-0 mb-2 text-xs font-extrabold text-ink">{tr("Hành vi", "Comportement", "Behaviour")}</p>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
              <O ten={tr("Ngày học / tuần (4 tuần)", "Jours d'étude / semaine (4 sem.)", "Study days / week (4 wks)")}
                mo={tr("tuần có dữ liệu", "semaines de données", "weeks of data")} o={kq.h1}
                ve={(g) => {
                  const m = mucH1(g);
                  return (<>
                    <So>{tr(String(g.ngay_moi_tuan).replace(".", ","), String(g.ngay_moi_tuan).replace(".", ","), String(g.ngay_moi_tuan))}</So>{" "}
                    <Pill mau={m === "deu" ? "bg-ok-soft text-ok" : m === "ngung" ? "bg-danger-soft text-danger" : "bg-warn-soft text-warn"}>
                      {m === "deu" ? tr("đều", "régulier", "regular") : m === "ngung" ? tr("đã ngừng 2 tuần", "arrêt depuis 2 sem.", "stopped 2 wks") : tr("thưa", "irrégulier", "irregular")}
                    </Pill>
                    {Array.isArray(g.theo_tuan) && (
                      <p className="m-0 mt-1 text-[11px] text-soft tabular-nums">{tr("Từng tuần", "Par semaine", "Per week")}: {g.theo_tuan.join(" · ")}</p>
                    )}
                  </>);
                }} />
              <O ten={tr("Bỏ dở thi thử (14 ngày)", "Abandon examens blancs (14 j)", "Mock exam drop-off (14 d)")}
                mo={tr("lượt mở", "ouvertures", "opens")} o={kq.h3?.thi_thu}
                ve={(g) => (<><So>{phanTram(g.ti_le)} %</So>{" "}{mucH3(g) === "cao" && <Pill mau="bg-warn-soft text-warn">{tr("cao", "élevé", "high")}</Pill>}</>)} />
              <O ten={tr("Bỏ dở luyện tập (14 ngày)", "Abandon entraînement (14 j)", "Practice drop-off (14 d)")}
                mo={tr("lượt mở", "ouvertures", "opens")} o={kq.h3?.luyen_tap}
                ve={(g) => (<><So>{phanTram(g.ti_le)} %</So>{" "}{mucH3(g) === "cao" && <Pill mau="bg-warn-soft text-warn">{tr("cao", "élevé", "high")}</Pill>}</>)} />
              <O ten={tr("Trả lời vội (30 ngày)", "Réponses précipitées (30 j)", "Rushed answers (30 d)")}
                mo={tr("câu có đo thời gian", "réponses chronométrées", "timed answers")} o={kq.h4}
                ve={(g) => (<>
                  <So>{phanTram(g.ti_le)} %</So>
                  <p className="m-0 mt-1 text-[11px] text-soft">{tr(`dưới ${g.nguong_ms / 1000} giây (ngưỡng giả định)`, `moins de ${g.nguong_ms / 1000} s (seuil supposé)`, `under ${g.nguong_ms / 1000} s (assumed threshold)`)}</p>
                </>)} />
            </div>
          </div>

          {/* ── Kết quả ── */}
          <div>
            <p className="m-0 mb-2 text-xs font-extrabold text-ink">{tr("Thi thử và tiêu chí chấm", "Examens blancs et critères", "Mock exams and criteria")}</p>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
              <O ten={tr("Điểm thi thử gần nhất", "Dernier examen blanc", "Latest mock exam")}
                mo={tr("kỹ năng đã chấm", "compétences notées", "graded skills")} o={kq.n3}
                ve={(g) => (
                  <ul className="m-0 grid list-none gap-1 p-0">
                    {sapKyNang(g).map((k) => {
                      const x = g[k]; const dat = datPhanDelf(x);
                      return (
                        <li key={k} className="flex min-w-0 items-baseline justify-between gap-2 text-sm">
                          <span className="min-w-0 text-ink">{tenKN(k)}{" "}<span className="text-[11px] text-soft">{String(x.ky_thi || "").replace("_", " ")}</span></span>
                          <span className={`shrink-0 whitespace-nowrap font-bold tabular-nums ${dat === false ? "text-danger" : "text-ink"}`}>
                            {!x.da_cham ? <span className="text-xs font-normal italic text-soft">{tr("chưa chấm", "non noté", "not graded")}</span>
                              : x.diem != null ? `${String(x.diem).replace(".", ",")}/${x.toi_da}`
                              : `${phanTram(x.ti_le)} % ${tr("đúng", "juste", "correct")}`}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )} />
              <O ten={tr("Tiêu chí Viết thấp nhất", "Critère écrit le plus faible", "Weakest writing criterion")}
                mo={tr("phiếu AI gần nhất", "fiches IA récentes", "recent AI reports")} o={kq.n1}
                ve={(g) => <DsTieuChi g={g} loai="viet" />} />
              <O ten={tr("Tiêu chí Nói thấp nhất", "Critère oral le plus faible", "Weakest speaking criterion")}
                mo={tr("lượt chấm Nói gần nhất", "corrections orales récentes", "recent speaking reports")} o={kq.n2}
                ve={(g) => <DsTieuChi g={g} loai="noi" />} />
            </div>
          </div>

          {/* ── Trình độ ── */}
          <div>
            <p className="m-0 mb-2 text-xs font-extrabold text-ink">{tr("Độ vừa sức: tỉ lệ đúng 20 câu gần nhất", "Adéquation : taux de réussite des 20 dernières questions", "Fit: accuracy over last 20 questions")}</p>
            {sapKyNang(kq.t6).length === 0 ? (
              <p className="m-0 text-sm text-soft">{tr("Chưa có câu nào được máy chấm.", "Aucune réponse corrigée automatiquement.", "No auto-graded answers yet.")}</p>
            ) : (
              <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
                {sapKyNang(kq.t6).map((k) => (
                  <O key={k} ten={tenKN(k)} mo={tr("câu", "questions", "questions")} o={kq.t6[k]}
                    ve={(g) => {
                      const m = mucT6(g);
                      return (<><So>{phanTram(g.ti_le)} %</So>{" "}
                        <Pill mau={m === "vua" ? "bg-ok-soft text-ok" : "bg-warn-soft text-warn"}>
                          {m === "de" ? tr("quá dễ", "trop facile", "too easy") : m === "kho" ? tr("quá khó", "trop difficile", "too hard") : tr("vừa sức", "adapté", "right level")}
                        </Pill></>);
                    }} />
                ))}
              </div>
            )}
            <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3">
              <O ten={tr("Mức thành thạo theo điểm kiến thức", "Maîtrise par point de connaissance", "Mastery per knowledge point")} o={kq.t1} />
              <O ten={tr("Độ sắp quên", "Risque d'oubli", "Forgetting risk")} o={kq.t2} />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
