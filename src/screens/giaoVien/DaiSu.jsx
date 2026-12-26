import React, { useCallback, useState } from "react";
import { Banknote, Gift, HandCoins, Link2, Loader2, MessageCircle, Percent, Users, Wallet } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { DaiLoc, DauThe, MAU_O, OMau, TheTrong } from "../../shared/TheNoiDung.jsx";
import { goiLop, linkMoi, ngayGio } from "../../shared/kenhLop.js";
import { linkGioiThieu, uuDaiMa } from "../../shared/maThayCo.js";
import { TEN_GOI } from "../../shared/tenGoiVip.js";
import { Bao, Cho, docLop, Hong, Hop, Nhan, NUT, NUT_PHU, NutChep, O_NHAP, THE, tien, useDoc } from "./chung.jsx";
import { mauTinNhan } from "./mauTinNhan.js";

/* Mã Đại sứ và hoa hồng (26/12, làm lại 27/12, migration 332 và 333). Mọi con số do máy chủ tính, ở đây chỉ in. */
const O = `${THE} p-5 sm:p-6`;
export default function DaiSu() {
  const [d, tai] = useDoc(() => goiLop("gv_dai_su"));
  const [lop] = useDoc(docLop);
  return (
    <div className="mx-auto max-w-6xl pb-28">
      <DaiDauTrang kieu="gv_cong" cam="yeah" gon tieuDe={tr("Mã Đại sứ & Hoa hồng", "Code ambassadeur et commissions", "Ambassador code and commissions")}
        moTa={tr("Học trò dùng mã của bạn thì được giảm giá, còn bạn nhận hoa hồng.", "Vos élèves profitent d'une réduction, vous recevez une commission.", "Your students save, and you earn a commission.")} />
      {!d ? <Cho /> : d.ok ? <NoiDung d={d} lop={lop} tai={tai} />
        : d.ma === "KHONG_CO_QUYEN" ? <TheTrong Icon={HandCoins} tieuDe={tr("Mục này dành cho giáo viên đối tác.", "Réservé aux professeurs partenaires.", "For partner teachers only.")}>{tr("Tài khoản quản trị không có mã đại sứ.", "Un compte administrateur n'a pas de code.", "Admin accounts have no ambassador code.")}</TheTrong>
          : <Hong d={d} onLai={tai} />}
    </div>
  );
}

