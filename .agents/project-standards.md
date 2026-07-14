# มาตรฐานโค้ด The Balloon

เอกสารนี้คือกฎกลางสำหรับคนและ AI ทุกตัวที่แก้เกมนี้ เป้าหมายคือให้โค้ด
อ่านง่าย แก้ต่อได้ง่าย และไม่ทำให้เกมหน่วงเมื่อ Act หรือ Screen เพิ่มขึ้น

## หลักสำคัญ

1. แก้เฉพาะส่วนที่งานต้องใช้ อย่าเปลี่ยนชื่อหรือจัดระเบียบไฟล์ทั้งโปรเจกต์โดยไม่มีเหตุผล
2. เลือกโค้ดที่ชัดเจนก่อนโค้ดที่สั้น เจ้าของโปรเจกต์รู้ JavaScript จึงควรอ่าน TypeScript ได้ใกล้เคียง JavaScript
3. ทุกการเปลี่ยนต้องรักษา 1920 x 1080, Phaser canvas เดียว และการเล่นด้วย mouse/touch
4. รัน `npm run build` หลังแก้ TypeScript, JSON ที่ import, config หรือ shared helper
5. ห้ามเพิ่ม React, Tailwind, library ใหม่, shader หรือ asset ใหญ่ โดยไม่ขออนุญาตก่อน

## โครงสร้างและหน้าที่ของไฟล์

```text
src/
  acts/
    act-x/
      texts.json              # ข้อความทุกบทสนทนาของ Act นี้
      texts.ts                # เลือกข้อความตามภาษาใน settings
      background.ts           # URL เฟรมพื้นหลังที่ใช้ร่วมกัน
      screen-x/
        assets.ts             # URL WebP ที่ Screen ใช้
        layout.ts             # x, y, scale, origin และตัวเลขที่ปรับงานภาพ
        ScreenXScene.ts       # กติกาและลำดับการเล่นของ Screen
  shared/                     # helper ที่พิสูจน์แล้วว่าใช้ซ้ำตั้งแต่ 2 Screen ขึ้นไป
  game/config.ts              # รายชื่อ Scene ที่ Phaser ต้องโหลด
```

- ห้ามใส่ตำแหน่งภาพใน `ScreenXScene.ts` หากเป็นค่าที่ผู้ทำภาพควรปรับ ให้ใส่ใน `layout.ts`
- `assets.ts` เก็บ path เท่านั้น ไม่เก็บ logic
- `texts.json` เก็บข้อความเท่านั้น ไม่ใส่ tag HTML เช่น `<p>` และไม่ใส่ logic ของเกม
- เริ่ม Screen ใหม่ด้วย `npm run screen -- act-x screen-y` เพื่อให้ได้โครงสร้างพื้นฐานที่ตรงกัน
- เพิ่ม Scene ใน `src/game/config.ts` เมื่อ Screen พร้อมเล่นเท่านั้น

## ข้อความและ dialog

ข้อความ dialog ทุกประโยคต้องอยู่ใน `src/acts/act-x/texts.json` เสมอ เพื่อเปลี่ยนภาษาในอนาคตได้โดยไม่แก้ Scene

```json
{
  "th": {
    "screen5": {
      "intro": ["ข้อความแรก", "ข้อความที่สอง"]
    }
  },
  "en": {
    "screen5": {
      "intro": ["First message", "Second message"]
    }
  }
}
```

```ts
import { getActTexts } from '../texts';

this.dialogBox.showMessages(100, 780, 1720, 220, getActTexts().screen5.intro);
```

- ข้อความที่หลาย Screen ใช้ร่วมกันใน Act ให้เก็บใน `common` เช่น `common.continue`
- ใช้ `NormalDialogController` แทนการสร้าง dialog, hit box หรือ typewriter ใหม่ในแต่ละ Screen
- ถ้าต้องการตัวเลือก ให้ใช้ `NormalChoiceDialogController` จาก `src/shared/dialogs/normalChoice.ts`; ตัวเลือกต้องส่งเป็น `label`, `onSelect` และ `callbackScope` และไม่สร้าง hit box ของตัวเลือกซ้ำใน Scene
- ก่อน dialog ที่หน่วงเวลา ให้เรียก `this.dialogBox.blockInput()` ก่อน แล้วจึงใช้ `delayedCall()` เพื่อกันผู้เล่นกดวัตถุด้านหลัง
- อย่าเขียนข้อความภาษาไทยไว้ใน `.ts` ยกเว้น comment หรือข้อความ error เพื่อการพัฒนา
- ทุก key ใน `th` และ `en` ต้องมีโครงสร้างตรงกัน เพื่อให้เปลี่ยนภาษาแล้วไม่ error

## รูปแบบ TypeScript ที่ต้องการ

```ts
private createPlayer(): void {
  this.player = createLayoutImage(this, textureKeys.player, screenLayout.player);
}

private startFlight(): void {
  if (this.player === undefined) {
    return;
  }

  // ทำงานต่อเมื่อ player มีอยู่จริง
}
```

