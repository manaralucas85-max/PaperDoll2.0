import React, { useState, useEffect } from 'react';
import { Sparkles, Wand2, SlidersHorizontal, RotateCcw, Check, AlertCircle } from 'lucide-react';
import type {
  AiDesignResponse,
  CollarKind,
  FashionStyle,
  GarmentBlueprint,
  GarmentCategory,
  MotifKind,
  SleeveStyle,
  TextureKind,
  TrimKind,
} from '../types/paperDoll';
import { engine } from '../engine/paperDollEngine';

interface AiAtelierCardProps {
  editingPiece: GarmentBlueprint | null;
  onClearEditing: () => void;
  onCreatedCategory: (cat: GarmentCategory) => void;
  disabled: boolean;
}

const CATEGORY_OPTIONS: { value: GarmentCategory | 'outfit'; label: string }[] = [
  { value: 'top', label: 'Blusa / Vestido' },
  { value: 'bot', label: 'Saia / Calça' },
  { value: 'shoe', label: 'Calçado' },
  { value: 'acc', label: 'Extra / Pet' },
  { value: 'outfit', label: 'Look Completo (4 peças)' },
];

const CUT_OPTIONS: Record<string, { value: string; label: string }[]> = {
  top: [
    { value: 'auto', label: 'Automático (IA)' },
    { value: 'cupcake_dress', label: 'Vestido de cupcake' },
    { value: 'christmas_dress', label: 'Vestido de Natal' },
    { value: 'caipira_dress', label: 'Vestido caipira junino' },
    { value: 'ice_crystal_dress', label: 'Vestido cristal de gelo' },
    { value: 'astronaut_suit', label: 'Traje espacial astronauta' },
    { value: 'vampire_dress', label: 'Vestido de vampira fofa' },
    { value: 'popstar_dress', label: 'Vestido estrela pop' },
    { value: 'dress_bride', label: 'Vestido de noivinha' },
    { value: 'dress_clown', label: 'Vestido de palhacinha' },
    { value: 'dress_violinist', label: 'Vestido de violinista' },
    { value: 'dress_guardian', label: 'Vestido guardiã da noite' },
    { value: 'lace_blouse', label: 'Blusa de renda' },
    { value: 'bee_top', label: 'Blusa de abelhinha' },
    { value: 'butterfly_top', label: 'Blusa de borboleta' },
    { value: 'dress_ballerina', label: 'Vestido de bailarina' },
    { value: 'dress_princess', label: 'Vestido de princesa' },
    { value: 'dress_mermaid', label: 'Vestido de sereia' },
    { value: 'dress_junina', label: 'Vestido de festa junina' },
    { value: 'dress_space', label: 'Vestido espacial galáctico' },
    { value: 'fairy_dress', label: 'Fantasia de fadinha' },
    { value: 'hero_suit', label: 'Traje de super-heroína' },
    { value: 'artist_smock', label: 'Bata de pintora (óleo)' },
    { value: 'witch_dress', label: 'Vestido de Bruxinha (Halloween)' },
    { value: 'dress_summer', label: 'Vestido leve de verão' },
    { value: 'dress_party', label: 'Vestido de festa' },
    { value: 'dress_gala', label: 'Vestido longo de gala' },
    { value: 'raincoat', label: 'Capa de chuva' },
    { value: 'tank_top', label: 'Regata / Top de verão' },
    { value: 'sweater', label: 'Suéter clássico' },
    { value: 'coat', label: 'Casaco longo' },
    { value: 'cardigan', label: 'Cardigã com botões' },
    { value: 'cropped', label: 'Casaquinho cropped' },
    { value: 'tunic', label: 'Túnica evasê' },
    { value: 'poncho', label: 'Poncho artesanal' },
    { value: 'cape', label: 'Capa elegante' },
    { value: 'vest', label: 'Blusa + colete' },
  ],
  bot: [
    { value: 'auto', label: 'Automático (IA)' },
    { value: 'peacock_skirt', label: 'Saia penas de pavão' },
    { value: 'tutu', label: 'Saia de tule / tutu' },
    { value: 'mermaid_skirt', label: 'Saia cauda de sereia' },
    { value: 'beach_shorts', label: 'Shortinho de verão' },
    { value: 'sarong', label: 'Pareô / Saia canga' },
    { value: 'skirt', label: 'Saia evasê' },
    { value: 'pleated', label: 'Saia plissada' },
    { value: 'tier', label: 'Saia em camadas' },
    { value: 'long', label: 'Saia longa midi' },
    { value: 'shorts', label: 'Shorts estruturado' },
    { value: 'pants', label: 'Calça reta' },
    { value: 'wide_pants', label: 'Calça pantalona' },
    { value: 'overall', label: 'Jardineira com alças' },
  ],
  shoe: [
    { value: 'auto', label: 'Automático (IA)' },
    { value: 'crystal_slipper', label: 'Sapatilha de cristal' },
    { value: 'wheel_sneaker', label: 'Tênis com rodinha' },
    { value: 'space_boot', label: 'Bota espacial lunar' },
    { value: 'cowboy_boot', label: 'Bota de cowboy' },
    { value: 'pointe_shoe', label: 'Sapatilha de ponta balé' },
    { value: 'ballet_flat', label: 'Sapatilha de balé com fitas' },
    { value: 'duck_boot', label: 'Bota de chuva com patinho' },
    { value: 'slipper', label: 'Pantufa de bichinho / unicórnio' },
    { value: 'sneaker', label: 'Tênis casual / arco-íris' },
    { value: 'sandal', label: 'Sandália de verão' },
    { value: 'heel', label: 'Salto de festa' },
    { value: 'rain_boot', label: 'Galocha de chuva' },
    { value: 'tall_boot', label: 'Bota cano alto' },
    { value: 'ankle_boot', label: 'Botinha cano curto' },
    { value: 'mary_jane', label: 'Sapato boneca + meia' },
    { value: 'skate', label: 'Patins colorido' },
  ],
  acc: [
    { value: 'auto', label: 'Automático (IA)' },
    { value: 'unicorn_bag', label: 'Bolsa de unicórnio' },
    { value: 'cat_backpack', label: 'Mochila de gatinho' },
    { value: 'ice_crown', label: 'Coroa princesa do gelo' },
    { value: 'rainbow_tiara', label: 'Tiara de arco-íris' },
    { value: 'paper_fan', label: 'Leque de papel' },
    { value: 'lace_parasol', label: 'Sombrinha de renda' },
    { value: 'violin_prop', label: 'Violino com arco' },
    { value: 'surfboard', label: 'Prancha de surf' },
    { value: 'cupcake_prop', label: 'Cupcake gigante' },
    { value: 'bridal_bouquet', label: 'Buquê de noiva' },
    { value: 'sunflower_can', label: 'Regador de girassol' },
    { value: 'clown_hat', label: 'Cartola mini palhacinha' },
    { value: 'space_helmet', label: 'Capacete espacial' },
    { value: 'jungle_bow', label: 'Arco & aljava da selva' },
    { value: 'bridal_veil', label: 'Véu de noivinha' },
    { value: 'neon_headphones', label: 'Fones neon popstar' },
    { value: 'cloud_bag', label: 'Bolsa de nuvem' },
    { value: 'heart_glasses', label: 'Óculos de coração' },
    { value: 'butterfly_wings', label: 'Asas de borboleta' },
    { value: 'night_staff', label: 'Cajado guardiã da noite' },
    { value: 'heart_bag', label: 'Bolsa de coração' },
    { value: 'space_pack', label: 'Mochila de astronauta' },
    { value: 'gold_mic', label: 'Microfone dourado' },
    { value: 'spell_book', label: 'Livro de feitiços' },
    { value: 'party_mask', label: 'Máscara de festa' },
    { value: 'party_hat', label: 'Chapéu de festa com vela' },
    { value: 'unicorn_tiara', label: 'Tiara de unicórnio' },
    { value: 'fairy_wings', label: 'Asas de fadinha' },
    { value: 'angel_wings', label: 'Asas de anjinho' },
    { value: 'magic_wand', label: 'Varinha mágica' },
    { value: 'hero_shield', label: 'Escudo estelar' },
    { value: 'hero_cape', label: 'Capa de super-heroína' },
    { value: 'straw_hat', label: 'Chapéu junino de palha' },
    { value: 'ice_cream_prop', label: 'Casquinha de sorvete' },
    { value: 'balloon_bunch', label: 'Balões coloridos' },
    { value: 'lollipop_prop', label: 'Pirulito arco-íris' },
    { value: 'camera_prop', label: 'Câmera fotográfica retrô' },
    { value: 'mermaid_tiara', label: 'Coroa concha de sereia' },
    { value: 'painter_palette', label: 'Paleta & pincéis a óleo' },
    { value: 'artist_beret', label: 'Boina de pintora' },
    { value: 'witch_hat', label: 'Chapéu de Bruxinha (Halloween)' },
    { value: 'cat_ears', label: 'Orelhas de Gatinha (Halloween)' },
    { value: 'pumpkin_basket', label: 'Balde de Abóbora Doces' },
    { value: 'umbrella', label: 'Guarda-chuva colorido' },
    { value: 'sun_hat', label: 'Chapéu de sol / praia' },
    { value: 'sunglasses', label: 'Óculos escuros' },
    { value: 'crown', label: 'Coroa de festa' },
    { value: 'flower_crown', label: 'Coroa de flores' },
    { value: 'beret', label: 'Boina parisiense' },
    { value: 'hat', label: 'Gorro de pompom' },
    { value: 'scarf', label: 'Cachecol longo' },
    { value: 'tiara', label: 'Tiara festiva / laço' },
    { value: 'muffs', label: 'Orelheiras fofinhas' },
    { value: 'goggles', label: 'Óculos de esqui' },
    { value: 'mittens', label: 'Luvas de neve' },
    { value: 'santa_hat', label: 'Gorro de Papai Noel' },
    { value: 'candy_cane_prop', label: 'Bengala doce de Natal' },
    { value: 'ice_scepter', label: 'Cetro cristal de gelo' },
    { value: 'witch_broom', label: 'Vassoura mágica de bruxa' },
    { value: 'pet_octopus', label: 'Pet: Polvinho Roxo do Canal' },
    { value: 'pet_poodle', label: 'Pet: Poodle rosa' },
    { value: 'pet_dragon', label: 'Pet: Dragãozinho' },
    { value: 'pet_capybara', label: 'Pet: Capivara com laranja' },
    { value: 'pet_axolotl', label: 'Pet: Axolote fofo' },
    { value: 'pet_penguin', label: 'Pet: Pinguim' },
    { value: 'pet_hamster', label: 'Pet: Hamster' },
    { value: 'pet_frog', label: 'Pet: Sapinho' },
    { value: 'pet_bird', label: 'Pet: Passarinho azul' },
    { value: 'pet_fish', label: 'Pet: Peixinho dourado' },
    { value: 'pet_turtle', label: 'Pet: Tartaruguinha' },
    { value: 'pet_ladybug', label: 'Pet: Joaninha' },
    { value: 'pet_bee', label: 'Pet: Abelhinha' },
    { value: 'pet_dino', label: 'Pet: Dinossaurinho' },
    { value: 'pet_unicorn', label: 'Pet: Unicórnio bebê' },
    { value: 'pet_panda', label: 'Pet: Pandinha' },
    { value: 'pet_cat', label: 'Pet: Gatinho fofo' },
    { value: 'pet_dog', label: 'Pet: Cachorrinho fofo' },
    { value: 'pet_bunny', label: 'Pet: Coelhinho de pelúcia' },
    { value: 'pet_fox', label: 'Pet: Raposinha da floresta' },
    { value: 'pet_owl', label: 'Pet: Corujinha encantada' },
    { value: 'pet_bear', label: 'Pet: Ursinho teddy' },
  ],
  outfit: [{ value: 'auto', label: 'Combinar cortes pela IA' }],
};

