import React, { useState } from "react";
import { Languages } from "lucide-react";
import { MucGT, ThanDoan, gomMuc } from "./khungGT.jsx";
import { THE_NEN, OMau, MAU_O } from "../../shared/TheNoiDung.jsx";
import { tr } from "../../shared/i18n.jsx";
import { Khoi, KhoiBang, NutNghe } from "../../shared/KhoiNoiDung.jsx";
import { GhiNhoNhanh, coGhiNhoNhanh } from "../../shared/hocBang.jsx";
import { TongQuanChuDe, laTongQuan, TheVanHoa, laVanHoa } from "./TongQuanChuDe.jsx";
import { TheTinhHuong } from "./TheTinhHuong.jsx";
import { BangNguPhap, BangTra, KhungQuyTac } from "./BangNguPhap.jsx";
import { NHOM_TU_MIN, phanTichBang } from "../../shared/baiNho/phanTichBang.js";
import { laBangChuCai } from "../../shared/baiNho/chuCai.js";
import { ghepAnh } from "../../shared/baiNho/ghepAnh.js";
import { LuoiAnhTu, tenKhoiAnh } from "./LuyenThemGT.jsx";
import { toBang } from "../../shared/toNguPhap.js";
import { TheQuanSat } from "./TheQuanSat.jsx";
import { TheDongVaiAI } from "./TheDongVaiAI.jsx";
import { BangTuDanhGia, ThanhMuc, useTuDanhGia } from "./HopTuDanhGia.jsx";

/* Khối đọc của Giáo trình (08/12/2026, docs/thiet-ke-giao-trinh-A1.md mục 4.3). Chín loại khối của
 * « Học ngữ pháp » đi thẳng qua Khoi (shared/KhoiNoiDung.jsx); file này thêm năm loại riêng:
 *   hoiThoai  { tieuDe?, luot: [{ ai, fr, vi }] }       bản dịch ẩn sau nút
 *   audio     { tieuDe?, url, chepLoi: [câu] }           bản chép lời CHỈ hiện khi đã làm bài tập đi kèm
 *   hinh      { src, alt, chuThich? }
 *   mauCau    { tieuDe?, hang: [[chức năng, lịch sự, thân mật]] }
 *   tuDanhGia { muc: [{ ma, fr, vi }] }                  phiếu « Je peux… », không thành điểm */

/* Hội thoại dạng bong bóng (18/12, chủ dự án): người nói đầu tiên bên trái, người thứ hai bên phải. Nút « Xem bản
   dịch » chỉ hiện khi bài có bản dịch (trước đây nút luôn hiện mà bấm không ra gì). */
