import React, { useEffect, useState } from "react";
import { docLoiGiaiBai } from "../../shared/loiGiaiBai.js";
import { WrongExplanation } from "../../shared/ui.jsx";

/* Lời giải của MỘT câu trong bài đã chữa. Component cấp module vì cùng lý do với NeoCauHoi: `Card` nằm trong
 * `Student`, useEffect đặt ở đó sẽ gọi mạng lại sau mỗi lần trang vẽ lại. */
export default function LoiGiaiCau({ exerciseId, questionId, duPhong }) {
  const [chu, setChu] = useState("");
  useEffect(() => {
    let con = true;
    docLoiGiaiBai(exerciseId).then((ds) => { if (con) setChu(ds[questionId] ?? ""); });
    return () => { con = false; };
  }, [exerciseId, questionId]);
  return <WrongExplanation explanation={chu || duPhong} />;
}
