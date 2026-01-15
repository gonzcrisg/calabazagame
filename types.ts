export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Entity extends Position, Size {
  id: string;
}

export interface Player extends Entity {
  speed: number;
}

export interface Projectile extends Entity {
  active: boolean;
}

export interface Enemy extends Entity {
  initialX: number;
  initialY: number;
  offset: number;
  type: 'basic' | 'angry';
}

export interface Particle extends Entity {
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY'
}