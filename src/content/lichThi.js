/* Lịch thi DELF–DALF năm 2027 (31/12/2026, chủ dự án gửi; đã đối chiếu từng số với trang chính thức của Viện Pháp
 * tại Việt Nam: https://ifv.vn/bang-delf-dalf/). Trung tâm khác có thể không mở đủ các đợt, trang nói rõ điều đó.
 * KHÔNG tự suy ngày của năm sau: một ngày đoán sai khiến học sinh lỡ hạn đăng ký thật.
 * Ngày ghi dạng YYYY-MM-DD. Cập nhật: sửa file này rồi đổi NAM, DOI_CHIEU. */
export const NGUON = "https://ifv.vn/bang-delf-dalf/#/";
export const DOI_CHIEU = "31/12/2026";
export const NAM = 2027;
export const PHI_MUON = 300000;

/* Lệ phí (đồng) năm 2027: [chuẩn, đăng ký muộn]. */
export const LE_PHI = {
  "A1.1": [1750000, 2050000],
  A1: [1750000, 2050000], A2: [1950000, 2250000], B1: [2400000, 2700000],
  B2: [3350000, 3650000], C1: [3550000, 3850000], C2: [3800000, 4100000],
};

/* Cấp thi của từng loại. */
export const CAP_THI = { tp: ["A1", "A2", "B1", "B2", "C1", "C2"], junior: ["A1", "A2", "B1", "B2"], prim: ["A1.1", "A1", "A2"] };

/* Mỗi đợt: loại, tháng, mở / đóng đăng ký, ngày thi theo cấp. */
export const DOT_THI = [
  { loai: "tp", thang: "03/2027", mo: "2027-02-15", dong: "2027-02-26", ngay: { A1: "2027-03-13", A2: "2027-03-20", B1: "2027-03-14", B2: "2027-03-21", C1: "2027-03-13", C2: "2027-03-20" } },
  { loai: "tp", thang: "05/2027", mo: "2027-04-19", dong: "2027-04-30", ngay: { A1: "2027-05-15", A2: "2027-05-22", B1: "2027-05-16", B2: "2027-05-23", C1: "2027-05-15", C2: "2027-05-22" } },
  { loai: "tp", thang: "07/2027", mo: "2027-06-21", dong: "2027-07-02", ngay: { A1: "2027-07-17", A2: "2027-07-24", B1: "2027-07-18", B2: "2027-07-25", C1: "2027-07-17", C2: "2027-07-24" } },
  { loai: "tp", thang: "09/2027", mo: "2027-08-16", dong: "2027-08-27", ngay: { A1: "2027-09-11", A2: "2027-09-18", B1: "2027-09-12", B2: "2027-09-19", C1: "2027-09-11", C2: "2027-09-18" } },
  { loai: "tp", thang: "11/2027", mo: "2027-10-18", dong: "2027-10-29", ngay: { A1: "2027-11-13", A2: "2027-11-20", B1: "2027-11-14", B2: "2027-11-21", C1: "2027-11-13", C2: "2027-11-20" } },
  { loai: "junior", thang: "03/2027", mo: "2027-03-01", dong: "2027-03-12", ngay: { A1: "2027-03-27", A2: "2027-03-28", B1: "2027-03-27", B2: "2027-03-28" } },
  { loai: "junior", thang: "09/2027", mo: "2027-08-30", dong: "2027-09-10", ngay: { A1: "2027-09-25", A2: "2027-09-26", B1: "2027-09-25", B2: "2027-09-26" } },
  { loai: "prim", thang: "05/2027", mo: "2027-05-03", dong: "2027-05-14", ngay: { "A1.1": "2027-05-29", A1: "2027-05-30", A2: "2027-05-29" } },
  { loai: "prim", thang: "11/2027", mo: "2027-11-01", dong: "2027-11-12", ngay: { "A1.1": "2027-11-27", A1: "2027-11-28", A2: "2027-11-27" } },
];

/* Các đợt chưa qua hết ngày thi, gần nhất đứng đầu. `homNay`: YYYY-MM-DD. Qua ngày thi cuối của một đợt là sang đợt sau. */
export const dotSapToi = (loai, homNay) => DOT_THI
  .filter((d) => d.loai === loai && Object.values(d.ngay).some((n) => n >= homNay))
  .sort((a, b) => (a.mo < b.mo ? -1 : 1));

/* TCF 2027 (31/12/2026). Ngày thi và hạn đăng ký theo bảng lịch TCF nhúng ở NGUON_TCF (Viện Pháp và Campus France dùng
 * chung); lệ phí theo NGUON_TCF; khoảng cách giữa hai lần thi theo ifv.vn/cgv. Nửa cuối năm của TCF TP chưa công bố:
 * bảng gốc còn để lẫn ngày 2026, đừng chép. noi: [ngày thi, các thành phố]. */
