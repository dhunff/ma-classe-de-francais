import React, { useEffect, useState } from "react";
import { tr } from "./i18n.jsx";

/* Léon (09/10): linh vật FRACILE, bulldog Pháp áo sọc, khăn đỏ.
 *
 * Ảnh ở public/leon/*.webp, cắt từ ba bảng sticker của chủ dự án (bảng mới 23/12:
 * 26 dáng nguyên người, viền trắng, nền trong suốt, không chữ, nên nhãn đổi được
 * theo 3 ngôn ngữ). `dau` là phần đầu cắt từ `leon`, dùng làm ảnh đại diện và chỗ
 * nhỏ dưới 40 px.
 * PHU: tên cũ không còn dáng riêng (bộ mới không có mặt khóc, mặt OK), mã nguồn và
 * nhận xét đã lưu vẫn gọi được, ảnh là bản chép của dáng gần nhất. Logo + favicon là ảnh icon riêng (logo-fracile.webp).
 *
 * Nhãn sticker là HÀM: tr() đọc ngôn ngữ lúc gọi, không gọi ở cấp module. */
export const STICKER = [
  ["chao", () => tr("Chào nhé!", "Coucou !", "Hi there!")],
  ["nhay-mat", () => tr("Nháy mắt", "Clin d'œil", "Wink")],
  ["tuyet-voi", () => tr("Tuyệt vời!", "Génial !", "Awesome!")],
  ["duoc-do", () => tr("Được đó!", "Pas mal !", "Nice!")],
  ["yeu-qua", () => tr("Yêu quá!", "Trop mignon !", "Love it!")],
  ["hum", () => tr("Hửm?", "Hein ?", "Huh?")],
  ["suy-nghi", () => tr("Suy nghĩ", "Je réfléchis", "Thinking")],
  ["gian", () => tr("Giận rồi!", "Fâché !", "Grumpy!")],
  ["ngac-nhien", () => tr("Ngạc nhiên!", "Surprise !", "Wow!")],
  ["haha", () => tr("Haha!", "Haha !", "Haha!")],
  ["buon-ngu", () => tr("Buồn ngủ", "Dodo", "Sleepy")],
  ["lam-viec", () => tr("Làm việc", "Au travail", "Working")],
  ["hoc", () => tr("Học nhé!", "On révise !", "Study time!")],
  ["co-len", () => tr("Cố lên!", "Courage !", "You got this!")],
  ["tam-biet", () => tr("Tạm biệt!", "Au revoir !", "Bye!")],
  ["xin-loi", () => tr("Xin lỗi", "Pardon", "Sorry")],
  ["yeah", () => tr("Yeah!", "Youpi !", "Yay!")],
  ["phap", () => tr("Chạy đi mua bánh mì!", "Vite, la baguette !", "Baguette run!")],
  ["quyet-tam", () => tr("Quyết tâm!", "Déterminé !", "Determined!")],
  ["cuoi-lon", () => tr("Vui quá!", "Trop content !", "So happy!")],
  ["mim-cuoi", () => tr("Mỉm cười", "Sourire", "Smile")],
  ["ca-phe", () => tr("Cà phê nhé?", "Un café ?", "Coffee?")],
  ["croissant", () => tr("Ăn bánh sừng bò!", "Un croissant !", "Croissant time!")],
  ["macaron", () => tr("Mời bạn macaron!", "Des macarons !", "Have a macaron!")],
  ["am-nhac", () => tr("Nghe nhạc nào!", "En musique !", "Music time!")],
  ["leon", () => tr("Léon đây!", "C'est Léon !", "It's Léon!")],
];
const PHU = { buon: () => tr("Buồn quá...", "Trop triste…", "So sad…"), ok: () => tr("OK!", "D'accord !", "OK!"), hoi: () => tr("Thắc mắc", "Une question ?", "A question?") };
/* Bộ biểu cảm theo VAI (28/10, cắt từ hai bảng sticker chủ dự án gửi): Léon MC (vest, micro)
   cho « Đố vui nước Pháp », Léon thám tử (mũ phớt, áo khoác) cho « Thám tử Léon ». Ảnh ở
   public/leon/<bộ>/<tên>.webp, gọi bằng cam="mc/vui". Ánh xạ từ biểu cảm thường sang bộ vai
   (leonVai) để nội dung trò chơi cũ, vốn ghi cam theo bộ thường, không phải sửa. */
