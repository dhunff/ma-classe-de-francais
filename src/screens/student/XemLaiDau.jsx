import React, { useEffect, useState } from "react";
import { Check, XCircle, Repeat, ArrowRight, ListChecks } from "lucide-react";
import { xemLaiThachDau } from "../../shared/thachDau.js";
import { tr } from "../../shared/i18n.jsx";
import { phat } from "../../shared/amThanh.js";
import { Leon } from "../../shared/leon.jsx";
import { choTrong } from "../../shared/choTrong.jsx";
import { MAU_BO, hinhBo } from "../../shared/mauBo.js";
import { KhungDau, MatDe, OChon, NUT_CHINH, NUT_PHU } from "./matDau.jsx";

/* Xem lại một trận Thách đấu + làm lại câu sai (15/10, theo chủ dự án).
 *
 * Dữ liệu từ xem_lai_thach_dau (migration 147), chỉ mở khi người xem ĐÃ NỘP.
 * Vòng làm lại là LUYỆN TẬP: chấm ngay trong trình duyệt bằng đáp án vừa nhận,
 * KHÔNG gửi gì lên máy chủ, không đổi kết quả trận. */
const tronNgauNhien = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

function LamLai({ ds, hinh, onXong }) {
  const [i, setI] = useState(0);
  const [chon, setChon] = useState(null);
  const [kq, setKq] = useState([]);          // [{ cau, dung }]
  const cau = ds[i];

  if (!cau) {
    const dung = kq.filter((x) => x.dung).length;
    const conSai = kq.filter((x) => !x.dung).map((x) => x.cau);
    return (
      <div className="mcf-cau-vao m-auto flex w-full max-w-md flex-col items-center gap-3 text-center">
        <Leon cam={conSai.length ? "co-len" : "yeah"} size={120} className="mcf-nay" />
        <p className="m-0 text-4xl font-extrabold tabular-nums text-ink">{dung}<span className="text-xl text-soft">/{kq.length}</span></p>
        <p className="m-0 text-sm text-soft">{conSai.length
          ? tr(`Còn ${conSai.length} câu chưa đúng. Thử lại nhé!`, `Encore ${conSai.length} question(s) à revoir. Réessaie !`, `${conSai.length} still wrong. Try again!`)
          : tr("Bạn đã làm đúng hết các câu sai. Tuyệt vời!", "Tu as tout corrigé. Bravo !", "You fixed them all. Great job!")}</p>
        <div className="flex flex-wrap justify-center gap-2">
          {conSai.length > 0 && (
            <button type="button" onClick={() => onXong(conSai)}
              className={NUT_CHINH}>
              <Repeat size={15} /> {tr(`Làm lại ${conSai.length} câu còn sai`, `Refaire les ${conSai.length} restantes`, `Redo ${conSai.length} remaining`)}
            </button>
          )}
          <button type="button" onClick={() => onXong(null)}
            className={NUT_PHU}>
            <ListChecks size={15} /> {tr("Về bảng đáp án", "Retour à la correction", "Back to answers")}
          </button>
        </div>
      </div>
    );
  }

  const bam = (k) => {
    if (chon !== null) return;
    setChon(k);
    phat(k === cau.dapAn ? "dung" : "sai");
    setKq((x) => [...x, { cau, dung: k === cau.dapAn }]);
  };

  return (
    <div key={i} className="mcf-cau-vao my-auto flex flex-col gap-5">
      <p className="m-0 text-center text-sm font-bold tabular-nums text-soft">{tr("Làm lại câu sai", "Refaire les erreurs", "Redo mistakes")} {i + 1}/{ds.length}</p>
      <MatDe cau={cau} hinh={hinh} className="min-h-[12rem]" nhan={cau.chieu === "nghia" ? tr("Từ này nghĩa là gì?", "Que veut dire ce mot ?", "What does this mean?") : tr("Tiếng Pháp nói thế nào?", "Comment dit-on en français ?", "How do you say it in French?")} />
      <div className="grid gap-2.5 sm:grid-cols-2">
        {cau.luaChon.map((p, k) => {
          const kieu = chon === null ? "" : k === cau.dapAn ? "dung" : chon === k ? "sai" : "mo";
          return <OChon key={k} kieu={kieu} onClick={() => bam(k)} lang={cau.chieu === "nghia" ? "vi" : "fr"} so={kieu === "dung" ? <Check size={15} strokeWidth={3} /> : kieu === "sai" ? <XCircle size={15} /> : k + 1}>{p}</OChon>;
        })}
      </div>
      {chon !== null && (
        <button type="button" onClick={() => { setChon(null); setI(i + 1); }}
          className={NUT_CHINH + " ml-auto"}>
          {i + 1 < ds.length ? tr("Câu tiếp", "Suivante", "Next") : tr("Xem kết quả", "Voir le résultat", "See result")} <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

const MAT_THUONG = { ...MAU_BO.xanh, hinh: hinhBo({}) };

/* `duMau`: chỉ /preview.html dùng (bài làm mẫu, không gọi máy chủ). */
export default function XemLaiDau({ tranId, doi, onDong, duMau, doc = xemLaiThachDau, mat = MAT_THUONG }) {
  const [du, setDu] = useState(undefined);         // undefined tải · {loi} · {cau}
  const [lamLai, setLamLai] = useState(null);      // null | [cau…]
  const [vong, setVong] = useState(0);

  useEffect(() => { let con = true; (duMau ? Promise.resolve(duMau) : doc(tranId)).then((r) => { if (con) setDu(r); }); return () => { con = false; }; }, [tranId, duMau, doc]);

  const cau = du?.cau ?? [];
  const coChon = cau.some((c) => c.chon != null);
  const sai = coChon ? cau.filter((c) => c.chon !== c.dapAn) : cau;
  const dung = coChon ? cau.length - sai.length : null;
  const batDau = (ds) => { phat("batDau"); setVong((v) => v + 1); setLamLai(tronNgauNhien(ds)); };

  return (
    <KhungDau nen={mat.nen} z="z-[65]" onDong={onDong}
      dau={<span className="min-w-0 truncate">{tr("Xem lại bài làm", "Revoir ma copie", "Review my answers")}{doi ? `, ${tr("đấu với", "contre", "vs")} ${doi}` : ""}</span>}
      cuoi={dung != null && <span className="rounded-full bg-surface2 px-3 py-1.5 text-sm font-extrabold tabular-nums">{dung}/{cau.length}</span>}>
        {du === undefined ? (
          <p className="m-auto text-sm text-soft">{tr("Đang tải bài làm…", "Chargement…", "Loading…")}</p>
        ) : du.loi ? (
          <p className="m-auto rounded-2xl bg-danger-soft p-4 text-sm font-semibold text-danger">{du.loi === "CHUA_NOP" ? tr("Bạn cần chơi xong trận này trước khi xem đáp án.", "Termine d'abord ce défi pour voir les réponses.", "Finish this duel before viewing the answers.") : tr("Không tải được bài làm. Thử lại sau.", "Impossible de charger la copie.", "Couldn't load your answers.")}</p>
        ) : lamLai ? (
          <LamLai key={vong} ds={lamLai} hinh={mat.hinh} onXong={(conSai) => (conSai ? batDau(conSai) : setLamLai(null))} />
        ) : (
          <>
            {!coChon && (
              <p className="m-0 mb-4 rounded-2xl bg-warn-soft p-3 text-sm text-ink">{tr("Trận này chơi trước khi có tính năng xem lại nên không còn lưu lựa chọn của bạn; dưới đây là đáp án đúng của từng câu.", "Ce défi date d'avant la correction détaillée : tes choix n'ont pas été conservés. Voici les bonnes réponses.", "This duel predates answer review, so your choices weren't saved. Here are the correct answers.")}</p>
            )}
            <div className="mb-4 flex flex-wrap gap-2">
              {sai.length > 0 && (
                <button type="button" onClick={() => batDau(sai)}
                  className={NUT_CHINH}>
                  <Repeat size={15} /> {coChon ? tr(`Làm lại ${sai.length} câu sai`, `Refaire les ${sai.length} erreurs`, `Redo ${sai.length} mistakes`) : tr("Luyện lại cả đề", "Rejouer tout le défi", "Practice the whole duel")}
                </button>
              )}
              {coChon && sai.length === 0 && <p className="m-0 rounded-2xl bg-ok-soft px-4 py-2.5 text-sm font-bold text-ok">{tr("Bạn đúng hết cả trận!", "Sans faute !", "All correct!")}</p>}
            </div>
            <ol className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
              {cau.map((c, k) => {
                const dungCau = coChon ? c.chon === c.dapAn : null;
                return (
                  <li key={k} className="flex min-w-0 gap-3 rounded-2xl bg-surface p-4 shadow-sm">
                    <span className={"grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-extrabold " + (dungCau ? "bg-ok text-white" : dungCau === false ? "bg-danger text-white" : "bg-surface2 text-soft")}>
                      {dungCau ? <Check size={15} strokeWidth={3} aria-label={tr("Đúng", "Juste", "Correct")} /> : dungCau === false ? <XCircle size={15} aria-label={tr("Sai", "Faux", "Wrong")} /> : k + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg font-extrabold leading-snug text-ink" lang={c.chieu === "nghia" ? "fr" : "vi"}>{choTrong(c.de)}</span>
                      <span className="mt-0.5 block text-[15px] font-semibold text-ink" lang={c.chieu === "nghia" ? "vi" : "fr"}>{c.luaChon[c.dapAn]}</span>
                      {dungCau === false && <span className="mt-1 block text-sm text-danger">{tr("Bạn chọn", "Votre réponse", "You chose")}: {c.chon == null ? tr("(bỏ trống)", "(sans réponse)", "(no answer)") : c.luaChon[c.chon]}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </>
        )}
    </KhungDau>
  );
}
