import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ClipboardList, Crown, Flame, Loader2, MessageCircle, Plus, QrCode, RefreshCw, Settings, UserMinus, UserPlus, Users } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang, { NUT_DAI, NUT_DAI_CHINH } from "../../shared/DaiDauTrang.jsx";
import { DauThe, MAU_O, TheTrong } from "../../shared/TheNoiDung.jsx";
import { goiLop, linkMoi, ngayGio } from "../../shared/kenhLop.js";
import { AnhHs, Bao, Cho, docLop, Hong, Hop, MaQR, Nhan, NUT, NUT_PHU, NutChep, O_NHAP, THE, useDoc } from "./chung.jsx";

/* Lớp của giáo viên đối tác (26/12, làm lại 27/12). Vào lớp bằng mã, link hoặc mã QR là đường chính; @tên chỉ là lời mời:
 * học viên đồng ý thì giáo viên mới thấy hồ sơ. Trường của 333 mà máy chủ chưa trả thì ẩn, không vẽ số 0. */
export const KY_THI = ["DELF A1", "DELF A2", "DELF B1", "DELF B2", "DALF C1", "TCF Canada", "TCF tout public"];
const NUT_ZALO = "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-primary px-4 py-3 font-sans text-sm font-extrabold leading-snug text-on-primary hover:opacity-90";

export default function LopHoc() {
  const { id } = useParams();
  const di = useNavigate();
  const [ts, datTs] = useSearchParams();
  const [d, tai] = useDoc(docLop);
  const [bao, setBao] = useState(null);
  const [sua, setSua] = useState(null);     // null | {} (tạo mới) | lớp
  const [chieu, setChieu] = useState(null);
  useEffect(() => { if (ts.get("moi")) { setSua({}); datTs({}, { replace: true }); } }, [ts]); // eslint-disable-line react-hooks/exhaustive-deps
  const dongSua = useCallback(() => setSua(null), []);
  const dongChieu = useCallback(() => setChieu(null), []);
  const ds = d?.ok ? d.ds : null, lop = id && ds ? ds.find((l) => l.id === id) : null;

  return (
    <div className="mx-auto max-w-6xl pb-28">
      <DaiDauTrang kieu="gv_cong" cam="chao" gon tieuDe={lop ? lop.name : tr("Lớp học của tôi", "Mes classes", "My classes")}
        moTa={lop ? [lop.target_exam, lop.description].filter(Boolean).join(". ") : tr("Tạo lớp, gửi link hoặc chiếu mã QR, học viên bấm là vào.", "Créez une classe, envoyez le lien ou projetez le QR code.", "Create a class, send the link or project the QR code.")}>
        {!id && <button type="button" onClick={() => setSua({})} className={NUT_DAI_CHINH}><Plus size={16} /> {tr("Tạo lớp học mới", "Nouvelle classe", "New class")}</button>}
        {lop && <button type="button" onClick={() => di(`/professeur/devoirs?moi=1&lop=${lop.id}`)} className={NUT_DAI_CHINH}><ClipboardList size={16} /> {tr("Giao bài cho lớp", "Donner un devoir", "Assign work")}</button>}
        {lop && <Link to={`/professeur/notes?lop=${lop.id}`} className={`${NUT_DAI} no-underline`}>{tr("Sổ điểm của lớp", "Notes de la classe", "Class gradebook")}</Link>}
      </DaiDauTrang>
      <Bao bao={bao} />
      {!d ? <Cho /> : !d.ok ? <Hong d={d} onLai={tai} /> : id
        ? lop ? <ChiTietLop lop={lop} onSua={() => setSua(lop)} onChieu={() => setChieu(lop)} onDoi={tai} /> : <TheTrong Icon={Users} tieuDe={tr("Không tìm thấy lớp này.", "Classe introuvable.", "Class not found.")}><Link to="/professeur/classes" className="font-bold text-primary">{tr("Về danh sách lớp", "Retour aux classes", "Back to classes")}</Link></TheTrong>
        : ds.length === 0 ? <TheTrong Icon={Users} tieuDe={tr("Bạn chưa có lớp nào.", "Aucune classe pour l'instant.", "No classes yet.")}>{tr("Bấm « Tạo lớp học mới » để nhận mã mời.", "Créez une classe pour obtenir un code.", "Create a class to get an invite code.")}</TheTrong>
          : <ul className="m-0 mt-5 grid list-none gap-5 p-0 lg:grid-cols-2">{ds.map((l) => <TheLop key={l.id} l={l} onChieu={() => setChieu(l)} />)}</ul>}
      {sua && <HopLop lop={sua} onDong={dongSua} onXong={(l) => { setSua(null); setBao({ xong: tr(`Đã lưu lớp « ${l.name} », mã ${l.join_code}.`, `Classe « ${l.name} » enregistrée, code ${l.join_code}.`, `Saved “${l.name}”, code ${l.join_code}.`) }); tai(); }} />}
      {chieu && <HopQR lop={chieu} onDong={dongChieu} />}
    </div>
  );
}

