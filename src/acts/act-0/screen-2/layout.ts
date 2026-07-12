// Keep x, y and scale here. These values are intentionally edited by hand.
export const screen2Layout = {
  // example: key: { x: 0, y: 0, scale: 1, origin: 0},
  background: { x: 0, y: 0, scale: 1, origin: 0 },
  river0: { x: 0, y: 0, scale: 1, origin: 0 },
  river1: { x: 0, y: 0, scale: 1, origin: 0 },
  // origin: 0.5, originY: 1 ยึดที่กึ่งกลางด้านล่าง จึงขยายขึ้นด้านบน
  balloonTop: { x: 465, y: 248, scale: 1, fullScale: 1.5, origin: 0.5, originY: 1 },
  balloonBottom: { x: 450, y: 214, scale: 0.8, origin: 0 },
  one_1: { x: 1595, y: 727, scale: 1, origin: 0 },
  player_start: { x: 226, y: 237, scale: 1, origin: 0 },
  player_end: { x: 226, y: 237, scale: 1, origin: 0 },
  // จุดหมายของ player เมื่อ balloon บินเป็นชุดเดียวกัน
  balloonFlight: { x: 1350, y: 727, arcHeight: 450 },
} as const;





/*
ex. layout
| `acts/act-0/screens/screen-2/balloon-top.webp` | 1920 × 1080 | 510, 104 | 130 × 144 |
| `acts/act-0/screens/screen-2/one-1.webp` | 1920 × 1080 | 1595, 727 | 155 × 321 |
| `acts/act-0/screens/screen-2/player-end.webp` | 1920 × 1080 | 360, 255 | 241 × 293 |
| `acts/act-0/screens/screen-2/player-start.webp` | 1920 × 1080 | 326, 237 | 283 × 297 |
| `acts/act-0/screens/screen-2/river0.webp` | 1920 × 1080 | 0, 0 | 1920 × 1080 |
| `acts/act-0/screens/screen-2/river1.webp` | 1920 × 1080 | 0, 0 | 1920 × 1080 |
*/
