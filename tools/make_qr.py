#!/usr/bin/env python3
"""Write the download page's QR codes (web/img/qr-*.svg).

They point at the latest release's phone packages, so they never need
regenerating for a new version. Needs: pip install qrcode
"""
import pathlib
import qrcode
import qrcode.image.svg

BASE = "https://github.com/dmdhrumilmistry/KrsnaLeela/releases/latest/download/"
CODES = {"android": "KrsnaLeela-android.apk", "ios": "KrsnaLeela-ios.ipa"}
out = pathlib.Path(__file__).resolve().parent.parent / "web" / "img"

for name, file in CODES.items():
    qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=2,
                       image_factory=qrcode.image.svg.SvgPathFillImage)
    qr.add_data(BASE + file)
    svg = qr.make_image().to_string(encoding="unicode")
    # Ink on parchment, matching the page
    svg = svg.replace('fill="#000000"', 'fill="#3b2622"').replace('fill="white"', 'fill="#fdf6ea"')
    svg = svg.replace('width="45mm" height="45mm" ', '')
    (out / f"qr-{name}.svg").write_text(svg)
    print("wrote", out / f"qr-{name}.svg")