const TEXTURE_OPTIONS: { value: string; label: string }[] = [
  { value: 'auto', label: 'Automático (IA)' },
  { value: 'peacock', label: 'Penas de Pavão' },
  { value: 'flame', label: 'Chama de Fogo' },
  { value: 'cotton_candy', label: 'Algodão-Doce Pastel' },
  { value: 'candy_cane', label: 'Listras Natalinas' },
  { value: 'leopard', label: 'Estampa de Oncinha' },
  { value: 'frost_crystal', label: 'Cristais de Gelo' },
  { value: 'seashell', label: 'Conchinhas do Mar' },
  { value: 'rainbow', label: 'Arco-Íris Vibrante' },
  { value: 'mermaid_scale', label: 'Escamas de Sereia' },
  { value: 'galaxy', label: 'Galáxia & Estrelas' },
  { value: 'junina', label: 'Bandeirinhas Juninas' },
  { value: 'oil_paint', label: 'Pintura a Óleo (Impasto)' },
  { value: 'oil_floral', label: 'Floral Pintado a Óleo' },
  { value: 'halloween', label: 'Halloween (Teias & Morcegos)' },
  { value: 'sequin', label: 'Paetês / Lantejoulas' },
  { value: 'tropical', label: 'Estampa tropical' },
  { value: 'tulle', label: 'Tule leve' },
  { value: 'waterproof', label: 'Impermeável brilhante' },
  { value: 'velvet', label: 'Veludo macio' },
  { value: 'cable', label: 'Tricô trançado' },
  { value: 'knit', label: 'Tricô clássico' },
  { value: 'satin', label: 'Cetim acetinado' },
  { value: 'lace', label: 'Renda delicada' },
  { value: 'plaid', label: 'Xadrez tartan' },
  { value: 'houndstooth', label: 'Pied-de-poule' },
  { value: 'gingham', label: 'Vichy quadriculado' },
  { value: 'corduroy', label: 'Veludo cotelê' },
  { value: 'denim', label: 'Jeans índigo' },
  { value: 'quilt', label: 'Matelassê acolchoado' },
  { value: 'fair', label: 'Nórdico / Renas' },
  { value: 'floral', label: 'Floral bordado' },
  { value: 'dots', label: 'Poá / Bolinhas' },
  { value: 'stripe', label: 'Listras' },
  { value: 'spark', label: 'Brilho estrelado' },
  { value: 'plain', label: 'Tecido liso' },
];

