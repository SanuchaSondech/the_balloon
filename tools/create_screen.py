"""Create the folders and beginner-friendly TypeScript files for one game screen."""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Create a new Act screen. Example: python tools/create_screen.py act-0 screen-2"
    )
    parser.add_argument("act", help="Act folder name, for example act-0")
    parser.add_argument("screen", help="Screen folder name, for example screen-2")
    return parser.parse_args()


def is_valid_folder_name(value: str, prefix: str) -> bool:
    return re.fullmatch(rf"{prefix}-\d+", value) is not None


def make_scene_class_name(screen_name: str) -> str:
    screen_number = screen_name.removeprefix("screen-")
    return f"Screen{screen_number}Scene"


def write_file(path: Path, content: str) -> None:
    path.write_text(content, encoding="utf-8", newline="\n")
    print(f"Created: {path}")


def create_texts_file_if_missing(path: Path) -> None:
    if path.exists():
        return

    write_file(
        path,
        """{
  \"th\": {
    \"common\": {
      \"continue\": \"กดเพื่อไปต่อ\"
    }
  },
  \"en\": {
    \"common\": {
      \"continue\": \"Click to continue\"
    }
  }
}
""",
    )


def create_texts_helper_if_missing(path: Path) -> None:
    if path.exists():
        return

    write_file(
        path,
        """import texts from './texts.json';
import { getGameSettings } from '../../shared/settings/gameSettings';

export type ActTexts = (typeof texts)['th'];

/** Returns the currently selected language for this Act. */
export function getActTexts(): ActTexts {
  return texts[getGameSettings().language];
}
""",
    )


def main() -> int:
    args = parse_args()

    if not is_valid_folder_name(args.act, "act"):
        print("Act must look like act-0, act-1, or act-2.", file=sys.stderr)
        return 1

    if not is_valid_folder_name(args.screen, "screen"):
        print("Screen must look like screen-1, screen-2, or screen-3.", file=sys.stderr)
        return 1

    scene_class_name = make_scene_class_name(args.screen)
    scene_key = f"{args.act}-{args.screen}"
    source_art_folder = Path("art-source") / "acts" / args.act / "screens" / args.screen
    act_code_folder = Path("src") / "acts" / args.act
    screen_code_folder = act_code_folder / args.screen
    texts_file = act_code_folder / "texts.json"
    texts_helper_file = act_code_folder / "texts.ts"

    act_code_folder.mkdir(parents=True, exist_ok=True)
    create_texts_file_if_missing(texts_file)
    create_texts_helper_if_missing(texts_helper_file)

    if screen_code_folder.exists():
        print(f"Screen code already exists: {screen_code_folder}", file=sys.stderr)
        return 1

    source_art_folder.mkdir(parents=True, exist_ok=True)
    screen_code_folder.mkdir(parents=True)

    assets_file = screen_code_folder / "assets.ts"
    layout_file = screen_code_folder / "layout.ts"
    scene_file = screen_code_folder / f"{scene_class_name}.ts"

    write_file(
        assets_file,
        f"""const ROOT = 'acts/{args.act}/screens/{args.screen}';

// Add one entry here for every WebP file this screen uses.
export const {args.screen.replace('-', '')}Assets = {{
  // example: key: `${{ROOT}}/file-name.webp`,
}} as const;
""",
    )

    write_file(
        layout_file,
        """// Keep x, y and scale here. These values are intentionally edited by hand.
export const layout = {
  // example: key: { x: 0, y: 0, scale: 1, origin: 0},
} as const;
""",
    )

    write_file(
        scene_file,
        f"""import Phaser from 'phaser';
import {{ {args.screen.replace('-', '')}Assets }} from './assets';
import {{ layout }} from './layout';

export class {scene_class_name} extends Phaser.Scene {{
  constructor() {{
    super('{scene_key}');
  }}

  preload(): void {{
    // Example:
    // this.load.image('my-object', {args.screen.replace('-', '')}Assets.key);
  }}

  create(): void {{
    // Example:
    // const object = this.add.image(layout.key.x, layout.key.y, 'my-object');
    // object.setOrigin(0);
    // object.setScale(layout.key.scale);
  }}
}}
""",
    )

    print("\nNext steps:")
    print(f"1. Put PNG files in: {source_art_folder}")
    print("2. Run: npm run assets")
    print(f"3. Fill in: {assets_file} and {layout_file}")
    print(f"4. Add dialog text to: {texts_file}")
    print(f"5. Read dialog text with getActTexts() from: {texts_helper_file}")
    print(f"6. Add {scene_class_name} to src/game/config.ts when you want to play it.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
