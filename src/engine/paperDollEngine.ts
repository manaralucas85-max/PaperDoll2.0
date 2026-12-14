import {
  blob,
  bO,
  bow,
  clamp,
  ds,
  eI,
  eIO,
  ell,
  eO,
  flake,
  fur,
  getGrainPat,
  heart,
  lerp,
  mk,
  paper,
  pul,
  RAD,
  rng,
  rr,
  scallop,
  shade,
  smooth,
  spark4,
  spr,
  star5,
  TAU,
  thumbOf,
  trap,
  H,
  W,
  type SpriteObj,
} from './canvasUtils';
import {
  buildAccFromBlueprint,
  buildBotFromBlueprint,
  buildBuiltinAccs,
  buildBuiltinBots,
  buildBuiltinShoes,
  buildBuiltinTops,
  buildShoeFromBlueprint,
  buildTopFromBlueprint,
  type AccSprite,
  type BotSprite,
  type ShoeSprite,
  type TopSprite,
} from './garmentBuilder';
import { knit, oilPaint, oilStrokeOverlay, sprigs } from './textures';
import {
  DOLL_POSES,
  FINALE_ANIMATIONS,
  type Combo,
  type DollPose,
  type EngineSnapshot,
  type FinaleAnimation,
  type FxSettings,
  type GarmentBlueprint,
  type GarmentCategory,
  type StageFormat,
  type ThemedLookPreset,
  type TrioRoundSummary,
  type VideoSceneSummary,
  type WardrobeItemMeta,
} from '../types/paperDoll';

const AI_STORAGE_KEY = 'paperdoll_ai_garments_v1';
const CUSTOM_BG_STORAGE_KEY = 'paperdoll_custom_bgs_v1';
const MAX_SCENES = 10;
const MAX_DURATION_SEC = 600;
const YT_W = 1920;
const YT_H = 1080;
const TRIO_DOLL_X = [360, 960, 1560] as const;
const TRIO_CARD_X = [560, 960, 1360] as const;
const TRIO_CARD_Y = 200;
const TRIO_FLOOR_Y = 1015;
const TRIO_SCALE = 0.56;
const TRIO_DOLL_COLORS = ['#d9484f', '#3e7d5a', '#4d8ab3'] as const;
const TRIO_SLOT_LABELS: Record<'hair' | 'top' | 'bot' | 'shoe' | 'acc', string> = {
  hair: 'Cabelo',
  top: 'Blusa / Vestido',
  bot: 'Saia / Calça',
  shoe: 'Calçado',
  acc: 'Acessório',
};

interface TrioRound {
  slot: 'hair' | 'top' | 'bot' | 'shoe' | 'acc';
  options: [number, number, number];
  assigned: [number, number, number];
  cardForDoll: [number, number, number];
}

interface VideoSceneConfig {
  id: string;
  title: string;
  durationSec: 15 | 30 | 60;
  bgIdx: number;
  combo: Combo;
  trioCombos: [Combo, Combo, Combo];
  trioRounds: TrioRound[];
  finale: FinaleAnimation;
}

interface CycleInfo {
  start: number;
  end: number;
  len: number;
  mode: TimelineMode;
}

interface CharDef {
  name: string;
  tag: string;
  emoji: string;
  sk: [string, string, string];
  ey: [string, string, string];
  brow: string;
  bw: number;
  lash: string;
  cheek: string;
  mouth: string;
  tongue: string;
  freck: string | null;
  rx: number;
  ry: number;
  ery: number;
  sw: number;
  hair: number;
  inner: [string, string];
  oilPaint?: boolean;
  earKind?: 'fairy' | 'cat' | 'dog' | 'bunny' | 'panda' | 'pig' | 'alien' | 'robot' | 'capybara' | 'fox' | 'bear' | 'deer';
  faceTrait?: 'whiskers' | 'pig_snout' | 'panda_patches' | 'robot_visor' | 'fangs' | 'capy_nose' | 'alien_marks' | 'avatar_dots';
  headDeco?: 'alien_antennas' | 'robot_antenna' | 'citrus_orange' | 'flower_bud';
  spr?: {
    head: SpriteObj;
    body: SpriteObj;
    arm: SpriteObj;
    leg: SpriteObj;
  };
}

export const CHARS: CharDef[] = [
  { name: 'Luna', tag: 'sonhadora', emoji: '🌙', sk: ['#fceadb', '#f8dcc6', '#eec2a4'], ey: ['#7c4a28', '#5b3419', '#8a5a34'], brow: '#6b4a31', bw: 6, lash: '#4a2c16', cheek: '244,148,138', mouth: '#a3524a', tongue: '#e0897f', freck: null, rx: 240, ry: 225, ery: 44, sw: 1, hair: 0, inner: ['#f2e6cf', '#ecdec2'] },
  { name: 'Mel', tag: 'animada', emoji: '🍯', sk: ['#e6b586', '#c98d5f', '#a9713f'], ey: ['#7a4a22', '#3f2412', '#a06a34'], brow: '#4a2c16', bw: 7, lash: '#33200f', cheek: '226,120,104', mouth: '#8d4038', tongue: '#cf7a6e', freck: 'rgba(120,72,38,.42)', rx: 244, ry: 221, ery: 45, sw: 1.05, hair: 4, inner: ['#f6e2c8', '#ecd0ae'] },
  { name: 'Yuki', tag: 'serena', emoji: '❄️', sk: ['#fdeee6', '#f7ded2', '#e9c3b4'], ey: ['#5b7fa6', '#2f4f70', '#7fa3c4'], brow: '#5a4038', bw: 5.4, lash: '#3a2a24', cheek: '240,150,150', mouth: '#a85a56', tongue: '#e59a92', freck: null, rx: 236, ry: 231, ery: 41, sw: 0.95, hair: 5, inner: ['#dcedf7', '#cfe3f0'] },
  { name: 'Kai', tag: 'aventureiro', emoji: '🧭', sk: ['#a5714c', '#8a5a3c', '#6b422a'], ey: ['#b07c2e', '#5f3d12', '#d0a04a'], brow: '#2f1d10', bw: 8, lash: '#241608', cheek: '190,100,86', mouth: '#7a3a30', tongue: '#c07064', freck: null, rx: 243, ry: 219, ery: 43, sw: 1.08, hair: 7, inner: ['#dcecdf', '#c9e0d1'] },
  { name: 'Nina', tag: 'artista', emoji: '🎨', sk: ['#f4d6ae', '#e0b183', '#c4915f'], ey: ['#5c8a44', '#33552a', '#84ad5e'], brow: '#6b4a2a', bw: 6.4, lash: '#4a3418', cheek: '236,130,120', mouth: '#9c4a42', tongue: '#dd8a80', freck: 'rgba(150,95,45,.5)', rx: 238, ry: 227, ery: 44, sw: 0.99, hair: 6, inner: ['#efe0ef', '#e2cfe4'] },
  { name: 'Clara', tag: 'óleo clássico', emoji: '🖌️', sk: ['#fdf0df', '#f4d9bc', '#dfb38c'], ey: ['#3c679c', '#22426e', '#76a4d1'], brow: '#6e4c30', bw: 6.2, lash: '#3d2414', cheek: '238,128,122', mouth: '#b54c4a', tongue: '#e48d85', freck: null, rx: 240, ry: 226, ery: 44, sw: 1, hair: 8, inner: ['#f7ecd6', '#ead8b6'], oilPaint: true },
  { name: 'Iris', tag: 'óleo monet', emoji: '🌻', sk: ['#f1cfa0', '#dda973', '#be824c'], ey: ['#4f8564', '#2c543e', '#86ba98'], brow: '#543b24', bw: 6.4, lash: '#332112', cheek: '234,122,102', mouth: '#a64d42', tongue: '#dc877b', freck: 'rgba(140,86,42,.38)', rx: 242, ry: 224, ery: 44, sw: 1.02, hair: 9, inner: ['#e6efe8', '#d0e2d5'], oilPaint: true },
  { name: 'Frida', tag: 'óleo moderno', emoji: '🌺', sk: ['#cfa074', '#b58054', '#946139'], ey: ['#4b301d', '#29170b', '#7a5233'], brow: '#2a1a10', bw: 7.4, lash: '#1e120a', cheek: '216,104,96', mouth: '#9a363e', tongue: '#d16d70', freck: null, rx: 241, ry: 222, ery: 43, sw: 1.02, hair: 10, inner: ['#f6dfe2', '#e8c4ca'], oilPaint: true },
  { name: 'Salem', tag: 'bruxinha', emoji: '🎃', sk: ['#fae8e2', '#f0d4cb', '#dfb6aa'], ey: ['#e89c24', '#a85a10', '#ffd066'], brow: '#3a224a', bw: 6.4, lash: '#261433', cheek: '234,132,148', mouth: '#9c3654', tongue: '#db748a', freck: null, rx: 239, ry: 226, ery: 44, sw: 0.99, hair: 11, inner: ['#3a224d', '#251336'] },
  // +12 Personagens anteriores
  { name: 'Lili', tag: 'bailarina', emoji: '🩰', sk: ['#fdece6', '#f7d8ce', '#e6b8ac'], ey: ['#c46286', '#8a3556', '#f09ab8'], brow: '#754442', bw: 5.5, lash: '#4a2328', cheek: '248,148,164', mouth: '#bd4d6c', tongue: '#f096ae', freck: null, rx: 236, ry: 229, ery: 43, sw: 0.95, hair: 29, inner: ['#ffd9e6', '#f5bfd2'] },
  { name: 'Maya', tag: 'fadinha', emoji: '🧚', sk: ['#f9e6d8', '#f0ceba', '#dca88e'], ey: ['#4ca882', '#266e50', '#8ee6be'], brow: '#8f7d78', bw: 5.6, lash: '#4a3d42', cheek: '245,140,158', mouth: '#b5526c', tongue: '#eb96ab', freck: 'rgba(180,120,110,.35)', rx: 238, ry: 227, ery: 45, sw: 0.96, hair: 27, inner: ['#dcf7ea', '#c2edd9'], earKind: 'fairy' },
  { name: 'Sofia', tag: 'princesa', emoji: '👸', sk: ['#fce8d4', '#f4d1b4', '#e0b08b'], ey: ['#4376ba', '#22477d', '#86b8f2'], brow: '#7a4d2c', bw: 6.0, lash: '#442614', cheek: '242,138,144', mouth: '#b54a5c', tongue: '#ea8f9c', freck: null, rx: 240, ry: 226, ery: 44, sw: 1.0, hair: 24, inner: ['#fff2cc', '#f5df9d'] },
  { name: 'Zoe', tag: 'astronauta', emoji: '👩‍🚀', sk: ['#efc59c', '#d8a072', '#b57b4e'], ey: ['#5f52b8', '#332978', '#998ef0'], brow: '#2e2440', bw: 6.5, lash: '#1e162e', cheek: '234,124,116', mouth: '#9e474e', tongue: '#db8389', freck: null, rx: 241, ry: 223, ery: 44, sw: 1.01, hair: 25, inner: ['#d9f2ff', '#b5e3fc'] },
  { name: 'Pipoca', tag: 'palhacinha', emoji: '🤡', sk: ['#fdf0e6', '#f7dcc8', '#e6baa0'], ey: ['#2f9cb0', '#165f6e', '#75dce8'], brow: '#c94c4c', bw: 6.6, lash: '#4a211c', cheek: '250,115,125', mouth: '#d63e4a', tongue: '#f5848d', freck: 'rgba(218,86,98,.48)', rx: 244, ry: 222, ery: 46, sw: 1.03, hair: 30, inner: ['#fff0c2', '#f7dc8a'] },
  { name: 'Dandara', tag: 'guerreira da selva', emoji: '🌿', sk: ['#8f5938', '#704124', '#522c16'], ey: ['#a86824', '#5c340b', '#d99848'], brow: '#261409', bw: 7.4, lash: '#1a0c04', cheek: '178,86,72', mouth: '#75302a', tongue: '#ba6860', freck: null, rx: 243, ry: 220, ery: 44, sw: 1.05, hair: 26, inner: ['#cde3c8', '#b0d1a8'] },
  { name: 'Cecília', tag: 'violinista', emoji: '🎻', sk: ['#faeade', '#f0d4c0', '#dbb296'], ey: ['#7a4c28', '#472810', '#b57b48'], brow: '#542e1c', bw: 6.0, lash: '#331a0d', cheek: '236,132,126', mouth: '#9c4048', tongue: '#d97c84', freck: null, rx: 237, ry: 228, ery: 43, sw: 0.98, hair: 32, inner: ['#f5e0e6', '#e6c1cc'] },
  { name: 'Manu', tag: 'surfista', emoji: '🏄‍♀️', sk: ['#d99b6a', '#ba7b4c', '#945b32'], ey: ['#2e99a6', '#165a63', '#6fd6e0'], brow: '#6e4522', bw: 6.4, lash: '#3d2410', cheek: '224,116,96', mouth: '#9e4740', tongue: '#d9847c', freck: 'rgba(130,72,30,.42)', rx: 242, ry: 222, ery: 44, sw: 1.04, hair: 31, inner: ['#c9f5ef', '#a3eae0'] },
  { name: 'Bela', tag: 'confeiteira', emoji: '🧁', sk: ['#f7ddc6', '#e6be9c', '#cc9c76'], ey: ['#6b4228', '#3d2110', '#9c6844'], brow: '#59331d', bw: 6.2, lash: '#381e0e', cheek: '246,136,144', mouth: '#b54c5e', tongue: '#eb8d9c', freck: 'rgba(160,95,60,.36)', rx: 241, ry: 224, ery: 45, sw: 1.01, hair: 23, inner: ['#ffe3ec', '#f7c6d6'] },
  { name: 'Flor', tag: 'jardineira', emoji: '🌻', sk: ['#ecc498', '#d4a06c', '#b37d4a'], ey: ['#568c43', '#2d5421', '#8ec774'], brow: '#694322', bw: 6.3, lash: '#3d2410', cheek: '238,128,110', mouth: '#a34a40', tongue: '#de857a', freck: 'rgba(145,88,36,.48)', rx: 240, ry: 224, ery: 44, sw: 1.0, hair: 28, inner: ['#fff2bd', '#f5e093'] },
  { name: 'Estrela', tag: 'cantora pop', emoji: '🎤', sk: ['#c98b5e', '#a86b40', '#854e28'], ey: ['#a83c82', '#661a4c', '#e67ac0'], brow: '#3a1b2e', bw: 6.5, lash: '#240c1a', cheek: '224,104,132', mouth: '#ad3b6b', tongue: '#e37ca6', freck: null, rx: 240, ry: 223, ery: 45, sw: 1.02, hair: 33, inner: ['#f5d0ff', '#e5adfa'] },
  { name: 'Aurora', tag: 'princesa do gelo', emoji: '🧊', sk: ['#fcf0f5', '#f2dce6', '#dfb8cc'], ey: ['#4f9be0', '#245d96', '#9cd4ff'], brow: '#6b7ea6', bw: 5.5, lash: '#334466', cheek: '238,144,168', mouth: '#a64d72', tongue: '#e38eb0', freck: null, rx: 237, ry: 230, ery: 42, sw: 0.96, hair: 34, inner: ['#ddf0ff', '#bfe0fa'] },
  // +20 Novas Bonecas Especiais
  { name: 'Verde', tag: 'fada da floresta', emoji: '🧚‍♀️', sk: ['#c7f2ce', '#9be2aa', '#6dc482'], ey: ['#228b22', '#145214', '#74e888'], brow: '#1f5c2e', bw: 5.8, lash: '#133d1e', cheek: '130,218,150', mouth: '#3e8a5c', tongue: '#96e6b3', freck: 'rgba(40,120,60,.4)', rx: 236, ry: 228, ery: 45, sw: 0.96, hair: 46, inner: ['#bbf7d0', '#86efac'], earKind: 'fairy', headDeco: 'flower_bud' },
  { name: 'Mimi', tag: 'gatinha', emoji: '🐱', sk: ['#fff0e8', '#fae0d2', '#ebc0aa'], ey: ['#f59e0b', '#b45309', '#fde047'], brow: '#a16207', bw: 5.8, lash: '#451a03', cheek: '250,150,170', mouth: '#d9486b', tongue: '#ff9ebb', freck: null, rx: 240, ry: 222, ery: 46, sw: 0.98, hair: 47, inner: ['#ffe4ef', '#fecdd3'], earKind: 'cat', faceTrait: 'whiskers' },
  { name: 'Lulu', tag: 'cachorrinha', emoji: '🐶', sk: ['#f4d5b2', '#e0b384', '#bf8854'], ey: ['#78350f', '#451a03', '#b45309'], brow: '#5c3114', bw: 6.4, lash: '#3b1d09', cheek: '238,142,132', mouth: '#9e4740', tongue: '#f08080', freck: null, rx: 243, ry: 222, ery: 45, sw: 1.0, hair: 36, inner: ['#fef3c7', '#fde68a'], earKind: 'dog' },
  { name: 'Neyra', tag: 'azul avatar', emoji: '🌀', sk: ['#86d7ff', '#4db8f0', '#2290cc'], ey: ['#facc15', '#a16207', '#fef08a'], brow: '#0c4a6e', bw: 6.2, lash: '#082f49', cheek: '90,195,250', mouth: '#1d4ed8', tongue: '#93c5fd', freck: null, rx: 238, ry: 229, ery: 46, sw: 1.0, hair: 41, inner: ['#bae6fd', '#7dd3fc'], earKind: 'fairy', faceTrait: 'avatar_dots' },
  { name: 'Valquíria', tag: 'guerreira', emoji: '⚔️', sk: ['#dfa778', '#bd7d4e', '#94572c'], ey: ['#0284c7', '#0c4a6e', '#7dd3fc'], brow: '#3f2010', bw: 7.6, lash: '#241005', cheek: '216,104,90', mouth: '#9c3b36', tongue: '#dc7a74', freck: null, rx: 242, ry: 220, ery: 42, sw: 1.06, hair: 53, inner: ['#dbeafe', '#bfdbfe'] },
  { name: 'Porquinha', tag: 'princesa porquinha', emoji: '🐷', sk: ['#ffd6e4', '#ffb5ce', '#f28eb0'], ey: ['#5c3b4a', '#2e1a24', '#9e6c82'], brow: '#be185d', bw: 5.8, lash: '#831843', cheek: '255,130,170', mouth: '#db2777', tongue: '#f9a8d4', freck: null, rx: 246, ry: 220, ery: 44, sw: 1.03, hair: 40, inner: ['#fce7f3', '#fbcfe8'], earKind: 'pig', faceTrait: 'pig_snout' },
  { name: 'Nuvem', tag: 'coelhinha', emoji: '🐰', sk: ['#fff7f8', '#fde4e8', '#f5c4ce'], ey: ['#e11d48', '#881337', '#fda4af'], brow: '#be185d', bw: 5.5, lash: '#831843', cheek: '252,150,175', mouth: '#e11d48', tongue: '#fda4af', freck: null, rx: 238, ry: 226, ery: 46, sw: 0.96, hair: 55, inner: ['#fff1f2', '#ffe4e6'], earKind: 'bunny', faceTrait: 'whiskers' },
  { name: 'Pingo', tag: 'pandinha', emoji: '🐼', sk: ['#ffffff', '#f3f4f6', '#e2e8f0'], ey: ['#18181b', '#09090b', '#52525b'], brow: '#18181b', bw: 6.4, lash: '#09090b', cheek: '248,148,164', mouth: '#27272a', tongue: '#f472b6', freck: null, rx: 245, ry: 220, ery: 43, sw: 1.02, hair: 54, inner: ['#dcfce7', '#bbf7d0'], earKind: 'panda', faceTrait: 'panda_patches' },
  { name: 'Zuzu', tag: 'alienígena', emoji: '👽', sk: ['#d9f99d', '#a3e635', '#65a30d'], ey: ['#4c1d95', '#2e1065', '#c084fc'], brow: '#365314', bw: 5.4, lash: '#1a2e05', cheek: '163,230,53', mouth: '#4d7c0f', tongue: '#bef264', freck: null, rx: 238, ry: 232, ery: 49, sw: 0.95, hair: 51, inner: ['#ecfccb', '#d9f99d'], earKind: 'alien', faceTrait: 'alien_marks', headDeco: 'alien_antennas' },
  { name: 'Bip', tag: 'robôzinha', emoji: '🤖', sk: ['#e2e8f0', '#cbd5e1', '#94a3b8'], ey: ['#0ea5e9', '#0369a1', '#67e8f9'], brow: '#334155', bw: 6.4, lash: '#0f172a', cheek: '56,189,248', mouth: '#334155', tongue: '#38bdf8', freck: null, rx: 240, ry: 222, ery: 44, sw: 1.0, hair: 37, inner: ['#e0f2fe', '#bae6fd'], earKind: 'robot', faceTrait: 'robot_visor', headDeco: 'robot_antenna' },
  { name: 'Capi', tag: 'capivara girl', emoji: '🍊', sk: ['#d6aa7e', '#b58456', '#8c5d33'], ey: ['#451a03', '#260e02', '#78350f'], brow: '#5c3414', bw: 6.6, lash: '#261409', cheek: '240,145,115', mouth: '#78350f', tongue: '#fb923c', freck: 'rgba(100,55,20,.36)', rx: 245, ry: 218, ery: 41, sw: 1.03, hair: 52, inner: ['#ffedd5', '#fed7aa'], earKind: 'capybara', faceTrait: 'capy_nose', headDeco: 'citrus_orange' },
  { name: 'Morceguinha', tag: 'vampira fofa', emoji: '🦇', sk: ['#f3e8ff', '#e4d0fc', '#c7a4f2'], ey: ['#dc2626', '#7f1d1d', '#fca5a5'], brow: '#4c1d95', bw: 6.0, lash: '#2e1065', cheek: '232,121,169', mouth: '#991b1b', tongue: '#f87171', freck: null, rx: 238, ry: 227, ery: 44, sw: 0.97, hair: 43, inner: ['#fee2e2', '#fecaca'], faceTrait: 'fangs' },
  { name: 'Kiara', tag: 'raposinha', emoji: '🦊', sk: ['#ffdec7', '#f7be94', '#e3935e'], ey: ['#d97706', '#78350f', '#fde047'], brow: '#9a3412', bw: 6.2, lash: '#431407', cheek: '249,138,110', mouth: '#b45309', tongue: '#fdba74', freck: 'rgba(180,80,30,.4)', rx: 240, ry: 224, ery: 45, sw: 0.99, hair: 39, inner: ['#ffedd5', '#fed7aa'], earKind: 'fox', faceTrait: 'whiskers' },
  { name: 'Melly', tag: 'ursinha', emoji: '🧸', sk: ['#e8be92', '#cc9866', '#a87240'], ey: ['#5c3a21', '#382010', '#9c6844'], brow: '#4a2c16', bw: 6.5, lash: '#2b180b', cheek: '240,136,136', mouth: '#8c4338', tongue: '#eb9696', freck: null, rx: 244, ry: 220, ery: 44, sw: 1.02, hair: 36, inner: ['#fef3c7', '#fde68a'], earKind: 'bear' },
  { name: 'Cora', tag: 'cervo encantado', emoji: '🦌', sk: ['#f2cea8', '#d9a777', '#b57f4e'], ey: ['#6b4228', '#3d2110', '#b57b48'], brow: '#694322', bw: 5.8, lash: '#381e0e', cheek: '244,140,140', mouth: '#a34a48', tongue: '#eb8d8c', freck: 'rgba(255,250,240,.65)', rx: 238, ry: 226, ery: 46, sw: 0.97, hair: 35, inner: ['#fef9c3', '#fef08a'], earKind: 'deer', faceTrait: 'alien_marks' },
  { name: 'Glácia', tag: 'rainha do gelo', emoji: '❄️', sk: ['#f0f8ff', '#dceeff', '#b8dcfa'], ey: ['#2563eb', '#1e3a8a', '#93c5fd'], brow: '#475569', bw: 5.6, lash: '#1e293b', cheek: '186,216,255', mouth: '#60a5fa', tongue: '#bfdbfe', freck: null, rx: 237, ry: 229, ery: 43, sw: 0.96, hair: 45, inner: ['#e0f2fe', '#bae6fd'] },
  { name: 'Solaris', tag: 'deusa do sol', emoji: '☀️', sk: ['#fbd38d', '#f6ad55', '#dd6b20'], ey: ['#b45309', '#78350f', '#fde047'], brow: '#78350f', bw: 6.6, lash: '#451a03', cheek: '251,146,60', mouth: '#c2410c', tongue: '#fdba74', freck: null, rx: 241, ry: 224, ery: 44, sw: 1.02, hair: 56, inner: ['#fef08a', '#fde047'] },
  { name: 'Vênus', tag: 'estrela galáctica', emoji: '🌌', sk: ['#ede9fe', '#d8b4fe', '#a855f7'], ey: ['#ec4899', '#831843', '#fbcfe8'], brow: '#581c87', bw: 6.0, lash: '#3b0764', cheek: '232,121,249', mouth: '#9d174d', tongue: '#f472b6', freck: null, rx: 238, ry: 227, ery: 45, sw: 0.98, hair: 41, inner: ['#fae8ff', '#f5d0fe'], faceTrait: 'avatar_dots' },
  { name: 'Pêssego', tag: 'estrela kawaii', emoji: '🍑', sk: ['#ffeadb', '#ffd1b8', '#f5ad8c'], ey: ['#f43f5e', '#9f1239', '#fda4af'], brow: '#be123c', bw: 5.8, lash: '#881337', cheek: '255,135,155', mouth: '#e11d48', tongue: '#fda4af', freck: 'rgba(244,63,94,.32)', rx: 242, ry: 223, ery: 46, sw: 0.99, hair: 58, inner: ['#ffe4e6', '#fecdd3'] },
  { name: 'Coral', tag: 'sereia tropical', emoji: '🧜‍♀️', sk: ['#dcfce7', '#a7f3d0', '#5eead4'], ey: ['#0d9488', '#115e59', '#5eead4'], brow: '#0f766e', bw: 5.8, lash: '#134e4a', cheek: '244,140,170', mouth: '#be185d', tongue: '#f9a8d4', freck: null, rx: 238, ry: 227, ery: 45, sw: 0.97, hair: 38, inner: ['#ccfbf1', '#99f6e4'], earKind: 'fairy' },
];

export const BG_NAMES = [
  'Quarto de inverno',
  'Castelo de neve',
  'Papel artesanal',
  'Floresta boreal',
  'Lago congelado',
  'Vila de Natal',
  'Praia de verão',
  'Salão de festa',
  'Tarde de chuva',
  'Jardim ensolarado',
  'Galeria a Óleo',
  'Noite de Halloween',
  'Festa de Aniversário',
  'Parque de Diversões',
  'Sorveteria',
  'Fazenda',
  'Montanha de Doces',
  'Floresta Encantada',
  'Castelo de Princesa',
  'Circo',
  'Jardim de Borboletas',
  'Pista de Patinação',
  'Fundo do Mar Sereia',
  'Estação Espacial',
  'Arraial Junino',
  'Cidade Super-Heroína',
  'Palco Show Popstar',
  'Reino Arco-Íris',
  // +14 Novos Cenários
  'Quarto de Princesa',
  'Praia de Conchas',
  'Pista de Dança Neon',
  'Sorveteria Rosa',
  'Vila de Doces',
  'Castelo de Gelo',
  'Casa na Árvore',
  'Confeitaria Cupcake',
  'Estufa de Girassóis',
  'Picadeiro Alegre',
  'Sala de Música Clássica',
  'Selva Tropical',
  'Altar de Jardim',
  'Observatório Lunar',
];

export const BUILTIN_BG_COUNT = BG_NAMES.length;

const XMAS = ['#d9484f', '#eda73f', '#7fb6d9', '#3e7d5a', '#f2a9a2', '#a678a8'];

export const SCENES = [
  { n: 'Vamos brincar!', e: '👋', c: '#3e7d5a' },
  { n: 'Escolhendo o cabelo', e: '🎀', c: '#d9484f' },
  { n: 'Hora da blusa', e: '🧶', c: '#c77f1d' },
  { n: 'Saia & shorts', e: '👗', c: '#a678a8' },
  { n: 'Botinhas de inverno', e: '👢', c: '#8a5f3c' },
  { n: 'Toque final', e: '🧣', c: '#4d8ab3' },
  { n: 'Prontinha! ❄', e: '💖', c: '#d9484f' },
];

interface HairPalette {
  b: string;
  d: string;
  l: string;
  ln: string;
}

const HP: Record<string, HairPalette> = {
  brown: { b: '#8a5a34', d: '#6b4325', l: '#b07c4d', ln: 'rgba(90,55,30,.6)' },
  gold: { b: '#e9ba4e', d: '#c99b32', l: '#f7dc8a', ln: 'rgba(150,105,40,.6)' },
  choc: { b: '#5f3a22', d: '#472a17', l: '#8a5a34', ln: 'rgba(60,35,20,.6)' },
  copper: { b: '#b06a3a', d: '#8a4d26', l: '#d18a52', ln: 'rgba(120,60,25,.6)' },
  afro: { b: '#4a2f1e', d: '#33200f', l: '#7d5533', ln: 'rgba(45,28,14,.6)' },
  night: { b: '#413a5e', d: '#2b2642', l: '#6d6494', ln: 'rgba(38,32,58,.6)' },
  fire: { b: '#c25a3a', d: '#9c4227', l: '#e58a52', ln: 'rgba(130,60,30,.6)' },
  ink: { b: '#3c2c2c', d: '#241a1a', l: '#634747', ln: 'rgba(38,24,20,.6)' },
  oil_gold: { b: '#df9d3a', d: '#9c631c', l: '#fae28e', ln: 'rgba(130,80,25,.65)' },
  oil_cobalt: { b: '#2b4d8f', d: '#172c59', l: '#73a6e0', ln: 'rgba(20,38,76,.65)' },
  oil_ebony: { b: '#3b2626', d: '#1d1112', l: '#7c4c48', ln: 'rgba(36,18,18,.68)' },
  witch_plum: { b: '#5c2c84', d: '#381657', l: '#9c66cf', ln: 'rgba(34,14,54,.68)' },
  pumpkin_flame: { b: '#e86f24', d: '#b34510', l: '#ffb25e', ln: 'rgba(110,42,10,.65)' },
  mermaid_blue: { b: '#3ec7d4', d: '#1f8a99', l: '#9bf2f7', ln: 'rgba(20,90,105,.65)' },
  space_purple: { b: '#784be0', d: '#48249c', l: '#c2a6ff', ln: 'rgba(42,18,90,.65)' },
  pastel_pink: { b: '#ff96b8', d: '#d45f88', l: '#ffd6e6', ln: 'rgba(160,55,95,.6)' },
  princess_gold: { b: '#f5cf5b', d: '#c99b26', l: '#fff1ad', ln: 'rgba(155,108,20,.6)' },
  fairy_mint: { b: '#6fdba8', d: '#3c9e72', l: '#befae0', ln: 'rgba(30,100,70,.6)' },
  honey_blond: { b: '#dca24a', d: '#ab7222', l: '#fae0a0', ln: 'rgba(120,75,20,.6)' },
  junina_chestnut: { b: '#784626', d: '#4f2a14', l: '#ab6c42', ln: 'rgba(65,32,14,.6)' },
  lavender_dream: { b: '#b388eb', d: '#7c52b8', l: '#e2ccff', ln: 'rgba(85,48,140,.6)' },
  berry_magenta: { b: '#c93b7b', d: '#8a1e4f', l: '#f788b8', ln: 'rgba(100,20,55,.62)' },
  rainbow_pastel: { b: '#ff9ebb', d: '#7fb6d9', l: '#ffe599', ln: 'rgba(130,85,120,.58)' },
  fairy_white: { b: '#f7f8fc', d: '#d4daf0', l: '#ffffff', ln: 'rgba(120,130,170,.52)' },
  mermaid_teal: { b: '#45d4c8', d: '#218f88', l: '#a8faf2', ln: 'rgba(18,92,88,.6)' },
  ballet_blush: { b: '#f5b8cd', d: '#c97896', l: '#ffe3ee', ln: 'rgba(145,65,95,.58)' },
  clown_candy: { b: '#ff7b54', d: '#cf4827', l: '#ffd166', ln: 'rgba(145,45,25,.62)' },
  surf_blonde: { b: '#f7d372', d: '#cf9e32', l: '#fff4ba', ln: 'rgba(145,105,25,.58)' },
  mahogany: { b: '#6e3226', d: '#451a12', l: '#9e5342', ln: 'rgba(55,20,15,.65)' },
  ice_silver: { b: '#dceeff', d: '#98c2eb', l: '#ffffff', ln: 'rgba(80,120,170,.56)' },
  deep_beads: { b: '#30201a', d: '#1a100c', l: '#593d33', ln: 'rgba(28,16,12,.68)' },
  flame_fire: { b: '#ff6b35', d: '#b91c1c', l: '#fde047', ln: 'rgba(140,35,10,.65)' },
  cotton_candy: { b: '#ffcce2', d: '#7dd3fc', l: '#ffffff', ln: 'rgba(130,85,140,.55)' },
  galaxy_cosmos: { b: '#312e81', d: '#0f172a', l: '#a855f7', ln: 'rgba(25,20,75,.68)' },
  unicorn_magic: { b: '#f5d0fe', d: '#a78bfa', l: '#67e8f9', ln: 'rgba(110,60,150,.58)' },
  forest_moss: { b: '#4ade80', d: '#15803d', l: '#bef264', ln: 'rgba(20,90,45,.6)' },
  frost_cyan: { b: '#bae6fd', d: '#0284c7', l: '#ffffff', ln: 'rgba(20,95,155,.56)' },
  crimson_vamp: { b: '#7f1d1d', d: '#25172e', l: '#ef4444', ln: 'rgba(45,10,20,.68)' },
  cherry_pop: { b: '#ec4899', d: '#9d174d', l: '#fbcfe8', ln: 'rgba(130,20,70,.6)' },
  mint_choc: { b: '#5eead4', d: '#3f2316', l: '#ccfbf1', ln: 'rgba(35,55,45,.6)' },
  sunset_peach: { b: '#fb923c', d: '#be123c', l: '#fde047', ln: 'rgba(135,45,30,.6)' },
  midnight_bat: { b: '#1e1b2e', d: '#09090b', l: '#7c3aed', ln: 'rgba(20,15,35,.7)' },
  rose_quartz: { b: '#fda4af', d: '#e11d48', l: '#ffe4e6', ln: 'rgba(145,45,70,.58)' },
};

const HAIRS: {
  n: string;
  C: string;
  back: string;
  fr: string;
  ex: string | null;
  oilPaint?: boolean;
  rainbow?: boolean;
  gradient?: 'rainbow' | 'flame' | 'cotton_candy' | 'galaxy' | 'unicorn';
}[] = [
  { n: 'Maria-chiquinhas', C: 'brown', back: 'pigtail', fr: 'scallop', ex: 'bows' },
  { n: 'Tranças + gorro', C: 'gold', back: 'braid', fr: 'scallop', ex: 'beanie' },
  { n: 'Coques duplos', C: 'choc', back: 'bun', fr: 'swept', ex: 'bows' },
  { n: 'Rabo de cavalo', C: 'copper', back: 'pony', fr: 'swept', ex: 'tie' },
  { n: 'Cacheado poderoso', C: 'afro', back: 'curl', fr: 'curl', ex: null },
  { n: 'Chanel azul-noite', C: 'night', back: 'bob', fr: 'straight', ex: 'clip' },
  { n: 'Ondas longas', C: 'fire', back: 'wave', fr: 'swept', ex: 'flowers' },
  { n: 'Curtinho espetado', C: 'ink', back: 'short', fr: 'spike', ex: null },
  { n: 'Tranças Óleo Ouro', C: 'oil_gold', back: 'braid', fr: 'scallop', ex: 'flowers', oilPaint: true },
  { n: 'Ondas Noite Estrelada', C: 'oil_cobalt', back: 'wave', fr: 'swept', ex: 'clip', oilPaint: true },
  { n: 'Coques Florais a Óleo', C: 'oil_ebony', back: 'bun', fr: 'swept', ex: 'flowers', oilPaint: true },
  { n: 'Ondas Bruxinha Lilás', C: 'witch_plum', back: 'wave', fr: 'swept', ex: 'bows' },
  { n: 'Maria-chiquinhas Abóbora', C: 'pumpkin_flame', back: 'pigtail', fr: 'scallop', ex: 'bows' },
  // +10 Cabelos anteriores
  { n: 'Trança com fita', C: 'honey_blond', back: 'braid', fr: 'scallop', ex: 'ribbon' },
  { n: 'Coque com laço', C: 'pastel_pink', back: 'bun', fr: 'swept', ex: 'bigbow' },
  { n: 'Maria-chiquinha junina', C: 'junina_chestnut', back: 'pigtail', fr: 'scallop', ex: 'junina_ribbons' },
  { n: 'Cabelo azul de sereia', C: 'mermaid_blue', back: 'wave', fr: 'swept', ex: 'starfish' },
  { n: 'Roxo espacial', C: 'space_purple', back: 'pony', fr: 'swept', ex: 'space_stars' },
  { n: 'Arco-íris pastel', C: 'rainbow_pastel', back: 'wave', fr: 'scallop', ex: 'rainbow_clips', rainbow: true, gradient: 'rainbow' },
  { n: 'Cachos dourados princesa', C: 'princess_gold', back: 'curl', fr: 'scallop', ex: 'bows' },
  { n: 'Chanel morango rosa', C: 'berry_magenta', back: 'bob', fr: 'straight', ex: 'clip' },
  { n: 'Rabo de cavalo estrela', C: 'lavender_dream', back: 'pony', fr: 'swept', ex: 'space_stars' },
  { n: 'Tranças fadinha menta', C: 'fairy_mint', back: 'braid', fr: 'scallop', ex: 'flowers' },
  // +12 Cabelos anteriores
  { n: 'Coque duplo com lacinhos', C: 'choc', back: 'bun', fr: 'scallop', ex: 'dual_bows' },
  { n: 'Trança embutida com flores', C: 'copper', back: 'braid', fr: 'scallop', ex: 'braid_flowers' },
  { n: 'Bob com franja', C: 'ink', back: 'bob', fr: 'straight', ex: 'bangs_clip' },
  { n: 'Tranças com miçangas', C: 'deep_beads', back: 'braid', fr: 'curl', ex: 'beads' },
  { n: 'Cabelo branco de fadinha', C: 'fairy_white', back: 'wave', fr: 'swept', ex: 'fairy_glow' },
  { n: 'Verde-água de sereia', C: 'mermaid_teal', back: 'wave', fr: 'scallop', ex: 'shells' },
  { n: 'Coque alto bailarina', C: 'ballet_blush', back: 'top_bun', fr: 'swept', ex: 'pearl_bun' },
  { n: 'Mechas coloridas palhacinha', C: 'clown_candy', back: 'pigtail', fr: 'curl', ex: 'rainbow_clips' },
  { n: 'Ondas douradas surfista', C: 'surf_blonde', back: 'wave', fr: 'swept', ex: 'hibiscus' },
  { n: 'Coque baixo violinista', C: 'mahogany', back: 'low_bun', fr: 'swept', ex: 'clip' },
  { n: 'Rabo lateral popstar', C: 'berry_magenta', back: 'pony', fr: 'swept', ex: 'space_stars' },
  { n: 'Trança cristal de gelo', C: 'ice_silver', back: 'braid', fr: 'swept', ex: 'ice_gems' },
  // +24 Novos Cabelos (Coleção Especial)
  { n: 'Trança dupla encantada', C: 'honey_blond', back: 'braid', fr: 'scallop', ex: 'dual_bows' },
  { n: 'Coque duplo pastel', C: 'pastel_pink', back: 'bun', fr: 'scallop', ex: 'dual_bows' },
  { n: 'Cabelo arco-íris vibrante', C: 'rainbow_pastel', back: 'wave', fr: 'swept', ex: 'rainbow_clips', rainbow: true, gradient: 'rainbow' },
  { n: 'Ondas sereia do mar', C: 'mermaid_teal', back: 'wave', fr: 'scallop', ex: 'shells' },
  { n: 'Cabelo fogo flamejante', C: 'flame_fire', back: 'wave', fr: 'spike', ex: 'flame_tips', gradient: 'flame' },
  { n: 'Algodão-doce fofinho', C: 'cotton_candy', back: 'curl', fr: 'scallop', ex: 'bows', gradient: 'cotton_candy' },
  { n: 'Galáxia estrelada', C: 'galaxy_cosmos', back: 'wave', fr: 'swept', ex: 'space_stars', gradient: 'galaxy' },
  { n: 'Unicórnio mágico', C: 'unicorn_magic', back: 'wave', fr: 'scallop', ex: 'unicorn_horn', gradient: 'unicorn' },
  { n: 'Franja vampira rubi', C: 'crimson_vamp', back: 'bob', fr: 'straight', ex: 'bows' },
  { n: 'Rabo estrela pop neon', C: 'cherry_pop', back: 'pony', fr: 'swept', ex: 'space_stars' },
  { n: 'Rainha do gelo trançado', C: 'frost_cyan', back: 'braid', fr: 'swept', ex: 'ice_gems' },
  { n: 'Fada da floresta verde', C: 'forest_moss', back: 'wave', fr: 'scallop', ex: 'braid_flowers' },
  { n: 'Chanel gatinha preto', C: 'midnight_bat', back: 'bob', fr: 'straight', ex: 'clip' },
  { n: 'Maria-chiquinha natalina', C: 'fire', back: 'pigtail', fr: 'scallop', ex: 'beanie' },
  { n: 'Tranças caipiras juninas', C: 'junina_chestnut', back: 'braid', fr: 'scallop', ex: 'junina_ribbons' },
  { n: 'Cupcake espiral rosa', C: 'rose_quartz', back: 'bun', fr: 'curl', ex: 'bigbow' },
  { n: 'Astronauta espacial prata', C: 'ice_silver', back: 'pony', fr: 'swept', ex: 'space_stars', gradient: 'galaxy' },
  { n: 'Capivara ondas mel', C: 'brown', back: 'wave', fr: 'swept', ex: 'flowers' },
  { n: 'Guerreira rabo alto', C: 'choc', back: 'pony', fr: 'spike', ex: 'tie' },
  { n: 'Pandinha coques duplos', C: 'midnight_bat', back: 'bun', fr: 'straight', ex: 'dual_bows' },
  { n: 'Coelhinha mechas nuvem', C: 'cotton_candy', back: 'pigtail', fr: 'scallop', ex: 'ribbon', gradient: 'cotton_candy' },
  { n: 'Ondas pôr-do-sol', C: 'sunset_peach', back: 'wave', fr: 'swept', ex: 'hibiscus', gradient: 'flame' },
  { n: 'Chanel menta chocolate', C: 'mint_choc', back: 'bob', fr: 'straight', ex: 'bangs_clip' },
  { n: 'Cachos quartzo rosa', C: 'rose_quartz', back: 'curl', fr: 'scallop', ex: 'pearl_bun' },
];

interface HairSprite {
  name: string;
  back: SpriteObj;
  front: SpriteObj;
  fly: SpriteObj;
}

const SPR: {
  hair: HairSprite[];
  tops: TopSprite[];
  bots: BotSprite[];
  shoes: ShoeSprite[];
  acc: AccSprite[];
  bgs: HTMLCanvasElement[];
  wideBgs: HTMLCanvasElement[];
  part: { flakes: SpriteObj[]; hearts: SpriteObj[]; stars: SpriteObj[]; spark: SpriteObj };
  vignette: HTMLCanvasElement;
  wideVignette: HTMLCanvasElement;
} = {
  hair: [],
  tops: [],
  bots: [],
  shoes: [],
  acc: [],
  bgs: [],
  wideBgs: [],
  part: { flakes: [], hearts: [], stars: [], spark: spr(1, 1, 0, 0, () => {}) },
  vignette: mk(1, 1),
  wideVignette: mk(1, 1),
};

function skinG(g: CanvasRenderingContext2D, y0: number, y1: number, ch: CharDef) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, ch.sk[0]);
  gr.addColorStop(0.55, ch.sk[1]);
  gr.addColorStop(1, ch.sk[2]);
  return gr;
}

function buildChars() {
  CHARS.forEach((ch) => {
    const S: NonNullable<CharDef['spr']> = {
      head: spr(560, 540, 280, 270, (g) => {
        // Distinctive species ears behind/beside head
        if (ch.earKind === 'cat' || ch.earKind === 'fox') {
          [-1, 1].forEach((s) => {
            const ep = new Path2D();
            ep.moveTo(s * 110, -172);
            ep.lineTo(s * 208, -264);
            ep.lineTo(s * 224, -110);
            ep.closePath();
            paper(g, ep, { fill: ch.earKind === 'fox' ? '#e86a2a' : ch.sk[1], border: 11, lw: 3 });
            const ein = new Path2D();
            ein.moveTo(s * 130, -166);
            ein.lineTo(s * 192, -236);
            ein.lineTo(s * 202, -134);
            ein.closePath();
            g.fillStyle = ch.earKind === 'fox' ? '#fff4e6' : '#ffb5c8';
            g.fill(ein);
          });
        } else if (ch.earKind === 'bunny') {
          [-1, 1].forEach((s) => {
            g.save();
            g.translate(s * 124, -180);
            g.rotate(s * 10 * RAD);
            paper(g, ell(0, -64, 34, 86), { fill: ch.sk[1], border: 11, lw: 3 });
            g.fillStyle = '#ffb5c8';
            g.fill(ell(0, -60, 17, 58));
            g.restore();
          });
        } else if (ch.earKind === 'panda' || ch.earKind === 'bear') {
          [-1, 1].forEach((s) => {
            const ec = ch.earKind === 'panda' ? '#27272a' : ch.sk[2];
            paper(g, ell(s * 168, -178, 52, 50), { fill: ec, border: 11, lw: 3 });
            if (ch.earKind === 'bear') {
              g.fillStyle = '#fde68a';
              g.fill(ell(s * 168, -176, 26, 24));
            }
          });
        } else if (ch.earKind === 'pig' || ch.earKind === 'capybara') {
          [-1, 1].forEach((s) => {
            paper(g, ell(s * 188, -158, 44, 34), { fill: ch.sk[2], border: 10, lw: 3 });
          });
        } else if (ch.earKind === 'deer') {
          [-1, 1].forEach((s) => {
            g.strokeStyle = '#78350f';
            g.lineWidth = 14;
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(s * 96, -188);
            g.lineTo(s * 136, -262);
            g.moveTo(s * 116, -226);
            g.lineTo(s * 76, -256);
            g.moveTo(s * 122, -238);
            g.lineTo(s * 164, -250);
            g.stroke();
            paper(g, ell(s * 195, -108, 42, 22), { fill: ch.sk[1], border: 9, lw: 2.8 });
          });
        } else if (ch.earKind === 'dog') {
          [-1, 1].forEach((s) => {
            g.save();
            g.translate(s * 224, -18);
            g.rotate(s * -16 * RAD);
            paper(g, ell(0, 48, 38, 84), { fill: ch.sk[2], border: 11, lw: 3 });
            g.restore();
          });
        } else if (ch.earKind === 'fairy' || ch.earKind === 'alien') {
          [-1, 1].forEach((s) => {
            const ep = new Path2D();
            ep.moveTo(s * (ch.rx - 14), -2);
            ep.quadraticCurveTo(s * (ch.rx + 68), -38, s * (ch.rx + 74), -58);
            ep.quadraticCurveTo(s * (ch.rx + 46), 28, s * (ch.rx - 12), 42);
            ep.closePath();
            paper(g, ep, { fill: ch.sk[1], border: 10, lw: 3 });
          });
        } else if (ch.earKind === 'robot') {
          [-1, 1].forEach((s) => {
            const pod = new Path2D();
            rr(pod, s < 0 ? -ch.rx - 28 : ch.rx - 10, -28, 38, 76, 14);
            paper(g, pod, { fill: '#38bdf8', border: 9, lw: 3 });
          });
        } else {
          [-1, 1].forEach((s) => {
            const p = ell(s * (ch.rx - 4), 18, 26, 30);
            paper(g, p, { fill: ch.sk[1], border: 10, lw: 3.4 });
            g.fillStyle = 'rgba(150,85,55,.22)';
            g.beginPath();
            g.arc(s * (ch.rx - 4), 20, 11, 0, TAU);
            g.fill();
          });
        }

        if (ch.headDeco === 'alien_antennas') {
          [-1, 1].forEach((s) => {
            g.strokeStyle = '#65a30d';
            g.lineWidth = 9;
            g.beginPath();
            g.moveTo(s * 68, -206);
            g.quadraticCurveTo(s * 96, -248, s * 108, -264);
            g.stroke();
            paper(g, ell(s * 110, -264, 18, 18), { fill: '#c084fc', border: 6, lw: 2.2 });
          });
        } else if (ch.headDeco === 'robot_antenna') {
          g.strokeStyle = '#475569';
          g.lineWidth = 10;
          g.beginPath();
          g.moveTo(0, -214);
          g.lineTo(0, -264);
          g.stroke();
          paper(g, ell(0, -264, 18, 18), { fill: '#38bdf8', border: 6, lw: 2.2 });
        } else if (ch.headDeco === 'citrus_orange') {
          paper(g, ell(0, -242, 34, 28), { fill: '#f97316', border: 8, lw: 2.5 });
          paper(g, ell(12, -266, 15, 8), { fill: '#4ade80', border: 4, shadow: false, lw: 1.8 });
        } else if (ch.headDeco === 'flower_bud') {
          sprigs(g, -38, -248, 76, 44, 71, 2, '#f9a8d4', '#fde047', 1.25);
        }

        const p = blob(0, 0, ch.rx, ch.ry, 41, 0.018, 30);
        paper(g, p, { fill: skinG(g, -ch.ry, ch.ry, ch), border: 16 });
        g.save();
        g.clip(p);
        if (ch.oilPaint) {
          oilStrokeOverlay(g, -ch.rx, -ch.ry, ch.rx * 2, ch.ry * 2, ch.sk[0], ch.sk[2], 71, 1.3, 44);
        }
        g.strokeStyle = 'rgba(255,255,255,.42)';
        g.lineWidth = 15;
        g.lineCap = 'round';
        g.beginPath();
        g.arc(-30, -40, 180, Math.PI * 1.12, Math.PI * 1.55);
        g.stroke();
        g.fillStyle = 'rgba(120,60,30,.1)';
        g.beginPath();
        g.ellipse(0, ch.ry - 35, 150, 46, 0, 0, TAU);
        g.fill();
        g.restore();
      }),
      body: spr(380, 450, 190, 30, (g) => {
        g.scale(ch.sw, 1);
        const t = new Path2D();
        t.moveTo(-58, 4);
        t.bezierCurveTo(-92, 26, -102, 90, -98, 150);
        t.bezierCurveTo(-96, 220, -104, 290, -96, 330);
        t.quadraticCurveTo(0, 372, 96, 330);
        t.bezierCurveTo(104, 290, 96, 220, 98, 150);
        t.bezierCurveTo(102, 90, 92, 26, 58, 4);
        t.quadraticCurveTo(0, -14, -58, 4);
        t.closePath();
        paper(g, t, { fill: skinG(g, 0, 370, ch) });
        if (ch.oilPaint) {
          g.save();
          g.clip(t);
          oilStrokeOverlay(g, -110, -20, 220, 390, ch.sk[0], ch.sk[2], 72, 1.0, 26);
          g.restore();
        }
        const cami = new Path2D();
        cami.moveTo(-96, 64);
        cami.quadraticCurveTo(-60, 44, -34, 58);
        cami.quadraticCurveTo(0, 74, 34, 58);
        cami.quadraticCurveTo(60, 44, 96, 64);
        cami.lineTo(98, 238);
        cami.quadraticCurveTo(0, 262, -98, 238);
        cami.closePath();
        paper(g, cami, { fill: ch.inner[0], border: 0, shadow: false, lw: 3 });
        g.save();
        g.clip(cami);
        knit(g, -100, 50, 200, 220, 'rgba(150,120,80,.4)');
        g.restore();
        [-1, 1].forEach((s) => {
          const p = new Path2D();
          rr(p, s * 56 - 9, 8, 18, 58, 8);
          paper(g, p, { fill: ch.inner[0], border: 0, shadow: false, lw: 2.6 });
        });
        const bl = new Path2D();
        bl.moveTo(-98, 252);
        bl.quadraticCurveTo(-108, 300, -92, 344);
        scallop(bl, -92, -14, 344, 13, false);
        bl.lineTo(-8, 300);
        bl.quadraticCurveTo(0, 292, 8, 300);
        bl.lineTo(14, 344);
        scallop(bl, 14, 92, 344, 13, false);
        bl.quadraticCurveTo(108, 300, 98, 252);
        bl.quadraticCurveTo(0, 272, -98, 252);
        bl.closePath();
        paper(g, bl, { fill: ch.inner[1], border: 0, shadow: false, lw: 3 });
        g.fillStyle = '#d9484f';
        g.fill(heart(0, 132, 13));
        bow(g, 0, 258, 12, ch.inner[1], 0);
      }),
      arm: spr(140, 330, 70, 40, (g) => {
        const p = new Path2D();
        p.moveTo(-16, -14);
        p.bezierCurveTo(-36, 30, -44, 120, -38, 196);
        p.quadraticCurveTo(-40, 206, -38, 210);
        p.bezierCurveTo(-56, 214, -58, 244, -44, 258);
        p.bezierCurveTo(-30, 272, -8, 268, -4, 248);
        p.quadraticCurveTo(0, 236, -6, 224);
        p.quadraticCurveTo(-2, 218, -6, 206);
        p.bezierCurveTo(-8, 140, -2, 60, 16, -8);
        p.quadraticCurveTo(0, -22, -16, -14);
        p.closePath();
        paper(g, p, { fill: skinG(g, -20, 270, ch) });
        if (ch.oilPaint) {
          g.save();
          g.clip(p);
          oilStrokeOverlay(g, -60, -25, 90, 300, ch.sk[0], ch.sk[2], 73, 0.85, 16);
          g.restore();
        }
        g.strokeStyle = 'rgba(120,60,30,.35)';
        g.lineWidth = 2.6;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-30, 258);
        g.lineTo(-28, 246);
        g.moveTo(-20, 262);
        g.lineTo(-19, 250);
        g.stroke();
      }),
      leg: spr(130, 450, 65, 25, (g) => {
        const p = new Path2D();
        p.moveTo(-24, -6);
        p.bezierCurveTo(-32, 110, -26, 240, -22, 330);
        p.quadraticCurveTo(-24, 344, -22, 352);
        p.bezierCurveTo(-44, 354, -52, 376, -40, 388);
        p.bezierCurveTo(-26, 398, -2, 396, 4, 382);
        p.quadraticCurveTo(8, 368, 4, 354);
        p.bezierCurveTo(8, 250, 14, 120, 22, -4);
        p.quadraticCurveTo(0, -16, -24, -6);
        p.closePath();
        paper(g, p, { fill: skinG(g, -10, 395, ch) });
        if (ch.oilPaint) {
          g.save();
          g.clip(p);
          oilStrokeOverlay(g, -55, -20, 80, 420, ch.sk[0], ch.sk[2], 74, 0.9, 20);
          g.restore();
        }
        g.strokeStyle = 'rgba(120,60,30,.32)';
        g.lineWidth = 2.4;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-34, 388);
        g.lineTo(-32, 378);
        g.moveTo(-24, 392);
        g.lineTo(-23, 381);
        g.stroke();
      }),
    };
    ch.spr = S;
  });
}

function drawFace(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  o: { blink: number; happy: number; wink: number; mouth: string; ch: CharDef }
) {
  const ch = o.ch || CHARS[0];
  const happy = o.happy;
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = ch.brow;
  g.lineWidth = ch.bw;
  g.lineCap = 'round';
  [-1, 1].forEach((s) => {
    g.beginPath();
    g.moveTo(s * 60, -72 - happy * 7);
    g.quadraticCurveTo(s * 92, -88 - happy * 9, s * 122, -70 - happy * 7);
    g.stroke();
  });
  if (ch.faceTrait === 'panda_patches') {
    [-1, 1].forEach((s) => {
      g.fillStyle = 'rgba(30,30,38,0.88)';
      g.beginPath();
      g.ellipse(s * 92, 30, 52, 56, s * -0.18, 0, TAU);
      g.fill();
    });
  } else if (ch.faceTrait === 'robot_visor') {
    const visor = new Path2D();
    rr(visor, -158, -24, 316, 102, 42);
    g.fillStyle = 'rgba(15,23,42,0.72)';
    g.fill(visor);
    g.strokeStyle = '#38bdf8';
    g.lineWidth = 5;
    g.stroke(visor);
  }
  [-1, 1].forEach((s) => {
    const wink = s < 0 && o.wink > 0 ? 1 : 0;
    const closed = Math.max(o.blink, wink);
    const ex = s * 92;
    const ey = 28;
    if (happy > 0.72 || closed > 0.8) {
      g.strokeStyle = ch.lash;
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(ex - 30, ey + 8);
      g.quadraticCurveTo(ex, ey - 26, ex + 30, ey + 8);
      g.stroke();
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(ex + s * 30, ey + 6);
      g.lineTo(ex + s * 38, ey + 12);
      g.stroke();
    } else {
      g.save();
      g.translate(ex, ey);
      g.scale(1, Math.max(0.06, 1 - closed));
      const ir = g.createLinearGradient(0, -44, 0, 44);
      ir.addColorStop(0, ch.ey[0]);
      ir.addColorStop(0.5, ch.ey[1]);
      ir.addColorStop(1, ch.ey[2]);
      g.fillStyle = ir;
      g.beginPath();
      g.ellipse(0, 0, 33, ch.ery, 0, 0, TAU);
      g.fill();
      g.fillStyle = '#2a1608';
      g.beginPath();
      g.ellipse(0, 7, 16, 22, 0, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.95)';
      g.beginPath();
      g.arc(-11, -15, 12, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.75)';
      g.beginPath();
      g.arc(11, 13, 6, 0, TAU);
      g.fill();
      g.strokeStyle = ch.lash;
      g.lineWidth = 9;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-34, -16);
      g.quadraticCurveTo(0, -48, 34, -16);
      g.stroke();
      g.lineWidth = 5;
      for (let i = 0; i < 3; i++) {
        const lx = s * (26 + i * 7);
        const ly = -26 + i * 6;
        g.beginPath();
        g.moveTo(lx, ly);
        g.lineTo(lx + s * 9, ly - 8 + i * 3);
        g.stroke();
      }
      g.strokeStyle = 'rgba(122,82,56,.3)';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(-24, 38);
      g.quadraticCurveTo(0, 46, 24, 38);
      g.stroke();
      g.restore();
    }
  });
  if (ch.freck) {
    g.fillStyle = ch.freck;
    const fr = rng(17);
    for (let i = 0; i < 16; i++) {
      const s = i < 8 ? -1 : 1;
      g.beginPath();
      g.arc(s * (48 + fr() * 84), 54 + fr() * 36, 3 + fr() * 2, 0, TAU);
      g.fill();
    }
  }
  if (ch.faceTrait === 'avatar_dots') {
    [-1, 1].forEach((s) => {
      g.fillStyle = 'rgba(255,255,255,0.82)';
      [78, 96, 114].forEach((dy, di) => {
        g.beginPath();
        g.arc(s * (118 + di * 12), dy, 5, 0, TAU);
        g.fill();
      });
    });
  } else if (ch.faceTrait === 'alien_marks') {
    [-1, 1].forEach((s) => {
      g.fillStyle = 'rgba(255,255,255,0.68)';
      g.beginPath();
      g.arc(s * 128, 72, 6, 0, TAU);
      g.arc(s * 144, 86, 4.5, 0, TAU);
      g.fill();
    });
  }
  [-1, 1].forEach((s) => {
    const rg = g.createRadialGradient(s * 150, 88, 4, s * 150, 88, 40);
    rg.addColorStop(0, `rgba(${ch.cheek},${(0.5 + happy * 0.25).toFixed(2)})`);
    rg.addColorStop(1, `rgba(${ch.cheek},0)`);
    g.fillStyle = rg;
    g.beginPath();
    g.arc(s * 150, 88, 40, 0, TAU);
    g.fill();
    if (ch.oilPaint) {
      // Painterly impasto blush strokes
      g.save();
      g.translate(s * 150, 88);
      g.rotate(s * -0.22);
      g.fillStyle = `rgba(${ch.cheek},0.48)`;
      g.beginPath();
      g.ellipse(-6, -4, 24, 10, 0, 0, TAU);
      g.fill();
      g.fillStyle = `rgba(255,236,224,0.42)`;
      g.beginPath();
      g.ellipse(8, 6, 15, 6, 0.2, 0, TAU);
      g.fill();
      g.restore();
    }
  });
  if (ch.faceTrait === 'whiskers') {
    g.strokeStyle = 'rgba(90,55,40,0.58)';
    g.lineWidth = 4;
    [-1, 1].forEach((s) => {
      [-6, 8, 22].forEach((wy) => {
        g.beginPath();
        g.moveTo(s * 116, 76 + wy);
        g.lineTo(s * 182, 70 + wy * 1.3);
        g.stroke();
      });
    });
  }
  if (ch.faceTrait === 'pig_snout') {
    paper(g, ell(0, 66, 36, 24), { fill: '#ff8fab', border: 6, shadow: false, lw: 2.2 });
    g.fillStyle = '#9d174d';
    g.beginPath();
    g.ellipse(-12, 66, 6, 9, 0, 0, TAU);
    g.ellipse(12, 66, 6, 9, 0, 0, TAU);
    g.fill();
  } else if (ch.faceTrait === 'capy_nose') {
    paper(g, ell(0, 62, 26, 16), { fill: '#78350f', border: 4, shadow: false, lw: 2 });
  } else {
    g.strokeStyle = 'rgba(120,70,40,.45)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(0, 62, 6, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
  }
  if (o.mouth === 'o') {
    g.fillStyle = ch.mouth;
    g.beginPath();
    g.ellipse(0, 110, 10, 13, 0, 0, TAU);
    g.fill();
    g.fillStyle = ch.tongue;
    g.beginPath();
    g.ellipse(0, 116, 6, 5, 0, 0, TAU);
    g.fill();
  } else if (happy > 0.45) {
    const m = new Path2D();
    m.moveTo(-26, 100);
    m.quadraticCurveTo(0, 136, 26, 100);
    m.quadraticCurveTo(0, 112, -26, 100);
    m.closePath();
    g.fillStyle = ch.mouth;
    g.fill(m);
    g.save();
    g.clip(m);
    g.fillStyle = ch.tongue;
    g.beginPath();
    g.ellipse(0, 122, 14, 9, 0, 0, TAU);
    g.fill();
    g.restore();
    g.strokeStyle = 'rgba(90,35,30,.5)';
    g.lineWidth = 3;
    g.stroke(m);
  } else {
    g.strokeStyle = ch.mouth;
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-20, 102);
    g.quadraticCurveTo(0, 120, 20, 102);
    g.stroke();
  }
  if (ch.faceTrait === 'fangs') {
    g.fillStyle = '#ffffff';
    [-14, 14].forEach((fx) => {
      g.beginPath();
      g.moveTo(fx - 5, 102);
      g.lineTo(fx, 118);
      g.lineTo(fx + 5, 102);
      g.closePath();
      g.fill();
    });
  }
  g.restore();
}

function hairTex(
  g: CanvasRenderingContext2D,
  p: Path2D,
  C: HairPalette,
  x: number,
  y: number,
  w: number,
  h: number,
  isOil = false
) {
  g.save();
  g.clip(p);
  if (isOil) {
    oilPaint(g, x, y, w, h, C.b, C.d, C.l, 'rgba(255,244,210,.55)', 61, 1.2);
  } else {
    const gr = g.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, C.l);
    gr.addColorStop(0.5, C.b);
    gr.addColorStop(1, C.d);
    g.globalAlpha *= 0.6;
    g.fillStyle = gr;
    g.fillRect(x, y, w, h);
    g.globalAlpha /= 0.6;
  }
  g.strokeStyle = C.d;
  g.globalAlpha *= 0.45;
  g.lineWidth = isOil ? 7 : 5;
  g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const xx = x + 20 + i * (w / 6);
    g.beginPath();
    g.moveTo(xx, y);
    g.quadraticCurveTo(xx + 22, y + h * 0.5, xx + 8, y + h);
    g.stroke();
  }
  g.globalAlpha /= 0.45;
  g.strokeStyle = 'rgba(255,240,215,.42)';
  g.lineWidth = 8;
  g.beginPath();
  g.arc(x + w * 0.4, y + h * 0.35, Math.min(w, h) * 0.42, Math.PI * 1.12, Math.PI * 1.46);
  g.stroke();
  g.restore();
}

function buildHair() {
  const crown = (g: CanvasRenderingContext2D, C: HairPalette, rx?: number, ry?: number, isOil = false) => {
    const p = ell(0, -42, rx || 252, ry || 212);
    paper(g, p, { fill: C.b, border: 14, line: C.ln });
    if (isOil) hairTex(g, p, C, -260, -260, 520, 440, true);
  };
  const tailLock = (g: CanvasRenderingContext2D, s: number, C: HairPalette, long?: boolean, isOil = false) => {
    const pts = long
      ? [[s * 158, -118], [s * 272, -58], [s * 288, 62], [s * 250, 168], [s * 296, 286], [s * 252, 398], [s * 186, 442], [s * 146, 362], [s * 196, 250], [s * 166, 120], [s * 198, 8], [s * 138, -58]]
      : [[s * 170, -108], [s * 296, -52], [s * 262, 64], [s * 318, 168], [s * 276, 286], [s * 324, 372], [s * 268, 430], [s * 212, 368], [s * 240, 262], [s * 202, 158], [s * 226, 58], [s * 158, -34]];
    const p = smooth(pts);
    paper(g, p, { fill: C.b, border: 13, line: C.ln });
    hairTex(g, p, C, s > 0 ? 130 : -330, -130, 200, 600, isOil);
  };
  const braidSide = (g: CanvasRenderingContext2D, s: number, C: HairPalette, isOil = false) => {
    for (let i = 0; i < 7; i++) {
      const y = -8 + i * 60;
      const x = s * (224 + (i % 2 === 0 ? -14 : 14));
      const p = ell(x, y, 42, 36);
      g.save();
      g.translate(x, y);
      g.rotate(s * (i % 2 === 0 ? -20 : 20) * RAD);
      g.translate(-x, -y);
      paper(g, p, { fill: i % 2 === 0 ? C.b : C.d, border: 9, shadow: i === 0, line: C.ln, lw: 3.2 });
      if (isOil) hairTex(g, p, C, x - 46, y - 40, 92, 80, true);
      g.restore();
    }
    const tie = new Path2D();
    rr(tie, s * 224 - 24, 392, 48, 20, 9);
    paper(g, tie, { fill: '#d9484f', border: 7, shadow: false, lw: 3 });
    paper(g, smooth([[s * 224, 414], [s * 250, 448], [s * 224, 470], [s * 198, 448]]), { fill: C.b, border: 8, shadow: false, lw: 3 });
  };
  const bunSide = (g: CanvasRenderingContext2D, s: number, C: HairPalette, isOil = false) => {
    const bx = s * 196;
    const by = -206;
    const p = smooth([[bx - 72, by - 18], [bx - 30, by - 72], [bx + 34, by - 66], [bx + 74, by - 10], [bx + 52, by + 52], [bx - 16, by + 66], [bx - 64, by + 34]]);
    paper(g, p, { fill: C.b, border: 13, line: C.ln });
    if (isOil) hairTex(g, p, C, bx - 76, by - 76, 152, 152, true);
    bow(g, bx, by + 72, 24, isOil ? '#eda73f' : '#d9484f', s * 8);
  };
  const ponyTail = (g: CanvasRenderingContext2D, C: HairPalette, isOil = false) => {
    const p = smooth([[40, -236], [150, -262], [238, -182], [268, -40], [236, 120], [288, 242], [240, 332], [196, 242], [216, 100], [188, -40], [150, -150], [60, -190]]);
    paper(g, p, { fill: C.b, border: 13, line: C.ln });
    hairTex(g, p, C, 60, -260, 240, 600, isOil);
    g.save();
    g.translate(118, -224);
    g.rotate(28 * RAD);
    const t = new Path2D();
    rr(t, -26, -13, 52, 26, 10);
    paper(g, t, { fill: '#eda73f', border: 7, shadow: false, lw: 3 });
    g.restore();
  };
  const curlMass = (g: CanvasRenderingContext2D, C: HairPalette) => {
    const pts: number[][] = [];
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * TAU;
      const k = 1 + 0.085 * Math.sin(i * 3.1) + 0.05 * Math.sin(i * 1.7);
      pts.push([Math.cos(a) * 282 * k, -36 + Math.sin(a) * 264 * k]);
    }
    const p = smooth(pts);
    paper(g, p, { fill: C.b, border: 16, line: C.ln });
  };
  const bobMass = (g: CanvasRenderingContext2D, C: HairPalette, isOil = false) => {
    const p = smooth([[-268, -60], [-284, 64], [-262, 182], [-206, 248], [-120, 266], [0, 272], [120, 266], [206, 248], [262, 182], [284, 64], [268, -60], [210, -192], [0, -246], [-210, -192]]);
    paper(g, p, { fill: C.b, border: 15, line: C.ln });
    hairTex(g, p, C, -290, -250, 580, 530, isOil);
  };
  const napeMass = (g: CanvasRenderingContext2D, C: HairPalette) => {
    paper(g, smooth([[-206, 60], [-160, 150], [0, 178], [160, 150], [206, 60], [150, 120], [0, 140], [-150, 120]]), { fill: C.b, border: 11, shadow: false, line: C.ln });
  };
  const fringe = (g: CanvasRenderingContext2D, C: HairPalette, kind: string, isOil = false) => {
    const p = new Path2D();
    p.ellipse(0, 6, 248, 232, 0, Math.PI * 1.03, Math.PI * 1.97, false);
    if (kind === 'scallop') {
      p.lineTo(224, -34);
      for (let i = 0; i < 7; i++) {
        const x0 = 224 - i * 64;
        const x1 = x0 - 64;
        p.quadraticCurveTo((x0 + x1) / 2, -4, x1, -34);
      }
    } else if (kind === 'swept') {
      p.lineTo(230, -56);
      p.quadraticCurveTo(120, -142, -30, -150);
      p.quadraticCurveTo(-150, -140, -230, -62);
    } else if (kind === 'straight') {
      p.lineTo(226, -26);
      p.quadraticCurveTo(120, -4, 0, -10);
      p.quadraticCurveTo(-120, -4, -226, -26);
    } else if (kind === 'curl') {
      p.lineTo(232, -42);
      for (let i = 0; i < 8; i++) {
        const x0 = 232 - i * 58;
        const x1 = x0 - 58;
        p.quadraticCurveTo((x0 + x1) / 2, -4, x1, -46);
      }
    } else {
      p.lineTo(230, -64);
      p.lineTo(184, -178);
      p.lineTo(132, -104);
      p.lineTo(88, -200);
      p.lineTo(36, -112);
      p.lineTo(-14, -216);
      p.lineTo(-64, -110);
      p.lineTo(-118, -198);
      p.lineTo(-162, -92);
      p.lineTo(-208, -152);
      p.lineTo(-244, -40);
    }
    p.closePath();
    paper(g, p, { fill: C.b, border: 14, line: C.ln });
    hairTex(g, p, C, -260, -240, 520, 250, isOil);
    if (kind !== 'spike') {
      [-1, 1].forEach((s) => {
        const q = smooth([[s * 238, -46], [s * 266, 26], [s * 252, 116], [s * 222, 140], [s * 206, 74], [s * 214, 4]]);
        paper(g, q, { fill: C.b, border: 11, line: C.ln });
        if (isOil) hairTex(g, q, C, s > 0 ? 195 : -270, -55, 80, 200, true);
      });
    }
  };
  const beanieHat = (g: CanvasRenderingContext2D) => {
    const p = new Path2D();
    p.moveTo(-252, -52);
    p.bezierCurveTo(-262, -192, -140, -302, 10, -306);
    p.bezierCurveTo(162, -302, 252, -212, 252, -58);
    p.quadraticCurveTo(0, -96, -252, -52);
    p.closePath();
    paper(g, p, { fill: '#d9484f', border: 15, line: 'rgba(140,45,45,.6)' });
    fur(g, -244, 244, -62, 26);
    const r = rng(9);
    g.save();
    for (let i = 0; i < 7; i++) {
      g.fillStyle = i % 2 === 0 ? '#fffdf6' : '#f3ece0';
      g.beginPath();
      g.arc(64 + (r() * 2 - 1) * 21, -298 + (r() * 2 - 1) * 21, 26, 0, TAU);
      g.fill();
    }
    g.restore();
  };

  const applyHairGradient = (
    g: CanvasRenderingContext2D,
    p: Path2D,
    x: number,
    y: number,
    w: number,
    h: number,
    kind: 'rainbow' | 'flame' | 'cotton_candy' | 'galaxy' | 'unicorn'
  ) => {
    g.save();
    g.clip(p);
    const rg = g.createLinearGradient(x, y, x + w * 0.4, y + h);
    if (kind === 'flame') {
      rg.addColorStop(0, '#fde047');
      rg.addColorStop(0.45, '#f97316');
      rg.addColorStop(1, '#b91c1c');
    } else if (kind === 'cotton_candy') {
      rg.addColorStop(0, '#ffcce2');
      rg.addColorStop(0.5, '#f5d0fe');
      rg.addColorStop(1, '#7dd3fc');
    } else if (kind === 'galaxy') {
      rg.addColorStop(0, '#0f172a');
      rg.addColorStop(0.5, '#312e81');
      rg.addColorStop(1, '#9333ea');
    } else if (kind === 'unicorn') {
      rg.addColorStop(0, '#f5d0fe');
      rg.addColorStop(0.35, '#a7f3d0');
      rg.addColorStop(0.7, '#93c5fd');
      rg.addColorStop(1, '#c084fc');
    } else {
      rg.addColorStop(0, '#ff9ebb');
      rg.addColorStop(0.25, '#ffe082');
      rg.addColorStop(0.5, '#96e6b3');
      rg.addColorStop(0.75, '#87d0f5');
      rg.addColorStop(1, '#cba8f7');
    }
    g.globalAlpha = 0.78;
    g.fillStyle = rg;
    g.fillRect(x, y, w, h);
    if (kind === 'galaxy') {
      g.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 16; i++) {
        g.beginPath();
        g.arc(x + ((i * 89) % w), y + ((i * 113) % h), 3 + (i % 3), 0, TAU);
        g.fill();
      }
    }
    g.restore();
  };

  SPR.hair = HAIRS.map((cfg) => {
    const C = HP[cfg.C];
    const isOil = Boolean(cfg.oilPaint);
    const gradKind = cfg.gradient || (cfg.rainbow ? 'rainbow' : undefined);
    const back = spr(880, 900, 440, 350, (g) => {
      if (cfg.back !== 'curl') crown(g, C, cfg.back === 'short' ? 250 : 252, cfg.back === 'short' ? 206 : 212, isOil);
      if (cfg.back === 'pigtail') {
        tailLock(g, -1, C, false, isOil);
        tailLock(g, 1, C, false, isOil);
      } else if (cfg.back === 'wave') {
        tailLock(g, -1, C, true, isOil);
        tailLock(g, 1, C, true, isOil);
      } else if (cfg.back === 'braid') {
        braidSide(g, -1, C, isOil);
        braidSide(g, 1, C, isOil);
        if (cfg.ex === 'ribbon') {
          [-1, 1].forEach((s) => {
            g.strokeStyle = '#ff7096';
            g.lineWidth = 8;
            g.beginPath();
            g.moveTo(s * 212, 20);
            g.quadraticCurveTo(s * 238, 180, s * 224, 380);
            g.stroke();
            bow(g, s * 224, 398, 22, '#ff7096', s * 12);
          });
        }
      } else if (cfg.back === 'bun') {
        bunSide(g, -1, C, isOil);
        bunSide(g, 1, C, isOil);
      } else if (cfg.back === 'top_bun') {
        const p = ell(0, -248, 86, 68);
        paper(g, p, { fill: C.b, border: 14, line: C.ln });
        g.strokeStyle = '#fff5f8';
        g.lineWidth = 6;
        g.beginPath();
        g.arc(0, -214, 72, Math.PI * 1.15, Math.PI * 1.85);
        g.stroke();
      } else if (cfg.back === 'low_bun') {
        napeMass(g, C);
        const p = ell(0, 148, 88, 64);
        paper(g, p, { fill: C.b, border: 13, line: C.ln });
      } else if (cfg.back === 'pony') ponyTail(g, C, isOil);
      else if (cfg.back === 'curl') curlMass(g, C);
      else if (cfg.back === 'bob') bobMass(g, C, isOil);
      else napeMass(g, C);

      if (gradKind) {
        applyHairGradient(g, ell(0, 80, 340, 420), -340, -280, 680, 780, gradKind);
      }

      if (cfg.ex === 'beads') {
        const beadCols = ['#f7c948', '#ff7096', '#4dc4b2', '#70d6ff'];
        [-1, 1].forEach((s) => {
          [110, 210, 310, 405].forEach((by, bi) => {
            const bx = s * (224 + (bi % 2 === 0 ? -12 : 12));
            paper(g, ell(bx, by, 14, 11), { fill: beadCols[(bi + (s > 0 ? 1 : 0)) % beadCols.length], border: 4, shadow: false, lw: 2 });
          });
        });
      } else if (cfg.ex === 'braid_flowers') {
        [-1, 1].forEach((s) => {
          [40, 150, 260].forEach((fy, fi) => {
            sprigs(g, s * 222 - 18, fy - 18, 36, 36, 40 + fi, 1, fi % 2 === 0 ? '#ff9ebb' : '#fff5d6', '#f7c948', 1.15);
          });
        });
      }
    });
    const front = spr(700, 640, 350, 430, (g) => {
      fringe(g, C, cfg.fr, isOil);
      if (gradKind) {
        applyHairGradient(g, ell(0, -100, 260, 180), -260, -280, 520, 300, gradKind);
      }
      if (cfg.ex === 'bows') {
        bow(g, -206, -84, 32, '#d9484f', -10);
        bow(g, 206, -84, 32, '#d9484f', 10);
      } else if (cfg.ex === 'dual_bows') {
        bow(g, -182, -162, 34, '#ff7096', -18);
        bow(g, 182, -162, 34, '#ff7096', 18);
      } else if (cfg.ex === 'unicorn_horn') {
        const horn = new Path2D();
        horn.moveTo(-22, -210);
        horn.lineTo(0, -335);
        horn.lineTo(22, -210);
        horn.closePath();
        paper(g, horn, { fill: '#f7c948', border: 8, shadow: false, lw: 2.5 });
        [-48, 0, 48].forEach((fx, fi) => {
          sprigs(g, fx - 24, -225, 48, 40, 88 + fi, 1, fi % 2 === 0 ? '#ff9ebb' : '#7dd3fc', '#fde047', 1.1);
        });
      } else if (cfg.ex === 'flame_tips') {
        [-140, 0, 140].forEach((fx) => {
          const fl = new Path2D();
          fl.moveTo(fx - 26, -170);
          fl.quadraticCurveTo(fx, -245, fx + 26, -170);
          fl.closePath();
          paper(g, fl, { fill: '#fde047', border: 5, shadow: false, lw: 2 });
        });
      } else if (cfg.ex === 'pearl_bun') {
        bow(g, 0, -214, 38, '#ff9ebb', 0);
        [-64, -32, 0, 32, 64].forEach((px) => {
          paper(g, ell(px, -190, 9, 9), { fill: '#fffdf6', border: 3, shadow: false, lw: 1.5 });
        });
      } else if (cfg.ex === 'braid_flowers') {
        sprigs(g, -190, -140, 380, 70, 52, 4, '#ff9ebb', '#ffe066', 1.1);
      } else if (cfg.ex === 'bangs_clip') {
        const p = new Path2D();
        rr(p, -184, -92, 60, 20, 9);
        paper(g, p, { fill: '#5be3f5', border: 5, shadow: false, lw: 2.5 });
        g.fillStyle = '#fffdf6';
        g.fill(star5(-154, -82, 8, 0));
      } else if (cfg.ex === 'beads') {
        [[-168, -118, '#f7c948'], [168, -118, '#4dc4b2']].forEach(([bx, by, bcol]) => {
          paper(g, ell(Number(bx), Number(by), 14, 14), { fill: String(bcol), border: 4, shadow: false, lw: 2 });
        });
      } else if (cfg.ex === 'fairy_glow') {
        [[-154, -124], [0, -186], [154, -124]].forEach(([fx, fy]) => {
          g.fillStyle = '#a8f5d8';
          g.fill(spark4(fx, fy, 16));
        });
      } else if (cfg.ex === 'shells') {
        g.fillStyle = '#ffb5c5';
        g.fill(star5(-164, -112, 22, 0.2));
        paper(g, ell(166, -116, 16, 14), { fill: '#fff5e4', border: 4, shadow: false, lw: 2 });
      } else if (cfg.ex === 'hibiscus') {
        sprigs(g, 134, -148, 60, 60, 77, 1, '#ff5277', '#ffe066', 1.65);
      } else if (cfg.ex === 'ice_gems') {
        [[-148, -130], [0, -188], [148, -130]].forEach(([gx, gy]) => {
          flake(g, gx, gy, 15, '#ffffff', 0.25, 3);
        });
      } else if (cfg.ex === 'bigbow') {
        bow(g, 0, -238, 48, '#ff7096', -4);
      } else if (cfg.ex === 'ribbon') {
        bow(g, -182, -110, 30, '#ff7096', -14);
        bow(g, 182, -110, 30, '#ff7096', 14);
      } else if (cfg.ex === 'junina_ribbons') {
        bow(g, -206, -84, 34, '#f7c948', -12);
        bow(g, 206, -84, 34, '#3b82f6', 12);
        [-206, 206].forEach((rx, idx) => {
          g.strokeStyle = idx === 0 ? '#d9484f' : '#3e7d5a';
          g.lineWidth = 7;
          g.beginPath();
          g.moveTo(rx, -64);
          g.quadraticCurveTo(rx * 1.05, 10, rx * 0.96, 86);
          g.stroke();
        });
      } else if (cfg.ex === 'starfish') {
        g.fillStyle = '#ff8a65';
        g.fill(star5(168, -116, 28, 0.25));
        g.fillStyle = '#fff5d6';
        g.fill(ell(168, -116, 7, 7));
        g.fillStyle = '#fffdf6';
        g.fill(ell(118, -158, 9, 9));
      } else if (cfg.ex === 'space_stars') {
        [[-168, -116, 18], [164, -124, 22], [116, -168, 12]].forEach(([sx, sy, sr]) => {
          g.fillStyle = '#ffe066';
          g.fill(star5(sx, sy, sr, 0.2));
        });
      } else if (cfg.ex === 'rainbow_clips') {
        [[-174, -104, '#ff7096'], [-142, -126, '#ffe066'], [166, -104, '#7fd8be']].forEach(([cx, cy, ccol]) => {
          const clip = new Path2D();
          rr(clip, Number(cx) - 18, Number(cy) - 8, 36, 16, 8);
          paper(g, clip, { fill: String(ccol), border: 4, shadow: false, lw: 2 });
        });
      } else if (cfg.ex === 'beanie') beanieHat(g);
      else if (cfg.ex === 'clip') {
        const p = new Path2D();
        rr(p, 142, -104, 66, 22, 10);
        paper(g, p, { fill: '#eda73f', border: 7, shadow: false, lw: 3 });
        flake(g, 175, -93, 10, 'rgba(255,255,255,.9)', 0.4);
      } else if (cfg.ex === 'flowers') {
        sprigs(g, -210, -110, 80, 60, 12, 2, isOil ? '#f2c14e' : '#f8d3dc', '#d9484f', isOil ? 1.2 : 1);
      }
    });
    const fly = spr(900, 980, 450, 470, (g) => {
      ds(g, back, 0, 0);
      ds(g, front, 0, 0);
    });
    return { name: cfg.n, back, front, fly };
  });
}

function bgBase(g: CanvasRenderingContext2D, a: string, b: string, c: string) {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, a);
  gr.addColorStop(0.55, b);
  gr.addColorStop(1, c);
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
}

function cloud(g: CanvasRenderingContext2D, x: number, y: number, s: number, c: string) {
  g.save();
  g.fillStyle = c;
  g.shadowColor = 'rgba(96,62,38,.12)';
  g.shadowBlur = 10;
  g.shadowOffsetY = 6;
  [[0, 0, 46], [-44, 10, 32], [44, 12, 34], [-18, -18, 30], [22, -16, 28]].forEach((o) => {
    g.beginPath();
    g.arc(x + o[0] * s, y + o[1] * s, o[2] * s, 0, TAU);
    g.fill();
  });
  g.restore();
}

function pine(g: CanvasRenderingContext2D, x: number, y: number, s: number, c: string) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = '#8a5f3c';
  g.fillRect(-8, 52, 16, 26);
  const tri = (w: number, h: number, yy: number) => {
    const p = new Path2D();
    p.moveTo(0, yy - h);
    p.lineTo(w, yy);
    p.lineTo(-w, yy);
    p.closePath();
    g.fillStyle = c;
    g.fill(p);
    g.strokeStyle = 'rgba(255,255,255,.75)';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-w * 0.7, yy - h * 0.28);
    g.quadraticCurveTo(0, yy - h * 0.12, w * 0.7, yy - h * 0.28);
    g.stroke();
  };
  tri(52, 58, 52);
  tri(42, 52, 16);
  tri(32, 46, -16);
  g.restore();
}

function aurora(g: CanvasRenderingContext2D, y0: number, amp: number, rgb: string, ph: number, al: number) {
  g.save();
  const gr = g.createLinearGradient(0, y0 - 90, 0, y0 + 330);
  gr.addColorStop(0, `rgba(${rgb},0)`);
  gr.addColorStop(0.22, `rgba(${rgb},.55)`);
  gr.addColorStop(0.6, `rgba(${rgb},.22)`);
  gr.addColorStop(1, `rgba(${rgb},0)`);
  const p = new Path2D();
  p.moveTo(-60, y0 + Math.sin(ph) * amp);
  for (let x = -60; x <= W + 60; x += 60) p.lineTo(x, y0 + Math.sin(x / 230 + ph) * amp);
  for (let x = W + 60; x >= -60; x -= 60) p.lineTo(x, y0 + 320 + Math.sin(x / 190 + ph * 1.3) * amp * 0.6);
  p.closePath();
  g.globalAlpha = al;
  g.fillStyle = gr;
  g.fill(p);
  g.restore();
}

function starfield(g: CanvasRenderingContext2D, seed: number, n: number, ymax: number) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * W;
    const y = r() * ymax;
    g.fillStyle = `rgba(255,252,240,${(0.2 + r() * 0.7).toFixed(2)})`;
    g.beginPath();
    g.arc(x, y, 1 + r() * 2.4, 0, TAU);
    g.fill();
  }
  g.fillStyle = 'rgba(255,252,240,.85)';
  for (let i = 0; i < 10; i++) g.fill(star5(r() * W, r() * ymax * 0.8, 5 + r() * 8, r() * 3));
}

function moon(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const mg = g.createRadialGradient(x, y, r * 0.2, x, y, r * 2.6);
  mg.addColorStop(0, 'rgba(255,250,230,.9)');
  mg.addColorStop(1, 'rgba(255,250,230,0)');
  g.fillStyle = mg;
  g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  g.fillStyle = '#fdf6e0';
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}

function hills(g: CanvasRenderingContext2D, list: [number, number, number, string][]) {
  list.forEach((h) => {
    g.fillStyle = h[3];
    g.beginPath();
    g.ellipse(540, h[0], h[1], h[2], 0, 0, TAU);
    g.fill();
  });
}

function mounts(g: CanvasRenderingContext2D, y: number, h: number, c: string, peaks: [number, number][]) {
  const p = new Path2D();
  p.moveTo(-40, y);
  peaks.forEach((pk) => {
    p.lineTo(pk[0], y - h * pk[1]);
    p.lineTo(pk[0] + 120, y - h * pk[1] * 0.55);
  });
  p.lineTo(W + 40, y);
  p.closePath();
  g.fillStyle = c;
  g.fill(p);
  g.strokeStyle = 'rgba(255,255,255,.7)';
  g.lineWidth = 9;
  g.lineCap = 'round';
  peaks.forEach((pk) => {
    if (pk[1] > 0.9) {
      g.beginPath();
      g.moveTo(pk[0] - 60, y - h * 0.68);
      g.lineTo(pk[0], y - h * pk[1]);
      g.lineTo(pk[0] + 62, y - h * 0.7);
      g.stroke();
    }
  });
}

function snowman(g: CanvasRenderingContext2D, x: number, y: number, s: number) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  [[0, 60, 54], [0, -4, 42], [0, -62, 32]].forEach((b) => {
    g.fillStyle = '#fffdf6';
    g.beginPath();
    g.arc(b[0], b[1], b[2], 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(150,170,190,.5)';
    g.lineWidth = 3;
    g.stroke();
  });
  g.fillStyle = '#3a2a20';
  g.beginPath();
  g.arc(-11, -68, 4, 0, TAU);
  g.fill();
  g.beginPath();
  g.arc(11, -68, 4, 0, TAU);
  g.fill();
  g.fillStyle = '#eda73f';
  g.beginPath();
  g.moveTo(0, -60);
  g.lineTo(26, -52);
  g.lineTo(0, -48);
  g.closePath();
  g.fill();
  g.fillStyle = '#d9484f';
  g.fillRect(-34, -34, 68, 14);
  g.fillRect(16, -28, 16, 44);
  g.fillStyle = '#3e7d5a';
  g.fillRect(-30, -104, 60, 16);
  g.fillRect(-20, -136, 40, 34);
  g.restore();
}

function cottage(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, body: string, roof: string) {
  const p = new Path2D();
  rr(p, x - w / 2, y - h, w, h, 8);
  g.fillStyle = body;
  g.fill(p);
  g.strokeStyle = 'rgba(40,25,40,.35)';
  g.lineWidth = 4;
  g.stroke(p);
  const rf = new Path2D();
  rf.moveTo(x - w / 2 - 18, y - h);
  rf.lineTo(x, y - h - 74);
  rf.lineTo(x + w / 2 + 18, y - h);
  rf.closePath();
  g.fillStyle = roof;
  g.fill(rf);
  g.stroke(rf);
  g.strokeStyle = '#fffdf6';
  g.lineWidth = 13;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - w / 2 - 12, y - h + 2);
  g.quadraticCurveTo(x, y - h + 24, x + w / 2 + 12, y - h + 2);
  g.stroke();
  g.save();
  g.shadowColor = 'rgba(237,167,63,.9)';
  g.shadowBlur = 26;
  g.fillStyle = '#ffd98a';
  const n = Math.max(2, Math.round(w / 70));
  for (let i = 0; i < n; i++) {
    const wx = x - w / 2 + 22 + (i * (w - 44)) / (n - 1 || 1) - 14;
    const wp = new Path2D();
    rr(wp, wx, y - h + 42, 30, 38, 7);
    g.fill(wp);
  }
  g.restore();
}

function gift(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c1: string, c2: string) {
  const p = new Path2D();
  rr(p, x, y, w, h, 7);
  g.fillStyle = c1;
  g.fill(p);
  g.fillStyle = c2;
  g.fillRect(x + w / 2 - 7, y, 14, h);
  g.fillRect(x, y + h / 2 - 7, w, 14);
  g.strokeStyle = 'rgba(60,40,40,.3)';
  g.lineWidth = 2.6;
  g.stroke(p);
  bow(g, x + w / 2, y, 12, c2, 0);
}

function garlandPts() {
  const a: [number, number][] = [];
  for (let i = 0; i < 14; i++) {
    const t = (i + 0.5) / 14;
    a.push([40 + (W - 80) * t, 126 + Math.sin(Math.PI * t) * 112]);
  }
  return a;
}

function buildBgs() {
  SPR.bgs = [];
  const b0 = mk(W, H);
  ((g) => {
    bgBase(g, '#cfe3f0', '#dbe9f2', '#e9f1f6');
    g.fillStyle = 'rgba(255,255,255,.28)';
    for (let x = 0; x < W; x += 96) g.fillRect(x, 0, 42, 1310);
    const r = rng(101);
    for (let i = 0; i < 24; i++) flake(g, r() * W, r() * 1200, 10 + r() * 13, 'rgba(127,182,217,.22)', r() * 3);
    g.fillStyle = '#e8cba8';
    g.fillRect(0, 1310, W, 610);
    g.strokeStyle = 'rgba(150,105,60,.3)';
    g.lineWidth = 4;
    for (let y = 1360; y < H; y += 86) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    const sc = new Path2D();
    sc.moveTo(0, 1288);
    sc.lineTo(0, 1310);
    scallop(sc, 0, W, 1310, 45, true);
    sc.lineTo(W, 1288);
    sc.closePath();
    g.fillStyle = '#f6ecd8';
    g.fill(sc);
    const win = new Path2D();
    rr(win, 128, 238, 384, 540, 26);
    paper(g, win, { fill: '#fffdf6', border: 12 });
    const inn = new Path2D();
    rr(inn, 158, 268, 324, 480, 18);
    g.save();
    g.clip(inn);
    const sg = g.createLinearGradient(0, 268, 0, 748);
    sg.addColorStop(0, '#9fc3e2');
    sg.addColorStop(1, '#e6f1f8');
    g.fillStyle = sg;
    g.fillRect(158, 268, 324, 480);
    g.fillStyle = '#eef5fa';
    g.beginPath();
    g.ellipse(240, 760, 180, 70, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.ellipse(430, 780, 200, 80, 0, 0, TAU);
    g.fill();
    pine(g, 230, 640, 0.8, '#7fa88f');
    pine(g, 400, 680, 0.6, '#8fb59c');
    g.restore();
    g.strokeStyle = '#fffdf6';
    g.lineWidth = 16;
    g.beginPath();
    g.moveTo(320, 268);
    g.lineTo(320, 748);
    g.moveTo(158, 508);
    g.lineTo(482, 508);
    g.stroke();
    g.strokeStyle = 'rgba(185,141,94,.55)';
    g.lineWidth = 4;
    g.stroke(inn);
    const sill = new Path2D();
    rr(sill, 108, 770, 424, 30, 12);
    g.fillStyle = '#f6ecd8';
    g.fill(sill);
    g.strokeStyle = 'rgba(185,141,94,.5)';
    g.lineWidth = 3;
    g.stroke(sill);
    g.strokeStyle = 'rgba(122,84,60,.5)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(60, 120);
    g.quadraticCurveTo(540, 210, 1020, 120);
    g.stroke();
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9;
      const x = 60 + 960 * t;
      const y = 120 + Math.sin(Math.PI * t) * 86;
      const p = new Path2D();
      p.moveTo(x - 26, y);
      p.lineTo(x + 26, y);
      p.lineTo(x, y + 52);
      p.closePath();
      g.fillStyle = XMAS[i % 6];
      g.fill(p);
    }
    gift(g, 830, 368, 64, 62, '#7fb6d9', '#fffdf6');
    gift(g, 908, 388, 52, 42, '#d9484f', '#eda73f');
    const rug = ell(540, 1600, 340, 96);
    g.fillStyle = '#f6ecd8';
    g.fill(rug);
    g.strokeStyle = '#d9484f';
    g.lineWidth = 5;
    g.setLineDash([14, 10]);
    g.stroke(ell(540, 1600, 300, 74));
    g.setLineDash([]);
    cloud(g, 880, 180, 1, 'rgba(255,255,255,.85)');
    cloud(g, 180, 140, 0.7, 'rgba(255,255,255,.7)');
  })(b0.getContext('2d')!);
  SPR.bgs.push(b0);

  const b1 = mk(W, H);
  ((g) => {
    bgBase(g, '#d8cbf0', '#f0dded', '#fdf3e2');
    moon(g, 880, 240, 74);
    starfield(g, 202, 30, 900);
    const tower = (x: number, w: number, h: number, roof: string) => {
      const y0 = 1180;
      const p = new Path2D();
      rr(p, x - w / 2, y0 - h, w, h + 140, 14);
      g.fillStyle = '#c9b6e4';
      g.fill(p);
      const cone = new Path2D();
      cone.moveTo(x - w / 2 - 16, y0 - h);
      cone.lineTo(x, y0 - h - 130);
      cone.lineTo(x + w / 2 + 16, y0 - h);
      cone.closePath();
      g.fillStyle = roof;
      g.fill(cone);
      g.fillStyle = '#eda73f';
      for (let i = 0; i < 3; i++) {
        const wp = new Path2D();
        rr(wp, x - 14, y0 - h + 70 + i * 110, 28, 44, 13);
        g.fill(wp);
      }
    };
    tower(200, 150, 520, '#a48bd0');
    tower(540, 210, 700, '#9678c4');
    tower(880, 150, 520, '#a48bd0');
    const wall = new Path2D();
    rr(wall, 270, 960, 540, 360, 10);
    g.fillStyle = '#d5c4ec';
    g.fill(wall);
    hills(g, [[1560, 900, 300, '#eef3fa'], [1760, 1000, 330, '#f7fafd'], [1980, 1100, 340, '#ffffff']]);
    pine(g, 140, 1420, 1.2, '#7fa88f');
    pine(g, 950, 1460, 1.4, '#8fb59c');
    cloud(g, 190, 300, 0.9, 'rgba(255,255,255,.8)');
  })(b1.getContext('2d')!);
  SPR.bgs.push(b1);

  const b2 = mk(W, H);
  ((g) => {
    bgBase(g, '#e9cfa9', '#e2c49a', '#d9b98f');
    const bd = new Path2D();
    rr(bd, 42, 42, W - 84, H - 84, 26);
    g.strokeStyle = 'rgba(122,84,60,.55)';
    g.lineWidth = 4;
    g.setLineDash([16, 12]);
    g.stroke(bd);
    g.setLineDash([]);
    [[170, 300, 86, 0.2], [920, 240, 66, 0.7], [120, 900, 52, 0.4], [960, 860, 78, 0.1], [200, 1560, 60, 0.6], [900, 1600, 88, 0.3]].forEach((f) => {
      flake(g, f[0], f[1], f[2], '#fffdf6', f[3], f[2] * 0.14);
    });
    const band = new Path2D();
    band.moveTo(0, H - 150);
    scallop(band, 0, W, H - 150, 45, true);
    band.lineTo(W, H);
    band.lineTo(0, H);
    band.closePath();
    g.fillStyle = '#f6ecd8';
    g.fill(band);
  })(b2.getContext('2d')!);
  SPR.bgs.push(b2);

  const b3 = mk(W, H);
  ((g) => {
    bgBase(g, '#161f3d', '#28405e', '#4e7183');
    starfield(g, 606, 120, 1150);
    aurora(g, 250, 54, '126,232,180', 0.4, 0.55);
    aurora(g, 360, 74, '110,200,235', 1.9, 0.45);
    moon(g, 180, 220, 56);
    mounts(g, 1180, 260, '#3a5878', [[180, 1], [560, 1.15], [940, 0.95]]);
    hills(g, [[1520, 940, 300, '#dfeaf3'], [1700, 900, 300, '#eef5fa'], [1900, 1000, 320, '#ffffff']]);
    for (let i = 0; i < 11; i++) pine(g, 30 + i * 104, 1245 + ((i * 37) % 40), 0.55, '#2f5a52');
    pine(g, 90, 1420, 1.5, '#33665c');
    pine(g, 980, 1440, 1.6, '#33665c');
  })(b3.getContext('2d')!);
  SPR.bgs.push(b3);

  const b4 = mk(W, H);
  ((g) => {
    bgBase(g, '#f7c9a4', '#f4d9e4', '#dbeaf6');
    const sg = g.createRadialGradient(830, 330, 20, 830, 330, 240);
    sg.addColorStop(0, 'rgba(255,238,190,.95)');
    sg.addColorStop(1, 'rgba(255,214,160,0)');
    g.fillStyle = sg;
    g.fillRect(590, 90, 480, 480);
    g.fillStyle = '#fff2cf';
    g.beginPath();
    g.arc(830, 330, 72, 0, TAU);
    g.fill();
    mounts(g, 1120, 300, '#b9cfe4', [[220, 1], [650, 1.05]]);
    const ice = g.createLinearGradient(0, 1240, 0, H);
    ice.addColorStop(0, '#c6dfef');
    ice.addColorStop(0.4, '#dcedf7');
    ice.addColorStop(1, '#f2f9fd');
    g.fillStyle = ice;
    g.fillRect(0, 1240, W, H - 1240);
    snowman(g, 935, 1400, 1.15);
    pine(g, 110, 1330, 1.35, '#7fa88f');
  })(b4.getContext('2d')!);
  SPR.bgs.push(b4);

  const b5 = mk(W, H);
  ((g) => {
    bgBase(g, '#1d1734', '#3a2a52', '#7a5566');
    starfield(g, 1010, 110, 1000);
    moon(g, 900, 220, 62);
    g.strokeStyle = 'rgba(60,40,50,.75)';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(0, 110);
    g.quadraticCurveTo(540, 300, W, 110);
    g.stroke();
    garlandPts().forEach((p, i) => {
      g.save();
      g.shadowColor = XMAS[i % 6];
      g.shadowBlur = 22;
      g.fillStyle = XMAS[i % 6];
      g.beginPath();
      g.ellipse(p[0], p[1] + 16, 13, 17, 0, 0, TAU);
      g.fill();
      g.restore();
    });
    hills(g, [[1560, 1000, 320, '#efe4f2'], [1760, 940, 300, '#f8f2fa'], [1930, 1000, 300, '#ffffff']]);
    cottage(g, 140, 1310, 190, 190, '#b98d8f', '#7a4a58');
    cottage(g, 350, 1290, 160, 160, '#a892b8', '#6b5480');
    cottage(g, 760, 1300, 175, 175, '#c39a86', '#7d5a4a');
    cottage(g, 960, 1320, 200, 200, '#9fa8c4', '#5f6a8c');
    gift(g, 830, 1620, 96, 88, '#d9484f', '#f6ecd8');
    gift(g, 940, 1660, 74, 66, '#3e7d5a', '#eda73f');
  })(b5.getContext('2d')!);
  SPR.bgs.push(b5);

  // b6: Praia de verão
  const b6 = mk(W, H);
  ((g) => {
    bgBase(g, '#6ec5e9', '#a8e3f5', '#dcf5fc');
    // Radiant summer sun
    const sunG = g.createRadialGradient(860, 260, 20, 860, 260, 240);
    sunG.addColorStop(0, 'rgba(255,242,140,.95)');
    sunG.addColorStop(0.5, 'rgba(255,220,100,.35)');
    sunG.addColorStop(1, 'rgba(255,220,100,0)');
    g.fillStyle = sunG;
    g.fillRect(620, 20, 480, 480);
    g.fillStyle = '#ffe566';
    g.beginPath();
    g.arc(860, 260, 78, 0, TAU);
    g.fill();

    cloud(g, 210, 210, 1.15, 'rgba(255,255,255,.92)');
    cloud(g, 600, 150, 0.78, 'rgba(255,255,255,.82)');

    // Ocean waves
    const sea = g.createLinearGradient(0, 980, 0, 1340);
    sea.addColorStop(0, '#36a9c9');
    sea.addColorStop(1, '#5cd1de');
    g.fillStyle = sea;
    g.fillRect(0, 980, W, 380);

    // Seafoam wave scallops
    g.strokeStyle = 'rgba(255,255,255,.85)';
    g.lineWidth = 8;
    g.lineCap = 'round';
    for (let row = 0; row < 3; row++) {
      g.beginPath();
      const wy = 1045 + row * 72;
      for (let x = 20; x < W - 20; x += 110) {
        g.moveTo(x, wy);
        g.quadraticCurveTo(x + 42, wy - 14, x + 84, wy);
      }
      g.stroke();
    }

    // Golden beach sand
    const sand = new Path2D();
    sand.moveTo(0, 1280);
    sand.quadraticCurveTo(540, 1220, W, 1310);
    sand.lineTo(W, H);
    sand.lineTo(0, H);
    sand.closePath();
    const sg = g.createLinearGradient(0, 1240, 0, H);
    sg.addColorStop(0, '#f9dfa7');
    sg.addColorStop(1, '#ecc17a');
    g.fillStyle = sg;
    g.fill(sand);

    // Foam shoreline
    const foam = new Path2D();
    foam.moveTo(0, 1282);
    foam.quadraticCurveTo(540, 1222, W, 1312);
    g.strokeStyle = 'rgba(255,255,255,.92)';
    g.lineWidth = 18;
    g.stroke(foam);

    // Beach umbrella on left background
    g.save();
    g.translate(160, 1290);
    g.rotate(-8 * RAD);
    g.strokeStyle = '#fffdf6';
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(0, -340);
    g.lineTo(0, 20);
    g.stroke();
    const umb = new Path2D();
    umb.moveTo(-165, -240);
    umb.quadraticCurveTo(0, -390, 165, -240);
    scallop(umb, 165, -165, -240, 32, false);
    umb.closePath();
    paper(g, umb, { fill: '#ff7b6b', border: 10, lw: 3 });
    g.save();
    g.clip(umb);
    g.fillStyle = '#fff8ec';
    g.beginPath();
    g.moveTo(0, -330);
    g.lineTo(-60, -230);
    g.lineTo(60, -230);
    g.closePath();
    g.fill();
    g.restore();
    g.restore();

    // Starfish on sand
    g.fillStyle = '#ff7b6b';
    g.fill(star5(890, 1630, 34, 0.3));
    g.fillStyle = '#f2a9a2';
    g.fill(star5(210, 1680, 24, 0.8));
  })(b6.getContext('2d')!);
  SPR.bgs.push(b6);

  // b7: Salão de festa
  const b7 = mk(W, H);
  ((g) => {
    bgBase(g, '#3d255e', '#76438e', '#c978a6');
    // Disco star glow
    const dg = g.createRadialGradient(540, 340, 20, 540, 340, 420);
    dg.addColorStop(0, 'rgba(255,244,185,.6)');
    dg.addColorStop(0.5, 'rgba(247,166,196,.18)');
    dg.addColorStop(1, 'rgba(118,67,142,0)');
    g.fillStyle = dg;
    g.fillRect(100, 0, 880, 760);

    // Disco ball
    g.strokeStyle = 'rgba(255,245,220,.7)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(540, 0);
    g.lineTo(540, 210);
    g.stroke();
    g.fillStyle = '#f3ece0';
    g.beginPath();
    g.arc(540, 260, 62, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(180,150,200,.6)';
    g.lineWidth = 2;
    for (let y = 212; y <= 308; y += 16) {
      g.beginPath();
      g.moveTo(484, y);
      g.lineTo(596, y);
      g.stroke();
    }

    // Floating party balloons in corners
    const balloon = (x: number, y: number, r: number, col: string) => {
      g.strokeStyle = 'rgba(255,255,255,.55)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, y + r * 1.15);
      g.quadraticCurveTo(x + 16, y + r * 1.9, x - 6, y + r * 2.5);
      g.stroke();
      paper(g, ell(x, y, r, r * 1.15), { fill: col, border: 8, shadow: false, lw: 3 });
      g.fillStyle = 'rgba(255,255,255,.45)';
      g.beginPath();
      g.ellipse(x - r * 0.35, y - r * 0.35, r * 0.18, r * 0.32, -0.4, 0, TAU);
      g.fill();
    };
    balloon(145, 360, 56, '#ff85a1');
    balloon(240, 440, 48, '#f7c948');
    balloon(935, 350, 58, '#7fb6d9');
    balloon(840, 450, 46, '#b794f4');

    // Draped golden bunting
    g.strokeStyle = '#f7c948';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(0, 140);
    g.quadraticCurveTo(540, 290, W, 140);
    g.stroke();
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11;
      const x = W * t;
      const y = 140 + Math.sin(Math.PI * t) * 76;
      const pen = new Path2D();
      pen.moveTo(x - 24, y);
      pen.lineTo(x + 24, y);
      pen.lineTo(x, y + 48);
      pen.closePath();
      g.fillStyle = XMAS[i % 6];
      g.fill(pen);
    }

    // Polished ballroom floor
    const fl = g.createLinearGradient(0, 1310, 0, H);
    fl.addColorStop(0, '#f3d8e8');
    fl.addColorStop(1, '#fff5e6');
    g.fillStyle = fl;
    g.fillRect(0, 1310, W, H - 1310);

    // Archway backdrop panels
    const arch = new Path2D();
    rr(arch, 240, 430, 600, 880, 300);
    g.strokeStyle = 'rgba(255,235,190,.45)';
    g.lineWidth = 10;
    g.stroke(arch);

    // Floor spotlight & sparkles
    const spot = g.createRadialGradient(540, 1580, 20, 540, 1580, 380);
    spot.addColorStop(0, 'rgba(255,248,210,.95)');
    spot.addColorStop(1, 'rgba(255,248,210,0)');
    g.fillStyle = spot;
    g.fillRect(140, 1320, 800, 520);
  })(b7.getContext('2d')!);
  SPR.bgs.push(b7);

  // b8: Tarde de chuva
  const b8 = mk(W, H);
  ((g) => {
    bgBase(g, '#52708f', '#89a7c2', '#c8dceb');
    cloud(g, 200, 200, 1.3, 'rgba(218,230,242,.92)');
    cloud(g, 560, 150, 1.45, 'rgba(206,220,235,.92)');
    cloud(g, 890, 220, 1.2, 'rgba(218,230,242,.9)');

    // Misty distant buildings & cozy trees
    hills(g, [[1290, 960, 250, '#72949e'], [1340, 880, 220, '#8db0ab']]);
    cottage(g, 175, 1300, 170, 160, '#a3b8c9', '#5f768f');
    cottage(g, 920, 1310, 185, 175, '#b8b0c9', '#6d6287');

    // Warm streetlamp on right
    g.strokeStyle = '#3b4a59';
    g.lineWidth = 16;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(875, 1320);
    g.lineTo(875, 760);
    g.quadraticCurveTo(875, 720, 835, 720);
    g.stroke();
    const lg = g.createRadialGradient(835, 750, 10, 835, 750, 160);
    lg.addColorStop(0, 'rgba(255,232,148,.92)');
    lg.addColorStop(1, 'rgba(255,232,148,0)');
    g.fillStyle = lg;
    g.fillRect(675, 590, 320, 320);
    g.fillStyle = '#ffe58f';
    g.beginPath();
    g.arc(835, 745, 24, 0, TAU);
    g.fill();

    // Wet slate street & sidewalk
    const stGr = g.createLinearGradient(0, 1290, 0, H);
    stGr.addColorStop(0, '#9db4c7');
    stGr.addColorStop(1, '#7a92a8');
    g.fillStyle = stGr;
    g.fillRect(0, 1290, W, H - 1290);

    // Sidewalk curb
    g.fillStyle = '#d3e1ec';
    g.fillRect(0, 1290, W, 38);

    // Glossy puddles reflecting sky
    [[230, 1640, 135, 30], [790, 1690, 150, 34], [540, 1590, 260, 38]].forEach(([px, py, rx, ry]) => {
      g.fillStyle = 'rgba(176,220,247,.72)';
      g.beginPath();
      g.ellipse(px, py, rx, ry, 0, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,.55)';
      g.lineWidth = 3;
      g.stroke();
    });
  })(b8.getContext('2d')!);
  SPR.bgs.push(b8);

  // b9: Jardim ensolarado
  const b9 = mk(W, H);
  ((g) => {
    bgBase(g, '#84ccf2', '#bde6fa', '#effbe8');
    // Soft sun
    const sg = g.createRadialGradient(210, 230, 18, 210, 230, 200);
    sg.addColorStop(0, 'rgba(255,244,160,.95)');
    sg.addColorStop(1, 'rgba(255,244,160,0)');
    g.fillStyle = sg;
    g.fillRect(10, 30, 400, 400);
    g.fillStyle = '#ffe97d';
    g.beginPath();
    g.arc(210, 230, 62, 0, TAU);
    g.fill();

    cloud(g, 830, 200, 1.05, 'rgba(255,255,255,.92)');
    cloud(g, 520, 140, 0.72, 'rgba(255,255,255,.85)');

    // Lush rolling meadow hills
    hills(g, [
      [1340, 960, 290, '#78be78'],
      [1520, 1020, 310, '#8fd182'],
      [1780, 1100, 360, '#a8df95'],
    ]);

    // Garden floral trellis arch behind doll
    const arch = new Path2D();
    arch.arc(540, 740, 340, Math.PI, 0, false);
    g.strokeStyle = '#fffdf6';
    g.lineWidth = 26;
    g.stroke(arch);
    g.strokeStyle = '#e6d5b8';
    g.lineWidth = 10;
    g.stroke(arch);
    sprigs(g, 200, 390, 680, 210, 77, 14, '#ff9db5', '#ffe066', 1.3);

    // Cream garden path
    const path = new Path2D();
    path.moveTo(430, 1340);
    path.quadraticCurveTo(320, 1640, 230, H);
    path.lineTo(850, H);
    path.quadraticCurveTo(760, 1640, 650, 1340);
    path.closePath();
    g.fillStyle = '#f3e5cb';
    g.fill(path);

    // Meadow blossoms on foreground
    sprigs(g, 40, 1460, 220, 380, 91, 8, '#ffd166', '#ff8a65', 1.25);
    sprigs(g, 810, 1460, 230, 380, 92, 8, '#ff9db5', '#ffe066', 1.25);
  })(b9.getContext('2d')!);
  SPR.bgs.push(b9);

  // b10: Galeria a Óleo (Van Gogh + Monet impasto landscape)
  const b10 = mk(W, H);
  ((g) => {
    bgBase(g, '#1f3b73', '#426aa8', '#a3bed8');
    // Swirling oil-painted twilight sky
    oilPaint(g, 0, 0, W, 1280, '#2b4f8c', '#18305e', '#f2c14e', '#8bb6df', 110, 2.4);

    // Van Gogh swirling crescent moon & glowing stars
    const drawSwirlStar = (sx: number, sy: number, r: number, col: string) => {
      for (let ring = 3; ring >= 1; ring--) {
        g.strokeStyle = col;
        g.globalAlpha = 0.25 + (4 - ring) * 0.2;
        g.lineWidth = 7;
        g.setLineDash([18, 10]);
        g.beginPath();
        g.arc(sx, sy, r * ring * 0.65, 0, TAU);
        g.stroke();
      }
      g.setLineDash([]);
      g.globalAlpha = 0.95;
      g.fillStyle = col;
      g.beginPath();
      g.arc(sx, sy, r * 0.45, 0, TAU);
      g.fill();
    };
    drawSwirlStar(855, 255, 44, '#ffe57f');
    drawSwirlStar(230, 210, 26, '#fff4b8');
    drawSwirlStar(530, 310, 22, '#ffe57f');
    drawSwirlStar(150, 440, 18, '#ffd670');
    g.globalAlpha = 1;

    // Impressionist painted meadow hills
    hills(g, [
      [1300, 980, 280, '#467355'],
      [1480, 1040, 300, '#5a8f64'],
      [1780, 1120, 360, '#78a875'],
    ]);
    g.save();
    g.beginPath();
    g.rect(0, 1240, W, H - 1240);
    g.clip();
    oilPaint(g, 0, 1240, W, H - 1240, '#5d8a63', '#365942', '#e3a83b', '#f2a6b6', 115, 2.2);
    g.restore();

    // Oil-painted cypress trees on sides
    const oilCypress = (cx: number, cy: number, sc: number) => {
      g.save();
      g.translate(cx, cy);
      g.scale(sc, sc);
      const p = smooth([[-48, 0], [-62, -160], [-36, -340], [0, -450], [38, -320], [64, -150], [46, 0]]);
      g.fillStyle = '#264236';
      g.fill(p);
      g.clip(p);
      oilPaint(g, -70, -460, 140, 470, '#2e5242', '#192e25', '#4b7a5c', '#82a868', 117, 1.4);
      g.restore();
    };
    oilCypress(125, 1340, 1.05);
    oilCypress(955, 1360, 0.95);

    // Painted sunflower & blossom foreground clusters
    sprigs(g, 40, 1450, 250, 380, 121, 9, '#f2c14e', '#783f18', 1.45);
    sprigs(g, 790, 1450, 250, 380, 122, 9, '#f4a2b8', '#f2c14e', 1.4);

    // Subtle gallery easel frame corners
    g.strokeStyle = 'rgba(242,193,78,.42)';
    g.lineWidth = 10;
    const frm = new Path2D();
    rr(frm, 28, 28, W - 56, H - 56, 20);
    g.stroke(frm);
  })(b10.getContext('2d')!);
  SPR.bgs.push(b10);

  // b11: Noite de Halloween (Lua cheia encantada, mansão e abóboras brilhantes)
  const b11 = mk(W, H);
  ((g) => {
    bgBase(g, '#180f30', '#381e5c', '#6a2f66');

    // Twinkling stars in spooky twilight sky
    const sr = rng(666);
    for (let i = 0; i < 42; i++) {
      g.fillStyle = i % 3 === 0 ? '#ffe57f' : '#fff6d6';
      g.globalAlpha = 0.45 + sr() * 0.5;
      g.fill(spark4(40 + sr() * (W - 80), 40 + sr() * 980, 6 + sr() * 10));
    }
    g.globalAlpha = 1;

    // Giant glowing Halloween harvest moon
    const moonGlow = g.createRadialGradient(780, 310, 60, 780, 310, 290);
    moonGlow.addColorStop(0, 'rgba(255, 232, 130, 0.72)');
    moonGlow.addColorStop(0.55, 'rgba(255, 174, 72, 0.25)');
    moonGlow.addColorStop(1, 'rgba(255, 160, 60, 0)');
    g.fillStyle = moonGlow;
    g.beginPath();
    g.arc(780, 310, 290, 0, TAU);
    g.fill();

    g.fillStyle = '#fff0a8';
    g.beginPath();
    g.arc(780, 310, 126, 0, TAU);
    g.fill();
    g.fillStyle = 'rgba(232, 182, 86, 0.32)';
    g.beginPath();
    g.arc(740, 285, 22, 0, TAU);
    g.arc(816, 336, 16, 0, TAU);
    g.arc(770, 355, 12, 0, TAU);
    g.fill();

    // Distant bats crossing the moon
    [
      [710, 275, 1.1],
      [835, 245, 0.85],
      [620, 220, 0.95],
      [280, 340, 1.0],
    ].forEach(([bx, by, bs]) => {
      g.save();
      g.translate(bx, by);
      g.scale(bs, bs);
      g.fillStyle = '#221338';
      g.beginPath();
      g.moveTo(0, -6);
      g.quadraticCurveTo(18, -22, 34, -4);
      g.quadraticCurveTo(20, 4, 8, 8);
      g.lineTo(0, 12);
      g.lineTo(-8, 8);
      g.quadraticCurveTo(-20, 4, -34, -4);
      g.quadraticCurveTo(-18, -22, 0, -6);
      g.closePath();
      g.fill();
      g.restore();
    });

    // Dark violet rolling hills
    hills(g, [
      [1240, 960, 260, '#2a1746'],
      [1420, 1020, 280, '#22123a'],
      [1720, 1140, 360, '#180c2b'],
    ]);

    // Spooky-cute paper haunted manor on left hill
    g.save();
    g.translate(185, 1250);
    const manor = new Path2D();
    manor.moveTo(-130, 0);
    manor.lineTo(-130, -250);
    manor.lineTo(-156, -250);
    manor.lineTo(-82, -370);
    manor.lineTo(-16, -250);
    manor.lineTo(-32, -250);
    manor.lineTo(-32, -190);
    manor.lineTo(42, -190);
    manor.lineTo(42, -310);
    manor.lineTo(22, -310);
    manor.lineTo(84, -420);
    manor.lineTo(146, -310);
    manor.lineTo(126, -310);
    manor.lineTo(126, 0);
    manor.closePath();
    g.fillStyle = '#1f1036';
    g.fill(manor);
    g.strokeStyle = 'rgba(255,210,140,.22)';
    g.lineWidth = 4;
    g.stroke(manor);
    // Warm glowing manor windows
    g.fillStyle = '#ffc94d';
    [[-95, -210, 28, 42], [68, -260, 28, 44], [68, -140, 32, 46], [-85, -110, 26, 38]].forEach(([wx, wy, ww, wh]) => {
      const wp = new Path2D();
      rr(wp, wx, wy, ww, wh, 12);
      g.fill(wp);
    });
    g.restore();

    // Twisted Halloween tree on right with glowing paper lanterns
    g.save();
    g.translate(920, 1340);
    g.fillStyle = '#1b0e2e';
    const tr = new Path2D();
    tr.moveTo(-36, 0);
    tr.quadraticCurveTo(-24, -180, -68, -320);
    tr.quadraticCurveTo(-130, -390, -165, -430);
    tr.quadraticCurveTo(-110, -390, -45, -340);
    tr.quadraticCurveTo(-12, -410, 12, -470);
    tr.quadraticCurveTo(10, -390, -10, -320);
    tr.quadraticCurveTo(38, -365, 92, -395);
    tr.quadraticCurveTo(44, -330, 18, -260);
    tr.quadraticCurveTo(26, -130, 44, 0);
    tr.closePath();
    g.fill(tr);
    [[-150, -390], [-10, -420], [74, -355]].forEach(([lx, ly]) => {
      g.strokeStyle = '#ffcf70';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(lx, ly - 24);
      g.lineTo(lx, ly);
      g.stroke();
      g.fillStyle = '#ff922e';
      g.beginPath();
      g.arc(lx, ly + 12, 15, 0, TAU);
      g.fill();
      g.fillStyle = '#ffe999';
      g.beginPath();
      g.arc(lx, ly + 12, 7, 0, TAU);
      g.fill();
    });
    g.restore();

    // Glowing jack-o'-lantern pumpkins on foreground grass
    const drawBgPumpkin = (px: number, py: number, sc: number) => {
      g.save();
      g.translate(px, py);
      g.scale(sc, sc);
      const glow = g.createRadialGradient(0, 0, 8, 0, 0, 90);
      glow.addColorStop(0, 'rgba(255, 168, 48, 0.55)');
      glow.addColorStop(1, 'rgba(255, 168, 48, 0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(0, 0, 90, 0, TAU);
      g.fill();
      const stem = new Path2D();
      rr(stem, -8, -56, 16, 20, 5);
      g.fillStyle = '#3e7d44';
      g.fill(stem);
      g.fillStyle = '#eb7520';
      g.beginPath();
      g.ellipse(0, 0, 54, 44, 0, 0, TAU);
      g.fill();
      g.strokeStyle = '#b84810';
      g.lineWidth = 3.5;
      g.stroke();
      g.fillStyle = '#ffe875';
      g.beginPath();
      g.moveTo(-22, -14);
      g.lineTo(-10, -2);
      g.lineTo(-30, -2);
      g.closePath();
      g.moveTo(22, -14);
      g.lineTo(30, -2);
      g.lineTo(10, -2);
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(0, 8, 22, 0.1 * Math.PI, 0.9 * Math.PI);
      g.fill();
      g.restore();
    };
    drawBgPumpkin(145, 1680, 1.15);
    drawBgPumpkin(248, 1730, 0.78);
    drawBgPumpkin(925, 1690, 1.1);
    drawBgPumpkin(835, 1745, 0.72);
  })(b11.getContext('2d')!);
  SPR.bgs.push(b11);

  const pennantRow = (g: CanvasRenderingContext2D, y: number, cols: string[]) => {
    g.strokeStyle = 'rgba(130,90,60,.5)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(0, y);
    g.quadraticCurveTo(W / 2, y + 70, W, y);
    g.stroke();
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14;
      const fx = t * W;
      const fy = y + Math.sin(Math.PI * t) * 35;
      g.fillStyle = cols[i % cols.length];
      g.beginPath();
      g.moveTo(fx - 26, fy);
      g.lineTo(fx + 26, fy);
      g.lineTo(fx, fy + 48);
      g.closePath();
      g.fill();
    }
  };

  // b12: Festa de Aniversário
  const b12 = mk(W, H);
  ((g) => {
    bgBase(g, '#ffe6f0', '#fff4dc', '#ffe3ec');
    g.fillStyle = 'rgba(255,255,255,.35)';
    for (let x = 0; x < W; x += 110) g.fillRect(x, 0, 48, 1340);
    g.fillStyle = '#f5d2b8';
    g.fillRect(0, 1340, W, 580);
    pennantRow(g, 190, ['#ff7096', '#ffd166', '#70d6ff', '#a0e7a0', '#c77dff']);
    pennantRow(g, 290, ['#c77dff', '#70d6ff', '#ff7096', '#ffd166']);
    // Pastel balloons on sides
    [[140, 640, '#ff7096'], [220, 560, '#ffd166'], [920, 620, '#70d6ff'], [840, 540, '#c77dff']].forEach(([bx, by, bc]) => {
      g.strokeStyle = 'rgba(130,90,60,.45)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(Number(bx), Number(by) + 70);
      g.lineTo(Number(bx), 1340);
      g.stroke();
      g.fillStyle = String(bc);
      g.beginPath();
      g.ellipse(Number(bx), Number(by), 58, 70, 0, 0, TAU);
      g.fill();
    });
    // Giant birthday cake table on right
    g.fillStyle = '#fff5e4';
    const tbl = new Path2D();
    rr(tbl, 770, 1260, 260, 110, 16);
    g.fill(tbl);
    g.fillStyle = '#ffb5c8';
    g.fillRect(810, 1170, 180, 90);
    g.fillStyle = '#ffe599';
    g.fillRect(835, 1100, 130, 70);
    [865, 900, 935].forEach((cx) => {
      g.fillStyle = '#70d6ff';
      g.fillRect(cx - 5, 1060, 10, 40);
      g.fillStyle = '#ff9f1c';
      g.beginPath();
      g.arc(cx, 1052, 9, 0, TAU);
      g.fill();
    });
  })(b12.getContext('2d')!);
  SPR.bgs.push(b12);

  // b13: Parque de Diversões
  const b13 = mk(W, H);
  ((g) => {
    bgBase(g, '#8fd3f4', '#cdeeff', '#fbe8c8');
    cloud(g, 200, 250, 1.3, '#fffdf8');
    cloud(g, 820, 210, 1.15, '#fffdf8');
    // Ferris wheel on horizon
    g.save();
    g.translate(290, 860);
    g.strokeStyle = '#ff7096';
    g.lineWidth = 10;
    g.beginPath();
    g.arc(0, 0, 260, 0, TAU);
    g.stroke();
    g.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * 260, Math.sin(a) * 260);
      g.stroke();
      g.fillStyle = XMAS[i % XMAS.length];
      g.beginPath();
      g.arc(Math.cos(a) * 260, Math.sin(a) * 260, 24, 0, TAU);
      g.fill();
    }
    g.restore();
    // Striped carousel pavilion on right
    g.fillStyle = '#fff5e4';
    g.fillRect(720, 960, 260, 320);
    const roof = new Path2D();
    roof.moveTo(690, 960);
    roof.lineTo(850, 810);
    roof.lineTo(1010, 960);
    roof.closePath();
    g.fillStyle = '#ff7096';
    g.fill(roof);
    hills(g, [[1420, 1040, 290, '#9be090'], [1780, 1140, 360, '#7bc96f']]);
  })(b13.getContext('2d')!);
  SPR.bgs.push(b13);

  // b14: Sorveteria
  const b14 = mk(W, H);
  ((g) => {
    bgBase(g, '#d8f8ee', '#fff0f5', '#ffe8d6');
    // Pastel tiled floor
    g.fillStyle = '#fce1ea';
    g.fillRect(0, 1340, W, 580);
    g.fillStyle = '#ffffff';
    for (let x = 0; x < W; x += 135) {
      g.fillRect(x, 1340, 67, 580);
    }
    // Awning at top
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i % 2 === 0 ? '#ff8fab' : '#fffdf6';
      g.beginPath();
      g.roundRect(i * 108, 120, 108, 150, [0, 0, 44, 44]);
      g.fill();
    }
    // Giant sundae display left
    g.fillStyle = '#e0ad6b';
    g.beginPath();
    g.moveTo(110, 1080);
    g.lineTo(185, 1330);
    g.lineTo(260, 1080);
    g.closePath();
    g.fill();
    [[160, 1040, '#ff9ebb'], [215, 1045, '#96e6b3'], [188, 995, '#fff5d6']].forEach(([sx, sy, col]) => {
      g.fillStyle = String(col);
      g.beginPath();
      g.arc(Number(sx), Number(sy), 52, 0, TAU);
      g.fill();
    });
  })(b14.getContext('2d')!);
  SPR.bgs.push(b14);

  // b15: Fazenda
  const b15 = mk(W, H);
  ((g) => {
    bgBase(g, '#7cc6f5', '#c8ebff', '#e8f7d4');
    g.fillStyle = '#ffe566';
    g.beginPath();
    g.arc(870, 250, 92, 0, TAU);
    g.fill();
    cloud(g, 240, 260, 1.35, '#fffdf8');
    hills(g, [[1220, 960, 260, '#a5de78'], [1480, 1060, 320, '#85c95c'], [1780, 1140, 360, '#6db548']]);
    // Red barn on left
    g.fillStyle = '#d9484f';
    g.fillRect(80, 950, 270, 260);
    const brf = new Path2D();
    brf.moveTo(60, 950);
    brf.lineTo(215, 810);
    brf.lineTo(370, 950);
    brf.closePath();
    g.fillStyle = '#a62632';
    g.fill(brf);
    g.strokeStyle = '#fffdf6';
    g.lineWidth = 10;
    g.strokeRect(165, 1060, 100, 150);
    // Wooden fence across horizon
    g.fillStyle = '#f5ebd6';
    g.fillRect(0, 1280, W, 18);
    for (let x = 20; x < W; x += 90) g.fillRect(x, 1220, 24, 130);
    sprigs(g, 760, 1460, 260, 260, 201, 8, '#ffe066', '#ff8fab', 1.3);
  })(b15.getContext('2d')!);
  SPR.bgs.push(b15);

  // b16: Montanha de Doces
  const b16 = mk(W, H);
  ((g) => {
    bgBase(g, '#ffd6e7', '#ffe8f5', '#fff5d6');
    cloud(g, 240, 240, 1.4, '#fff8fb');
    cloud(g, 830, 290, 1.25, '#fff8fb');
    // Pastel frosting peaks
    mounts(g, 1340, 520, '#ffb5d0', [[180, 0.88], [520, 0.72], [860, 0.94]]);
    mounts(g, 1420, 360, '#a8e6cf', [[110, 0.8], [460, 0.92], [810, 0.76]]);
    hills(g, [[1620, 1080, 340, '#ffe3f1'], [1820, 1140, 360, '#fff0c2']]);
    // Giant swirl lollipops
    [[140, 1120, '#ff7096'], [930, 1090, '#70d6ff']].forEach(([lx, ly, lcol]) => {
      g.fillStyle = '#fffdf6';
      g.fillRect(Number(lx) - 8, Number(ly), 16, 260);
      g.fillStyle = String(lcol);
      g.beginPath();
      g.arc(Number(lx), Number(ly), 72, 0, TAU);
      g.fill();
      g.strokeStyle = '#fffdf6';
      g.lineWidth = 8;
      g.beginPath();
      g.arc(Number(lx), Number(ly), 44, 0, TAU);
      g.stroke();
    });
  })(b16.getContext('2d')!);
  SPR.bgs.push(b16);

  // b17: Floresta Encantada
  const b17 = mk(W, H);
  ((g) => {
    bgBase(g, '#163d4d', '#246669', '#40917c');
    starfield(g, 311, 70, 900);
    aurora(g, 310, 80, '128,255,212', 0.8, 0.45);
    hills(g, [[1320, 980, 270, '#2c6b58'], [1680, 1140, 360, '#1e4d40']]);
    // Glowing giant paper mushrooms
    [[170, 1310, 1.15, '#ff8fab'], [910, 1340, 1.0, '#c77dff']].forEach(([mx, my, sc, col]) => {
      g.save();
      g.translate(Number(mx), Number(my));
      g.scale(Number(sc), Number(sc));
      g.fillStyle = '#fff5e4';
      g.fillRect(-26, -120, 52, 130);
      g.fillStyle = String(col);
      g.beginPath();
      g.arc(0, -120, 110, Math.PI, 0);
      g.closePath();
      g.fill();
      g.fillStyle = '#fffdf6';
      g.beginPath();
      g.arc(-44, -155, 16, 0, TAU);
      g.arc(32, -172, 14, 0, TAU);
      g.arc(54, -138, 11, 0, TAU);
      g.fill();
      g.restore();
    });
  })(b17.getContext('2d')!);
  SPR.bgs.push(b17);

  // b18: Castelo de Princesa
  const b18 = mk(W, H);
  ((g) => {
    bgBase(g, '#c9b1ff', '#f7c9e6', '#fff2d6');
    starfield(g, 412, 48, 700);
    hills(g, [[1340, 1020, 290, '#c2e39a'], [1720, 1140, 360, '#a6d479']]);
    // Fairytale pink & gold castle
    g.save();
    g.translate(540, 1280);
    g.fillStyle = '#fff5f8';
    g.fillRect(-280, -340, 560, 340);
    [[-260, -480, 100], [0, -560, 140], [260, -480, 100]].forEach(([tx, ty, tw]) => {
      g.fillStyle = '#ffe5f0';
      g.fillRect(tx - tw / 2, ty + 140, tw, -ty - 140);
      const sp = new Path2D();
      sp.moveTo(tx - tw / 2 - 14, ty + 140);
      sp.lineTo(tx, ty);
      sp.lineTo(tx + tw / 2 + 14, ty + 140);
      sp.closePath();
      g.fillStyle = '#f78fb3';
      g.fill(sp);
      g.fillStyle = '#f7c948';
      g.fillRect(tx - 4, ty - 42, 8, 42);
    });
    g.fillStyle = '#e5a858';
    const door = new Path2D();
    door.arc(0, -80, 74, Math.PI, 0);
    door.lineTo(74, 0);
    door.lineTo(-74, 0);
    door.closePath();
    g.fill(door);
    g.restore();
  })(b18.getContext('2d')!);
  SPR.bgs.push(b18);

  // b19: Circo
  const b19 = mk(W, H);
  ((g) => {
    bgBase(g, '#ffe08a', '#fff4cc', '#ffccd5');
    // Striped big top backdrop curtains
    for (let i = 0; i < 12; i++) {
      g.fillStyle = i % 2 === 0 ? '#e04252' : '#fff8ec';
      g.fillRect(i * 90, 0, 90, 1340);
    }
    pennantRow(g, 180, ['#f7c948', '#3b82f6', '#e04252', '#fffdf6']);
    // Circus ring stage
    g.fillStyle = '#f5d29c';
    g.fillRect(0, 1340, W, 580);
    g.fillStyle = '#e04252';
    g.fillRect(0, 1320, W, 42);
    g.fillStyle = '#f7c948';
    for (let sx = 45; sx < W; sx += 110) g.fill(star5(sx, 1341, 14, 0));
  })(b19.getContext('2d')!);
  SPR.bgs.push(b19);

  // b20: Jardim de Borboletas
  const b20 = mk(W, H);
  ((g) => {
    bgBase(g, '#b8f0e8', '#e6fcdf', '#fff8d6');
    hills(g, [[1280, 1020, 290, '#b5e898'], [1680, 1140, 360, '#8dd472']]);
    sprigs(g, 30, 1420, 280, 380, 501, 9, '#ff9ebb', '#ffe066', 1.45);
    sprigs(g, 760, 1420, 280, 380, 502, 9, '#c5a3ff', '#ffe066', 1.45);
    // Decorative paper butterflies
    [[170, 420, '#ff8fab'], [880, 380, '#c77dff'], [240, 740, '#ffd166'], [860, 700, '#70d6ff']].forEach(([bx, by, col]) => {
      g.save();
      g.translate(Number(bx), Number(by));
      g.fillStyle = String(col);
      [-1, 1].forEach((s) => {
        g.beginPath();
        g.ellipse(s * 24, -14, 24, 18, s * 0.3, 0, TAU);
        g.ellipse(s * 18, 16, 18, 14, s * -0.2, 0, TAU);
        g.fill();
      });
      g.restore();
    });
  })(b20.getContext('2d')!);
  SPR.bgs.push(b20);

  // b21: Pista de Patinação
  const b21 = mk(W, H);
  ((g) => {
    bgBase(g, '#291f4d', '#583287', '#ff70a6');
    // Disco mirrorball
    g.strokeStyle = '#fff';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(540, 0);
    g.lineTo(540, 210);
    g.stroke();
    g.fillStyle = '#e8f4fc';
    g.beginPath();
    g.arc(540, 260, 74, 0, TAU);
    g.fill();
    // Neon pastel roller rink floor
    g.fillStyle = '#483475';
    g.fillRect(0, 1320, W, 600);
    g.strokeStyle = 'rgba(112, 214, 255, 0.55)';
    g.lineWidth = 6;
    for (let y = 1360; y < H; y += 90) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    starfield(g, 601, 50, 1100);
  })(b21.getContext('2d')!);
  SPR.bgs.push(b21);

  // b22: Fundo do Mar Sereia
  const b22 = mk(W, H);
  ((g) => {
    bgBase(g, '#52d6e0', '#2494b8', '#145880');
    // Sunbeams underwater
    g.fillStyle = 'rgba(255,255,255,0.14)';
    [180, 520, 860].forEach((rx) => {
      g.beginPath();
      g.moveTo(rx, 0);
      g.lineTo(rx + 180, 0);
      g.lineTo(rx + 360, 1400);
      g.lineTo(rx - 100, 1400);
      g.closePath();
      g.fill();
    });
    // Sandy ocean floor & coral reefs
    hills(g, [[1560, 1080, 320, '#f5d9a6'], [1820, 1160, 340, '#e8c182']]);
    [[130, 1420, '#ff7b9c'], [230, 1450, '#c77dff'], [920, 1420, '#ff9f43'], [820, 1460, '#7ae2d6']].forEach(([cx, cy, col]) => {
      g.fillStyle = String(col);
      g.beginPath();
      g.roundRect(Number(cx) - 22, Number(cy) - 180, 44, 200, 22);
      g.roundRect(Number(cx) - 54, Number(cy) - 130, 34, 120, 17);
      g.roundRect(Number(cx) + 20, Number(cy) - 140, 34, 130, 17);
      g.fill();
    });
  })(b22.getContext('2d')!);
  SPR.bgs.push(b22);

  // b23: Estação Espacial
  const b23 = mk(W, H);
  ((g) => {
    bgBase(g, '#0f1035', '#211c5c', '#3d2878');
    starfield(g, 709, 120, 1400);
    // Ringed pastel planet
    g.save();
    g.translate(820, 340);
    g.fillStyle = '#ff9ebb';
    g.beginPath();
    g.arc(0, 0, 110, 0, TAU);
    g.fill();
    g.strokeStyle = '#ffe082';
    g.lineWidth = 18;
    g.beginPath();
    g.ellipse(0, 0, 185, 42, -0.25, 0, TAU);
    g.stroke();
    g.restore();
    // Futuristic metallic platform floor
    g.fillStyle = '#363b6e';
    g.fillRect(0, 1360, W, 560);
    g.fillStyle = '#5be3f5';
    g.fillRect(0, 1360, W, 14);
  })(b23.getContext('2d')!);
  SPR.bgs.push(b23);

  // b24: Arraial Junino
  const b24 = mk(W, H);
  ((g) => {
    bgBase(g, '#1f2559', '#3d367a', '#8c445c');
    starfield(g, 804, 65, 950);
    moon(g, 840, 250, 72);
    pennantRow(g, 190, ['#f7c948', '#d9484f', '#3b82f6', '#46b868']);
    pennantRow(g, 310, ['#ff70a6', '#ffe066', '#4dc4b2', '#ff922e']);
    hills(g, [[1380, 1020, 300, '#4f6d3d'], [1720, 1140, 360, '#3a542b']]);
    // Cozy bonfire on left
    g.fillStyle = '#ff922e';
    g.beginPath();
    g.moveTo(150, 1390);
    g.quadraticCurveTo(210, 1200, 260, 1390);
    g.fill();
    g.fillStyle = '#ffe066';
    g.beginPath();
    g.moveTo(175, 1390);
    g.quadraticCurveTo(210, 1265, 240, 1390);
    g.fill();
    g.fillStyle = '#7a4822';
    g.fillRect(140, 1385, 135, 26);
  })(b24.getContext('2d')!);
  SPR.bgs.push(b24);

  // b25: Cidade Super-Heroína
  const b25 = mk(W, H);
  ((g) => {
    bgBase(g, '#273c75', '#544a8c', '#f78fb3');
    starfield(g, 902, 55, 850);
    // City skyline silhouettes
    [
      [40, 740, 160],
      [210, 620, 150],
      [380, 820, 140],
      [560, 790, 150],
      [730, 600, 160],
      [900, 720, 150],
    ].forEach(([bx, by, bw]) => {
      g.fillStyle = '#1e2749';
      g.fillRect(bx, by, bw, 1360 - by);
      g.fillStyle = '#ffe066';
      for (let wy = by + 30; wy < 1260; wy += 52) {
        g.fillRect(bx + 24, wy, 22, 28);
        g.fillRect(bx + bw - 48, wy, 22, 28);
      }
    });
    g.fillStyle = '#2d3561';
    g.fillRect(0, 1350, W, 570);
  })(b25.getContext('2d')!);
  SPR.bgs.push(b25);

  // b26: Palco Show Popstar
  const b26 = mk(W, H);
  ((g) => {
    bgBase(g, '#1c1238', '#481d6e', '#9c2773');
    // Stage spotlight cones
    g.fillStyle = 'rgba(255, 224, 102, 0.16)';
    [160, 540, 920].forEach((lx) => {
      g.beginPath();
      g.moveTo(lx, 0);
      g.lineTo(lx + 240, 1500);
      g.lineTo(lx - 240, 1500);
      g.closePath();
      g.fill();
    });
    // Neon equalizer bars
    const eqCols = ['#ff5277', '#f7c948', '#5be3f5', '#cba8f7'];
    for (let i = 0; i < 12; i++) {
      g.fillStyle = eqCols[i % eqCols.length];
      g.globalAlpha = 0.55;
      g.fillRect(30 + i * 86, 1340 - ((i * 67) % 240) - 80, 62, 320);
    }
    g.globalAlpha = 1;
    g.fillStyle = '#241442';
    g.fillRect(0, 1340, W, 580);
  })(b26.getContext('2d')!);
  SPR.bgs.push(b26);

  // b27: Reino Arco-Íris
  const b27 = mk(W, H);
  ((g) => {
    bgBase(g, '#8be2ff', '#d4f5ff', '#fff8ec');
    // Giant 6-band pastel rainbow arch
    const rbCols = ['#ff7096', '#ffa94d', '#ffe066', '#8ce99a', '#74c0fc', '#b197fc'];
    rbCols.forEach((col, i) => {
      g.strokeStyle = col;
      g.lineWidth = 38;
      g.beginPath();
      g.arc(540, 1280, 620 - i * 38, Math.PI, 0);
      g.stroke();
    });
    cloud(g, 190, 1240, 1.8, '#ffffff');
    cloud(g, 890, 1240, 1.8, '#ffffff');
    hills(g, [[1460, 1060, 300, '#c8f5c8'], [1780, 1160, 360, '#fff3d6']]);
  })(b27.getContext('2d')!);
  SPR.bgs.push(b27);

  // b28: Quarto de Princesa
  const b28 = mk(W, H);
  ((g) => {
    bgBase(g, '#ffe6f2', '#fff0f7', '#fce3d2');
    g.fillStyle = 'rgba(255,255,255,.45)';
    for (let x = 0; x < W; x += 110) g.fillRect(x, 0, 46, 1340);
    // Canopy drapes top
    g.fillStyle = '#f7a6c4';
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(W, 0);
    g.lineTo(W, 210);
    g.quadraticCurveTo(540, 80, 0, 210);
    g.closePath();
    g.fill();
    // Ornate mirror frame on left
    const mir = new Path2D();
    rr(mir, 90, 420, 210, 420, 105);
    g.fillStyle = '#f7d560';
    g.fill(mir);
    g.fillStyle = '#dff2ff';
    const min = new Path2D();
    rr(min, 112, 442, 166, 376, 83);
    g.fill(min);
    // Rug + floor
    g.fillStyle = '#f5d2b8';
    g.fillRect(0, 1340, W, 580);
    g.fillStyle = '#ff9ebb';
    g.beginPath();
    g.ellipse(540, 1520, 410, 140, 0, 0, TAU);
    g.fill();
  })(b28.getContext('2d')!);
  SPR.bgs.push(b28);

  // b29: Praia de Conchas
  const b29 = mk(W, H);
  ((g) => {
    bgBase(g, '#7ae2f5', '#b8f2ff', '#ffecc7');
    g.fillStyle = '#fff59d';
    g.beginPath();
    g.arc(880, 240, 86, 0, TAU);
    g.fill();
    // Turquoise sea band
    g.fillStyle = '#38c7d4';
    g.fillRect(0, 1020, W, 290);
    g.fillStyle = 'rgba(255,255,255,.55)';
    for (let x = 0; x < W; x += 180) {
      g.beginPath();
      g.ellipse(x + 90, 1295, 110, 22, 0, 0, TAU);
      g.fill();
    }
    hills(g, [[1560, 1100, 320, '#fce0b0'], [1820, 1180, 340, '#f5ce90']]);
    // Cute seashells & starfish on sand
    [[160, 1460, '#ffb5c5'], [910, 1500, '#fff5e4'], [260, 1620, '#ffd56b']].forEach(([sx, sy, col]) => {
      g.fillStyle = String(col);
      g.beginPath();
      g.arc(Number(sx), Number(sy), 34, Math.PI, 0);
      g.closePath();
      g.fill();
    });
    g.fillStyle = '#ff7096';
    g.fill(star5(840, 1650, 38, 0.2));
  })(b29.getContext('2d')!);
  SPR.bgs.push(b29);

  // b30: Pista de Dança Neon
  const b30 = mk(W, H);
  ((g) => {
    bgBase(g, '#0e0b2b', '#261459', '#5a189a');
    // Laser beams
    const beams: [number, number, string][] = [[120, 420, 'rgba(91,227,245,0.2)'], [960, 620, 'rgba(255,112,166,0.22)'], [540, 540, 'rgba(255,231,0,0.14)']];
    beams.forEach(([bx, tx, col]) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(bx, 0);
      g.lineTo(tx + 240, 1340);
      g.lineTo(tx - 240, 1340);
      g.closePath();
      g.fill();
    });
    // Glowing neon grid floor
    g.fillStyle = '#180f38';
    g.fillRect(0, 1320, W, 600);
    g.strokeStyle = '#ff6ec7';
    g.lineWidth = 4;
    for (let y = 1340; y < H; y += 70) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(W, y);
      g.stroke();
    }
    for (let x = 0; x <= W; x += 135) {
      g.strokeStyle = '#4deeea';
      g.beginPath();
      g.moveTo(x, 1320);
      g.lineTo(x + (x - 540) * 0.45, H);
      g.stroke();
    }
  })(b30.getContext('2d')!);
  SPR.bgs.push(b30);

  // b31: Sorveteria Rosa
  const b31 = mk(W, H);
  ((g) => {
    bgBase(g, '#ffd4e5', '#ffe8f1', '#fff5dc');
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i % 2 === 0 ? '#ff699e' : '#fffdf8';
      g.beginPath();
      g.roundRect(i * 108, 120, 108, 145, [0, 0, 44, 44]);
      g.fill();
    }
    // Giant neon ice cream sign
    g.fillStyle = '#f5c27a';
    g.beginPath();
    g.moveTo(810, 740);
    g.lineTo(885, 980);
    g.lineTo(960, 740);
    g.closePath();
    g.fill();
    g.fillStyle = '#ff70a6';
    g.beginPath();
    g.arc(885, 700, 82, 0, TAU);
    g.fill();
    g.fillStyle = '#ffe082';
    g.beginPath();
    g.arc(885, 620, 20, 0, TAU);
    g.fill();
    g.fillStyle = '#ffd9e8';
    g.fillRect(0, 1340, W, 580);
  })(b31.getContext('2d')!);
  SPR.bgs.push(b31);

  // b32: Vila de Doces
  const b32 = mk(W, H);
  ((g) => {
    bgBase(g, '#ffdef0', '#e3f6ff', '#fff6dc');
    cloud(g, 220, 230, 1.4, '#fff8fb');
    cloud(g, 840, 280, 1.2, '#fff8fb');
    hills(g, [[1320, 1020, 290, '#b5ead7'], [1680, 1160, 360, '#ffdac1']]);
    // Gingerbread / candy cottages
    cottage(g, 195, 1340, 220, 230, '#ffb5c8', '#ff6b9b');
    cottage(g, 895, 1350, 210, 210, '#fff2b2', '#70d6ff');
    // Candy canes
    [[340, 1260], [740, 1270]].forEach(([cx, cy]) => {
      g.strokeStyle = '#ff5277';
      g.lineWidth = 18;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(Number(cx), Number(cy) + 120);
      g.lineTo(Number(cx), Number(cy));
      g.arc(Number(cx) + 26, Number(cy), 26, Math.PI, 0);
      g.stroke();
    });
  })(b32.getContext('2d')!);
  SPR.bgs.push(b32);

  // b33: Castelo de Gelo
  const b33 = mk(W, H);
  ((g) => {
    bgBase(g, '#66b2eb', '#b8e4ff', '#eef9ff');
    aurora(g, 250, 75, '140,220,255', 0.4, 0.5);
    mounts(g, 1340, 440, '#9bd0f5', [[160, 0.9], [520, 0.72], [890, 0.95]]);
    // Crystal ice castle spires
    g.save();
    g.translate(540, 1310);
    [[-210, -440, 90], [0, -560, 130], [210, -440, 90]].forEach(([tx, ty, tw]) => {
      g.fillStyle = 'rgba(215, 244, 255, 0.88)';
      g.fillRect(tx - tw / 2, ty + 140, tw, -ty - 140);
      const sp = new Path2D();
      sp.moveTo(tx - tw / 2 - 12, ty + 140);
      sp.lineTo(tx, ty);
      sp.lineTo(tx + tw / 2 + 12, ty + 140);
      sp.closePath();
      g.fillStyle = '#7ec8f7';
      g.fill(sp);
    });
    g.restore();
    hills(g, [[1560, 1080, 320, '#d8f1ff'], [1820, 1160, 360, '#f4fbff']]);
  })(b33.getContext('2d')!);
  SPR.bgs.push(b33);

  // b34: Casa na Árvore
  const b34 = mk(W, H);
  ((g) => {
    bgBase(g, '#8ce0ff', '#d4f7c8', '#f5f2c4');
    cloud(g, 210, 230, 1.3, '#fffdf8');
    // Massive tree trunk & leafy canopy
    g.fillStyle = '#8c5a32';
    g.fillRect(100, 420, 190, 980);
    g.fillRect(790, 420, 190, 980);
    g.fillStyle = '#4e9e56';
    [120, 360, 720, 960].forEach((lx) => {
      g.beginPath();
      g.arc(lx, 240, 230, 0, TAU);
      g.fill();
    });
    // Cozy wooden cabin & rope ladder on left
    cottage(g, 200, 980, 240, 200, '#c78c59', '#3e7d5a');
    hills(g, [[1460, 1060, 300, '#8dd472'], [1780, 1140, 360, '#6db548']]);
  })(b34.getContext('2d')!);
  SPR.bgs.push(b34);

  // b35: Confeitaria Cupcake
  const b35 = mk(W, H);
  ((g) => {
    bgBase(g, '#fff0f5', '#ffe5cc', '#ffd6e7');
    g.fillStyle = '#fffdf8';
    for (let x = 0; x < W; x += 96) g.fillRect(x, 0, 42, 1340);
    pennantRow(g, 175, ['#ff8fab', '#7fd8be', '#ffe066', '#ffb5c8']);
    // Pastel counter + cupcake display
    g.fillStyle = '#ff9ebb';
    g.fillRect(0, 1280, W, 110);
    g.fillStyle = '#ffe5dc';
    g.fillRect(0, 1390, W, 530);
    // Giant decorative cupcake on right
    g.fillStyle = '#f2b880';
    g.fillRect(790, 1160, 140, 120);
    g.fillStyle = '#ff70a6';
    g.beginPath();
    g.arc(860, 1155, 84, Math.PI, 0);
    g.fill();
    g.fillStyle = '#d9384a';
    g.beginPath();
    g.arc(860, 1068, 18, 0, TAU);
    g.fill();
  })(b35.getContext('2d')!);
  SPR.bgs.push(b35);

  // b36: Estufa de Girassóis
  const b36 = mk(W, H);
  ((g) => {
    bgBase(g, '#d6f5ff', '#eefbe0', '#fff5cc');
    // Glass greenhouse arches
    g.strokeStyle = 'rgba(255,255,255,0.85)';
    g.lineWidth = 14;
    for (let x = 180; x <= 900; x += 360) {
      g.beginPath();
      g.moveTo(x, 1360);
      g.lineTo(x, 340);
      g.arc(x, 340, 180, Math.PI, 0);
      g.lineTo(x + 180, 1360);
      g.stroke();
    }
    hills(g, [[1460, 1060, 300, '#96d66b'], [1780, 1140, 360, '#72b846']]);
    sprigs(g, 40, 1050, 260, 480, 710, 6, '#ffd43b', '#6b4226', 2.4);
    sprigs(g, 760, 1050, 260, 480, 711, 6, '#ffd43b', '#6b4226', 2.4);
  })(b36.getContext('2d')!);
  SPR.bgs.push(b36);

  // b37: Picadeiro Alegre
  const b37 = mk(W, H);
  ((g) => {
    bgBase(g, '#ffecb3', '#fff6dc', '#ffd8e0');
    for (let i = 0; i < 10; i++) {
      g.fillStyle = i % 2 === 0 ? '#d9384a' : '#fff5e4';
      g.fillRect(i * 108, 0, 108, 1340);
    }
    pennantRow(g, 190, ['#f7c948', '#4ecdc4', '#ff6b9b', '#fffdf6']);
    g.fillStyle = '#e8c28a';
    g.fillRect(0, 1340, W, 580);
    g.fillStyle = '#2b59c3';
    g.fillRect(0, 1310, W, 44);
    g.fillStyle = '#ffe066';
    for (let sx = 60; sx < W; sx += 120) g.fill(star5(sx, 1332, 14, 0));
  })(b37.getContext('2d')!);
  SPR.bgs.push(b37);

  // b38: Sala de Música Clássica
  const b38 = mk(W, H);
  ((g) => {
    bgBase(g, '#471525', '#6e2139', '#a64d5e');
    // Velvet stage curtains on edges
    g.fillStyle = '#8c1d38';
    g.fillRect(0, 0, 190, 1360);
    g.fillRect(W - 190, 0, 190, 1360);
    // Golden arched backdrop & music notes
    g.strokeStyle = '#f7d560';
    g.lineWidth = 10;
    g.beginPath();
    g.arc(540, 680, 320, Math.PI, 0);
    g.stroke();
    g.fillStyle = '#f7d560';
    [[260, 460], [820, 490], [320, 740], [770, 720]].forEach(([nx, ny]) => {
      g.beginPath();
      g.ellipse(nx, ny, 22, 16, -0.3, 0, TAU);
      g.fill();
      g.fillRect(nx + 16, ny - 68, 8, 68);
    });
    g.fillStyle = '#b57b48';
    g.fillRect(0, 1340, W, 580);
  })(b38.getContext('2d')!);
  SPR.bgs.push(b38);

  // b39: Selva Tropical
  const b39 = mk(W, H);
  ((g) => {
    bgBase(g, '#1a5c44', '#2c8a62', '#64b878');
    // Waterfall in distance
    g.fillStyle = 'rgba(180,245,255,0.65)';
    g.fillRect(420, 420, 240, 940);
    // Lush foliage clusters
    [100, 340, 760, 980].forEach((lx) => {
      g.fillStyle = '#1f6e49';
      g.beginPath();
      g.arc(lx, 200, 210, 0, TAU);
      g.fill();
    });
    hills(g, [[1460, 1080, 300, '#3e9658'], [1780, 1160, 360, '#276b3d']]);
    sprigs(g, 40, 1280, 280, 380, 810, 7, '#ff7096', '#ffe066', 1.6);
    sprigs(g, 760, 1280, 280, 380, 811, 7, '#ff9f43', '#ffe066', 1.6);
  })(b39.getContext('2d')!);
  SPR.bgs.push(b39);

  // b40: Altar de Jardim
  const b40 = mk(W, H);
  ((g) => {
    bgBase(g, '#dff6ff', '#fff0f5', '#e8f7da');
    hills(g, [[1320, 1040, 300, '#a8e090'], [1720, 1140, 360, '#84cc6b']]);
    // White floral wedding arch
    g.strokeStyle = '#fffdf8';
    g.lineWidth = 34;
    g.beginPath();
    g.moveTo(220, 1340);
    g.lineTo(220, 540);
    g.arc(540, 540, 320, Math.PI, 0);
    g.lineTo(860, 1340);
    g.stroke();
    sprigs(g, 220, 240, 640, 260, 901, 14, '#ffb5c8', '#fff5d6', 1.5);
    // White petal aisle
    g.fillStyle = 'rgba(255,253,248,0.8)';
    g.fillRect(380, 1340, 320, 580);
  })(b40.getContext('2d')!);
  SPR.bgs.push(b40);

  // b41: Observatório Lunar
  const b41 = mk(W, H);
  ((g) => {
    bgBase(g, '#090b24', '#161b4f', '#2b2d75');
    starfield(g, 991, 130, 1300);
    moon(g, 240, 260, 88);
    // Balcony railing & starry horizon
    g.fillStyle = '#1f2354';
    g.fillRect(0, 1340, W, 580);
    g.strokeStyle = '#f7d560';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(0, 1340);
    g.lineTo(W, 1340);
    g.stroke();
    for (let x = 60; x < W; x += 120) {
      g.fillStyle = '#f7d560';
      g.fill(star5(x, 1300, 14, 0));
    }
  })(b41.getContext('2d')!);
  SPR.bgs.push(b41);
}

function buildParticles() {
  SPR.part = { flakes: [], hearts: [], stars: [], spark: spr(1, 1, 0, 0, () => {}) };
  for (let i = 0; i < 3; i++) {
    SPR.part.flakes.push(
      spr(64, 64, 32, 32, (g) => {
        flake(g, 0, 0, 26, '#ffffff', i * 0.4, 4.4);
        flake(g, 0, 0, 26, 'rgba(127,182,217,.5)', i * 0.4, 1.8);
      })
    );
  }
  SPR.part.hearts.push(
    spr(56, 56, 28, 28, (g) => {
      const p = heart(0, 0, 20);
      g.fillStyle = '#e8666c';
      g.fill(p);
      g.strokeStyle = 'rgba(140,50,50,.5)';
      g.lineWidth = 2.6;
      g.stroke(p);
    })
  );
  SPR.part.hearts.push(
    spr(56, 56, 28, 28, (g) => {
      const p = heart(0, 0, 20);
      g.fillStyle = '#f2a9a2';
      g.fill(p);
      g.strokeStyle = 'rgba(180,90,85,.45)';
      g.lineWidth = 2.6;
      g.stroke(p);
    })
  );
  SPR.part.stars.push(
    spr(56, 56, 28, 28, (g) => {
      const p = star5(0, 0, 22, 0.1);
      g.fillStyle = '#eda73f';
      g.fill(p);
    })
  );
  SPR.part.stars.push(
    spr(56, 56, 28, 28, (g) => {
      const p = star5(0, 0, 22, 0.4);
      g.fillStyle = '#7fb6d9';
      g.fill(p);
    })
  );
  SPR.part.spark = spr(64, 64, 32, 32, (g) => {
    g.fillStyle = '#fffdf6';
    g.fill(spark4(0, 0, 28));
    g.fillStyle = 'rgba(237,167,63,.9)';
    g.fill(spark4(0, 0, 14));
  });
  SPR.vignette = mk(W, H);
  const vg = SPR.vignette.getContext('2d')!;
  const v = vg.createRadialGradient(540, 940, 420, 540, 940, 1350);
  v.addColorStop(0, 'rgba(70,45,28,0)');
  v.addColorStop(1, 'rgba(70,45,28,0.17)');
  vg.fillStyle = v;
  vg.fillRect(0, 0, W, H);

  SPR.wideVignette = mk(YT_W, YT_H);
  const wvg = SPR.wideVignette.getContext('2d')!;
  const wv = wvg.createRadialGradient(YT_W / 2, YT_H / 2, 480, YT_W / 2, YT_H / 2, 1280);
  wv.addColorStop(0, 'rgba(70,45,28,0)');
  wv.addColorStop(1, 'rgba(70,45,28,0.2)');
  wvg.fillStyle = wv;
  wvg.fillRect(0, 0, YT_W, YT_H);
}

function getWideBg(idx: number): HTMLCanvasElement {
  const safeIdx = clamp(idx, 0, Math.max(0, SPR.bgs.length - 1));
  if (SPR.wideBgs[safeIdx]) return SPR.wideBgs[safeIdx];
  const src = SPR.bgs[safeIdx];
  const c = mk(YT_W, YT_H);
  if (!src) return c;
  const g = c.getContext('2d')!;

  const drawSlices = (sx: number, sw: number, dx: number, dw: number, flip: boolean) => {
    g.save();
    if (flip) {
      g.translate(dx + dw, 0);
      g.scale(-1, 1);
      g.drawImage(src, sx, 0, sw, 520, 0, 0, dw, 170);
      g.drawImage(src, sx, 518, sw, 1044, 0, 169, dw, 722);
      g.drawImage(src, sx, 1560, sw, 360, 0, 890, dw, 190);
    } else {
      g.drawImage(src, sx, 0, sw, 520, dx, 0, dw, 170);
      g.drawImage(src, sx, 518, sw, 1044, dx, 169, dw, 722);
      g.drawImage(src, sx, 1560, sw, 360, dx, 890, dw, 190);
    }
    g.restore();
  };

  // Seamless mirrored wings + crisp center
  drawSlices(0, 420, 0, 420, true);
  drawSlices(0, W, 420, W, false);
  drawSlices(W - 420, 420, 420 + W, 420, true);

  SPR.wideBgs[safeIdx] = c;
  return c;
}

function drawCoverImageToCanvas(img: CanvasImageSource, srcW: number, srcH: number, targetW: number, targetH: number): HTMLCanvasElement {
  const c = mk(targetW, targetH);
  const g = c.getContext('2d')!;
  const scale = Math.max(targetW / Math.max(1, srcW), targetH / Math.max(1, srcH));
  const dw = srcW * scale;
  const dh = srcH * scale;
  const dx = (targetW - dw) / 2;
  const dy = (targetH - dh) / 2;
  g.drawImage(img, dx, dy, dw, dh);
  return c;
}

const THEMED_LOOK_SPECS: {
  id: string;
  name: string;
  emoji: string;
  theme: string;
  accent: string;
  charName: string;
  hairName: string;
  topName: string;
  botName: string;
  shoeName: string;
  accName: string;
  pose: DollPose;
}[] = [
  { id: 'look_princess', name: 'Princesa Real', emoji: '👑', theme: 'Realeza', accent: '#f7c948', charName: 'Sofia', hairName: 'Cachos dourados princesa', topName: 'Vestido Princesa Lilás', botName: 'Saia Princesa Dourada', shoeName: 'Sapatilha de Cristal', accName: 'Coroa de Princesa Pérola', pose: 'curtsy' },
  { id: 'look_mermaid', name: 'Sereia Encantada', emoji: '🧜‍♀️', theme: 'Fundo do Mar', accent: '#2dd4bf', charName: 'Coral', hairName: 'Ondas sereia do mar', topName: 'Vestido Sereia Turquesa', botName: 'Saia Cauda de Sereia', shoeName: 'Sapatilha Sereia Pérola', accName: 'Coroa Sereia Pérola', pose: 'stargazing' },
  { id: 'look_astronaut', name: 'Astronauta Espacial', emoji: '👩‍🚀', theme: 'Espaço', accent: '#38bdf8', charName: 'Zoe', hairName: 'Astronauta espacial prata', topName: 'Traje Astronauta Missão', botName: 'Calça Espacial Missão', shoeName: 'Bota Espacial Lunar', accName: 'Capacete Espacial Visor', pose: 'superhero_fly' },
  { id: 'look_hero', name: 'Super-Heroína', emoji: '🦸‍♀️', theme: 'Aventura', accent: '#d9384a', charName: 'Valquíria', hairName: 'Guerreira rabo alto', topName: 'Traje Super-Heroína', botName: 'Saia Super-Heroína Estrela', shoeName: 'Bota Super-Heroína Vermelha', accName: 'Capa Super-Heroína', pose: 'superhero_fly' },
  { id: 'look_popstar', name: 'Estrela Pop', emoji: '🎤', theme: 'Palco Show', accent: '#d946ef', charName: 'Estrela', hairName: 'Rabo estrela pop neon', topName: 'Vestido Estrela Pop Brilho', botName: 'Shorts Estrela Pop Paetê', shoeName: 'Bota Estrela Pop Glitter', accName: 'Microfone Dourado', pose: 'opera' },
  { id: 'look_ice_queen', name: 'Rainha do Gelo', emoji: '❄️', theme: 'Reino Gelado', accent: '#7dd3fc', charName: 'Glácia', hairName: 'Rainha do gelo trançado', topName: 'Vestido Cristal de Gelo', botName: 'Saia Cristal de Gelo', shoeName: 'Sapatinho Cristal do Gelo', accName: 'Cetro Rainha do Gelo', pose: 'ballet' },
  { id: 'look_vampire', name: 'Vampira Fofa', emoji: '🦇', theme: 'Halloween', accent: '#991b1b', charName: 'Morceguinha', hairName: 'Franja vampira rubi', topName: 'Vestido Vampira Fofa', botName: 'Saia Vampira Gótica', shoeName: 'Salto Vampira Rubi', accName: 'Capa Vampira Veludo', pose: 'dab' },
  { id: 'look_forest_fairy', name: 'Fada da Floresta', emoji: '🧚‍♀️', theme: 'Fantasia', accent: '#4ade80', charName: 'Verde', hairName: 'Fada da floresta verde', topName: 'Vestido Fada da Floresta', botName: 'Saia Folhas da Floresta', shoeName: 'Sapatilha Fadinha Floral', accName: 'Asas de Fadinha', pose: 'twirling' },
  { id: 'look_cupcake', name: 'Cupcake Doce', emoji: '🧁', theme: 'Confeitaria', accent: '#ff7096', charName: 'Bela', hairName: 'Cupcake espiral rosa', topName: 'Vestido Cupcake Morango', botName: 'Saia Cupcake Confeiteira', shoeName: 'Sapatilha Cupcake Rosa', accName: 'Cupcake Gigante Confeiteira', pose: 'cocoa' },
  { id: 'look_natal', name: 'Magia de Natal', emoji: '🎄', theme: 'Festas', accent: '#dc2626', charName: 'Luna', hairName: 'Maria-chiquinha natalina', topName: 'Vestido Natal Papai Noel', botName: 'Saia Natalina Veludo', shoeName: 'Bota Natal Pelúcia', accName: 'Gorro de Papai Noel', pose: 'waving' },
  { id: 'look_caipira', name: 'Arraial Caipira', emoji: '🌽', theme: 'Festa Junina', accent: '#f59e0b', charName: 'Flor', hairName: 'Tranças caipiras juninas', topName: 'Vestido Caipira Retalhos', botName: 'Saia Caipira Colorida', shoeName: 'Bota Caipira Caramelo', accName: 'Chapéu de Palha Junino', pose: 'cheer' },
  { id: 'look_witch', name: 'Bruxinha Estelar', emoji: '🧙‍♀️', theme: 'Halloween', accent: '#7c3aed', charName: 'Salem', hairName: 'Ondas Bruxinha Lilás', topName: 'Vestido Bruxinha Estelar', botName: 'Saia Tule Bruxinha', shoeName: 'Botinha Bruxinha Roxa', accName: 'Vassoura Mágica Bruxinha', pose: 'stargazing' },
  { id: 'look_ballerina', name: 'Bailarina Cisne', emoji: '🩰', theme: 'Dança', accent: '#f472b6', charName: 'Lili', hairName: 'Coque alto bailarina', topName: 'Vestido Bailarina Cisne', botName: 'Saia Bailarina Rosé', shoeName: 'Sapatilha de Ponta Branca', accName: 'Coroa de flores', pose: 'ballet' },
  { id: 'look_oil', name: 'Pintora a Óleo', emoji: '🎨', theme: 'Arte', accent: '#3867b4', charName: 'Clara', hairName: 'Tranças Óleo Ouro', topName: 'Vestido Noite Estrelada', botName: 'Saia Pintura a Óleo', shoeName: 'Botinha Pintora a Óleo', accName: 'Paleta & Pincéis a Óleo', pose: 'flamingo' },
  { id: 'look_unicorn', name: 'Unicórnio Pastel', emoji: '🦄', theme: 'Kawaii', accent: '#c084fc', charName: 'Pêssego', hairName: 'Unicórnio mágico', topName: 'Blusa Unicórnio Pastel', botName: 'Saia Arco-Íris Brilhante', shoeName: 'Pantufa de Unicórnio', accName: 'Pet Unicórnio Mini', pose: 'twirling' },
  { id: 'look_peacock', name: 'Pavão Imperial', emoji: '🦚', theme: 'Gala', accent: '#0f766e', charName: 'Cecília', hairName: 'Coque baixo violinista', topName: 'Vestido Pavão Imperial', botName: 'Saia Penas de Pavão', shoeName: 'Salto Galeria Dourada', accName: 'Leque de Papel', pose: 'statue' },
  { id: 'look_flame', name: 'Chama de Fogo', emoji: '🔥', theme: 'Energia', accent: '#ff6b35', charName: 'Solaris', hairName: 'Cabelo fogo flamejante', topName: 'Blusa Fogo Flamejante', botName: 'Saia Chama de Fogo', shoeName: 'Tênis Fogo Relâmpago', accName: 'Pet Passarinho Fogo', pose: 'breakdance' },
  { id: 'look_cotton_candy', name: 'Algodão-Doce', emoji: '🍭', theme: 'Doce', accent: '#f9a8d4', charName: 'Nuvem', hairName: 'Algodão-doce fofinho', topName: 'Vestido Algodão-Doce', botName: 'Saia Algodão-Doce', shoeName: 'Tênis Algodão-Doce', accName: 'Pirulito Arco-Íris', pose: 'tickle_laugh' },
  { id: 'look_galaxy', name: 'Galáxia Cósmica', emoji: '🌌', theme: 'Cosmos', accent: '#6366f1', charName: 'Vênus', hairName: 'Galáxia estrelada', topName: 'Vestido Galáxia Cósmica', botName: 'Legging de Galáxia', shoeName: 'Bota Espacial Astronauta', accName: 'Pet Gatinho Espacial', pose: 'stargazing' },
  { id: 'look_avatar', name: 'Avatar Celeste', emoji: '🌀', theme: 'Fantasia', accent: '#0ea5e9', charName: 'Neyra', hairName: 'Tranças com miçangas', topName: 'Blusa Avatar Celeste', botName: 'Saia Pétalas de Fada', shoeName: 'Sapatilha de Cristal', accName: 'Arco & Aljava da Selva', pose: 'karate' },
  { id: 'look_capy', name: 'Capivara Relax', emoji: '🍊', theme: 'Fofo', accent: '#f97316', charName: 'Capi', hairName: 'Capivara ondas mel', topName: 'Camiseta Capivara Relax', botName: 'Shorts + suspensórios', shoeName: 'Galocha Amarela Sol', accName: 'Pet Capivara com Laranja', pose: 'sleepwalk' },
  { id: 'look_panda', name: 'Pandinha Kawaii', emoji: '🐼', theme: 'Kawaii', accent: '#10b981', charName: 'Pingo', hairName: 'Pandinha coques duplos', topName: 'Camiseta Cupcake Confete', botName: 'Saia Tule Nuvem Rosa', shoeName: 'Pantufa de Pandinha', accName: 'Pet Pandinha Arco-Íris', pose: 'chicken' },
  { id: 'look_octopus_fan', name: 'Fã do Polvinho Roxo', emoji: '🐙', theme: 'Canal Oficial', accent: '#9b5de5', charName: 'Mimi', hairName: 'Coque duplo pastel', topName: 'Vestido Arco-Íris Estelar', botName: 'Saia Arco-Íris Brilhante', shoeName: 'Tênis com Rodinha', accName: 'Pet Polvinho Roxo do Canal', pose: 'hula' },
  { id: 'look_robot', name: 'Robô Cibernética', emoji: '🤖', theme: 'Futuro', accent: '#38bdf8', charName: 'Bip', hairName: 'Chanel azul-noite', topName: 'Jaqueta Robô Cibernética', botName: 'Calça Robô Metálica', shoeName: 'Bota Espacial Lunar', accName: 'Fones Neon Popstar', pose: 'robot' },
];

// Timeline definition
interface TimelineMode {
  len: number;
  bounds: number[];
  pv: boolean;
  hair: { a?: number; b?: number; f0: number; f1: number };
  top: { a?: number; b?: number; f0: number; f1: number };
  bot: { a?: number; b?: number; f0: number; f1: number };
  shoe: { a?: number; b?: number } | null;
  shL: { f0: number; f1: number };
  shR: { f0: number; f1: number };
  acc: { a?: number; b?: number; f0: number; f1: number };
  pop: [number, number];
  wave: [number, number] | null;
  kicks: [number, number] | null;
  toes: [number, number] | null;
  adm: [number, number] | null;
  hop: number;
  spin: [number, number];
  wink: number;
  outro: number | null;
}

const FULL: TimelineMode = {
  len: 60,
  bounds: [0, 5, 12, 22, 32, 40, 48, 60],
  pv: true,
  hair: { a: 5.2, b: 7.9, f0: 8.3, f1: 9.5 },
  top: { a: 12.4, b: 15.5, f0: 16.1, f1: 17.3 },
  bot: { a: 22.4, b: 25.5, f0: 26.1, f1: 27.3 },
  shoe: { a: 32.3, b: 34.7 },
  shL: { f0: 35.1, f1: 36.1 },
  shR: { f0: 36.7, f1: 37.7 },
  acc: { a: 40.5, b: 43.3, f0: 43.9, f1: 45.1 },
  pop: [0.4, 1.2],
  wave: [2, 3.6],
  kicks: [28.5, 29.2],
  toes: [38.5, 38.95],
  adm: [45.8, 47.6],
  hop: 48.3,
  spin: [50.2, 52.6],
  wink: 55.2,
  outro: 57.4,
};

function scaleMode<T>(m: T, k: number): T {
  if (typeof m === 'number') return (m * k) as unknown as T;
  if (Array.isArray(m)) return m.map((x) => scaleMode(x, k)) as unknown as T;
  if (m && typeof m === 'object') {
    const o: Record<string, unknown> = {};
    for (const key in m) {
      o[key] = scaleMode((m as Record<string, unknown>)[key], k);
    }
    return o as T;
  }
  return m;
}

const HALF = scaleMode(FULL, 0.5);
const QUICK: TimelineMode = {
  len: 15,
  bounds: [0, 1.4, 3.3, 5.1, 6.9, 9.7, 11.5, 15],
  pv: false,
  hair: { f0: 1.6, f1: 2.6 },
  top: { f0: 3.4, f1: 4.4 },
  bot: { f0: 5.2, f1: 6.2 },
  shoe: null,
  shL: { f0: 7, f1: 7.8 },
  shR: { f0: 8.4, f1: 9.2 },
  acc: { f0: 9.8, f1: 10.8 },
  pop: [0.15, 0.8],
  wave: null,
  kicks: [6.5, 6.9],
  toes: [9.3, 9.55],
  adm: null,
  hop: 11.7,
  spin: [12.3, 13.7],
  wink: 14.3,
  outro: null,
};

interface SlotCfg {
  anchor: [number, number];
  from: [number, number];
  fromRot: number;
  fromScale: number;
  exit: [number, number];
  exitRot: number;
  arc: [number, number];
  outOrder: number;
  twirl?: number;
  mirror?: boolean;
  anchorFn?: (i: number) => [number, number];
}

const SLOTS: Record<string, SlotCfg> = {
  hair: { anchor: [540, 555], from: [540, -340], fromRot: -8, fromScale: 1.12, exit: [540, -400], exitRot: 10, arc: [0, -40], outOrder: 5 },
  top: { anchor: [540, 905], from: [-300, 880], fromRot: -12, fromScale: 0.9, exit: [-360, 860], exitRot: -18, arc: [0, -100], outOrder: 3 },
  bot: { anchor: [540, 1085], from: [1380, 1060], fromRot: 16, fromScale: 0.88, exit: [1440, 1040], exitRot: 22, arc: [0, -120], twirl: -22, outOrder: 4 },
  shL: { anchor: [492, 1480], from: [300, 2180], fromRot: 12, fromScale: 1, exit: [360, 2180], exitRot: 14, arc: [-70, -30], outOrder: 1 },
  shR: { anchor: [588, 1480], from: [780, 2180], fromRot: -12, fromScale: 1, exit: [720, 2180], exitRot: -14, arc: [70, -30], outOrder: 2, mirror: true },
  acc: { anchor: [540, 806], from: [880, -260], fromRot: 16, fromScale: 1, exit: [1260, -300], exitRot: 20, arc: [60, -60], outOrder: 0, anchorFn: (i: number) => SPR.acc[i]?.anchor || [540, 806] },
};
const SLOT_KEYS = ['hair', 'top', 'bot', 'shL', 'shR', 'acc'] as const;
const CARD_POS: Record<string, [[number, number], number, number]> = {
  hair: [[185, 895], 470, 0.42],
  top: [[235, 845], 940, 0.5],
  bot: [[235, 845], 1000, 0.38],
  shoe: [[220, 860], 1290, 0.62],
  acc: [[235, 845], 940, 0.42],
};

// WebAudio Synthesizer
const BEAT = 0.62;
const MELODY = [76, 79, 84, 83, 79, 76, 77, 81, 84, 79, 76, 74, 81, 84, 88, 86, 83, 79, 84, 81, 77, 79, 76, 72];
const CHORDS = [[48, 60, 64], [47, 59, 64], [53, 60, 65], [55, 62, 67], [57, 60, 64], [55, 62, 67], [53, 60, 65], [48, 60, 64]];
const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

const MP4_TYPES = [
  'video/mp4;codecs="avc1.640028,mp4a.40.2"',
  'video/mp4;codecs="avc1.42E01E,mp4a.40.2"',
  'video/mp4;codecs=avc1',
  'video/mp4',
];
const WEBM_TYPES = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];

function pickMime(): string {
  if (typeof window === 'undefined' || !window.MediaRecorder || !MediaRecorder.isTypeSupported) return '';
  for (let i = 0; i < MP4_TYPES.length; i++) if (MediaRecorder.isTypeSupported(MP4_TYPES[i])) return MP4_TYPES[i];
  for (let i = 0; i < WEBM_TYPES.length; i++) if (MediaRecorder.isTypeSupported(WEBM_TYPES[i])) return WEBM_TYPES[i];
  return '';
}

function loadScript(src: string): Promise<void> {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => res();
    s.onerror = () => rej(new Error(`falha ao carregar ${src}`));
    document.head.appendChild(s);
  });
}

export interface ExportModalState {
  open: boolean;
  phase: 'converting' | 'ready' | 'webm_fallback';
  progress: number;
  elapsedSec: number;
  message: string;
  sizeMb?: string;
  ext?: string;
  outUrl?: string;
  webmUrl?: string;
  bgName?: string;
}

class PaperDollEngine {
  canvas: HTMLCanvasElement | null = null;
  ctx: CanvasRenderingContext2D | null = null;
  dollCanvas: HTMLCanvasElement = mk(W, H);
  dollCtx: CanvasRenderingContext2D = this.dollCanvas.getContext('2d')!;

  built = false;
  rafId: number | null = null;
  lastNow = 0;
  ambient = 0;
  uiAcc = 0;
  bgCur = 0;
  bgPrev = -1;
  bgMixT = -9;
  giggleT0 = -99;
  charPop = -99;
  lastClothesIdx = 0;

  customBlueprints: GarmentBlueprint[] = [];
  customBgs: { name: string; dataUrl: string }[] = [];
  thumbs: Record<string, HTMLCanvasElement[]> = {};
  charThumbs: HTMLCanvasElement[] = [];

  giggleBursts: { t0: number; x: number; y: number; n?: number; kind?: string; seed: number }[] = [];
  swaps: { slot: string; oldIdx: number; newIdx: number; t0: number; dur: number; done: boolean }[] = [];

  FX: FxSettings = {
    snow: 1,
    spark: 1,
    zoom: 1,
    motion: 1,
    wind: 1,
    grain: 0.048,
    vig: 1,
    warm: 0,
    banner: true,
    guides: false,
    shadow: true,
  };

  App = {
    playing: true,
    auto: true,
    t: 0,
    duration: 60,
    fps: 30,
    stageFormat: 'youtube_16_9' as StageFormat,
    charStart: 0,
    bgStart: 0,
    trioChars: [0, 1, 2] as [number, number, number],
    activeTrioSlot: 0,
    overrides: {} as Record<number, Combo>,
    trioOverrides: {} as Record<number, [Combo, Combo, Combo]>,
    bgOverrides: {} as Record<number, number>,
    recording: false,
    exportBusy: false,
    vidScene: 'atual' as 'atual' | 'trocar',
    vidLook: 'atual' as 'atual' | 'trocar',
  };

  scenes: VideoSceneConfig[] = [];

  TL: {
    mode: TimelineMode;
    cycleLen: number;
    cycles: number;
    cycleInfos: CycleInfo[];
    combos: Combo[];
    trioCombos: [Combo, Combo, Combo][];
    trioRounds: TrioRound[][];
    bgs: number[];
    choices: {
      hair: { pair: number[]; pick: number };
      top: { pair: number[]; pick: number };
      bot: { pair: number[]; pick: number };
      shoe: { pair: number[]; pick: number };
      acc: { pair: number[]; pick: number };
    }[];
    duration: number;
    events: { t: number; k: string }[];
    bounds: number[];
  } | null = null;
  evIdx = 0;

  // Audio state
  audio: {
    ctx: AudioContext | null;
    master: GainNode | null;
    music: GainNode | null;
    sfx: GainNode | null;
    dest: MediaStreamAudioDestinationNode | null;
    noise: AudioBuffer | null;
    enabled: boolean;
    musicOn: boolean;
    volume: number;
    imported: AudioBuffer | null;
    musicName: string;
    srcNode: AudioBufferSourceNode | null;
    srcStart: number;
    srcOffset: number;
    melIdx: number;
    melNext: number;
    timer: ReturnType<typeof setInterval> | null;
    started: boolean;
  } = {
    ctx: null,
    master: null,
    music: null,
    sfx: null,
    dest: null,
    noise: null,
    enabled: true,
    musicOn: true,
    volume: 0.7,
    imported: null,
    musicName: 'Melodia de inverno (original)',
    srcNode: null,
    srcStart: 0,
    srcOffset: 0,
    melIdx: 0,
    melNext: 0,
    timer: null,
    started: false,
  };

  // Callbacks to React
  listeners = new Set<(snap: EngineSnapshot) => void>();
  toastListeners = new Set<(msg: string) => void>();
  hudListeners = new Set<(hud: { t: number; duration: number; bgName: string; fmtLabel: string; hiddenWarn: boolean }) => void>();
  modalListeners = new Set<(m: ExportModalState) => void>();
  wardrobeListeners = new Set<() => void>();

  // Export state
  exp = {
    rec: null as MediaRecorder | null,
    chunks: [] as Blob[],
    stream: null as MediaStream | null,
    mime: '',
    needFF: false,
    cancelled: false,
    finishing: false,
    stopHandled: false,
    ff: null as { on: (ev: string, cb: (d: { progress?: number }) => void) => void; load: (cfg: unknown) => Promise<void>; writeFile: (n: string, d: unknown) => Promise<void>; exec: (args: string[]) => Promise<number>; readFile: (n: string) => Promise<{ buffer: ArrayBuffer }>; deleteFile: (n: string) => Promise<void>; terminate: () => void } | null,
    ffLoading: null as Promise<unknown> | null,
    ffFail: false,
    convActive: false,
    convCancelled: false,
    convTimer: null as ReturnType<typeof setInterval> | null,
    convStart: 0,
    convReal: 0,
    webmBlob: null as Blob | null,
    outUrl: null as string | null,
    webmUrl: null as string | null,
    guard: null as ((e: BeforeUnloadEvent) => void) | null,
    hiddenTimer: null as ReturnType<typeof setInterval> | null,
  };

  init(canvasEl: HTMLCanvasElement) {
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext('2d');
    const targetW = this.App.stageFormat === 'youtube_16_9' ? YT_W : W;
    const targetH = this.App.stageFormat === 'youtube_16_9' ? YT_H : H;
    if (canvasEl.width !== targetW) canvasEl.width = targetW;
    if (canvasEl.height !== targetH) canvasEl.height = targetH;
    if (!this.built) {
      this.built = true;
      buildChars();
      buildHair();
      this.loadCustomFromStorage();
      this.rebuildWardrobeSprites();
      buildBgs();
      this.loadCustomBgsFromStorage();
      buildParticles();
      this.buildTimeline();
    }
    this.lastNow = performance.now();
    if (this.rafId === null) {
      const loop = (now: number) => {
        this.rafId = requestAnimationFrame(loop);
        this.tick(now);
      };
      this.rafId = requestAnimationFrame(loop);
    }
    this.emit();
  }

  destroy() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  subscribe(fn: (snap: EngineSnapshot) => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  onToast(fn: (msg: string) => void) {
    this.toastListeners.add(fn);
    return () => {
      this.toastListeners.delete(fn);
    };
  }

  onHud(fn: (hud: { t: number; duration: number; bgName: string; fmtLabel: string; hiddenWarn: boolean }) => void) {
    this.hudListeners.add(fn);
    return () => {
      this.hudListeners.delete(fn);
    };
  }

  onModal(fn: (m: ExportModalState) => void) {
    this.modalListeners.add(fn);
    return () => {
      this.modalListeners.delete(fn);
    };
  }

  onWardrobeChange(fn: () => void) {
    this.wardrobeListeners.add(fn);
    return () => {
      this.wardrobeListeners.delete(fn);
    };
  }

  toast(msg: string) {
    this.toastListeners.forEach((fn) => fn(msg));
  }

  loadCustomFromStorage() {
    try {
      const raw = localStorage.getItem(AI_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) this.customBlueprints = parsed;
      }
    } catch {
      this.customBlueprints = [];
    }
  }

  saveCustomToStorage() {
    try {
      localStorage.setItem(AI_STORAGE_KEY, JSON.stringify(this.customBlueprints));
    } catch {
      // ignore quota issues
    }
  }

  private saveCustomBgsToStorage() {
    try {
      localStorage.setItem(CUSTOM_BG_STORAGE_KEY, JSON.stringify(this.customBgs));
    } catch {
      this.toast('Espaço cheio no navegador para salvar mais fundos');
    }
  }

  private loadCustomBgsFromStorage() {
    try {
      const raw = localStorage.getItem(CUSTOM_BG_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return;
      this.customBgs = parsed.filter(
        (x): x is { name: string; dataUrl: string } =>
          Boolean(x && typeof x.name === 'string' && typeof x.dataUrl === 'string' && x.dataUrl.startsWith('data:image/'))
      );
      this.customBgs.forEach((bg) => {
        const idx = SPR.bgs.length;
        BG_NAMES.push(bg.name);
        // Safe crisp placeholder until image decodes
        const ph = mk(W, H);
        const pg = ph.getContext('2d')!;
        bgBase(pg, '#f5e7d0', '#ead3b0', '#dcc098');
        SPR.bgs.push(ph);

        const img = new Image();
        img.onload = () => {
          SPR.bgs[idx] = drawCoverImageToCanvas(img, img.naturalWidth || img.width, img.naturalHeight || img.height, W, H);
          SPR.wideBgs[idx] = drawCoverImageToCanvas(img, img.naturalWidth || img.width, img.naturalHeight || img.height, YT_W, YT_H);
          this.emit();
        };
        img.src = bg.dataUrl;
      });
    } catch {
      this.customBgs = [];
    }
  }

  async importBackgroundFile(file: File): Promise<boolean> {
    if (this.App.recording || this.App.exportBusy) return false;
    if (!file.type.startsWith('image/')) {
      this.toast('Envie uma imagem PNG, JPG ou WebP');
      return false;
    }
    const cleanName = (file.name.replace(/\.[^.]+$/, '').trim() || 'Fundo importado').slice(0, 32);
    const dataUrl = await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => resolve(null);
      reader.onload = () => {
        const rawUrl = typeof reader.result === 'string' ? reader.result : '';
        if (!rawUrl) return resolve(null);
        const img = new Image();
        img.onerror = () => resolve(null);
        img.onload = () => {
          const nw = img.naturalWidth || img.width || 1280;
          const nh = img.naturalHeight || img.height || 720;
          const maxDim = 1280;
          const ratio = Math.min(1, maxDim / Math.max(nw, nh));
          const cw = Math.max(16, Math.round(nw * ratio));
          const ch = Math.max(16, Math.round(nh * ratio));
          const c = mk(cw, ch);
          const cg = c.getContext('2d')!;
          cg.drawImage(img, 0, 0, cw, ch);
          resolve(c.toDataURL('image/jpeg', 0.84));
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });

    if (!dataUrl) {
      this.toast('Não foi possível abrir essa imagem');
      return false;
    }

    const decoded = await new Promise<HTMLImageElement | null>((resolve) => {
      const im = new Image();
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = dataUrl;
    });
    if (!decoded) return false;

    const newIdx = SPR.bgs.length;
    BG_NAMES.push(cleanName);
    SPR.bgs.push(drawCoverImageToCanvas(decoded, decoded.naturalWidth, decoded.naturalHeight, W, H));
    SPR.wideBgs[newIdx] = drawCoverImageToCanvas(decoded, decoded.naturalWidth, decoded.naturalHeight, YT_W, YT_H);
    this.customBgs.push({ name: cleanName, dataUrl });
    this.saveCustomBgsToStorage();

    if (this.TL) {
      this.setBg(newIdx);
    } else {
      this.emit();
    }
    this.toast(`Fundo importado: ${cleanName} 🖼️`);
    return true;
  }

  deleteCustomBg(idx: number) {
    if (this.App.recording || this.App.exportBusy) return;
    if (idx < BUILTIN_BG_COUNT || idx >= SPR.bgs.length) return;
    const customIdx = idx - BUILTIN_BG_COUNT;
    const removedName = BG_NAMES[idx] || 'Fundo';
    this.customBgs.splice(customIdx, 1);
    BG_NAMES.splice(idx, 1);
    SPR.bgs.splice(idx, 1);
    SPR.wideBgs.splice(idx, 1);
    this.saveCustomBgsToStorage();

    this.scenes.forEach((sc, si) => {
      if (sc.bgIdx === idx) sc.bgIdx = 0;
      else if (sc.bgIdx > idx) sc.bgIdx -= 1;
      if (this.TL && this.TL.bgs[si] !== undefined) {
        this.TL.bgs[si] = sc.bgIdx;
      }
    });
    if (this.bgCur === idx) this.bgCur = 0;
    else if (this.bgCur > idx) this.bgCur -= 1;
    this.bgPrev = -1;
    this.toast(`Fundo removido: ${removedName}`);
    this.emit();
  }

  rebuildWardrobeSprites() {
    SPR.tops = buildBuiltinTops();
    SPR.bots = buildBuiltinBots();
    SPR.shoes = buildBuiltinShoes();
    SPR.acc = buildBuiltinAccs();

    this.customBlueprints.forEach((bp) => {
      if (bp.category === 'top') SPR.tops.push(buildTopFromBlueprint(bp));
      else if (bp.category === 'bot') SPR.bots.push(buildBotFromBlueprint(bp));
      else if (bp.category === 'shoe') SPR.shoes.push(buildShoeFromBlueprint(bp));
      else if (bp.category === 'acc') SPR.acc.push(buildAccFromBlueprint(bp));
    });

    this.rebuildThumbs();
    this.wardrobeListeners.forEach((fn) => fn());
  }

  rebuildThumbs() {
    this.thumbs = {
      hair: SPR.hair.map((h) => thumbOf(h.fly, 96)),
      top: SPR.tops.map((t) => thumbOf(t.fly, 96)),
      bot: SPR.bots.map((b) => thumbOf(b.fly, 96)),
      shoe: SPR.shoes.map((s) => thumbOf(s.fly, 96)),
      acc: SPR.acc.map((a) => thumbOf(a.fly, 96)),
    };
    this.charThumbs = CHARS.map((ch) => {
      const c = mk(120, 120);
      const g = c.getContext('2d')!;
      g.save();
      g.translate(60, 72);
      g.scale(0.168, 0.168);
      const hs = SPR.hair[ch.hair];
      ds(g, hs.back, 0, 0);
      if (ch.spr) ds(g, ch.spr.head, 0, 0);
      drawFace(g, 0, 0, { blink: 0, happy: 0.45, wink: 0, mouth: 'smile', ch });
      ds(g, hs.front, 0, 0);
      g.restore();
      return c;
    });
  }

  getWardrobeMeta(cat: 'hair' | GarmentCategory): WardrobeItemMeta[] {
    if (cat === 'hair') return SPR.hair.map((x, idx) => ({ id: `hair_${idx}`, name: x.name }));
    if (cat === 'top') return SPR.tops.map((x) => ({ id: x.id, name: x.name, isAi: x.isAi, blueprint: x.blueprint, description: x.blueprint?.description }));
    if (cat === 'bot') return SPR.bots.map((x) => ({ id: x.id, name: x.name, isAi: x.isAi, blueprint: x.blueprint, description: x.blueprint?.description }));
    if (cat === 'shoe') return SPR.shoes.map((x) => ({ id: x.id, name: x.name, isAi: x.isAi, blueprint: x.blueprint, description: x.blueprint?.description }));
    return SPR.acc.map((x) => ({ id: x.id, name: x.name, isAi: x.isAi, blueprint: x.blueprint, description: x.blueprint?.description }));
  }

  getThumb(cat: 'hair' | GarmentCategory, idx: number): HTMLCanvasElement | null {
    return this.thumbs[cat]?.[idx] || null;
  }

  private poseThumbs = new Map<string, HTMLCanvasElement>();

  getCharThumb(idx: number): HTMLCanvasElement | null {
    return this.charThumbs[idx] || null;
  }

  getPoseThumb(pose: DollPose, charIdx?: number): HTMLCanvasElement {
    const chIdx = clamp(charIdx ?? this.curCombo().char, 0, CHARS.length - 1);
    const key = `${chIdx}_${pose}`;
    const cached = this.poseThumbs.get(key);
    if (cached) return cached;

    const thumb = mk(120, 120);
    const tg = thumb.getContext('2d')!;
    const ch = CHARS[chIdx] || CHARS[0];
    const previewCombo: Combo = {
      char: chIdx,
      hair: ch.hair,
      top: 0,
      bot: 0,
      shoe: 0,
      acc: 0,
      pose,
    };
    const hiddenPieces: Record<string, { mode: string; x: number; y: number; rot: number; scale: number; alpha: number; age: number; p: number }> = {
      hair: { mode: 'on', x: 540, y: 555, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
      top: { mode: 'hidden', x: 540, y: 905, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
      bot: { mode: 'hidden', x: 540, y: 1085, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
      shL: { mode: 'hidden', x: 492, y: 1480, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
      shR: { mode: 'hidden', x: 588, y: 1480, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
      acc: { mode: 'hidden', x: 540, y: 806, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
    };
    const previewAmb: Record<DollPose, number> = {
      default: 0.0,
      twirling: 0.24,
      waving: 0.14,
      cocoa: 0.42,
      ballet: 0.28,
      curtsy: 0.78,
      stargazing: 0.3,
      cheer: 0.34,
      zombie: 0.22,
      robot: 0.35,
      chicken: 0.25,
      statue: 0.0,
      sneeze: 0.62,
      sleepwalk: 0.2,
      breakdance: 0.28,
      ninja: 0.25,
      superhero_fly: 0.18,
      flamingo: 0.22,
      shocked: 0.16,
      moonwalk: 0.35,
      karate: 0.25,
      crab: 0.28,
      dizzy: 0.26,
      dab: 0.15,
      hula: 0.32,
      opera: 0.22,
      frog_jump: 0.36,
      tickle_laugh: 0.34,
    };
    const amb = previewAmb[pose] ?? 0.2;
    const dd = { armL: 7, armR: 7, legL: 0, legR: 0, tilt: 0, jump: 0, squash: 1, sx: 1, rot: 0, pop: 1, alpha: 1, happy: 0.45, wink: 0, mouth: 'smile' };
    const env = { tilt: 0, bob: 0, legSway: 0, breathe: 1, swayL: 0, swayR: 0, gig: 0 };
    this.applyPoseAnimation(dd, env, pose, amb, 0);
    this.renderDollToCtx(this.dollCtx, previewCombo, hiddenPieces, dd, amb, env, false);

    // Draw miniature figure cleanly inside 120x120 badge
    tg.save();
    tg.fillStyle = 'rgba(217, 178, 128, 0.2)';
    tg.beginPath();
    tg.ellipse(60, 110, 32, 6.5, 0, 0, TAU);
    tg.fill();

    if (pose === 'twirling') {
      tg.strokeStyle = 'rgba(166, 120, 168, 0.55)';
      tg.lineWidth = 2.4;
      tg.setLineDash([5, 4]);
      tg.beginPath();
      tg.ellipse(60, 107, 36, 9, 0, 0.2, Math.PI - 0.2);
      tg.stroke();
      tg.setLineDash([]);
    }

    tg.translate(60, 108 + dd.jump * 0.072);
    tg.rotate(dd.rot * RAD);
    tg.scale(dd.sx * 0.074, dd.squash * 0.074);
    tg.translate(-540, -1580);
    tg.drawImage(this.dollCanvas, 0, 0);
    tg.restore();

    this.poseThumbs.set(key, thumb);
    return thumb;
  }

  getBgCanvas(idx: number): HTMLCanvasElement | null {
    return SPR.bgs[idx] || null;
  }

  addAndEquipGarments(blueprints: GarmentBlueprint[]) {
    if (this.App.recording || this.App.exportBusy) return;
    this.ensureSound();
    const c = this.curCycle();
    const isTrio = this.App.stageFormat === 'youtube_16_9';
    const dSlot = this.App.activeTrioSlot;
    const old = isTrio && this.TL ? { ...this.TL.trioCombos[c][dSlot] } : this.curCombo();
    const nc: Combo = { ...old };

    blueprints.forEach((bp) => {
      const existingIdx = this.customBlueprints.findIndex((x) => x.id === bp.id);
      if (existingIdx >= 0) this.customBlueprints[existingIdx] = bp;
      else this.customBlueprints.push(bp);
    });

    this.saveCustomToStorage();
    this.rebuildWardrobeSprites();

    blueprints.forEach((bp) => {
      if (bp.category === 'top') nc.top = SPR.tops.findIndex((x) => x.id === bp.id);
      else if (bp.category === 'bot') nc.bot = SPR.bots.findIndex((x) => x.id === bp.id);
      else if (bp.category === 'shoe') nc.shoe = SPR.shoes.findIndex((x) => x.id === bp.id);
      else if (bp.category === 'acc') nc.acc = SPR.acc.findIndex((x) => x.id === bp.id);
    });

    // Make sure timeline shows the dressed doll immediately if user was at intro
    const info = this.TL!.cycleInfos[c];
    const minVisibleT = info.start + info.mode.acc.f1 + 0.05;
    if (this.App.t < minVisibleT || this.App.t >= info.end) {
      this.seek(minVisibleT);
    }

    if (isTrio && this.TL) {
      this.TL.trioCombos[c][dSlot] = nc;
      this.scenes[c].trioCombos[dSlot] = { ...nc };
      this.syncTrioRoundsForScene(this.scenes[c]);
      this.TL.trioRounds[c] = this.scenes[c].trioRounds.map((r) => ({ ...r }));
      this.giggleBursts.push({ t0: this.ambient, x: TRIO_DOLL_X[dSlot], y: 560, n: 18, kind: 'confetti', seed: Math.floor(this.ambient * 91) + 7 });
    } else {
      this.commitCombo(c, nc, old);
      this.giggleBursts.push({ t0: this.ambient, x: 540, y: 860, n: 18, kind: 'confetti', seed: Math.floor(this.ambient * 91) + 7 });
    }
    this.playKind('success');
    this.emit();
  }

  updateCustomGarment(bp: GarmentBlueprint) {
    const idx = this.customBlueprints.findIndex((x) => x.id === bp.id);
    if (idx < 0) {
      this.addAndEquipGarments([bp]);
      return;
    }
    this.customBlueprints[idx] = bp;
    this.saveCustomToStorage();
    this.rebuildWardrobeSprites();
    this.emit();
  }

  deleteCustomGarment(id: string, cat: GarmentCategory) {
    if (this.App.recording || this.App.exportBusy) return;
    const idxInCustom = this.customBlueprints.findIndex((x) => x.id === id);
    if (idxInCustom < 0) return;

    this.customBlueprints.splice(idxInCustom, 1);
    this.saveCustomToStorage();

    // Reset any cycle currently using this or shifted indices safely
    const list = cat === 'top' ? SPR.tops : cat === 'bot' ? SPR.bots : cat === 'shoe' ? SPR.shoes : SPR.acc;
    const removedIdx = list.findIndex((x) => x.id === id);

    this.rebuildWardrobeSprites();

    if (this.TL) {
      this.scenes.forEach((sc, c) => {
        if (sc.combo[cat] === removedIdx) sc.combo[cat] = 0;
        else if (removedIdx >= 0 && sc.combo[cat] > removedIdx) sc.combo[cat] = Math.max(0, sc.combo[cat] - 1);
        sc.trioCombos.forEach((dc) => {
          if (dc[cat] === removedIdx) dc[cat] = 0;
          else if (removedIdx >= 0 && dc[cat] > removedIdx) dc[cat] = Math.max(0, dc[cat] - 1);
        });
        this.syncTrioRoundsForScene(sc);
        if (this.TL!.combos[c]) this.TL!.combos[c] = { ...sc.combo };
      });
      this.buildTimeline(true);
    }
    this.toast('Peça removida do guarda-roupa ✂️');
    this.emit();
  }

  cyclesOf(d: number) {
    return d <= 60 ? 1 : Math.round(d / 60);
  }

  accOk(i: number, hair: number, top: number): boolean {
    if (i >= 7) return true; // All AI-created accessories work freely
    const rules: (null | { noTop?: number[]; hairIn?: number[]; noHair?: number[] })[] = [
      { noTop: [3, 6] },
      { hairIn: [0, 3, 5, 6, 7] },
      null,
      { noHair: [1, 2, 4] },
      { noHair: [4] },
      { noHair: [1, 2] },
      { noTop: [3, 6] },
    ];
    const r = rules[i];
    if (!r) return true;
    if (r.noTop && r.noTop.indexOf(top) >= 0) return false;
    if (r.noHair && r.noHair.indexOf(hair) >= 0) return false;
    if (r.hairIn && r.hairIn.indexOf(hair) < 0) return false;
    return true;
  }

  allowedAcc(hair: number, top: number): number[] {
    const a: number[] = [];
    for (let i = 0; i < SPR.acc.length; i++) if (this.accOk(i, hair, top)) a.push(i);
    return a.length ? a : [2];
  }

  private modeForDuration(durSec: 15 | 30 | 60): TimelineMode {
    const isTrio = this.App.stageFormat === 'youtube_16_9';
    if (durSec === 15) return isTrio ? scaleMode(FULL, 0.25) : QUICK;
    if (durSec === 30) return HALF;
    return FULL;
  }

  private pickThree(n: number, preferredPool?: number[]): [number, number, number] {
    const pool = preferredPool && preferredPool.length > 0
      ? preferredPool.slice()
      : Array.from({ length: n }, (_, idx) => idx);
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    while (pool.length < 3) {
      pool.push(pool.length % Math.max(1, n));
    }
    return [pool[0], pool[1], pool[2]];
  }

  private assignRandomlyToThree(options: [number, number, number]): { assigned: [number, number, number]; cardForDoll: [number, number, number] } {
    const nonIdentityPerms: [number, number, number][] = [
      [0, 2, 1],
      [1, 0, 2],
      [1, 2, 0],
      [2, 0, 1],
      [2, 1, 0],
    ];
    const perm = nonIdentityPerms[Math.floor(Math.random() * nonIdentityPerms.length)];
    return {
      assigned: [options[perm[0]], options[perm[1]], options[perm[2]]],
      cardForDoll: perm,
    };
  }

  private buildRandomTrioForScene(baseChars: [number, number, number]): { trioCombos: [Combo, Combo, Combo]; trioRounds: TrioRound[] } {
    const hairOpts = this.pickThree(SPR.hair.length);
    const hairAsg = this.assignRandomlyToThree(hairOpts);
    const topOpts = this.pickThree(SPR.tops.length);
    const topAsg = this.assignRandomlyToThree(topOpts);
    const botOpts = this.pickThree(SPR.bots.length);
    const botAsg = this.assignRandomlyToThree(botOpts);
    const shoeOpts = this.pickThree(SPR.shoes.length);
    const shoeAsg = this.assignRandomlyToThree(shoeOpts);

    const accCompat = Array.from({ length: SPR.acc.length }, (_, idx) => idx).filter(
      (idx) =>
        this.accOk(idx, hairAsg.assigned[0], topAsg.assigned[0]) &&
        this.accOk(idx, hairAsg.assigned[1], topAsg.assigned[1]) &&
        this.accOk(idx, hairAsg.assigned[2], topAsg.assigned[2])
    );
    const accPool = accCompat.length >= 3 ? accCompat : Array.from({ length: SPR.acc.length }, (_, idx) => idx);
    const accOpts = this.pickThree(SPR.acc.length, accPool);
    const accAsg = this.assignRandomlyToThree(accOpts);

    const trioRounds: TrioRound[] = [
      { slot: 'hair', options: hairOpts, assigned: hairAsg.assigned, cardForDoll: hairAsg.cardForDoll },
      { slot: 'top', options: topOpts, assigned: topAsg.assigned, cardForDoll: topAsg.cardForDoll },
      { slot: 'bot', options: botOpts, assigned: botAsg.assigned, cardForDoll: botAsg.cardForDoll },
      { slot: 'shoe', options: shoeOpts, assigned: shoeAsg.assigned, cardForDoll: shoeAsg.cardForDoll },
      { slot: 'acc', options: accOpts, assigned: accAsg.assigned, cardForDoll: accAsg.cardForDoll },
    ];

    const trioCombos: [Combo, Combo, Combo] = [
      {
        char: clamp(baseChars[0], 0, CHARS.length - 1),
        hair: hairAsg.assigned[0],
        top: topAsg.assigned[0],
        bot: botAsg.assigned[0],
        shoe: shoeAsg.assigned[0],
        acc: accAsg.assigned[0],
      },
      {
        char: clamp(baseChars[1], 0, CHARS.length - 1),
        hair: hairAsg.assigned[1],
        top: topAsg.assigned[1],
        bot: botAsg.assigned[1],
        shoe: shoeAsg.assigned[1],
        acc: accAsg.assigned[1],
      },
      {
        char: clamp(baseChars[2], 0, CHARS.length - 1),
        hair: hairAsg.assigned[2],
        top: topAsg.assigned[2],
        bot: botAsg.assigned[2],
        shoe: shoeAsg.assigned[2],
        acc: accAsg.assigned[2],
      },
    ];
    return { trioCombos, trioRounds };
  }

  private syncTrioRoundsForScene(scene: VideoSceneConfig) {
    const slots = ['hair', 'top', 'bot', 'shoe', 'acc'] as const;
    if (!scene.trioRounds || scene.trioRounds.length !== 5) {
      scene.trioRounds = slots.map((sl) => ({
        slot: sl,
        options: [0, 1, 2],
        assigned: [scene.trioCombos[0][sl], scene.trioCombos[1][sl], scene.trioCombos[2][sl]],
        cardForDoll: [0, 1, 2],
      }));
    }
    slots.forEach((sl, rIdx) => {
      const vals: [number, number, number] = [scene.trioCombos[0][sl], scene.trioCombos[1][sl], scene.trioCombos[2][sl]];
      const round = scene.trioRounds[rIdx];
      round.assigned = vals;

      const existingOpts = round.options || [];
      const hasSameThree =
        existingOpts.length === 3 &&
        new Set(existingOpts).size === 3 &&
        vals.every((v) => existingOpts.includes(v));

      let opts: [number, number, number];
      if (hasSameThree) {
        opts = [existingOpts[0], existingOpts[1], existingOpts[2]];
      } else {
        const len = sl === 'hair' ? SPR.hair.length : sl === 'top' ? SPR.tops.length : sl === 'bot' ? SPR.bots.length : sl === 'shoe' ? SPR.shoes.length : SPR.acc.length;
        const unique = Array.from(new Set(vals));
        while (unique.length < 3) {
          const cand = (unique[unique.length - 1] + 1) % Math.max(1, len);
          if (!unique.includes(cand)) unique.push(cand);
          else break;
        }
        opts = [
          unique[0] ?? vals[0],
          unique[1] ?? vals[1],
          unique[2] ?? vals[2],
        ];
        if (opts[0] === vals[0] && opts[1] === vals[1] && opts[2] === vals[2] && unique.length === 3) {
          opts = [opts[1], opts[2], opts[0]];
        }
      }

      round.options = opts;
      round.cardForDoll = [
        Math.max(0, opts.indexOf(vals[0])),
        Math.max(0, opts.indexOf(vals[1])),
        Math.max(0, opts.indexOf(vals[2])),
      ];
    });
  }

  private createRandomScene(index: number, opts?: { durationSec?: 15 | 30 | 60; bgIdx?: number; charIdx?: number; trioChars?: [number, number, number]; finale?: FinaleAnimation }): VideoSceneConfig {
    const hair = Math.floor(Math.random() * SPR.hair.length);
    const top = Math.floor(Math.random() * SPR.tops.length);
    const bot = Math.floor(Math.random() * SPR.bots.length);
    const shoe = Math.floor(Math.random() * SPR.shoes.length);
    const okAcc = this.allowedAcc(hair, top);
    const acc = okAcc[Math.floor(Math.random() * okAcc.length)];
    const char = opts?.charIdx != null ? clamp(opts.charIdx, 0, CHARS.length - 1) : clamp(this.App.charStart, 0, CHARS.length - 1);

    const trioCharBase: [number, number, number] = opts?.trioChars || [
      this.App.trioChars[0],
      this.App.trioChars[1],
      this.App.trioChars[2],
    ];
    const { trioCombos, trioRounds } = this.buildRandomTrioForScene(trioCharBase);
    const bgIdx = opts?.bgIdx != null ? clamp(opts.bgIdx, 0, SPR.bgs.length - 1) : (this.App.bgStart + index) % SPR.bgs.length;

    return {
      id: `scene_${Date.now()}_${index}_${Math.floor(Math.random() * 10000)}`,
      title: `Cena ${index + 1}`,
      durationSec: opts?.durationSec ?? 60,
      bgIdx,
      combo: { char, hair, top, bot, shoe, acc, pose: 'default' },
      trioCombos,
      trioRounds,
      finale: opts?.finale ?? FINALE_ANIMATIONS[index % FINALE_ANIMATIONS.length].id,
    };
  }

  private ensureScenesInitialized() {
    if (this.scenes.length === 0) {
      const initialDur = this.App.duration === 15 || this.App.duration === 30 || this.App.duration === 60 ? this.App.duration : 60;
      this.scenes.push(
        this.createRandomScene(0, {
          durationSec: initialDur,
          bgIdx: this.App.bgStart,
          charIdx: this.App.charStart,
          trioChars: [...this.App.trioChars] as [number, number, number],
        })
      );
    }
  }

  private totalScenesDuration(list = this.scenes): number {
    return list.reduce((acc, s) => acc + s.durationSec, 0);
  }

  buildTimeline(preserveEvIdx = false) {
    this.ensureScenesInitialized();
    const cycles = this.scenes.length;
    const cycleInfos: CycleInfo[] = [];
    const combos: Combo[] = [];
    const trioCombos: [Combo, Combo, Combo][] = [];
    const trioRounds: TrioRound[][] = [];
    const bgs: number[] = [];
    const choices: NonNullable<PaperDollEngine['TL']>['choices'] = [];

    const pairForPick = (n: number, pick: number) => {
      if (n <= 1) return { pair: [0], pick: 0 };
      let alt = Math.floor(Math.random() * (n - 1));
      if (alt >= pick) alt++;
      return { pair: Math.random() < 0.5 ? [pick, alt] : [alt, pick], pick };
    };

    const events: { t: number; k: string }[] = [];
    const bounds: number[] = [];
    let accTime = 0;

    for (let c = 0; c < cycles; c++) {
      const sc = this.scenes[c];
      const mode = this.modeForDuration(sc.durationSec);
      const start = accTime;
      const end = start + mode.len;
      cycleInfos.push({ start, end, len: mode.len, mode });
      accTime = end;

      sc.bgIdx = clamp(sc.bgIdx, 0, Math.max(0, SPR.bgs.length - 1));
      sc.combo.char = clamp(sc.combo.char, 0, CHARS.length - 1);
      sc.combo.hair = clamp(sc.combo.hair, 0, SPR.hair.length - 1);
      sc.combo.top = clamp(sc.combo.top, 0, SPR.tops.length - 1);
      sc.combo.bot = clamp(sc.combo.bot, 0, SPR.bots.length - 1);
      sc.combo.shoe = clamp(sc.combo.shoe, 0, SPR.shoes.length - 1);
      sc.combo.acc = clamp(sc.combo.acc, 0, SPR.acc.length - 1);
      if (!this.accOk(sc.combo.acc, sc.combo.hair, sc.combo.top)) {
        sc.combo.acc = this.allowedAcc(sc.combo.hair, sc.combo.top)[0];
      }

      for (let d = 0; d < 3; d++) {
        const dc = sc.trioCombos[d];
        dc.char = clamp(dc.char, 0, CHARS.length - 1);
        dc.hair = clamp(dc.hair, 0, SPR.hair.length - 1);
        dc.top = clamp(dc.top, 0, SPR.tops.length - 1);
        dc.bot = clamp(dc.bot, 0, SPR.bots.length - 1);
        dc.shoe = clamp(dc.shoe, 0, SPR.shoes.length - 1);
        dc.acc = clamp(dc.acc, 0, SPR.acc.length - 1);
      }
      this.syncTrioRoundsForScene(sc);

      const cb = { ...sc.combo };
      const apPool = this.allowedAcc(cb.hair, cb.top);
      let accAlt = apPool.find((x) => x !== cb.acc);
      if (accAlt == null) accAlt = cb.acc;

      choices.push({
        hair: pairForPick(SPR.hair.length, cb.hair),
        top: pairForPick(SPR.tops.length, cb.top),
        bot: pairForPick(SPR.bots.length, cb.bot),
        shoe: pairForPick(SPR.shoes.length, cb.shoe),
        acc: { pair: accAlt === cb.acc ? [cb.acc] : [cb.acc, accAlt], pick: cb.acc },
      });

      combos.push(cb);
      trioCombos.push([
        { ...sc.trioCombos[0] },
        { ...sc.trioCombos[1] },
        { ...sc.trioCombos[2] },
      ]);
      trioRounds.push(sc.trioRounds.map((r) => ({ ...r, options: [...r.options] as [number, number, number], assigned: [...r.assigned] as [number, number, number], cardForDoll: [...r.cardForDoll] as [number, number, number] })));
      bgs.push(sc.bgIdx);

      for (let i = 0; i < 7; i++) bounds.push(start + mode.bounds[i]);
      const ev = (t: number, k: string) => events.push({ t: start + t, k });
      ev(mode.hair.f0, 'whoosh');
      ev(mode.hair.f1, 'snap');
      ev(mode.top.f0, 'whoosh');
      ev(mode.top.f1, 'snap');
      ev(mode.bot.f0, 'whoosh');
      ev(mode.bot.f1, 'snap');
      ev(mode.shL.f1, 'snap');
      ev(mode.shR.f1, 'snap');
      ev(mode.acc.f0, 'whoosh');
      ev(mode.acc.f1, 'bell');
      ev(mode.hop, 'boing');
      ev(mode.hop + 0.7, 'boing');
      ev(mode.spin[0], 'whoosh');
      ev(mode.spin[1], 'success');
      if (mode.wave) ev(mode.wave[0] + 0.3, 'giggle');
      if (mode.pv) {
        if (mode.hair.b != null) ev(mode.hair.b, 'dice');
        if (mode.top.b != null) ev(mode.top.b, 'dice');
        if (mode.bot.b != null) ev(mode.bot.b, 'dice');
        if (mode.shoe?.b != null) ev(mode.shoe.b, 'dice');
        if (mode.acc.b != null) ev(mode.acc.b, 'dice');
      }
    }

    bounds.push(accTime);
    events.sort((a, b) => a.t - b.t);
    this.App.duration = accTime;
    this.TL = {
      mode: cycleInfos[0].mode,
      cycleLen: cycleInfos[0].len,
      cycles,
      cycleInfos,
      combos,
      trioCombos,
      trioRounds,
      bgs,
      choices,
      duration: accTime,
      events,
      bounds,
    };

    if (preserveEvIdx) {
      this.App.t = clamp(this.App.t, 0, accTime);
      this.evIdx = 0;
      while (this.evIdx < events.length && events[this.evIdx].t <= this.App.t) this.evIdx++;
    } else {
      this.evIdx = 0;
    }
  }

  private cycleIndexAt(t: number): number {
    if (!this.TL || this.TL.cycleInfos.length === 0) return 0;
    for (let i = 0; i < this.TL.cycleInfos.length; i++) {
      if (t < this.TL.cycleInfos[i].end - 0.0001) return i;
    }
    return this.TL.cycleInfos.length - 1;
  }

  curCycle(): number {
    return this.cycleIndexAt(this.App.t);
  }

  curCombo(): Combo {
    if (!this.TL) return { char: 0, hair: 0, top: 0, bot: 0, shoe: 0, acc: 0 };
    const c = this.curCycle();
    if (this.App.stageFormat === 'youtube_16_9') {
      return this.TL.trioCombos[c]?.[this.App.activeTrioSlot] || this.TL.combos[c];
    }
    return this.TL.combos[c];
  }

  addVideoScene(opts?: { duplicate?: boolean; durationSec?: 15 | 30 | 60 }) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    this.ensureSound();
    if (this.scenes.length >= MAX_SCENES) {
      this.toast(`Limite máximo de ${MAX_SCENES} cenas atingido (10 min)! 🎬`);
      return;
    }
    const curTotal = this.totalScenesDuration();
    if (curTotal >= MAX_DURATION_SEC) {
      this.toast('Limite máximo de 10 minutos (600s) atingido! ⏱️');
      return;
    }
    let dur: 15 | 30 | 60 = opts?.durationSec ?? 60;
    if (curTotal + dur > MAX_DURATION_SEC) {
      const rem = MAX_DURATION_SEC - curTotal;
      dur = rem >= 30 ? 30 : 15;
    }
    const curIdx = this.curCycle();
    const cur = this.scenes[curIdx];
    const newIndex = this.scenes.length;
    let nextScene: VideoSceneConfig;
    if (opts?.duplicate && cur) {
      const copyTrio: [Combo, Combo, Combo] = [
        { ...cur.trioCombos[0] },
        { ...cur.trioCombos[1] },
        { ...cur.trioCombos[2] },
      ];
      nextScene = {
        id: `scene_${Date.now()}_${newIndex}_${Math.floor(Math.random() * 10000)}`,
        title: `Cena ${newIndex + 1}`,
        durationSec: dur,
        bgIdx: cur.bgIdx,
        combo: { ...cur.combo },
        trioCombos: copyTrio,
        trioRounds: cur.trioRounds.map((r) => ({ ...r, options: [...r.options] as [number, number, number], assigned: [...r.assigned] as [number, number, number], cardForDoll: [...r.cardForDoll] as [number, number, number] })),
        finale: cur.finale || 'confetti_rain',
      };
    } else {
      const nextBg = cur ? (cur.bgIdx + 1) % SPR.bgs.length : newIndex % SPR.bgs.length;
      nextScene = this.createRandomScene(newIndex, { durationSec: dur, bgIdx: nextBg });
    }
    this.scenes.push(nextScene);
    this.buildTimeline();
    const startT = this.TL.cycleInfos[newIndex].start;
    this.bgPrev = -1;
    this.bgCur = nextScene.bgIdx;
    this.bgMixT = -9;
    this.seek(startT);
    this.playKind('sparkle');
    const totMin = Math.floor(this.TL.duration / 60);
    const totSec = Math.round(this.TL.duration % 60);
    this.toast(`Cena ${newIndex + 1} adicionada (${dur === 60 ? '1 min' : `${dur}s`}) · Total ${totMin}:${totSec < 10 ? '0' : ''}${totSec} 🎬`);
  }

  generateMultiScenes(count: number, durationSec: 15 | 30 | 60 = 60) {
    if (this.App.recording || this.App.exportBusy) return;
    this.ensureSound();
    const targetCount = clamp(Math.round(count), 1, MAX_SCENES);
    const maxByTime = Math.floor(MAX_DURATION_SEC / durationSec);
    const finalCount = clamp(targetCount, 1, Math.min(MAX_SCENES, maxByTime));

    const nextScenes: VideoSceneConfig[] = [];
    for (let i = 0; i < finalCount; i++) {
      if (i < this.scenes.length) {
        const existing = this.scenes[i];
        nextScenes.push({
          ...existing,
          durationSec,
        });
      } else {
        const prevBg = nextScenes[i - 1]?.bgIdx ?? this.App.bgStart;
        nextScenes.push(
          this.createRandomScene(i, {
            durationSec,
            bgIdx: (prevBg + 1) % SPR.bgs.length,
          })
        );
      }
    }
    this.scenes = nextScenes;
    this.buildTimeline();
    this.bgPrev = -1;
    this.bgCur = this.scenes[0].bgIdx;
    this.bgMixT = -9;
    this.seek(0);
    this.playKind('success');
    this.toast(`Roteiro pronto com ${finalCount} cena${finalCount > 1 ? 's' : ''} (${Math.round(this.TL!.duration / 60)} min)! 🎬`);
  }

  selectVideoScene(index: number) {
    if (this.App.recording || !this.TL) return;
    this.ensureSound();
    const safe = clamp(index, 0, this.scenes.length - 1);
    this.bgPrev = -1;
    this.bgCur = this.scenes[safe].bgIdx;
    this.bgMixT = -9;
    this.seek(this.TL.cycleInfos[safe].start);
    this.playKind('whoosh');
  }

  removeVideoScene(index: number) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    if (this.scenes.length <= 1) {
      this.toast('É preciso manter pelo menos 1 cena no vídeo.');
      return;
    }
    this.ensureSound();
    const safe = clamp(index, 0, this.scenes.length - 1);
    this.scenes.splice(safe, 1);
    this.scenes.forEach((sc, i) => {
      if (/^Cena \d+$/.test(sc.title.trim())) sc.title = `Cena ${i + 1}`;
    });
    this.buildTimeline();
    const nextIdx = clamp(safe, 0, this.scenes.length - 1);
    this.bgPrev = -1;
    this.bgCur = this.scenes[nextIdx].bgIdx;
    this.bgMixT = -9;
    this.seek(this.TL.cycleInfos[nextIdx].start);
    this.toast('Cena removida do roteiro ✂️');
  }

  moveVideoScene(index: number, dir: -1 | 1) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    const target = index + dir;
    if (index < 0 || index >= this.scenes.length || target < 0 || target >= this.scenes.length) return;
    this.ensureSound();
    const tmp = this.scenes[index];
    this.scenes[index] = this.scenes[target];
    this.scenes[target] = tmp;
    this.buildTimeline();
    this.bgPrev = -1;
    this.bgCur = this.scenes[target].bgIdx;
    this.bgMixT = -9;
    this.seek(this.TL.cycleInfos[target].start);
    this.playKind('whoosh');
  }

  updateVideoScene(index: number, patch: { title?: string; durationSec?: 15 | 30 | 60; bgIdx?: number; finale?: FinaleAnimation }) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    const sc = this.scenes[index];
    if (!sc) return;
    if (typeof patch.title === 'string') {
      sc.title = patch.title.slice(0, 36);
    }
    let jumpToStart = false;
    if (patch.durationSec && patch.durationSec !== sc.durationSec) {
      const otherTotal = this.totalScenesDuration() - sc.durationSec;
      if (otherTotal + patch.durationSec > MAX_DURATION_SEC) {
        this.toast('Essa alteração ultrapassa o limite de 10 minutos (600s)!');
        return;
      }
      sc.durationSec = patch.durationSec;
      jumpToStart = true;
    }
    if (typeof patch.bgIdx === 'number') {
      sc.bgIdx = clamp(patch.bgIdx, 0, SPR.bgs.length - 1);
      if (this.curCycle() === index) {
        this.bgPrev = -1;
        this.bgCur = sc.bgIdx;
        this.bgMixT = -9;
      }
    }
    if (patch.finale) {
      sc.finale = patch.finale;
    }
    this.buildTimeline(!jumpToStart);
    if (jumpToStart) {
      this.seek(this.TL.cycleInfos[index].start);
    } else {
      this.emit();
    }
  }

  shuffleVideoScene(index: number) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    const sc = this.scenes[index];
    if (!sc) return;
    this.ensureSound();
    const fresh = this.createRandomScene(index, {
      durationSec: sc.durationSec,
      bgIdx: sc.bgIdx,
      finale: sc.finale,
    });
    fresh.id = sc.id;
    fresh.title = sc.title;
    this.scenes[index] = fresh;
    this.buildTimeline();
    this.seek(this.TL.cycleInfos[index].start);
    this.playKind('dice');
    this.toast(`Novo look sorteado na ${sc.title || `Cena ${index + 1}`}! 🎲`);
  }

  shuffleAllScenes() {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    this.ensureSound();
    this.scenes = this.scenes.map((sc, i) => {
      const fresh = this.createRandomScene(i, {
        durationSec: sc.durationSec,
        bgIdx: (this.App.bgStart + i) % SPR.bgs.length,
      });
      fresh.id = sc.id;
      fresh.title = sc.title;
      return fresh;
    });
    this.buildTimeline();
    this.bgPrev = -1;
    this.bgCur = this.scenes[0].bgIdx;
    this.bgMixT = -9;
    this.seek(0);
    this.playKind('success');
    this.toast('Todas as cenas ganharam novos cenários e looks! 🎉');
  }

  seek(t: number) {
    if (!this.TL) return;
    this.App.t = clamp(t, 0, this.TL.duration);
    this.evIdx = 0;
    while (this.evIdx < this.TL.events.length && this.TL.events[this.evIdx].t <= this.App.t) this.evIdx++;
    this.emit();
  }

  nextBoundary(t: number): number | null {
    if (!this.TL) return null;
    for (let i = 0; i < this.TL.bounds.length; i++) if (this.TL.bounds[i] > t + 0.02) return this.TL.bounds[i];
    return null;
  }

  prevBoundary(t: number): number {
    if (!this.TL) return 0;
    let r = 0;
    for (let i = 0; i < this.TL.bounds.length; i++) {
      if (this.TL.bounds[i] < t - 0.35) r = this.TL.bounds[i];
      else break;
    }
    return r;
  }

  setPlaying(v: boolean) {
    this.App.playing = v;
    this.syncMusic();
    this.emit();
  }

  setAuto(v: boolean) {
    this.App.auto = v;
    this.toast(v ? 'Modo automático: o show toca sem parar 🔁' : 'Modo manual: pausa a cada cena ✋');
    this.emit();
  }

  setStageFormat(fmt: StageFormat) {
    if (this.App.recording || this.App.exportBusy || this.App.stageFormat === fmt) return;
    this.ensureSound();
    this.App.stageFormat = fmt;
    if (this.canvas) {
      this.canvas.width = fmt === 'youtube_16_9' ? YT_W : W;
      this.canvas.height = fmt === 'youtube_16_9' ? YT_H : H;
    }
    this.buildTimeline();
    this.seek(0);
    this.playKind('sparkle');
    this.toast(fmt === 'youtube_16_9' ? 'Layout YouTube 1920×1080 · Trio Aleatório! 📺' : 'Layout Shorts 9:16 (1080×1920) 📱');
    this.emit();
  }

  setActiveTrioSlot(slotIdx: number) {
    this.App.activeTrioSlot = clamp(slotIdx, 0, 2);
    this.emit();
  }

  setTrioChar(slotIdx: number, charIdx: number) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    const s = clamp(slotIdx, 0, 2);
    const ch = clamp(charIdx, 0, CHARS.length - 1);
    this.ensureSound();
    this.App.trioChars[s] = ch;
    const c = this.curCycle();
    this.scenes[c].trioCombos[s].char = ch;
    this.TL.trioCombos[c][s].char = ch;
    this.giggleBursts.push({ t0: this.ambient, x: TRIO_DOLL_X[s], y: 600, n: 16, kind: 'confetti', seed: Math.floor(this.ambient * 89) + s });
    this.playKind('sparkle');
    this.toast(`Boneca ${s + 1}: ${CHARS[ch].name} ${CHARS[ch].emoji}`);
    this.emit();
  }

  shuffleTrio() {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    this.ensureSound();
    const c = this.curCycle();
    const curChars: [number, number, number] = [
      this.scenes[c].trioCombos[0].char,
      this.scenes[c].trioCombos[1].char,
      this.scenes[c].trioCombos[2].char,
    ];
    const { trioCombos, trioRounds } = this.buildRandomTrioForScene(curChars);
    this.scenes[c].trioCombos = trioCombos;
    this.scenes[c].trioRounds = trioRounds;
    this.buildTimeline(true);
    TRIO_DOLL_X.forEach((dx, idx) => {
      this.giggleBursts.push({ t0: this.ambient, x: dx, y: 540, n: 14, kind: 'confetti', seed: Math.floor(this.ambient * 77) + idx * 17 });
    });
    this.playKind('dice');
    this.toast('Novo sorteio dos 3 objetos para as 3 bonecas! 🎲✨');
    this.emit();
  }

  jumpToScene(sceneIdx: number) {
    if (this.App.recording || !this.TL) return;
    this.ensureSound();
    const c = this.curCycle();
    const info = this.TL.cycleInfos[c];
    this.seek(info.start + info.mode.bounds[sceneIdx]);
  }

  stepNext() {
    if (this.App.recording || !this.TL) return;
    this.ensureSound();
    const b = this.nextBoundary(this.App.t);
    this.seek(b == null ? this.TL.duration - 0.001 : Math.min(b, this.TL.duration - 0.001));
  }

  stepPrev() {
    if (this.App.recording) return;
    this.ensureSound();
    this.seek(this.prevBoundary(this.App.t));
  }

  restart() {
    this.ensureSound();
    this.seek(0);
    this.resetMusic();
    this.setPlaying(true);
    this.toast('Do começo! ✂️');
  }

  setChar(idx: number, quiet?: boolean) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    if (this.App.stageFormat === 'youtube_16_9') {
      this.setTrioChar(this.App.activeTrioSlot, idx);
      return;
    }
    const c = this.curCycle();
    const old = this.curCombo();
    if (old.char === idx) return;
    this.ensureSound();
    this.charPop = this.ambient;
    const nc = { ...old, char: idx };
    this.scenes[c].combo = nc;
    this.TL.combos[c] = nc;
    this.giggleBursts.push({ t0: this.ambient, x: 540, y: 980, n: 20, kind: 'confetti', seed: Math.floor(this.ambient * 89) + 11 });
    this.playKind('sparkle');
    if (!quiet) this.toast(`Personagem: ${CHARS[idx].name} ${CHARS[idx].emoji}`);
    this.emit();
  }

  setPose(pose: DollPose, quiet?: boolean) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    this.ensureSound();
    const c = this.curCycle();
    const meta = DOLL_POSES.find((p) => p.id === pose) || DOLL_POSES[0];
    if (this.App.stageFormat === 'youtube_16_9') {
      const s = this.App.activeTrioSlot;
      const prev = this.TL.trioCombos[c][s];
      const nc: Combo = { ...prev, pose };
      this.scenes[c].trioCombos[s] = nc;
      this.TL.trioCombos[c][s] = nc;
      this.giggleBursts.push({ t0: this.ambient, x: TRIO_DOLL_X[s], y: 580, n: 12, kind: 'spark', seed: Math.floor(this.ambient * 83) + s });
      this.playKind('sparkle');
      if (!quiet) this.toast(`Boneca ${s + 1} · Pose: ${meta.label} ${meta.emoji}`);
      this.emit();
      return;
    }
    const old = this.curCombo();
    const nc: Combo = { ...old, pose };
    this.scenes[c].combo = nc;
    this.TL.combos[c] = nc;
    this.giggleBursts.push({ t0: this.ambient, x: 540, y: 840, n: 14, kind: 'spark', seed: Math.floor(this.ambient * 83) + 5 });
    this.playKind('sparkle');
    if (!quiet) this.toast(`Pose: ${meta.label} ${meta.emoji}`);
    this.emit();
  }

  setFinale(finale: FinaleAnimation, quiet?: boolean) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    this.ensureSound();
    const c = this.curCycle();
    const sc = this.scenes[c];
    if (!sc) return;
    sc.finale = finale;
    const info = this.TL.cycleInfos[c];
    const finaleStart = info ? info.mode.bounds[6] : 48;
    const lt = this.App.t - (info ? info.start : 0);
    if (!quiet && lt < finaleStart) {
      this.seek((info ? info.start : 0) + finaleStart + 0.35);
    }
    const meta = FINALE_ANIMATIONS.find((f) => f.id === finale) || FINALE_ANIMATIONS[0];
    if (this.App.stageFormat === 'youtube_16_9') {
      TRIO_DOLL_X.forEach((dx, idx) => {
        this.giggleBursts.push({ t0: this.ambient, x: dx, y: 520, n: 12, kind: 'confetti', seed: Math.floor(this.ambient * 97) + idx * 13 });
      });
    } else {
      this.giggleBursts.push({ t0: this.ambient, x: 540, y: 780, n: 18, kind: 'confetti', seed: Math.floor(this.ambient * 97) + 9 });
    }
    this.playKind('success');
    if (!quiet) this.toast(`Final: ${meta.label} ${meta.emoji}`);
    this.emit();
  }

  applyPick(cat: 'hair' | GarmentCategory, idx: number) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    this.ensureSound();
    const c = this.curCycle();
    if (this.App.stageFormat === 'youtube_16_9') {
      const s = this.App.activeTrioSlot;
      const old = this.TL.trioCombos[c][s];
      if (old[cat] === idx) return;
      const nc = { ...old, [cat]: idx };
      this.scenes[c].trioCombos[s] = nc;
      this.syncTrioRoundsForScene(this.scenes[c]);
      this.TL.trioCombos[c][s] = nc;
      this.TL.trioRounds[c] = this.scenes[c].trioRounds.map((r) => ({ ...r }));
      this.giggleBursts.push({ t0: this.ambient, x: TRIO_DOLL_X[s], y: 540, n: 10, kind: 'spark', seed: Math.floor(this.ambient * 63) + s });
      this.playKind('whoosh');
      this.emit();
      return;
    }
    const old = this.curCombo();
    if (old[cat] === idx) return;
    if (cat === 'acc' && !this.accOk(idx, old.hair, old.top)) {
      this.toast('Esse extra não encaixa nesse cabelo/blusa — tente outro ❄');
      return;
    }
    const nc = { ...old, [cat]: idx };
    const ok = this.allowedAcc(nc.hair, nc.top);
    if (ok.indexOf(nc.acc) < 0) nc.acc = ok[0];
    this.commitCombo(c, nc, old);
    this.playKind('whoosh');
    this.emit();
  }

  commitCombo(c: number, nc: Combo, old: Combo) {
    if (!this.TL) return;
    this.scenes[c].combo = { ...nc };
    this.TL.combos[c] = nc;
    const st = this.evaluate(this.App.t);
    const changed: [string, number, number][] = [];
    if (nc.hair !== old.hair) changed.push(['hair', old.hair, nc.hair]);
    if (nc.top !== old.top) changed.push(['top', old.top, nc.top]);
    if (nc.bot !== old.bot) changed.push(['bot', old.bot, nc.bot]);
    if (nc.shoe !== old.shoe) {
      changed.push(['shL', old.shoe, nc.shoe]);
      changed.push(['shR', old.shoe, nc.shoe]);
    }
    if (nc.acc !== old.acc) changed.push(['acc', old.acc, nc.acc]);
    changed.forEach((ch) => {
      const p = st.pieces[ch[0]];
      if (p && p.mode === 'on') {
        this.swaps.push({ slot: ch[0], oldIdx: ch[1], newIdx: ch[2], t0: this.ambient, dur: 1.05, done: false });
      }
    });
  }

  setBg(idx: number) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    this.ensureSound();
    const safeIdx = clamp(idx, 0, Math.max(0, SPR.bgs.length - 1));
    const c = this.curCycle();
    this.scenes[c].bgIdx = safeIdx;
    this.TL.bgs[c] = safeIdx;
    this.bgPrev = -1;
    this.bgCur = safeIdx;
    this.bgMixT = -9;
    this.playKind('sparkle');
    this.toast(`Cenário: ${BG_NAMES[safeIdx] || BG_NAMES[0]} 🖼️`);
    this.emit();
  }

  getThemedLooks(): ThemedLookPreset[] {
    const findName = (list: { name: string }[], target: string) => {
      const exact = list.findIndex((x) => x.name.toLowerCase() === target.toLowerCase());
      if (exact >= 0) return exact;
      const partial = list.findIndex((x) => x.name.toLowerCase().includes(target.toLowerCase()));
      return partial >= 0 ? partial : 0;
    };
    const findChar = (target: string) => {
      const idx = CHARS.findIndex((x) => x.name.toLowerCase() === target.toLowerCase());
      return idx >= 0 ? idx : 0;
    };
    return THEMED_LOOK_SPECS.map((s) => ({
      id: s.id,
      name: s.name,
      emoji: s.emoji,
      theme: s.theme,
      accent: s.accent,
      char: findChar(s.charName),
      hair: findName(SPR.hair, s.hairName),
      top: findName(SPR.tops, s.topName),
      bot: findName(SPR.bots, s.botName),
      shoe: findName(SPR.shoes, s.shoeName),
      acc: findName(SPR.acc, s.accName),
      pose: s.pose,
    }));
  }

  applyThemedLook(lookId: string) {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    const look = this.getThemedLooks().find((l) => l.id === lookId);
    if (!look) return;
    this.ensureSound();
    const c = this.curCycle();
    const nc: Combo = {
      char: look.char,
      hair: look.hair,
      top: look.top,
      bot: look.bot,
      shoe: look.shoe,
      acc: look.acc,
      pose: look.pose,
    };
    if (this.App.stageFormat === 'youtube_16_9') {
      const s = this.App.activeTrioSlot;
      this.scenes[c].trioCombos[s] = nc;
      this.syncTrioRoundsForScene(this.scenes[c]);
      this.TL.trioCombos[c][s] = nc;
      this.TL.trioRounds[c] = this.scenes[c].trioRounds.map((r) => ({ ...r }));
      this.giggleBursts.push({ t0: this.ambient, x: TRIO_DOLL_X[s], y: 520, n: 14, kind: 'confetti', seed: Math.floor(this.ambient * 83) + s });
    } else {
      const old = this.curCombo();
      this.commitCombo(c, nc, old);
      this.giggleBursts.push({ t0: this.ambient, x: 540, y: 740, n: 14, kind: 'confetti', seed: Math.floor(this.ambient * 83) });
    }
    this.playKind('success');
    this.toast(`Look pronto: ${look.name} ${look.emoji}`);
    this.emit();
  }

  randomOutfit(quiet?: boolean) {
    if (this.App.recording || this.App.exportBusy) return;
    if (this.App.stageFormat === 'youtube_16_9') {
      this.shuffleTrio();
      return;
    }
    this.ensureSound();
    const c = this.curCycle();
    const old = this.curCombo();
    const hair = Math.floor(Math.random() * SPR.hair.length);
    const top = Math.floor(Math.random() * SPR.tops.length);
    const ok = this.allowedAcc(hair, top);
    const nc: Combo = {
      ...old,
      hair,
      top,
      bot: Math.floor(Math.random() * SPR.bots.length),
      shoe: Math.floor(Math.random() * SPR.shoes.length),
      acc: ok[Math.floor(Math.random() * ok.length)],
    };
    this.commitCombo(c, nc, old);
    this.playKind('dice');
    this.giggleBursts.push({ t0: this.ambient, x: 540, y: 820, seed: Math.floor(this.ambient * 97) + 3 });
    if (!quiet) this.toast('Look surpresa! 🎲✨');
    this.emit();
  }

  changeClothes() {
    if (this.App.recording || this.App.exportBusy) return;
    if (this.App.stageFormat === 'youtube_16_9') {
      this.shuffleTrio();
      return;
    }
    this.ensureSound();
    this.lastClothesIdx = (this.lastClothesIdx + 1) % SPR.tops.length;
    const c = this.curCycle();
    const old = this.curCombo();
    const top = (old.top + 1) % SPR.tops.length;
    const bot = (old.bot + 1) % SPR.bots.length;
    const shoe = (old.shoe + 1) % SPR.shoes.length;
    const ok = this.allowedAcc(old.hair, top);
    const acc = ok[Math.floor(Math.random() * ok.length)];
    const nc: Combo = { ...old, top, bot, shoe, acc };
    this.commitCombo(c, nc, old);
    this.playKind('whoosh');
    this.toast('Roupa nova no cabide! 🧶');
    this.emit();
  }

  surpriseAll() {
    if (this.App.recording || this.App.exportBusy || !this.TL) return;
    this.ensureSound();
    const c = this.curCycle();
    if (this.App.stageFormat === 'youtube_16_9') {
      const pool = Array.from({ length: CHARS.length }, (_, i) => i).sort(() => Math.random() - 0.5);
      const trioChars: [number, number, number] = [pool[0], pool[1], pool[2]];
      this.App.trioChars = trioChars;
      const { trioCombos, trioRounds } = this.buildRandomTrioForScene(trioChars);
      this.scenes[c].trioCombos = trioCombos;
      this.scenes[c].trioRounds = trioRounds;
      const nb = Math.floor(Math.random() * SPR.bgs.length);
      this.scenes[c].bgIdx = nb;
      this.buildTimeline(true);
      this.playKind('success');
      this.toast('Surpresa total no Trio! 🎉✨');
      this.emit();
      return;
    }
    const ci = Math.floor(Math.random() * CHARS.length);
    if (ci !== this.curCombo().char) this.setChar(ci, true);
    this.randomOutfit(true);
    const nb = Math.floor(Math.random() * SPR.bgs.length);
    this.scenes[c].bgIdx = nb;
    this.TL.bgs[c] = nb;
    this.playKind('success');
    this.toast('Surpresa total! 🎉✨');
    this.emit();
  }

  handleStageClick(normX: number) {
    if (this.App.recording || this.App.exportBusy) return;
    if (this.App.stageFormat === 'youtube_16_9') {
      this.ensureSound();
      const slot = normX < 0.34 ? 0 : normX < 0.67 ? 1 : 2;
      this.App.activeTrioSlot = slot;
      this.giggleT0 = this.ambient;
      this.giggleBursts.push({ t0: this.ambient, x: TRIO_DOLL_X[slot], y: 470, n: 12, kind: 'hearts', seed: Math.floor(this.ambient * 100) + slot });
      this.playKind('giggle');
      this.emit();
      return;
    }
    this.tickle();
  }

  tickle() {
    if (this.App.recording || this.App.exportBusy) return;
    this.ensureSound();
    this.giggleT0 = this.ambient;
    this.giggleBursts.push({ t0: this.ambient, x: 540, y: 680, seed: Math.floor(this.ambient * 100) + 7 });
    this.playKind('giggle');
  }

  setFx(partial: Partial<FxSettings>) {
    Object.assign(this.FX, partial);
  }

  setDuration(dur: number) {
    if (this.App.recording || this.App.exportBusy) return;
    this.ensureScenesInitialized();
    if (dur <= 60) {
      const d = (dur === 15 || dur === 30 ? dur : 60) as 15 | 30 | 60;
      this.scenes = [{ ...this.scenes[0], durationSec: d }];
      this.buildTimeline();
      this.seek(0);
      this.bgCur = this.TL!.bgs[0];
      this.bgPrev = -1;
      this.bgMixT = -9;
      this.emit();
      return;
    }
    const targetScenes = clamp(Math.round(dur / 60), 1, MAX_SCENES);
    this.generateMultiScenes(targetScenes, 60);
  }

  setFps(fps: number) {
    this.App.fps = fps;
    this.emit();
  }

  setVidOptions(vidScene: 'atual' | 'trocar', vidLook: 'atual' | 'trocar') {
    this.App.vidScene = vidScene;
    this.App.vidLook = vidLook;
    this.emit();
  }

  // ============ Evaluate & Render ============
  evaluate(t: number) {
    const TL = this.TL!;
    const c = this.cycleIndexAt(t);
    const info = TL.cycleInfos[c];
    const M = info.mode;
    const lt = t - info.start;
    const combo = TL.combos[c];
    const ch = TL.choices[c];
    const st: {
      cycle: number;
      lt: number;
      combo: Combo;
      bg: number;
      last: boolean;
      scene: number;
      sceneT: number;
      pieces: Record<string, { mode: string; x: number; y: number; rot: number; scale: number; alpha: number; age: number; p: number }>;
      previews: { slot: string; idx: number; x: number; y: number; scale: number; alpha: number; ring: number; ok: number; label: string }[];
      tags: { x: number; y: number; text: string }[];
      bursts: { age: number; kind: string; x: number; y: number; n: number; seed: number }[];
      names: Record<string, string>;
      cards: Record<string, { x: number; y: number; scale: number; rot: number }>;
      doll: { armL: number; armR: number; legL: number; legR: number; tilt: number; jump: number; squash: number; sx: number; rot: number; pop: number; alpha: number; happy: number; wink: number; mouth: string };
    } = {
      cycle: c,
      lt,
      combo,
      bg: TL.bgs[c],
      last: c === TL.cycles - 1,
      scene: 0,
      sceneT: lt,
      pieces: {},
      previews: [],
      tags: [],
      bursts: [],
      names: {
        hair: SPR.hair[combo.hair]?.name || '',
        top: SPR.tops[combo.top]?.name || '',
        bot: SPR.bots[combo.bot]?.name || '',
        shL: SPR.shoes[combo.shoe]?.name || '',
        shR: SPR.shoes[combo.shoe]?.name || '',
        acc: SPR.acc[combo.acc]?.name || '',
      },
      cards: {},
      doll: { armL: 7, armR: 7, legL: 0, legR: 0, tilt: 0, jump: 0, squash: 1, sx: 1, rot: 0, pop: 1, alpha: 1, happy: 0, wink: 0, mouth: 'smile' },
    };

    for (let i = 0; i < 7; i++) if (lt >= M.bounds[i]) st.scene = i;
    st.sceneT = lt - M.bounds[st.scene];

    const addBurst = (t0: number, kind: string, x: number, y: number, n: number, seed: number) => {
      const a = lt - t0;
      if (a >= 0 && a <= 1.6) st.bursts.push({ age: a, kind, x, y, n, seed });
    };

    const namesOf = (slot: string) => {
      if (slot === 'hair') return SPR.hair.map((x) => x.name);
      if (slot === 'top') return SPR.tops.map((x) => x.name);
      if (slot === 'bot') return SPR.bots.map((x) => x.name);
      if (slot === 'shoe') return SPR.shoes.map((x) => x.name);
      return SPR.acc.map((x) => x.name);
    };

    const addCards = (slot: string, pv: { a?: number; b?: number } | null, pairRaw: number[], chosen: number, until: number) => {
      if (!M.pv || !pv || pv.a == null || pv.b == null || lt < pv.a || lt >= until) return;
      const list = namesOf(slot);
      let pair = pairRaw.slice();
      if (pair.indexOf(chosen) < 0) pair = [pair[0] === chosen ? (chosen + 1) % list.length : pair[0], chosen];
      const cp = CARD_POS[slot];
      const inP = bO(clamp((lt - pv.a) / 0.6, 0, 1));
      const fl = lt >= pv.b - 0.9 && lt < pv.b ? Math.floor((lt - (pv.b - 0.9)) * 7) % 2 : -1;
      for (let k = 0; k < pair.length; k++) {
        const idx = clamp(pair[k], 0, list.length - 1);
        const side = pair.length === 1 ? 0 : k;
        let alpha = inP;
        const x = cp[0][side];
        let y = cp[1] + Math.sin((lt - pv.a) * 2 + k * 2) * 8;
        const scale = cp[2] * inP;
        let ring = 0;
        let ok = 0;
        if (fl >= 0 && fl === k) ring = 0.9;
        if (lt >= pv.b) {
          if (idx !== chosen) {
            const q = clamp((lt - pv.b) / 0.5, 0, 1);
            alpha *= 1 - q;
            y -= q * 60;
          } else {
            ring = clamp((lt - pv.b) / 0.25, 0, 1);
            ok = 1;
          }
        }
        if (alpha > 0.01) st.previews.push({ slot, idx, x, y, scale, alpha, ring, ok, label: list[idx] });
        if (idx === chosen) st.cards[slot] = { x: cp[0][side], y: cp[1], scale: cp[2], rot: side === 0 ? -5 : 5 };
      }
    };

    const pieceCalc = (slot: string, win: { f0: number; f1: number } | null, idx: number) => {
      const cfg = SLOTS[slot];
      const anchor = cfg.anchorFn ? cfg.anchorFn(idx) : cfg.anchor;
      const r = { mode: 'hidden', x: anchor[0], y: anchor[1], rot: 0, scale: 1, alpha: 1, age: 99, p: 0 };
      st.pieces[slot] = r;
      const out0 = M.outro != null && !st.last ? M.outro + cfg.outOrder * 0.28 : null;
      if (out0 != null && lt >= out0) {
        const p = clamp((lt - out0) / 0.95, 0, 1);
        if (p >= 1) {
          r.mode = 'hidden';
          return;
        }
        const e = eI(p);
        r.mode = 'out';
        r.x = lerp(anchor[0], cfg.exit[0], e);
        r.y = lerp(anchor[1], cfg.exit[1], e);
        r.rot = lerp(0, cfg.exitRot, e);
        r.alpha = 1 - p;
        return;
      }
      if (!win || lt < win.f0) return;
      if (lt < win.f1) {
        const p = (lt - win.f0) / (win.f1 - win.f0);
        const e = eIO(p);
        const q = 1 - e;
        let fx = cfg.from[0];
        let fy = cfg.from[1];
        let fr = cfg.fromRot;
        let fs = cfg.fromScale;
        const card = st.cards[slot];
        if (card && M.pv && slot !== 'shL' && slot !== 'shR') {
          fx = card.x;
          fy = card.y;
          fs = card.scale;
          fr = card.rot;
        }
        const cx = (fx + anchor[0]) / 2 + cfg.arc[0];
        const cy = (fy + anchor[1]) / 2 + cfg.arc[1];
        r.mode = 'fly';
        r.p = p;
        r.x = q * q * fx + 2 * q * e * cx + e * e * anchor[0];
        r.y = q * q * fy + 2 * q * e * cy + e * e * anchor[1];
        r.rot = lerp(fr, 0, eO(p)) + (cfg.twirl ? Math.sin(p * Math.PI) * cfg.twirl : 0);
        r.scale = lerp(fs, 1, bO(p));
        if (slot === 'top' || slot === 'bot') st.tags.push({ x: r.x, y: r.y + 235, text: st.names[slot] });
        return;
      }
      r.mode = 'on';
      r.age = lt - win.f1;
      addBurst(win.f1, 'spark', anchor[0], anchor[1] - (slot === 'hair' ? 130 : 0), slot === 'shL' || slot === 'shR' ? 8 : 14, st.cycle * 97 + cfg.outOrder * 13 + 5);
    };

    addCards('hair', M.hair, ch.hair.pair, combo.hair, M.hair.f0);
    addCards('top', M.top, ch.top.pair, combo.top, M.top.f0);
    addCards('bot', M.bot, ch.bot.pair, combo.bot, M.bot.f0);
    addCards('shoe', M.shoe, ch.shoe.pair, combo.shoe, M.shL.f0);
    addCards('acc', M.acc, ch.acc.pair, combo.acc, M.acc.f0);

    pieceCalc('hair', M.hair, combo.hair);
    pieceCalc('top', M.top, combo.top);
    pieceCalc('bot', M.bot, combo.bot);
    pieceCalc('shL', M.shL, combo.shoe);
    pieceCalc('shR', M.shR, combo.shoe);
    pieceCalc('acc', M.acc, combo.acc);

    const d = st.doll;
    if (c === 0) {
      const p = clamp((lt - M.pop[0]) / (M.pop[1] - M.pop[0]), 0, 1);
      d.pop = 0.5 + 0.5 * bO(p);
      d.alpha = clamp(p * 2.2, 0, 1);
    }
    let raise = 0;
    [M.top, M.bot, M.acc].forEach((w) => {
      raise = Math.max(raise, trap(lt, w.f0 - 0.55, w.f1 - 0.12, 0.45));
    });
    d.armL = 7 + raise * 46;
    d.armR = 7 + raise * 46;
    if (M.wave) {
      const wv = trap(lt, M.wave[0], M.wave[1], 0.4);
      d.armR += wv * (140 + Math.sin(lt * 9) * 13);
      d.happy = Math.max(d.happy, wv * 0.7);
    }
    if (M.outro != null && !st.last) {
      const wv = trap(lt, M.outro + 0.5, M.len - 0.3, 0.4);
      d.armR += wv * (140 + Math.sin(lt * 9) * 13);
    }
    if (M.kicks) {
      d.legL += pul(lt, M.kicks[0], 0.5) * 14;
      d.legR += pul(lt, M.kicks[1], 0.5) * 14;
    }
    if (M.toes) d.jump -= pul(lt, M.toes[0], 0.3) * 15 + pul(lt, M.toes[0] + 0.42, 0.3) * 15;
    if (M.adm) {
      const a = trap(lt, M.adm[0], M.adm[1], 0.8);
      d.tilt += a * Math.sin((lt - M.adm[0]) * 1.6) * 6;
      d.armL += a * 10;
      d.armR += a * 10;
      d.happy = Math.max(d.happy, a * 0.8);
      addBurst(M.adm[0] + 0.8, 'hearts', 540, 700, 7, c * 31 + 1);
      addBurst(M.adm[0] + 1.6, 'hearts', 620, 760, 6, c * 31 + 2);
    }
    d.jump -= pul(lt, M.hop, 0.55) * 52 + pul(lt, M.hop + 0.7, 0.55) * 40;
    d.squash = 1 - pul(lt, M.hop + 0.5, 0.2) * 0.05 - pul(lt, M.hop + 1.2, 0.2) * 0.05;
    addBurst(M.hop + 0.15, 'hearts', 540, 720, 9, c * 31 + 3);
    const sp = clamp((lt - M.spin[0]) / (M.spin[1] - M.spin[0]), 0, 1);
    if (sp > 0 && sp < 1) {
      const a = eIO(sp) * TAU;
      let sx = Math.cos(a);
      if (Math.abs(sx) < 0.08) sx = 0.08 * (sx < 0 ? -1 : 1);
      d.sx = sx;
      d.rot = Math.sin(a) * 3;
      d.jump -= Math.sin(Math.PI * sp) * 44;
      d.mouth = 'o';
    }
    addBurst(M.spin[0] + 0.1, 'confetti', 540, 1000, 22, c * 31 + 4);
    addBurst(M.spin[1], 'confetti', 540, 950, 26, c * 31 + 5);
    addBurst(M.spin[1] + 0.15, 'hearts', 540, 680, 10, c * 31 + 6);
    addBurst(M.shR.f1 + 1.2, 'glint', 492, 1440, 5, c * 31 + 7);
    addBurst(M.shR.f1 + 1.7, 'glint', 588, 1440, 5, c * 31 + 8);
    [M.hair, M.top, M.bot, M.shL, M.shR, M.acc].forEach((w) => {
      const a = lt - w.f1;
      if (a >= 0 && a < 1.1) d.happy = Math.max(d.happy, 1 - a / 1.1);
    });
    if (lt >= M.spin[1]) d.happy = Math.max(d.happy, 0.85);
    if (lt >= M.wink && lt < M.wink + 0.4) d.wink = 1;
    return st;
  }

  private flyOf(cat: string, idx: number): SpriteObj {
    if (cat === 'hair') return SPR.hair[idx].fly;
    if (cat === 'top') return SPR.tops[idx].fly;
    if (cat === 'bot') return SPR.bots[idx].fly;
    if (cat === 'shoe' || cat === 'shL' || cat === 'shR') return SPR.shoes[idx].fly;
    return SPR.acc[idx].fly;
  }

  private idxOf(cb: Combo, slot: string): number {
    if (slot === 'hair') return cb.hair;
    if (slot === 'top') return cb.top;
    if (slot === 'bot') return cb.bot;
    if (slot === 'shL' || slot === 'shR') return cb.shoe;
    return cb.acc;
  }

  private settle(age: number, amp: number) {
    if (age > 1.4 || age < 0) return { rot: 0, s: 1 };
    const e = Math.exp(-age * 3.2);
    return { rot: Math.sin(age * 15) * amp * e, s: 1 + Math.sin(age * 17) * 0.08 * e };
  }

  private swapActive(slot: string) {
    for (let i = 0; i < this.swaps.length; i++) if (this.swaps[i].slot === slot) return true;
    return false;
  }

  private applyPoseAnimation(
    dd: { armL: number; armR: number; legL: number; legR: number; tilt: number; jump: number; squash: number; sx: number; rot: number; pop: number; alpha: number; happy: number; wink: number; mouth: string },
    env: { tilt: number; bob: number; legSway: number; breathe: number; swayL: number; swayR: number; gig: number },
    pose: DollPose | undefined,
    amb: number,
    seedOffset = 0
  ) {
    if (!pose || pose === 'default') return;

    if (pose === 'twirling') {
      const a = (amb * 2.35 + seedOffset) % TAU;
      let sx = Math.cos(a);
      if (Math.abs(sx) < 0.1) sx = 0.1 * (sx < 0 ? -1 : 1);
      dd.sx = sx;
      dd.rot = Math.sin(a) * 4.5;
      dd.armL = 68 + Math.sin(amb * 3.1 + seedOffset) * 12;
      dd.armR = 68 + Math.cos(amb * 3.1 + seedOffset) * 12;
      dd.legL = -6 + Math.sin(a) * 8;
      dd.legR = 6 - Math.sin(a) * 8;
      dd.jump -= 16 + Math.abs(Math.sin(amb * 2.35 + seedOffset)) * 18;
      dd.happy = Math.max(dd.happy, 0.85);
      env.tilt = Math.sin(a) * 4;
      env.swayL = 0;
      env.swayR = 0;
    } else if (pose === 'waving') {
      dd.armR = 142 + Math.sin(amb * 7.2 + seedOffset) * 17;
      dd.armL = 16 + Math.sin(amb * 2.2 + seedOffset) * 4;
      dd.legL = -4;
      dd.legR = 8;
      env.tilt = 6 + Math.sin(amb * 3.6 + seedOffset) * 3;
      env.swayR = 0;
      dd.happy = Math.max(dd.happy, 0.88);
      if (Math.sin(amb * 1.4 + seedOffset) > 0.72) dd.wink = 1;
    } else if (pose === 'cocoa') {
      const sip = Math.sin(amb * 1.85 + seedOffset);
      dd.armR = 104 + sip * 9;
      dd.armL = 15 + Math.sin(amb * 1.3 + seedOffset) * 3;
      dd.legL = -3;
      dd.legR = 4;
      env.tilt = 8 + sip * 2.5;
      env.swayR = 0;
      dd.happy = Math.max(dd.happy, sip > 0.45 ? 0.78 : 0.62);
    } else if (pose === 'ballet') {
      const sway = Math.sin(amb * 2.1 + seedOffset);
      dd.armL = 114 + sway * 7;
      dd.armR = 122 - sway * 7;
      dd.legL = -4;
      dd.legR = 26 + sway * 5;
      dd.jump -= 22 + Math.abs(sway) * 8;
      env.tilt = -5 + sway * 3;
      env.legSway = 0;
      dd.happy = Math.max(dd.happy, 0.8);
    } else if (pose === 'curtsy') {
      const dip = 0.5 + 0.5 * Math.sin(amb * 1.9 + seedOffset);
      dd.armL = 44 + dip * 12;
      dd.armR = 44 + dip * 12;
      dd.legL = -10 - dip * 6;
      dd.legR = 14 + dip * 6;
      dd.jump += 10 + dip * 14;
      dd.squash = 1 - dip * 0.045;
      env.tilt = 6 + dip * 4;
      env.legSway = 0;
      dd.happy = Math.max(dd.happy, 0.85);
    } else if (pose === 'stargazing') {
      const dream = Math.sin(amb * 1.5 + seedOffset);
      dd.armL = 126 + dream * 5;
      dd.armR = 126 - dream * 5;
      dd.legL = -4;
      dd.legR = 5;
      env.tilt = -11 + dream * 3.5;
      dd.mouth = 'o';
      dd.happy = Math.max(dd.happy, 0.42);
    } else if (pose === 'cheer') {
      const bounce = Math.abs(Math.sin(amb * 4.4 + seedOffset));
      dd.armL = 138 + Math.sin(amb * 6.5 + seedOffset) * 10;
      dd.armR = 138 - Math.sin(amb * 6.5 + seedOffset) * 10;
      dd.legL = 12 + bounce * 6;
      dd.legR = 12 + bounce * 6;
      dd.jump -= bounce * 26;
      dd.squash = 1 - (1 - bounce) * 0.035;
      env.tilt = Math.sin(amb * 3.2 + seedOffset) * 5;
      env.swayL = 0;
      env.swayR = 0;
      dd.happy = 1;
    } else if (pose === 'zombie') {
      const lurch = Math.sin(amb * 2.4 + seedOffset);
      dd.armL = 94 + lurch * 8;
      dd.armR = 88 - lurch * 8;
      dd.legL = lurch * 11;
      dd.legR = -lurch * 11;
      dd.rot = lurch * 7;
      env.tilt = 12 + lurch * 6;
      dd.mouth = 'o';
      dd.happy = 0.2;
    } else if (pose === 'robot') {
      const snap = Math.round(Math.sin(amb * 4.2 + seedOffset) * 2) / 2;
      dd.armL = snap > 0 ? 118 : 42;
      dd.armR = snap < 0 ? 118 : 42;
      dd.legL = snap * 8;
      dd.legR = -snap * 8;
      env.tilt = snap * 9;
      env.swayL = 0;
      env.swayR = 0;
      dd.happy = 0.35;
    } else if (pose === 'chicken') {
      const flap = Math.sin(amb * 9.5 + seedOffset);
      dd.armL = 72 + flap * 42;
      dd.armR = 72 + flap * 42;
      dd.legL = -10 + Math.abs(flap) * 16;
      dd.legR = 10 - Math.abs(flap) * 16;
      dd.jump -= Math.abs(flap) * 24;
      dd.squash = 1 - Math.abs(flap) * 0.05;
      env.tilt = flap * 8;
      dd.mouth = 'o';
      dd.happy = 0.95;
    } else if (pose === 'statue') {
      dd.armL = 132;
      dd.armR = 54;
      dd.legL = -8;
      dd.legR = 18;
      env.tilt = -6;
      env.bob = 0;
      env.swayL = 0;
      env.swayR = 0;
      env.legSway = 0;
      dd.happy = 0.5;
    } else if (pose === 'sneeze') {
      const cyc = (amb * 0.9 + seedOffset) % 1;
      if (cyc < 0.55) {
        env.tilt = -14;
        dd.armL = 62;
        dd.armR = 62;
        dd.mouth = 'o';
        dd.happy = 0.2;
      } else {
        const snap = Math.sin(((cyc - 0.55) / 0.45) * Math.PI);
        env.tilt = 18 * snap;
        dd.jump += 16 * snap;
        dd.squash = 1 - 0.06 * snap;
        dd.armL = 120 * snap;
        dd.armR = 120 * snap;
        dd.wink = 1;
        dd.happy = 0.35;
      }
    } else if (pose === 'sleepwalk') {
      const drift = Math.sin(amb * 1.4 + seedOffset);
      dd.armL = 86 + drift * 6;
      dd.armR = 86 - drift * 6;
      dd.legL = drift * 10;
      dd.legR = -drift * 10;
      env.tilt = 6 + drift * 5;
      dd.wink = 1;
      dd.happy = 0.9;
      dd.mouth = 'o';
    } else if (pose === 'breakdance') {
      const beat = Math.sin(amb * 6.2 + seedOffset);
      dd.rot = beat * 28;
      dd.jump -= 28 + Math.abs(beat) * 26;
      dd.armL = 148 + beat * 24;
      dd.armR = 26 - beat * 24;
      dd.legL = 24 + beat * 24;
      dd.legR = -22 + beat * 24;
      env.tilt = beat * 12;
      dd.happy = 1;
      dd.wink = beat > 0.6 ? 1 : 0;
    } else if (pose === 'ninja') {
      const dash = Math.sin(amb * 7.2 + seedOffset);
      dd.armL = -36 + dash * 8;
      dd.armR = -32 - dash * 8;
      dd.legL = dash * 22;
      dd.legR = -dash * 22;
      env.tilt = 18;
      dd.rot = 6;
      dd.jump -= 10 + Math.abs(dash) * 14;
      dd.happy = 0.7;
    } else if (pose === 'superhero_fly') {
      const hover = Math.sin(amb * 3.0 + seedOffset);
      dd.armL = 28;
      dd.armR = 156;
      dd.legL = -16 + hover * 6;
      dd.legR = 22 - hover * 6;
      dd.rot = 12;
      env.tilt = -8;
      dd.jump -= 36 + hover * 12;
      dd.happy = 0.95;
    } else if (pose === 'flamingo') {
      const bal = Math.sin(amb * 2.4 + seedOffset);
      dd.armL = 118 + bal * 10;
      dd.armR = 118 - bal * 10;
      dd.legL = 0;
      dd.legR = 38;
      env.tilt = bal * 6;
      dd.jump -= 10;
      dd.happy = 0.85;
    } else if (pose === 'shocked') {
      const shake = Math.sin(amb * 14 + seedOffset);
      dd.armL = 134 + shake * 6;
      dd.armR = 134 - shake * 6;
      dd.jump -= 18;
      dd.mouth = 'o';
      dd.happy = 0.15;
    } else if (pose === 'moonwalk') {
      const glide = Math.sin(amb * 3.4 + seedOffset);
      dd.legL = glide * 20;
      dd.legR = -glide * 20;
      dd.armL = 48 - glide * 18;
      dd.armR = 132 + glide * 14;
      env.tilt = -10;
      dd.happy = 0.85;
    } else if (pose === 'karate') {
      const kick = 0.5 + 0.5 * Math.sin(amb * 3.8 + seedOffset);
      dd.armL = 112;
      dd.armR = 72;
      dd.legR = 26 + kick * 24;
      dd.legL = -10;
      dd.jump -= kick * 18;
      env.tilt = -12 * kick;
      dd.mouth = kick > 0.6 ? 'o' : 'smile';
      dd.happy = 0.65;
    } else if (pose === 'crab') {
      const scuttle = Math.sin(amb * 8.0 + seedOffset);
      dd.armL = 98 + scuttle * 18;
      dd.armR = 98 - scuttle * 18;
      dd.legL = -20 + scuttle * 10;
      dd.legR = 20 + scuttle * 10;
      dd.jump += 16 - Math.abs(scuttle) * 14;
      env.tilt = scuttle * 9;
      dd.happy = 0.9;
    } else if (pose === 'dizzy') {
      const spin = Math.sin(amb * 5.6 + seedOffset);
      dd.armL = 82 + spin * 22;
      dd.armR = 82 - spin * 22;
      dd.rot = spin * 12;
      env.tilt = spin * 16;
      dd.mouth = 'o';
      dd.happy = 0.35;
    } else if (pose === 'dab') {
      const pop = Math.sin(amb * 2.8 + seedOffset);
      dd.armL = 148;
      dd.armR = 104;
      dd.legL = -12;
      dd.legR = 14;
      env.tilt = 15 + pop * 3;
      dd.wink = 1;
      dd.happy = 1;
    } else if (pose === 'hula') {
      const hoop = Math.sin(amb * 6.5 + seedOffset);
      dd.armL = 128 + hoop * 12;
      dd.armR = 128 - hoop * 12;
      dd.legL = -10 + hoop * 8;
      dd.legR = 10 + hoop * 8;
      dd.rot = hoop * 8;
      env.tilt = -hoop * 10;
      dd.happy = 0.98;
    } else if (pose === 'opera') {
      const vibrato = Math.sin(amb * 12 + seedOffset);
      dd.armL = 112 + vibrato * 4;
      dd.armR = 126 - vibrato * 4;
      dd.legL = -8;
      dd.legR = 8;
      env.tilt = -10;
      dd.mouth = 'o';
      dd.happy = 0.9;
    } else if (pose === 'frog_jump') {
      const hop = Math.abs(Math.sin(amb * 3.4 + seedOffset));
      dd.armL = 30 + hop * 116;
      dd.armR = 30 + hop * 116;
      dd.legL = -18 * (1 - hop);
      dd.legR = 18 * (1 - hop);
      dd.jump += 24 - hop * 76;
      dd.squash = 1 - (1 - hop) * 0.08;
      dd.mouth = hop > 0.6 ? 'o' : 'smile';
      dd.happy = 1;
    } else if (pose === 'tickle_laugh') {
      const ha = Math.abs(Math.sin(amb * 8.2 + seedOffset));
      dd.armL = 74 + ha * 18;
      dd.armR = 74 + ha * 18;
      dd.jump -= ha * 24;
      dd.squash = 1 - (1 - ha) * 0.05;
      env.tilt = Math.sin(amb * 4.5 + seedOffset) * 11;
      dd.happy = 1;
      dd.mouth = 'o';
    }
  }

  private drawCocoaMug(g: CanvasRenderingContext2D, armR: number, amb: number) {
    // Compute exact screen-space right hand center from shoulder pivot (618, 838)
    const ar = armR * RAD;
    const lx = -28;
    const ly = 232;
    const rx = lx * Math.cos(ar) - ly * Math.sin(ar);
    const ry = lx * Math.sin(ar) + ly * Math.cos(ar);
    const hx = 618 - rx;
    const hy = 838 + ry;

    g.save();
    g.translate(hx, hy - 14);
    g.rotate(-10 * RAD);

    // Mug handle on right side
    g.strokeStyle = '#fff8ee';
    g.lineWidth = 14;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(28, 2, 16, -Math.PI * 0.48, Math.PI * 0.48);
    g.stroke();
    g.strokeStyle = '#c8505a';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(28, 2, 16, -Math.PI * 0.45, Math.PI * 0.45);
    g.stroke();

    // Paper-cut mug body
    const cup = new Path2D();
    cup.moveTo(-30, -24);
    cup.lineTo(30, -24);
    cup.quadraticCurveTo(31, 24, 18, 32);
    cup.quadraticCurveTo(0, 38, -18, 32);
    cup.quadraticCurveTo(-31, 24, -30, -24);
    cup.closePath();
    paper(g, cup, { fill: '#d9535e', border: 9, line: '#703828', lw: 3 });

    // Cream band & heart motif
    g.save();
    g.clip(cup);
    g.fillStyle = '#fff5e4';
    g.fillRect(-34, -6, 68, 18);
    g.fillStyle = '#d9484f';
    g.fill(heart(0, 2, 7.5));
    g.restore();

    // Hot chocolate liquid & whipped cream + marshmallow
    const cocoaTop = ell(0, -24, 28, 8);
    g.fillStyle = '#6f3e26';
    g.fill(cocoaTop);
    g.strokeStyle = '#fff8ee';
    g.lineWidth = 3;
    g.stroke(cocoaTop);

    // Whipped cream puff
    const puff = smooth([
      [-20, -24],
      [-14, -40],
      [-2, -48],
      [12, -41],
      [20, -24],
      [0, -18],
    ]);
    paper(g, puff, { fill: '#fffcf5', border: 4, shadow: false, line: '#8f6852', lw: 2.2 });

    // Mini marshmallow
    const marsh = new Path2D();
    rr(marsh, 6, -42, 14, 12, 4);
    paper(g, marsh, { fill: '#ffe9ec', border: 2, shadow: false, line: '#8f6852', lw: 2 });

    // Animated rising steam wisps
    g.strokeStyle = 'rgba(255, 252, 245, 0.88)';
    g.lineCap = 'round';
    g.lineWidth = 4.2;
    [-12, 0, 11].forEach((sx, i) => {
      const phase = (amb * 0.9 + i * 0.34) % 1;
      const sy0 = -48 - phase * 26;
      const alpha = Math.sin(phase * Math.PI) * 0.85;
      g.save();
      g.globalAlpha = Math.max(0, alpha);
      g.beginPath();
      g.moveTo(sx, sy0);
      g.quadraticCurveTo(sx + Math.sin(amb * 3 + i) * 9, sy0 - 16, sx - Math.cos(amb * 2.5 + i) * 7, sy0 - 34);
      g.stroke();
      g.restore();
    });

    g.restore();
  }

  private renderDoll(st: ReturnType<PaperDollEngine['evaluate']>, amb: number, env: { tilt: number; bob: number; legSway: number; breathe: number; swayL: number; swayR: number; gig: number }) {
    this.renderDollToCtx(this.dollCtx, st.combo, st.pieces, st.doll, amb, env, true);
  }

  private renderDollToCtx(
    g: CanvasRenderingContext2D,
    cb: Combo,
    pieces: Record<string, { mode: string; x: number; y: number; rot: number; scale: number; alpha: number; age: number; p: number }>,
    d: { armL: number; armR: number; legL: number; legR: number; tilt: number; jump: number; squash: number; sx: number; rot: number; pop: number; alpha: number; happy: number; wink: number; mouth: string },
    amb: number,
    env: { tilt: number; bob: number; legSway: number; breathe: number; swayL: number; swayR: number; gig: number },
    checkSwaps: boolean
  ) {
    g.clearRect(0, 0, W, H);
    const CH = CHARS[cb.char] || CHARS[0];
    const CS = CH.spr!;
    const on = (s: string) => Boolean(pieces[s] && pieces[s].mode === 'on' && (!checkSwaps || !this.swapActive(s)));
    const age = (s: string) => (pieces[s] ? pieces[s].age : 99);
    const happy = clamp(d.happy + env.gig, 0, 1);
    const armL = d.armL + env.swayL + env.gig * 16;
    const armR = d.armR + env.swayR + env.gig * 16;
    const legL = d.legL + env.legSway;
    const legR = d.legR - env.legSway;
    const acc = SPR.acc[cb.acc];
    const headX = () => {
      g.translate(540, 790);
      g.rotate(env.tilt * RAD);
      g.translate(-540, -790);
    };
    const hairRot = env.tilt + Math.sin(amb * 1.1) * 0.8;

    if (on('hair') && SPR.hair[cb.hair]) {
      g.save();
      headX();
      const w = this.settle(age('hair'), 3.5);
      ds(g, SPR.hair[cb.hair].back, 540, 555 + env.bob, { rot: w.rot + hairRot, scale: w.s });
      g.restore();
    }
    if (on('acc') && acc && acc.behind) {
      const w = this.settle(age('acc'), 3);
      const isWing = acc.type === 'fairy_wings' || acc.type === 'angel_wings' || acc.type === 'butterfly_wings';
      const flutter = isWing ? 0.94 + Math.sin(amb * 5.2) * 0.06 : 1;
      ds(g, acc.main, acc.anchor[0], acc.anchor[1] + env.bob * 0.35, {
        rot: w.rot + Math.sin(amb * 2.1) * (isWing ? 2.2 : 1.2),
        sx: w.s * flutter,
        sy: w.s,
      });
    }
    [-1, 1].forEach((s) => {
      const ang = s < 0 ? armL : armR;
      g.save();
      g.translate(s < 0 ? 462 : 618, 838);
      if (s > 0) g.scale(-1, 1);
      g.rotate(ang * RAD);
      ds(g, CS.arm, 0, 0);
      if (on('top') && SPR.tops[cb.top]) {
        const w = this.settle(age('top'), 2.5);
        ds(g, SPR.tops[cb.top].sleeve, 0, 0, { scale: w.s });
      }
      if (on('acc') && acc && acc.type === 'mittens') {
        const w = this.settle(age('acc'), 3);
        ds(g, acc.main, -28, 222, { scale: w.s });
      }
      g.restore();
    });
    [-1, 1].forEach((s) => {
      const ang = s < 0 ? legL : legR;
      const slot = s < 0 ? 'shL' : 'shR';
      g.save();
      g.translate(s < 0 ? 508 : 572, 1128);
      if (s > 0) g.scale(-1, 1);
      g.rotate(ang * RAD);
      ds(g, CS.leg, 0, 0);
      const B = SPR.bots[cb.bot];
      if (on('bot') && B && B.legPart) {
        const w = this.settle(age('bot'), 2);
        ds(g, B.legPart, 0, 0, { rot: w.rot * 0.5, scale: w.s });
      }
      if (on(slot) && SPR.shoes[cb.shoe]) {
        const w = this.settle(age(slot), 3);
        ds(g, SPR.shoes[cb.shoe].boot, -16, 352, { rot: w.rot, scale: w.s });
      }
      g.restore();
    });
    ds(g, CS.body, 540, 800, { sy: env.breathe });
    const topCut = SPR.tops[cb.top]?.blueprint?.cut;
    const isWearingDress =
      on('top') &&
      typeof topCut === 'string' &&
      (topCut.startsWith('dress_') ||
        topCut === 'witch_dress' ||
        topCut === 'fairy_dress' ||
        topCut === 'cupcake_dress' ||
        topCut === 'christmas_dress' ||
        topCut === 'caipira_dress' ||
        topCut === 'ice_crystal_dress' ||
        topCut === 'vampire_dress' ||
        topCut === 'popstar_dress');
    if (on('bot') && SPR.bots[cb.bot] && !isWearingDress) {
      const a = age('bot');
      const w = this.settle(a, 4);
      const fab = Math.sin(a * 7) * 3 * Math.exp(-a * 1.1) + Math.sin(amb * 1.2) * 0.5;
      const B = SPR.bots[cb.bot];
      ds(g, B.main, 540, 1085, { rot: w.rot + fab, scale: w.s });
      if (B.straps) ds(g, B.straps, 540, 1085, { rot: w.rot + fab * 0.5, scale: w.s });
    }
    if (on('top') && SPR.tops[cb.top]) {
      const w = this.settle(age('top'), 2.5);
      ds(g, SPR.tops[cb.top].torso, 540, 905, { rot: w.rot, scale: w.s, sy: w.s * env.breathe });
    }
    g.save();
    headX();
    ds(g, CS.head, 540, 555 + env.bob);
    const ph = amb % 3.7;
    let blink = ph < 0.13 ? Math.sin((Math.PI * ph) / 0.13) : 0;
    const h = Math.floor(amb / 3.7);
    if (h % 5 === 0 && ph > 0.28 && ph < 0.4) blink = Math.max(blink, Math.sin((Math.PI * (ph - 0.28)) / 0.12));
    drawFace(g, 540, 555 + env.bob, { blink, happy, wink: d.wink, mouth: d.mouth, ch: CH });
    g.restore();
    if (on('hair') && SPR.hair[cb.hair]) {
      g.save();
      headX();
      const w = this.settle(age('hair'), 3.5);
      ds(g, SPR.hair[cb.hair].front, 540, 555 + env.bob, { rot: w.rot + hairRot, scale: w.s });
      g.restore();
    }
    if (on('acc') && acc && acc.type !== 'mittens' && !acc.behind) {
      const w = this.settle(age('acc'), 3);
      if (acc.head) {
        g.save();
        headX();
        ds(g, acc.main, acc.anchor[0], acc.anchor[1] + env.bob, {
          rot: w.rot + hairRot * (acc.type === 'muffs' ? 0.4 : 0.3),
          scale: w.s,
        });
        g.restore();
      } else if (acc.type === 'pet_owl' || acc.type === 'pet_bird' || acc.type === 'pet_bee') {
        const hoverY = Math.sin(amb * 2.8) * 12;
        const hoverRot = Math.sin(amb * 2.2) * 3.0;
        ds(g, acc.main, acc.anchor[0], acc.anchor[1] + hoverY, {
          rot: w.rot + hoverRot,
          scale: w.s,
        });
      } else if (acc.type.startsWith('pet_')) {
        const petHop = Math.abs(Math.sin(amb * 2.5)) * -7;
        const petTilt = Math.sin(amb * 2.1) * 1.8;
        const petSq = Math.sin(amb * 5.0) * 0.018;
        ds(g, acc.main, acc.anchor[0], acc.anchor[1] + petHop, {
          rot: w.rot + petTilt,
          sx: w.s * (1 + petSq),
          sy: w.s * (1 - petSq),
        });
      } else {
        ds(g, acc.main, acc.anchor[0], acc.anchor[1], { rot: w.rot, scale: w.s });
      }
    }
    if (cb.pose === 'cocoa') {
      this.drawCocoaMug(g, armR, amb);
    } else if (cb.pose === 'sleepwalk') {
      g.save();
      g.fillStyle = '#7c3aed';
      g.font = '900 48px "Baloo 2","Nunito",sans-serif';
      ['Z', 'z', 'z'].forEach((chZ, zi) => {
        const py = 240 - zi * 42 - ((amb * 30 + zi * 12) % 28);
        const px = 710 + zi * 32 + Math.sin(amb * 2 + zi) * 8;
        g.globalAlpha = 0.85 - zi * 0.18;
        g.fillText(chZ, px, py);
      });
      g.restore();
    } else if (cb.pose === 'dizzy') {
      g.save();
      for (let si = 0; si < 3; si++) {
        const ang = amb * 4 + (si * TAU) / 3;
        ds(g, SPR.part.stars[si % 2], 540 + Math.cos(ang) * 165, 250 + Math.sin(ang) * 32, { scale: 0.9, rot: amb * 60 });
      }
      g.restore();
    } else if (cb.pose === 'shocked' || cb.pose === 'sneeze') {
      g.save();
      ds(g, SPR.part.spark, 760, 320, { scale: 1.15, rot: amb * 40 });
      g.restore();
    }
  }

  private drawWeatherParticles(g: CanvasRenderingContext2D, cw: number, ch: number, amb: number) {
    const nParticles = Math.min(this.snowArr.length, Math.round((cw > 1200 ? 95 : 70) * this.FX.snow));
    if (this.bgCur === 8) {
      g.save();
      g.strokeStyle = 'rgba(225, 245, 255, 0.72)';
      g.lineCap = 'round';
      for (let i = 0; i < nParticles; i++) {
        const f = this.snowArr[i];
        const fallSpeed = f.sp * 11.5;
        const y = ((f.y0 + amb * fallSpeed) % (ch + 140)) - 70;
        const windDx = -120 * this.FX.wind;
        let x = f.x0 * (cw / W) + amb * windDx * 0.9;
        x = ((x % cw) + cw) % cw;
        const len = 24 + f.s * 36;
        g.globalAlpha = Math.min(0.85, f.al + 0.25);
        g.lineWidth = 2.4 + f.s * 1.8;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + windDx * 0.08, y + len);
        g.stroke();
      }
      if (this.FX.snow > 0.1) {
        g.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        g.lineWidth = 2.4;
        for (let rIdx = 0; rIdx < 7; rIdx++) {
          const rp = (amb * 0.85 + rIdx * 0.37) % 1;
          const rx = cw * 0.12 + ((rIdx * 233) % Math.round(cw * 0.76));
          const ry = ch * 0.86 + ((rIdx * 31) % Math.round(ch * 0.1));
          g.globalAlpha = (1 - rp) * 0.55;
          g.beginPath();
          g.ellipse(rx, ry, 10 + rp * 44, 3 + rp * 11, 0, 0, TAU);
          g.stroke();
        }
      }
      g.restore();
    } else if (this.bgCur === 7) {
      g.save();
      for (let i = 0; i < nParticles; i++) {
        const f = this.snowArr[i];
        const y = ((f.y0 + amb * f.sp * 1.55) % (ch + 160)) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 1.2 + f.ph) * f.dr * 1.4 * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        if (i % 4 === 0) {
          ds(g, SPR.part.stars[i % 2], x, y, { rot: amb * f.rs * 1.5, scale: f.s * 0.85, alpha: Math.min(0.95, f.al + 0.3) });
        } else {
          g.save();
          g.translate(x, y);
          g.rotate((amb * f.rs * 2) * RAD);
          g.scale(Math.cos(amb * 3 + f.ph), 1);
          g.fillStyle = XMAS[i % XMAS.length];
          g.globalAlpha = Math.min(0.9, f.al + 0.25);
          g.fillRect(-9, -5, 18, 10);
          g.restore();
        }
      }
      g.restore();
    } else if (this.bgCur === 6 || this.bgCur === 9) {
      g.save();
      const petalCols = ['#ffd1dc', '#ffe680', '#ffb599', '#fff4c2'];
      for (let i = 0; i < Math.round(nParticles * 0.72); i++) {
        const f = this.snowArr[i];
        const y = ((f.y0 + amb * f.sp * 0.65) % (ch + 160)) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 0.8 + f.ph) * f.dr * 1.3 * this.FX.wind + amb * 22 * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        if (i % 3 === 0) {
          ds(g, SPR.part.spark, x, y, { rot: amb * 20, scale: f.s * 0.65, alpha: f.al * 0.9 });
        } else {
          g.save();
          g.translate(x, y);
          g.rotate((amb * f.rs * 0.8) * RAD);
          g.fillStyle = petalCols[i % petalCols.length];
          g.globalAlpha = Math.min(0.85, f.al + 0.15);
          g.beginPath();
          g.ellipse(0, 0, 10 * f.s + 4, 6 * f.s + 2, 0, 0, TAU);
          g.fill();
          g.restore();
        }
      }
      g.restore();
    } else if (this.bgCur === 10) {
      g.save();
      const paintCols = ['#f2c14e', '#73a6e0', '#f4a2b8', '#fff4c2', '#e57c68'];
      for (let i = 0; i < Math.round(nParticles * 0.7); i++) {
        const f = this.snowArr[i];
        const y = ((f.y0 + amb * f.sp * 0.55) % (ch + 160)) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 0.9 + f.ph) * f.dr * 1.15 * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        if (i % 4 === 0) {
          ds(g, SPR.part.spark, x, y, { rot: amb * 24, scale: f.s * 0.72, alpha: f.al * 0.92 });
        } else {
          g.save();
          g.translate(x, y);
          g.rotate((amb * f.rs * 0.7) * RAD);
          g.fillStyle = paintCols[i % paintCols.length];
          g.globalAlpha = Math.min(0.88, f.al + 0.15);
          g.beginPath();
          g.ellipse(0, 0, 11 * f.s + 5, 5.5 * f.s + 2, 0, 0, TAU);
          g.fill();
          g.restore();
        }
      }
      g.restore();
    } else if (this.bgCur === 11) {
      g.save();
      const hwCols = ['#ff922e', '#ffe066', '#b87cff', '#ff6b9b'];
      for (let i = 0; i < Math.round(nParticles * 0.68); i++) {
        const f = this.snowArr[i];
        const y = ((f.y0 + amb * f.sp * 0.62) % (ch + 160)) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 1.1 + f.ph) * f.dr * 1.35 * this.FX.wind + amb * 16 * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        if (i % 5 === 0) {
          // Gliding spooky-cute paper bat silhouette
          g.save();
          g.translate(x, y);
          g.rotate(Math.sin(amb * 3 + f.ph) * 0.25);
          const sc = 0.75 + f.s * 0.7;
          g.scale(sc, sc);
          g.fillStyle = '#24143a';
          g.globalAlpha = Math.min(0.85, f.al + 0.2);
          g.beginPath();
          g.moveTo(0, -4);
          g.quadraticCurveTo(10, -14, 20, -2);
          g.quadraticCurveTo(11, 3, 4, 5);
          g.lineTo(0, 8);
          g.lineTo(-4, 5);
          g.quadraticCurveTo(-11, 3, -20, -2);
          g.quadraticCurveTo(-10, -14, 0, -4);
          g.closePath();
          g.fill();
          g.restore();
        } else if (i % 3 === 0) {
          ds(g, SPR.part.spark, x, y, { rot: amb * 28, scale: f.s * 0.7, alpha: f.al * 0.92 });
        } else {
          g.save();
          g.fillStyle = hwCols[i % hwCols.length];
          g.globalAlpha = (0.45 + 0.45 * Math.sin(amb * 3.5 + f.ph)) * Math.min(1, f.al + 0.25);
          g.beginPath();
          g.arc(x, y, 4.5 + f.s * 7, 0, TAU);
          g.fill();
          g.restore();
        }
      }
      g.restore();
    } else if (this.bgCur === 12 || this.bgCur === 13 || this.bgCur === 19 || this.bgCur === 27) {
      g.save();
      const partyCols = ['#ff6b9b', '#ffd166', '#4ecdc4', '#a78bfa', '#6bcb77', '#ff9f43'];
      for (let i = 0; i < nParticles; i++) {
        const f = this.snowArr[i];
        const y = ((f.y0 + amb * f.sp * 1.45) % (ch + 160)) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 1.3 + f.ph) * f.dr * 1.35 * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        if (i % 4 === 0) {
          ds(g, SPR.part.stars[i % 2], x, y, { rot: amb * f.rs * 1.5, scale: f.s * 0.85, alpha: Math.min(0.95, f.al + 0.3) });
        } else {
          g.save();
          g.translate(x, y);
          g.rotate((amb * f.rs * 2) * RAD);
          g.scale(Math.cos(amb * 3.2 + f.ph), 1);
          g.fillStyle = partyCols[i % partyCols.length];
          g.globalAlpha = Math.min(0.92, f.al + 0.25);
          g.fillRect(-9, -5, 18, 10);
          g.restore();
        }
      }
      g.restore();
    } else if (this.bgCur === 14 || this.bgCur === 15 || this.bgCur === 16 || this.bgCur === 18 || this.bgCur === 20) {
      g.save();
      const sweetCols = ['#ffb5c5', '#fff0a5', '#b5ead7', '#ffdac1', '#e0bbf9'];
      for (let i = 0; i < Math.round(nParticles * 0.78); i++) {
        const f = this.snowArr[i];
        const y = ((f.y0 + amb * f.sp * 0.6) % (ch + 160)) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 0.9 + f.ph) * f.dr * 1.3 * this.FX.wind + amb * 16 * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        if (this.bgCur === 20 && i % 5 === 0) {
          // Tiny fluttering paper butterfly
          g.save();
          g.translate(x, y);
          g.rotate(Math.sin(amb * 2 + f.ph) * 0.25);
          const wing = 0.45 + 0.55 * Math.abs(Math.sin(amb * 8 + f.ph));
          g.fillStyle = sweetCols[i % sweetCols.length];
          g.globalAlpha = 0.88;
          g.beginPath();
          g.ellipse(-7 * wing, -3, 8 * wing, 6, -0.3, 0, TAU);
          g.ellipse(7 * wing, -3, 8 * wing, 6, 0.3, 0, TAU);
          g.fill();
          g.restore();
        } else if (i % 3 === 0) {
          ds(g, SPR.part.spark, x, y, { rot: amb * 24, scale: f.s * 0.68, alpha: f.al * 0.9 });
        } else {
          g.save();
          g.translate(x, y);
          g.rotate((amb * f.rs * 0.8) * RAD);
          g.fillStyle = sweetCols[i % sweetCols.length];
          g.globalAlpha = Math.min(0.86, f.al + 0.16);
          g.beginPath();
          g.ellipse(0, 0, 10 * f.s + 4, 6 * f.s + 2, 0, 0, TAU);
          g.fill();
          g.restore();
        }
      }
      g.restore();
    } else if (this.bgCur === 17 || this.bgCur === 24 || this.bgCur === 25 || this.bgCur === 26) {
      g.save();
      const glowCols = this.bgCur === 24 ? ['#ffb703', '#fb8500', '#ffe066'] : ['#ffe066', '#9bf6ff', '#ffafcc', '#caffbf'];
      for (let i = 0; i < Math.round(nParticles * 0.72); i++) {
        const f = this.snowArr[i];
        const floatY = this.bgCur === 24 ? -amb * f.sp * 0.65 : Math.sin(amb * 1.4 + f.ph) * 45;
        const y = ((f.y0 + floatY) % (ch + 160) + (ch + 160)) % (ch + 160) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 1.1 + f.ph) * f.dr * 1.2 * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        if (i % 3 === 0) {
          ds(g, SPR.part.stars[i % 2], x, y, { rot: amb * 22, scale: f.s * 0.72, alpha: (0.45 + 0.55 * Math.sin(amb * 3 + f.ph)) * f.al });
        } else {
          g.save();
          g.fillStyle = glowCols[i % glowCols.length];
          g.globalAlpha = (0.4 + 0.55 * Math.sin(amb * 3.8 + f.ph)) * Math.min(1, f.al + 0.25);
          g.beginPath();
          g.arc(x, y, 4 + f.s * 7.5, 0, TAU);
          g.fill();
          g.restore();
        }
      }
      g.restore();
    } else if (this.bgCur === 21) {
      g.save();
      const neonCols = ['#ff6ec7', '#4deeea', '#ffe700', '#b565ff'];
      for (let i = 0; i < Math.round(nParticles * 0.75); i++) {
        const f = this.snowArr[i];
        const y = ((f.y0 + amb * f.sp * 0.9) % (ch + 160)) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 1.5 + f.ph) * f.dr * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        if (i % 2 === 0) {
          ds(g, SPR.part.spark, x, y, { rot: amb * 36, scale: f.s * 0.8, alpha: 0.45 + 0.5 * Math.sin(amb * 5 + f.ph) });
        } else {
          g.fillStyle = neonCols[i % neonCols.length];
          g.globalAlpha = 0.72;
          g.beginPath();
          g.arc(x, y, 4 + f.s * 6, 0, TAU);
          g.fill();
        }
      }
      g.restore();
    } else if (this.bgCur === 22) {
      g.save();
      for (let i = 0; i < Math.round(nParticles * 0.72); i++) {
        const f = this.snowArr[i];
        const y = (((f.y0 - amb * f.sp * 1.15) % (ch + 160)) + (ch + 160)) % (ch + 160) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 1.7 + f.ph) * 24;
        x = ((x % cw) + cw) % cw;
        const rad = 6 + f.s * 16;
        g.strokeStyle = 'rgba(210, 252, 255, 0.8)';
        g.fillStyle = 'rgba(180, 245, 255, 0.22)';
        g.lineWidth = 2.2;
        g.globalAlpha = Math.min(0.88, f.al + 0.25);
        g.beginPath();
        g.arc(x, y, rad, 0, TAU);
        g.fill();
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath();
        g.arc(x - rad * 0.35, y - rad * 0.35, Math.max(2, rad * 0.22), 0, TAU);
        g.fill();
      }
      g.restore();
    } else if (this.bgCur === 23) {
      g.save();
      for (let i = 0; i < nParticles; i++) {
        const f = this.snowArr[i];
        const y = ((f.y0 + amb * f.sp * 0.35) % (ch + 160)) - 80;
        let x = f.x0 * (cw / W) + amb * 10 * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(amb * 2.5 + f.ph));
        if (i % 3 === 0) {
          ds(g, SPR.part.stars[i % 2], x, y, { rot: amb * 16, scale: f.s * 0.72, alpha: tw });
        } else {
          g.fillStyle = i % 2 === 0 ? '#fff6b3' : '#b8e1ff';
          g.globalAlpha = tw * 0.85;
          g.beginPath();
          g.arc(x, y, 2 + f.s * 4.5, 0, TAU);
          g.fill();
        }
      }
      g.restore();
    } else if (this.bgCur === 30 || this.bgCur === 37) {
      g.save();
      const cols = this.bgCur === 30 ? ['#ff6ec7', '#4deeea', '#ffe700', '#c084fc'] : ['#f7c948', '#d9384a', '#4ecdc4', '#fff5d6'];
      for (let i = 0; i < nParticles; i++) {
        const f = this.snowArr[i];
        const y = ((f.y0 + amb * f.sp * 1.25) % (ch + 160)) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 1.5 + f.ph) * f.dr * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        g.fillStyle = cols[i % cols.length];
        g.globalAlpha = 0.78;
        g.beginPath();
        g.arc(x, y, 3.5 + f.s * 5.5, 0, TAU);
        g.fill();
      }
      g.restore();
    } else if (this.bgCur >= 28 && this.bgCur !== 33) {
      g.save();
      const cols = this.bgCur === 41
        ? ['#fff6b3', '#b8e1ff', '#f7d560']
        : this.bgCur === 36 || this.bgCur === 39
          ? ['#ffe066', '#96e6b3', '#ffb5c5']
          : ['#ff9ebb', '#ffe066', '#b5ead7', '#a8d8ff'];
      for (let i = 0; i < Math.round(nParticles * 0.75); i++) {
        const f = this.snowArr[i];
        const y = ((f.y0 + amb * f.sp * 0.65) % (ch + 160)) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 0.9 + f.ph) * f.dr * 1.2 * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        if (i % 3 === 0) {
          ds(g, SPR.part.spark, x, y, { rot: amb * 20, scale: f.s * 0.7, alpha: f.al * 0.92 });
        } else {
          g.fillStyle = cols[i % cols.length];
          g.globalAlpha = Math.min(0.85, f.al + 0.15);
          g.beginPath();
          g.ellipse(x, y, 8 * f.s + 3, 5 * f.s + 2, amb + f.ph, 0, TAU);
          g.fill();
        }
      }
      g.restore();
    } else {
      for (let i = 0; i < nParticles; i++) {
        const f = this.snowArr[i];
        const y = ((f.y0 + amb * f.sp) % (ch + 160)) - 80;
        let x = f.x0 * (cw / W) + Math.sin(amb * 0.5 + f.ph) * f.dr * this.FX.wind + amb * 14 * this.FX.wind;
        x = ((x % cw) + cw) % cw;
        ds(g, SPR.part.flakes[f.idx], x, y, { rot: amb * f.rs, scale: f.s, alpha: f.al });
      }
    }
  }

  private sceneIconFor(bgIdx: number): string {
    const map: Record<number, string> = {
      6: '☀️',
      7: '🎉',
      8: '☔',
      9: '🌻',
      10: '🎨',
      11: '🎃',
      12: '🎂',
      13: '🎡',
      14: '🍦',
      15: '🐮',
      16: '🍭',
      17: '🧚',
      18: '🏰',
      19: '🎪',
      20: '🦋',
      21: '🪩',
      22: '🧜‍♀️',
      23: '🚀',
      24: '🏮',
      25: '⚡',
      26: '🎤',
      27: '🌈',
      28: '👑',
      29: '🐚',
      30: '🪩',
      31: '🍨',
      32: '🍬',
      33: '🧊',
      34: '🌳',
      35: '🧁',
      36: '🌻',
      37: '🤡',
      38: '🎻',
      39: '🌿',
      40: '💐',
      41: '🌙',
    };
    return map[bgIdx] || '❄️';
  }

  private applyFinaleChoreography(
    dd: { armL: number; armR: number; legL: number; legR: number; tilt: number; jump: number; squash: number; sx: number; rot: number; pop: number; alpha: number; happy: number; wink: number; mouth: string },
    env: { tilt: number; bob: number; legSway: number; breathe: number; swayL: number; swayR: number; gig: number },
    finale: FinaleAnimation,
    lt: number,
    M: TimelineMode,
    dIdx: number,
    amb: number,
    isWide: boolean
  ) {
    const f0 = M.bounds[6];
    const dur = Math.max(0.5, M.len - f0);
    const p = clamp((lt - f0) / dur, 0, 1);
    const beat = Math.sin(p * Math.PI * 8 + dIdx * 0.7);
    const hopCycle = Math.abs(Math.sin(p * Math.PI * 6 + dIdx * 0.6));

    if (finale === 'runway_walk') {
      const stride = Math.sin(p * Math.PI * 6 + dIdx * 0.5);
      dd.legL = stride * 18;
      dd.legR = -stride * 18;
      dd.armL = 34 + Math.max(0, -stride) * 26;
      dd.armR = 34 + Math.max(0, stride) * 26;
      dd.jump -= Math.abs(stride) * 24;
      dd.pop = 1 + Math.sin(Math.PI * Math.min(1, p * 1.4)) * 0.08;
      env.tilt = stride * 4.5;
      dd.happy = 1;
      if (p > 0.72) {
        dd.armR = 135;
        dd.wink = 1;
      }
    } else if (finale === 'confetti_rain') {
      dd.armL = 132 + beat * 16;
      dd.armR = 132 - beat * 16;
      dd.jump -= hopCycle * 44;
      dd.squash = 1 - (1 - hopCycle) * 0.05;
      env.tilt = beat * 5;
      dd.happy = 1;
    } else if (finale === 'sync_spin') {
      const a = p * TAU * 2.5;
      let sx = Math.cos(a);
      if (Math.abs(sx) < 0.09) sx = 0.09 * (sx < 0 ? -1 : 1);
      dd.sx = sx;
      dd.rot = Math.sin(a) * 5;
      dd.armL = 88;
      dd.armR = 88;
      dd.jump -= Math.abs(Math.sin(a)) * 32;
      dd.happy = 1;
      dd.mouth = p > 0.35 && p < 0.75 ? 'o' : 'smile';
    } else if (finale === 'trophy_podium') {
      const rankLift = isWide ? (dIdx === 1 ? -58 : dIdx === 0 ? -32 : -14) : -38;
      dd.jump += rankLift - hopCycle * 10;
      dd.armL = 138 + beat * 8;
      dd.armR = 138 - beat * 8;
      env.tilt = (dIdx - 1) * 3;
      dd.happy = 1;
      if (dIdx === 1 || !isWide) dd.wink = p > 0.65 ? 1 : 0;
    } else if (finale === 'group_photo_flash') {
      const lean = isWide ? (1 - dIdx) * 8 : 4;
      env.tilt = lean;
      dd.armL = isWide && dIdx === 0 ? 112 : 42;
      dd.armR = isWide && dIdx === 2 ? 112 : 136;
      dd.happy = 1;
      const nearFlash = Math.abs(p - 0.35) < 0.1 || Math.abs(p - 0.75) < 0.12;
      if (nearFlash) dd.wink = 1;
    } else if (finale === 'final_dance') {
      dd.armL = beat > 0 ? 136 : 36;
      dd.armR = beat < 0 ? 136 : 36;
      dd.legL = beat * 20;
      dd.legR = -beat * 20;
      dd.jump -= hopCycle * 36;
      env.tilt = beat * 7;
      dd.happy = 1;
    } else if (finale === 'fireworks') {
      env.tilt = -9 + beat * 3;
      dd.armL = 128 + beat * 12;
      dd.armR = 142 - beat * 12;
      dd.jump -= hopCycle * 28;
      dd.mouth = p % 0.4 < 0.16 ? 'o' : 'smile';
      dd.happy = 0.95;
    } else if (finale === 'blowing_kiss') {
      env.tilt = 8 + Math.sin(amb * 2.4 + dIdx) * 3;
      dd.armR = 136 + Math.sin(p * Math.PI * 3) * 14;
      dd.armL = 26;
      dd.legR = 14;
      dd.wink = 1;
      dd.mouth = p % 0.5 < 0.22 ? 'o' : 'smile';
      dd.happy = 0.95;
    } else if (finale === 'subscribe_endscreen') {
      dd.armR = 134 + Math.sin(amb * 7 + dIdx) * 16;
      dd.armL = 44;
      dd.jump -= hopCycle * 18;
      env.tilt = Math.sin(amb * 3 + dIdx) * 4;
      dd.happy = 1;
      if (p > 0.5) dd.wink = 1;
    } else if (finale === 'petal_shower') {
      const twirl = Math.sin(p * Math.PI * 2 + dIdx * 0.4);
      dd.armL = 86 + twirl * 16;
      dd.armR = 96 - twirl * 16;
      env.tilt = twirl * 6;
      dd.jump -= (0.5 + 0.5 * twirl) * 20;
      dd.happy = 0.92;
    } else if (finale === 'royal_coronation') {
      if (p < 0.42) {
        const dip = Math.sin((p / 0.42) * Math.PI);
        dd.armL = 48 + dip * 14;
        dd.armR = 48 + dip * 14;
        dd.legL = -10 * dip;
        dd.legR = 14 * dip;
        dd.jump += dip * 22;
        dd.squash = 1 - dip * 0.05;
      } else {
        dd.armL = 32;
        dd.armR = 128;
        dd.jump -= hopCycle * 14;
      }
      env.tilt = p < 0.42 ? 6 : -3;
      dd.happy = 1;
    } else if (finale === 'magic_bubbles') {
      dd.armL = 112 + Math.sin(amb * 4.5 + dIdx) * 28;
      dd.armR = 112 + Math.cos(amb * 4.5 + dIdx) * 28;
      dd.jump -= hopCycle * 30;
      env.tilt = beat * 5;
      dd.happy = 0.95;
    } else if (finale === 'rainbow_spotlight') {
      dd.armL = 134 + beat * 18;
      dd.armR = 134 - beat * 18;
      dd.legL = beat * 14;
      dd.legR = -beat * 14;
      dd.jump -= hopCycle * 34;
      env.tilt = beat * 5;
      dd.happy = 1;
    } else if (finale === 'star_leap') {
      const leap = Math.abs(Math.sin(p * Math.PI * 3 + dIdx * 0.35));
      dd.jump -= leap * 68;
      dd.squash = 1 - (1 - leap) * 0.06;
      dd.armL = 142;
      dd.armR = 142;
      dd.legL = -leap * 18;
      dd.legR = leap * 18;
      dd.happy = 1;
    } else if (finale === 'fashion_flashes') {
      const stride = Math.sin(p * Math.PI * 6 + dIdx * 0.5);
      dd.legL = stride * 18;
      dd.legR = -stride * 18;
      dd.armL = 42;
      dd.armR = 136;
      dd.jump -= Math.abs(stride) * 22;
      dd.pop = 1.07;
      dd.happy = 1;
      if (Math.sin(p * Math.PI * 8) > 0.6) dd.wink = 1;
    } else if (finale === 'theater_curtain') {
      const bowP = Math.sin(p * Math.PI * 2);
      dd.armL = 128;
      dd.armR = 128;
      env.tilt = bowP * 9;
      dd.jump += Math.max(0, bowP) * 18;
      dd.happy = 1;
    } else if (finale === 'confetti_cannon' || finale === 'balloon_release') {
      dd.armL = 144 + beat * 16;
      dd.armR = 144 - beat * 16;
      dd.jump -= hopCycle * 46;
      dd.squash = 1 - (1 - hopCycle) * 0.05;
      dd.happy = 1;
    } else if (finale === 'heart_fireworks') {
      env.tilt = -10 + beat * 4;
      dd.armL = 138;
      dd.armR = 146;
      dd.jump -= hopCycle * 32;
      dd.happy = 1;
    } else if (finale === 'polaroid_snap') {
      env.tilt = isWide ? (1 - dIdx) * 9 : 6;
      dd.armL = 126;
      dd.armR = 136;
      dd.wink = p > 0.45 ? 1 : 0;
      dd.happy = 1;
    } else if (finale === 'look_battle') {
      dd.armL = dIdx === 1 ? 142 : 52;
      dd.armR = dIdx === 1 ? 142 : 124;
      dd.jump -= (dIdx === 1 ? 32 : 14) * hopCycle;
      env.tilt = beat * 8;
      dd.happy = 1;
    } else if (finale === 'disco_ball') {
      dd.armL = beat > 0 ? 152 : 34;
      dd.armR = beat < 0 ? 152 : 34;
      dd.legL = beat * 18;
      dd.legR = -beat * 18;
      dd.jump -= hopCycle * 36;
      env.tilt = beat * 9;
      dd.happy = 1;
    } else if (finale === 'spotlight_bow') {
      const bow = Math.sin(p * Math.PI * 2);
      dd.armL = 56;
      dd.armR = 132;
      env.tilt = bow * 10;
      dd.pop = 1.06;
      dd.happy = 1;
    } else if (finale === 'butterfly_swarm') {
      dd.armL = 110 + Math.sin(amb * 4 + dIdx) * 20;
      dd.armR = 110 - Math.sin(amb * 4 + dIdx) * 20;
      dd.jump -= hopCycle * 26;
      dd.happy = 0.96;
    } else if (finale === 'paper_snowglobe') {
      dd.armL = 136;
      dd.armR = 136;
      dd.jump -= hopCycle * 30;
      dd.mouth = p < 0.4 ? 'o' : 'smile';
      dd.happy = 1;
    } else if (finale === 'magazine_cover') {
      dd.armR = 140 + Math.sin(amb * 5) * 10;
      dd.armL = 44;
      dd.wink = 1;
      dd.pop = 1.08;
      dd.happy = 1;
    }
  }

  private renderFinaleBackdropEffects(
    g: CanvasRenderingContext2D,
    w: number,
    h: number,
    finale: FinaleAnimation,
    p: number,
    _lt: number,
    amb: number,
    isWide: boolean
  ) {
    const inA = clamp(p / 0.14, 0, 1);
    const cx = w / 2;
    const floorY = isWide ? TRIO_FLOOR_Y : 1585;

    if (finale === 'runway_walk') {
      g.save();
      g.globalAlpha = inA * 0.92;
      const topW = isWide ? 620 : 320;
      const botW = isWide ? 1480 : 880;
      const startY = floorY - (isWide ? 90 : 120);
      const carp = new Path2D();
      carp.moveTo(cx - topW / 2, startY);
      carp.lineTo(cx + topW / 2, startY);
      carp.lineTo(cx + botW / 2, h);
      carp.lineTo(cx - botW / 2, h);
      carp.closePath();
      const gr = g.createLinearGradient(0, startY, 0, h);
      gr.addColorStop(0, '#f25c7a');
      gr.addColorStop(1, '#b82548');
      g.fillStyle = gr;
      g.fill(carp);
      g.strokeStyle = '#ffd166';
      g.lineWidth = 8;
      g.stroke(carp);
      // Warm footlights
      for (let i = 0; i < 6; i++) {
        const k = i / 5;
        const fy = lerp(startY + 18, h - 22, k);
        const half = lerp(topW / 2, botW / 2, k);
        const pulse = 0.65 + 0.35 * Math.sin(amb * 6 + i);
        g.fillStyle = `rgba(255, 240, 150, ${pulse.toFixed(2)})`;
        g.beginPath();
        g.arc(cx - half + 10, fy, 9, 0, TAU);
        g.arc(cx + half - 10, fy, 9, 0, TAU);
        g.fill();
      }
      g.restore();
    } else if (finale === 'trophy_podium') {
      g.save();
      g.globalAlpha = inA * 0.95;
      const cols = ['#7fb6d9', '#f2b84b', '#d97b8a'];
      const labels = ['2º', '1º ⭐', '3º'];
      const xs = isWide ? TRIO_DOLL_X : [cx - 260, cx, cx + 260];
      const hs = isWide ? [64, 108, 44] : [60, 104, 42];
      const bw = isWide ? 240 : 210;
      xs.forEach((px, idx) => {
        const ph = hs[idx];
        const py = floorY - ph + 32;
        const box = new Path2D();
        rr(box, px - bw / 2, py, bw, ph + 140, 18);
        g.fillStyle = cols[idx];
        g.fill(box);
        g.strokeStyle = '#fff8ec';
        g.lineWidth = 5;
        g.stroke(box);
        g.fillStyle = '#fff';
        g.font = '900 32px "Baloo 2","Nunito",sans-serif';
        g.textAlign = 'center';
        g.fillText(labels[idx], px, py + 40);
      });
      g.restore();
    } else if (finale === 'final_dance' || finale === 'rainbow_spotlight') {
      g.save();
      g.globalAlpha = inA * 0.45;
      const beamColors = finale === 'rainbow_spotlight'
        ? ['#ff6b9b', '#ffd166', '#4ecdc4', '#a78bfa']
        : ['#ffd166', '#ff8fab', '#72efdd'];
      beamColors.forEach((col, i) => {
        const bx = w * (0.2 + i * 0.25) + Math.sin(amb * 2.2 + i) * 90;
        const grad = g.createLinearGradient(bx, 0, cx + (i - 1) * 160, floorY);
        grad.addColorStop(0, col);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(bx - 35, 0);
        g.lineTo(bx + 35, 0);
        g.lineTo(cx + (i - 1) * 280 + 180, floorY + 90);
        g.lineTo(cx + (i - 1) * 280 - 180, floorY + 90);
        g.closePath();
        g.fill();
      });
      if (finale === 'rainbow_spotlight') {
        const rainbow = ['#ff6b8b', '#ffa94d', '#ffe066', '#69db7c', '#74c0fc', '#b197fc'];
        rainbow.forEach((rc, ri) => {
          g.strokeStyle = rc;
          g.lineWidth = isWide ? 18 : 14;
          g.globalAlpha = inA * 0.34;
          g.beginPath();
          g.arc(cx, floorY + 40, (isWide ? 690 : 480) - ri * (isWide ? 22 : 16), Math.PI, TAU);
          g.stroke();
        });
      }
      g.restore();
    } else if (finale === 'royal_coronation') {
      g.save();
      g.globalAlpha = inA * 0.9;
      [-1, 1].forEach((side) => {
        const cp = new Path2D();
        const x0 = side < 0 ? 0 : w;
        const xIn = side < 0 ? w * 0.16 : w * 0.84;
        cp.moveTo(x0, 0);
        cp.lineTo(xIn + side * 40, 0);
        cp.quadraticCurveTo(xIn - side * 50, h * 0.45, x0 + (side < 0 ? 35 : -35), h);
        cp.lineTo(x0, h);
        cp.closePath();
        g.fillStyle = '#9e2236';
        g.fill(cp);
        g.strokeStyle = '#f2c14e';
        g.lineWidth = 6;
        g.stroke(cp);
      });
      g.restore();
    } else if (finale === 'fashion_flashes') {
      g.save();
      g.globalAlpha = inA * 0.92;
      const topW = isWide ? 640 : 340;
      const botW = isWide ? 1520 : 900;
      const startY = floorY - (isWide ? 90 : 120);
      const carp = new Path2D();
      carp.moveTo(cx - topW / 2, startY);
      carp.lineTo(cx + topW / 2, startY);
      carp.lineTo(cx + botW / 2, h);
      carp.lineTo(cx - botW / 2, h);
      carp.closePath();
      g.fillStyle = '#c81e4a';
      g.fill(carp);
      g.strokeStyle = '#fde047';
      g.lineWidth = 8;
      g.stroke(carp);
      g.restore();
    } else if (finale === 'disco_ball' || finale === 'spotlight_bow') {
      g.save();
      g.globalAlpha = inA * 0.5;
      const lCols = finale === 'spotlight_bow' ? ['#fde047', '#fff8ec', '#fbbf24'] : ['#f43f5e', '#facc15', '#38bdf8'];
      lCols.forEach((lc, li) => {
        g.strokeStyle = lc;
        g.lineWidth = finale === 'spotlight_bow' ? 28 : isWide ? 14 : 10;
        g.beginPath();
        g.moveTo(finale === 'spotlight_bow' ? cx : w * (0.2 + li * 0.3), 0);
        g.lineTo(cx + Math.sin(amb * (finale === 'spotlight_bow' ? 1.5 : 4) + li * 2) * (w * (finale === 'spotlight_bow' ? 0.16 : 0.42)), h);
        g.stroke();
      });
      if (finale === 'disco_ball') {
        g.globalAlpha = inA * 0.95;
        g.strokeStyle = '#cbd5e1';
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(cx, 0);
        g.lineTo(cx, 115);
        g.stroke();
        g.fillStyle = '#e2e8f0';
        g.beginPath();
        g.arc(cx, 148, 44, 0, TAU);
        g.fill();
        g.strokeStyle = '#94a3b8';
        g.lineWidth = 2;
        g.stroke();
        for (let r = -28; r <= 28; r += 14) {
          g.beginPath();
          g.moveTo(cx - 38, 148 + r);
          g.lineTo(cx + 38, 148 + r);
          g.stroke();
        }
      }
      g.restore();
    } else if (finale === 'look_battle') {
      g.save();
      g.globalAlpha = inA * 0.9;
      g.fillStyle = '#d9384a';
      g.font = `900 ${isWide ? 64 : 56}px "Baloo 2","Nunito",sans-serif`;
      g.textAlign = 'center';
      g.strokeStyle = '#fffdf8';
      g.lineWidth = 10;
      const y = isWide ? 140 : 210;
      g.strokeText('⚡ BATALHA DE LOOKS ⚡', cx, y);
      g.fillText('⚡ BATALHA DE LOOKS ⚡', cx, y);
      g.restore();
    } else if (finale === 'star_leap' || finale === 'subscribe_endscreen') {
      g.save();
      const rg = g.createRadialGradient(cx, floorY - (isWide ? 260 : 480), 30, cx, floorY - (isWide ? 260 : 480), isWide ? 560 : 420);
      rg.addColorStop(0, `rgba(255, 244, 180, ${(0.38 * inA).toFixed(2)})`);
      rg.addColorStop(1, 'rgba(255, 244, 180, 0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, w, h);
      g.restore();
    }
  }

  private renderFinaleForegroundEffects(
    g: CanvasRenderingContext2D,
    w: number,
    h: number,
    finale: FinaleAnimation,
    p: number,
    _lt: number,
    amb: number,
    isWide: boolean
  ) {
    const inA = clamp(p / 0.12, 0, 1);
    const cx = w / 2;

    if (finale === 'confetti_rain' || finale === 'rainbow_spotlight') {
      g.save();
      const cols = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#6a4c93', '#ff70a6'];
      for (let i = 0; i < 65; i++) {
        const px = ((i * 193 + Math.sin(amb * 2.2 + i) * 70) % w + w) % w;
        const py = ((i * 117 + amb * (160 + (i % 5) * 45)) % (h + 120)) - 60;
        g.save();
        g.translate(px, py);
        g.rotate(amb * (2 + (i % 4)) + i);
        g.scale(Math.cos(amb * 4 + i), 1);
        g.globalAlpha = 0.9 * inA;
        g.fillStyle = cols[i % cols.length];
        g.fillRect(-10, -5, 20, 10);
        g.restore();
      }
      g.restore();
    } else if (finale === 'petal_shower') {
      g.save();
      const cols = ['#ffb5c5', '#ffd6e0', '#ff8fab', '#fff0f3'];
      for (let i = 0; i < 48; i++) {
        const px = ((i * 179 + Math.sin(amb * 1.4 + i) * 90 + amb * 45) % w + w) % w;
        const py = ((i * 131 + amb * (95 + (i % 4) * 28)) % (h + 120)) - 60;
        g.save();
        g.translate(px, py);
        g.rotate(amb * 1.6 + i);
        g.globalAlpha = 0.88 * inA;
        g.fillStyle = cols[i % cols.length];
        g.beginPath();
        g.ellipse(0, 0, 13, 7, 0.3, 0, TAU);
        g.fill();
        g.restore();
      }
      g.restore();
    } else if (finale === 'fireworks') {
      g.save();
      const bursts = isWide
        ? [[340, 210, 0], [960, 165, 0.28], [1580, 215, 0.56], [650, 250, 0.14], [1270, 240, 0.42]]
        : [[250, 320, 0], [540, 230, 0.3], [830, 340, 0.6]];
      const fCols = ['#ff595e', '#ffca3a', '#4cc9f0', '#b5179e', '#80ed99'];
      bursts.forEach(([bx, by, offset], bi) => {
        const bp = ((amb * 0.72 + offset) % 1);
        const rad = bp * (isWide ? 185 : 150);
        const al = Math.sin(bp * Math.PI) * inA;
        g.globalAlpha = Math.max(0, al);
        for (let k = 0; k < 14; k++) {
          const ang = (k / 14) * TAU;
          const sx = bx + Math.cos(ang) * rad;
          const sy = by + Math.sin(ang) * rad + bp * bp * 26;
          g.strokeStyle = fCols[(bi + k) % fCols.length];
          g.lineWidth = 4.5;
          g.beginPath();
          g.moveTo(bx + Math.cos(ang) * rad * 0.55, by + Math.sin(ang) * rad * 0.55);
          g.lineTo(sx, sy);
          g.stroke();
          g.fillStyle = '#fff';
          g.beginPath();
          g.arc(sx, sy, 4.5, 0, TAU);
          g.fill();
        }
      });
      g.restore();
    } else if (finale === 'group_photo_flash') {
      g.save();
      const flashA = Math.max(
        Math.max(0, 1 - Math.abs(p - 0.35) * 14),
        Math.max(0, 1 - Math.abs(p - 0.75) * 14)
      );
      if (flashA > 0.02) {
        g.fillStyle = `rgba(255,255,255,${(flashA * 0.85).toFixed(2)})`;
        g.fillRect(0, 0, w, h);
      }
      g.strokeStyle = '#fff8ec';
      g.lineWidth = isWide ? 24 : 20;
      g.globalAlpha = inA * 0.92;
      g.strokeRect(14, 14, w - 28, h - 28);
      g.fillStyle = '#fff8ec';
      g.font = '800 28px "Baloo 2","Nunito",sans-serif';
      g.textAlign = 'center';
      g.fillText('📸 FOTO OFICIAL · SORRISO!', cx, h - 42);
      g.restore();
    } else if (finale === 'blowing_kiss') {
      g.save();
      for (let i = 0; i < 20; i++) {
        const hp = ((amb * 0.45 + i * 0.13) % 1);
        const hx = (isWide ? cx + ((i % 3) - 1) * 440 : cx) + Math.sin(hp * 6 + i) * 75;
        const hy = lerp(isWide ? 620 : 1080, 90, hp);
        ds(g, SPR.part.hearts[i % 2], hx, hy, {
          rot: Math.sin(hp * 5 + i) * 20,
          scale: (0.45 + (i % 3) * 0.22) * inA,
          alpha: Math.sin(hp * Math.PI) * inA,
        });
      }
      g.restore();
    } else if (finale === 'magic_bubbles') {
      g.save();
      for (let i = 0; i < 28; i++) {
        const bp = ((amb * 0.28 + i * 0.11) % 1);
        const bx = ((i * 197) % w) + Math.sin(amb * 1.8 + i) * 32;
        const by = lerp(h + 40, -60, bp);
        const r = 16 + (i % 5) * 11;
        g.globalAlpha = 0.78 * inA;
        g.strokeStyle = i % 2 === 0 ? '#a0e9ff' : '#ffd6ff';
        g.fillStyle = 'rgba(255,255,255,0.18)';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(bx, by, r, 0, TAU);
        g.fill();
        g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath();
        g.arc(bx - r * 0.34, by - r * 0.34, r * 0.22, 0, TAU);
        g.fill();
      }
      g.restore();
    } else if (finale === 'sync_spin' || finale === 'star_leap') {
      g.save();
      const targets = isWide ? TRIO_DOLL_X : [cx];
      targets.forEach((tx, di) => {
        for (let k = 0; k < 6; k++) {
          const ang = amb * 2.8 + (k / 6) * TAU + di;
          const sx = tx + Math.cos(ang) * (isWide ? 145 : 220);
          const sy = (isWide ? 600 : 940) + Math.sin(ang) * (isWide ? 90 : 120);
          ds(g, SPR.part.stars[k % 2], sx, sy, {
            rot: amb * 50 + k * 20,
            scale: (0.65 + 0.2 * Math.sin(amb * 4 + k)) * inA,
            alpha: inA,
          });
        }
      });
      g.restore();
    } else if (finale === 'royal_coronation') {
      g.save();
      const dropP = clamp(p * 1.9, 0, 1);
      const targetXs = isWide ? [cx] : [cx];
      targetXs.forEach((tx) => {
        const crownY = lerp(-80, isWide ? 245 : 320, bO(dropP));
        g.save();
        g.translate(tx, crownY);
        g.globalAlpha = inA;
        const cp = new Path2D();
        cp.moveTo(-58, 22);
        cp.lineTo(-68, -28);
        cp.lineTo(-26, -4);
        cp.lineTo(0, -42);
        cp.lineTo(26, -4);
        cp.lineTo(68, -28);
        cp.lineTo(58, 22);
        cp.closePath();
        paper(g, cp, { fill: '#f2c14e', border: 10, line: '#9c6814', lw: 3 });
        g.fillStyle = '#d9484f';
        g.beginPath();
        g.arc(0, 2, 10, 0, TAU);
        g.fill();
        g.restore();
      });
      g.restore();
    } else if (finale === 'trophy_podium') {
      g.save();
      const trophyY = (isWide ? 190 : 270) + Math.sin(amb * 3) * 8;
      g.translate(cx, trophyY);
      g.globalAlpha = inA;
      const cup = new Path2D();
      cup.moveTo(-42, -32);
      cup.lineTo(42, -32);
      cup.quadraticCurveTo(40, 24, 12, 34);
      cup.lineTo(14, 56);
      cup.lineTo(30, 68);
      cup.lineTo(-30, 68);
      cup.lineTo(-14, 56);
      cup.lineTo(-12, 34);
      cup.quadraticCurveTo(-40, 24, -42, -32);
      cup.closePath();
      paper(g, cup, { fill: '#ffd147', border: 10, line: '#9c6814', lw: 3 });
      ds(g, SPR.part.spark, -62, -26, { rot: amb * 30, scale: 0.9 });
      ds(g, SPR.part.spark, 62, -16, { rot: -amb * 30, scale: 0.85 });
      g.restore();
    } else if (finale === 'final_dance') {
      g.save();
      g.globalAlpha = inA * 0.9;
      g.font = '900 42px "Baloo 2","Nunito",sans-serif';
      g.textAlign = 'center';
      const notes = ['🎵', '🎶', '✨', '💃'];
      for (let i = 0; i < 8; i++) {
        const nx = (w * 0.12) + i * (w * 0.11);
        const ny = (isWide ? 240 : 340) + Math.sin(amb * 4 + i * 1.1) * 48;
        g.fillText(notes[i % notes.length], nx, ny);
      }
      g.restore();
    } else if (finale === 'subscribe_endscreen') {
      g.save();
      const pop = bO(inA);
      const y = isWide ? h - 102 : h - 175;
      g.translate(cx, y);
      g.scale(pop, pop);
      const bw = isWide ? 660 : 760;
      const bh = isWide ? 94 : 112;
      const card = new Path2D();
      rr(card, -bw / 2, -bh / 2, bw, bh, 28);
      g.shadowColor = 'rgba(55,32,16,0.32)';
      g.shadowBlur = 18;
      g.shadowOffsetY = 8;
      g.fillStyle = '#fff8ec';
      g.fill(card);
      g.shadowColor = 'transparent';
      g.strokeStyle = '#d9484f';
      g.lineWidth = 5;
      g.stroke(card);

      const pulse = 1 + Math.sin(amb * 6) * 0.06;
      const subBtn = new Path2D();
      rr(subBtn, -bw / 2 + 24, -bh / 2 + 16, bw * 0.56, bh - 32, 20);
      g.fillStyle = '#d9484f';
      g.fill(subBtn);
      g.fillStyle = '#fff';
      g.font = `900 ${isWide ? 30 : 34}px "Baloo 2","Nunito",sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.save();
      g.translate(-bw / 2 + 24 + bw * 0.28, 2);
      g.scale(pulse, pulse);
      g.fillText('🔔 INSCREVA-SE!', 0, 0);
      g.restore();

      g.fillStyle = '#46311f';
      g.font = `800 ${isWide ? 26 : 30}px "Baloo 2","Nunito",sans-serif`;
      g.fillText('👍 CURTA & COMPARTILHE', bw * 0.24, 2);
      g.restore();
    } else if (finale === 'fashion_flashes') {
      g.save();
      for (let i = 0; i < 6; i++) {
        const fp = (amb * 2.4 + i * 0.27) % 1;
        if (fp < 0.22) {
          const fx = (i * 317) % w;
          const fy = ((i * 193) % (h * 0.65)) + 80;
          g.fillStyle = `rgba(255,255,255,${((1 - fp / 0.22) * 0.75 * inA).toFixed(2)})`;
          g.beginPath();
          g.arc(fx, fy, 110, 0, TAU);
          g.fill();
        }
      }
      g.restore();
    } else if (finale === 'theater_curtain') {
      g.save();
      g.globalAlpha = inA * 0.94;
      const openW = clamp(p * 1.4, 0, 1);
      const cwSide = lerp(w * 0.5, w * 0.12, bO(openW));
      [-1, 1].forEach((side) => {
        g.fillStyle = '#881337';
        g.fillRect(side < 0 ? 0 : w - cwSide, 0, cwSide, h);
        g.fillStyle = '#facc15';
        g.fillRect(side < 0 ? cwSide - 12 : w - cwSide, 0, 12, h);
      });
      g.restore();
    } else if (finale === 'confetti_cannon') {
      g.save();
      const cols = ['#ff595e', '#ffca3a', '#4ecdc4', '#a855f7', '#ec4899'];
      for (let i = 0; i < 72; i++) {
        const px = ((i * 181 + Math.sin(amb * 3 + i) * 90) % w + w) % w;
        const py = ((i * 107 + amb * (210 + (i % 5) * 40)) % (h + 120)) - 60;
        g.save();
        g.translate(px, py);
        g.rotate(amb * 4 + i);
        g.globalAlpha = 0.92 * inA;
        g.fillStyle = cols[i % cols.length];
        g.fillRect(-11, -5, 22, 10);
        g.restore();
      }
      g.restore();
    } else if (finale === 'balloon_release') {
      g.save();
      const bCols = ['#f43f5e', '#facc15', '#38bdf8', '#a855f7', '#4ade80'];
      for (let i = 0; i < 20; i++) {
        const bp = (amb * 0.25 + i * 0.11) % 1;
        const bx = ((i * 197 + Math.sin(amb * 1.6 + i) * 40) % w + w) % w;
        const by = lerp(h + 80, -100, bp);
        g.globalAlpha = 0.9 * inA;
        g.strokeStyle = '#fff8ec';
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(bx, by + 32);
        g.quadraticCurveTo(bx + 12, by + 58, bx - 6, by + 85);
        g.stroke();
        g.fillStyle = bCols[i % bCols.length];
        g.beginPath();
        g.ellipse(bx, by, 26, 33, 0, 0, TAU);
        g.fill();
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.beginPath();
        g.ellipse(bx - 8, by - 12, 6, 10, -0.3, 0, TAU);
        g.fill();
      }
      g.restore();
    } else if (finale === 'heart_fireworks') {
      g.save();
      const bursts = [[w * 0.24, h * 0.22, 0], [w * 0.5, h * 0.16, 0.3], [w * 0.76, h * 0.24, 0.6]];
      const fCols = ['#f43f5e', '#fb7185', '#facc15', '#c084fc', '#38bdf8'];
      bursts.forEach(([bx, by, off], bi) => {
        const bp = (amb * 0.8 + off) % 1;
        const scale = bp * 9.5;
        g.globalAlpha = Math.sin(bp * Math.PI) * inA;
        for (let k = 0; k < 18; k++) {
          const t = (k / 18) * TAU;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          g.fillStyle = fCols[(bi + k) % fCols.length];
          g.beginPath();
          g.arc(bx + hx * scale, by + hy * scale, 5.5, 0, TAU);
          g.fill();
        }
      });
      g.restore();
    } else if (finale === 'polaroid_snap') {
      g.save();
      g.globalAlpha = inA * 0.95;
      g.strokeStyle = '#fffdf8';
      g.lineWidth = 42;
      g.strokeRect(21, 21, w - 42, h - 42);
      g.fillStyle = '#fffdf8';
      g.fillRect(0, h - 110, w, 110);
      g.fillStyle = '#46311f';
      g.font = '800 34px "Baloo 2","Nunito",sans-serif';
      g.textAlign = 'center';
      g.fillText('📸 POLAROID DO DESFILE · MELHOR LOOK!', cx, h - 44);
      g.restore();
    } else if (finale === 'magazine_cover') {
      g.save();
      g.globalAlpha = inA * 0.94;
      g.strokeStyle = '#facc15';
      g.lineWidth = 18;
      g.strokeRect(16, 16, w - 32, h - 32);
      g.fillStyle = '#d9484f';
      g.font = `900 ${isWide ? 72 : 66}px "Baloo 2","Nunito",sans-serif`;
      g.textAlign = 'center';
      g.strokeStyle = '#fffdf8';
      g.lineWidth = 10;
      const headY = isWide ? 94 : 132;
      g.strokeText('✨ PAPER VOGUE · EDIÇÃO TOP', cx, headY);
      g.fillText('✨ PAPER VOGUE · EDIÇÃO TOP', cx, headY);
      g.restore();
    } else if (finale === 'paper_snowglobe') {
      g.save();
      g.globalAlpha = inA * 0.92;
      const r = isWide ? 470 : 480;
      const gy = isWide ? 540 : 940;
      g.strokeStyle = 'rgba(220, 240, 255, 0.9)';
      g.lineWidth = 12;
      g.beginPath();
      g.arc(cx, gy, r, 0, TAU);
      g.stroke();
      for (let i = 0; i < 36; i++) {
        const ang = (i * 0.7 + amb * 0.8) % TAU;
        const dist = (i * 41) % (r - 24);
        const sx = cx + Math.cos(ang) * dist;
        const sy = gy + Math.sin(ang) * dist;
        g.fillStyle = 'rgba(255,255,255,0.85)';
        g.beginPath();
        g.arc(sx, sy, 4 + (i % 4), 0, TAU);
        g.fill();
      }
      g.restore();
    } else if (finale === 'butterfly_swarm') {
      g.save();
      const bCols = ['#f472b6', '#c084fc', '#38bdf8', '#fde047'];
      for (let i = 0; i < 22; i++) {
        const bp = (amb * 0.35 + i * 0.13) % 1;
        const bx = ((i * 211 + Math.sin(amb * 2.5 + i) * 80) % w + w) % w;
        const by = lerp(h + 40, -60, bp);
        const flap = 0.5 + 0.5 * Math.sin(amb * 12 + i);
        g.save();
        g.translate(bx, by);
        g.scale(0.5 + flap * 0.6, 1);
        g.globalAlpha = 0.9 * inA;
        g.fillStyle = bCols[i % bCols.length];
        g.beginPath();
        g.ellipse(-10, 0, 12, 16, -0.3, 0, TAU);
        g.ellipse(10, 0, 12, 16, 0.3, 0, TAU);
        g.fill();
        g.restore();
      }
      g.restore();
    } else if (finale === 'spotlight_bow' || finale === 'look_battle' || finale === 'disco_ball') {
      g.save();
      for (let i = 0; i < 18; i++) {
        const hp = (amb * 0.45 + i * 0.14) % 1;
        const hx = ((i * 197) % w) + Math.sin(hp * 6 + i) * 55;
        const hy = lerp(h + 20, 80, hp);
        ds(g, finale === 'look_battle' ? SPR.part.stars[i % 2] : SPR.part.hearts[i % 2], hx, hy, {
          scale: 0.75 * inA,
          alpha: Math.sin(hp * Math.PI) * inA,
          rot: Math.sin(hp * 4 + i) * 18,
        });
      }
      g.restore();
    }
  }

  private renderYouTube16x9(st: ReturnType<PaperDollEngine['evaluate']>, amb: number) {
    const g = this.ctx;
    if (!g || !this.TL) return;
    const TL = this.TL;
    const c = st.cycle;
    const M = TL.cycleInfos[c].mode;
    const lt = st.lt;
    const trio = TL.trioCombos[c];
    const rounds = TL.trioRounds[c];
    const finale: FinaleAnimation = this.scenes[c]?.finale || 'confetti_rain';
    const finaleStart = M.bounds[6];
    const isFinaleActive = lt >= finaleStart;
    const finaleP = isFinaleActive ? clamp((lt - finaleStart) / Math.max(0.5, M.len - finaleStart), 0, 1) : 0;

    if (this.bgCur !== st.bg) {
      this.bgPrev = this.bgCur;
      this.bgCur = st.bg;
      this.bgMixT = amb;
    }
    const mix = clamp((amb - this.bgMixT) / 1.1, 0, 1);
    if (mix < 1 && this.bgPrev >= 0) {
      g.drawImage(getWideBg(this.bgPrev), 0, 0);
      g.globalAlpha = mix;
      g.drawImage(getWideBg(this.bgCur), 0, 0);
      g.globalAlpha = 1;
    } else {
      g.drawImage(getWideBg(this.bgCur), 0, 0);
    }

    if (isFinaleActive) {
      this.renderFinaleBackdropEffects(g, YT_W, YT_H, finale, finaleP, lt, amb, true);
    }

    const nameOfItem = (slot: string, idx: number) => {
      if (slot === 'hair') return SPR.hair[idx]?.name || '';
      if (slot === 'top') return SPR.tops[idx]?.name || '';
      if (slot === 'bot') return SPR.bots[idx]?.name || '';
      if (slot === 'shoe') return SPR.shoes[idx]?.name || '';
      return SPR.acc[idx]?.name || '';
    };

    const roundWinOf = (slot: TrioRound['slot']) => {
      if (slot === 'hair') return M.hair;
      if (slot === 'top') return M.top;
      if (slot === 'bot') return M.bot;
      if (slot === 'shoe') return { a: M.shoe?.a, b: M.shoe?.b, f0: M.shL.f0, f1: M.shR.f1 };
      return M.acc;
    };

    const dollExtraBursts: { age: number; kind: string; x: number; y: number; n: number; seed: number }[] = [];
    const flyItems: { slot: string; idx: number; x: number; y: number; rot: number; scale: number; alpha: number; mirror?: boolean }[] = [];

    const gigD = amb - this.giggleT0;
    const gigBase = gigD >= 0 && gigD < 1.1 ? 1 - gigD / 1.1 : 0;

    for (let dIdx = 0; dIdx < 3; dIdx++) {
      const cb = trio[dIdx];
      const dAmb = amb + dIdx * 0.45;
      const dlt = lt;

      const pieces: Record<string, { mode: string; x: number; y: number; rot: number; scale: number; alpha: number; age: number; p: number }> = {};
      const evalSlot = (slotKey: string, win: { f0: number; f1: number }, roundIdx: number, sprIdx: number) => {
        const cfg = SLOTS[slotKey];
        const anchor = cfg.anchorFn ? cfg.anchorFn(sprIdx) : cfg.anchor;
        const r = { mode: 'hidden', x: anchor[0], y: anchor[1], rot: 0, scale: 1, alpha: 1, age: 99, p: 0 };
        pieces[slotKey] = r;
        const out0 = M.outro != null && !st.last ? M.outro + cfg.outOrder * 0.28 : null;
        if (out0 != null && dlt >= out0) {
          const p = clamp((dlt - out0) / 0.95, 0, 1);
          if (p >= 1) return;
          const e = eI(p);
          r.mode = 'out';
          r.alpha = 1 - p;
          const worldStartX = TRIO_DOLL_X[dIdx] + (anchor[0] - 540) * TRIO_SCALE;
          const worldStartY = TRIO_FLOOR_Y + (anchor[1] - 1580) * TRIO_SCALE;
          flyItems.push({
            slot: slotKey,
            idx: sprIdx,
            x: lerp(worldStartX, worldStartX + (dIdx - 1) * 180, e),
            y: lerp(worldStartY, -160, e),
            rot: lerp(0, cfg.exitRot, e),
            scale: TRIO_SCALE,
            alpha: 1 - p,
            mirror: Boolean(cfg.mirror),
          });
          return;
        }
        if (dlt < win.f0) return;
        if (dlt < win.f1) {
          const p = (dlt - win.f0) / Math.max(0.05, win.f1 - win.f0);
          const e = eIO(p);
          const q = 1 - e;
          const cardSlot = dIdx;
          const fx = TRIO_CARD_X[cardSlot];
          const fy = TRIO_CARD_Y;
          const tx = TRIO_DOLL_X[dIdx] + (anchor[0] - 540) * TRIO_SCALE;
          const ty = TRIO_FLOOR_Y + (anchor[1] - 1580) * TRIO_SCALE;
          const cx = (fx + tx) / 2;
          const cy = Math.min(fy, ty) - 90;
          r.mode = 'fly';
          r.p = p;
          const wx = q * q * fx + 2 * q * e * cx + e * e * tx;
          const wy = q * q * fy + 2 * q * e * cy + e * e * ty;
          flyItems.push({
            slot: slotKey,
            idx: sprIdx,
            x: wx,
            y: wy,
            rot: lerp((cardSlot - 1) * 10, 0, eO(p)) + (cfg.twirl ? Math.sin(p * Math.PI) * cfg.twirl : 0),
            scale: lerp(0.32, TRIO_SCALE, bO(p)),
            alpha: 1,
            mirror: Boolean(cfg.mirror),
          });
          return;
        }
        r.mode = 'on';
        r.age = dlt - win.f1;
        const arrivalAge = dlt - win.f1;
        if (arrivalAge >= 0 && arrivalAge <= 1.2) {
          const tx = TRIO_DOLL_X[dIdx] + (anchor[0] - 540) * TRIO_SCALE;
          const ty = TRIO_FLOOR_Y + (anchor[1] - 1580) * TRIO_SCALE - (slotKey === 'hair' ? 75 : 0);
          dollExtraBursts.push({ age: arrivalAge, kind: 'spark', x: tx, y: ty, n: slotKey === 'shL' || slotKey === 'shR' ? 5 : 9, seed: c * 97 + dIdx * 31 + cfg.outOrder * 13 });
        }
      };

      evalSlot('hair', M.hair, 0, cb.hair);
      evalSlot('top', M.top, 1, cb.top);
      evalSlot('bot', M.bot, 2, cb.bot);
      evalSlot('shL', M.shL, 3, cb.shoe);
      evalSlot('shR', M.shR, 3, cb.shoe);
      evalSlot('acc', M.acc, 4, cb.acc);

      const dd = { armL: 7, armR: 7, legL: 0, legR: 0, tilt: 0, jump: 0, squash: 1, sx: 1, rot: 0, pop: 1, alpha: 1, happy: 0, wink: 0, mouth: 'smile' };
      if (c === 0) {
        const p = clamp((dlt - (M.pop[0] + dIdx * 0.12)) / Math.max(0.2, M.pop[1] - M.pop[0]), 0, 1);
        dd.pop = 0.5 + 0.5 * bO(p);
        dd.alpha = clamp(p * 2.2, 0, 1);
      }
      let raise = 0;
      [M.top, M.bot, M.acc].forEach((w) => {
        raise = Math.max(raise, trap(dlt, w.f0 - 0.45, w.f1 - 0.1, 0.35));
      });
      dd.armL = 7 + raise * 42;
      dd.armR = 7 + raise * 42;
      if (M.wave) {
        const wv = trap(dlt, M.wave[0], M.wave[1], 0.35);
        dd.armR += wv * (135 + Math.sin(dlt * 9 + dIdx) * 13);
        dd.happy = Math.max(dd.happy, wv * 0.75);
      }
      if (M.kicks) {
        dd.legL += pul(dlt, M.kicks[0], 0.45) * 14;
        dd.legR += pul(dlt, M.kicks[1], 0.45) * 14;
      }
      if (M.adm) {
        const a = trap(dlt, M.adm[0], M.adm[1], 0.6);
        dd.tilt += a * Math.sin((dlt - M.adm[0]) * 1.8 + dIdx) * 6;
        dd.armL += a * 12;
        dd.armR += a * 12;
        dd.happy = Math.max(dd.happy, a * 0.85);
      }
      const hopT = M.hop + dIdx * 0.14;
      dd.jump -= pul(dlt, hopT, 0.5) * 48 + pul(dlt, hopT + 0.65, 0.5) * 36;
      dd.squash = 1 - pul(dlt, hopT + 0.45, 0.2) * 0.05;
      const sp = clamp((dlt - (M.spin[0] + dIdx * 0.1)) / Math.max(0.3, M.spin[1] - M.spin[0]), 0, 1);
      if (sp > 0 && sp < 1) {
        const a = eIO(sp) * TAU;
        let sx = Math.cos(a);
        if (Math.abs(sx) < 0.08) sx = 0.08 * (sx < 0 ? -1 : 1);
        dd.sx = sx;
        dd.rot = Math.sin(a) * 3;
        dd.jump -= Math.sin(Math.PI * sp) * 40;
        dd.mouth = 'o';
      }
      [M.hair, M.top, M.bot, M.shL, M.shR, M.acc].forEach((w) => {
        const a = dlt - w.f1;
        if (a >= 0 && a < 1.1) dd.happy = Math.max(dd.happy, 1 - a / 1.1);
      });
      if (dlt >= M.spin[1]) dd.happy = Math.max(dd.happy, 0.88);
      if (dlt >= M.wink + dIdx * 0.25 && dlt < M.wink + dIdx * 0.25 + 0.35) dd.wink = 1;

      const env = {
        tilt: dd.tilt + Math.sin(dAmb * 0.6) * 1.4,
        bob: Math.sin(dAmb * 1.9 + 1) * 2.5,
        legSway: Math.sin(dAmb * 1.1) * 0.6,
        breathe: 1 + Math.sin(dAmb * 1.9) * 0.01,
        swayL: Math.sin(dAmb * 1.3) * 1.3,
        swayR: Math.sin(dAmb * 1.3 + 2) * 1.3,
        gig: this.App.activeTrioSlot === dIdx ? gigBase : gigBase * 0.45,
      };
      this.applyPoseAnimation(dd, env, cb.pose, dAmb, dIdx * 0.9);
      if (isFinaleActive) {
        this.applyFinaleChoreography(dd, env, finale, lt, M, dIdx, amb, true);
      }

      const scaleTot = TRIO_SCALE * this.FX.zoom;
      const gigJump = this.App.activeTrioSlot === dIdx ? -pul(amb, this.giggleT0, 0.55) * 24 : 0;
      const lift = -(dd.jump * TRIO_SCALE + gigJump);
      const shScale = clamp(1 - lift / 200, 0.5, 1) * Math.max(0.2, Math.abs(dd.sx));
      const dx = TRIO_DOLL_X[dIdx];

      if (this.FX.shadow) {
        g.fillStyle = `rgba(90,60,40,${(0.18 * shScale * dd.alpha).toFixed(3)})`;
        g.beginPath();
        g.ellipse(dx, TRIO_FLOOR_Y + 4, (132 * shScale + 24) * this.FX.zoom, 15 * shScale + 4, 0, 0, TAU);
        g.fill();
      }

      this.renderDollToCtx(this.dollCtx, cb, pieces, dd, dAmb, env, false);
      g.save();
      g.globalAlpha = dd.alpha;
      g.translate(dx, TRIO_FLOOR_Y + dd.jump * TRIO_SCALE + gigJump);
      g.rotate(dd.rot * RAD);
      g.scale(dd.sx * dd.pop * scaleTot, dd.pop * dd.squash * scaleTot);
      g.translate(-540, -1580);
      g.drawImage(this.dollCanvas, 0, 0);
      g.restore();

      const chInfo = CHARS[cb.char] || CHARS[0];
      const isSelected = !this.App.recording && this.App.activeTrioSlot === dIdx;
      g.save();
      g.globalAlpha = dd.alpha;
      g.font = '800 22px "Baloo 2","Nunito",sans-serif';
      const label = `${chInfo.emoji} ${chInfo.name}`;
      const lw = g.measureText(label).width + 36;
      const bp = new Path2D();
      rr(bp, dx - lw / 2, TRIO_FLOOR_Y + 12, lw, 38, 19);
      g.fillStyle = isSelected ? '#fff8ec' : 'rgba(255, 248, 236, 0.9)';
      g.fill(bp);
      g.strokeStyle = isSelected ? '#eda73f' : TRIO_DOLL_COLORS[dIdx];
      g.lineWidth = isSelected ? 4 : 2.5;
      g.stroke(bp);
      g.fillStyle = '#46311f';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(label, dx, TRIO_FLOOR_Y + 32);
      g.restore();
    }

    if (dltWithin(lt, M.spin[0], M.spin[0] + 1.5)) {
      TRIO_DOLL_X.forEach((dx, i) => {
        dollExtraBursts.push({ age: lt - M.spin[0], kind: 'confetti', x: dx, y: 660, n: 14, seed: c * 43 + i * 19 });
      });
    }
    if (dltWithin(lt, M.spin[1], M.spin[1] + 1.5)) {
      TRIO_DOLL_X.forEach((dx, i) => {
        dollExtraBursts.push({ age: lt - M.spin[1], kind: 'hearts', x: dx, y: 480, n: 9, seed: c * 59 + i * 23 });
      });
    }

    flyItems.forEach((fi) => {
      ds(g, this.flyOf(fi.slot, fi.idx), fi.x, fi.y, {
        rot: fi.rot,
        scale: fi.scale,
        alpha: fi.alpha,
        mirror: fi.mirror,
      });
    });

    for (let rIdx = 0; rIdx < rounds.length; rIdx++) {
      const rnd = rounds[rIdx];
      const win = roundWinOf(rnd.slot);
      if (win.a == null || win.b == null || lt < win.a || lt >= win.f0) continue;

      const inP = bO(clamp((lt - win.a) / 0.5, 0, 1));
      const spinStart = win.b - 1.05;
      const lockAt = win.b - 0.25;
      const isSpinning = lt >= spinStart && lt < lockAt;
      const isLocked = lt >= lockAt;
      const spinStep = isSpinning ? Math.floor((lt - spinStart) * 11) : 0;

      g.save();
      g.globalAlpha = inP;
      const statusTxt = isLocked
        ? `🎯 SORTEADO! 1 PARA CADA BONECA · ${TRIO_SLOT_LABELS[rnd.slot].toUpperCase()}`
        : isSpinning
          ? `🎲 SORTEANDO ${TRIO_SLOT_LABELS[rnd.slot].toUpperCase()}...`
          : `🎁 3 OBJETOS NA MESA · ${TRIO_SLOT_LABELS[rnd.slot].toUpperCase()}`;
      g.font = '800 24px "Baloo 2","Nunito",sans-serif';
      const tw = g.measureText(statusTxt).width + 44;
      const tp = new Path2D();
      rr(tp, 960 - tw / 2, 24, tw, 44, 22);
      g.fillStyle = isLocked ? '#d9484f' : '#fff8ec';
      g.fill(tp);
      g.strokeStyle = isLocked ? '#b23840' : '#b98d5e';
      g.lineWidth = 3;
      g.stroke(tp);
      g.fillStyle = isLocked ? '#fff' : '#46311f';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(statusTxt, 960, 47);
      g.restore();

      for (let cardIdx = 0; cardIdx < 3; cardIdx++) {
        const targetOptIdx = rnd.cardForDoll[cardIdx] ?? cardIdx;
        const objIdx = isLocked
          ? rnd.assigned[cardIdx]
          : isSpinning
            ? rnd.options[(targetOptIdx + spinStep) % 3]
            : rnd.options[cardIdx];
        const cx = TRIO_CARD_X[cardIdx];
        const cy = TRIO_CARD_Y + Math.sin((lt - win.a) * 2.4 + cardIdx * 1.9) * 6;

        const dColor = TRIO_DOLL_COLORS[cardIdx];
        const dChar = CHARS[trio[cardIdx].char] || CHARS[cardIdx];

        g.save();
        g.globalAlpha = inP;
        g.translate(cx, cy);

        g.shadowColor = 'rgba(70,49,31,.24)';
        g.shadowBlur = 16;
        g.shadowOffsetY = 7;
        g.fillStyle = '#fff8ec';
        g.fill(ell(0, 0, 102, 102));
        g.shadowColor = 'transparent';
        g.strokeStyle = isSpinning || isLocked ? dColor : 'rgba(185,141,94,.75)';
        g.lineWidth = isLocked ? 5.5 : 3;
        g.setLineDash(isLocked ? [] : [9, 7]);
        g.stroke(ell(0, 0, 92, 92));
        g.setLineDash([]);

        ds(g, this.flyOf(rnd.slot, objIdx), 0, -4, { scale: 0.34 * inP });

        if (isSpinning || isLocked) {
          const badgeTxt = `${dChar.emoji} ${dChar.name}`;
          g.font = '800 20px "Baloo 2","Nunito",sans-serif';
          const bw = g.measureText(badgeTxt).width + 26;
          const bp = new Path2D();
          rr(bp, -bw / 2, -124, bw, 34, 17);
          g.fillStyle = dColor;
          g.fill(bp);
          g.strokeStyle = '#fff8ec';
          g.lineWidth = 2.5;
          g.stroke(bp);
          g.fillStyle = '#fff';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(badgeTxt, 0, -106);
        } else {
          g.fillStyle = '#b98d5e';
          g.beginPath();
          g.arc(74, -74, 20, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.font = '800 21px "Baloo 2","Nunito",sans-serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText(`${cardIdx + 1}`, 74, -73);
        }

        const itemLabel = nameOfItem(rnd.slot, objIdx);
        g.font = '800 20px "Nunito",sans-serif';
        const lw = Math.min(280, g.measureText(itemLabel).width + 30);
        const lp = new Path2D();
        rr(lp, -lw / 2, 110, lw, 36, 18);
        g.fillStyle = isLocked ? dColor : '#f0dfba';
        g.fill(lp);
        g.strokeStyle = 'rgba(120,82,56,.45)';
        g.lineWidth = 2;
        g.stroke(lp);
        g.fillStyle = isLocked ? '#fff' : '#46311f';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(itemLabel, 0, 129, lw - 18);
        g.restore();

        if (isLocked) {
          const tx = TRIO_DOLL_X[cardIdx];
          const ty = 430;
          g.save();
          g.globalAlpha = 0.72 * inP;
          g.strokeStyle = dColor;
          g.lineWidth = 4;
          g.setLineDash([10, 8]);
          g.beginPath();
          g.moveTo(cx, cy + 148);
          g.quadraticCurveTo((cx + tx) / 2, (cy + 148 + ty) / 2 - 20, tx, ty);
          g.stroke();
          g.setLineDash([]);
          g.restore();
        }
      }
    }

    dollExtraBursts.forEach((b) => this.drawBurst(g, b));
    for (let i = this.giggleBursts.length - 1; i >= 0; i--) {
      const gb = this.giggleBursts[i];
      const a = amb - gb.t0;
      if (a > 1.6) {
        this.giggleBursts.splice(i, 1);
        continue;
      }
      this.drawBurst(g, { age: a, kind: gb.kind || 'hearts', x: gb.x, y: gb.y, n: gb.n || 8, seed: gb.seed });
    }

    this.drawWeatherParticles(g, YT_W, YT_H, amb);
    if (isFinaleActive) {
      this.renderFinaleForegroundEffects(g, YT_W, YT_H, finale, finaleP, lt, amb, true);
    }

    const anyCardActive = rounds.some((rnd) => {
      const win = roundWinOf(rnd.slot);
      return win.a != null && lt >= win.a && lt < win.f0;
    });
    if (this.FX.banner && !anyCardActive) {
      const sceneIcon = this.sceneIconFor(this.bgCur);
      g.save();
      g.translate(960, 56);
      const bw = 620;
      const bh = 64;
      const p = new Path2D();
      rr(p, -bw / 2, -bh / 2, bw, bh, 18);
      g.shadowColor = 'rgba(96,62,38,.2)';
      g.shadowBlur = 10;
      g.shadowOffsetY = 5;
      g.fillStyle = '#fff8ec';
      g.fill(p);
      g.shadowColor = 'transparent';
      g.strokeStyle = 'rgba(185,141,94,.7)';
      g.lineWidth = 2.6;
      g.stroke(p);
      g.fillStyle = '#b23840';
      g.font = '800 32px "Baloo 2","Nunito",sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const scCfg = this.scenes[c];
      const scPrefix = TL.cycles > 1 ? `${scCfg?.title || `Cena ${c + 1}`} (${c + 1}/${TL.cycles}) · ` : '';
      g.fillText(`✂️ ${scPrefix}${BG_NAMES[st.bg]} ${sceneIcon}`, 0, 2);
      g.restore();

      const sc = SCENES[st.scene];
      const pop = bO(clamp(st.sceneT / 0.45, 0, 1));
      g.save();
      g.translate(960, 114);
      g.scale(pop, pop);
      g.font = '700 24px "Baloo 2","Nunito",sans-serif';
      const label = `${sc.e} ${sc.n}`;
      const w = g.measureText(label).width + 44;
      const cp = new Path2D();
      rr(cp, -w / 2, -21, w, 42, 21);
      g.fillStyle = sc.c;
      g.fill(cp);
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(label, 0, 2);
      g.restore();
    }

    if (this.FX.vig > 0) {
      g.save();
      g.globalAlpha = this.FX.vig;
      g.drawImage(SPR.wideVignette, 0, 0);
      g.restore();
    }
    if (this.FX.warm > 0) {
      g.save();
      g.globalCompositeOperation = 'soft-light';
      g.fillStyle = `rgba(255,176,96,${(this.FX.warm * 0.75).toFixed(3)})`;
      g.fillRect(0, 0, YT_W, YT_H);
      g.restore();
    }
    const gp = getGrainPat();
    if (this.FX.grain > 0 && gp) {
      g.save();
      g.globalAlpha = this.FX.grain;
      g.fillStyle = gp;
      g.fillRect(0, 0, YT_W, YT_H);
      g.restore();
    }
    if (this.FX.guides && !this.App.recording) {
      g.save();
      g.strokeStyle = 'rgba(217,72,79,.55)';
      g.lineWidth = 3;
      g.setLineDash([14, 12]);
      g.strokeRect(48, 36, YT_W - 96, YT_H - 72);
      g.setLineDash([]);
      g.restore();
    }
  }

  renderThumbnail(
    targetCanvas: HTMLCanvasElement,
    opts: {
      headline: string;
      subheadline: string;
      badge: string;
      themeIdx: number;
      showMysteryObjects: boolean;
      showGlow: boolean;
    }
  ) {
    const TW = 1280;
    const TH = 720;
    if (targetCanvas.width !== TW) targetCanvas.width = TW;
    if (targetCanvas.height !== TH) targetCanvas.height = TH;
    const g = targetCanvas.getContext('2d');
    if (!g || !this.TL) return;

    const c = this.curCycle();
    const bgIdx = this.TL.bgs[c] ?? 0;
    const bgCanvas = getWideBg(bgIdx);
    g.drawImage(bgCanvas, 0, 0, TW, TH);

    const themes = [
      { top: '#ffeb3b', bot: '#ff9800', badgeBg: '#d9484f', stroke: '#3a1f10' },
      { top: '#ffffff', bot: '#ffe0f0', badgeBg: '#a678a8', stroke: '#3a143c' },
      { top: '#80f5ff', bot: '#38b6ff', badgeBg: '#2e6246', stroke: '#102d3a' },
      { top: '#ff9bb8', bot: '#ff4b72', badgeBg: '#eda73f', stroke: '#421222' },
    ];
    const th = themes[clamp(opts.themeIdx, 0, themes.length - 1)];

    const topGrad = g.createLinearGradient(0, 0, 0, 260);
    topGrad.addColorStop(0, 'rgba(30, 16, 8, 0.52)');
    topGrad.addColorStop(1, 'rgba(30, 16, 8, 0)');
    g.fillStyle = topGrad;
    g.fillRect(0, 0, TW, 260);

    const botGrad = g.createLinearGradient(0, TH - 210, 0, TH);
    botGrad.addColorStop(0, 'rgba(30, 16, 8, 0)');
    botGrad.addColorStop(1, 'rgba(30, 16, 8, 0.62)');
    g.fillStyle = botGrad;
    g.fillRect(0, TH - 210, TW, 210);

    const fullPieces: Record<string, { mode: string; x: number; y: number; rot: number; scale: number; alpha: number; age: number; p: number }> = {
      hair: { mode: 'on', x: 540, y: 555, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
      top: { mode: 'on', x: 540, y: 905, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
      bot: { mode: 'on', x: 540, y: 1085, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
      shL: { mode: 'on', x: 492, y: 1480, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
      shR: { mode: 'on', x: 588, y: 1480, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
      acc: { mode: 'on', x: 540, y: 806, rot: 0, scale: 1, alpha: 1, age: 9, p: 1 },
    };

    const combos = this.App.stageFormat === 'youtube_16_9'
      ? this.TL.trioCombos[c]
      : [this.TL.combos[c]];

    const positions = combos.length === 3 ? [255, 640, 1025] : [640];
    const dollScale = combos.length === 3 ? 0.39 : 0.45;
    const floorY = 678;

    positions.forEach((px, idx) => {
      if (opts.showGlow) {
        const rg = g.createRadialGradient(px, 440, 20, px, 440, 230);
        rg.addColorStop(0, 'rgba(255, 246, 200, 0.72)');
        rg.addColorStop(1, 'rgba(255, 246, 200, 0)');
        g.fillStyle = rg;
        g.beginPath();
        g.arc(px, 440, 230, 0, TAU);
        g.fill();
      }
      g.fillStyle = 'rgba(40,22,10,0.28)';
      g.beginPath();
      g.ellipse(px, floorY + 4, 110, 14, 0, 0, TAU);
      g.fill();

      const cb = combos[idx];
      const dd = { armL: 16, armR: idx === 1 ? 120 : 20, legL: 0, legR: 0, tilt: (idx - 1) * 3, jump: 0, squash: 1, sx: 1, rot: 0, pop: 1, alpha: 1, happy: 0.9, wink: idx === 2 ? 1 : 0, mouth: 'smile' };
      const env = { tilt: (idx - 1) * 3, bob: 0, legSway: 0, breathe: 1, swayL: 0, swayR: 0, gig: 0.6 };
      this.applyPoseAnimation(dd, env, cb.pose, 0.42 + idx * 0.5, idx * 0.8);
      this.renderDollToCtx(this.dollCtx, cb, fullPieces, dd, 1.2 + idx * 0.5, env, false);
      g.save();
      g.translate(px, floorY + dd.jump * dollScale);
      g.rotate(dd.rot * RAD);
      g.scale(dd.sx * dollScale, dd.squash * dollScale);
      g.translate(-540, -1580);
      g.drawImage(this.dollCanvas, 0, 0);
      g.restore();
    });

    if (opts.showMysteryObjects) {
      const round = this.TL.trioRounds[c]?.[1] || this.TL.trioRounds[c]?.[0];
      const mPos: [number, number, number][] = [[135, 250, -8], [1145, 250, 8], [640, 215, 0]];
      const optsArr = round ? round.options : [0, 1, 2];
      const slot = round ? round.slot : 'top';
      optsArr.slice(0, 3).forEach((itemIdx, k) => {
        const [mx, my, mrot] = mPos[k];
        if (k === 2 && combos.length === 3) return;
        g.save();
        g.translate(mx, my);
        g.rotate(mrot * RAD);
        g.shadowColor = 'rgba(0,0,0,0.45)';
        g.shadowBlur = 16;
        g.fillStyle = '#fff8ec';
        g.fill(ell(0, 0, 74, 74));
        g.shadowColor = 'transparent';
        g.strokeStyle = th.badgeBg;
        g.lineWidth = 6;
        g.stroke(ell(0, 0, 68, 68));
        ds(g, this.flyOf(slot, itemIdx), 0, 0, { scale: 0.25 });
        g.fillStyle = '#d9484f';
        g.beginPath();
        g.arc(52, -52, 20, 0, TAU);
        g.fill();
        g.fillStyle = '#fff';
        g.font = '900 24px "Baloo 2","Nunito",sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('?', 52, -51);
        g.restore();
      });
    }

    if (opts.badge.trim()) {
      g.save();
      g.translate(TW / 2, 46);
      g.font = '900 26px "Baloo 2","Nunito",sans-serif';
      const bTxt = opts.badge.trim().toUpperCase();
      const bw = Math.min(TW - 80, g.measureText(bTxt).width + 52);
      const bp = new Path2D();
      rr(bp, -bw / 2, -23, bw, 46, 23);
      g.shadowColor = 'rgba(0,0,0,0.4)';
      g.shadowBlur = 10;
      g.fillStyle = th.badgeBg;
      g.fill(bp);
      g.shadowColor = 'transparent';
      g.strokeStyle = '#fffdf4';
      g.lineWidth = 3.5;
      g.stroke(bp);
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(bTxt, 0, 1, bw - 26);
      g.restore();
    }

    if (opts.headline.trim()) {
      g.save();
      g.font = '900 82px "Baloo 2","Nunito",sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const headTxt = opts.headline.trim().toUpperCase();
      const tGrad = g.createLinearGradient(0, 88, 0, 165);
      tGrad.addColorStop(0, th.top);
      tGrad.addColorStop(1, th.bot);
      g.lineJoin = 'round';
      g.shadowColor = 'rgba(0,0,0,0.65)';
      g.shadowBlur = 16;
      g.shadowOffsetY = 7;
      g.strokeStyle = th.stroke;
      g.lineWidth = 16;
      g.strokeText(headTxt, TW / 2, 128, TW - 90);
      g.shadowColor = 'transparent';
      g.fillStyle = tGrad;
      g.fillText(headTxt, TW / 2, 128, TW - 90);
      g.restore();
    }

    if (opts.subheadline.trim()) {
      g.save();
      g.translate(TW / 2, TH - 52);
      g.font = '900 34px "Baloo 2","Nunito",sans-serif';
      const sTxt = opts.subheadline.trim();
      const sw = Math.min(TW - 90, g.measureText(sTxt).width + 64);
      const sp = new Path2D();
      rr(sp, -sw / 2, -29, sw, 58, 16);
      g.shadowColor = 'rgba(0,0,0,0.45)';
      g.shadowBlur = 12;
      g.fillStyle = '#fff8ec';
      g.fill(sp);
      g.shadowColor = 'transparent';
      g.strokeStyle = th.badgeBg;
      g.lineWidth = 4.5;
      g.stroke(sp);
      g.fillStyle = '#46311f';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(sTxt, 0, 2, sw - 34);
      g.restore();
    }
  }

  private drawBurst(g: CanvasRenderingContext2D, b: { age: number; kind: string; x: number; y: number; n: number; seed: number }) {
    const p = clamp(b.age / 1.6, 0, 1);
    const r = rng(b.seed);
    const n = Math.round(b.n * this.FX.spark);
    for (let j = 0; j < n; j++) {
      const a = r() * TAU;
      const dist = 60 + r() * 130;
      const spin = (r() * 2 - 1) * 180;
      let size = 0.5 + r() * 0.7;
      let x = b.x + Math.cos(a) * dist * eO(p);
      let y = b.y + Math.sin(a) * dist * eO(p);
      let alpha = 1 - p;
      let s: SpriteObj | null = null;
      let rot = p * spin;
      if (b.kind === 'spark') {
        s = j % 3 === 0 ? SPR.part.spark : SPR.part.stars[j % 2];
        alpha = (1 - p) * (0.6 + 0.4 * Math.sin(p * 12 + j));
      } else if (b.kind === 'hearts') {
        s = SPR.part.hearts[j % 2];
        x = b.x + (r() * 2 - 1) * 120 + Math.sin(p * 6 + j) * 24;
        y = b.y - p * (150 + r() * 120);
        rot = Math.sin(p * 5 + j) * 18;
      } else if (b.kind === 'confetti') {
        const k = j % 4;
        s = k === 0 ? SPR.part.flakes[j % 3] : k === 1 ? SPR.part.hearts[j % 2] : k === 2 ? SPR.part.stars[j % 2] : SPR.part.spark;
        y += p * p * 170;
      } else if (b.kind === 'glint') {
        s = SPR.part.spark;
        const gp = Math.sin(Math.PI * p);
        x = b.x + (r() * 2 - 1) * 46;
        y = b.y + (r() * 2 - 1) * 60;
        alpha = gp;
        size = 0.4 + gp * 0.9;
      }
      if (s) ds(g, s, x, y, { rot, scale: size, alpha });
    }
  }

  private snowArr = (() => {
    const r = rng(1234);
    const a: { x0: number; y0: number; sp: number; dr: number; ph: number; s: number; idx: number; al: number; rs: number }[] = [];
    for (let i = 0; i < 150; i++) {
      a.push({ x0: r() * W, y0: r() * H, sp: 40 + r() * 70, dr: 20 + r() * 40, ph: r() * TAU, s: (10 + r() * 16) / 52, idx: Math.floor(r() * 3), al: 0.35 + r() * 0.5, rs: (r() * 2 - 1) * 40 });
    }
    return a;
  })();

  private render(st: ReturnType<PaperDollEngine['evaluate']>, amb: number) {
    const g = this.ctx;
    if (!g) return;
    if (this.App.stageFormat === 'youtube_16_9') {
      if (this.canvas && (this.canvas.width !== YT_W || this.canvas.height !== YT_H)) {
        this.canvas.width = YT_W;
        this.canvas.height = YT_H;
      }
      this.renderYouTube16x9(st, amb);
      return;
    }
    if (this.canvas && (this.canvas.width !== W || this.canvas.height !== H)) {
      this.canvas.width = W;
      this.canvas.height = H;
    }
    if (this.bgCur !== st.bg) {
      this.bgPrev = this.bgCur;
      this.bgCur = st.bg;
      this.bgMixT = amb;
    }
    const mix = clamp((amb - this.bgMixT) / 1.1, 0, 1);
    if (mix < 1 && this.bgPrev >= 0) {
      g.drawImage(SPR.bgs[this.bgPrev], 0, 0);
      g.globalAlpha = mix;
      g.drawImage(SPR.bgs[this.bgCur], 0, 0);
      g.globalAlpha = 1;
    } else {
      g.drawImage(SPR.bgs[this.bgCur], 0, 0);
    }

    const M = this.TL ? this.TL.cycleInfos[st.cycle]?.mode : null;
    const finale: FinaleAnimation = this.scenes[st.cycle]?.finale || 'confetti_rain';
    const finaleStart = M ? M.bounds[6] : 999;
    const isFinaleActive = Boolean(M && st.lt >= finaleStart);
    const finaleP = M && isFinaleActive ? clamp((st.lt - finaleStart) / Math.max(0.5, M.len - finaleStart), 0, 1) : 0;

    if (isFinaleActive && M) {
      this.renderFinaleBackdropEffects(g, W, H, finale, finaleP, st.lt, amb, false);
    }

    const gigD = amb - this.giggleT0;
    const gig = gigD >= 0 && gigD < 1.1 ? 1 - gigD / 1.1 : 0;
    const env = {
      amb,
      tilt: st.doll.tilt + Math.sin(amb * 0.6) * 1.4,
      bob: Math.sin(amb * 1.9 + 1) * 2.5,
      legSway: Math.sin(amb * 1.1) * 0.6,
      breathe: 1 + Math.sin(amb * 1.9) * 0.01,
      swayL: Math.sin(amb * 1.3) * 1.3,
      swayR: Math.sin(amb * 1.3 + 2) * 1.3,
      gig,
    };

    const d = { ...st.doll };
    this.applyPoseAnimation(d, env, st.combo.pose, amb, 0);
    if (isFinaleActive && M) {
      this.applyFinaleChoreography(d, env, finale, st.lt, M, 0, amb, false);
    }
    g.save();
    if (this.FX.zoom !== 1) {
      g.translate(540, 1580);
      g.scale(this.FX.zoom, this.FX.zoom);
      g.translate(-540, -1580);
    }
    const gigJump = -pul(amb, this.giggleT0, 0.55) * 30;
    const lift = -(d.jump + gigJump);
    const shScale = clamp(1 - lift / 320, 0.5, 1) * Math.max(0.2, Math.abs(d.sx));
    if (this.FX.shadow) {
      g.fillStyle = `rgba(90,60,40,${(0.16 * shScale * d.alpha).toFixed(3)})`;
      g.beginPath();
      g.ellipse(540, 1582, 215 * shScale + 40, 24 * shScale + 7, 0, 0, TAU);
      g.fill();
    }

    this.renderDollToCtx(this.dollCtx, st.combo, st.pieces, d, amb, env, true);
    const popAge = amb - this.charPop;
    const popK = popAge >= 0 && popAge < 0.8 ? 0.6 + 0.4 * bO(clamp(popAge / 0.8, 0, 1)) : 1;
    g.save();
    g.globalAlpha = d.alpha;
    g.translate(540, 1580 + d.jump + gigJump);
    g.rotate(d.rot * RAD);
    g.scale(d.sx * d.pop * popK, d.pop * d.squash * popK);
    g.translate(-540, -1580);
    g.drawImage(this.dollCanvas, 0, 0);
    g.restore();

    // Previews
    st.previews.forEach((pv) => {
      g.save();
      g.globalAlpha = pv.alpha;
      g.translate(pv.x, pv.y);
      g.shadowColor = 'rgba(96,62,38,.2)';
      g.shadowBlur = 14;
      g.shadowOffsetY = 8;
      g.fillStyle = '#fff8ec';
      g.fill(ell(0, 0, 152, 152));
      g.shadowColor = 'transparent';
      g.strokeStyle = 'rgba(185,141,94,.6)';
      g.lineWidth = 3;
      g.setLineDash([10, 8]);
      g.stroke(ell(0, 0, 138, 138));
      g.setLineDash([]);
      ds(g, this.flyOf(pv.slot, pv.idx), 0, -6, { scale: pv.scale });
      if (pv.ring > 0) {
        g.strokeStyle = '#d9484f';
        g.lineWidth = 6;
        g.setLineDash([16, 10]);
        g.globalAlpha = pv.alpha * pv.ring;
        g.stroke(ell(0, 0, 168, 168));
        g.setLineDash([]);
        if (pv.ok) {
          g.fillStyle = '#d9484f';
          g.beginPath();
          g.arc(118, -118, 26, 0, TAU);
          g.fill();
          g.fillStyle = '#fff';
          g.font = '800 30px "Nunito", sans-serif';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('✓', 118, -116);
        }
      }
      g.globalAlpha = pv.alpha;
      g.font = '700 28px "Baloo 2","Nunito",sans-serif';
      const w = Math.min(430, g.measureText(pv.label).width + 44);
      const lp = new Path2D();
      rr(lp, -w / 2, 176, w, 52, 26);
      g.fillStyle = pv.ok ? '#d9484f' : '#f0dfba';
      g.fill(lp);
      g.strokeStyle = 'rgba(150,105,60,.5)';
      g.lineWidth = 2.6;
      g.stroke(lp);
      g.fillStyle = pv.ok ? '#fff' : '#5d452e';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(pv.label, 0, 203, w - 24);
      g.restore();
    });

    // Flying pieces
    SLOT_KEYS.forEach((slot) => {
      const p = st.pieces[slot];
      if (!p || p.mode === 'hidden' || p.mode === 'on' || this.swapActive(slot)) return;
      const o = { rot: p.rot, scale: p.scale, alpha: p.alpha, mirror: Boolean(SLOTS[slot].mirror) };
      const e = p.mode === 'fly' ? eO(p.p) : 1;
      if (slot === 'hair') {
        o.rot += env.tilt * e + Math.sin(env.amb * 1.1) * 0.8 * e;
        p.y += env.bob * e;
      }
      if (slot === 'shL') o.rot += env.legSway * e;
      if (slot === 'shR') o.rot -= env.legSway * e;
      ds(g, this.flyOf(slot, this.idxOf(st.combo, slot)), p.x, p.y, o);
    });

    // Tags
    st.tags.forEach((t) => {
      g.save();
      g.translate(t.x, t.y);
      g.rotate(-3 * RAD);
      g.font = '800 28px "Nunito", sans-serif';
      const w = g.measureText(t.text).width + 48;
      const p = new Path2D();
      rr(p, -w / 2, -22, w, 46, 12);
      g.fillStyle = '#f0dfba';
      g.fill(p);
      g.strokeStyle = 'rgba(150,105,60,.55)';
      g.lineWidth = 2.6;
      g.stroke(p);
      g.fillStyle = '#5d452e';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(t.text, 0, 2);
      g.restore();
    });

    // Swaps
    this.swaps.forEach((s) => {
      const cfg = SLOTS[s.slot];
      const anchor = cfg.anchorFn ? cfg.anchorFn(s.newIdx) : cfg.anchor;
      const age = amb - s.t0;
      const po = clamp(age / 0.5, 0, 1);
      if (po < 1) {
        const e = eI(po);
        ds(g, this.flyOf(s.slot, s.oldIdx), lerp(anchor[0], cfg.exit[0], e), lerp(anchor[1], cfg.exit[1], e), {
          rot: cfg.exitRot * e,
          alpha: 1 - po,
          mirror: Boolean(cfg.mirror),
        });
      }
      const q = clamp((age - 0.4) / 0.65, 0, 1);
      if (q > 0) {
        const e = eIO(q);
        const o = { rot: lerp(cfg.exitRot, 0, eO(q)), scale: lerp(0.8, 1, bO(q)), mirror: Boolean(cfg.mirror) };
        if (s.slot === 'hair') o.rot += env.tilt * e;
        ds(g, this.flyOf(s.slot, s.newIdx), lerp(cfg.exit[0], anchor[0], e), lerp(cfg.exit[1], anchor[1], e), o);
      }
    });

    st.bursts.forEach((b) => this.drawBurst(g, b));
    for (let i = this.giggleBursts.length - 1; i >= 0; i--) {
      const gb = this.giggleBursts[i];
      const a = amb - gb.t0;
      if (a > 1.6) {
        this.giggleBursts.splice(i, 1);
        continue;
      }
      this.drawBurst(g, { age: a, kind: gb.kind || 'hearts', x: gb.x, y: gb.y, n: gb.n || 8, seed: gb.seed });
    }
    g.restore();

    // Scene-aware ambient weather & atmosphere particles (controlled by snow/effect & wind sliders)
    this.drawWeatherParticles(g, W, H, amb);
    if (isFinaleActive && M) {
      this.renderFinaleForegroundEffects(g, W, H, finale, finaleP, st.lt, amb, false);
    }

    const sceneIcon = this.sceneIconFor(this.bgCur);

    // Banner
    if (this.FX.banner) {
      g.save();
      g.translate(540, 108);
      g.rotate(-1.1 * RAD);
      const bw = 660;
      const bh = 92;
      const p = new Path2D();
      rr(p, -bw / 2, -bh / 2, bw, bh, 20);
      g.shadowColor = 'rgba(96,62,38,.2)';
      g.shadowBlur = 12;
      g.shadowOffsetY = 7;
      g.fillStyle = '#fff8ec';
      g.fill(p);
      g.shadowColor = 'transparent';
      g.strokeStyle = 'rgba(185,141,94,.7)';
      g.lineWidth = 3;
      g.stroke(p);
      g.fillStyle = '#b23840';
      g.font = '700 44px "Baloo 2","Nunito",sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(`✂️ Paper Doll · Ateliê IA ${sceneIcon}`, 0, 4);
      g.restore();

      const sc = SCENES[st.scene];
      const pop = bO(clamp(st.sceneT / 0.45, 0, 1));
      g.save();
      g.translate(540, 196);
      g.scale(pop, pop);
      g.font = '700 34px "Baloo 2","Nunito",sans-serif';
      const label = `${sc.e} ${sc.n}`;
      const w = g.measureText(label).width + 58;
      const cp = new Path2D();
      rr(cp, -w / 2, -29, w, 58, 29);
      g.fillStyle = sc.c;
      g.fill(cp);
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(label, 0, 3);
      g.restore();

      g.save();
      g.globalAlpha = 0.55;
      g.fillStyle = '#5d452e';
      g.font = '800 26px "Nunito",sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      const scTitle = this.TL && this.TL.cycles > 1
        ? `${this.scenes[st.cycle]?.title || `Cena ${st.cycle + 1}`} (${st.cycle + 1}/${this.TL.cycles}) · `
        : '';
      g.fillText(`${sceneIcon} ${scTitle}${CHARS[st.combo.char].name} · ${BG_NAMES[st.bg]} ${sceneIcon}`, 540, 1862);
      g.restore();
    }

    if (this.FX.vig > 0) {
      g.save();
      g.globalAlpha = this.FX.vig;
      g.drawImage(SPR.vignette, 0, 0);
      g.restore();
    }
    if (this.FX.warm > 0) {
      g.save();
      g.globalCompositeOperation = 'soft-light';
      g.fillStyle = `rgba(255,176,96,${(this.FX.warm * 0.75).toFixed(3)})`;
      g.fillRect(0, 0, W, H);
      g.restore();
    }
    const gp = getGrainPat();
    if (this.FX.grain > 0 && gp) {
      g.save();
      g.globalAlpha = this.FX.grain;
      g.fillStyle = gp;
      g.fillRect(0, 0, W, H);
      g.restore();
    }
    if (this.FX.guides && !this.App.recording) {
      g.save();
      g.strokeStyle = 'rgba(217,72,79,.55)';
      g.lineWidth = 3;
      g.setLineDash([14, 12]);
      g.strokeRect(54, 54, W - 108, H - 108);
      g.strokeStyle = 'rgba(77,138,179,.5)';
      g.strokeRect(120, 240, W - 240, H - 480);
      g.setLineDash([]);
      g.restore();
    }
  }

  private tick(now: number) {
    if (!this.TL) return;
    const dt = Math.min(0.05, Math.max(0, (now - this.lastNow) / 1000));
    this.lastNow = now;
    this.ambient += dt * this.FX.motion;

    if (this.App.playing) {
      const oldT = this.App.t;
      let nt = oldT + dt;
      while (this.evIdx < this.TL.events.length && this.TL.events[this.evIdx].t <= nt) {
        const ev = this.TL.events[this.evIdx];
        if (ev.t > oldT - 0.001) this.playKind(ev.k);
        this.evIdx++;
      }
      if (!this.App.auto && !this.App.recording) {
        const b = this.nextBoundary(oldT);
        if (b != null && b < this.TL.duration && nt >= b) {
          nt = b;
          this.App.playing = false;
          this.syncMusic();
          this.toast('Cena concluída · toque em ▶ para continuar');
          this.emit();
        }
      }
      if (nt >= this.TL.duration) {
        if (this.App.recording) {
          this.App.t = this.TL.duration;
          this.finishExport();
          return;
        }
        if (this.App.auto) {
          this.bgPrev = -1;
          this.bgCur = this.TL.bgs[0];
          this.bgMixT = -9;
          this.seek(0);
          return;
        }
        this.App.t = this.TL.duration;
        this.App.playing = false;
        this.syncMusic();
        this.emit();
      } else {
        this.App.t = nt;
      }
    }

    for (let i = this.swaps.length - 1; i >= 0; i--) {
      const s = this.swaps[i];
      const age = this.ambient - s.t0;
      if (age >= s.dur) {
        this.swaps.splice(i, 1);
        continue;
      }
      if (age > 0.62 && !s.done) {
        s.done = true;
        this.playKind('snap');
      }
    }

    const st = this.evaluate(Math.min(this.App.t, this.TL.duration - 0.001));
    this.render(st, this.ambient);
    this.uiAcc += dt;
    if (this.uiAcc > 0.12) {
      this.uiAcc = 0;
      this.emit();
    }
    if (this.App.recording) {
      const dims = this.App.stageFormat === 'youtube_16_9' ? '1920×1080' : '1080×1920';
      const curScName = this.TL.cycles > 1
        ? `Cena ${st.cycle + 1}/${this.TL.cycles} · ${BG_NAMES[st.bg]}`
        : BG_NAMES[st.bg];
      this.hudListeners.forEach((fn) =>
        fn({
          t: this.App.t,
          duration: this.TL!.duration,
          bgName: curScName,
          fmtLabel: `${this.exp.needFF ? 'WebM→MP4' : 'MP4'} · ${dims} · ${this.App.fps}fps`,
          hiddenWarn: typeof document !== 'undefined' && document.hidden,
        })
      );
    }
  }

  // ============ Audio Methods ============
  ensureSound(): boolean {
    const S = this.audio;
    if (S.ctx) {
      if (S.ctx.state === 'suspended') S.ctx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return false;
      S.ctx = new AC();
    } catch {
      return false;
    }
    S.master = S.ctx.createGain();
    S.master.gain.value = S.enabled ? 1 : 0;
    S.dest = S.ctx.createMediaStreamDestination();
    S.master.connect(S.ctx.destination);
    S.master.connect(S.dest);
    S.music = S.ctx.createGain();
    S.music.gain.value = Math.pow(S.volume, 1.4) * 0.9;
    S.music.connect(S.master);
    S.sfx = S.ctx.createGain();
    S.sfx.gain.value = 0.9;
    S.sfx.connect(S.master);
    const len = S.ctx.sampleRate;
    const buf = S.ctx.createBuffer(1, len, S.ctx.sampleRate);
    const dd = buf.getChannelData(0);
    for (let i = 0; i < len; i++) dd[i] = Math.random() * 2 - 1;
    S.noise = buf;
    S.melNext = S.ctx.currentTime + 0.15;
    S.timer = setInterval(() => this.scheduleMusic(), 90);
    S.started = true;
    if (S.ctx.state === 'suspended') S.ctx.resume().catch(() => {});
    this.syncMusic();
    this.emit();
    return true;
  }

  setSoundEnabled(v: boolean) {
    this.ensureSound();
    this.audio.enabled = v;
    if (this.audio.ctx && this.audio.master) {
      this.audio.master.gain.setTargetAtTime(v ? 1 : 0, this.audio.ctx.currentTime, 0.02);
    }
    this.emit();
  }

  setVolume(v: number) {
    this.ensureSound();
    this.audio.volume = v;
    if (this.audio.ctx && this.audio.music) {
      this.audio.music.gain.setTargetAtTime(Math.pow(v, 1.4) * 0.9, this.audio.ctx.currentTime, 0.03);
    }
    this.emit();
  }

  setMusicOn(v: boolean) {
    this.ensureSound();
    this.audio.musicOn = v;
    this.syncMusic();
    this.emit();
  }

  importMusicFile(file: File) {
    if (!this.ensureSound()) {
      this.toast('Áudio indisponível neste navegador 😢');
      return;
    }
    const rd = new FileReader();
    rd.onload = () => {
      if (!this.audio.ctx || !(rd.result instanceof ArrayBuffer)) return;
      this.audio.ctx
        .decodeAudioData(rd.result)
        .then((buf) => {
          this.stopImported();
          this.audio.imported = buf;
          this.audio.srcOffset = 0;
          this.audio.musicName = file.name;
          if (this.App.playing && this.audio.musicOn) this.startImported(0);
          this.toast('Música importada! 🎶');
          this.emit();
        })
        .catch(() => this.toast('Não consegui ler esse áudio 😢 tente MP3 ou WAV'));
    };
    rd.readAsArrayBuffer(file);
  }

  revertMusic() {
    this.stopImported();
    this.audio.imported = null;
    this.audio.srcOffset = 0;
    this.audio.musicName = 'Melodia de inverno (original)';
    this.resetMusic();
    this.toast('Melodia original de volta 🎶');
    this.emit();
  }

  private scheduleMusic() {
    const S = this.audio;
    if (!S.ctx || !S.musicOn || !this.App.playing || S.imported) return;
    const ahead = S.ctx.currentTime + 0.3;
    let guard = 0;
    while (S.melNext < ahead && guard < 16) {
      const n = MELODY[S.melIdx];
      if (n && S.music) this.bellNote(midi(n), S.melNext, 0.12, S.music);
      if (S.melIdx % 3 === 0) {
        const ch = CHORDS[Math.floor(S.melIdx / 3) % 8];
        for (let j = 0; j < ch.length; j++) this.padNote(midi(ch[j]), S.melNext);
      }
      if (S.melIdx % 3 !== 0 && Math.floor(S.melIdx / 3) % 2 === 1) this.shakerNote(S.melNext);
      S.melIdx = (S.melIdx + 1) % 24;
      S.melNext += BEAT;
      guard++;
    }
  }

  private bellNote(f: number, t: number, vol: number, out: AudioNode) {
    const ctx = this.audio.ctx!;
    [[1, 1], [3.01, 0.26], [5.4, 0.09]].forEach((p) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f * p[0];
      const gn = ctx.createGain();
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * p[1]), t + 0.008);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
      o.connect(gn);
      gn.connect(out);
      o.start(t);
      o.stop(t + 1.3);
    });
  }

  private padNote(f: number, t: number) {
    const S = this.audio;
    const o = S.ctx!.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    const lp = S.ctx!.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    const gn = S.ctx!.createGain();
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(0.045, t + 0.35);
    gn.gain.linearRampToValueAtTime(0.0001, t + BEAT * 2.9);
    o.connect(lp);
    lp.connect(gn);
    gn.connect(S.music!);
    o.start(t);
    o.stop(t + BEAT * 3);
  }

  private shakerNote(t: number) {
    const S = this.audio;
    if (!S.noise) return;
    const s = S.ctx!.createBufferSource();
    s.buffer = S.noise;
    const hp = S.ctx!.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7000;
    const gn = S.ctx!.createGain();
    gn.gain.setValueAtTime(0.02, t);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    s.connect(hp);
    hp.connect(gn);
    gn.connect(S.music!);
    s.start(t);
    s.stop(t + 0.1);
  }

  private noiseHit(t: number, dur: number, f0: number, f1: number, type: BiquadFilterType, vol: number, out: AudioNode) {
    const S = this.audio;
    if (!S.noise) return;
    const s = S.ctx!.createBufferSource();
    s.buffer = S.noise;
    s.loop = true;
    const bp = S.ctx!.createBiquadFilter();
    bp.type = type;
    bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(f0, t);
    bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const gn = S.ctx!.createGain();
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(vol, t + 0.03);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp);
    bp.connect(gn);
    gn.connect(out);
    s.start(t);
    s.stop(t + dur + 0.05);
  }

  private pluck(f0: number, f1: number, t: number, dur: number, vol: number) {
    const S = this.audio;
    const o = S.ctx!.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const gn = S.ctx!.createGain();
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(gn);
    gn.connect(S.sfx!);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private startImported(off: number) {
    const S = this.audio;
    if (!S.ctx || !S.imported) return;
    if (S.srcNode) this.stopImported();
    const s = S.ctx.createBufferSource();
    s.buffer = S.imported;
    s.loop = true;
    s.connect(S.music!);
    const o = off % S.imported.duration;
    s.start(0, o);
    S.srcNode = s;
    S.srcStart = S.ctx.currentTime - o;
  }

  private stopImported() {
    const S = this.audio;
    if (S.srcNode) {
      if (S.ctx && S.imported) S.srcOffset = (S.ctx.currentTime - S.srcStart) % S.imported.duration;
      try {
        S.srcNode.stop();
      } catch {
        // ignore
      }
      try {
        S.srcNode.disconnect();
      } catch {
        // ignore
      }
      S.srcNode = null;
    }
  }

  syncMusic() {
    const S = this.audio;
    if (!S.ctx) return;
    if (S.imported) {
      if (this.App.playing && S.musicOn && !S.srcNode) this.startImported(S.srcOffset);
      else if ((!this.App.playing || !S.musicOn) && S.srcNode) this.stopImported();
    } else if (this.App.playing && S.melNext < S.ctx.currentTime) {
      S.melNext = S.ctx.currentTime + 0.06;
    }
  }

  resetMusic() {
    const S = this.audio;
    S.melIdx = 0;
    if (S.ctx) S.melNext = S.ctx.currentTime + 0.1;
    if (S.imported) {
      this.stopImported();
      S.srcOffset = 0;
      if (this.App.playing && S.musicOn) this.startImported(0);
    }
  }

  playKind(k: string) {
    const S = this.audio;
    if (!S.ctx || !S.sfx) return;
    const t = S.ctx.currentTime;
    if (k === 'snap') {
      this.pluck(520, 240, t, 0.14, 0.28);
      this.noiseHit(t, 0.06, 2500, 1200, 'lowpass', 0.14, S.sfx);
      this.bellNote(midi(88), t + 0.04, 0.09, S.sfx);
    } else if (k === 'whoosh') {
      this.noiseHit(t, 0.4, 320, 1600, 'bandpass', 0.09, S.sfx);
    } else if (k === 'bell') {
      this.bellNote(midi(84), t, 0.14, S.sfx);
      this.bellNote(midi(91), t + 0.09, 0.1, S.sfx);
    } else if (k === 'sparkle') {
      [88, 93, 96].forEach((m, i) => this.bellNote(midi(m), t + i * 0.06, 0.06, S.sfx!));
    } else if (k === 'success') {
      [72, 76, 79, 84, 88].forEach((m, i) => this.bellNote(midi(m), t + i * 0.1, 0.13, S.sfx!));
      this.noiseHit(t + 0.3, 0.5, 4000, 9000, 'highpass', 0.03, S.sfx);
    } else if (k === 'boing') {
      this.pluck(280, 540, t, 0.18, 0.12);
    } else if (k === 'giggle') {
      [84, 88, 91].forEach((m, i) => this.bellNote(midi(m), t + i * 0.08, 0.09, S.sfx!));
    } else if (k === 'dice') {
      this.pluck(700, 500, t, 0.06, 0.15);
      this.pluck(600, 420, t + 0.09, 0.06, 0.12);
    }
  }

  // ============ Video Export ============
  startExport() {
    if (this.App.recording || this.App.exportBusy || !this.canvas) return;
    if (!window.MediaRecorder || !this.canvas.captureStream) {
      this.toast('Este navegador não suporta gravação do palco 😢');
      return;
    }
    const mime = pickMime();
    if (!mime) {
      this.toast('Nenhum formato de vídeo suportado aqui 😢');
      return;
    }
    this.ensureSound();
    this.buildTimeline();
    this.seek(0);
    this.charPop = -99;
    this.swaps.length = 0;
    this.giggleBursts.length = 0;
    this.bgCur = this.TL!.bgs[0];
    this.bgPrev = -1;
    this.bgMixT = -9;

    this.exp.cancelled = false;
    this.exp.finishing = false;
    this.exp.stopHandled = false;
    this.exp.convCancelled = false;
    this.exp.chunks = [];
    this.exp.ffFail = false;
    this.exp.webmBlob = null;

    this.App.exportBusy = true;
    this.App.recording = true;
    this.App.playing = true;
    this.resetMusic();
    this.syncMusic();
    this.render(this.evaluate(0), this.ambient);

    try {
      this.exp.stream = this.canvas.captureStream(this.App.fps);
    } catch {
      this.abortExport('Falha ao capturar o palco.');
      return;
    }
    if (this.audio.ctx && this.audio.dest) {
      const tr = this.audio.dest.stream.getAudioTracks()[0];
      if (tr) {
        try {
          this.exp.stream.addTrack(tr);
        } catch {
          // ignore
        }
      }
    }

    const bitrate = this.App.duration >= 480 ? 4000000 : this.App.duration >= 300 ? 5000000 : this.App.duration >= 180 ? 6500000 : this.App.fps === 60 ? 12000000 : 8000000;
    try {
      this.exp.rec = new MediaRecorder(this.exp.stream, { mimeType: mime, videoBitsPerSecond: bitrate, audioBitsPerSecond: 128000 });
    } catch {
      try {
        this.exp.rec = new MediaRecorder(this.exp.stream);
      } catch {
        this.abortExport('MediaRecorder indisponível neste navegador.');
        return;
      }
    }

    this.exp.mime = this.exp.rec.mimeType || mime;
    this.exp.needFF = this.exp.mime.indexOf('mp4') < 0;
    this.exp.rec.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) this.exp.chunks.push(e.data);
    };
    this.exp.rec.onstop = () => this.onExportStop();
    this.exp.rec.onerror = () => {
      this.toast('Erro na gravação 😢');
      this.cancelExport();
    };
    this.exp.rec.start(1000);

    this.exp.guard = (e) => {
      e.preventDefault();
      e.returnValue = 'Gravação em andamento';
    };
    window.addEventListener('beforeunload', this.exp.guard);
    if (this.exp.needFF) this.loadFF().catch(() => { this.exp.ffFail = true; });
    const recLabel = this.TL!.cycles > 1
      ? `${this.TL!.cycles} cenas (${Math.round(this.TL!.duration)}s)`
      : BG_NAMES[this.TL!.bgs[0]];
    this.toast(`🔴 Gravando ${recLabel} — mantenha a aba visível.`);
    this.emit();
  }

  private abortExport(msg: string) {
    this.App.recording = false;
    this.App.exportBusy = false;
    if (this.exp.stream) {
      this.exp.stream.getTracks().forEach((t) => {
        if (t.kind === 'video') try { t.stop(); } catch {}
      });
      this.exp.stream = null;
    }
    this.toast(msg);
    this.emit();
  }

  private finishExport() {
    if (this.exp.finishing) return;
    this.exp.finishing = true;
    this.App.playing = false;
    this.syncMusic();
    setTimeout(() => {
      try {
        this.exp.rec?.stop();
      } catch {
        this.onExportStop();
      }
    }, 320);
  }

  private onExportStop() {
    if (this.exp.stopHandled) return;
    this.exp.stopHandled = true;
    this.App.recording = false;
    if (this.exp.guard) {
      window.removeEventListener('beforeunload', this.exp.guard);
      this.exp.guard = null;
    }
    if (this.exp.stream) {
      this.exp.stream.getTracks().forEach((t) => {
        if (t.kind === 'video') try { t.stop(); } catch {}
      });
      this.exp.stream = null;
    }
    if (this.exp.cancelled) {
      this.exp.chunks = [];
      this.resetBusy();
      this.toast('Gravação cancelada ✂️');
      return;
    }
    const blob = new Blob(this.exp.chunks, { type: this.exp.mime || 'video/webm' });
    this.exp.chunks = [];
    if (!this.exp.needFF) {
      this.resetBusy();
      this.showSuccessModal(blob, 'mp4', null);
      return;
    }
    this.exp.webmBlob = blob;
    if (this.exp.ffFail) {
      this.showWebmFallback('O conversor MP4 não carregou (verifique a internet). Seu vídeo foi salvo em WebM.');
      return;
    }
    this.convertWebm(blob);
  }

  private resetBusy() {
    this.App.exportBusy = false;
    if (this.exp.convTimer) {
      clearInterval(this.exp.convTimer);
      this.exp.convTimer = null;
    }
    this.emit();
  }

  cancelExport() {
    if (this.App.recording && this.exp.rec) {
      this.exp.cancelled = true;
      try { this.exp.rec.stop(); } catch { this.onExportStop(); }
      return;
    }
    if (this.exp.convActive) {
      this.exp.convCancelled = true;
      this.exp.convActive = false;
      if (this.exp.convTimer) {
        clearInterval(this.exp.convTimer);
        this.exp.convTimer = null;
      }
      try { this.exp.ff?.terminate(); } catch {}
      this.exp.ff = null;
      this.exp.ffLoading = null;
      this.resetBusy();
      this.modalListeners.forEach((fn) => fn({ open: false, phase: 'converting', progress: 0, elapsedSec: 0, message: '' }));
      this.toast('Conversão cancelada ✂️');
    }
  }

  private async loadFF() {
    if (this.exp.ff) return this.exp.ff;
    if (this.exp.ffLoading) return this.exp.ffLoading;
    const FF_BASE = 'https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.10/dist/umd';
    const UTIL_URL = 'https://cdn.jsdelivr.net/npm/@ffmpeg/util@0.12.1/dist/umd/index.js';
    const CORE_BASE = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/umd';
    this.exp.ffLoading = (async () => {
      await loadScript(`${FF_BASE}/ffmpeg.js`);
      await loadScript(UTIL_URL);
      const win = window as unknown as {
        FFmpegWASM: { FFmpeg: new () => NonNullable<PaperDollEngine['exp']['ff']> };
        FFmpegUtil: { toBlobURL: (u: string, m: string) => Promise<string>; fetchFile: (b: Blob) => Promise<Uint8Array> };
      };
      const ff = new win.FFmpegWASM.FFmpeg();
      ff.on('progress', (ev) => {
        if (this.exp.convActive && ev && typeof ev.progress === 'number') this.exp.convReal = clamp(ev.progress, 0, 1);
      });
      const core = await win.FFmpegUtil.toBlobURL(`${CORE_BASE}/ffmpeg-core.js`, 'text/javascript');
      const wasm = await win.FFmpegUtil.toBlobURL(`${CORE_BASE}/ffmpeg-core.wasm`, 'application/wasm');
      const worker = await win.FFmpegUtil.toBlobURL(`${FF_BASE}/814.ffmpeg.js`, 'text/javascript');
      await ff.load({ coreURL: core, wasmURL: wasm, classWorkerURL: worker });
      this.exp.ff = ff;
      return ff;
    })();
    this.exp.ffLoading.catch(() => { this.exp.ffLoading = null; });
    return this.exp.ffLoading;
  }

  async retryMp4Conversion() {
    if (this.exp.webmBlob) {
      this.exp.ffFail = false;
      await this.convertWebm(this.exp.webmBlob);
    }
  }

  private async convertWebm(blob: Blob) {
    this.exp.convActive = true;
    this.exp.convCancelled = false;
    this.exp.convReal = 0;
    this.exp.convStart = performance.now();
    this.modalListeners.forEach((fn) =>
      fn({
        open: true,
        phase: 'converting',
        progress: 0,
        elapsedSec: 0,
        message: 'O FFmpeg está transformando seu vídeo em MP4 (H.264 + AAC) aqui no navegador.',
      })
    );
    this.exp.convTimer = setInterval(() => {
      if (!this.exp.convActive) return;
      const el = (performance.now() - this.exp.convStart) / 1000;
      const est = Math.min(0.92, el / Math.max(20, this.App.duration * 1.6));
      const p = Math.max(this.exp.convReal, est);
      this.modalListeners.forEach((fn) =>
        fn({
          open: true,
          phase: 'converting',
          progress: p,
          elapsedSec: Math.round(el),
          message: 'O FFmpeg está transformando seu vídeo em MP4 (H.264 + AAC) aqui no navegador.',
        })
      );
    }, 600);

    try {
      const ff = (await this.loadFF()) as NonNullable<PaperDollEngine['exp']['ff']>;
      if (this.exp.convCancelled) return;
      const win = window as unknown as { FFmpegUtil: { fetchFile: (b: Blob) => Promise<Uint8Array> } };
      await ff.writeFile('in.webm', await win.FFmpegUtil.fetchFile(blob));
      const code = await ff.exec(['-i', 'in.webm', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'out.mp4']);
      if (this.exp.convCancelled) return;
      if (code !== 0) throw new Error(`ffmpeg saiu com código ${code}`);
      const data = await ff.readFile('out.mp4');
      try {
        await ff.deleteFile('in.webm');
        await ff.deleteFile('out.mp4');
      } catch {}
      this.exp.convActive = false;
      this.resetBusy();
      this.showSuccessModal(new Blob([data.buffer], { type: 'video/mp4' }), 'mp4', blob);
    } catch (e: unknown) {
      this.exp.convActive = false;
      if (this.exp.convCancelled) {
        this.showWebmFallback('Conversão cancelada. Seu vídeo continua salvo em WebM.');
        return;
      }
      const msg = e instanceof Error ? e.message : 'erro';
      this.showWebmFallback(`Não consegui converter para MP4 agora (${msg}). Seu vídeo está salvo em WebM.`);
    }
  }

  private showWebmFallback(msg: string) {
    this.resetBusy();
    if (!this.exp.webmBlob) return;
    if (this.exp.webmUrl) URL.revokeObjectURL(this.exp.webmUrl);
    this.exp.webmUrl = URL.createObjectURL(this.exp.webmBlob);
    this.modalListeners.forEach((fn) =>
      fn({
        open: true,
        phase: 'webm_fallback',
        progress: 1,
        elapsedSec: 0,
        message: msg,
        sizeMb: (this.exp.webmBlob!.size / 1048576).toFixed(1),
        webmUrl: this.exp.webmUrl || undefined,
      })
    );
  }

  private showSuccessModal(blob: Blob, ext: string, webm: Blob | null) {
    if (this.exp.outUrl) URL.revokeObjectURL(this.exp.outUrl);
    this.exp.outUrl = URL.createObjectURL(blob);
    let wUrl: string | undefined;
    if (webm) {
      if (this.exp.webmUrl) URL.revokeObjectURL(this.exp.webmUrl);
      this.exp.webmUrl = URL.createObjectURL(webm);
      wUrl = this.exp.webmUrl;
    }
    this.modalListeners.forEach((fn) =>
      fn({
        open: true,
        phase: 'ready',
        progress: 1,
        elapsedSec: 0,
        message: 'Prontinho para compartilhar!',
        sizeMb: (blob.size / 1048576).toFixed(1),
        ext: ext.toUpperCase(),
        outUrl: this.exp.outUrl || undefined,
        webmUrl: wUrl,
        bgName:
          this.TL!.cycles > 1
            ? `${this.TL!.cycles} cenas (${Math.round(this.TL!.duration)}s)`
            : BG_NAMES[this.TL!.bgs[0]],
      })
    );
  }

  getSnapshot(): EngineSnapshot {
    const t = this.App.t;
    const st = this.TL ? this.evaluate(Math.min(t, this.TL.duration - 0.001)) : null;
    const c = st ? st.cycle : 0;
    const isYT = this.App.stageFormat === 'youtube_16_9';
    const defCombo: Combo = { char: 0, hair: 0, top: 0, bot: 0, shoe: 0, acc: 0 };
    const trioCombos: [Combo, Combo, Combo] = this.TL?.trioCombos[c]
      ? [
          { ...this.TL.trioCombos[c][0] },
          { ...this.TL.trioCombos[c][1] },
          { ...this.TL.trioCombos[c][2] },
        ]
      : [defCombo, { ...defCombo, char: 1 }, { ...defCombo, char: 2 }];

    const itemName = (slot: TrioRound['slot'], idx: number) => {
      if (slot === 'hair') return SPR.hair[idx]?.name || '';
      if (slot === 'top') return SPR.tops[idx]?.name || '';
      if (slot === 'bot') return SPR.bots[idx]?.name || '';
      if (slot === 'shoe') return SPR.shoes[idx]?.name || '';
      return SPR.acc[idx]?.name || '';
    };

    const trioRounds: TrioRoundSummary[] = (this.TL?.trioRounds[c] || []).map((r) => ({
      slot: r.slot,
      slotLabel: TRIO_SLOT_LABELS[r.slot],
      options: r.options,
      assigned: r.assigned,
      optionNames: [itemName(r.slot, r.options[0]), itemName(r.slot, r.options[1]), itemName(r.slot, r.options[2])],
      assignedNames: [itemName(r.slot, r.assigned[0]), itemName(r.slot, r.assigned[1]), itemName(r.slot, r.assigned[2])],
    }));

    const scenes: VideoSceneSummary[] = this.scenes.map((sc, idx) => {
      const info = this.TL?.cycleInfos[idx];
      const tc = this.TL?.trioCombos[idx] || sc.trioCombos;
      return {
        id: sc.id,
        index: idx,
        title: sc.title || `Cena ${idx + 1}`,
        durationSec: sc.durationSec,
        startSec: info ? info.start : idx * 60,
        endSec: info ? info.end : (idx + 1) * 60,
        bgIdx: sc.bgIdx,
        bgName: BG_NAMES[sc.bgIdx] || BG_NAMES[0],
        combo: { ...sc.combo },
        trioCombos: [{ ...tc[0] }, { ...tc[1] }, { ...tc[2] }],
        finale: sc.finale || 'confetti_rain',
      };
    });

    return {
      playing: this.App.playing,
      auto: this.App.auto,
      t: this.App.t,
      duration: this.App.duration,
      fps: this.App.fps,
      stageFormat: this.App.stageFormat,
      stageWidth: isYT ? YT_W : W,
      stageHeight: isYT ? YT_H : H,
      sceneIdx: st ? st.scene : 0,
      activeCycleIdx: c,
      scenes,
      maxScenes: MAX_SCENES,
      maxDurationSec: MAX_DURATION_SEC,
      bgIdx: st ? st.bg : 0,
      combo: isYT ? trioCombos[this.App.activeTrioSlot] : st ? st.combo : defCombo,
      trioChars: trioCombos.map((x) => x.char) as [number, number, number],
      trioCombos,
      activeTrioSlot: this.App.activeTrioSlot,
      trioRounds,
      finale: this.scenes[c]?.finale || 'confetti_rain',
      recording: this.App.recording,
      exportBusy: this.App.exportBusy,
      soundEnabled: this.audio.enabled,
      soundStarted: this.audio.started,
      musicOn: this.audio.musicOn,
      volume: this.audio.volume,
      musicName: this.audio.musicName,
      isImportedMusic: Boolean(this.audio.imported),
      vidScene: this.App.vidScene,
      vidLook: this.App.vidLook,
      supportsNativeMp4: pickMime().indexOf('mp4') >= 0,
      charNames: CHARS.map((ch) => ({ name: ch.name, tag: ch.tag, emoji: ch.emoji })),
      bgNames: [...BG_NAMES],
      sceneLabels: SCENES,
      counts: {
        chars: CHARS.length,
        hair: SPR.hair.length,
        top: SPR.tops.length,
        bot: SPR.bots.length,
        shoe: SPR.shoes.length,
        acc: SPR.acc.length,
        bgs: SPR.bgs.length,
        builtinBgs: BUILTIN_BG_COUNT,
        themedLooks: THEMED_LOOK_SPECS.length,
        aiCount: this.customBlueprints.length,
      },
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }
}

export const engine = new PaperDollEngine();

function dltWithin(v: number, a: number, b: number) {
  return v >= a && v <= b;
}

