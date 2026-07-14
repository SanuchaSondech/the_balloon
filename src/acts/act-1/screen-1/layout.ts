/**
 * ตำแหน่งอ้างอิงจาก art-source/crop-report.md
 *
 * แก้ตำแหน่งและ scale ของภาพได้ที่ไฟล์นี้ โดยไม่ต้องแก้ logic ใน Scene
 */
export const layout = {
  background: { x: 0, y: 0, scale: 1, origin: 0 },
  clock: { x: 615, y: 149, scale: 1, origin: 0 },
  effect: { x: 378, y: 45, scale: 1, origin: 0 },
  ending: { x: 407, y: 179, scale: 1, origin: 0 },
  pillow: { x: 366, y: 91, scale: 1, origin: 0 },
  player0: { x: 427, y: 180, scale: 1, origin: 0 },
  player1: { x: 451, y: 161, scale: 1, origin: 0 },
  player: { x: 1211, y: 456, scale: 1, origin: 0 },
  door: { x: 201, y: 173, scale: 1, origin: 0 },
  doorHover: { x: 201, y: 173, scale: 1, origin: 0 },
} as const;
