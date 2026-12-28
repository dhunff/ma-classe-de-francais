/* Cờ phát hành từng giáo trình (27/12/2026), tách khỏi nội dung để kho bài và ô tìm kiếm đọc được mà
 * không phải tải cả giáo trình. A2: mở 27/12/2026 theo quyết định chủ dự án.
 *
 * Bài tập của giáo trình nằm chung kho `practice` với bài luyện tập. Xuất bản nháp là bài vào kho ngay,
 * nên cờ còn false mà không lọc thì học sinh thấy bài A2 lẻ tẻ ở tìm kiếm, thư viện, trang chủ. */
export const MO_GIAO_TRINH_A2 = true;
/* B1 (28/12/2026): đang soạn, chờ chủ dự án duyệt bài mẫu và quyết miễn phí hay VIP. */
export const MO_GIAO_TRINH_B1 = false;

const CHUA_MO = () => [...(MO_GIAO_TRINH_A2 ? [] : ["A2"]), ...(MO_GIAO_TRINH_B1 ? [] : ["B1"])];
/* `gt` là meta.giaoTrinh của bài ({ cap, maBai, doiTuong }); bài thường không có nên luôn được thấy. */
export const giaoTrinhChuaMo = (gt) => !!gt && CHUA_MO().includes(gt.cap);
