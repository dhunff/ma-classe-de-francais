import React, { useState } from "react";
import { tr } from "../i18n.jsx";
import { NutNghe } from "../docCau.jsx";
import { Mic } from "lucide-react";
import { KhungDang, NutTiep, ChamTienDo, KhungDe } from "./chung.jsx";
import { MAU_O } from "../TheNoiDung.jsx";
import { bienThe } from "./phanTichBang.js";
import { LuotNoi } from "../../screens/student/noiTuVung.jsx";

/* Dạng 8, nói theo: chỉ có khi đã đăng nhập, trình duyệt có bộ nhận giọng (Web Speech API) và học
 * sinh chưa tắt phần nói ở « Học từ vựng » (BaiNho kiểm). Dùng lại lượt nói của « Học từ vựng »
 * (noiTuVung.jsx: soCau, không dấu, gần theo âm và gần đúng theo âm (_shared/giongAm.js), đạt từ 70 %, không hiện điểm). Không dùng
 * cham-phat-am vì PhatAm cần câu có audio mẫu trong cau_luyen và trừ hạn mức 20 lượt/ngày.
 * Không bắt buộc: « Bỏ qua » luôn có, và nói chưa đạt KHÔNG tính là sai (máy nhận giọng hay nghe nhầm). */
export default function NoiTheo({ tu, onXong, hoiLai }) {
  const [k, setK] = useState(0);
  const [xong, setXong] = useState(null);
  const t = tu[k];
  const tiep = () => { if (k + 1 >= tu.length) onXong([]); else { setXong(null); setK(k + 1); } };
  return (
    <KhungDang Icon={Mic} mau={MAU_O.cam} ten={tr("Nói theo", "Répétez", "Say it")} hoiLai={hoiLai}
      huongDan={tr("Nghe mẫu rồi đọc to từ này. Không tiện nói thì bấm « Bỏ qua ».", "Écoutez puis dites le mot à voix haute. Sinon, passez.", "Listen, then say the word aloud. Or skip.")}>
      <ChamTienDo tong={tu.length} dang={k} />
      <KhungDe><span className="flex items-center gap-1"><span lang="fr" className="text-2xl font-extrabold text-ink">{bienThe(t.phap)[0] || t.phap}</span><NutNghe cau={t.am} lon /></span><span className="text-sm text-soft">{t.nghia}</span></KhungDe>
      <LuotNoi key={k} kieu="tu" mau={bienThe(t.phap)[0] || t.phap} xong={xong} dangMo
        onDat={() => setXong("dat")} onBoQua={() => setXong("bo")} />
      {xong && <NutTiep onClick={tiep} />}
    </KhungDang>
  );
}
