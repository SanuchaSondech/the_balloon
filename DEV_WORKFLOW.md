# ขั้นตอนพัฒนาแบบรวดเร็ว

## เพิ่ม Screen ใหม่

```powershell
npm run screen -- act-0 screen-2
```

คำสั่งนี้จะสร้างโฟลเดอร์รูปต้นฉบับ, ไฟล์โค้ด 3 ไฟล์ และสร้าง
`src/acts/act-x/texts.json` ให้อัตโนมัติหาก Act นั้นยังไม่มีไฟล์นี้

1. วางภาพ PNG ใน `art-source/acts/act-0/screens/screen-2/`
2. แปลงภาพใหม่หรือภาพที่แก้ไขแล้ว:

   ```powershell
   npm run assets
   ```

3. เพิ่มชื่อไฟล์ WebP ที่ Screen ต้องใช้ใน `assets.ts`
4. กำหนด `x`, `y` และ `scale` ของวัตถุด้วยมือใน `layout.ts` โดยดู
   `art-source/crop-report.md` เป็นข้อมูลอ้างอิงตำแหน่งเดิม
5. เพิ่มข้อความทุก dialog ของ Screen ใน `src/acts/act-0/texts.json`
6. เขียนกติกาและพฤติกรรมของ Screen ใน `ScreenNScene.ts` โดย import `getActTexts` จาก `../texts`
7. เพิ่ม Scene เข้า `src/game/config.ts` เมื่อพร้อมให้เล่น

## คำสั่งที่ใช้ประจำ

```powershell
npm run dev       # เปิด local game server
npm run assets    # แปลงเฉพาะ PNG ใหม่หรือที่แก้ไขแล้ว
npm run hover -- art-source/acts/act-0/screens/screen-1/balloon.png
                  # สร้างเงา hover ให้เฉพาะวัตถุหนึ่งชิ้น
npm run build     # ตรวจ TypeScript และสร้าง production build
```

ใช้ `npm run assets:force` เฉพาะเมื่อต้องการสร้าง WebP ทุกไฟล์ใหม่ทั้งหมด

## กฎสำหรับ AI ที่ช่วยทำเกม

AI ที่เข้ามาช่วยต้องอ่าน `AGENTS.md` และ `.agents/project-standards.md` ก่อนแก้โค้ด
ไฟล์นี้กำหนดมาตรฐานการตั้งชื่อ, shared helper, dialog, animation และการเก็บกวาด object
เพื่อให้โค้ดยังคงอ่านและแก้ต่อได้ง่าย