function NoiDung({ d, lop, tai }) {
  const [hop, setHop] = useState(null);       // rut | qua | ma
  const [bao, setBao] = useState(null);
  const dong = useCallback(() => setHop(null), []);
  const xong = (chu) => { setHop(null); setBao({ xong: chu }); tai(); };
  const link = linkGioiThieu(d.code);
  return (
    <div className="grid gap-5">
      <Bao bao={bao} />
      <section className={`${THE} grid overflow-hidden lg:grid-cols-[1.15fr_1fr]`}>
        <div className="p-6 sm:p-8">
          <p className="m-0 text-base font-extrabold text-ink">{d.ten}</p>
          <p className="m-0 mt-4 text-sm font-bold text-soft">{tr("Mã độc quyền của bạn", "Votre code exclusif", "Your exclusive code")}</p>
          <p className="m-0 mt-1 break-all text-[clamp(2rem,6vw,3.25rem)] font-extrabold leading-tight tracking-wide text-primary">{d.code}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <NutChep chu={d.code} className={NUT}>{tr("Chép mã", "Copier le code", "Copy code")}</NutChep>
            <NutChep chu={link}>{tr("Chép link có sẵn mã", "Copier le lien avec le code", "Copy link with code")}</NutChep>
          </div>
          <p className="m-0 mt-3 flex items-start gap-2 break-all text-sm text-soft"><Link2 size={15} className="mt-0.5 shrink-0" />{link}</p>
          {d.duoc_dat_ma && <button type="button" onClick={() => setHop("ma")} className="mt-4 cursor-pointer border-0 bg-transparent p-0 text-left font-sans text-sm font-extrabold text-primary hover:underline">{tr("Tự đặt mã đẹp cho riêng bạn (một lần)", "Choisir votre propre code (une seule fois)", "Choose your own code (once only)")}</button>}
        </div>
        <dl className="m-0 grid content-center gap-6 bg-primary-soft p-6 sm:p-8">
          <div className="flex gap-4"><OMau mau={MAU_O.luc} Icon={Percent} className="h-11 w-11 [&>svg]:h-5 [&>svg]:w-5" /><div><dt className="text-sm font-bold text-soft">{tr("Học trò của bạn được", "Vos élèves reçoivent", "Your students get")}</dt><dd className="m-0 text-lg font-extrabold leading-snug text-ink">{d.uu_dai ? uuDaiMa(d.uu_dai) : tr("Mã đang tạm dừng", "Code en pause", "Code paused")}</dd><p className="m-0 mt-1 text-sm leading-relaxed text-soft">{tr("Cho gói VIP 30, 90 và 365 ngày, mỗi người một lần.", "Offres VIP de 30, 90 et 365 jours, une fois par personne.", "On 30, 90 and 365-day VIP plans, once per person.")}</p></div></div>
          <div className="flex gap-4"><OMau mau={MAU_O.xanh} Icon={HandCoins} className="h-11 w-11 [&>svg]:h-5 [&>svg]:w-5" /><div><dt className="text-sm font-bold text-soft">{tr("Bạn nhận", "Vous recevez", "You earn")}</dt><dd className="m-0 text-lg font-extrabold leading-snug text-ink">{tr(`${d.commission_percent}% số tiền học trò trả`, `${d.commission_percent} % du montant payé`, `${d.commission_percent}% of what they pay`)}</dd><p className="m-0 mt-1 text-sm leading-relaxed text-soft">{tr("Khi học trò mua VIP bằng mã của bạn. Học viên trong lớp nâng cấp hoặc gia hạn mà không nhập mã vẫn tính cho bạn, trong 60 ngày từ lúc vào lớp.", "Pour chaque achat avec votre code. Les achats et renouvellements des élèves de vos classes comptent même sans code, pendant 60 jours après leur arrivée.", "On purchases made with your code. Purchases and renewals by students in your classes count even without it, for 60 days after joining.")}</p></div></div>
        </dl>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        {d.so_hs_dung_ma !== undefined && <So Icon={Users} mau={MAU_O.tim} nhan={tr("Số học viên dùng mã", "Élèves ayant utilisé le code", "Students who used the code")} v={d.so_hs_dung_ma} />}
        <So Icon={Wallet} mau={MAU_O.luc} nhan={tr("Số dư hoa hồng khả dụng", "Solde disponible", "Available balance")} v={tien(d.available_balance)} phu={d.pending_balance > 0 ? tr(`Đang chờ thêm ${tien(d.pending_balance)}, khoản mới phải qua 7 ngày.`, `En attente : ${tien(d.pending_balance)} (7 jours).`, `Pending: ${tien(d.pending_balance)} (7-day hold).`) : tr("Khoản mới vào số dư sau 7 ngày.", "Disponible après 7 jours.", "New commissions clear after 7 days.")} />
        {d.tong_thu !== undefined && <So Icon={HandCoins} mau={MAU_O.xanh} nhan={tr("Tổng thu nhập tích luỹ", "Total cumulé", "Total earned")} v={tien(d.tong_thu)} />}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => setHop("rut")} className={`${NUT} !px-6 !py-3`}><Banknote size={17} /> {tr("Yêu cầu rút tiền về Ngân hàng", "Demander un virement", "Request a bank payout")}</button>
        <button type="button" onClick={() => setHop("qua")} className={`${NUT_PHU} !px-6 !py-3`}><Gift size={17} /> {tr("Đổi Mã Quà Tặng VIP tặng học trò", "Offrir un code VIP à un élève", "Swap for a VIP gift code")}</button>
      </div>

      <MauTin d={d} lop={lop} link={link} />

      {d.qua.length > 0 && (
        <section className={O}>
          <DauThe Icon={Gift} mau={MAU_O.tim} tieuDe={tr("Mã quà của bạn", "Vos codes cadeaux", "Your gift codes")} moTa={tr("Học trò nhập mã quà ở ô mã ưu đãi trong hộp thanh toán VIP là được mở VIP, không phải trả tiền.", "L'élève saisit le code au paiement VIP, sans rien payer.", "Students enter the code at VIP checkout and pay nothing.")} />
          <ul className="m-0 grid list-none gap-0 p-0">{d.qua.map((q) => (
            <li key={q.code} className="flex flex-wrap items-center gap-3 border-0 border-t border-solid border-line py-2.5 text-sm text-ink first:border-t-0"><b className="tracking-wider">{q.code}</b><span className="flex-1 text-soft">{TEN_GOI()[q.goi]}</span>{q.used_at ? <span className="font-bold text-soft">{tr("Đã dùng", "Utilisé", "Used")}</span> : <NutChep chu={q.code}>{tr("Chép", "Copier", "Copy")}</NutChep>}</li>))}</ul>
        </section>)}
      <LichSu d={d} />

      {hop === "rut" && <HopRut d={d} onDong={dong} onXong={() => xong(tr("Đã gửi yêu cầu rút tiền. FRACILE chuyển khoản xong sẽ cập nhật ở mục lịch sử.", "Demande envoyée. Le virement apparaîtra dans l'historique.", "Request sent. We'll update the history once it's paid."))} />}
      {hop === "qua" && <HopQua d={d} onDong={dong} onXong={(m) => xong(tr(`Đã đổi mã quà ${m}. Chép ở mục « Mã quà của bạn ».`, `Code cadeau ${m} créé.`, `Gift code ${m} created. Copy it below.`))} />}
      {hop === "ma" && <HopMa onDong={dong} onXong={(m) => xong(tr(`Mã mới của bạn là ${m}.`, `Votre nouveau code : ${m}.`, `Your new code is ${m}.`))} />}
    </div>
  );
}

