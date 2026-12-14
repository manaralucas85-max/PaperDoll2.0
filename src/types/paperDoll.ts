export type GarmentCategory = 'top' | 'bot' | 'shoe' | 'acc';

export type TopCut =
  | 'sweater'
  | 'coat'
  | 'vest'
  | 'poncho'
  | 'cropped'
  | 'tunic'
  | 'cape'
  | 'cardigan'
  | 'tank_top'
  | 'raincoat'
  | 'dress_summer'
  | 'dress_party'
  | 'dress_gala'
  | 'artist_smock'
  | 'witch_dress'
  | 'dress_ballerina'
  | 'dress_princess'
  | 'dress_mermaid'
  | 'dress_junina'
  | 'dress_space'
  | 'fairy_dress'
  | 'hero_suit'
  | 'dress_bride'
  | 'dress_clown'
  | 'dress_violinist'
  | 'dress_guardian'
  | 'lace_blouse'
  | 'bee_top'
  | 'butterfly_top'
  | 'cupcake_dress'
  | 'christmas_dress'
  | 'caipira_dress'
  | 'ice_crystal_dress'
  | 'astronaut_suit'
  | 'vampire_dress'
  | 'popstar_dress';

export type BotCut =
  | 'skirt'
  | 'pleated'
  | 'tier'
  | 'long'
  | 'shorts'
  | 'pants'
  | 'wide_pants'
  | 'overall'
  | 'beach_shorts'
  | 'sarong'
  | 'tutu'
  | 'mermaid_skirt'
  | 'peacock_skirt';

export type ShoeCut =
  | 'tall_boot'
  | 'ankle_boot'
  | 'sneaker'
  | 'skate'
  | 'mary_jane'
  | 'slipper'
  | 'sandal'
  | 'heel'
  | 'rain_boot'
  | 'ballet_flat'
  | 'duck_boot'
  | 'cowboy_boot'
  | 'pointe_shoe'
  | 'crystal_slipper'
  | 'wheel_sneaker'
  | 'space_boot';

export type AccCut =
  | 'scarf'
  | 'hat'
  | 'beret'
  | 'muffs'
  | 'goggles'
  | 'tiara'
  | 'mittens'
  | 'sunglasses'
  | 'sun_hat'
  | 'umbrella'
  | 'crown'
  | 'flower_crown'
  | 'painter_palette'
  | 'artist_beret'
  | 'witch_hat'
  | 'cat_ears'
  | 'pumpkin_basket'
  | 'heart_bag'
  | 'space_pack'
  | 'gold_mic'
  | 'spell_book'
  | 'party_mask'
  | 'party_hat'
  | 'unicorn_tiara'
  | 'fairy_wings'
  | 'angel_wings'
  | 'magic_wand'
  | 'hero_shield'
  | 'hero_cape'
  | 'straw_hat'
  | 'ice_cream_prop'
  | 'balloon_bunch'
  | 'lollipop_prop'
  | 'camera_prop'
  | 'mermaid_tiara'
  | 'unicorn_bag'
  | 'cat_backpack'
  | 'ice_crown'
  | 'rainbow_tiara'
  | 'paper_fan'
  | 'lace_parasol'
  | 'violin_prop'
  | 'surfboard'
  | 'cupcake_prop'
  | 'bridal_bouquet'
  | 'sunflower_can'
  | 'clown_hat'
  | 'space_helmet'
  | 'jungle_bow'
  | 'bridal_veil'
  | 'neon_headphones'
  | 'cloud_bag'
  | 'heart_glasses'
  | 'butterfly_wings'
  | 'night_staff'
  | 'pet_cat'
  | 'pet_dog'
  | 'pet_bunny'
  | 'pet_fox'
  | 'pet_owl'
  | 'pet_bear'
  | 'pet_bird'
  | 'pet_fish'
  | 'pet_turtle'
  | 'pet_ladybug'
  | 'pet_bee'
  | 'pet_dino'
  | 'pet_unicorn'
  | 'pet_panda'
  | 'pet_poodle'
  | 'pet_dragon'
  | 'pet_octopus'
  | 'pet_capybara'
  | 'pet_axolotl'
  | 'pet_penguin'
  | 'pet_hamster'
  | 'pet_frog'
  | 'santa_hat'
  | 'candy_cane_prop'
  | 'ice_scepter'
  | 'witch_broom';

export type AnyCut = TopCut | BotCut | ShoeCut | AccCut;

