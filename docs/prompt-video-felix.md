# Prompt Gemini (Veo): video hướng dẫn bài học với linh vật Félix

Cách dùng: mở Gemini, chọn tạo video, **tải ảnh `Mascot/Félix/front.png` lên kèm mỗi lần tạo** (để giữ đúng nhân vật). Veo tạo từng đoạn khoảng 8 giây, nên một bài = 4 đến 6 đoạn, ghép lại bằng CapCut hoặc Canva.

Luật quan trọng:
- **Không để Veo viết chữ trong video** (chữ tiếng Pháp và tiếng Việt rất hay sai dấu). Chữ, từ vựng, phụ đề chèn sau khi ghép.
- **Không để Veo đọc tiếng Pháp mẫu.** Phát âm của mô hình tạo video chưa đáng tin cho bài học phát âm. Phần đọc mẫu ghép bằng giọng của cô Hải Yến hoặc audio giọng tổng hợp đã dùng trong FRACILE. Veo chỉ cần Félix làm động tác, nhép miệng, hoặc nói câu dẫn tiếng Việt ngắn.
- Prompt viết bằng tiếng Anh (Veo hiểu tốt hơn), câu thoại để tiếng Việt trong ngoặc kép.

---

## 1. Khối mô tả nhân vật (dán ở đầu MỌI prompt, không sửa)

```
CHARACTER (keep identical to the attached reference image in every shot):
Félix, a friendly anthropomorphic red fox, 3D animated feature-film style
(soft fur, rounded shapes, warm lighting). Bright orange fur, cream-white
muzzle, chest and tail tip, dark brown ear tips and eyebrows, large amber-brown
eyes, small black nose, cheerful open smile. Wears a cream short-sleeved shirt,
a dark brown vest with two small gold buttons and two front pockets, and a
bright green neckerchief tied at the front. Big fluffy tail. Bipedal, child-
friendly proportions. Personality: warm, curious, encouraging teacher-friend,
expressive hands (points with one finger when explaining).
Do NOT change his colors, outfit, or species. No other mascots.
```

## 2. Khối phong cách chung (dán sau khối nhân vật)

```
STYLE: bright, clean, educational. Soft pastel background in light blue and
white (brand color #2563EB as accents only). Simple Parisian-inspired set:
a small café terrace / a classroom corner with a chalkboard / a street with
Haussmann buildings, depending on the scene. Gentle camera moves (slow push-in,
slight pan). 16:9, 8 seconds. Cheerful light background music, low volume.
IMPORTANT: no written text, letters, subtitles, logos or signs anywhere in the
frame (leave blank boards and empty signs; text is added in post-production).
```

## 3. Khung một bài (5 đoạn)

| Đoạn | Mục đích | Prompt (sau hai khối trên) |
|---|---|---|
| 1. Chào và giới thiệu | Félix chào, nói bài hôm nay học gì | `SHOT: Félix waves at the camera in [BỐI CẢNH], then points up with one finger as if announcing something. He says in Vietnamese, cheerful: "[CÂU MỞ BÀI, tối đa 12 chữ]".` |
| 2. Tình huống | Đặt từ/câu cần học vào cảnh đời thường | `SHOT: Félix [HÀNH ĐỘNG CỤ THỂ, ví dụ: walks into a bakery and greets the baker, a friendly cartoon human]. Both mouths move as if speaking, no audible words, only ambient sound and music.` (giọng đọc tiếng Pháp ghép sau) |
| 3. Giải thích | Félix đứng cạnh bảng trống, chỉ vào bảng | `SHOT: Félix stands next to a large blank chalkboard, gestures toward it with an open paw, nods, explaining patiently. Medium shot, board on the right half of the frame left empty.` (chữ chèn vào bảng sau) |
| 4. Mời luyện tập | Félix khuyến khích học sinh nói theo | `SHOT: Close-up of Félix cupping a paw behind his ear, waiting, then giving a big thumbs up and a happy little hop.` |
| 5. Kết bài | Nhắc làm bài trên FRACILE | `SHOT: Félix waves goodbye, winks, the camera slowly pulls back. He says in Vietnamese: "[CÂU KẾT, ví dụ: Giờ vào FRACILE làm bài nhỏ nhé, à bientôt !]".` |

Đoạn 3 và 4 lặp lại cho mỗi nhóm từ (bài có 2 nhóm từ thì thêm một cặp đoạn 3, 4).

## 4. Ví dụ đã điền: Chủ đề 1 · Bài « Chào hỏi và tạm biệt »

