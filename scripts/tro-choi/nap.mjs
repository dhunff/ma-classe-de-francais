// Nạp luật trò chơi vào Node bằng esbuild, thay database và kho ngữ pháp bằng bản mẫu cố định,
// để sửa nội dung bài học không làm đề ghim đổi theo.
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";
const goc = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export const MAU = `
const DT = ["maison","ville","fenêtre","table","chaise","voiture","porte","gare","plage","montagne","rue","banque"];
const DD = ["livre","jardin","café","train","soleil","musée","stylo","bureau","marché","pont","village","billet"];
const cap = (k) => ["A1","A2","B1","B2"][k % 4];
const tu = [...DT.map((x) => ["la " + x, x]), ...DD.map((x) => ["le " + x, x])].map(([f, x], k) => ({ matTruoc: f, matSau: "nghĩa " + x, loai: "n", cap: cap(k) }))
  .concat(["manger","dormir","partir","courir","lire","écrire","boire","venir"].map((x, k) => ({ matTruoc: x, matSau: "việc " + x, loai: "v", cap: cap(k) })));
export const LT = { chuDe: [0, 1, 2].map((c) => ({ id: "cd" + c, man: ["A1","A2","B1","B2"].map((cp) => ({ cap: cp, tu: tu.filter((t, k) => t.cap === cp && k % 3 === c) })) })) };
export const CAU_LUYEN = Array.from({ length: 40 }, (_, k) => ({ id: "c" + String(k).padStart(2, "0"), loai: k % 2 ? "phat_am" : "chinh_ta", cap: cap(k), cau: "Phrase numéro " + k + " du train", nghia: "Câu " + k, audio_url: "a" + k + ".mp3" }));
const noi = ["dans la rue","avec mon frère","à la gare","pour Marie","sans son chien","chez le médecin","sous le pont","devant la mairie"];
const NG = noi.flatMap((n, k) => [
  { loai: "sap", goiY: "Gợi ý " + k, dap: ["Paul marche " + n + " ce soir"], giai: "vì sao " + k },
  { loai: "sua", de: "Elle est allé " + n, dap: ["Elle est allée " + n], giai: "hợp giống " + k },
  { loai: "sua", de: "Ils " + ["mange","parle","chante","danse","marche","joue","entre","reste"][k] + " " + n, dap: ["Ils " + ["mangent","parlent","chantent","dansent","marchent","jouent","entrent","restent"][k] + " " + n], giai: "số nhiều " + k },
  { loai: "vf", de: "Nhận định " + k, dung: k % 2 === 0, giai: "giải " + k },
]);
export const TAT_CA = ["A0","A2","B1","B2"].map((c, k) => ({ cap: c, ten: "Bài " + k, cau: NG }));
`;
const GIA = {
  "storageShim": `import { CAU_LUYEN } from "mau:mau"; const q = () => { let ds = [...CAU_LUYEN]; const o = { select: () => o, eq: () => o, not: () => o, order: () => o, in: (cot, v) => { ds = ds.filter((x) => v.includes(x[cot])); return o; }, limit: async () => ({ data: ds, error: null }) }; return o; }; export const supabase = { from: q };`,
  "loTrinhStore": `import { LT } from "mau:mau"; export const docLoTrinh = async () => LT;`,
  "nguPhap": `import { TAT_CA as T } from "mau:mau"; export const TAT_CA = T; export const napSuaNguPhap = async () => {}; export const chiaPhan = (b) => [{ cau: b.cau }];`,
};
export async function napLuat(vao) {
  const r = await build({
    stdin: { contents: vao, resolveDir: goc, loader: "js" }, bundle: true, write: false, format: "esm", platform: "node", logLevel: "error",
    plugins: [{ name: "mau", setup(b) {
      b.onResolve({ filter: /^mau:mau$/ }, () => ({ path: "mau", namespace: "gia" }));
      b.onResolve({ filter: /storageShim\.js$/ }, () => ({ path: "storageShim", namespace: "gia" }));
      b.onResolve({ filter: /loTrinhStore\.js$/ }, () => ({ path: "loTrinhStore", namespace: "gia" }));
      b.onResolve({ filter: /content\/nguPhap\/index\.js$/ }, () => ({ path: "nguPhap", namespace: "gia" }));
      b.onLoad({ filter: /.*/, namespace: "gia" }, (a) => ({ contents: a.path === "mau" ? MAU : GIA[a.path], loader: "js" }));
    } }],
  });
  return import("data:text/javascript;base64," + Buffer.from(r.outputFiles[0].text).toString("base64"));
}
