/* Hồ sơ vẽ chân dung (23/12, đợt 4 của docs/prompt-sua-tro-choi.md).
 *
 * Mỗi nhân vật của Thám tử, Phiên toà, Một năm ở Paris có MỘT khuôn mặt cố định, tra theo TÊN,
 * nên gặp ở màn hồ sơ, lúc thẩm vấn hay lúc buộc tội đều là đúng người đó. Hình dựng ở
 * screens/student/chanDung.jsx; ở đây chỉ có dữ liệu để check:trochoi đọc được.
 * Chi tiết đã có trong truyện (áo khoác vàng, mũ đen, khăn xám…) thì vẽ đúng như truyện.
 *
 * Một dòng: da (1 sáng … 4 sẫm), tóc, màu tóc, áo, màu áo, rồi phụ kiện.
 * Phụ kiện có màu viết « loại:màu », ví dụ « phot:#1f2937 ». Thêm nhân vật mới thì thêm một dòng. */
const DEN = "#1f1a17", NAU = "#4a2c17", HAT_DE = "#7a4522", VANG = "#d9a441", BAC = "#cfd3d8", XAM = "#7c828a", HUNG = "#b4491d";
const n = (da, toc, mauToc, ao, mauAo, ...phu) => ({ da, toc, mauToc, ao, mauAo, phu });

