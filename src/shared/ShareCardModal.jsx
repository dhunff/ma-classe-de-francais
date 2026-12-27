import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Download, Link2, Loader2, RotateCcw, Share2, X } from "lucide-react";
import { tr } from "./i18n.jsx";
import { docDeo } from "./xp.js";
import { loadDanhTinh } from "./identity.js";
import { MOI_BAN } from "./moiBan.js";
import { CHU_DE, TI_LE, loiMoiKem, noiDungThe, tenTepThe } from "./theChiaSe.js";
import { MAU_THU, veThe } from "./veTheChiaSe.js";

/* Hộp « Thẻ chia sẻ » dùng chung (27/12). Mở bằng:
 *   {mo && <ShareCardModal the={{ variant: "delf_full", … }} onDong={() => setMo(false)} />}
 * `the`: xem đầu tệp theChiaSe.js. `nguoi` chỉ dành cho trang xem thử; bình thường hộp tự đọc tên, khung, cấp XP của người
 * đang đăng nhập. Mọi thứ làm trên máy, không gửi gì lên máy chủ. */
const TEN_CHU_DE = () => ({ royal: "Royal Paris", lumiere: "Lumière Claire", or: "Or de Lauréat" });
const NUT = "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl px-5 font-sans text-[15px] font-extrabold transition-opacity disabled:cursor-wait disabled:opacity-60";

function chiaSeDuoc() {
  try { return !!navigator.canShare?.({ files: [new File([new Blob(["x"], { type: "image/png" })], "x.png", { type: "image/png" })] }); } catch { return false; }
}
async function docNguoi() {
  const [dt, deo] = await Promise.all([Promise.resolve(loadDanhTinh()).catch(() => null), docDeo()]);
  return { ten: dt?.display_name || dt?.name, username: dt?.username, avatar: dt?.avatar, khung: deo?.khung, danhHieu: deo?.danhHieu, tong: deo?.tong };
}

