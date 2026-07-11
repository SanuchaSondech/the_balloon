"""Create smaller WebP files from transparent PNG game art.

The script never changes art-source/. It crops transparent pixels from normal
objects, preserves full-size backgrounds, and appends a crop reference report.
"""

from __future__ import annotations

import argparse
from datetime import datetime
import sys
from pathlib import Path

try:
    from PIL import Image, ImageChops, ImageDraw, ImageFilter
except ImportError:
    sys.exit("Pillow is required. Install it with: python -m pip install Pillow")


# Keep this equal to the padding value in src/shared/interactions/hover.ts.
HOVER_PADDING = 12
HOVER_OUTLINE_WIDTH = 6


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Convert and trim PNG game art to WebP.")
    parser.add_argument("--source", type=Path, default=Path("art-source"))
    parser.add_argument("--output", type=Path, default=Path("assets"))
    parser.add_argument("--report", type=Path, default=Path("art-source/crop-report.md"))
    parser.add_argument("--quality", type=int, default=90, choices=range(1, 101))
    parser.add_argument("--padding", type=int, default=0)
    parser.add_argument(
        "--keep-full-canvas-folder",
        action="append",
        default=["background"],
        help="Folder name whose images must remain full-size. Can be used more than once.",
    )
    parser.add_argument("--update", action="store_true", help="Rebuild when the PNG is newer.")
    parser.add_argument("--force", action="store_true", help="Rebuild every WebP file.")
    parser.add_argument("--dry-run", action="store_true")
    return parser.parse_args()


def should_keep_full_canvas(relative_path: Path, folder_names: list[str]) -> bool:
    path_parts = [part.lower() for part in relative_path.parts]
    names_to_keep = [name.lower() for name in folder_names]
    return any(folder_name in path_parts for folder_name in names_to_keep)


def find_crop_box(image: Image.Image, padding: int) -> tuple[int, int, int, int]:
    alpha_channel = image.getchannel("A")
    crop_box = alpha_channel.getbbox()

    if crop_box is None:
        return (0, 0, image.width, image.height)

    left, top, right, bottom = crop_box
    return (
        max(0, left - padding),
        max(0, top - padding),
        min(image.width, right + padding),
        min(image.height, bottom + padding),
    )


def needs_conversion(source: Path, target: Path, update: bool, force: bool) -> bool:
    if force or not target.exists():
        return True

    if update and source.stat().st_mtime > target.stat().st_mtime:
        return True

    return False


def convert(source: Path, target: Path, crop_box: tuple[int, int, int, int], quality: int) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)

    with Image.open(source) as opened_image:
        image = opened_image.convert("RGBA")
        cropped_image = image.crop(crop_box)
        cropped_image.save(target, "WEBP", quality=quality, method=6)

    print(f"Converted: {source} -> {target}")


def make_hover_target(target: Path) -> Path:
    return target.with_name(f"{target.stem}-hover{target.suffix}")


def create_hover_outline(
    source: Path,
    crop_box: tuple[int, int, int, int],
    hover_target: Path,
) -> None:
    """Create a white, outer-only outline without using a runtime shader."""
    with Image.open(source) as opened_image:
        image = opened_image.convert("RGBA")
        cropped_image = image.crop(crop_box)
        alpha = cropped_image.getchannel("A")

    binary_alpha = alpha.point(lambda value: 255 if value > 0 else 0)
    padded_size = (
        binary_alpha.width + HOVER_PADDING * 2,
        binary_alpha.height + HOVER_PADDING * 2,
    )
    padded_alpha = Image.new("L", padded_size, 0)
    padded_alpha.paste(binary_alpha, (HOVER_PADDING, HOVER_PADDING))

    # Close small gaps before filling. This ignores fine interior line details.
    closed_alpha = padded_alpha.filter(ImageFilter.MaxFilter(15))
    closed_alpha = closed_alpha.filter(ImageFilter.MinFilter(15))

    # Flood-fill the outside. Everything left is the object's outer silhouette.
    silhouette = closed_alpha.copy()
    ImageDraw.floodfill(silhouette, (0, 0), 128)
    silhouette = silhouette.point(lambda value: 0 if value == 128 else 255)

    filter_size = HOVER_OUTLINE_WIDTH * 2 + 1
    expanded_silhouette = silhouette.filter(ImageFilter.MaxFilter(filter_size))
    outline_alpha = ImageChops.subtract(expanded_silhouette, silhouette)

    outline = Image.new("RGBA", padded_size, (255, 255, 255, 0))
    outline.putalpha(outline_alpha)
    hover_target.parent.mkdir(parents=True, exist_ok=True)
    outline.save(hover_target, "WEBP", lossless=True, method=6)
    print(f"Created hover outline: {hover_target}")