export const CHAN_DUNG = {
  /* ── Thám tử ── */
  "Hugo": n(1, "roi", HAT_DE, "khoac", "#ea580c", "luoi:#1d4ed8"),
  "Chloé": n(1, "bob", HUNG, "soc", "#1e40af", "tanNhang"),
  "Léa": n(2, "dai", DEN, "len", "#0d9488", "bongTai:#fbbf24"),
  "Antoine Morel": n(1, "re", XAM, "vest", "#374151", "kinh"),
  "Paul": n(3, "ngan", DEN, "phuc", "#1e3a8a", "kepi:#1e3a8a"),
  "Marcel": n(2, "hoi", XAM, "tap", "#b91c1c", "ria"),
  "Bernard": n(1, "hoi", BAC, "phuc", "#334155", "kepi:#334155", "ria"),
  "Margaux": n(1, "bui", VANG, "vay", "#7c3aed", "kinh"),
  "Karim Benali": n(3, "ngan", DEN, "somi", "#0f766e", "rau"),
  "Théo": n(1, "xoan", HAT_DE, "khoac", "#facc15", "tanNhang"),
  "Nadia": n(3, "dai", NAU, "tap", "#16a34a", "khan:#f472b6"),
  "Mr Smith": n(1, "re", HUNG, "khoac", "#dc2626", "ria", "kinh"),
  "Julie": n(2, "xoan", DEN, "vay", "#be123c", "bongTai:#f8fafc"),
  "Julie Ricard": "Julie",
  "Marc": n(2, "re", DEN, "vest", "#1e293b", "rau"),
  "Sophie": n(1, "duoi", VANG, "tron", "#111827", "taiNghe"),
  "Un chroniqueur de presse": n(1, "re", NAU, "vest", "#57534e", "kinh", "but"),
  "Un gardien de musée": n(3, "hoi", DEN, "phuc", "#1e40af", "kepi:#1e40af"),
  "Un chef cuisinier": n(2, "ngan", NAU, "blouse", "#f8fafc", "bep", "ria"),
  "Un touriste étranger": n(2, "roi", VANG, "soc", "#0369a1", "mayAnh", "luoi:#f8fafc"),
  "Paul Garnier": n(1, "vuot", DEN, "vest", "#475569", "ria", "nep"),
  "L'homme au manteau beige": n(1, "re", XAM, "khoac", "#d6b98c", "phot:#1f1a17"),
  "L'homme au chapeau gris": n(1, "vuot", DEN, "khoac", "#1d4ed8", "phot:#8b9199", "ria"),
  "La femme à l'écharpe grise": n(1, "bob", NAU, "khoac", "#9f1239", "khan:#9ca3af"),
  "Le kiosquier": n(2, "hoi", BAC, "tap", "#1f2937", "beret:#7f1d1d", "rau"),
  "Lucas": n(2, "roi", NAU, "tap", "#475569"),
  "Mme Blanc": n(1, "bui", BAC, "blouse", "#f8fafc", "bep"),
  "Paulette": n(1, "xoan", BAC, "vay", "#a21caf", "kinh", "nep"),
  "Tom": n(1, "roi", VANG, "len", "#2563eb", "kinh"),
  "Mme Keller": n(1, "bui", XAM, "len", "#7f1d1d", "kinh"),
  "M. Roche": n(2, "ngan", XAM, "phuc", "#3f3f46", "ria", "nep"),
  "Olivier": n(2, "vuot", NAU, "vest", "#7f1d1d", "noCo:#fbbf24"),
  "Sandra": n(3, "bui", DEN, "tap", "#0e7490"),
  "M. Aubert": n(1, "hoi", XAM, "vest", "#1e3a8a", "kinh", "ria"),
  "Agnès Ferrand": n(1, "bob", DEN, "vest", "#4c1d95", "kinh", "bongTai:#f8fafc"),
  "Clément": n(1, "xoan", HUNG, "somi", "#65a30d", "kinh"),
  "M. Perrin": n(1, "hoi", BAC, "vest", "#78350f", "rau", "noCo:#b91c1c"),
  "Hélène Lacombe": n(1, "bui", BAC, "vay", "#111827", "bongTai:#facc15"),
  "Me Dufour": n(3, "vuot", XAM, "toaAo", "#18181b", "kinh"),
  "Le technicien": n(2, "roi", DEN, "tron", "#374151", "taiNghe", "rau"),
  "Le vigile": n(4, "troc", DEN, "vest", "#0f172a", "rau"),
  "La serveuse": n(2, "duoi", NAU, "tap", "#be185d"),
  "Bruno": n(1, "ngan", VANG, "phuc", "#1e3a8a", "kepi:#0f172a", "ria"),
  "Mme Duval": n(1, "bob", BAC, "vay", "#0f766e", "nep"),

  /* ── Phiên toà: màu áo là `mau` của nhân chứng trong hồ sơ vụ ── */
  "Claire Lefort": n(1, "bui", HAT_DE, "tap", "#be185d"),
  "Louis Renard": n(1, "hoi", XAM, "somi", "#0369a1", "ria"),
  "Anne Dubois": n(1, "dai", VANG, "len", "#9333ea", "kinh"),
  "Michel Petit": n(2, "ngan", XAM, "phuc", "#0f766e", "luoi:#0f766e"),
  "Sylvie Martin": n(2, "bob", HAT_DE, "somi", "#c2410c", "kinh"),
  "Nina Fabre": n(3, "duoi", DEN, "tron", "#db2777", "bongTai:#fbbf24"),
  "Hélène Roche": n(1, "bui", DEN, "vay", "#6d28d9", "bongTai:#f8fafc"),
  "Rémi Blanc": n(1, "xoan", XAM, "khoac", "#0e7490", "kinh", "rau"),
  "Diego Garcia": n(3, "vuot", DEN, "somi", "#b91c1c", "ria"),
  "Lucie Faure": n(4, "bui", DEN, "somi", "#a16207", "kinh"),
  "Alain Durand": n(1, "re", BAC, "vest", "#1d4ed8", "nep"),
  "Marie Perrin": n(1, "bui", HUNG, "len", "#be123c", "tanNhang"),
  "Me Lambert": n(1, "vuot", BAC, "vest", "#334155", "kinh", "nep"),
  "Henri Aubry": n(1, "roi", HAT_DE, "khoac", "#854d0e", "rau"),
  "Colette Vidal": n(1, "xoan", BAC, "vay", "#7e22ce", "beret:#4c1d95"),
  "Jacques Serre": n(2, "hoi", BAC, "vest", "#115e59", "kinh", "rau"),
  "Marcel Tessier": n(2, "hoi", XAM, "tap", "#57534e", "luoi:#44403c", "ria"),
  "Odile Vasseur": n(1, "bui", BAC, "len", "#9d174d", "kinh", "nep"),

  /* ── Một năm ở Paris ── */
  "Mme Renard": n(1, "bui", HUNG, "tap", "#b45309", "bongTai:#fbbf24"),
  "Camille": n(1, "dai", HAT_DE, "soc", "#db2777", "beret:#be123c"),
  "Yuki": n(1, "bob", DEN, "len", "#4f46e5"),
  "Mme Laurent": n(2, "dai", XAM, "vest", "#6d28d9", "kinh"),
  "M. Dubois": n(2, "hoi", BAC, "phuc", "#047857", "ria", "nep"),
  "@nu": n(2, "duoi", DEN, "khoac", "#db2777"),      // người chơi, chọn ở đầu năm
  "@nam": n(2, "roi", DEN, "khoac", "#0284c7"),
  "Le brocanteur": n(1, "xoan", BAC, "khoac", "#78350f", "beret:#374151", "rau"),
  "Une étudiante": n(4, "xoan", DEN, "tron", "#f59e0b"),
  "Le gardien du musée": n(1, "ngan", XAM, "phuc", "#7f1d1d", "kepi:#7f1d1d"),
  "L'employée": n(2, "duoi", DEN, "somi", "#2563eb"),
  "L'agent de police": n(2, "ngan", NAU, "phuc", "#172554", "kepi:#172554"),
  "L'agent": n(3, "re", DEN, "phuc", "#0f766e", "kinh"),
  "Le gestionnaire": n(1, "hoi", NAU, "somi", "#64748b", "kinh"),
  "Une artiste": n(1, "bob", "#7c3aed", "soc", "#111827", "beret:#111827"),
  "La guichetière": n(1, "bob", HAT_DE, "phuc", "#0369a1", "taiNghe"),
  "Une dame": n(1, "xoan", XAM, "khoac", "#a16207", "khan:#be123c"),
  "Le gardien": n(3, "ngan", XAM, "phuc", "#3f6212", "ria"),
  "La boulangère": n(1, "bui", VANG, "tap", "#f472b6", "bep"),
  "Le serveur": n(2, "vuot", DEN, "vest", "#111827", "noCo:#111827"),
  "La pharmacienne": n(3, "bob", DEN, "blouse", "#f8fafc", "kinh"),
  "Un touriste": n(1, "roi", HUNG, "soc", "#15803d", "mayAnh"),
  "L'agent RATP": n(4, "ngan", DEN, "phuc", "#0f766e", "luoi:#0f766e"),
  "Le caissier": n(2, "roi", HAT_DE, "tap", "#dc2626"),
  "Minh Anh, une amie": n(2, "dai", DEN, "tron", "#e11d48"),
  "Le propriétaire": n(1, "re", XAM, "len", "#92400e", "ria"),
  "Le voisin": n(4, "troc", DEN, "len", "#ca8a04", "kinh"),
  "La conseillère": n(3, "dai", DEN, "vest", "#1d4ed8"),
  "La secrétaire médicale": n(1, "duoi", HAT_DE, "blouse", "#f8fafc", "kinh"),
  "Le docteur Martin": n(3, "re", XAM, "blouse", "#f8fafc", "kinh", "rau"),
  "La mère de Camille": n(1, "bob", XAM, "vay", "#be185d", "bongTai:#fbbf24"),
  "Thomas, le cousin": n(1, "roi", HAT_DE, "soc", "#dc2626", "rau"),
  "La responsable RH": n(4, "bob", DEN, "vest", "#9f1239", "bongTai:#fbbf24"),
  "Le directeur": n(1, "vuot", XAM, "vest", "#0f172a", "kinh"),
  "La professeure": n(4, "bui", DEN, "len", "#0d9488", "bongTai:#fbbf24"),
  "Hugo, un étudiant": n(2, "xoan", NAU, "khoac", "#4d7c0f"),
  "L'agent de préfecture": n(1, "ngan", NAU, "somi", "#1e40af", "kinh"),
  "Mme Durand, service des étrangers": n(1, "bui", NAU, "vest", "#166534", "kinh"),
  "Le directeur du master": n(2, "hoi", XAM, "vest", "#4338ca", "rau"),

  /* ── Không phải người ── */
  "Max": { vat: "cho" },
  "Le parc Monceau": { vat: "vuon" },
  "Chez Marcel": { vat: "quan" },
  "L'école Jules-Ferry": { vat: "truong" },
  "Panneau RATP": { vat: "bien" },
};

/* Tên chưa có hồ sơ: suy ra một khuôn mặt từ chính tên đó, nên lần nào gặp cũng y hệt. */
const TOC_NU = ["bob", "bui", "dai", "duoi"], TOC_NAM = ["ngan", "re", "roi", "hoi"];
const MAU_TOC = [DEN, NAU, HAT_DE, VANG, XAM], MAU_AO = ["#0369a1", "#9333ea", "#0f766e", "#b45309", "#be123c"];
export function hoSoMat(ten = "") {
  const x = CHAN_DUNG[ten];
  if (typeof x === "string") return CHAN_DUNG[x];
  if (x) return x;
  let h = 0;
  for (const c of ten) h = (h * 31 + c.codePointAt(0)) >>> 0;
  const nu = /^(La |Une |Mme|Mlle)/.test(ten);
  return n(1 + (h % 4), (nu ? TOC_NU : TOC_NAM)[(h >>> 3) % 4], MAU_TOC[(h >>> 5) % 5], ["somi", "len", "tron"][(h >>> 8) % 3], MAU_AO[(h >>> 11) % 5]);
}
