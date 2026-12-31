import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, CalendarCheck, CalendarClock, CalendarX, Clock, MapPin, Mail, ExternalLink, Sparkles, Flag, ArrowRight, Compass, ChevronDown, Wallet } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { useSeo } from "../../shared/seo.js";
import { DOT_THI, LE_PHI, NGUON, DOI_CHIEU, NAM, PHI_MUON, CAP_THI, dotSapToi, DOT_TCF, LE_PHI_TCF, NGUON_TCF, NGUON_CAMPUS, TCF_CACH_NGAY, locTrungTam } from "../../content/lichThi.js";
import KhungCongKhai, { useVaoHoc, HeroCongKhai, DaiChonTrenHero } from "./KhungCongKhai.jsx";
import { useGiaGoi, tien as tienGoi } from "./muaGoiVip.jsx";

/* Trang công khai « Lịch thi DELF » (18/10; làm lại dạng Bento 21/12).
 * Dữ liệu ở content/lichThi.js, chép nguyên văn từ ifv.vn. Đếm ngược tính theo
 * ngày của MÁY người xem (ngày địa phương), không theo giờ máy chủ.
 * Bảng lệ phí: màn hình từ 640 px là bảng; hẹp hơn là thẻ hai cột, để cột
 * « Đăng ký muộn » không bao giờ bị cắt (390 px từng cắt mất chữ số cuối). */
const MUC = () => [
  ["tp", "DELF–DALF"],
  ["jp", "DELF Junior / Prim"],
  ["tcf", `TCF ${NAM}`],
  ["phi", tr(`Lệ phí ${NAM}`, `Tarifs ${NAM}`, `Fees ${NAM}`)],
];

const VUNG = () => [
  ["bac", tr("Miền Bắc", "Nord", "North")],
  ["trung", tr("Miền Trung", "Centre", "Centre")],
  ["nam", tr("Miền Nam", "Sud", "South")],
];

/* Màu nhãn từng cấp (mã màu trình độ, viết cứng có chủ ý như LEVEL_COLORS). */
const MAU_CAP = { "A1.1": "from-teal-400 to-emerald-500", A1: "from-emerald-500 to-green-600", A2: "from-sky-500 to-blue-600", B1: "from-indigo-500 to-violet-600", B2: "from-fuchsia-500 to-purple-600", C1: "from-orange-500 to-rose-600", C2: "from-rose-600 to-red-700" };
function NhanCap({ cap }) {
  return <span className={`inline-grid min-w-[2.75rem] place-items-center rounded-xl bg-gradient-to-br px-2 py-1 text-xs font-extrabold text-white shadow-sm ${MAU_CAP[cap] ?? "from-slate-500 to-slate-600"}`}>{cap}</span>;
}

const ngayVN = (s) => { const [y, m, d] = s.split("-"); return `${d}/${m}/${y}`; };
const soNgay = (s, homNay) => Math.round((new Date(`${s}T00:00:00`) - homNay) / 86400000);
const tien = (n) => `${n.toLocaleString("vi-VN")} đ`;

