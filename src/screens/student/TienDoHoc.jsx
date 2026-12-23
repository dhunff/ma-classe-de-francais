import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookA, CheckCircle2, GraduationCap, Images, Loader2, TrainFront } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import ThanhTrinhDo from "../../shared/ThanhTrinhDo.jsx";
import { THE_NEN, HinhChim, MAU_CAP } from "../../shared/TheNoiDung.jsx";
import { docTienDoHoc } from "../../shared/docTienDoHoc.js";
import { CAC_CAP, capMoSan, mucTcf, tinhMuc } from "../../shared/tienDoHoc.js";

/* « Đã học tới đâu »: chọn trình độ, xem mỗi mục đã học được bao nhiêu và học tiếp bài nào.
 * Luật đếm ở shared/tienDoHoc.js. `thu`: dữ liệu dựng sẵn cho /preview.html (không gọi mạng). */
const MUC = () => ({
  ngu_phap: { ten: tr("Ngữ pháp", "Grammaire", "Grammar"), Icon: BookA, mau: "from-indigo-500 to-violet-600", vao: "/etudiant/ngu-phap",
    dem: (x, n) => tr(`${x}/${n} bài đã học`, `${x}/${n} leçons faites`, `${x}/${n} lessons done`) },
  tu_vung: { ten: tr("Từ vựng", "Vocabulaire", "Vocabulary"), Icon: Images, mau: "from-amber-500 to-orange-600", vao: "/etudiant/tu-vung",
    dem: (x, n) => tr(`${x}/${n} chủ đề đã học`, `${x}/${n} thèmes faits`, `${x}/${n} topics done`) },
  lo_trinh: { ten: tr("Lộ trình", "Parcours", "Path"), Icon: TrainFront, mau: "from-emerald-500 to-teal-600", vao: "/etudiant/lo-trinh",
    dem: (x, n) => tr(`${x}/${n} trạm đã qua`, `${x}/${n} stations passées`, `${x}/${n} stations cleared`) },
  luyen_thi: { ten: tr("Luyện thi DELF · DALF", "Préparation DELF · DALF", "DELF · DALF practice"), Icon: GraduationCap, mau: "from-blue-500 to-indigo-600", vao: "/etudiant/entrainement",
    dem: (x, n) => tr(`${x}/${n} bài đã làm`, `${x}/${n} exercices faits`, `${x}/${n} exercises done`) },
  tcf: { ten: tr("Luyện thi TCF", "Préparation TCF", "TCF practice"), Icon: GraduationCap, mau: "from-rose-500 to-rose-700", vao: "/etudiant/entrainement?level=TCF",
    dem: (x, n) => tr(`${x}/${n} bài đã làm`, `${x}/${n} exercices faits`, `${x}/${n} exercises done`) },
});

