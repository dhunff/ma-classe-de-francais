/* Màn hình của HỌC SINH không được dựa vào `q.answer`.
 *
 * ══ LỖI BỘ KIỂM NÀY SINH RA ĐỂ BẮT ══
 *
 * Từ migration 022, `answer_key` KHÔNG cấp SELECT cho trình duyệt. Giáo viên
 * vẫn nhận đáp án qua RPC `get_answer_keys`; HỌC SINH thì không, nên với họ
 * `q.answer` là `undefined` — im lặng, không lỗi, không cảnh báo.
 *
 * Hậu quả đã chạy trên production nhiều tuần (phát hiện 23/09/2026):
 *   · mọi câu hiện như SAI HẾT, kể cả câu làm đúng (`j === q.answer` không bao
 *     giờ khớp, còn nhánh `else if` tô đỏ ô học sinh chọn);
 *   · chữ bị gạch ngang trên chính ô đang tô xanh;
 *   · « Tu as obtenu 0/7 » cho một bài làm đúng gần hết, trong khi điểm máy
 *     chủ lưu vào lịch sử lại đúng — hai con số cho cùng một bài;
 *   · màn Devoirs in « Bonne réponse : undefined ».
 *
 * Không bộ kiểm nào bắt được: build xanh, mọi ca kiểm đọc mã nguồn xanh, và
 * trang xem thử KHÔNG lộ ra vì ở đó dữ liệu giả có sẵn `answer`. Chỉ một tài
 * khoản học sinh THẬT mới thấy.
 *
 * ══ CÁCH KIỂM ══
 *
 * Không cấm tiệt `q.answer` — vài chỗ dùng nó hợp lệ (nhánh lùi khi máy chủ
 * không trả lời, khối chỉ giáo viên thấy). Nên GHIM danh sách: mỗi lần dùng
 * phải có mặt ở đây kèm lý do. Thêm một chỗ đọc `q.answer` mới mà không khai
 * vào đây thì bộ kiểm đỏ — đúng nếp `CO_Y_KHONG_CO_MUC` của check:nav.
 */
import { readFileSync } from "node:fs";

let pass = 0, fail = 0;
const no = (m) => { fail++; console.log("  ✗ " + m); };
const t = (ten, got, want) => {
  if (JSON.stringify(got) === JSON.stringify(want)) pass++;
  else { fail++; console.log(`  ✗ ${ten}\n        got  ${JSON.stringify(got)}\n        want ${JSON.stringify(want)}`); }
};

/* Bỏ chú thích TRƯỚC khi soi — lần thứ bảy trong dự án. Chú thích tử tế TRÍCH
   DẪN đoạn mã sai để giải thích vì sao không được viết nó, và bộ kiểm đọc
   trúng câu trích dẫn ấy rồi báo đỏ trên một file hoàn toàn đúng. Tệ hơn: cách
   nhanh nhất làm nó xanh lại là XOÁ đoạn giải thích. */
