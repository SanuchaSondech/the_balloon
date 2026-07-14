# ขอบเขตงานสำหรับ AI ที่ทำเสียง

ก่อนเริ่มงาน ให้อ่านไฟล์ต่อไปนี้ทั้งหมดตามลำดับ:

1. `AGENTS.md`
2. `.agents/project-standards.md`
3. ไฟล์นี้

เอกสารนี้เพิ่มกฎเฉพาะงานเสียง เพื่อให้การเพิ่มเสียงไม่กระทบภาพ, layout และ logic ที่เจ้าของกำลังทำอยู่

## สถานะระบบปัจจุบัน

- มีหน้า Settings พร้อม slider `effectsVolume` และ `musicVolume` แล้ว ค่าถูกบันทึกใน browser
- ห้ามสร้าง slider, `localStorage` key หรือ Sound Manager ชุดที่สอง
- ใช้ `src/shared/sound/gameSound.ts` เท่านั้น เพราะ file นี้นำค่า slider ไปคูณ volume ให้อัตโนมัติ
- ตอนนี้มี `assets/global/sounds/click.wav` เป็นเสียง global สำหรับทุก Screen
- มี `assets/acts/act-0/sounds/ambience.wav` เป็นเสียง local ของ Act 0
- ทุก Screen เปิด global click แล้ว; Screen 1 เริ่ม ambience จากการกดครั้งแรกของผู้เล่น
- Screen 2–4 ยังไม่มีเสียง local เพื่อให้เจ้าของโปรเจกต์เพิ่มและฝึกทำต่อเอง
- อย่าเปลี่ยนหรือลบเสียงที่มีอยู่โดยไม่ขออนุญาต ให้เพิ่มเสียงใหม่ตามความจำเป็น
- ห้ามสร้าง script สำหรับผลิตเสียงไว้ใน `tools/`; การสร้างหรือเลือกเสียงเป็นหน้าที่ AI และผลลัพธ์สุดท้ายต้องเป็น asset ที่พร้อมใช้เท่านั้น

## ขอบเขตที่ทำได้

- เพิ่มหรือแก้ไฟล์เสียง, รายการ asset เสียง, และการเรียก `gameSound` ที่จำเป็นจริงเท่านั้น
- เสนอชื่อ SFX/BGM, จุดที่ควรเล่น, ระดับเสียงเริ่มต้น และวิธีทดสอบให้ชัดเจน
- ใช้ `gameSound` ผ่าน Scene; ไม่เรียก `this.sound.play()` หรือ `this.sound.add()` โดยตรง
- รักษา interaction เดิม: เสียงต้องเป็นผลตาม click, hold, drag, success, explosion หรือการเปลี่ยน Scene ไม่ใช่แทน logic เดิม

## ห้ามทำโดยไม่ขออนุญาต

- ห้ามแก้ `layout.ts`, ตำแหน่งภาพ, asset ภาพ, ข้อความใน `texts.json` หรือกติกา puzzle
- ห้ามเพิ่ม package, CDN, service ภายนอก หรือระบบสร้างเสียงผ่าน network
- ห้ามเปิด BGM ซ้อนหลาย track หรือสร้าง sound ใหม่ทุกครั้งที่ pointer ขยับ
- ห้ามสร้างเสียงจาก asset PNG หรือแก้ไฟล์ใน `art-source/`
- ห้ามแก้ `transitionWithFade.ts`, helper dialog, helper animation หรือระบบ settings เพื่อใส่เสียง

## โครงสร้างเสียงที่ใช้เมื่อเริ่มเพิ่มระบบเสียง

เก็บไฟล์เสียงที่ browser เล่นได้ไว้ในโครงสร้างนี้:

```text
assets/
  global/
    sounds/
      click.wav               # ทุก click/tap ในเกม
  acts/
    act-0/
      sounds/
        ambience.wav           # บรรยากาศเฉพาะ Act
        balloon-pop.ogg        # ตัวอย่างเสียงเฉพาะ Act ในอนาคต
```

เก็บต้นฉบับคุณภาพสูงแยกจากเกม เช่น `sound-source/acts/act-0/` ไม่ปะปนกับ `assets/`
และอย่าแก้ script แปลง PNG เพื่อจัดการเสียง

สร้างรายการ path ของเสียงของ Act เพิ่มอีกหนึ่งไฟล์:

```ts
// src/acts/act-0/sounds.ts: เก็บเฉพาะเสียงของ Act นี้
const ROOT = 'acts/act-0/sounds';

export const act0Sounds = {
  ambience: `${ROOT}/ambience.wav`,
} as const;
```

หากเสียงใช้เฉพาะ Screen เดียว ให้ประกาศ key และโหลดไว้ใน Screen นั้นก่อน
ย้ายไป `shared/` เฉพาะเมื่อมีตั้งแต่ 2 Screen ใช้เสียงและ logic แบบเดียวกันจริง

เสียง global มี key และ helper กลางอยู่ที่ `src/shared/sound/globalSoundAssets.ts` และ
`src/shared/sound/clickFeedback.ts` แล้ว ห้ามโหลดหรือเล่น click นี้ซ้ำใน object เฉพาะชิ้น

## กฎการเล่นเสียง

- โหลดเสียงใน `preload()` ด้วย key ที่ชัดเจนและไม่ซ้ำ เช่น:

  ```ts
  this.load.audio('act0-ambience', act0Sounds.ambience);
  ```

- SFX สั้นใช้ `gameSound.playEffect()` เมื่อ event สำเร็จเพียงครั้งเดียว:

  ```ts
  gameSound.playEffect(this, 'act0-pop', { volume: 0.5 });
  ```

- BGM/ambience ใช้ `gameSound.playMusic()` เท่านั้น:

  ```ts
  gameSound.playMusic(this, 'act0-ambience', { volume: 0.25 });
  ```

  `playMusic()` หยุดเพลงเดิมก่อนเสมอ จึงห้ามเรียกซ้ำทุก Screen หากยังใช้เพลงเดิม
- ถ้า SFX เดียวถูกเรียกถี่ได้ ให้มี cooldown หรือเช็ก state เพื่อกันเสียงซ้อนจนแตก
- BGM/ambience ที่ต้องหยุด ให้เรียก `gameSound.stopMusic()` เมื่อเปลี่ยน Act, เข้าหน้า menu หรือจบเกม
- ระดับเสียงเริ่มต้นควรเบา: ambience 0.15–0.30, SFX 0.35–0.65 แล้วให้เจ้าของเกมปรับฟังจริง
- เสียงต้องไม่ขัดขวาง input, tween, dialog หรือการเปลี่ยน Scene

## จุดที่ควรใส่เสียง

- Screen 1: click ลูกโป่ง และลูกโป่งลอยออกจากจอ
- Screen 2: เริ่มกดค้าง, ลูกโป่งพองครบ, และผู้เล่นลอยข้ามแม่น้ำ
- Screen 3: เริ่ม drag, วางลูกโป่งสำเร็จ, และถึงหน้าผา
- Screen 4: กดพองลูกโป่ง, เสียงระเบิด, และ ambience ที่กดดัน

อย่าใส่เสียงทุก `pointerover`, ทุก tick ของ timer หรือทุก frame ของ animation

## ส่งงาน

ระบุเสมอว่าเสียงแต่ละไฟล์ถูกเล่นจาก event ใด, มี loop หรือไม่, volume เท่าไร และทดสอบ Screen 1 → 2 แล้วว่าไม่มีเสียงค้างหรือจอดำ
