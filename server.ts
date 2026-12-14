import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

const VALID_CATEGORIES = new Set(['top', 'bot', 'shoe', 'acc']);
const VALID_CUTS: Record<string, string[]> = {
  top: [
    'sweater',
    'coat',
    'vest',
    'poncho',
    'cropped',
    'tunic',
    'cape',
    'cardigan',
    'tank_top',
    'raincoat',
    'dress_summer',
    'dress_party',
    'dress_gala',
    'artist_smock',
    'witch_dress',
    'dress_ballerina',
    'dress_princess',
    'dress_mermaid',
    'dress_junina',
    'dress_space',
    'fairy_dress',
    'hero_suit',
    'dress_bride',
    'dress_clown',
    'dress_violinist',
    'dress_guardian',
    'lace_blouse',
    'bee_top',
    'butterfly_top',
    'cupcake_dress',
    'christmas_dress',
    'caipira_dress',
    'ice_crystal_dress',
    'astronaut_suit',
    'vampire_dress',
    'popstar_dress',
  ],
  bot: ['skirt', 'pleated', 'tier', 'long', 'shorts', 'pants', 'wide_pants', 'overall', 'beach_shorts', 'sarong', 'tutu', 'mermaid_skirt', 'peacock_skirt'],
  shoe: ['tall_boot', 'ankle_boot', 'sneaker', 'skate', 'mary_jane', 'slipper', 'sandal', 'heel', 'rain_boot', 'ballet_flat', 'duck_boot', 'cowboy_boot', 'pointe_shoe', 'crystal_slipper', 'wheel_sneaker', 'space_boot'],
  acc: [
    'scarf',
    'hat',
    'beret',
    'artist_beret',
    'painter_palette',
    'witch_hat',
    'cat_ears',
    'pumpkin_basket',
    'muffs',
    'goggles',
    'tiara',
    'mittens',
    'sunglasses',
    'sun_hat',
    'umbrella',
    'crown',
    'flower_crown',
    'heart_bag',
    'space_pack',
    'gold_mic',
    'spell_book',
    'party_mask',
    'party_hat',
    'unicorn_tiara',
    'fairy_wings',
    'angel_wings',
    'magic_wand',
    'hero_shield',
    'hero_cape',
    'straw_hat',
    'ice_cream_prop',
    'balloon_bunch',
    'lollipop_prop',
    'camera_prop',
    'mermaid_tiara',
    'unicorn_bag',
    'cat_backpack',
    'ice_crown',
    'rainbow_tiara',
    'paper_fan',
    'lace_parasol',
    'violin_prop',
    'surfboard',
    'cupcake_prop',
    'bridal_bouquet',
    'sunflower_can',
    'clown_hat',
    'space_helmet',
    'jungle_bow',
    'bridal_veil',
    'neon_headphones',
    'cloud_bag',
    'heart_glasses',
    'butterfly_wings',
    'night_staff',
    'santa_hat',
    'candy_cane_prop',
    'ice_scepter',
    'witch_broom',
    'pet_cat',
    'pet_dog',
    'pet_bunny',
    'pet_fox',
    'pet_owl',
    'pet_bear',
    'pet_bird',
    'pet_fish',
    'pet_turtle',
    'pet_ladybug',
    'pet_bee',
    'pet_dino',
    'pet_unicorn',
    'pet_panda',
    'pet_poodle',
    'pet_dragon',
    'pet_octopus',
    'pet_capybara',
    'pet_axolotl',
    'pet_penguin',
    'pet_hamster',
    'pet_frog',
  ],
};
const VALID_TEXTURES = new Set([
  'plain',
  'knit',
  'cable',
  'velvet',
  'plaid',
  'denim',
  'quilt',
  'fair',
  'corduroy',
  'satin',
  'lace',
  'houndstooth',
  'gingham',
  'floral',
  'dots',
  'stripe',
  'spark',
  'sequin',
  'tropical',
  'tulle',
  'waterproof',
  'oil_paint',
  'oil_floral',
  'halloween',
  'rainbow',
  'mermaid_scale',
  'galaxy',
  'junina',
  'leopard',
  'frost_crystal',
  'seashell',
  'peacock',
  'flame',
  'cotton_candy',
  'candy_cane',
]);
const VALID_TRIMS = new Set(['rib', 'fur', 'scallop', 'fringe', 'lace', 'ruffle', 'none']);
const VALID_COLLARS = new Set([
  'rib',
  'fur',
  'petal',
  'shirt',
  'hood',
  'scarf',
  'peter_pan',
  'turtleneck',
  'none',
]);
const VALID_MOTIFS = new Set([
  'flake',
  'toggles',
  'zip',
  'buttons',
  'laces',
  'bands',
  'hearts',
  'stars',
  'embroidery',
  'bow',
  'none',
]);
const VALID_SLEEVES = new Set(['fitted', 'puffed', 'bell', 'cape', 'sleeveless']);
const VALID_STYLES = new Set([
  'cozy_winter',
  'summer_breeze',
  'party_glam',
  'rainy_day',
  'romantic_dress',
  'vintage_cottage',
  'royal_fantasy',
  'kawaii_pastel',
  'streetwear',
  'minimal_chic',
  'nordic_folk',
  'gothic_winter',
  'oil_paint',
  'halloween',
  'fantasy_fairy',
  'super_hero',
  'space_sci',
  'festive_junina',
]);

