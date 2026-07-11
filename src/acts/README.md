# Screen code structure

Each playable screen owns its layout, assets and behavior:

```text
acts/
  act-0/
    background.ts              # Shared act background frames
    screen-1/
      assets.ts                # URLs for this screen only
      layout.ts                # Object positions / screen-specific values
      Screen1Scene.ts          # Loading and gameplay behavior
```

To add a screen, run `npm run screen -- act-0 screen-2` instead of copying
files yourself. Then register its Scene in `src/game/config.ts`. Put general
interactions in `src/shared/interactions/`: `click.ts`, `hold.ts`, or `drag.ts`.
