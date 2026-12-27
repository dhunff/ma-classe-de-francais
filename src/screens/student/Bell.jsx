import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { C, S, LEVEL_COLORS, LEVEL_PASTEL, QTYPES, VF_OPTS } from "../../shared/tokens.js";
import { load, save, del } from "../../shared/storage.js";
import { docThongBao, danhDauDaDoc, docNguoiGui } from "../../shared/notifications.js";
import NotificationDropdown from "./NotificationDropdown.jsx";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../storageShim.js";
import { useT, tr } from "../../shared/i18n.jsx";
import { SKILLS, fmtDate, isLate, exSkills, assignedTo, totalScore } from "../../shared/exercises.js";
import { uid, norm, stripHtml, wordCount, vfOk, fillAccepted, fillOk, autoQ, ordreOk, tableauCells, tableauOk, isQuestionAnswered, getUnansweredQuestionsCount } from "../../shared/questions.js";
import { AVA_COLORS, avaColor, fmtDateFR, fmtDuration, targetedAccounts, fileNameFromUrl, formatLastSeen } from "../../shared/display.js";
import { FloatingLayer, KebabMenu } from "../../shared/ui.jsx";
import { PROFILE_FIELDS, LEVELS_PROFILE, GOALS_PROFILE, emptyProfile, calculateProfileCompletion, validateProfile } from "../../shared/profile.js";
import { OrdreChip, OrdreBlocks, TableauCompare, ConfirmSubmitModal } from "./answers.jsx";
import ReadingPanel from "../../editor/ReadingPanel.jsx";
import RichTextEditor from "../../editor/RichTextEditor.jsx";
import { Bell as BellIcon, BookOpen, GraduationCap, MoreVertical, Pencil, Copy, Trash2, RotateCcw, Image as ImageIcon, X, Phone, Calendar, Target, Briefcase, ChevronLeft, TrendingUp, Clock, CheckCircle } from "lucide-react";
import { BarChart, Bar, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";


/* ================= Notifications bell ================= */
function Bell({ name, exercises, submissions }) {
  const navigate = useNavigate();
  const t = useT();
  const bellRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState({});
  const [annonces, setAnnonces] = useState([]);
  /* Tên + ảnh người gửi cho thông báo « theo dõi » (migration 112). Hỏi lại
     mỗi khi xuất hiện một người gửi chưa biết. */
  const [nguoiGui, setNguoiGui] = useState({});
  useEffect(() => {
    if (annonces.some((n) => n.actorId && !nguoiGui[n.actorId])) docNguoiGui().then(setNguoiGui);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annonces]);
  /* Bắt đầu bằng `true`: lượt đọc đầu tiên chưa xong, và trong quãng đó danh
     sách rỗng KHÔNG có nghĩa là "không có thông báo nào". Hiện "Aucune
     notification" lúc ấy là nói một điều ta chưa biết. */
  const [dangTai, setDangTai] = useState(true);
  useEffect(() => { load(`mcf-seen-${name}`, {}, false).then(setSeen); }, [name]);
  /* 📣 Thông báo của giáo viên — làm mới mỗi 60 giây.
   *
   * Đi qua `docThongBao` chứ không đọc thẳng blob: hàm đó tự chọn giữa bảng
   * `notifications` (migration 053) và khoá cũ `s:mcf-notifs`, nên chỗ này
   * không cần biết migration đã chạy hay chưa. Xem đầu shared/notifications.js.
   *
   * Bỏ lượt trả về nếu component đã gỡ giữa chừng — một cú điều hướng ngay sau
   * khi mở trang để lại một lời hứa đang bay, và setState sau khi gỡ thì React
   * cảnh báo ầm lên trong console. */
  useEffect(() => {
    let con = true;
    const fetchA = () => docThongBao(name).then((ds) => {
      if (!con) return;
      setAnnonces(ds);
      /* Chỉ tắt cờ tải SAU lượt đầu tiên. Những lượt làm mới 60 giây sau đó
         không được bật lại cờ này — nếu bật, cứ mỗi phút bảng thả xuống lại
         nhấp nháy về khung xương trong lúc người dùng đang đọc. */
      setDangTai(false);
    });
    fetchA();
    const t = setInterval(fetchA, 60_000);
    return () => { con = false; clearInterval(t); };
  }, [name]);

  /* ══ REALTIME: thông báo mới hiện ra mà không cần tải lại trang ══
   *
   * Supabase đẩy sự kiện qua WebSocket. Đăng ký một kênh, lọc ngay ở SERVER
   * bằng `filter` — lọc ở client thì mọi thông báo của mọi học sinh đều bay về
   * máy này rồi mới bị bỏ đi, tức là vẫn rò dữ liệu dù màn hình không hiện.
   *
   * Vì sao vẫn GIỮ vòng lặp 60 giây ở trên: WebSocket đứt là chuyện thường —
   * mất mạng, máy ngủ, tab nền bị treo. Realtime làm cho nhanh, vòng lặp làm
   * cho chắc. Bỏ vòng lặp thì một lần đứt kết nối là chuông im lặng vĩnh viễn
   * cho tới khi người dùng tự tải lại trang.
   *
   * `dangTai` KHÔNG bật lại ở đây: dòng mới thêm vào danh sách đã có, không
   * phải một lượt tải mới.
   *
   * Bảng `notifications` phải bật Realtime trong dashboard (Database →
   * Replication) thì kênh này mới nhận được gì. Chưa bật thì không có lỗi nào —
   * chỉ là không bao giờ có sự kiện, và vòng lặp 60 giây vẫn lo phần còn lại.
   * Đó là lý do nó được viết để hỏng THEO HƯỚNG chậm hơn, chứ không phải im. */
  useEffect(() => {
    let kenh = null;
    let con = true;
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      const uid = u?.user?.id;
      if (!uid || !con) return;

      kenh = supabase
        .channel("thong-bao-" + uid)
        .on("postgres_changes",
          { event: "INSERT", schema: "public", table: "notifications",
            filter: `user_id=eq.${uid}` },
          (payload) => {
            const n = payload.new;
            if (!n) return;
            setAnnonces((cu) => {
              /* Chống trùng: vòng lặp 60 giây và realtime có thể mang về cùng
                 một dòng. Không kiểm thì thông báo hiện hai lần. */
              if (cu.some((x) => x.id === n.id)) return cu;
              return [{
                id: n.id, message: n.message, daDoc: !!n.is_read,
                createdAt: new Date(n.created_at).getTime(),
                loai: n.type || "announcement", actorId: n.actor_id || null,
              }, ...cu];
            });
          })
        .subscribe();
    })();

    /* Huỷ đăng ký khi rời trang. Thiếu dòng này thì mỗi lần vào ra để lại một
       kênh còn sống, và sau vài lượt điều hướng một thông báo sinh ra năm bản
       sao trong state. */
    return () => { con = false; if (kenh) supabase.removeChannel(kenh); };
  }, [name]);

  /* ══ `seen` KHÔNG còn quyết định có hiện hay không ══
   *
   * Bản trước lọc danh sách bằng `if (!seen[id])`, và `openBell` lại đặt
   * `seen[id] = true` cho mọi mục ngay khi mở. Hậu quả: bấm chuông → `seen`
   * đổi → `useMemo` này chạy lại → mọi mục bị lọc mất → bảng thả xuống hiện
   * "Aucune notification". Chuông báo 1, mở ra 0, và cả hai đều đúng theo mã.
   *
   * Gốc rễ: một biến gánh hai việc mâu thuẫn — vừa "có hiện không", vừa "có
   * tính vào huy hiệu không". Tách ra thì cả hai đều đơn giản:
   *
   *   `notifs`   MỌI mục hiện có, mỗi mục mang cờ `chuaDoc`
   *   `soChuaDoc` đếm những mục `chuaDoc` → con số trên huy hiệu
   *
   * Mở chuông đánh dấu đã đọc: huy hiệu về 0, danh sách VẪN nguyên. Đó cũng là
   * hành vi người dùng chờ đợi ở mọi ứng dụng khác. */
  const notifs = useMemo(() => {
    const list = [];
    annonces.forEach((n) => {
      list.push({
        id: "ann-" + n.id, loai: n.loai === "follow" ? "follow" : n.loai === "tro_choi_dau" ? "dau" : n.loai === "gioi_thieu" ? "qua" : "annonce", text: n.message, ts: n.createdAt,
        actor: n.actorId ? nguoiGui[n.actorId] || null : null,
        /* Hai nguồn "đã đọc", và phải xét CẢ HAI:
           · `n.daDoc` — cột `is_read` trên server, theo TÀI KHOẢN
           · `seen`    — khoá `mcf-seen-<tên>`, theo MÁY
           Server là nguồn đúng hơn (đổi máy vẫn nhớ), nhưng đường cũ
           `s:mcf-notifs` không có cột nào như thế nên vẫn cần `seen`. */
        chuaDoc: !n.daDoc && !seen["ann-" + n.id],
      });
    });
    const now = Date.now();
    exercises.filter((ex) => assignedTo(ex, name)).forEach((ex) => {
      const sub = submissions.find((s) => s.exerciseId === ex.id && s.student === name);
      /* Hạn nộp và "làm lại" LUÔN `chuaDoc`: chúng là việc còn phải làm, không
         phải tin đã đọc là xong. Đọc rồi mà bài vẫn chưa nộp thì nó vẫn phải
         nhắc — đánh dấu đã đọc ở đây là làm mất một lời nhắc còn hiệu lực. */
      if (ex.deadline && !sub) {
        const dt = new Date(ex.deadline).getTime() - now;
        if (dt > 0 && dt < 24 * 3600 * 1000)
          list.push({ id: "due-" + ex.id, loai: "due", chuaDoc: true, title: ex.title, exId: ex.id,
            text: `« ${ex.title} » est à rendre avant ${fmtDate(ex.deadline)} !` });
      }
      if (sub?.graded && !sub.redo)
        list.push({ id: "graded-" + sub.id, loai: "graded", title: ex.title, exId: ex.id,
          chuaDoc: !seen["graded-" + sub.id],
          text: tr(`Ta copie « ${ex.title} » a été corrigée.`, `Bài « ${ex.title} » của bạn đã được chấm.`, `Your work « ${ex.title} » has been graded.`) });
      if (sub?.redo)
        list.push({ id: "redo-" + sub.id, loai: "redo", chuaDoc: true, title: ex.title, exId: ex.id,
          text: `Le professeur te demande de refaire « ${ex.title} »${sub.redoNote ? " : " + sub.redoNote : ""}.` });
    });
    /* Mới nhất trước. `ts` chỉ có ở thông báo của giáo viên; những mục sinh từ
       bài tập không có mốc thời gian nên xếp sau, giữ nguyên thứ tự. */
    return list.sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0));
  }, [exercises, submissions, name, seen, annonces]);

  /* Con số trên huy hiệu — CHỈ đếm mục chưa đọc, không phải cả danh sách. */
  const soChuaDoc = useMemo(() => notifs.filter((n) => n.chuaDoc).length, [notifs]);

  /* Đánh dấu đã đọc TẤT CẢ.
   *
   * Tách ra khỏi `openBell` vì giờ có hai đường gọi tới nó: mở chuông, và nút
   * "Đánh dấu đã đọc" ở đầu bảng. Hai lối vào cùng một hành động thì phải gọi
   * cùng một hàm — viết hai bản là cách chắc chắn để chúng lệch nhau, và ở đây
   * lệch nghĩa là huy hiệu nói một đằng, server ghi một nẻo. */
  const docHet = async () => {
    if (!soChuaDoc) return;
    const next = { ...seen };
    notifs.forEach((n) => { if (n.id.startsWith("graded-") || n.id.startsWith("ann-")) next[n.id] = true; });
    setSeen(next);
    await save(`mcf-seen-${name}`, next, false);
    const idThat = notifs.filter((n) => n.id.startsWith("ann-")).map((n) => n.id.slice(4));
    if (idThat.length) await danhDauDaDoc(idThat);
  };

  /* Bấm một thông báo → tới đúng chỗ (16/10, theo chủ dự án):
   *   follow        → trang chủ, mở sẵn « Mạng lưới học tập » (tab người theo dõi)
   *   due / redo    → Bài tập được giao, mở thẳng bài đó để làm
   *   graded        → tab « Đã nộp » để xem điểm và lời chấm
   *   annonce       → không có đích riêng: bảng tự mở rộng đọc đủ nội dung
   *                   (xử lý trong NotificationDropdown, không gọi tới đây). */
  const chon = (n) => {
    setOpen(false);
    if (n.loai === "follow") navigate("/etudiant/dashboard", { state: { moMang: true } });
    else if (n.loai === "dau") navigate("/etudiant/tro-choi");
    else if (n.loai === "qua") navigate("/etudiant/compte?tab=vip");
    else if (n.loai === "due" || n.loai === "redo") navigate("/etudiant/devoirs", { state: { moBai: n.exId } });
    else if (n.loai === "graded") navigate("/etudiant/rendus");
  };

  const openBell = async () => {
    setOpen(!open);
    /* Mở chuông = đã xem. Giờ việc này chỉ làm huy hiệu về 0; danh sách vẫn
       hiện nguyên, chỉ mất phần tô sáng. Trước đây nó xoá luôn danh sách. */
    if (!open) await docHet();
  };

  return (
    <div ref={bellRef} style={{ position: "relative" }}>
      <button type="button" onClick={openBell}
        aria-label={soChuaDoc > 0 ? t("notif.bell_unread", { n: soChuaDoc }) : t("notif.title")}
        className="relative grid h-10 w-10 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-2 text-gray-600 transition-colors hover:bg-surface2 dark:text-gray-300">
        <BellIcon size={20} />
        {/* Chấm đỏ khi còn mục CHƯA ĐỌC (không đếm cả danh sách — đọc xong mà
            chấm vẫn nằm đó là nói dối). Số lượng nằm trong aria-label và ở đầu
            bảng thả xuống. */}
        {soChuaDoc > 0 && (
          <span aria-hidden className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border border-solid border-white bg-red-500 dark:border-[#131417]" />
        )}
      </button>
      {/* `bare` để bảng tự trang trí, `animate` để hiện dần/mờ dần. Cả hai
          là tham số opt-in thêm vào FloatingLayer — mặc định tắt, nên
          KebabMenu và các chỗ dùng khác không đổi gì. */}
      <FloatingLayer anchorRef={bellRef} open={open} onClose={() => setOpen(false)}
        width={360} bare animate>
        <NotificationDropdown
          notifs={notifs}
          dangTai={dangTai}
          soChuaDoc={soChuaDoc}
          onDocHet={docHet}
          onChon={chon}
        />
      </FloatingLayer>
    </div>
  );
}

export default Bell;
