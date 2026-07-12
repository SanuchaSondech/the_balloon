"""Create one soft hover shadow from a PNG or WebP path.

Example:
    python tools/create_hover.py art-source/acts/act-0/screens/screen-1/balloon.png

The command creates assets/acts/act-0/screens/screen-1/balloon-hover.webp.
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

try:
    from PIL import Image, ImageChops, ImageDraw, ImageFilter
except ImportError:
    sys.exit("Pillow is required. Install it with: python -m pip install Pillow")


# Keep this equal to the default padding in src/shared/interactions/hover.ts.
HOVER_PADDING = 24
OUTLINE_WIDTH = 6
SHADOW_BLUR = 10
SHADOW_STRENGTH = 2


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Create a soft -hover.webp shadow.")
    parser.add_argument("input_path", nargs="?", type=Path, help="PNG or WebP source path")
    parser.add_argument("--output", type=Path, help="Optional output path")
    return parser.parse_args()


def find_crop_box(image: Image.Image) -> tuple[int, int, int, int]:
    alpha = image.getchannel("A")
    crop_box = alpha.getbbox()

    if crop_box is None:
        return (0, 0, image.width, image.height)

    return crop_box


def get_default_output_path(source: Path) -> Path:
    source_root = Path("art-source").resolve()

    try:
        relative_path = source.resolve().relative_to(source_root)
        output_folder = Path("assets") / relative_path.parent
    except ValueError:
        output_folder = source.parent

    return output_folder / f"{source.stem}-hover.webp"


def make_shadow(image: Image.Image) -> Image.Image:
    crop_box = find_crop_box(image)
    cropped_image = image.crop(crop_box)
    alpha = cropped_image.getchannel("A")
    binary_alpha = alpha.point(lambda value: 255 if value > 0 else 0)

    padded_size = (
        binary_alpha.width + HOVER_PADDING * 2,
        binary_alpha.height + HOVER_PADDING * 2,
    )
    padded_alpha = Image.new("L", padded_size, 0)
    padded_alpha.paste(binary_alpha, (HOVER_PADDING, HOVER_PADDING))

    closed_alpha = padded_alpha.filter(ImageFilter.MaxFilter(15))
    closed_alpha = closed_alpha.filter(ImageFilter.MinFilter(15))

    silhouette = closed_alpha.copy()
    ImageDraw.floodfill(silhouette, (0, 0), 128)
    silhouette = silhouette.point(lambda value: 0 if value == 128 else 255)

    expanded_silhouette = silhouette.filter(ImageFilter.MaxFilter(OUTLINE_WIDTH * 2 + 1))
    outline_alpha = ImageChops.subtract(expanded_silhouette, silhouette)
    shadow_alpha = outline_alpha.filter(ImageFilter.GaussianBlur(SHADOW_BLUR))

    def increase_shadow_strength(value: int) -> int:
        return min(255, value * SHADOW_STRENGTH)

    shadow_alpha = shadow_alpha.point(increase_shadow_strength)
    shadow = Image.new("RGBA", padded_size, (255, 255, 255, 0))
    shadow.putalpha(shadow_alpha)
    return shadow


def main() -> int:
    args = parse_args()
    source = args.input_path

    if source is None:
        entered_path = input("Paste the PNG or WebP path: ").strip().strip('"')
        source = Path(entered_path)

    if not source.is_file():
        print(f"File not found: {source}", file=sys.stderr)
        return 1

    if source.stem.endswith("-hover"):
        print("Choose the original image, not an existing -hover file.", file=sys.stderr)
        return 1

    output = args.output

    if output is None:
        output = get_default_output_path(source)

    with Image.open(source) as opened_image:
        image = opened_image.convert("RGBA")
        shadow = make_shadow(image)

    output.parent.mkdir(parents=True, exist_ok=True)
    shadow.save(output, "WEBP", lossless=True, method=6)
    print(f"Created hover shadow: {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
