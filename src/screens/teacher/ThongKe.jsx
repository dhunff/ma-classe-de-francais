/* Màn Thống kê của giáo viên — dựng lại 13/12 (gộp « Tổng quan 7 ngày » và « Từ đầu tới nay »
   thành một bảng có bộ lọc thời gian; trước đó là ThongKe 24/09 + TongQuanHoatDong 02/10).

   NGUỒN SỐ LIỆU: bảng `attempts` (giáo viên đọc mọi lượt nhờ policy `attempts_teacher_read`).
   Không có số minh hoạ nào ở đây (CLAUDE.md, quy tắc 1); dữ liệu giả để xem bố cục đi qua
   prop `thu`, chỉ /preview.html dùng.

   Định nghĩa (giữ như hai màn cũ):
     Học sinh hoạt động  ← người có ít nhất một lượt trong kỳ (hệ thống không ghi lượt đăng nhập).
     Thời gian học TB    ← attempts.giay_lam (đo từ 27/09, migration 106); lượt cũ không có thì bỏ.
     Điểm trung bình     ← score/max của lượt đã chấm (max > 0).
     Tỷ lệ hoàn thành    ← lượt có finished_at / mọi lượt đã mở (bỏ dở chủ yếu từ thi thử).
   Kỳ trước = kỳ cùng độ dài ngay trước đó; kỳ trước bằng 0 thì KHÔNG in phần trăm.

   ĐỒNG BỘ GOOGLE SHEETS TỰ ĐỘNG: máy chủ ghi (Edge Function dong-bo-sheets → Apps Script, ghi
   ĐÈ ba tab Tong_quan, Ket_qua_hoc_sinh, Chi_tiet_luot_lam nên không bao giờ trùng dòng).
   Trình duyệt chỉ quyết KHI NÀO gọi: lúc mở trang nếu có lượt mới hơn lần đồng bộ cuối, và khi
   trang đang mở thì cứ 60 giây hỏi lượt mới nhất; có lượt mới thì chờ 8 giây yên (gom nhiều học
   sinh nộp cùng lúc) rồi mới tải lại + đồng bộ. Không mở trang thì không có gì tự chạy: muốn
   đồng bộ cả khi không ai mở cần một lịch chạy ở máy chủ. Lỗi thì DỪNG tự động tới khi bấm
   « Thử lại », để một cấu hình hỏng không gọi máy chủ mỗi phút. */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ReferenceLine,
} from "recharts";
import {
  Activity, Clock, Award, CheckCircle2, TrendingUp, TrendingDown, Minus, Download, Loader2, RefreshCw,
  ExternalLink, Search, ArrowUpDown, X, Medal, AlertTriangle, Radar as RadarIcon, ChartPie, ChartColumn, Users,
} from "lucide-react";
import { C } from "../../shared/tokens.js";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang, { NUT_DAI } from "../../shared/DaiDauTrang.jsx";
import { THE_NEN, OMau, MAU_O, DauThe } from "../../shared/TheNoiDung.jsx";

const NGUONG_DAT = 50;
const NGAY = 86400000;
const K_AUTO = "mcf-tk-tu-dong", K_LUC = "mcf-tk-dong-bo-luc", K_URL = "mcf-tk-sheet-url";

const bangDiem = () => [
  { ten: tr("Giỏi (≥ 80 %)", "Très bien (≥ 80 %)", "Excellent (≥ 80%)"), tu: 80, mau: C.ok },
  { ten: tr("Khá (60–79 %)", "Bien (60–79 %)", "Good (60–79%)"), tu: 60, mau: C.primary },
  { ten: tr("Đạt (50–59 %)", "Réussi (50–59 %)", "Pass (50–59%)"), tu: 50, mau: C.warn },
  { ten: tr("Chưa đạt (< 50 %)", "Non réussi (< 50 %)", "Fail (< 50%)"), tu: -1, mau: C.danger },
];
const tb = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const pct = (v) => (v == null ? "—" : `${Math.round(v)} %`);
const dauNgay = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const gio = (t) => new Date(t).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
const hopThoai = {
  contentStyle: { background: C.surface, border: `1px solid ${C.line}`, borderRadius: 12, color: C.ink, fontSize: 12.5, boxShadow: "0 8px 24px -12px rgba(0,0,0,.25)" },
  itemStyle: { color: C.ink }, labelStyle: { color: C.soft, fontWeight: 700 },
};
const THE = `${THE_NEN} min-w-0 p-4 sm:p-5`;
const NUT = "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-solid border-line bg-surface px-3 py-2 font-sans text-[13px] font-bold text-ink transition-colors duration-150 hover:bg-surface2";

async function taiDuLieu() {
  const a = await supabase.from("attempts")
    .select("user_id, exercise_id, mode, started_at, finished_at, score, max, giay_lam")
    .order("started_at", { ascending: true });
  if (a.error) return { loi: a.error.message, luot: [], bai: {} };
  const ids = [...new Set(a.data.map((r) => r.exercise_id).filter(Boolean))];
  const e = ids.length ? await supabase.from("exercises").select("id, title, skills").in("id", ids) : { data: [] };
  return { luot: a.data, bai: Object.fromEntries((e.data ?? []).map((x) => [x.id, x])) };
}

