#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Печатный дидактический лист A4 «ЧТО БЫВАЕТ ЗИМОЙ?» для логопедического
занятия.8 карточек (2×4) с крупными иллюстрациями и русскими подписями.

Запуск:  python3 src/build_sheet.py
Выход:  materials/chto_byvaet_zimoy_A4.png (300 dpi) и .pdf для печати.
"""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHEET_DIR = os.path.join(ROOT, 'assets', 'img', 'sheet')
FONT_PATH = os.path.join(ROOT, 'assets', 'fonts', 'Nunito-VF.ttf')
OUT_DIR = os.path.join(ROOT, 'materials')
OUT_PNG = os.path.join(OUT_DIR, 'chto_byvaet_zimoy_A4.png')
OUT_PDF = os.path.join(OUT_DIR, 'chto_byvaet_zimoy_A4.pdf')

# A4,300 dpi
W, H = 2480, 3508

# цвета (мягкие пастельные, фон — чистый белый)
INK = (47, 94, 142)        # тёмно-синий для текста
CARD_BORDER = (200, 228, 245)   # голубая рамка карточки
DIVIDER = (223, 239, 250)  # тонкий разделитель над подписью
BAR = (186, 224, 244)      # подчёркивание заголовка

CARDS = [
    ('zima', 'ЗИМА'),
    ('sneg', 'СНЕГ'),
    ('snezhinka', 'СНЕЖИНКА'),
    ('snegovik', 'СНЕГОВИК'),
    ('shapka', 'ШАПКА'),
    ('varezhki', 'ВАРЕЖКИ'),
    ('sharf', 'ШАРФ'),
    ('sanki', 'САНКИ'),
]


def load_font(size, weight=800):
    f = ImageFont.truetype(FONT_PATH, size)
    try:
        f.set_variation_by_axes([weight])
    except Exception:
        pass
    return f


def whiten(im):
    """Почти-белый фон иллюстрации → чистый белый, чтобы карточка сливалась."""
    im = im.convert('RGB')
    data = [
        (255, 255, 255) if (min(p) > 242) else p
        for p in im.getdata()
    ]
    im.putdata(data)
    return im


def fit_contain(im, box_w, box_h):
    """Вписывает картинку в прямоугольник с сохранением пропорций."""
    r = min(box_w / im.width, box_h / im.height)
    nw, nh = max(1, int(im.width * r)), max(1, int(im.height * r))
    return im.resize((nw, nh), Image.LANCZOS)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    sheet = Image.new('RGB', (W, H), (255, 255, 255))
    draw = ImageDraw.Draw(sheet)

    # --- заголовок ---
    title_font = load_font(150, 800)
    title = 'ЧТО БЫВАЕТ ЗИМОЙ?'
    tb = draw.textbbox((0, 0), title, font=title_font)
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    tx, ty = (W - tw) // 2, 120
    draw.text((tx - tb[0], ty - tb[1]), title, font=title_font, fill=INK)
    # аккуратное подчёркивание
    bar_w = min(tw + 120, 1500)
    bar_x = (W - bar_w) // 2
    bar_y = ty + th + 56
    draw.rounded_rectangle([bar_x, bar_y, bar_x + bar_w, bar_y + 16],
                           radius=8, fill=BAR)

    # --- сетка2×4 ---
    margin_x, top, bottom = 110, 430, 110
    gap_x, gap_y = 56, 56
    card_w = (W - 2 * margin_x - gap_x) // 2
    card_h = (H - top - bottom - 3 * gap_y) // 4
    caption_h = 168

    for idx, (key, caption) in enumerate(CARDS):
        col, row = idx % 2, idx // 2
        x = margin_x + col * (card_w + gap_x)
        y = top + row * (card_h + gap_y)

        # карточка
        draw.rounded_rectangle([x, y, x + card_w, y + card_h],
                               radius=54, fill=(255, 255, 255),
                               outline=CARD_BORDER, width=6)

        # иллюстрация (вписываем, центрируем)
        img_path = os.path.join(SHEET_DIR, key + '.png')
        im = whiten(Image.open(img_path))
        pad = 44
        box_w = card_w - 2 * pad
        box_h = card_h - caption_h - pad
        im = fit_contain(im, box_w, box_h)
        ix = x + (card_w - im.width) // 2
        iy = y + pad + (box_h - im.height) // 2
        sheet.paste(im, (ix, iy))

        # разделитель над подписью
        dy = y + card_h - caption_h + 6
        draw.line([x + 150, dy, x + card_w - 150, dy],
                  fill=DIVIDER, width=5)

        # подпись
        cap_font = load_font(96, 800)
        cb = draw.textbbox((0, 0), caption, font=cap_font)
        cw = cb[2] - cb[0]
        cx = x + (card_w - cw) // 2
        cy = y + card_h - caption_h + 34
        draw.text((cx - cb[0], cy - cb[1]), caption, font=cap_font, fill=INK)

    os.makedirs(OUT_DIR, exist_ok=True)
    sheet.save(OUT_PNG, dpi=(300, 300))
    sheet.save(OUT_PDF, 'PDF', resolution=300.0)
    print('Готово:', OUT_PNG)
    print('Готово:', OUT_PDF)


if __name__ == '__main__':
    main()
