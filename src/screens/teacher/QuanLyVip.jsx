import React, { useEffect, useMemo, useState } from "react";
import { Crown } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { VIP, SANG_LAP, vipConHan } from "../../shared/vip.js";
import { taiDanhMucGoi } from "../../shared/goiVipMay.js";
import ThanhToanTreo from "./ThanhToanTreo.jsx";
import { fmtPrice } from "../../shared/access.js";
import { tr } from "../../shared/i18n.jsx";
import { THE_NEN, OMau, MAU_O } from "../../shared/TheNoiDung.jsx";
import { O_TimNhanh } from "../../shared/TheQuanTri.jsx";
import { khongDau, taiCsv, TabDem, NutXuatCsv, TieuDeCot, usePhanTrang } from "./bangDungChung.jsx";

/* Quản lý gói VIP (07/10). Học sinh mua qua SePay thì tự gia hạn (118);
 * khung này cho giáo viên xem ai đang VIP, tới ngày nào, và tự gia hạn/thu
 * hồi khi cần (trả tiền mặt, tặng, sửa sai). Mọi lần gia hạn đi qua
 * gv_gia_han_vip (122) nên vẫn có dòng trong vip_giao_dich.
 * 13/12 (chủ dự án): cùng khuôn bảng Thống kê / Theo dõi học sinh (bangDungChung.jsx).
 * Prop `thu` = dữ liệu giả cho /preview.html, khi đó nút gia hạn/thu hồi không gọi máy chủ. */
const ngay = (d) => new Date(d).toLocaleDateString("vi-VN");
const NGAY = 86400000;
/* Số ngày gia hạn tay. Mặc định là đúng gói đang bán (VIP.ngay); máy chủ nhận 1 đến 366 ngày. */
const SO_NGAY = [...new Set([7, VIP.ngay, 90, 365])].sort((a, b) => a - b);

