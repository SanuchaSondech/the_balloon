# โครงสร้างโค้ดของ Screen

Screen ที่เล่นได้แต่ละหน้าเป็นเจ้าของ layout, assets และพฤติกรรมของตัวเอง

```text
acts/
  act-0/
    texts.json                # ข้อความ dialog ทุก Screen ของ Act นี้
    texts.ts                  # เลือกข้อความตามภาษาที่ผู้เล่นตั้งไว้
    background.ts              # เฟรมพื้นหลังที่ใช้ร่วมกันใน Act
    screen-1/
      assets.ts                # URL รูปที่ใช้เฉพาะ Screen นี้
      layout.ts                # ตำแหน่งและค่าที่ปรับได้เฉพาะ Screen
      Screen1Scene.ts          # การโหลดและพฤติกรรมการเล่น
```

เพิ่ม Screen ใหม่ด้วย `npm run screen -- act-0 screen-2` แทนการ copy ไฟล์เอง
จากนั้นเพิ่ม Scene ใน `src/game/config.ts` ส่วน interaction ใช้ซ้ำให้อยู่ใน
`src/shared/interactions/` เช่น `click.ts`, `hold.ts` หรือ `drag.ts`

ข้อความใหม่ต้องเพิ่มในทั้ง `th` และ `en` ของ `acts/act-0/texts.json` แล้ว import ด้วย
`import { getActTexts } from '../texts';` ใน Scene ห้ามเก็บข้อความที่ผู้เล่นเห็นไว้ใน `ScreenNScene.ts`
