/// <reference types="vite/client" />

declare module '*.css';

interface Window {
  gameDebug?: import('./game/debug').GameDebugTools;
}
