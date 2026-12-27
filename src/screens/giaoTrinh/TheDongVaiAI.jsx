import React, { useEffect, useState } from "react";
import { Drama, Bot, User, Play } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { useCapGT } from "./capGT.js";
import { supabase } from "../../storageShim.js";
import DoiDapGiamKhao from "../practice/DoiDapGiamKhao.jsx";

/* Đóng vai 1-1 với AI trong Giáo trình A1 (20/12, file prompt Phần 2, Mẫu 1). Sách in là hoạt động hai
 * người; trên web học sinh giữ thẻ vai A, AI giữ thẻ vai B (bài « gtdv-… » ở kho assignment, thẻ B nằm
 * trong reading_text, xem scripts/nhap/gt_a1_dong_vai.mjs). Hạn mức riêng 8 phiên / 24 giờ ở giam-khao.
 * Khung đối đáp chỉ dựng khi bấm « Bắt đầu », để mở trang không tải gì thừa.
 *
 * Khối: { loai: "dongVaiAI", id, ten, dt?: "TP"|"JR", vai (HTML: việc của bạn), ai (AI đóng ai), them? (HTML, ví dụ bảng khuôn mặt) } */

export function TheDongVaiAI({ k }) {
  const cap = useCapGT();
  const [mo, setMo] = useState(false);
  const [dangNhap, setDangNhap] = useState(true);
  useEffect(() => {
    let con = true;
    supabase.auth?.getSession?.().then(({ data }) => { if (con) setDangNhap(!!data?.session); }).catch(() => {});
    return () => { con = false; };
  }, []);
  return (
    <section className="overflow-hidden rounded-2xl border border-solid border-line bg-surface">
      <div className="flex flex-wrap items-center gap-2 border-0 border-b border-solid border-line bg-primary-soft px-4 py-3">
        <Drama size={18} className="text-primary" />
        <h4 className="m-0 flex-1 text-[15px] font-extrabold text-ink">{k.ten}</h4>
        {k.dt && <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-bold text-primary">{k.dt === "JR" ? "Junior" : "Tout public"}</span>}
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-2">
        <div className="rounded-xl bg-bg p-3">
          <p className="m-0 mb-1 flex items-center gap-1.5 text-xs font-extrabold text-soft"><User size={13} />{tr("Vai của bạn", "Votre rôle", "Your role")}</p>
          <div className="text-sm leading-relaxed text-ink [&_p]:m-0" dangerouslySetInnerHTML={{ __html: k.vai }} />
        </div>
        <div className="rounded-xl bg-bg p-3">
          <p className="m-0 mb-1 flex items-center gap-1.5 text-xs font-extrabold text-soft"><Bot size={13} />{tr("AI đóng vai", "L'IA joue", "The AI plays")}</p>
          <div className="text-sm leading-relaxed text-ink [&_p]:m-0" dangerouslySetInnerHTML={{ __html: k.ai }} />
        </div>
        {k.them && <div className="text-sm leading-relaxed text-ink sm:col-span-2 [&_p]:m-0" dangerouslySetInnerHTML={{ __html: k.them }} />}
      </div>
      <div className="px-4 pb-4">
        {!mo ? (
          <button type="button" onClick={() => setMo(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border-0 bg-primary px-4 py-2.5 font-sans text-sm font-extrabold text-on-primary hover:opacity-90">
            <Play size={15} /> {tr("Bắt đầu đóng vai với AI", "Commencer le jeu de rôle avec l'IA", "Start the role-play with the AI")}
          </button>
        ) : (
          <DoiDapGiamKhao ex={{ id: k.id, level: cap, title: k.ten, meta: { giamKhao: "nhap_vai" } }} dangNhap={dangNhap} />
        )}
      </div>
    </section>
  );
}
