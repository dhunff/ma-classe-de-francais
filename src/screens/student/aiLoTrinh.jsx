import React, { useEffect, useMemo, useRef, useState } from "react";
import { Volume2, Check, X, Delete, Ear, TicketCheck } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { DAN_LOA } from "../../shared/amGa.js";
import { docCau } from "../../shared/docCau.jsx";
import { haNhac } from "../../shared/nhacNen.js";
import { MAU_BO, MUC_BO } from "../../shared/mauBo.js";
import { MEN, dam } from "../../shared/tuyenMetro.jsx";
import { soGo } from "../../shared/hocThe.js";
import { OChon, NUT_CHINH } from "./matDau.jsx";

/* Chín trò của một ải Lộ trình (23/12, chủ dự án: « ngoài trắc nghiệm ra còn những trò khác »). Bộ sinh câu và luật
 * chọn dạng ở shared/troChoiThe.js (sinhLuot); khung, tim, dải phản hồi ở TroChoiMan.jsx.
 *
 * Mọi trò nhận cùng một bộ: { cau, mau, tra, khoa, onTra(dung), onSai(tu), onXong() }.
 *   tra  = null | { dung }: đã trả lời xong câu này (hiện đáp án, thôi nhận bấm);
 *   khoa = hết tim hoặc đã trả lời: không nhận bấm nữa;
 *   trò MỘT đáp án gọi onTra một lần; trò NHIỀU bước (toa, ghép) gọi onSai mỗi lần sai rồi onXong.
 * Đồ vật trong ga (bảng men, vé, toa tàu) có màu cố định, không đảo sáng tối, như shared/tuyenMetro.jsx. */

const coChu = (s) => (s.length > 34 ? "text-xl" : s.length > 20 ? "text-2xl" : "text-4xl max-sm:text-3xl");

/* Bảng tên ga tráng men: đề bài. */
export function BangGa({ children, lang, nho, className = "" }) {
  return (
    <div className={"rounded-[1.75rem] p-1.5 text-white shadow-[0_14px_30px_rgba(27,32,51,0.22)] " + className} style={{ background: MEN }}>
      <div className="grid min-h-32 place-items-center gap-2 rounded-[1.4rem] border-2 border-solid border-white/60 px-5 py-6 text-center max-sm:min-h-28 max-sm:px-3">
        {typeof children === "string"
          ? <p lang={lang} className={"m-0 max-w-full break-words font-extrabold leading-tight tracking-tight [text-wrap:balance] " + coChu(children)}>{children}</p> : children}
        {nho && <p className="m-0 text-sm font-medium text-white/85">{nho}</p>}
      </div>
    </div>
  );
}