const STYLE_OPTIONS: { value: string; label: string }[] = [
  { value: 'auto', label: 'Automático (IA)' },
  { value: 'fantasy_fairy', label: 'Fadinha & Mágico' },
  { value: 'super_hero', label: 'Super-Heroína & Ação' },
  { value: 'space_sci', label: 'Espacial & Galáxia' },
  { value: 'festive_junina', label: 'Festa Junina & Caipira' },
  { value: 'royal_fantasy', label: 'Princesa & Realeza' },
  { value: 'oil_paint', label: 'Pintura a Óleo' },
  { value: 'halloween', label: 'Halloween Encantado' },
  { value: 'summer_breeze', label: 'Verão Tropical' },
  { value: 'party_glam', label: 'Festa & Brilho' },
  { value: 'romantic_dress', label: 'Vestido Romântico' },
  { value: 'rainy_day', label: 'Dia de Chuva' },
  { value: 'cozy_winter', label: 'Inverno Aconchegante' },
  { value: 'vintage_cottage', label: 'Vintage Cottagecore' },
  { value: 'kawaii_pastel', label: 'Kawaii Pastel' },
  { value: 'streetwear', label: 'Streetwear Urbano' },
  { value: 'minimal_chic', label: 'Minimalista Chic' },
  { value: 'nordic_folk', label: 'Folk Nórdico' },
  { value: 'gothic_winter', label: 'Gótico Elegante' },
];

