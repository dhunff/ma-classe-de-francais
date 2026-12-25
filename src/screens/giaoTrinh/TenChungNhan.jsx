import React, { useCallback, useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { gonTen, loiTen } from "../../shared/tenChungNhan.js";
import { supabase } from "../../storageShim.js";

/* Tên in trên chứng nhận: mỗi chứng nhận (từng chủ đề, cả cấp A1) chỉ điền MỘT lần (25/12, chủ dự án). Máy chủ giữ
 * tên lần đầu và từ chối từ không phù hợp (migration 323). Trước khi chốt có bước hỏi lại vì không sửa được nữa.
 *
 * `loai`: "a1-cd4" (chủ đề) hoặc "A1" (cả cấp, tên nằm ở bảng chung_nhan). `thu`: trang xem thử, không gọi máy chủ. */
/* Máy chủ chưa có migration 323: vẫn cho nhận chứng nhận, tên chỉ khoá trong khung đang mở. */
const chuaCo323 = (e) => /^(PGRST202|PGRST205|42P01)$/.test(e?.code || "");

export function useTenChungNhan(loai, thu = false) {
  const caCap = /^A\d$/.test(loai);
  const [ten, setTen] = useState("");
  const [tt, setTt] = useState(thu ? "nhap" : "dang");   // dang (đang đọc) | nhap | ghi | chot | mang (không đọc được)
  const [loi, setLoi] = useState(null);
  const [cn, setCn] = useState(null);                    // chứng nhận cả cấp: { ma, phut }

  const doc = useCallback(async () => {
    if (thu) return;
    setTt("dang"); setLoi(null);
    try {
      const { data: u } = await supabase.auth.getUser();
      const uid = u?.user?.id;
      if (!uid) { setTt("nhap"); return; }
      const bang = caCap ? supabase.from("chung_nhan").select("ten").eq("user_id", uid).eq("cap", loai)
        : supabase.from("ten_chung_nhan").select("ten").eq("user_id", uid).eq("loai", loai);
      const [{ data: cu, error }, { data: hs }] = await Promise.all([bang.maybeSingle(), supabase.from("profiles").select("display_name, name").eq("id", uid).maybeSingle()]);
      if (cu?.ten) {
        setTen(cu.ten); setTt("chot");
        if (caCap) {   // tính lại giờ học, lấy mã; tên máy chủ giữ nguyên
          const { data, error: e2 } = await supabase.rpc("cap_chung_nhan", { p_cap: loai, p_ten: cu.ten });
          if (e2 || !data?.ma) setLoi("may"); else setCn(data);
        }
        return;
      }
      if (error && !chuaCo323(error)) { setTt("mang"); return; }
      const goiY = gonTen(hs?.display_name || hs?.name).slice(0, 60);
      setTen((x) => x || (loiTen(goiY) ? "" : goiY)); setTt("nhap");
    } catch { setTt("mang"); }
  }, [loai, thu, caCap]);
  useEffect(() => { doc(); }, [doc]);

  const chot = async () => {
    const t = gonTen(ten);
    if (loiTen(t)) return;
    setTt("ghi"); setLoi(null);
    if (thu) { setTen(t); setTt("chot"); return; }
    try {
      const { data, error } = caCap ? await supabase.rpc("cap_chung_nhan", { p_cap: loai, p_ten: t })
        : await supabase.rpc("chot_ten_chung_nhan", { p_loai: loai, p_ten: t });
      const ra = caCap ? data?.ten : chuaCo323(error) ? t : data;
      if ((error && !chuaCo323(error)) || !ra) { setLoi(/TEN_KHONG_HOP_LE/.test(error?.message || "") ? "cam" : "may"); setTt("nhap"); return; }
      if (caCap) setCn(data);
      setTen(ra); setTt("chot");
    } catch { setLoi("may"); setTt("nhap"); }
  };
  return { ten, setTen: (v) => { setLoi(null); setTen(v); }, tt, loi, cn, chot, doc, daChot: tt === "chot",
    /* Tên vẽ lên tờ giấy: CHỈ tên đã chốt, để Ctrl+P không in được tờ mang tên chưa xác nhận. */
    tenIn: tt === "chot" ? ten : "" };
}

const CAU_LOI = () => ({
  ngan: tr("Tên cần ít nhất 2 chữ cái.", "Le nom doit avoir au moins 2 lettres.", "The name needs at least 2 letters."),
  kyTu: tr("Tên chỉ gồm chữ cái, không có số hay ký hiệu.", "Le nom ne contient que des lettres, sans chiffres ni symboles.", "Use letters only, no numbers or symbols."),
  lap: tr("Tên có chữ lặp quá nhiều lần. Kiểm tra lại nhé.", "Une lettre est répétée trop de fois. Vérifiez le nom.", "A letter repeats too many times. Please check the name."),
  cam: tr("Tên có từ không phù hợp để in trên chứng nhận. Điền họ tên thật của bạn nhé.", "Ce nom contient un mot inapproprié. Indiquez votre vrai nom.", "This name contains an inappropriate word. Please use your real name."),
  may: tr("Chưa lưu được tên. Kiểm tra mạng rồi thử lại nhé.", "Nom non enregistré. Vérifiez la connexion et réessayez.", "The name wasn't saved. Check your connection and try again."),
});

export function OTenChungNhan({ q, nhan }) {
  const [hoi, setHoi] = useState(false);
  const loi = loiTen(q.ten);
  const hien = q.loi || (gonTen(q.ten).length >= 2 ? loi : null);
  const nut = "h-10 shrink-0 cursor-pointer rounded-xl border-0 px-4 font-sans text-sm font-extrabold disabled:cursor-default disabled:opacity-50";
  if (q.tt === "dang") return <p className="m-0 mt-3 text-sm text-soft">{tr("Đang tải tên…", "Chargement du nom…", "Loading name…")}</p>;
  if (q.tt === "mang") return (
    <div className="mt-3 flex flex-wrap items-center gap-3 text-sm font-semibold text-danger">
      {tr("Chưa tải được tên trên chứng nhận. Kiểm tra mạng nhé.", "Impossible de charger le nom. Vérifiez la connexion.", "Could not load the name. Check your connection.")}
      <button type="button" onClick={q.doc} className={nut + " bg-surface2 text-ink"}>{tr("Thử lại", "Réessayer", "Try again")}</button>
    </div>
  );
  if (q.daChot) return (
    <div className="mt-3">
      <p className="m-0 text-sm font-bold text-ink">{nhan}</p>
      <p className="m-0 mt-1 flex items-center gap-2 rounded-xl bg-surface2 px-3 py-2.5 text-[15px] font-bold text-ink"><Lock size={15} aria-hidden className="shrink-0 text-soft" />{q.ten}</p>
      <p className="m-0 mt-1 text-xs text-soft">{tr("Tên đã xác nhận nên không đổi được nữa.", "Nom confirmé, il ne peut plus être modifié.", "Name confirmed, it can no longer be changed.")}</p>
      {q.loi === "may" && <p role="alert" className="m-0 mt-2 text-sm font-semibold text-danger">{tr("Chưa lấy được mã chứng nhận và giờ học. Đóng khung này rồi mở lại nhé.", "Numéro et temps d'étude indisponibles. Fermez puis rouvrez cette fenêtre.", "Certificate number and study time unavailable. Close and reopen this window.")}</p>}
    </div>
  );
  if (hoi || q.tt === "ghi") return (
    <div className="mt-3 rounded-2xl bg-warn-soft p-3.5 text-ink">
      <p className="m-0 text-sm">{tr("Tên này sẽ in trên chứng nhận:", "Ce nom figurera sur le certificat :", "This name will appear on the certificate:")}</p>
      <p className="m-0 mt-1 break-words text-lg font-extrabold">{gonTen(q.ten)}</p>
      <p className="m-0 mt-1 text-sm">{tr("Bạn chỉ điền được một lần, xác nhận rồi là không sửa được. Kiểm tra kỹ dấu và chính tả nhé.", "Une seule saisie possible : après confirmation, le nom ne peut plus être modifié. Vérifiez l'orthographe.", "You can only do this once: after confirming, the name can't be changed. Check the spelling.")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={q.tt === "ghi"} onClick={async () => { await q.chot(); setHoi(false); }} className={nut + " bg-primary text-on-primary"}>{q.tt === "ghi" ? tr("Đang lưu…", "Enregistrement…", "Saving…") : tr("Xác nhận tên này", "Confirmer ce nom", "Confirm this name")}</button>
        <button type="button" disabled={q.tt === "ghi"} onClick={() => setHoi(false)} className={nut + " bg-surface text-ink"}>{tr("Sửa lại", "Corriger", "Edit")}</button>
      </div>
    </div>
  );
  return (
    <form className="mt-3" onSubmit={(e) => { e.preventDefault(); if (!loi) setHoi(true); }}>
      <label className="block text-sm font-bold text-ink" htmlFor="o-ten-chung-nhan">{nhan}</label>
      <div className="mt-1 flex flex-wrap gap-2">
        <input id="o-ten-chung-nhan" value={q.ten} onChange={(e) => q.setTen(e.target.value.slice(0, 60))} placeholder={tr("Họ và tên của bạn", "Votre nom", "Your name")} autoComplete="name"
          aria-invalid={!!hien} aria-describedby="o-ten-chung-nhan-mo-ta"
          className={"h-10 min-w-0 flex-1 basis-48 rounded-xl border border-solid bg-surface2 px-3 font-sans text-sm text-ink outline-none " + (hien ? "border-danger" : "border-line focus:border-primary")} />
        <button type="submit" disabled={!!loi} className={nut + " bg-primary-soft text-primary"}>{tr("Dùng tên này", "Utiliser ce nom", "Use this name")}</button>
      </div>
      <p id="o-ten-chung-nhan-mo-ta" role={hien ? "alert" : undefined} className={"m-0 mt-1.5 text-xs " + (hien ? "font-semibold text-danger" : "text-soft")}>
        {hien ? CAU_LOI()[hien] : tr("Điền họ tên thật. Mỗi chứng nhận chỉ điền tên được một lần.", "Indiquez votre vrai nom. Une seule saisie par certificat.", "Use your real name. You can only enter it once per certificate.")}
      </p>
    </form>
  );
}
