/* BĂNG NGHE TCF LIỀN MẠCH (02/01/2027, chủ dự án: « cho nghe 1 lần nghe tất cả các câu chứ không phải bấm
 * từng câu… và thông báo đọc từng câu giống thi thật »).
 *
 * Thí sinh bấm MỘT lần. Máy tự đọc « Question N », phát đoạn nghe của câu, chừa giờ trả lời, rồi sang câu sau.
 * Đây là phần luật thuần: không chạm trình duyệt, nhận mọi thứ qua tham số nên check:nghetcf chạy được.
 *
 * Lượt nghe vẫn do MÁY CHỦ đếm từng câu (exam_play_audio, migration 202): tải lại trang thì đi tiếp từ câu
 * chưa phát, câu đã phát không nghe lại được. Xin lượt SAU KHI đã tải xong tệp, để mạng chậm không làm mất câu. */

/* Giây chừa sau mỗi đoạn. Đề 39 câu có 13 phút tiếng, đề 29 câu có 9 phút: 15 giây vẫn nằm gọn trong 35 và 25 phút. */
export const GIAY_TRA_LOI = 15;
export const SO_CAU_TOI_DA = 39;

/* Tệp « Question N » dùng chung mọi đề TCF, tạo bằng scripts/nhap/tcf_doc_so_cau.mjs,
 * rồi chỉnh to đều vào public/am-thanh/tcf/ bằng tcf_chuan_am_so_cau.mjs (web phát bản này). */
export const tenTepSoCau = (n) => `tcf-question-${String(n).padStart(2, "0")}`;

/* Chạy từ câu chưa phát đầu tiên tới hết. Trả về:
 *   { xong: true }                        hết băng
 *   { dung: true }                        bị gọi dừng (rời phần thi)
 *   { loi: "mang" | "phat", cau: q }      hỏng giữa chừng; gọi lại hàm là đi tiếp đúng câu đó
 * ds: [{ id, audio, so }] · daPhat: Set id đã phát xong hoặc đã hết lượt · daXin: Set id đã được máy chủ cho phát
 * mà chưa phát hết (gọi lại thì khỏi xin lần nữa, vì xin lần hai là bị từ chối và mất câu). */
export async function chayBang({ ds, daPhat, daXin, tai, taiSoCau, xin, phat, nghi, bao, dung }) {
  const con = ds.filter((c) => !daPhat.has(c.id));
  for (let k = 0; k < con.length; k++) {
    const c = con[k], sau = con[k + 1];
    if (dung()) return { dung: true };
    bao({ cau: c, pha: "so" });
    const tep = tai(c.audio).then((v) => ({ v }), () => ({ hong: true }));
    /* Thiếu tệp đọc số câu thì vẫn thi được: số câu hiện trên màn hình, không dừng băng. */
    const so = await taiSoCau(c.so).catch(() => null);
    if (dung()) return { dung: true };
    if (so) await phat(so).catch(() => {});
    if (dung()) return { dung: true };
    const t = await tep;
    if (dung()) return { dung: true };
    if (t.hong) return { loi: "mang", cau: c };
    if (!daXin.has(c.id)) {
      let duoc;
      try { duoc = await xin(c.id); } catch { return { loi: "mang", cau: c }; }
      if (!duoc) { daPhat.add(c.id); continue; }   // đã nghe ở lần mở trước: qua câu sau
      daXin.add(c.id);
    }
    if (dung()) return { dung: true };
    bao({ cau: c, pha: "nghe" });
    if (sau) { tai(sau.audio).catch(() => {}); taiSoCau(sau.so).catch(() => {}); }
    try { await phat(t.v); } catch { return dung() ? { dung: true } : { loi: "phat", cau: c }; }
    if (dung()) return { dung: true };
    daPhat.add(c.id); daXin.delete(c.id);
    bao({ cau: c, pha: "tra_loi" });
    await nghi(GIAY_TRA_LOI * 1000);
  }
  return dung() ? { dung: true } : { xong: true };
}