export default function ThongKe({ accounts = [], thu = null, onTaiLai }) {
  const [duLieu, setDuLieu] = useState(thu);
  const [ky, setKy] = useState(7);          // 7 | 30 | 0 (từ đầu tới nay)
  const [chon, setChon] = useState(null);   // học sinh đang xem nhanh

  const napLai = useCallback(async () => {
    if (thu) return thu;
    const d = await taiDuLieu(); setDuLieu(d); return d;
  }, [thu]);
  useEffect(() => { if (!thu) napLai(); }, [thu, napLai]);

  const tk = useMemo(() => duLieu && tinh(duLieu, accounts, ky), [duLieu, accounts, ky]);
  const dongBo = useDongBo({ tat: !!thu, duLieu, napLai });

  return (
    <div className="grid gap-4 font-sans">
      <ThanhCongCu ky={ky} setKy={setKy} dongBo={dongBo} tk={tk} accounts={accounts} bai={duLieu?.bai} onTaiLai={onTaiLai} />
      {duLieu?.loi && (
        <div className="rounded-2xl bg-danger-soft p-4 text-sm text-danger">
          {tr("Không đọc được lượt làm bài:", "Impossible de lire les tentatives :", "Couldn't load attempts:")} {duLieu.loi}
        </div>
      )}
      {!tk ? <Khung /> : (
        <>
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">
            <Kpi i={0} icon={Activity} mau={MAU_O.xanh} nhan={tr("Học sinh hoạt động", "Élèves actifs", "Active students")}
              so={tk.nay.hoatDong} xu={phanTram(tk.nay.hoatDong, tk.truoc?.hoatDong)}
              phu={tr(`trên ${accounts.length} học sinh của lớp`, `sur ${accounts.length} élèves`, `out of ${accounts.length} students`)} />
            <Kpi i={1} icon={Clock} mau={MAU_O.tim} nhan={tr("Thời gian học TB", "Temps moyen", "Avg. study time")}
              so={tk.nay.phut == null ? "—" : tr(`${Math.round(tk.nay.phut)} phút`, `${Math.round(tk.nay.phut)} min`, `${Math.round(tk.nay.phut)} min`)}
              xu={tk.nay.phut == null ? null : phanTram(tk.nay.phut, tk.truoc?.phut)}
              phu={tk.nay.soGio ? tr(`mỗi lượt, tính trên ${tk.nay.soGio} lượt có đo giờ`, `par tentative, sur ${tk.nay.soGio} tentatives mesurées`, `per attempt, over ${tk.nay.soGio} timed attempts`) : tr("Chưa có lượt nào được đo giờ", "Aucune tentative chronométrée", "No timed attempts yet")} />
            <Kpi i={2} icon={Award} mau={MAU_O.cam} nhan={tr("Điểm trung bình", "Moyenne", "Average score")}
              so={pct(tk.nay.diem)} xu={tk.nay.diem == null || tk.truoc?.diem == null ? null : { diem: tk.nay.diem - tk.truoc.diem }}
              phu={tr(`${tk.cham.length} lượt có điểm máy chấm`, `${tk.cham.length} tentatives notées`, `${tk.cham.length} graded attempts`)} />
            <Kpi i={3} icon={CheckCircle2} mau={MAU_O.luc} nhan={tr("Tỷ lệ hoàn thành", "Taux d'achèvement", "Completion rate")}
              so={pct(tk.nay.hoanThanh)} xu={tk.nay.hoanThanh == null || tk.truoc?.hoanThanh == null ? null : { diem: tk.nay.hoanThanh - tk.truoc.hoanThanh }}
              phu={tr(`${tk.nay.moRa - tk.nay.boDo} lượt nộp, ${tk.nay.boDo} bỏ dở`, `${tk.nay.moRa - tk.nay.boDo} rendues, ${tk.nay.boDo} abandonnées`, `${tk.nay.moRa - tk.nay.boDo} submitted, ${tk.nay.boDo} abandoned`)} />
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)]">
            <BieuDoHoatDong tk={tk} ky={ky} />
            <BieuDoRadar tk={tk} />
          </div>

          <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(290px,1fr))]">
            <BieuDoPhanBo tk={tk} />
            <BieuDoKyNang tk={tk} />
            <BangXepHang tk={tk} onChon={setChon} />
          </div>

          <BangHocSinh tk={tk} onChon={setChon} />
          {chon && <XemNhanh h={chon} bai={duLieu.bai} onDong={() => setChon(null)} />}
        </>
      )}
    </div>
  );
}

/* ── Tính toán ── */
function tinh({ luot, bai }, accounts, ky) {
  const lop = new Set(accounts.map((a) => a.id));
  const ds = (luot || []).filter((r) => lop.has(r.user_id)).map((r) => ({
    ...r, t: new Date(r.finished_at || r.started_at).getTime(),
    p: r.finished_at && r.max > 0 ? (r.score / r.max) * 100 : null,
  }));
  const homNay = dauNgay(Date.now());
  const tu = ky ? homNay - (ky - 1) * NGAY : -Infinity;
  const nay = ds.filter((r) => r.t >= tu);
  const truoc = ky ? ds.filter((r) => r.t >= tu - ky * NGAY && r.t < tu) : null;

  const doKy = (k) => {
    const xong = k.filter((r) => r.finished_at), coGio = xong.filter((r) => r.giay_lam > 0), coDiem = xong.filter((r) => r.p != null);
    return {
      hoatDong: new Set(k.map((r) => r.user_id)).size,
      phut: coGio.length ? tb(coGio.map((r) => r.giay_lam)) / 60 : null, soGio: coGio.length,
      diem: coDiem.length ? tb(coDiem.map((r) => r.p)) : null,
      hoanThanh: k.length ? (xong.length / k.length) * 100 : null, moRa: k.length, boDo: k.length - xong.length,
    };
  };

  // Biểu đồ ngày: 7 hoặc 30 ngày; « từ đầu » vẽ 30 ngày gần nhất.
  const soNgay = ky || 30, mocBD = homNay - (soNgay - 1) * NGAY;
  const ngay = Array.from({ length: soNgay }, (_, i) => {
    const d = mocBD + i * NGAY, trong = ds.filter((r) => r.t >= d && r.t < d + NGAY), xong = trong.filter((r) => r.finished_at);
    return {
      ngay: new Date(d).toLocaleDateString("vi-VN", soNgay <= 7 ? { weekday: "short", day: "2-digit", month: "2-digit" } : { day: "2-digit", month: "2-digit" }),
      luot: xong.length, hocSinh: new Set(trong.map((r) => r.user_id)).size,
      phut: Math.round(xong.reduce((s, r) => s + (r.giay_lam > 0 ? r.giay_lam : 0), 0) / 60),
    };
  });
  const kyTruocBD = ds.filter((r) => r.finished_at && r.t >= mocBD - soNgay * NGAY && r.t < mocBD).length;
  const tbTruoc = kyTruocBD ? kyTruocBD / soNgay : null;

  const cham = nay.filter((r) => r.p != null);
  const theoKy = new Map();
  for (const r of cham) for (const k of bai[r.exercise_id]?.skills ?? []) { if (!theoKy.has(k)) theoKy.set(k, []); theoKy.get(k).push(r.p); }
  const kyNang = [...theoKy].map(([k, a]) => ({ k, tb: Math.round(tb(a)), n: a.length })).sort((x, y) => y.n - x.n);
  const yeuNhat = kyNang.filter((x) => x.n >= 3).sort((x, y) => x.tb - y.tb)[0] ?? null;

  const bd = bangDiem();
  const phanBo = bd.map((b, i) => ({ ...b, so: cham.filter((r) => r.p >= b.tu && (i === 0 || r.p < bd[i - 1].tu)).length }));

  const hs = accounts.map((acc) => {
    const cua = cham.filter((r) => r.user_id === acc.id);
    const moi = ds.filter((r) => r.user_id === acc.id && r.finished_at);
    return {
      acc, ds: cua, n: cua.length, tb: tb(cua.map((r) => r.p)),
      dat: cua.length ? (cua.filter((r) => r.p >= NGUONG_DAT).length / cua.length) * 100 : null,
      cuoi: moi.length ? Math.max(...moi.map((r) => r.t)) : null, tatCa: ds.filter((r) => r.user_id === acc.id),
    };
  });
  return { nay: doKy(nay), truoc: truoc && doKy(truoc), ngay, tbTruoc, kyNang, yeuNhat, phanBo, cham, hs, dsKy: nay };
}

function phanTram(nay, truoc) {
  if (truoc == null || !truoc || nay == null) return null;
  return { pct: ((nay - truoc) / truoc) * 100 };
}

