import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BadgeCheck, SearchX, Loader2 } from "lucide-react";
import { supabase } from "../../storageShim.js";

/* Trang tra cứu chứng nhận Giáo trình (17/12/2026): mã QR trên tờ chứng nhận trỏ tới /chung-nhan/<mã>.
 * Công khai, không cần đăng nhập; đọc qua rpc tra_cuu_chung_nhan (migration 291), chỉ trả tên, cấp, giờ học, ngày.
 * 19/12 (chủ dự án): luôn bằng tiếng Anh như tờ chứng nhận, không theo ngôn ngữ giao diện. */
const gioAnh = (phut) => `${Math.floor(phut / 60)} h ${phut % 60} min`;
export default function TraCuuChungNhan() {
  const { ma } = useParams();
  const [tt, setTt] = useState({ dang: true });
  useEffect(() => {
    let con = true;
    supabase.rpc("tra_cuu_chung_nhan", { p_ma: ma || "" }).then(({ data, error }) => {
      if (con) setTt(error ? { loi: true } : { cn: data || null });
    });
    return () => { con = false; };
  }, [ma]);
  const cn = tt.cn;
  return (
    <div lang="en" className="flex min-h-screen items-center justify-center bg-bg p-4 font-sans">
      <div className="w-full max-w-md rounded-3xl bg-surface p-6 shadow-xl">
        <Link to="/" className="mb-5 inline-flex items-center gap-2 font-extrabold text-ink no-underline">
          <img src="/logo-fracile.webp" alt="" width={30} height={30} className="rounded-lg" />FRACILE
        </Link>
        {tt.dang ? (
          <p className="m-0 flex items-center gap-2 text-soft"><Loader2 size={18} className="animate-spin" />Checking…</p>
        ) : cn ? (
          <>
            <p className="m-0 flex items-center gap-2 text-lg font-extrabold text-ok"><BadgeCheck size={22} />Valid certificate</p>
            <p className="m-0 mt-4 text-3xl [font-family:Georgia,serif] font-bold italic text-ink">{cn.ten}</p>
            <p className="m-0 mt-1 text-soft">has successfully completed the full {cn.cap} French course at Fracile.</p>
            <dl className="m-0 mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-soft">Certificate no.</dt><dd className="m-0 font-bold text-ink">{cn.ma}</dd>
              <dt className="text-soft">Study time</dt><dd className="m-0 font-bold text-ink">{gioAnh(cn.phut)}</dd>
              <dt className="text-soft">Issued on</dt><dd className="m-0 font-bold text-ink">{new Date(cn.cap_luc).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</dd>
            </dl>
            <p className="m-0 mt-5 text-xs text-soft">Study time is the exercise time measured on Fracile. This is a course completion certificate, not an official DELF diploma.</p>
          </>
        ) : (
          <>
            <p className="m-0 flex items-center gap-2 text-lg font-extrabold text-danger"><SearchX size={22} />{tt.loi ? "Lookup failed" : "Certificate not found"}</p>
            <p className="m-0 mt-2 text-soft">{tt.loi
              ? "Check your connection and reload the page."
              : `No certificate matches the number “${ma}”.`}</p>
          </>
        )}
      </div>
    </div>
  );
}
