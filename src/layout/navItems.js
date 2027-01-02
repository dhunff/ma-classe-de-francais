import { createElement } from "react";
import {
  House, GraduationCap, ChartNoAxesCombined, UserRound, Gamepad2, Gift,
  LayoutDashboard, BookOpen, Users, BarChart3, Dumbbell, AudioLines, TrendingUp,
  ClipboardList, CheckSquare, CalendarDays, Settings, Lightbulb, Timer, Trophy, Layers, Lightbulb as Bulb, Anchor, Inbox,
  Map, BookA, Swords, HandCoins, School, FileCheck2, Megaphone, Flag, LifeBuoy, Scale, Ban, Tags, Mail } from "lucide-react";

/* « Icon » bằng CHỮ cho hai mục Thi thử (09/11, chủ dự án: « thay 2 icon này thành DELF và TCF »).
   Nhận cùng props như icon lucide (size, strokeWidth, className) để thanh bên không phải đổi gì;
   chữ co theo ô 36px. File .js nên dùng createElement thay vì JSX. */
const chuIcon = (chu, co, phu) => ({ className = "" }) =>
  createElement("span", { "aria-hidden": true, className: `grid justify-items-center font-sans font-black leading-none tracking-tight ${className}`, style: { fontSize: co } },
    chu, phu ? createElement("span", { style: { fontSize: 7.5, marginTop: 1, opacity: 0.8 } }, phu) : null);
const IconDELF = chuIcon("DELF", 9.5);
/* 10/11: có hai TCF (Canada, Pháp) nên thêm dòng nhỏ CA / FR dưới chữ TCF. */
const IconTCF = chuIcon("TCF", 10, "CA");
const IconTCFTP = chuIcon("TCF", 10, "FR");

/* Điều hướng của vỏ app.

   Mỗi mục gắn với đúng MỘT màn hình bên trong qua trường `view`. Trước đây
   bốn route của giáo viên đều render cùng một component với tab mặc định,
   nên URL đổi mà nội dung không đổi — bấm « Theo dõi học sinh » vẫn ra thư
   viện bài tập. `view` là thứ nối URL với tab, để địa chỉ luôn mô tả đúng
   thứ đang hiển thị và bookmark / nút Back hoạt động.

   Không có mục nào không có màn hình đứng sau. Giáo viên không có màn hình
   cài đặt nên không có mục « Paramètres » — một mục dẫn tới trang trống còn
   tệ hơn là không có mục đó. */

export const ROLE_HOME = { admin: "/admin/dashboard", teacher: "/professeur/dashboard", eleve: "/etudiant/dashboard" };

/* 26/12 (chủ dự án): cổng giáo viên ĐỐI TÁC. Chỉ lớp, bài và hoa hồng của chính người đó; kho bài gốc, học sinh cả hệ
   thống và doanh thu nằm ở ADMIN_NAV. */
export const TEACHER_NAV = [
  { to: "/professeur/dashboard", nhom: "chinh", labelKey: "nav.gvHome", Icon: LayoutDashboard },
  { to: "/professeur/classes", nhom: "chinh", labelKey: "nav.gvClasses", Icon: School },
  { to: "/professeur/devoirs", nhom: "chinh", labelKey: "nav.gvAssign", Icon: ClipboardList },
  { to: "/professeur/notes", nhom: "chinh", labelKey: "nav.gvMarks", Icon: ChartNoAxesCombined },
  { to: "/professeur/partenaire", nhom: "chinh", labelKey: "nav.gvPartner", Icon: Gift },
];