const So = ({ Icon, mau, nhan, v, phu }) => (
  <section className={`${THE} flex items-start gap-4 p-5`}><OMau mau={mau} Icon={Icon} className="h-11 w-11 [&>svg]:h-5 [&>svg]:w-5" /><div className="min-w-0"><h2 className="m-0 text-sm font-bold text-soft">{nhan}</h2><p className="m-0 mt-0.5 break-words text-2xl font-extrabold tabular-nums tracking-tight text-ink">{v}</p>{phu && <p className="m-0 mt-1 text-sm leading-snug text-soft">{phu}</p>}</div></section>
);

function MauTin({ d, lop, link }) {
  const mo = lop?.ok ? lop.ds.filter((l) => l.is_active) : [];
  const [chon, setChon] = useState(null);
  const l = mo.find((x) => x.id === chon) ?? mo[0];
  return (
    <section id="mau-tin" className={O}>
      <DauThe Icon={MessageCircle} mau={MAU_O.troi} tieuDe={tr("Mẫu tin nhắn gửi nhóm lớp", "Modèles de messages", "Ready-made messages")} moTa={tr("Tên lớp, mã lớp và mã giảm giá đã điền sẵn. Chép rồi dán vào Zalo, Messenger hay Facebook.", "Nom, code de classe et réduction déjà remplis. Copiez, collez.", "Class name, class code and discount are filled in. Copy and paste.")} />
      {!lop ? <Cho /> : !lop.ok ? <Bao bao={{ loi: lop.thongBao }} /> : !l ? <p className="m-0 text-sm text-soft">{tr("Tạo một lớp trước, mẫu tin sẽ tự điền theo lớp đó.", "Créez d'abord une classe.", "Create a class first and these will fill in.")}</p> : (
        <>
          {mo.length > 1 && <div className="mb-4 flex"><DaiLoc muc={mo.map((x) => [x.id, x.name])} chon={l.id} onChon={setChon} /></div>}
          <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">{mauTinNhan({ lop: l, link: linkMoi(l.join_code), maGiam: d.code, uuDai: d.uu_dai && uuDaiMa(d.uu_dai), linkGia: link }).map(([k, ten, chu]) => (
            <li key={k} className="flex flex-col rounded-2xl bg-surface2 p-4"><h3 className="m-0 text-sm font-extrabold text-ink">{tr(...ten)}</h3><p lang="vi" className="m-0 mt-2 flex-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-ink">{chu}</p><div className="mt-3"><NutChep chu={chu}>{tr("Chép tin nhắn", "Copier le message", "Copy message")}</NutChep></div></li>))}</ul>
        </>)}
    </section>
  );
}

