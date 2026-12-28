import { createContext, useContext } from "react";

/* Trình độ của giáo trình đang mở (27/12/2026, thêm A2): GiaoTrinhA1.jsx là màn chung cho mọi trình độ, đặt Provider
   ở gốc; thành phần con đọc bằng useCapGT(). Ngoài giáo trình (trang xem thử) thì là A1. */
export const CapGT = createContext("A1");
export const useCapGT = () => useContext(CapGT);
/* Mã bài, mã chủ đề mang sẵn trình độ ở đầu : « a2-cd1-… » → « A2 ». */
export const capCuaMa = (ma) => (/^[ab]\d-/.test(String(ma)) ? String(ma).slice(0, 2).toUpperCase() : "A1");
