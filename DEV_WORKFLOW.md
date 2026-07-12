# ขั้นตอนพัฒนาแบบรวดเร็ว

## เพิ่ม Screen ใหม่

```powershell
npm run screen -- act-0 screen-2
```

คำสั่งนี้จะสร้างโฟลเดอร์รูปต้นฉบับและไฟล์โค้ด 3 ไฟล์สำหรับ Screen นั้น

1. วางภาพ PNG ใน `art-source/acts/act-0/screens/screen-2/`
2. แปลงภาพใหม่หรือภาพที่แก้ไขแล้ว:

   ```powershell
   npm run assets
   ```

3. เพิ่มชื่อไฟล์ WebP ที่ Screen ต้องใช้ใน `assets.ts`
4. กำหนด `x`, `y` และ `scale` ของวัตถุด้วยมือใน `layout.ts` โดยดู
   `art-source/crop-report.md` เป็นข้อมูลอ้างอิงตำแหน่งเดิม
5. เขียนกติกาและพฤติกรรมของ Screen ใน `ScreenNScene.ts`
6. เพิ่ม Scene เข้า `src/game/config.ts` เมื่อพร้อมให้เล่น

## คำสั่งที่ใช้ประจำ

```powershell
npm run dev       # เปิด local game server
npm run assets    # แปลงเฉพาะ PNG ใหม่หรือที่แก้ไขแล้ว
npm run hover -- art-source/acts/act-0/screens/screen-1/balloon.png
                  # สร้างเงา hover ให้เฉพาะวัตถุหนึ่งชิ้น
npm run build     # ตรวจ TypeScript และสร้าง production build
```

ใช้ `npm run assets:force` เฉพาะเมื่อต้องการสร้าง WebP ทุกไฟล์ใหม่ทั้งหมด
