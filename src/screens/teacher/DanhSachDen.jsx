import React, { useEffect, useState } from "react";
import { Ban, Loader2, Unlock, ShieldCheck } from "lucide-react";
import { supabase } from "../../storageShim.js";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang from "../../shared/DaiDauTrang.jsx";
import { THE_NEN, MAU_O, TheTrong } from "../../shared/TheNoiDung.jsx";
import { O_TimNhanh } from "../../shared/TheQuanTri.jsx";
import { khongDau } from "./bangDungChung.jsx";

/* « Danh sách đen » (09/11, migration 197, theo chủ dự án).
 *
 * Giáo viên nhập email để chặn đăng nhập. Chặn ở tầng xác thực của Supabase (banned_until), nên
 * mọi cách đăng nhập đều bị từ chối, phiên đang mở bị xoá, và email đó không đăng ký lại được.
 * Không chặn được tài khoản giáo viên. Bỏ chặn thì người đó đăng nhập lại bình thường, dữ liệu
 * học tập vẫn nguyên (chặn không xoá gì).
 * `thu`: danh sách dựng sẵn cho /preview.html (không gọi mạng). */

const LOI = {
  SAI_DU_LIEU: () => tr("Email không hợp lệ.", "Adresse e-mail invalide.", "Invalid email."),
  KHONG_CHAN_CHINH_MINH: () => tr("Không thể chặn chính tài khoản của bạn.", "Impossible de bloquer votre propre compte.", "You can't block your own account."),
  KHONG_CHAN_GIAO_VIEN: () => tr("Không chặn được tài khoản giáo viên.", "Impossible de bloquer un compte enseignant.", "Teacher accounts can't be blocked."),
  CHI_GIAO_VIEN: () => tr("Chỉ giáo viên mới dùng được mục này.", "Réservé aux enseignants.", "Teachers only."),
};
const dichLoi = (e) => {
  const ma = Object.keys(LOI).find((k) => String(e?.message ?? "").includes(k));
  return ma ? LOI[ma]() : (e?.message ?? tr("Không thực hiện được.", "Action impossible.", "Could not do that."));
};