export const NGUON_TCF = "https://ifv.vn/chung-chi-tcf/";
export const NGUON_CAMPUS = "https://www.vietnam.campusfrance.org/vi/lich-thi-tcf";
export const TCF_CACH_NGAY = 30;
const HCM = "TP. Hồ Chí Minh", BON_NOI = ["Hà Nội", HCM, "Huế", "Đà Nẵng"];
export const DOT_TCF = [
  { loai: "tp", mo: "2026-11-10", dong: "2026-12-09", noi: [["2027-01-08", [HCM]], ["2027-01-09", ["Hà Nội", "Huế", "Đà Nẵng"]]] },
  { loai: "tp", mo: "2026-12-21", dong: "2027-01-22", noi: [["2027-02-26", [HCM]], ["2027-02-27", ["Hà Nội"]]] },
  { loai: "tp", mo: "2027-02-01", dong: "2027-02-26", noi: [["2027-04-02", [HCM]], ["2027-04-03", ["Hà Nội", "Huế"]]] },
  { loai: "tp", mo: "2027-03-01", dong: "2027-04-02", noi: [["2027-05-07", [HCM]], ["2027-05-08", ["Hà Nội", "Đà Nẵng"]]] },
  { loai: "tp", mo: "2027-04-12", dong: "2027-05-14", noi: [["2027-06-17", ["Hà Nội", HCM, "Huế"]]] },
  { loai: "canada", mo: "2026-11-02", dong: "2026-12-04", noi: [["2027-01-07", BON_NOI]] },
  { loai: "canada", mo: "2027-02-15", dong: "2027-03-19", noi: [["2027-04-22", BON_NOI]] },
  { loai: "canada", mo: "2027-05-10", dong: "2027-06-11", noi: [["2027-07-15", BON_NOI]] },
  { loai: "canada", mo: "2027-08-02", dong: "2027-09-10", noi: [["2027-10-14", BON_NOI]] },
  { loai: "irn", mo: "2027-02-22", dong: "2027-04-09", noi: [["2027-05-11", [HCM]]] },
];
/* Lệ phí TCF (đồng). TCF TP: trắc nghiệm bắt buộc, Viết và Nói tính thêm. */
export const LE_PHI_TCF = { tpQcm: 2900000, tpViet: 1200000, tpNoi: 1200000, canada: 4950000, irn: 4800000 };

/* Trung tâm tổ chức thi DELF–DALF tout public và các tháng thi (theo năm).
 * null: Viện Pháp chưa ghi tháng thi của trung tâm đó. */
export const TRUNG_TAM = [
  ["Hà Nội", "Viện Pháp tại Hà Nội", "Số 15 Thiền Quang, Hai Bà Trưng", "examen@ifv.vn", "3, 5, 7, 9, 11"],
  ["Huế", "Viện Pháp tại Huế", "Số 1 Lê Hồng Phong", "contacthue@ifv.vn", "3, 5, 7, 9, 11"],
  ["Đà Nẵng", "Viện Pháp tại Đà Nẵng", "Số 33 Trần Phú", "ecoledanang@ifv.vn", "3, 5, 9, 11"],
  ["TP. Hồ Chí Minh", "Khoa tiếng Pháp, ĐH Sư phạm", "Số 280 An Dương Vương, Quận 5", "khoatiengphap@hcmue.edu.vn", "3, 5, 7, 11"],
  ["TP. Hồ Chí Minh", "IDECAF", "Số 31 Thái Văn Lung, Quận 1", "ltduyen@idecaf.gov.vn", "9"],
  ["Nha Trang", "Trung tâm tiếng Pháp, ĐH Khánh Hoà", "01 Nguyễn Chánh, Lộc Thọ", "duongthicatdung@ukh.edu.vn", "5, 11"],
  ["Vinh", "Trung tâm Pháp ngữ Vinh", "Số 36 Nguyễn Đức Cảnh", "trandonggiang@gmail.com", "7"],
  ["Hải Phòng", "Centre PIC Academy", "Số 8 lô LK18D, Lê Hồng Phong, Hải An", "delfdalf.haiphong@gmail.com", null],
  ["Hạ Long", "Trung tâm New Sky", "609 Nguyễn Văn Cừ, Hồng Hải", "leduchue6666@gmail.com", "3, 5, 7, 9, 11"],
];

/* Vùng của từng thành phố trong TRUNG_TAM (check:lichthi canh đủ thành phố). */
export const VUNG_CUA = { "Hà Nội": "bac", "Hải Phòng": "bac", "Hạ Long": "bac", "Vinh": "trung", "Huế": "trung", "Đà Nẵng": "trung", "Nha Trang": "trung", "TP. Hồ Chí Minh": "nam" };
export const locTrungTam = (vung) => TRUNG_TAM.filter(([tp]) => !vung || VUNG_CUA[tp] === vung);
