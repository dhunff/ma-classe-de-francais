/* npm run check:thoigian — đo thời gian từng câu (06/12, Phần A, chỉ số H4).
 * Gọi thẳng taoBoDem ở src/shared/demThoiGianCau.js, cùng hàm màn Luyện tập và màn thi dùng.
 * Đồng hồ giả để không phụ thuộc thời gian thật. */
import { taoBoDem, TRAN_MOI_CAU_MS } from "../src/shared/demThoiGianCau.js";

let pass = 0, fail = 0;
const la = (dk, ten) => { if (dk) pass++; else { fail++; console.log(`  ✗ ${ten}`); } };
const dongHo = () => { let t = 0; const f = () => t; f.toi = (ms) => { t += ms; }; return f; };

// 1. Câu đang làm nhận thời gian; đổi câu thì chuyển sang câu mới.
{
  const h = dongHo(); const d = taoBoDem(h);
  d.chon("a"); h.toi(5000); d.chon("b"); h.toi(3000);
  const kq = d.ketQua();
  la(kq.a === 5000 && kq.b === 3000, `chia đúng giữa hai câu (ra ${JSON.stringify(kq)})`);
}

// 2. Thời gian đọc trước lần chạm đầu tiên cộng cho câu ĐẦU TIÊN được chạm, không mất.
{
  const h = dongHo(); const d = taoBoDem(h);
  h.toi(20000); d.chon("a"); h.toi(1000); d.chon("b"); h.toi(1000);
  const kq = d.ketQua();
  la(kq.a === 21000 && kq.b === 1000, `thời gian đọc đề vào câu đầu tiên (ra ${JSON.stringify(kq)})`);
}

// 3. Tab ẩn KHÔNG cộng giờ; hiện lại thì chạy tiếp.
{
  const h = dongHo(); const d = taoBoDem(h);
  d.chon("a"); h.toi(2000); d.an(); h.toi(600000); d.hien(); h.toi(1000);
  la(d.ketQua().a === 3000, `tab ẩn không cộng (ra ${d.ketQua().a})`);
}

// 4. Mở trang khi tab đang ẩn: không cộng tới khi hiện.
{
  const h = dongHo(); const d = taoBoDem(h, true);
  h.toi(50000); d.hien(); d.chon("a"); h.toi(2000);
  la(d.ketQua().a === 2000, `bắt đầu ở tab ẩn (ra ${d.ketQua().a})`);
}

// 5. Kẹp trần 30 phút mỗi câu.
{
  const h = dongHo(); const d = taoBoDem(h);
  d.chon("a"); h.toi(5 * 3600 * 1000);
  la(d.ketQua().a === TRAN_MOI_CAU_MS && TRAN_MOI_CAU_MS === 1800000, `kẹp 30 phút (ra ${d.ketQua().a})`);
}

// 6. Câu chưa từng chạm: KHÔNG có khoá (máy chủ ghi null), không ghi 0.
{
  const h = dongHo(); const d = taoBoDem(h);
  d.chon("a"); h.toi(1000);
  const kq = d.ketQua();
  la(!("b" in kq) && Object.keys(kq).length === 1, `câu chưa chạm không có số (ra ${JSON.stringify(kq)})`);
}

// 7. Chạm lại cùng câu không nhân đôi; quay lại câu cũ thì cộng dồn.
{
  const h = dongHo(); const d = taoBoDem(h);
  d.chon("a"); h.toi(1000); d.chon("a"); h.toi(1000); d.chon("b"); h.toi(500); d.chon("a"); h.toi(500);
  const kq = d.ketQua();
  la(kq.a === 2500 && kq.b === 500, `cộng dồn khi quay lại (ra ${JSON.stringify(kq)})`);
}

// 8. Đặt lại xoá sạch; gọi ketQua hai lần không cộng thêm khi đồng hồ đứng yên.
{
  const h = dongHo(); const d = taoBoDem(h);
  d.chon("a"); h.toi(1000); d.datLai(); h.toi(700); d.chon("b"); h.toi(300);
  const kq = d.ketQua(); const kq2 = d.ketQua();
  la(!("a" in kq) && kq.b === 1000 && kq2.b === 1000, `đặt lại + gọi hai lần (ra ${JSON.stringify(kq)}, ${JSON.stringify(kq2)})`);
}

// 9. id rỗng bị bỏ qua; id số chuyển thành chuỗi (khớp khoá answers của grade).
{
  const h = dongHo(); const d = taoBoDem(h);
  d.chon(""); d.chon(null); h.toi(400); d.chon(12); h.toi(100);
  la(d.ketQua()["12"] === 500, `id rỗng bỏ qua, id số thành chuỗi (ra ${JSON.stringify(d.ketQua())})`);
}

console.log(`check:thoigian ${pass} đạt, ${fail} hỏng`);
if (fail) process.exit(1);
