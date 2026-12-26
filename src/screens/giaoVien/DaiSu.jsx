import React, { useCallback, useEffect, useState } from "react";
import { Banknote, Gift, HandCoins, Landmark, Loader2, Tag } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { DauThe, MAU_O, THE_NEN, TheTrong } from "../../shared/TheNoiDung.jsx";
import { goiLop, ngayGio } from "../../shared/kenhLop.js";
import { uuDaiMa } from "../../shared/maThayCo.js";
import { TEN_GOI } from "../../shared/tenGoiVip.js";
import { Bao, Cho, Nhan, NUT, NUT_PHU, NutChep, O_NHAP, tien } from "./chung.jsx";

/* Đại sứ (26/12, migration 332): mã riêng, hoa hồng, rút tiền, đổi mã quà. Mọi con số do máy chủ tính, ở đây chỉ in. */
const O = `${THE_NEN} p-5`;
export default function DaiSu() {
  const [d, setD] = useState(null);
  const [bao, setBao] = useState(null);
  const tai = useCallback(async () => setD(await goiLop("gv_dai_su")), []);
  useEffect(() => { tai(); }, [tai]);
  const lam = async (ham, ts, chu) => {
    setBao(null);
    const r = await goiLop(ham, ts);
    setBao(r.ok ? { xong: typeof chu === "function" ? chu(r) : chu } : { loi: r.thongBao });
    if (r.ok) tai();
    return r.ok;
  };
  return (
    <div className="mx-auto max-w-5xl pb-28">
      <DaiDauTrang kieu="gv_chu" cam="yeah" gon tieuDe={tr("Đại sứ & hoa hồng", "Ambassadeur et commissions", "Ambassador & commissions")}
        moTa={tr("Học viên dùng mã của bạn khi mua VIP thì được ưu đãi, còn bạn nhận hoa hồng.", "Vos élèves profitent d'une réduction avec votre code, et vous recevez une commission.", "Students get a discount with your code, and you earn a commission.")} />
      {!d ? <Cho /> : !d.ok ? <TheTrong Icon={HandCoins} tieuDe={d.ma === "KHONG_CO_QUYEN" ? tr("Mục này dành cho giáo viên đối tác.", "Réservé aux professeurs partenaires.", "For partner teachers only.") : d.thongBao}>{d.ma === "KHONG_CO_QUYEN" && tr("Tài khoản quản trị không có mã đại sứ. Xem mọi khoản hoa hồng ở Cổng Quản trị, mục Giáo viên đối tác.", "Un compte administrateur n'a pas de code. Voyez « Professeurs partenaires » dans l'administration.", "Admin accounts have no code. See Partner teachers in the admin area.")}</TheTrong>
        : <NoiDung d={d} bao={bao} lam={lam} />}
    </div>
  );
}

