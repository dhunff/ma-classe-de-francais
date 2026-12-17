import React, { useEffect, useRef, useState } from "react";

/* Tài liệu riêng của một câu (`q.doc`, HTML do máy dựng soạn). 17/12, chủ dự án: tranh minh hoạ nằm lệch
   trái và quá nhỏ trong khung nhạt.
   Khi tài liệu CHỈ là một ảnh: khung căn ảnh giữa cả hai chiều, cách trên dưới ~16 px.
   · Hình biểu tượng (Icons8, ảnh vuông ≤ 200 px): PHẦN HÌNH NHÌN THẤY được phóng tới 110 px (điện thoại) /
     130 px (máy tính). Ảnh Icons8 có lề trong suốt 4 % đến 25 % và không đều, lại nằm trên CDN nên không cắt
     tệp được: đo hộp chứa phần hình bằng canvas (CDN cho CORS) rồi phóng và dời để chính phần hình nằm giữa.
     Đo không được thì vẫn hiện cả ảnh trong ô vuông, chỉ không cắt lề.
   · Ảnh khác (ảnh chụp, bản đồ, sơ đồ): co theo bề rộng khung, cao tối đa 20rem, giữ tỉ lệ.
   Dùng chung cho màn Luyện tập và tờ đề thi thử. */
const MOT_ANH = /^\s*(?:<p>\s*)?<img\b[^>]*>\s*(?:<\/p>\s*)?$/i;
const thuocTinh = (html, ten) => (html.match(new RegExp(`${ten}="([^"]*)"`, "i")) || [])[1];
const giaiMa = (s) => (s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"');

const HOP = new Map(); // src → Promise<{ w, h, l, t, r, b } | null>
function doHop(src) {
  if (!HOP.has(src)) {
    HOP.set(src, new Promise((xong) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => {
        try {
          const c = document.createElement("canvas");
          c.width = im.naturalWidth; c.height = im.naturalHeight;
          const x = c.getContext("2d");
          x.drawImage(im, 0, 0);
          const d = x.getImageData(0, 0, c.width, c.height).data;
          let l = c.width, t = c.height, r = -1, b = -1;
          for (let y = 0; y < c.height; y++) for (let X = 0; X < c.width; X++) {
            if (d[(y * c.width + X) * 4 + 3] > 10) { if (X < l) l = X; if (X > r) r = X; if (y < t) t = y; if (y > b) b = y; }
          }
          xong(r < 0 ? null : { w: c.width, h: c.height, l, t, r: r + 1, b: b + 1 });
        } catch { xong(null); }
      };
      im.onerror = () => xong(null);
      im.src = src;
    }));
  }
  return HOP.get(src);
}

export const laAnhBieuTuong = (html) => {
  if (/icons8\.com\/\?id=|img\.icons8\.com/i.test(html)) return true;
  const w = Number(thuocTinh(html, "width")), h = Number(thuocTinh(html, "height"));
  return w > 0 && w <= 200 && (!h || Math.abs(w - h) <= w * 0.2);
};

function BieuTuong({ src, alt }) {
  const oRef = useRef(null);
  const [hop, setHop] = useState(null);
  const [co, setCo] = useState(0);
  useEffect(() => { let con = true; doHop(src).then((h) => con && setHop(h)); return () => { con = false; }; }, [src]);
  useEffect(() => {
    const o = oRef.current;
    if (!o) return undefined;
    const do_ = () => setCo(o.clientWidth);
    do_();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(do_);
    ro.observe(o);
    return () => ro.disconnect();
  }, []);
  let kieu = { width: "100%", height: "100%", objectFit: "contain" };
  if (hop && co) {
    const vw = hop.r - hop.l, vh = hop.b - hop.t;
    const k = co / Math.max(vw, vh);
    kieu = {
      position: "absolute", maxWidth: "none", width: hop.w * k, height: hop.h * k,
      left: -hop.l * k + (co - vw * k) / 2, top: -hop.t * k + (co - vh * k) / 2,
    };
  }
  return (
    <span ref={oRef} className="relative block h-[110px] w-[110px] overflow-hidden sm:h-[130px] sm:w-[130px]">
      <img src={src} alt={alt || ""} draggable={false} style={kieu} />
    </span>
  );
}

export default function TaiLieuCau({ html, className = "" }) {
  if (!html) return null;
  if (MOT_ANH.test(html)) {
    const src = giaiMa(thuocTinh(html, "src")), alt = giaiMa(thuocTinh(html, "alt"));
    return (
      <div data-anh-cau className={className + " flex w-full items-center justify-center !py-4"}>
        {laAnhBieuTuong(html)
          ? <BieuTuong src={src} alt={alt} />
          : <img src={src} alt={alt || ""} className="block h-auto max-h-80 w-auto max-w-full object-contain" />}
      </div>
    );
  }
  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
