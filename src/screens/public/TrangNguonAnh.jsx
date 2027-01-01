import React from "react";
import { Images } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { KhungPhapLy, Muc } from "./TrangPhapLy.jsx";
import { ANH_LUYEN_THEM_A1 } from "../../content/giaoTrinh/a1/luyenThem/index.js";

/* Nguồn ảnh thật của Giáo trình A1 (01/01/2027): chủ dự án bảo bỏ khỏi trang bài, nhưng phần lớn ảnh theo giấy phép
 * CC BY, CC BY-SA, đòi ghi tác giả, giấy phép, link gốc và việc đã sửa ảnh. ĐỪNG xoá trang này khi còn dùng ảnh đó.
 * Danh sách đọc thẳng từ dữ liệu ảnh nên thêm ảnh là tự có dòng mới. */
const nhomTheoChuDe = () => {
  const nhom = {};
  for (const [ma, ds] of Object.entries(ANH_LUYEN_THEM_A1)) {
    const so = /^a1-cd(\d)/.exec(ma)?.[1] ?? "0";
    (nhom[so] ||= new Map());
    for (const a of ds) nhom[so].set(a.src, a);
  }
  return Object.entries(nhom).sort(([a], [b]) => a - b).map(([so, m]) => [so, [...m.values()]]);
};

export default function TrangNguonAnh({ lang, langs, onLang }) {
  return (
    <KhungPhapLy lang={lang} langs={langs} onLang={onLang} Icon={Images} capNhat="01/01/2027" tieuDe={tr("Nguồn ảnh", "Crédits photo", "Photo credits")}>
      {nhomTheoChuDe().map(([so, ds]) => (
        <Muc key={so} ten={so === "0" ? tr("Giáo trình A1", "Parcours A1", "A1 course") : tr(`Giáo trình A1, chủ đề ${so}`, `Parcours A1, thème ${so}`, `A1 course, topic ${so}`)}>
          <ul className="m-0 grid list-none gap-1.5 p-0 text-sm leading-relaxed">
            {ds.map((a) => (
              <li key={a.src} className="min-w-0 [overflow-wrap:anywhere]">
                <span lang="fr" className="font-bold text-ink">{a.tu}</span> : {a.tacGia}, {a.giayPhep},{" "}
                <a href={a.link} target="_blank" rel="noopener noreferrer" className="font-bold text-primary">{tr("ảnh gốc", "image d'origine", "original image")}</a>
                {" "}({a.daCat ? tr("đã cắt và thu nhỏ", "recadrée et réduite", "cropped and resized") : tr("đã thu nhỏ", "réduite", "resized")})
              </li>
            ))}
          </ul>
        </Muc>
      ))}
    </KhungPhapLy>
  );
}
