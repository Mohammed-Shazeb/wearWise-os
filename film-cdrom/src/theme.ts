export const P = {
  pink: '#f4b6e4',
  hotPink: '#ff369b',
  babyBlue: '#9ad7ff',
  navy: '#152b8c',
  silver: '#d9dee8',
  gray: '#c0c0c0',
  darkGray: '#6e727c',
  midnight: '#1a0b33',
  ink: '#241038',
  butter: '#fff078',
  lime: '#c6ff49',
};

export const F = {
  chrome: "'Bungee', 'Arial Black', sans-serif",
  pixel: "'Silkscreen', monospace",
  ui: "'Tahoma', 'Verdana', Arial, sans-serif",
};

export interface CaptionCue {
  start: number;
  end: number;
  text: string;
}

export interface SceneMeta {
  id: string;
  vo_start: number;
  vo_end: number;
  scene_start: number;
  scene_end: number;
  scene_start_frame: number;
  scene_end_frame: number;
  duration: number;
  text: string;
}

export interface TimelineCdrom {
  fps: number;
  duration: number;
  total_frames: number;
  scenes: SceneMeta[];
  captions: CaptionCue[];
}
