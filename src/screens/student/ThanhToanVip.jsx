import React, { useCallback, useEffect, useRef, useState } from "react";
import { GraduationCap, X, Loader2, CheckCircle2, Wallet, Landmark, ExternalLink, Check, Tag, AlertTriangle } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { taoDonMoMo, kiemDonMoMo } from "../../shared/momo.js";
import { fmtPrice, vietQrUrl } from "../../shared/access.js";
import { supabase } from "../../storageShim.js";
import { VIP_PLANS, GOI_MAC_DINH, noiDungCk } from "../../shared/vip.js";
import { taiDanhMucGoi, taoDonVip, loiGoiVip } from "../../shared/goiVipMay.js";
import { TEN_GOI, TEN_GOI_NGAN } from "../../shared/tenGoiVip.js";
import { goiLop, taiMaThayCo } from "../../shared/kenhLop.js";
import { maGioiThieu, maThayCo, quenMaGioiThieu, uuDaiMa } from "../../shared/maThayCo.js";
import { EMAIL_LIEN_HE } from "../../shared/emailLienHe.js";
import DongCk from "./dongChuyenKhoan.jsx";

/* Bước thanh toán của gói VIP (26/12, chủ dự án « Prompt 3/4 »), dựng trong PaymentModal.
 *
 * Bốn gói đổi được ngay trong hộp; phải nằm gọn ở 1440×900 không cuộn.
 * MÃ ƯU ĐÃI: bấm Áp dụng là gọi taoDonVip (ghi đơn chờ), KHÔNG chỉ xem trước. Webhook coi số tiền đã giảm là thiếu nếu
 * không có đơn, nên mã QR giá giảm chỉ hiện sau khi đơn đã ghi; đang chờ máy chủ thì che mã QR lại.
 * CHỜ TIỀN: so vip_den với giá trị lúc mở hộp. Người gia hạn đang « còn hạn » sẵn nên không so với hiện tại được. */
const ngayVn = (d) => d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