**Đoạn 1**
```
[KHỐI NHÂN VẬT]
[KHỐI PHONG CÁCH]
SHOT: Morning, a sunny Parisian street with a café terrace. Félix waves at the
camera, then points up with one finger. He says in Vietnamese, cheerful:
"Hôm nay mình học cách chào hỏi bằng tiếng Pháp nhé!"
```

**Đoạn 2a (buổi sáng)**
```
[KHỐI NHÂN VẬT]
[KHỐI PHONG CÁCH]
SHOT: Félix walks into a cozy bakery in the morning and greets a smiling
cartoon baker (middle-aged woman, apron) with a little wave. Both mouths move
briefly as if saying a short greeting. No audible words, only ambient bakery
sounds and soft music.
```
Ghép giọng: « Bonjour, madame ! »

**Đoạn 2b (buổi tối)**
```
[KHỐI NHÂN VẬT]
[KHỐI PHONG CÁCH]
SHOT: Evening, warm street lamps. Félix meets a cartoon neighbor (young man
with a scarf) on the street, both wave. Mouths move briefly. No audible words.
```
Ghép giọng: « Bonsoir ! »

**Đoạn 3**
```
[KHỐI NHÂN VẬT]
[KHỐI PHONG CÁCH]
SHOT: Classroom corner. Félix stands next to a large blank chalkboard, first
mimics a sun rising with his paws, then a moon, gesturing toward the board,
nodding patiently. Board on the right half of the frame, left empty.
```
Chèn chữ lên bảng: Bonjour (ban ngày) • Bonsoir (buổi tối) • Salut (bạn bè) • Au revoir • À bientôt

**Đoạn 4**
```
[KHỐI NHÂN VẬT]
[KHỐI PHONG CÁCH]
SHOT: Close-up of Félix cupping a paw behind his ear, waiting expectantly for
two seconds, then giving a big thumbs up and a happy little hop.
```
Chèn chữ: « Nói theo Félix: Bonjour ! »

**Đoạn 5**
```
[KHỐI NHÂN VẬT]
[KHỐI PHONG CÁCH]
SHOT: Félix stands on the café terrace, waves goodbye and winks while the
camera slowly pulls back. He says in Vietnamese: "Giờ vào FRACILE làm bài nhỏ
nhé. À bientôt !"
```

## 5. Prompt nhờ Gemini tự viết kịch bản cho bài khác

Dán vào Gemini (khung chat thường), kèm nội dung bài lấy từ giáo trình:

```
Bạn là biên kịch video giáo dục cho FRACILE, ứng dụng học tiếng Pháp cho người
Việt (luyện DELF A1). Linh vật là Félix (cáo đỏ, áo gile nâu, khăn xanh lá).

Nội dung bài học bên dưới. Hãy viết kịch bản 4 đến 6 đoạn, mỗi đoạn 8 giây,
theo khung: 1 chào và giới thiệu, 2 tình huống đời thường dùng từ/câu của bài,
3 giải thích cạnh bảng trống, 4 mời nói theo, (lặp 3, 4 nếu nhiều nhóm từ),
5 kết bài mời vào FRACILE làm bài nhỏ.

Với MỖI đoạn, trả về:
- SHOT: mô tả cảnh bằng tiếng Anh cho Veo (hành động cụ thể, bối cảnh Pháp, KHÔNG
  có chữ trong khung hình);
- Lời Félix nói bằng tiếng Việt (nếu có, tối đa 12 chữ);
- Câu tiếng Pháp cần ghép giọng đọc sau (Veo không đọc tiếng Pháp);
- Chữ cần chèn lên màn hình khi dựng.

Quy tắc: chỉ dùng từ và câu có trong bài; đúng trình độ A1; không dùng dấu
gạch dài « — » (dùng « : », dấu phẩy, « • »); câu tiếng Pháp viết đúng dấu.

NỘI DUNG BÀI:
[dán bảng từ, mẫu câu của bài]
```

## 6. Mẹo giữ nhân vật đồng nhất

- Luôn đính kèm `front.png` và dán nguyên khối nhân vật; đoạn nào Félix bị đổi màu, mất khăn xanh thì tạo lại, đừng dùng.
- Một bài nên tạo trong cùng một cuộc trò chuyện để Gemini giữ bối cảnh.
- Nếu có thêm ảnh Félix góc nghiêng, sau lưng, hãy đính kèm cùng lúc: nhân vật xoay người sẽ ổn định hơn.