export type TextureKind =
  | 'plain'
  | 'knit'
  | 'cable'
  | 'velvet'
  | 'plaid'
  | 'denim'
  | 'quilt'
  | 'fair'
  | 'corduroy'
  | 'satin'
  | 'lace'
  | 'houndstooth'
  | 'gingham'
  | 'floral'
  | 'dots'
  | 'stripe'
  | 'spark'
  | 'sequin'
  | 'tropical'
  | 'tulle'
  | 'waterproof'
  | 'oil_paint'
  | 'oil_floral'
  | 'halloween'
  | 'rainbow'
  | 'mermaid_scale'
  | 'galaxy'
  | 'junina'
  | 'leopard'
  | 'frost_crystal'
  | 'seashell'
  | 'peacock'
  | 'flame'
  | 'cotton_candy'
  | 'candy_cane';

export type TrimKind = 'rib' | 'fur' | 'scallop' | 'fringe' | 'lace' | 'ruffle' | 'none';

export type CollarKind =
  | 'rib'
  | 'fur'
  | 'petal'
  | 'shirt'
  | 'hood'
  | 'scarf'
  | 'peter_pan'
  | 'turtleneck'
  | 'none';

export type MotifKind =
  | 'flake'
  | 'toggles'
  | 'zip'
  | 'buttons'
  | 'laces'
  | 'bands'
  | 'hearts'
  | 'stars'
  | 'embroidery'
  | 'bow'
  | 'none';

export type SleeveStyle = 'fitted' | 'puffed' | 'bell' | 'cape' | 'sleeveless';

export type FashionStyle =
  | 'cozy_winter'
  | 'summer_breeze'
  | 'party_glam'
  | 'rainy_day'
  | 'romantic_dress'
  | 'vintage_cottage'
  | 'royal_fantasy'
  | 'kawaii_pastel'
  | 'streetwear'
  | 'minimal_chic'
  | 'nordic_folk'
  | 'gothic_winter'
  | 'oil_paint'
  | 'halloween'
  | 'fantasy_fairy'
  | 'super_hero'
  | 'space_sci'
  | 'festive_junina';

export interface GarmentBlueprint {
  id: string;
  name: string;
  category: GarmentCategory;
  style: FashionStyle;
  description: string;
  cut: AnyCut;
  texture: TextureKind;
  baseColor: string;
  darkColor: string;
  accentColor: string;
  trimColor: string;
  patternColor: string;
  trim: TrimKind;
  collar: CollarKind;
  motif: MotifKind;
  sleeveStyle: SleeveStyle;
  pockets: boolean;
  belt: boolean;
  gloss: boolean;
  hemCurve: number;
  patternScale: number;
  seed: number;
  isAi?: boolean;
  createdAt?: number;
}

export interface AiDesignRequest {
  category: GarmentCategory | 'outfit';
  prompt: string;
  cut: string;
  texture: string;
  style: string;
  palette: string;
  primaryColor?: string;
  accentColor?: string;
  trimColor?: string;
}

export interface AiDesignResponse {
  garments: GarmentBlueprint[];
  stylistNote: string;
}

export interface FxSettings {
  snow: number;
  spark: number;
  zoom: number;
  motion: number;
  wind: number;
  grain: number;
  vig: number;
  warm: number;
  banner: boolean;
  guides: boolean;
  shadow: boolean;
}

export type DollPose =
  | 'default'
  | 'twirling'
  | 'waving'
  | 'cocoa'
  | 'ballet'
  | 'curtsy'
  | 'stargazing'
  | 'cheer'
  | 'zombie'
  | 'robot'
  | 'chicken'
  | 'statue'
  | 'sneeze'
  | 'sleepwalk'
  | 'breakdance'
  | 'ninja'
  | 'superhero_fly'
  | 'flamingo'
  | 'shocked'
  | 'moonwalk'
  | 'karate'
  | 'crab'
  | 'dizzy'
  | 'dab'
  | 'hula'
  | 'opera'
  | 'frog_jump'
  | 'tickle_laugh';

export interface DollPoseMeta {
  id: DollPose;
  label: string;
  tag: string;
  emoji: string;
  description: string;
}

