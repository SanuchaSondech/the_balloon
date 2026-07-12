# คู่มือสำหรับ AI ที่เข้ามาทำงานใน The Balloon

ก่อนแก้ไขโค้ด ให้เปิดอ่านไฟล์นี้และอ่าน
`.agents/project-standards.md` ทั้งหมดเสมอ

- เกมนี้สร้างด้วย Phaser + TypeScript และต้องเขียนให้เจ้าของโปรเจกต์ที่รู้ JavaScript อ่านต่อได้ง่าย
- ห้าม refactor โค้ดหรือเปลี่ยนโครงสร้างนอกขอบเขตงานที่ได้รับมอบหมาย
- ข้อความ dialog ทุกประโยคต้องมาจาก `src/acts/act-x/texts.json` เท่านั้น
- ตรวจด้วย `npm run build` หลังแก้ TypeScript หรือการตั้งค่าเกม
- หากงานเกี่ยวกับเสียง ให้เปิด `.agents/sound-agents.md` เพิ่มเติม และทำตาม API `gameSound` ที่ไฟล์นั้นกำหนด

เอกสารประกอบสำหรับคนทำเกมอยู่ที่ `DEV_WORKFLOW.md`, `src/README.md` และ `src/acts/README.md`
