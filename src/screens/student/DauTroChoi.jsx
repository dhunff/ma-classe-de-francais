import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Swords, User, Search, Check, Loader2, Trophy } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { Avatar } from "../../shared/avatars.jsx";
import { Leon } from "../../shared/leon.jsx";
import { docDangTheoDoi } from "../../shared/xp.js";
import { ketCucDau } from "../../shared/troChoiDau.js";
import { MAU_BO, MUC_BO } from "../../shared/mauBo.js";
import { TheChoChoi, BangTran, HangTran, NUT_HANG } from "./matDau.jsx";

/* Các mảnh giao diện PvP dùng chung cho mọi trò chơi nhanh (15/11, migration 214). */

export const tenMuc = (m) => ({ de: tr("Dễ", "Facile", "Easy"), vua: tr("Vừa", "Moyen", "Medium"), kho: tr("Khó", "Difficile", "Hard") }[m] ?? m);
const tenNguoi = (d) => d?.doi_phuong?.name || tr("Một bạn học", "Un camarade", "A classmate");

/* Màn chuẩn bị ván chơi. `mat`: màu nhận dạng của trò (MAU_BO). Ô đang chọn được một vệt màu đó TRƯỢT tới (layoutId),
   chữ trên màu luôn MUC_BO; ô không chọn là thẻ nền giấy. Mọi chuyển động theo MotionConfig reducedMotion="user". */