/* Phím của một trò: chỉ nghe khi chưa trả lời. */
function usePhim(khoa, xuLy) {
  const ref = useRef(xuLy);
  ref.current = xuLy;
  useEffect(() => {
    if (khoa) return undefined;
    const k = (e) => { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) ref.current(e); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [khoa]);
}

/* ── Trắc nghiệm: chọn nghĩa, chọn tiếng Pháp, nghe rồi chọn nghĩa ── */
function ChonMot({ cau, tra, khoa, onTra, lang, children }) {
  const [chon, setChon] = useState(null);
  const bam = (p) => { if (khoa) return; setChon(p); onTra(p === cau.dung); };
  usePhim(khoa, (e) => { const p = /^[1-4]$/.test(e.key) && cau.luaChon[+e.key - 1]; if (p) { e.preventDefault(); bam(p); } });
  return (
    <>
      {children}
      <div className="grid gap-3 sm:grid-cols-2">
        {cau.luaChon.map((p, k) => (
          <OChon key={p} so={k + 1} lang={lang} onClick={() => bam(p)} kieu={!tra ? (khoa ? "mo" : "") : p === cau.dung ? "dung" : p === chon ? "sai" : "mo"}>{p}</OChon>
        ))}
      </div>
    </>
  );
}
const ChonNghia = (p) => <ChonMot {...p} lang="vi"><BangGa lang="fr">{p.cau.x.matTruoc}</BangGa></ChonMot>;
const ChonPhap = (p) => <ChonMot {...p} lang="fr"><BangGa lang="vi">{p.cau.x.matSau}</BangGa></ChonMot>;

/* Loa nhà ga. Nhạc nền hạ xuống trong lúc nghe; « Không nghe được » thì hiện chữ, không mất tim. */
function NgheLoa(p) {
  const { cau, tra } = p;
  const [chu, setChu] = useState(false);
  const [lan, setLan] = useState(0);
  const nghe = () => { docCau(cau.x.matTruoc); setLan((n) => n + 1); };
  useEffect(() => { haNhac(true); const d = setTimeout(() => phat("gaLoa"), 250), h = setTimeout(nghe, 250 + DAN_LOA); return () => { clearTimeout(d); clearTimeout(h); haNhac(false); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <ChonMot {...p} lang="vi">
      <BangGa>
        <button type="button" onClick={nghe} aria-label={tr("Nghe lại", "Réécouter", "Listen again")}
          className="relative grid h-20 w-20 cursor-pointer place-items-center rounded-full border-0 bg-white outline-none transition-transform hover:scale-105 focus-visible:ring-4 focus-visible:ring-white/60 active:scale-95 motion-reduce:transition-none" style={{ color: MEN }}>
          {lan > 0 && <span key={lan} aria-hidden className="absolute inset-0 rounded-full border-4 border-solid border-white/70 motion-safe:animate-[ping_1s_ease-out_2]" />}
          <Volume2 size={36} className="relative" />
        </button>
        {chu || tra
          ? <p lang="fr" className="mcf-cau-vao m-0 text-2xl font-extrabold tracking-tight">{cau.x.matTruoc}</p>
          : <button type="button" onClick={() => setChu(true)} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-white/15 px-4 py-2 font-sans text-[13px] font-semibold text-white hover:bg-white/25"><Ear size={14} />{tr("Không nghe được, hiện chữ", "Je ne peux pas écouter : afficher le mot", "I can't listen, show the word")}</button>}
      </BangGa>
    </ChonMot>
  );
}

/* ── Soát vé: từ và nghĩa trên vé có khớp nhau không ── */
const KHOET = ["0", "100%"].map((x) => `radial-gradient(circle 13px at ${x} 50%, transparent 97%, #000)`).join(", ");
function SoatVe({ cau, mau, tra, khoa, onTra }) {
  const tra1 = (co) => { if (khoa) return; phat("gaBamVe"); onTra(co === cau.khop); };
  usePhim(khoa, (e) => { if (e.key === "1" || e.key === "ArrowLeft") { e.preventDefault(); tra1(true); } else if (e.key === "2" || e.key === "ArrowRight") { e.preventDefault(); tra1(false); } });
  const mauDau = cau.khop ? MAU_BO.la.dam : "#B91C1C";
  const nut = "inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-2xl border-0 px-4 py-5 font-sans text-lg font-extrabold text-white outline-none transition-transform hover:brightness-110 focus-visible:ring-4 focus-visible:ring-primary/50 active:scale-[0.97] disabled:cursor-default disabled:opacity-50 motion-reduce:transition-none max-sm:text-base ";
  return (
    <>
      <div className="mx-auto w-full max-w-xl drop-shadow-[0_12px_20px_rgba(27,32,51,0.20)]" style={{ color: MUC_BO }}>
        <div className="relative grid gap-5 rounded-3xl px-9 py-6 text-center max-sm:px-7" style={{ background: `color-mix(in srgb, ${mau} 5%, #FFFFFF)`, maskImage: KHOET, WebkitMaskImage: KHOET, maskComposite: "intersect", WebkitMaskComposite: "source-in" }}>
          <p lang="fr" className={"m-0 break-words font-extrabold leading-tight tracking-tight " + coChu(cau.x.matTruoc)}>{cau.x.matTruoc}</p>
          <span aria-hidden className="border-0 border-t-2 border-dashed" style={{ borderColor: `color-mix(in srgb, ${mau} 60%, transparent)` }} />
          <p lang="vi" className="m-0 break-words text-2xl font-bold leading-snug max-sm:text-xl">{cau.vi}</p>
          {tra && (
            <span className="mcf-nay absolute right-6 top-1/2 -mt-6 -rotate-12 rounded-xl border-[3px] border-solid bg-white/85 px-4 py-2 text-lg font-extrabold" style={{ color: mauDau, borderColor: mauDau }}>
              {cau.khop ? tr("Hợp lệ", "Valide", "Valid") : tr("Vé sai", "Non valide", "Invalid")}
            </span>
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" disabled={khoa} onClick={() => tra1(true)} className={nut} style={{ background: MAU_BO.la.dam }}><TicketCheck size={22} />{tr("Khớp", "C'est juste", "It matches")}</button>
        <button type="button" disabled={khoa} onClick={() => tra1(false)} className={nut} style={{ background: MAU_BO.hong.dam }}><X size={22} strokeWidth={3} />{tr("Không khớp", "C'est faux", "It doesn't")}</button>
      </div>
    </>
  );
}

/* ── Xếp toa: danh từ lên toa « le » hay « la » ── */
const MAU_TOA = { le: MAU_BO.xanh, la: MAU_BO.hong };
function XepToa({ cau, khoa, onSai, onXong }) {
  const [i, setI] = useState(0);
  const [da, setDa] = useState([]);        // { id, loi, giong, sai }
  const [rung, setRung] = useState(null);
  const x = cau.tu[i];
  const len = (g) => {
    if (khoa || !x) return;
    const sai = g !== x.giong;
    if (sai) { setRung(g); setTimeout(() => setRung(null), 450); phat("gaSai"); onSai(x); } else phat("gaMocToa");
    setDa((d) => [...d, { ...x, sai }]);
    setI(i + 1);
    if (i + 1 >= cau.tu.length) setTimeout(onXong, 350);
  };
  usePhim(khoa, (e) => { if (e.key === "1" || e.key === "ArrowLeft") { e.preventDefault(); len("le"); } else if (e.key === "2" || e.key === "ArrowRight") { e.preventDefault(); len("la"); } });
  return (
    <>
      <div className="grid min-h-36 place-items-center">
        {x ? (
          <div key={x.id} className="mcf-cau-vao rounded-3xl border-2 border-solid border-line bg-surface px-10 py-6 text-center shadow-[0_12px_24px_rgba(27,32,51,0.14)] max-sm:px-6">
            <p lang="fr" className="m-0 break-words text-3xl font-extrabold tracking-tight text-ink"><span className="text-soft">… </span>{x.loi}</p>
            <p className="m-0 mt-1.5 text-base font-medium text-soft">{x.matSau}</p>
          </div>
        ) : <p className="m-0 text-lg font-extrabold text-ink">{tr("Đủ khách, tàu chạy!", "Tout le monde est à bord !", "All aboard!")}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3 max-sm:gap-2">
        {["le", "la"].map((g, k) => (
          <button key={g} type="button" disabled={khoa || !x} onClick={() => len(g)} aria-keyshortcuts={String(k + 1)} style={{ color: MUC_BO }}
            className={"group relative block cursor-pointer border-0 bg-transparent p-0 pb-4 text-left font-sans outline-none disabled:cursor-default " + (rung === g ? "mcf-rung" : "")}>
            <span aria-hidden className="absolute bottom-0 left-8 h-7 w-7 rounded-full border-4 border-solid border-white max-sm:left-4" style={{ background: MUC_BO }} />
            <span aria-hidden className="absolute bottom-0 right-8 h-7 w-7 rounded-full border-4 border-solid border-white max-sm:right-4" style={{ background: MUC_BO }} />
            <span className={"relative block min-h-44 p-4 shadow-[0_10px_22px_rgba(27,32,51,0.16)] transition-transform duration-200 group-enabled:group-hover:-translate-y-1 group-focus-visible:ring-4 group-focus-visible:ring-primary motion-reduce:transition-none max-sm:p-3 " + (k ? "rounded-2xl rounded-r-[2.5rem]" : "rounded-2xl rounded-l-[2.5rem]")} style={{ background: MAU_TOA[g].nen }}>
              <span lang="fr" className="mx-auto block w-fit rounded-xl px-5 py-1.5 text-2xl font-extrabold text-white" style={{ background: MAU_TOA[g].dam }}>{g}</span>
              <span className="mt-3 flex flex-wrap justify-center gap-1.5">
                {da.filter((d) => d.giong === g).map((d) => (
                  <span key={d.id} lang="fr" className="mcf-nay inline-flex max-w-full items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-sm font-bold">
                    {d.sai ? <X size={13} strokeWidth={3} className="shrink-0" style={{ color: "#B91C1C" }} /> : <Check size={13} strokeWidth={3} className="shrink-0" style={{ color: MAU_BO.la.dam }} />}
                    <span className="min-w-0 break-words">{d.loi}</span>
                  </span>
                ))}
              </span>
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

/* ── Nối cặp: mỗi cặp nối đúng thì hai thẻ cùng một màu ── */
const MAU_CAP_NOI = [MAU_BO.xanh, MAU_BO.la, MAU_BO.vang, MAU_BO.tim];
function NoiGa({ cau, khoa, onSai, onXong }) {
  const [chon, setChon] = useState(null);          // { ben, x }
  const [xong, setXong] = useState([]);
  const [loi, setLoi] = useState(null);
  const bam = (ben, x) => {
    if (khoa || xong.includes(x.id)) return;
    if (ben === "trai") docCau(x.matTruoc);
    if (!chon || chon.ben === ben) { phat("gaNhat"); setChon({ ben, x }); return; }
    const trai = ben === "trai" ? x : chon.x, phai = ben === "trai" ? chon.x : x;
    setChon(null);
    if (trai.id === phai.id) {
      phat("gaMocToa");
      const moi = [...xong, x.id];
      setXong(moi);
      if (moi.length === cau.trai.length) setTimeout(onXong, 350);
    } else {
      phat("gaSai"); setLoi([trai.id, phai.id]); setTimeout(() => setLoi(null), 500); onSai(trai);
    }
  };
  const the = (ben, x) => {
    const k = xong.indexOf(x.id), dang = chon?.ben === ben && chon.x.id === x.id, sai = loi?.[ben === "trai" ? 0 : 1] === x.id;
    return (
      <button key={x.id} type="button" disabled={khoa || k >= 0} lang={ben === "trai" ? "fr" : "vi"} onClick={() => bam(ben, x)} aria-pressed={dang}
        className={"min-h-[4.25rem] rounded-2xl border-2 border-solid px-3 py-3 font-sans text-base font-bold leading-snug outline-none transition-[background-color,border-color,transform] duration-200 [overflow-wrap:anywhere] focus-visible:ring-4 focus-visible:ring-primary/40 max-sm:text-sm "
          + (k >= 0 ? "mcf-nay border-transparent" : sai ? "mcf-rung border-danger bg-danger-soft text-ink" : dang ? "-translate-y-0.5 border-primary bg-primary-soft text-ink shadow-md" : "cursor-pointer border-line bg-surface text-ink shadow-sm hover:border-primary")}
        style={k >= 0 ? { background: MAU_CAP_NOI[k].nen, color: MUC_BO } : undefined}>
        {ben === "trai" ? x.matTruoc : x.matSau}
      </button>
    );
  };
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3 max-sm:gap-x-2.5">
      <div className="grid auto-rows-fr gap-3">{cau.trai.map((x) => the("trai", x))}</div>
      <div className="grid auto-rows-fr gap-3">{cau.phai.map((x) => the("phai", x))}</div>
    </div>
  );
}

/* ── Bảng giờ tàu lật chữ: xếp chữ cái (chu) và gõ lại từ (go) dùng chung mặt bảng ── */
function OLat({ chu, mo, kieu = "" }) {
  return (
    <span className={"relative grid aspect-[4/5] w-full max-w-12 place-items-center overflow-hidden rounded-lg text-2xl font-extrabold uppercase max-sm:text-xl " + (kieu === "sai" ? "text-[#FFB4B4] " : kieu === "dung" ? "text-[#A7F3C0] " : mo ? "text-white/45 " : "text-white ")} style={{ background: "#0C1C47" }}>
      <span key={chu} className={chu && !mo ? "mcf-nay" : ""}>{chu}</span>
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-black/60" />
    </span>
  );
}
function BangLat({ mao, o, nghia }) {
  return (
    <BangGa nho={nghia}>
      <div className="flex w-full items-center justify-center gap-2">
        {mao && <span lang="fr" className="shrink-0 text-2xl font-extrabold max-sm:text-xl">{mao}</span>}
        <span className="grid min-w-0 flex-1 gap-1 max-sm:gap-0.5" style={{ gridTemplateColumns: `repeat(${o.length}, minmax(0, 1fr))`, maxWidth: o.length * 52 }}>
          {o.map((x, i) => <OLat key={i} {...x} />)}
        </span>
      </div>
    </BangGa>
  );
}
const boDau = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function XepChu({ cau, tra, khoa, onTra }) {
  const [xep, setXep] = useState([]);              // chỉ số mảnh, theo thứ tự đã bấm
  const them = (k) => { if (khoa || xep.includes(k) || xep.length >= cau.manh.length) return; phat("gaLatChu"); setXep([...xep, k]); };
  const bot = () => { if (!khoa && xep.length) { phat("gaLatChu"); setXep(xep.slice(0, -1)); } };
  const kiem = () => { if (!khoa && xep.length === cau.manh.length) onTra(xep.map((k) => cau.manh[k]).join("") === cau.dung); };
  usePhim(khoa, (e) => {
    if (e.key === "Backspace") { e.preventDefault(); bot(); return; }
    /* Đang đứng trên một ô chữ bằng phím Tab thì Enter là bấm ô đó, không phải nộp. */
    if (e.key === "Enter") { if (e.target.tagName === "BUTTON" && xep.length < cau.manh.length) return; e.preventDefault(); kiem(); return; }
    if (e.key.length !== 1) return;
    const con = cau.manh.map((c, k) => k).filter((k) => !xep.includes(k)), g = e.key.toLowerCase();
    const k = con.find((n) => cau.manh[n].toLowerCase() === g) ?? con.find((n) => boDau(cau.manh[n]) === g);
    if (k != null) { e.preventDefault(); them(k); }
  });
  return (
    <>
      <BangLat mao={cau.mao} nghia={cau.x.matSau} o={cau.manh.map((_, i) => ({ chu: xep[i] != null ? cau.manh[xep[i]] : "", kieu: !tra ? "" : tra.dung ? "dung" : cau.manh[xep[i]] === cau.dung[i] ? "dung" : "sai" }))} />
      <div lang="fr" className="flex flex-wrap justify-center gap-2">
        {cau.manh.map((c, k) => (
          <button key={k} type="button" disabled={khoa || xep.includes(k)} onClick={() => them(k)}
            className="h-14 w-12 cursor-pointer rounded-xl border-2 border-solid border-line bg-surface p-0 font-sans text-2xl font-extrabold uppercase text-ink shadow-sm outline-none transition-[transform,opacity] hover:-translate-y-0.5 hover:border-primary focus-visible:ring-4 focus-visible:ring-primary/40 active:scale-95 disabled:translate-y-0 disabled:cursor-default disabled:border-line disabled:opacity-25 motion-reduce:transition-none max-sm:w-11">{c}</button>
        ))}
      </div>
      <HaiNut khoa={khoa} xoa={xep.length ? bot : null} du={xep.length === cau.manh.length} onKiem={kiem} />
    </>
  );
}

const DAU = ["é", "è", "ê", "ë", "à", "â", "ç", "î", "ï", "ô", "ù", "û", "œ"];
function GoTu({ cau, tra, khoa, onTra }) {
  const [go, setGo] = useState("");
  const [nhac, setNhac] = useState(false);         // sai mỗi dấu: nhắc một lần, chưa mất tim
  const o = useRef(null);
  useEffect(() => { o.current?.focus(); }, []);
  const kiem = () => {
    if (khoa || !go.trim()) return;
    const kq = soGo(go, cau.dung);
    if (kq === "dau" && !nhac) { phat("gaNhacDau"); setNhac(true); o.current?.focus(); return; }
    onTra(kq === "dung" || kq === "thieu_mao");
  };
  const chen = (c) => {
    const el = o.current, a = el.selectionStart ?? go.length, b = el.selectionEnd ?? go.length;
    setGo(go.slice(0, a) + c + go.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + 1, a + 1); });
  };
  /* Chữ đầu và số chữ cái là gợi ý: nhiều từ tiếng Pháp cùng một nghĩa tiếng Việt. */
  const chu = [...cau.dung];
  return (
    <>
      {chu.length <= 12
        ? <BangLat mao={cau.mao} nghia={cau.x.matSau} o={chu.map((c, i) => (c === " " ? { chu: " " } : tra ? { chu: c, kieu: tra.dung ? "dung" : "sai" } : { chu: i === 0 ? c : "", mo: true }))} />
        : <BangGa nho={`${cau.mao} ${tra ? cau.dung : chu.map((c, i) => (i === 0 || c === " " ? c : "·")).join("")}`}>{cau.x.matSau}</BangGa>}
      <div className="grid gap-3">
        <input data-khong-bang-dau ref={o} value={go} onChange={(e) => { setGo(e.target.value); setNhac(false); }} disabled={khoa} lang="fr" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.repeat) { e.preventDefault(); kiem(); } }}
          aria-label={tr("Gõ từ tiếng Pháp", "Écrivez le mot en français", "Type the French word")} placeholder={tr("Gõ từ tiếng Pháp…", "Le mot en français…", "The French word…")}
          className={"box-border w-full rounded-2xl border-2 border-solid bg-surface px-5 py-4 text-center font-sans text-2xl font-bold text-ink shadow-sm outline-none placeholder:text-base placeholder:font-medium placeholder:text-soft focus:border-primary " + (nhac ? "mcf-rung border-warn" : "border-line")} />
        <p role="status" className={"m-0 text-center text-sm font-semibold text-warn " + (nhac ? "" : "hidden")}>{tr("Gần đúng rồi, chỉ còn sai dấu. Xem lại nhé!", "Presque ! Vérifiez les accents.", "Almost! Check the accents.")}</p>
        <div className="flex flex-wrap justify-center gap-1.5">
          {DAU.map((c) => <button key={c} type="button" disabled={khoa} onClick={() => chen(c)} className="h-10 w-10 cursor-pointer rounded-xl border border-solid border-line bg-surface p-0 font-sans text-base font-bold text-ink transition-colors hover:border-primary hover:text-primary disabled:cursor-default disabled:opacity-40">{c}</button>)}
        </div>
      </div>
      <HaiNut khoa={khoa} du={!!go.trim()} onKiem={kiem} />
    </>
  );
}

/* ── Nối toa: xếp các tiếng thành cụm từ ── */
function XepCum({ cau, mau, tra, khoa, onTra }) {
  const [xep, setXep] = useState([]);
  const them = (k) => { if (!khoa && !xep.includes(k)) { phat("gaMocToa"); setXep([...xep, k]); } };
  const go = (k) => { if (!khoa) { phat("gaGoToa"); setXep(xep.filter((n) => n !== k)); } };
  const du = xep.length === cau.manh.length;
  const kiem = () => { if (!khoa && du) onTra(xep.map((k) => cau.manh[k]).join(" ") === cau.dung); };
  usePhim(khoa, (e) => {
    if (e.key === "Enter") { if (e.target.tagName === "BUTTON" && !du) return; e.preventDefault(); kiem(); }
    else if (e.key === "Backspace") { e.preventDefault(); if (xep.length) go(xep[xep.length - 1]); }
    else if (/^[1-7]$/.test(e.key) && +e.key <= cau.manh.length) { e.preventDefault(); them(+e.key - 1); }
  });
  const nen = tra ? (tra.dung ? MAU_BO.la.dam : "#B91C1C") : dam(mau);
  return (
    <>
      <BangGa lang="vi">{cau.x.matSau}</BangGa>
      {/* Đường ray: mỗi tiếng là một toa. */}
      <div className="relative min-h-[4.75rem] pb-3">
        <span aria-hidden className="absolute inset-x-0 bottom-1 h-1.5 rounded-full" style={{ background: `repeating-linear-gradient(90deg, color-mix(in srgb, ${mau} 65%, transparent) 0 14px, transparent 14px 20px)` }} />
        <div lang="fr" className="relative flex min-h-14 flex-wrap items-end justify-center gap-1.5">
          {xep.map((k) => <button key={k} type="button" disabled={khoa} onClick={() => go(k)} className="mcf-nay cursor-pointer rounded-xl border-0 px-4 py-3 font-sans text-lg font-extrabold text-white shadow-sm outline-none focus-visible:ring-4 focus-visible:ring-primary/50 disabled:cursor-default max-sm:px-3 max-sm:text-base" style={{ background: nen }}>{cau.manh[k]}</button>)}
        </div>
      </div>
      <div lang="fr" className="flex flex-wrap justify-center gap-2.5">
        {cau.manh.map((c, k) => (
          <button key={k} type="button" disabled={khoa || xep.includes(k)} onClick={() => them(k)}
            className="cursor-pointer rounded-2xl border-2 border-solid border-line bg-surface px-5 py-3.5 font-sans text-lg font-bold text-ink shadow-sm outline-none transition-[transform,opacity] hover:-translate-y-0.5 hover:border-primary focus-visible:ring-4 focus-visible:ring-primary/40 disabled:translate-y-0 disabled:cursor-default disabled:opacity-25 motion-reduce:transition-none max-sm:px-4 max-sm:text-base">{c}</button>
        ))}
      </div>
      <HaiNut khoa={khoa} xoa={xep.length ? () => go(xep[xep.length - 1]) : null} du={du} onKiem={kiem} />
    </>
  );
}

function HaiNut({ khoa, xoa, du, onKiem }) {
  if (khoa) return null;
  return (
    <div className="flex justify-center gap-3">
      {xoa !== undefined && <button type="button" onClick={xoa ?? undefined} disabled={!xoa} aria-label={tr("Xoá một ô", "Effacer", "Delete")} className="grid h-12 w-14 cursor-pointer place-items-center rounded-2xl border border-solid border-line bg-surface p-0 text-ink transition-colors hover:border-primary disabled:cursor-default disabled:opacity-40"><Delete size={20} /></button>}
      <button type="button" onClick={onKiem} disabled={!du} className={`${NUT_CHINH} min-w-48`}><Check size={17} strokeWidth={3} />{tr("Kiểm tra", "Vérifier", "Check")}</button>
    </div>
  );
}

export const TRO = { nghia: ChonNghia, phap: ChonPhap, nghe: NgheLoa, ve: SoatVe, toa: XepToa, ghep: NoiGa, chu: XepChu, cum: XepCum, go: GoTu };

/* Tên trò và lời dặn của Léon. */
export const loiDan = (kieu) => ({
  nghia: tr("Từ này nghĩa là gì?", "Que signifie ce mot ?", "What does this mean?"),
  phap: tr("Tiếng Pháp nói thế nào?", "Comment dit-on en français ?", "How do you say it in French?"),
  nghe: tr("Loa nhà ga vừa đọc gì thế?", "Qu'annonce le haut-parleur ?", "What did the speaker say?"),
  ve: tr("Soát vé nào! Từ và nghĩa có khớp không?", "Contrôle ! Le mot et le sens vont-ils ensemble ?", "Ticket check! Do word and meaning match?"),
  toa: tr("Mời từng từ lên đúng toa « le » hoặc « la »", "Chaque mot dans le bon wagon : « le » ou « la »", "Put each word in the right car: « le » or « la »"),
  ghep: tr("Nối mỗi từ với nghĩa của nó", "Reliez chaque mot à son sens", "Match each word with its meaning"),
  chu: tr("Bảng giờ tàu bị xáo chữ, xếp lại giúp Léon!", "Les lettres sont mélangées, remettez-les en ordre !", "The letters are scrambled, fix them!"),
  cum: tr("Nối các toa thành cụm từ đúng", "Accrochez les wagons dans le bon ordre", "Couple the cars in the right order"),
  go: tr("Nhớ lại rồi tự gõ từ này", "Écrivez ce mot de mémoire", "Type this word from memory"),
}[kieu]);
