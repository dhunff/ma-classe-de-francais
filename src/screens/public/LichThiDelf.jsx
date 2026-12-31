import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, CalendarCheck, CalendarClock, CalendarX, Clock, MapPin, Mail, ExternalLink, Sparkles, Flag, ArrowRight, Compass } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { useSeo } from "../../shared/seo.js";
import { DOT_THI, LE_PHI, TRUNG_TAM, NGUON, DOI_CHIEU, NAM, PHI_MUON, CAP_THI, dotSapToi } from "../../content/lichThi.js";
import KhungCongKhai, { useVaoHoc, HeroCongKhai, DaiChonTrenHero, HienDan } from "./KhungCongKhai.jsx";

/* Trang công khai « Lịch thi DELF » (18/10; làm lại dạng Bento 21/12).
 * Dữ liệu ở content/lichThi.js, chép nguyên văn từ ifv.vn. Đếm ngược tính theo
 * ngày của MÁY người xem (ngày địa phương), không theo giờ máy chủ.
 * Bảng lệ phí: màn hình từ 640 px là bảng; hẹp hơn là thẻ hai cột, để cột
 * « Đăng ký muộn » không bao giờ bị cắt (390 px từng cắt mất chữ số cuối). */
const LOAI = () => [
  ["tp", tr("DELF–DALF (từ 18 tuổi)", "DELF–DALF tout public", "DELF–DALF (adults)")],
  ["junior", tr("DELF Junior (12–18 tuổi)", "DELF Junior (12–18 ans)", "DELF Junior (12–18)")],
  ["prim", tr("DELF Prim (7–11 tuổi)", "DELF Prim (7–11 ans)", "DELF Prim (7–11)")],
];

/* Vùng của từng thành phố có trong TRUNG_TAM. Thành phố mới chưa có ở đây thì chỉ hiện ở « Tất cả ». */
const VUNG_CUA = { "Hà Nội": "bac", "Hải Phòng": "bac", "Hạ Long": "bac", "Vinh": "trung", "Huế": "trung", "Đà Nẵng": "trung", "Nha Trang": "trung", "TP. Hồ Chí Minh": "nam" };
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

/* DELF Prim: trang không ghi ngày cụ thể (theo chủ dự án 31/12). */
function ThePrim() {
  return (
    <HienDan className="grid gap-5 rounded-[2rem] border border-solid border-line bg-surface p-6 shadow-sm sm:grid-cols-[auto_1fr] sm:items-start sm:p-7">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md"><CalendarClock size={26} /></span>
      <div className="min-w-0">
        <p className="m-0 text-xl font-extrabold text-ink">DELF Prim {NAM}</p>
        <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{tr("Thường tổ chức vào tháng 5 và tháng 11 hằng năm — ngày cụ thể sẽ cập nhật khi từng cơ sở Viện Pháp công bố chính thức.",
          "Sessions habituellement en mai et en novembre. Les dates précises seront ajoutées dès leur publication par chaque centre.",
          "Usually held in May and November. Exact dates will be added once each centre publishes them.")}</p>
      </div>
    </HienDan>
  );
}

