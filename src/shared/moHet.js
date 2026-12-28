import { useContext } from "react";
import { PhienCongKhai } from "../screens/public/KhungCongKhai.jsx";

/* Quản trị ở góc nhìn học viên mở được MỌI bài, bỏ qua thứ tự học (28/12, chủ dự án). Đọc vai THẬT của tài khoản, không
   đọc góc nhìn. Chỉ gỡ ổ khoá trên màn hình: bài trả phí, bản nháp vẫn do máy chủ kiểm theo vai trong JWT. */
export const laMoHet = (phien) => phien?.vaiThat === "admin";
export const useMoHet = () => laMoHet(useContext(PhienCongKhai));
