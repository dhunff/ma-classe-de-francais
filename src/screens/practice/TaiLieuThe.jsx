import React from "react";
import { Mail, MessageSquare, Megaphone, Globe, Newspaper, FileText, User } from "lucide-react";

/* Bài đọc nhiều tài liệu (17/12, chủ dự án): mỗi « Document N » / « Texte N » một thẻ riêng ở cột trái ManDoc.
 * Văn bản giáo viên soạn có dạng <p><strong>Document 1.</strong> <em>Vous recevez…</em></p><p>…</p>, nên
 * tách theo đoạn mở đầu bằng nhãn đó. Dưới hai nhãn thì trả null và ManDoc dựng như cũ.
 * Chữ trong thẻ giữ nguyên (cả nhãn), nên tô màu, ghi chú, tra nghĩa (tìm theo chữ trong vanRef) vẫn khớp. */

const NHAN = /^\s*(Document|Texte|Doc\.?)\s*(\d+)\s*[.:]?\s*/i;

export function chiaTaiLieu(html) {
  if (typeof DOMParser === "undefined" || !html) return null;
  const goc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html").body.firstChild;
  const ds = [];
  let truoc = "";
  for (const n of Array.from(goc.childNodes)) {
    const chu = n.textContent || "";
    const dau = n.nodeType === 1 && n.firstElementChild && /^(STRONG|B)$/.test(n.firstElementChild.tagName) ? n.firstElementChild.textContent : "";
    const m = dau && dau.match(NHAN) && chu.match(NHAN);
    if (m) {
      const nhan = n.firstElementChild.textContent.trim().replace(/[.:]\s*$/, "");
      const ban = n.cloneNode(true);
      ban.removeChild(ban.firstElementChild);
      ds.push({ so: m[2], nhan, moTa: ban.innerHTML.trim(), than: "" });
    } else if (ds.length) {
      ds[ds.length - 1].than += n.nodeType === 1 ? n.outerHTML : (n.textContent.trim() ? `<p>${n.textContent}</p>` : "");
    } else {
      truoc += n.nodeType === 1 ? n.outerHTML : n.textContent;
    }
  }
  return ds.length >= 2 ? { truoc: truoc.trim(), ds } : null;
}

function bieuTuong(moTa) {
  const s = moTa.replace(/<[^>]+>/g, "").toLowerCase();
  if (/courriel|e-mail|mail|lettre/.test(s)) return Mail;
  if (/message|sms|texto/.test(s)) return MessageSquare;
  if (/affiche|annonce|panneau|prospectus|brochure/.test(s)) return Megaphone;
  if (/profil|site|forum|blog|internet|réseau/.test(s)) return /profil/.test(s) ? User : Globe;
  if (/article|journal|magazine|presse/.test(s)) return Newspaper;
  return FileText;
}

export function TaiLieuThe({ chia, co, dangSo = null }) {
  return (
    <div className="grid gap-4">
      {chia.truoc && <div className="mcf-van-ban text-ink" style={{ lineHeight: 1.75, fontSize: co }} dangerouslySetInnerHTML={{ __html: chia.truoc }} />}
      {chia.ds.map((d, i) => {
        const Icon = bieuTuong(d.moTa);
        const dang = dangSo != null && String(dangSo) === d.so;
        return (
          <article key={i} data-tai-lieu={d.so}
            className={"relative min-w-0 overflow-hidden rounded-2xl border border-solid bg-surface shadow-sm transition-colors " + (dang ? "border-primary" : "border-line")}>
            {dang && <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-primary" />}
            <header className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-0 border-b border-solid border-line px-5 py-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-sm font-extrabold text-primary">
                <Icon size={14} aria-hidden />{d.nhan}
              </span>
              {d.moTa && <span className="min-w-0 text-sm italic text-soft" dangerouslySetInnerHTML={{ __html: d.moTa }} />}
            </header>
            <div className="mcf-van-ban px-5 py-4 text-ink" style={{ lineHeight: 1.7, fontSize: co }} dangerouslySetInnerHTML={{ __html: d.than }} />
          </article>
        );
      })}
    </div>
  );
}