def append_crop_report(report_path: Path, rows: list[dict[str, object]], dry_run: bool) -> None:
    if dry_run:
        print(f"Would update report: {report_path}")
        return

    report_path.parent.mkdir(parents=True, exist_ok=True)
    is_new_report = not report_path.exists()

    with report_path.open("a", encoding="utf-8") as report:
        if is_new_report:
            report.write("# PNG crop reference\n\n")
            report.write("This file is generated by `tools/convert_png_to_webp.py`.\n")
            report.write("Use its x/y as a reference when writing manual positions in `layout.ts`.\n")

        report.write(f"\n## Run: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}\n\n")
        report.write("| File | Original canvas | Cropped x, y | Cropped size |\n")
        report.write("| --- | --- | --- | --- |\n")

        for row in rows:
            report.write(
                f"| `{row['file']}` | {row['original_width']} × {row['original_height']} "
                f"| {row['x']}, {row['y']} | {row['width']} × {row['height']} |\n"
            )

    print(f"Updated crop reference: {report_path}")


def main() -> int:
    args = parse_args()
    if not args.source.is_dir():
        print(f"Source folder not found: {args.source}", file=sys.stderr)
        return 1

    converted = 0
    hover_outlines_created = 0
    skipped = 0
    report_rows: list[dict[str, object]] = []

    for source in sorted(args.source.rglob("*.png")):
        relative_png_path = source.relative_to(args.source)
        relative_webp_path = relative_png_path.with_suffix(".webp")
        target = args.output / relative_webp_path

        with Image.open(source) as opened_image:
            image = opened_image.convert("RGBA")
            original_width = image.width
            original_height = image.height

            keep_full_canvas = should_keep_full_canvas(
                relative_png_path,
                args.keep_full_canvas_folder,
            )

            if keep_full_canvas:
                crop_box = (0, 0, original_width, original_height)
            else:
                crop_box = find_crop_box(image, args.padding)

        left, top, right, bottom = crop_box
        report_rows.append({
            "file": relative_webp_path.as_posix(),
            "original_width": original_width,
            "original_height": original_height,
            "x": left,
            "y": top,
            "width": right - left,
            "height": bottom - top,
        })

        should_convert_image = needs_conversion(source, target, args.update, args.force)

        if should_convert_image:
            if args.dry_run:
                print(f"Would convert: {source} -> {target}")
            else:
                convert(source, target, crop_box, args.quality)
            converted += 1
        else:
            skipped += 1

        # Backgrounds do not need a hover outline. Every other image gets one;
        # it costs disk space only until a Scene actually loads that hover file.
        if not keep_full_canvas:
            hover_target = make_hover_target(target)
            should_create_hover = needs_conversion(
                source,
                hover_target,
                args.update,
                args.force,
            )

            if should_create_hover:
                if args.dry_run:
                    print(f"Would create hover outline: {hover_target}")
                else:
                    create_hover_outline(source, crop_box, hover_target)
                hover_outlines_created += 1

    append_crop_report(args.report, report_rows, args.dry_run)
    action = "Would convert" if args.dry_run else "Converted"
    print(f"{action} {converted} image file(s); skipped {skipped} existing image file(s).")
    print(f"Created {hover_outlines_created} hover outline file(s).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