export const DOLL_POSES: DollPoseMeta[] = [
  { id: 'default', label: 'Show Padrão', tag: 'NATURAL', emoji: '✨', description: 'Coreografia clássica do desfile' },
  { id: 'twirling', label: 'Girando', tag: 'TWIRLING', emoji: '🌀', description: 'Giro suave com braços abertos' },
  { id: 'waving', label: 'Acenando', tag: 'WAVING', emoji: '👋', description: 'Aceno alegre com piscadinha' },
  { id: 'cocoa', label: 'Chocolate Quente', tag: 'DRINKING COCOA', emoji: '☕', description: 'Segurando xícara fumegante de cacau' },
  { id: 'ballet', label: 'Balé na Ponta', tag: 'BALLET', emoji: '🩰', description: 'Braços arqueados e passo na ponta' },
  { id: 'curtsy', label: 'Reverência', tag: 'CURTSY', emoji: '🎀', description: 'Saudação delicada segurando a saia' },
  { id: 'stargazing', label: 'Sonhadora', tag: 'STARGAZING', emoji: '🌟', description: 'Olhar encantado para o céu' },
  { id: 'cheer', label: 'Comemorando', tag: 'CHEERING', emoji: '🙌', description: 'Braços erguidos em festa' },
  { id: 'zombie', label: 'Zumbi', tag: 'ZOMBIE', emoji: '🧟', description: 'Braços estendidos andando como zumbi fofo' },
  { id: 'robot', label: 'Robô', tag: 'ROBOT', emoji: '🤖', description: 'Movimentos mecânicos travados em 90 graus' },
  { id: 'chicken', label: 'Dança da Galinha', tag: 'CHICKEN DANCE', emoji: '🐔', description: 'Batendo as asas rápido e bicando no ritmo' },
  { id: 'statue', label: 'Estátua', tag: 'STATUE', emoji: '🗿', description: 'Congelada imóvel como escultura de museu' },
  { id: 'sneeze', label: 'Espirro', tag: 'ATCHIM!', emoji: '🤧', description: 'Enche o peito e solta um espirrão cômico' },
  { id: 'sleepwalk', label: 'Sonâmbula', tag: 'SLEEPWALK', emoji: '😴', description: 'Andando dormindo com bracinhos para frente' },
  { id: 'breakdance', label: 'Breakdance', tag: 'BREAKDANCE', emoji: '🤸', description: 'Manobra radical girando de lado no palco' },
  { id: 'ninja', label: 'Ninja Furtiva', tag: 'NINJA', emoji: '🥷', description: 'Corrida ninja inclinada com braços para trás' },
  { id: 'superhero_fly', label: 'Super-Voo', tag: 'SUPER FLY', emoji: '🦸‍♀️', description: 'Decolando pelos ares com punho erguido' },
  { id: 'flamingo', label: 'Flamingo', tag: 'FLAMINGO', emoji: '🦩', description: 'Equilibrando graciosamente em uma perna só' },
  { id: 'shocked', label: 'Susto Cômico', tag: 'OMG!', emoji: '😱', description: 'Mãos no rosto tremendo de surpresa' },
  { id: 'moonwalk', label: 'Moonwalk', tag: 'MOONWALK', emoji: '🕺', description: 'Passo deslizante retrô com chapéu imaginário' },
  { id: 'karate', label: 'Chute Karatê', tag: 'HI-YA!', emoji: '🥋', description: 'Golpe alto de karatê com equilíbrio total' },
  { id: 'crab', label: 'Caranguejo', tag: 'CRAB WALK', emoji: '🦀', description: 'Andando de ladinho com garras clicando' },
  { id: 'dizzy', label: 'Tontinha', tag: 'DIZZY', emoji: '😵‍💫', description: 'Bamboleando tonta com estrelinhas girando' },
  { id: 'dab', label: 'Dab Estrelado', tag: 'DAB!', emoji: '😎', description: 'Pose clássica de vitória com braço diagonal' },
  { id: 'hula', label: 'Dança Bambolê', tag: 'HULA HOOP', emoji: '⭕', description: 'Rebolado divertido girando bambolê invisível' },
  { id: 'opera', label: 'Cantora de Ópera', tag: 'DIVA', emoji: '🎭', description: 'Nota alta dramática com braços abertos' },
  { id: 'frog_jump', label: 'Pulo de Sapo', tag: 'RIBBIT!', emoji: '🐸', description: 'Agacha bem baixinho e dá um super salto' },
  { id: 'tickle_laugh', label: 'Ataque de Riso', tag: 'HAHAHA', emoji: '🤣', description: 'Segurando a barriga de tanto dar risada' },
];

