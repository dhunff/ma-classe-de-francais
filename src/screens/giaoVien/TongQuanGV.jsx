import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlarmClock, ArrowRight, BellRing, ClipboardList, FileCheck2, HandCoins, Mic, PenLine, Plus, Users } from "lucide-react";
import { tr } from "../../shared/i18n.jsx";
import DaiDauTrang, { NUT_DAI, NUT_DAI_CHINH } from "../../shared/DaiDauTrang.jsx";
import { DauThe, MAU_O, OMau } from "../../shared/TheNoiDung.jsx";
import { goiLop, ngayGio } from "../../shared/kenhLop.js";
import { AnhHs, Cho, chuDiem, Hong, maTT, NutChep, so, THE, tien, useDoc, VienTT } from "./chung.jsx";

/* Trang chủ của cổng giáo viên (27/12, migration 333). Mọi số do gv_tong_quan tính trên lớp của chính thầy cô; hỏi hỏng
   thì báo, không vẽ số 0. */
const TAI = () => goiLop("gv_tong_quan");
export default function TongQuanGV({ session }) {
  const di = useNavigate();
  const [d, tai] = useDoc(TAI);
  const ten = (session?.displayName || session?.name || "").split("@")[0].trim();
  return (
    <div className="mx-auto max-w-6xl pb-28">
      <DaiDauTrang kieu="gv_cong" cam="hoc" khongDe
        tieuDe={ten ? tr(`Bonjour, Thầy/Cô ${ten}!`, `Bonjour, ${ten} !`, `Bonjour, ${ten}!`) : tr("Bonjour, Thầy/Cô!", "Bonjour !", "Bonjour!")}
        moTa={tr("Hôm nay lớp mình học thế nào?", "Comment va la classe aujourd'hui ?", "How is the class doing today?")}>
        <button type="button" onClick={() => di("/professeur/devoirs?moi=1")} className={NUT_DAI_CHINH}><Plus size={16} /> {tr("Giao bài tập mới", "Nouveau devoir", "New assignment")}</button>
        <button type="button" onClick={() => di("/professeur/classes?moi=1")} className={NUT_DAI}><Plus size={16} /> {tr("Tạo lớp học mới", "Nouvelle classe", "New class")}</button>
      </DaiDauTrang>
      {!d ? <Cho /> : !d.ok ? <Hong d={d} onLai={tai} /> : <NoiDung d={d} />}
    </div>
  );
}

function Kpi({ Icon, mau, nhan, so: s, phu, to, children }) {
  return (
    <section className={`${THE} flex flex-col p-5`}>
      <div className="flex items-start justify-between gap-3">
        <h2 className="m-0 text-sm font-bold leading-snug text-soft">{nhan}</h2>
        <OMau mau={mau} Icon={Icon} className="h-10 w-10 [&>svg]:h-5 [&>svg]:w-5" />
      </div>
      <p className="m-0 mt-1 break-words text-3xl font-extrabold tabular-nums tracking-tight text-ink">{s}</p>
      <p className="m-0 mt-1 text-sm leading-snug text-soft">{phu}</p>
      {children ?? (to && <Link to={to[0]} className="mt-auto inline-flex min-h-8 items-end gap-1 pt-3 text-sm font-extrabold text-primary no-underline hover:underline">{to[1]} <ArrowRight size={14} /></Link>)}
    </section>
  );
}