function TienDo({ v }) {
  if (v === undefined) return null;
  return (
    <div>
      <p className="m-0 flex justify-between gap-3 text-sm text-soft"><span>{tr("Tiến độ nộp bài", "Devoirs rendus", "Work submitted")}</span><b className="tabular-nums text-ink">{v == null ? tr("Chưa giao bài", "Aucun devoir", "No work yet") : `${v}%`}</b></p>
      <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-surface2"><span className="block h-full rounded-full bg-primary" style={{ width: `${v ?? 0}%` }} /></span>
    </div>
  );
}

function TheLop({ l, onChieu }) {
  return (
    <li className={`${THE} flex flex-col gap-4 p-5`}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-lg font-extrabold leading-snug"><Link to={`/professeur/classes/${l.id}`} className="text-ink no-underline hover:text-primary">{l.name}</Link></h2>
          <p className="m-0 mt-0.5 text-sm text-soft">{[tr(`${l.so_hs} học viên`, `${l.so_hs} élève(s)`, `${l.so_hs} student(s)`), l.bai_mo > 0 && tr(`${l.bai_mo} bài đang mở`, `${l.bai_mo} devoir(s) en cours`, `${l.bai_mo} open`), l.cho > 0 && tr(`${l.cho} lời mời đang chờ`, `${l.cho} invitation(s)`, `${l.cho} pending invite(s)`)].filter(Boolean).join(", ")}</p>
        </div>
        {l.target_exam && <span className="shrink-0 rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary">{l.target_exam}</span>}
        {!l.is_active && <span className="shrink-0 rounded-full bg-surface2 px-3 py-1 text-xs font-extrabold text-soft">{tr("Đã đóng", "Fermée", "Closed")}</span>}
      </div>
      <TienDo v={l.tien_do} />
      {l.is_active && <OMoi l={l} onChieu={onChieu} />}
      <Link to={`/professeur/classes/${l.id}`} className="mt-auto inline-flex min-h-9 items-center gap-1 text-sm font-extrabold text-primary no-underline hover:underline">{tr("Xem học viên trong lớp", "Voir les élèves", "See students")} <ArrowRight size={15} /></Link>
    </li>
  );
}

/* Hộp mời: thứ nổi nhất trên thẻ lớp, vì chưa có học viên thì mọi thứ khác đều trống. */
function OMoi({ l, onChieu }) {
  return (
    <div className="rounded-2xl bg-primary-soft p-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1">
          <p className="m-0 text-sm font-bold text-ink">{tr("Mã lớp", "Code de classe", "Class code")}</p>
          <p className="m-0 mt-1 text-[clamp(1.75rem,8vw,2.5rem)] font-extrabold leading-none tracking-[0.14em] text-primary">{l.join_code}</p>
        </div>
        <button type="button" onClick={onChieu} title={tr("Phóng to để chiếu", "Agrandir pour projeter", "Enlarge to project")} aria-label={tr("Phóng to mã QR để chiếu", "Agrandir le QR code", "Enlarge the QR code")} className="shrink-0 cursor-pointer rounded-2xl border-0 bg-transparent p-0"><MaQR url={linkMoi(l.join_code)} className="h-24 w-24" /></button>
      </div>
      <div className="mt-3 grid gap-2">
        <NutChep chu={linkMoi(l.join_code)} className={NUT_ZALO}><span className="inline-flex items-center gap-2">{tr("Sao chép link mời gửi nhóm Zalo / Messenger", "Copier le lien d'invitation (Zalo, Messenger)", "Copy invite link for Zalo / Messenger")}</span></NutChep>
        <button type="button" onClick={onChieu} className={NUT_PHU}><QrCode size={15} /> {tr("Chiếu mã QR lên màn hình lớp", "Projeter le QR code", "Project the QR code")}</button>
      </div>
    </div>
  );
}

