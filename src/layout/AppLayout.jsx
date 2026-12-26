import React, { useState, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import Topbar from "./Topbar.jsx";
import NenHoc from "./NenHoc.jsx";
import { titleKeyFor } from "./navItems.js";
import { LeonTheoTrang } from "../shared/leon.jsx";
import { taiDanhMucGoi } from "../shared/goiVipMay.js";
import { DaiVeCong } from "./ChuyenCong.jsx";
import CuaHetLuot from "../shared/HetLuot.jsx";
import KetQuaMoMo from "../shared/KetQuaMoMo.jsx";

/* Vỏ ứng dụng — kiểu "thẻ lồng": nền xanh đặc làm khung, nội dung là một tấm
   thẻ trắng lớn đặt lên trên, thanh bên nằm thẳng trên nền xanh.

   Thanh bên KHÔNG còn `fixed`. Nó là một phần tử flex bình thường cạnh tấm
   thẻ, vì mục đang chọn phải chạm được vào mép thẻ để trông như liền một
   khối — thứ đó không làm được khi hai bên nằm ở hai tầng khác nhau. Vì vậy
   biến --mcf-rail và mẹo padding-left cũng biến mất: khoảng chỗ nay do chính
   flex chia.

   TRANG KHÔNG CÒN CUỘN. Khung ngoài cao đúng một màn hình và khoá tràn; chỉ
   <main> cuộn. Nhờ đó thanh bên và topbar đứng yên mà không cần `sticky`, và
   tấm thẻ không bao giờ trôi khỏi nền xanh.

   Mobile: thanh bên thành ngăn kéo (vẫn `fixed`, nằm trong Sidebar), tấm thẻ
   chiếm trọn bề rộng và bỏ bo góc trái — không có gì để tách khỏi nữa. */

const RAIL_KEY = "mcf-rail-expanded";

export default function AppLayout({
  session, t, lang, langs, onLang, dark, onToggleDark, bell, onLogout,
  people = [], conversations = [], tips, vipThu, xpThu,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const location = useLocation();

  /* Trạng thái thu gọn sống qua các lần chuyển trang và cả lần mở sau. Ai đã
     thu sidebar lại thì không muốn nó bung ra mỗi lần bấm sang trang khác. */
  const [expanded, setExpanded] = useState(() => {
    try { return localStorage.getItem(RAIL_KEY) !== "0"; } catch { return true; }
  });
  const toggleRail = () => setExpanded((v) => {
    const next = !v;
    try { localStorage.setItem(RAIL_KEY, next ? "1" : "0"); } catch {}
    return next;
  });

  // Đổi trang thì đóng ngăn kéo — nếu không nó che mất trang vừa mở.
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);
  /* Chốt chặn (09/10): thư viện nào đặt overflow nội tuyến lên <main> (Joyride
     từng làm vậy) thì gỡ ra khi đổi trang, để trang không bị khoá cuộn mãi. */
  const mainRef = useRef(null);
  /* Giá gói VIP đọc từ bảng vip_goi (326) ngay khi mở vỏ app, trước khi ai bấm mua. */
  useEffect(() => { taiDanhMucGoi(); }, []);
  useEffect(() => { if (mainRef.current?.style.overflow) mainRef.current.style.overflow = ""; }, [location.pathname]);

  const titleKey = titleKeyFor(location.pathname);

  return (
    /* Bản tối KHÔNG dùng `primary`: ở bản tối token đó là xanh nhạt (nó sinh
       ra để làm điểm nhấn trên nền tối), trải ra cả màn hình thì thành một
       mảng chói. Nền khung đổi sang xanh navy gần đen — thanh bên vẫn "xanh
       đậm hoặc đen" như thiết kế muốn, và chữ trắng vẫn đọc được trên cả hai
       bản. */
    <div className={`flex h-[100dvh] w-full overflow-hidden font-sans text-ink ${session?.role === "teacher"
      /* 27/12: cổng giáo viên đi tông Royal Indigo, giữ nguyên ở cả hai bản sáng, tối. */
      ? "bg-[#1E3A8A] bg-gradient-to-br from-[#172554] via-[#1E3A8A] to-[#1E40AF]"
      : "bg-primary bg-[linear-gradient(165deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0)_42%,rgba(0,0,0,0.18)_100%)] dark:bg-[#0e1526]"}`}>
      <Sidebar
        role={session?.role}
        session={session}
        signedIn={!!session}
        people={people}
        vipThu={vipThu}
        t={t}
        onLogout={onLogout}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        expanded={expanded}
        onToggle={toggleRail}
      />

      {/* Tấm thẻ nội dung. `min-w-0` là bắt buộc: phần tử flex mặc định
          `min-width: auto`, nên một bảng rộng bên trong sẽ nong cả thẻ ra thay
          vì để chính nó cuộn ngang.

          `relative` để sổ tay neo được vào đây. Nó là con `absolute` của thẻ
          này chứ không phải `fixed` toàn màn hình — nhờ vậy `overflow-hidden`
          cắt nó theo đúng khung bo góc, và nó trượt đè lên phần trắng mà
          không bao giờ liếm sang thanh bên xanh. */}
      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-bg shadow-2xl md:rounded-l-[2.5rem]">
        {/* 22/12: nền khu học sinh (lưới chấm + hai quầng màu, xem .mcf-nen-hoc). Không cuộn theo nội dung; 23/12 có chuyển động nhẹ (NenHoc.jsx).
            Lớp tự khoá tràn của nó; <main> phải `relative` thì mới vẽ lên trên lớp này. Cùng ngày khu giáo viên dùng chung nền này.
            KHÔNG dùng z âm + isolate: `fixed` trong màn (ManDoc…) sẽ bị nhốt dưới thanh bên. */}
        <div aria-hidden className="mcf-nen-hoc pointer-events-none absolute inset-0 overflow-hidden"><NenHoc /></div>
        <Topbar
          session={session}
          title={titleKey ? t(titleKey) : null}
          t={t}
          lang={lang}
          langs={langs}
          onLang={onLang}
          dark={dark}
          onToggleDark={onToggleDark}
          onLogout={onLogout}
          bell={bell}
          conversations={conversations}
          query={query}
          onQuery={setQuery}
          xpThu={xpThu}
          onOpenMenu={() => setMenuOpen(true)}
        />

        <DaiVeCong session={session} />

        <main ref={mainRef} className="relative min-w-0 flex-1 overflow-y-auto px-4 pb-8 pt-4 md:px-8">
          <LeonTheoTrang path={location.pathname} className="mt-1 mb-4" />
          <Outlet context={{ query }} />
        </main>

      </div>
      {/* Cửa sổ hết lượt dùng thử (18/10): chỉ học sinh, các màn gọi baoHetLuot(). */}
      {session?.role === "eleve" && <CuaHetLuot session={session} />}
      {/* 17/11: quay về từ trang thanh toán MoMo (?orderId=FRM…): máy chủ tra lại đơn rồi báo kết quả. */}
      {session && <KetQuaMoMo />}
    </div>
  );
}