function NoiDung({ d }) {
  const ds = d.dai_su;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi Icon={Users} mau={MAU_O.xanh} nhan={tr("Học viên trong lớp", "Élèves", "Students")} so={d.so_hs}
          phu={d.so_hs ? tr(`${d.hoat_dong_tuan} người có học trong 7 ngày qua`, `${d.hoat_dong_tuan} actifs ces 7 derniers jours`, `${d.hoat_dong_tuan} active in the last 7 days`) : tr("Gửi mã lớp để học viên vào.", "Partagez le code de classe.", "Share your class code.")}
          to={["/professeur/classes", tr("Xem lớp", "Voir les classes", "See classes")]} />
        <Kpi Icon={ClipboardList} mau={MAU_O.luc} nhan={tr("Bài tập đang mở", "Devoirs en cours", "Open assignments")} so={d.bai_mo}
          phu={d.dung_han == null ? tr("Chưa có bài nào tới hạn để tính tỷ lệ nộp.", "Pas encore d'échéance passée.", "No deadlines passed yet.") : tr(`${d.dung_han}% nộp đúng hạn`, `${d.dung_han} % rendus à temps`, `${d.dung_han}% on time`)}
          to={["/professeur/devoirs", tr("Xem bài đã giao", "Voir les devoirs", "See assignments")]} />
        <Kpi Icon={Mic} mau={MAU_O.tim} nhan={tr("Bài Nói, Viết chờ xem", "Oral et écrit à relire", "Speaking and writing to review")} so={d.cho_xem}
          phu={d.cho_xem ? tr("AI đã chấm sơ bộ, chờ thầy cô nhận xét.", "Prénotés par l'IA, en attente de votre avis.", "AI has pre-marked them; your feedback is next.") : tr("Không còn bài nào chờ.", "Rien en attente.", "Nothing waiting.")}
          to={["/professeur/notes?loc=cho", tr("Mở Sổ điểm", "Ouvrir les notes", "Open gradebook")]} />
        {ds ? (
          <Kpi Icon={HandCoins} mau={MAU_O.cam} nhan={tr("Thưởng Đại sứ tháng này", "Commissions du mois", "Rewards this month")} so={tien(ds.thang)}
            phu={tr(`Rút được: ${tien(ds.available_balance)}`, `Disponible : ${tien(ds.available_balance)}`, `Available: ${tien(ds.available_balance)}`)}>
            <div className="mt-auto pt-3"><NutChep chu={ds.code} className="inline-flex min-h-9 max-w-full cursor-pointer items-center gap-2 rounded-xl border border-dashed border-primary/50 bg-primary-soft px-3 py-1.5 font-sans text-sm font-extrabold tracking-wider text-primary hover:border-primary">{ds.code}</NutChep></div>
          </Kpi>
        ) : <Kpi Icon={HandCoins} mau={MAU_O.xam} nhan={tr("Thưởng Đại sứ", "Commissions", "Rewards")} so={tr("Không có", "Aucune", "None")} phu={tr("Chỉ giáo viên đối tác có mã đại sứ.", "Réservé aux professeurs partenaires.", "Partner teachers only.")} />}
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-5">
        <section className={`${THE} min-w-0 p-5 lg:col-span-3`}>
          <DauThe Icon={FileCheck2} mau={MAU_O.xanh} tieuDe={tr("Bài nộp gần nhất", "Derniers travaux rendus", "Latest submissions")} moTa={tr("Bấm vào một bài để đọc, nghe và nhận xét.", "Cliquez pour lire, écouter et commenter.", "Click one to read, listen and comment.")} />
          {d.nop_gan.length === 0 ? <p className="m-0 text-sm text-soft">{tr("Chưa có bài nộp nào. Giao một bài để bắt đầu.", "Aucun travail rendu pour l'instant.", "Nothing submitted yet. Assign something to start.")}</p> : (
            <ul className="m-0 grid list-none gap-1 p-0">{d.nop_gan.map((x) => <DongNop key={x.bai + x.hs} x={x} />)}</ul>)}
        </section>
        <section className={`${THE} min-w-0 p-5 lg:col-span-2`}>
          <DauThe Icon={BellRing} mau={MAU_O.do} tieuDe={tr("Học viên cần nhắc nhở", "Élèves à relancer", "Students to nudge")} moTa={tr("Trễ hạn, sắp tới hạn, hoặc nghỉ học quá 4 ngày.", "En retard, échéance proche ou 4 jours sans activité.", "Overdue, due soon, or away for over 4 days.")} />
          {d.nhac.length === 0 ? <p className="m-0 text-sm text-soft">{d.so_hs ? tr("Không ai cần nhắc. Cả lớp đang theo kịp.", "Personne à relancer.", "No one needs a nudge.") : tr("Chưa có học viên nào trong lớp.", "Aucun élève pour l'instant.", "No students yet.")}</p> : (
            <ul className="m-0 grid list-none gap-3 p-0">{d.nhac.map((h) => (
              <li key={h.hs} className="flex items-start gap-3">
                <AnhHs h={h} size={36} />
                <div className="min-w-0 flex-1">
                  <p className="m-0 truncate text-sm font-extrabold text-ink">{h.ten}</p>
                  {h.ly_do.slice(0, 2).map((l, i) => <LyDo key={i} l={l} />)}
                </div>
                <NutChep chu={loiNhac(h)}>{tr("Chép lời nhắc", "Copier le rappel", "Copy reminder")}</NutChep>
              </li>))}</ul>)}
        </section>
      </div>
    </>
  );
}