/* ── Đồng bộ Google Sheets ── */
function useDongBo({ tat, duLieu, napLai }) {
  const [tuDong, setTuDong] = useState(() => localStorage.getItem(K_AUTO) !== "0");
  const [trangThai, setTrangThai] = useState(null);   // null | "dang" | { ok } | { loi, chiTiet }
  const [luc, setLuc] = useState(() => Number(localStorage.getItem(K_LUC)) || null);
  const [url, setUrl] = useState(() => localStorage.getItem(K_URL) || null);
  const dangChay = useRef(false), henGio = useRef(null), moiNhat = useRef(0);
  const loi = trangThai && trangThai.loi;

  const chay = useCallback(async () => {
    if (tat || dangChay.current) return;
    dangChay.current = true; setTrangThai("dang");
    const { data, error } = await supabase.functions.invoke("dong-bo-sheets", { body: {} });
    let kq = data;
    if (error) { try { kq = await error.context.json(); } catch { kq = { ok: false, ma: "MANG" }; } }
    dangChay.current = false;
    if (kq?.ok) {
      const t = Date.now(); setLuc(t); localStorage.setItem(K_LUC, String(t));
      if (kq.url) { setUrl(kq.url); localStorage.setItem(K_URL, kq.url); }
      setTrangThai({ ok: true });
    } else setTrangThai({ loi: kq?.ma || "MANG", chiTiet: kq?.chi_tiet });
  }, [tat]);

  // Mốc lượt mới nhất trong dữ liệu đang có.
  useEffect(() => {
    if (!duLieu?.luot) return;
    moiNhat.current = Math.max(0, ...duLieu.luot.map((r) => new Date(r.finished_at || r.started_at).getTime()));
  }, [duLieu]);

  // Mở trang: có lượt mới hơn lần đồng bộ cuối thì đồng bộ ngay.
  const daKiemLucMo = useRef(false);
  useEffect(() => {
    if (tat || !tuDong || !duLieu?.luot || daKiemLucMo.current) return;
    daKiemLucMo.current = true;
    if (moiNhat.current > (luc || 0)) chay();
  }, [tat, tuDong, duLieu, luc, chay]);

  // Trang đang mở: 60 giây hỏi lượt mới nhất một lần, có thì chờ 8 giây yên rồi tải lại + đồng bộ.
  useEffect(() => {
    if (tat || !tuDong || loi) return undefined;
    const hoi = async () => {
      const r = await supabase.from("attempts").select("started_at, finished_at").order("started_at", { ascending: false }).limit(1);
      const x = r.data?.[0]; if (!x) return;
      const t = Math.max(new Date(x.started_at).getTime(), x.finished_at ? new Date(x.finished_at).getTime() : 0);
      if (t <= moiNhat.current) return;
      clearTimeout(henGio.current);
      henGio.current = setTimeout(async () => { await napLai(); chay(); }, 8000);
    };
    const id = setInterval(hoi, 60000);
    return () => { clearInterval(id); clearTimeout(henGio.current); };
  }, [tat, tuDong, loi, napLai, chay]);

  const doiTuDong = () => { const v = !tuDong; setTuDong(v); localStorage.setItem(K_AUTO, v ? "1" : "0"); };
  return { tat, tuDong, doiTuDong, trangThai, luc, url, chay };
}

function loiDongBo(ma) {
  const m = {
    CHUA_CAU_HINH_SHEETS: tr("Máy chủ chưa nối Google Sheets (docs/google-sheets/HUONG-DAN.md).", "Google Sheets n'est pas encore relié au serveur.", "Google Sheets isn't connected on the server yet."),
    CHUA_DANG_NHAP: tr("Phiên đăng nhập đã hết, hãy đăng nhập lại.", "Session expirée, reconnectez-vous.", "Session expired, sign in again."),
    CHI_GIAO_VIEN: tr("Chỉ giáo viên được đồng bộ.", "Réservé aux enseignants.", "Teachers only."),
    MANG: tr("Mất kết nối tới máy chủ.", "Connexion au serveur perdue.", "Lost connection to the server."),
  };
  return m[ma] || tr(`Đồng bộ lỗi (${ma}).`, `Échec de la synchronisation (${ma}).`, `Sync failed (${ma}).`);
}

