/* Gợi ý thay đáp án (Phần D chặng 6, migration 259).
 *
 * Luật thuần, dùng chung cho màn duyệt của giáo viên, máy sinh migration nháp và check:goiy.
 * Phải khớp _goi_y_lo_dap_an ở 259: đáp án hạ chữ thường, bỏ khoảng trắng và dấu câu cuối,
 * dưới 2 ký tự thì bỏ qua, so theo TỪ trọn vẹn (« ont » không khớp trong « sont »). */

export const SO_BUOC_TOI_DA = 3;
export const DO_DAI_BUOC_TOI_DA = 300;

const chuCai = (c) => !!c && /\p{L}/u.test(c);

export function chuanDapAn(d) {
  return String(d ?? "").trim().toLowerCase().replace(/[\s\p{P}]+$/u, "");
}

/* Bước nào chứa nguyên một đáp án → trả chỉ số bước đầu tiên, không có thì -1. */
export function buocLoDapAn(buoc, dapAn) {
  const ds = (dapAn ?? []).map(chuanDapAn).filter((d) => d.length >= 2);
  for (let i = 0; i < (buoc ?? []).length; i++) {
    const b = String(buoc[i] ?? "").toLowerCase();
    for (const d of ds) {
      let k = b.indexOf(d);
      while (k !== -1) {
        if (!chuCai(b[k - 1]) && !chuCai(b[k + d.length])) return i;
        k = b.indexOf(d, k + 1);
      }
    }
  }
  return -1;
}

/* Bản sạch để lưu, hoặc { loi }. */
export function kiemBuoc(buoc) {
  const sach = (buoc ?? []).map((b) => String(b ?? "").trim()).filter(Boolean);
  if (sach.length < 1) return { loi: "it" };
  if (sach.length > SO_BUOC_TOI_DA) return { loi: "nhieu" };
  if (sach.some((b) => b.length > DO_DAI_BUOC_TOI_DA)) return { loi: "dai" };
  if (sach.some((b) => b.includes("—"))) return { loi: "gach_dai" };
  return { sach };
}

/* Đáp án của một câu theo answer_key (giáo viên đọc qua ds_goi_y_giao_vien). */
export function dapAnCuaCau(type, answerKey, options) {
  const k = answerKey ?? {};
  if (type === "qcm") {
    const o = (options ?? [])[Number(k.answer)];
    return o != null ? [o] : [];
  }
  const raw = k.accepted ?? k.answer ?? "";
  return (Array.isArray(raw) ? raw : String(raw).split("|")).map((x) => String(x).trim()).filter(Boolean);
}