function HoiThoai({ k }) {
  const [dich, setDich] = useState(false);
  const coDich = k.luot.some((l) => l.vi);
  const nguoi = [...new Set(k.luot.map((l) => l.ai))];
  const coGK = nguoi.some((n) => /^exam/i.test(n));
  return (
    <MucGT vai="hoiThoai" tieuDe={k.tieuDe || tr("Hội thoại", "Dialogue", "Conversation")} phai={coDich && (
          <button type="button" onClick={() => setDich((v) => !v)} aria-pressed={dich}
            className={"ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid px-3 py-1 font-sans text-xs font-bold transition-colors " + (dich ? "border-primary bg-primary text-on-primary" : "border-line bg-surface text-ink hover:border-primary")}>
            <Languages size={13} /> {dich ? tr("Ẩn bản dịch", "Masquer la traduction", "Hide translation") : tr("Xem bản dịch", "Voir la traduction", "Show translation")}
          </button>
        )}>
      <ul className="m-0 grid list-none gap-2.5 p-0">
        {k.luot.map((l, i) => {
          // Có giám khảo thì giám khảo luôn bên trái, thí sinh bên phải; không thì người nói thứ hai bên phải.
          const phai = coGK ? !/^exam/i.test(l.ai) : nguoi.indexOf(l.ai) === 1;
          const doiNguoi = i === 0 || k.luot[i - 1].ai !== l.ai;
          return (
            <li key={i} className={"flex flex-col " + (phai ? "items-end" : "items-start")}>
              {doiNguoi && <span className={"mb-1 px-1 text-xs font-extrabold " + (phai ? "text-primary" : "text-soft")}>{l.ai}</span>}
              <span className={"max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed " + (phai ? "rounded-tr-md bg-primary-soft" : "rounded-tl-md bg-surface2")}>
                <span lang="fr" className="text-ink">{l.fr}</span><NutNghe cau={l.fr} />
                {dich && l.vi && <span className="mt-1 block border-0 border-t border-solid border-line pt-1 text-xs text-soft">{l.vi}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </MucGT>
  );
}

function AudioGT({ k, daLam }) {
  const chepLoi = Array.isArray(k.chepLoi) ? k.chepLoi : k.chepLoi ? [k.chepLoi] : [];
  return (
    <MucGT vai="nghe" tieuDe={k.tieuDe || tr("Nghe", "Écoutez", "Listen")}>
      {k.url ? <audio controls preload="none" src={k.url} className="w-full" /> : <p className="m-0 text-sm text-soft">{tr("Audio đang được thu.", "Audio en préparation.", "Audio being recorded.")}</p>}
      {/* Bản chép lời là đáp án trá hình của bài nghe: chỉ hiện sau khi làm xong bài tập của bài học. */}
      {chepLoi.length > 0 && (daLam ? (
        <details>
          <summary className="cursor-pointer text-sm font-bold text-primary">{tr("Bản chép lời", "Transcription", "Transcript")}</summary>
          <ul className="m-0 mt-2 grid list-none gap-1 p-0">{chepLoi.map((c, i) => <li key={i} lang="fr" className="text-sm text-ink">{c}</li>)}</ul>
        </details>
      ) : (
        <p className="m-0 text-xs text-soft">{tr("Bản chép lời mở sau khi bạn làm bài tập của bài này.", "La transcription s'affiche après les exercices.", "The transcript opens after you do this lesson's exercises.")}</p>
      ))}
    </MucGT>
  );
}

function Hinh({ k }) {
  return (
    <figure className={`${THE_NEN} m-0 flex w-full flex-col items-center !rounded-3xl p-3`}>
      <img src={k.src} alt={k.alt || ""} loading="lazy" className="mx-auto block h-auto max-h-[66vh] w-auto max-w-full rounded-2xl object-contain" />
      {k.chuThich && <figcaption className="mt-1 text-center text-xs text-soft">{k.chuThich}</figcaption>}
    </figure>
  );
}

/* « Lỗi người Việt hay mắc »: câu sai gạch đỏ trên, câu đúng xanh dưới kèm nút nghe, rồi lời giải thích. */
function LoiHayMac({ k }) {
  return (
    <MucGT vai="loi" tieuDe={tr("Lỗi người Việt hay mắc", "Erreurs fréquentes", "Common mistakes")}>
      <ul className="m-0 grid list-none gap-2.5 p-0" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 17rem), 1fr))" }}>
        {k.ds.map(([sai, dung, vi], i) => (
          <li key={i} className="rounded-2xl bg-surface2 px-3.5 py-3">
            <p lang="fr" className="m-0 text-sm text-danger line-through">{sai}</p>
            <p className="m-0 mt-1 text-[15px] font-bold text-ok"><span lang="fr">{dung}</span><NutNghe cau={dung} /></p>
            {vi && <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{vi}</p>}
          </li>
        ))}
      </ul>
    </MucGT>
  );
}

/* Bài của Khối B có phiếu tự đánh giá ngay trong bài; của chủ đề thì mở bằng hộp riêng (HopTuDanhGia.jsx). */
function TuDanhGia({ k, giaTri, onLuu }) {
  const t = useTuDanhGia(giaTri, onLuu);
  return (
    <MucGT vai="danhGia" tieuDe={k.tieuDe || tr("Bạn làm được tới đâu?", "Où en êtes-vous ?", "How well can you do this?")}>
      <div className="mb-3.5"><ThanhMuc muc={k.muc} chon={t.chon} /></div>
      <p className="m-0 mb-2.5 text-sm font-extrabold text-ink">{tr("Tôi có thể…", "Je peux…", "I can…")}</p>
      <BangTuDanhGia muc={k.muc} {...t} />
    </MucGT>
  );
}

/* Phiếu tổng kết (10/12, chủ dự án: bảng « Cần nhớ | Nội dung » nhồi ý bằng « • » đọc không ra gì).
   Khối `tomTat` { muc: [{ ten, y: [[tiếng Pháp, giải thích?]], chia: [[động từ, dạng chia]], ghi }] }: mỗi mục
   một thẻ, ví dụ tiếng Pháp có nút nghe, giải thích chữ nhạt; động từ chia thành bảng nhỏ. Không chia nhóm,
   không bài nhỏ: đây là trang ôn lại. Bản PDF (PhieuTongKet.jsx) đọc cùng dữ liệu. */
const nghePhap = (c) => (/[[\]]/.test(c) ? null : c);   // phiên âm [ɑ̃] đọc lên vô nghĩa
function TomTat({ k }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(k.muc || []).map((m, i) => (
        <section key={i} className={`${THE_NEN} !rounded-3xl p-4 sm:p-5 ${m.chia ? "sm:col-span-2" : ""}`}>
          <h3 className="m-0 mb-3.5 flex items-center gap-3 text-base font-extrabold text-ink">
            <OMau mau={MAU_O.xanh} className="h-10 w-10"><span className="-mt-0.5 block text-base">{i + 1}</span></OMau>{m.ten}
          </h3>
          {m.chia && (
            <div className="grid gap-1.5">
              {m.chia.map(([dt, dang], j) => (
                <div key={j} className="grid gap-0.5 rounded-xl bg-surface2 px-3 py-2 sm:grid-cols-[9rem_1fr] sm:gap-3">
                  <span className="text-sm font-extrabold text-primary">{dt}</span>
                  <span lang="fr" className="text-sm text-ink">{dang}<NutNghe cau={dang} /></span>
                </div>
              ))}
            </div>
          )}
          {m.y && (
            <ul className="m-0 grid list-none gap-2 p-0">
              {m.y.map(([fr, vi], j) => (
                <li key={j} className="leading-snug">
                  <span lang="fr" className="text-sm font-bold text-ink">{fr}</span>{nghePhap(fr) && <NutNghe cau={fr} />}
                  {vi && <span className="block text-xs text-soft">{vi}</span>}
                </li>
              ))}
            </ul>
          )}
          {m.ghi && <p className="m-0 mt-2.5 rounded-xl bg-warn-soft px-3 py-2 text-xs leading-relaxed text-ink">{m.ghi}</p>}
        </section>
      ))}
    </div>
  );
}