/* ── Thanh công cụ ── */
function ThanhCongCu({ ky, setKy, dongBo, tk, accounts, bai, onTaiLai }) {
  const [bao, setBao] = useState("");
  const { tat, tuDong, doiTuDong, trangThai, luc, url, chay } = dongBo;
  const dang = trangThai === "dang";
  const moSheets = () => {
    if (url) window.open(url, "_blank", "noopener");
    else { setBao(tr("Chưa có liên kết bảng tính: bấm « Đồng bộ ngay » một lần.", "Pas encore de lien : synchronisez une fois.", "No sheet link yet: sync once first.")); setTimeout(() => setBao(""), 5000); }
  };
  const ky_ = [[7, tr("7 ngày qua", "7 derniers jours", "Last 7 days")], [30, tr("30 ngày qua", "30 derniers jours", "Last 30 days")], [0, tr("Từ đầu tới nay", "Depuis le début", "All time")]];
  return (
    <div>
    <DaiDauTrang kieu="gv_so_lieu" cam="yeah" gon tieuDe={tr("Thống kê lớp", "Statistiques de la classe", "Class statistics")} moTa={new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })}>
      {onTaiLai && <button type="button" onClick={onTaiLai} className={NUT_DAI}><RefreshCw size={14} /> {tr("Tải lại", "Recharger", "Reload")}</button>}
    </DaiDauTrang>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <div role="tablist" className="flex rounded-xl bg-surface2 p-1">
          {ky_.map(([v, ten]) => (
            <button key={v} type="button" role="tab" aria-selected={ky === v} onClick={() => setKy(v)}
              className={"relative cursor-pointer rounded-lg border-0 px-3 py-1.5 font-sans text-[12.5px] font-bold transition-colors duration-150 " + (ky === v ? "text-primary" : "bg-transparent text-soft hover:text-ink")}>
              {ky === v && <motion.span layoutId="tk-ky" className="absolute inset-0 rounded-lg bg-surface shadow-sm" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className="relative">{ten}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2.5 rounded-xl border border-solid border-line bg-surface px-3 py-1.5">
          <button type="button" role="switch" aria-checked={tuDong} disabled={tat} onClick={doiTuDong}
            title={tr("Tự động đồng bộ Google Sheets", "Synchronisation automatique", "Auto-sync Google Sheets")}
            className={"relative h-5 w-9 shrink-0 cursor-pointer rounded-full border-0 transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 " + (tuDong ? "bg-ok" : "bg-line-strong")}>
            <span className={"absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-[left] duration-200 " + (tuDong ? "left-[18px]" : "left-0.5")} />
          </button>
          <div className="min-w-0 leading-tight">
            <div className="text-[12px] font-extrabold text-ink">{tr("Tự động đồng bộ", "Synchro auto", "Auto-sync")}</div>
            <div className="flex items-center gap-1.5 text-[11.5px]" role="status">
              {tat ? <span className="text-soft">{tr("Tắt ở trang xem thử", "Désactivé en aperçu", "Off in preview")}</span>
                : dang ? <span className="inline-flex items-center gap-1 text-primary"><Loader2 size={11} className="animate-spin" />{tr("Đang đồng bộ…", "Synchronisation…", "Syncing…")}</span>
                : trangThai?.loi ? <span className="text-danger">{loiDongBo(trangThai.loi)}</span>
                : luc ? <span className="inline-flex items-center gap-1 text-ok"><span className="h-1.5 w-1.5 rounded-full bg-ok motion-safe:animate-pulse" />{tr(`Đã cập nhật lúc ${gio(luc)}`, `Mis à jour à ${gio(luc)}`, `Updated at ${gio(luc)}`)}</span>
                : <span className="text-soft">{tr("Chưa đồng bộ lần nào", "Jamais synchronisé", "Never synced")}</span>}
            </div>
          </div>
        </div>
        <button type="button" onClick={chay} disabled={tat || dang} className={NUT + " disabled:cursor-not-allowed disabled:opacity-60"}>
          <RefreshCw size={15} className={dang ? "motion-safe:animate-spin" : ""} />
          {trangThai?.loi ? tr("Thử lại", "Réessayer", "Retry") : tr("Đồng bộ ngay", "Synchroniser", "Sync now")}
        </button>
        <button type="button" onClick={moSheets} className={NUT}><ExternalLink size={15} />{tr("Mở Google Sheets", "Ouvrir Google Sheets", "Open Google Sheets")}</button>
        <button type="button" onClick={() => tk && xuatCsv(tk, bai)} className={NUT}><Download size={15} />{tr("Tải CSV", "Télécharger CSV", "Download CSV")}</button>
      </div>
      {bao && <p className="m-0 w-full text-right text-xs font-semibold text-soft" role="status">{bao}</p>}
    </div>
    </div>
  );
}

function xuatCsv(tk, bai = {}) {
  const ten = new Map(tk.hs.map((h) => [h.acc.id, h.acc.name]));
  const rows = [[tr("Học sinh", "Élève", "Student"), tr("Số lượt", "Tentatives", "Attempts"), tr("Điểm TB (%)", "Moyenne (%)", "Average (%)"), tr("Tỷ lệ đạt (%)", "Réussite (%)", "Pass rate (%)"), tr("Lần cuối", "Dernière fois", "Last time")]];
  tk.hs.forEach((h) => rows.push([h.acc.name, h.n, h.tb == null ? "" : Math.round(h.tb), h.dat == null ? "" : Math.round(h.dat), h.cuoi ? new Date(h.cuoi).toLocaleString("vi-VN") : ""]));
  rows.push([], [tr("Thời gian", "Date", "Time"), tr("Học sinh", "Élève", "Student"), tr("Bài", "Exercice", "Exercise"), tr("Điểm (%)", "Note (%)", "Score (%)"), tr("Phút", "Min", "Min")]);
  [...tk.dsKy].sort((a, b) => b.t - a.t).forEach((r) => rows.push([new Date(r.t).toLocaleString("vi-VN"), ten.get(r.user_id) ?? "", bai[r.exercise_id]?.title ?? r.exercise_id ?? "", r.p == null ? "" : Math.round(r.p), r.giay_lam > 0 ? Math.round(r.giay_lam / 60) : ""]));
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = `fracile_thong_ke_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ── Thẻ KPI ── */
function Kpi({ i, icon: Icon, mau, nhan, so, phu, xu }) {
  const gt = xu == null ? null : xu.pct ?? xu.diem;
  const len = gt != null && gt > 0.5, xuong = gt != null && gt < -0.5;
  const dongPhu = `${phu} · ${gt == null ? tr("chưa có kỳ trước để so", "pas de période précédente", "no previous period") : tr("so với kỳ trước", "vs période précédente", "vs previous period")}`;
  const XuIcon = len ? TrendingUp : xuong ? TrendingDown : Minus;
  return (
    <div className={`${THE_NEN} mcf-rise min-w-0 p-3.5 transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none`} style={{ "--mcf-delay": `${i * 60}ms` }}>
      <div className="flex items-center gap-2.5">
        <OMau mau={mau} Icon={Icon} className="h-9 w-9 !rounded-xl [&>svg]:h-4 [&>svg]:w-4" />
        <div className="min-w-0 text-xs font-bold leading-tight text-soft">{nhan}</div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className="text-2xl font-extrabold leading-none text-ink [font-variant-numeric:tabular-nums]">{so}</span>
        {gt != null && (
          <span className={"inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11.5px] font-extrabold " + (len ? "bg-ok-soft text-ok" : xuong ? "bg-danger-soft text-danger" : "bg-surface2 text-soft")}>
            <XuIcon size={12} />{gt > 0 ? "+" : ""}{xu.pct != null ? `${gt.toFixed(1)} %` : tr(`${Math.round(gt)} điểm`, `${Math.round(gt)} pts`, `${Math.round(gt)} pts`)}
          </span>
        )}
      </div>
      <p className="m-0 mt-1.5 truncate text-[11.5px] text-soft" title={dongPhu}>{dongPhu}</p>
    </div>
  );
}

/* ── Biểu đồ ── */
function TrongBD({ chu }) {
  return <p className="m-0 py-8 text-center text-sm text-soft">{chu || tr("Chưa có lượt làm bài nào được chấm trong kỳ này.", "Aucune tentative notée sur cette période.", "No graded attempts in this period.")}</p>;
}

function BieuDoHoatDong({ tk, ky }) {
  return (
    <div className={THE}>
      <DauThe mau={MAU_O.xanh} Icon={Activity} tieuDe={ky === 7 ? tr("Hoạt động 7 ngày qua", "Activité des 7 derniers jours", "Activity, last 7 days") : tr("Hoạt động 30 ngày qua", "Activité des 30 derniers jours", "Activity, last 30 days")} />
      <div className="h-[200px] w-full">
        <ResponsiveContainer>
          <AreaChart data={tk.ngay} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="tk-luot" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.primary} stopOpacity={0.32} /><stop offset="100%" stopColor={C.primary} stopOpacity={0} /></linearGradient>
              <linearGradient id="tk-phut" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.18} /><stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} /></linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={C.line} />
            <XAxis dataKey="ngay" tick={{ fontSize: 11, fill: C.soft }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={14} />
            <YAxis yAxisId="l" allowDecimals={false} tick={{ fontSize: 11, fill: C.soft }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="p" orientation="right" hide />
            <Tooltip {...hopThoai} cursor={{ stroke: C.line, strokeWidth: 1.5 }} />
            {tk.tbTruoc != null && (
              <ReferenceLine yAxisId="l" y={tk.tbTruoc} stroke={C.soft} strokeDasharray="5 5"
                label={{ value: tr("TB kỳ trước", "Moy. préc.", "Prev. avg"), position: "insideTopRight", fontSize: 10.5, fill: C.soft }} />
            )}
            <Area yAxisId="p" type="monotone" dataKey="phut" name={tr("Phút học", "Minutes", "Minutes")} stroke="#8B5CF6" strokeWidth={1.8} fill="url(#tk-phut)" />
            <Area yAxisId="l" type="monotone" dataKey="luot" name={tr("Lượt nộp", "Tentatives", "Attempts")} stroke={C.primary} strokeWidth={2.6} fill="url(#tk-luot)" activeDot={{ r: 5 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-[11.5px] text-soft">
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-4 rounded-full" style={{ background: C.primary }} />{tr("Lượt nộp", "Tentatives", "Attempts")}</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2 w-4 rounded-full" style={{ background: "#8B5CF6" }} />{tr("Phút học", "Minutes", "Minutes")}</span>
        {tk.tbTruoc != null && <span className="inline-flex items-center gap-1.5"><span className="w-4 border-0 border-t-2 border-dashed border-soft" />{tr("Trung bình mỗi ngày kỳ trước", "Moyenne quotidienne précédente", "Previous daily average")}</span>}
      </div>
    </div>
  );
}

function BieuDoRadar({ tk }) {
  const d = tk.kyNang;
  return (
    <div className={THE}>
      <DauThe mau={MAU_O.tim} Icon={RadarIcon} tieuDe={tr("Năng lực theo kỹ năng", "Compétences", "Skills")} />
      {d.length < 3 ? (
        <p className="m-0 text-sm text-soft">
          {d.length ? tr("Cần ít nhất 3 kỹ năng có điểm để vẽ radar: ", "Il faut au moins 3 compétences notées : ", "Need at least 3 graded skills: ") + d.map((r) => `${r.k} ${r.tb} %`).join(", ")
            : tr("Chưa có điểm theo kỹ năng trong kỳ này.", "Pas de notes par compétence sur cette période.", "No skill scores in this period.")}
        </p>
      ) : (
        <div className="h-[200px] w-full">
          <ResponsiveContainer>
            <RadarChart data={d} outerRadius="70%">
              <PolarGrid stroke={C.line} />
              <PolarAngleAxis dataKey="k" tick={({ x, y, payload, textAnchor }) => {
                const r = d.find((v) => v.k === payload.value);
                return (<text x={x} y={y} textAnchor={textAnchor} fontSize={11} fill={C.soft}>
                  <tspan x={x} dy="0">{payload.value}</tspan><tspan x={x} dy="13" fontWeight="800" fill={C.ink}>{r?.tb} %</tspan>
                </text>);
              }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Tooltip {...hopThoai} formatter={(v, _k, p) => [tr(`${v} % · ${p.payload.n} lượt`, `${v} % · ${p.payload.n} tentatives`, `${v}% · ${p.payload.n} attempts`), tr("Trung bình", "Moyenne", "Average")]} />
              <Radar dataKey="tb" stroke={C.primary} fill={C.primary} fillOpacity={0.22} strokeWidth={2} dot={{ r: 3 }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
      {tk.yeuNhat && (
        <div className="mt-2 flex items-start gap-2 rounded-xl bg-warn-soft px-3 py-2 text-xs text-ink">
          <AlertTriangle size={14} className="mt-0.5 shrink-0 text-warn" />
          <span>{tr(`Lớp yếu nhất ở « ${tk.yeuNhat.k} » (${tk.yeuNhat.tb} %): nên giao thêm bài kỹ năng này.`, `Point faible : « ${tk.yeuNhat.k} » (${tk.yeuNhat.tb} %). Donnez plus d'exercices sur cette compétence.`, `Weakest skill: "${tk.yeuNhat.k}" (${tk.yeuNhat.tb}%). Assign more practice here.`)}</span>
        </div>
      )}
      <p className="m-0 mt-2 text-[11.5px] text-soft">{tr("Chỉ kỹ năng có điểm máy chấm; Viết, Nói không có trục giả bằng 0.", "Seules les compétences notées automatiquement ; pas d'axe à 0 fictif pour l'écrit et l'oral.", "Only auto-graded skills; writing and speaking get no fake zero axis.")}</p>
    </div>
  );
}