function NhanConLai({ n }) {
  if (n < 0) return null;
  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold tabular-nums ${n <= 7 ? "bg-danger-soft text-danger" : "bg-primary-soft text-primary"}`}>
      {n === 0 ? tr("hôm nay", "aujourd'hui", "today") : tr(`còn ${n} ngày`, `J-${n}`, `${n} days left`)}
    </span>
  );
}

/* Thẻ trạng thái đợt thi: sắp mở, đang mở, chờ ngày thi, hoặc năm nay đã hết đợt. */
function TheTrangThai({ ke, homNay }) {
  if (!ke) {
    return (
      <div className="grid gap-5 rounded-[2rem] border border-solid border-line bg-surface p-6 shadow-sm sm:grid-cols-[auto_1fr] sm:items-start sm:p-7">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-slate-500 to-slate-700 text-white shadow-md"><CalendarX size={26} /></span>
        <div className="min-w-0">
          <span className="inline-flex rounded-full bg-surface2 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-soft">{tr(`Các đợt năm ${NAM} đã qua`, `Sessions ${NAM} terminées`, `${NAM} sessions are over`)}</span>
          <p className="m-0 mt-2 text-xl font-extrabold text-ink">{tr(`Lịch thi năm ${NAM + 1} sẽ cập nhật sau`, `Le calendrier ${NAM + 1} sera ajouté prochainement`, `The ${NAM + 1} calendar will be added soon`)}</p>
          <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{tr("Trang sẽ cập nhật khi có lịch chính thức. Năm 2027, đợt đầu mở đăng ký từ giữa tháng 2: còn đủ thời gian luyện đề trước khi đăng ký.",
            "La page sera mise à jour dès la publication. En 2027, les premières inscriptions ouvraient mi-février.",
            "This page will update once published. In 2027, the first registration opened in mid-February.")}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/decouvrir/entrainement" className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-extrabold text-white no-underline shadow-md shadow-primary/30">{tr("Bắt đầu luyện ngay", "Commencer à s'entraîner", "Start practising")} <ArrowRight size={15} /></Link>
            <Link to="/ngu-phap/xep-trinh-do" className="inline-flex items-center gap-2 rounded-2xl border border-solid border-line bg-surface px-4 py-2.5 text-sm font-bold text-ink no-underline"><Compass size={15} /> {tr("Xem mình đang ở trình độ nào", "Tester mon niveau", "Check my level")}</Link>
          </div>
        </div>
      </div>
    );
  }
  const dMo = soNgay(ke.mo, homNay), dDong = soNgay(ke.dong, homNay);
  const [Icon, nen, nhan, moTa] = dMo > 0
    ? [CalendarClock, "from-sky-500 to-blue-600", tr("Sắp mở đăng ký", "Inscriptions bientôt", "Opening soon"),
      dMo === 1 ? tr("Mở đăng ký từ ngày mai.", "Ouverture demain.", "Opens tomorrow.") : tr(`Mở đăng ký sau ${dMo} ngày.`, `Ouverture dans ${dMo} jours.`, `Opens in ${dMo} days.`)]
    : dDong >= 0
      ? [CalendarCheck, "from-emerald-500 to-green-600", tr("Đang mở đăng ký", "Inscriptions ouvertes", "Registration open"), null]
      : [CalendarDays, "from-amber-500 to-orange-600", tr("Đã đóng đăng ký, chờ ngày thi", "Inscriptions closes", "Registration closed"),
        tr("Đăng ký muộn cần Phòng Khảo thí đồng ý.", "Inscription tardive sur accord du service.", "Late registration needs approval.")];
  return (
    <div className="grid gap-5 rounded-[2rem] border border-solid border-line bg-surface p-6 shadow-sm lg:grid-cols-[auto_1fr_1fr] lg:items-start sm:p-7">
      <span className={`grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-md ${nen}`}><Icon size={26} /></span>
      <div className="min-w-0">
        <span className="inline-flex rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-primary">{nhan}</span>
        <p className="m-0 mt-2 text-xl font-extrabold text-ink">{tr("Đợt tháng", "Session de", "Session")} {ke.thang}</p>
        <p className="m-0 mt-1 text-sm font-bold text-ink">{tr("Đăng ký", "Inscriptions", "Registration")}: <span className="tabular-nums">{ngayVN(ke.mo)} → {ngayVN(ke.dong)}</span></p>
        <p className="m-0 mt-1 flex flex-wrap items-center gap-1.5 text-xs text-soft">
          <Clock size={12} /> {moTa ?? <>{tr("Hạn chót", "Clôture", "Closes")} <NhanConLai n={dDong} /></>}
        </p>
      </div>
      <div className="min-w-0 rounded-2xl bg-surface2 p-4">
        <p className="m-0 text-xs font-bold text-soft">{tr("Ngày thi theo cấp", "Épreuves par niveau", "Exam date by level")}</p>
        <ul className="m-0 mt-2 grid list-none gap-1.5 p-0">
          {Object.entries(ke.ngay).map(([cap, n]) => (
            <li key={cap} className="flex flex-wrap items-center gap-2 text-sm text-ink">
              <NhanCap cap={cap} /><span className="tabular-nums">{ngayVN(n)}</span><NhanConLai n={soNgay(n, homNay)} />
            </li>
          ))}
        </ul>
      </div>
      <ThuTruocKhiThi ke={ke} homNay={homNay} />
    </div>
  );
}

/* Thẻ đếm ngược: khách tới bài xếp trình độ vì đó là bài duy nhất làm trọn được khi chưa có tài khoản (kho luyện và đề thi
 * đều đòi đăng nhập lúc bắt đầu làm). Người đã đăng nhập vào thẳng phòng thi thử. */
const noiKiemTra = (vao) => (vao
  ? ["/etudiant/examen", tr("Làm đề thi thử miễn phí", "Faire un examen blanc gratuit", "Take a free mock exam")]
  : ["/ngu-phap/xep-trinh-do", tr("Kiểm tra trình độ miễn phí", "Tester mon niveau gratuitement", "Check my level for free")]);
const noiThi = (vao) => (vao ? "/etudiant/examen" : "/login?dang-ky=1");

function ThuTruocKhiThi({ ke, homNay }) {
  const [den, chu] = noiKiemTra(useVaoHoc());
  const n = Object.values(ke.ngay).map((x) => soNgay(x, homNay)).filter((x) => x >= 0).sort((a, b) => a - b)[0];
  const th = ke.thang.slice(0, 2);
  return (
    <div className="-mx-6 -mb-6 flex flex-col gap-3 rounded-b-[2rem] border-0 border-t border-solid border-line bg-primary-soft px-6 py-4 sm:-mx-7 sm:-mb-7 sm:px-7 lg:col-span-3 lg:flex-row lg:items-center lg:justify-between">
      <p className="m-0 text-sm font-bold leading-relaxed text-ink">{n === 0
        ? tr(`Hôm nay là ngày thi đợt tháng ${th}. Chúc bạn làm bài tốt!`, `C'est le jour de l'épreuve (session ${th}). Bon courage !`, `Today is exam day (session ${th}). Good luck!`)
        : tr(`Còn ${n} ngày tới kỳ thi đợt tháng ${th}. Kiểm tra trình độ trước khi đóng lệ phí?`, `Plus que ${n} jours avant la session ${th}. Et si vous testiez votre niveau avant de payer ?`, `${n} days until the ${th} session. Check your level before you pay?`)}</p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link to={den} className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-primary px-4 text-sm font-extrabold text-on-primary no-underline shadow-md shadow-primary/30"><Sparkles size={15} /> {chu}</Link>
        <Link to="/grille-delf" className="inline-flex min-h-[44px] items-center gap-1 text-sm font-bold text-primary no-underline hover:underline">{tr("Xem thang chấm Grille", "Voir la grille de notation", "See the scoring grid")} <ArrowRight size={14} /></Link>
      </div>
    </div>
  );
}

const H2 = "m-0 text-2xl font-extrabold tracking-tight text-ink";
const KHUNG = "rounded-3xl border border-solid border-line bg-surface shadow-sm";

/* Nhãn một đợt DELF. `ke`: đợt gần nhất chưa mở đăng ký. */
function nhanDot(d, ke, homNay) {
  if (Object.values(d.ngay).every((n) => soNgay(n, homNay) < 0)) return [tr("Đã thi", "Passée", "Over"), "bg-surface2 text-soft"];
  if (soNgay(d.dong, homNay) < 0) return [tr("Đã đóng ĐK", "Closes", "Closed"), "bg-surface2 text-soft"];
  if (soNgay(d.mo, homNay) <= 0) return [tr("Đang mở", "Ouvertes", "Open"), "bg-ok-soft text-ok"];
  return d === ke ? [tr("Sắp mở ĐK", "Bientôt", "Opening soon"), "bg-primary-soft text-primary"] : [tr("Sắp tới", "À venir", "Upcoming"), "bg-surface2 text-soft"];
}

/* Ngày thi từng cấp. Từ 768 px là bảng cấp × đợt, hẹp hơn là mỗi cấp một thẻ với nhãn tháng trên từng ngày. */
function BangNgayThi({ loai, ds, ke, homNay }) {
  const qua = (n) => soNgay(n, homNay) < 0;
  const ngan = (n) => ngayVN(n).slice(0, 5);
  return (
    <>
      <div className={`${KHUNG} mt-3 hidden overflow-hidden md:block`}>
        <table className="w-full border-collapse text-sm">
          <thead><tr className="bg-surface2 text-xs text-soft">
            <th scope="col" className="px-4 py-3 text-left">{tr("Cấp", "Niveau", "Level")}</th>
            {ds.map((d) => <th key={d.thang} scope="col" className={`px-3 py-3 text-center ${d === ke ? "bg-primary text-on-primary" : ""}`}>{tr("Đợt", "Session", "Session")} {d.thang.slice(0, 2)}{d === ke && <span className="block text-[11px] font-bold">{tr("gần nhất", "prochaine", "next")}</span>}</th>)}
          </tr></thead>
          <tbody>
            {CAP_THI[loai].map((cap) => (
              <tr key={cap} className="border-0 border-t border-solid border-line">
                <th scope="row" className="px-4 py-3 text-left"><NhanCap cap={cap} /></th>
                {ds.map((d) => <td key={d.thang} className={`whitespace-nowrap px-3 py-3 text-center tabular-nums ${d === ke ? "bg-primary-soft" : ""} ${qua(d.ngay[cap]) ? "text-soft line-through" : "font-bold text-ink"}`}>{ngayVN(d.ngay[cap])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="m-0 mt-3 grid list-none gap-3 p-0 md:hidden">
        {CAP_THI[loai].map((cap) => (
          <li key={cap} className={`${KHUNG} grid grid-cols-[auto_1fr] items-start gap-3 p-4`}>
            <NhanCap cap={cap} />
            <ul className="m-0 flex min-w-0 list-none flex-wrap gap-2 p-0">
              {ds.map((d) => (
                <li key={d.thang} className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs tabular-nums ${qua(d.ngay[cap]) ? "bg-surface2 text-soft line-through" : d === ke ? "bg-primary font-extrabold text-on-primary" : "bg-surface2 font-bold text-ink"}`}>{tr("T", "M", "M")}{Number(d.thang.slice(0, 2))}: {ngan(d.ngay[cap])}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </>
  );
}

