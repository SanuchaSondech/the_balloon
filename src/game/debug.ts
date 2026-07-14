import Phaser from 'phaser';

type ObjectInfo = {
  index: number;
  type: string;
  name: string;
  x: number | undefined;
  y: number | undefined;
  active: boolean;
  visible: boolean | undefined;
  texture: string | undefined;
};

export type GameDebugTools = {
  report: (sceneKey?: string) => void;
  listObjects: (sceneKey?: string) => ObjectInfo[];
  listScenes: () => void;
  goTo: (sceneKey: string) => void;
};

function getScene(game: Phaser.Game, sceneKey?: string): Phaser.Scene | undefined {
  if (sceneKey !== undefined) {
    return game.scene.getScene(sceneKey);
  }

  const activeScenes = game.scene.getScenes(true);
  return activeScenes[0];
}

function makeObjectList(scene: Phaser.Scene): ObjectInfo[] {
  const objectList: ObjectInfo[] = [];
  const objects = scene.children.list;

  for (let index = 0; index < objects.length; index += 1) {
    const object = objects[index] as Phaser.GameObjects.GameObject & {
      x?: number;
      y?: number;
      visible?: boolean;
      texture?: { key: string };
    };

    objectList.push({
      index,
      type: object.type,
      name: object.name,
      x: object.x,
      y: object.y,
      active: object.active,
      visible: object.visible,
      texture: object.texture?.key,
    });
  }

  return objectList;
}

export function installGameDebugTools(game: Phaser.Game): void {
  function listScenes(): void {
    const scenes = game.scene.getScenes();
    const sceneList: Array<{ key: string; active: boolean; sleeping: boolean }> = [];

    for (let index = 0; index < scenes.length; index += 1) {
      const scene = scenes[index];
      sceneList.push({
        key: scene.scene.key,
        active: scene.scene.isActive(),
        sleeping: scene.scene.isSleeping(),
      });
    }

    console.table(sceneList);
  }

  function listObjects(sceneKey?: string): ObjectInfo[] {
    const scene = getScene(game, sceneKey);

    if (scene === undefined) {
      console.warn('No active Phaser Scene was found.');
      return [];
    }

    const objectList = makeObjectList(scene);
    console.table(objectList);
    return objectList;
  }

  function report(sceneKey?: string): void {
    const scene = getScene(game, sceneKey);

    if (scene === undefined) {
      console.warn('No active Phaser Scene was found.');
      return;
    }

    const objectList = makeObjectList(scene);
    const activeObjectCount = objectList.filter(function countActiveObjects(object): boolean {
      return object.active;
    }).length;

    console.log({
      scene: scene.scene.key,
      objects: objectList.length,
      activeObjects: activeObjectCount,
      tweens: scene.tweens.getTweens().length,
    });
    console.table(objectList);
  }

  function goTo(sceneKey: string): void {
    const targetScene = game.scene.getScene(sceneKey);

    if (targetScene === undefined) {
      console.warn(`Scene "${sceneKey}" was not found.`);
      listScenes();
      return;
    }

    const activeScene = game.scene.getScenes(true)[0];

    if (activeScene === undefined) {
      console.warn('No active Phaser Scene was found.');
      return;
    }

    activeScene.scene.start(sceneKey);
    console.info(`Navigated to Scene: ${sceneKey}`);
  }

  window.gameDebug = { report, listObjects, listScenes, goTo };
  console.info('Game debug tools ready: gameDebug.report(), gameDebug.listObjects(), gameDebug.listScenes(), gameDebug.goTo("scene-key")');
}
