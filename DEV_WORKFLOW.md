# Fast development workflow

## Add a new screen

```powershell
npm run screen -- act-0 screen-2
```

This creates the source-art folder and three code files for that screen.

1. Put PNG artwork in `art-source/acts/act-0/screens/screen-2/`.
2. Convert new or changed images:

   ```powershell
   npm run assets
   ```

3. Add each required WebP filename in `assets.ts`.
4. Enter the object's manual `x`, `y`, and `scale` in `layout.ts`. Use
   `art-source/crop-report.md` only as a position reference.
5. Write that screen's rules in its `ScreenNScene.ts`.
6. Register the Scene in `src/game/config.ts` when it should be playable.

## Daily commands

```powershell
npm run dev       # Start the local game server
npm run assets    # Convert only new or changed PNG files
npm run build     # Check TypeScript and create the production build
```

Use `npm run assets:force` only when you want to regenerate every WebP file.