/* Thẻ trạng thái đợt thi: sắp mở, đang mở, chờ ngày thi, hoặc năm nay đã hết đợt. */
function TheTrangThai({ ke, homNay }) {
  if (!ke) {
    return (
      <HienDan className="grid gap-5 rounded-[2rem] border border-solid border-line bg-surface p-6 shadow-sm sm:grid-cols-[auto_1fr] sm:items-start sm:p-7">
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
      </HienDan>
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
    <HienDan className="grid gap-5 rounded-[2rem] border border-solid border-line bg-surface p-6 shadow-sm lg:grid-cols-[auto_1fr_1fr] lg:items-start sm:p-7">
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
    </HienDan>
  );
}

export default function LichThiDelf({ lang, langs, onLang }) {
  const vao = useVaoHoc();
  const [loai, setLoai] = useState("tp");
  const [vung, setVung] = useState(null);
  const homNay = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }, []);

  useSeo({
    tieuDe: tr("Lịch thi DELF 2027, lệ phí thi DELF DALF tại Việt Nam | FRACILE", "Calendrier DELF DALF 2027 au Vietnam | FRACILE", "DELF DALF 2027 exam dates in Vietnam | FRACILE"),
    moTa: tr("Lịch thi DELF 2027 và DALF C1, C2 tại Việt Nam: hạn đăng ký, ngày thi từng cấp. Lệ phí thi DELF 2027 từ 1.750.000đ. Lịch thi DELF Junior 2027 và các trung tâm thi.",
      "Dates des sessions DELF et DALF 2027 au Vietnam : inscriptions, épreuves, tarifs, DELF Junior, centres d'examen.",
      "DELF and DALF 2027 sessions in Vietnam: registration, exam dates, fees, DELF Junior, test centres."),
    duongDan: "/lich-thi-delf",
    jsonLd: {
      "@context": "https://schema.org", "@type": "WebPage", name: "Lịch thi DELF 2027 và lệ phí thi DELF, DALF tại Việt Nam", inLanguage: "vi",
      description: "Lịch thi DELF 2027, lệ phí thi DELF 2027 và lịch thi DELF Junior 2027 tại Việt Nam.", temporalCoverage: String(NAM),
      url: "https://www.fracile.vn/lich-thi-delf", isBasedOn: NGUON,
      publisher: { "@type": "Organization", name: "FRACILE", url: "https://www.fracile.vn" },
    },
  });

  const dsLoai = DOT_THI.filter((d) => d.loai === loai);
  const chuoiHomNay = `${homNay.getFullYear()}-${String(homNay.getMonth() + 1).padStart(2, "0")}-${String(homNay.getDate()).padStart(2, "0")}`;
  const sapToi = dotSapToi(loai, chuoiHomNay);
  const daQua = dsLoai.filter((d) => !sapToi.includes(d));
  const ke = sapToi[0];
  const dsCap = CAP_THI[loai];
  const ngayCua = (cap) => dsLoai.map((d) => d.ngay[cap]).filter(Boolean);
  const dsNgay = (cap) => (!ngayCua(cap).length ? tr("Tháng 5 và tháng 11", "Mai et novembre", "May and November") : null) ?? ngayCua(cap).map((n) => (
    <span key={n} className={`mr-2 inline-block tabular-nums ${soNgay(n, homNay) < 0 ? "line-through opacity-60" : "font-bold text-ink"}`}>{ngayVN(n)}</span>
  ));
  const trungTam = TRUNG_TAM.filter(([tp]) => !vung || VUNG_CUA[tp] === vung);

  return (
    <KhungCongKhai heroToi lang={lang} langs={langs} onLang={onLang}>
      <HeroCongKhai Icon={Flag} cam="phap"
        nhan={tr("Cập nhật theo Viện Pháp Việt Nam", "D'après l'Institut français du Vietnam", "From the French Institute in Vietnam")}
        tieuDe={tr(`Lịch thi DELF ${NAM} & Lệ phí thi DELF, DALF`, `Calendrier & tarifs DELF, DALF ${NAM} au Vietnam`, `DELF & DALF ${NAM} dates and fees in Vietnam`)}
        moTa={tr("Ngày thi, hạn đăng ký và lệ phí theo bảng chính thức của Viện Pháp tại Việt Nam, cho DELF, DALF và DELF Junior.",
          "Dates, inscriptions et tarifs officiels de l'Institut français du Vietnam, DELF Junior compris.",
          "Official dates and fees of the French Institute in Vietnam, including DELF Junior.")}>
        <DaiChonTrenHero ds={LOAI()} chon={loai} onChon={setLoai} nhanNhom={tr("Đối tượng", "Public", "Audience")} />
      </HeroCongKhai>

      <main className="mx-auto max-w-7xl px-5 py-12">
        {loai === "prim" ? <ThePrim /> : <TheTrangThai key={loai} ke={ke} homNay={homNay} />}

        {/* Ghi chú miễn trừ bắt buộc (chủ dự án 31/12): giữ nguyên lời. */}
        <p role="note" className="m-0 mt-5 rounded-2xl border border-solid border-line bg-surface2 px-5 py-4 text-sm leading-relaxed text-ink [overflow-wrap:anywhere]">
          {tr("Lưu ý: Không phải mọi cơ sở khảo thí (Hà Nội, Huế, Đà Nẵng, TP.HCM – IDECAF/ĐH Sư phạm TP.HCM, Cần Thơ...) đều mở đủ cả 5 đợt trong năm. Vui lòng kiểm tra lịch mở đơn và lệ phí chính thức tại cổng đăng ký Viện Pháp tại Việt Nam (",
            "Attention : tous les centres (Hanoï, Hué, Da Nang, Hô Chi Minh-Ville – IDECAF / Université de pédagogie, Can Tho...) n'ouvrent pas les 5 sessions de l'année. Vérifiez les inscriptions et les tarifs officiels sur le site de l'Institut français du Vietnam (",
            "Note: not every test centre (Hanoi, Hue, Da Nang, HCMC – IDECAF / University of Education, Can Tho...) opens all 5 sessions in the year. Check official registration dates and fees on the French Institute in Vietnam site (")}
          <a href={NGUON} target="_blank" rel="noopener noreferrer" className="font-bold text-primary">{NGUON}</a>
          {tr(") trước khi nộp lệ phí.", ") avant de payer.", ") before you pay.")}
        </p>

        {dsLoai.length > 0 && (
          <section className="mt-12">
            <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink">{tr(`Hạn đăng ký từng đợt năm ${NAM}`, `Inscriptions ${NAM}`, `${NAM} registration periods`)}</h2>
            <ul className="m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {dsLoai.map((d) => (
                <li key={d.thang} className={`rounded-3xl border border-solid border-line bg-surface p-4 shadow-sm ${daQua.includes(d) ? "opacity-60" : ""}`}>
                  <p className="m-0 text-base font-extrabold text-ink">{tr("Đợt tháng", "Session de", "Session")} {d.thang}</p>
                  <p className="m-0 mt-1 text-sm tabular-nums text-soft">{ngayVN(d.mo)} → {ngayVN(d.dong)}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-12">
          <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink">{tr(`Lệ phí thi & ngày thi năm ${NAM}`, `Tarifs & dates ${NAM}`, `${NAM} fees & dates`)}</h2>
          <p className="m-0 mt-1 text-sm text-soft">{tr("Viện Pháp tại Việt Nam", "Institut français du Vietnam", "French Institute in Vietnam")}{daQua.length > 0 ? ` · ${tr("ngày gạch ngang là đợt đã qua", "dates barrées : sessions passées", "struck-through dates have passed")}` : ""}</p>

          {/* Từ 640 px: bảng */}
          <div className="mt-4 hidden overflow-hidden rounded-3xl border border-solid border-line bg-surface shadow-sm sm:block">
            <table className="w-full border-collapse text-sm">
              <thead><tr className="bg-surface2 text-left text-xs uppercase tracking-wider text-soft">
                <th className="px-4 py-3">{tr("Cấp", "Niveau", "Level")}</th>
                <th className="px-4 py-3">{tr("Ngày thi trong năm", "Dates", "Dates")}</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">{tr(`Lệ phí chuẩn ${NAM}`, `Tarif normal ${NAM}`, `Standard fee ${NAM}`)}</th>
                <th className="whitespace-nowrap px-4 py-3 text-right">{tr("Phí đăng ký muộn", "Tarif tardif", "Late fee")} (+{tien(PHI_MUON)})</th>
              </tr></thead>
              <tbody>
                {dsCap.map((cap) => (
                  <tr key={cap} className="border-0 border-t border-solid border-line">
                    <td className="px-4 py-3"><NhanCap cap={cap} /></td>
                    <td className="px-4 py-3 text-xs text-soft">{dsNgay(cap)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-bold tabular-nums text-ink">{LE_PHI[cap] ? tien(LE_PHI[cap][0]) : "–"}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-soft">{LE_PHI[cap] ? tien(LE_PHI[cap][1]) : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Dưới 640 px: mỗi cấp một thẻ hai cột */}
          <ul className="m-0 mt-4 grid list-none gap-3 p-0 sm:hidden">
            {dsCap.map((cap, i) => (
              <HienDan as="li" key={cap} tre={i * 55} className="rounded-3xl border border-solid border-line bg-surface p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <NhanCap cap={cap} />
                  <div className="min-w-0 flex-1 text-xs text-soft">{dsNgay(cap)}</div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="min-w-0 rounded-2xl bg-surface2 p-3">
                    <p className="m-0 text-[11px] font-bold text-soft">{tr(`Lệ phí chuẩn ${NAM}`, `Tarif normal ${NAM}`, `Standard fee ${NAM}`)}</p>
                    <p className="m-0 mt-0.5 text-sm font-extrabold tabular-nums text-ink">{LE_PHI[cap] ? tien(LE_PHI[cap][0]) : "–"}</p>
                  </div>
                  <div className="min-w-0 rounded-2xl bg-surface2 p-3">
                    <p className="m-0 text-[11px] font-bold text-soft">{tr("Phí đăng ký muộn", "Tarif tardif", "Late fee")} (+{tien(PHI_MUON)})</p>
                    <p className="m-0 mt-0.5 text-sm font-extrabold tabular-nums text-ink">{LE_PHI[cap] ? tien(LE_PHI[cap][1]) : "–"}</p>
                  </div>
                </div>
              </HienDan>
            ))}
          </ul>
        </section>

        {loai === "tp" && (
          <section className="mt-12">
            <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink">{tr("Các trung tâm thi DELF–DALF", "Centres d'examen", "Test centres")}</h2>
            <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1" role="group" aria-label={tr("Lọc theo vùng", "Filtrer par région", "Filter by region")}>
              {[[null, tr(`Tất cả (${TRUNG_TAM.length})`, `Tous (${TRUNG_TAM.length})`, `All (${TRUNG_TAM.length})`)], ...VUNG()].map(([ma, ten]) => (
                <button key={ma ?? "tat-ca"} type="button" aria-pressed={vung === ma} onClick={() => setVung(ma)}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full border border-solid px-4 py-1.5 font-sans text-sm font-extrabold transition-all ${vung === ma ? "border-primary bg-primary text-white shadow-md shadow-primary/25" : "border-line bg-surface text-ink hover:-translate-y-0.5 hover:border-primary/50"}`}>{ten}</button>
              ))}
            </div>
            <ul key={vung ?? "tat-ca"} className="m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {trungTam.map(([tp, ten, dc, email, thang], i) => (
                <HienDan as="li" key={ten + tp} tre={Math.min(i, 8) * 55} xucGiac className="min-w-0 rounded-3xl border border-solid border-line bg-surface p-5 shadow-sm">
                  <p className="m-0 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-primary"><MapPin size={14} className="shrink-0" />{tp}</p>
                  <p className="m-0 mt-1.5 text-base font-extrabold text-ink">{ten}</p>
                  <p className="m-0 mt-1 text-sm text-soft">{dc}</p>
                  <p className="m-0 mt-2 flex min-w-0 items-center gap-1.5 text-xs text-soft"><Mail size={12} className="shrink-0" /><span className="truncate">{email}</span></p>
                  <p className="m-0 mt-3 inline-flex rounded-full bg-surface2 px-2.5 py-1 text-xs font-bold text-ink">{tr("Tháng thi", "Mois", "Months")}: {thang ?? tr("hỏi trung tâm", "à confirmer", "ask the centre")}</p>
                </HienDan>
              ))}
            </ul>
          </section>
        )}

        <p className="m-0 mt-8 flex flex-wrap items-center gap-1.5 text-xs text-soft">
          {tr("Nguồn", "Source", "Source")}: <a href={NGUON} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-bold text-primary">ifv.vn <ExternalLink size={11} /></a>
          · {tr("đối chiếu ngày", "vérifié le", "checked on")} {DOI_CHIEU}. {tr("Luôn xác nhận lại với trung tâm trước khi nộp lệ phí.", "Confirmez toujours auprès du centre.", "Always confirm with the centre.")}
        </p>

        <HienDan className="relative mt-12 overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-primary to-sky-500 p-6 text-white shadow-[0_20px_50px_rgba(37,99,235,0.28)] sm:p-8">
          <span aria-hidden className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-white/10" />
          <div className="relative grid gap-5 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="min-w-0">
              <p className="m-0 text-xl font-extrabold leading-snug sm:text-2xl">{tr("Thi thử trước khi đóng lệ phí", "Faites un examen blanc avant de vous inscrire", "Take a mock exam before you pay")}</p>
              <p className="m-0 mt-2 text-sm text-white/85">{tr("Đề DELF A1 đến DALF C1 đủ bốn kỹ năng, chấm theo thang và ngưỡng đạt chính thức. Đề 1 mỗi trình độ miễn phí.", "Sujets DELF A1 à DALF C1, notés comme à l'examen. Sujet 1 gratuit.", "DELF A1 to DALF C1 papers, scored like the real exam. Paper 1 is free.")}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to={vao ? "/etudiant/examen" : "/login?dang-ky=1"} className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-extrabold text-primary no-underline shadow-lg transition-transform hover:-translate-y-0.5"><Sparkles size={15} /> {tr("Thi thử miễn phí", "Essai gratuit", "Free mock exam")}</Link>
              <Link to="/grille-delf" className="inline-flex items-center gap-2 rounded-2xl border border-solid border-white/40 px-5 py-2.5 text-sm font-bold text-white no-underline transition-colors hover:bg-white/10">Grille DELF <ArrowRight size={15} /></Link>
            </div>
          </div>
        </HienDan>
      </main>
    </KhungCongKhai>
  );
}
