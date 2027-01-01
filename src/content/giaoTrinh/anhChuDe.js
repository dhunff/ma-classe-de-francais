/* Ảnh thật của từng chủ đề Giáo trình (01/01/2027, chủ dự án). Nguồn: Burst của Shopify, giấy phép
   « Shopify Some Rights Reserved »: dùng miễn phí kể cả thương mại, được cắt sửa, không bắt buộc ghi tên; KHÔNG
   được bán lại ảnh. Tệp đã cắt 800 × 600 ở public/images/chu-de/<mã>.webp. `goc` là tên trang gốc:
   https://www.shopify.com/stock-photos/photos/<goc>. Thay ảnh thì chọn ảnh không lộ rõ mặt người. */
export const ANH_CHU_DE = {
  "a1-cd1": { goc: "handshake-on-blue", alt: "hai người bắt tay" },
  "a1-cd2": { goc: "family-holding-hands-in-winter", alt: "một gia đình nắm tay nhau đi dạo" },
  "a1-cd3": { goc: "croissant-coffee", alt: "bánh sừng bò và tách cà phê buổi sáng" },
  "a1-cd4": { goc: "market-peppers", alt: "ớt chuông nhiều màu ở chợ" },
  "a1-cd5": { goc: "the-eiffel-tower-paris", alt: "tháp Eiffel ở Paris" },
  "a1-cd6": { goc: "sunlight-creeps-through-a-bright-living-room", alt: "phòng khách nhiều nắng" },
  "a1-cd7": { goc: "hands-up-at-concert", alt: "khán giả giơ tay ở buổi hoà nhạc" },
  "a1-cd8": { goc: "womens-tshirts", alt: "áo treo trên giá" },
  "a1-cd9": { goc: "holiday-suitcase", alt: "va li đang xếp đồ đi chơi" },
  "a2-cd1": { goc: "friends-drinking-coffee", alt: "hai người bạn ngồi uống cà phê" },
  "a2-cd2": { goc: "have-cameras-will-travel", alt: "máy ảnh cũ đặt trên bản đồ" },
  "a2-cd3": { goc: "soft-livingroom-sofa", alt: "ghế sofa trong phòng khách sáng" },
  "a2-cd4": { goc: "kitchen-ready-for-cooking", alt: "cà chua, thớt và dao trong bếp" },
  "a2-cd5": { goc: "airport-arrival-departure-board", alt: "bảng giờ bay ở sân bay" },
  "a2-cd6": { goc: "running-cloudy-day", alt: "một người chạy bộ bên bờ nước" },
  "a2-cd7": { goc: "female-taking-notes-and-browsing-laptop", alt: "một người học bên máy tính" },
  "a2-cd8": { goc: "a-black-microphone-accompanied-by-a-notebook-and-vintage-camera", alt: "micro thu âm trên bàn" },
  "a2-cd9": { goc: "earth-in-hands", alt: "quả địa cầu trong hai bàn tay" },
  "b1-cd1": { goc: "hiking-the-path-up", alt: "một người đi trên đường mòn" },
  "b1-cd2": { goc: "team-hands-in", alt: "nhiều bàn tay đặt lên nhau" },
  "b1-cd3": { goc: "friends-backpacking-together", alt: "hai người bạn đeo ba lô ngắm biển" },
  "b1-cd4": { goc: "hands-type-on-a-laptop-next-to-iced-coffee-and-a-tablet", alt: "hai bàn tay gõ máy tính" },
  "b1-cd5": { goc: "person-in-athletic-wear-with-a-mug-with-both-hands", alt: "một người ngồi nghỉ, cầm tách trà" },
  "b1-cd6": { goc: "teen-texting-on-smartphone", alt: "hai bàn tay cầm điện thoại" },
  "b1-cd7": { goc: "garden-carrots", alt: "cà rốt còn lá mới nhổ" },
  "b1-cd8": { goc: "person-walking-bike-on-sidewalk", alt: "một người dắt xe đạp trên phố" },
  "b1-cd9": { goc: "couple-walking-through-graffiti-alley", alt: "con hẻm có tranh tường" },
};
/* Ảnh nền của bài kiểm tra giữa chặng 1, 2, 3 (dùng chung mọi trình độ): leo dần lên tới đỉnh. */
export const ANH_CONG = {
  1: { goc: "climber-repelling-a-mountain", alt: "một người đang leo núi" },
  2: { goc: "hiker-climbing-mountains", alt: "một người đứng trên mỏm đá nhìn thung lũng" },
  3: { goc: "spain-mountains", alt: "toàn cảnh núi nhìn từ trên đỉnh" },
};
export const anhCong = (so) => (ANH_CONG[so] ? `/images/chu-de/cong-${so}.webp` : null);
export const anhChuDe = (ma) => (ANH_CHU_DE[ma] ? `/images/chu-de/${ma}.webp` : null);
