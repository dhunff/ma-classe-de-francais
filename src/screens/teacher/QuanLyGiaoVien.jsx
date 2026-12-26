import React, { useCallback, useEffect, useState } from "react";
import { Banknote, GraduationCap, Inbox, UserPlus } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { DauThe, MAU_O, THE_NEN } from "../../shared/TheNoiDung.jsx";
import { goiLop, ngayGio } from "../../shared/kenhLop.js";
import { Bao, Cho, Nhan, NUT, NUT_PHU, NutChep, O_NHAP, tien } from "../giaoVien/chung.jsx";

/* Quản trị kênh giáo viên đối tác (26/12, migration 332): duyệt đơn, cấp quyền, hoa hồng, yêu cầu rút tiền. */
const O = `${THE_NEN} p-5`;
const DONG = "flex flex-wrap items-center gap-3 border-0 border-t border-solid border-line py-3 text-sm";
const Trong = () => <p className="m-0 text-sm text-soft">{tr("Chưa có mục nào.", "Rien pour l'instant.", "Nothing yet.")}</p>;

export default function QuanLyGiaoVien() {
  const [d, setD] = useState(null);
  const [bao, setBao] = useState(null);
  const [cap, setCap] = useState({ u: "", ten: "", ma: "" });
  const [ma, setMa] = useState({});
  const [dang, setDang] = useState(false);
  const tai = useCallback(async () => { const r = await goiLop("qt_kenh_giao_vien"); setD(r.ok ? r : { don: [], doi_tac: [], rut: [] }); if (!r.ok) setBao({ loi: r.thongBao }); }, []);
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
  const DA_CAP = tr("Đã cấp quyền giáo viên. Nhờ họ đăng xuất rồi đăng nhập lại để vào Cổng Giáo viên.", "Accès accordé. Le professeur doit se reconnecter.", "Teacher access granted. They need to sign out and back in.");
  return (
    <div className="mx-auto max-w-5xl pb-28">
      <DaiDauTrang kieu="gv_chu" cam="ok" gon tieuDe={tr("Giáo viên đối tác", "Professeurs partenaires", "Partner teachers")}
        moTa={tr("Duyệt đơn, cấp quyền mở lớp, theo dõi hoa hồng và chuyển tiền.", "Validez les demandes, suivez les commissions et les versements.", "Approve applications, track commissions and payouts.")} />
      <Bao bao={bao} />
      {!d ? <Cho /> : <div className="mt-5 grid gap-5">
        <section className={O}>
          <DauThe Icon={Banknote} mau={MAU_O.luc} tieuDe={tr("Yêu cầu rút tiền", "Demandes de versement", "Payout requests")} moTa={tr("Chuyển khoản bằng ngân hàng của bạn trước, rồi mới bấm « Đã chuyển ».", "Faites le virement, puis cliquez sur « Versé ».", "Make the bank transfer first, then click “Paid”.")} />
          {d.rut.length === 0 ? <Trong /> : d.rut.map((r) => (
            <div key={r.id} className={DONG}>
              <div className="min-w-[200px] flex-1 text-ink"><b>{r.ten}: {tien(r.amount)}</b><span className="block text-soft">{r.bank_name}, {r.bank_account}, {r.bank_holder}. {ngayGio(r.created_at)}</span>{r.ghi_chu && <span className="block text-soft">{r.ghi_chu}</span>}</div>
              {r.status === "cho" ? <>
                <NutChep chu={r.bank_account}>{tr("Chép số tài khoản", "Copier le compte", "Copy account")}</NutChep>
                <button type="button" disabled={dang} className={NUT} onClick={() => { if (window.confirm(tr(`Bạn đã chuyển ${tien(r.amount)} cho ${r.ten}? Bấm xong thì không đổi lại được.`, `Avez-vous versé ${tien(r.amount)} à ${r.ten} ? Action définitive.`, `Have you sent ${tien(r.amount)} to ${r.ten}? This can't be undone.`))) lam("qt_xu_ly_rut", { p_id: r.id, p_da_chuyen: true, p_ghi_chu: null }, tr("Đã ghi là đã chuyển.", "Versement enregistré.", "Marked as paid.")); }}>{tr("Đã chuyển", "Versé", "Paid")}</button>
                <button type="button" disabled={dang} className={NUT_PHU} onClick={() => { const l = window.prompt(tr("Lý do từ chối (giáo viên sẽ đọc được):", "Motif du refus (visible) :", "Reason (the teacher will see it):")); if (l !== null) lam("qt_xu_ly_rut", { p_id: r.id, p_da_chuyen: false, p_ghi_chu: l }, tr("Đã từ chối, tiền trở về số dư của giáo viên.", "Refusé, le montant revient au solde.", "Declined; the amount returns to their balance.")); }}>{tr("Từ chối", "Refuser", "Decline")}</button>
              </> : <span className="font-bold text-soft">{r.status === "da_chuyen" ? tr("Đã chuyển", "Versé", "Paid") : tr("Đã từ chối", "Refusé", "Declined")}</span>}
            </div>))}
        </section>
        <section className={O}>
          <DauThe Icon={Inbox} mau={MAU_O.cam} tieuDe={tr("Đơn đăng ký", "Candidatures", "Applications")} />
          {d.don.length === 0 ? <Trong /> : d.don.map((a) => (
            <div key={a.id} className={DONG}>
              <div className="min-w-[200px] flex-1 text-ink"><b>{a.ho_ten}</b><span className="block break-all text-soft">{[a.email, a.dien_thoai, a.noi_day].filter(Boolean).join(", ")}. {ngayGio(a.created_at)}</span>{a.gioi_thieu && <p className="m-0 mt-1 whitespace-pre-wrap">{a.gioi_thieu}</p>}
                {a.status === "cho" && !a.co_tai_khoan && <span className="block font-bold text-warn">{tr("Email này chưa có tài khoản FRACILE đã xác nhận.", "Aucun compte confirmé avec cette adresse.", "No confirmed account with this email.")}</span>}</div>
              {a.status === "cho" ? <>
                <input value={ma[a.id] ?? ""} maxLength={20} placeholder={tr("Mã đại sứ", "Code", "Code")} aria-label={tr("Mã đại sứ", "Code ambassadeur", "Ambassador code")} onChange={(e) => setMa({ ...ma, [a.id]: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })} className={`${O_NHAP} !w-36`} />
                <button type="button" disabled={dang} className={NUT} onClick={() => lam("qt_duyet_don", { p_don: a.id, p_duyet: true, p_ma: ma[a.id] ?? "" }, DA_CAP)}>{tr("Duyệt", "Accepter", "Approve")}</button>
                <button type="button" disabled={dang} className={NUT_PHU} onClick={() => { if (window.confirm(tr(`Từ chối đơn của ${a.ho_ten}?`, `Refuser ${a.ho_ten} ?`, `Decline ${a.ho_ten}?`))) lam("qt_duyet_don", { p_don: a.id, p_duyet: false, p_ma: null }, tr("Đã từ chối đơn.", "Candidature refusée.", "Application declined.")); }}>{tr("Từ chối", "Refuser", "Decline")}</button>
              </> : <span className="font-bold text-soft">{a.status === "duyet" ? tr("Đã duyệt", "Acceptée", "Approved") : tr("Đã từ chối", "Refusée", "Declined")}</span>}
            </div>))}
        </section>
        <section className={O}>
          <DauThe Icon={UserPlus} mau={MAU_O.xanh} tieuDe={tr("Cấp quyền trực tiếp", "Accorder l'accès", "Grant access directly")} moTa={tr("Người đó phải có tài khoản FRACILE trước. Họ được mở toàn bộ kho bài và đề thi.", "La personne doit déjà avoir un compte.", "They need a FRACILE account first.")} />
          <form className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]" onSubmit={async (e) => { e.preventDefault(); if (await lam("qt_cap_giao_vien", { p_username: cap.u, p_ten: cap.ten, p_ma: cap.ma }, DA_CAP)) setCap({ u: "", ten: "", ma: "" }); }}>
            <Nhan ten="@username"><input value={cap.u} autoComplete="off" onChange={(e) => setCap({ ...cap, u: e.target.value })} className={O_NHAP} /></Nhan>
            <Nhan ten={tr("Tên hiện cho học viên", "Nom affiché", "Name shown to students")}><input value={cap.ten} maxLength={80} placeholder={tr("Cô Lan Anh", "Mme Lan Anh", "Ms Lan Anh")} onChange={(e) => setCap({ ...cap, ten: e.target.value })} className={O_NHAP} /></Nhan>
            <Nhan ten={tr("Mã đại sứ", "Code ambassadeur", "Ambassador code")}><input value={cap.ma} maxLength={20} onChange={(e) => setCap({ ...cap, ma: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })} className={O_NHAP} /></Nhan>
            <button type="submit" disabled={dang} className={NUT}>{tr("Cấp quyền", "Accorder", "Grant")}</button>
          </form>
        </section>
        <section className={O}>
          <DauThe Icon={GraduationCap} mau={MAU_O.tim} tieuDe={tr("Giáo viên đang hợp tác", "Partenaires", "Partners")} />
          {d.doi_tac.length === 0 ? <Trong /> : d.doi_tac.map((t) => (
            <div key={t.user_id} className={DONG}>
              <div className="min-w-[200px] flex-1 text-ink"><b>{t.ten}</b> <span className="text-soft">@{t.username}</span><span className="block text-soft">{tr(`Mã ${t.code}, ${t.so_lop} lớp, ${t.so_hs} học viên. Số dư ${tien(t.available_balance)}, đang chờ ${tien(t.pending_balance)}`, `Code ${t.code}, ${t.so_lop} classe(s), ${t.so_hs} élève(s). Solde ${tien(t.available_balance)}, en attente ${tien(t.pending_balance)}`, `Code ${t.code}, ${t.so_lop} class(es), ${t.so_hs} student(s). Balance ${tien(t.available_balance)}, pending ${tien(t.pending_balance)}`)}</span></div>
              <label className="flex items-center gap-2 font-bold text-ink">{tr("Hoa hồng", "Commission", "Commission")}
                <select value={t.commission_percent} disabled={dang} onChange={(e) => lam("qt_dat_doi_tac", { p_user: t.user_id, p_active: t.status === "active", p_percent: Number(e.target.value) }, tr("Đã đổi mức hoa hồng cho các đơn sau này.", "Commission mise à jour.", "Commission updated for future orders."))} className={`${O_NHAP} !w-24`}>{[...new Set([0, 5, 10, 15, 20, 25, t.commission_percent])].sort((a, b) => a - b).map((p) => <option key={p} value={p}>{p}%</option>)}</select></label>
              <button type="button" disabled={dang} className={NUT_PHU} onClick={() => { const mo = t.status !== "active"; if (mo || window.confirm(tr(`Tạm dừng ${t.ten}? Mã ưu đãi, lớp và quyền xem kho bài sẽ ngừng ngay.`, `Suspendre ${t.ten} ? Le code et les accès s'arrêtent aussitôt.`, `Suspend ${t.ten}? Code, classes and access stop immediately.`))) lam("qt_dat_doi_tac", { p_user: t.user_id, p_active: mo, p_percent: null }, mo ? tr("Đã mở lại.", "Réactivé.", "Reactivated.") : tr("Đã tạm dừng.", "Suspendu.", "Suspended.")); }}>{t.status === "active" ? tr("Tạm dừng", "Suspendre", "Suspend") : tr("Mở lại", "Réactiver", "Reactivate")}</button>
            </div>))}
        </section>
      </div>}
    </div>
  );
}
