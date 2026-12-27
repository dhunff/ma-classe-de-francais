import React, { useEffect, useState } from "react";
import { Loader2, Mic, PenLine, ShieldAlert, ShieldCheck, Sparkles } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import { stripHtml } from "../../shared/questions.js";
import { duongNghe } from "../../shared/baiNoi.js";
import { rubricCuaPhieu } from "../../shared/grilleRubric.js";
import { GRILLE_PO } from "../../../supabase/functions/_shared/grillePO.js";
import { chiaDoan, chuThuan } from "../../../supabase/functions/_shared/loiViet.js";
import { goiLop, ngayGio, TEN_KY } from "../../shared/kenhLop.js";
import { AnhHs, Bao, Cho, Hong, maTT, Ngan, Nhan, NUT, NUT_PHU, O_NHAP, so, THE, useDoc, VienTT } from "./chung.jsx";

/* Ngăn chấm (27/12): trái là bài làm (bài viết, bản ghi, hội thoại với giám khảo AI), phải là điểm AI theo từng tiêu chí,
 * dưới cùng là lời phê và điểm của thầy cô. Mọi thứ do gv_bai_lam trả, chỉ bài của chính thầy cô giao. */
export default function ChamBai({ bai, hs, onDong, onLuu }) {
  const [d, tai] = useDoc(() => goiLop("gv_bai_lam", { p_id: bai, p_hs: hs }));
  const h = d?.hs, b = d?.bai;
  return (
    <Ngan rong="max-w-6xl" onDong={onDong} tieuDe={b?.title ?? tr("Bài làm", "Travail", "Submission")}
      phu={h && <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1"><span className="inline-flex items-center gap-2 font-bold text-ink"><AnhHs h={h} size={26} />{h.ten}</span><VienTT ma={maTT(d.tt, b.due_at)} />{d.tt?.luc && <span>{ngayGio(d.tt.luc)}</span>}</span>}>
      {!d ? <Cho /> : !d.ok ? <Hong d={d} onLai={tai} /> : (
        <div className="grid gap-5">
          <GiamSat g={d.giam_sat} batBuoc={b?.mode === "giam_sat"} />
          <BaiLam d={d} />
          <NhanXet key={`${bai}${hs}`} bai={bai} hs={hs} d={d} onLuu={onLuu} />
        </div>)}
    </Ngan>
  );
}

function GiamSat({ g, batBuoc }) {
  if (!g) return null;
  if (g.che_do !== "cuc_cang") return batBuoc ? <p className="m-0 flex items-center gap-2 rounded-2xl bg-warn-soft p-4 text-sm font-semibold text-warn"><ShieldAlert size={18} className="shrink-0" />{tr("Lượt thi này không ở Phòng thi giám sát.", "Passé hors salle surveillée.", "Not taken in the supervised room.")}</p> : null;
  return g.liem_chinh
    ? <p className="m-0 flex items-center gap-2 rounded-2xl bg-ok-soft p-4 text-sm font-semibold text-ok"><ShieldCheck size={18} className="shrink-0" />{tr("Có dấu Liêm chính: thi trong Phòng giám sát, không rời màn hình.", "Sceau d'intégrité : salle surveillée, sans incident.", "Integrity seal: supervised room, no incidents.")}</p>
    : <p className="m-0 flex items-center gap-2 rounded-2xl bg-warn-soft p-4 text-sm font-semibold text-warn"><ShieldAlert size={18} className="shrink-0" />{tr(`Thi trong Phòng giám sát nhưng không có dấu Liêm chính: rời màn hình ${g.su_co} lần${g.tu_nop ? ", hệ thống tự nộp bài" : ""}.`, `Salle surveillée sans sceau : ${g.su_co} sortie(s) d'écran${g.tu_nop ? ", remise automatique" : ""}.`, `Supervised, but no integrity seal: left the screen ${g.su_co} time(s)${g.tu_nop ? ", auto-submitted" : ""}.`)}</p>;
}

/* ── Phiếu AI về một dạng ── mỗi máy chấm trả một khuôn khác nhau (viết DELF, nói DELF, TCF, bài nói luyện tập). */
const gop = (diem) => (diem && typeof diem === "object" ? Object.values(diem).reduce((n, x) => n + (Number(x) || 0), 0) : diem);
const phieuViet = (ai, cap) => {
  if (!ai) return null;
  const r = Object.fromEntries((/^(A1|A2|B1|B2|C1)$/.test(cap ?? "") ? rubricCuaPhieu(cap, ai.tieu_chi).criteria : []).map((c) => [c.id, c]));
  return { tong: ai.tong, max: ai.tong_toi_da ?? 25, tq: ai.tong_quat, loi: ai.loi, muc: Object.entries(ai.tieu_chi ?? {}).map(([id, t]) => ({ id, ten: tr(r[id]?.name, r[id]?.name_fr, r[id]?.name_fr) ?? id, diem: t.diem, max: r[id]?.max_score, ly: t.nhan_xet || t.can_cai_thien || t.diem_manh })) };
};
const phieuNoi = (ai, cap, diem) => {
  if (!ai && diem == null) return null;
  const tc = GRILLE_PO[cap]?.criteres ?? [];
  return { tong: diem ?? gop(ai?.diem), max: 25, tq: ai?.tong_quat, loi: ai?.loi, muc: tc.filter((c) => ai?.diem?.[c.id] != null).map((c) => ({ id: c.id, ten: tr(c.vi?.replace(/\.$/, ""), c.label, c.label), diem: ai.diem[c.id], max: c.max, ly: ai.ly_do?.[c.id] })) };
};
const phieuTcf = (t) => ({ tong: t.diem, max: 20, cap: t.cap, nclc: t.nclc, tq: t.ai?.tong_quat, loi: t.ai?.loi, muc: (t.ai?.taches ?? []).map((x) => ({ id: x.so, ten: `Tâche ${x.so}`, chu: x.niveau === "non_realisee" ? tr("Không làm", "Non réalisée", "Not done") : x.niveau, ly: [x.linguistique, x.pragmatique, x.sociolinguistique].filter(Boolean).join(" ") })) });

function PhieuAI({ p }) {
  if (!p) return <div className={`${THE} p-5 text-sm leading-relaxed text-soft`}>{tr("AI chưa chấm bài này. Thầy cô vẫn nhận xét và cho điểm được.", "Pas de correction IA. Vous pouvez noter vous-même.", "No AI marking yet. You can still comment and score.")}</div>;
  return (
    <div className={`${THE} p-5`}>
      <p className="m-0 flex items-baseline justify-between gap-3"><span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink"><Sparkles size={15} className="text-primary" /> {tr("AI chấm sơ bộ", "Prénotation IA", "AI pre-marking")}</span>
        {p.tong != null && <span className="text-2xl font-extrabold tabular-nums text-ink">{so(p.tong)}<span className="text-base text-soft">/{so(p.max)}</span></span>}</p>
      {(p.cap || p.nclc > 0) && <p className="m-0 mt-1 text-sm font-bold text-primary">{[p.cap, p.nclc > 0 && `NCLC ${p.nclc}`].filter(Boolean).join(", ")}</p>}
      {p.muc?.length > 0 && <ul className="m-0 mt-3 grid list-none gap-3 p-0">{p.muc.map((m) => (
        <li key={m.id}>
          <p className="m-0 flex justify-between gap-3 text-sm font-bold text-ink"><span>{m.ten}</span><span className="shrink-0 tabular-nums">{m.chu ?? (m.max ? `${so(m.diem)}/${so(m.max)}` : so(m.diem))}</span></p>
          {m.max > 0 && <span aria-hidden className="mt-1 block h-1.5 overflow-hidden rounded-full bg-surface2"><span className="block h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (100 * m.diem) / m.max)}%` }} /></span>}
          {m.ly && <p className="m-0 mt-1 text-sm leading-relaxed text-soft">{m.ly}</p>}
        </li>))}</ul>}
      {typeof p.tq === "string" && p.tq && <p className="m-0 mt-4 border-0 border-t border-solid border-line pt-3 text-sm leading-relaxed text-ink">{p.tq}</p>}
      {p.loi?.length > 0 && <details className="mt-3"><summary className="cursor-pointer text-sm font-bold text-primary">{tr("Lỗi AI tìm thấy", "Erreurs relevées", "Errors found")}</summary>
        <ul className="m-0 mt-2 grid list-none gap-2 p-0">{p.loi.map((l, i) => <li key={i} className="text-sm leading-relaxed"><span lang="fr"><s className="text-danger">{l.trich}</s> <b className="text-ok">{l.sua}</b></span>{l.giai_thich && <span className="block text-soft">{l.giai_thich}</span>}</li>)}</ul></details>}
    </div>
  );
}
const HaiCot = ({ trai, phai }) => <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"><div className="grid min-w-0 gap-4">{trai}</div><div className="grid min-w-0 gap-4">{phai}</div></div>;
const Muc = ({ ten, luc, diem, children }) => <section><h3 className="m-0 mb-2 flex flex-wrap items-baseline gap-x-3 text-base font-extrabold text-ink"><span>{ten}</span>{diem && <span className="tabular-nums text-primary">{diem}</span>}{luc && <span className="text-xs font-medium text-soft">{ngayGio(luc)}</span>}</h3>{children}</section>;

const chuTraLoi = (raw) => (raw == null || raw === "" ? null : typeof raw === "string" ? raw : typeof raw === "number" ? String.fromCharCode(65 + raw) : typeof raw?.text === "string" ? raw.text : null);
function BaiViet({ c, van }) {
  const doan = chiaDoan(chuThuan(van), c.ai?.loi);
  return (
    <article className={`${THE} p-5`}>
      <p lang="fr" className="m-0 mb-3 border-0 border-b border-solid border-line pb-3 text-sm leading-relaxed text-soft">{stripHtml(c.de ?? "").slice(0, 900)}</p>
      <p lang="fr" className="m-0 whitespace-pre-wrap text-[15px] leading-7 text-ink">{doan.map((x, i) => (x.loi === undefined ? <React.Fragment key={i}>{x.chu}</React.Fragment> : <mark key={i} title={c.ai.loi[x.loi]?.sua} className="rounded bg-danger-soft px-0.5 text-danger">{x.chu}</mark>))}</p>
    </article>
  );
}
function CauNgan({ cau }) {
  return (
    <ol className={`${THE} m-0 list-none px-5 py-2`}>{cau.map((c, i) => { const tl = chuTraLoi(c.raw); return (
      <li key={c.id} className="border-0 border-t border-solid border-line py-3 text-sm first:border-t-0">
        <p lang="fr" className="m-0 font-semibold leading-relaxed text-ink">{i + 1}. {stripHtml(c.de ?? "").slice(0, 400)}</p>
        <p className={`m-0 mt-1 whitespace-pre-wrap font-bold leading-relaxed ${c.dung ? "text-ok" : c.dung === false ? "text-danger" : "text-ink"}`}>{tl ?? (c.raw == null || c.raw === "" ? tr("Bỏ trống", "Sans réponse", "Blank") : tr("Đã trả lời", "Répondu", "Answered"))}{c.dung != null && c.raw != null && c.raw !== "" && <span className="font-medium"> ({c.dung ? tr("đúng", "juste", "correct") : tr("sai", "faux", "wrong")})</span>}</p>
      </li>); })}</ol>
  );
}
function GhiAm({ g }) {
  const [url, setUrl] = useState(null);
  const kq = g.ai?.ket_qua;
  return (
    <li className="border-0 border-t border-solid border-line py-3 text-sm first:border-t-0 first:pt-0">
      {url ? <audio controls autoPlay src={url} className="h-11 w-full" /> : <button type="button" onClick={async () => setUrl((await duongNghe(g.path)) ?? false)} className={NUT_PHU}><Mic size={15} /> {tr("Nghe bản ghi", "Écouter", "Listen")} {ngayGio(g.luc)}</button>}
      {url === false && <p role="alert" className="m-0 mt-2 font-semibold text-danger">{tr("Không mở được bản ghi.", "Enregistrement introuvable.", "Couldn't open the recording.")}</p>}
      {g.ai?.chep_loi && <p lang="fr" className="m-0 mt-2 whitespace-pre-wrap text-[15px] leading-7 text-ink">{g.ai.chep_loi}</p>}
      {kq && <div className="mt-2 rounded-xl bg-primary-soft p-3 leading-relaxed text-ink">{typeof kq.diem === "number" && <b className="tabular-nums">AI {so(kq.diem)}/10. </b>}{kq.tong_quat ?? kq.nhan_xet}</div>}
    </li>
  );
}
const TheGhiAm = ({ ds }) => ds.length > 0 && <div className={`${THE} p-5`}><p className="m-0 mb-3 text-sm font-extrabold text-ink">{tr("Bản ghi âm", "Enregistrements", "Recordings")}</p><ul className="m-0 list-none p-0">{ds.map((g) => <GhiAm key={g.path} g={g} />)}</ul></div>;
function HoiThoai({ ds }) {
  const co = ds.filter((p) => p.luot?.length);
  if (!co.length) return null;
  return co.map((p) => (
    <div key={p.id} className={`${THE} p-5`}>
      <p className="m-0 mb-3 text-sm font-extrabold text-ink">{tr("Hội thoại với Giám khảo AI", "Échange avec l'examinateur IA", "Conversation with the AI examiner")}</p>
      <ul lang="fr" className="m-0 grid list-none gap-2.5 p-0">{p.luot.map((l, i) => (
        <li key={i} className={`max-w-[88%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed text-ink ${l.ai === "gk" ? "justify-self-start rounded-bl-md bg-surface2" : "justify-self-end rounded-br-md bg-primary-soft"}`}><span className="sr-only">{l.ai === "gk" ? "Examinateur : " : "Candidat : "}</span>{l.chu}</li>))}</ul>
    </div>));
}

function BaiLam({ d }) {
  const { phan, ghi_am: am, doi_thoai: dt = [], bai } = d;
  if (!phan.length && !am.length && !dt.length) return <p className={`${THE} m-0 p-5 text-sm text-soft`}>{d.tt?.xong ? (bai?.loai === "ngu_phap" ? tr("Bài ngữ pháp chỉ lưu điểm, không lưu từng câu trả lời.", "La grammaire n'enregistre que la note.", "Grammar lessons only store the score.") : tr("Chỉ có điểm, chưa có chi tiết từng câu.", "Seule la note est disponible.", "Only the score is available.")) : tr("Học viên chưa nộp bài này.", "L'élève n'a pas encore rendu ce travail.", "Nothing submitted yet.")}</p>;
  /* Bản ghi và hội thoại đi với phần Nói; đề không có phần Nói đã nộp thì để thành mục riêng. */
  const noi = phan.find((p) => p.code === "PO" || p.po || (p.tcf && !p.cau.some((c) => c.type === "open" && chuTraLoi(c.raw))));
  const phieuCuaNoi = (p) => {
    const k = dt.filter((x) => x.ket_qua?.diem != null);
    return p?.tcf ? phieuTcf(p.tcf) : p?.po ? phieuNoi(p.po.ai, p.po.cap, p.po.diem) : k.length === 1 ? { ...phieuNoi(k[0].ket_qua, k[0].cap), tong: k[0].ket_qua.tong ?? gop(k[0].ket_qua.diem), max: (GRILLE_PO[k[0].cap]?.criteres ?? []).filter((c) => k[0].ket_qua.diem[c.id] != null).reduce((n, c) => n + c.max, 0) || 25 } : null;
  };
  return (
    <>
      {phan.map((p) => {
        const viet = p.cau.filter((c) => c.type === "open" && chuTraLoi(c.raw)), ngan = p.cau.filter((c) => c.type !== "open");
        const ten = p.code && bai?.loai === "de" ? `${TEN_KY()[p.code] ?? p.code} : ${p.title}` : p.title;
        return (
          <Muc key={p.attempt_id} ten={ten} luc={p.finished_at} diem={p.max > 0 && ngan.length > 0 ? `${so(p.score)}/${so(p.max)}` : null}>
            {p === noi ? <HaiCot trai={<><TheGhiAm ds={am} /><HoiThoai ds={dt} />{!am.length && !dt.length && <p className={`${THE} m-0 p-5 text-sm text-soft`}>{tr("Không có bản ghi cho phần này.", "Aucun enregistrement.", "No recording for this part.")}</p>}</>} phai={<PhieuAI p={phieuCuaNoi(p)} />} />
              : <div className="grid gap-4">
                {viet.length > 0 && <HaiCot trai={viet.map((c) => <BaiViet key={c.id} c={c} van={chuTraLoi(c.raw)} />)} phai={p.tcf ? <PhieuAI p={phieuTcf(p.tcf)} /> : viet.map((c) => <PhieuAI key={c.id} p={phieuViet(c.ai, p.level)} />)} />}
                {ngan.length > 0 && <CauNgan cau={ngan} />}
              </div>}
          </Muc>);
      })}
      {!noi && (am.length > 0 || dt.length > 0) && <Muc ten={tr("Phần nói", "Oral", "Speaking")}><HaiCot trai={<><TheGhiAm ds={am} /><HoiThoai ds={dt} /></>} phai={phieuCuaNoi(null) ? <PhieuAI p={phieuCuaNoi(null)} /> : !am.some((g) => g.ai?.ket_qua) && <PhieuAI p={null} />} /></Muc>}
    </>
  );
}

function NhanXet({ bai, hs, d, onLuu }) {
  const nx = d.nhan_xet;
  const [chu, setChu] = useState(nx?.teacher_feedback ?? "");
  const [diem, setDiem] = useState(nx?.teacher_override_score ?? "");
  const [max, setMax] = useState(nx?.teacher_override_max ?? (d.diem_phan?.length === 1 ? d.diem_phan[0].tong : d.tt?.tong || 25));
  const [dang, setDang] = useState(false);
  const [bao, setBao] = useState(null);
  useEffect(() => { if (bao?.xong) { const t = setTimeout(() => setBao(null), 6000); return () => clearTimeout(t); } return undefined; }, [bao]);
  const luu = async (e) => {
    e.preventDefault(); if (dang) return;
    const s = (x) => Number(String(x).replace(",", "."));
    const dd = String(diem).trim() === "" ? null : s(diem);
    if (dd !== null && !(Number.isFinite(dd) && s(max) > 0)) { setBao({ loi: tr("Điểm và thang điểm phải là con số.", "La note et le barème doivent être des nombres.", "Score and maximum must be numbers.") }); return; }
    setDang(true); setBao(null);
    const r = await goiLop("gv_nhan_xet", { p_id: bai, p_hs: hs, p_feedback: chu, p_score: dd, p_max: dd === null ? null : s(max) });
    setDang(false);
    if (r.ok) { setBao({ xong: tr("Đã gửi. Học viên nhận được thông báo.", "Envoyé, l'élève est prévenu.", "Sent. The student has been notified.") }); onLuu(); } else setBao({ loi: r.thongBao });
  };
  return (
    <form onSubmit={luu} className="grid gap-4 rounded-3xl border-2 border-solid border-primary/40 bg-surface p-5">
      <label className="grid gap-2"><span className="inline-flex items-center gap-2 text-base font-extrabold text-ink"><PenLine size={17} className="text-primary" /> {tr("Lời phê của Thầy/Cô", "Appréciation du professeur", "Teacher's comments")}</span>
        <textarea rows={4} maxLength={4000} value={chu} onChange={(e) => setChu(e.target.value)} className={O_NHAP} /></label>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Nhan ten={tr("Chỉnh lại điểm (nếu muốn)", "Corriger la note (facultatif)", "Adjust the score (optional)")}>
          <span className="flex items-center gap-2 text-sm font-bold text-ink"><input inputMode="decimal" value={diem} onChange={(e) => setDiem(e.target.value)} className={`${O_NHAP} !w-20`} />/<input inputMode="decimal" aria-label={tr("Thang điểm", "Barème", "Out of")} value={max} onChange={(e) => setMax(e.target.value)} className={`${O_NHAP} !w-20`} /></span>
        </Nhan>
        <button type="submit" disabled={dang} className={NUT}>{dang && <Loader2 size={15} className="mcf-spin" />}{tr("Lưu và gửi cho học viên", "Enregistrer et envoyer", "Save and send")}</button>
      </div>
      <Bao bao={bao} />
    </form>
  );
}
