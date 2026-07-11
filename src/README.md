# Source-code guide

This project uses TypeScript, but screen code is deliberately written in a
plain JavaScript-like style: named functions, early `return` checks, and small
methods with one job each.

```text
src/
  acts/       Content that belongs to a specific act and screen.
  game/       Phaser game configuration and the Scene list.
  shared/     Reusable behavior: background loops, click, hold and drag.
  main.ts     Starts Phaser using game/config.ts.
  style.css   Sizes the web page and canvas; it does not draw the game.
```

## A screen folder

`acts/act-0/screen-1/` is the example to copy for a new screen.

- `assets.ts` contains URLs of its images.
- `layout.ts` contains positions and values that a designer may adjust.
- `Screen1Scene.ts` loads the images and contains only that screen's behavior.

Read a Scene in this order: `preload()` loads files, `create()` makes visible
objects, and `update()` runs every game frame. The balloon uses
`speed × elapsed time`, so it stays equally fast on different devices.

## Debugging a running game

When running `npm run dev`, open Browser DevTools with `F12` and use:

```js
gameDebug.report();
gameDebug.listObjects();
gameDebug.listScenes();
```

These commands exist only in development. They show objects still inside a
Scene and the number of active tweens, which helps find objects that were not
destroyed after use.

## Hover outline

The asset converter creates `balloon-hover.webp` beside `balloon.webp`. Load
both images, create the outline first (so it is behind the real object), then:

```ts
enableHoverOutline(balloon, balloonHover, { color: 0xffd700 });
```

The color uses hexadecimal RGB: `0xffd700` is gold and `0xffffff` is white.
The pre-rendered outline simply becomes visible while the pointer is over the
object. It is immediate and does not use a glow shader.