function HopQR({ lop, onDong }) {
  return (
    <Hop tieuDe={tr("Quét để vào lớp", "Scannez pour rejoindre", "Scan to join")} onDong={onDong} rong="max-w-2xl">
      <div className="grid justify-items-center gap-4 text-center">
        <p className="m-0 text-2xl font-extrabold leading-tight text-ink">{lop.name}</p>
        <MaQR url={linkMoi(lop.join_code)} className="h-[min(56vh,420px)] w-[min(56vh,420px)] max-w-full" />
        <p className="m-0 text-sm text-soft">{tr("Hoặc vào fracile.vn, mục « Bài tập được giao », rồi gõ mã", "Ou fracile.vn, « Devoirs », puis le code", "Or go to fracile.vn, “Assignments”, and type")}</p>
        <p className="m-0 text-5xl font-extrabold tracking-[0.16em] text-primary">{lop.join_code}</p>
      </div>
    </Hop>
  );
}

function HopLop({ lop, onDong, onXong }) {
  const [f, setF] = useState({ name: lop.name ?? "", target: lop.target_exam ?? "", moTa: lop.description ?? "", ma: "", mo: lop.is_active ?? true });
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);
  const luu = async (e) => {
    e.preventDefault(); if (dang) return;
    setDang(true); setBao(null);
    const r = await goiLop("gv_luu_lop", { p_id: lop.id ?? null, p_name: f.name, p_target_exam: f.target || null, p_description: f.moTa, p_ma: f.ma.trim() || null, p_is_active: f.mo });
    setDang(false);
    if (r.ok) onXong(r.lop); else setBao({ loi: r.thongBao });
  };
  return (
    <Hop tieuDe={lop.id ? tr("Sửa lớp", "Modifier la classe", "Edit class") : tr("Tạo lớp học mới", "Nouvelle classe", "New class")} onDong={onDong}>
      <form onSubmit={luu} className="grid gap-4">
        <Nhan ten={tr("Tên lớp", "Nom de la classe", "Class name")}><input autoFocus maxLength={80} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={O_NHAP} /></Nhan>
        <Nhan ten={tr("Kỳ thi nhắm tới", "Examen visé", "Target exam")}>
          <select value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })} className={O_NHAP}>
            <option value="">{tr("Không chọn", "Aucun", "None")}</option>{KY_THI.map((k) => <option key={k}>{k}</option>)}
          </select>
        </Nhan>
        <Nhan ten={tr("Mô tả (không bắt buộc)", "Description (facultatif)", "Description (optional)")}><textarea rows={2} maxLength={500} value={f.moTa} onChange={(e) => setF({ ...f, moTa: e.target.value })} className={O_NHAP} /></Nhan>
        <Nhan ten={lop.id ? tr(`Đổi mã (đang là ${lop.join_code}, để trống thì giữ)`, `Nouveau code (actuel : ${lop.join_code})`, `New code (now ${lop.join_code}; leave blank to keep)`) : tr("Mã lớp 6 ký tự (để trống thì tự tạo)", "Code de 6 caractères (vide : automatique)", "6-character code (blank: automatic)")}>
          <input value={f.ma} maxLength={6} autoComplete="off" spellCheck={false} placeholder="B2COAN" onChange={(e) => setF({ ...f, ma: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") })} className={`${O_NHAP} font-extrabold tracking-[0.18em]`} />
        </Nhan>
        {lop.id && <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-ink"><input type="checkbox" checked={f.mo} onChange={(e) => setF({ ...f, mo: e.target.checked })} />{tr("Lớp đang mở (tắt thì mã không dùng được nữa)", "Classe ouverte (sinon le code est désactivé)", "Class is open (off disables the code)")}</label>}
        <Bao bao={bao} />
        <button type="submit" disabled={dang} className={NUT}>{dang && <Loader2 size={15} className="mcf-spin" />}{tr("Lưu lớp", "Enregistrer", "Save class")}</button>
      </form>
    </Hop>
  );
}

function ChiTietLop({ lop, onSua, onChieu, onDoi }) {
  const [hs, setHs] = useState(null);
  const [moMoi, setMoMoi] = useState(false);
  const [ten, setTen] = useState("");
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);
  const tai = useCallback(async () => setHs(await goiLop("gv_hs_lop", { p_lop: lop.id })), [lop.id]);
  useEffect(() => { tai(); }, [tai]);
  const moi = async (e) => {
    e.preventDefault(); if (dang || !ten.trim()) return;
    setDang(true); setBao(null);
    const r = await goiLop("gv_moi_hs", { p_lop: lop.id, p_username: ten });
    setDang(false);
    if (!r.ok) { setBao({ loi: r.thongBao }); return; }
    setBao({ xong: r.status === "active" ? tr("Học viên này đã ở trong lớp.", "Cet élève est déjà dans la classe.", "This student is already in the class.") : tr("Đã gửi lời mời. Học viên đồng ý thì hiện trong lớp.", "Invitation envoyée : l'élève doit l'accepter.", "Invite sent. The student appears once they accept.") });
    setTen(""); tai(); onDoi();
  };
  const xoa = async (h) => {
    if (!window.confirm(tr(`Đưa ${h.ten ?? "@" + h.username} ra khỏi lớp? Họ không tự vào lại bằng mã được, bạn phải mời lại.`, `Retirer ${h.ten ?? "@" + h.username} de la classe ? Il faudra l'inviter à nouveau.`, `Remove ${h.ten ?? "@" + h.username}? You'd have to invite them again.`))) return;
    const r = await goiLop("gv_xoa_hs", { p_lop: lop.id, p_hs: h.id });
    if (r.ok) { tai(); onDoi(); } else setBao({ loi: r.thongBao });
  };
  const doiMa = async () => {
    if (!window.confirm(tr("Tạo mã mới? Mã, link và mã QR cũ sẽ hết tác dụng ngay.", "Créer un nouveau code ? L'ancien lien cessera de fonctionner.", "Create a new code? The old code and link stop working."))) return;
    const r = await goiLop("gv_doi_ma_lop", { p_lop: lop.id });
    if (r.ok) onDoi(); else setBao({ loi: r.thongBao });
  };
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Link to="/professeur/classes" className="inline-flex min-h-10 flex-1 items-center gap-1.5 text-sm font-bold text-primary no-underline"><ArrowLeft size={15} /> {tr("Mọi lớp", "Toutes les classes", "All classes")}</Link>
        <button type="button" onClick={doiMa} className={NUT_PHU}><RefreshCw size={15} /> {tr("Đổi mã", "Nouveau code", "New code")}</button>
        <button type="button" onClick={onSua} className={NUT_PHU}><Settings size={15} /> {tr("Sửa lớp", "Modifier", "Edit")}</button>
      </div>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className={`${THE} min-w-0 p-5 max-xl:order-2`}>
          <DauThe Icon={Users} mau={MAU_O.xanh} tieuDe={tr("Học viên trong lớp", "Élèves de la classe", "Students in this class")} moTa={tr("Bạn chỉ thấy người đã tự vào lớp hoặc đồng ý lời mời.", "Vous ne voyez que les élèves qui ont rejoint la classe.", "You only see students who joined or accepted.")}>
            <button type="button" onClick={() => setMoMoi(!moMoi)} aria-expanded={moMoi} className={NUT_PHU}><UserPlus size={15} /> {tr("Thêm học viên bằng @username", "Ajouter par @nom", "Add by @username")}</button>
          </DauThe>
          {moMoi && <form onSubmit={moi} className="mb-3 flex gap-2">
            <input autoFocus value={ten} onChange={(e) => setTen(e.target.value)} placeholder="@username" autoComplete="off" aria-label="@username" className={O_NHAP} />
            <button type="submit" disabled={dang} className={`${NUT} shrink-0`}>{tr("Gửi lời mời", "Inviter", "Invite")}</button>
          </form>}
          <Bao bao={bao} />
          {!hs ? <Cho /> : !hs.ok ? <Hong d={hs} onLai={tai} /> : hs.ds.length === 0 ? <p className="m-0 mt-3 text-sm text-soft">{tr("Chưa có ai. Gửi link mời hoặc chiếu mã QR cho học viên.", "Personne encore. Partagez le lien ou le QR code.", "Nobody yet. Share the link or QR code.")}</p>
            : <ul className="m-0 mt-3 grid list-none gap-0 p-0">{hs.ds.map((h) => <DongHs key={h.id} h={h} onXoa={() => xoa(h)} />)}</ul>}
        </section>
        <aside className={`${THE} grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 p-5`}>
          {lop.is_active ? <OMoi l={lop} onChieu={onChieu} /> : <p className="m-0 text-sm text-soft">{tr("Lớp đang đóng nên mã mời không dùng được. Vào « Sửa lớp » để mở lại.", "Classe fermée : le code est désactivé.", "This class is closed, so its code is off.")}</p>}
          <TienDo v={lop.tien_do} />
          <Link to="/professeur/partenaire#mau-tin" className="inline-flex min-h-9 items-center gap-2 text-sm font-extrabold text-primary no-underline hover:underline"><MessageCircle size={15} /> {tr("Mẫu tin nhắn gửi nhóm lớp", "Modèles de messages", "Message templates")}</Link>
        </aside>
      </div>
    </>
  );
}