function BieuDoPhanBo({ tk }) {
  const tong = tk.cham.length, coSo = tk.phanBo.filter((b) => b.so);
  return (
    <div className={THE}>
      <DauThe mau={MAU_O.luc} Icon={ChartPie} tieuDe={tr("Phân bổ điểm các lượt", "Répartition des notes", "Score distribution")} />
      {!tong ? <TrongBD /> : (
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative h-[160px] w-[160px] shrink-0">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={coSo} dataKey="so" nameKey="ten" innerRadius={50} outerRadius={76} paddingAngle={2} stroke="none" cornerRadius={4}>
                  {coSo.map((b) => <Cell key={b.ten} fill={b.mau} />)}
                </Pie>
                <Tooltip {...hopThoai} formatter={(v) => [tr(`${v} lượt`, `${v} tentatives`, `${v} attempts`), ""]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div><div className="text-2xl font-extrabold text-ink">{tong}</div><div className="text-[11px] text-soft">{tr("lượt", "tentatives", "attempts")}</div></div>
            </div>
          </div>
          <div className="grid min-w-[150px] flex-1 gap-2">
            {tk.phanBo.map((b) => (
              <div key={b.ten} className="grid grid-cols-[10px_1fr_auto] items-center gap-2 text-[12.5px]">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: b.mau }} />
                <span className="text-ink">{b.ten}</span>
                <span className="text-right text-soft [font-variant-numeric:tabular-nums]">{b.so} · {Math.round((b.so / tong) * 100)} %</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function BieuDoKyNang({ tk }) {
  return (
    <div className={THE}>
      <DauThe mau={MAU_O.troi} Icon={ChartColumn} tieuDe={tr("Điểm trung bình theo kỹ năng", "Moyenne par compétence", "Average by skill")} />
      {!tk.kyNang.length ? <TrongBD /> : (
        <div className="h-[230px] w-full">
          <ResponsiveContainer>
            <BarChart data={tk.kyNang} margin={{ top: 10, right: 6, left: -20, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke={C.line} />
              <XAxis dataKey="k" tick={{ fontSize: 10.5, fill: C.soft }} axisLine={false} tickLine={false} interval={0} angle={-28} textAnchor="end" height={52} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: C.soft }} axisLine={false} tickLine={false} />
              <ReferenceLine y={NGUONG_DAT} stroke={C.ok} strokeDasharray="5 4" strokeWidth={1.5} ifOverflow="extendDomain" />
              <Tooltip {...hopThoai} cursor={{ fill: C.surface2 }}
                formatter={(v, _k, p) => [tr(`${v} % · ${p.payload.n} lượt`, `${v} % · ${p.payload.n} tentatives`, `${v}% · ${p.payload.n} attempts`), tr("Trung bình", "Moyenne", "Average")]} />
              <Bar dataKey="tb" radius={[8, 8, 0, 0]} maxBarSize={40}>
                {tk.kyNang.map((r) => <Cell key={r.k} fill={r.tb >= NGUONG_DAT ? C.primary : C.danger} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
      {!!tk.kyNang.length && (
        <div className="mt-2 flex flex-wrap gap-4 text-[11.5px] text-soft">
          <span className="inline-flex items-center gap-1.5"><span className="w-4 border-0 border-t-2 border-dashed border-ok" />{tr(`Mốc đạt ${NGUONG_DAT} %`, `Seuil ${NGUONG_DAT} %`, `Pass mark ${NGUONG_DAT}%`)}</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-2 w-3 rounded-sm bg-danger" />{tr("Dưới mốc", "Sous le seuil", "Below")}</span>
        </div>
      )}
    </div>
  );
}

const HUY_CHUONG = ["#E5A93C", "#9AA4B2", "#C27C4E"];
const chuDau = (ten = "") => ten.trim().split(/\s+/).pop()?.[0]?.toUpperCase() || "?";

function BangXepHang({ tk, onChon }) {
  const top = tk.hs.filter((h) => h.n).sort((a, b) => b.tb - a.tb || b.n - a.n).slice(0, 5);
  return (
    <div className={THE}>
      <DauThe mau={MAU_O.cam} Icon={Medal} tieuDe={tr("Học sinh điểm cao nhất", "Meilleurs élèves", "Top students")} />
      {!top.length ? <TrongBD /> : (
        <ol className="m-0 grid list-none gap-1 p-0">
          {top.map((h, i) => (
            <li key={h.acc.id}>
              <button type="button" onClick={() => onChon(h)}
                className="grid w-full cursor-pointer grid-cols-[26px_32px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl border-0 bg-transparent px-2 py-2 text-left font-sans transition-colors duration-150 hover:bg-surface2">
                {i < 3 ? <Medal size={20} style={{ color: HUY_CHUONG[i] }} /> : <span className="text-center text-[12px] font-extrabold text-soft">{i + 1}</span>}
                <span className="grid h-8 w-8 place-items-center rounded-full bg-primary-soft text-[13px] font-extrabold text-primary">{chuDau(h.acc.name)}</span>
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] font-bold text-ink">{h.acc.name}</span>
                  <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-surface2"><span className="block h-full rounded-full bg-ok" style={{ width: `${Math.round(h.tb)}%` }} /></span>
                </span>
                <span className="text-right leading-tight">
                  <span className="block text-[13px] font-extrabold text-ok [font-variant-numeric:tabular-nums]">{pct(h.tb)}</span>
                  <span className="block text-[11px] text-soft">{tr(`${h.n} lượt`, `${h.n} tent.`, `${h.n} att.`)}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ── Bảng từng học sinh ── (13/12, chủ dự án: danh sách 75 em kéo dài vô tận)
   Mặc định tab « Đang học » (có lượt có điểm trong kỳ); phân trang 10/20/50; số đếm trên tab do
   chủ dự án yêu cầu (màn giáo viên). Cột tên ghim trái khi cuộn ngang. */
const khongDau = (s) => (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase();
const mauDiem = (v) => (v == null ? "" : v >= 80 ? "bg-ok-soft text-ok" : v >= 50 ? "bg-primary-soft text-primary" : "bg-danger-soft text-danger");
const mauThanh = (v) => (v >= 80 ? "bg-ok" : v >= 50 ? "bg-primary" : "bg-danger");

function xuatCsvHs(ds, tenTep) {
  const rows = [[tr("Học sinh", "Élève", "Student"), tr("Số lượt", "Tentatives", "Attempts"), tr("Điểm TB (%)", "Moyenne (%)", "Average (%)"), tr("Tỷ lệ đạt (%)", "Réussite (%)", "Pass rate (%)"), tr("Lần cuối", "Dernière fois", "Last time")]];
  ds.forEach((h) => rows.push([h.acc.name, h.n, h.tb == null ? "" : Math.round(h.tb), h.dat == null ? "" : Math.round(h.dat), h.cuoi ? new Date(h.cuoi).toLocaleString("vi-VN") : ""]));
  const csv = rows.map((r) => r.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
  a.download = tenTep; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function soTrang(hienTai, tong) {
  if (tong <= 7) return Array.from({ length: tong }, (_, i) => i + 1);
  const s = new Set([1, tong, hienTai - 1, hienTai, hienTai + 1].filter((x) => x >= 1 && x <= tong));
  const ds = [...s].sort((a, b) => a - b), kq = [];
  ds.forEach((x, i) => { if (i && x - ds[i - 1] > 1) kq.push("…" + i); kq.push(x); });
  return kq;
}

function BangHocSinh({ tk, onChon }) {
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("dang");
  const [sx, setSx] = useState({ cot: "n", tang: false });
  const [moi, setMoi] = useState(10);
  const [trang, setTrang] = useState(1);
  const [menu, setMenu] = useState(false);
  const bayGio = Date.now();

  const nhom = useMemo(() => ({
    dang: (h) => h.n > 0,
    tat: () => true,
    yeu: (h) => h.tb != null && h.tb < 50,
    gioi: (h) => h.tb != null && h.tb >= 80,
    im: (h) => !h.cuoi || h.cuoi < bayGio - 7 * NGAY,
  }), [bayGio]);
  const dem = useMemo(() => Object.fromEntries(Object.entries(nhom).map(([k, f]) => [k, tk.hs.filter(f).length])), [tk, nhom]);
  const tabs = [
    ["dang", tr("Đang học", "Actifs", "Active"), "primary"],
    ["tat", tr("Tất cả", "Tous", "All"), "soft"],
    ["yeu", tr("Cần hỗ trợ < 50 %", "À aider < 50 %", "Needs help < 50%"), "danger"],
    ["gioi", tr("Xuất sắc ≥ 80 %", "Excellents ≥ 80 %", "Excellent ≥ 80%"), "ok"],
    ["im", tr("Chưa làm / ngưng 7 ngày", "Inactifs 7 jours", "Inactive 7 days"), "warn"],
  ];

  const ds = useMemo(() => {
    const tim = khongDau(q.trim());
    const x = tk.hs.filter(nhom[loc]).filter((h) => !tim || khongDau(h.acc.name).includes(tim));
    const v = (h) => (sx.cot === "ten" ? (h.acc.name || "") : h[sx.cot] ?? -1);
    return [...x].sort((a, b) => {
      const r = sx.cot === "ten" ? v(a).localeCompare(v(b), "vi") : v(a) - v(b);
      return (sx.tang ? r : -r) || (b.n - a.n);
    });
  }, [tk, q, loc, sx, nhom]);

  const tongTrang = Math.max(1, Math.ceil(ds.length / moi));
  const tr_ = Math.min(trang, tongTrang);
  const tu = (tr_ - 1) * moi, trongTrang = ds.slice(tu, tu + moi);
  useEffect(() => { setTrang(1); }, [q, loc, sx, moi]);

  const Cot = ({ cot, children, phai, ghim }) => (
    <th className={"sticky top-0 z-10 whitespace-nowrap bg-surface2 px-3 py-2 text-[11px] font-extrabold uppercase tracking-wide text-soft " + (phai ? "text-right " : "text-left ") + (ghim ? "left-0 z-20" : "")}>
      {cot ? (
        <button type="button" onClick={() => setSx((s) => ({ cot, tang: s.cot === cot ? !s.tang : false }))}
          className={"inline-flex cursor-pointer items-center gap-1 whitespace-nowrap border-0 bg-transparent p-0 font-sans text-[11px] font-extrabold uppercase tracking-wide " + (sx.cot === cot ? "text-primary" : "text-soft hover:text-ink")}>
          {children}<ArrowUpDown size={11} />
        </button>
      ) : children}
    </th>
  );
  const o = "border-0 border-b border-solid border-line px-3 py-2";

  return (
    <div className={THE}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <DauThe mau={MAU_O.xanh} Icon={Users} className="min-w-[200px] flex-1" tieuDe={tr("Kết quả từng học sinh", "Résultats par élève", "Results by student")} />
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex min-w-[200px] items-center gap-2 rounded-xl border border-solid border-line bg-surface px-3 py-1.5">
            <Search size={15} className="text-soft" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("Tìm học sinh…", "Rechercher un élève…", "Search a student…")}
              className="min-w-0 flex-1 border-0 bg-transparent font-sans text-[13px] text-ink outline-none" />
          </label>
          <div className="relative">
            <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} className={NUT}><Download size={15} />{tr("Xuất CSV", "Exporter CSV", "Export CSV")}</button>
            {menu && (
              <div className="absolute right-0 top-full z-30 mt-1 grid w-56 gap-0.5 rounded-xl border border-solid border-line bg-surface p-1 shadow-lg">
                {[[ds, tr("Theo bộ lọc đang chọn", "Selon le filtre actuel", "Current filter"), "loc"], [tk.hs, tr("Toàn bộ danh sách", "Toute la liste", "Whole list"), "tat-ca"]].map(([d, ten, k]) => (
                  <button key={k} type="button" onClick={() => { xuatCsvHs(d, `fracile_hoc_sinh_${k}_${new Date().toISOString().slice(0, 10)}.csv`); setMenu(false); }}
                    className="flex cursor-pointer items-center justify-between rounded-lg border-0 bg-transparent px-3 py-2 text-left font-sans text-[13px] font-semibold text-ink hover:bg-surface2">
                    {ten}<span className="text-[11.5px] text-soft">{d.length}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div role="tablist" className="no-scrollbar mb-3 flex gap-1.5 overflow-x-auto">
        {tabs.map(([v, ten, mau]) => (
          <button key={v} type="button" role="tab" aria-selected={loc === v} onClick={() => setLoc(v)}
            className={"inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-solid px-3 py-1 font-sans text-[12px] font-bold transition-colors duration-150 " + (loc === v ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-soft hover:text-ink")}>
            {ten}
            <span className={"rounded-full px-1.5 text-[11px] font-extrabold [font-variant-numeric:tabular-nums] " + (mau === "danger" ? "bg-danger-soft text-danger" : mau === "ok" ? "bg-ok-soft text-ok" : mau === "warn" ? "bg-warn-soft text-warn" : "bg-surface2 text-soft")}>{dem[v]}</span>
          </button>
        ))}
      </div>

      <div className="max-h-[520px] overflow-auto rounded-xl border border-solid border-line">
        <table className="w-full min-w-[760px] border-collapse">
          <thead><tr>
            <Cot cot="ten" ghim>{tr("Học sinh", "Élève", "Student")}</Cot>
            <Cot cot="n">{tr("Số lượt", "Tentatives", "Attempts")}</Cot>
            <Cot cot="tb">{tr("Điểm TB", "Moyenne", "Average")}</Cot>
            <Cot cot="dat">{tr("Tỷ lệ đạt", "Réussite", "Pass rate")}</Cot>
            <Cot>{tr("Xu hướng", "Tendance", "Trend")}</Cot>
            <Cot cot="cuoi" phai>{tr("Lần cuối", "Dernière fois", "Last active")}</Cot>
            <Cot><span className="sr-only">{tr("Hành động", "Action", "Action")}</span></Cot>
          </tr></thead>
          <tbody>
            {trongTrang.map((h) => (
              <tr key={h.acc.id} className="group transition-colors duration-150 hover:bg-surface2">
                <td className={o + " sticky left-0 z-[5] bg-surface transition-colors duration-150 group-hover:bg-surface2"}>
                  <span className="flex items-center gap-2.5">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary-soft text-[12px] font-extrabold text-primary">{chuDau(h.acc.name)}</span>
                    <span className="max-w-[180px] truncate text-[13.5px] font-bold text-ink">{h.acc.name}</span>
                  </span>
                </td>
                {h.n ? (
                  <>
                    <td className={o + " text-[13.5px] text-ink [font-variant-numeric:tabular-nums]"}>{h.n}</td>
                    <td className={o}><span className={"inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[12.5px] font-extrabold [font-variant-numeric:tabular-nums] " + mauDiem(h.tb)}>{pct(h.tb)}</span></td>
                    <td className={o}>
                      <span className="flex items-center gap-2">
                        <span className="block h-1.5 w-16 overflow-hidden rounded-full bg-surface2"><span className={"block h-full rounded-full " + mauThanh(h.dat)} style={{ width: `${Math.round(h.dat)}%` }} /></span>
                        <span className="whitespace-nowrap text-[12.5px] text-ink [font-variant-numeric:tabular-nums]">{pct(h.dat)}</span>
                      </span>
                    </td>
                    <td className={o}><XuHuong ds={h.ds} /></td>
                  </>
                ) : (
                  <td colSpan={4} className={o}>
                    <span className="inline-block rounded-full bg-surface2 px-2.5 py-0.5 text-[12px] font-semibold text-soft">
                      {h.cuoi ? tr("Không có lượt có điểm trong kỳ này", "Aucune tentative notée sur la période", "No graded attempts this period") : tr("Chưa bắt đầu học", "Pas encore commencé", "Not started yet")}
                    </span>
                  </td>
                )}
                <td className={o + " text-right text-[12.5px] text-soft"}>{h.cuoi ? new Date(h.cuoi).toLocaleDateString("vi-VN") : "—"}</td>
                <td className={o + " text-right"}>
                  <button type="button" onClick={() => onChon(h)}
                    className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border-0 bg-transparent px-2 py-1 font-sans text-[12.5px] font-bold text-primary transition-colors duration-150 hover:bg-primary-soft">
                    {tr("Chi tiết", "Détail", "Details")} →
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!ds.length && <p className="m-0 py-6 text-center text-sm text-soft">{tr("Không có học sinh nào khớp bộ lọc.", "Aucun élève ne correspond.", "No student matches.")}</p>}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-soft">
        <span>{ds.length ? tr(`Đang xem ${tu + 1}–${tu + trongTrang.length} trên tổng số ${ds.length} học sinh`, `${tu + 1}–${tu + trongTrang.length} sur ${ds.length} élèves`, `Showing ${tu + 1}–${tu + trongTrang.length} of ${ds.length} students`) : ""}</span>
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-1.5">
            {tr("Số dòng", "Lignes", "Rows")}
            <select value={moi} onChange={(e) => setMoi(Number(e.target.value))} className="cursor-pointer rounded-lg border border-solid border-line bg-surface px-2 py-1 font-sans text-[12.5px] text-ink">
              {[10, 20, 50].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          {tongTrang > 1 && (
            <nav className="flex items-center gap-1" aria-label={tr("Phân trang", "Pagination", "Pagination")}>
              <button type="button" disabled={tr_ === 1} onClick={() => setTrang(tr_ - 1)} aria-label={tr("Trang trước", "Page précédente", "Previous page")}
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-solid border-line bg-surface font-sans text-ink disabled:cursor-not-allowed disabled:opacity-40">‹</button>
              {soTrang(tr_, tongTrang).map((x) => typeof x === "string" ? <span key={x} className="px-1">…</span> : (
                <button key={x} type="button" onClick={() => setTrang(x)} aria-current={x === tr_ ? "page" : undefined}
                  className={"h-8 min-w-8 cursor-pointer rounded-lg border border-solid px-2 font-sans text-[12.5px] font-bold " + (x === tr_ ? "border-primary bg-primary text-white" : "border-line bg-surface text-ink hover:bg-surface2")}>{x}</button>
              ))}
              <button type="button" disabled={tr_ === tongTrang} onClick={() => setTrang(tr_ + 1)} aria-label={tr("Trang sau", "Page suivante", "Next page")}
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-solid border-line bg-surface font-sans text-ink disabled:cursor-not-allowed disabled:opacity-40">›</button>
            </nav>
          )}
        </div>
      </div>
      <p className="m-0 mt-2 text-[11.5px] text-soft">{tr("Số lượt, điểm, tỷ lệ đạt tính trong kỳ đã chọn, trên lượt có điểm máy chấm (Viết, Nói không tính).", "Calculé sur la période choisie, tentatives notées automatiquement (hors écrit et oral).", "Computed for the selected period on auto-graded attempts (writing and speaking excluded).")}</p>
    </div>
  );
}

function XuHuong({ ds }) {
  if (ds.length < 2) return <span className="text-[12px] text-soft">{tr("Cần ≥ 2 lượt", "≥ 2 tentatives", "Needs ≥ 2")}</span>;
  const d = ds.slice(-8).map((r, i) => ({ i, p: Math.round(r.p) }));
  const lech = d[d.length - 1].p - d[0].p, mau = lech >= 0 ? C.ok : C.danger;
  const gan = ds.slice(-5);
  return (
    <span className="group/xh relative flex items-center gap-2" tabIndex={0}>
      <span className="block h-7 w-24">
        <ResponsiveContainer>
          <LineChart data={d}><YAxis hide domain={[0, 100]} /><Line type="monotone" dataKey="p" stroke={mau} strokeWidth={2} dot={false} isAnimationActive={false} /></LineChart>
        </ResponsiveContainer>
      </span>
      <span className={"text-[12px] font-extrabold [font-variant-numeric:tabular-nums] " + (lech >= 0 ? "text-ok" : "text-danger")}>{lech > 0 ? "+" : ""}{lech}</span>
      <span role="tooltip" className="pointer-events-none absolute bottom-full left-0 z-30 mb-1.5 hidden whitespace-nowrap rounded-xl border border-solid border-line bg-surface px-3 py-2 text-[11.5px] text-ink shadow-lg group-hover/xh:block group-focus/xh:block">
        <span className="mb-1 block font-extrabold text-soft">{tr(`${gan.length} lượt gần nhất`, `${gan.length} dernières tentatives`, `Last ${gan.length} attempts`)}</span>
        {gan.map((r, i) => (
          <span key={i} className="flex justify-between gap-4">
            <span className="text-soft">{new Date(r.t).toLocaleDateString("vi-VN")}</span>
            <span className={"font-extrabold " + (r.p >= NGUONG_DAT ? "text-ok" : "text-danger")}>{Math.round(r.p)} %</span>
          </span>
        ))}
      </span>
    </span>
  );
}

/* ── Xem nhanh một học sinh ── */
function XemNhanh({ h, bai, onDong }) {
  useEffect(() => {
    const k = (e) => e.key === "Escape" && onDong();
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [onDong]);
  const gan = [...h.tatCa].sort((a, b) => b.t - a.t).slice(0, 20);
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/30" onClick={onDong} role="dialog" aria-modal="true" aria-label={h.acc.name}>
      <motion.aside initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 380, damping: 36 }}
        onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-md flex-col overflow-hidden bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-0 border-b border-solid border-line p-4">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft text-[15px] font-extrabold text-primary">{chuDau(h.acc.name)}</span>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[15px] font-extrabold text-ink">{h.acc.name}</div>
            <div className="text-xs text-soft">{tr(`${h.n} lượt có điểm trong kỳ · TB ${pct(h.tb)} · đạt ${pct(h.dat)}`, `${h.n} tentatives notées · moy. ${pct(h.tb)} · réussite ${pct(h.dat)}`, `${h.n} graded · avg ${pct(h.tb)} · pass ${pct(h.dat)}`)}</div>
          </div>
          <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border-0 bg-surface2 text-soft hover:text-ink"><X size={17} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {(() => {
            const m = new Map();
            for (const r of h.tatCa) if (r.p != null) for (const k of bai?.[r.exercise_id]?.skills ?? []) { if (!m.has(k)) m.set(k, []); m.get(k).push(r.p); }
            const x = [...m].filter(([, a]) => a.length >= 2).map(([k, a]) => ({ k, v: Math.round(tb(a)) })).sort((u, v) => v.v - u.v);
            if (!x.length) return null;
            return (
              <div className="mb-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-ok-soft p-3"><div className="text-[11px] font-extrabold uppercase tracking-wide text-ok">{tr("Mạnh nhất", "Point fort", "Strongest")}</div><div className="mt-0.5 text-[13.5px] font-extrabold text-ink">{x[0].k} · {x[0].v} %</div></div>
                {x.length > 1 && <div className="rounded-xl bg-danger-soft p-3"><div className="text-[11px] font-extrabold uppercase tracking-wide text-danger">{tr("Yếu nhất", "Point faible", "Weakest")}</div><div className="mt-0.5 text-[13.5px] font-extrabold text-ink">{x[x.length - 1].k} · {x[x.length - 1].v} %</div></div>}
              </div>
            );
          })()}
          <p className="m-0 mb-2 text-[12px] font-extrabold uppercase tracking-wide text-soft">{tr("Bài đã làm gần đây", "Exercices récents", "Recent exercises")}</p>
          {!gan.length ? <p className="m-0 text-sm text-soft">{tr("Học sinh này chưa làm bài nào.", "Aucun exercice fait.", "No exercises yet.")}</p> : (
            <ul className="m-0 grid list-none gap-1.5 p-0">
              {gan.map((r, i) => (
                <li key={i} className="flex items-center gap-3 rounded-xl bg-surface2 px-3 py-2">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-bold text-ink">{bai?.[r.exercise_id]?.title ?? r.exercise_id ?? "—"}</span>
                    <span className="block text-[11.5px] text-soft">{new Date(r.t).toLocaleString("vi-VN")}{r.mode === "exam" ? tr(" · thi thử", " · examen blanc", " · mock exam") : ""}</span>
                  </span>
                  <span className={"text-[13px] font-extrabold [font-variant-numeric:tabular-nums] " + (!r.finished_at ? "text-soft" : r.p == null ? "text-soft" : r.p >= NGUONG_DAT ? "text-ok" : "text-danger")}>
                    {!r.finished_at ? tr("bỏ dở", "abandonné", "abandoned") : r.p == null ? tr("chờ chấm", "à corriger", "ungraded") : pct(r.p)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </motion.aside>
    </div>
  );
}

/* ── Khung chờ ── */
function Khung() {
  const o = "rounded-2xl bg-surface2 motion-safe:animate-pulse";
  return (
    <div className="grid gap-4" aria-busy="true" aria-label={tr("Đang tải số liệu…", "Chargement…", "Loading…")}>
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(220px,1fr))]">{[0, 1, 2, 3].map((i) => <div key={i} className={o + " h-[104px]"} />)}</div>
      <div className="grid gap-4 lg:grid-cols-[65fr_35fr]"><div className={o + " h-[280px]"} /><div className={o + " h-[280px]"} /></div>
      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(290px,1fr))]">{[0, 1, 2].map((i) => <div key={i} className={o + " h-[250px]"} />)}</div>
    </div>
  );
}