const PALETTE_PRESETS = [
  { id: 'auto', label: 'IA escolhe', colors: ['#d9484f', '#eda73f', '#fffdf6'] },
  { id: 'rainbow_magic', label: 'Arco-Íris Alegre', colors: ['#ff6b9b', '#ffd166', '#4ecdc4'] },
  { id: 'mermaid_aqua', label: 'Sereia Oceano', colors: ['#2ec4b6', '#7209b7', '#cbf3f0'] },
  { id: 'space_cosmos', label: 'Galáxia Roxa', colors: ['#3a0ca3', '#7209b7', '#4cc9f0'] },
  { id: 'oil_vangogh', label: 'Óleo Van Gogh', colors: ['#274c8f', '#f2c14e', '#fff4d0'] },
  { id: 'oil_monet', label: 'Óleo Monet', colors: ['#79a88b', '#f4a2b8', '#e3a83b'] },
  { id: 'halloween_pumpkin', label: 'Halloween Abóbora', colors: ['#4b2a73', '#f58c28', '#1b1126'] },
  { id: 'summer_tropical', label: 'Verão Tropical', colors: ['#4dc4b2', '#ff8a65', '#ffe066'] },
  { id: 'party_gold', label: 'Festa & Paetê', colors: ['#d9486b', '#f7c948', '#fff5f8'] },
  { id: 'rain_bright', label: 'Chuva Alegre', colors: ['#f5c842', '#4d8ab3', '#ffffff'] },
  { id: 'crimson_gold', label: 'Bordô & Ouro', colors: ['#8c2334', '#e3b14a', '#fdf5e6'] },
  { id: 'ice_princess', label: 'Azul Gelo', colors: ['#5c92bd', '#c7e3f6', '#ffffff'] },
  { id: 'kawaii_berry', label: 'Morango Pastel', colors: ['#f2a6b6', '#d9484f', '#fff8f2'] },
  { id: 'forest_cottage', label: 'Musgo & Creme', colors: ['#35684d', '#d9b98f', '#f8eed8'] },
  { id: 'midnight_plum', label: 'Noite & Ameixa', colors: ['#392d54', '#c993d4', '#f2e8f5'] },
];