/* Khối « luuY » soạn thành một chuỗi dài (18/12, bài luyện đề): « Candidat : … • Examinateur : … » là lời thoại
   thì dựng thành bong bóng như HoiThoai; « 1. … 2. … 3. … » thì tách thành danh sách đánh số; còn lại giữ như cũ
   (nơi gọi dựng như cũ). Không khớp khuôn nào thì trả null để Khoi dựng như trước. */
export function luuYGT(k) {
  if (!k.tieuDe || k.ds?.length !== 1) return null;
  const x = k.ds[0];
  const luot = x.split(/\s+•\s+/).map((d) => /^\s*([A-ZÀ-Ý][\wÀ-ÿ'-]{2,20})\s*:\s*([\s\S]+)$/.exec(d));
  if (luot.length >= 3 && luot.every(Boolean)) return <HoiThoai k={{ tieuDe: k.tieuDe, luot: luot.map((m) => ({ ai: m[1], fr: m[2].trim() })) }} />;
  const so = /^\s*1\.\s/.test(x) && /\s2\.\s/.test(x) ? x.replace(/^\s*1\.\s*/, "").split(/\s+\d{1,2}\.\s+/) : null;
  if (!so) return null;
  return (
    <MucGT vai="meo" tieuDe={k.tieuDe}>
      {(
        <ol className="m-0 grid list-none gap-2 p-0">
          {so.map((y, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-ink">
              <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-surface text-[11px] font-extrabold text-primary">{i + 1}</span>
              <span className="min-w-0 [&_strong]:font-extrabold" dangerouslySetInnerHTML={{ __html: y }} />
            </li>
          ))}
        </ol>
      )}
    </MucGT>
  );
}

/* Cả phần nội dung của một bài (23/12): khối gom thành phần, mỗi phần một thẻ. `dungRieng(k)` cho nơi gọi dựng khác một
   loại khối (mẹo của Léon); trả null thì dựng theo KhoiGT. */
/* Bảng ngoài bài từ vựng (01/01/2027): bảng tra và bảng lời giảng chỉ để đọc → BangTra; bảng ngắn có tiếng Pháp →
   BangNguPhap (hiện trọn, bấm để nghe); bảng dài vẫn chia nhóm để học dần như cũ. */
function kieuBang(k, nguPhap, tuVung) {
  if (nguPhap) return "nguPhap";
  if (k.traCuu) return "tra";
  if (tuVung || (k.cot || []).length < 2) return null;
  const pt = phanTichBang(k);
  return !pt.tuGoc.length ? "tra" : k.hang.length < NHOM_TU_MIN ? "ngan" : null;
}
/* `anh` (01/01/2027, chủ dự án): ảnh thật của bài từ vựng, gộp vào khối bảng từ. Từ nào có trong bảng thì ảnh nằm trên thẻ
   từ đó; ảnh còn lại ở cuối khối (bảng không ghép được ảnh nào thì ảnh đứng đầu khối). */
export function NoiDungGT({ khoi, dungRieng, anh, ...p }) {
  const ghep = React.useMemo(() => (anh?.length ? ghepAnh(khoi.filter((k) => k.loai === "bang" && !k.traCuu), anh) : null), [khoi, anh]);
  const hangDau = ghep ? [...ghep.theoBang.keys()][0] : null;
  // Bài ngữ pháp (01/01/2027): bảng quy tắc dựng bằng BangNguPhap, chữ cần nhớ của bảng tô luôn ở phần « Ví dụ ».
  const nguPhap = /-np-/.test(p.ma || "");
  const khoa = React.useMemo(() => (nguPhap ? khoi.filter((k) => k.loai === "bang").flatMap((k) => toBang(k).khoa) : null), [khoi, nguPhap]);
  const mot = (k, j) => {
    // Bảng chữ cái (02/01/2027): Phần 0 dùng cùng thẻ chữ có loa và phiên âm như Chủ đề 1, không để bảng tra câm.
    if (k.loai === "bang" && laBangChuCai(k)) return <KhoiGT key={j} k={k} {...p} tuVung />;
    const kieu = k.loai === "bang" ? kieuBang(k, nguPhap, p.tuVung) : null;
    if (kieu === "tra") return <BangTra key={j} k={k} />;
    return kieu ? <BangNguPhap key={j} k={k} toMau={nguPhap} /> : <KhoiGT key={j} k={ghep?.theoBang.get(k.hang)?.k ?? k} khoa={khoa} anh={ghep?.theoBang.get(k.hang)?.anh} {...p} />;
  };
  const cacMuc = gomMuc(khoi, p.tuVung).map((m, i) => {
    if (m.rieng) return <React.Fragment key={i}>{dungRieng?.(m.rieng) ?? <KhoiGT k={m.rieng} {...p} />}</React.Fragment>;
    const khung = !p.tuVung && m.vai === "quyTac" && m.con.some((k) => k.loai === "bang");
    if (hangDau && m.con.some((k) => k.hang === hangDau)) {
      const coGhep = ghep.du.length < anh.length, du = ghep.du.length > 0 && <LuoiAnhTu ds={ghep.du} tieuDe={coGhep} />;
      return <MucGT key={i} vai={m.vai} {...(m.vai === "tuVung" ? tenKhoiAnh() : { tieuDe: m.tieuDe })}>{!coGhep && du}{m.con.map(mot)}{coGhep && du}</MucGT>;
    }
    return <MucGT key={i} vai={m.vai} tieuDe={m.tieuDe}>{khung ? <KhungQuyTac>{m.con.map(mot)}</KhungQuyTac> : m.con.map(mot)}</MucGT>;
  });
  return <>{ghep && !hangDau && <MucGT vai="tuVung" {...tenKhoiAnh()}><LuoiAnhTu ds={anh} /></MucGT>}{cacMuc}</>;
}

export function KhoiGT({ k, khoa, ma, tuVung = false, daLam = false, tuDanhGia, onLuuTuDanhGia, anh }) {
  if (laTongQuan(k)) return <TongQuanChuDe k={k} ma={ma} />;
  if (laVanHoa(k)) return <TheVanHoa k={k} />;
  if (k.loai === "hoiThoai") return <HoiThoai k={k} />;
  if (k.loai === "luuY") { const r = luuYGT(k); if (r) return r; }
  if (k.loai === "audio") return <AudioGT k={k} daLam={daLam} />;
  if (k.loai === "hinh") return <Hinh k={k} />;
  if (k.loai === "tinhHuong") return <TheTinhHuong k={k} />;
  if (k.loai === "quanSat") return <TheQuanSat k={k} />;
  if (k.loai === "dongVaiAI") return <TheDongVaiAI k={k} />;
  if (k.loai === "mauCau") return <KhoiBang k={{ tieuDe: k.tieuDe, cot: [tr("Chức năng", "Fonction", "Function"), tr("Lịch sự (vous)", "Formel (vous)", "Formal (vous)"), tr("Thân mật (tu)", "Familier (tu)", "Informal (tu)")], hang: k.hang }} tuongTac />;
  if (k.loai === "bang") return <KhoiBang k={k} tuongTac={!k.traCuu} tuVung={tuVung && !k.traCuu} anh={anh} />;   // traCuu: bảng tra lỗi của bài kiểm tra chặng, không chia nhóm, không bài nhỏ
  if (k.loai === "tomTat") return <TomTat k={k} />;
  // Đoạn chỉ là một danh sách quy tắc (12/12): khung « Ghi nhớ nhanh » thay cho gạch đầu dòng thô.
  if (k.loai === "doan" && !k.coDau && coGhiNhoNhanh(k.html)) return <GhiNhoNhanh html={k.html} />;
  if (k.loai === "doan") return <ThanDoan html={k.html} khoa={khoa} />;
  if (k.loai === "loi") return <LoiHayMac k={k} />;
  if (k.loai === "tuDanhGia") return <TuDanhGia k={k} giaTri={tuDanhGia} onLuu={onLuuTuDanhGia} />;
  return <Khoi k={k} />;
}
