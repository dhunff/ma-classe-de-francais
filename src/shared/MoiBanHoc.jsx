import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Send } from "lucide-react";
import { tr } from "./i18n.jsx";
import { Avatar } from "./avatars.jsx";
import { docMoiBan } from "./xp.js";
import { MOI_BAN } from "./moiBan.js";
import { loiMoiKem } from "./theChiaSe.js";
import { Cho, Hong, Hop, MaQR, NUT, NUT_PHU, NutChep } from "../screens/giaoVien/chung.jsx";

/* Hộp « Mời bạn học » (27/12): link và mã QR riêng, tin nhắn mẫu, tiến độ thưởng. Số đọc từ get_my_referral_summary (336);
 * mức thưởng và trần lấy ở MOI_BAN. Nói rõ quà chỉ về sau bài đầu tiên của bạn mới. `thu`: dữ liệu giả cho trang xem thử. */
const TRAN = MOI_BAN.ngayVip * MOI_BAN.tranBan;
const chiaSeDuoc = () => { try { return !!navigator.canShare?.({ text: "x" }); } catch { return false; } };

function NoiDung({ d }) {
  const chu = loiMoiKem({ link: d.referral_url }, tr), coGui = useMemo(chiaSeDuoc, []);
  const ngay = Math.min(TRAN, Number(d.vip_days_earned) || 0), het = Number(d.vip_friends_left) <= 0;
  const gui = async () => { try { await navigator.share({ text: chu }); } catch { /* người dùng đóng bảng chia sẻ */ } };
  return (
    <div className="grid gap-5">
      <p className="m-0 text-sm leading-relaxed text-ink">
        {het
          ? tr(`Bạn đã nhận đủ ngày VIP từ mời bạn. Từ giờ, mỗi bạn mới học xong bài đầu tiên cho bạn +${MOI_BAN.xpSauTran} XP, còn bạn ấy vẫn nhận +${MOI_BAN.ngayVip} ngày VIP.`,
            `Vous avez reçu tous vos jours VIP de parrainage. Désormais, chaque ami qui termine son premier exercice vous rapporte +${MOI_BAN.xpSauTran} XP, et il reçoit toujours +${MOI_BAN.ngayVip} jours VIP.`,
            `You've earned all your referral VIP days. From now on, each friend who finishes a first exercise gives you +${MOI_BAN.xpSauTran} XP, and they still get +${MOI_BAN.ngayVip} VIP days.`)
          : tr(`Bạn mới đăng ký bằng link này và làm xong bài đầu tiên thì cả hai cùng nhận +${MOI_BAN.ngayVip} ngày VIP và +${MOI_BAN.xp} XP.`,
            `Quand un ami s'inscrit avec ce lien et termine son premier exercice, vous recevez tous les deux +${MOI_BAN.ngayVip} jours VIP et +${MOI_BAN.xp} XP.`,
            `When a friend signs up with this link and finishes a first exercise, you both get +${MOI_BAN.ngayVip} VIP days and +${MOI_BAN.xp} XP.`)}
      </p>
      <div className="flex flex-col items-center gap-4 rounded-2xl bg-primary-soft p-4 sm:flex-row">
        <MaQR url={d.referral_url} className="h-36 w-36" nhan={tr("Mã QR mời bạn học", "QR code de parrainage", "Referral QR code")} />
        <div className="grid w-full min-w-0 flex-1 justify-items-center gap-3 sm:justify-items-start">
          <p className="m-0 max-w-full text-center text-base font-extrabold text-ink [overflow-wrap:anywhere] sm:text-left">{d.referral_url.replace(/^https:\/\/www\./, "")}</p>
          <NutChep chu={d.referral_url}>{tr("Sao chép link", "Copier le lien", "Copy link")}</NutChep>
        </div>
      </div>
      <div>
        <p className="m-0 text-sm font-extrabold text-ink">{tr("Tin nhắn gửi Zalo, Messenger", "Message pour Zalo ou Messenger", "Message for Zalo or Messenger")}</p>
        <p className="m-0 mt-2 rounded-2xl bg-surface2 p-3 text-sm leading-relaxed text-ink [overflow-wrap:anywhere]">{chu}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <NutChep chu={chu} className={coGui ? NUT_PHU : NUT}>{tr("Sao chép tin nhắn", "Copier le message", "Copy message")}</NutChep>
          {coGui && <button type="button" onClick={gui} className={NUT}><Send size={15} aria-hidden /> {tr("Gửi cho bạn", "Envoyer", "Send")}</button>}
        </div>
      </div>
      <div>
        <p className="m-0 text-sm font-bold tabular-nums text-ink">{tr(`${ngay} / ${TRAN} ngày VIP đã nhận từ mời bạn`, `${ngay} / ${TRAN} jours VIP reçus grâce au parrainage`, `${ngay} / ${TRAN} VIP days earned from referrals`)}</p>
        <div role="progressbar" aria-valuemin={0} aria-valuemax={TRAN} aria-valuenow={ngay} aria-label={tr("Ngày VIP từ mời bạn", "Jours VIP de parrainage", "Referral VIP days")} className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface2">
          <div className="h-full rounded-full bg-primary" style={{ width: `${(ngay / TRAN) * 100}%` }} />
        </div>
      </div>
      {d.friends?.length > 0 && (
        <ul className="m-0 grid max-h-48 list-none gap-1 overflow-y-auto p-0" aria-label={tr("Bạn đã mời", "Amis invités", "Invited friends")}>
          {d.friends.map((b) => (
            <li key={b.id} className="flex items-center gap-3 rounded-xl py-1.5">
              <span className="flex h-8 w-8 shrink-0 overflow-hidden rounded-full"><Avatar khoa={b.avatar || ""} ten={b.name ?? b.username ?? "?"} size={32} dungYen /></span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{b.name ?? `@${b.username}`}</span>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${b.status === "rewarded" ? "bg-ok-soft text-ok" : "bg-surface2 text-soft"}`}>
                {b.status === "rewarded" ? tr("Đã có quà", "Récompensé", "Rewarded") : tr("Chờ bài đầu tiên", "1er exercice attendu", "First exercise pending")}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function MoiBanHoc({ onDong, thu }) {
  const [d, setD] = useState(thu ?? null);
  const nap = () => { setD(null); docMoiBan().then(setD); };
  useEffect(() => { if (!thu) nap(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Hop tieuDe={tr("Mời bạn học", "Inviter un ami", "Invite a friend")} onDong={onDong}>
      {d === null ? <Cho /> : d.ok === false ? <Hong d={d} onLai={nap} />
        : d.referral_url ? <NoiDung d={d} />
          : <p className="m-0 text-sm text-ink">{tr("Bạn cần có @username thì mới có link mời. ", "Il vous faut un @username pour avoir un lien. ", "You need a @username to get a link. ")}<Link to="/etudiant/compte" onClick={onDong} className="font-bold text-primary">{tr("Đặt @username", "Choisir mon @username", "Choose a @username")}</Link></p>}
    </Hop>
  );
}