/* Cổng quản trị: trước 26/12 nằm ở /professeur, đường cũ tự chuyển sang. */
export const ADMIN_NAV = [
  { to: "/admin/dashboard", nhom: "chinh", labelKey: "nav.dashboard", Icon: LayoutDashboard },
  { to: "/admin/exercices", nhom: "noi_dung", labelKey: "nav.exercises", Icon: BookOpen, view: "list" },
  { to: "/admin/eleves", nhom: "lop", labelKey: "nav.students", Icon: Users, view: "students" },
  { to: "/admin/statistiques", nhom: "tong", labelKey: "nav.stats", Icon: BarChart3, view: "stats" },
  /* Tăng trưởng (23/11, migration 239): số liệu thật để phân tích thị trường trước khai trương. */
  { to: "/admin/tang-truong", nhom: "tong", labelKey: "nav.growth", Icon: TrendingUp },
  /* Gửi thông báo (08/10): trang riêng thay hộp nổi ở trang Bài tập. */
  { to: "/admin/thong-bao", nhom: "lop", labelKey: "nav.notify", Icon: Megaphone },
  /* Khiếu nại điểm AI chấm bài viết (06/11, migration 196): xem lại, chấm lại hoặc giữ nguyên. */
  { to: "/admin/khieu-nai-diem", nhom: "lop", labelKey: "nav.scoreAppeals", Icon: Scale },
  /* Duyệt gợi ý từng bước (07/12, Phần D chặng 6, migration 259): học sinh chỉ thấy bản đã duyệt. */
  { to: "/admin/goi-y", nhom: "noi_dung", labelKey: "nav.hints", Icon: Lightbulb },
  /* Nhãn câu hỏi (08/12, Phần E2, migration 265): kỹ năng, trình độ, điểm kiến thức; nháp chờ duyệt. */
  { to: "/admin/nhan-cau", nhom: "noi_dung", labelKey: "nav.questionTags", Icon: Tags },
  /* Giáo viên đối tác (26/12, migration 330 đến 332): duyệt đơn, cấp quyền, đối soát hoa hồng. */
  { to: "/admin/giao-vien", nhom: "lop", labelKey: "nav.partners", Icon: School },
  /* Tin gửi từ form « Liên hệ » cuối các trang thông tin (30/12, bảng leads). */
  { to: "/admin/lien-he", nhom: "lop", labelKey: "nav.contactMsgs", Icon: Mail },
  /* Danh sách đen: chặn email đăng nhập (09/11, migration 197). */
  { to: "/admin/danh-sach-den", nhom: "lop", labelKey: "nav.blocklist", Icon: Ban },
  /* 07/10, theo chủ dự án: giáo viên chỉ còn quản lý học sinh, cấp quyền bài,
     gói VIP và giao bài (cùng soạn bài, đề thi, flashcard, neo, duyệt nháp).
     ĐÃ GỠ: « Thư viện luyện tập » riêng (gộp thành tab trong « Bài tập »),
     « Sổ tay lớp », « Câu cần lời giải » (AI chấm thay), « Lộ trình » (chạy
     theo mặc định), « Đăng ký tư vấn », và chức năng tạo lớp. Các bảng dữ
     liệu đứng sau vẫn còn nguyên. */
  /* Soạn đề thi thử — cũng là route riêng, không có `view`. */
  { to: "/admin/examens", nhom: "noi_dung", labelKey: "nav.exams", Icon: Timer },
  /* « Chấm bài viết » (/admin/copies) ĐÃ GỠ — 09/09/2026.
     Giáo viên không còn chấm bài; bài viết do học sinh tự chấm theo grille
     DELF chính thức ở « Kết quả thi ».

     Gỡ CẢ mục menu lẫn route, không giấu lối vào rồi giữ màn hình lại. Một
     route sống mà không có mục menu là thứ check:nav bắt lỗi đúng nghĩa —
     và ngoại lệ duy nhất đang có (« Ma progression ») được khai tường minh
     vì màn hình đó vẫn đúng, chỉ là không muốn hiện. Ở đây thì khác: màn
     chấm bài không còn đúng với cách sản phẩm vận hành.

     Muốn dựng lại thì lấy PEGrading.jsx từ commit trước 09/09/2026 và thêm
     lại ba chỗ: import + route ở App.jsx, một dòng ở đây, và khoá nav.grading
     ở i18n.jsx cùng preview.jsx. */
  /* « Bài nói » (/admin/oral) ĐÃ GỠ — 23/09/2026. Cùng đợt với màn chấm
     bài viết: giáo viên không chấm, cũng không nghe bài nói. Muốn dựng lại thì
     lấy BaiNoiGiaoVien.jsx từ git, thêm route + dòng này + khoá nav.oral. */
  /* Đặt neo. Đứng cạnh « Câu cần lời giải » vì cùng một loại việc: nhìn vào
     chỗ học sinh chưa hiểu rồi làm gì đó về nó. */
  { to: "/admin/neo", nhom: "noi_dung", labelKey: "nav.anchors", Icon: Anchor },
  /* Soạn Flashcard. Đặt cạnh « Neo ngữ liệu » vì cùng loại việc: chuẩn bị ngữ
     liệu cho học sinh, khác với ba mục trên vốn là theo dõi và chấm. */
  { to: "/admin/bo-the", nhom: "noi_dung", labelKey: "nav.decks", Icon: Layers },
  /* Duyệt bài nháp do scripts/nhap soạn sẵn, xuất bản một cú bấm. */
  { to: "/admin/duyet-nhap", nhom: "noi_dung", labelKey: "nav.drafts", Icon: FileCheck2 },
  /* Báo lỗi câu luyện « Học ngữ pháp » do học sinh gửi (16/10, migration 149). */
  { to: "/admin/bao-loi-ngu-phap", nhom: "noi_dung", labelKey: "nav.grammarReports", Icon: Flag },
];