/* Một loại DELF: đếm ngược tới đợt gần nhất, hạn đăng ký từng đợt, ngày thi theo cấp. */
function MucDelf({ loai, ten, homNay }) {
  const chuoiHomNay = `${homNay.getFullYear()}-${String(homNay.getMonth() + 1).padStart(2, "0")}-${String(homNay.getDate()).padStart(2, "0")}`;
  const ds = DOT_THI.filter((d) => d.loai === loai);
  const sapToi = dotSapToi(loai, chuoiHomNay);
  const coQua = sapToi.length < ds.length;
  const keMo = sapToi.find((d) => soNgay(d.mo, homNay) > 0);
  return (
    <section>
      <h2 className={H2}>{ten}</h2>
      <div className="mt-4"><TheTrangThai ke={sapToi[0]} homNay={homNay} /></div>
      <h3 className="m-0 mt-8 text-lg font-extrabold text-ink">{tr(`Hạn đăng ký từng đợt năm ${NAM}`, `Inscriptions ${NAM}`, `${NAM} registration periods`)}</h3>
      <ul className={`m-0 mt-3 grid list-none gap-3 p-0 ${ds.length === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-5"}`}>
        {ds.map((d) => {
          const [nhan, mau] = nhanDot(d, keMo, homNay);
          return (
            <li key={d.thang} className={`${KHUNG} min-w-0 p-4 ${ds.length === 5 ? "sm:max-lg:last:col-span-2" : ""}`}>
              <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${mau}`}>{nhan}</span>
              <p className="m-0 mt-2 text-base font-extrabold text-ink">{tr("Đợt tháng", "Session de", "Session")} {d.thang}</p>
              <p className="m-0 mt-1 text-sm tabular-nums text-soft"><span className="whitespace-nowrap">{ngayVN(d.mo)} →</span> <span className="whitespace-nowrap">{ngayVN(d.dong)}</span></p>
            </li>
          );
        })}
      </ul>
      <h3 className="m-0 mt-8 text-lg font-extrabold text-ink">{tr(`Ngày thi từng cấp năm ${NAM}`, `Dates des épreuves ${NAM}`, `${NAM} exam dates by level`)}</h3>
      {coQua && <p className="m-0 mt-1 text-sm text-soft">{tr("Ngày gạch ngang là đợt đã qua.", "Dates barrées : sessions passées.", "Struck-through dates have passed.")}</p>}
      <BangNgayThi loai={loai} ds={ds} ke={sapToi[0]} homNay={homNay} />
    </section>
  );
}

/* Một đợt TCF: ngày thi khác nhau theo thành phố; trạng thái đăng ký tính theo hôm nay. */
function TheTcf({ d, homNay, lop = "", ngang = false }) {
  const dMo = soNgay(d.mo, homNay), dDong = soNgay(d.dong, homNay);
  const daThi = d.noi.every(([n]) => soNgay(n, homNay) < 0);
  const [nhan, mau] = daThi ? [tr("Đã thi", "Session passée", "Session over"), "bg-surface2 text-soft"]
    : dDong < 0 ? [tr("Đã hết hạn đăng ký", "Inscriptions closes", "Registration closed"), "bg-surface2 text-soft"]
      : dMo > 0 ? [tr(`Mở đăng ký sau ${dMo} ngày`, `Ouverture dans ${dMo} j`, `Opens in ${dMo} days`), "bg-primary-soft text-primary"]
        : [dDong === 0 ? tr("Hôm nay là hạn chót", "Dernier jour", "Last day") : tr(`Đang mở, còn ${dDong} ngày`, `Ouvertes, J-${dDong}`, `Open, ${dDong} days left`), "bg-ok-soft text-ok"];
  const [y, m] = d.noi[0][0].split("-");
  return (
    <li className={`${KHUNG} min-w-0 p-5 ${lop} ${ngang ? "md:grid md:grid-cols-2 md:items-center md:gap-6" : ""}`}>
      <div><span className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${mau}`}>{nhan}</span>
      <p className="m-0 mt-2 text-base font-extrabold text-ink">{tr("Đợt tháng", "Session de", "Session")} {m}/{y}</p>
      <p className="m-0 mt-1 text-sm text-soft">{tr("Đăng ký", "Inscriptions", "Registration")}: <span className="tabular-nums">{ngayVN(d.mo)} → {ngayVN(d.dong)}</span></p></div>
      <ul className={`m-0 mt-3 grid list-none gap-2 rounded-2xl bg-surface2 p-3 ${ngang ? "md:mt-0" : ""}`}>
        {d.noi.map(([n, noi]) => (
          <li key={n} className="text-sm text-ink"><span className="font-extrabold tabular-nums">{ngayVN(n)}</span> <span className="text-soft">· {noi.join(", ")}</span></li>
        ))}
      </ul>
    </li>
  );
}

/* 5 đợt TCF TP: 3 thẻ trên, 2 thẻ dưới kéo rộng. 4 đợt Canada: 2 × 2. IRN: một thẻ ngang. */
const LUOI_TCF = {
  tp: ["md:grid-cols-2 lg:grid-cols-6", (i) => (i < 3 ? "lg:col-span-2" : i === 4 ? "md:max-lg:col-span-2 lg:col-span-3" : "lg:col-span-3")],
  canada: ["md:grid-cols-2", () => ""],
  irn: ["", () => ""],
};

function MucTcf({ homNay, xemLePhi }) {
  const nhom = [
    ["tp", tr(`TCF Tout Public (TCF TP) ${NAM}`, `TCF tout public ${NAM}`, `TCF Tout Public ${NAM}`),
      tr("Mới có lịch nửa đầu năm. Các đợt nửa cuối năm sẽ cập nhật khi Campus France Việt Nam công bố.", "Seul le premier semestre est publié. La suite sera ajoutée dès sa publication par Campus France Vietnam.", "Only the first half of the year is published. Later sessions will be added once Campus France Vietnam announces them.")],
    ["canada", `TCF Canada ${NAM}`, null],
    ["irn", `TCF IRN ${NAM}`, null],
  ];
  return (
    <section>
      <h2 className={H2}>{tr(`Lịch thi TCF ${NAM}`, `Calendrier TCF ${NAM}`, `TCF ${NAM} dates`)}</h2>
      <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{tr(`Giữa hai lần thi TCF bất kỳ phải cách nhau tối thiểu ${TCF_CACH_NGAY} ngày.`, `Un délai minimum de ${TCF_CACH_NGAY} jours est exigé entre deux TCF, quels qu'ils soient.`, `You must wait at least ${TCF_CACH_NGAY} days between any two TCF tests.`)}</p>
      {nhom.map(([ma, ten, ghiChu]) => (
        <div key={ma} className="mt-8">
          <h3 className="m-0 text-lg font-extrabold text-ink">{ten}</h3>
          {ghiChu && <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{ghiChu}</p>}
          <ul className={`m-0 mt-3 grid list-none grid-cols-1 gap-3 p-0 ${LUOI_TCF[ma][0]}`}>
            {DOT_TCF.filter((d) => d.loai === ma).map((d, i) => <TheTcf key={d.noi[0][0]} d={d} homNay={homNay} lop={LUOI_TCF[ma][1](i)} ngang={ma === "irn"} />)}
          </ul>
        </div>
      ))}
      <div className={`${KHUNG} mt-10 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between`}>
        <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink"><Wallet size={16} className="text-primary" /> TCF TP {tr("từ", "à partir de", "from")} <b className="whitespace-nowrap tabular-nums">{tien(LE_PHI_TCF.tpQcm)}</b> <span aria-hidden>·</span> TCF Canada <b className="whitespace-nowrap tabular-nums">{tien(LE_PHI_TCF.canada)}</b></p>
        <button type="button" onClick={xemLePhi} className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-primary-soft px-4 font-sans text-sm font-extrabold text-primary">{tr("Xem bảng lệ phí chi tiết", "Voir tous les tarifs", "See all fees")} <ArrowRight size={15} /></button>
      </div>
    </section>
  );
}

function LePhiDelf() {
  return (
    <section>
      <h2 className={H2}>{tr(`Lệ phí thi DELF, DALF ${NAM}`, `Tarifs DELF, DALF ${NAM}`, `DELF, DALF ${NAM} fees`)}</h2>
      <p className="m-0 mt-1 text-sm text-soft">{tr("Đăng ký muộn phải được Phòng Khảo thí đồng ý.", "L'inscription tardive est soumise à l'accord du service des examens.", "Late registration needs the exam office's approval.")}</p>
      <div className={`${KHUNG} mt-4 overflow-hidden`}>
        <table className="w-full border-collapse text-sm">
          <thead><tr className="bg-surface2 text-xs text-soft">
            <th className="px-3 py-3 text-left sm:px-4">{tr("Cấp", "Niveau", "Level")}</th>
            <th className="px-2 py-3 text-right sm:px-4">{tr(`Lệ phí chuẩn ${NAM}`, `Tarif normal ${NAM}`, `Standard fee ${NAM}`)}</th>
            <th className="px-3 py-3 text-right sm:px-4">{tr("Phí đăng ký muộn", "Tarif tardif", "Late fee")} <span className="whitespace-nowrap">(+{tien(PHI_MUON)})</span></th>
          </tr></thead>
          <tbody>
            {Object.entries(LE_PHI).map(([cap, [chuan, muon]]) => (
              <tr key={cap} className="border-0 border-t border-solid border-line">
                <td className="px-3 py-3 sm:px-4"><NhanCap cap={cap} />{NHOM_CAP[cap] && <span className="mt-1 block text-[11px] text-soft sm:ml-3 sm:mt-0 sm:inline">{NHOM_CAP[cap]}</span>}</td>
                <td className="whitespace-nowrap px-2 py-3 text-right font-bold tabular-nums text-ink sm:px-4">{tien(chuan)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-soft sm:px-4">{tien(muon)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
const NHOM_CAP = { "A1.1": "Prim", A1: "TP / Junior / Prim", A2: "TP / Junior / Prim", B1: "TP / Junior", B2: "TP / Junior", C1: "Tout Public", C2: "Tout Public" };

function LePhiTcf() {
  const p = LE_PHI_TCF;
  const dong = [
    [tr("TCF TP: trắc nghiệm (bắt buộc)", "TCF TP : QCM (obligatoire)", "TCF TP: multiple choice (required)"), tien(p.tpQcm)],
    [tr("TCF TP: phần Viết (tự chọn, bắt buộc với hồ sơ DAP)", "TCF TP : expression écrite (facultative, obligatoire pour la DAP)", "TCF TP: writing (optional, required for a DAP application)"), `+${tien(p.tpViet)}`],
    [tr("TCF TP: phần Nói (tự chọn)", "TCF TP : expression orale (facultative)", "TCF TP: speaking (optional)"), `+${tien(p.tpNoi)}`],
    [tr("TCF Canada (trọn bộ 4 kỹ năng)", "TCF Canada (4 épreuves)", "TCF Canada (all 4 skills)"), tien(p.canada)],
    ["TCF IRN", tien(p.irn)],
  ];
  return (
    <section>
      <h2 className={H2}>{tr(`Lệ phí thi TCF ${NAM}`, `Tarifs TCF ${NAM}`, `TCF ${NAM} fees`)}</h2>
      <dl className={`${KHUNG} m-0 mt-4 overflow-hidden`}>
        {dong.map(([ten, gia], i) => (
          <div key={ten} className={`flex items-center justify-between gap-4 px-4 py-3 text-sm ${i ? "border-0 border-t border-solid border-line" : ""}`}>
            <dt className="text-ink">{ten}</dt><dd className="m-0 whitespace-nowrap font-bold tabular-nums text-ink">{gia}</dd>
          </div>
        ))}
      </dl>
      <p className="m-0 mt-3 text-sm leading-relaxed text-soft">{tr(`TCF-DAP cũ đã bãi bỏ: hồ sơ DAP dùng TCF TP kèm phần Viết, tổng ${tien(p.tpQcm + p.tpViet)}.`,
        `L'ancien TCF-DAP n'existe plus : pour la DAP, passez le TCF TP avec l'expression écrite, soit ${tien(p.tpQcm + p.tpViet)} au total.`,
        `The old TCF-DAP no longer exists: DAP applicants take the TCF TP plus writing, ${tien(p.tpQcm + p.tpViet)} in total.`)}</p>
    </section>
  );
}

/* Số đề DELF, DALF đang công khai, đếm trên database ngày 31/12/2026: A1 3, A2 3, B1 6, B2 6, C1 3. */
const SO_DE = 21;

function DoiChieuGia() {
  const den = noiThi(useVaoHoc());
  const g = useGiaGoi().find((x) => x.goi === "VIP_90D");
  if (!g) return null;
  const b1 = LE_PHI.B1[0], b2 = LE_PHI.B2[0];
  const tram = (n) => Math.round((g.gia / n) * 100);
  const trieu = (n, l) => (n / 1e6).toLocaleString(l, { maximumFractionDigits: 2 });
  const gia = <b className="whitespace-nowrap text-primary">{tienGoi(g.gia)}</b>, pc = `${tram(b2)}–${tram(b1)}`;
  return (
    <div className="mt-5 flex flex-col gap-4 rounded-3xl border border-solid border-primary/40 bg-primary-soft p-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8 sm:p-6">
      <p className="m-0 text-sm leading-relaxed text-ink sm:text-base">{tr(
        <>Lệ phí thi DELF B1–B2 năm {NAM} đã tăng lên {trieu(b1, "vi-VN")} – {trieu(b2, "vi-VN")} triệu mỗi lần. Gói ôn thi 3 tháng trên FRACILE chỉ {gia} (khoảng {pc}% lệ phí thi), giúp bạn luyện {SO_DE} đề DELF, DALF và được AI chấm Viết, Nói trước khi vào phòng thi.</>,
        <>En {NAM}, le DELF B1–B2 coûte désormais de {trieu(b1, "fr-FR")} à {trieu(b2, "fr-FR")} millions de dongs par passage. Trois mois sur FRACILE coûtent {gia} (environ {pc} % des frais) : {SO_DE} sujets DELF, DALF et une correction IA de l'écrit et de l'oral avant le jour J.</>,
        <>In {NAM}, DELF B1–B2 fees rose to {trieu(b1, "en-US")} – {trieu(b2, "en-US")} million VND per attempt. Three months on FRACILE cost {gia} (about {pc}% of the fee): {SO_DE} DELF, DALF papers plus AI marking for writing and speaking before exam day.</>)}</p>
      <div className="flex shrink-0 flex-wrap gap-3">
        <Link to="/bang-gia" className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-primary px-4 text-sm font-extrabold text-on-primary no-underline">{tr("Xem bảng giá các gói", "Voir les formules", "See plans")} <ArrowRight size={15} /></Link>
        <Link to={den} className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-solid border-primary/40 bg-surface px-4 text-sm font-bold text-primary no-underline">{tr("Thi thử miễn phí", "Examen blanc gratuit", "Free mock exam")}</Link>
      </div>
    </div>
  );
}

/* Trung tâm thi, dùng chung cho mọi mục; ngoài mục DELF–DALF thì thu gọn sẵn. */
function TrungTamThi({ muc, mo, onMo, refKhung }) {
  const [vung, setVung] = useState(null);
  const n = locTrungTam(null).length;
  return (
    <section ref={refKhung} className="mt-12 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={H2}>{tr("Các trung tâm thi", "Centres d'examen", "Test centres")}</h2>
        {muc !== "tp" && <button type="button" aria-expanded={mo} aria-controls="ds-trung-tam" onClick={() => onMo(!mo)} className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl border border-solid border-line bg-surface px-4 font-sans text-sm font-bold text-ink">{mo ? tr("Thu gọn", "Réduire", "Collapse") : tr("Xem địa chỉ, email", "Voir adresses et e-mails", "Show addresses and emails")} <ChevronDown size={16} className={mo ? "rotate-180" : ""} /></button>}
      </div>
      <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{muc === "tcf"
        ? tr("Danh sách trung tâm thi DELF–DALF. Thành phố có thi TCF ghi ở từng đợt phía trên; hãy hỏi trung tâm trước khi đăng ký.", "Centres DELF–DALF. Les villes du TCF sont indiquées à chaque session ci-dessus : renseignez-vous avant de vous inscrire.", "DELF–DALF centres. TCF cities are listed with each session above; check with the centre before registering.")
        : tr("Tháng thi ghi ở đây là của DELF–DALF Tout Public. DELF Junior, DELF Prim: hỏi trung tâm.", "Les mois indiqués concernent le DELF–DALF tout public. DELF Junior et Prim : contactez le centre.", "Months shown are for DELF–DALF Tout Public. For DELF Junior and Prim, ask the centre.")}</p>
      <div id="ds-trung-tam" hidden={!mo}>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap" role="group" aria-label={tr("Lọc theo vùng", "Filtrer par région", "Filter by region")}>
          {[[null, tr(`Tất cả (${n})`, `Tous (${n})`, `All (${n})`)], ...VUNG()].map(([ma, ten]) => (
            <button key={ma ?? "tat-ca"} type="button" aria-pressed={vung === ma} onClick={() => setVung(ma)}
              className={`cursor-pointer whitespace-nowrap rounded-full border border-solid px-4 py-2 font-sans text-sm font-extrabold ${vung === ma ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink hover:border-primary/50"}`}>{ten}</button>
          ))}
        </div>
        <ul className={`m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-2 ${locTrungTam(vung).length % 3 ? "" : "lg:grid-cols-3"}`}>
          {locTrungTam(vung).map(([tp, ten, dc, email, thang]) => (
            <li key={ten + tp} className="min-w-0 rounded-3xl border border-solid border-line bg-surface p-5 shadow-sm">
              <p className="m-0 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-primary"><MapPin size={14} className="shrink-0" />{tp}</p>
              <p className="m-0 mt-1.5 text-base font-extrabold text-ink">{ten}</p>
              <p className="m-0 mt-1 text-sm text-soft">{dc}</p>
              <a href={`mailto:${email}`} className="mt-1 inline-flex min-h-[36px] max-w-full items-center gap-1.5 text-sm font-bold text-primary no-underline hover:underline"><Mail size={14} className="shrink-0" /><span className="min-w-0 [overflow-wrap:anywhere]">{email}</span></a>
              <p className="m-0 mt-2"><span className="inline-flex rounded-full bg-surface2 px-2.5 py-1 text-xs font-bold text-ink">{tr("Tháng thi", "Mois", "Months")}: {thang ?? tr("hỏi trung tâm", "à confirmer", "ask the centre")}</span></p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* Banner cuối trang, có ở cả bốn mục; TCF có lời và nút riêng. */
function BannerCuoi({ muc }) {
  const vao = useVaoHoc();
  const [tieuDe, mo, a, b] = muc === "tcf"
    ? [tr("Đang phân vân giữa TCF và DELF B2?", "Vous hésitez entre le TCF et le DELF B2 ?", "Torn between the TCF and DELF B2?"),
      tr("Làm bài xếp trình độ để biết mình đang ở đâu trước khi chọn kỳ thi và đóng lệ phí.", "Testez votre niveau avant de choisir l'examen et de payer.", "Check your level before choosing an exam and paying."),
      ["/ngu-phap/xep-trinh-do", tr("Làm bài xếp trình độ miễn phí", "Test de niveau gratuit", "Free placement test"), Compass],
      vao ? ["/etudiant/examen", tr("Xem đề DELF B2", "Voir les sujets DELF B2", "See DELF B2 papers")] : ["/decouvrir/entrainement?exam=delf&level=B2", tr("Xem bài luyện DELF B2", "Voir les exercices DELF B2", "See DELF B2 practice")]]
    : [tr("Thi thử trước khi đóng lệ phí", "Faites un examen blanc avant de vous inscrire", "Take a mock exam before you pay"),
      tr("Đề DELF A1 đến DALF C1 đủ bốn kỹ năng, chấm theo thang và ngưỡng đạt chính thức. Đề 1 mỗi trình độ miễn phí khi có tài khoản.", "Sujets DELF A1 à DALF C1, notés comme à l'examen. Sujet 1 gratuit avec un compte.", "DELF A1 to DALF C1 papers, scored like the real exam. Paper 1 is free with an account."),
      [noiThi(vao), tr("Làm thử 1 đề miễn phí", "Faire un sujet gratuit", "Try one paper free"), Sparkles], ["/grille-delf", tr("Xem Grille DELF", "Voir la grille DELF", "See the DELF grid")]];
  const IconA = a[2];
  return (
    <div className="relative mt-12 overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-primary to-sky-500 p-6 text-white shadow-[0_20px_50px_rgba(37,99,235,0.28)] sm:p-8">
      <span aria-hidden className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-white/10" />
      <div className="relative grid gap-5 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="min-w-0">
          <p className="m-0 text-xl font-extrabold leading-snug sm:text-2xl">{tieuDe}</p>
          <p className="m-0 mt-2 text-sm text-white/85">{mo}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to={a[0]} className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-white px-5 text-sm font-extrabold text-primary no-underline shadow-lg"><IconA size={15} /> {a[1]}</Link>
          <Link to={b[0]} className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-solid border-white/40 px-5 text-sm font-bold text-white no-underline hover:bg-white/10">{b[1]} <ArrowRight size={15} /></Link>
        </div>
      </div>
    </div>
  );
}

export default function LichThiDelf({ lang, langs, onLang }) {
  const [muc, setMuc] = useState("tp");
  const [moTT, setMoTT] = useState(false);
  const khungTT = useRef(null), dauMuc = useRef(null);
  const toiTrungTam = () => { setMoTT(true); requestAnimationFrame(() => khungTT.current?.scrollIntoView({ block: "start" })); };
  const xemLePhi = () => { setMuc("phi"); requestAnimationFrame(() => dauMuc.current?.scrollIntoView({ block: "start" })); };
  const homNay = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }, []);

  useSeo({
    tieuDe: tr("Lịch thi DELF 2027, lịch thi TCF 2027, lệ phí thi DELF 2027 | FRACILE", "Calendrier DELF, DALF et TCF 2027 au Vietnam | FRACILE", "DELF, DALF and TCF 2027 dates in Vietnam | FRACILE"),
    moTa: tr("Lịch thi DELF 2027, DALF và DELF Junior tại Việt Nam: hạn đăng ký, ngày thi từng cấp. Lệ phí thi DELF 2027 từ 1.750.000đ. Lịch thi TCF 2027: TCF TP, TCF Canada.",
      "Dates DELF, DALF, DELF Junior et TCF 2027 au Vietnam : inscriptions, épreuves, tarifs, centres d'examen.",
      "DELF, DALF, DELF Junior and TCF 2027 in Vietnam: registration, exam dates, fees, test centres."),
    duongDan: "/lich-thi-delf",
    jsonLd: {
      "@context": "https://schema.org", "@type": "WebPage", name: "Lịch thi DELF 2027, lịch thi TCF 2027 và lệ phí thi tại Việt Nam", inLanguage: "vi",
      description: "Lịch thi DELF 2027, lệ phí thi DELF 2027, lịch thi DELF Junior 2027 và lịch thi TCF 2027 tại Việt Nam.", temporalCoverage: String(NAM),
      url: "https://www.fracile.vn/lich-thi-delf", isBasedOn: [NGUON, NGUON_TCF],
      publisher: { "@type": "Organization", name: "FRACILE", url: "https://www.fracile.vn" },
    },
  });

  return (
    <KhungCongKhai heroToi lang={lang} langs={langs} onLang={onLang}>
      <HeroCongKhai Icon={Flag} cam="phap"
        nhan={tr("Cập nhật theo Viện Pháp Việt Nam", "D'après l'Institut français du Vietnam", "From the French Institute in Vietnam")}
        tieuDe={tr(`Lịch thi DELF ${NAM}, TCF ${NAM} & Lệ phí thi`, `Calendrier & tarifs DELF, DALF, TCF ${NAM}`, `DELF, DALF & TCF ${NAM} dates and fees`)}
        moTa={tr("Ngày thi, hạn đăng ký và lệ phí theo bảng chính thức của Viện Pháp tại Việt Nam, cho DELF, DALF, DELF Junior, DELF Prim và TCF.",
          "Dates, inscriptions et tarifs officiels de l'Institut français du Vietnam, DELF Junior, DELF Prim et TCF compris.",
          "Official dates and fees of the French Institute in Vietnam, including DELF Junior, DELF Prim and TCF.")}>
        <DaiChonTrenHero luoi ds={MUC()} chon={muc} onChon={setMuc} nhanNhom={tr("Kỳ thi", "Examen", "Exam")} />
      </HeroCongKhai>

      <main ref={dauMuc} className="mx-auto max-w-7xl scroll-mt-16 px-5 py-12">
        {muc !== "phi" && <button type="button" onClick={toiTrungTam} className="mb-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-solid border-line bg-surface px-4 font-sans text-sm font-bold text-primary"><MapPin size={15} /> {tr("Tra địa chỉ trung tâm thi", "Trouver un centre d'examen", "Find a test centre")}</button>}
        {/* Dựng đủ bốn mục rồi ẩn mục không chọn: HTML dựng sẵn có cả TCF và lệ phí cho công cụ tìm kiếm. */}
        <div hidden={muc !== "tp"}>
          <MucDelf loai="tp" ten={tr(`Lịch thi DELF–DALF Tout Public ${NAM} (từ 18 tuổi)`, `DELF–DALF tout public ${NAM}`, `DELF–DALF Tout Public ${NAM} (adults)`)} homNay={homNay} />
        </div>
        <div hidden={muc !== "jp"}>
          <MucDelf loai="junior" ten={tr(`Lịch thi DELF Junior ${NAM} (12–18 tuổi)`, `DELF Junior ${NAM} (12–18 ans)`, `DELF Junior ${NAM} (ages 12–18)`)} homNay={homNay} />
          <div className="mt-14"><MucDelf loai="prim" ten={tr(`Lịch thi DELF Prim ${NAM} (7–11 tuổi)`, `DELF Prim ${NAM} (7–11 ans)`, `DELF Prim ${NAM} (ages 7–11)`)} homNay={homNay} /></div>
        </div>
        <div hidden={muc !== "tcf"}><MucTcf homNay={homNay} xemLePhi={xemLePhi} /></div>
        <div hidden={muc !== "phi"}><LePhiDelf /><DoiChieuGia /><div className="mt-12"><LePhiTcf /></div></div>
        <TrungTamThi muc={muc} mo={muc === "tp" || moTT} onMo={setMoTT} refKhung={khungTT} />

        {/* Ghi chú miễn trừ bắt buộc (chủ dự án 31/12): giữ nguyên lời. */}
        <p role="note" className="m-0 mt-10 rounded-2xl border border-solid border-line bg-surface2 px-5 py-4 text-sm leading-relaxed text-ink [overflow-wrap:anywhere]">
          {tr("Lưu ý: Không phải mọi cơ sở khảo thí (Hà Nội, Huế, Đà Nẵng, TP.HCM – IDECAF/ĐH Sư phạm TP.HCM, Cần Thơ...) đều mở đủ tất cả các đợt trong năm và số chỗ TCF có hạn. Vui lòng kiểm tra lịch mở đơn và lệ phí chính thức tại Viện Pháp Việt Nam (",
            "Attention : tous les centres (Hanoï, Hué, Da Nang, Hô Chi Minh-Ville – IDECAF / Université de pédagogie, Can Tho...) n'ouvrent pas toutes les sessions de l'année et les places au TCF sont limitées. Vérifiez les inscriptions et les tarifs officiels auprès de l'Institut français du Vietnam (",
            "Note: not every test centre (Hanoi, Hue, Da Nang, HCMC – IDECAF / University of Education, Can Tho...) opens every session of the year, and TCF places are limited. Check official registration dates and fees with the French Institute in Vietnam (")}
          <a href={NGUON} target="_blank" rel="noopener noreferrer" className="font-bold text-primary">{NGUON}</a>
          {tr(") hoặc ", ") ou de ", ") or ")}
          <a href={NGUON_CAMPUS} target="_blank" rel="noopener noreferrer" className="font-bold text-primary">{tr("Campus France Việt Nam", "Campus France Vietnam", "Campus France Vietnam")}</a>
          {tr(" trước khi đóng lệ phí.", " avant de payer.", " before you pay.")}
        </p>

        <p className="m-0 mt-8 flex flex-wrap items-center gap-1.5 text-xs text-soft">
          {tr("Nguồn", "Source", "Source")}: <a href={NGUON} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-primary">ifv.vn <ExternalLink size={11} /></a>, <a href={NGUON_TCF} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-primary">{tr("trang TCF", "page TCF", "TCF page")} <ExternalLink size={11} /></a>
          · {tr("đối chiếu ngày", "vérifié le", "checked on")} {DOI_CHIEU}. {tr("Luôn xác nhận lại với trung tâm trước khi nộp lệ phí.", "Confirmez toujours auprès du centre.", "Always confirm with the centre.")}
        </p>

        <BannerCuoi muc={muc} />
      </main>
    </KhungCongKhai>
  );
}
