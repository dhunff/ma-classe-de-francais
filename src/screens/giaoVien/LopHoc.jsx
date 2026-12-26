import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ClipboardList, Loader2, Plus, RefreshCw, Settings, UserMinus, UserPlus, Users } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang, { NUT_DAI_CHINH } from "../../shared/DaiDauTrang.jsx";
import { DauThe, MAU_O, OMau, THE_NEN, TheTrong } from "../../shared/TheNoiDung.jsx";
import { goiLop, linkMoi, ngayGio } from "../../shared/kenhLop.js";
import { Bao, Cho, Hop, Nhan, NUT, NUT_PHU, NutChep, O_NHAP } from "./chung.jsx";
import GiaoBai from "./GiaoBai.jsx";

/* Lớp của giáo viên đối tác (26/12). Vào lớp bằng mã hoặc link là đường chính, @tên chỉ là lời mời: học viên đồng ý thì
 * giáo viên mới thấy hồ sơ. */
export const KY_THI = ["DELF A1", "DELF A2", "DELF B1", "DELF B2", "DALF C1", "TCF Canada", "TCF tout public"];

export default function LopHoc() {
  const { id } = useParams();
  const [ds, setDs] = useState(null);
  const [bao, setBao] = useState(null);
  const [sua, setSua] = useState(null);     // null | {} (tạo mới) | lớp
  const [giao, setGiao] = useState(null);
  const tai = useCallback(async () => { const r = await goiLop("gv_ds_lop"); if (r.ok) setDs(r.ds); else { setDs([]); setBao({ loi: r.thongBao }); } }, []);
  useEffect(() => { tai(); }, [tai]);
  const dongSua = useCallback(() => setSua(null), []);
  const dongGiao = useCallback(() => setGiao(null), []);
  const lop = id && ds ? ds.find((l) => l.id === id) : null;

  return (
    <div className="mx-auto max-w-5xl pb-28">
      <DaiDauTrang kieu="gv_chu" cam="yeu-qua" gon tieuDe={lop ? lop.name : tr("Lớp học của tôi", "Mes classes", "My classes")}
        moTa={lop ? [lop.target_exam, lop.description].filter(Boolean).join(". ") : tr("Tạo lớp, gửi mã 6 ký tự hoặc link cho học viên, rồi giao bài từ kho FRACILE.", "Créez une classe, partagez son code ou son lien, puis donnez des devoirs.", "Create a class, share its code or link, then assign work.")}>
        {!id && <button type="button" onClick={() => setSua({})} className={NUT_DAI_CHINH}><Plus size={16} /> {tr("Tạo lớp", "Créer une classe", "Create a class")}</button>}
        {lop && <button type="button" onClick={() => setGiao(lop.id)} className={NUT_DAI_CHINH}><ClipboardList size={16} /> {tr("Giao bài cho lớp", "Donner un devoir", "Assign work")}</button>}
      </DaiDauTrang>
      <Bao bao={bao} />
      {ds === null ? <Cho /> : id
        ? lop ? <ChiTietLop lop={lop} onSua={() => setSua(lop)} onDoi={tai} /> : <TheTrong Icon={Users} tieuDe={tr("Không tìm thấy lớp này.", "Classe introuvable.", "Class not found.")}><Link to="/professeur/lop" className="font-bold text-primary">{tr("Về danh sách lớp", "Retour aux classes", "Back to classes")}</Link></TheTrong>
        : ds.length === 0 ? (!bao && <TheTrong Icon={Users} tieuDe={tr("Bạn chưa có lớp nào.", "Aucune classe pour l'instant.", "No classes yet.")}>{tr("Bấm « Tạo lớp » để nhận mã mời.", "Cliquez sur « Créer une classe » pour obtenir un code.", "Click “Create a class” to get an invite code.")}</TheTrong>)
          : (
            <ul className="m-0 mt-5 grid list-none gap-4 p-0 md:grid-cols-2">
              {ds.map((l) => (
                <li key={l.id} className={`${THE_NEN} grid gap-3 p-5`}>
                  <div className="flex items-start gap-3">
                    <OMau mau={l.is_active ? MAU_O.xanh : MAU_O.xam} Icon={Users} className="h-11 w-11" />
                    <div className="min-w-0 flex-1">
                      <Link to={`/professeur/lop/${l.id}`} className="text-base font-extrabold text-ink no-underline hover:text-primary">{l.name}</Link>
                      <p className="m-0 mt-0.5 text-xs text-soft">
                        {[l.target_exam, tr(`${l.so_hs} học viên`, `${l.so_hs} élève(s)`, `${l.so_hs} student(s)`), l.cho > 0 && tr(`${l.cho} lời mời đang chờ`, `${l.cho} invitation(s) en attente`, `${l.cho} pending invite(s)`), !l.is_active && tr("đã đóng", "fermée", "closed")].filter(Boolean).join(", ")}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="rounded-xl bg-primary-soft px-3 py-1.5 text-lg font-extrabold tracking-[0.18em] text-primary">{l.join_code}</code>
                    <NutChep chu={linkMoi(l.join_code)}>{tr("Chép link mời", "Copier le lien", "Copy invite link")}</NutChep>
                    <Link to={`/professeur/lop/${l.id}`} className={`${NUT_PHU} no-underline`}>{tr("Mở lớp", "Ouvrir", "Open")}</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
      {sua && <HopLop lop={sua} onDong={dongSua} onXong={(l) => { setSua(null); setBao({ xong: tr(`Đã lưu lớp « ${l.name} », mã ${l.join_code}.`, `Classe « ${l.name} » enregistrée, code ${l.join_code}.`, `Saved “${l.name}”, code ${l.join_code}.`) }); tai(); }} />}
      {giao && <GiaoBai lopSan={giao} dsLop={ds} onDong={dongGiao} onXong={() => { setGiao(null); setBao({ xong: tr("Đã giao bài. Học viên nhận thông báo và thấy hạn nộp trong lịch.", "Devoir envoyé : les élèves sont prévenus et l'échéance est dans leur calendrier.", "Assigned. Students are notified and see the deadline in their calendar.") }); }} />}
    </div>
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
    <Hop tieuDe={lop.id ? tr("Sửa lớp", "Modifier la classe", "Edit class") : tr("Tạo lớp", "Créer une classe", "Create a class")} onDong={onDong}>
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

function ChiTietLop({ lop, onSua, onDoi }) {
  const [hs, setHs] = useState(null);
  const [ten, setTen] = useState("");
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);
  const tai = useCallback(async () => { const r = await goiLop("gv_hs_lop", { p_lop: lop.id }); if (r.ok) setHs(r.ds); else { setHs([]); setBao({ loi: r.thongBao }); } }, [lop.id]);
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
    if (!window.confirm(tr("Tạo mã mới? Mã và link cũ sẽ hết tác dụng ngay.", "Créer un nouveau code ? L'ancien lien cessera de fonctionner.", "Create a new code? The old code and link stop working."))) return;
    const r = await goiLop("gv_doi_ma_lop", { p_lop: lop.id });
    if (r.ok) onDoi(); else setBao({ loi: r.thongBao });
  };
  return (
    <>
      <Link to="/professeur/lop" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-primary no-underline"><ArrowLeft size={15} /> {tr("Mọi lớp", "Toutes les classes", "All classes")}</Link>
      <section className={`${THE_NEN} mb-5 flex flex-wrap items-center gap-3 p-5`}>
        <div className="min-w-[180px] flex-1">
          <p className="m-0 text-xs font-extrabold text-soft">{tr("Mã lớp", "Code de classe", "Class code")}</p>
          <p className="m-0 mt-1 text-3xl font-extrabold tracking-[0.2em] text-primary">{lop.join_code}</p>
          <p className="m-0 mt-1 break-all text-xs text-soft">{linkMoi(lop.join_code)}</p>
        </div>
        <NutChep chu={linkMoi(lop.join_code)}>{tr("Chép link mời", "Copier le lien", "Copy invite link")}</NutChep>
        <button type="button" onClick={doiMa} className={NUT_PHU}><RefreshCw size={15} /> {tr("Đổi mã", "Nouveau code", "New code")}</button>
        <button type="button" onClick={onSua} className={NUT_PHU}><Settings size={15} /> {tr("Sửa lớp", "Modifier", "Edit")}</button>
      </section>
      <section className={`${THE_NEN} p-5`}>
        <DauThe Icon={Users} mau={MAU_O.xanh} tieuDe={tr("Học viên trong lớp", "Élèves de la classe", "Students in this class")} moTa={tr("Bạn chỉ thấy người đã tự vào lớp hoặc đồng ý lời mời.", "Vous ne voyez que les élèves qui ont rejoint la classe.", "You only see students who joined or accepted.")}>
          <form onSubmit={moi} className="flex gap-2 max-sm:w-full">
            <input value={ten} onChange={(e) => setTen(e.target.value)} placeholder="@username" autoComplete="off" aria-label={tr("Mời bằng @tên người dùng", "Inviter par @nom", "Invite by @username")} className={O_NHAP} />
            <button type="submit" disabled={dang} className={NUT}><UserPlus size={15} /> {tr("Mời", "Inviter", "Invite")}</button>
          </form>
        </DauThe>
        <Bao bao={bao} />
        {hs === null ? <Cho /> : hs.length === 0 ? <p className="m-0 mt-3 text-sm text-soft">{tr("Chưa có ai. Gửi link mời phía trên cho học viên.", "Personne encore. Partagez le lien ci-dessus.", "Nobody yet. Share the link above.")}</p> : (
          <ul className="m-0 mt-3 grid list-none gap-0 p-0">
            {hs.map((h) => (
              <li key={h.id} className="flex flex-wrap items-center gap-3 border-0 border-t border-solid border-line py-3">
                <OMau mau={h.status === "invited" ? MAU_O.xam : MAU_O.xanh} className="h-10 w-10"><span className="uppercase">{(h.ten ?? h.username ?? "?").charAt(0)}</span></OMau>
                <div className="min-w-0 flex-1">
                  <p className="m-0 truncate text-sm font-extrabold text-ink">{h.ten ?? `@${h.username}`}</p>
                  <p className="m-0 text-xs text-soft">{h.status === "invited" ? tr("Đã mời, chờ đồng ý", "Invité, en attente", "Invited, waiting")
                    : [h.username && `@${h.username}`, h.level, h.goal, h.hoat_dong_cuoi ? tr(`học lần cuối ${ngayGio(h.hoat_dong_cuoi)}`, `dernière activité ${ngayGio(h.hoat_dong_cuoi)}`, `last active ${ngayGio(h.hoat_dong_cuoi)}`) : tr("chưa có hoạt động", "aucune activité", "no activity yet")].filter(Boolean).join(", ")}</p>
                </div>
                <button type="button" onClick={() => xoa(h)} aria-label={tr("Đưa ra khỏi lớp", "Retirer", "Remove")} className="grid h-10 w-10 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-soft hover:bg-danger-soft hover:text-danger"><UserMinus size={17} /></button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
