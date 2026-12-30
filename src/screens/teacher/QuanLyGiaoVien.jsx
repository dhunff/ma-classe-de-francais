import React, { useCallback, useEffect, useState } from "react";
import { Banknote, Check, GraduationCap, Inbox, UserPlus, Wallet } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { DaiLoc, DauThe, MAU_O, THE_NEN } from "../../shared/TheNoiDung.jsx";
import { OThongKeGon } from "../../shared/TheQuanTri.jsx";
import { goiLop, ngayGio } from "../../shared/kenhLop.js";
import { DOI_TAC, maTuTen, sachMa } from "../../shared/doiTac.js";
import { Bao, Cho, Nhan, NUT, NUT_PHU, NutChep, O_NHAP, tien } from "../giaoVien/chung.jsx";

/* Quản trị kênh giáo viên đối tác (26/12, migration 332; duyệt một lần bấm và đối soát 27/12, migration 335). */
const O = `${THE_NEN} min-w-0 p-4`;
const NHO = "!h-8 !px-3 !py-0 !text-xs";
const DONG = "flex flex-wrap items-center gap-2.5 border-0 border-t border-solid border-line py-2.5 text-sm";
const Trong = ({ chu }) => <p className="m-0 text-sm text-soft">{chu ?? tr("Chưa có mục nào.", "Rien pour l'instant.", "Nothing yet.")}</p>;

/* Lọc con Chờ xử lý / Đã xử lý cho Đơn đăng ký và Rút tiền. */
const LocXuLy = ({ gia, onDoi }) => (
  <div role="group" aria-label={tr("Lọc theo trạng thái", "Filtrer par statut", "Filter by status")} className="inline-flex gap-1 rounded-full bg-surface2 p-1">
    {[["cho", tr("Chờ xử lý", "À traiter", "To review")], ["xong", tr("Đã xử lý", "Traités", "Handled")]].map(([k, nhan]) => (
      <button key={k} type="button" aria-pressed={gia === k} onClick={() => onDoi(k)}
        className={`h-7 cursor-pointer rounded-full border-0 px-3 font-sans text-xs font-bold ${gia === k ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft hover:text-ink"}`}>{nhan}</button>
    ))}
  </div>);
const theoLoc = (ds, loc) => ds.filter((x) => (x.status === "cho") === (loc === "cho"));

const TEN_QUY_MO = () => ({ duoi_10: tr("Dưới 10 học viên", "Moins de 10 élèves", "Under 10 students"), "10_30": tr("10 đến 30 học viên", "10 à 30 élèves", "10 to 30 students"), tren_30: tr("Trên 30 học viên", "Plus de 30 élèves", "Over 30 students") });
const MUC = Array.from({ length: DOI_TAC.tranHoaHong / 5 + 1 }, (_, i) => i * 5);
const ChonPhanTram = ({ gia, tat, onDoi, className = "!w-24" }) => (
  <select value={gia} disabled={tat} aria-label={tr("Phần trăm hoa hồng", "Pourcentage de commission", "Commission percentage")} onChange={(e) => onDoi(Number(e.target.value))} className={`${O_NHAP} ${className}`}>
    {[...new Set([...MUC, gia])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n}%</option>)}
  </select>);
/* Máy chủ chưa có 335 thì chưa có các số đơn: bỏ hẳn ô, không vẽ số 0. */
const SO_DOI_TAC = (t) => [
  [tr("Lớp", "Classes", "Classes"), t.so_lop], [tr("Học viên", "Élèves", "Students"), t.so_hs],
  ...(t.don_ma === undefined ? [] : [[tr("Đơn VIP từ mã", "Commandes avec le code", "VIP orders with code"), t.don_ma], [tr("Đơn VIP từ lớp, không nhập mã", "Commandes de la classe, sans code", "Class orders without code"), t.don_lop],
    [tr("Tiền các đơn", "Total des commandes", "Order total"), tien(t.tien_don)], [tr("Hoa hồng đã ghi", "Commissions", "Commission earned"), tien(t.hoa_hong)]]),
  [tr("Còn rút được", "Disponible", "Available"), tien(t.available_balance)],
  t.da_chuyen === undefined ? [tr("Đang chờ", "En attente", "Pending"), tien(t.pending_balance)] : [tr("Đã chuyển khoản", "Déjà versé", "Paid out"), tien(t.da_chuyen)],
];

