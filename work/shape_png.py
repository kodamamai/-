# 角丸四角・円・線をPNGで作る（iPhoneプレビューで図形が別スライドに出る問題の回避用）
import sys
from PIL import Image, ImageDraw
kind, w, h, color, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]
S = 4; dpi = 100
pw, ph = max(1, round(w * dpi)), max(1, round(h * dpi))
im = Image.new("RGBA", (pw * S, ph * S), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
c = tuple(int(color[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
if kind == "round":
    d.rounded_rectangle([0, 0, pw * S - 1, ph * S - 1], radius=int(0.12 * dpi * S), fill=c)
elif kind == "oval":
    d.ellipse([0, 0, pw * S - 1, ph * S - 1], fill=c)
else:
    d.rectangle([0, 0, pw * S - 1, ph * S - 1], fill=c)
im.resize((pw, ph), Image.LANCZOS).save(out)
