// The Lighthouse Keeper — every tuning number, colour and layout rect in one place.
// The playfield is a fixed 1280x800 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size. All art is painted on the canvas at run
// time: no image, font or sound file is loaded, and the game makes no network request.

export const FIELD = { width: 1280, height: 800 };

// Where the scene ends and the interface begins: the painted world lives above y=688,
// the dialogue bar sits at 692..748, and the inventory strip at 752..796.
export const SCENE_BOTTOM = 688;
export const DIALOGUE = { x: 16, y: 692, width: 1248, height: 56 };
export const INVENTORY = { x: 16, y: 752, width: 1248, height: 44 };
export const SEA_Y = 520;
export const GROUND_Y = 640;

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Painted, brush-stroked palette: storm purple-greys, foam white, warm lamp amber. */
export const PALETTE = {
  skyTop: '#3a3450',
  skyMid: '#5a5470',
  skyLow: '#8a7f8e',
  cloudDark: '#2e2a40',
  cloudLight: '#7d7390',
  seaDeep: '#2c3a55',
  seaMid: '#3d5578',
  seaFoam: '#dfe9e8',
  rockDark: '#3a3340',
  rockLight: '#6b5f66',
  towerRed: '#a63d3a',
  towerWhite: '#e8ddcb',
  towerDark: '#5c2a28',
  lampGlow: '#ffd98a',
  lampHot: '#fff3c4',
  beam: 'rgba(255, 214, 130, 0.28)',
  tomasCoat: '#31435c',
  tomasSkin: '#e0b48f',
  tomasHat: '#6b4a2f',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  paper: '#efe3c2',
  panel: '#1d1a26',
  panelEdge: '#4a4360',
  text: '#f2ead8',
  muted: '#b3a89c',
  accent: '#ffd98a',
  danger: '#e5534b',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The three hotspots, in the order keys 1/2/3 and Tab cycle them. */
export const HOTSPOTS = [
  {
    id: 'lamp',
    key: '1',
    label: 'Lamp Room',
    hint: 'The lamp room, high above the storm',
    x: 905,
    y: 118,
    radius: 64,
    icon: 'lamp',
  },
  {
    id: 'logbook',
    key: '2',
    label: 'Logbook Desk',
    hint: 'Tomas keeps his logbook here',
    x: 268,
    y: 588,
    radius: 58,
    icon: 'book',
  },
  {
    id: 'chest',
    key: '3',
    label: 'Supply Chest',
    hint: 'Spare oil, wicks and dry matches',
    x: 700,
    y: 622,
    radius: 56,
    icon: 'chest',
  },
];

/** The two inventory objects Tomas carries from the very first frame. */
export const ITEMS = [
  { id: 'matches', label: 'Matches', icon: 'matches' },
  { id: 'cloth', label: 'Lens Cloth', icon: 'cloth' },
];

/** Rain streaks and sea foam are seeded, so ?seed=1 always paints the same storm. */
export const RAIN_COUNT = 130;
export const WAVE_COUNT = 9;

/** Where the win screen's "Play again" button sits. */
export const AGAIN_BUTTON = { x: 490, y: 520, width: 300, height: 64 };

/** The inventory slots: label on the left, two object slots, hints on the right. */
export const INVENTORY_SLOTS = { x0: 132, gap: 150, y: 756, width: 138, height: 36 };
