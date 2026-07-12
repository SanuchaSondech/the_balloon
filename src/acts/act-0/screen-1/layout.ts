/**
 * ปรับตำแหน่งและขนาดของภาพใน Screen 1 ที่นี่
 * ดูพิกัดของภาพต้นฉบับได้จาก art-source/crop-report.md
 */
export const screen1Layout = {
  background: { x: 0, y: 0, scale: 1, origin: 0 },
  gameName: { x: 327, y: 39, scale: 1, origin: 0 },
  player: { x: 701, y: 560, scale: 0.9, origin: 0 },
  balloon: { x: 960, y: 300, scale: 0.8, origin: 0 },
} as const;
