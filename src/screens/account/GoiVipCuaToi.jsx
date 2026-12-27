import React, { useCallback, useEffect, useState } from "react";
import { Crown, PenLine, Mic, GraduationCap, Gift, Loader2, AlertTriangle, Receipt, Sparkles } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { supabase } from "../../storageShim.js";
import { load } from "../../shared/storage.js";
import { PAYMENT_KEY, fmtPrice } from "../../shared/access.js";
import { FREE, goiVip } from "../../shared/vip.js";
import { docHanMuc } from "../../shared/goiVipMay.js";
import { TEN_GOI } from "../../shared/tenGoiVip.js";
import { EMAIL_LIEN_HE } from "../../shared/emailLienHe.js";
import PaymentModal from "../student/PaymentModal.jsx";

/* Tab « Gói VIP & Hạn mức » ở trang Tài khoản (26/12, chủ dự án « Prompt 3/4 »). Mọi số đọc từ máy chủ: han_muc_cua_toi,
 * toi_la_vip, vip_giao_dich (RLS chỉ trả dòng của mình). Đọc hỏng thì nói là hỏng, không hiện 0.
 * Số lượt còn lại hiện ra ở đây là do chủ dự án yêu cầu. `thu` = dữ liệu mẫu cho /preview.html. */
const VN = "Asia/Ho_Chi_Minh";
const ngay = (s) => new Date(s).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: VN });
const O = "rounded-2xl border border-solid border-line bg-surface p-5 shadow-sm sm:p-6";
const TD = "m-0 text-base font-extrabold text-ink";

function Thanh({ Icon, ten, con, tran, khongHan, ghiChu }) {
  const het = !khongHan && con <= 0;
  return (
    <li className="py-3.5 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 text-sm font-bold text-ink"><Icon size={17} aria-hidden className="shrink-0 text-primary" />{ten}</span>
        <span className={`shrink-0 text-sm font-extrabold tabular-nums ${het ? "text-danger" : "text-ink"}`}>
          {khongHan ? tr("Không giới hạn", "Illimité", "Unlimited") : het ? tr("Hết lượt", "Épuisé", "None left") : tr(`Còn ${con}/${tran} lượt`, `${con}/${tran} restant(s)`, `${con}/${tran} left`)}
        </span>
      </div>
      {!khongHan && (
        <div role="progressbar" aria-label={ten} aria-valuemin={0} aria-valuemax={tran} aria-valuenow={con} className="mt-2 h-2 overflow-hidden rounded-full bg-surface2">
          <div className="h-full rounded-full bg-primary" style={{ width: `${tran ? Math.min(100, (con / tran) * 100) : 0}%` }} />
        </div>
      )}
      {ghiChu && <p className="m-0 mt-1.5 text-xs leading-relaxed text-soft">{ghiChu}</p>}
    </li>
  );
}

const ghiChuAi = (h, loai) => ({
  tan_thu: tr(`Quà tân thủ, dùng lúc nào cũng được. Dùng hết thì mỗi tuần có ${FREE.tuan[loai]} lượt.`, `Cadeau de bienvenue, sans date limite. Ensuite, ${FREE.tuan[loai]} par semaine.`, `Welcome gift, use it any time. After that you get ${FREE.tuan[loai]} a week.`),
  tuan: tr(`Lượt của tuần này. Lượt mới mở lúc 0 giờ thứ Hai ${h.moc_moi ? ngay(h.moc_moi) : ""}.`, `Pour cette semaine. Nouveaux essais lundi ${h.moc_moi ? ngay(h.moc_moi) : ""} à minuit.`, `For this week. New uses unlock at midnight on Monday ${h.moc_moi ? ngay(h.moc_moi) : ""}.`),
  ve: tr("Vé đổi bằng XP, dùng khi đã hết lượt miễn phí của tuần. Không hết hạn.", "Tickets obtenus avec vos XP, utilisés après les essais gratuits de la semaine. Sans date limite.", "Tickets bought with XP, used once this week's free uses are gone. They don't expire."),
  ngay: tr("Lượt của hôm nay. Lượt mới mở lúc 0 giờ.", "Pour aujourd'hui. Nouveaux essais à minuit.", "For today. New uses unlock at midnight."),
  goi_7n: h.goi === "GT_3N" ? tr("Tính cho đợt VIP tặng đang chạy.", "Pour la période VIP offerte en cours.", "For the current gifted VIP period.")
    : tr("Tính cho cả gói 7 ngày.", "Pour toute la durée de l'offre 7 jours.", "For the whole 7-day plan."),
  cu: tr("Dùng chung cho mọi việc AI trong hôm nay. Lượt mới mở lúc 0 giờ.", "Partagé entre toutes les fonctions IA du jour. Nouveaux essais à minuit.", "Shared by every AI feature today. New uses unlock at midnight."),
}[h.nguon]);

