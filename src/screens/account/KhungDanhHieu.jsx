import React, { useEffect, useState } from "react";
import { tr } from "../../shared/i18n.jsx";
import { Avatar } from "../../shared/avatars.jsx";
import KhungAvatar from "../../shared/KhungAvatar.jsx";
import { deoQua, docViXp } from "../../shared/xp.js";
import { MON_XP, tenDanhHieu } from "../../shared/tiemQua.js";

/* Chọn khung và danh hiệu ĐÃ MỞ ở trang Tài khoản. Chưa mở món nào thì không hiện gì. */
export default function KhungDanhHieu({ avatar, ten, thu = undefined }) {
  const [vi, setVi] = useState(thu);
  const [loi, setLoi] = useState("");
  useEffect(() => { if (thu === undefined) docViXp().then(setVi); }, [thu]);
  const co = (vi?.da_co ?? []).filter((m) => MON_XP[m]?.nhom === "khung");
  if (!co.length) return null;

  const deo = async (cho, ma) => {
    setLoi("");
    const kq = thu !== undefined ? { ok: true, khung: cho === "khung" ? ma : vi.khung, danh_hieu: cho === "danh_hieu" ? ma : vi.danh_hieu } : await deoQua(cho, ma);
    if (!kq.ok) { setLoi(tr("Chưa đổi được. Kiểm tra mạng rồi thử lại.", "Changement impossible. Vérifiez la connexion puis réessayez.", "Couldn't change it. Check your connection and try again.")); return; }
    setVi((v) => ({ ...v, khung: kq.khung, danh_hieu: kq.danh_hieu }));
  };
  const nut = (chon) => `cursor-pointer border border-solid font-sans text-xs font-bold text-ink transition-colors ${chon ? "border-primary bg-primary-soft" : "border-line bg-surface hover:border-primary"}`;

  return (
    <div className="mt-6 border-0 border-t border-solid border-line pt-5">
      <p id="khung-td" className="m-0 text-sm font-bold text-ink">{tr("Khung ảnh", "Cadre", "Frame")}</p>
      <div role="group" aria-labelledby="khung-td" className="mt-2 grid grid-cols-2 gap-2">
        {[null, ...co].map((m) => (
          <button key={m ?? "khong"} type="button" aria-pressed={(vi.khung ?? null) === m} onClick={() => deo("khung", m)} className={`flex flex-col items-center gap-2 rounded-2xl px-2 py-3 text-center ${nut((vi.khung ?? null) === m)}`}>
            <KhungAvatar khung={m} size={40}><Avatar khoa={avatar} ten={ten} size={40} dungYen /></KhungAvatar>
            {m ? tenDanhHieu(m) : tr("Không khung", "Sans cadre", "No frame")}
          </button>
        ))}
      </div>
      <p id="dh-td" className="m-0 mt-4 text-sm font-bold text-ink">{tr("Danh hiệu", "Titre", "Title")}</p>
      <div role="group" aria-labelledby="dh-td" className="mt-2 flex flex-wrap gap-2">
        {[null, ...co].map((m) => (
          <button key={m ?? "khong"} type="button" aria-pressed={(vi.danh_hieu ?? null) === m} onClick={() => deo("danh_hieu", m)} className={`rounded-full px-3 py-2 ${nut((vi.danh_hieu ?? null) === m)}`}>
            {m ? tenDanhHieu(m) : tr("Không danh hiệu", "Sans titre", "No title")}
          </button>
        ))}
      </div>
      {loi && <p role="alert" className="m-0 mt-2 text-sm font-semibold text-danger">{loi}</p>}
    </div>
  );
}
