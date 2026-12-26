/* Chống trang trắng (26/12). Chạy TRƯỚC mã chính, là tệp riêng vì CSP cấm script viết thẳng trong HTML.
 *
 * Mã chính nặng: khi tệp /assets/ tải hỏng (vừa có bản mới, mạng chập) thì React không bao giờ chạy và trang
 * trắng mãi. Ở đây: hỏng lần đầu thì tự tải lại MỘT lần; vẫn hỏng, hoặc quá 20 giây chưa xong, thì hiện
 * câu giải thích và nút tải lại ở màn chờ (#mcf-khoi-dong trong app.html). Đang trong phòng thi thì không tự tải lại. */
(function () {
  var KHOA = "mcf-tai-lai", mo = Date.now();
  var man = function () { return document.getElementById("mcf-khoi-dong"); };
  var bao = function () {
    var m = man(), n = m && m.querySelector("[data-nut]");
    if (!n) return;
    n.hidden = false;
    n.querySelector("button").onclick = function () { window.location.reload(); };
  };
  var hong = function () {
    if (document.getElementById("mcf-phong-thi")) return;
    var truoc = 0;
    try { truoc = Number(sessionStorage.getItem(KHOA)) || 0; sessionStorage.setItem(KHOA, String(mo)); } catch (e) { truoc = mo; }
    if (mo - truoc > 60000) window.location.reload(); else bao();
  };
  window.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t.tagName === "SCRIPT" && /\/assets\//.test(t.src || "")) hong();
  }, true);
  window.addEventListener("vite:preloadError", hong);
  setTimeout(bao, 20000);
})();
