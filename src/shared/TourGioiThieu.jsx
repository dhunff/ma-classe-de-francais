import React, { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { SU_KIEN_HO_SO, hoSoDangCho } from "./hoSoCho.js";
import Joyride, { STATUS, ACTIONS, EVENTS } from "react-joyride";
import { Leon } from "./leon.jsx";
const CAM_TOUR = ["nhay-mat", "duoc-do", "hoc", "ok", "lam-viec", "co-len"];
import { X } from "lucide-react";
import { useT } from "./i18n.jsx";

/* Tour giới thiệu dùng chung (react-joyride) — màn Lịch, màn Flashcard, …
 *
 * Chỉ hiện MỘT lần trên mỗi máy: cờ `khoa` trong localStorage. Đọc/ghi bọc
 * try — trình duyệt chặn storage thì tour hiện lại, còn hơn làm vỡ màn hình.
 *
 * `sanSang`: màn có dữ liệu tải về (vd. danh sách bộ thẻ) thì chỉ bắt đầu khi
 * phần tử đích ĐÃ có trong DOM. Joyride gặp đích không tồn tại sẽ lặng lẽ bỏ
 * bước đó — tour 3 bước còn 1 bước mà không ai biết vì sao.
 *
 * Đích nên là phần tử NẰM TRONG màn hình lúc mở trang: trang cuộn trong
 * <main> (xem AppLayout) chứ không cuộn cửa sổ, nên Joyride không cuộn tới
 * phần tử ở dưới xa — tooltip sẽ tràn khỏi màn hình (đã đo ở màn Lịch).
 *
 * Tooltip là component riêng bằng Tailwind + token màu, tự đổi sáng/tối. */

const daXem = (k) => { try { return localStorage.getItem(k) === "true"; } catch { return false; } };
const danhDau = (k) => { try { localStorage.setItem(k, "true"); } catch { /* bỏ qua */ } };

/* `giao`: "xp" cho tour về XP — viền + nút hổ phách, cùng tông nhãn XP trên
   thanh trên. Mặc định là màu thương hiệu. */
function TooltipRieng({ index, size, step, isLastStep, backProps, primaryProps, skipProps, closeProps, tooltipProps, t, giao }) {
  const xp = giao === "xp";
  return (
    <div {...tooltipProps}
      className={`relative w-[min(26rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-solid bg-surface p-5 font-sans shadow-2xl ${xp ? "border-amber-100 ring-1 ring-amber-500/20 dark:border-amber-900/30" : "border-line"}`}>
      {/* Léon dẫn tour (09/10): bước đầu chào, bước cuối reo, giữa đổi cảm xúc. */}
      <div className="flex items-start gap-3">
        <Leon cam={index === 0 ? "chao" : isLastStep ? "yeah" : CAM_TOUR[index % CAM_TOUR.length]} size={76} className="-ml-1 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="m-0 text-lg font-bold text-ink">{step.title}</h3>
            <button {...closeProps} type="button" aria-label={t("identity.close")}
              className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft transition-colors hover:text-ink">
              <X size={16} />
            </button>
          </div>
          <p className="m-0 mb-6 mt-2 text-sm leading-relaxed text-soft">{step.content}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold tabular-nums text-soft">{index + 1} / {size}</span>
        <span className="flex-1" />
        {!isLastStep && (
          <button {...skipProps} type="button"
            className="cursor-pointer rounded-xl border-0 bg-transparent px-3 py-2 font-sans text-sm font-medium text-soft transition-colors hover:text-ink">
            {t("tour.skip")}
          </button>
        )}
        {index > 0 && (
          <button {...backProps} type="button"
            className="cursor-pointer rounded-xl border-0 bg-surface2 px-3 py-2 font-sans text-sm font-medium text-ink transition-colors hover:bg-primary-soft">
            {t("tour.back")}
          </button>
        )}
        <button {...primaryProps} type="button"
          className={xp
            ? "cursor-pointer rounded-xl border-0 bg-amber-500 px-4 py-2 font-sans text-sm font-bold text-white shadow-md transition-colors hover:bg-amber-600"
            : "cursor-pointer rounded-xl border-0 bg-primary px-4 py-2 font-sans text-sm font-medium text-white transition-opacity hover:opacity-90"}>
          {isLastStep ? (step.finishLabel ?? t("tour.finish")) : t("tour.next")}
        </button>
      </div>
    </div>
  );
}

/* `choXong`: khoá của một tour khác phải xem xong TRƯỚC (27/09). Hai tour cùng
   bật trên một trang thì chồng lên nhau — vd. tour thanh trên (nền tối) và tour
   trang chủ. Tour đi sau nghe sự kiện SU_KIEN_XONG để bắt đầu ngay khi tour
   trước kết thúc, không cần tải lại trang. */
const SU_KIEN_XONG = "fracile:tour-xong";

export default function TourGioiThieu({ khoa, steps, sanSang = true, giao, choXong }) {
  const t = useT();
  const [chay, setChay] = useState(false);
  const [luot, setLuot] = useState(0);   // tăng khi một tour khác xong → xét lại

  useEffect(() => {
    const nghe = () => setLuot((n) => n + 1);
    window.addEventListener(SU_KIEN_XONG, nghe);
    window.addEventListener(SU_KIEN_HO_SO, nghe);
    return () => { window.removeEventListener(SU_KIEN_XONG, nghe); window.removeEventListener(SU_KIEN_HO_SO, nghe); };
  }, []);

  /* Chờ một nhịp cho hoạt ảnh vào trang xong rồi mới đo vị trí. */
  useEffect(() => {
    /* Hộp hồ sơ mở ra khi tour đang chạy: tạm dừng (không đánh dấu đã xem). */
    if (hoSoDangCho()) { setChay(false); return; }
    if (!sanSang || daXem(khoa) || (choXong && !daXem(choXong))) return;
    /* Hộp « Hoàn thiện hồ sơ » đang xét / đang mở thì chờ; nó đóng sẽ báo SU_KIEN_HO_SO. */
    const hen = setTimeout(() => { if (!hoSoDangCho()) setChay(true); }, 700);
    return () => clearTimeout(hen);
  }, [khoa, sanSang, choXong, luot]);

  const ketThuc = () => {
    danhDau(khoa);
    setChay(false);
    try { window.dispatchEvent(new Event(SU_KIEN_XONG)); } catch { /* bỏ qua */ }
  };
  /* Nút ✕, « Bỏ qua », Esc, bấm vùng tối (đều ra ACTIONS.CLOSE ở STEP_AFTER) hay đi hết tour: lưu cờ đã xem. */
  const xuLy = ({ status, action, type }) => {
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)
        || (action === ACTIONS.CLOSE && type === EVENTS.STEP_AFTER)) ketThuc();
  };

  /* 19/12 (chủ dự án): người học đổi trang, bằng thanh bên hay link trong bước, thì tour tự đóng và tính là đã xem;
     để nguyên thì tour của trang cũ trỏ vào phần tử không còn đó. */
  const { pathname } = useLocation();
  const duongLuc = useRef(pathname);
  useEffect(() => {
    if (!chay) { duongLuc.current = pathname; return; }
    if (pathname !== duongLuc.current) ketThuc();
  }, [pathname, chay]);
  /* Tour nằm trong màn bị gỡ khi đổi trang (Tài khoản, Luyện thi) thì effect trên không kịp chạy:
     lúc gỡ mà tour còn đang mở cũng tính là đã xem. */
  const chayRef = useRef(false);
  chayRef.current = chay;
  useEffect(() => () => { if (chayRef.current) danhDau(khoa); }, [khoa]);

  if (!chay) return null;
  return (
    <Joyride
      steps={steps.map((s) => ({ disableBeacon: true, placement: "auto", ...s }))}
      run={chay}
      continuous
      showSkipButton
      /* 19/12 (chủ dự án): ghi rõ, đừng dựa vào mặc định: vùng tối và Esc đóng tour, phần tử đang chiếu
         sáng vẫn bấm được, nhờ spotlightClicks. */
      disableOverlayClose={false}
      disableCloseOnEsc={false}
      spotlightClicks
      /* 18/12: bỏ disableOverlayClose: bấm vùng tối (hoặc Esc) là thoát tour và tính là đã xem, vì xuLy bắt
         action CLOSE; người mới không bị chặn khi muốn bấm sang mục khác ở thanh bên. */
      /* 09/10: KHÔNG để Joyride « sửa » cha cuộn. Khi <main> chưa đủ dài để cuộn,
         nó đặt main.style.overflow = "initial" và không bao giờ trả lại: trang
         khoá cuộn ở body nên từ đó không cuộn được nữa (lỗi « nhiều lúc không
         scroll được »). */
      disableScrollParentFix
      callback={xuLy}
      tooltipComponent={(p) => <TooltipRieng {...p} t={t} giao={giao} />}
      styles={{
        options: { zIndex: 10000, arrowColor: "var(--mcf-surface)" },
        /* Không dùng backdrop-filter: nó làm mờ CẢ vùng được chiếu sáng. */
        overlay: { backgroundColor: "rgba(0, 0, 0, 0.5)" },
        spotlight: { borderRadius: 24 },
      }}
    />
  );
}