const BO_VAI = {
  mc: ["gioi-thieu", "nhay-mat", "cam-the", "hoan-ho", "tu-tin", "ngac-nhien", "hoi", "vui", "tai-nghe", "yeu", "mim-cuoi", "ngau", "gio-the", "hai-long", "ngoai-lai"],
  "tham-tu": ["kinh-lup", "like", "suy-nghi", "vui", "gian", "ngac-nhien", "ghi-chep", "soi", "suyt", "chi", "lan-theo", "ban-do", "ca-phe", "nap", "ngau"],
};
const DOI_VAI = {
  mc: { chao: "gioi-thieu", phap: "gioi-thieu", "quyet-tam": "cam-the", hoi: "hoi", "suy-nghi": "hoi", yeah: "hoan-ho", hum: "tai-nghe", "tuyet-voi": "ngau", "ngac-nhien": "ngac-nhien", "xin-loi": "hai-long", buon: "hai-long", "cuoi-lon": "vui", haha: "vui", "co-len": "tu-tin", "nhay-mat": "nhay-mat", "yeu-qua": "yeu", "duoc-do": "gio-the", ok: "gio-the", "mim-cuoi": "mim-cuoi", "tam-biet": "ngoai-lai" },
  "tham-tu": { chao: "chi", phap: "kinh-lup", "lam-viec": "ghi-chep", hoc: "ban-do", "nhay-mat": "chi", "tuyet-voi": "ngau", "duoc-do": "like", ok: "like", "yeu-qua": "ca-phe", hum: "suy-nghi", "suy-nghi": "suy-nghi", hoi: "suy-nghi", gian: "gian", buon: "nap", "xin-loi": "nap", "ngac-nhien": "ngac-nhien", haha: "vui", "cuoi-lon": "vui", yeah: "vui", "co-len": "lan-theo", "quyet-tam": "soi", "mim-cuoi": "suyt", "tam-biet": "ngau" },
};
export const leonVai = (bo, cam) => `${bo}/${BO_VAI[bo]?.includes(cam) ? cam : DOI_VAI[bo]?.[cam] ?? BO_VAI[bo][0]}`;
const CO = new Set(STICKER.map((s) => s[0]).concat(["dau"], Object.keys(PHU), Object.entries(BO_VAI).flatMap(([bo, ds]) => ds.map((t) => `${bo}/${t}`))));
export const nhanSticker = (id) => STICKER.find((s) => s[0] === id)?.[1]() ?? PHU[id]?.() ?? "Léon";

export function Leon({ cam = "leon", size = 64, className = "", alt }) {
  const id = CO.has(cam) ? cam : "leon";
  return (
    <img src={`/leon/${id}.webp`} width={size} height={size} alt={alt ?? (id === "leon" || id === "dau" || id.includes("/") ? "Léon" : nhanSticker(id))}
      draggable={false} loading="lazy" className={`select-none object-contain ${className}`} style={{ width: size, height: size }} />
  );
}

