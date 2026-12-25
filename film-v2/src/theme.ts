export const W = {
  pink: '#ff8fce',
  hotPink: '#ff369b',
  magenta: '#c90070',
  bubblegum: '#f7b6dc',
  blush: '#ffe6f5',
  cream: '#fff8ef',
  blue: '#245bff',
  navy: '#152b8c',
  babyBlue: '#a9deff',
  lavender: '#c9aeff',
  lime: '#c6ff49',
  butter: '#fff078',
  plum: '#221344',
  purple: '#301543',
  wine: '#661f35',
  gray: '#c0c0c0',
  grayLight: '#eaeaea',
  grayDark: '#858585',
  charcoal: '#292929',
  ink: '#151515',
};

export const WF = {
  display: "'Bungee', 'Arial Black', sans-serif",
  pixel: "'Silkscreen', 'Pixelify Sans', monospace",
  body: "'Tahoma', 'Verdana', Arial, sans-serif",
};

export interface WordTiming {
  text: string;
  start: number;
  end: number;
}

export interface SceneMeta {
  id: string;
  text: string;
  vo_start: number;
  vo_end: number;
  duration: number;
  scene_start: number;
  scene_end: number;
  scene_start_frame: number;
  scene_end_frame: number;
  words: WordTiming[];
}

export interface TimelineData {
  project: string;
  fps: number;
  duration: number;
  total_frames: number;
  voice: string;
  scenes: SceneMeta[];
}