const LO_XO = { type: "spring", stiffness: 420, damping: 32 };
const NAY = { type: "spring", stiffness: 500, damping: 14 };
const boDau = (x) => String(x ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase();

/* Lưới chọn bạn: xuống dòng (không cuộn ngang), có ô tìm khi nhiều bạn, khung cuộn dọc. */
function LuoiBan({ ds, ban, setBan, mat }) {
  const [tim, setTim] = useState("");
  const khoa = boDau(tim.trim());
  const loc = khoa ? ds.filter((b) => boDau(b.name).includes(khoa) || boDau(b.username).includes(khoa)) : ds;
  return (
    <div>
      {ds.length > 8 && (
        <label className="mb-2 flex items-center gap-2 rounded-2xl border border-solid border-line bg-surface2 px-3 py-2 transition-colors focus-within:border-primary">
          <Search size={15} className="shrink-0 text-soft" />
          <input type="search" value={tim} onChange={(e) => setTim(e.target.value)} placeholder={tr("Tìm theo tên", "Chercher un nom", "Search by name")}
            aria-label={tr("Tìm bạn theo tên", "Chercher un ami par son nom", "Search a friend by name")}
            className="min-w-0 flex-1 border-0 bg-transparent font-sans text-sm text-ink outline-none placeholder:text-soft" />
        </label>
      )}
      {!loc.length ? <p className="m-0 px-1 py-2 text-sm text-soft">{tr("Không có bạn nào khớp tên này.", "Aucun ami ne correspond.", "No friend matches this name.")}</p> : (
        <div className="grid max-h-[15rem] grid-cols-2 gap-2 overflow-y-auto p-1 sm:grid-cols-3">
          {loc.map((b, i) => {
            const dang = ban?.id === b.id;
            return (
              <motion.button key={b.id} type="button" onClick={() => { phat("bam"); setBan(b); }} aria-pressed={dang} title={b.name} style={dang ? { color: MUC_BO } : undefined}
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...LO_XO, delay: Math.min(i, 12) * 0.03 }}
                whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}
                className={`relative flex min-w-0 cursor-pointer items-center gap-2.5 overflow-hidden rounded-2xl border border-solid px-2.5 py-2 text-left font-sans transition-colors duration-200 ${dang ? "border-transparent" : "border-line bg-surface text-ink hover:border-primary/40"}`}>
                {dang && <motion.span layoutId="ban-chon" transition={LO_XO} aria-hidden className="absolute inset-0" style={{ background: mat.nen }} />}
                <span className={`relative flex shrink-0 rounded-full ${dang ? "ring-2 ring-white" : ""}`}>
                  <Avatar khoa={b.avatar || ""} ten={b.name} size={38} dungYen />
                  {dang && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={NAY} className="absolute -bottom-1 -right-1 grid h-[18px] w-[18px] place-items-center rounded-full text-white" style={{ background: mat.dam }}><Check size={11} strokeWidth={3.5} /></motion.span>}
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{b.name}</span>
                  {b.username && <span className={`block truncate text-xs ${dang ? "" : "text-soft"}`}>@{b.username}</span>}
                </span>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* Chọn chế độ: một mình | thách bạn. Thách bạn thì hiện lưới bạn bè (người mình theo dõi).
   `banMau`: danh sách bạn giả, CHỈ /preview.html truyền vào. */
export function ChonCheDo({ cheDo, setCheDo, ban, setBan, mat, banMau }) {
  const [ds, setDs] = useState(banMau);
  useEffect(() => { if (cheDo === "dau" && ds === undefined) docDangTheoDoi().then((x) => setDs(x)); }, [cheDo, ds]);
  const CHE_DO = [
    ["mot", User, tr("Chơi một mình", "En solo", "Solo"), tr("Phá kỷ lục của chính bạn", "Battez votre record", "Beat your own record")],
    ["dau", Swords, tr("Thách bạn bè", "Défier un ami", "Challenge a friend"), tr("Bạn chơi trước, bạn bè chơi đúng đề đó", "Vous jouez, votre ami rejoue la même partie", "You play, your friend replays the same round")],
  ];
  return (
    <div>
      <div role="group" aria-label={tr("Chế độ chơi", "Mode de jeu", "Play mode")} className="grid gap-1 rounded-[1.25rem] bg-surface2 p-1 sm:grid-cols-2">
        {CHE_DO.map(([ma, Icon, ten, mo]) => {
          const dang = cheDo === ma;
          return (
            <button key={ma} type="button" aria-pressed={dang} onClick={() => { if (!dang) phat("bam"); setCheDo(ma); }} style={dang ? { color: MUC_BO } : undefined}
              className={"relative flex cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-4 py-3 text-left font-sans outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary " + (dang ? "" : "text-soft hover:text-ink")}>
              {dang && <motion.span layoutId="che-do-chon" transition={LO_XO} aria-hidden className="absolute inset-0 rounded-2xl" style={{ background: mat.nen }} />}
              <Icon size={20} className="relative shrink-0" />
              <span className="relative min-w-0"><span className="block text-[15px] font-extrabold leading-tight">{ten}</span><span className="mt-0.5 block text-xs font-medium">{mo}</span></span>
            </button>
          );
        })}
      </div>
      {cheDo === "dau" && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={LO_XO} className="mt-4">
          <h2 className={DE_MUC}>{ban ? tr(`Thách ${ban.name}`, `Défier ${ban.name}`, `Challenging ${ban.name}`) : tr("Thách ai?", "Qui défier ?", "Who to challenge?")}</h2>
          {ds === undefined ? <p className="m-0 flex items-center gap-2 py-2 text-sm text-soft"><Loader2 size={14} className="mcf-spin" /> {tr("Đang tải bạn bè…", "Chargement…", "Loading friends…")}</p>
            : ds === null ? <p className="m-0 py-2 text-sm text-danger">{tr("Không tải được danh sách bạn bè.", "Impossible de charger vos amis.", "Couldn't load your friends.")}</p>
            : !ds.length ? (
              <div className="flex items-center gap-3 py-1">
                <Leon cam="hum" size={48} />
                <p className="m-0 text-sm text-soft">{tr("Bạn chưa theo dõi ai. Tìm bạn ở ", "Vous ne suivez personne. Trouvez des amis sur ", "You don't follow anyone yet. Find friends on ")}<Link to="/etudiant/dashboard" className="font-bold text-primary">{tr("trang chủ", "l'accueil", "the home page")}</Link>.</p>
              </div>
            ) : <LuoiBan ds={ds} ban={ban} setBan={setBan} mat={mat} />}
        </motion.div>
      )}
    </div>
  );
}

export const DE_MUC = "m-0 mb-2.5 text-base font-extrabold tracking-tight text-ink";
const O_TO = "relative cursor-pointer rounded-2xl border border-solid text-left font-sans outline-none transition-[transform,border-color] duration-200 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-primary/40 motion-reduce:transition-none ";

/* Chọn cách chơi (trò có nhiều lối chơi). */
export function ChonKieu({ ds, kieu, setKieu, mat }) {
  return (
    <div className={"grid gap-2.5 " + (ds.length > 2 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
      {ds.map((k) => {
        const chon = kieu === k.ma;
        return (
          <button key={k.ma} type="button" onClick={() => { if (!chon) phat("bam"); setKieu(k.ma); }} aria-pressed={chon} style={chon ? { color: MUC_BO } : undefined}
            className={O_TO + "px-4 py-3 " + (chon ? "border-transparent" : "border-line bg-surface text-ink hover:border-primary/50")}>
            {chon && <motion.span layoutId="kieu-chon" transition={LO_XO} aria-hidden className="absolute -inset-px rounded-2xl" style={{ background: mat.nen }} />}
            <span className="relative block text-sm font-extrabold">{k.ten}</span>
            <span className={"relative mt-0.5 block text-xs leading-snug " + (chon ? "" : "text-soft")}>{k.mo}</span>
          </button>
        );
      })}
    </div>
  );
}

/* Chọn mức độ: ba ô, Léon đổi nét mặt theo độ khó và nảy lên khi được chọn. */
const MUC = () => [
  ["de", "A1–A2", tr("Từ quen, nhiều thời gian", "Mots courants, plus de temps", "Common words, more time"), "mim-cuoi"],
  ["vua", "A2–B1", tr("Nhịp chuẩn, có bẫy nhẹ", "Rythme normal, quelques pièges", "Normal pace, light traps"), "nhay-mat"],
  ["kho", "B1–B2", tr("Nhanh hơn, từ khó, ít gợi ý", "Plus rapide, moins d'aide", "Faster, harder, fewer hints"), "quyet-tam"],
];
export function ChonMuc({ muc, setMuc, mat }) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-3">
      {MUC().map(([m, cap, mo, cam]) => {
        const chon = muc === m;
        return (
          <button key={m} type="button" onClick={() => { if (!chon) phat("bam"); setMuc(m); }} aria-pressed={chon} style={chon ? { color: MUC_BO } : undefined}
            className={O_TO + "flex items-center gap-3 px-3 py-2.5 sm:flex-col sm:items-start sm:gap-2 sm:p-4 " + (chon ? "border-transparent" : "border-line bg-surface text-ink hover:border-primary/50")}>
            {chon && <motion.span layoutId="muc-chon" transition={LO_XO} aria-hidden className="absolute -inset-px rounded-2xl" style={{ background: mat.nen }} />}
            <motion.span animate={chon ? { scale: [1, 1.2, 1], rotate: [0, -8, 0] } : { scale: 1, rotate: 0 }} transition={{ duration: 0.45, ease: "easeOut" }} className="relative block shrink-0"><Leon cam={cam} size={56} /></motion.span>
            <span className="relative min-w-0">
              <span className="flex items-baseline gap-2"><span className="text-lg font-extrabold leading-tight">{tenMuc(m)}</span><span className={"text-xs font-bold " + (chon ? "" : "text-soft")}>{cap}</span></span>
              <span className={"mt-0.5 block text-xs leading-snug " + (chon ? "" : "text-soft")}>{mo}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* Lời thách đang nhận: ai thách, mức, cách chơi, điểm cần vượt. */
export function TheLoiThach({ d, tenKieu, mat }) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <Avatar khoa={d.doi_phuong?.avatar || ""} ten={tenNguoi(d)} size={48} dungYen />
        <div className="min-w-0">
          <p className="m-0 truncate text-lg font-extrabold tracking-tight text-ink">{tr(`${tenNguoi(d)} thách bạn`, `${tenNguoi(d)} vous défie`, `${tenNguoi(d)} challenges you`)}</p>
          <p className="m-0 text-sm text-soft">{tr("Mức", "Niveau", "Level")} {tenMuc(d.muc).toLowerCase()}{tenKieu && `, ${tenKieu}`}</p>
        </div>
      </div>
      <div className="mt-4 rounded-2xl px-5 py-4" style={{ background: mat.nen, color: MUC_BO }}>
        <p className="m-0 text-sm font-bold">{tr("Điểm cần vượt", "Score à battre", "Score to beat")}</p>
        <p className="m-0 text-5xl font-extrabold tabular-nums tracking-tight">{d.diem_moi}</p>
      </div>
      <p className="m-0 mt-3 text-sm text-soft">{tr("Bạn chơi đúng ván đó (cùng thứ tự câu) và chỉ nộp được một lần.", "Même partie, mêmes questions : un seul envoi.", "Same round, same questions: one submission only.")}</p>
    </div>
  );
}

/* Khối kết quả đấu dưới điểm số. `dang` = "gui" | "nop", `kq` = trả về của RPC. */
export function KetQuaDau({ dang, kq, ban, diemToi, dungToi, d }) {
  if (!kq) return <p className="m-0 flex items-center justify-center gap-1.5 text-sm text-soft"><Loader2 size={14} className="mcf-spin" /> {dang === "gui" ? tr("Đang gửi lời thách…", "Envoi du défi…", "Sending the challenge…") : tr("Đang nộp điểm…", "Envoi du score…", "Submitting score…")}</p>;
  if (kq.loi) return <p className="m-0 text-sm font-bold text-danger">{kq.chu}</p>;
  if (dang === "gui") return (
    <div className="mcf-cau-vao flex w-full items-center gap-3 rounded-2xl border border-solid border-line bg-surface p-4 text-left">
      <Avatar khoa={ban?.avatar || ""} ten={ban?.name} size={40} dungYen />
      <p className="m-0 text-sm text-ink">{tr(`Đã gửi lời thách tới ${ban?.name}. Khi họ chơi xong, kết quả hiện ở mục « Đấu với bạn bè » của trang Trò chơi.`, `Défi envoyé à ${ban?.name}. Le résultat apparaîtra dans « Duels entre amis ».`, `Challenge sent to ${ban?.name}. The result will show under “Duels with friends”.`)}</p>
    </div>
  );
  const ho = kq.diem_moi, hoDung = kq.dung_moi;
  const ket = diemToi !== ho ? (diemToi > ho ? "thang" : "thua") : dungToi !== hoDung ? (dungToi > hoDung ? "thang" : "thua") : "hoa";
  const nhan = { thang: tr("Bạn thắng!", "Victoire !", "You win!"), thua: tr("Bạn thua", "Défaite", "You lose"), hoa: tr("Hoà", "Match nul", "Draw") }[ket];
  const mau = { thang: "bg-ok-soft text-ok", thua: "bg-danger-soft text-danger", hoa: "bg-surface2 text-ink" }[ket];
  const ben = (ten, diem, thang) => (
    <div className={"min-w-0 flex-1 " + (thang || ket === "hoa" ? "text-ink" : "text-soft")}>
      <p className="m-0 flex items-center justify-center gap-1 text-sm font-bold"><span className="truncate">{ten}</span>{thang && <Trophy size={14} className="shrink-0 text-warn" />}</p>
      <p className="m-0 text-3xl font-extrabold tabular-nums tracking-tight">{diem}</p>
    </div>
  );
  return (
    <div className="mcf-cau-vao w-full rounded-[1.75rem] border border-solid border-line bg-surface p-5 text-center shadow-sm">
      <p className={"m-0 inline-block rounded-full px-4 py-1.5 text-sm font-extrabold " + mau}>{nhan}</p>
      <div className="mt-3 flex items-end gap-3">{ben(tr("Bạn", "Vous", "You"), diemToi, ket === "thang")}{ben(tenNguoi(d), ho, ket === "thua")}</div>
    </div>
  );
}

/* Các trận ở sảnh, cùng thẻ và hàng với Thách đấu Flashcard (matDau.jsx). */
const cuaTro = (troChoi, d) => { const g = troChoi.find((x) => x.ma === d.tro_choi); return g && { g, mat: MAU_BO[g.mau] }; };

/* Lời thách đến lượt mình: lên đầu sảnh, không có thì không chiếm chỗ. */
export function LoiThachCho({ ds, troChoi }) {
  const cho = (ds || []).filter((d) => !d.toi_moi && !d.xong && cuaTro(troChoi, d));
  if (!cho.length) return null;
  return (
    <section className="mb-9">
      <h2 className="m-0 text-lg font-extrabold tracking-tight text-ink">{tr("Đến lượt bạn", "À vous de jouer", "Your turn")}</h2>
      <div className="grid gap-x-5 gap-y-4 min-[480px]:grid-cols-2 lg:grid-cols-3">
        {cho.map((d, i) => {
          const { g, mat } = cuaTro(troChoi, d), ten = tenNguoi(d);
          return <TheChoChoi key={d.id} to={`/etudiant/tro-choi/${d.tro_choi}?dau=${d.id}`} i={i} mat={mat} hinh={<g.Icon size={28} style={{ color: mat.dam }} />} avatar={d.doi_phuong?.avatar} ten={ten}
            dong={tr(`${ten} thách bạn`, `${ten} vous défie`, `${ten} challenges you`)} tieuDe={g.ten} nut={tr("Nhận lời", "Relever", "Accept")}
            phu={<>{tr("Mức", "Niveau", "Level")} {tenMuc(d.muc).toLowerCase()}<br />{tr("Cần vượt", "À battre :", "To beat:")} <span className="tabular-nums">{d.diem_moi}</span></>} />;
        })}
      </div>
    </section>
  );
}

/* Trận mình đã chơi: đang chờ bạn bè, rồi kết quả gần đây. */
export function DauTruong({ ds, troChoi }) {
  const hang = (d) => {
    const c = cuaTro(troChoi, d);
    if (!c) return null;
    const { g, mat } = c, ten = tenNguoi(d);
    return (
      <HangTran key={d.id} mat={mat} hinh={<g.Icon size={22} style={{ color: mat.dam }} />} avatar={d.doi_phuong?.avatar} ten={ten} tieuDe={g.ten} kc={d.xong ? ketCucDau(d) : null}
        phu={d.toi_moi ? tr(`Bạn thách ${ten}`, `Vous défiez ${ten}`, `You challenged ${ten}`) : tr(`${ten} thách bạn`, `${ten} vous a défié`, `${ten} challenged you`)}
        toi={{ chinh: d.toi_moi ? d.diem_moi : d.diem_doi }} ho={{ chinh: d.xong ? (d.toi_moi ? d.diem_doi : d.diem_moi) : null }}>
        <Link to={`/etudiant/tro-choi/${d.tro_choi}`} className={NUT_HANG}>{tr("Chơi lại", "Rejouer", "Play again")}</Link>
      </HangTran>
    );
  };
  const cho = (ds || []).filter((d) => d.toi_moi && !d.xong), xong = (ds || []).filter((d) => d.xong).slice(0, 6);
  const khoi = (ten, x) => x.length > 0 && <div className="mt-4"><h3 className="m-0 mb-2 text-sm font-bold text-soft">{ten}</h3><BangTran>{x.map(hang)}</BangTran></div>;
  return (
    <section>
      <h2 className="m-0 text-lg font-extrabold tracking-tight text-ink">{tr("Đấu với bạn bè", "Duels entre amis", "Duels with friends")}</h2>
      {ds === undefined ? <span role="status" aria-label={tr("Đang tải…", "Chargement…", "Loading…")} className="mt-3 block h-20 animate-pulse rounded-[1.75rem] bg-surface2 motion-reduce:animate-none" />
        : ds === null ? <p className="m-0 mt-2 text-sm text-danger">{tr("Không tải được các trận đấu.", "Impossible de charger les duels.", "Couldn't load duels.")}</p>
        : <>
          {!cho.length && !xong.length && (
            <div className="mt-3 flex items-center gap-4 rounded-[1.75rem] border border-solid border-line bg-surface p-5 shadow-sm">
              <Leon cam="gian" size={72} className="shrink-0" />
              <p className="m-0 text-sm text-ink">{tr("Mở một trò, chọn « Thách bạn bè »: bạn chơi trước, bạn bè nhận thông báo và chơi đúng ván đó.", "Ouvrez un jeu, choisissez « Défier un ami » : vous jouez, votre ami rejoue la même partie.", "Open a game, pick “Challenge a friend”: you play first, your friend replays the same round.")}</p>
            </div>
          )}
          {khoi(tr("Đang chờ bạn bè", "En attente", "Waiting for friends"), cho)}
          {khoi(tr("Kết quả gần đây", "Résultats récents", "Recent results"), xong)}
        </>}
    </section>
  );
}