/* Léon kèm bong bóng lời. */
export function LeonNoi({ cam = "chao", size = 56, children, className = "" }) {
  return (
    <div className={`flex items-end gap-2 ${className}`}>
      <span className="mcf-noi-leon shrink-0"><Leon cam={cam} size={size} /></span>
      {/* 30/10: bong bóng có đuôi chỉ vào Léon, bật ra từ góc đuôi, ba chấm « đang gõ » rồi hiện chữ. */}
      <div className="mcf-bong relative ml-1 min-w-0 rounded-[20px] border-2 border-solid border-primary/30 bg-primary-soft px-4 py-2.5 text-[13px] font-medium leading-relaxed text-ink shadow-[0_6px_18px_rgb(var(--mcf-primary-rgb)/0.16)]">
        <span aria-hidden className="absolute -left-[7px] bottom-3.5 h-3 w-3 rotate-45 border-0 border-b-2 border-l-2 border-solid border-primary/30 bg-primary-soft" />
        <span aria-hidden className="mcf-bong-cham absolute inset-0 flex items-center justify-center gap-1">
          <i /><i /><i />
        </span>
        <span className="mcf-bong-chu relative block">{children}</span>
      </div>
    </div>
  );
}

/* Sticker trong chữ: mã [leon:chao] trong nhận xét của giáo viên hiện thành
   ảnh. Chữ thường giữ nguyên, nên bản cũ không bị ảnh hưởng. */
const MA = /\[leon:([a-z-]+)\]/g;
export const maSticker = (id) => `[leon:${id}]`;
export function ChuCoSticker({ text, size = 72 }) {
  const s = String(text ?? "");
  const phan = [];
  let cuoi = 0, m;
  MA.lastIndex = 0;
  while ((m = MA.exec(s))) {
    if (m.index > cuoi) phan.push(s.slice(cuoi, m.index));
    phan.push(CO.has(m[1]) ? <Leon key={m.index} cam={m[1]} size={size} className="inline-block align-middle" /> : m[0]);
    cuoi = m.index + m[0].length;
  }
  if (cuoi < s.length) phan.push(s.slice(cuoi));
  return <span className="whitespace-pre-line">{phan}</span>;
}

/* Bảng chọn sticker (giáo viên chèn vào nhận xét, học sinh gửi trong Hỏi Léon). */
export function BangSticker({ onChon, className = "" }) {
  return (
    <div className={`grid grid-cols-6 gap-1 ${className}`}>
      {STICKER.map(([id, nhan]) => (
        <button key={id} type="button" onClick={() => onChon(id)} title={nhan()}
          className="grid cursor-pointer place-items-center rounded-xl border-0 bg-transparent p-0.5 transition-transform hover:-translate-y-0.5 hover:bg-surface2">
          <Leon cam={id} size={52} />
        </button>
      ))}
    </div>
  );
}

/* Chúc mừng sau khi nộp bài: phát sự kiện, <LeonChucMung/> trong App hiện
   Léon vài giây. tiLe = phần câu chấm tự động làm đúng (0..1) hoặc null. */
export const SU_KIEN_LEON = "fracile:leon";
export const leonChucMung = (tiLe) => window.dispatchEvent(new CustomEvent(SU_KIEN_LEON, { detail: { tiLe } }));