const Muc = ({ nhan, children }) => <span className="grid gap-0.5"><span className="text-xs text-soft">{nhan}</span><span className="text-sm font-extrabold tabular-nums text-ink">{children}</span></span>;
function DongHs({ h, onXoa }) {
  const cho = h.status === "invited";
  return (
    <li className="border-0 border-t border-solid border-line py-4">
      <div className="flex items-center gap-3">
        <AnhHs h={h} size={42} />
        <div className="min-w-0 flex-1">
          <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-extrabold text-ink"><span className="min-w-0 truncate">{h.ten ?? `@${h.username}`}</span>
            {!cho && h.vip !== undefined && (h.vip ? <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/90 px-2 py-0.5 text-xs text-amber-950"><Crown size={11} /> VIP</span> : <span className="rounded-full bg-surface2 px-2 py-0.5 text-xs text-soft">Free</span>)}</p>
          <p className="m-0 mt-0.5 text-xs text-soft">{cho ? tr("Đã mời, chờ đồng ý", "Invité, en attente", "Invited, waiting")
            : [h.username && `@${h.username}`, h.level, h.goal, h.hoat_dong_cuoi ? tr(`học lần cuối ${ngayGio(h.hoat_dong_cuoi)}`, `dernière activité ${ngayGio(h.hoat_dong_cuoi)}`, `last active ${ngayGio(h.hoat_dong_cuoi)}`) : tr("chưa có hoạt động", "aucune activité", "no activity yet")].filter(Boolean).join(", ")}</p>
        </div>
        <button type="button" onClick={onXoa} aria-label={tr("Đưa ra khỏi lớp", "Retirer", "Remove")} title={tr("Đưa ra khỏi lớp", "Retirer", "Remove")} className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft hover:bg-danger-soft hover:text-danger"><UserMinus size={17} /></button>
      </div>
      {!cho && h.chuoi !== undefined && (
        <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3 sm:pl-[54px]">
          <Muc nhan={tr("Chuỗi ngày học", "Série", "Streak")}><span className="inline-flex items-center gap-1"><Flame size={14} className={h.chuoi ? "text-warn" : "text-soft"} />{tr(`${h.chuoi} ngày`, `${h.chuoi} j`, `${h.chuoi} d`)}</span></Muc>
          <Muc nhan={tr("Bài đã nộp", "Rendus", "Submitted")}>{h.duoc_giao ? `${h.da_nop}/${h.duoc_giao}` : tr("Chưa giao", "Aucun", "None")}</Muc>
          <Muc nhan={tr("XP tuần này", "XP cette semaine", "XP this week")}>{h.xp_tuan}</Muc>
          <span className="flex gap-3" role="group" aria-label={tr("Điểm trung bình bốn kỹ năng, 90 ngày qua", "Moyenne des quatre compétences sur 90 jours", "Average for the four skills, last 90 days")}>
            {["CO", "CE", "PE", "PO"].map((k) => { const v = h.tb?.[k]; return (
              <span key={k} className="grid w-12 gap-1" title={v == null ? tr("Chưa có điểm", "Pas de note", "No score yet") : undefined}>
                <span className="flex justify-between text-xs text-soft"><span>{k}</span><b className={v == null ? "font-medium" : "tabular-nums text-ink"}>{v == null ? "–" : `${Math.round(v)}%`}</b></span>
                <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-surface2"><span className={`block h-full rounded-full ${v >= 50 ? "bg-primary" : "bg-warn"}`} style={{ width: `${v ?? 0}%` }} /></span>
              </span>); })}
          </span>
        </div>)}
    </li>
  );
}