function normalizeHex(input: unknown, fallback: string): string {
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toLowerCase();
    if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
      const r = trimmed[1];
      const g = trimmed[2];
      const b = trimmed[3];
      return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
    }
  }
  return fallback;
}

function darkenHex(hex: string, factor = 0.78): string {
  const clean = normalizeHex(hex, '#8a5f3c').slice(1);
  const r = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(clean.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function sanitizeGarment(raw: Record<string, unknown>, fallbackCategory: string, index: number) {
  const category = VALID_CATEGORIES.has(String(raw.category))
    ? String(raw.category)
    : fallbackCategory;
  const cuts = VALID_CUTS[category] || VALID_CUTS.top;
  const cut = cuts.includes(String(raw.cut)) ? String(raw.cut) : cuts[0];
  const texture = VALID_TEXTURES.has(String(raw.texture)) ? String(raw.texture) : 'knit';
  const baseColor = normalizeHex(raw.baseColor, '#d9484f');
  const darkColor = normalizeHex(raw.darkColor, darkenHex(baseColor, 0.78));
  const accentColor = normalizeHex(raw.accentColor, '#eda73f');
  const trimColor = normalizeHex(raw.trimColor, '#fffdf6');
  const patternColor = normalizeHex(raw.patternColor, trimColor);
  const trim = VALID_TRIMS.has(String(raw.trim)) ? String(raw.trim) : 'rib';
  const collar = VALID_COLLARS.has(String(raw.collar)) ? String(raw.collar) : 'rib';
  const motif = VALID_MOTIFS.has(String(raw.motif)) ? String(raw.motif) : 'none';
  const sleeveStyle = VALID_SLEEVES.has(String(raw.sleeveStyle)) ? String(raw.sleeveStyle) : 'fitted';
  const style = VALID_STYLES.has(String(raw.style)) ? String(raw.style) : 'cozy_winter';

  const rawName = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : 'Peça do Ateliê';
  const name = rawName.length > 34 ? rawName.slice(0, 34).trim() : rawName;
  const description =
    typeof raw.description === 'string' && raw.description.trim()
      ? raw.description.trim().slice(0, 140)
      : 'Peça sob medida criada no ateliê.';

  const hemCurveNum = typeof raw.hemCurve === 'number' && Number.isFinite(raw.hemCurve)
    ? Math.max(-1, Math.min(1, raw.hemCurve))
    : 0;
  const patternScaleNum = typeof raw.patternScale === 'number' && Number.isFinite(raw.patternScale)
    ? Math.max(0.7, Math.min(1.4, raw.patternScale))
    : 1;
  const seed = typeof raw.seed === 'number' && Number.isFinite(raw.seed)
    ? Math.abs(Math.floor(raw.seed)) % 9999 + 1
    : ((Date.now() + index * 37) % 9999) + 1;

  return {
    id: `ai_${category}_${Date.now()}_${index}_${Math.floor(Math.random() * 1000)}`,
    name,
    category,
    style,
    description,
    cut,
    texture,
    baseColor,
    darkColor,
    accentColor,
    trimColor,
    patternColor,
    trim,
    collar,
    motif,
    sleeveStyle,
    pockets: Boolean(raw.pockets),
    belt: Boolean(raw.belt),
    gloss: Boolean(raw.gloss),
    hemCurve: hemCurveNum,
    patternScale: patternScaleNum,
    seed,
    isAi: true,
    createdAt: Date.now(),
  };
}

const garmentSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: 'Nome curto e criativo da peça em português (máx 30 caracteres).' },
    category: { type: Type.STRING, description: 'Uma das categorias: top, bot, shoe, acc.' },
    style: {
      type: Type.STRING,
      description: 'Um dos estilos: cozy_winter, summer_breeze, party_glam, rainy_day, romantic_dress, vintage_cottage, royal_fantasy, kawaii_pastel, streetwear, minimal_chic, nordic_folk, gothic_winter, oil_paint, halloween, fantasy_fairy, super_hero, space_sci, festive_junina.',
    },
    description: { type: Type.STRING, description: 'Nota curta de estilista em português descrevendo tecido, corte e estilo.' },
    cut: {
      type: Type.STRING,
      description:
        'Para top: sweater, coat, vest, poncho, cropped, tunic, cape, cardigan, tank_top, raincoat, dress_summer, dress_party, dress_gala, artist_smock, witch_dress, dress_ballerina, dress_princess, dress_mermaid, dress_junina, dress_space, fairy_dress, hero_suit, dress_bride, dress_clown, dress_violinist, dress_guardian, lace_blouse, bee_top, butterfly_top, cupcake_dress, christmas_dress, caipira_dress, ice_crystal_dress, astronaut_suit, vampire_dress, popstar_dress. Para bot: skirt, pleated, tier, long, shorts, pants, wide_pants, overall, beach_shorts, sarong, tutu, mermaid_skirt, peacock_skirt. Para shoe: tall_boot, ankle_boot, sneaker, skate, mary_jane, slipper, sandal, heel, rain_boot, ballet_flat, duck_boot, cowboy_boot, pointe_shoe, crystal_slipper, wheel_sneaker, space_boot. Para acc: scarf, hat, beret, artist_beret, painter_palette, witch_hat, cat_ears, pumpkin_basket, muffs, goggles, tiara, mittens, sunglasses, sun_hat, umbrella, crown, flower_crown, heart_bag, space_pack, gold_mic, spell_book, party_mask, party_hat, unicorn_tiara, fairy_wings, angel_wings, magic_wand, hero_shield, hero_cape, straw_hat, ice_cream_prop, balloon_bunch, lollipop_prop, camera_prop, mermaid_tiara, unicorn_bag, cat_backpack, ice_crown, rainbow_tiara, paper_fan, lace_parasol, violin_prop, surfboard, cupcake_prop, bridal_bouquet, sunflower_can, clown_hat, space_helmet, jungle_bow, bridal_veil, neon_headphones, cloud_bag, heart_glasses, butterfly_wings, night_staff, santa_hat, candy_cane_prop, ice_scepter, witch_broom, pet_cat, pet_dog, pet_bunny, pet_fox, pet_owl, pet_bear, pet_bird, pet_fish, pet_turtle, pet_ladybug, pet_bee, pet_dino, pet_unicorn, pet_panda, pet_poodle, pet_dragon, pet_octopus, pet_capybara, pet_axolotl, pet_penguin, pet_hamster, pet_frog.',
    },
    texture: {
      type: Type.STRING,
      description:
        'Uma das texturas: plain, knit, cable, velvet, plaid, denim, quilt, fair, corduroy, satin, lace, houndstooth, gingham, floral, dots, stripe, spark, sequin, tropical, tulle, waterproof, oil_paint, oil_floral, halloween, rainbow, mermaid_scale, galaxy, junina, leopard, frost_crystal, seashell, peacock, flame, cotton_candy, candy_cane.',
    },
    baseColor: { type: Type.STRING, description: 'Cor principal em hex #rrggbb.' },
    darkColor: { type: Type.STRING, description: 'Cor de sombra/contraste da peça em hex #rrggbb.' },
    accentColor: { type: Type.STRING, description: 'Cor de destaque (botões, laços, punhos, cinto) em hex #rrggbb.' },
    trimColor: { type: Type.STRING, description: 'Cor dos acabamentos (pelúcia, renda, barra, gola) em hex #rrggbb.' },
    patternColor: { type: Type.STRING, description: 'Cor do padrão/estampa em hex #rrggbb.' },
    trim: { type: Type.STRING, description: 'Acabamento de barra: rib, fur, scallop, fringe, lace, ruffle, none.' },
    collar: { type: Type.STRING, description: 'Gola: rib, fur, petal, shirt, hood, scarf, peter_pan, turtleneck, none.' },
    motif: { type: Type.STRING, description: 'Detalhe principal: flake, toggles, zip, buttons, laces, bands, hearts, stars, embroidery, bow, none.' },
    sleeveStyle: { type: Type.STRING, description: 'Estilo da manga: fitted, puffed, bell, cape, sleeveless.' },
    pockets: { type: Type.BOOLEAN, description: 'Se a peça tem bolsos aparentes.' },
    belt: { type: Type.BOOLEAN, description: 'Se a peça tem cinto ou faixa na cintura.' },
    gloss: { type: Type.BOOLEAN, description: 'Se o tecido tem brilho acetinado/envernizado.' },
    hemCurve: { type: Type.NUMBER, description: 'Número de -1 a 1 definindo amplitude/evasê da barra.' },
    patternScale: { type: Type.NUMBER, description: 'Número de 0.7 a 1.4 definindo escala da textura/estampa.' },
    seed: { type: Type.INTEGER, description: 'Inteiro positivo para variações de bordado/estampa.' },
  },
  required: [
    'name',
    'category',
    'style',
    'description',
    'cut',
    'texture',
    'baseColor',
    'darkColor',
    'accentColor',
    'trimColor',
    'patternColor',
    'trim',
    'collar',
    'motif',
    'sleeveStyle',
    'pockets',
    'belt',
    'gloss',
    'hemCurve',
    'patternScale',
    'seed',
  ],
};

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/ai/design-garment', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Chave Gemini API não configurada no servidor. Configure GEMINI_API_KEY em Settings > Secrets.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const rawCategory = String(body.category || 'top');
    const isOutfit = rawCategory === 'outfit';
    const category = isOutfit ? 'outfit' : (VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'top');
    const prompt = typeof body.prompt === 'string' ? body.prompt.trim().slice(0, 500) : '';
    const cut = typeof body.cut === 'string' ? body.cut.trim().slice(0, 60) : 'auto';
    const texture = typeof body.texture === 'string' ? body.texture.trim().slice(0, 60) : 'auto';
    const style = typeof body.style === 'string' ? body.style.trim().slice(0, 60) : 'auto';
    const palette = typeof body.palette === 'string' ? body.palette.trim().slice(0, 60) : 'auto';
    const primaryColor = typeof body.primaryColor === 'string' ? body.primaryColor.trim() : '';
    const accentColor = typeof body.accentColor === 'string' ? body.accentColor.trim() : '';
    const trimColor = typeof body.trimColor === 'string' ? body.trimColor.trim() : '';

    if (!prompt && cut === 'auto' && texture === 'auto' && style === 'auto') {
      res.status(400).json({ error: 'Descreva a peça ou selecione um corte, textura ou estilo para gerar.' });
      return;
    }

    const colorGuidance = [
      primaryColor ? `Cor principal preferida pelo usuário: ${primaryColor}` : '',
      accentColor ? `Cor de destaque preferida: ${accentColor}` : '',
      trimColor ? `Cor de acabamento/barra preferida: ${trimColor}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const userPrompt = [
      `Pedido criativo do usuário: "${prompt || 'Crie uma peça estilosa de papel para o atelier'}"`,
      `Modo: ${isOutfit ? 'LOOK COMPLETO coordenado com exatamente 4 peças nas categorias: top, bot, shoe, acc' : `PEÇA ÚNICA da categoria "${category}"`}`,
      `Preferência de corte: ${cut === 'auto' ? 'escolha o corte ideal para o pedido' : `OBRIGATÓRIO usar cut="${cut}"`}`,
      `Preferência de textura/tecido: ${texture === 'auto' ? 'escolha a textura ideal' : `OBRIGATÓRIO usar texture="${texture}"`}`,
      `Estilo de moda: ${style === 'auto' ? 'escolha o estilo mais coerente (inverno, verão, festa, chuva, vestidos, etc.)' : `OBRIGATÓRIO usar style="${style}"`}`,
      `Paleta desejada: ${palette === 'auto' ? 'harmônica e charmosa para Paper Doll' : palette}`,
      colorGuidance,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction:
            'Você é uma estilista sênior de um atelier multi-estações de Paper Dolls (bonecas de papel artesanais para inverno, verão, festas, vestidos e dias de chuva). ' +
            'Gere especificações técnicas exatas de roupas para nosso motor vetorial de recorte em papel. ' +
            'Respeite rigorosamente as escolhas explícitas do usuário para corte (cut), textura (texture), estilo (style) e cores quando fornecidas (quando não for "auto"). ' +
            'Para pedidos de verão, praia ou calor, prefira cortes leves (tank_top, dress_summer, beach_shorts, sarong, sandal, sun_hat, sunglasses, flower_crown) e texturas tropical/floral/gingham. ' +
            'Para pedidos de festa ou gala, prefira cortes glamourosos (dress_party, dress_gala, tutu, heel, crown, tiara) e texturas sequin/tulle/satin/spark/velvet com gloss=true. ' +
            'Para pedidos de chuva, prefira raincoat, rain_boot, duck_boot, umbrella e textura waterproof com gloss=true e collar="hood". ' +
            'Para pedidos de pintura a óleo / oil paint / Van Gogh / Monet / pintora / galeria, prefira style="oil_paint", texturas oil_paint ou oil_floral, e cortes artísticos como artist_smock, dress_party, dress_gala, skirt, tier, painter_palette ou artist_beret. ' +
            'Para pedidos de bailarina / princesa / sereia / fadinha / festa junina / astronauta / super-heroína, use os cortes temáticos dress_ballerina, dress_princess, dress_mermaid, mermaid_skirt, dress_junina, dress_space, fairy_dress, hero_suit, ballet_flat, fairy_wings, angel_wings, space_pack, hero_cape, hero_shield, magic_wand, unicorn_tiara ou mermaid_tiara com as texturas rainbow, mermaid_scale, galaxy, junina ou tulle. ' +
            'Para pedidos de Halloween / Dia das Bruxas / bruxinha / abóbora / fantasia assustadora fofa, prefira style="halloween", textura "halloween" ou "velvet"/"tulle", e cortes witch_dress, cape, tutu, ankle_boot, witch_hat, cat_ears, pumpkin_basket, spell_book ou pet_cat em tons de roxo, laranja abóbora, preto e dourado. ' +
            'Para pedidos de pets / bichinhos / animais companheiros (gatinho, cachorro, coelho, raposa, coruja, ursinho, passarinho, peixinho, tartaruga, joaninha, abelha, dinossauro, unicórnio, panda), use category="acc" com o corte pet_* correspondente em cores harmoniosas de pelagem/escamas e accentColor para o laço/detalhe. ' +
            'Escolha combinações de cores ricas, contrastantes e fáceis de ler no palco (garanta darkColor mais escuro que baseColor). ' +
            'Use nomes curtos, encantadores e naturais em português do Brasil. ' +
            (isOutfit
              ? 'No modo LOOK COMPLETO, retorne exatamente 4 peças em "garments": uma "top", uma "bot", uma "shoe" e uma "acc", todas coordenadas entre si.'
              : 'Retorne exatamente 1 peça no array "garments" na categoria solicitada.'),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              stylistNote: {
                type: Type.STRING,
                description: 'Comentário curto e inspirador da estilista (1 frase em português) sobre a criação.',
              },
              garments: {
                type: Type.ARRAY,
                items: garmentSchema,
              },
            },
            required: ['stylistNote', 'garments'],
          },
        },
      });

      const rawText = (response.text || '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'A IA retornou uma resposta vazia. Tente novamente.' });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        stylistNote?: string;
        garments?: Record<string, unknown>[];
      };

      const rawGarments = Array.isArray(parsed.garments) ? parsed.garments : [];
      if (rawGarments.length === 0) {
        res.status(502).json({ error: 'Nenhuma peça foi gerada pela IA. Tente reformular sua ideia.' });
        return;
      }

      const targetCats = isOutfit ? ['top', 'bot', 'shoe', 'acc'] : [category];
      const garments = rawGarments.slice(0, isOutfit ? 4 : 1).map((item, idx) => {
        const fallbackCat = targetCats[idx] || 'top';
        const coerced = isOutfit ? item : { ...item, category };
        if (cut !== 'auto' && !isOutfit) coerced.cut = cut;
        if (texture !== 'auto' && !isOutfit) coerced.texture = texture;
        if (style !== 'auto') coerced.style = style;
        if (primaryColor && /^#[0-9a-fA-F]{6}$/.test(primaryColor)) {
          coerced.baseColor = primaryColor;
          coerced.darkColor = darkenHex(primaryColor, 0.76);
        }
        if (accentColor && /^#[0-9a-fA-F]{6}$/.test(accentColor)) {
          coerced.accentColor = accentColor;
        }
        if (trimColor && /^#[0-9a-fA-F]{6}$/.test(trimColor)) {
          coerced.trimColor = trimColor;
        }
        return sanitizeGarment(coerced, fallbackCat, idx);
      });

      res.json({
        stylistNote:
          typeof parsed.stylistNote === 'string' && parsed.stylistNote.trim()
            ? parsed.stylistNote.trim()
            : 'Peça desenhada sob medida no Ateliê IA!',
        garments,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido ao consultar Gemini API.';
      console.error('Gemini API error:', err);
      res.status(500).json({ error: `Falha ao gerar peça com IA: ${message}` });
    }
  });

  app.post('/api/ai/youtube-seo', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Chave Gemini API não configurada no servidor. Configure GEMINI_API_KEY em Settings > Secrets.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const topic = typeof body.topic === 'string' ? body.topic.trim().slice(0, 300) : '';
    const stageFormat = body.stageFormat === 'shorts_9_16' ? 'shorts_9_16' : 'youtube_16_9';
    const bgName = typeof body.bgName === 'string' ? body.bgName.trim().slice(0, 80) : 'Ateliê Paper Doll';
    const characters = Array.isArray(body.characters)
      ? body.characters.map((x: unknown) => String(x || '').trim()).filter(Boolean).slice(0, 5)
      : ['Luna', 'Mel', 'Yuki'];
    const outfitNames = Array.isArray(body.outfitNames)
      ? body.outfitNames.map((x: unknown) => String(x || '').trim()).filter(Boolean).slice(0, 18)
      : [];
    const chapters = Array.isArray(body.chapters)
      ? body.chapters.map((x: unknown) => String(x || '').trim()).filter(Boolean).slice(0, 10)
      : [];

    const formatDesc =
      stageFormat === 'youtube_16_9'
        ? 'Vídeo horizontal YouTube 1920x1080 (16:9) com 3 bonecas de papel na tela ao mesmo tempo recebendo 3 objetos sorteados aleatoriamente em cada rodada'
        : 'YouTube Shorts vertical 1080x1920 (9:16) vestindo a boneca de papel passo a passo';

    const userPrompt = [
      `Formato do vídeo: ${formatDesc}`,
      `Cenário(s): ${bgName}`,
      `Personagens no vídeo: ${characters.join(', ') || 'Luna, Mel e Yuki'}`,
      outfitNames.length > 0 ? `Peças e looks em destaque: ${outfitNames.join(', ')}` : '',
      chapters.length > 1 ? `Capítulos / Cenas do vídeo (use exatamente estes horários na descrição):\n${chapters.join('\n')}` : '',
      topic ? `Tema / foco extra do criador: ${topic}` : 'Foco: desafio divertido e satisfatório de paper doll dress up com sorteio aleatório de looks.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction:
            'Você é um especialista sênior em crescimento e SEO para canais infantis/criativos de Paper Dolls, Quiet Books e Moda DIY no YouTube (em Português do Brasil). ' +
            'Gere metadados altamente clicáveis, naturais, seguros para toda a família e otimizados para o algoritmo do YouTube (CTR + retenção + busca). ' +
            'Evite clickbait enganoso; destaque a dinâmica de 3 bonecas e 3 objetos sorteados aleatoriamente quando o formato for 16:9.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titles: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exatamente 3 opções de títulos virais e claros para YouTube (máx 75 caracteres cada, com 1-2 emojis chamativos).',
              },
              description: {
                type: Type.STRING,
                description: 'Descrição completa em português para YouTube com gancho inicial, explicação do desafio, capítulos com timestamps (00:00...) e chamada para comentar qual boneca venceu.',
              },
              tags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '14 a 18 palavras-chave / tags de busca para o campo Tags do YouTube Studio (em português e termos populares como paper doll).',
              },
              hashtags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '5 a 7 hashtags começando com #.',
              },
              pinnedComment: {
                type: Type.STRING,
                description: 'Pergunta divertida para fixar nos comentários e gerar engajamento.',
              },
              thumbHooks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 frases curtas de alto impacto em MAIÚSCULAS (2 a 5 palavras cada) para colocar na Thumbnail do YouTube.',
              },
            },
            required: ['titles', 'description', 'tags', 'hashtags', 'pinnedComment', 'thumbHooks'],
          },
        },
      });

      const rawText = (response.text || '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'A IA retornou uma resposta vazia. Tente novamente.' });
        return;
      }
      const parsed = JSON.parse(rawText) as {
        titles?: unknown[];
        description?: unknown;
        tags?: unknown[];
        hashtags?: unknown[];
        pinnedComment?: unknown;
        thumbHooks?: unknown[];
      };

      res.json({
        titles: Array.isArray(parsed.titles) ? parsed.titles.map(String).slice(0, 4) : [],
        description: typeof parsed.description === 'string' ? parsed.description : '',
        tags: Array.isArray(parsed.tags) ? parsed.tags.map(String).slice(0, 22) : [],
        hashtags: Array.isArray(parsed.hashtags)
          ? parsed.hashtags.map((h) => (String(h).startsWith('#') ? String(h) : `#${String(h)}`)).slice(0, 10)
          : [],
        pinnedComment: typeof parsed.pinnedComment === 'string' ? parsed.pinnedComment : '',
        thumbHooks: Array.isArray(parsed.thumbHooks) ? parsed.thumbHooks.map((x) => String(x).toUpperCase()).slice(0, 4) : [],
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido ao gerar SEO.';
      console.error('Gemini SEO error:', err);
      res.status(500).json({ error: `Falha ao gerar SEO com IA: ${message}` });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Paper Doll Atelier server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
