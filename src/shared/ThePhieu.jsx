import React from "react";

/* Thẻ thông tin: nhãn bên trái, nội dung bên phải, ngăn bằng kẻ mảnh như tờ phiếu thật. Dữ liệu từ `tachPhieu`. */
export default function ThePhieu({ muc }) {
  return (
    <dl lang="fr" className="m-0 grid max-w-xl grid-cols-[minmax(0,auto)_minmax(0,1fr)] overflow-hidden rounded-xl border border-solid border-line bg-surface text-[15.5px] leading-snug">
      {muc.map(([nhan, noiDung], i) => {
        const ke = i ? " border-0 border-t border-solid border-line" : "";
        return (
          <React.Fragment key={i}>
            <dt className={"m-0 bg-surface2 px-3.5 py-2 text-sm font-semibold text-soft" + ke}>{nhan}</dt>
            <dd className={"m-0 min-w-0 break-words px-3.5 py-2 font-semibold text-ink" + ke}>{noiDung}</dd>
          </React.Fragment>
        );
      })}
    </dl>
  );
}
