#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""A4-лист «Разрезные картинки · Зимние забавы» для логопедического занятия.

6 картинок ×3 горизонтальные полоски =18 деталей для сборки.
Печать A4 (210×297) при300 dpi, белый фон.
"""
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 2480, 3508          # A4 @300dpi
PAPER = (255, 255, 255)
INK = (47, 94, 142)
SUBINK = (91, 124, 153)
FOOT = (107, 124, 141)
BAR = (186, 224, 244)
CARD_BORDER = (200, 228, 245)
CUT = (168, 190, 210)
FONT_TTF = os.path.join(ROOT, 'assets', 'fonts', 'Nunito-VF.ttf')
DEJA_VU = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
DEJA_VU_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

IMGS = [
    'assets/img/puzzle/gorka.png',
    'assets/img/puzzle/snegovik.png',
    'assets/img/puzzle/snezhki.png',
    'assets/img/puzzle/ledyanca.png',
    'assets/img/puzzle/konki.png',
    'assets/img/puzzle/krepost.png',
]
COLS, ROWS = 2, 3
GAP_INNER = 10    # зазор между полосками (место реза)
GAP_COL = 60      # зазор между картинками по горизонтали
GAP_ROW = 100     # зазор между рядами
MARGIN_X = 90
GRID_TOP = 480
RADIUS_S = 24     # скругление полоски
BORDER_W = 5


def load_font(size, weight=800):
    if os.path.exists(FONT_TTF):
        try:
            return ImageFont.truetype(FONT_TTF, size=size)
        except OSError:
            pass
    return ImageFont.truetype(DEJA_VU_BOLD if weight >= 700 else DEJA_VU, size=size)


def whiten(img, thresh=242):
    out = img.convert('RGB')
    px = out.load()
    for yy in range(out.height):
        for xx in range(out.width):
            if min(px[xx, yy]) > thresh:
                px[xx, yy] = PAPER
    return out


def crop43(img):
    """Кадрирование по центру к пропорции4:3 (полоски остаются содержательными)."""
    w, h = img.size
    if w / h > 4 / 3:
        nw = int(h * 4 / 3)
        x0 = (w - nw) // 2
        img = img.crop((x0, 0, x0 + nw, h))
    else:
        nh = int(w * 3 / 4)
        y0 = (h - nh) // 2
        img = img.crop((0, y0, w, y0 + nh))
    return img


def fit(img, w, h):
    iw, ih = img.size
    scale = min(w / iw, h / ih)
    nw, nh = max(1, int(iw * scale)), max(1, int(ih * scale))
    img = img.resize((nw, nh), Image.LANCZOS)
    canvas = Image.new('RGB', (w, h), PAPER)
    canvas.paste(img, ((w - nw) // 2, (h - nh) // 2))
    return canvas


def dashed_line(d, x0, x1, y, color, dash=16, gap=12, width=3):
    x = x0
    while x < x1:
        d.line([(x, y), (min(x + dash, x1), y)], fill=color, width=width)
        x += dash + gap


def main():
    sheet = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)

    # ——— заголовок
    title = 'РАЗРЕЗНЫЕ КАРТИНКИ'
    f_title = load_font(140)
    bb = d.textbbox((0, 0), title, font=f_title)
    d.text(((W - (bb[2] - bb[0])) / 2, 110), title, font=f_title, fill=INK)
    y_bar = 300
    bar_w = 760
    d.rounded_rectangle([(W - bar_w) / 2, y_bar, (W + bar_w) / 2, y_bar + 18],
                        radius=9, fill=BAR)
    sub = 'Зимние забавы · собери три полоски одной картинки'
    f_sub = load_font(60, weight=700)
    bb = d.textbbox((0, 0), sub, font=f_sub)
    d.text(((W - (bb[2] - bb[0])) / 2, y_bar + 52), sub, font=f_sub, fill=SUBINK)

    # ——— сетка COLS×ROWS
    block_w = (W - 2 * MARGIN_X - (COLS - 1) * GAP_COL) // COLS   #1120
    block_h = block_w * 3 // 4                                     #840 (4:3)
    positions = [
        (MARGIN_X + c * (block_w + GAP_COL), GRID_TOP + r * (block_h + GAP_ROW))
        for r in range(ROWS) for c in range(COLS)
    ]

    band_area = block_h - 2 * GAP_INNER
    heights = [band_area // 3 + (1 if i < band_area % 3 else 0) for i in range(3)]

    for path, (bx, by) in zip(IMGS, positions):
        img = crop43(whiten(Image.open(os.path.join(ROOT, path))))
        block = fit(img, block_w, block_h)
        y = by
        for i, h in enumerate(heights):
            piece = block.crop((0, y - by, block_w, y - by + h)).copy()
            sheet.paste(piece, (bx, y))
            d.rounded_rectangle([bx, y, bx + block_w, y + h], radius=RADIUS_S,
                                outline=CARD_BORDER, width=BORDER_W)
            y += h
            if i < 2:
                # жирная линия реза во всю ширину + значок ножниц слева
                ly = y + GAP_INNER // 2
                dashed_line(d, bx, bx + block_w, ly, INK,
                            dash=16, gap=12, width=3)
                f_sc = ImageFont.truetype(DEJA_VU, 40)
                d.text((bx - 52, ly - 28), '✂', font=f_sc, fill=INK)
                y += GAP_INNER

    # ——— инструкция для взрослого (всегда две строки)
    lines = [
        'Распечатайте лист, разрежьте по пунктирным линиям,',
        'перемешайте полоски и предложите ребёнку собрать шесть картинок.',
    ]
    f_foot = load_font(46, weight=600)
    y = positions[-1][1] + block_h + 80
    for line in lines:
        bb = d.textbbox((0, 0), line, font=f_foot)
        d.text(((W - (bb[2] - bb[0])) / 2, y), line, font=f_foot, fill=FOOT)
        y += 62

    out_png = os.path.join(ROOT, 'materials', 'razreznye_kartinki_A4.png')
    out_pdf = os.path.join(ROOT, 'materials', 'razreznye_kartinki_A4.pdf')
    sheet.save(out_png, dpi=(300, 300))
    sheet.save(out_pdf, 'PDF', resolution=300.0,
               title='Разрезные картинки. Зимние забавы. A4')
    print('ok', out_png, sheet.size, 'block', block_w, block_h)


if __name__ == '__main__':
    main()
