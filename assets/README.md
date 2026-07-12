# โครงสร้างรูปที่เกมใช้

`assets/` คือโฟลเดอร์รูปเดียวที่ Vite เปิดให้ browser โหลดได้ ภายในเก็บ
เฉพาะไฟล์ WebP ที่สร้างแล้วเท่านั้น ห้ามวาง PNG ต้นฉบับในโฟลเดอร์นี้

```text
assets/
  acts/
    act-0/
      background/             # ภาพที่ใช้ร่วมกันในทุก Screen ของ Act นี้
      screens/
        screen-1/             # รูปที่ใช้เฉพาะ Screen นี้
        screen-2/
        screen-3/
    act-1/                    # สร้างโฟลเดอร์นี้เมื่อต้องการ Act ถัดไป
      background/
      screens/
        screen-1/
```

ไฟล์ PNG ต้นฉบับจะอยู่ใน `art-source/` โดยมีโครงสร้างโฟลเดอร์เหมือนกัน
ตั้งชื่อโฟลเดอร์และไฟล์ด้วยตัวพิมพ์เล็กและขีดกลาง เช่น `act-1`,
`screen-4`, `balloon-top.png`

หลังเพิ่มหรือแก้ไขภาพ ให้รันจาก project root:

```powershell
npm run assets
```

คำสั่งนี้จะ crop พื้นที่โปร่งใสของวัตถุ แต่จะคงภาพในโฟลเดอร์
`background` ให้มีขนาดเต็ม ภายใน `art-source/crop-report.md` จะเก็บค่า
crop x/y เดิมไว้เพื่อใช้ดูประกอบตอนกำหนดตำแหน่งและ scale ใน `layout.ts`

สร้างเงา hover เฉพาะวัตถุที่ต้องใช้ โดยระบุ path ของ PNG ต้นฉบับ:

```powershell
npm run hover -- art-source/acts/act-0/screens/screen-1/balloon.png
```

คำสั่งนี้สร้าง `balloon-hover.webp` ข้างไฟล์รูปเกม ไฟล์นี้คือเงาไล่ความ
โปร่งใสที่แสดงตอน hover ไม่มี mask แยก และไม่มีไฟล์ `-hover-shadow.webp`

ถ้าแก้ PNG เดิมแล้ว ให้ใช้ `npm run assets` อีกครั้ง ใช้
`npm run assets:force` เมื่อต้องการสร้าง WebP ทุกไฟล์ใหม่ทั้งหมด

เมื่อ Act หรือ Screen พร้อมเล่น ให้สร้าง Phaser Scene ของมัน แล้วเพิ่ม
Scene ใน `src/game/config.ts`
