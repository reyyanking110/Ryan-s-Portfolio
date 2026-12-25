"""
Regenerate responsive image variants and the Open Graph image.

    pip install pillow
    python3 scripts/optimize-images.py

For every source image this writes `${name}-${width}.webp` variants
next to the original (the naming convention used by
`responsiveSrcSet` in src/App.tsx), and crops
`public/previews/portfolio.webp` to a 1200x630 `og.webp` for social
sharing, and derives the PWA app icons (192/512/maskable/Apple touch)
in `public/` from `public/brand/logo.webp`. Re-run after replacing any
source image in `public/`.

Project preview screenshots themselves are captured manually from
the live project pages (see README) and committed at full size;
this script only derives sizes from them.
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

# (source image, variant widths to generate)
IMAGES: list[tuple[Path, list[int]]] = [
    (PUBLIC / "brand" / "portrait.webp", [480, 768]),
    (PUBLIC / "brand" / "services.webp", [480, 768]),
    (PUBLIC / "previews" / "flappy.webp", [640, 1024]),
    (PUBLIC / "previews" / "flow.webp", [640, 1024]),
    (PUBLIC / "previews" / "blink.webp", [640, 1024]),
    (PUBLIC / "previews" / "portfolio.webp", [640, 1024]),
]

OG_SOURCE = PUBLIC / "previews" / "portfolio.webp"
OG_OUTPUT = PUBLIC / "previews" / "og.webp"
OG_SIZE = (1200, 630)

LOGO_SOURCE = PUBLIC / "brand" / "logo.webp"
# (output filename, pixel size) for installable-app and touch icons.
PWA_ICONS: list[tuple[str, int]] = [
    ("icon-192.png", 192),
    ("icon-512.png", 512),
    ("apple-touch-icon.png", 180),
]
MASKABLE_ICON = ("maskable-512.png", 512)
MASKABLE_PADDING_RATIO = 0.78  # logo occupies 78% of canvas; rest is safe-zone padding
BACKGROUND = (11, 11, 12)  # matches --paper / theme-color #0b0b0c


def save_webp(image: Image.Image, path: Path) -> None:
    image.save(path, "WEBP", quality=82, method=6)
    print(f"{path.relative_to(ROOT)}: {path.stat().st_size // 1024} KB")


def make_variants() -> None:
    for source, widths in IMAGES:
        with Image.open(source) as image:
            image = image.convert("RGB")
            for width in widths:
                if width >= image.width:
                    continue
                height = round(image.height * width / image.width)
                variant = image.resize((width, height), Image.LANCZOS)
                output = source.with_name(f"{source.stem}-{width}.webp")
                save_webp(variant, output)


def make_og_image() -> None:
    """Top-crop the portfolio screenshot to the 1200x630 OG aspect ratio."""
    with Image.open(OG_SOURCE) as image:
        image = image.convert("RGB")
        target_ratio = OG_SIZE[0] / OG_SIZE[1]
        crop_height = round(image.width / target_ratio)
        if crop_height <= image.height:
            cropped = image.crop((0, 0, image.width, crop_height))
        else:
            crop_width = round(image.height * target_ratio)
            cropped = image.crop((0, 0, crop_width, image.height))
        save_webp(cropped.resize(OG_SIZE, Image.LANCZOS), OG_OUTPUT)


def make_pwa_icons() -> None:
    """Derive installable-app icons (192/512, maskable, Apple touch) from the logo."""
    with Image.open(LOGO_SOURCE) as image:
        logo = image.convert("RGB")
        for filename, size in PWA_ICONS:
            save_png(logo.resize((size, size), Image.LANCZOS), PUBLIC / filename)

        size = MASKABLE_ICON[1]
        inner = round(size * MASKABLE_PADDING_RATIO)
        canvas = Image.new("RGB", (size, size), BACKGROUND)
        resized = logo.resize((inner, inner), Image.LANCZOS)
        offset = (size - inner) // 2
        canvas.paste(resized, (offset, offset))
        save_png(canvas, PUBLIC / MASKABLE_ICON[0])


def save_png(image: Image.Image, path: Path) -> None:
    image.save(path, "PNG", optimize=True)
    print(f"{path.relative_to(ROOT)}: {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    make_variants()
    make_og_image()
    make_pwa_icons()