- ใช้ชื่อที่บอกหน้าที่: `createPlayer`, `startFlight`, `finishFlight`, `destroyBalloon`
- เมธอดหนึ่งทำงานหลักเพียงเรื่องเดียว แยกเมธอดเมื่อชื่อช่วยให้เข้าใจลำดับเกมได้ชัดขึ้น
- ใช้ early return สำหรับกรณี object ยังไม่มี หรือสถานะไม่อนุญาต
- ระบุชนิดของ field และ return type ของ method ให้ชัด เช่น `: void`, `: boolean`
- เขียน callback ให้ชัดเจนด้วย named method และ `callbackScope: this` เมื่อ Phaser ต้องเรียกกลับภายหลัง
- หลีกเลี่ยง arrow function สั้น ๆ, nested callback, ตัวแปรอักษรเดียว และ ternary ที่ซับซ้อนใน Scene
- ไม่ต้องสร้าง method ที่เรียก method อื่นเฉย ๆ หากไม่มีชื่อที่เพิ่มความหมายหรือไม่มีหน้าที่แยกชัดเจน
- ไฟล์และ asset ใช้ `kebab-case`; ตัวแปร, method, field และ key ใหม่ใช้ `camelCase` หลีกเลี่ยง `_` ในชื่อใหม่

## Phaser interaction และ animation

- ใช้ helper ใน `src/shared` ก่อนสร้าง interaction ซ้ำ เช่น `enableClick`, `enableDrag`, `enableHoverShadow`, `playFrameLoop`, `transitionWithFade`
- ถ้า helper ถูกใช้เพียง Screen เดียว ให้เก็บไว้ใน Screen นั้นก่อน ย้ายไป `shared` เมื่อมีอย่างน้อย 2 Screen ใช้จริง
- วัตถุที่กดหรือ drag ต้องใช้ pixel-perfect interaction หากรูปมีพื้นที่โปร่งใสและต้องตรงตามเส้นจริง
- hover ใช้รูป `ชื่อวัตถุ-hover.webp` ที่สร้างล่วงหน้าเท่านั้น: สร้าง shadow ก่อนรูปจริง, เริ่มด้วย `setVisible(false)`, และใช้ `enableHoverShadow`
- ไม่ทำ glow, blur, crop หรือคำนวณ alpha ของ PNG ระหว่างเล่นเกม เพราะเป็นงานหนักและทำให้ pointer ตอบสนองช้า
- สำหรับ animation หลายเฟรมที่ตำแหน่งเท่ากัน ใช้ `playFrameLoop`; หากแต่ละเฟรมตำแหน่งต่างกัน ใช้ `playVisibilityLoop`
- ใช้ tween หรือ `time.addEvent` สำหรับเหตุการณ์ตามเวลา แทน `update()` เมื่อไม่จำเป็นต้องทำงานทุก frame
- animation ที่เพิ่มใหม่ต้องใช้ `getAnimationDuration()` หรือ helper animation ที่มีอยู่ เพื่อให้ปุ่มปิดภาพเคลื่อนไหวมีผล

## การตั้งค่าและเสียง

- ค่า settings อยู่ใน `shared/settings/gameSettings.ts` และถูกบันทึกใน `localStorage`
- ห้ามอ่านหรือเขียน `localStorage` จาก Scene โดยตรง ให้ใช้ `getGameSettings()` และ `updateGameSettings()`
- เสียงใหม่ต้องเล่นผ่าน `shared/sound/gameSound.ts` เพื่อให้ volume เอฟเฟกต์และเพลงแยกกัน

## ประสิทธิภาพและการเก็บกวาด

- อย่าสร้าง image, container, tween, timer หรือ listener ใหม่ซ้ำทุก frame, ทุก `pointermove` หรือทุกครั้งที่ hover
- เก็บ object ที่ต้องใช้ซ้ำไว้ใน field ของ Scene แล้วอัปเดต object เดิม
- เมื่อวัตถุจบหน้าที่ ให้ `disableInteractive()` ก่อน และ `destroy()` เมื่อไม่ใช้แล้ว
- ก่อนทำลาย object ที่กำลัง tween ให้ `this.tweens.killTweensOf(object)` ก่อน
- เก็บ `TimerEvent` ที่วนซ้ำไว้ใน field และเรียก `remove(false)` เมื่อ mechanic จบ
- หลีกเลี่ยง `update()` หากต้องใช้จริง ให้คำนวณจาก delta time และไม่สร้าง object ใหม่ภายในนั้น
- ก่อนเปลี่ยน Scene ใช้ `transitionWithFade()` แทน `scene.start()` โดยตรง เพื่อกัน click ซ้ำระหว่างเปลี่ยนฉาก
- ใช้ `gameDebug.report()` และ `gameDebug.listObjects()` ตอน dev เพื่อตรวจ object/tween ที่ค้าง

## ก่อนส่งงาน

1. ตรวจว่ามี asset และ texture key ตรงกัน
2. ตรวจว่า object ที่ถูกทำลายไม่มี timer/tween/interaction ทำงานต่อ
3. ตรวจว่า dialog บล็อก interaction ด้านหลังระหว่างอ่าน
4. รัน `npm run build`
5. สรุปไฟล์ที่แก้, วิธีทดสอบ และข้อสมมติที่ทำไว้ให้เจ้าของโปรเจกต์