function TheMuc({ m }) {
  const { ten, Icon, mau, vao, dem } = MUC()[m.ma];
  const doc = m.xong != null;
  /* Tên kỹ năng ở Luyện thi có sẵn ba thứ tiếng; tên bài, tên chủ đề là nội dung tiếng Việt. */
  const x = m.tiep?.ten;
  const tenTiep = x && typeof x === "object" ? tr(x.vi, x.fr, x.en) : x;
  const het = doc && m.xong >= m.tong && !m.tiep;   // làm hết bài mà còn kỹ năng chưa đạt thì vẫn mời làm tiếp
  return (
    <li className={`${THE_NEN} flex min-w-0 flex-col p-5`}>
      <HinhChim Icon={Icon} />
      <div className="flex items-center gap-3">
        <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${mau} text-white shadow-md`}><Icon size={22} /></span>
        <div className="min-w-0 flex-1">
          <p className="m-0 text-sm font-extrabold text-ink">{ten}</p>
          <p className="m-0 mt-0.5 text-[13px] tabular-nums text-soft">{doc ? dem(m.xong, m.tong) : tr("Chưa đọc được, tải lại trang để thử lại.", "Lecture impossible, rechargez la page.", "Couldn't load, reload the page.")}</p>
        </div>
      </div>
      {doc && (
        <div className="mt-3.5 h-2.5 overflow-hidden rounded-full bg-surface2" role="progressbar" aria-label={ten} aria-valuemin={0} aria-valuemax={m.tong} aria-valuenow={m.xong}>
          <div className={`h-full rounded-full bg-gradient-to-r transition-[width] duration-500 motion-reduce:transition-none ${mau}`} style={{ width: `${(m.xong / Math.max(1, m.tong)) * 100}%`, minWidth: m.xong > 0 ? 10 : 0 }} />
        </div>
      )}
      <div className="mt-3 flex min-h-[2rem] flex-1 items-end">
        {het ? (
          <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ok"><CheckCircle2 size={16} /> {tr("Đã xong trình độ này", "Niveau terminé", "Level complete")}</span>
        ) : (
          <Link to={m.tiep?.den ?? vao} className="group inline-flex min-w-0 max-w-full items-center gap-1.5 text-sm font-bold text-primary no-underline hover:underline">
            <span className="min-w-0 truncate">{m.xong > 0 ? tr("Học tiếp", "Continuer", "Continue") : doc ? tr("Bắt đầu", "Commencer", "Start") : tr("Mở", "Ouvrir", "Open")}{tenTiep ? <>{tr(": ", " : ", ": ")}{tenTiep}</> : null}</span>
            <ArrowRight size={15} className="shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none" />
          </Link>
        )}
      </div>
    </li>
  );
}

export default function TienDoHoc({ name, thu }) {
  const [d, setD] = useState(thu);   // undefined đang tải · null không đọc được
  const [chon, setChon] = useState(null);
  useEffect(() => {
    if (thu) return undefined;
    let con = true;
    docTienDoHoc({ name }).then((x) => { if (con) setD(x); }, () => { if (con) setD(null); });
    return () => { con = false; };
  }, [name, thu]);
  const capXep = useMemo(() => { try { return JSON.parse(localStorage.getItem("mcf-xep-trinh-do") || "null")?.cap ?? null; } catch { return null; } }, []);
  const cap = chon ?? capMoSan(d?.capHoSo, capXep);
  const ds = useMemo(() => (d ? tinhMuc(d, cap) : []), [d, cap]);
  const tcf = useMemo(() => (d ? mucTcf(d) : null), [d]);
  return (
    <section>
      <h2 className="m-0 text-lg font-extrabold text-ink">{tr("Đã học tới đâu", "Où j'en suis", "Where you are")}</h2>
      {d === undefined ? (
        <p className="m-0 mt-3 flex items-center gap-2 text-sm text-soft"><Loader2 size={16} className="mcf-spin" /> {tr("Đang tải…", "Chargement…", "Loading…")}</p>
      ) : !d ? (
        <p className="m-0 mt-3 rounded-2xl bg-danger-soft p-4 text-sm text-ink">{tr("Chưa đọc được tiến độ. Tải lại trang (Ctrl+F5) rồi thử lại.", "Impossible de lire la progression. Rechargez la page (Ctrl+F5).", "Couldn't load your progress. Reload the page (Ctrl+F5).")}</p>
      ) : (
        <>
          <div className="mt-3">
            <ThanhTrinhDo id="td-cap" className="!mx-0 !mt-0" chon={cap} onChon={setChon}
              ds={CAC_CAP.map((c) => ({ ma: c, ten: c, mau: MAU_CAP[c] ?? MAU_CAP.A1 }))} />
          </div>
          <ul className="m-0 mt-4 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2">
            {ds.map((m) => <TheMuc key={m.ma} m={m} />)}
            {tcf && <TheMuc key="tcf" m={tcf} />}
          </ul>
        </>
      )}
    </section>
  );
}
