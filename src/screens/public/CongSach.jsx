import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { ArrowRight, BookOpen, SearchX } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { docMaSach, duongGiaoTrinh, duongSach, duongSachCu, moTuSach, nhoMaSach, quenMaSach } from "../../shared/sachGiaoTrinh.js";

/* /s/<mã>: nơi mọi mã QR của sách in trỏ tới (luật ở shared/sachGiaoTrinh.js). Đã đăng nhập thì vào thẳng bài;
 * khách thấy mình vừa quét phần nào rồi mới đăng nhập, xong thì quay lại đúng bài. */
const NUT = "flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-base font-extrabold no-underline";

export default function CongSach({ session }) {
  const tho = useParams().ma;
  const d = useMemo(() => docMaSach(tho), [tho]);
  const [xong, setXong] = useState(false);
  useLayoutEffect(() => {
    if (!d || !session) return;
    moTuSach(d); quenMaSach(); setXong(true);
  }, [d, !session]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (d && !session) nhoMaSach(d.ma); }, [d, !session]); // eslint-disable-line react-hooks/exhaustive-deps
  if (d && session) return xong ? <Navigate to={duongGiaoTrinh(d.cap)} replace /> : null;

  const ve = d ? `redirect=${duongSach(d.ma)}` : "";
  return (
    <div className="flex min-h-screen items-center justify-center bg-bg p-4 font-sans">
      <main className="w-full max-w-md rounded-3xl border border-solid border-line bg-surface p-6 shadow-xl">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 font-extrabold text-ink no-underline">
          <img src="/logo-fracile.webp" alt="" width={30} height={30} className="rounded-lg" />FRACILE
        </Link>
        {d ? (<>
          <p className="m-0 flex items-center gap-2 text-sm font-bold text-primary"><BookOpen size={17} aria-hidden />{tr(`Giáo trình DELF ${d.cap}`, `Parcours DELF ${d.cap}`, `DELF ${d.cap} course`)}</p>
          <h1 className="m-0 mt-2 text-2xl font-extrabold leading-snug text-ink">
            {d.muc === "kt" ? tr(`Kiểm tra giữa chặng ${d.so}`, `Bilan d'étape ${d.so}`, `Stage ${d.so} test`)
              : d.muc === "p0" ? tr(d.ten.tenVi, d.ten.ten, d.ten.ten)
              : tr(`Chủ đề ${d.so}: ${d.ten.tenVi}`, `Thème ${d.so} : ${d.ten.ten}`, `Topic ${d.so}: ${d.ten.ten}`)}
          </h1>
          <p className="m-0 mt-3 text-base leading-relaxed text-soft">{tr("Đăng nhập để nghe bài, luyện nói và lưu kết quả. Xong là bạn vào đúng phần vừa quét trong sách.", "Connectez-vous pour écouter, parler et enregistrer vos résultats. Vous arriverez directement à la partie scannée.", "Sign in to listen, practise speaking and save your results. You'll land right on the part you scanned.")}</p>
          <div className="mt-6 grid gap-3">
            <Link to={`/login?${ve}`} className={`${NUT} bg-primary text-on-primary`}>{tr("Đăng nhập", "Se connecter", "Sign in")}<ArrowRight size={18} aria-hidden /></Link>
            <Link to={`/login?dang-ky=1&${ve}`} className={`${NUT} border border-solid border-line bg-surface text-ink`}>{tr("Tạo tài khoản", "Créer un compte", "Create an account")}</Link>
          </div>
        </>) : (<>
          <h1 className="m-0 flex items-center gap-2 text-xl font-extrabold text-ink"><SearchX size={22} className="shrink-0 text-warn" aria-hidden />{tr("Không tìm thấy phần này", "Partie introuvable", "Part not found")}</h1>
          <p className="m-0 mt-3 text-base leading-relaxed text-soft">{tr("Địa chỉ bị thiếu hoặc gõ nhầm. Bạn quét lại mã trong sách, hoặc mở Giáo trình rồi chọn chủ đề đang học.", "L'adresse est incomplète ou erronée. Scannez à nouveau le code, ou ouvrez le parcours et choisissez votre thème.", "The address is incomplete or mistyped. Scan the code again, or open the course and pick your topic.")}</p>
          <Link to={session ? "/etudiant/entrainement" : "/decouvrir/entrainement"} className={`${NUT} mt-6 bg-primary text-on-primary`}>{tr("Mở Giáo trình", "Ouvrir le parcours", "Open the course")}<ArrowRight size={18} aria-hidden /></Link>
        </>)}
      </main>
    </div>
  );
}

/* Địa chỉ in trong các bản sách dựng thử trước khi có /s/. */
export const DuongSachCu = () => <Navigate to={duongSachCu(useLocation().search)} replace />;
