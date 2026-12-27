import React, { useEffect, useState } from "react";
import { Navigate, useLocation, useParams } from "react-router-dom";
import { X } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { nguoiMoiTuDiaChi, nhoNguoiMoi, tenNguoiMoi } from "../../shared/moiBan.js";

/* /r/<username>: khách về trang chủ kèm lời mời; học sinh đã có tài khoản thì mở khung kết bạn với người đó. */
export function DuongMoiBan({ session }) {
  const ten = tenNguoiMoi(useParams().username);
  if (session?.role === "eleve" && ten) return <Navigate to={`/etudiant/dashboard?ket_ban=${ten}`} replace />;
  return <Navigate to={ten ? `/?ref=${ten}` : "/"} replace />;
}

/* /register?ref=… : trang đăng ký thật là /login?dang-ky=1. */
export function DuongDangKy() {
  const ten = nguoiMoiTuDiaChi(useLocation().search);
  return <Navigate to={`/login?dang-ky=1${ten ? `&ref=${ten}` : ""}`} replace />;
}

/* Bắt ?ref= ở mọi trang khi chưa đăng nhập, nhớ 14 ngày rồi chào. Tên lấy từ địa chỉ nên lời chào không nói gì về
 * người đó ngoài đúng cái tên. Đứng ngoài Routes để còn hiện khi chuyển trang. */
export default function LoiMoiBan({ khach }) {
  const { search } = useLocation();
  const [ten, setTen] = useState(null);
  useEffect(() => {
    const u = khach ? nguoiMoiTuDiaChi(search) : null;
    if (!u) return;
    nhoNguoiMoi(u); setTen(u);
  }, [search, khach]);
  useEffect(() => {
    if (!ten) return;
    const h = setTimeout(() => setTen(null), 9000);
    return () => clearTimeout(h);
  }, [ten]);
  if (!ten || !khach) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[95] flex justify-center px-4">
      <div role="status" className="pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl border border-solid border-line bg-surface py-2 pl-4 pr-2 font-sans text-sm font-bold text-ink shadow-xl motion-safe:animate-[mcfRise_.35s_ease-out]">
        <p className="m-0 min-w-0 break-words leading-relaxed">
          {tr(`🎉 Bạn được mời học tiếng Pháp cùng @${ten} trên FRACILE!`, `🎉 @${ten} vous invite à apprendre le français sur FRACILE !`, `🎉 @${ten} invited you to learn French together on FRACILE!`)}
        </p>
        <button type="button" onClick={() => setTen(null)} aria-label={tr("Đóng", "Fermer", "Close")}
          className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft hover:bg-surface2">
          <X size={18} aria-hidden />
        </button>
      </div>
    </div>
  );
}
