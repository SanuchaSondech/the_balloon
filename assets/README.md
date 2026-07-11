# Game-ready art structure

`assets/` is the only art folder Vite exposes to the browser. It contains
generated WebP files only; do not put source PNGs here.

```text
assets/
  acts/
    act-0/
      background/             # Layers shared by every screen in this act
      screens/
        screen-1/             # Art used only by this screen
        screen-2/
        screen-3/
    act-1/                    # Create this folder for the next act
      background/
      screens/
        screen-1/
```

The corresponding PNG originals live in `art-source/` with exactly the same
folder layout. Use lowercase, hyphen-separated names for folders and files
(for example, `act-1`, `screen-4`, `balloon-top.png`).

Run this from the project root after adding or changing art:

```powershell
python tools/convert_png_to_webp.py
```

It crops transparent space from objects, but leaves every image in a
`background` folder at its full size. The original PNG's crop x/y is appended
to `art-source/crop-report.md`; use that as a reference when entering manual
positions and scales in each screen's `layout.ts`.

For every non-background image, it also creates a matching `-hover.webp`
outline. This is a lightweight, pre-rendered hover layer; the game only loads
one when that object needs hover feedback.

To regenerate WebP files after editing a PNG, use
`python tools/convert_png_to_webp.py --update`. Use `--force` to rebuild every
WebP file, for example after changing the crop settings.

When an act or screen becomes playable, create its Phaser Scene and register
it in `src/game/config.ts`.
