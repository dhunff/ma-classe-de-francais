import React from "react";
import { Code2, BadgeCheck } from "lucide-react";
import { DOI_NGU } from "./doiNgu.js";
import { tr } from "../../shared/i18n.jsx";

/* Khối « Đội ngũ chuyên môn » của trang giới thiệu.
 *
 * ══ RỖNG THÌ KHÔNG HIỆN GÌ ══
 *
 * `DOI_NGU` bắt đầu là mảng rỗng (xem doiNgu.js để biết vì sao), và khi rỗng
 * thì cả khối biến mất. Không có ô giữ chỗ, không có "đang cập nhật", không có
 * gương mặt mượn. Một trang bán hàng thiếu một mục thì chỉ là ngắn hơn; một
 * trang bán hàng có ba giáo viên không tồn tại thì là chuyện khác.
 *
 * Nhận `ds` qua props để /preview.html bơm dữ liệu giả vào mà không phải chạm
 * tệp thật — cùng nếp với `chuoiFixture` ở StudentDashboard.
 *
 * ══ ẢNH: TỰ CHỤP, HOẶC CHỮ CÁI ĐẦU ══
 *
 * Không dùng dịch vụ ảnh đại diện ngẫu nhiên. Chúng phục vụ chân dung của
 * người thật, và gắn nhãn "giáo viên của chúng tôi" lên khuôn mặt một người
 * không quen biết là chuyện không làm được.
 *
 * Thiếu ảnh thì hiện chữ cái đầu trên nền gradient — trung thực, và trông vẫn
 * gọn. Đây cũng đúng cách `avatars.jsx` đã xử lý cho học sinh từ lâu.
 */

/* Sáu sắc cho ảnh giữ chỗ, chọn theo tên nên mỗi người luôn ra cùng một màu.
   Ngẫu nhiên mỗi lần dựng thì cùng một giáo viên đổi màu sau mỗi lần tải, và
   mắt đọc đó là "trang bị lỗi".

   NGOẠI LỆ có chủ ý với quy tắc 2, cùng loại với STAT_GRADIENTS: đây là màu
   nhận dạng, chữ luôn trắng nên tương phản không phụ thuộc sáng/tối. */
const SAC = [
  "from-indigo-500 to-purple-600",
  "from-blue-400 to-blue-600",
  "from-fuchsia-500 to-purple-500",
  "from-pink-400 to-rose-500",
  "from-emerald-400 to-teal-600",
  "from-amber-400 to-orange-500",
];
const sacCua = (ten) => {
  let n = 0;
  for (const c of String(ten)) n = (n + c.codePointAt(0)) % SAC.length;
  return SAC[n];
};

/* Chữ cái đầu của hai từ CUỐI — tiếng Việt để tên sau họ, nên "Nguyễn Thu Hà"
   ra "TH" chứ không phải "NT".

   Lọc những từ không bắt đầu bằng CHỮ. Bản đầu không lọc, và một tên có phần
   trong ngoặc — "Nguyễn Thu Hà (giả)" — cho ra « H( », vì dấu ngoặc cũng được
   tính là một từ. Chỉ ảnh chụp mới thấy; không bộ kiểm nào của tôi nhìn vào
   hai ký tự đó. */
const chuCaiDau = (ten) =>
  String(ten || "?")
    .trim()
    .split(/\s+/)
    .filter((t) => /^\p{L}/u.test(t))
    .slice(-2)
    .map((t) => t[0])
    .join("")
    .toUpperCase() || "?";

/* 23/12 (chủ dự án: « ảnh to hơn và để ảnh dọc »): ảnh dọc 3:4 phủ kín bề ngang thẻ, tên và vai trò nằm trên
   chân ảnh, lời giới thiệu ở dưới. Ảnh gốc vuông 512 px nên trình duyệt cắt hai bên; ảnh mới nên cao từ 900 px.
   Chữ trắng trên vệt tối là NGOẠI LỆ có chủ ý với token màu: nền là ảnh, không đảo theo bản sáng / tối. */
export function TheNguoi({ n }) {
  // Ảnh hỏng (chưa đặt file vào public/, sai đường dẫn) thì về chữ cái đầu,
  // không để lại biểu tượng ảnh vỡ trên trang bán hàng.
  const [anhHong, setAnhHong] = React.useState(false);
  return (
    <article className="group flex h-full flex-col">
      {/* `overflow-hidden` ở vỏ để ảnh phóng to không tràn khỏi góc bo. */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-surface2 shadow-lg shadow-primary/10">
        {n.anh && !anhHong ? (
          <img src={n.anh} alt={n.ten} loading="lazy" onError={() => setAnhHong(true)}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
        ) : (
          <div className={`absolute inset-0 grid place-items-center bg-gradient-to-br ${sacCua(n.ten)} pb-16 text-6xl font-extrabold text-white`}>
            {chuCaiDau(n.ten)}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-5 pb-5 pt-20 text-white">
          <h3 className="m-0 text-xl font-extrabold leading-tight tracking-tight">{n.ten}</h3>
          <p className="m-0 mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-white/90">
            <BadgeCheck size={15} className="shrink-0" /> {n.chucDanh}
          </p>
        </div>
      </div>
      {n.gioiThieu && <p className="m-0 mt-4 px-1 text-sm leading-relaxed text-soft">{n.gioiThieu}</p>}
    </article>
  );
}

export default function TeamSection({ ds = DOI_NGU }) {
  if (!Array.isArray(ds) || ds.length === 0) return null;

  /* Một người thì câu chữ số nhiều đọc ra như đang phóng đại, và lưới ba cột
     để lại hai ô trống — mắt đọc đó là "đội ngũ đang thiếu người". Đội ngũ một
     người không phải điểm yếu cần giấu; nó chỉ cần được trình bày đúng như nó
     là. */
  const mot = ds.length === 1;

  return (
    <section className="mt-20">
      <div className="flex items-center gap-2">
        <Code2 size={20} className="text-primary" />
        <span className="text-xs font-bold uppercase tracking-wide text-soft">{tr("Đội ngũ", "L'équipe", "Team")}</span>
      </div>

      <h2 className="m-0 mt-3 text-3xl font-extrabold tracking-tight text-ink">
        {tr("Đội ngũ xây dựng", "L'équipe derrière FRACILE", "The team behind FRACILE")}
      </h2>

      {/* Câu phụ dưới tiêu đề gỡ 25/09 theo yêu cầu chủ dự án. */}

      <div className={`mt-8 grid gap-6 ${mot ? "max-w-xs" : "md:grid-cols-2 lg:grid-cols-3"}`}>
        {ds.map((n) => <TheNguoi key={n.ten} n={n} />)}
      </div>
    </section>
  );
}
