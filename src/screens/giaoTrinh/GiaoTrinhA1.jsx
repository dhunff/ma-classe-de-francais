import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, Check, Lock, LockOpen, Play, Flag, BookOpen, GraduationCap, Users, Trophy, Layers, ClipboardCheck } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { Leon } from "../../shared/leon.jsx";
import { GIAO_TRINH_A1 } from "../../content/giaoTrinh/a1/index.js";
import { tienTrinhGiaoTrinh, moDuoc, batDauTuDiem } from "../../shared/tienTrinhGiaoTrinh.js";
import { tiLe } from "../../shared/tienTrinhLuyenTap.js";
import { docGiaoTrinh, datDoiTuong, datBatDau, danhDauDoc, luuTuDanhGia } from "../../shared/giaoTrinhDuLieu.js";
import { KhoiGT } from "./KhoiGiaoTrinh.jsx";

/* Giáo trình DELF A1 trong Luyện thi (08/12/2026, docs/thiet-ke-giao-trinh-A1.md).
 * Bản đồ chặng → trang chủ đề → trang bài học. Luật mở bài ở shared/tienTrinhGiaoTrinh.js.
 * KHÔNG hiện số đếm (quy tắc chung): tiến độ chủ đề chỉ là một thanh, không chữ số (chủ dự án 08/12).
 * `duLieu` (chỉ dùng ở preview.html) thay cho phần đọc máy chủ; khi đó các lệnh ghi chỉ đổi state tại chỗ. */

const KHOA_VI_TRI = "mcf-gt-a1";
const tenVi = (x) => x.tenVi || x.ten;
const NHOM = () => [
  ["khoiDong", tr("Khởi động", "Échauffement", "Warm-up")],
  ["hoc", tr("Học", "Apprendre", "Learn")],
  ["luyenDe", tr("Luyện đề DELF", "Entraînement DELF", "DELF practice")],
  ["tongKet", tr("Tổng kết", "Bilan", "Wrap-up")],
];
const nutPhu = "inline-flex cursor-pointer items-center gap-1 rounded-full border border-solid border-line bg-surface py-2 pl-2.5 pr-4 font-sans text-sm font-bold text-ink transition-colors hover:border-primary hover:text-primary";

function DauBai({ tt }) {
  if (tt === "xong") return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ok text-white"><Check size={16} strokeWidth={3} /></span>;
  if (tt === "hienTai") return <span className="mcf-lt-nhip grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-on-primary"><Play size={13} className="ml-0.5 fill-current" /></span>;
  if (tt === "mo") return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"><LockOpen size={14} /></span>;
  if (tt === "khoa") return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface2 text-soft"><Lock size={14} /></span>;
  return <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-dashed border-line-strong bg-surface text-soft"><BookOpen size={13} /></span>;
}

function NhanBai({ tt }) {
  if (tt === "xong") return <span className="text-xs font-bold text-ok">{tr("Đã xong", "Terminé", "Done")}</span>;
  if (tt === "hienTai") return <span className="text-xs font-bold text-primary">{tr("Học tiếp ở đây", "Continuez ici", "Continue here")}</span>;
  if (tt === "mo") return <span className="text-xs font-semibold text-primary">{tr("Đã mở", "Ouvert", "Open")}</span>;
  if (tt === "khoa") return <span className="text-xs font-semibold text-soft">{tr("Làm xong bài trước", "Après la leçon précédente", "After the previous lesson")}</span>;
  return <span className="text-xs font-semibold text-soft">{tr("Đang soạn", "En préparation", "Being prepared")}</span>;
}

/* Thanh tiến độ: chỉ vẽ, không in số (aria-label nói bằng chữ, cũng không có số). */
function ThanhTienDo({ x, nen = "bg-surface2", mau = "bg-primary" }) {
  const nhan = x >= 1 ? tr("Đã xong", "Terminé", "Done") : x > 0 ? tr("Đang học", "En cours", "In progress") : tr("Chưa bắt đầu", "Pas commencé", "Not started");
  return (
    <span role="img" aria-label={nhan} className={`block h-2 w-full overflow-hidden rounded-full ${nen}`}>
      <span className={`block h-full rounded-full ${mau} transition-[width] duration-500`} style={{ width: `${x * 100}%` }} />
    </span>
  );
}