export default function GoiVipCuaToi({ name, thu }) {
  const [vip, setVip] = useState(thu?.vip);          // undefined = đang tải, null = không đọc được
  const [han, setHan] = useState(thu?.han);
  const [gd, setGd] = useState(thu?.gd);
  const [mua, setMua] = useState(null);              // { cfg } khi hộp thanh toán đang mở
  const [dangMo, setDangMo] = useState(false);
  const [loiMo, setLoiMo] = useState("");

  const tai = useCallback(() => {
    if (thu) return undefined;
    let con = true;
    const dat = (p, set) => Promise.resolve(p).then((x) => { if (con) set(x ?? null); }, () => { if (con) set(null); });
    dat(supabase.rpc("toi_la_vip").then(({ data, error }) => (error ? null : data)), setVip);
    dat(docHanMuc(), setHan);
    dat(supabase.from("vip_giao_dich").select("id, goi, so_tien, so_ngay, created_at, thu_hoi").order("created_at", { ascending: false }).order("id", { ascending: false })
      .then(({ data, error }) => (error ? null : data)), setGd);
    return () => { con = false; };
  }, [thu]);
  useEffect(() => {
    let bo = tai();
    const lai = () => { bo?.(); bo = tai(); };
    window.addEventListener("fracile:vip-doi", lai);
    return () => { bo?.(); window.removeEventListener("fracile:vip-doi", lai); };
  }, [tai]);

  const moMua = async () => {
    if (dangMo) return;
    setDangMo(true); setLoiMo("");
    try { setMua({ cfg: await load(PAYMENT_KEY, null) }); }
    catch { setLoiMo(tr("Chưa mở được trang thanh toán (lỗi kết nối). Thử lại sau giây lát.", "Paiement indisponible (connexion). Réessayez dans un instant.", "Couldn't open checkout (connection). Try again shortly.")); }
    setDangMo(false);
  };
  const dong = useCallback(() => setMua(null), []);

  const cho = <p className="m-0 flex items-center gap-2 text-sm text-soft"><Loader2 size={16} className="mcf-spin" /> {tr("Đang tải…", "Chargement…", "Loading…")}</p>;
  const hong = (
    <p role="alert" className="m-0 flex flex-wrap items-center gap-2 text-sm font-semibold text-ink">
      <AlertTriangle size={16} aria-hidden className="shrink-0 text-warn" /> {tr("Chưa đọc được phần này.", "Impossible de lire cette partie.", "Couldn't load this part.")}
      <button type="button" onClick={() => tai()} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-sm font-bold text-primary underline">{tr("Thử lại", "Réessayer", "Try again")}</button>
    </p>
  );
  const laVip = !!vip?.vip, vang = vip?.founding_goi === "VIP_365D";
  const goiNay = laVip && han?.goi && han.goi !== "VIP_CU" ? TEN_GOI()[han.goi] : null;
  const chung = han?.viet?.nguon === "cu";

  return (
    <div className="grid gap-5">
      <h2 className="m-0 text-2xl font-extrabold tracking-tight text-ink">{tr("Gói VIP & Hạn mức", "Offre VIP et quotas", "VIP plan & limits")}</h2>

      <section className={`${O} ${laVip ? "!border-amber-300 !bg-warn-soft" : ""}`}>
        {vip === undefined ? cho : vip === null ? hong : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${laVip ? "bg-amber-400 text-amber-950" : "bg-surface2 text-soft"}`}><Crown size={22} aria-hidden /></span>
              <div className="min-w-0">
                <p className="m-0 text-lg font-extrabold text-ink">{laVip ? tr("Thành viên VIP", "Membre VIP", "VIP member") : tr("Học viên Miễn phí", "Compte gratuit", "Free account")}</p>
                <p className="m-0 mt-0.5 text-sm leading-relaxed text-ink">
                  {laVip && !vip.vip_den ? tr("Tài khoản giáo viên: mở toàn bộ kho bài và đề thi, không có ngày hết hạn riêng.", "Compte enseignant : accès à tous les exercices et sujets, sans date de fin propre.", "Teacher account: every exercise and exam is open, with no separate end date.")
                    : laVip ? <>{goiNay && <>{goiNay}{". "}</>}{tr("Dùng đến hết ngày ", "Valable jusqu'au ", "Valid until ")}<b>{ngay(vip.vip_den)}</b>.</>
                    : vip.vip_den ? tr(`Gói VIP trước đã hết hạn ngày ${ngay(vip.vip_den)}.`, `Votre VIP a expiré le ${ngay(vip.vip_den)}.`, `Your VIP expired on ${ngay(vip.vip_den)}.`)
                    : tr("Nâng cấp để mở mọi đề thi thử và bài trả phí.", "Passez VIP pour ouvrir tous les sujets et exercices payants.", "Upgrade to open every mock exam and paid exercise.")}
                </p>
                {vip.is_founding_member && (
                  <p className="m-0 mt-2 text-sm text-ink">
                    <span className="mr-2 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-extrabold text-amber-950"><Sparkles size={13} aria-hidden />{vang ? tr("Founding Member Vàng", "Founding Member Or", "Gold Founding Member") : "Founding Member"}</span>
                    {tr("Giá gia hạn của bạn được giữ như lúc tham gia.", "Votre tarif de renouvellement est conservé.", "Your renewal price stays as it was when you joined.")}
                  </p>
                )}
              </div>
            </div>
            <button type="button" onClick={moMua}
              className="mcf-nut-vip inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 px-5 py-3 font-sans text-sm font-extrabold focus-visible:!outline-primary">
              {dangMo ? <Loader2 size={16} className="mcf-spin" /> : <Crown size={16} aria-hidden />}
              {laVip ? tr("Gia hạn hoặc nâng cấp gói", "Prolonger ou changer d'offre", "Renew or upgrade") : tr("Nâng cấp VIP", "Passer VIP", "Go VIP")}
            </button>
          </div>
        )}
        {loiMo && <p role="alert" className="m-0 mt-3 text-sm font-semibold text-danger">{loiMo}</p>}
      </section>

      <section className={O}>
        <h3 className={`${TD} mb-4`}>{tr("Hạn mức còn lại", "Quotas restants", "What you have left")}</h3>
        {han === undefined ? cho : !han?.viet || !han?.noi ? hong : (
          <ul className="m-0 list-none divide-x-0 divide-y divide-solid divide-line p-0">
            {han.thi_ca_de && (
              <Thanh Icon={GraduationCap} ten={tr("Đề thi thử Full", "Examens blancs complets", "Full mock exams")} khongHan={han.thi_ca_de.khong_gioi_han}
                con={Math.max(0, han.thi_ca_de.gioi_han - han.thi_ca_de.da_dung)} tran={han.thi_ca_de.gioi_han}
                ghiChu={han.thi_ca_de.khong_gioi_han ? "" : ghiChuAi({ nguon: "tuan", moc_moi: han.thi_ca_de.moc_moi }, "viet")} />
            )}
            {chung ? <Thanh Icon={Sparkles} ten={tr("Lượt AI (Viết, Nói và các việc khác)", "Essais IA (écrit, oral et autres)", "AI uses (writing, speaking and more)")} con={han.viet.con} tran={han.viet.tran} ghiChu={ghiChuAi(han.viet, "viet")} />
              : [["viet", PenLine, tr("Chấm Viết AI", "Correction IA de l'écrit", "AI writing marking")], ["noi", Mic, tr("Giám khảo Nói AI", "Examinateur IA à l'oral", "AI speaking examiner")]].map(([k, Ic, ten]) => (
                <Thanh key={k} Icon={han[k].nguon === "tan_thu" ? Gift : Ic} ten={ten} con={han[k].con} tran={han[k].tran} ghiChu={ghiChuAi(han[k], k)} />
              ))}
          </ul>
        )}
      </section>

      <section className={O}>
        <h3 className={`${TD} mb-4`}>{tr("Lịch sử giao dịch", "Historique des paiements", "Payment history")}</h3>
        {gd === undefined ? cho : gd === null ? hong : gd.length === 0 ? (
          <p className="m-0 flex items-center gap-2 text-sm text-soft"><Receipt size={17} aria-hidden /> {tr("Bạn chưa có giao dịch VIP nào.", "Aucun paiement VIP pour l'instant.", "No VIP payments yet.")}</p>
        ) : (
          <ul className="m-0 list-none divide-x-0 divide-y divide-solid divide-line p-0">
            {gd.map((x) => (
              <li key={x.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[6.5rem_minmax(0,1fr)_7rem_7rem]">
                <span className="order-3 text-sm tabular-nums text-soft sm:order-none">{ngay(x.created_at)}</span>
                <span className="text-sm font-bold text-ink">{TEN_GOI()[x.goi] ?? tr(`VIP ${x.so_ngay} ngày`, `VIP ${x.so_ngay} jours`, `VIP ${x.so_ngay} days`)}</span>
                <span className="text-right text-sm font-bold tabular-nums text-ink">{x.so_tien > 0 ? fmtPrice(x.so_tien) : tr("Được tặng", "Offert", "Gift")}</span>
                <span className="order-4 justify-self-end sm:order-none">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${x.thu_hoi ? "bg-surface2 text-soft" : "bg-ok-soft text-ok"}`}>
                    {x.thu_hoi ? tr("Đã thu hồi", "Annulé", "Revoked") : tr("Thành công", "Réussi", "Completed")}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
        {EMAIL_LIEN_HE && (
          <p className="m-0 mt-4 text-sm leading-relaxed text-soft">
            {tr("Đã trả tiền mà không thấy giao dịch ở đây? Viết cho ", "Un paiement manque ici ? Écrivez à ", "Paid but don't see it here? Write to ")}
            <a href={`mailto:${EMAIL_LIEN_HE}`} className="font-bold text-primary">{EMAIL_LIEN_HE}</a>.
          </p>
        )}
      </section>

      {mua && <PaymentModal ex={goiVip(tr("Gói VIP", "Offre VIP", "VIP plan"))} student={name} config={mua.cfg} onClose={dong} onUnlocked={dong} />}
    </div>
  );
}