const boChuThich = (src) => src
  .replace(/\/\*[\s\S]*?\*\//g, " ")
  .split(/\r?\n/).map((d) => d.replace(/^\s*\/\/.*$/, "")).join("\n");

const doc = (p) => boChuThich(readFileSync(new URL("../" + p, import.meta.url), "utf8"));

/* ── Danh sách GHIM: mỗi chỗ còn đọc `q.answer` phải khai lý do ở đây ── */
const DUOC_PHEP = {
  "src/PracticeHub.jsx": [
    { khop: /return q\.type === "qcm" \? answersRef\.current\[q\.id\] === q\.answer/,
      ly_do: "nhánh LÙI của isGood, chỉ chạy khi máy chủ không trả lời; và chỉ cho giáo viên (họ có đáp án)" },
    { khop: /q\.answer !== undefined \|\| q\.accepted !== undefined/,
      ly_do: "phép dò 'client còn đáp án không' — chính nó quyết định có chặn việc chấm tại chỗ hay không" },
    { khop: /String\.fromCharCode\(65 \+ q\.answer\)/,
      ly_do: "khối « Sujet et Corrigé », CHỈ giáo viên mở được (SplitTrain lọc theo teacher)" },
    { khop: /VF_OPTS\[q\.answer\]/,
      ly_do: "cùng khối « Sujet et Corrigé » chỉ giáo viên" },
    { khop: /q\.answer !== 2 && q\.justification/,
      ly_do: "chỉ để ẩn justification khi đáp án là « on ne sait pas »; thiếu đáp án thì hiện thừa, không sai" },
  ],
  "src/screens/student/Student.jsx": [
    { khop: /const biet = q\.answer !== undefined;/,
      ly_do: "đúng phép kiểm 'có biết đáp án không' mà bộ kiểm này đòi" },
    { khop: /\{good === false && <span> \{tr\([^\n]*?<strong>\{VF_OPTS\[q\.answer\]\}/,
      ly_do: "chỉ in khi good === false, tức là CHẮC CHẮN biết đáp án" },
    { khop: /q\.answer !== 2 && q\.justification/,
      ly_do: "như trên" },
  ],
};

for (const [tep, phep] of Object.entries(DUOC_PHEP)) {
  const src = doc(tep);
  const dong = src.split(/\r?\n/).filter((d) => /q\.answer(?![A-Za-z0-9_])/.test(d));
  const la = dong.filter((d) => !phep.some((p) => p.khop.test(d)));
  if (la.length === 0) pass++;
  else {
    no(`${tep}: ${la.length} chỗ đọc q.answer CHƯA khai trong DUOC_PHEP.\n`
      + la.map((d) => "        " + d.trim().slice(0, 90)).join("\n")
      + `\n      Với học sinh q.answer là undefined. Dùng kết quả máy chủ, hoặc khai lý do vào scripts/check-dapan.mjs.`);
  }
}

/* ── QUÉT MỌI MÀN HỌC SINH, không chỉ hai file ở trên ──
   Lần đầu bộ kiểm này chỉ soi PracticeHub + Student.jsx — đúng hai chỗ đã
   biết hỏng. Màn học sinh MỚI viết sau này sẽ đi lọt. Nay quét cả thư mục:
   file nào ngoài danh sách GHIM mà đọc một trong năm trường migration 022 đã gỡ
   (answer, accepted, answers, justification, model) thì đỏ. */
{
  const { readdirSync } = await import("node:fs");
  const TRUONG_BI_GO = /q\.(answer|answers|accepted|justification|model)(?![A-Za-z0-9_])|fillAccepted\(/;
  const DA_GHIM = new Set(["src/PracticeHub.jsx", "src/screens/student/Student.jsx",
    "src/screens/student/answers.jsx"]);   // hai file đầu ghim ở trên; answers.jsx nhận dapAn qua prop, có ca riêng
  const thuMuc = ["src/screens/student", "src/screens/exam", "src/screens/dashboard"];
  const la = [];
  for (const d of thuMuc) {
    for (const f of readdirSync(new URL("../" + d, import.meta.url))) {
      if (!/\.jsx?$/.test(f)) continue;
      const tep = `${d}/${f}`;
      if (DA_GHIM.has(tep)) continue;
      doc(tep).split(/\r?\n/).forEach((dong, i) => {
        if (TRUONG_BI_GO.test(dong)) la.push(`${tep}:${i + 1}  ${dong.trim().slice(0, 70)}`);
      });
    }
  }
  if (la.length === 0) pass++;
  else no(`${la.length} chỗ ở màn học sinh đọc trường mà migration 022 đã gỡ khỏi trình duyệt:\n`
    + la.map((x) => "        " + x).join("\n")
    + "\n      Với học sinh các trường đó là undefined. Dùng kết quả máy chủ (expected), hoặc ghim kèm lý do.");
}

/* ── Những chỗ BẮT BUỘC phải dùng kết quả máy chủ ── */
{
  const ph = doc("src/PracticeHub.jsx");

  /* Điểm hiển thị: phải lấy từ máy chủ khi có. Tự cộng lại là con đường dẫn
     thẳng tới « 0/7 » cho một bài làm đúng. */
  t("điểm hiển thị lấy từ máy chủ", /diemMayChu \? diemMayChu\.score/.test(ph), true);
  t("mẫu số cũng lấy từ máy chủ", /diemMayChu \? diemMayChu\.max/.test(ph), true);

  /* Tô màu: đáp án đúng lấy từ `expected` mà Edge Function gửi kèm. */
  t("ô tô màu đọc expected của máy chủ",
    (ph.match(/remote\?\.\[q\.id\]\?\.expected/g) ?? []).length >= 2, true);

  /* Tô đúng/sai của phương án trắc nghiệm phải theo isGood, không theo q.answer (22/12: mọi bài dùng HangChon). */
  t("phương án tô theo isGood, không theo q.answer",
    /const dung = isGood\(q\);\s*const dapAn = remote\?\.\[q\.id\]\?\.expected;\s*if \(j === a\) tt = dung \? "dung" : "sai";/.test(ph)
      && !/j === q\.answer/.test(ph.replace(/\/\*[\s\S]*?\*\//g, "")), true);

  /* 25/12: phần trả lời kiểu tờ đề. Ô gõ nằm trong câu; đáp án chỉ hiện ở câu LÀM SAI và phải qua dapAnFill. */
  const dc = doc("src/screens/practice/DongCau.jsx"), ot = doc("src/screens/practice/OTraLoi.jsx"), tk = doc("src/screens/student/Taking.jsx");
  t("tờ đề: đáp án câu điền chỉ hiện khi đã chấm và làm sai", /const dapAnDien = graded && good === false && /.test(ph) && /!dung && dapAn \?/.test(ot), true);
  t("tờ đề: câu điền luôn có đúng một ô gõ (trong câu hoặc bên dưới), cả bài được giao",
    [ph, tk].every((s) => /dienTrongCau\(q\) \? <DeDien q=\{q\} \{\.\.\.oGo\}/.test(s) && /!dienTrongCau\(q\) && <OTraLoi|dienTrongCau\(q\) \? null : \(\s*<OTraLoi/.test(s)), true);
  t("tờ đề: chỉ gõ trong câu khi có đúng một chỗ trống", /match\(TRONG\) \|\| \[\]\)\.length === 1/.test(dc), true);
  t("tờ đề: bài được giao không lộ đáp án", !/dapAn=/.test(tk), true);

  /* 09/10: học sinh cũng mở « Đề và đáp án », nhưng đáp án PHẢI đi qua RPC
     corrige_bai (126, chỉ trả sau khi đã nộp), không đọc q.answer trần. */
  t("Corrigé học sinh lấy đáp án qua corrige_bai",
    /rpc\("corrige_bai"/.test(ph) && /<CorrigeTai ex=\{ex\} teacher=\{teacher\}>\{\(dsCau\) =>/.test(ph) && /dsCau\.map/.test(ph), true);

  /* ══ ĐIỀN TỪ · CHIA ĐỘNG TỪ ══
     `fillAccepted` đọc `q.accepted`, cũng bị 022 gỡ (payload - 'accepted').
     Gọi thẳng nó trong phần HIỂN THỊ thì khối « Réponse attendue : » hiện ra
     rồi bỏ trống — một lời hứa không giữ. */
  t("đáp án điền từ đi qua dapAnFill", /const dapAnFill = \(q\) => \{/.test(ph), true);

  /* Ca này từng quá tay: nó cấm TIỆT `fillAccepted` trong phần hiển thị, và
     báo đỏ trên dòng nằm trong khối « Sujet et Corrigé » — khối CHỈ giáo viên
     mở được, nơi đọc đáp án là đúng. Bộ kiểm phạt một dòng hoàn toàn hợp lệ
     thì nó dạy người ta bỏ qua chính nó. Nên ghim kèm lý do, đúng nếp
     DUOC_PHEP ở trên. */
  const FILL_DUOC_PHEP = [
    { khop: /✅ <strong style=\{\{ color: C\.ok \}\}>\{String\(fillAccepted\(q\)\)/,
      ly_do: "khối « Sujet et Corrigé », chỉ giáo viên mở được" },
    { khop: /const cuc = fillAccepted\(q\);/,
      ly_do: "nhánh lùi BÊN TRONG dapAnFill — chính là chỗ được phép hỏi đáp án cục bộ" },
  ];
  const dongFill = ph.split(/\r?\n/).filter((d) => /fillAccepted\(/.test(d));
  const laFill = dongFill.filter((d) => !FILL_DUOC_PHEP.some((p) => p.khop.test(d)));
  if (laFill.length === 0) pass++;
  else no(`PracticeHub.jsx: ${laFill.length} chỗ gọi fillAccepted CHƯA khai lý do.\n`
    + laFill.map((d) => "        " + d.trim().slice(0, 90)).join("\n")
    + "\n      Với học sinh `q.accepted` đã bị migration 022 gỡ — dùng dapAnFill(q).");
  t("khối « Réponse attendue » ẩn khi không có đáp án",
    /\(q\.type === "fill" \|\| q\.type === "conj"\) && dapAnFill\(q\)/.test(ph), true);

  /* ══ BẢNG OUI/NON ══
     `q.answers` cũng bị 022 gỡ; không truyền `dapAn` thì KHÔNG Ô NÀO được
     đánh dấu đúng, và bảng trông như học sinh sai sạch. */
  t("bảng nhận đáp án qua prop dapAn", /dapAn=\{remote\?\.\[q\.id\]\?\.expected/.test(ph), true);

  /* ══ SẮP XẾP CÂU ══
     Với học sinh `q.elements` là bản ĐÃ XÁO. Tô màu theo nó thì câu xếp đúng
     bị tô đỏ, và « Phrase correcte » in ra chính chuỗi lộn xộn đó. */
  t("OrdreBlocks nhận đáp án + kết luận của máy chủ",
    /dapAn=\{remote\?\.\[q\.id\]\?\.expected\} dung=/.test(ph), true);

  const ans = doc("src/screens/student/answers.jsx");
  t("OrdreBlocks nhận prop dapAn, dung", /correction, dapAn, dung \}\)/.test(ans), true);
  t("OrdreBlocks không so thứ tự bằng elements[i].id",
    /elements\[i\] && elements\[i\]\.id === id/.test(ans), false);

  /* Màn Devoirs không có kết quả chấm theo câu → không truyền dapAn/dung.
     Khi đó `q.elements` là bản xáo; so với nó là tô đỏ câu đúng và in « Phrase
     correcte » là một chuỗi lộn xộn. Cờ __daXao phải chặn cả hai. */
  t("OrdreBlocks không tô màu khi elements là bản xáo", /if \(q\.__daXao\) return null;/.test(ans), true);
  t("OrdreBlocks không in câu đúng từ bản xáo", /dung === undefined && !q\.__daXao \?/.test(ans), true);
  t("TableauCompare nhận prop dapAn", /correction, dapAn \}\)/.test(ans), true);
  t("TableauCompare không đọc thẳng q.answers khi chấm",
    (ans.match(/const good = q\.answers\?\.\[key\]/g) ?? []).length, 0);
}

/* ── ordreOk so theo CHỮ, không theo id ──
   Câu « Le train de nuit… chutes de neige » có hai mảnh « de ». So theo id thì
   đổi chỗ hai chữ « de » — ra đúng câu y hệt — vẫn bị chấm sai. */
{
  const { ordreOk } = await import("../src/shared/questions.js");
  const q = { elements: [
    { id: "a", texte: "Le" }, { id: "b", texte: "de" }, { id: "c", texte: "nuit" },
    { id: "d", texte: "de" }, { id: "e", texte: "neige." }] };
  t("ordre: đúng thứ tự", ordreOk(q, ["a", "b", "c", "d", "e"]), true);
  t("ordre: đổi chỗ hai mảnh trùng chữ vẫn đúng", ordreOk(q, ["a", "d", "c", "b", "e"]), true);
  t("ordre: sai thứ tự thật thì sai", ordreOk(q, ["a", "c", "b", "d", "e"]), false);
  t("ordre: thiếu mảnh thì sai", ordreOk(q, ["a", "b", "c", "d"]), false);
}

/* ── Lưu câu ordre khi CHƯA có thứ tự đúng phải bị TỪ CHỐI ──
   Nguyên nhân 4/4 câu ordre trên production mang đáp án bị xáo (đo 23/09). */
{
  const { toRows } = await import("../src/shared/exerciseMap.js");
  const ex = (co) => ({ id: "x1", title: "t", level: "B1", skill: "g", questions: [{
    id: "q1", type: "ordre", prompt: "p",
    elements: [{ id: "a", texte: "Le" }, { id: "b", texte: "chat" }], ...(co ? { __daXao: true } : {}) }] });
  let tuChoi = false; try { toRows(ex(true), "practice"); } catch { tuChoi = true; }
  t("toRows từ chối câu ordre mang cờ __daXao", tuChoi, true);
  const r = toRows(ex(false), "practice").qRows[0];
  t("không cờ thì lưu, đáp án đúng thứ tự", r.answer_key.elements.map((e) => e.texte).join(" "), "Le chat");
  t("cờ __daXao không lọt vào payload", "__daXao" in r.payload, false);

  const st = doc("src/shared/exerciseStore.js");

  /* ══ LƯU BÀI KHÔNG ĐƯỢC XOÁ NEO (23/09) ══
     saveExercise xoá rồi chèn lại câu hỏi; `evidence` không cấp SELECT cho
     trình duyệt. Giáo viên không nhận neo lúc mở bài thì mỗi lần Lưu ghi
     `evidence: null` — 7 neo đã mất đúng như thế. */
  /* Từ 26/09 câu hỏi ghi qua RPC luu_cau_hoi (104). Mốc "trước khi ghi" giờ
     là lời gọi RPC đó. */
  const GHI = 'supabase.rpc("luu_cau_hoi"';
  t("saveExercise TỪ CHỐI bài tải thiếu — và từ chối TRƯỚC khi ghi",
    st.indexOf("if (exercise?.__thieu) {") > -1 && st.indexOf(GHI) > -1
      && st.indexOf("if (exercise?.__thieu) {") < st.indexOf(GHI), true);
  /* answers.question_id là ON DELETE CASCADE: xoá-rồi-chèn = xoá lịch sử
     trả lời (mất 70 dòng thật trước 24/09). Và upsert TỪ CLIENT hỏng vì
     answer_key/evidence không cấp SELECT (mọi lần Lưu hỏng 24–26/09). */
  t("không còn ghi thẳng bảng questions từ client (insert/upsert/delete)",
    /\.from\("questions"\)\.(insert|upsert|delete)\(/.test(st), false);
  const sql104 = doc("supabase/migrations/104_luu_cau_hoi.sql");
  t("104 ghi đè theo id và chỉ xoá câu KHÔNG còn trong bài",
    /on conflict \(id\) do update/.test(sql104) && /not \(id = any\(ids\)\)/.test(sql104), true);

  const { toRows: tr } = await import("../src/shared/exerciseMap.js");
  const dong = tr({ id: "x", title: "t", level: "B1", skill: "g", questions: [{
    id: "q", type: "qcm", prompt: "p", options: ["a", "b"], answer: 1,
    evidence: { trich: "doan", pieges: [] } }] }, "practice").qRows[0];
  t("toRows ghi neo vào cột evidence", dong.evidence?.trich, "doan");
  t("neo KHÔNG lọt vào payload (anon đọc được payload)", "evidence" in dong.payload, false);

  t("saveExercise bắt lỗi toRows TRƯỚC khi ghi",
    st.indexOf("try { ({ exRow, qRows } = toRows(") > -1
      && st.indexOf("try { ({ exRow, qRows } = toRows(") < st.indexOf(GHI), true);
}

/* ══ LỜI GIẢI CHỈ TỚI SAU KHI MÁY CHỦ CHẤM (28/12, migration 352 + 353) ══
   Nhiều lời giải ghi thẳng « Đáp án: … », mà khoá anon đọc được cột này trước khi làm bài. Nay cột khoá: trình
   duyệt mà còn liệt kê nó trong select thì PostgREST từ chối cả câu truy vấn, bài nào cũng trắng. */
{
  const { readdirSync, existsSync } = await import("node:fs");
  const goc = new URL("../src/", import.meta.url);
  const la = [];
  let soTruyVan = 0;
  for (const f of readdirSync(goc, { recursive: true })) {
    if (!/\.jsx?$/.test(f)) continue;
    const tep = "src/" + f.replace(/\\/g, "/");
    const s = doc(tep);
    for (const m of s.matchAll(/from\(\s*["'`]questions["'`]\s*\)/g)) {
      soTruyVan++;
      /* Tới hết câu lệnh; cột có thể nằm trong hằng (Q_COLS), nên thay hằng cùng tệp vào trước khi soi. */
      let doan = s.slice(m.index, s.indexOf(";", m.index));
      for (const [, ten, gt] of s.matchAll(/const (\w+) = ("[^"]*");/g)) doan = doan.replaceAll(ten, gt);
      if (/explanation|answer_key|evidence|select\(\s*(["'`]\*|\))/.test(doan)) la.push(tep);
    }
    if (/questions\s*(!\w+)?\s*\([^)]*(explanation|\*)/.test(s)) la.push(tep + " (nhúng questions(...))");
  }
  t("không truy vấn nào của web đọc cột bị khoá của questions", la, []);
  t("bộ quét truy vấn questions có thấy truy vấn thật", soTruyVan >= 6, true);

  const ph = doc("src/PracticeHub.jsx"), ln = doc("src/screens/practice/LoiNgheBai.jsx"), st = doc("src/shared/exerciseStore.js");
  const hs = doc("src/screens/student/Student.jsx"), gr = doc("supabase/functions/grade/index.ts");
  t("Luyện tập, Giáo trình: lời giải lấy từ kết quả chấm của máy chủ",
    /const loiGiaiCau = \(q\) => remote\?\.\[q\.id\]\?\.explanation \|\|/.test(ph) && /<WrongExplanation show=\{graded && [^\n]*explanation=\{loiGiaiCau\(q\)/.test(ph), true);
  t("grade trả lời giải cho câu làm sai", /explanation: !ok && daLam \? \(row\.explanation \?\? ""\) : ""/.test(gr), true);
  t("Lời nghe: chỉ hỏi lời giải khi đã nộp", /const canLoiGiai = thu === undefined && !truocNop && !!kq\?\.loi;/.test(ln) && /if \(!canLoiGiai\) return undefined;/.test(ln), true);
  t("Bài đã chữa: lời giải qua LoiGiaiCau", /<LoiGiaiCau exerciseId=\{ex\.id\} questionId=\{q\.id\}/.test(hs), true);

  t("đọc câu hỏi hỏng cũng chặn Lưu", /danhDauThieu\(fromRows\(exRes\.rows, rows\), qRes\.error \? "câu hỏi" : thieu\)/.test(st), true);

  const { fromRows, toRows } = await import("../src/shared/exerciseMap.js");
  const vong = toRows(fromRows([{ id: "x", title: "t", level: "B1", skills: ["g"] }],
    [{ id: "q", exercise_id: "x", ord: 1, type: "fill", prompt: "p", payload: { accepted: "a" }, explanation: "Vì sao" }])[0], "practice").qRows[0];
  t("mở bài rồi Lưu giữ nguyên lời giải", vong.explanation, "Vì sao");
  t("lời giải không lọt vào payload (anon đọc được payload)", JSON.stringify(vong.payload).includes("Vì sao"), false);

  const sqlSach = (p) => doc(p).split("\n").map((d) => d.replace(/--.*$/, "")).join("\n");
  const s352 = sqlSach("supabase/migrations/352_loi_giai_sau_khi_nop.sql");
  const ham = (ten) => s352.match(new RegExp("function public\\." + ten + "\\([\\s\\S]*?end \\$\\$;"))?.[0] ?? "";
  t("352: hàm quản trị tự kiểm quyền và ném lỗi", /if not public\.is_teacher\(\) then\s*raise exception/.test(ham("loi_giai_quan_tri")), true);
  t("352: học sinh chỉ đọc bài CHÍNH MÌNH đã nộp", /a\.user_id = u and a\.exercise_id = p_exercise_id and a\.finished_at is not null/.test(ham("loi_giai_bai")), true);
  t("352: nhánh bài nộp tay chỉ mở cho kho assignment", /s\.user_id = u and s\.exercise_id = p_exercise_id and s\.graded and x\.store = 'assignment'/.test(ham("loi_giai_bai")), true);
  t("352: thu quyền gọi hàm khỏi anon", (s352.match(/revoke all on function public\.loi_giai_\w+\([^)]*\)\s+from public, anon, authenticated;/g) ?? []).length, 2);
  t("352: Lưu 0 câu lên bài đang có câu hỏi bị từ chối", /jsonb_array_length\(p_rows\) = 0\s+and exists/.test(ham("luu_cau_hoi")), true);

  const p353 = ["supabase/migrations/353_khoa_loi_giai.sql", "supabase/cho-chay/353_khoa_loi_giai.sql"]
    .find((p) => existsSync(new URL("../" + p, import.meta.url)));
  const s353 = sqlSach(p353);
  t("353: thu mức bảng trước, rồi cấp lại từng cột", s353.indexOf("revoke select on public.questions") > -1
    && s353.indexOf("revoke select on public.questions") < s353.indexOf("grant select ("), true);
  t("353: không cấp lại cột bị khoá", /grant select \([^)]*(explanation|answer_key|evidence)/.test(s353), false);
  const cap = (s353.match(/grant select \(([^)]*)\)/)?.[1] ?? "").split(",").map((x) => x.trim());
  t("353: mọi cột web cần đều được cấp",
    ["id", "exercise_id", "ord", "type", "prompt", "payload", "competence", "point_gram"].filter((c) => !cap.includes(c)), []);
}

/* ══ QUẢN TRỊ MỞ BÀI PHẢI ĐỦ ĐÁP ÁN, NEO, LỜI GIẢI (30/12, migration 361) ══
   28/12: get_answer_keys trả BẢNG nên PostgREST cắt ở 1000 dòng trong khi kho practice có hơn 10 000 câu. Bài mở
   ra không có đáp án, không ai báo lỗi, và Lưu được: một lần bấm là mất đáp án cả bài. */
{
  const { ghepDuLieuAn, danhDauThieu, fromRows, toRows } = await import("../src/shared/exerciseMap.js");
  const nap = (bo = {}) => {
    const rows = [
      { id: "a1", exercise_id: "A", ord: 1, type: "qcm", prompt: "p", payload: { options: ["x", "y"] } },
      { id: "a2", exercise_id: "A", ord: 2, type: "open", prompt: "p", payload: {} },
      { id: "b1", exercise_id: "B", ord: 1, type: "fill", prompt: "p", payload: {} },
    ];
    const khoi = {
      dapAn: { a1: { answer: 1 }, a2: null, b1: { accepted: "finis" } },
      neo: { a1: { trich: "doan" }, a2: null, b1: null },
      loiGiai: { a1: "Vì sao", a2: null, b1: null }, ...bo };
    const thieu = ghepDuLieuAn(rows, khoi);
    const bai = danhDauThieu(fromRows([{ id: "A", title: "A", level: "A1" }, { id: "B", title: "B", level: "A1" }], rows), thieu);
    return { A: bai[0], B: bai[1] };
  };
  const du = nap();
  const [q1] = toRows(du.A, "practice").qRows;
  t("tải đủ: mở rồi lưu giữ nguyên đáp án, neo, lời giải", [q1.answer_key, q1.evidence, q1.explanation], [{ answer: 1 }, { trich: "doan" }, "Vì sao"]);
  t("câu có mặt mà chưa có dữ liệu (null) thì KHÔNG chặn", [du.A.__thieu, du.B.__thieu], [undefined, undefined]);
  t("thiếu đáp án MỘT câu: chặn đúng bài đó, bài khác vẫn lưu được",
    (({ A, B }) => [A.__thieu, B.__thieu])(nap({ dapAn: { a1: { answer: 1 }, b1: { accepted: "finis" } } })), ["đáp án", undefined]);
  t("thiếu neo một câu cũng chặn", nap({ neo: { a1: null, a2: null } }).B.__thieu, "neo");
  t("thiếu lời giải một câu cũng chặn", nap({ loiGiai: { a1: null, a2: null } }).B.__thieu, "lời giải");
  t("hàm hỏng (null): mọi bài bị chặn, nói đủ thứ thiếu",
    (({ A, B }) => [A.__thieu, B.__thieu])(nap({ dapAn: null, neo: null })), ["đáp án và neo", "đáp án và neo"]);
  t("dấu __thieu không bao giờ được ghi xuống database", JSON.stringify(toRows(nap({ dapAn: null }).A, "practice")).includes("__thieu"), false);

  const boCT = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const st = boCT(doc("src/shared/exerciseStore.js"));
  t("ba khối đều đi qua hàm trả jsonb", ["dap_an_quan_tri", "neo_quan_tri", "loi_giai_quan_tri"].filter((h) => !st.includes(`docKhoiAn("${h}"`)), []);
  t("hàm cũ trả bảng chỉ được gọi có phân trang",
    /supabase\.rpc\(\s*["'`]get_(answer_keys|neo_giao_vien)/.test(st) || !/layHet\(\(o\) => supabase\.rpc\(ham, [^\n]*, o\)\.order\("question_id"\)\)/.test(st), false);
  t("không nhận ra quản trị thì bài mang dấu thiếu, không phải coi là đủ", /let thieu = "đáp án";\s*if \(await laGiaoVien\(\)\)/.test(st), true);
  t("Builder khoá nút Lưu và nói lý do ngay khi mở bài thiếu", /if \(draft\.__thieu\) missing\.push\(/.test(boCT(doc("src/screens/teacher/Builder.jsx"))), true);

  const s361 = doc("supabase/migrations/361_dap_an_neo_tra_khoi.sql").split(/\r?\n/).map((d) => d.replace(/--.*$/, "")).join("\n");
  for (const [h, cot] of [["dap_an_quan_tri", "answer_key"], ["neo_quan_tri", "evidence"]]) {
    const than = s361.match(new RegExp("function public\\." + h + "\\([\\s\\S]*?end \\$\\$;"))?.[0] ?? "";
    t(`361: ${h} trả MỘT khối jsonb, không trả bảng`, /returns jsonb/.test(than) && than.includes(`jsonb_object_agg(q.id, q.${cot})`), true);
    t(`361: ${h} trả cả câu chưa có dữ liệu`, /is not null/.test(than), false);
    t(`361: ${h} tự kiểm quyền và ném lỗi`, /security definer/.test(than) && /if not public\.is_teacher\(\) then\s*raise exception/.test(than), true);
    t(`361: ${h} thu quyền khỏi anon`, new RegExp("revoke all on function public\\." + h + "\\(text\\[\\]\\)\\s+from public, anon, authenticated;").test(s361), true);
  }
}

console.log(fail ? `\n${pass} đạt, ${fail} hỏng` : `\n${pass} đạt, 0 hỏng`);
process.exit(fail ? 1 : 0);