const INSPIRATIONS = [
  { label: 'Vestido de Princesa', cat: 'top' as const, prompt: 'Vestido de princesa rosa pastel com saia rodada de cetim, laço dourado e mangas bufantes' },
  { label: 'Fantasia de Sereia', cat: 'top' as const, prompt: 'Vestido cauda de sereia turquesa e lilás com estampa de escamas brilhantes e estrelas do mar' },
  { label: 'Vestido Festa Junina', cat: 'top' as const, prompt: 'Vestido caipira junino colorido com xadrez, bandeirinhas, rendinha branca e laços' },
  { label: 'Look Super-Heroína', cat: 'outfit' as const, prompt: 'Traje de super-heroína azul e vermelho com saia plissada, tênis estelar e capa heroica' },
  { label: 'Fadinha da Floresta', cat: 'outfit' as const, prompt: 'Fantasia de fadinha verde menta com saia de tule arco-íris, sapatilha de balé e asas mágicas' },
  { label: 'Pet Dinossaurinho', cat: 'acc' as const, prompt: 'Pet dinossaurinho verde fofo com cristas douradas e laço pastel' },
  { label: 'Vestido Bruxinha Halloween', cat: 'top' as const, prompt: 'Vestido de bruxinha roxo escuro com teias douradas, estrelas e laço laranja abóbora' },
  { label: 'Vestido Noite Estrelada a óleo', cat: 'top' as const, prompt: 'Vestido de pintura a óleo estilo Noite Estrelada em azul cobalto com pinceladas impasto douradas e laço' },
  { label: 'Look completo de chuva', cat: 'outfit' as const, prompt: 'Capa de chuva amarela impermeável com galocha patinho e guarda-chuva colorido' },
];

const COLLAR_OPTIONS: { value: CollarKind; label: string }[] = [
  { value: 'none', label: 'Sem gola' },
  { value: 'rib', label: 'Gola ribana' },
  { value: 'turtleneck', label: 'Gola alta' },
  { value: 'fur', label: 'Gola pelúcia' },
  { value: 'peter_pan', label: 'Gola boneca + laço' },
  { value: 'petal', label: 'Gola pétala' },
  { value: 'shirt', label: 'Colarinho' },
  { value: 'hood', label: 'Capuz fofo' },
  { value: 'scarf', label: 'Cachecol integrado' },
];

const TRIM_OPTIONS: { value: TrimKind; label: string }[] = [
  { value: 'none', label: 'Sem barra extra' },
  { value: 'rib', label: 'Punho / Ribana' },
  { value: 'fur', label: 'Pelúcia fofa' },
  { value: 'lace', label: 'Renda delicada' },
  { value: 'ruffle', label: 'Babado duplo' },
  { value: 'scallop', label: 'Barra ondulada' },
  { value: 'fringe', label: 'Franjas' },
];

const MOTIF_OPTIONS: { value: MotifKind; label: string }[] = [
  { value: 'none', label: 'Limpo' },
  { value: 'embroidery', label: 'Bordado floral' },
  { value: 'flake', label: 'Flocos de neve' },
  { value: 'buttons', label: 'Botões' },
  { value: 'toggles', label: 'Botões madeira' },
  { value: 'zip', label: 'Zíper' },
  { value: 'laces', label: 'Cadarço / Corset' },
  { value: 'hearts', label: 'Corações' },
  { value: 'stars', label: 'Estrelas' },
  { value: 'bow', label: 'Laço destaque' },
  { value: 'bands', label: 'Faixas contrastantes' },
];

const SLEEVE_OPTIONS: { value: SleeveStyle; label: string }[] = [
  { value: 'fitted', label: 'Ajustada' },
  { value: 'puffed', label: 'Bufante' },
  { value: 'bell', label: 'Boca de sino' },
  { value: 'sleeveless', label: 'Sem manga' },
];

function darkenHex(hex: string, factor = 0.78): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

