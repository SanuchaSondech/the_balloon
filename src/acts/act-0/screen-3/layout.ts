// ปรับตำแหน่งและขนาดของภาพใน Screen 3 ที่นี่
export const screen3Layout = {
  background: { x: 0, y: 0, scale: 1, origin: 0 },
  cliff: { x: 1291, y: 294, scale: 1, origin: 0 },
 player: { x: 510, y: 658, scale: 1, origin: 0 },
  // attachX และ attachY คือตำแหน่งของลูกโป่งหลังปล่อยติดตัวคนแล้ว
  balloon1: { x: 886, y: 138, scale: 1, origin: 0, attachX: 620, attachY: 546 },
  balloon2: { x: 257, y: 282, scale: 1, origin: 0, attachX: 520, attachY: 587 },
  balloon3: { x: 1078, y: 541, scale: 1, origin: 0, attachX: 710, attachY: 582 },
  balloon4: { x: 497, y: 47, scale: 1, origin: 0, attachX: 780, attachY: 533 },
  balloon5: { x: 1447, y: 697, scale: 1, origin: 0, attachX: 860, attachY: 569 },

  // polygon รับการปล่อย: ใช้ปลายล่างของลูกโป่งตรวจว่าอยู่บนตัวคนหรือไม่
  playerDropZone: [
    { x: 560, y: 680 },
    { x: 820, y: 680 },
    { x: 890, y: 820 },
    { x: 850, y: 1010 },
    { x: 550, y: 1010 },
    { x: 510, y: 820 },
  ],

  // ตำแหน่งและขนาดสุดท้ายของ player บนหน้าผาเมื่อเก็บลูกโป่งครบ
  playerLanding: { x: 1410, y: 118, scale: 0.7, arcHeight: 450 },
} as const;