function NoiDung({ d, bao, lam }) {
  const [bank, setBank] = useState({ n: d.bank.bank_name ?? "", a: d.bank.bank_account ?? "", h: d.bank.bank_holder ?? "" });
  const [rut, setRut] = useState("");
  const [dang, setDang] = useState("");
  const chay = async (k, f) => { if (dang) return; setDang(k); await f(); setDang(""); };
  const Q = (k) => dang === k && <Loader2 size={15} className="mcf-spin" />;
  const TT_HH = (x) => (x.status === "huy" ? tr("Đã huỷ (hoàn tiền)", "Annulée (remboursement)", "Cancelled (refunded)") : new Date(x.available_at) > new Date() ? tr(`Rút được từ ${ngayGio(x.available_at)}`, `Disponible le ${ngayGio(x.available_at)}`, `Available from ${ngayGio(x.available_at)}`) : tr("Đã vào số dư", "Au solde", "In your balance"));
  const TT_CHI = (x) => ({ cho: tr("Chờ xử lý", "En attente", "Pending"), da_chuyen: tr("Đã xong", "Versé", "Paid"), tu_choi: tr("Bị từ chối", "Refusé", "Declined") }[x.status] ?? x.status);
  return (
    <div className="grid gap-5">
      <Bao bao={bao} />
      <div className="grid gap-5 md:grid-cols-2">
        <section className={O}>
          <DauThe Icon={Tag} mau={MAU_O.xanh} tieuDe={tr("Mã đại sứ của bạn", "Votre code", "Your code")} moTa={tr("Học viên trong lớp mở hộp thanh toán VIP là mã tự điền sẵn.", "Il est prérempli pour les élèves de vos classes.", "Pre-filled at checkout for students in your classes.")} />
          <p className="m-0 break-all text-3xl font-extrabold tracking-wider text-primary">{d.code}</p>
          <p className="m-0 mt-2 text-sm leading-relaxed text-ink">{d.uu_dai && tr(`Học viên được ${uuDaiMa(d.uu_dai)} (gói 30, 90 và 365 ngày).`, `Vos élèves : ${uuDaiMa(d.uu_dai)} (30, 90 et 365 jours).`, `Students get ${uuDaiMa(d.uu_dai)} (30, 90 and 365-day plans).`)} {tr(`Bạn nhận ${d.commission_percent}% số tiền học viên trả.`, `Vous touchez ${d.commission_percent} % du montant payé.`, `You earn ${d.commission_percent}% of what they pay.`)}</p>
          <div className="mt-3"><NutChep chu={d.code}>{tr("Chép mã", "Copier le code", "Copy code")}</NutChep></div>
        </section>
        <section className={O}>
          <DauThe Icon={HandCoins} mau={MAU_O.luc} tieuDe={tr("Số dư", "Solde", "Balance")} />
          <p className="m-0 text-3xl font-extrabold tabular-nums text-ink">{tien(d.available_balance)}</p>
          <p className="m-0 mt-1 text-sm text-soft">{tr(`Rút được ngay. Đang chờ thêm ${tien(d.pending_balance)} (khoản mới phải qua 7 ngày).`, `Disponible. En attente : ${tien(d.pending_balance)} (délai de 7 jours).`, `Available now. Pending: ${tien(d.pending_balance)} (7-day hold).`)}</p>
          <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); chay("rut", () => lam("gv_yeu_cau_rut", { p_amount: Number(rut.replace(/\D/g, "")) || 0 }, tr("Đã gửi yêu cầu rút tiền. FRACILE sẽ chuyển khoản và cập nhật ở đây.", "Demande envoyée.", "Payout request sent."))); }}>
            <input inputMode="numeric" value={rut} onChange={(e) => setRut(e.target.value)} aria-label={tr("Số tiền muốn rút", "Montant", "Amount")} placeholder={tr(`Từ ${tien(d.rut_toi_thieu)}`, `Dès ${tien(d.rut_toi_thieu)}`, `From ${tien(d.rut_toi_thieu)}`)} className={`${O_NHAP} !w-44`} />
            <button type="submit" className={NUT}>{Q("rut") || <Banknote size={15} />}{tr("Yêu cầu rút tiền", "Demander un virement", "Request payout")}</button>
          </form>
        </section>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <section className={O}>
          <DauThe Icon={Landmark} mau={MAU_O.xanh} tieuDe={tr("Tài khoản nhận tiền", "Compte bancaire", "Bank account")} />
          <form className="grid gap-3" onSubmit={(e) => { e.preventDefault(); chay("bank", () => lam("gv_luu_ngan_hang", { p_bank_name: bank.n, p_bank_account: bank.a, p_bank_holder: bank.h }, tr("Đã lưu tài khoản nhận tiền.", "Compte enregistré.", "Bank details saved."))); }}>
            <Nhan ten={tr("Ngân hàng", "Banque", "Bank")}><input value={bank.n} onChange={(e) => setBank({ ...bank, n: e.target.value })} className={O_NHAP} /></Nhan>
            <Nhan ten={tr("Số tài khoản", "Numéro de compte", "Account number")}><input value={bank.a} inputMode="numeric" autoComplete="off" onChange={(e) => setBank({ ...bank, a: e.target.value })} className={O_NHAP} /></Nhan>
            <Nhan ten={tr("Chủ tài khoản", "Titulaire", "Account holder")}><input value={bank.h} onChange={(e) => setBank({ ...bank, h: e.target.value })} className={O_NHAP} /></Nhan>
            <button type="submit" className={`${NUT_PHU} justify-self-start`}>{Q("bank")}{tr("Lưu tài khoản", "Enregistrer", "Save")}</button>
          </form>
        </section>
        <section className={O}>
          <DauThe Icon={Gift} mau={MAU_O.tim} tieuDe={tr("Đổi hoa hồng lấy mã quà VIP", "Offrir du VIP", "Swap for VIP gift codes")} moTa={tr("Học viên nhập mã quà ở ô mã ưu đãi trong hộp thanh toán là có VIP, không phải trả tiền.", "L'élève saisit le code au paiement et devient VIP sans payer.", "Students enter the code at checkout and get VIP for free.")} />
          <div className="flex flex-wrap gap-2">{Object.entries(d.gia_qua).map(([g, gia]) => (
            <button key={g} type="button" className={NUT_PHU} onClick={() => { if (window.confirm(tr(`Dùng ${tien(gia)} trong số dư để lấy một mã ${TEN_GOI()[g]}? Không hoàn lại được.`, `Utiliser ${tien(gia)} pour un code ${TEN_GOI()[g]} ? Non remboursable.`, `Spend ${tien(gia)} on a ${TEN_GOI()[g]} code? This can't be undone.`))) chay(g, () => lam("gv_doi_ma_qua", { p_goi: g }, (r) => tr(`Mã quà: ${r.code}`, `Code cadeau : ${r.code}`, `Gift code: ${r.code}`))); }}>{Q(g)}{TEN_GOI()[g]}: {tien(gia)}</button>))}</div>
          {d.qua.length > 0 && <ul className="m-0 mt-4 grid max-h-56 list-none gap-2 overflow-y-auto p-0">{d.qua.map((q) => (
            <li key={q.code} className="flex flex-wrap items-center gap-2 text-sm text-ink"><code className="font-extrabold tracking-wider">{q.code}</code><span className="flex-1 text-soft">{TEN_GOI()[q.goi]}</span>{q.used_at ? <span className="font-bold text-soft">{tr("Đã dùng", "Utilisé", "Used")}</span> : <NutChep chu={q.code}>{tr("Chép", "Copier", "Copy")}</NutChep>}</li>))}</ul>}
        </section>
      </div>
      <section className={O}>
        <DauThe Icon={HandCoins} mau={MAU_O.xanh} tieuDe={tr("Lịch sử hoa hồng", "Historique des commissions", "Commission history")} moTa={tr("Tính cho đơn dùng mã của bạn, hoặc đơn của học viên vào lớp bạn trong 60 ngày trước đó.", "Commandes avec votre code, ou d'élèves ayant rejoint votre classe dans les 60 jours précédents.", "Orders using your code, or by students who joined your class in the previous 60 days.")} />
        {d.hoa_hong.length === 0 ? <p className="m-0 text-sm text-soft">{tr("Chưa có khoản nào.", "Rien pour l'instant.", "Nothing yet.")}</p> : (
          <ul className="m-0 grid list-none gap-0 p-0">{d.hoa_hong.map((x, i) => (
            <li key={i} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-0 border-t border-solid border-line py-2.5 text-sm"><b className={`w-28 tabular-nums ${x.status === "huy" ? "text-soft line-through" : "text-ok"}`}>+{tien(x.amount)}</b><span className="flex-1 text-ink">{TEN_GOI()[x.goi] ?? x.goi}, {tien(x.so_tien)}, {ngayGio(x.created_at)}</span><span className="text-soft">{TT_HH(x)}</span></li>))}</ul>)}
        {d.chi.length > 0 && <><h3 className="m-0 mt-5 text-sm font-extrabold text-ink">{tr("Đã rút và đã đổi", "Versements et échanges", "Payouts and swaps")}</h3>
          <ul className="m-0 mt-1 grid list-none gap-0 p-0">{d.chi.map((x, i) => (
            <li key={i} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-0 border-t border-solid border-line py-2.5 text-sm"><b className="w-28 tabular-nums text-ink">-{tien(x.amount)}</b><span className="flex-1 text-ink">{x.kieu === "rut" ? tr("Rút tiền", "Virement", "Payout") : tr("Đổi mã quà", "Code cadeau", "Gift code")}, {ngayGio(x.created_at)}{x.ghi_chu ? `. ${x.ghi_chu}` : ""}</span><span className="text-soft">{TT_CHI(x)}</span></li>))}</ul></>}
      </section>
    </div>
  );
}
