/* Khuôn chung cho phần Viết, Nói và hình tả tranh của bộ đề TCF. */
const bai3 = ([hoi, a, b]) => `Tâche 3 (120 mots minimum, 180 mots maximum)\n${hoi}\n\nDocument 1 : ${a}\n\nDocument 2 : ${b}\n\nVous écrivez un article pour le site d'un journal. Dans une première partie (40 à 60 mots), présentez les deux points de vue. Dans une seconde partie (80 à 120 mots), donnez votre opinion en l'illustrant d'exemples.`;
export const viet = (t1, t2, t3) => [`Tâche 1 (60 mots minimum, 120 mots maximum)\n${t1}`, `Tâche 2 (120 mots minimum, 150 mots maximum)\n${t2}`, bai3(t3)].map((prompt) => ({ type: "open", prompt }));
export const noi = (hai, ba) => [hai.map((x, i) => ({ ma: String(i + 1), html: `<p>${x}</p>` })), ba.map((x, i) => ({ ma: "ABCD"[i], html: `<p>${x}</p>` }))];
const P = (x) => { const [a, b] = x.split("/"); return `https://ouch-prod-var-cdn.icons8.com/${a}/illustrations/previews/${b}.webp`; };
export const ANH = Object.fromEntries(Object.entries({
  hocToan: "zg/3b9DYAQkJBR3XOep", bacSi: "kv/TZ4gSg4n2nCSeuYD", ghita: "px/hQBZ3iDDBqnyeSAx", chupAnh: "hv/B6ZRwUxHeiUgZ6tM", nhay: "pt/Bvx1DysL7Kz9kORZ",
  kyNghi: "sx/g8mz2fsivu6ZIw6p", sanBay: "ma/GGw2IEp_bdZGNZdX", tiemThu: "ug/oA9e8rcy5tfhOpxF", scooter: "xl/mMouF0MgHJ82gcPC", chaoLop: "yh/a-dSWQpzcUB8IbnM",
  bangDen: "zu/F4Xhv0SfYY1gduF3", muaSam: "ug/lQ_9lfJJpZUU71_G", cua: "un/P-cdDe-eqpUNEayq", trongCay: "tn/EcrjOggo3zotzZCw", tangXe: "fp/xWT_EVzrTfwP8KvR",
  xeBa: "zc/38sqPn68oID61-yu", khoaNha: "fc/L93esD5y3DhGwz02", daPxe: "cg/TbDuNhpacWWmpkgw" }).map(([k, v]) => [k, P(v)]));
/* Số câu mỗi mức: [mức, Canada, Pháp]. Đề Pháp lấy các câu đầu của từng mức trong đề Canada. */
export const MUC = [["A1", 4, 3], ["A2", 6, 5], ["B1", 9, 7], ["B2", 10, 7], ["C1", 6, 5], ["C2", 4, 2]];
export const rutTP = (ds) => { let k = 0; return MUC.flatMap(([, n, t]) => { const r = ds.slice(k, k + t); k += n; return r; }); };
