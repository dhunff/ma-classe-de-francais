/* Chuỗi ĐỌC tách khỏi chuỗi HIỆN (12/12, chủ dự án: bảng số đọc « zéro zéro, un un »). Ô hiển thị gộp
 * chữ số + chữ (« 0 zéro • 1 un • 2 deux »), ký hiệu (• → = / …), phiên âm [..], chú thích tiếng Việt;
 * đưa thẳng cho giọng fr-FR thì nó đọc cả chữ số lẫn chữ, đọc tên ký hiệu, đọc tiếng Việt bằng giọng Pháp.
 * MỌI lượt đọc bằng giọng trình duyệt (docCau, docVaCho, NutNghe ở shared/docCau.jsx) đi qua đây: chỉ giữ
 * phần chữ tiếng Pháp, mỗi mục một lần, ngăn bằng dấu phẩy để giọng đọc ngắt nhịp. Hàm THUẦN (rà soát bằng
 * script đọc thẳng file này). */
const VIET_DOC = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹáíóúýãõìòĩũ]/i;
// Chữ số đứng NGAY trước số viết bằng chữ là bản lặp của nó: « 17 dix-sept », « 29 vingt-neuf ».
// Chỉ bỏ khi chữ đi sau là số đếm / số thứ tự, để « 20 euros », « 3 juin » vẫn đọc đủ.
const SO_CHU = "zéro|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|cent|mille|premier|première|[a-zéè-]+ième";
const SO_LAP = new RegExp(`(^|[\\s,(])\\d[\\d ]*\\s+(?=(?:${SO_CHU})(?![a-zàâçéèêëîïôûù]))`, "giu");

export function chuoiDoc(cau) {
  const t = String(cau ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[[^\]]*\]/g, " ")                                          // phiên âm [sis]
    .replace(/\(([^()]*)\)/g, (m, x) => (VIET_DOC.test(x) ? " " : m))      // (chú thích tiếng Việt)
    .replace(/(\p{L})\/(?=\p{L})/gu, "$1 / ")                              // il/elle → il / elle
    .replace(/\s\+\s/g, " ")                                              // à + le → à le
    .replace(/‿/g, " ");                                                  // dấu nối âm chỉ để nhìn
  const doan = t.split(/\s*(?:•|→|⇒|↔|=|;|\s\/\s)\s*/)
    .map((d) => d.replace(SO_LAP, "$1").replace(/\s*(?:\.{3}|…)\s*/g, ", ").trim())
    .map((d) => d.replace(/^[,\s]+|[,\s]+$/g, "").replace(/(,\s*)+/g, ", ").replace(/,\s*([?!.])/g, " $1").replace(/,\s*\)/g, ")"))
    .filter((d) => d && !VIET_DOC.test(d));
  const coChu = doan.filter((d) => /\p{L}/u.test(d));
  // Mục đã kết thúc bằng dấu câu thì nối bằng khoảng trắng, không chèn thêm dấu phẩy.
  return (coChu.length ? coChu : doan).reduce((s, d) => (!s ? d : /[.!?]$/.test(s) ? `${s} ${d}` : `${s}, ${d}`), "")
    .replace(/\s+/g, " ").trim();
}
