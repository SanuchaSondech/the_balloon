# กล่องข้อความ

โฟลเดอร์นี้เก็บรูปแบบกล่องข้อความที่ใช้ซ้ำใน Phaser canvas
ตอนนี้มี `normal.ts` คือกล่องพื้นหลังดำโปร่งใส ขอบขาวเทา และมุมโค้ง
และ `normalChoice.ts` คือกล่องแบบเดียวกันที่มีปุ่มตัวเลือกอยู่ด้านขวาบนของกล่อง

## วิธีเริ่มใช้

ใน Scene ให้ import และสร้าง controller หนึ่งตัว:

```ts
import { NormalDialogController } from '../../../shared/dialogs/normal';
import { getActTexts } from '../texts';

export class ExampleScene extends Phaser.Scene {
  private dialogBox: NormalDialogController;

  constructor() {
    super('example-scene');
    this.dialogBox = new NormalDialogController(this);
  }
}
```

`dialogBox` จัดการว่ากล่องปัจจุบันมีอยู่หรือไม่ให้เอง จึงไม่ต้องเขียน
`if (this.dialogBox === undefined)` ในทุก Scene

## ข้อความหลายหน้า

ใช้ `showMessages()` เมื่อผู้เล่นต้องกดอ่านข้อความเรียงลำดับ:

```ts
this.dialogBox.showMessages(
  100,
  780,
  1720,
  220,
  getActTexts().screen1.intro,
);
```

ค่าตามลำดับคือ `x`, `y`, `width`, `height` และ array ของข้อความ

- ข้อความจะพิมพ์ทีละตัวอักษรทุก 50ms
- หากคลิกขณะพิมพ์ ข้อความหน้านั้นจะแสดงครบทันที
- คลิกอีกครั้งเพื่อไปหน้าถัดไป
- เมื่อถึงข้อความสุดท้าย กล่องจะค่อย ๆ หายไปเอง

หากต้องเริ่ม mechanic หลังข้อความหน้าสุดท้ายหาย ให้ส่ง callback สองตัวท้ายเพิ่มเข้าไป:

```ts
this.dialogBox.showMessages(
  100,
  780,
  1720,
  220,
  getActTexts().screen1.intro,
  this.startGameMechanic,
  this,
);
```

ในตัวอย่างนี้ `startGameMechanic()` จะถูกเรียกเพียงครั้งเดียวหลังผู้เล่นอ่าน
ข้อความครบทุกหน้าแล้ว

## ข้อความหน้าเดียวที่มีคำสั่งต่อ

ใช้ `show()` เมื่อคลิกแล้วต้องเรียกฟังก์ชันเฉพาะของ Scene:

```ts
this.dialogBox.show(
  100,
  780,
  1720,
  220,
  getActTexts().common.continue,
  this.navigateToNextScene,
  this,
);
```

`this.navigateToNextScene` คือฟังก์ชันที่จะถูกรอเรียกหลังผู้เล่นคลิก
และ `this` ตัวสุดท้ายคือ Scene ที่ฟังก์ชันนั้นอยู่

หากต้องการให้คลิกแล้วปิดกล่องอย่างเดียว:

```ts
this.dialogBox.show(
  100,
  780,
  1720,
  220,
  getActTexts().screen1.balloonFlying,
  this.dialogBox.destroy,
  this.dialogBox,
);
```

## ลบกล่องทันทีจากโค้ด

เรียกเมื่อต้องการปิด dialog โดยไม่รอผู้เล่นคลิก:

```ts
this.dialogBox.destroy();
```

## การรับ click/tap

ขณะ dialog แสดง ระบบมีชั้นรับ input ใสครอบทั้ง canvas:

- click/tap ที่ไหนบนหน้าจอก็ได้ผลเหมือนกด dialog
- วัตถุในฉากด้านหลังจะกดและ hover ไม่ได้
- เมื่อ dialog หาย ชั้นรับ input จะถูกลบ วัตถุในฉากจึงกลับมา interact ได้ตามปกติ

จึงไม่ต้องสร้าง hit box ของ dialog เองในแต่ละ Scene

## กล่องข้อความแบบมีตัวเลือก

ใช้ `NormalChoiceDialogController` เมื่อผู้เล่นต้องเลือกคำตอบหรือการกระทำ
ปุ่มจะเรียงจากขวาบนลงมา และอยู่นอกขอบบนของกล่องข้อความ:

```ts
import {
  NormalChoiceDialogController,
  type NormalChoiceOption,
} from '../../../shared/dialogs/normalChoice';

private choiceDialog: NormalChoiceDialogController;

constructor() {
  super('example-scene');
  this.choiceDialog = new NormalChoiceDialogController(this);
}

private showChoice(): void {
  const options: NormalChoiceOption[] = [
    {
      label: getActTexts().screen5.choiceYes,
      onSelect: this.chooseYes,
      callbackScope: this,
    },
    {
      label: getActTexts().screen5.choiceNo,
      onSelect: this.chooseNo,
      callbackScope: this,
    },
  ];

  this.choiceDialog.show(
    100,
    780,
    1720,
    220,
    getActTexts().screen5.question,
    options,
  );
}
```

- `x`, `y`, `width`, `height` กำหนดกล่องข้อความเหมือน `normal`
- `options` เป็น array ของ `label`, ฟังก์ชัน `onSelect` และ `callbackScope`
- ตัวเลือกจะกดไม่ได้จนกว่าข้อความจะพิมพ์ครบ
- กดตัวเลือกแล้วกล่องและปุ่มจะถูกลบ จากนั้นเรียก event ของตัวเลือกนั้นเพียงครั้งเดียว
- ข้อความและ label ตัวเลือกต้องเพิ่มใน `texts.json` ของ Act เสมอ
- ถ้าไม่มีตัวเลือก ให้แก้ข้อความด้วย `NormalDialogController` แทน