function ChonDoiTuong({ onChon, dangLuu, loi }) {
  const o = [
    ["TP", tr("Tout public", "Tout public", "Tout public"), tr("Người lớn, sinh viên, người đi làm: bối cảnh công việc, du lịch, đời sống.", "Adultes : travail, voyages, vie quotidienne.", "Adults: work, travel, daily life."), Users],
    ["JR", tr("Junior", "Junior", "Junior"), tr("Học sinh 12 đến 17 tuổi: bối cảnh trường lớp, gia đình, bạn bè.", "Collégiens et lycéens : école, famille, amis.", "Teenagers: school, family, friends."), GraduationCap],
  ];
  return (
    <div className="mcf-cau-vao rounded-3xl border border-solid border-line bg-surface p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <Leon cam="chao" size={64} className="shrink-0" />
        <div>
          <h2 className="m-0 text-xl font-extrabold text-ink">{tr("Bạn ôn DELF A1 bản nào?", "Quelle version du DELF A1 ?", "Which DELF A1 version?")}</h2>
          <p className="m-0 mt-1 text-sm text-soft">{tr("Hai bản cùng khung đề, khác bối cảnh. Bạn đổi lại được sau.", "Même examen, contextes différents. Modifiable plus tard.", "Same exam, different contexts. You can change it later.")}</p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {o.map(([ma, ten, mo, Icon]) => (
          <button key={ma} type="button" disabled={dangLuu} onClick={() => { phat("bam"); onChon(ma); }}
            className="flex cursor-pointer items-start gap-3 rounded-2xl border border-solid border-line bg-surface p-4 text-left font-sans transition-colors hover:border-primary">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary"><Icon size={22} /></span>
            <span><span className="block text-base font-extrabold text-ink">DELF A1 {ten}</span><span className="mt-0.5 block text-sm text-soft">{mo}</span></span>
          </button>
        ))}
      </div>
      {loi && <p className="m-0 mt-3 text-sm font-bold text-danger">{tr("Chưa lưu được lựa chọn, bạn thử lại nhé.", "Choix non enregistré, réessayez.", "Couldn't save your choice, please try again.")}</p>}
    </div>
  );
}