export default function ThanhToanVip({ ex, student, config, onClose, onUnlocked, onSoSanh }) {
  const [goi, setGoi] = useState(VIP_PLANS[ex.goi] ? ex.goi : GOI_MAC_DINH);
  const [cach, setCach] = useState("ck");
  const [, dungLai] = useState(0);
  const [paid, setPaid] = useState(false);
  const [vipLucMo, setVipLucMo] = useState(undefined);      // undefined = chưa đọc được
  const [daDung7, setDaDung7] = useState(false);
  const [baoGoi, setBaoGoi] = useState("");
  const [qrHong, setQrHong] = useState("");
  const g = VIP_PLANS[goi];

  /* Mã ưu đãi */
  const [moMa, setMoMa] = useState(!!ex.code);
  const [oMa, setOMa] = useState(ex.code ?? "");
  const [maDung, setMaDung] = useState("");                 // mã đã nhận ít nhất một lần, thử lại khi đổi gói
  const [don, setDon] = useState(null);
  const [dangMa, setDangMa] = useState(false);
  const [loiMa, setLoiMa] = useState("");
  const luot = useRef(0);
  /* Mã của thầy cô (332): tự điền nếu người học chưa đụng vào ô mã. Gói 7 ngày không nhận mã nên không thử. */
  const tuMa = useRef(""), gtMa = useRef(""), daGo = useRef(false), goiRef = useRef(goi); goiRef.current = goi;
  const apMa = useCallback(async (code, plan) => {
    const l = ++luot.current;
    setDangMa(true); setLoiMa(""); setDon(null);
    const r = await taoDonVip(plan, code);
    if (l !== luot.current) return;
    setDangMa(false);
    if (r.ok) { setDon({ ...r, goi: plan }); setMaDung(r.code ?? code); return; }
    /* Mã tự điền mà không dùng được (đã dùng lần trước, mạng lỗi) thì cất đi, đừng báo lỗi cho thứ người mua không gõ. */
    if (code === tuMa.current) {
      /* Mã từ link giới thiệu bị máy chủ từ chối thì quên hẳn, rồi thử mã của thầy cô đang dạy. Mạng lỗi thì giữ lại cho lần sau. */
      if (code === gtMa.current) {
        gtMa.current = "";
        if (["MA_KHONG_DUNG", "MA_HET_HAN", "MA_HET_LUOT", "MA_DA_DUNG"].includes(r.ma)) quenMaGioiThieu();
        const lop = maThayCo()?.code;
        if (lop && lop !== code) { tuMa.current = lop; setOMa(lop); setMaDung(lop); apMaRef.current?.(lop, plan); return; }
      }
      tuMa.current = ""; setMaDung(""); setOMa(""); setMoMa(false); return;
    }
    setLoiMa(r.thongBao);
  }, []);
  const apMaRef = useRef(null); apMaRef.current = apMa;
  const boMa = () => { tuMa.current = ""; luot.current++; setDangMa(false); setDon(null); setMaDung(""); setLoiMa(""); setOMa(""); };
  const nopMa = (e) => {
    e.preventDefault();
    const c = oMa.trim();
    if (!c) { setLoiMa(tr("Hãy nhập mã trước.", "Saisissez d'abord un code.", "Enter a code first.")); return; }
    if (/^QUA[A-Z0-9]{8}$/i.test(c)) { dungQua(c); return; }
    tuMa.current = "";
    apMa(c, goi);
  };
  /* Mã quà giáo viên tặng: đổi thẳng ra VIP, không trả tiền. */
  const dungQua = async (c) => {
    if (dangMa) return;
    setDangMa(true); setLoiMa("");
    const r = await goiLop("dung_ma_qua", { p_code: c });
    setDangMa(false);
    if (r.ok) setPaid(true); else setLoiMa(r.thongBao);
  };
  useEffect(() => {
    if (ex.code) { apMa(ex.code, goi); return undefined; }
    let con = true;
    taiMaThayCo().then((m) => m, () => null).then((m) => {
      const gt = maGioiThieu(), ma = gt ?? m?.code;
      if (!con || !ma || daGo.current) return;
      gtMa.current = gt ?? "";
      tuMa.current = ma; setMaDung(ma); setOMa(ma); setMoMa(true);
      if (goiRef.current !== "VIP_7D") apMa(ma, goiRef.current);
    });
    return () => { con = false; };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps

  const chon = (k) => {
    if (k === goi) return;
    if (k === "VIP_7D" && daDung7) { setBaoGoi(loiGoiVip("GOI_DA_DUNG")); return; }
    setBaoGoi(""); setGoi(k); setMomo((m) => ({ ...m, loi: "", ghiChu: "" }));
    if (maDung && !(k === "VIP_7D" && maDung === tuMa.current)) apMa(maDung, k); else { luot.current++; setDangMa(false); setDon(null); setLoiMa(""); }
  };

  const uuDai = don?.goi === goi ? don : null;
  /* Mã của thầy cô đang dạy: khối riêng, nói rõ mã tự vào chứ không bắt người học đoán vì sao giá đổi. */
  const thay = maThayCo(), laMaThay = !!uuDai && thay?.code === uuDai.code;
  const gia = uuDai?.final_amount ?? g.gia;
  const soNgay = uuDai?.total_days ?? g.ngay;
  const memo = noiDungCk(student, g.maCk);
  const qr = vietQrUrl(config, gia, memo, "qr_only");

  useEffect(() => { let con = true; taiDanhMucGoi().then((co) => { if (con && co) dungLai((n) => n + 1); }); return () => { con = false; }; }, []);
  /* Gói 7 ngày mỗi người một lần: báo trước khi trả, đừng để tiền vào rồi mới bị giữ lại. */
  useEffect(() => {
    let con = true;
    supabase.from("vip_giao_dich").select("goi").eq("goi", "VIP_7D").limit(1).then(({ data }) => {
      if (!con || !data?.length) return;
      setDaDung7(true);
      setGoi((k) => { if (k !== "VIP_7D") return k; setBaoGoi(loiGoiVip("GOI_DA_DUNG")); return GOI_MAC_DINH; });
    }, () => {});
    return () => { con = false; };
  }, []);

  /* Hỏi hạn VIP mỗi 4 giây. Lần đọc được đầu tiên là mốc so sánh; đọc hỏng thì đợi lần sau, không coi là « chưa có hạn ». */
  const moc = useRef(undefined);
  const goiLai = useRef({}); goiLai.current = { ex, onClose, onUnlocked };
  useEffect(() => {
    if (paid) return undefined;
    let con = true;
    const hoi = async () => {
      const { data, error } = await supabase.rpc("toi_la_vip").then((r) => r, (e) => ({ error: e }));
      if (!con || error || !data) return;
      const den = data.vip_den ? new Date(data.vip_den).getTime() : 0;
      if (moc.current === undefined) { moc.current = den; setVipLucMo(den); return; }
      if (den > moc.current && den > Date.now()) setPaid(true);
    };
    hoi();
    const id = setInterval(hoi, 4000);
    return () => { con = false; clearInterval(id); };
  }, [paid]);
  /* Chờ một nhịp để người học kịp thấy dấu tích rồi mới đóng. Sự kiện chung: huy hiệu, giá Founding Member, kho luyện tập. */
  useEffect(() => {
    if (!paid) return undefined;
    const id = setTimeout(() => {
      window.dispatchEvent(new Event("fracile:vip-doi"));
      goiLai.current.onUnlocked?.(goiLai.current.ex); goiLai.current.onClose();
    }, 1600);
    return () => clearTimeout(id);
  }, [paid]);

  /* MoMo: mở cửa sổ NGAY trong cú bấm (trình duyệt chặn cửa sổ mở sau lời gọi mạng), rồi mới gán địa chỉ. */
  const [momo, setMomo] = useState({ dang: false, loi: "", ma: "", kiem: false, ghiChu: "" });
  const moMoMo = async () => {
    if (momo.dang || dangMa) return;
    const cua = window.open("", "_blank");
    setMomo((m) => ({ ...m, dang: true, loi: "", ghiChu: "" }));
    const r = await taoDonMoMo(window.location.origin + window.location.pathname, goi, uuDai?.code ?? null);
    if (!r.ok) { cua?.close(); setMomo((m) => ({ ...m, dang: false, loi: r.thongBao })); return; }
    if (cua && !cua.closed) cua.location.href = r.payUrl; else window.location.href = r.payUrl;
    setMomo((m) => ({ ...m, dang: false, ma: r.ma }));
  };
  const kiemMoMo = async () => {
    if (!momo.ma || momo.kiem) return;
    setMomo((m) => ({ ...m, kiem: true, ghiChu: "" }));
    const r = await kiemDonMoMo(momo.ma);
    setMomo((m) => ({ ...m, kiem: false, ghiChu: !r.ok ? r.thongBao : r.trangThai === "da_tra" ? "" : tr("MoMo chưa báo đã nhận tiền. Nếu bạn vừa trả xong, đợi vài giây rồi bấm lại.", "MoMo n'a pas encore confirmé le paiement. Réessayez dans quelques secondes.", "MoMo hasn't confirmed the payment yet. Try again in a few seconds.") }));
  };

  const ten = TEN_GOI_NGAN(), caGoi = g.tran.ky === "goi";
  const den = vipLucMo === undefined ? null : new Date(Math.max(vipLucMo, Date.now()));
  den?.setDate(den.getDate() + soNgay);
  const loiIch = [
    tr("Mọi đề thi thử, không giới hạn lượt", "Tous les examens blancs, sans limite", "Every mock exam, unlimited attempts"),
    tr("Mọi bài luyện tập và bộ Flashcard trả phí", "Tous les exercices et flashcards payants", "Every paid exercise and flashcard deck"),
    caGoi ? tr(`AI chấm ${g.tran.viet} bài Viết, ${g.tran.noi} buổi Nói trong cả gói`, `IA : ${g.tran.viet} écrits et ${g.tran.noi} oraux sur la durée`, `AI marking: ${g.tran.viet} texts, ${g.tran.noi} speaking sessions in total`)
      : tr(`AI chấm ${g.tran.viet} bài Viết, ${g.tran.noi} buổi Nói mỗi ngày`, `IA : ${g.tran.viet} écrits et ${g.tran.noi} oraux par jour`, `AI marking: ${g.tran.viet} texts, ${g.tran.noi} speaking sessions a day`),
  ];

  return (
    <div onClick={(e) => e.stopPropagation()}
      className="mcf-scroll my-auto max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-solid border-line bg-surface font-sans shadow-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-surface px-5 pb-2 pt-4 sm:px-6">
        <h2 className="m-0 text-base font-extrabold text-ink sm:text-lg">{tr("Thanh toán gói VIP", "Paiement de l'offre VIP", "Pay for VIP")}</h2>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onSoSanh}
            className="cursor-pointer whitespace-nowrap rounded-lg border-0 bg-transparent px-2 py-1.5 font-sans text-sm font-bold text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            {tr("So sánh", "Comparer", "Compare")}
          </button>
          <button type="button" onClick={onClose} aria-label={tr("Đóng", "Fermer", "Close")}
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="px-5 pb-5 sm:px-6">
        <div role="radiogroup" aria-label={tr("Chọn gói", "Choisir une offre", "Choose a plan")} className="grid grid-cols-2 gap-2.5 pt-2.5 sm:grid-cols-4">
          {Object.values(VIP_PLANS).filter((x) => x.dangBan !== false).map((x) => {
            const dang = x.goi === goi, het = x.goi === "VIP_7D" && daDung7;
            const nhan = het ? tr("Đã dùng", "Déjà utilisé", "Already used") : x.khuyenDung ? tr("Phổ biến", "Populaire", "Popular")
              : x.goi === "VIP_365D" && x.giaGoc > x.gia ? `-${Math.round((1 - x.gia / x.giaGoc) * 100)}%` : "";
            return (
              <button key={x.goi} type="button" role="radio" aria-checked={dang} onClick={() => chon(x.goi)}
                className={`relative cursor-pointer rounded-2xl border-2 border-solid px-3 pb-2 pt-2.5 text-left font-sans transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${dang ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-line-strong"} ${het ? "opacity-60" : ""}`}>
                {nhan && <span className={`absolute -top-2.5 right-2.5 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${x.khuyenDung && !het ? "bg-primary text-on-primary" : "bg-amber-400 text-amber-950"}`}>{nhan}</span>}
                <span className="block text-sm font-bold leading-tight text-ink">{ten[x.goi][0]}</span>
                <span className="block text-xs text-soft">{ten[x.goi][1]}</span>
                <span className="mt-1 block">
                  <span className="block text-lg font-extrabold leading-tight tabular-nums text-ink">{fmtPrice(x.gia)}</span>
                  {x.giaGoc > x.gia && <s className="text-xs tabular-nums text-soft">{fmtPrice(x.giaGoc)}</s>}
                </span>
              </button>
            );
          })}
        </div>
        {baoGoi && <p role="alert" className="m-0 mt-2 text-sm font-semibold text-danger">{baoGoi}</p>}

        <div className="mt-4 grid gap-4 md:grid-cols-12 md:gap-6">
          <div className="min-w-0 md:col-span-5">
            <div role="tablist" aria-label={tr("Cách thanh toán", "Moyen de paiement", "Payment method")} className="grid grid-cols-[1.6fr_1fr] gap-1 rounded-xl bg-surface2 p-1">
              {[["ck", Landmark, tr("Chuyển khoản VietQR", "Virement VietQR", "VietQR transfer")], ["momo", Wallet, tr("Ví MoMo", "MoMo", "MoMo")]].map(([k, Ic, nhan]) => (
                <button key={k} type="button" role="tab" aria-selected={cach === k} onClick={() => setCach(k)}
                  className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border-0 px-1 py-2 font-sans text-[13px] font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${cach === k ? "bg-surface text-ink shadow-sm" : "bg-transparent text-soft hover:text-ink"}`}>
                  <Ic size={15} aria-hidden /> {nhan}
                </button>
              ))}
            </div>

            {cach === "ck" ? (
              <div className="mt-3 flex flex-col items-center gap-2">
                <div className="grid h-52 w-52 place-items-center rounded-2xl border border-solid border-line bg-white p-2">
                  {!qr || qrHong === qr ? (
                    <p className="m-0 px-2 text-center text-sm text-slate-700">{!qr ? tr(`Trang chưa có tài khoản nhận tiền. Hãy viết cho ${EMAIL_LIEN_HE}.`, `Aucun compte bancaire n'est configuré. Écrivez à ${EMAIL_LIEN_HE}.`, `No bank account is set up yet. Email ${EMAIL_LIEN_HE}.`)
                      : tr("Chưa tải được mã QR. Bạn chuyển khoản theo thông tin bên cạnh nhé.", "QR indisponible. Utilisez les informations ci-contre.", "QR didn't load. Use the details shown instead.")}</p>
                  ) : dangMa ? <Loader2 size={28} className="mcf-spin text-slate-500" />
                    : <img key={qr} src={qr} onError={() => setQrHong(qr)} width={192} height={192} className="block h-48 w-48 object-contain"
                      alt={tr(`Mã VietQR ${fmtPrice(gia)}, nội dung ${memo}`, `VietQR ${fmtPrice(gia)}, libellé ${memo}`, `VietQR ${fmtPrice(gia)}, memo ${memo}`)} />}
                </div>
                <p className="m-0 text-center text-sm leading-snug text-soft">{tr("Quét bằng ứng dụng ngân hàng, số tiền và nội dung đã điền sẵn.", "Scannez avec votre application bancaire : montant et libellé sont déjà remplis.", "Scan with your banking app: amount and memo are filled in.")}</p>
              </div>
            ) : (
              <div className="mt-3 grid gap-3">
                <ul className="m-0 grid list-none gap-1.5 p-0">
                  {loiIch.map((l) => <li key={l} className="flex items-start gap-2 text-sm leading-snug text-ink"><Check size={16} strokeWidth={3} aria-hidden className="mt-0.5 shrink-0 text-ok" />{l}</li>)}
                </ul>
                {/* Màu hồng MoMo: ngoại lệ có chủ ý (màu thương hiệu để người dùng nhận ra nút), như STAT_GRADIENTS. */}
                <button type="button" onClick={moMoMo} aria-busy={momo.dang || dangMa}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-[#A50064] px-4 py-3.5 font-sans text-sm font-extrabold text-white hover:bg-[#8a0054] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  {momo.dang ? <Loader2 size={16} className="mcf-spin" /> : <Wallet size={16} aria-hidden />}
                  {tr("Thanh toán ngay qua Ví MoMo", "Payer avec MoMo", "Pay with MoMo")} <ExternalLink size={14} aria-hidden />
                </button>
                {momo.loi && <p role="alert" className="m-0 rounded-xl bg-danger-soft px-3 py-2 text-sm font-semibold text-danger">{momo.loi}</p>}
                {momo.ma && !paid && (
                  <button type="button" onClick={kiemMoMo}
                    className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-solid border-line bg-surface px-4 py-2.5 font-sans text-sm font-bold text-ink hover:bg-surface2">
                    {momo.kiem && <Loader2 size={15} className="mcf-spin" />} {tr("Tôi đã thanh toán xong", "J'ai payé", "I've paid")}
                  </button>
                )}
                {momo.ghiChu && <p role="status" className="m-0 text-sm text-soft">{momo.ghiChu}</p>}
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-2.5 md:col-span-7">
            <div>
              <p className="m-0 text-base font-extrabold text-ink">{TEN_GOI()[goi]}</p>
              <p className="m-0 mt-0.5 text-sm leading-snug text-soft">
                {den ? <>{tr("Hạn VIP sau thanh toán: đến ", "VIP après paiement : jusqu'au ", "VIP after payment: until ")}<b className="text-ink">{ngayVn(den)}</b>{". "}</>
                  : tr(`Cộng thêm ${soNgay} ngày VIP. `, `${soNgay} jours de VIP ajoutés. `, `Adds ${soNgay} VIP days. `)}
                {tr("Còn hạn thì cộng nối tiếp, không mất ngày.", "Les jours restants sont conservés.", "Remaining days are kept.")}
              </p>
            </div>

            {laMaThay ? (
              <div className="flex items-start justify-between gap-3 rounded-2xl bg-teal-700 px-4 py-3 text-white">
                <p role="status" className="m-0 flex min-w-0 items-start gap-2.5 text-sm leading-snug">
                  <GraduationCap size={20} aria-hidden className="shrink-0" />
                  <span className="min-w-0 break-words"><b>{tr(`Ưu đãi học viên lớp ${thay.teacher}`, `Offre des élèves de ${thay.teacher}`, `Offer for ${thay.teacher}'s students`)}</b>
                    <span className="block">{tuMa.current ? tr("Đã tự động áp mã", "Code appliqué automatiquement :", "Code applied automatically:") : tr("Đã áp mã", "Code appliqué :", "Code applied:")} <b>{uuDai.code}</b>: {uuDaiMa({ ...thay, bonus_days: uuDai.bonus_days })}.</span></span>
                </p>
                <button type="button" onClick={boMa} className="shrink-0 cursor-pointer whitespace-nowrap border-0 bg-transparent p-1 font-sans text-sm font-bold text-white underline focus:outline-none focus-visible:ring-2 focus-visible:ring-white">{tr("Đổi mã", "Changer", "Change")}</button>
              </div>
            ) : uuDai ? (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-ok-soft px-3 py-2">
                <p role="status" className="m-0 flex min-w-0 items-center gap-2 text-sm font-bold text-ok">
                  <Tag size={15} aria-hidden className="shrink-0" />
                  <span className="break-words">{uuDai.code}: {[uuDai.discount > 0 && tr(`giảm ${fmtPrice(uuDai.discount)}`, `-${fmtPrice(uuDai.discount)}`, `${fmtPrice(uuDai.discount)} off`),
                    uuDai.bonus_days > 0 && tr(`tặng ${uuDai.bonus_days} ngày`, `+${uuDai.bonus_days} jours`, `+${uuDai.bonus_days} days`)].filter(Boolean).join(", ")}</span>
                </p>
                <button type="button" onClick={boMa} className="shrink-0 cursor-pointer border-0 bg-transparent p-1 font-sans text-sm font-bold text-ink underline">{tr("Bỏ mã", "Retirer", "Remove")}</button>
              </div>
            ) : moMa ? (
              <form onSubmit={nopMa}>
                <div className="flex gap-2">
                  <input value={oMa} onChange={(e) => { daGo.current = true; setOMa(e.target.value.toUpperCase()); setLoiMa(""); }} autoComplete="off" spellCheck={false} maxLength={40}
                    aria-label={tr("Mã ưu đãi hoặc mã lớp học", "Code promo ou code de classe", "Promo or class code")} aria-invalid={!!loiMa}
                    placeholder={tr("Mã ưu đãi, mã lớp học", "Code promo ou de classe", "Promo or class code")}
                    className="min-w-0 flex-1 rounded-xl border border-solid border-line bg-surface px-3 py-2 font-sans text-sm font-bold text-ink outline-none placeholder:font-medium placeholder:text-soft focus:ring-2 focus:ring-primary/50" />
                  <button type="submit" className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border-0 bg-primary px-4 py-2 font-sans text-sm font-bold text-on-primary hover:opacity-90">
                    {dangMa && <Loader2 size={14} className="mcf-spin" />} {tr("Áp dụng", "Appliquer", "Apply")}
                  </button>
                </div>
                {goi === "VIP_7D" && thay && oMa === thay.code && <p className="m-0 mt-1 text-sm leading-snug text-soft">{tr(`Mã của ${thay.teacher} dùng cho gói từ 30 ngày: ${uuDaiMa(thay)}.`, `Le code de ${thay.teacher} vaut dès l'offre 30 jours : ${uuDaiMa(thay)}.`, `${thay.teacher}'s code works from the 30-day plan up: ${uuDaiMa(thay)}.`)}</p>}
                {loiMa && <p role="alert" className="m-0 mt-1 text-sm font-semibold text-danger">{loiMa}</p>}
              </form>
            ) : (
              <button type="button" onClick={() => { daGo.current = true; setMoMa(true); }}
                className="inline-flex cursor-pointer items-center gap-1.5 self-start border-0 bg-transparent p-0 py-1 font-sans text-sm font-bold text-primary hover:underline">
                <Tag size={15} aria-hidden /> {tr("Nhập mã giảm giá (nếu có)", "J'ai un code promo", "I have a promo code")}
              </button>
            )}

            {cach === "ck" && qr ? (
              <div>
                <DongCk nhan={tr("Ngân hàng", "Banque", "Bank")} giaTri={config.bank} />
                <DongCk nhan={tr("Số tài khoản", "Numéro de compte", "Account number")} giaTri={config.account} />
                {config.accountName && <DongCk nhan={tr("Chủ tài khoản", "Titulaire", "Account holder")} giaTri={config.accountName} />}
                <DongCk nhan={tr("Số tiền", "Montant", "Amount")} giaTri={dangMa ? "…" : fmtPrice(gia)} chep={gia} />
                <DongCk nhan={tr("Nội dung chuyển khoản (giữ nguyên từng chữ)", "Libellé du virement (à recopier tel quel)", "Transfer memo (keep it exactly)")} giaTri={memo} />
              </div>
            ) : (
              <p className="m-0 flex items-baseline justify-between gap-3 border-0 border-t border-solid border-line pt-3 text-sm text-soft">
                {tr("Số tiền", "Montant", "Amount")}
                <b className="text-2xl font-extrabold tabular-nums text-ink">{dangMa ? "…" : fmtPrice(gia)}</b>
              </p>
            )}

            {paid ? (
              <p role="status" className="m-0 flex items-center gap-2 rounded-xl bg-ok-soft px-3 py-2.5 text-sm font-bold text-ok">
                <CheckCircle2 size={18} aria-hidden className="shrink-0" /> {tr("Đã kích hoạt VIP! Mọi bài trả phí đã mở.", "VIP activé ! Tous les exercices payants sont ouverts.", "VIP activated! Every paid exercise is unlocked.")}
              </p>
            ) : (cach === "ck" ? !!qr : !!momo.ma) ? (
              <p role="status" className="m-0 flex items-start gap-2.5 rounded-xl bg-primary-soft px-3 py-2 text-sm leading-snug text-ink">
                <span aria-hidden className="mt-1 h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-primary motion-reduce:animate-none" />
                <span><b>{tr("Đang chờ thanh toán…", "En attente du paiement…", "Waiting for payment…")}</b> {tr("Hệ thống tự mở khoá trong vài giây sau khi nhận được tiền. Không tự động gia hạn.", "Le déblocage est automatique quelques secondes après réception. Pas de renouvellement automatique.", "It unlocks by itself seconds after the money arrives. No automatic renewal.")}
                  {" "}{cach === "ck"
                    ? tr("Sau vài phút vẫn chưa mở, hãy viết kèm nội dung chuyển khoản cho", "Toujours rien après quelques minutes ? Écrivez, avec le libellé du virement, à", "Still locked after a few minutes? Send the transfer reference to")
                    : tr("Sau vài phút vẫn chưa mở, hãy viết kèm mã giao dịch MoMo cho", "Toujours rien après quelques minutes ? Écrivez, avec le numéro de transaction MoMo, à", "Still locked after a few minutes? Send the MoMo transaction number to")}{" "}
                  <a href={`mailto:${EMAIL_LIEN_HE}`} className="font-bold text-primary">{EMAIL_LIEN_HE}</a>.</span>
              </p>
            ) : cach === "momo" ? (
              <p className="m-0 text-sm leading-snug text-soft">{tr("Trang MoMo mở ở thẻ mới. Trả xong, quay lại đây: gói VIP tự mở trong vài giây. Không tự động gia hạn.", "La page MoMo s'ouvre dans un nouvel onglet. Revenez ici ensuite : le VIP s'active en quelques secondes. Pas de renouvellement automatique.", "MoMo opens in a new tab. Come back here after paying: VIP activates within seconds. No automatic renewal.")}</p>
            ) : (
              <p className="m-0 flex items-start gap-2 rounded-xl bg-warn-soft px-3 py-2 text-sm text-warn"><AlertTriangle size={16} aria-hidden className="mt-0.5 shrink-0" />{tr("Chưa chuyển khoản được. Bạn có thể dùng Ví MoMo.", "Virement indisponible pour l'instant. Vous pouvez payer avec MoMo.", "Bank transfer isn't available yet. You can pay with MoMo.")}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