export default function DanhSachDen({ thu }) {
  const [ds, setDs] = useState(thu ?? null);
  const [email, setEmail] = useState("");
  const [lyDo, setLyDo] = useState("");
  const [dang, setDang] = useState(null);   // "chan" | id đang bỏ chặn
  const [loi, setLoi] = useState("");
  const [baoXong, setBaoXong] = useState("");
  const [tim, setTim] = useState("");

  const tai = async () => {
    if (thu) return;
    const { data, error } = await supabase.from("danh_sach_den").select("id, email, user_id, ly_do, chan_luc").order("chan_luc", { ascending: false });
    if (error) { setLoi(error.message); setDs([]); return; }
    setDs(data ?? []);
  };
  useEffect(() => { tai(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const chan = async (e) => {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { setLoi(LOI.SAI_DU_LIEU()); return; }
    if (!window.confirm(tr(`Chặn đăng nhập ${em}? Người này bị đăng xuất và không vào được nữa cho tới khi bạn bỏ chặn.`, `Bloquer ${em} ? La personne sera déconnectée jusqu'au déblocage.`, `Block ${em}? They will be signed out until you unblock them.`))) return;
    setDang("chan"); setLoi(""); setBaoXong("");
    const { data, error } = thu ? { data: { ok: true, co_tai_khoan: true } } : await supabase.rpc("chan_tai_khoan", { p_email: em, p_ly_do: lyDo.trim() });
    setDang(null);
    if (error || !data?.ok) { setLoi(dichLoi(error)); return; }
    setBaoXong(data.co_tai_khoan
      ? tr(`Đã chặn ${em}. Các phiên đang mở đã bị xoá.`, `${em} est bloqué. Ses sessions ont été fermées.`, `${em} is blocked. Their sessions were closed.`)
      : tr(`Đã chặn ${em}. Email này chưa có tài khoản và sẽ không đăng ký được.`, `${em} est bloqué. Aucun compte n'existe ; l'inscription sera refusée.`, `${em} is blocked. No account exists yet; sign-up will be refused.`));
    setEmail(""); setLyDo("");
    if (thu) setDs((x) => [{ id: Date.now(), email: em, user_id: "x", ly_do: lyDo.trim(), chan_luc: new Date().toISOString() }, ...(x ?? [])]);
    else tai();
  };

  const boChan = async (r) => {
    if (!window.confirm(tr(`Bỏ chặn ${r.email}?`, `Débloquer ${r.email} ?`, `Unblock ${r.email}?`))) return;
    setDang(r.id); setLoi(""); setBaoXong("");
    const { data, error } = thu ? { data: { ok: true } } : await supabase.rpc("bo_chan_tai_khoan", { p_id: r.id });
    setDang(null);
    if (error || !data?.ok) { setLoi(dichLoi(error)); return; }
    setBaoXong(tr(`Đã bỏ chặn ${r.email}.`, `${r.email} est débloqué.`, `${r.email} is unblocked.`));
    if (thu) setDs((x) => x.filter((y) => y.id !== r.id)); else tai();
  };

  /* Ô tìm chỉ hiện khi danh sách dài; ẩn đi thì chữ đã gõ cũng thôi lọc. */
  const coTim = (ds?.length ?? 0) > 5;
  const k = coTim ? khongDau(tim.trim()) : "";
  const loc = (ds ?? []).filter((r) => !k || khongDau(`${r.email} ${r.ly_do ?? ""}`).includes(k));

  return (
    <div className="mx-auto max-w-5xl pb-16">
      <DaiDauTrang kieu="gv_chan" cam="hum" gon tieuDe={tr("Danh sách đen", "Liste noire", "Blocklist")}
        moTa={tr("Email trong danh sách không đăng nhập được, kể cả bằng Google, và không đăng ký tài khoản mới được. Dữ liệu học tập của người đó vẫn giữ nguyên.", "Les adresses listées ne peuvent ni se connecter (Google compris) ni créer de compte. Leurs données sont conservées.", "Listed emails can't sign in (Google included) or create an account. Their data is kept.")} />

      <form onSubmit={chan} className={`${THE_NEN} p-4`}>
        <h2 className="m-0 mb-2.5 flex items-center gap-1.5 text-sm font-extrabold text-ink"><Ban size={15} aria-hidden className="text-danger" /> {tr("Chặn một email", "Bloquer une adresse", "Block an email")}</h2>
        <div className="grid grid-cols-1 items-end gap-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_auto]">
          <label className="grid min-w-0 gap-1">
            <span className="text-xs font-bold text-soft">Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ten@vidu.com" autoComplete="off"
              className="h-10 w-full min-w-0 rounded-xl border border-solid border-line bg-surface2 px-3 font-sans text-sm text-ink outline-none focus:border-primary" />
          </label>
          <label className="grid min-w-0 gap-1">
            <span className="text-xs font-bold text-soft">{tr("Lý do (không bắt buộc, chỉ giáo viên thấy)", "Motif (facultatif, visible des enseignants)", "Reason (optional, teachers only)")}</span>
            <input type="text" value={lyDo} onChange={(e) => setLyDo(e.target.value.slice(0, 500))}
              className="h-10 w-full min-w-0 rounded-xl border border-solid border-line bg-surface2 px-3 font-sans text-sm text-ink outline-none focus:border-primary" />
          </label>
          <button type="submit" disabled={dang === "chan"}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border-0 bg-danger px-4 font-sans text-sm font-extrabold text-white disabled:opacity-60">
            {dang === "chan" ? <Loader2 size={15} className="mcf-spin" /> : <Ban size={15} />} {tr("Chặn đăng nhập", "Bloquer", "Block sign-in")}
          </button>
        </div>
      </form>

      {loi && <p className="m-0 mt-3 rounded-xl bg-danger-soft p-3 text-sm text-danger">{loi}</p>}
      {baoXong && <p className="m-0 mt-3 rounded-xl bg-ok-soft p-3 text-sm text-ok">{baoXong}</p>}

      {ds === null ? <p className="m-0 mt-6 text-sm text-soft">{tr("Đang tải…", "Chargement…", "Loading…")}</p>
        : ds.length === 0 ? <TheTrong Icon={ShieldCheck} tieuDe={tr("Chưa chặn email nào.", "Aucune adresse bloquée.", "No blocked emails.")} />
        : (
          <>
            {coTim && <O_TimNhanh value={tim} onChange={setTim} placeholder={tr("Tìm theo email hoặc lý do…", "Chercher par e-mail ou motif…", "Search by email or reason…")} className="mt-4 w-full sm:w-80" />}
            {loc.length === 0 && <p className="m-0 mt-4 text-sm text-soft">{tr("Không có email nào khớp.", "Aucune adresse ne correspond.", "No matching email.")}</p>}
            <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-2 p-0">
              {loc.map((r) => (
                <li key={r.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-solid border-line bg-surface px-3.5 py-2.5 shadow-sm">
                  <span aria-hidden className={`grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gradient-to-br text-xs font-extrabold uppercase text-white ${MAU_O.xam}`}>{(r.email || "?").charAt(0)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="m-0 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="min-w-0 max-w-full truncate text-sm font-extrabold text-ink" title={r.email}>{r.email}</span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${r.user_id ? "bg-primary-soft text-primary" : "bg-surface2 text-soft"}`}>{r.user_id ? tr("Có tài khoản", "Compte existant", "Has an account") : tr("Chưa đăng ký", "Pas inscrit", "Not registered")}</span>
                      <span className="shrink-0 text-[11.5px] tabular-nums text-soft">{new Date(r.chan_luc).toLocaleString()}</span>
                    </p>
                    {r.ly_do && <p className="m-0 mt-0.5 line-clamp-2 break-words text-xs text-soft" title={r.ly_do}>{r.ly_do}</p>}
                  </div>
                  <button type="button" onClick={() => boChan(r)} disabled={dang === r.id}
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-solid border-line bg-surface px-3 font-sans text-xs font-bold text-ink hover:border-primary hover:text-primary disabled:opacity-60">
                    {dang === r.id ? <Loader2 size={13} className="mcf-spin" /> : <Unlock size={13} />} {tr("Bỏ chặn", "Débloquer", "Unblock")}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
    </div>
  );
}