export type FinaleAnimation =
  | 'runway_walk'
  | 'confetti_rain'
  | 'sync_spin'
  | 'trophy_podium'
  | 'group_photo_flash'
  | 'final_dance'
  | 'fireworks'
  | 'blowing_kiss'
  | 'subscribe_endscreen'
  | 'petal_shower'
  | 'royal_coronation'
  | 'magic_bubbles'
  | 'rainbow_spotlight'
  | 'star_leap'
  | 'fashion_flashes'
  | 'theater_curtain'
  | 'confetti_cannon'
  | 'heart_fireworks'
  | 'polaroid_snap'
  | 'look_battle'
  | 'disco_ball'
  | 'spotlight_bow'
  | 'balloon_release'
  | 'paper_snowglobe'
  | 'magazine_cover'
  | 'butterfly_swarm';

export interface FinaleAnimationMeta {
  id: FinaleAnimation;
  label: string;
  tag: string;
  emoji: string;
  description: string;
}

export const FINALE_ANIMATIONS: FinaleAnimationMeta[] = [
  { id: 'runway_walk', label: 'Desfile Passarela', tag: 'RUNWAY', emoji: '👠', description: 'Tapete vermelho com holofotes e passo de passarela' },
  { id: 'confetti_rain', label: 'Chuva de Confete', tag: 'CONFETTI', emoji: '🎊', description: 'Chuva colorida de confetes e saltos alegres' },
  { id: 'sync_spin', label: 'Giro Sincronizado', tag: 'SYNC SPIN', emoji: '💫', description: 'Pirueta sincronizada com anel de estrelas' },
  { id: 'trophy_podium', label: 'Pódio com Troféu', tag: 'PODIUM', emoji: '🏆', description: 'Pódio dourado 1º, 2º e 3º lugar com troféu' },
  { id: 'group_photo_flash', label: 'Foto com Flash', tag: 'PHOTO FLASH', emoji: '📸', description: 'Moldura Polaroid e flashes de câmera' },
  { id: 'final_dance', label: 'Dança Final', tag: 'DANCE PARTY', emoji: '💃', description: 'Coreografia animada com pista luminosa' },
  { id: 'fireworks', label: 'Fogos de Artifício', tag: 'FIREWORKS', emoji: '🎆', description: 'Show de fogos brilhantes estourando no céu' },
  { id: 'blowing_kiss', label: 'Sopro de Beijo', tag: 'BLOW KISS', emoji: '😘', description: 'Beijinho soprado com chuva de corações' },
  { id: 'subscribe_endscreen', label: 'Tela de Inscrição', tag: 'YOUTUBE END', emoji: '🔔', description: 'Card animado de Inscreva-se e Curta o vídeo' },
  { id: 'petal_shower', label: 'Chuva de Pétalas', tag: 'PETALS', emoji: '🌸', description: 'Pétalas perfumadas caindo em câmera suave' },
  { id: 'royal_coronation', label: 'Coroação Real', tag: 'CORONATION', emoji: '👑', description: 'Coroa dourada descendo com brilho real' },
  { id: 'magic_bubbles', label: 'Bolhas Mágicas', tag: 'BUBBLES', emoji: '🫧', description: 'Bolhas de sabão iridescentes flutuando no palco' },
  { id: 'rainbow_spotlight', label: 'Arco-Íris Show', tag: 'RAINBOW', emoji: '🌈', description: 'Arco-íris brilhante e fachos de luz colorida' },
  { id: 'star_leap', label: 'Salto Estrela', tag: 'STAR LEAP', emoji: '⭐', description: 'Super salto estrela com explosão dourada' },
  // +12 Novos Finais
  { id: 'fashion_flashes', label: 'Desfile com Flashes', tag: 'PAPARAZZI', emoji: '📸', description: 'Passarela VIP com cliques de flashes brilhando' },
  { id: 'theater_curtain', label: 'Cortina de Teatro', tag: 'CURTAIN', emoji: '🎭', description: 'Cortinas de veludo vermelho fechando com aplausos' },
  { id: 'confetti_cannon', label: 'Canhão de Confete', tag: 'CANNON', emoji: '🎉', description: 'Explosão dupla de confetes das laterais do palco' },
  { id: 'heart_fireworks', label: 'Fogos de Coração', tag: 'HEART SKY', emoji: '🎇', description: 'Fogos desenhando corações cintilantes no céu' },
  { id: 'polaroid_snap', label: 'Foto Polaroid', tag: 'POLAROID', emoji: '🖼️', description: 'Moldura Polaroid instantânea com carimbo fofo' },
  { id: 'look_battle', label: 'Batalha de Looks', tag: 'VS BATTLE', emoji: '⚔️', description: 'Disputa animada de looks com estrelas e troféu' },
  { id: 'disco_ball', label: 'Globo de Discoteca', tag: 'DISCO', emoji: '🪩', description: 'Globo espelhado brilhando com luzes de festa' },
  { id: 'spotlight_bow', label: 'Holofote & Aplauso', tag: 'SPOTLIGHT', emoji: '🔦', description: 'Cone de luz dourada sobre a reverência final' },
  { id: 'balloon_release', label: 'Chuva de Balões', tag: 'BALLOONS', emoji: '🎈', description: 'Dezenas de balões festivos subindo pelo cenário' },
  { id: 'paper_snowglobe', label: 'Globo de Neve Mágico', tag: 'SNOWGLOBE', emoji: '🔮', description: 'Domo cristalino mágico envolvendo todo o palco' },
  { id: 'magazine_cover', label: 'Capa de Revista', tag: 'MAGAZINE', emoji: '📰', description: 'Capa glamourosa de revista de moda do ateliê' },
  { id: 'butterfly_swarm', label: 'Voo de Borboletas', tag: 'BUTTERFLIES', emoji: '🦋', description: 'Enxame colorido de borboletas de papel voando' },
];