function LichSu({ d }) {
  const hh = (x) => (x.status === "huy" ? tr("Đã huỷ (hoàn tiền)", "Annulée (remboursement)", "Cancelled (refunded)") : new Date(x.available_at) > new Date() ? tr(`Rút được từ ${ngayGio(x.available_at)}`, `Disponible le ${ngayGio(x.available_at)}`, `Available from ${ngayGio(x.available_at)}`) : tr("Đã vào số dư", "Au solde", "In your balance"));
  const chi = (x) => ({ cho: tr("Chờ xử lý", "En attente", "Pending"), da_chuyen: tr("Đã xong", "Versé", "Paid"), tu_choi: tr("Bị từ chối", "Refusé", "Declined") }[x.status] ?? x.status);
  const DONG = "flex flex-wrap items-baseline gap-x-4 gap-y-1 border-0 border-t border-solid border-line py-2.5 text-sm";
  return (
    <section className={O}>
      <DauThe Icon={HandCoins} mau={MAU_O.xanh} tieuDe={tr("Lịch sử hoa hồng", "Historique des commissions", "Commission history")} />
      {d.hoa_hong.length === 0 ? <p className="m-0 text-sm text-soft">{tr("Chưa có khoản nào. Gửi mã cho học trò để bắt đầu.", "Rien pour l'instant. Partagez votre code.", "Nothing yet. Share your code to get started.")}</p> : (
        <ul className="m-0 grid list-none p-0">{d.hoa_hong.map((x, i) => <li key={i} className={DONG}><b className={`w-28 tabular-nums ${x.status === "huy" ? "text-soft line-through" : "text-ok"}`}>+{tien(x.amount)}</b><span className="flex-1 text-ink">{TEN_GOI()[x.goi] ?? x.goi}, {tien(x.so_tien)}, {ngayGio(x.created_at)}</span><span className="text-soft">{hh(x)}</span></li>)}</ul>)}
      {d.chi.length > 0 && <><h3 className="m-0 mt-5 text-sm font-extrabold text-ink">{tr("Đã rút và đã đổi", "Versements et échanges", "Payouts and swaps")}</h3>
        <ul className="m-0 mt-1 grid list-none p-0">{d.chi.map((x, i) => <li key={i} className={DONG}><b className="w-28 tabular-nums text-ink">-{tien(x.amount)}</b><span className="flex-1 text-ink">{x.kieu === "rut" ? tr("Rút tiền", "Virement", "Payout") : tr("Đổi mã quà", "Code cadeau", "Gift code")}, {ngayGio(x.created_at)}{x.ghi_chu ? `. ${x.ghi_chu}` : ""}</span><span className="text-soft">{chi(x)}</span></li>)}</ul></>}
    </section>
  );
}