export default function ShareCardModal({ the, nguoi: san, onDong }) {
  const [nguoi, setNguoi] = useState(san ?? null), [tiLe, setTiLe] = useState("story"), [chuDe, setChuDe] = useState("royal");
  const [anh, setAnh] = useState(null), [hong, setHong] = useState(false), [lan, setLan] = useState(0), [dang, setDang] = useState(""), [bao, setBao] = useState(null);
  const o = useRef(null), dong = useRef(onDong), coChiaSe = useMemo(chiaSeDuoc, []);
  dong.current = onDong;
  useEffect(() => { if (san) return undefined; let con = true; docNguoi().then((n) => { if (con) setNguoi(n); }); return () => { con = false; }; }, [san]);
  const nd = useMemo(() => (nguoi ? noiDungThe(the, nguoi, tr) : null), [the, nguoi]);

  /* Ảnh xem trước là tệp thật. Vẽ sẵn từ trước vì điện thoại chỉ cho mở bảng chia sẻ ngay trong cú chạm. */
  useEffect(() => {
    if (!nd) return undefined;
    let con = true; setHong(false); setBao(null);
    veThe(nd, { tiLe, chuDe }).then((x) => { if (con) setAnh({ ...x, tiLe, chuDe, url: URL.createObjectURL(x.blob) }); }, () => { if (con) { setAnh(null); setHong(true); } });
    return () => { con = false; };
  }, [nd, tiLe, chuDe, lan]);
  useEffect(() => () => { if (anh) URL.revokeObjectURL(anh.url); }, [anh]);

  /* Bàn phím: Esc đóng, Tab quay vòng trong hộp, đóng thì trả con trỏ về chỗ cũ. */
  useEffect(() => {
    const truoc = document.activeElement; o.current?.focus();
    const phim = (e) => {
      if (e.key === "Escape") { e.stopPropagation(); dong.current(); return; }
      if (e.key !== "Tab" || !o.current) return;
      const ds = [...o.current.querySelectorAll("button:not(:disabled)")], dau = ds[0], cuoi = ds[ds.length - 1];
      if (!o.current.contains(document.activeElement) || (e.shiftKey && (document.activeElement === dau || document.activeElement === o.current))) { e.preventDefault(); (e.shiftKey ? cuoi : dau)?.focus(); }
      else if (!e.shiftKey && document.activeElement === cuoi) { e.preventDefault(); dau?.focus(); }
    };
    document.addEventListener("keydown", phim, true);
    return () => { document.removeEventListener("keydown", phim, true); truoc?.focus?.(); };
  }, []);

  const khop = anh && anh.tiLe === tiLe && anh.chuDe === chuDe, sanSang = khop && !dang;
  const luu = (blob) => {
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = tenTepThe(the, tiLe); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
  };
  const tai = async () => {
    setDang("tai"); setBao(null);
    /* Bản tải về gấp đôi điểm ảnh; máy yếu không dựng nổi thì lưu bản 1080 đang xem. */
    let blob = anh.blob; try { blob = (await veThe(nd, { tiLe, chuDe, tyLe: 2 })).blob; } catch { /* dùng bản đang xem */ }
    luu(blob); setDang("");
    setBao({ chu: tr("Đã lưu ảnh. Nếu không thấy tệp, hãy nhấn giữ ảnh xem trước để lưu.", "Image enregistrée. Si le fichier n'apparaît pas, appuyez longuement sur l'aperçu.", "Image saved. If you can't find it, press and hold the preview to save it.") });
  };
  const chiaSe = async () => {
    setBao(null);
    try { await navigator.share({ files: [new File([anh.blob], tenTepThe(the, tiLe), { type: "image/png" })], text: loiMoiKem(nd, tr) }); }
    catch (e) { if (e?.name !== "AbortError") setBao({ loi: true, chu: tr("Máy này chưa mở được bảng chia sẻ. Hãy tải ảnh về rồi đăng.", "Partage indisponible. Téléchargez l'image pour la publier.", "Sharing isn't available. Download the image and post it.") }); }
  };
  const chep = async () => {
    const chu = loiMoiKem(nd, tr);
    try { await navigator.clipboard.writeText(chu); setBao({ chu: tr("Đã sao chép lời mời kèm link. Dán vào bài đăng nhé.", "Invitation et lien copiés. Collez-les dans votre publication.", "Invite and link copied. Paste them into your post.") }); }
    catch { setBao({ loi: true, chu: `${tr("Chưa sao chép được. Link của bạn:", "Copie impossible. Votre lien :", "Couldn't copy. Your link:")} ${nd.link}` }); }
  };

  /* Sự kiện React nổi qua portal lên trang mở hộp: chặn lại, nếu không bấm trong thẻ sẽ đóng luôn màn mừng chuỗi bên dưới. */
  return createPortal(
    <div className="fixed inset-0 z-[460] grid place-items-center bg-black/60 font-sans sm:p-4" onClick={(e) => e.stopPropagation()} onMouseDown={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onDong(); }}>
      <div ref={o} role="dialog" aria-modal="true" aria-label={tr("Thẻ chia sẻ thành tích", "Carte à partager", "Share card")} tabIndex={-1}
        className="flex h-full max-h-full w-full flex-col overflow-hidden bg-surface text-ink shadow-2xl outline-none sm:h-auto sm:max-h-[94dvh] sm:max-w-[860px] sm:rounded-3xl">
        <div className="flex shrink-0 items-center gap-3 border-0 border-b border-solid border-line px-5 py-3">
          <h2 className="m-0 min-w-0 flex-1 text-lg font-extrabold">{tr("Chia sẻ thành tích", "Partager ma réussite", "Share your result")}</h2>
          <button type="button" onClick={onDong} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft hover:text-ink"><X size={18} aria-hidden /></button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto sm:flex-row sm:overflow-hidden">
          <div className="grid shrink-0 place-items-center bg-surface2 p-4 sm:w-[430px] sm:p-6">
            {hong ? (
              <div className="grid justify-items-center gap-3 text-center">
                <p role="alert" className="m-0 text-sm text-soft">{tr("Chưa vẽ được thẻ. Kiểm tra mạng rồi thử lại.", "La carte n'a pas pu être créée. Vérifiez la connexion.", "Couldn't draw the card. Check your connection.")}</p>
                <button type="button" onClick={() => setLan((n) => n + 1)} className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-solid border-line bg-surface px-4 py-2.5 font-sans text-sm font-bold text-ink"><RotateCcw size={15} aria-hidden />{tr("Thử lại", "Réessayer", "Try again")}</button>
              </div>
            ) : (
              <div className="relative grid h-[44dvh] min-h-[260px] w-full place-items-center sm:h-[600px] sm:max-h-[calc(94dvh-120px)]">
                {anh && <img src={anh.url} alt={[nd?.nhan, nd?.lon, nd?.duoi, nd?.pill?.chu].filter(Boolean).join(" ")} width={TI_LE[anh.tiLe][0]} height={TI_LE[anh.tiLe][1]}
                  className={`absolute inset-0 m-auto block h-auto max-h-full w-auto max-w-full rounded-2xl shadow-xl transition-opacity ${khop ? "" : "opacity-60"}`} />}
                {!khop && <Loader2 size={28} className="mcf-spin absolute text-primary" aria-label={tr("Đang vẽ thẻ", "Création de la carte", "Drawing the card")} />}
              </div>
            )}
          </div>
          <div className="flex shrink-0 flex-col gap-4 p-5 pb-0 sm:min-w-0 sm:flex-1 sm:shrink sm:overflow-y-auto sm:p-6">
            <div role="group" aria-label={tr("Tỷ lệ ảnh", "Format", "Format")} className="grid grid-cols-2 gap-2">
              {[["story", "9:16 Story", "Instagram, TikTok, Facebook"], ["post", "4:5 Post", "Facebook, Threads"]].map(([k, ten, noi]) => (
                <button key={k} type="button" aria-pressed={tiLe === k} onClick={() => setTiLe(k)}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-solid px-3 py-2.5 text-left font-sans ${tiLe === k ? "border-primary bg-primary-soft text-primary" : "border-line bg-surface text-ink hover:border-primary/40"}`}>
                  <span aria-hidden className={`shrink-0 rounded border-2 border-solid border-current ${k === "story" ? "h-7 w-4" : "h-6 w-5"}`} />
                  <span className="min-w-0"><span className="block text-sm font-extrabold">{ten}</span><span className="hidden text-xs text-soft sm:block">{noi}</span></span>
                </button>
              ))}
            </div>
            <div role="group" aria-label={tr("Màu nền", "Thème", "Theme")} className="grid grid-cols-3 gap-2">
              {CHU_DE.map((k) => (
                <button key={k} type="button" aria-pressed={chuDe === k} onClick={() => setChuDe(k)}
                  className={`relative cursor-pointer rounded-2xl border-2 border-solid bg-surface p-1.5 font-sans ${chuDe === k ? "border-primary" : "border-line hover:border-primary/40"}`}>
                  <span aria-hidden className="grid h-10 place-items-center rounded-xl border border-solid border-line sm:h-16" style={{ background: `linear-gradient(135deg, ${MAU_THU[k].nen.join(", ")})`, color: MAU_THU[k].nhan }}>{chuDe === k && <Check size={20} strokeWidth={3} />}</span>
                  <span lang="fr" className="mt-1.5 block text-xs font-bold text-ink">{TEN_CHU_DE()[k]}</span>
                  {nd?.goiY === k && <span className="mt-0.5 block text-xs font-bold text-primary">{tr("Gợi ý", "Conseillé", "Suggested")}</span>}
                </button>
              ))}
            </div>
            <div className="sticky bottom-0 -mx-5 grid gap-2 border-0 border-t border-solid border-line bg-surface px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 sm:static sm:mx-0 sm:mt-auto sm:border-t-0 sm:p-0">
              {coChiaSe && <button type="button" disabled={!sanSang} onClick={chiaSe} className={`${NUT} min-h-[52px] border-0 bg-primary text-on-primary hover:opacity-90`}><Share2 size={18} aria-hidden />{tr("Chia sẻ lên Story, Zalo, Messenger", "Partager en story ou en message", "Share to stories or messages")}</button>}
              <button type="button" disabled={!sanSang} onClick={tai} className={`${NUT} min-h-[52px] ${coChiaSe ? "border-2 border-solid border-primary bg-surface text-primary" : "border-0 bg-primary text-on-primary hover:opacity-90"}`}>
                {dang === "tai" ? <Loader2 size={18} className="mcf-spin" aria-hidden /> : <Download size={18} aria-hidden />}{tr("Tải ảnh chất lượng cao (PNG)", "Télécharger en haute qualité (PNG)", "Download high quality (PNG)")}</button>
              <button type="button" disabled={!nd} onClick={chep} className={`${NUT} min-h-[44px] border-0 bg-transparent text-primary hover:underline`}><Link2 size={17} aria-hidden />
                {nd?.link.includes("/r/") ? tr(`Sao chép link mời (+${MOI_BAN.ngayVip} ngày VIP)`, `Copier mon lien (+${MOI_BAN.ngayVip} jours VIP)`, `Copy invite link (+${MOI_BAN.ngayVip} VIP days)`) : tr("Sao chép link FRACILE", "Copier le lien FRACILE", "Copy the FRACILE link")}</button>
              <div aria-live="polite">{bao && <p className={`m-0 rounded-xl p-3 text-sm font-semibold ${bao.loi ? "bg-danger-soft text-danger" : "bg-ok-soft text-ok"}`}>{bao.chu}</p>}
                {!bao && anh && !anh.phong && <p className="m-0 text-sm text-soft">{tr("Phông chữ FRACILE chưa tải được, thẻ đang dùng phông của máy.", "Police FRACILE indisponible, la carte utilise celle de l'appareil.", "The FRACILE font didn't load, so the card uses a system font.")}</p>}</div>
            </div>
          </div>
        </div>
      </div>
    </div>, document.body);
}
