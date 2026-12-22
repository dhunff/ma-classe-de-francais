/* Màu và hình của từng bộ Flashcard (22/12, chủ dự án gửi mẫu thẻ bộ từ nhiều màu).
 *
 * NGOẠI LỆ có chủ ý với quy tắc 2 (màu qua token): đây là màu NHẬN DẠNG của bộ, giống nhau ở bản sáng và bản
 * tối, nên chữ trên nền `nen` luôn là MUC (đậm, trên 7:1) và chữ trên `dam` luôn trắng (trên 4,5:1).
 * check:hocthe đo cả hai. */
export const MUC_BO = "#1B2033";
export const MAU_BO = {
  xanh: { nen: "#9CC8FF", dam: "#1D4ED8" },
  tim: { nen: "#C9AEFF", dam: "#6D28D9" },
  la: { nen: "#B5E5BB", dam: "#15803D" },
  cam: { nen: "#FFB07C", dam: "#B4400F" },
  vang: { nen: "#FFD15C", dam: "#A14A06" },
  hong: { nen: "#FFB0CB", dam: "#BE185D" },
  ngoc: { nen: "#8FE0CE", dam: "#0F766E" },
  cham: { nen: "#AEB2FF", dam: "#4338CA" },
};
export const TEN_MAU = Object.keys(MAU_BO);

/* Hình theo chủ đề: id Icons8 bộ « color » đã dùng ở Học từ vựng (hinhTuVung.jsx), không tự đặt id mới. */
const HINH_CHU_DE = {
  "moi-truong": "63766", "lt-nang-luong": "19209", "lt-suc-khoe": "14865", "lt-giao-duc": "40734", "lt-nghien": "14844",
  "truyen-thong": "12793", "lt-cong-dong": "12208", "lt-tieu-dung": "13014", "lt-du-lich": "21023", "lt-nhap-cu": "17608",
  "lt-viec-lam": "102552", "lt-mang-xa-hoi": "G0Qd3Sb6FPqB", "lt-cong-nghe-so": "9tRPx6QHufDN", "lt-do-thi": "13246", "lt-gia-dinh": "16424", "lt-binh-dang-gioi": "15657",
  "tu-noi": "16369", "y-kien": "pzRJP9M294i2", "di-lai-so": "15200", "thu-tu": "VCkCNw5MSACD", "ke-chuyen": "110283",
};
const HINH_KY_NANG = { CO: "12793", CE: "16369", PE: "VCkCNw5MSACD", PO: "pzRJP9M294i2" };
export const hinhBo = (b) => HINH_CHU_DE[b.chuDe] ?? HINH_KY_NANG[b.kyNang] ?? HINH_KY_NANG.CE;

/* Màu mặc định của bộ: theo vị trí trong danh sách ĐẦY ĐỦ, để lọc kỹ năng không làm bộ đổi màu. */
export const mauCuaBo = (viTri) => TEN_MAU[((viTri % TEN_MAU.length) + TEN_MAU.length) % TEN_MAU.length];

/* « Từ vựng Lộ trình: Giáo dục » → « Giáo dục »: 16 bộ cùng tiền tố, đọc lướt thì thẻ nào cũng như nhau. */
export const tenNgan = (ten) => String(ten ?? "").replace(/^Từ vựng (Lộ trình|báo chí)\s*:\s*/i, (_, l) => (/báo/i.test(l) ? "Báo chí: " : "")).replace(/^./, (c) => c.toUpperCase());
