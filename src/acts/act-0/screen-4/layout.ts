// ปรับตำแหน่งและขนาดของภาพใน Screen 4 ที่นี่
export const screen4Layout = {
  background: { x: 0, y: 0, scale: 1, origin: 0 },
  ones: { x: 0, y: 0, scale: 1, origin: 0 },
  player: { x: 813, y: 586, scale: 1, origin: 0 },
  // ยึดกึ่งกลางล่างเพื่อให้ top พองขึ้นด้านบน แต่จุดต่อกับ bottom ไม่ขยับ
  balloonTop: { x: 1050.5, y: 521, scale: 1, origin: 0.5, originY: 1 },
  balloonBottom: { x: 1029, y: 508, scale: 1, origin: 0 },
  boom0: { x: 0, y: 0, scale: 1, origin: 0 },
  boom1: { x: 0, y: 0, scale: 1, origin: 0 },
  overRed: { x: 0, y: 0, scale: 1, origin: 0 },
  player0: { x: 647, y: 363, scale: 1, origin: 0 },
  player1: { x: 675, y: 374, scale: 1, origin: 0 },
} as const;