export default function QuanLyGiaoVien() {
  const [d, setD] = useState(null);
  const [bao, setBao] = useState(null);
  const [cap, setCap] = useState({ u: "", ten: "", ma: "" });
  const [ma, setMa] = useState({});
  const [phanTram, setPhanTram] = useState({});
  const [dang, setDang] = useState(false);
  const [khoi, setKhoi] = useState("tat");
  const [locDon, setLocDon] = useState("cho");
  const [locRut, setLocRut] = useState("cho");
  const tai = useCallback(async () => { const r = await goiLop("qt_kenh_giao_vien"); setD(r.ok ? r : { hong: true, don: [], doi_tac: [], rut: [] }); if (!r.ok) setBao({ loi: r.thongBao }); }, []);
  useEffect(() => { tai(); }, [tai]);
  const lam = async (ham, ts, chu) => {
    if (dang) return false;
    setDang(true); setBao(null);
    const r = await goiLop(ham, ts);
    setDang(false);
    setBao(r.ok ? { xong: chu } : { loi: r.thongBao });
    if (r.ok) tai();
    return r.ok;
  };
  const hien = (k) => khoi === "tat" || khoi === k;
  /* Đọc hỏng thì thẻ số để trống, không báo số 0. */
  const so = (n) => (d.hong ? null : n);
  const rutCho = d ? theoLoc(d.rut, "cho") : [], don = d ? theoLoc(d.don, locDon) : [], rut = d ? theoLoc(d.rut, locRut) : [];
  const trongKhoi = d?.hong ? tr("Chưa đọc được dữ liệu.", "Données indisponibles.", "Couldn't load the data.") : undefined;
  const tienTo = (n) => <span className="whitespace-nowrap text-lg sm:text-2xl">{tien(n)}</span>;
  const DA_CAP = tr("Đã cấp quyền giáo viên. Nhờ họ đăng xuất rồi đăng nhập lại để vào Cổng Giáo viên.", "Accès accordé. Le professeur doit se reconnecter.", "Teacher access granted. They need to sign out and back in.");
  return (
    <div className="mx-auto max-w-5xl pb-28">
      <DaiDauTrang kieu="gv_chu" cam="ok" gon tieuDe={tr("Giáo viên & Hoa hồng", "Professeurs & commissions", "Teachers & commissions")}
        moTa={tr("Duyệt đơn, cấp quyền mở lớp, theo dõi hoa hồng và chuyển tiền.", "Validez les demandes, suivez les commissions et les versements.", "Approve applications, track commissions and payouts.")} />
      <Bao bao={bao} />
      {!d ? <Cho /> : <div className="mt-4 grid grid-cols-1 gap-4">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <OThongKeGon Icon={Inbox} mau={MAU_O.cam} nhan={tr("Đơn chờ duyệt", "Candidatures à valider", "Applications to review")} so={so(theoLoc(d.don, "cho").length)} />
          <OThongKeGon Icon={Banknote} mau={MAU_O.luc} nhan={tr("Yêu cầu rút chờ", "Versements à faire", "Payouts to make")} so={so(rutCho.length)}
            phu={d.hong ? undefined : tr(`${tien(rutCho.reduce((n, r) => n + Number(r.amount || 0), 0))} chờ chuyển`, `${tien(rutCho.reduce((n, r) => n + Number(r.amount || 0), 0))} à verser`, `${tien(rutCho.reduce((n, r) => n + Number(r.amount || 0), 0))} to send`)} />
          <OThongKeGon Icon={GraduationCap} mau={MAU_O.tim} nhan={tr("Giáo viên đối tác", "Professeurs partenaires", "Partner teachers")} so={so(`${d.doi_tac.filter((t) => t.status === "active").length}/${d.doi_tac.length}`)}
            phu={tr("đang hoạt động / tổng", "actifs / total", "active / total")} />
          <OThongKeGon Icon={Wallet} mau={MAU_O.xanh} nhan={tr("Số dư khả dụng của ĐT", "Solde disponible des partenaires", "Partners' available balance")} so={so(tienTo(d.doi_tac.reduce((n, t) => n + Number(t.available_balance || 0), 0)))} />
        </div>
        <DaiLoc chon={khoi} onChon={setKhoi} muc={[["tat", tr("Tất cả khối", "Tout", "All sections")], ["don", tr("Đơn đăng ký", "Candidatures", "Applications")], ["rut", tr("Rút tiền", "Versements", "Payouts")], ["doi_tac", tr("Đối soát đối tác", "Suivi partenaires", "Partner accounts")], ["cap", tr("Cấp quyền trực tiếp", "Accès direct", "Direct access")]]} />
        {hien("don") && <section className={O}>
          <DauThe Icon={Inbox} mau={MAU_O.cam} tieuDe={tr("Đơn đăng ký Giáo viên", "Candidatures", "Teacher applications")} moTa={tr("Duyệt là mở Cổng Giáo viên, VIP Giáo viên và mã đại sứ cùng lúc. Kiểm nơi dạy hoặc link trước khi bấm.", "Accepter ouvre l'espace, le VIP et le code. Vérifiez d'abord le lieu ou le lien.", "Approving opens the portal, Teacher VIP and the code together. Check the school or link first.")}><LocXuLy gia={locDon} onDoi={setLocDon} /></DauThe>
          {don.length === 0 ? <Trong chu={trongKhoi} /> : don.map((a) => {
            const maDon = ma[a.id] ?? a.ma_muon ?? maTuTen(a.ho_ten), pt = phanTram[a.id] ?? DOI_TAC.hoaHong;
            return (
            <div key={a.id} className={DONG}>
              <div className="min-w-[220px] flex-1 text-ink"><b>{a.ho_ten}</b><span className="block break-all text-soft">{[a.email, a.dien_thoai].filter(Boolean).join(", ")}. {ngayGio(a.created_at)}</span>
                <span className="block break-words">{[a.noi_day, TEN_QUY_MO()[a.quy_mo]].filter(Boolean).join(". ")}</span>{a.gioi_thieu && <p className="m-0 mt-1 whitespace-pre-wrap">{a.gioi_thieu}</p>}
                {a.status === "cho" && !a.co_tai_khoan && <span className="block font-bold text-warn">{tr("Email này chưa có tài khoản FRACILE đã xác nhận, nên chưa duyệt được.", "Aucun compte confirmé avec cette adresse : validation impossible pour l'instant.", "No confirmed account with this email yet, so it can't be approved.")}</span>}
                {a.status === "cho" && a.ma_trung && maDon === a.ma_muon && <span className="block font-bold text-warn">{tr(`Mã ${a.ma_muon} đã có người dùng. Đặt mã khác rồi duyệt.`, `Le code ${a.ma_muon} est déjà pris. Choisissez-en un autre.`, `Code ${a.ma_muon} is taken. Pick another one.`)}</span>}</div>
              {a.status === "cho" ? <div className="flex flex-wrap items-center gap-2">
                <input value={maDon} maxLength={20} aria-label={tr("Mã đại sứ", "Code ambassadeur", "Ambassador code")} onChange={(e) => setMa({ ...ma, [a.id]: sachMa(e.target.value) })} className={`${O_NHAP} !h-8 !w-36 !py-0 font-bold`} />
                <ChonPhanTram className="!h-8 !w-20 !py-0" gia={pt} tat={dang} onDoi={(v) => setPhanTram({ ...phanTram, [a.id]: v })} />
                <button type="button" disabled={dang} className={`${NUT} ${NHO}`} onClick={() => lam("qt_duyet_don", { p_don: a.id, p_duyet: true, p_ma: maDon, p_percent: pt }, DA_CAP)}><Check size={16} strokeWidth={3} aria-hidden /> {tr("Duyệt & Cấp quyền Giáo viên", "Accepter et ouvrir l'accès", "Approve & grant access")}</button>
                <button type="button" disabled={dang} className={`${NUT_PHU} ${NHO}`} onClick={() => { if (window.confirm(tr(`Từ chối đơn của ${a.ho_ten}?`, `Refuser ${a.ho_ten} ?`, `Decline ${a.ho_ten}?`))) lam("qt_duyet_don", { p_don: a.id, p_duyet: false, p_ma: null }, tr("Đã từ chối đơn.", "Candidature refusée.", "Application declined.")); }}>{tr("Từ chối", "Refuser", "Decline")}</button>
              </div> : <span className="font-bold text-soft">{a.status === "duyet" ? tr("Đã duyệt", "Acceptée", "Approved") : tr("Đã từ chối", "Refusée", "Declined")}</span>}
            </div>); })}
        </section>}
        {hien("rut") && <section className={O}>
          <DauThe Icon={Banknote} mau={MAU_O.luc} tieuDe={tr("Yêu cầu rút tiền", "Demandes de versement", "Payout requests")} moTa={tr("Chuyển khoản bằng ngân hàng của bạn trước, rồi mới bấm « Đánh dấu đã chuyển khoản ».", "Faites le virement, puis « Marquer comme versé ».", "Make the bank transfer first, then click “Mark as paid”.")}><LocXuLy gia={locRut} onDoi={setLocRut} /></DauThe>
          {rut.length === 0 ? <Trong chu={trongKhoi} /> : rut.map((r) => (
            <div key={r.id} className={DONG}>
              <div className="min-w-[200px] flex-1 text-ink"><b>{r.ten}: {tien(r.amount)}</b><span className="block text-soft">{r.bank_name}, {r.bank_account}, {r.bank_holder}. {ngayGio(r.created_at)}</span>{r.ghi_chu && <span className="block text-soft">{r.ghi_chu}</span>}</div>
              {r.status === "cho" ? <>
                <NutChep chu={r.bank_account} className={`${NUT_PHU} ${NHO}`}>{tr("Chép số tài khoản", "Copier le compte", "Copy account")}</NutChep>
                <button type="button" disabled={dang} className={`${NUT} ${NHO}`} onClick={() => { if (window.confirm(tr(`Bạn đã chuyển ${tien(r.amount)} cho ${r.ten}? Bấm xong thì không đổi lại được.`, `Avez-vous versé ${tien(r.amount)} à ${r.ten} ? Action définitive.`, `Have you sent ${tien(r.amount)} to ${r.ten}? This can't be undone.`))) lam("qt_xu_ly_rut", { p_id: r.id, p_da_chuyen: true, p_ghi_chu: null }, tr("Đã ghi là đã chuyển.", "Versement enregistré.", "Marked as paid.")); }}>{tr("Đánh dấu đã chuyển khoản", "Marquer comme versé", "Mark as paid")}</button>
                <button type="button" disabled={dang} className={`${NUT_PHU} ${NHO}`} onClick={() => { const l = window.prompt(tr("Lý do từ chối (giáo viên sẽ đọc được):", "Motif du refus (visible) :", "Reason (the teacher will see it):")); if (l !== null) lam("qt_xu_ly_rut", { p_id: r.id, p_da_chuyen: false, p_ghi_chu: l }, tr("Đã từ chối, tiền trở về số dư của giáo viên.", "Refusé, le montant revient au solde.", "Declined; the amount returns to their balance.")); }}>{tr("Từ chối", "Refuser", "Decline")}</button>
              </> : <span className="font-bold text-soft">{r.status === "da_chuyen" ? tr("Đã chuyển", "Versé", "Paid") : tr("Đã từ chối", "Refusé", "Declined")}</span>}
            </div>))}
        </section>}
        {hien("doi_tac") && <section className={O}>
          <DauThe Icon={GraduationCap} mau={MAU_O.tim} tieuDe={tr("Đối soát theo giáo viên", "Suivi par professeur", "Partners and commissions")} moTa={tr("Đơn đã hoàn tiền không tính vào các con số này.", "Les commandes remboursées ne sont pas comptées.", "Refunded orders are not counted.")} />
          {d.doi_tac.length === 0 ? <Trong chu={trongKhoi} /> : <div className="grid grid-cols-1 gap-3">{d.doi_tac.map((t) => (
            <div key={t.user_id} className="flex min-w-0 flex-wrap items-center gap-2.5 rounded-2xl border border-solid border-line bg-surface2/40 p-3.5 text-sm">
              <div className="flex min-w-[200px] flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-ink"><b>{t.ten}</b><span className="text-soft">@{t.username}</span>
                {t.status !== "active" && <span className="rounded-full bg-warn-soft px-2 py-0.5 text-xs font-bold text-warn">{tr("Đang tạm dừng", "Suspendu", "Suspended")}</span>}
                {t.code && <NutChep chu={t.code} className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-solid border-line bg-surface px-2.5 font-sans text-xs font-extrabold text-ink hover:border-primary/50 hover:text-primary">{t.code}</NutChep>}</div>
              <label className="flex items-center gap-2 text-xs font-bold text-soft">{tr("Hoa hồng", "Commission", "Commission")}
                <ChonPhanTram className="!h-8 !w-20 !py-0" gia={t.commission_percent} tat={dang} onDoi={(v) => lam("qt_dat_doi_tac", { p_user: t.user_id, p_active: t.status === "active", p_percent: v }, tr("Đã đổi mức hoa hồng cho các đơn sau này.", "Commission mise à jour.", "Commission updated for future orders."))} /></label>
              <button type="button" disabled={dang} className={`${NUT_PHU} ${NHO}`} onClick={() => { const mo = t.status !== "active"; if (mo || window.confirm(tr(`Tạm dừng ${t.ten}? Mã ưu đãi, lớp và quyền xem kho bài sẽ ngừng ngay.`, `Suspendre ${t.ten} ? Le code et les accès s'arrêtent aussitôt.`, `Suspend ${t.ten}? Code, classes and access stop immediately.`))) lam("qt_dat_doi_tac", { p_user: t.user_id, p_active: mo, p_percent: null }, mo ? tr("Đã mở lại.", "Réactivé.", "Reactivated.") : tr("Đã tạm dừng.", "Suspendu.", "Suspended.")); }}>{t.status === "active" ? tr("Tạm dừng", "Suspendre", "Suspend") : tr("Mở lại", "Réactiver", "Reactivate")}</button>
              <dl className="m-0 grid w-full grid-cols-2 gap-2 rounded-xl bg-surface px-3 py-2 text-xs sm:grid-cols-4 lg:grid-cols-8">
                {SO_DOI_TAC(t).map(([ten, gia]) => <div key={ten} className="flex min-w-0 flex-col justify-between gap-0.5"><dt className="leading-tight text-soft">{ten}</dt><dd className="m-0 font-extrabold tabular-nums text-ink">{gia}</dd></div>)}
              </dl>
            </div>))}</div>}
        </section>}
        {hien("cap") && <section className={O}>
          <DauThe Icon={UserPlus} mau={MAU_O.xanh} tieuDe={tr("Cấp quyền trực tiếp", "Accorder l'accès", "Grant access directly")} moTa={tr("Người đó phải có tài khoản FRACILE trước. Họ được mở toàn bộ kho bài và đề thi.", "La personne doit déjà avoir un compte.", "They need a FRACILE account first.")} />
          <form className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]" onSubmit={async (e) => { e.preventDefault(); if (await lam("qt_cap_giao_vien", { p_username: cap.u, p_ten: cap.ten, p_ma: cap.ma }, DA_CAP)) setCap({ u: "", ten: "", ma: "" }); }}>
            <Nhan ten="@username"><input value={cap.u} autoComplete="off" onChange={(e) => setCap({ ...cap, u: e.target.value })} className={O_NHAP} /></Nhan>
            <Nhan ten={tr("Tên hiện cho học viên", "Nom affiché", "Name shown to students")}><input value={cap.ten} maxLength={80} placeholder={tr("Cô Lan Anh", "Mme Lan Anh", "Ms Lan Anh")} onChange={(e) => setCap({ ...cap, ten: e.target.value })} className={O_NHAP} /></Nhan>
            <Nhan ten={tr("Mã đại sứ", "Code ambassadeur", "Ambassador code")}><input value={cap.ma} maxLength={20} onChange={(e) => setCap({ ...cap, ma: sachMa(e.target.value) })} className={O_NHAP} /></Nhan>
            <button type="submit" disabled={dang} className={NUT}>{tr("Cấp quyền", "Accorder", "Grant")}</button>
          </form>
        </section>}
      </div>}
    </div>
  );
}