export function LeonChucMung() {
  const [tb, setTb] = useState(null);
  useEffect(() => {
    let hen;
    const nghe = (e) => {
      const tl = e.detail?.tiLe;
      const [cam, loi] = tl == null ? ["yeah", tr("Bài đã nộp! Léon chờ kết quả cùng bạn nhé. À bientôt !", "Copie rendue ! Léon attend le résultat avec toi. À bientôt !", "Submitted! Léon will wait for the result with you. À bientôt!")]
        : tl >= 0.8 ? ["tuyet-voi", tr("C'est super ! Bạn làm đúng gần hết rồi!", "C'est super ! Presque tout juste !", "C'est super! Almost everything right!")]
        : tl >= 0.5 ? ["duoc-do", tr("Pas mal ! Xem lại câu sai là lên điểm ngay.", "Pas mal ! Revois les erreurs et ça monte.", "Pas mal! Review your mistakes and you'll climb.")]
        : ["co-len", tr("Allez, courage ! Xem lời giải rồi làm lại nhé, Léon tin bạn.", "Allez, courage ! Regarde la correction et recommence.", "Allez, courage! Check the corrections and try again.")];
      setTb({ cam, loi, k: Date.now() });
      clearTimeout(hen); hen = setTimeout(() => setTb(null), 5000);
    };
    window.addEventListener(SU_KIEN_LEON, nghe);
    return () => { window.removeEventListener(SU_KIEN_LEON, nghe); clearTimeout(hen); };
  }, []);
  if (!tb) return null;
  return (
    <div key={tb.k} role="status" className="mcf-leon-vao fixed bottom-6 left-1/2 z-[60] w-[min(92vw,380px)] -translate-x-1/2 rounded-3xl bg-surface p-3 shadow-[0_20px_50px_rgb(0,0,0,0.2)]">
      <button type="button" onClick={() => setTb(null)} className="w-full cursor-pointer border-0 bg-transparent p-0 text-left font-sans">
        <LeonNoi cam={tb.cam} size={72}><strong>{tb.loi}</strong></LeonNoi>
      </button>
    </div>
  );
}

/* Léon theo từng thẻ (09/10, chủ dự án: « mỗi thẻ phải có Léon ít nhất một
   lần »). AppLayout dựng dải này trên đầu mọi trang trong vỏ app; trang chủ
   học sinh đã có Léon riêng nên bỏ qua. Màn chọn đề thi thử nằm ngoài vỏ app
   nên tự gọi <LeonTheoTrang path="/etudiant/examen" />. */
