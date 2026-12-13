#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Сборка «Зимние забавы» → единый index.html (офлайн, без внешних запросов).

Подставляет в src/index.template.html:
  {{FONTS}}  — @font-face Nunito с data:font/woff2;base64
  {{CSS}}    — src/styles.css
  {{IMAGES}} — const IMG = { ключ: data:image/webp;base64, ... }
  {{VOICE}}  — const VOICE = { фраза: data:audio/mpeg;base64, ... }
  {{JS}}     — src/app.js
  {{VERSION}}— метка сборки вида «v1 · 12.11.2026 08:30»

Запуск:  python3 src/build.py [--out public/index.html]
После правок в src/ всегда пересобирайте.
Флаг --out нужен Vercel (см. vercel.json); без него результат — index.html в корне.
"""
import base64
import io
import json
import os
import re
import sys
from datetime import datetime

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
ASSETS = os.path.join(ROOT, 'assets')

VERSION = 'v1'
BUILD_DATE = datetime.now().strftime('%d.%m.%Y %H:%M')
MARK = f'{VERSION} · {BUILD_DATE}'

FONT_RANGES = {
    'cyrillic': 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116',
    'latin': ('U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, '
              'U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, '
              'U+2212, U+2215, U+FEFF, U+FFFD'),
}


def b64(data: bytes) -> str:
    return base64.b64encode(data).decode('ascii')


def build_fonts() -> str:
    out = []
    fonts_dir = os.path.join(ASSETS, 'fonts')
    for name in sorted(os.listdir(fonts_dir)):
        if not name.endswith('.woff2'):
            continue
        # nunito-<subset>-<weight>-normal.woff2
        m = re.match(r'nunito-([a-z-]+?)-(\d+)-normal\.woff2', name)
        if not m:
            continue
        subset, weight = m.group(1), m.group(2)
        rng = FONT_RANGES.get(subset)
        if not rng:
            continue
        with open(os.path.join(fonts_dir, name), 'rb') as f:
            uri = 'data:font/woff2;base64,' + b64(f.read())
        out.append(
            "@font-face{font-family:'Nunito';font-style:normal;font-weight:%s;"
            "font-display:swap;src:url(%s) format('woff2');unicode-range:%s}"
            % (weight, uri, rng)
        )
    return '\n'.join(out)


def build_images() -> str:
    img_dir = os.path.join(ASSETS, 'img')
    entries = []
    for name in sorted(os.listdir(img_dir)):
        if not name.lower().endswith('.png'):
            continue
        key = os.path.splitext(name)[0]
        path = os.path.join(img_dir, name)
        im = Image.open(path)
        if im.mode in ('RGBA', 'LA', 'P'):
            im = im.convert('RGBA')
        else:
            im = im.convert('RGB')
        if max(im.size) > 512:
            im.thumbnail((512, 512), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, format='WEBP', quality=86, method=4)
        entries.append('  %s: %s' % (json.dumps(key), json.dumps(
            'data:image/webp;base64,' + b64(buf.getvalue()))))
    return 'const IMG = {\n' + ',\n'.join(entries) + '\n};'


def build_voice() -> str:
    manifest_path = os.path.join(ASSETS, 'voice-manifest.json')
    with open(manifest_path, encoding='utf-8') as f:
        manifest = json.load(f)
    audio_dir = os.path.join(ASSETS, 'audio')
    entries = []
    missing = []
    for phrase, fname in sorted(manifest.items()):
        path = os.path.join(audio_dir, fname)
        if not os.path.exists(path):
            missing.append(fname)
            continue
        with open(path, 'rb') as f:
            uri = 'data:audio/mpeg;base64,' + b64(f.read())
        entries.append('  %s: %s' % (json.dumps(phrase, ensure_ascii=False),
                                     json.dumps(uri)))
    if missing:
        print('ВНИМАНИЕ: нет файлов озвучки:', ', '.join(missing))
    return 'const VOICE = {\n' + ',\n'.join(entries) + '\n};'


def main() -> int:
    # необязательный флаг: --out <путь> (для Vercel: --out public/index.html)
    out_path = os.path.join(ROOT, 'index.html')
    argv = sys.argv[1:]
    if '--out' in argv:
        i = argv.index('--out')
        if i + 1 >= len(argv):
            print('после --out нужен путь', file=sys.stderr)
            return 1
        target = argv[i + 1]
        out_path = target if os.path.isabs(target) else os.path.join(ROOT, target)

    for req in ('index.template.html', 'styles.css', 'app.js'):
        if not os.path.exists(os.path.join(SRC, req)):
            print('нет файла src/' + req, file=sys.stderr)
            return 1

    with open(os.path.join(SRC, 'index.template.html'), encoding='utf-8') as f:
        tpl = f.read()
    with open(os.path.join(SRC, 'styles.css'), encoding='utf-8') as f:
        css = f.read()
    with open(os.path.join(SRC, 'app.js'), encoding='utf-8') as f:
        js = f.read()

    js = js.replace('{{VERSION}}', MARK)

    html = tpl
    html = html.replace('/*{{FONTS}}*/', build_fonts())
    html = html.replace('/*{{CSS}}*/', css)
    html = html.replace('/*{{IMAGES}}*/', build_images())
    html = html.replace('/*{{VOICE}}*/', build_voice())
    html = html.replace('/*{{JS}}*/', js)

    left = re.findall(r'\{\{[A-Z]+\}\}|/\*\{\{[A-Z]+\}\}\*/', html)
    if left:
        print('не подставлены:', left, file=sys.stderr)
        return 1

    os.makedirs(os.path.dirname(out_path) or '.', exist_ok=True)
    with open(out_path, 'w', encoding='utf-8') as f:
        f.write(html)

    size = os.path.getsize(out_path)
    print('Собрано: %s (%.1f МБ)' % (out_path, size / (1024 * 1024)))
    print('Метка сборки:', MARK)
    return 0


if __name__ == '__main__':
    sys.exit(main())
