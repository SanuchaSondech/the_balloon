# คู่มือโค้ดใน src

โปรเจกต์นี้ใช้ TypeScript แต่ตั้งใจเขียนโค้ดของ Screen ให้คล้าย JavaScript:
ใช้ฟังก์ชันที่มีชื่อชัดเจน, เช็กเงื่อนไขด้วย `return` ตั้งแต่ต้น และแยก
เมธอดให้แต่ละอันมีหน้าที่เดียว

```text
src/
  acts/       เนื้อหาที่เป็นของ Act และ Screen นั้นโดยเฉพาะ
  game/       การตั้งค่า Phaser และรายชื่อ Scene ของเกม
  shared/     ระบบใช้ซ้ำ: พื้นหลัง, dialog, click, hold และ drag
  main.ts     จุดเริ่มเกม ใช้การตั้งค่าจาก game/config.ts
  style.css   จัดขนาดหน้าเว็บและ canvas ไม่ได้วาดตัวเกม
```

## โฟลเดอร์ของ Screen

`acts/act-0/screen-1/` คือตัวอย่างที่ใช้เป็นต้นแบบสำหรับ Screen ใหม่

- `assets.ts` เก็บ URL ของรูปที่ Screen นี้ใช้
- `layout.ts` เก็บตำแหน่งและค่าที่ผู้ออกแบบแก้ได้
- `Screen1Scene.ts` โหลดรูปและเก็บพฤติกรรมของ Screen นี้เท่านั้น

ในระดับ Act จะมี `texts.json` หนึ่งไฟล์เสมอ เก็บข้อความ dialog ทุก Screen ของ Act นั้น
ห้ามเขียนข้อความที่ผู้เล่นเห็นไว้ใน Scene โดยตรง เพราะในอนาคตจะแยกภาษาได้ยาก
ไฟล์นี้มี key `th` และ `en`; Scene เรียกข้อความผ่าน `acts/act-x/texts.ts` เพื่อใช้ภาษาที่ผู้เล่นเลือก

## การตั้งค่าเกม

ปุ่มรูปเฟืองมุมขวาบนเปิด Settings ซึ่งบันทึกค่าใน browser ของผู้เล่น:

- เสียงเอฟเฟกต์และเพลง แยก slider คนละตัว
- เปิด/ปิดภาพเคลื่อนไหว: หยุด loop ภาพ, fade, typewriter และ transition ที่ใช้ helper กลาง
- ไทย / English: dialog ถัดไปจะใช้ภาษาที่เลือก

ระบบเสียงแบ่งเป็น 2 ระดับ: `assets/global/sounds/` สำหรับเสียงที่ทุก Screen ใช้ร่วมกัน เช่น click และ `assets/acts/act-x/sounds/` สำหรับเสียงเฉพาะ Act เช่น ambience
ปัจจุบันทุก Screen มี global click ส่วน Screen 1 มี ambience เป็นตัวอย่างของเสียง local
เมื่อเพิ่มเสียง ให้เล่นผ่าน `gameSound.playEffect()` หรือ `gameSound.playMusic()` เพื่อให้ slider มีผลเสมอ
รายละเอียดสำหรับ AI ที่รับงานเสียงโดยเฉพาะอยู่ใน `../.agents/sound-agents.md`

อ่าน Scene ตามลำดับนี้: `preload()` โหลดไฟล์, `create()` สร้างวัตถุที่เห็น
และ `update()` ทำงานทุก frame ของเกม การขยับแบบ `ความเร็ว × เวลาที่ผ่านไป`
ทำให้วัตถุเคลื่อนที่เร็วเท่ากันในอุปกรณ์ต่างกัน

## ตรวจเกมขณะรัน

เมื่อรัน `npm run dev` ให้เปิด Browser DevTools ด้วย `F12` แล้วใช้:

```js
gameDebug.report();
gameDebug.listObjects();
gameDebug.listScenes();
gameDebug.goTo('act-1-screen-1');
```

คำสั่งเหล่านี้มีเฉพาะตอนพัฒนา ใช้ดู object ที่ยังอยู่ใน Scene และจำนวน
tween ที่ทำงานอยู่ เพื่อช่วยหา object ที่ลืม `destroy()` หลังใช้งาน
`gameDebug.goTo('scene-key')` ใช้เปลี่ยนไปยัง Scene ที่ลงทะเบียนไว้ใน `src/game/config.ts`
โดยตรงจาก console เช่น `gameDebug.goTo('act-0-screen-4')`

## เงา hover

สร้างเงา hover เฉพาะเมื่อวัตถุนั้นต้องใช้:

```powershell
npm run hover -- art-source/acts/act-0/screens/screen-1/balloon.png
```

คำสั่งนี้สร้าง `balloon-hover.webp` ให้โหลดไฟล์เงานี้และสร้างก่อนรูปจริง
เพื่อให้มันอยู่ด้านหลัง จากนั้นใช้:

```ts
enableHoverShadow(this, balloon, balloonHover, {
  color: 0x8b0000,
});
```

สีเขียนแบบ hexadecimal RGB: `0xffd700` คือทอง และ `0xffffff` คือขาว
เงาที่สร้างล่วงหน้าจะถูกแสดงเมื่อ pointer อยู่เหนือวัตถุ จึงตอบสนองทันที
และไม่ใช้ glow shader โดยจะ fade เข้าและออกภายใน 300 ms

กฎโค้ดฉบับเต็มสำหรับ AI และผู้ร่วมพัฒนาอยู่ที่ `../AGENTS.md` และ
`../.agents/project-standards.md`