export const STUDENT_NAV = [
  { to: "/etudiant/dashboard", nhom: "chinh", labelKey: "nav.dashboard", Icon: House },
  /* « Học ngữ pháp » (15/10): lý thuyết theo trình độ + thực hành ngay. Đứng ngay
     sau Trang chủ (16/10, theo chủ dự án). */
  /* Lộ trình học tập — cây kỹ năng A1 → C1. Không có `view`: route riêng
     trong App.jsx, không nằm trong Student.jsx.

     Đứng ngay sau Trang chủ và TRƯỚC « Cần làm » vì nó là màn nhìn tổng thể:
     mở ra để biết mình đang ở đâu trong cả chặng, khác với các mục bên dưới
     vốn là chỗ làm từng việc. */
  /* 23/10 (theo chủ dự án): « Học tập » gộp Lộ trình + Học ngữ pháp thành MỘT
     mục, hai tab ở đầu màn (HocTapTab.jsx). Đường dẫn cũ giữ nguyên; `khop` để mục
     sáng lên ở cả hai. Tab Từ vựng bỏ 23/10 theo chủ dự án. */
  { to: "/etudiant/ngu-phap", nhom: "hoc", labelKey: "nav.learn", Icon: GraduationCap, khop: ["/etudiant/ngu-phap", "/etudiant/tu-vung", "/etudiant/lo-trinh", "/etudiant/nghe-noi", "/etudiant/bo-the", "/etudiant/the-cua-toi", "/etudiant/thach-dau"] },
  /* Từ điển tra nhanh — nguồn là thẻ flashcard công khai (TuDien.jsx). */
  /* Thách đấu bạn bè — đứng ngay sau Lộ trình vì cùng là phần game. */
  /* « Ôn hôm nay » (06/12) RỜI thanh bên 10/12 (chủ dự án: « chỉ để ở trang chủ thôi »): vào bằng thẻ ở
     trang chủ; thẻ đó gỡ 31/12, route /etudiant/on-hom-nay giữ nguyên (ngoại lệ khai ở check-nav.mjs). */
  { to: "/etudiant/tro-choi", nhom: "hoc", labelKey: "nav.games", Icon: Gamepad2, khop: ["/etudiant/tro-choi"] },
  /* 15/11 (chủ dự án): « Flashcard của tôi » (tự tạo thẻ + Sổ từ, ôn SM-2) tách khỏi trò Flashcard thành mục riêng. */
  /* 16/11 (chủ dự án): mục này rút gọn thành « Flashcard » và vào làm một TAB của « Học tập »
     (HocTapTab.jsx), rời thanh bên. 23/12: tab này gồm cả bộ thẻ có sẵn và Thách đấu (/etudiant/bo-the), rời sảnh Trò chơi. */
  /* « Từ điển » GỠ 08/10 theo chủ dự án: nó chỉ tra lại đúng các thẻ Flashcard
     công khai (~130 mục), trùng với mục Flashcard. Lấy lại TuDien.jsx từ git. */
  /* 02/01/2027 (chủ dự án): mục này hiện tên « Giáo trình » (trước là « Luyện thi »); đường dẫn giữ nguyên. */
  { to: "/etudiant/entrainement", nhom: "hoc", labelKey: "nav.practice", Icon: Dumbbell, view: "practice" },
  /* « Nghe & Nói » (10/10): chép chính tả + luyện phát âm, route riêng. */
  /* Không có `view`: là route riêng trong App.jsx, giống « Sổ tay » bên giáo viên.
     Ban đầu tôi cố ý KHÔNG đưa vào đây với lý do "vào là bắt đầu tính giờ, không
     phải mục menu thường". Sai — kết quả là một màn hình không ai tới được, tức
     là chưa làm xong. Chỗ cảnh báo trước khi tính giờ nằm ở màn chờ của chính
     ExamMode, không phải ở việc giấu lối vào. */
  /* 09/11 (chủ dự án): nhóm « Thi thử » có hai mục, DELF-DALF và TCF Canada, cả hai trong vỏ app
     (có thanh bên); lúc đang làm bài thì phần thi phủ kín màn hình (ExamMode). */
  { to: "/etudiant/examen", nhom: "thi", labelKey: "nav.delf", Icon: IconDELF },
  { to: "/etudiant/tcf-canada", nhom: "thi", labelKey: "nav.tcf", Icon: IconTCF },
  /* TCF tout public (« TCF Pháp », 10/11). */
  { to: "/etudiant/tcf-phap", nhom: "thi", labelKey: "nav.tcf_tp", Icon: IconTCFTP },
  /* « Kết quả thi » rời menu 08/10: vào bằng nút trong màn Thi thử. */
  /* « Thẻ ghi nhớ » (/etudiant/the-ghi-nho) ĐÃ GỠ — 09/09/2026.
     Đó là thẻ SM-2 sinh từ chính câu học sinh làm sai. Flashcard giờ là bộ do
     GIÁO VIÊN soạn — mục ngay dưới đây.

     Bảng `cards` / `reviews` và 37 thẻ đang có KHÔNG bị xoá; chỉ đường VÀO là
     mất. Đường GHI cũng tắt cùng lúc (xem gradeRemote.js): để nguyên nó thì
     mỗi lần chấm bài lại ghi thêm thẻ vào chỗ không màn nào mở được — một
     đường ghi còn sống sau khi đường đọc đã chết. */
  /* « Ma progression » đã rời khỏi menu theo yêu cầu. Route
     /etudiant/progression VẪN sống trong App.jsx nên hành trình tới Paris và
     biểu đồ điểm không mất — chỉ là hiện không còn lối vào từ thanh bên.
     Muốn dựng lại thì thêm một dòng ở đây, không phải viết lại màn hình. */
  /* « Tiến độ học tập » (tên cũ « Tiến bộ VIP », đổi 23/12): báo cáo tuần, lỗi hay mắc, câu cần sửa. */
  { to: "/etudiant/tien-bo", nhom: "toi", labelKey: "nav.progress", Icon: ChartNoAxesCombined },
  { to: "/etudiant/calendrier", nhom: "toi", labelKey: "nav.calendar", Icon: CalendarDays },
  /* « Bài tập được giao » (08/10): gộp « Cần làm » + « Đã nộp » thành hai tab
     của một mục, đặt ngay dưới Lịch theo yêu cầu chủ dự án. */
  { to: "/etudiant/devoirs", nhom: "hoc", labelKey: "nav.assigned", Icon: ClipboardList, view: "todo" },
  { to: "/etudiant/compte", nhom: "toi", labelKey: "nav.account", Icon: UserRound, view: "settings" },
  /* 28/10 (chủ dự án): FAQ ở CUỐI thanh bên, chỗ ô « Cần trợ giúp » cũ (nhóm tro_giup, mt-auto), mở bản trong vỏ app của trang /faq. */
  { to: "/etudiant/faq", nhom: "tro_giup", labelKey: "nav.faq", Icon: LifeBuoy },
];

