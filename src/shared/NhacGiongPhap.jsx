import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { VolumeX, X } from "lucide-react";
import { tr } from "./i18n.jsx";
import { nghePhanAnh, khiDoiGiong, coGiongPhap } from "./giongMay.js";

/* Lời nhắc khi bấm loa mà máy không có giọng tiếng Pháp (xem giongMay.js). Gắn một lần ở gốc ứng dụng. */
const loaiMay = () => {
  const u = navigator.userAgent;
  if (/Android/i.test(u)) return "android";
  if (/iPhone|iPad|iPod/i.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return "ios";
  return /Macintosh/.test(u) ? "mac" : /Windows/i.test(u) ? "win" : "khac";
};
const cachCai = () => ({
  win: tr("Cách nhanh nhất: mở FRACILE bằng Microsoft Edge hoặc Google Chrome, hai trình duyệt này thường có sẵn giọng Pháp. Hoặc vào Cài đặt của Windows, Thời gian và ngôn ngữ, thêm tiếng Pháp (Pháp) kèm phần giọng nói, rồi mở lại trình duyệt.",
    "Le plus simple : ouvrez FRACILE avec Microsoft Edge ou Google Chrome, qui proposent en général une voix française. Sinon : Paramètres de Windows, Heure et langue, ajoutez le français (France) avec la synthèse vocale, puis relancez le navigateur.",
    "Quickest fix: open FRACILE in Microsoft Edge or Google Chrome, which usually include a French voice. Or go to Windows Settings, Time & language, add French (France) with text-to-speech, then restart the browser."),
  android: tr("Vào Cài đặt của điện thoại, tìm « chuyển văn bản thành giọng nói », chọn công cụ của Google rồi tải giọng tiếng Pháp. Sau đó mở lại FRACILE bằng Chrome.",
    "Dans les Paramètres du téléphone, cherchez « synthèse vocale », choisissez le moteur de Google et téléchargez la voix française. Rouvrez ensuite FRACILE dans Chrome.",
    "In your phone's Settings, search for \"text-to-speech\", pick Google's engine and download the French voice. Then reopen FRACILE in Chrome."),
  ios: tr("Vào Cài đặt, Trợ năng, mục đọc nội dung, Giọng nói, rồi tải một giọng tiếng Pháp. Sau đó mở lại FRACILE bằng Safari.",
    "Dans Réglages, Accessibilité, rubrique de lecture du contenu, Voix, téléchargez une voix française. Rouvrez ensuite FRACILE dans Safari.",
    "In Settings, Accessibility, the spoken content section, Voices, download a French voice. Then reopen FRACILE in Safari."),
  mac: tr("Vào Cài đặt hệ thống, Trợ năng, mục đọc nội dung, rồi thêm một giọng tiếng Pháp. Hoặc mở FRACILE bằng Google Chrome.",
    "Dans Réglages Système, Accessibilité, rubrique de lecture du contenu, ajoutez une voix française. Ou ouvrez FRACILE dans Google Chrome.",
    "In System Settings, Accessibility, the spoken content section, add a French voice. Or open FRACILE in Google Chrome."),
  khac: tr("Hãy mở FRACILE bằng Google Chrome hoặc Microsoft Edge trên máy tính, hai trình duyệt này thường có sẵn giọng Pháp.",
    "Ouvrez FRACILE avec Google Chrome ou Microsoft Edge sur ordinateur : ils proposent en général une voix française.",
    "Open FRACILE in Google Chrome or Microsoft Edge on a computer: they usually include a French voice."),
}[loaiMay()]);

export default function NhacGiongPhap() {
  const [mo, setMo] = useState(false);
  useEffect(() => nghePhanAnh(() => setMo(true)), []);
  useEffect(() => (mo ? khiDoiGiong(() => { if (coGiongPhap()) setMo(false); }) : undefined), [mo]);
  if (!mo) return null;
  return createPortal(
    <div role="status" className="fixed inset-x-3 bottom-4 z-[10000] mx-auto flex max-w-lg items-start gap-3 rounded-2xl border border-solid border-line bg-surface p-4 font-sans text-ink shadow-xl">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-warn-soft text-warn"><VolumeX size={19} aria-hidden /></span>
      <div className="min-w-0 flex-1">
        <p className="m-0 text-sm font-extrabold">{tr("Máy này chưa có giọng đọc tiếng Pháp", "Aucune voix française sur cet appareil", "No French voice on this device")}</p>
        <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{tr("FRACILE không đọc bằng giọng tiếng khác để bạn khỏi học sai phát âm.", "FRACILE ne lit pas avec une voix étrangère, pour ne pas vous apprendre une mauvaise prononciation.", "FRACILE won't read with another language's voice, so you don't learn the wrong pronunciation.")} {cachCai()}</p>
      </div>
      <button type="button" onClick={() => setMo(false)} aria-label={tr("Đóng", "Fermer", "Close")} className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-surface2 text-soft hover:text-ink"><X size={17} /></button>
    </div>, document.body);
}