export default function QuanLyVip({ thu, thuTreo = [], onDoiTreo }) {
  const [ds, setDs] = useState(thu ?? null);
  const [loi, setLoi] = useState("");
  const [tim, setTim] = useState("");
  const [dang, setDang] = useState(null);
  const [loc, setLoc] = useState("vip");
  const [sx, setSx] = useState({ cot: "han", tang: true });
  const [soNgay, setSoNgay] = useState({});   // id → số ngày đang chọn; lưu xong thì về mặc định
  const [moi, setMoi] = useState(10);
  const [trang, setTrang] = useState(1);

  const tai = () => { if (thu) return; supabase.from("profiles").select("id, name, display_name, vip_den").eq("role", "eleve").order("name")
    .then(({ data, error }) => { if (error) setLoi(error.message); else setDs(data ?? []); }); };
  const [suat, setSuat] = useState(thu ? 12 : null);   // số suất Founding Member đã nhận (327)
  useEffect(() => { if (!thu) taiDanhMucGoi().then(() => setSuat(SANG_LAP.daNhan)); }, [thu]);
  useEffect(() => { tai(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const bayGio = Date.now();
  const tatCa = useMemo(() => (ds ?? []).map((p) => {
    const den = p.vip_den ? Date.parse(p.vip_den) : 0;
    return { ...p, ten: p.name || p.display_name || "", den, con: vipConHan(p.vip_den), han: den || -1, conLai: den > bayGio ? Math.ceil((den - bayGio) / NGAY) : -1 };
  }), [ds, bayGio]);
  const nhom = {
    vip: (p) => p.con,
    tat: () => true,
    sap: (p) => p.con && p.conLai <= 7,
    het: (p) => !p.con && p.den > 0,
    chua: (p) => !p.den,
  };
  const dem = Object.fromEntries(Object.entries(nhom).map(([k, f]) => [k, tatCa.filter(f).length]));
  const tabs = [
    ["vip", tr("Đang VIP", "VIP actifs", "Active VIP"), "ok"],
    ["tat", tr("Tất cả", "Tous", "All")],
    ["sap", tr("Sắp hết hạn ≤ 7 ngày", "Expire sous 7 j", "Expiring ≤ 7 d"), "warn"],
    ["het", tr("Đã hết hạn", "Expirés", "Expired"), "danger"],
    ["chua", tr("Chưa VIP", "Jamais VIP", "Never VIP")],
  ];
  const loc_ = useMemo(() => {
    const k = khongDau(tim.trim());
    const d = tatCa.filter(nhom[loc]).filter((p) => !k || khongDau(`${p.name} ${p.display_name ?? ""}`).includes(k));
    return [...d].sort((a, b) => {
      if (sx.cot !== "ten" && (a[sx.cot] < 0) !== (b[sx.cot] < 0)) return a[sx.cot] < 0 ? 1 : -1; // không có hạn luôn xuống cuối
      const r = sx.cot === "ten" ? a.ten.localeCompare(b.ten, "vi") : a[sx.cot] - b[sx.cot];
      return (sx.tang ? r : -r) || a.ten.localeCompare(b.ten, "vi");
    });
  }, [tatCa, tim, loc, sx]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setTrang(1); }, [loc, tim, sx]);
  const { trongTrang, thanh } = usePhanTrang(loc_, trang, setTrang, moi, setMoi);

  const goi = async (p, fn, args) => {
    if (thu) return;
    setDang(p.id); setLoi("");
    const { data, error } = await supabase.rpc(fn, args);
    setDang(null);
    if (error || !data?.ok) { setLoi(tr(`Không lưu được cho ${p.name}: ${error?.message ?? data?.ma ?? tr("lỗi", "erreur", "error")}`, `Non enregistré pour ${p.name} : ${error?.message ?? data?.ma ?? tr("lỗi", "erreur", "error")}`, `Couldn't save for ${p.name}: ${error?.message ?? data?.ma ?? tr("lỗi", "erreur", "error")}`)); return; }
    setSoNgay((m) => { const n = { ...m }; delete n[p.id]; return n; });
    tai();
  };
  const xuat = (d, k) => taiCsv([
    [tr("Học sinh", "Élève", "Student"), tr("Biệt danh", "Pseudo", "Nickname"), tr("Trạng thái", "Statut", "Status"), tr("VIP đến", "VIP jusqu'au", "VIP until"), tr("Còn lại (ngày)", "Jours restants", "Days left")],
    ...d.map((p) => [p.name || "", p.display_name || "", p.con ? "VIP" : p.den ? tr("Hết hạn", "Expiré", "Expired") : tr("Chưa VIP", "Pas VIP", "Not VIP"), p.den ? ngay(p.den) : "", p.con ? p.conLai : ""]),
  ], `fracile_vip_${k}_${new Date().toISOString().slice(0, 10)}.csv`);

  const o = "border-0 border-b border-solid border-line px-3 py-2";
  const Cot = (p) => <TieuDeCot sx={sx} setSx={setSx} {...p} />;

  return (
    <section className={`${THE_NEN} min-w-0 p-4`}>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <OMau mau={MAU_O.cam} Icon={Crown} className="h-9 w-9 !rounded-xl [&>svg]:h-4 [&>svg]:w-4" />
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-base font-extrabold text-ink">{tr("Gói VIP", "Offre VIP", "VIP plan")}</h2>
          <p className="m-0 text-xs text-soft">{fmtPrice(VIP.gia)} / {VIP.ngay} {tr("ngày", "jours", "days")}{suat != null && ` · Founding Member ${suat}/${SANG_LAP.tran}`}{ds ? "" : ` · ${tr("Đang tải…", "Chargement…", "Loading…")}`}</p>
        </div>
        <O_TimNhanh value={tim} onChange={setTim} placeholder={tr("Tìm học sinh…", "Rechercher un élève…", "Search a student…")} className="w-full sm:w-56" />
        <NutXuatCsv lua={[[tr("Theo bộ lọc đang chọn", "Selon le filtre actuel", "Current filter"), loc_.length, () => xuat(loc_, "loc")], [tr("Toàn bộ danh sách", "Toute la liste", "Whole list"), tatCa.length, () => xuat(tatCa, "tat-ca")]]} />
      </div>
      {loi && <p className="m-0 mb-3 text-sm font-semibold text-danger">{loi}</p>}
      <ThanhToanTreo thu={thu ? thuTreo : undefined} onDoi={onDoiTreo} />
      <TabDem tabs={tabs} loc={loc} setLoc={setLoc} dem={dem} />

      <div className="max-h-[520px] overflow-auto rounded-xl border border-solid border-line">
        <table className="w-full min-w-[720px] border-collapse">
          <thead><tr>
            <Cot cot="ten" ghim>{tr("Học sinh", "Élève", "Student")}</Cot>
            <Cot>{tr("Trạng thái", "Statut", "Status")}</Cot>
            <Cot cot="han">{tr("Hạn VIP", "Échéance", "Expiry")}</Cot>
            <Cot cot="conLai">{tr("Còn lại", "Restant", "Left")}</Cot>
            <Cot><span className="sr-only">{tr("Hành động", "Action", "Action")}</span></Cot>
          </tr></thead>
          <tbody>
            {trongTrang.map((p) => (
              <tr key={p.id} className="group transition-colors duration-150 hover:bg-surface2">
                <td className={o + " sticky left-0 z-[5] bg-surface transition-colors duration-150 group-hover:bg-surface2"}>
                  <span className="flex items-center gap-2.5">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary-soft text-[12px] font-extrabold text-primary">{p.ten.charAt(0).toUpperCase()}</span>
                    {/* Tên thật trước, biệt danh trong ngoặc (23/10, theo chủ dự án). */}
                    <span className="max-w-[220px] truncate text-[13.5px] font-bold text-ink">
                      {p.ten}{p.display_name && p.name && p.display_name !== p.name && <span className="font-normal text-soft"> ({p.display_name})</span>}
                    </span>
                  </span>
                </td>
                <td className={o}>
                  {p.con ? <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-ok-soft px-2.5 py-0.5 text-[12px] font-bold text-ok"><Crown size={12} />VIP</span>
                    : p.den ? <span className="whitespace-nowrap rounded-full bg-danger-soft px-2.5 py-0.5 text-[12px] font-bold text-danger">{tr("Hết hạn", "Expiré", "Expired")}</span>
                    : <span className="whitespace-nowrap rounded-full bg-surface2 px-2.5 py-0.5 text-[12px] font-semibold text-soft">{tr("Chưa VIP", "Pas VIP", "Not VIP")}</span>}
                </td>
                <td className={o + " whitespace-nowrap text-[13px] text-ink [font-variant-numeric:tabular-nums]"}>{p.den ? ngay(p.den) : <span className="text-soft">—</span>}</td>
                <td className={o + " whitespace-nowrap text-[13px] [font-variant-numeric:tabular-nums]"}>
                  {p.con ? <span className={p.conLai <= 7 ? "font-bold text-warn" : "text-ink"}>{tr(`${p.conLai} ngày`, `${p.conLai} j`, `${p.conLai} d`)}</span> : <span className="text-soft">—</span>}
                </td>
                <td className={o + " whitespace-nowrap text-right"}>
                  <span className="inline-flex items-center gap-1.5">
                  <select value={soNgay[p.id] ?? VIP.ngay} disabled={dang === p.id} onChange={(e) => setSoNgay({ ...soNgay, [p.id]: Number(e.target.value) })}
                    aria-label={tr(`Số ngày gia hạn cho ${p.ten}`, `Jours à ajouter pour ${p.ten}`, `Days to add for ${p.ten}`)}
                    className="h-7 cursor-pointer rounded-lg border border-solid border-line bg-surface px-1.5 font-sans text-xs font-semibold text-ink outline-none focus:border-primary disabled:opacity-50">
                    {SO_NGAY.map((n) => <option key={n} value={n}>{tr(`${n} ngày`, `${n} jours`, `${n} days`)}</option>)}
                  </select>
                  <button type="button" disabled={dang === p.id} onClick={() => goi(p, "gv_gia_han_vip", { p_user: p.id, p_so_ngay: soNgay[p.id] ?? VIP.ngay })}
                    className="h-7 cursor-pointer rounded-lg border-0 bg-primary px-2.5 font-sans text-xs font-bold text-on-primary disabled:opacity-50">
                    + {tr("Gia hạn", "Prolonger", "Extend")}
                  </button>
                  {p.con && (
                    <button type="button" disabled={dang === p.id}
                      onClick={() => { if (window.confirm(tr(`Thu hồi VIP của ${p.name}? Hạn còn lại sẽ mất.`, `Retirer le VIP de ${p.name} ? Les jours restants seront perdus.`, `Revoke ${p.name}'s VIP? The remaining days will be lost.`))) goi(p, "gv_thu_hoi_vip", { p_user: p.id }); }}
                      className="h-7 cursor-pointer rounded-lg border border-solid border-line bg-surface px-2.5 font-sans text-xs font-bold text-soft hover:text-danger disabled:opacity-50">
                      {tr("Thu hồi", "Retirer", "Revoke")}
                    </button>
                  )}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {ds && !loc_.length && <p className="m-0 py-6 text-center text-sm text-soft">{tr("Không có học sinh nào khớp bộ lọc.", "Aucun élève ne correspond.", "No student matches.")}</p>}
      </div>
      {thanh}
    </section>
  );
}
