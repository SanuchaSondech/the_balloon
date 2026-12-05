# TheBalloon

เกมเล่าเรื่องแบบ Interactive ที่วางโครงเรื่อง วาดภาพประกอบ และฝึกออกแบบโครงสร้างโค้ดด้วยตัวเองเพื่อให้ขยายฉากและระบบต่อได้ง่าย

## Tech Stack

- TypeScript (`^7.0.2`), Vite (`^8.1.4`)
- Phaser (`^4.2.1`)
- Python Scripts (`tools/` สำหรับแปลงไฟล์ `.webp`, สร้างเงา hover และสร้างโครง Screen ใหม่)

## จุดประสงค์และสถานะโปรเจกต์

เป็นเกมแรกที่พัฒนาขึ้นเพื่อฝึกการจัดโครงสร้างโปรเจกต์ด้วยมือตั้งแต่ต้น โดยเขียนโครงเรื่องและวาดภาพประกอบเองทั้งหมด ปัจจุบันทำ **Act 0** (`screen-1` ถึง `screen-4`) เสร็จเป็นต้นแบบที่ใช้ทดสอบระบบได้ครบแล้ว และเริ่มขึ้นโครงสร้างของ **Act 1** (`screen-1`, `screen-2`) ไว้แล้ว

## จุดเด่นด้านโครงสร้างโค้ด

- **แยกโครงสร้างราย Act และ Screen (`src/acts/`)**: แต่ละ Screen แยกไฟล์เป็น 3 ส่วนชัดเจน คือ `assets.ts` (URL รูปภาพ), `layout.ts` (ตำแหน่งและค่าปรับแต่ง) และ `ScreenNScene.ts` (Logic การเล่น) ทำให้ปรับตำแหน่งหรือเปลี่ยนรูปได้โดยไม่กระทบโค้ดหลัก
- **รวมระบบใช้ซ้ำไว้ใน `src/shared/`**: แยก Interaction พื้นฐาน (`click`, `drag`, `hold`, `hover`), Animation (`moveAlongParabola`, `playFrameLoop`, `playVisibilityLoop`), Dialog, Scene Transition, ระบบเสียง 2 ระดับ (Global / Local Act) และ Settings (แยก slider เสียง SFX/BGM, ปิด-เปิดแอนิเมชัน, สลับภาษา TH/EN)
- **แยกข้อความออกจาก Scene (`texts.json`)**: เก็บข้อความบทสนทนาของแต่ละ Act ไว้ใน `texts.json` (รองรับ `th` และ `en`) แล้วเรียกผ่าน `texts.ts` ไม่เขียนข้อความที่ผู้เล่นเห็นไว้ในไฟล์ Scene โดยตรง
- **มี Python CLI Tools ช่วยงานซ้ำ (`tools/`)**:
  - `npm run assets`: แปลงไฟล์ภาพต้นฉบับจาก `art-source/` เป็น `.webp` ลง `assets/`
  - `npm run hover`: สร้างภาพเงา hover ล่วงหน้าแทนการใช้ glow shader เพื่อประหยัดประสิทธิภาพตอนรันจริง
  - `npm run screen`: สร้างโครงโฟลเดอร์ Screen ใหม่ตามมาตรฐานโดยไม่ต้อง copy ไฟล์เอง
- **Debug Helper ตอนพัฒนา (`src/game/debug.ts`)**: มีคำสั่ง `gameDebug` บน Browser Console (`report()`, `listObjects()`, `listScenes()`, `goTo()`) สำหรับเช็ก object หรือ tween ที่ค้างใน Scene

## โครงสร้างโฟลเดอร์หลัก

- `art-source/`: ภาพต้นฉบับ (.png) ที่วาดเอง แยกตาม Act และ Screen
- `assets/`: ภาพ `.webp` และไฟล์เสียง `.wav` ที่แปลงพร้อมใช้งานจริงในเกม
- `src/acts/`: เนื้อหาของแต่ละ Act (`act-0`, `act-1`)
- `src/shared/`: ระบบกลางที่ใช้ซ้ำข้ามฉาก
- `src/game/`: ตั้งค่า Phaser (`config.ts`) และตัวช่วย Debug (`debug.ts`)
- `tools/`: สคริปต์ Python สำหรับจัดการ Asset และสร้าง Screen ใหม่

## การรันในเครื่อง

```powershell
npm install
npm run dev
```