function HopRut({ d, onDong, onXong }) {
  const [f, setF] = useState({ n: d.bank.bank_name ?? "", a: d.bank.bank_account ?? "", h: d.bank.bank_holder ?? "", tien: String(d.available_balance >= d.rut_toi_thieu ? d.available_balance : "") });
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);
  const thieu = d.rut_toi_thieu - d.available_balance;
  const gui = async (e) => {
    e.preventDefault(); if (dang) return;
    if (thieu > 0) { setBao({ loi: tr(`Số dư cần thêm ${tien(thieu)} nữa mới rút được.`, `Il manque ${tien(thieu)}.`, `You need ${tien(thieu)} more.`) }); return; }
    setDang(true); setBao(null);
    let r = await goiLop("gv_luu_ngan_hang", { p_bank_name: f.n, p_bank_account: f.a, p_bank_holder: f.h });
    if (r.ok) r = await goiLop("gv_yeu_cau_rut", { p_amount: Number(f.tien.replace(/\D/g, "")) || 0 });
    setDang(false);
    if (r.ok) onXong(); else setBao({ loi: r.thongBao });
  };
  return (
    <Hop tieuDe={tr("Rút tiền về Ngân hàng", "Virement bancaire", "Bank payout")} onDong={onDong}>
      <form onSubmit={gui} className="grid gap-4">
        <p className={`m-0 rounded-2xl p-4 text-sm leading-relaxed ${thieu > 0 ? "bg-warn-soft text-warn" : "bg-primary-soft text-ink"}`}>{tr(`Số dư khả dụng: ${tien(d.available_balance)}. Rút từ ${tien(d.rut_toi_thieu)}.`, `Disponible : ${tien(d.available_balance)}. Minimum : ${tien(d.rut_toi_thieu)}.`, `Available: ${tien(d.available_balance)}. Minimum: ${tien(d.rut_toi_thieu)}.`)}</p>
        <Nhan ten={tr("Ngân hàng", "Banque", "Bank")}><input value={f.n} onChange={(e) => setF({ ...f, n: e.target.value })} className={O_NHAP} /></Nhan>
        <Nhan ten={tr("Số tài khoản", "Numéro de compte", "Account number")}><input value={f.a} inputMode="numeric" autoComplete="off" onChange={(e) => setF({ ...f, a: e.target.value })} className={O_NHAP} /></Nhan>
        <Nhan ten={tr("Chủ tài khoản", "Titulaire", "Account holder")}><input value={f.h} onChange={(e) => setF({ ...f, h: e.target.value })} className={O_NHAP} /></Nhan>
        <Nhan ten={tr("Số tiền muốn rút (₫)", "Montant (₫)", "Amount (₫)")}><input value={f.tien} inputMode="numeric" onChange={(e) => setF({ ...f, tien: e.target.value })} className={`${O_NHAP} font-extrabold tabular-nums`} /></Nhan>
        <Bao bao={bao} />
        <button type="submit" disabled={dang} className={NUT}>{dang ? <Loader2 size={15} className="mcf-spin" /> : <Banknote size={15} />}{tr("Gửi yêu cầu rút tiền", "Envoyer la demande", "Send payout request")}</button>
      </form>
    </Hop>
  );
}