export interface ThemedLookPreset {
  id: string;
  name: string;
  emoji: string;
  theme: string;
  accent: string;
  char: number;
  hair: number;
  top: number;
  bot: number;
  shoe: number;
  acc: number;
  pose: DollPose;
}

export interface Combo {
  char: number;
  hair: number;
  top: number;
  bot: number;
  shoe: number;
  acc: number;
  pose?: DollPose;
}

export interface WardrobeItemMeta {
  id: string;
  name: string;
  isAi?: boolean;
  blueprint?: GarmentBlueprint;
  description?: string;
}

export type StageFormat = 'youtube_16_9' | 'shorts_9_16';

export interface TrioRoundSummary {
  slot: 'hair' | 'top' | 'bot' | 'shoe' | 'acc';
  slotLabel: string;
  options: [number, number, number];
  assigned: [number, number, number];
  optionNames: [string, string, string];
  assignedNames: [string, string, string];
}

export interface VideoSceneSummary {
  id: string;
  index: number;
  title: string;
  durationSec: 15 | 30 | 60;
  startSec: number;
  endSec: number;
  bgIdx: number;
  bgName: string;
  combo: Combo;
  trioCombos: [Combo, Combo, Combo];
  finale: FinaleAnimation;
}

export interface YouTubeSeoRequest {
  topic: string;
  stageFormat: StageFormat;
  bgName: string;
  characters: string[];
  outfitNames: string[];
  chapters?: string[];
}

export interface YouTubeSeoResponse {
  titles: string[];
  description: string;
  tags: string[];
  hashtags: string[];
  pinnedComment: string;
  thumbHooks: string[];
}

export interface EngineSnapshot {
  playing: boolean;
  auto: boolean;
  t: number;
  duration: number;
  fps: number;
  stageFormat: StageFormat;
  stageWidth: number;
  stageHeight: number;
  sceneIdx: number;
  activeCycleIdx: number;
  scenes: VideoSceneSummary[];
  maxScenes: number;
  maxDurationSec: number;
  bgIdx: number;
  combo: Combo;
  finale: FinaleAnimation;
  trioChars: [number, number, number];
  trioCombos: [Combo, Combo, Combo];
  activeTrioSlot: number;
  trioRounds: TrioRoundSummary[];
  recording: boolean;
  exportBusy: boolean;
  soundEnabled: boolean;
  soundStarted: boolean;
  musicOn: boolean;
  volume: number;
  musicName: string;
  isImportedMusic: boolean;
  vidScene: 'atual' | 'trocar';
  vidLook: 'atual' | 'trocar';
  supportsNativeMp4: boolean;
  charNames: { name: string; tag: string; emoji: string }[];
  bgNames: string[];
  sceneLabels: { n: string; e: string; c: string }[];
  counts: {
    chars: number;
    hair: number;
    top: number;
    bot: number;
    shoe: number;
    acc: number;
    bgs: number;
    builtinBgs: number;
    aiCount: number;
    themedLooks: number;
  };
}

