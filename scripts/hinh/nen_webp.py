# Nén hình Gemini tải về (PNG ~6 MB) thành WebP rộng 1400 px rồi xoá PNG gốc.
# Chạy: python scripts/hinh/nen_webp.py public/images/gt-a1
import sys, pathlib
from PIL import Image

thu_muc = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "public/images/gt-a1")
for p in sorted(thu_muc.glob("*.png")):
    im = Image.open(p).convert("RGB")
    w = min(1400, im.width)
    im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    dich = p.with_suffix(".webp")
    im.save(dich, "WEBP", quality=84)
    p.unlink()
    print(dich, dich.stat().st_size // 1024, "KB")