function HopQua({ d, onDong, onXong }) {
  const [goi, setGoi] = useState(Object.keys(d.gia_qua)[0]);
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);
  const doi = async () => {
    if (dang) return;
    if (d.available_balance < d.gia_qua[goi]) { setBao({ loi: tr(`Số dư còn thiếu ${tien(d.gia_qua[goi] - d.available_balance)}.`, `Il manque ${tien(d.gia_qua[goi] - d.available_balance)}.`, `You're ${tien(d.gia_qua[goi] - d.available_balance)} short.`) }); return; }
    setDang(true); setBao(null);
    const r = await goiLop("gv_doi_ma_qua", { p_goi: goi });
    setDang(false);
    if (r.ok) onXong(r.code); else setBao({ loi: r.thongBao });
  };
  return (
    <Hop tieuDe={tr("Đổi Mã Quà Tặng VIP", "Code cadeau VIP", "VIP gift code")} onDong={onDong}>
      <div className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-2">{Object.entries(d.gia_qua).map(([g, gia]) => (
          <button key={g} type="button" onClick={() => { setGoi(g); setBao(null); }} aria-pressed={goi === g} className={`cursor-pointer rounded-2xl border-2 border-solid p-4 text-left font-sans ${goi === g ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-primary/50"}`}><Gift size={20} className="text-primary" /><b className="mt-2 block text-base text-ink">{TEN_GOI()[g]}</b><span className="text-sm tabular-nums text-soft">{tien(gia)}</span></button>))}</div>
        <p className="m-0 text-sm leading-relaxed text-soft">{tr("Trừ vào số dư hoa hồng khả dụng và không hoàn lại được. Mỗi mã dùng cho một học trò.", "Déduit du solde, non remboursable. Un code par élève.", "Taken from your available balance and can't be refunded. One code per student.")}</p>
        <Bao bao={bao} />
        <button type="button" onClick={doi} disabled={dang} className={NUT}>{dang && <Loader2 size={15} className="mcf-spin" />}{tr(`Đổi ${tien(d.gia_qua[goi])} lấy mã`, `Échanger ${tien(d.gia_qua[goi])}`, `Spend ${tien(d.gia_qua[goi])}`)}</button>
      </div>
    </Hop>
  );
}

function HopMa({ onDong, onXong }) {
  const [ma, setMa] = useState("");
  const [chac, setChac] = useState(false);
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);
  const gui = async (e) => {
    e.preventDefault(); if (dang) return;
    if (ma.length < 3 || ma.startsWith("QUA")) { setBao({ loi: tr("Mã cần 3 đến 20 chữ không dấu hoặc số, và không bắt đầu bằng QUA.", "3 à 20 lettres ou chiffres, sans commencer par QUA.", "3 to 20 letters or digits, not starting with QUA.") }); return; }
    if (!chac) { setChac(true); setBao(null); return; }
    setDang(true); setBao(null);
    const r = await goiLop("gv_dat_ma_dai_su", { p_code: ma });
    setDang(false); setChac(false);
    if (r.ok) onXong(r.code ?? ma); else setBao({ loi: r.thongBao });
  };
  return (
    <Hop tieuDe={tr("Tự đặt mã đại sứ", "Choisir votre code", "Choose your code")} onDong={onDong}>
      <form onSubmit={gui} className="grid gap-4">
        <Nhan ten={tr("Mã bạn muốn (3 đến 20 chữ không dấu hoặc số)", "Code souhaité (3 à 20 lettres ou chiffres)", "Your code (3 to 20 letters or digits)")}><input autoFocus value={ma} maxLength={20} autoComplete="off" spellCheck={false} placeholder="COANHPHAP" onChange={(e) => { setMa(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "")); setChac(false); }} className={`${O_NHAP} !text-lg font-extrabold tracking-wider`} /></Nhan>
        <p className="m-0 text-sm leading-relaxed text-soft">{tr("Chỉ đặt được một lần. Mã cũ và link cũ ngừng hoạt động ngay, nên hãy gửi lại mã mới cho học trò.", "Une seule fois. L'ancien code et l'ancien lien cessent de fonctionner.", "One time only. Your old code and link stop working right away.")}</p>
        {chac && <p role="status" className="m-0 rounded-xl bg-warn-soft p-3 text-sm font-bold text-warn">{tr(`Dùng mã ${ma} mãi mãi? Bấm lần nữa để xác nhận.`, `Garder ${ma} définitivement ? Cliquez à nouveau.`, `Keep ${ma} for good? Click again to confirm.`)}</p>}
        <Bao bao={bao} />
        <button type="submit" disabled={dang} className={NUT}>{dang && <Loader2 size={15} className="mcf-spin" />}{chac ? tr("Xác nhận mã này", "Confirmer", "Confirm this code") : tr("Đặt mã", "Choisir ce code", "Set code")}</button>
      </form>
    </Hop>
  );
}