function DongNop({ x }) {
  const diem = x.phan?.length ? x.phan.map((p) => `${p.code ? `${p.code} ` : ""}${so(p.diem)}/${so(p.tong)}`).join(", ") : chuDiem(x.tt);
  const ai = x.phan?.some((p) => p.ai);
  return (
    <li>
      <Link to={`/professeur/notes?bai=${x.bai}&hs=${x.hs}`} className="group flex items-center gap-3 rounded-2xl px-2 py-2.5 text-ink no-underline outline-none hover:bg-surface2 focus-visible:ring-2 focus-visible:ring-primary">
        <AnhHs h={x} size={38} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-extrabold">{x.ten}</span>
          <span className="block truncate text-sm text-soft">{x.title}</span>
          <span className="block text-xs text-soft">{x.tt?.luc && ngayGio(x.tt.luc)}</span>
        </span>
        <span className="grid shrink-0 justify-items-end gap-1">
          {diem && <span className="text-sm font-extrabold tabular-nums">{ai && <span className="mr-1 text-xs font-bold text-soft">AI</span>}{diem}</span>}
          {x.viet_noi && !x.da_xem ? <span className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2.5 py-1 text-xs font-extrabold text-primary"><PenLine size={12} /> {tr("Chờ nhận xét", "À commenter", "Needs feedback")}</span>
            : <VienTT ma={x.tt?.muon ? "muon" : x.tt?.xong ? "nop" : maTT(x.tt, "2999-01-01")} />}
        </span>
      </Link>
    </li>
  );
}

const chuLyDo = (l) => (l.loai === "tre" ? tr(`Trễ hạn « ${l.title} »`, `En retard : « ${l.title} »`, `Overdue: “${l.title}”`)
  : l.loai === "sap_han" ? tr(`Sắp tới hạn « ${l.title} », ${ngayGio(l.luc)}`, `Bientôt : « ${l.title} », ${ngayGio(l.luc)}`, `Due soon: “${l.title}”, ${ngayGio(l.luc)}`)
    : l.luc ? tr(`Nghỉ học từ ${ngayGio(l.luc)}`, `Sans activité depuis ${ngayGio(l.luc)}`, `Away since ${ngayGio(l.luc)}`) : tr("Chưa học buổi nào từ lúc vào lớp", "Aucune activité depuis l'inscription", "No activity since joining"));
const LyDo = ({ l }) => <p className={`m-0 mt-0.5 flex items-start gap-1.5 text-xs leading-snug ${l.loai === "tre" ? "font-bold text-danger" : "text-soft"}`}><AlarmClock size={13} className="mt-px shrink-0" /><span className="min-w-0 break-words">{chuLyDo(l)}</span></p>;

/* Lời nhắc gửi cho học viên nên luôn viết tiếng Việt, thầy cô sửa lại trước khi gửi được. */
const loiNhac = (h) => {
  const b = h.ly_do.find((l) => l.loai !== "nghi");
  const viec = b ? (b.loai === "tre" ? `bài « ${b.title} » đã quá hạn, em làm sớm giúp thầy cô nhé` : `bài « ${b.title} » tới hạn lúc ${ngayGio(b.luc)}, em nhớ nộp đúng giờ nhé`) : "mấy hôm nay chưa thấy em vào học, em dành 15 phút hôm nay cho tiếng Pháp nhé";
  return `Chào ${h.ten}, ${viec}. Vào bài tại: ${window.location.origin}/etudiant/devoirs`;
};