const LOI_TRANG = () => [
  ["/etudiant/lo-trinh", "phap", tr("Từng màn một, từng chủ đề một. Léon đi cùng bạn tới DELF!", "Étape par étape, thème par thème. Léon t'accompagne jusqu'au DELF !", "Step by step, topic by topic. Léon walks with you to the DELF!")],
  ["/etudiant/thach-dau", "gian", tr("Vào trận thôi! Léon cược bạn thắng đấy, allez !", "En piste ! Léon parie sur toi, allez !", "Game on! Léon is betting on you, allez!")],
  ["/etudiant/entrainement", "lam-viec", tr("Chọn một bài vừa sức, làm đều mỗi ngày là lên trình nhanh nhất.", "Choisis un exercice à ta mesure : un peu chaque jour, c'est le plus efficace.", "Pick an exercise at your level: a little every day works best.")],
  ["/etudiant/examen", "co-len", tr("Thi thử như thi thật: hít thở sâu, đọc kỹ đề. Allez, courage !", "Comme le jour J : respire, lis bien la consigne. Allez, courage !", "Just like exam day: breathe, read the instructions. Allez, courage!")],
  ["/etudiant/resultats", "suy-nghi", tr("Xem lại chỗ mất điểm là cách lên điểm nhanh nhất.", "Revoir où tu perds des points, c'est le moyen le plus rapide de progresser.", "Reviewing where you lost points is the fastest way to improve.")],
  ["/etudiant/bo-the", "hoc", tr("Lật thẻ mỗi ngày một chút, từ vựng sẽ tự ở lại.", "Un peu de cartes chaque jour, et le vocabulaire reste.", "A few cards a day and the vocabulary sticks.")],
  ["/etudiant/calendrier", "ok", tr("Lên lịch học đều đặn, Léon nhắc bạn đúng hẹn.", "Planifie tes séances, Léon te le rappellera.", "Plan your sessions, Léon will remind you.")],
  ["/etudiant/devoirs", "duoc-do", tr("Bài giáo viên giao ở đây. Làm sớm cho nhẹ đầu nhé!", "Les devoirs de ton professeur sont ici. Fais-les tôt !", "Your teacher's assignments are here. Do them early!")],
  ["/etudiant/compte", "nhay-mat", tr("Điền đủ hồ sơ để Léon gợi ý bài sát với bạn hơn.", "Complète ton profil pour que Léon te conseille mieux.", "Complete your profile so Léon can suggest better.")],
  ["/etudiant/thong-bao", "ngac-nhien", tr("Có tin mới nè! Léon đánh hơi thấy rồi.", "Du nouveau ! Léon l'a flairé.", "Something new! Léon sniffed it out.")],
  ["/etudiant", "chao", tr("Bonjour ! Léon ở đây nếu bạn cần.", "Bonjour ! Léon est là si tu as besoin.", "Bonjour! Léon is here if you need him.")],
  ["/professeur/lop", "yeu-qua", tr("Gửi mã lớp hoặc link mời là học sinh vào lớp ngay.", "Envoyez le code ou le lien : vos élèves rejoignent la classe aussitôt.", "Send the class code or link and students join right away.")],
  ["/professeur/bai-giao", "lam-viec", tr("Học sinh nộp xong là bài và điểm hiện ở đây.", "Dès qu'un élève rend son travail, il apparaît ici.", "As soon as a student submits, it shows up here.")],
  ["/professeur/dai-su", "hum", tr("Mã của bạn giúp học sinh được giảm giá.", "Votre code offre une réduction à vos élèves.", "Your code gives your students a discount.")],
  ["/admin/dashboard", "chao", tr("Bonjour ! Hôm nay lớp mình học thế nào, Léon xem cùng nhé.", "Bonjour ! Voyons ensemble comment avance la classe.", "Bonjour! Let's see how the class is doing.")],
  ["/admin/exercices", "lam-viec", tr("Soạn bài xong nhớ giao cho học sinh nhé!", "Une fois l'exercice prêt, pensez à l'assigner !", "Once it's ready, remember to assign it!")],
  ["/admin/eleves", "yeu-qua", tr("Học sinh của bạn đây. Léon thương cả lớp!", "Voici vos élèves. Léon les adore tous !", "Here are your students. Léon loves them all!")],
  ["/admin/statistiques", "suy-nghi", tr("Số liệu cho thấy học sinh vấp ở đâu.", "Les chiffres montrent où les élèves bloquent.", "The numbers show where students struggle.")],
  ["/admin/thong-bao", "ngac-nhien", tr("Một thông báo ngắn, rõ ràng là học sinh đọc ngay.", "Un message court et clair, les élèves le lisent tout de suite.", "A short, clear message gets read right away.")],
  ["/admin/examens", "co-len", tr("Đề thi thử chuẩn format là món quà lớn cho học sinh.", "Un examen blanc au bon format, c'est un beau cadeau.", "A properly formatted mock exam is a great gift.")],
  ["/admin/neo", "hum", tr("Neo đáp án giúp học sinh thấy vì sao mình sai.", "Les ancres montrent aux élèves pourquoi ils se trompent.", "Anchors show students why they got it wrong.")],
  ["/admin/bo-the", "hoc", tr("Mỗi bộ thẻ gọn một chủ đề là dễ nhớ nhất.", "Un paquet par thème, c'est le plus facile à retenir.", "One deck per topic is easiest to remember.")],
  ["/admin/duyet-nhap", "ok", tr("Duyệt xong là học sinh thấy bài ngay.", "Une fois validé, l'exercice est visible.", "Once approved, students see it right away.")],
  ["/admin", "chao", tr("Bonjour ! Léon hỗ trợ bạn quản lý lớp.", "Bonjour ! Léon vous aide à gérer la classe.", "Bonjour! Léon helps you run the class.")],
];
export function LeonTheoTrang({ path, className = "" }) {
  if (path === "/etudiant/dashboard" || path === "/etudiant/boutique-xp") return null;   // hai trang này có Léon riêng
  const hit = LOI_TRANG().find(([p]) => path === p || path.startsWith(p + "/") || path.startsWith(p));
  if (!hit) return null;
  return <LeonNoi cam={hit[1]} size={56} className={className}>{hit[2]}</LeonNoi>;
}