/* 13/10: thanh bên chia NHÓM (trường `nhom`). Danh sách giữ nguyên thứ tự
   khai báo cho mọi chỗ khác; chỉ thanh bên sắp lại theo thứ tự nhóm dưới đây.
   31/10 (chủ dự án): Trang chủ tách riêng thành nhóm « chinh », không có tiêu đề. */
export const THU_TU_NHOM = { admin: ["chinh", "tong", "lop", "noi_dung"], teacher: ["chinh"], eleve: ["chinh", "hoc", "thi", "on", "toi", "tro_giup"] };
/* 12/11 (chủ dự án): nhóm đầu « Học & luyện » gom Học tập, Bài tập được giao, Luyện thi (trước là
   « Luyện tập ») và Trò chơi; nhóm « Ôn luyện » cũ không còn mục nào nên tự ẩn.
   31/10: phần đầu gom Học tập, Bài tập được giao, Thi thử;
   Của tôi = tiến độ và tài khoản. Thứ tự trong nhóm theo danh sách dưới,
   mục không có tên ở đây giữ thứ tự gốc của mảng, xếp sau. */
const THU_TU_MUC_HS = [
  "/etudiant/dashboard", "/etudiant/ngu-phap", "/etudiant/nghe-noi", "/etudiant/examen", "/etudiant/tcf-canada", "/etudiant/tcf-phap",
  "/etudiant/entrainement", "/etudiant/bo-the", "/etudiant/tro-choi", "/etudiant/thach-dau", "/etudiant/the-cua-toi",
  /* 10/12 (chủ dự án): « Bài tập được giao » ở CUỐI nhóm « Học & luyện ». */
  "/etudiant/devoirs",
  "/etudiant/tien-bo", "/etudiant/calendrier", "/etudiant/compte", "/etudiant/faq",
];
const viTriMuc = (to) => { const i = THU_TU_MUC_HS.indexOf(to); return i < 0 ? 999 : i; };
export const navFor = (role) => (role === "admin" ? ADMIN_NAV : role === "teacher" ? TEACHER_NAV : STUDENT_NAV);
export const navTheoNhom = (role) => {
  const ds = navFor(role);
  return (THU_TU_NHOM[role] ?? THU_TU_NHOM.eleve).map((n) => ({ nhom: n, muc: ds.filter((x) => x.nhom === n)
    .map((x, i) => [x, i]).sort((a, b) => (ds !== STUDENT_NAV ? 0 : viTriMuc(a[0].to) - viTriMuc(b[0].to)) || a[1] - b[1]).map(([x]) => x) }))
    .filter((g) => g.muc.length);
};

const ALL = [...ADMIN_NAV, ...TEACHER_NAV, ...STUDENT_NAV];

const matchFor = (pathname) =>
  ALL.filter((i) => pathname === i.to || pathname.startsWith(i.to + "/"))
    .sort((a, b) => b.to.length - a.to.length)[0];

/* Tiêu đề trang hiện tại, khớp theo đường dẫn dài nhất trùng khớp. */
/* Trang có tiêu đề nhưng không có mục ở thanh bên. */
const TIEU_DE_RIENG = { "/etudiant/boutique-xp": "nav.xpShop" };
export function titleKeyFor(pathname) {
  if (TIEU_DE_RIENG[pathname]) return TIEU_DE_RIENG[pathname];
  const hit = matchFor(pathname);
  return hit ? hit.labelKey : null;
}