function TheChuDe({ x, so, onMo }) {
  const khoa = x.tt === "khoa";
  return (
    <button type="button" onClick={() => onMo(x)}
      className={`flex w-full cursor-pointer flex-col gap-2 rounded-2xl border border-solid p-4 text-left font-sans transition-colors ${x.tt === "dang" ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-primary"}`}>
      <span className="flex items-center gap-2">
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-extrabold ${x.tt === "xong" ? "bg-ok text-white" : khoa || x.tt === "sapCo" ? "bg-surface2 text-soft" : "bg-primary text-on-primary"}`}>
          {x.tt === "xong" ? <Check size={16} strokeWidth={3} /> : khoa ? <Lock size={14} /> : so}
        </span>
        <span className="min-w-0 flex-1">
          <span lang="fr" className="block text-base font-extrabold leading-tight text-ink">{x.cd.ten}</span>
          <span className="block text-xs text-soft">{tenVi(x.cd)}</span>
        </span>
      </span>
      {x.tt === "sapCo" ? <span className="text-xs font-semibold text-soft">{tr("Đang soạn", "En préparation", "Being prepared")}</span> : <ThanhTienDo x={x.tienDo} />}
    </button>
  );
}

function DongCong({ o, ten, Icon, onMo }) {
  if (!o) return null;
  return (
    <button type="button" onClick={() => onMo(o)}
      className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-line-strong bg-surface px-4 py-3 text-left font-sans hover:border-primary">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-warn-soft text-warn"><Icon size={18} /></span>
      <span className="min-w-0 flex-1"><span className="block text-sm font-extrabold text-ink">{ten}</span><NhanBai tt={o.tt} /></span>
      <DauBai tt={o.tt} />
    </button>
  );
}

function BanDo({ r, doiTuong, onDoiDoiTuong, onMoChuDe, onMoBai }) {
  const tiep = r.hienTai;
  return (
    <div className="grid gap-5">
      <div className="mcf-cau-vao flex flex-wrap items-center gap-3">
        <h2 className="m-0 flex-1 text-xl font-extrabold text-ink">{tr("Giáo trình DELF A1", "Parcours DELF A1", "DELF A1 course")}</h2>
        <span className="rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary">{doiTuong === "JR" ? "Junior" : "Tout public"}</span>
        <button type="button" onClick={onDoiDoiTuong} className="cursor-pointer rounded-full border-0 bg-transparent px-2 py-1 font-sans text-xs font-bold text-primary hover:underline">{tr("Đổi bản", "Changer", "Switch")}</button>
      </div>

      {tiep ? (
        <button type="button" onClick={() => onMoBai(tiep)}
          className="mcf-cau-vao group flex w-full cursor-pointer flex-wrap items-center gap-4 rounded-3xl border border-solid border-line bg-surface p-4 text-left font-sans shadow-sm transition-shadow hover:shadow-md">
          <Leon cam="lam-viec" size={64} className="shrink-0" />
          <span className="min-w-[12rem] flex-1">
            <span className="block text-xs font-bold uppercase tracking-wide text-primary">{tr("Bài tiếp theo của bạn", "Votre prochaine leçon", "Your next lesson")}</span>
            <span className="mt-0.5 block text-lg font-extrabold leading-snug text-ink">{tiep.bai.ten}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-2xl bg-primary px-5 py-3 text-sm font-extrabold text-on-primary">
            {tr("Học tiếp", "Continuer", "Continue")} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </span>
        </button>
      ) : null}

      {/* Xếp lớp xong thì Phần 0 thu lại một dòng (vẫn mở ra đọc lại được), để bản đồ chặng lên đầu. */}
      <details open={!r.daXepLop} className="group rounded-3xl border border-solid border-line bg-surface p-4">
        <summary className="flex cursor-pointer list-none items-center gap-2 text-base font-extrabold text-ink">
          {r.daXepLop && <span className="grid h-7 w-7 place-items-center rounded-full bg-ok text-white"><Check size={14} strokeWidth={3} /></span>}
          <span className="flex-1">{tr("Phần 0 · Làm quen kỳ thi", "Partie 0 · Découvrir le DELF A1", "Part 0 · Getting to know the exam")}</span>
          <ChevronLeft size={18} className="-rotate-90 text-soft transition-transform group-open:rotate-90" />
        </summary>
        <ol className="m-0 mt-3 grid list-none gap-1 p-0">
          {r.phan0.bai.map((o) => <DongBai key={o.bai.ma} o={o} onMo={onMoBai} />)}
        </ol>
        {!r.daXepLop && <p className="m-0 mt-3 text-xs font-semibold text-soft">{tr("Làm bài kiểm tra xếp lớp để mở các chủ đề.", "Faites le test de positionnement pour ouvrir les thèmes.", "Take the placement test to open the topics.")}</p>}
      </details>

      {r.chang.map((ch, i) => (
        <section key={ch.ch.ma} className="rounded-3xl border border-solid border-line bg-surface p-4">
          <h3 className="m-0 mb-3 text-base font-extrabold text-ink">{tr(`Chặng ${i + 1}`, `Étape ${i + 1}`, `Stage ${i + 1}`)}</h3>
          <div className="grid gap-3 md:grid-cols-3">
            {ch.chuDe.map((x, j) => <TheChuDe key={x.cd.ma} x={x} so={i * 3 + j + 1} onMo={onMoChuDe} />)}
          </div>
          <div className="mt-3">
            <DongCong o={ch.kiemTra} ten={ch.kiemTra?.bai.ten} Icon={ClipboardCheck} onMo={onMoBai} />
          </div>
        </section>
      ))}

      <div className="grid gap-3 md:grid-cols-2">
        {[[r.khoiB, Layers], [r.khoiC, Trophy]].filter(([k]) => k).map(([k, Icon]) => (
          <div key={k.ma} className="flex items-center gap-3 rounded-3xl border border-solid border-line bg-surface p-4">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${k.tt === "mo" ? "bg-primary text-on-primary" : "bg-surface2 text-soft"}`}>{k.tt === "mo" ? <Icon size={20} /> : <Lock size={18} />}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold text-ink">{k.ten} · {tenVi(k)}</span>
              <span className="block text-xs text-soft">{k.tt === "mo" ? (k.bai.length ? tr("Đã mở", "Ouvert", "Open") : tr("Đang soạn", "En préparation", "Being prepared")) : tr("Mở sau Kiểm tra giữa chặng 3", "Après l'évaluation de l'étape 3", "Opens after the stage 3 test")}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DongBai({ o, onMo }) {
  return (
    <li>
      <button type="button" onClick={() => onMo(o)}
        className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-3 py-2 text-left font-sans transition-colors hover:bg-surface2 ${o.tt === "hienTai" ? "bg-primary-soft" : ""}`}>
        <DauBai tt={o.tt} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-ink">{o.bai.ten}</span>
          <NhanBai tt={o.tt} />
        </span>
        {(o.bai.loai === "kiemTra" || o.bai.loai === "xepLop") && <Flag size={15} className="shrink-0 text-warn" />}
      </button>
    </li>
  );
}

function TrangChuDe({ x, onBack, onMoBai }) {
  return (
    <div className="grid gap-4">
      <button type="button" onClick={onBack} className={`${nutPhu} justify-self-start`}><ChevronLeft size={17} /> {tr("Giáo trình", "Parcours", "Course")}</button>
      <header className="rounded-3xl bg-primary p-5 text-on-primary">
        <p className="m-0 text-xs font-bold uppercase tracking-wide opacity-90">{tenVi(x.cd)}</p>
        <h2 lang="fr" className="m-0 mt-1 text-2xl font-extrabold">{x.cd.ten}</h2>
        <div className="mt-3"><ThanhTienDo x={x.tienDo} nen="bg-white/30" mau="bg-white" /></div>
      </header>
      {x.tt === "sapCo" && <p className="m-0 rounded-2xl bg-surface2 p-4 text-sm text-soft">{tr("Chủ đề này đang được soạn. Bạn học các chủ đề khác trước nhé.", "Ce thème est en préparation.", "This topic is being prepared.")}</p>}
      {NHOM().map(([nhom, ten]) => {
        const ds = x.bai.filter((o) => o.bai.nhom === nhom);
        if (!ds.length) return null;
        return (
          <section key={nhom} className="rounded-3xl border border-solid border-line bg-surface p-3">
            <h3 className="m-0 mb-1 px-3 pt-1 text-sm font-extrabold uppercase tracking-wide text-soft">{ten}</h3>
            <ol className="m-0 grid list-none gap-1 p-0">{ds.map((o) => <DongBai key={o.bai.ma} o={o} onMo={onMoBai} />)}</ol>
          </section>
        );
      })}
    </div>
  );
}

function TrangBai({ o, hist, du, doiTuong, onBack, onMoBai, onDaDoc, onLuuTuDanhGia, onTiep }) {
  const [dangGhi, setDangGhi] = useState(false);
  const [loi, setLoi] = useState(false);
  // Khối gắn [TP] hoặc [JR] chỉ hiện cho bản học sinh đã chọn.
  const khoi = (o.bai.khoi || []).filter((k) => !k.doiTuong || k.doiTuong === doiTuong);
  const chiDoc = !o.baiTap.length && !o.bai.exam && khoi.length > 0;
  const daLamHet = o.baiTap.length > 0 && o.baiTap.every((e) => (hist[e.id]?.tries ?? 0) > 0);
  const xongDoc = async () => {
    setLoi(false); setDangGhi(true);
    try { if (chiDoc && !du.daDoc.has(o.bai.ma)) await onDaDoc(o.bai.ma); onTiep(); } catch { setLoi(true); } finally { setDangGhi(false); }
  };
  return (
    <div className="grid gap-4">
      <button type="button" onClick={onBack} className={`${nutPhu} justify-self-start`}><ChevronLeft size={17} /> {tr("Quay lại", "Retour", "Back")}</button>
      <h2 className="m-0 text-2xl font-extrabold text-ink">{o.bai.ten}</h2>
      {o.tt === "sapCo" && <p className="m-0 rounded-2xl bg-surface2 p-4 text-sm text-soft">{tr("Bài này đang được soạn và không chặn đường đi của bạn.", "Leçon en préparation, elle ne bloque pas la suite.", "This lesson is being prepared and doesn't block your path.")}</p>}
      {khoi.length > 0 && (
        <article className="rounded-3xl border border-solid border-line bg-surface p-5">
          {khoi.map((k, i) => <KhoiGT key={i} k={k} daLam={daLamHet} tuDanhGia={du.tuDanhGia[o.bai.ma]} onLuuTuDanhGia={(muc) => onLuuTuDanhGia(o.bai.ma, muc)} />)}
        </article>
      )}
      {o.baiTap.length > 0 && (
        <section className="rounded-3xl border border-solid border-line bg-surface p-3">
          <h3 className="m-0 mb-1 px-3 pt-1 text-sm font-extrabold uppercase tracking-wide text-soft">{tr("Bài tập", "Exercices", "Exercises")}</h3>
          <ol className="m-0 grid list-none gap-1 p-0">
            {o.baiTap.map((ex) => {
              const daLam = (hist[ex.id]?.tries ?? 0) > 0;
              const kem = daLam && tiLe(hist[ex.id]) !== null && tiLe(hist[ex.id]) + 1e-9 < 0.5;
              return (
                <li key={ex.id}>
                  <button type="button" onClick={() => onMoBai(ex)}
                    className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-3 py-2 text-left font-sans hover:bg-surface2">
                    <DauBai tt={daLam && !kem ? "xong" : "hienTai"} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-ink">{ex.title}</span>
                      <span className={`text-xs font-semibold ${kem ? "text-danger" : "text-soft"}`}>{kem ? tr("Làm lại để đi tiếp", "À refaire pour continuer", "Redo it to continue") : daLam ? tr("Đã làm", "Fait", "Done") : tr("Chưa làm", "À faire", "To do")}</span>
                    </span>
                    <span className="text-sm font-extrabold text-primary">{daLam ? tr("Làm lại", "Refaire", "Redo") : tr("Làm bài", "Commencer", "Start")}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      )}
      {o.bai.exam && (
        <p className="m-0 rounded-2xl bg-warn-soft p-4 text-sm text-ink">
          {tr("Bài kiểm tra này làm ở mục Thi thử, như một đề thi thật.", "Cette évaluation se passe dans Examens blancs.", "This test is taken in Mock exams.")}{" "}
          <Link to="/etudiant/examen" className="font-bold text-primary no-underline hover:underline">{tr("Vào Thi thử", "Aller aux examens blancs", "Go to mock exams")}</Link>
        </p>
      )}
      {(chiDoc || o.tt === "xong") && (
        <button type="button" onClick={xongDoc} disabled={dangGhi}
          className="inline-flex cursor-pointer items-center justify-center gap-1.5 justify-self-end rounded-2xl border-0 bg-primary px-5 py-3 font-sans text-sm font-extrabold text-on-primary">
          {chiDoc && !du.daDoc.has(o.bai.ma) ? tr("Đã đọc xong, học tiếp", "J'ai fini, continuer", "Done reading, continue") : tr("Học tiếp", "Continuer", "Continue")} <ArrowRight size={16} />
        </button>
      )}
      {loi && <p className="m-0 text-right text-sm font-bold text-danger">{tr("Chưa lưu được, bạn bấm lại nhé.", "Non enregistré, réessayez.", "Not saved, please try again.")}</p>}
    </div>
  );
}

export default function GiaoTrinhA1({ gt = GIAO_TRINH_A1, exercises, hist, biKhoa, laVip, onMoBai, duLieu, kiemTraThi }) {
  const [du, setDu] = useState(duLieu || null);
  const [loiDoc, setLoiDoc] = useState(null);
  const [dangLuu, setDangLuu] = useState(false);
  const [loiLuu, setLoiLuu] = useState(false);
  const [doiBan, setDoiBan] = useState(false);
  const [viTri, setViTri] = useState(() => { try { return JSON.parse(sessionStorage.getItem(KHOA_VI_TRI)) || { trang: "banDo" }; } catch { return { trang: "banDo" }; } });
  const di = (v) => { setViTri(v); try { sessionStorage.setItem(KHOA_VI_TRI, JSON.stringify(v)); } catch { /* bỏ qua */ } };

  useEffect(() => {
    if (duLieu) return undefined;
    let con = true;
    docGiaoTrinh(gt.cap).then((d) => { if (con) setDu(d); }).catch((e) => { if (con) setLoiDoc(e.message || "loi"); });
    return () => { con = false; };
  }, [duLieu, gt.cap]);

  const doiTuong = du?.hocVien?.doi_tuong || null;
  const r = useMemo(() => (du && doiTuong ? tienTrinhGiaoTrinh(gt, { exercises, hist, daDoc: du.daDoc, doiTuong, batDauTu: du.hocVien?.bat_dau_tu, kiemTraThi, biKhoa, laVip }) : null),
    [gt, exercises, hist, du, doiTuong, kiemTraThi, biKhoa, laVip]);

  /* Bài xếp lớp vừa làm xong mà chưa lưu điểm bắt đầu: tính theo bảng quy đổi rồi ghi (chỉ lần đầu). */
  const xl = r?.phan0.bai.find((o) => o.bai.loai === "xepLop");
  const canGhiBatDau = !!(xl?.xong && du?.hocVien && !du.hocVien.bat_dau_tu);
  useEffect(() => {
    if (!canGhiBatDau) return;
    const ex = xl.baiTap[0];
    const batDau = batDauTuDiem(ex ? tiLe(hist[ex.id]) : null);
    const ghi = duLieu ? Promise.resolve({ bat_dau_tu: batDau }) : datBatDau(gt.cap, batDau);
    ghi.then((h) => setDu((d) => ({ ...d, hocVien: { ...d.hocVien, bat_dau_tu: h.bat_dau_tu } }))).catch(() => {});
  }, [canGhiBatDau]); // eslint-disable-line react-hooks/exhaustive-deps

  const chonDoiTuong = async (ma) => {
    setLoiLuu(false); setDangLuu(true);
    try {
      const h = duLieu ? { doi_tuong: ma, bat_dau_tu: du.hocVien?.bat_dau_tu ?? null } : await datDoiTuong(gt.cap, ma);
      setDu((d) => ({ ...d, hocVien: { ...(d.hocVien || {}), doi_tuong: h.doi_tuong, bat_dau_tu: h.bat_dau_tu ?? d.hocVien?.bat_dau_tu ?? null } }));
      setDoiBan(false);
    } catch { setLoiLuu(true); } finally { setDangLuu(false); }
  };
  const daDoc = async (ma) => {
    if (!duLieu) await danhDauDoc(gt.cap, ma);
    setDu((d) => ({ ...d, daDoc: new Set([...d.daDoc, ma]) }));
  };
  const luuTdg = async (ma, muc) => {
    if (!duLieu) await luuTuDanhGia(gt.cap, ma, muc);
    setDu((d) => ({ ...d, tuDanhGia: { ...d.tuDanhGia, [ma]: muc } }));
  };

  if (loiDoc) {
    return (
      <div className="rounded-3xl border border-solid border-line bg-surface p-5 text-sm text-ink">
        {loiDoc === "CHUA_DANG_NHAP"
          ? tr("Đăng nhập để học giáo trình và lưu tiến độ của bạn.", "Connectez-vous pour suivre le parcours.", "Sign in to follow the course and save your progress.")
          : tr("Chưa đọc được tiến độ giáo trình của bạn. Bạn tải lại trang (Ctrl+F5) rồi thử lại nhé.", "Impossible de lire votre progression. Rechargez la page.", "Couldn't load your course progress. Please reload the page.")}
      </div>
    );
  }
  if (!du) return <p className="m-0 text-sm text-soft">{tr("Đang tải giáo trình…", "Chargement du parcours…", "Loading the course…")}</p>;
  if (!doiTuong || doiBan) return <ChonDoiTuong onChon={chonDoiTuong} dangLuu={dangLuu} loi={loiLuu} />;

  const timChuDe = (ma) => r.chang.flatMap((c) => c.chuDe).find((x) => x.cd.ma === ma);
  /* Mở một bài: bài khoá không mở, nói rõ phải làm gì trước (không disabled câm). */
  const [canhBao, setCanhBao] = [viTri.canhBao, (c) => di({ ...viTri, canhBao: c })];
  const moBai = (o) => {
    if (!moDuoc(o) && o.tt !== "sapCo") { phat("bam"); setCanhBao(o.bai.ma); return; }
    phat("bam"); di({ trang: "bai", ma: o.bai.ma, tu: viTri.trang === "chuDe" ? viTri.ma : null });
  };

  let noiDung;
  if (viTri.trang === "chuDe" && timChuDe(viTri.ma)) {
    noiDung = <TrangChuDe x={timChuDe(viTri.ma)} onBack={() => di({ trang: "banDo" })} onMoBai={moBai} />;
  } else if (viTri.trang === "bai" && r.timBai(viTri.ma)) {
    const o = r.timBai(viTri.ma);
    const ve = () => di(viTri.tu ? { trang: "chuDe", ma: viTri.tu } : { trang: "banDo" });
    noiDung = moDuoc(o) || o.tt === "sapCo"
      ? <TrangBai o={o} hist={hist} du={du} doiTuong={doiTuong} onBack={ve} onMoBai={(ex) => onMoBai?.(ex, o.bai.ma)} onDaDoc={daDoc} onLuuTuDanhGia={luuTdg}
          onTiep={() => { const sau = tienTrinhGiaoTrinh(gt, { exercises, hist, daDoc: new Set([...du.daDoc, o.bai.ma]), doiTuong, batDauTu: du.hocVien?.bat_dau_tu, kiemTraThi, biKhoa, laVip }).hienTai; di(sau ? { trang: "bai", ma: sau.bai.ma, tu: sau.noi.chuDe || null } : { trang: "banDo" }); }} />
      : <BanDo r={r} doiTuong={doiTuong} onDoiDoiTuong={() => setDoiBan(true)} onMoChuDe={(x) => di({ trang: "chuDe", ma: x.cd.ma })} onMoBai={moBai} />;
  } else {
    noiDung = <BanDo r={r} doiTuong={doiTuong} onDoiDoiTuong={() => setDoiBan(true)} onMoChuDe={(x) => { phat("bam"); di({ trang: "chuDe", ma: x.cd.ma }); }} onMoBai={moBai} />;
  }
  return (
    <div>
      {canhBao && r.hienTai && (
        <div role="status" className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl bg-warn-soft p-3 text-sm text-ink">
          <Lock size={16} className="shrink-0 text-warn" />
          <span className="flex-1">{tr("Bài này mở khi bạn học xong bài trước. Bài đang chờ bạn:", "Cette leçon s'ouvre après la précédente. Leçon en cours :", "This lesson opens after the previous one. Your current lesson:")} <strong>{r.hienTai.bai.ten}</strong></span>
          <button type="button" onClick={() => di({ trang: "bai", ma: r.hienTai.bai.ma, tu: r.hienTai.noi.chuDe || null })}
            className="cursor-pointer rounded-xl border-0 bg-primary px-3 py-1.5 font-sans text-xs font-extrabold text-on-primary">{tr("Tới bài đó", "Y aller", "Go there")}</button>
        </div>
      )}
      {noiDung}
    </div>
  );
}
