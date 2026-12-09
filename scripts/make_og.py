#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Auditrail 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
BAR = (63, 90, 134)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


BARS = [0.35, 0.55, 0.42, 0.75, 0.5, 0.9, 0.3, 0.62, 0.48, 1.0, 0.4, 0.58]


def icons() -> None:
    rects = []
    for i, h in enumerate(BARS[:8]):
        x = 10 + i * 6
        bh = 8 + h * 30
        rects.append((x, 52 - bh, x + 4, 52, SIGNAL if i == 5 else (246, 243, 233)))
    svg_rects = "".join(
        f'<rect x="{x1}" y="{round(y1)}" width="4" height="{round(y2 - y1)}" rx="1" fill="{"#c45c3a" if c == SIGNAL else "#f6f3e9"}"/>'
        for x1, y1, x2, y2, c in rects
    )
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Auditrail">\n'
        '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
        + svg_rects
        + "\n</svg>\n"
    )
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([0, 0, size - 1, size - 1], radius=int(size * 13 / 64), fill=NAVY)
        s = size / 64
        for i, h in enumerate(BARS[:8]):
            bh = (8 + h * 30) * s
            x = (10 + i * 6) * s
            color = SIGNAL if i == 5 else (246, 243, 233)
            d.rounded_rectangle([x, 52 * s - bh, x + 4 * s, 52 * s], radius=max(1, int(1.5 * s)), fill=color)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    for i, h in enumerate(BARS[:6]):
        bh = 8 + h * 26
        x = 74 + i * 6
        d.rectangle([x, 100 - bh, x + 3, 100], fill=SIGNAL if i == 4 else (246, 243, 233))
    d.text((136, 58), "Auditrail", font=serif_b(40), fill=INK)
    d.text((138, 104), "접속기록 월 점검 · monthly access-log review", font=sans(19), fill=MUT)

    d.text((64, 168), "한 달 접속기록,", font=serif_b(58), fill=INK)
    d.text((64, 240), "이상한 하루만 남긴다", font=serif_b(58), fill=INK)
    d.text((64, 330), "대량 내려받기 · 심야 관리자 작업 · 반복 거부 · 퇴사 계정 ·", font=sans(24), fill=INK2)
    d.text((64, 368), "기록 공백을 행 번호와 함께 세어 월 점검 조서를 만듭니다.", font=sans(24), fill=INK2)

    d.rounded_rectangle([792, 150, 1136, 470], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((824, 176), "표본 · 한빛시 기록원 2026-11", font=sans_b(20), fill=INK)
    d.rounded_rectangle([824, 214, 900, 292], radius=12, fill=(248, 231, 224), outline=(161, 63, 38), width=2)
    d.text((846, 232), "F", font=serif_b(40), fill=SIGNAL)
    d.text((920, 222), "50.2", font=serif_b(56), fill=NAVY)
    d.text((1052, 252), "/ 100", font=mono(22), fill=FAINT)
    rows = [("한 사람의 내려받기", "61건"), ("심야 관리자 작업", "3건"), ("퇴사 계정 접속", "7건")]
    y = 318
    for k, v in rows:
        d.text((824, y), k, font=sans(20), fill=INK2)
        d.text((1040, y), v, font=sans_b(20), fill=SIGNAL)
        d.line([824, y + 34, 1106, y + 34], fill=RULE, width=1)
        y += 48
    d.text((64, 536), "changgi.github.io/auditrail · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