export const AiAtelierCard: React.FC<AiAtelierCardProps> = ({
  editingPiece,
  onClearEditing,
  onCreatedCategory,
  disabled,
}) => {
  const [category, setCategory] = useState<GarmentCategory | 'outfit'>('top');
  const [prompt, setPrompt] = useState('');
  const [cut, setCut] = useState('auto');
  const [texture, setTexture] = useState('auto');
  const [style, setStyle] = useState('auto');
  const [paletteId, setPaletteId] = useState('auto');
  const [useCustomColors, setUseCustomColors] = useState(false);
  const [primaryColor, setPrimaryColor] = useState('#8c2334');
  const [accentColor, setAccentColor] = useState('#e3b14a');
  const [trimColor, setTrimColor] = useState('#fffdf6');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stylistNote, setStylistNote] = useState<string | null>(null);
  const [activeEdit, setActiveEdit] = useState<GarmentBlueprint | null>(null);
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => {
    if (editingPiece) {
      setActiveEdit({ ...editingPiece });
      setShowEditor(true);
    }
  }, [editingPiece]);

  const handleCategoryChange = (next: GarmentCategory | 'outfit') => {
    setCategory(next);
    setCut('auto');
  };

  const handleGenerate = async () => {
    if (loading || disabled) return;
    setError(null);
    setLoading(true);
    try {
      const selectedPreset = PALETTE_PRESETS.find((p) => p.id === paletteId);
      const bodyPayload = {
        category,
        prompt: prompt.trim(),
        cut,
        texture,
        style,
        palette: selectedPreset ? selectedPreset.label : paletteId,
        ...(useCustomColors
          ? { primaryColor, accentColor, trimColor }
          : selectedPreset && selectedPreset.id !== 'auto'
            ? {
                primaryColor: selectedPreset.colors[0],
                accentColor: selectedPreset.colors[1],
                trimColor: selectedPreset.colors[2],
              }
            : {}),
      };

      const res = await fetch('/api/ai/design-garment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyPayload),
      });

      const data = (await res.json()) as AiDesignResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || `Erro HTTP ${res.status}`);
      }

      if (!data.garments || data.garments.length === 0) {
        throw new Error('Nenhuma peça foi retornada.');
      }

      engine.addAndEquipGarments(data.garments);
      setStylistNote(data.stylistNote);
      setActiveEdit(data.garments[0]);
      setShowEditor(true);
      onCreatedCategory(data.garments[0].category);
      engine.toast(
        data.garments.length > 1
          ? `Look completo criado com IA (${data.garments.length} peças)!`
          : `Peça criada: ${data.garments[0].name}`
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao conectar com a IA.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const updateField = <K extends keyof GarmentBlueprint>(key: K, value: GarmentBlueprint[K]) => {
    if (!activeEdit) return;
    const next: GarmentBlueprint = {
      ...activeEdit,
      [key]: value,
    };
    if (key === 'baseColor' && typeof value === 'string') {
      next.darkColor = darkenHex(value, 0.78);
    }
    setActiveEdit(next);
    engine.updateCustomGarment(next);
  };

  const cutChoices = CUT_OPTIONS[category] || CUT_OPTIONS.top;
  const editCutChoices = activeEdit
    ? (CUT_OPTIONS[activeEdit.category] || CUT_OPTIONS.top).filter((c) => c.value !== 'auto')
    : [];

  return (
    <section className="card aiCard">
      <h2>
        <Sparkles className="w-5 h-5 text-[#d9484f] shrink-0" />
        <span>Ateliê IA · Criar Roupas</span>
        <span className="tape" />
      </h2>

      <p className="text-[13px] font-bold text-[#7a5a44] mb-3 leading-snug">
        Descreva sua peça ou combine corte, textura e estilo. A IA desenha o recorte de papel e veste na boneca na hora.
      </p>

      {/* Categoria alvo */}
      <div className="mb-3">
        <label className="block text-[11.5px] font-extrabold text-[#7a5a44] mb-1.5">
          Tipo de criação
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleCategoryChange(opt.value)}
              className={`tab whitespace-nowrap shrink-0 ${category === opt.value ? 'on' : ''}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Prompt criativo */}
      <div className="mb-3">
        <label htmlFor="aiPrompt" className="block text-[11.5px] font-extrabold text-[#7a5a44] mb-1.5">
          Descreva sua ideia (opcional se escolher os filtros abaixo)
        </label>
        <textarea
          id="aiPrompt"
          rows={2}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ex: Vestido de festa de paetês, capa de chuva amarela, conjunto tropical de praia..."
          className="w-full rounded-[11px] border-2 border-[#b98d5e] bg-[#fdf1de] px-3 py-2 text-[13.5px] font-bold text-[#46311f] placeholder:text-[#9c7d63] focus:border-[#d9484f] focus:outline-none resize-none"
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {INSPIRATIONS.map((ins) => (
            <button
              key={ins.label}
              type="button"
              onClick={() => {
                setCategory(ins.cat);
                setCut('auto');
                setPrompt(ins.prompt);
              }}
              className="text-[11.5px] font-extrabold text-[#7a5a44] bg-[#f6ebd7] border border-[#d9b98f] rounded-[9px] px-2.5 py-1 hover:border-[#d9484f] hover:text-[#b23840] transition-colors cursor-pointer whitespace-nowrap"
            >
              {ins.label}
            </button>
          ))}
        </div>
      </div>

      {/* Corte, Textura e Estilo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
        <div className="field">
          <label htmlFor="aiCut">Corte / Silhueta</label>
          <select id="aiCut" value={cut} onChange={(e) => setCut(e.target.value)}>
            {cutChoices.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="aiTexture">Textura / Tecido</label>
          <select id="aiTexture" value={texture} onChange={(e) => setTexture(e.target.value)}>
            {TEXTURE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="aiStyle">Estilo</label>
          <select id="aiStyle" value={style} onChange={(e) => setStyle(e.target.value)}>
            {STYLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Paletas de cor */}
      <div className="mb-3.5">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11.5px] font-extrabold text-[#7a5a44]">Paleta de cores</span>
          <label className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#4d8ab3] cursor-pointer">
            <input
              type="checkbox"
              checked={useCustomColors}
              onChange={(e) => setUseCustomColors(e.target.checked)}
              className="accent-[#4d8ab3]"
            />
            Escolher cores exatas
          </label>
        </div>

        {!useCustomColors ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {PALETTE_PRESETS.map((pal) => (
              <button
                key={pal.id}
                type="button"
                onClick={() => setPaletteId(pal.id)}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[10px] border-2 text-[11.5px] font-extrabold cursor-pointer transition-all ${
                  paletteId === pal.id
                    ? 'border-[#d9484f] bg-[#fff8ec] text-[#b23840]'
                    : 'border-[#d9b98f] bg-[#fdf1de] text-[#7a5a44] hover:border-[#b98d5e]'
                }`}
              >
                <span className="flex -space-x-1 shrink-0">
                  {pal.colors.map((c, idx) => (
                    <span
                      key={idx}
                      className="w-3.5 h-3.5 rounded-full border border-[#46311f]/25"
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </span>
                <span className="truncate">{pal.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 bg-[#fdf1de] border-2 border-dashed border-[#d9b98f] rounded-[12px] p-2.5">
            <label className="flex items-center gap-2 text-[11.5px] font-extrabold text-[#46311f] cursor-pointer">
              <input
                type="color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
              />
              Principal
            </label>
            <label className="flex items-center gap-2 text-[11.5px] font-extrabold text-[#46311f] cursor-pointer">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
              />
              Destaque
            </label>
            <label className="flex items-center gap-2 text-[11.5px] font-extrabold text-[#46311f] cursor-pointer">
              <input
                type="color"
                value={trimColor}
                onChange={(e) => setTrimColor(e.target.value)}
                className="w-7 h-7 rounded border-0 bg-transparent cursor-pointer"
              />
              Acabamento
            </label>
          </div>
        )}
      </div>

      {/* Botão principal de geração */}
      <button
        type="button"
        onClick={handleGenerate}
        disabled={loading || disabled}
        className="w-full flex items-center justify-center gap-2.5 rounded-[14px] border-2 border-[#2e6246] bg-gradient-to-b from-[#4c9169] to-[#3e7d5a] text-white font-['Baloo_2',cursive] font-extrabold text-[18px] py-3 px-4 shadow-[0_4px_0_#2e6246] active:translate-y-[2px] active:shadow-[0_1px_0_#2e6246] disabled:opacity-60 disabled:cursor-wait cursor-pointer transition-all"
      >
        <Wand2 className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        <span>{loading ? 'Costurando sua peça com IA…' : 'Criar peça com IA'}</span>
      </button>

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-[12px] border-2 border-[#d9484f] bg-[#fde8e9] p-2.5 text-[12.5px] font-extrabold text-[#b23840]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {stylistNote && (
        <div className="mt-3 rounded-[12px] border-2 border-dashed border-[#3e7d5a] bg-[#dcecdf] px-3 py-2 text-[12.5px] font-extrabold text-[#2e6246]">
          ✂️ Estilista IA: {stylistNote}
        </div>
      )}

      {/* Editor Fino ao Vivo */}
      {activeEdit && showEditor && (
        <div className="mt-4 pt-3.5 border-t-2 border-dashed border-[#d9b98f]">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-[#46311f]">
              <SlidersHorizontal className="w-4 h-4 text-[#d9484f]" />
              <span>Ajuste fino ao vivo · {activeEdit.name}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowEditor(false);
                onClearEditing();
              }}
              className="miniBtn"
            >
              Fechar editor
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-2.5">
            <div className="field">
              <label>Nome da peça</label>
              <input
                type="text"
                maxLength={34}
                value={activeEdit.name}
                onChange={(e) => updateField('name', e.target.value)}
                className="w-full rounded-[11px] border-2 border-[#b98d5e] bg-[#fdf1de] px-2.5 py-1.5 text-[13px] font-extrabold text-[#46311f] focus:border-[#d9484f] focus:outline-none"
              />
            </div>

            <div className="field">
              <label>Corte</label>
              <select
                value={activeEdit.cut}
                onChange={(e) => updateField('cut', e.target.value as GarmentBlueprint['cut'])}
              >
                {editCutChoices.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Textura</label>
              <select
                value={activeEdit.texture}
                onChange={(e) => updateField('texture', e.target.value as TextureKind)}
              >
                {TEXTURE_OPTIONS.filter((o) => o.value !== 'auto').map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Detalhe / Estampa</label>
              <select
                value={activeEdit.motif}
                onChange={(e) => updateField('motif', e.target.value as MotifKind)}
              >
                {MOTIF_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Acabamento / Barra</label>
              <select
                value={activeEdit.trim}
                onChange={(e) => updateField('trim', e.target.value as TrimKind)}
              >
                {TRIM_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {activeEdit.category === 'top' && (
              <>
                <div className="field">
                  <label>Gola</label>
                  <select
                    value={activeEdit.collar}
                    onChange={(e) => updateField('collar', e.target.value as CollarKind)}
                  >
                    {COLLAR_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label>Mangas</label>
                  <select
                    value={activeEdit.sleeveStyle}
                    onChange={(e) => updateField('sleeveStyle', e.target.value as SleeveStyle)}
                  >
                    {SLEEVE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            <div className="field">
              <label>Estilo</label>
              <select
                value={activeEdit.style}
                onChange={(e) => updateField('style', e.target.value as FashionStyle)}
              >
                {STYLE_OPTIONS.filter((o) => o.value !== 'auto').map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Cores + toggles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[#fdf1de] border-2 border-dashed border-[#d9b98f] rounded-[12px] p-2.5 mb-2.5">
            <label className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#46311f] cursor-pointer">
              <input
                type="color"
                value={activeEdit.baseColor}
                onChange={(e) => updateField('baseColor', e.target.value)}
                className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
              />
              Base
            </label>
            <label className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#46311f] cursor-pointer">
              <input
                type="color"
                value={activeEdit.accentColor}
                onChange={(e) => updateField('accentColor', e.target.value)}
                className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
              />
              Destaque
            </label>
            <label className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#46311f] cursor-pointer">
              <input
                type="color"
                value={activeEdit.trimColor}
                onChange={(e) => updateField('trimColor', e.target.value)}
                className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
              />
              Barra
            </label>
            <label className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#46311f] cursor-pointer">
              <input
                type="color"
                value={activeEdit.patternColor}
                onChange={(e) => updateField('patternColor', e.target.value)}
                className="w-6 h-6 rounded border-0 bg-transparent cursor-pointer"
              />
              Estampa
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[12px] font-extrabold text-[#46311f]">
            <label className="chk2">
              <input
                type="checkbox"
                checked={activeEdit.pockets}
                onChange={(e) => updateField('pockets', e.target.checked)}
              />
              Bolsos
            </label>
            <label className="chk2">
              <input
                type="checkbox"
                checked={activeEdit.belt}
                onChange={(e) => updateField('belt', e.target.checked)}
              />
              Cinto / Faixa
            </label>
            <label className="chk2">
              <input
                type="checkbox"
                checked={activeEdit.gloss}
                onChange={(e) => updateField('gloss', e.target.checked)}
              />
              Brilho acetinado
            </label>
            <button
              type="button"
              onClick={() => updateField('seed', Math.floor(Math.random() * 9999) + 1)}
              className="miniBtn ml-auto flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Sortear padrão
            </button>
            <span className="inline-flex items-center gap-1 text-[#2e6246]">
              <Check className="w-3.5 h-3.5" />
              Salvo no guarda-roupa
            </span>
          </div>
        </div>
      )}
    </section>
  );
};
