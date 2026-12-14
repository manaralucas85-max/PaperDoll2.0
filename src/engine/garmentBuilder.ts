import {
  bow,
  ds,
  ell,
  flake,
  fur,
  heart,
  laceTrim,
  paper,
  RAD,
  rng,
  rr,
  scallop,
  smooth,
  spr,
  star5,
  stitch,
  stitchRR,
  tab,
  TAU,
  type SpriteObj,
} from './canvasUtils';
import { applyTexture, denim, knit, rib, sprigs, type TexStyleOpts } from './textures';
import type { GarmentBlueprint } from '../types/paperDoll';

export interface TopSprite {
  id: string;
  name: string;
  torso: SpriteObj;
  sleeve: SpriteObj;
  fly: SpriteObj;
  isAi?: boolean;
  blueprint?: GarmentBlueprint;
}

export interface BotSprite {
  id: string;
  name: string;
  main: SpriteObj;
  straps: SpriteObj | null;
  legPart: SpriteObj | null;
  fly: SpriteObj;
  isAi?: boolean;
  blueprint?: GarmentBlueprint;
}

export interface ShoeSprite {
  id: string;
  name: string;
  boot: SpriteObj;
  fly: SpriteObj;
  isAi?: boolean;
  blueprint?: GarmentBlueprint;
}

export interface AccSprite {
  id: string;
  name: string;
  type: string;
  main: SpriteObj;
  anchor: [number, number];
  head: boolean;
  behind?: boolean;
  fly: SpriteObj;
  isAi?: boolean;
  blueprint?: GarmentBlueprint;
}

function texOptsFromBlueprint(bp: GarmentBlueprint): TexStyleOpts {
  return {
    base: bp.baseColor,
    dark: bp.darkColor,
    patternColor: bp.patternColor,
    accentColor: bp.accentColor,
    tk: bp.darkColor,
    seed: bp.seed,
    scale: bp.patternScale || 1,
  };
}

function torsoPath(a: number, b: number, h: number, flare = 0): Path2D {
  const p = new Path2D();
  p.moveTo(-a, -84);
  p.quadraticCurveTo(0, -104, a, -84);
  p.bezierCurveTo(b, -10, b + 4 + flare * 20, h * 0.5, a + 2 + flare * 32, h);
  p.quadraticCurveTo(0, h + 22, -(a + 2 + flare * 32), h);
  p.bezierCurveTo(-b - 4 - flare * 20, h * 0.5, -b, -10, -a, -84);
  p.closePath();
  return p;
}

function sleevePath(w: number, len: number, style: string): Path2D {
  const p = new Path2D();
  if (style === 'puffed') {
    p.moveTo(-14, -16);
    p.bezierCurveTo(-w - 28, 12, -w - 24, len * 0.48, -w + 4, len * 0.62);
    p.bezierCurveTo(-w - 4, len * 0.78, -w + 4, len * 0.92, -w + 6, len);
    p.quadraticCurveTo(-w / 2 + 8, len + 14, 6, len);
    p.bezierCurveTo(10, len * 0.6, 14, 60, 18, -10);
    p.quadraticCurveTo(2, -24, -14, -16);
    p.closePath();
    return p;
  }
  if (style === 'bell') {
    p.moveTo(-14, -16);
    p.bezierCurveTo(-w, 30, -w - 4, len * 0.58, -w - 22, len);
    p.quadraticCurveTo(-w / 2, len + 20, 12, len);
    p.bezierCurveTo(10, len * 0.6, 14, 60, 18, -10);
    p.quadraticCurveTo(2, -24, -14, -16);
    p.closePath();
    return p;
  }
  p.moveTo(-14, -16);
  p.bezierCurveTo(-w - 6, 30, -w - 10, len * 0.62, -w + 2, len);
  p.quadraticCurveTo(-w / 2 + 8, len + 14, 6, len);
  p.bezierCurveTo(10, len * 0.6, 14, 60, 18, -10);
  p.quadraticCurveTo(2, -24, -14, -16);
  p.closePath();
  return p;
}

export function buildTopFromBlueprint(bp: GarmentBlueprint): TopSprite {
  const texD = texOptsFromBlueprint(bp);
  const cut = bp.cut;
  const isDress =
    cut === 'dress_summer' ||
    cut === 'dress_party' ||
    cut === 'dress_gala' ||
    cut === 'witch_dress' ||
    cut === 'dress_ballerina' ||
    cut === 'dress_princess' ||
    cut === 'dress_mermaid' ||
    cut === 'dress_junina' ||
    cut === 'dress_space' ||
    cut === 'fairy_dress' ||
    cut === 'dress_bride' ||
    cut === 'dress_clown' ||
    cut === 'dress_violinist' ||
    cut === 'dress_guardian' ||
    cut === 'cupcake_dress' ||
    cut === 'christmas_dress' ||
    cut === 'caipira_dress' ||
    cut === 'ice_crystal_dress' ||
    cut === 'vampire_dress' ||
    cut === 'popstar_dress';
  const h =
    cut === 'cropped' || cut === 'tank_top' || cut === 'bee_top' || cut === 'butterfly_top'
      ? 136
      : cut === 'hero_suit'
        ? 188
        : cut === 'astronaut_suit'
          ? 202
          : cut === 'tunic' || cut === 'artist_smock'
            ? 232
            : cut === 'raincoat'
              ? 258
              : cut === 'dress_summer' || cut === 'dress_space'
                ? 344
                : cut === 'dress_ballerina' || cut === 'fairy_dress' || cut === 'dress_clown' || cut === 'cupcake_dress' || cut === 'popstar_dress'
                  ? 372
                  : cut === 'dress_party' || cut === 'dress_junina' || cut === 'christmas_dress' || cut === 'caipira_dress'
                    ? 388
                    : cut === 'witch_dress' || cut === 'dress_guardian' || cut === 'vampire_dress'
                      ? 396
                      : cut === 'dress_princess' || cut === 'dress_mermaid' || cut === 'dress_gala' || cut === 'dress_bride' || cut === 'dress_violinist' || cut === 'ice_crystal_dress'
                        ? 466
                        : cut === 'coat'
                          ? 204
                          : 192;
  const flare =
    (bp.hemCurve || 0) * 0.8 +
    (cut === 'tunic' || cut === 'artist_smock'
      ? 0.65
      : cut === 'raincoat'
        ? 0.85
        : cut === 'dress_summer' || cut === 'dress_space'
          ? 2.1
          : cut === 'dress_party' || cut === 'witch_dress' || cut === 'dress_ballerina' || cut === 'dress_junina' || cut === 'fairy_dress' || cut === 'dress_clown' || cut === 'dress_guardian' || cut === 'cupcake_dress' || cut === 'christmas_dress' || cut === 'caipira_dress' || cut === 'vampire_dress' || cut === 'popstar_dress'
            ? 2.95
            : cut === 'dress_gala' || cut === 'dress_princess' || cut === 'dress_bride' || cut === 'dress_violinist' || cut === 'ice_crystal_dress'
              ? 3.1
              : cut === 'dress_mermaid'
                ? 2.4
                : 0);

  const torsoH = isDress ? 780 : 580;
  const torso = spr(580, torsoH, 290, 215, (g) => {
    if (bp.collar === 'hood') {
      const hd = ell(0, -118, 128, 86);
      paper(g, hd, { fill: bp.darkColor });
      if (cut !== 'raincoat') {
        g.save();
        g.clip(hd);
        fur(g, -120, 120, -56, 22, bp.trimColor);
        g.restore();
      }
    }

    let p: Path2D;
    if (cut === 'poncho' || cut === 'cape') {
      const spread = cut === 'cape' ? 196 : 176;
      const capeH = cut === 'cape' ? 186 : 148;
      p = new Path2D();
      p.moveTo(-72, -96);
      p.quadraticCurveTo(0, -114, 72, -96);
      p.lineTo(spread, capeH);
      p.quadraticCurveTo(0, capeH + 46, -spread, capeH);
      p.closePath();
    } else if (cut === 'tank_top') {
      p = new Path2D();
      p.moveTo(-82, -88);
      p.lineTo(-52, -88);
      p.quadraticCurveTo(0, -48, 52, -88);
      p.lineTo(82, -88);
      p.bezierCurveTo(96, -16, 102, 54, 102 + flare * 20, h);
      p.quadraticCurveTo(0, h + 18, -(102 + flare * 20), h);
      p.bezierCurveTo(-102, 54, -96, -16, -82, -88);
      p.closePath();
    } else if (cut === 'dress_mermaid') {
      // Hourglass bodice tapering at knee then flaring into twin mermaid tail fins
      p = new Path2D();
      p.moveTo(-90, -78);
      p.quadraticCurveTo(-45, -52, 0, -68);
      p.quadraticCurveTo(45, -52, 90, -78);
      p.bezierCurveTo(100, -20, 82, 22, 82, 48);
      p.bezierCurveTo(106, 125, 114, 235, 84, 330);
      p.bezierCurveTo(132, 378, 198, 412, 212, h);
      p.quadraticCurveTo(108, h - 18, 0, h - 42);
      p.quadraticCurveTo(-108, h - 18, -212, h);
      p.bezierCurveTo(-198, 412, -132, 378, -84, 330);
      p.bezierCurveTo(-114, 235, -106, 125, -82, 48);
      p.bezierCurveTo(-82, 22, -100, -20, -90, -78);
      p.closePath();
    } else if (isDress) {
      const topW = 94;
      const waistY = 48;
      const waistW = 86;
      const hemW =
        cut === 'dress_princess' || cut === 'dress_bride' || cut === 'ice_crystal_dress'
          ? 232 + flare * 10
          : cut === 'dress_party' || cut === 'witch_dress' || cut === 'dress_ballerina' || cut === 'dress_junina' || cut === 'dress_clown' || cut === 'cupcake_dress' || cut === 'christmas_dress' || cut === 'caipira_dress' || cut === 'vampire_dress' || cut === 'popstar_dress'
            ? 208 + flare * 12
            : cut === 'dress_gala' || cut === 'dress_violinist' || cut === 'dress_guardian'
              ? 196 + flare * 12
              : 178 + flare * 12;
      p = new Path2D();
      p.moveTo(-topW, -84);
      if (cut === 'dress_summer' || cut === 'dress_party' || cut === 'dress_ballerina' || cut === 'dress_princess' || cut === 'dress_bride' || cut === 'dress_violinist' || cut === 'cupcake_dress' || cut === 'ice_crystal_dress' || cut === 'popstar_dress') {
        p.lineTo(-54, -84);
        p.quadraticCurveTo(0, -46, 54, -84);
        p.lineTo(topW, -84);
      } else {
        p.quadraticCurveTo(0, -40, topW, -84);
      }
      p.bezierCurveTo(106, -24, waistW + 6, 18, waistW, waistY);
      p.bezierCurveTo(waistW + 42, waistY + (h - waistY) * 0.32, hemW + 12, h * 0.78, hemW, h);
      if (cut === 'witch_dress' || cut === 'fairy_dress' || cut === 'dress_guardian' || cut === 'vampire_dress') {
        const pts = cut === 'fairy_dress' ? 8 : 7;
        for (let k = pts - 1; k >= 0; k--) {
          const xMid = -hemW + ((k + 0.5) / pts) * (hemW * 2);
          const xNext = -hemW + (k / pts) * (hemW * 2);
          p.lineTo(xMid, h - (cut === 'fairy_dress' ? 42 : 34));
          p.lineTo(xNext, h + (k % 2 === 0 ? 8 : -4));
        }
      } else if (bp.trim === 'scallop' || cut === 'dress_ballerina' || cut === 'dress_princess' || cut === 'dress_bride' || cut === 'dress_clown' || cut === 'cupcake_dress' || cut === 'caipira_dress' || cut === 'ice_crystal_dress') {
        scallop(p, hemW, -hemW, h, 24, true);
      } else {
        p.quadraticCurveTo(0, h + 32, -hemW, h);
      }
      p.bezierCurveTo(-(hemW + 12), h * 0.78, -(waistW + 42), waistY + (h - waistY) * 0.32, -waistW, waistY);
      p.bezierCurveTo(-(waistW + 6), 18, -106, -24, -topW, -84);
      p.closePath();
    } else if (bp.trim === 'scallop') {
      const q = new Path2D();
      q.moveTo(-100, -82);
      q.quadraticCurveTo(0, -102, 100, -82);
      q.bezierCurveTo(112, -10, 114 + flare * 20, h * 0.5, 102 + flare * 24, h - 6);
      scallop(q, 102 + flare * 24, -(102 + flare * 24), h - 6, 17, true);
      q.bezierCurveTo(-(114 + flare * 20), h * 0.5, -112, -10, -100, -82);
      q.closePath();
      p = q;
    } else {
      const topW = cut === 'coat' || cut === 'cardigan' || cut === 'raincoat' ? 110 : 104;
      const midW = cut === 'coat' || cut === 'raincoat' ? 132 : 120;
      p = torsoPath(topW, midW, h, flare);
    }

    paper(g, p, {
      fill: bp.baseColor,
      tex: (gg) => applyTexture(gg, bp.texture, -230, -120, 460, h + 160, texD),
    });

    if (bp.gloss || cut === 'raincoat') {
      g.save();
      g.clip(p);
      const gl = g.createLinearGradient(-130, -100, 130, h);
      gl.addColorStop(0, 'rgba(255,255,255,0)');
      gl.addColorStop(0.42, cut === 'raincoat' ? 'rgba(255,255,255,0.32)' : 'rgba(255,255,255,0.22)');
      gl.addColorStop(0.55, 'rgba(255,255,255,0)');
      g.fillStyle = gl;
      g.fillRect(-240, -120, 480, h + 170);
      g.restore();
    }

    if (cut === 'raincoat') {
      const flap = new Path2D();
      flap.moveTo(-106, -64);
      flap.quadraticCurveTo(-48, -14, -8, -18);
      flap.quadraticCurveTo(0, -10, 8, -18);
      flap.quadraticCurveTo(48, -14, 106, -64);
      flap.lineTo(106, -82);
      flap.quadraticCurveTo(0, -102, -106, -82);
      flap.closePath();
      paper(g, flap, { fill: bp.darkColor, border: 0, shadow: false, lw: 3 });
      stitchRR(g, -20, -68, 40, h + 56, 8, 'rgba(255,255,255,.55)');
    }

    if (cut === 'artist_smock') {
      // Painter's apron bib + brushes tucked in central front pocket
      const ap = new Path2D();
      rr(ap, -58, 22, 116, 86, 14);
      paper(g, ap, { fill: bp.trimColor, border: 6, shadow: false, lw: 2.8 });
      stitchRR(g, -50, 30, 100, 70, 10, 'rgba(138,95,60,.45)');
      // Colorful oil paint dabs on the smock pocket & apron hem
      const dabs: [number, number, number, number, string][] = [
        [-32, 62, 14, 7, '#d9484f'],
        [24, 78, 16, 8, '#3867b4'],
        [-6, 92, 13, 6, '#eda73f'],
        [-84, h - 42, 17, 8, '#3867b4'],
        [76, h - 32, 18, 8, '#d9484f'],
        [34, h - 56, 14, 7, '#3e7d5a'],
      ];
      dabs.forEach(([dx, dy, rx, ry, col], k) => {
        g.save();
        g.translate(dx, dy);
        g.rotate((k % 2 === 0 ? -1 : 1) * 0.35);
        g.fillStyle = col;
        g.beginPath();
        g.ellipse(0, 0, rx, ry, 0, 0, TAU);
        g.fill();
        g.restore();
      });
      // Two miniature brushes peeking out of pocket
      [
        { x: -24, rot: -16, tip: '#d9484f' },
        { x: 18, rot: 14, tip: '#3867b4' },
      ].forEach((br) => {
        g.save();
        g.translate(br.x, 22);
        g.rotate(br.rot * RAD);
        const hnd = new Path2D();
        rr(hnd, -5, -42, 10, 48, 4);
        paper(g, hnd, { fill: '#b97e48', border: 4, shadow: false, lw: 2 });
        const fer = new Path2D();
        rr(fer, -5.5, -52, 11, 12, 2);
        paper(g, fer, { fill: '#dfe6ed', border: 3, shadow: false, lw: 1.8 });
        const hairs = new Path2D();
        hairs.moveTo(-6, -52);
        hairs.quadraticCurveTo(0, -70, 6, -52);
        hairs.closePath();
        paper(g, hairs, { fill: br.tip, border: 3, shadow: false, lw: 1.8 });
        g.restore();
      });
    }

    if (isDress) {
      g.save();
      g.clip(p);
      g.strokeStyle = 'rgba(40,30,30,.16)';
      g.lineWidth = 4;
      const pleats = cut === 'dress_party' || cut === 'dress_ballerina' || cut === 'dress_princess' ? 5 : 3;
      for (let k = -pleats; k <= pleats; k++) {
        g.beginPath();
        g.moveTo(k * 16, 56);
        g.lineTo(k * (cut === 'dress_party' || cut === 'dress_princess' ? 38 : 30), h + 16);
        g.stroke();
      }
      if (cut === 'dress_party' || cut === 'dress_junina') {
        const tierLine = new Path2D();
        tierLine.moveTo(-210, h * 0.64);
        scallop(tierLine, -210, 210, h * 0.64, 22, false);
        tierLine.lineTo(220, h + 10);
        tierLine.lineTo(-220, h + 10);
        tierLine.closePath();
        g.fillStyle = bp.trimColor;
        g.globalAlpha = cut === 'dress_junina' ? 0.38 : 0.25;
        g.fill(tierLine);
      }
      if (cut === 'dress_princess') {
        // Twin royal pannier overskirt arches
        const pan = new Path2D();
        pan.moveTo(-88, 48);
        pan.quadraticCurveTo(-185, 195, -80, 240);
        pan.quadraticCurveTo(-24, 215, 0, 145);
        pan.quadraticCurveTo(24, 215, 80, 240);
        pan.quadraticCurveTo(185, 195, 88, 48);
        pan.closePath();
        g.fillStyle = bp.trimColor;
        g.globalAlpha = 0.34;
        g.fill(pan);
        g.strokeStyle = bp.accentColor;
        g.globalAlpha = 0.85;
        g.lineWidth = 5;
        g.stroke(pan);
      }
      if (cut === 'dress_ballerina') {
        const tutuTop = new Path2D();
        tutuTop.moveTo(-90, 52);
        tutuTop.bezierCurveTo(-190, 140, -210, 210, -196, 245);
        scallop(tutuTop, -196, 196, 245, 22, false);
        tutuTop.bezierCurveTo(210, 210, 190, 140, 90, 52);
        tutuTop.closePath();
        g.fillStyle = bp.trimColor;
        g.globalAlpha = 0.55;
        g.fill(tutuTop);
      }
      if (cut === 'dress_mermaid') {
        // Seashell cups at bust & sparkling fin ridges at bottom
        [-34, 34].forEach((sx) => {
          const shell = ell(sx, -34, 34, 28);
          g.fillStyle = bp.trimColor;
          g.globalAlpha = 0.45;
          g.fill(shell);
          g.strokeStyle = bp.accentColor;
          g.globalAlpha = 0.8;
          g.lineWidth = 3;
          g.stroke(shell);
        });
        g.strokeStyle = bp.trimColor;
        g.globalAlpha = 0.65;
        g.lineWidth = 4;
        for (let fk = -4; fk <= 4; fk++) {
          g.beginPath();
          g.moveTo(fk * 12, 336);
          g.quadraticCurveTo(fk * 28, h - 42, fk * 44, h + 10);
          g.stroke();
        }
      }
      if (cut === 'dress_space') {
        // Futuristic chest badge & vertical panel seams
        g.strokeStyle = bp.accentColor;
        g.globalAlpha = 0.85;
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(-64, -76);
        g.lineTo(-42, 48);
        g.moveTo(64, -76);
        g.lineTo(42, 48);
        g.stroke();
        g.fillStyle = bp.trimColor;
        g.fill(ell(0, -14, 24, 24));
        g.fillStyle = bp.accentColor;
        g.fill(star5(0, -14, 15, 0));
      }
      if (cut === 'dress_bride') {
        const veilOverlay = new Path2D();
        veilOverlay.moveTo(-90, 52);
        veilOverlay.bezierCurveTo(-210, 175, -225, 365, -206, h - 18);
        scallop(veilOverlay, -206, 206, h - 18, 26, false);
        veilOverlay.bezierCurveTo(225, 365, 210, 175, 90, 52);
        veilOverlay.closePath();
        g.fillStyle = 'rgba(255,255,255,0.42)';
        g.fill(veilOverlay);
        [-40, 0, 40].forEach((px) => {
          paper(g, ell(px, 46, 9, 9), { fill: '#fffdf6', border: 3, shadow: false, lw: 1.5 });
        });
      }
      if (cut === 'dress_clown') {
        // Ruffled circus collar + colorful pompoms
        for (let c = -66; c <= 66; c += 22) {
          paper(g, ell(c, -68, 17, 13), { fill: c % 44 === 0 ? bp.accentColor : bp.trimColor, border: 4, shadow: false, lw: 2 });
        }
        [[-22, '#ff5277'], [4, '#ffe066'], [30, '#4ecdc4']].forEach(([py, pcol]) => {
          paper(g, ell(0, Number(py), 12, 12), { fill: String(pcol), border: 4, shadow: false, lw: 2 });
        });
      }
      if (cut === 'dress_violinist') {
        // Gold corset V-embroidery on concert bodice
        g.strokeStyle = bp.accentColor;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(-48, -58);
        g.lineTo(0, 34);
        g.lineTo(48, -58);
        g.stroke();
      }
      if (cut === 'dress_guardian') {
        g.fillStyle = bp.accentColor;
        g.fill(star5(0, -14, 22, 0));
        g.fillStyle = bp.trimColor;
        g.fill(ell(5, -14, 14, 14));
      }
      if (cut === 'cupcake_dress') {
        // Creamy frosting drips across top skirt + colorful confetti sprinkles
        const frosting = new Path2D();
        frosting.moveTo(-100, 50);
        frosting.lineTo(-175, 165);
        scallop(frosting, -175, 175, 165, 24, false);
        frosting.lineTo(100, 50);
        frosting.closePath();
        g.fillStyle = bp.trimColor;
        g.globalAlpha = 0.85;
        g.fill(frosting);
        const sprinkles = ['#ff5277', '#ffd43b', '#4ecdc4', '#a78bfa'];
        for (let sp = -6; sp <= 6; sp++) {
          g.save();
          g.translate(sp * 22, 108 + (Math.abs(sp) % 3) * 18);
          g.rotate(sp * 0.4);
          g.fillStyle = sprinkles[Math.abs(sp) % sprinkles.length];
          g.fillRect(-7, -3, 14, 6);
          g.restore();
        }
      }
      if (cut === 'christmas_dress') {
        // Festive white fur hem & chest band + golden star ornament
        const cBand = new Path2D();
        rr(cBand, -18, -68, 36, 110, 12);
        g.fillStyle = '#fffdf8';
        g.globalAlpha = 0.85;
        g.fill(cBand);
        g.fillStyle = '#f7c948';
        g.fill(star5(0, -16, 17, 0));
      }
      if (cut === 'caipira_dress') {
        // Patchwork square apron + colorful festa junina patches
        const apron = new Path2D();
        rr(apron, -64, 58, 128, 132, 14);
        g.fillStyle = '#fff9f0';
        g.globalAlpha = 0.82;
        g.fill(apron);
        [[-36, 95, '#ff5277'], [22, 128, '#3b82f6'], [-20, 154, '#ffd43b']].forEach(([px, py, pc]) => {
          g.fillStyle = String(pc);
          g.fillRect(Number(px), Number(py), 26, 22);
        });
      }
      if (cut === 'ice_crystal_dress') {
        // Translucent icy overskirt facets + snowflake crystal
        const ice = new Path2D();
        ice.moveTo(-88, 52);
        ice.lineTo(-190, 265);
        ice.lineTo(-80, 220);
        ice.lineTo(0, 315);
        ice.lineTo(80, 220);
        ice.lineTo(190, 265);
        ice.lineTo(88, 52);
        ice.closePath();
        g.fillStyle = 'rgba(224,247,255,0.52)';
        g.fill(ice);
        flake(g, 0, -12, 20, '#ffffff', 0);
        flake(g, -68, 175, 16, '#ffffff', 0.3);
        flake(g, 68, 175, 16, '#ffffff', 0.6);
      }
      if (cut === 'vampire_dress') {
        // Gothic cute lace-up bodice + crimson bat emblem
        g.strokeStyle = bp.accentColor;
        g.lineWidth = 3.5;
        for (let v = -2; v <= 1; v++) {
          const yy = -38 + v * 20;
          g.beginPath();
          g.moveTo(-16, yy);
          g.lineTo(16, yy + 14);
          g.moveTo(16, yy);
          g.lineTo(-16, yy + 14);
          g.stroke();
        }
        g.fillStyle = '#25172e';
        g.fill(ell(0, 145, 22, 12));
      }
      if (cut === 'popstar_dress') {
        // Lightning & star shimmer overlay on popstar dress
        g.fillStyle = bp.accentColor;
        g.fill(star5(0, -14, 22, 0.2));
        g.fill(star5(-68, 152, 16, 0.1));
        g.fill(star5(72, 198, 18, 0.5));
      }
      g.restore();

      const sash = new Path2D();
      rr(sash, -88, 36, 176, 22, 10);
      paper(g, sash, { fill: bp.accentColor, border: 6, shadow: false, lw: 2.6 });
      bow(g, 0, 48, 17, bp.trimColor, 0);
    }

    if (cut === 'astronaut_suit') {
      // Cosmic chest control panel + neon shoulder stripes
      const panel = new Path2D();
      rr(panel, -34, -36, 68, 48, 10);
      paper(g, panel, { fill: '#1e2c52', border: 5, shadow: false, lw: 2.2 });
      [[-18, -18, '#5be3f5'], [0, -18, '#ffd43b'], [18, -18, '#ff5277']].forEach(([bx, by, bc]) => {
        g.fillStyle = String(bc);
        g.beginPath();
        g.arc(Number(bx), Number(by), 6, 0, TAU);
        g.fill();
      });
      g.fillStyle = bp.accentColor;
      g.fillRect(-20, -2, 40, 6);
      [-1, 1].forEach((s) => {
        g.strokeStyle = bp.accentColor;
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(s * 76, -84);
        g.lineTo(s * 96, 8);
        g.stroke();
      });
    }

    if (cut === 'lace_blouse') {
      const yoke = new Path2D();
      yoke.moveTo(-90, -82);
      yoke.quadraticCurveTo(0, -24, 90, -82);
      yoke.lineTo(90, -34);
      scallop(yoke, 90, -90, -34, 18, true);
      yoke.closePath();
      paper(g, yoke, { fill: bp.trimColor, border: 5, shadow: false, lw: 2 });
      bow(g, 0, -48, 16, bp.accentColor, 0);
    }

    if (cut === 'bee_top') {
      // Cute golden bee badge on chest
      paper(g, ell(0, -10, 22, 16), { fill: '#ffd43b', border: 5, shadow: false, lw: 2.2 });
      g.fillStyle = '#3b2618';
      g.fillRect(-6, -24, 5, 28);
      g.fillRect(4, -24, 5, 28);
      paper(g, ell(-12, -28, 10, 7), { fill: '#e6f7ff', border: 3, shadow: false, lw: 1.5 });
      paper(g, ell(12, -28, 10, 7), { fill: '#e6f7ff', border: 3, shadow: false, lw: 1.5 });
    }

    if (cut === 'butterfly_top') {
      // Butterfly wing emblem on chest
      [-1, 1].forEach((s) => {
        paper(g, ell(s * 18, -14, 18, 14), { fill: bp.accentColor, border: 4, shadow: false, lw: 2 });
        paper(g, ell(s * 14, 6, 14, 11), { fill: bp.trimColor, border: 4, shadow: false, lw: 2 });
      });
      paper(g, ell(0, -4, 5, 20), { fill: bp.darkColor, border: 3, shadow: false, lw: 1.5 });
    }

    if (cut === 'hero_suit') {
      // Superhero gold emblem badge on chest & dynamic V-stripes
      g.fillStyle = bp.accentColor;
      const shield = new Path2D();
      shield.moveTo(0, -48);
      shield.lineTo(38, -28);
      shield.lineTo(28, 18);
      shield.lineTo(0, 38);
      shield.lineTo(-28, 18);
      shield.lineTo(-38, -28);
      shield.closePath();
      paper(g, shield, { fill: bp.accentColor, border: 5, shadow: false, lw: 2.5 });
      g.fillStyle = bp.trimColor;
      g.fill(star5(0, -6, 18, 0));
    }

    if (cut === 'vest') {
      [-1, 1].forEach((s) => {
        const v = new Path2D();
        v.moveTo(s * 98, -66);
        v.bezierCurveTo(s * 106, 10, s * 104, 100, s * 96, h - 20);
        v.quadraticCurveTo(s * 60, h - 6, s * 30, h - 14);
        v.lineTo(s * 26, -34);
        v.quadraticCurveTo(s * 60, -64, s * 98, -66);
        v.closePath();
        paper(g, v, {
          fill: bp.accentColor,
          tex: (gg) => applyTexture(gg, bp.texture === 'dots' ? 'plain' : bp.texture, -120, -80, 240, 280, {
            ...texD,
            base: bp.accentColor,
            dark: bp.darkColor,
          }),
        });
        stitch(g, [[s * 92, -56], [s * 98, 90], [s * 90, h - 24]], 'rgba(255,245,230,.55)');
      });
    }

    if (cut === 'cardigan') {
      const center = new Path2D();
      center.moveTo(-26, -94);
      center.lineTo(26, -94);
      center.lineTo(22, h + 6);
      center.lineTo(-22, h + 6);
      center.closePath();
      paper(g, center, { fill: bp.trimColor, border: 0, shadow: false, lw: 3 });
      const placket = new Path2D();
      rr(placket, -10, -90, 20, h + 88, 8);
      paper(g, placket, { fill: bp.accentColor, border: 0, shadow: false, lw: 2.4 });
    }

    // Motifs
    if (bp.motif === 'flake') {
      flake(g, -54, 16, 22, bp.patternColor, 0.2);
      flake(g, 54, 16, 22, bp.patternColor, 0.7);
      flake(g, 0, Math.min(108, h - 42), 25, bp.patternColor, 0.4);
    } else if (bp.motif === 'stars') {
      g.fillStyle = bp.accentColor;
      g.fill(star5(-52, 16, 18, 0.2));
      g.fill(star5(52, 16, 18, 0.7));
      g.fill(star5(0, Math.min(102, h - 44), 22, 0.1));
    } else if (bp.motif === 'hearts') {
      g.fillStyle = bp.accentColor;
      g.fill(heart(-50, 24, 16));
      g.fill(heart(50, 24, 16));
      g.fill(heart(0, Math.min(102, h - 40), 20));
    } else if (bp.motif === 'embroidery') {
      sprigs(g, -85, -35, 170, h - 10, bp.seed || 14, 6, bp.trimColor, bp.accentColor, 1.05);
    } else if (bp.motif === 'toggles') {
      const pl = new Path2D();
      rr(pl, -15, -92, 30, h + 92, 14);
      paper(g, pl, { fill: bp.trimColor, border: 0, shadow: false, lw: 0 });
      g.save();
      g.clip(pl);
      [-70, -16, 38, 92, 146].filter((y) => y < h - 24).forEach((y) => fur(g, -14, 14, y, 15, bp.trimColor));
      g.restore();
      [-6, 64, 134].filter((y) => y < h - 30).forEach((y) => {
        g.strokeStyle = bp.darkColor;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(-34, y);
        g.quadraticCurveTo(-46, y + 8, -34, y + 16);
        g.stroke();
        const tg = ell(-22, y + 8, 13, 8);
        g.fillStyle = bp.accentColor;
        g.fill(tg);
        g.strokeStyle = 'rgba(120,80,30,.6)';
        g.lineWidth = 2.4;
        g.stroke(tg);
      });
    } else if (bp.motif === 'zip') {
      const z = new Path2D();
      rr(z, -6, -88, 12, h + 92, 6);
      paper(g, z, { fill: bp.trimColor, border: 0, shadow: false, lw: 2.6, line: 'rgba(150,120,110,.5)' });
      g.save();
      g.setLineDash([5, 5]);
      g.strokeStyle = 'rgba(90,80,80,.55)';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(0, -84);
      g.lineTo(0, h);
      g.stroke();
      g.restore();
      const pu = ell(0, 26, 9, 13);
      g.fillStyle = bp.accentColor;
      g.fill(pu);
      g.strokeStyle = 'rgba(120,80,30,.6)';
      g.lineWidth = 2.2;
      g.stroke(pu);
    } else if (bp.motif === 'buttons') {
      if (cut !== 'cardigan') {
        const sh = new Path2D();
        sh.moveTo(-26, -96);
        sh.lineTo(26, -96);
        sh.lineTo(22, h + 6);
        sh.lineTo(-22, h + 6);
        sh.closePath();
        paper(g, sh, { fill: bp.trimColor, border: 0, shadow: false, lw: 3 });
      }
      [0, 50, 100, 150].filter((y) => y < h - 20).forEach((y) => {
        g.fillStyle = bp.accentColor;
        g.beginPath();
        g.arc(0, y, 8.5, 0, TAU);
        g.fill();
        g.strokeStyle = 'rgba(90,60,30,.55)';
        g.lineWidth = 2.4;
        g.stroke();
      });
    } else if (bp.motif === 'laces') {
      g.strokeStyle = bp.trimColor;
      g.lineWidth = 5;
      g.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const y = -6 + i * 38;
        if (y + 30 < h) {
          g.beginPath();
          g.moveTo(-26, y);
          g.lineTo(26, y + 30);
          g.moveTo(26, y);
          g.lineTo(-26, y + 30);
          g.stroke();
        }
      }
    } else if (bp.motif === 'bands') {
      g.save();
      g.clip(p);
      [
        [bp.accentColor, -70, 28],
        [bp.trimColor, -34, 12],
        [bp.darkColor, 20, 24],
        [bp.trimColor, 62, 12],
      ].forEach((b) => {
        g.fillStyle = String(b[0]);
        g.fillRect(-210, Number(b[1]), 420, Number(b[2]));
      });
      g.restore();
    } else if (bp.motif === 'bow') {
      bow(g, 0, -48, 22, bp.accentColor, 0);
    }

    if (bp.pockets && cut !== 'poncho' && cut !== 'cape') {
      const py = Math.min(112, h - 62);
      [-1, 1].forEach((s) => {
        const pk = new Path2D();
        rr(pk, s * 66 - 24, py, 48, 40, 10);
        paper(g, pk, { fill: bp.darkColor, border: 0, shadow: false, lw: 3 });
        stitchRR(g, s * 66 - 19, py + 5, 38, 30, 8, 'rgba(255,245,235,.65)');
      });
    }

    if (bp.belt && cut !== 'poncho' && cut !== 'cape') {
      const by = Math.min(82, h - 48);
      const bPath = new Path2D();
      rr(bPath, -112, by, 224, 24, 9);
      paper(g, bPath, { fill: bp.accentColor, border: 6, shadow: false, lw: 2.6 });
      const buckle = new Path2D();
      rr(buckle, -20, by - 4, 40, 32, 8);
      paper(g, buckle, { fill: bp.trimColor, border: 5, shadow: false, lw: 2.4 });
      g.fillStyle = bp.accentColor;
      g.fillRect(-9, by + 4, 18, 16);
    }

    // Bottom trim
    const hemW = isDress
      ? cut === 'dress_party' || cut === 'cupcake_dress' || cut === 'christmas_dress' || cut === 'caipira_dress' || cut === 'vampire_dress' || cut === 'popstar_dress'
        ? 202 + flare * 12
        : cut === 'dress_gala' || cut === 'ice_crystal_dress'
          ? 192 + flare * 12
          : 176 + flare * 12
      : 104 + flare * 30;
    if (bp.trim === 'rib' && cut !== 'poncho' && cut !== 'cape' && !isDress) {
      const hem = new Path2D();
      rr(hem, -hemW, h - 10, hemW * 2, 34, 14);
      paper(g, hem, { fill: bp.accentColor, border: 8, shadow: false, lw: 3 });
      rib(g, -hemW + 4, h - 6, hemW * 2 - 8, 26, 'rgba(255,255,255,.35)');
    } else if (bp.trim === 'fur') {
      const fw = cut === 'poncho' || cut === 'cape' ? 168 : hemW + 12;
      fur(g, -fw, fw, h + 2, 22, bp.trimColor);
    } else if (bp.trim === 'fringe') {
      const fw = cut === 'poncho' || cut === 'cape' ? 164 : hemW;
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 6;
      g.lineCap = 'round';
      for (let i = -9; i <= 9; i++) {
        const x = (i / 9) * fw;
        const y = h - 4 + Math.cos(i * 0.34) * 8;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.sin(i) * 4, y + 28);
        g.stroke();
      }
    } else if (bp.trim === 'lace') {
      const fw = cut === 'poncho' || cut === 'cape' ? 162 : hemW;
      laceTrim(g, -fw, fw, h + 4, 13, bp.trimColor);
    } else if (bp.trim === 'ruffle') {
      const fw = cut === 'poncho' || cut === 'cape' ? 162 : hemW;
      const rf = new Path2D();
      rf.moveTo(-fw, h - 8);
      scallop(rf, -fw, fw, h + 14, 18, false);
      rf.lineTo(fw, h - 8);
      rf.closePath();
      paper(g, rf, { fill: bp.trimColor, border: 7, shadow: false, lw: 2.6 });
    }

    // Collar
    if (bp.collar === 'rib') {
      const c = new Path2D();
      rr(c, -54, -108, 108, 32, 14);
      paper(g, c, { fill: bp.accentColor, border: 8, shadow: false, lw: 3 });
      rib(g, -50, -104, 100, 24, 'rgba(255,255,255,.35)');
    } else if (bp.collar === 'turtleneck') {
      const c = new Path2D();
      rr(c, -52, -132, 104, 54, 18);
      paper(g, c, { fill: bp.accentColor, border: 9, shadow: false, lw: 3 });
      rib(g, -46, -126, 92, 42, 'rgba(255,255,255,.32)');
    } else if (bp.collar === 'fur') {
      const c = new Path2D();
      c.moveTo(-74, -96);
      c.quadraticCurveTo(0, -128, 74, -96);
      c.quadraticCurveTo(80, -64, 58, -56);
      c.quadraticCurveTo(0, -80, -58, -56);
      c.quadraticCurveTo(-80, -64, -74, -96);
      c.closePath();
      paper(g, c, { fill: bp.trimColor, border: 9, shadow: false, lw: 3, line: 'rgba(150,120,90,.4)' });
      fur(g, -64, 64, -78, 17, bp.trimColor);
    } else if (bp.collar === 'petal' || bp.collar === 'peter_pan') {
      [-1, 1].forEach((s) =>
        paper(g, ell(s * 30, -84, 34, 21), { fill: bp.trimColor, border: 7, shadow: false, lw: 3 })
      );
      if (bp.collar === 'peter_pan') {
        bow(g, 0, -70, 14, bp.accentColor, 0);
      }
    } else if (bp.collar === 'shirt') {
      const c = new Path2D();
      c.moveTo(-58, -104);
      c.quadraticCurveTo(0, -84, 58, -104);
      c.quadraticCurveTo(60, -74, 40, -64);
      c.quadraticCurveTo(0, -52, -40, -64);
      c.quadraticCurveTo(-60, -74, -58, -104);
      c.closePath();
      paper(g, c, { fill: bp.accentColor, border: 8, shadow: false, lw: 3 });
    } else if (bp.collar === 'hood' && cut !== 'raincoat') {
      fur(g, -62, 62, -84, 18, bp.trimColor);
    } else if (bp.collar === 'scarf') {
      const s1 = new Path2D();
      rr(s1, -80, -98, 160, 46, 22);
      paper(g, s1, { fill: bp.accentColor, border: 9, shadow: false, lw: 3, line: 'rgba(160,105,30,.55)' });
      g.save();
      g.clip(s1);
      knit(g, -84, -100, 168, 50, 'rgba(160,105,30,.55)');
      g.restore();
      const t1 = new Path2D();
      rr(t1, -64, -56, 44, 142, 15);
      paper(g, t1, { fill: bp.accentColor, border: 9, shadow: false, lw: 3, line: 'rgba(160,105,30,.55)' });
      g.save();
      g.clip(t1);
      knit(g, -66, -58, 48, 146, 'rgba(160,105,30,.55)');
      g.restore();
    }
  });

  const sleeve = spr(220, 340, 110, 58, (g) => {
    if (bp.sleeveStyle === 'sleeveless' || cut === 'poncho' || cut === 'cape' || cut === 'tank_top') {
      if (cut === 'vest') {
        const p = ell(-22, 58, 57, 64);
        paper(g, p, { fill: bp.baseColor, tex: (gg) => applyTexture(gg, bp.texture, -80, -10, 120, 140, texD) });
        const b = new Path2D();
        rr(b, -50, 110, 58, 24, 11);
        paper(g, b, { fill: bp.trimColor, border: 7, shadow: false, lw: 3 });
      } else if (cut === 'dress_summer' || cut === 'dress_party') {
        const cap = ell(-18, 16, 36, 30);
        paper(g, cap, { fill: bp.trimColor, border: 6, shadow: false, lw: 2.5 });
      }
      return;
    }
    const slW = cut === 'coat' || cut === 'raincoat' ? 52 : 46;
    const p = sleevePath(slW, isDress && bp.sleeveStyle === 'puffed' ? 112 : 194, bp.sleeveStyle);
    paper(g, p, {
      fill: bp.baseColor,
      tex: (gg) => applyTexture(gg, bp.texture === 'fair' ? 'knit' : bp.texture, -95, -25, 160, 260, texD),
    });
    if (bp.trim === 'fur') {
      g.save();
      g.translate(-24, 196);
      fur(g, -30, 30, 0, 16, bp.trimColor);
      g.restore();
    } else if (bp.trim === 'lace') {
      laceTrim(g, -54, 4, 196, 10, bp.trimColor);
    } else if (!(isDress && bp.sleeveStyle === 'puffed')) {
      const c = new Path2D();
      rr(c, -50, 182, 62, 28, 12);
      paper(g, c, { fill: bp.accentColor, border: 7, shadow: false, lw: 3 });
    }
  });

  const flyH = isDress ? 780 : 580;
  const fly = spr(640, flyH, 320, 235, (g) => {
    ds(g, sleeve, -78, -67, { rot: 7 });
    ds(g, sleeve, 78, -67, { rot: 7, mirror: true });
    ds(g, torso, 0, 0);
    tab(g, -165, 52, 180);
    tab(g, 165, 52, 0);
  });

  return {
    id: bp.id,
    name: bp.name,
    torso,
    sleeve,
    fly,
    isAi: bp.isAi,
    blueprint: bp,
  };
}

function hipPath(): Path2D {
  const p = new Path2D();
  p.moveTo(-84, -14);
  p.bezierCurveTo(-92, 20, -92, 66, -84, 100);
  p.quadraticCurveTo(-46, 112, -12, 106);
  p.quadraticCurveTo(0, 84, 12, 106);
  p.quadraticCurveTo(46, 112, 84, 100);
  p.bezierCurveTo(92, 66, 92, 20, 84, -14);
  p.quadraticCurveTo(0, 4, -84, -14);
  p.closePath();
  return p;
}

function pantLeg(wide = false): Path2D {
  const p = new Path2D();
  const wL = wide ? -46 : -32;
  const wR = wide ? 36 : 24;
  p.moveTo(-32, 30);
  p.bezierCurveTo(wL - 4, 150, wL - 2, 250, wL, 308);
  p.lineTo(wL, 322);
  p.quadraticCurveTo(-2, 338, wR, 322);
  p.lineTo(wR, 308);
  p.bezierCurveTo(wR + 4, 250, 28, 150, 26, 30);
  p.quadraticCurveTo(-2, 18, -32, 30);
  p.closePath();
  return p;
}

export function buildBotFromBlueprint(bp: GarmentBlueprint): BotSprite {
  const texD = texOptsFromBlueprint(bp);
  const cut = bp.cut;
  const isPants = cut === 'pants' || cut === 'wide_pants' || cut === 'overall';
  const isSkirt = cut === 'skirt' || cut === 'pleated' || cut === 'long';
  const flare = (bp.hemCurve || 0) * 30;

  const main = spr(540, 560, 270, 75, (g) => {
    if (isSkirt) {
      const w = (cut === 'long' ? 162 : cut === 'pleated' ? 176 : 164) + flare;
      const h = cut === 'long' ? 280 : 186;
      const p = new Path2D();
      p.moveTo(-82, 4);
      p.lineTo(-w, h);
      if (bp.trim === 'scallop') scallop(p, -w, w, h, Math.max(18, w / 5), false);
      else p.quadraticCurveTo(0, h + 22, w, h);
      p.lineTo(82, 4);
      p.quadraticCurveTo(0, 18, -82, 4);
      p.closePath();

      paper(g, p, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -220, -10, 440, h + 50, texD),
      });

      g.save();
      g.clip(p);
      const pleatCount = cut === 'pleated' ? 5 : 2;
      g.strokeStyle = 'rgba(40,30,26,.22)';
      g.lineWidth = cut === 'pleated' ? 4 : 5;
      for (let k = -pleatCount; k <= pleatCount; k++) {
        g.beginPath();
        g.moveTo((k * 76) / pleatCount, 10);
        g.lineTo((k * (w * 0.9)) / pleatCount, h + 10);
        g.stroke();
      }
      g.restore();

      if (bp.trim === 'fur') fur(g, -w + 4, w - 4, h + 4, 20, bp.trimColor);
      else if (bp.trim === 'lace') laceTrim(g, -w + 8, w - 8, h + 6, 13, bp.trimColor);
      else if (bp.trim === 'ruffle') {
        const rf = new Path2D();
        rf.moveTo(-w + 4, h - 6);
        scallop(rf, -w + 4, w - 4, h + 14, 18, false);
        rf.lineTo(w - 4, h - 6);
        rf.closePath();
        paper(g, rf, { fill: bp.trimColor, border: 7, shadow: false, lw: 2.5 });
      }

      if (bp.motif === 'buttons') {
        [26, 68, 110].forEach((y) => {
          g.fillStyle = bp.accentColor;
          g.beginPath();
          g.arc(0, y, 8, 0, TAU);
          g.fill();
          g.strokeStyle = 'rgba(150,100,30,.6)';
          g.lineWidth = 2.2;
          g.stroke();
        });
      }
      if (bp.pockets) {
        [-1, 1].forEach((s) => {
          const pk = new Path2D();
          rr(pk, s * 62 - 24, 58, 48, 42, 10);
          paper(g, pk, { fill: bp.darkColor, border: 0, shadow: false, lw: 3 });
          stitchRR(g, s * 62 - 19, 63, 38, 32, 8, 'rgba(240,246,255,.7)');
        });
      }
      if (bp.motif === 'hearts') {
        g.fillStyle = bp.accentColor;
        g.fill(heart(-72, 128, 12));
        g.fill(heart(72, 128, 12));
      } else if (bp.motif === 'stars') {
        g.fillStyle = bp.accentColor;
        g.fill(star5(-70, 126, 13, 0.2));
        g.fill(star5(70, 126, 13, 0.7));
      }
      stitch(g, [[-w + 14, h - 8], [0, h + 10], [w - 14, h - 8]], 'rgba(255,245,230,.6)');
    } else if (cut === 'tutu') {
      const isRainbow = bp.texture === 'rainbow';
      const layers = isRainbow
        ? [
            { w0: 84, w1: 192 + flare, y0: 4, y1: 204, fill: '#7dd3fc' },
            { w0: 82, w1: 174 + flare * 0.75, y0: 2, y1: 164, fill: '#6ee7b7' },
            { w0: 80, w1: 156 + flare * 0.5, y0: 0, y1: 126, fill: '#ffe066' },
            { w0: 78, w1: 138 + flare * 0.3, y0: -2, y1: 88, fill: '#ff7eb3' },
          ]
        : [
            { w0: 84, w1: 186 + flare, y0: 4, y1: 196, fill: bp.trimColor },
            { w0: 82, w1: 170 + flare * 0.7, y0: 2, y1: 158, fill: bp.baseColor },
            { w0: 80, w1: 148 + flare * 0.4, y0: 0, y1: 112, fill: bp.accentColor },
          ];
      layers.forEach((L, k) => {
        const p = new Path2D();
        p.moveTo(-L.w0, L.y0);
        p.bezierCurveTo(-L.w1 - 16, L.y1 * 0.55, -L.w1 - 8, L.y1 - 12, -L.w1, L.y1);
        scallop(p, -L.w1, L.w1, L.y1, 20 + k * 2, false);
        p.bezierCurveTo(L.w1 + 8, L.y1 - 12, L.w1 + 16, L.y1 * 0.55, L.w0, L.y0);
        p.closePath();
        paper(g, p, {
          fill: L.fill,
          shadow: k === 0,
          border: 9,
          lw: 3,
          tex: (gg) =>
            applyTexture(gg, isRainbow || bp.texture === 'plain' ? 'tulle' : bp.texture, -L.w1 - 20, L.y0, (L.w1 + 20) * 2, L.y1 + 20, {
              ...texD,
              base: L.fill,
              seed: (bp.seed || 17) + k,
            }),
        });
      });
      g.fillStyle = 'rgba(255,255,255,.88)';
      [[-86, 86], [0, 126], [92, 92], [-44, 160], [50, 152]].forEach(([sx, sy], idx) => {
        g.fill(star5(sx, sy, 8 + (idx % 2) * 3, idx * 0.3));
      });
    } else if (cut === 'mermaid_skirt') {
      const p = new Path2D();
      p.moveTo(-84, 4);
      p.bezierCurveTo(-98, 86, -86, 175, -70, 224);
      p.bezierCurveTo(-116, 258, -168, 294, -176, 336);
      p.quadraticCurveTo(-86, 320, 0, 296);
      p.quadraticCurveTo(86, 320, 176, 336);
      p.bezierCurveTo(168, 294, 116, 258, 70, 224);
      p.bezierCurveTo(86, 175, 98, 86, 84, 4);
      p.quadraticCurveTo(0, 18, -84, 4);
      p.closePath();
      paper(g, p, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'mermaid_scale' : bp.texture, -185, 0, 370, 345, texD),
      });
      g.save();
      g.clip(p);
      g.strokeStyle = bp.trimColor;
      g.globalAlpha = 0.72;
      g.lineWidth = 4;
      for (let fk = -4; fk <= 4; fk++) {
        g.beginPath();
        g.moveTo(fk * 10, 226);
        g.quadraticCurveTo(fk * 22, 290, fk * 36, 340);
        g.stroke();
      }
      g.restore();
    } else if (cut === 'peacock_skirt') {
      const w = 186 + flare;
      const h = 236;
      const p = new Path2D();
      p.moveTo(-84, 4);
      p.bezierCurveTo(-w, 72, -w - 8, h - 36, -w, h);
      scallop(p, -w, w, h, 26, false);
      p.bezierCurveTo(w + 8, h - 36, w, 72, 84, 4);
      p.quadraticCurveTo(0, 18, -84, 4);
      p.closePath();
      paper(g, p, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'peacock' : bp.texture, -w - 10, 0, (w + 10) * 2, h + 30, texD),
      });
      // Ornamental peacock feather eyes along hem
      [-120, -60, 0, 60, 120].forEach((fx, fi) => {
        const fy = 182 - (fi % 2) * 16;
        paper(g, ell(fx, fy, 20, 26), { fill: '#f7c948', border: 3, shadow: false, lw: 1.5 });
        paper(g, ell(fx, fy + 2, 13, 17), { fill: '#199473', border: 2, shadow: false, lw: 1.2 });
        paper(g, ell(fx, fy + 4, 7, 9), { fill: '#1e2c5c', border: 0, shadow: false, lw: 1 });
      });
    } else if (cut === 'sarong') {
      const p = new Path2D();
      p.moveTo(-86, 4);
      p.bezierCurveTo(-130, 86, -142, 168, -138, 224);
      p.quadraticCurveTo(-20, 206, 134, 248);
      p.bezierCurveTo(148, 174, 132, 86, 86, 4);
      p.quadraticCurveTo(0, 18, -86, 4);
      p.closePath();
      paper(g, p, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -155, 0, 310, 260, texD),
      });
      const fold = new Path2D();
      fold.moveTo(-84, 8);
      fold.quadraticCurveTo(12, 84, 122, 232);
      fold.lineTo(132, 244);
      fold.quadraticCurveTo(22, 74, -70, 6);
      fold.closePath();
      paper(g, fold, { fill: bp.trimColor, border: 0, shadow: false, lw: 2.5 });
      if (bp.trim === 'fringe' || bp.trim === 'scallop') {
        laceTrim(g, -134, 126, 224, 12, bp.trimColor);
      }
      bow(g, -68, 8, 17, bp.accentColor, -14);
    } else if (cut === 'shorts' || cut === 'beach_shorts') {
      const len = cut === 'beach_shorts' ? 114 : 128;
      const p = new Path2D();
      p.moveTo(-84, 4);
      p.bezierCurveTo(-96, 56, -96, len - 22, -92, len);
      if (cut === 'beach_shorts') {
        p.quadraticCurveTo(-52, len + 10, -14, len - 4);
      } else {
        scallop(p, -92, -14, len, 12, false);
      }
      p.lineTo(-10, 82);
      p.quadraticCurveTo(0, 74, 10, 82);
      p.lineTo(14, len - (cut === 'beach_shorts' ? 4 : 0));
      if (cut === 'beach_shorts') {
        p.quadraticCurveTo(52, len + 10, 92, len);
      } else {
        scallop(p, 14, 92, len, 12, false);
      }
      p.bezierCurveTo(96, len - 22, 96, 56, 84, 4);
      p.quadraticCurveTo(0, 18, -84, 4);
      p.closePath();
      paper(g, p, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -104, -10, 208, 160, texD),
      });
      if (cut === 'beach_shorts') {
        [-1, 1].forEach((s) => {
          const cuff = new Path2D();
          rr(cuff, s < 0 ? -94 : 12, len - 14, 82, 18, 8);
          paper(g, cuff, { fill: bp.trimColor, border: 5, shadow: false, lw: 2.4 });
        });
        bow(g, 0, 14, 14, bp.accentColor, 0);
      } else {
        [-54, 54].forEach((x) => {
          g.fillStyle = bp.accentColor;
          g.beginPath();
          g.arc(x, 16, 9, 0, TAU);
          g.fill();
          g.strokeStyle = 'rgba(150,100,30,.6)';
          g.lineWidth = 2.4;
          g.stroke();
        });
      }
    } else {
      paper(g, hipPath(), {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -100, -24, 200, 150, texD),
      });
      if (bp.motif === 'flake') flake(g, 0, 52, 13, bp.patternColor, 0.4);
      if (bp.motif === 'hearts') {
        g.fillStyle = bp.accentColor;
        g.fill(heart(0, 50, 13));
      }
      if (bp.motif === 'stars') {
        g.fillStyle = bp.accentColor;
        g.fill(star5(0, 50, 14, 0.2));
      }
    }

    const wb = new Path2D();
    rr(wb, -86, -20, 172, 30, 13);
    paper(g, wb, { fill: bp.darkColor, border: 9, shadow: false, lw: 3 });
    stitchRR(g, -80, -14, 160, 18, 8, 'rgba(255,245,230,.5)');

    if (bp.belt) {
      const buckle = new Path2D();
      rr(buckle, -18, -22, 36, 34, 8);
      paper(g, buckle, { fill: bp.accentColor, border: 5, shadow: false, lw: 2.4 });
    }
    if (bp.motif === 'bow' && cut !== 'sarong' && cut !== 'beach_shorts') {
      bow(g, 0, 4, 19, bp.accentColor, 0);
    }
  });

  let legPart: SpriteObj | null = null;
  if (isPants) {
    const wide = cut === 'wide_pants';
    legPart = spr(160, 420, 80, 20, (g) => {
      paper(g, pantLeg(wide), {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -55, 20, 110, 320, texD),
      });
      const c = new Path2D();
      rr(c, wide ? -46 : -30, 298, wide ? 84 : 56, 28, 11);
      paper(g, c, { fill: bp.darkColor, border: 0, shadow: false, lw: 3 });
      stitchRR(g, wide ? -40 : -25, 302, wide ? 72 : 46, 20, 8, 'rgba(255,250,240,.5)');
      if (bp.trim === 'fur') fur(g, wide ? -42 : -26, wide ? 34 : 24, 316, 14, bp.trimColor);
      if (bp.motif === 'flake') {
        flake(g, -4, 140, 13, bp.patternColor, 0.3);
        flake(g, 4, 230, 11, bp.patternColor, 0.7);
      }
      if (bp.motif === 'hearts') {
        g.fillStyle = bp.accentColor;
        g.fill(heart(-2, 150, 11));
      }
      if (bp.style === 'space_sci') {
        const knee = new Path2D();
        rr(knee, -28, 165, 56, 22, 8);
        paper(g, knee, { fill: bp.accentColor, border: 4, shadow: false, lw: 2 });
      }
      stitch(g, [[-26, 44], [-30, 180], [-26, 294]], 'rgba(255,250,240,.4)');
    });
  }

  let straps: SpriteObj | null = null;
  if (cut === 'overall') {
    straps = spr(280, 400, 140, 350, (g) => {
      const bib = new Path2D();
      rr(bib, -62, -176, 124, 172, 12);
      paper(g, bib, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -70, -180, 140, 180, texD),
      });
      stitchRR(g, -56, -170, 112, 160, 10, 'rgba(240,246,255,.7)');
      const pk = new Path2D();
      rr(pk, -30, -132, 60, 54, 8);
      paper(g, pk, { fill: bp.darkColor, border: 0, shadow: false, lw: 2.6 });
      g.fillStyle = bp.accentColor;
      g.fill(heart(0, -104, 12));
      [-1, 1].forEach((s) => {
        g.save();
        g.translate(s * 54, -192);
        g.rotate(s * 4 * RAD);
        const p = new Path2D();
        rr(p, -13, -134, 26, 152, 10);
        paper(g, p, { fill: bp.darkColor, border: 8, shadow: false, lw: 3 });
        g.restore();
        g.fillStyle = bp.accentColor;
        g.beginPath();
        g.arc(s * 52, -172, 9, 0, TAU);
        g.fill();
      });
    });
  }

  const fly = spr(580, 780, 290, 330, (g) => {
    if (legPart) {
      ds(g, legPart, -32, 43);
      ds(g, legPart, 32, 43, { mirror: true });
    }
    ds(g, main, 0, 0);
    if (straps) ds(g, straps, 0, 0);
    tab(g, -195, 80, 180);
    tab(g, 195, 80, 0);
  });

  return {
    id: bp.id,
    name: bp.name,
    main,
    straps,
    legPart,
    fly,
    isAi: bp.isAi,
    blueprint: bp,
  };
}

export function buildShoeFromBlueprint(bp: GarmentBlueprint): ShoeSprite {
  const texD = texOptsFromBlueprint(bp);
  const cut = bp.cut;

  const boot = spr(200, 340, 100, 190, (g) => {
    if (cut === 'slipper') {
      [-1, 1].forEach((s) => {
        g.save();
        g.translate(s * 18 - 6, -64);
        g.rotate(s * 12 * RAD);
        paper(g, ell(0, -24, 15, 34), { fill: bp.baseColor, border: 9, shadow: false, lw: 3 });
        g.fillStyle = bp.accentColor;
        g.fill(ell(0, -24, 7, 22));
        g.restore();
      });
      paper(g, ell(-6, 22, 56, 46), { fill: bp.baseColor });
      const bc = new Path2D();
      rr(bc, -40, -42, 80, 32, 15);
      paper(g, bc, { fill: bp.trimColor, border: 8, shadow: false, lw: 3 });
      fur(g, -36, 36, -40, 12, bp.trimColor);
      paper(g, ell(-6, 60, 52, 14), { fill: bp.trimColor, border: 7, shadow: false, lw: 3 });
      g.fillStyle = '#4a2c16';
      g.beginPath();
      g.arc(-26, 10, 5, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(6, 10, 5, 0, TAU);
      g.fill();
      g.fillStyle = bp.accentColor;
      g.fill(heart(-10, 26, 7));
      return;
    }

    if (cut === 'sandal') {
      const sole = new Path2D();
      rr(sole, -54, 54, 104, 18, 9);
      paper(g, sole, { fill: bp.darkColor, border: 8, shadow: true, lw: 3 });
      const insole = new Path2D();
      rr(insole, -48, 52, 92, 9, 5);
      paper(g, insole, { fill: '#e6c38d', border: 0, shadow: false, lw: 2 });

      const ankle = new Path2D();
      rr(ankle, -28, 2, 56, 15, 7);
      paper(g, ankle, { fill: bp.baseColor, border: 6, shadow: false, lw: 2.5 });

      const cross1 = new Path2D();
      cross1.moveTo(-40, 44);
      cross1.quadraticCurveTo(-10, 18, 26, 48);
      cross1.lineTo(14, 56);
      cross1.quadraticCurveTo(-12, 34, -34, 54);
      cross1.closePath();
      paper(g, cross1, { fill: bp.baseColor, border: 5, shadow: false, lw: 2.5 });

      const cross2 = new Path2D();
      cross2.moveTo(-20, 48);
      cross2.quadraticCurveTo(10, 18, 36, 46);
      cross2.lineTo(28, 55);
      cross2.quadraticCurveTo(8, 34, -10, 56);
      cross2.closePath();
      paper(g, cross2, { fill: bp.trimColor, border: 5, shadow: false, lw: 2.5 });

      if (bp.motif === 'bow') {
        bow(g, -6, 36, 13, bp.accentColor, 0);
      } else {
        sprigs(g, -18, 24, 24, 24, 9, 2, bp.accentColor, '#649e58');
      }
      return;
    }

    if (cut === 'heel') {
      const heelBlock = new Path2D();
      rr(heelBlock, 14, 48, 22, 34, 6);
      paper(g, heelBlock, { fill: bp.darkColor, border: 7, shadow: false, lw: 2.8 });

      const shoeBody = new Path2D();
      shoeBody.moveTo(-54, 48);
      shoeBody.bezierCurveTo(-56, 18, -14, 16, 16, 26);
      shoeBody.bezierCurveTo(32, 16, 40, 26, 38, 52);
      shoeBody.quadraticCurveTo(0, 66, -54, 56);
      shoeBody.closePath();
      paper(g, shoeBody, {
        fill: bp.baseColor,
        border: 10,
        lw: 3.2,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'satin' : bp.texture, -58, 12, 100, 62, texD),
      });

      const strap = new Path2D();
      rr(strap, -26, -2, 54, 14, 7);
      paper(g, strap, { fill: bp.darkColor, border: 5, shadow: false, lw: 2.4 });

      if (bp.gloss || bp.texture === 'satin' || bp.texture === 'sequin') {
        g.fillStyle = 'rgba(255,255,255,.45)';
        g.beginPath();
        g.ellipse(-28, 36, 14, 5, -0.25, 0, TAU);
        g.fill();
      }
      if (bp.motif === 'bow') bow(g, -16, 28, 12, bp.accentColor, 0);
      else {
        g.fillStyle = bp.accentColor;
        g.fill(star5(-16, 32, 9, 0.2));
      }
      return;
    }

    if (cut === 'mary_jane') {
      const sock = new Path2D();
      rr(sock, -32, -108, 64, 150, 16);
      paper(g, sock, {
        fill: bp.trimColor,
        border: 9,
        lw: 3,
        tex: (gg) => applyTexture(gg, 'rib', -36, -110, 72, 155, texD),
      });
      if (bp.trim === 'lace') laceTrim(g, -28, 28, -106, 9, bp.trimColor);
      const shoeBody = ell(-8, 42, 48, 29);
      paper(g, shoeBody, { fill: bp.baseColor, border: 11, lw: 3.4 });
      const strap = new Path2D();
      rr(strap, -34, 14, 64, 16, 8);
      paper(g, strap, { fill: bp.darkColor, border: 5, shadow: false, lw: 2.5 });
      const sol = new Path2D();
      rr(sol, -52, 58, 102, 16, 8);
      paper(g, sol, { fill: bp.darkColor, border: 7, shadow: false, lw: 3 });
      bow(g, -10, 22, 13, bp.accentColor, 0);
      return;
    }

    if (cut === 'ballet_flat' || cut === 'pointe_shoe') {
      const isPointe = cut === 'pointe_shoe';
      // Satin ankle ribbons spiraling up calf
      g.strokeStyle = isPointe ? bp.trimColor : bp.accentColor;
      g.lineWidth = 7;
      g.lineCap = 'round';
      for (let i = 0; i < (isPointe ? 5 : 4); i++) {
        const yy = -115 + i * 30;
        g.beginPath();
        g.moveTo(-26, yy);
        g.quadraticCurveTo(0, yy + 18, 26, yy + 6);
        g.moveTo(26, yy + 8);
        g.quadraticCurveTo(0, yy + 26, -26, yy + 14);
        g.stroke();
      }
      if (isPointe) {
        // Crisp square-toe satin ballet pointe shoe
        const pShoe = new Path2D();
        pShoe.moveTo(-58, 38);
        pShoe.lineTo(-56, 62);
        pShoe.quadraticCurveTo(-8, 72, 40, 62);
        pShoe.bezierCurveTo(44, 34, 24, 24, -14, 28);
        pShoe.quadraticCurveTo(-40, 26, -58, 38);
        pShoe.closePath();
        paper(g, pShoe, {
          fill: bp.baseColor,
          border: 10,
          lw: 3.2,
          tex: (gg) => applyTexture(gg, 'satin', -60, 22, 106, 52, texD),
        });
        const sole = new Path2D();
        rr(sole, -56, 62, 96, 9, 4);
        paper(g, sole, { fill: bp.darkColor, border: 5, shadow: false, lw: 2 });
        bow(g, -18, 30, 12, bp.accentColor, -8);
      } else {
        // Delicate ballet flat shoe
        const shoeBody = ell(-8, 46, 48, 25);
        paper(g, shoeBody, {
          fill: bp.baseColor,
          border: 10,
          lw: 3.2,
          tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'satin' : bp.texture, -58, 18, 100, 56, texD),
        });
        const opening = ell(-4, 34, 28, 11);
        paper(g, opening, { fill: '#f9e3d4', border: 3, shadow: false, lw: 2 });
        const sole = new Path2D();
        rr(sole, -52, 62, 98, 10, 5);
        paper(g, sole, { fill: bp.darkColor, border: 5, shadow: false, lw: 2.2 });
        bow(g, -22, 34, 13, bp.accentColor, -8);
      }
      return;
    }

    if (cut === 'cowboy_boot') {
      const cShaft = new Path2D();
      cShaft.moveTo(-36, -122);
      cShaft.quadraticCurveTo(0, -104, 36, -122);
      cShaft.lineTo(36, 48);
      cShaft.lineTo(-36, 48);
      cShaft.closePath();
      paper(g, cShaft, {
        fill: bp.baseColor,
        border: 10,
        lw: 3.2,
        tex: (gg) => applyTexture(gg, bp.texture, -42, -130, 84, 184, texD),
      });
      // Western toe & stacked heel
      const wHeel = new Path2D();
      rr(wHeel, 14, 52, 24, 24, 5);
      paper(g, wHeel, { fill: bp.darkColor, border: 6, shadow: false, lw: 2.4 });
      const wToe = new Path2D();
      wToe.moveTo(-58, 52);
      wToe.quadraticCurveTo(-50, 26, -8, 28);
      wToe.lineTo(38, 34);
      wToe.lineTo(38, 62);
      wToe.quadraticCurveTo(-12, 68, -58, 58);
      wToe.closePath();
      paper(g, wToe, { fill: bp.darkColor, border: 10, lw: 3 });
      // Western star inlay & stitching
      g.fillStyle = bp.accentColor;
      g.fill(star5(0, -48, 18, 0));
      g.strokeStyle = bp.trimColor;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(-26, -108);
      g.quadraticCurveTo(0, -88, 26, -108);
      g.stroke();
      return;
    }

    if (cut === 'crystal_slipper') {
      const heel = new Path2D();
      rr(heel, 14, 48, 18, 28, 5);
      paper(g, heel, { fill: '#bfe8ff', border: 5, shadow: false, lw: 2 });
      const shoe = new Path2D();
      shoe.moveTo(-54, 48);
      shoe.bezierCurveTo(-56, 18, -10, 20, 18, 30);
      shoe.lineTo(36, 50);
      shoe.quadraticCurveTo(-4, 66, -54, 56);
      shoe.closePath();
      paper(g, shoe, {
        fill: 'rgba(195,238,255,0.88)',
        border: 9,
        lw: 2.8,
        tex: (gg) => applyTexture(gg, 'frost_crystal', -60, 16, 102, 54, texD),
      });
      g.fillStyle = 'rgba(255,255,255,0.85)';
      g.fill(star5(-18, 34, 10, 0.2));
      return;
    }

    if (cut === 'wheel_sneaker') {
      const shaft = new Path2D();
      rr(shaft, -36, -68, 72, 96, 18);
      paper(g, shaft, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -42, -74, 84, 104, texD),
      });
      paper(g, ell(-8, 42, 46, 26), { fill: bp.darkColor, border: 10, lw: 3 });
      const sol = new Path2D();
      rr(sol, -52, 56, 102, 16, 8);
      paper(g, sol, { fill: bp.accentColor, border: 6, shadow: false, lw: 2.4 });
      // Twin roller wheels under sole
      [-32, 22].forEach((wx) => {
        paper(g, ell(wx, 82, 16, 16), { fill: '#2c3e50', border: 5, shadow: false, lw: 2.4 });
        paper(g, ell(wx, 82, 7, 7), { fill: '#5be3f5', border: 0, shadow: false, lw: 1 });
      });
      g.strokeStyle = bp.trimColor;
      g.lineWidth = 4;
      for (let i = 0; i < 2; i++) {
        g.beginPath();
        g.moveTo(-20, -44 + i * 24);
        g.lineTo(20, -24 + i * 24);
        g.moveTo(20, -44 + i * 24);
        g.lineTo(-20, -24 + i * 24);
        g.stroke();
      }
      return;
    }

    if (cut === 'space_boot') {
      const shaft = new Path2D();
      rr(shaft, -38, -118, 76, 146, 20);
      paper(g, shaft, { fill: bp.baseColor, tex: (gg) => applyTexture(gg, bp.texture, -42, -124, 84, 154, texD) });
      // Metallic ribbed bands + glowing cuff
      [-76, -34, 8].forEach((ry) => {
        const band = new Path2D();
        rr(band, -38, ry, 76, 16, 6);
        paper(g, band, { fill: bp.accentColor, border: 4, shadow: false, lw: 2 });
      });
      paper(g, ell(-8, 44, 48, 28), { fill: bp.darkColor, border: 10, lw: 3 });
      const sol = new Path2D();
      rr(sol, -56, 56, 110, 20, 9);
      paper(g, sol, { fill: '#5be3f5', border: 7, shadow: false, lw: 2.6 });
      return;
    }

    const isDuckBoot = cut === 'duck_boot';
    const sh = cut === 'ankle_boot' || cut === 'sneaker' ? 98 : cut === 'rain_boot' || isDuckBoot ? 136 : 144;
    const shaft = new Path2D();
    rr(shaft, -36, -sh + 24, 72, sh, 18);
    const toe = ell(-8, 44, 46, 27);
    paper(g, shaft, {
      fill: bp.baseColor,
      line: 'rgba(120,100,80,.55)',
      tex: (gg) => applyTexture(gg, (cut === 'rain_boot' || isDuckBoot) && bp.texture === 'plain' ? 'waterproof' : bp.texture, -42, -sh + 20, 84, sh + 10, texD),
    });
    paper(g, toe, { fill: isDuckBoot ? '#f59e0b' : bp.darkColor, border: 11, line: 'rgba(120,100,80,.55)' });
    const sol = new Path2D();
    rr(sol, -52, 58, 102, 17, 8);
    paper(g, sol, { fill: bp.accentColor, border: 7, shadow: false, lw: 3 });

    if (bp.texture === 'rainbow') {
      const rCols = ['#ff7eb3', '#ffe066', '#6ee7b7', '#7dd3fc'];
      rCols.forEach((rc, ri) => {
        g.fillStyle = rc;
        g.fillRect(-46 + ri * 23, 60, 23, 12);
      });
    }

    if (cut === 'rain_boot' || isDuckBoot) {
      const collarBand = new Path2D();
      rr(collarBand, -39, -sh + 18, 78, 22, 11);
      paper(g, collarBand, { fill: bp.trimColor, border: 6, shadow: false, lw: 2.5 });
      const loopTab = new Path2D();
      rr(loopTab, 22, -sh + 6, 14, 18, 6);
      paper(g, loopTab, { fill: bp.accentColor, border: 4, shadow: false, lw: 2 });
    } else {
      stitchRR(g, -30, -sh + 32, 60, sh - 16, 14, 'rgba(255,245,230,.45)');
    }

    if (isDuckBoot) {
      // Cute yellow duckling face & beak on rain boot
      g.fillStyle = '#26140c';
      g.beginPath();
      g.arc(-18, 22, 5.5, 0, TAU);
      g.arc(10, 22, 5.5, 0, TAU);
      g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(-19.5, 20.5, 2, 0, TAU);
      g.arc(8.5, 20.5, 2, 0, TAU);
      g.fill();
      const beak = ell(-14, 38, 19, 10);
      paper(g, beak, { fill: '#f97316', border: 5, shadow: false, lw: 2.2 });
      // Little duck wing on side of shaft
      const dWing = ell(12, -26, 20, 14);
      paper(g, dWing, { fill: '#fde047', border: 5, shadow: false, lw: 2.2 });
    }

    if (bp.gloss || cut === 'rain_boot' || isDuckBoot) {
      g.save();
      g.clip(shaft);
      g.fillStyle = 'rgba(255,255,255,.38)';
      const gl = new Path2D();
      rr(gl, -26, -sh + 34, 12, sh - 20, 6);
      g.fill(gl);
      g.restore();
    }

    if (bp.motif === 'laces' || cut === 'sneaker' || cut === 'skate') {
      const y0 = -sh + 46;
      const rows = cut === 'ankle_boot' || cut === 'sneaker' ? 2 : 3;
      g.strokeStyle = bp.trimColor;
      g.lineWidth = 4;
      g.lineCap = 'round';
      for (let i = 0; i < rows; i++) {
        const y = y0 + i * 28;
        g.beginPath();
        g.moveTo(-22, y);
        g.lineTo(22, y + 26);
        g.moveTo(22, y);
        g.lineTo(-22, y + 26);
        g.stroke();
      }
    }

    if (bp.trim === 'fur') fur(g, -36, 36, -sh + 24, 16, bp.trimColor);
    if (bp.motif === 'bow') bow(g, 0, -52, 18, bp.accentColor, 0);
    if (bp.motif === 'flake') flake(g, -6, 20, 13, bp.trimColor, 0.4);
    if (bp.motif === 'hearts') {
      g.fillStyle = bp.accentColor;
      g.fill(heart(0, -26, 14));
    }
    if (bp.motif === 'stars') {
      g.fillStyle = bp.accentColor;
      g.fill(star5(18, -48, 13, 0.2));
    }

    if (cut === 'skate') {
      [-32, 24].forEach((x) => {
        const q = new Path2D();
        rr(q, x, 70, 13, 22, 4);
        paper(g, q, { fill: '#b9c6d2', border: 5, shadow: false, lw: 2.4 });
      });
      const bl = new Path2D();
      rr(bl, -58, 88, 116, 13, 6);
      paper(g, bl, { fill: '#dfe8ef', border: 6, shadow: false, lw: 2.6, line: 'rgba(90,110,130,.6)' });
    }
  });

  const fly = spr(210, 380, 105, 235, (g) => {
    ds(g, boot, 0, 0);
    tab(g, 0, -172, -90);
  });

  return {
    id: bp.id,
    name: bp.name,
    boot,
    fly,
    isAi: bp.isAi,
    blueprint: bp,
  };
}

export function buildAccFromBlueprint(bp: GarmentBlueprint): AccSprite {
  const texD = texOptsFromBlueprint(bp);
  const cut = bp.cut;

  if (cut === 'scarf') {
    const main = spr(340, 360, 170, 60, (g) => {
      const band = new Path2D();
      rr(band, -104, -28, 208, 64, 30);
      paper(g, band, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -108, -30, 216, 68, texD),
      });
      stitch(g, [[-96, -16], [0, -6], [96, -16]], 'rgba(255,245,235,.55)');
      const tail = new Path2D();
      rr(tail, -74, 36, 52, 168, 16);
      paper(g, tail, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -76, 34, 56, 172, texD),
      });
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 6;
      g.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(-66 + i * 12, 202);
        g.lineTo(-66 + i * 12, 226);
        g.stroke();
      }
      paper(g, ell(-46, 36, 32, 20), { fill: bp.darkColor, border: 7, shadow: false, lw: 3 });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'scarf',
      main,
      anchor: [540, 806],
      head: false,
      fly: spr(360, 460, 180, 130, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -62, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'mittens') {
    const main = spr(140, 160, 70, 50, (g) => {
      paper(g, ell(-27, 6, 13, 17), { fill: bp.baseColor, border: 9, shadow: false, lw: 3 });
      paper(g, ell(0, 14, 32, 38), {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -36, -30, 72, 90, texD),
      });
      const c = new Path2D();
      rr(c, -30, -36, 60, 26, 12);
      paper(g, c, { fill: bp.trimColor, border: 8, shadow: false, lw: 3 });
      flake(g, 0, 18, 13, bp.accentColor, 0.3);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'mittens',
      main,
      anchor: [540, 1063],
      head: false,
      fly: spr(420, 220, 210, 90, (g) => {
        ds(g, main, -134, 0);
        ds(g, main, 134, 0, { mirror: true });
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'muffs') {
    const main = spr(660, 420, 330, 300, (g) => {
      const band = new Path2D();
      band.ellipse(0, 10, 240, 252, 0, Math.PI * 1.06, Math.PI * 1.94, false);
      g.save();
      g.lineCap = 'round';
      g.shadowColor = 'rgba(96,62,38,.18)';
      g.shadowBlur = 8;
      g.shadowOffsetY = 6;
      g.strokeStyle = '#fffdf4';
      g.lineWidth = 30;
      g.stroke(band);
      g.shadowColor = 'transparent';
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 17;
      g.stroke(band);
      g.restore();
      [-1, 1].forEach((s) => {
        const x = s * 242;
        const y = 14;
        const r = rng(s > 0 ? 14 : 15);
        g.save();
        g.shadowColor = 'rgba(96,62,38,.2)';
        g.shadowBlur = 10;
        g.shadowOffsetY = 7;
        for (let i = 0; i < 8; i++) {
          g.fillStyle = i % 2 === 0 ? bp.trimColor : bp.baseColor;
          g.beginPath();
          g.arc(x + (r() * 2 - 1) * 26, y + (r() * 2 - 1) * 26, 30, 0, TAU);
          g.fill();
        }
        g.restore();
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'muffs',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(680, 460, 340, 335, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -288, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'sunglasses') {
    const main = spr(520, 220, 260, 110, (g) => {
      // Arms peeking slightly at temple edges
      g.strokeStyle = bp.baseColor;
      g.lineWidth = 14;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-186, 12);
      g.lineTo(-228, 2);
      g.moveTo(186, 12);
      g.lineTo(228, 2);
      g.stroke();

      // Bridge
      const bridge = new Path2D();
      rr(bridge, -30, 12, 60, 16, 8);
      paper(g, bridge, { fill: bp.baseColor, border: 8, shadow: false, lw: 3 });

      // Retro rounded frames centered on eyes (±92, 28)
      [-1, 1].forEach((s) => {
        const cx = s * 92;
        const cy = 28;
        const frame = new Path2D();
        rr(frame, cx - 72, cy - 48, 144, 96, 36);
        paper(g, frame, { fill: bp.baseColor, border: 10, lw: 3.5 });

        const lens = new Path2D();
        rr(lens, cx - 56, cy - 34, 112, 68, 26);
        const lg = g.createLinearGradient(cx, cy - 34, cx, cy + 34);
        lg.addColorStop(0, bp.darkColor || '#382a34');
        lg.addColorStop(1, bp.accentColor || '#684e70');
        g.fillStyle = lg;
        g.fill(lens);

        g.save();
        g.clip(lens);
        g.strokeStyle = 'rgba(255,255,255,.45)';
        g.lineWidth = 12;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx - 34, cy - 22);
        g.lineTo(cx - 4, cy - 22);
        g.moveTo(cx - 42, cy - 6);
        g.lineTo(cx - 24, cy - 6);
        g.stroke();
        g.restore();
      });

      if (bp.motif === 'hearts') {
        g.fillStyle = bp.trimColor;
        g.fill(heart(-150, -14, 10));
        g.fill(heart(150, -14, 10));
      } else {
        g.fillStyle = bp.trimColor;
        g.fill(star5(-150, -14, 10, 0.2));
        g.fill(star5(150, -14, 10, 0.2));
      }
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'sunglasses',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(540, 260, 270, 120, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -48, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'sun_hat') {
    const main = spr(840, 540, 420, 420, (g) => {
      // Wide straw / summer brim
      const brim = ell(0, -84, 344, 86);
      paper(g, brim, {
        fill: bp.baseColor,
        border: 15,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'knit' : bp.texture, -350, -175, 700, 180, texD),
      });
      stitch(g, [[-310, -84], [0, -16], [310, -84]], 'rgba(180,130,60,.45)');

      // Crown dome
      const crown = new Path2D();
      crown.moveTo(-190, -104);
      crown.bezierCurveTo(-198, -242, -110, -296, 0, -298);
      crown.bezierCurveTo(110, -296, 198, -242, 190, -104);
      crown.quadraticCurveTo(0, -76, -190, -104);
      crown.closePath();
      paper(g, crown, {
        fill: bp.baseColor,
        border: 14,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'knit' : bp.texture, -200, -300, 400, 220, texD),
      });

      // Ribbon band + big summer bow or flowers
      const ribBand = new Path2D();
      ribBand.moveTo(-190, -118);
      ribBand.quadraticCurveTo(0, -88, 190, -118);
      ribBand.lineTo(192, -88);
      ribBand.quadraticCurveTo(0, -58, -192, -88);
      ribBand.closePath();
      paper(g, ribBand, { fill: bp.accentColor, border: 7, shadow: false, lw: 2.8 });
      bow(g, -152, -96, 26, bp.trimColor, -14);
      sprigs(g, 90, -130, 80, 40, 10, 2, bp.trimColor, '#649e58');
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(860, 580, 430, 440, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -340, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'umbrella') {
    const main = spr(880, 960, 560, 580, (g) => {
      // Positioned so handle sits near left hand (x ~ -130, y ~ 320 relative to anchor [540, 740])
      // while canopy arches cleanly overhead & left (-460..-10, y: -520..-330)
      g.save();
      g.translate(-170, -18);
      g.rotate(-14 * RAD);

      // Shaft
      g.strokeStyle = '#fffdf6';
      g.lineWidth = 22;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, -490);
      g.lineTo(0, 310);
      g.stroke();

      g.strokeStyle = bp.darkColor || '#6b4325';
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(0, -490);
      g.lineTo(0, 310);
      g.stroke();

      // J-hook handle at bottom
      const hook = new Path2D();
      hook.arc(-26, 310, 26, 0, Math.PI, false);
      g.strokeStyle = '#fffdf6';
      g.lineWidth = 22;
      g.stroke(hook);
      g.strokeStyle = bp.accentColor || '#8a5f3c';
      g.lineWidth = 12;
      g.stroke(hook);

      // Canopy
      const canopy = new Path2D();
      canopy.moveTo(-250, -304);
      canopy.bezierCurveTo(-240, -458, -110, -478, 0, -478);
      canopy.bezierCurveTo(110, -478, 240, -458, 250, -304);
      scallop(canopy, 250, -250, -304, 42, false);
      canopy.closePath();
      paper(g, canopy, {
        fill: bp.baseColor,
        border: 15,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'waterproof' : bp.texture, -260, -485, 520, 200, texD),
      });

      // Alternating panel stripes & ribs
      g.save();
      g.clip(canopy);
      const panelL = new Path2D();
      panelL.moveTo(0, -478);
      panelL.quadraticCurveTo(-86, -420, -104, -296);
      panelL.lineTo(0, -296);
      panelL.closePath();
      g.fillStyle = bp.trimColor;
      g.globalAlpha = 0.7;
      g.fill(panelL);

      const panelR = new Path2D();
      panelR.moveTo(0, -478);
      panelR.quadraticCurveTo(86, -420, 104, -296);
      panelR.lineTo(0, -296);
      panelR.closePath();
      g.fillStyle = bp.accentColor;
      g.fill(panelR);
      g.restore();

      // Ribs highlight
      g.strokeStyle = 'rgba(255,253,246,.75)';
      g.lineWidth = 4;
      [-104, 0, 104].forEach((rx) => {
        g.beginPath();
        g.moveTo(0, -478);
        g.quadraticCurveTo(rx * 0.85, -420, rx, -304);
        g.stroke();
      });

      // Top finial tip
      const tip = new Path2D();
      rr(tip, -9, -510, 18, 34, 8);
      paper(g, tip, { fill: bp.accentColor, border: 6, shadow: false, lw: 2.5 });
      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'umbrella',
      main,
      anchor: [540, 740],
      head: false,
      fly: spr(740, 820, 440, 500, (g) => {
        ds(g, main, 0, 0, { scale: 0.78 });
        tab(g, -130, -410, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'crown') {
    const main = spr(520, 320, 260, 280, (g) => {
      const cr = new Path2D();
      cr.moveTo(-132, -162);
      cr.lineTo(-148, -268);
      cr.lineTo(-68, -214);
      cr.lineTo(0, -296);
      cr.lineTo(68, -214);
      cr.lineTo(148, -268);
      cr.lineTo(132, -162);
      cr.quadraticCurveTo(0, -142, -132, -162);
      cr.closePath();
      paper(g, cr, {
        fill: bp.baseColor,
        border: 12,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'satin' : bp.texture, -160, -305, 320, 165, texD),
      });

      // Base rim & jewels
      const rim = new Path2D();
      rr(rim, -132, -172, 264, 24, 11);
      paper(g, rim, { fill: bp.darkColor, border: 6, shadow: false, lw: 2.5 });

      [[-148, -270, 12], [0, -298, 15], [148, -270, 12]].forEach(([gx, gy, gr]) => {
        g.fillStyle = bp.accentColor;
        g.beginPath();
        g.arc(gx, gy, gr, 0, TAU);
        g.fill();
        g.strokeStyle = '#fffdf6';
        g.lineWidth = 3;
        g.stroke();
      });
      g.fillStyle = bp.trimColor;
      g.fill(heart(0, -196, 14));
      g.fill(star5(-74, -184, 11, 0.2));
      g.fill(star5(74, -184, 11, 0.2));
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'crown',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(540, 360, 270, 310, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -325, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'flower_crown') {
    const main = spr(660, 380, 330, 300, (g) => {
      const band = new Path2D();
      band.moveTo(-210, -144);
      band.quadraticCurveTo(0, -226, 210, -144);
      band.lineTo(210, -124);
      band.quadraticCurveTo(0, -206, -210, -124);
      band.closePath();
      paper(g, band, { fill: '#649e58', border: 8, shadow: true, lw: 3 });

      sprigs(g, -200, -215, 400, 95, 11, 5, bp.baseColor, bp.accentColor);
      [[-160, -162], [-80, -192], [0, -204], [80, -192], [160, -162]].forEach(([fx, fy], idx) => {
        const col = idx % 2 === 0 ? bp.baseColor : bp.trimColor;
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * TAU;
          g.fillStyle = col;
          g.beginPath();
          g.arc(fx + Math.cos(a) * 14, fy + Math.sin(a) * 14, 11, 0, TAU);
          g.fill();
        }
        g.fillStyle = bp.accentColor;
        g.beginPath();
        g.arc(fx, fy, 8, 0, TAU);
        g.fill();
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'flower_crown',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(680, 420, 340, 330, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -260, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'goggles') {
    const main = spr(700, 380, 350, 260, (g) => {
      const strap = new Path2D();
      strap.moveTo(-252, -118);
      strap.quadraticCurveTo(0, -178, 252, -118);
      strap.lineTo(252, -68);
      strap.quadraticCurveTo(0, -128, -252, -68);
      strap.closePath();
      paper(g, strap, { fill: bp.baseColor, border: 9, lw: 3 });
      const lens = new Path2D();
      rr(lens, -176, -178, 352, 122, 54);
      paper(g, lens, { fill: bp.accentColor, border: 14, lw: 4, line: 'rgba(60,100,130,.6)' });
      fur(g, -158, 158, -58, 14, bp.trimColor);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'goggles',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(720, 420, 360, 290, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -224, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'painter_palette') {
    const main = spr(320, 320, 160, 160, (g) => {
      g.save();
      g.translate(0, 6);
      g.rotate(-14 * RAD);

      // Wooden painter palette silhouette
      const pal = new Path2D();
      pal.moveTo(-88, -12);
      pal.bezierCurveTo(-98, -76, -10, -108, 62, -78);
      pal.bezierCurveTo(116, -54, 118, 22, 68, 68);
      pal.bezierCurveTo(28, 104, -36, 98, -68, 66);
      pal.bezierCurveTo(-92, 42, -32, 32, -32, 6);
      pal.bezierCurveTo(-32, -14, -78, 14, -88, -12);
      pal.closePath();
      paper(g, pal, {
        fill: bp.baseColor || '#d6a46b',
        border: 12,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'oil_paint' : bp.texture, -110, -110, 230, 220, texD),
      });

      // Thumb hole
      g.fillStyle = '#fff8ec';
      g.beginPath();
      g.ellipse(-54, 34, 16, 13, 0.25, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(120,80,45,.55)';
      g.lineWidth = 3;
      g.stroke();

      // Thick glossy oil-paint globs around palette rim
      const globs: [number, number, string][] = [
        [-44, -52, '#d9484f'],
        [4, -64, '#3867b4'],
        [52, -44, '#eda73f'],
        [68, 6, '#3e7d5a'],
        [30, 48, '#f48fb1'],
      ];
      globs.forEach(([gx, gy, gcol]) => {
        g.fillStyle = 'rgba(40,20,10,.22)';
        g.beginPath();
        g.ellipse(gx + 2, gy + 3, 17, 13, 0.3, 0, TAU);
        g.fill();
        g.fillStyle = gcol;
        g.beginPath();
        g.ellipse(gx, gy, 16, 12, 0.25, 0, TAU);
        g.fill();
        g.strokeStyle = 'rgba(255,252,240,.65)';
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(gx - 4, gy - 3, 6, Math.PI * 1.0, Math.PI * 1.7);
        g.stroke();
      });

      // Crossed artist paintbrush
      g.save();
      g.translate(-4, 2);
      g.rotate(34 * RAD);
      const handle = new Path2D();
      rr(handle, -7, -112, 14, 194, 6);
      paper(g, handle, { fill: '#7c4c29', border: 7, shadow: false, lw: 2.6 });
      const ferrule = new Path2D();
      rr(ferrule, -8, -124, 16, 20, 3);
      paper(g, ferrule, { fill: '#e5ecf2', border: 4, shadow: false, lw: 2 });
      const bristles = new Path2D();
      bristles.moveTo(-9, -124);
      bristles.bezierCurveTo(-12, -148, 0, -162, 10, -144);
      bristles.lineTo(9, -124);
      bristles.closePath();
      paper(g, bristles, { fill: bp.accentColor || '#3867b4', border: 5, shadow: false, lw: 2.2 });
      g.restore();

      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'painter_palette',
      main,
      anchor: [705, 995],
      head: false,
      fly: spr(340, 360, 170, 185, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -155, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'beret' || cut === 'artist_beret') {
    const isArtist = cut === 'artist_beret';
    const main = spr(700, 520, 350, 400, (g) => {
      g.save();
      g.translate(18, -196);
      g.rotate(10 * RAD);
      const body = new Path2D();
      body.moveTo(-250, 42);
      body.bezierCurveTo(-285, -75, -140, -145, 10, -140);
      body.bezierCurveTo(175, -135, 275, -50, 240, 45);
      body.quadraticCurveTo(0, 12, -250, 42);
      body.closePath();
      paper(g, body, {
        fill: bp.baseColor,
        border: 14,
        tex: (gg) => applyTexture(gg, isArtist && bp.texture === 'plain' ? 'oil_paint' : bp.texture, -290, -150, 580, 210, texD),
      });
      const stem = new Path2D();
      rr(stem, -8, -162, 16, 28, 6);
      paper(g, stem, { fill: bp.darkColor, border: 6, shadow: false, lw: 2.4 });
      if (isArtist) {
        // Paint splatters + tucked miniature paintbrush on beret band
        [
          [-120, -24, 15, '#eda73f'],
          [110, -40, 13, '#f48fb1'],
          [14, -76, 12, '#7fb6d9'],
        ].forEach(([sx, sy, sr, scol]) => {
          g.fillStyle = String(scol);
          g.beginPath();
          g.ellipse(Number(sx), Number(sy), Number(sr), Number(sr) * 0.62, 0.3, 0, TAU);
          g.fill();
        });
        g.save();
        g.translate(-156, 10);
        g.rotate(-24 * RAD);
        const brH = new Path2D();
        rr(brH, -6, -78, 12, 132, 5);
        paper(g, brH, { fill: '#9c6234', border: 5, shadow: false, lw: 2.2 });
        const brT = new Path2D();
        brT.moveTo(-8, -78);
        brT.quadraticCurveTo(0, -104, 8, -78);
        brT.closePath();
        paper(g, brT, { fill: bp.accentColor || '#d9484f', border: 4, shadow: false, lw: 2 });
        g.restore();
      } else if (bp.motif === 'bow') {
        bow(g, -140, 18, 22, bp.accentColor, -12);
      } else if (bp.motif === 'hearts') {
        g.fillStyle = bp.accentColor;
        g.fill(heart(-130, 8, 16));
      } else {
        g.fillStyle = bp.accentColor;
        g.fill(star5(-130, 8, 18, 0.2));
      }
      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(720, 560, 360, 430, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -340, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'tiara') {
    const main = spr(720, 520, 360, 400, (g) => {
      const band = new Path2D();
      band.moveTo(-232, -150);
      band.quadraticCurveTo(0, -236, 232, -150);
      band.lineTo(232, -114);
      band.quadraticCurveTo(0, -200, -232, -114);
      band.closePath();
      paper(g, band, { fill: bp.baseColor, border: 9, lw: 3 });
      bow(g, 0, -210, 32, bp.accentColor, 0);
      [-1, 1].forEach((s) => {
        g.fillStyle = bp.trimColor;
        g.fill(star5(s * 96, -184, 18, 0.2));
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'antlers',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(740, 560, 370, 430, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -350, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'witch_hat') {
    const main = spr(840, 620, 420, 490, (g) => {
      // Wide curved witch brim
      const brim = new Path2D();
      brim.ellipse(0, -142, 332, 62, -0.04, 0, TAU);
      paper(g, brim, {
        fill: bp.baseColor,
        border: 14,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'halloween' : bp.texture, -340, -210, 680, 140, texD),
      });

      // Crooked pointed witch cone
      const cone = new Path2D();
      cone.moveTo(-162, -148);
      cone.bezierCurveTo(-132, -264, -70, -352, 48, -450);
      cone.bezierCurveTo(106, -496, 174, -464, 152, -412);
      cone.bezierCurveTo(118, -356, 128, -260, 162, -148);
      cone.quadraticCurveTo(0, -118, -162, -148);
      cone.closePath();
      paper(g, cone, {
        fill: bp.baseColor,
        border: 14,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'halloween' : bp.texture, -180, -490, 360, 370, texD),
      });

      // Glowing ribbon sash & golden buckle
      const band = new Path2D();
      band.moveTo(-160, -172);
      band.quadraticCurveTo(0, -144, 160, -172);
      band.lineTo(164, -144);
      band.quadraticCurveTo(0, -116, -164, -144);
      band.closePath();
      paper(g, band, { fill: bp.accentColor, border: 6, shadow: false, lw: 2.6 });

      const buckle = new Path2D();
      rr(buckle, -28, -172, 56, 42, 8);
      paper(g, buckle, { fill: bp.trimColor || '#f7c948', border: 5, shadow: false, lw: 2.5 });
      g.fillStyle = bp.baseColor;
      g.fillRect(-13, -160, 26, 18);

      // Dangling little star from bent tip
      g.strokeStyle = bp.trimColor || '#f7c948';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(148, -418);
      g.lineTo(162, -372);
      g.stroke();
      g.fillStyle = bp.trimColor || '#f7c948';
      g.fill(star5(162, -360, 18, 0.25));
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(860, 660, 430, 515, (g) => {
        ds(g, main, 0, 0);
        tab(g, 20, -475, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'cat_ears') {
    const main = spr(660, 460, 330, 380, (g) => {
      const band = new Path2D();
      band.moveTo(-212, -138);
      band.quadraticCurveTo(0, -228, 212, -138);
      band.lineTo(212, -112);
      band.quadraticCurveTo(0, -202, -212, -112);
      band.closePath();
      paper(g, band, { fill: bp.baseColor, border: 8, lw: 3 });

      [-1, 1].forEach((s) => {
        const ear = new Path2D();
        ear.moveTo(s * 54, -178);
        ear.bezierCurveTo(s * 96, -286, s * 158, -326, s * 184, -296);
        ear.bezierCurveTo(s * 202, -252, s * 186, -184, s * 168, -142);
        ear.closePath();
        paper(g, ear, {
          fill: bp.baseColor,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'velvet' : bp.texture, 40, -340, 170, 210, texD),
        });
        const inner = new Path2D();
        inner.moveTo(s * 76, -176);
        inner.bezierCurveTo(s * 108, -252, s * 148, -280, s * 162, -264);
        inner.bezierCurveTo(s * 170, -234, s * 158, -184, s * 144, -158);
        inner.closePath();
        paper(g, inner, { fill: bp.accentColor, border: 4, shadow: false, lw: 2 });
      });
      bow(g, -108, -178, 24, bp.accentColor, -18);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'antlers',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(680, 500, 340, 410, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -310, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'pumpkin_basket') {
    const main = spr(320, 340, 160, 175, (g) => {
      // Curved handle over basket
      g.strokeStyle = '#fffdf6';
      g.lineWidth = 16;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(0, -48, 72, Math.PI * 1.05, -0.05);
      g.stroke();
      g.strokeStyle = bp.darkColor || '#2c1b47';
      g.lineWidth = 8;
      g.beginPath();
      g.arc(0, -48, 72, Math.PI * 1.05, -0.05);
      g.stroke();

      // Colorful candies peeking out top
      [
        [-38, -56, '#a64fd9', -0.35],
        [4, -64, '#f7c948', 0.15],
        [38, -54, '#ff5277', 0.4],
      ].forEach(([cx, cy, ccol, crot]) => {
        g.save();
        g.translate(Number(cx), Number(cy));
        g.rotate(Number(crot));
        const candy = new Path2D();
        rr(candy, -18, -10, 36, 20, 9);
        paper(g, candy, { fill: String(ccol), border: 5, shadow: false, lw: 2 });
        g.restore();
      });

      // Carved jack-o'-lantern body
      const pump = smooth([
        [-84, -40],
        [-100, 18],
        [-72, 74],
        [0, 86],
        [72, 74],
        [100, 18],
        [84, -40],
        [0, -50],
      ]);
      paper(g, pump, {
        fill: bp.baseColor || '#f27c22',
        border: 12,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'plain' : bp.texture, -105, -55, 210, 145, texD),
      });

      // Pumpkin ribs
      g.strokeStyle = 'rgba(130, 48, 12, 0.35)';
      g.lineWidth = 4;
      [-42, 42].forEach((rx) => {
        g.beginPath();
        g.moveTo(rx * 0.7, -46);
        g.quadraticCurveTo(rx * 1.15, 20, rx * 0.7, 80);
        g.stroke();
      });

      // Glowing jack-o'-lantern eyes & happy grin
      g.fillStyle = '#ffe875';
      [[-32, 4], [32, 4]].forEach(([ex, ey]) => {
        g.beginPath();
        g.moveTo(ex, ey - 16);
        g.lineTo(ex + 16, ey + 12);
        g.lineTo(ex - 16, ey + 12);
        g.closePath();
        g.fill();
      });
      const grin = new Path2D();
      grin.moveTo(-44, 28);
      grin.quadraticCurveTo(0, 64, 44, 28);
      grin.lineTo(30, 38);
      grin.lineTo(18, 28);
      grin.lineTo(0, 42);
      grin.lineTo(-18, 28);
      grin.lineTo(-30, 38);
      grin.closePath();
      g.fill(grin);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'pumpkin_basket',
      main,
      anchor: [705, 1020],
      head: false,
      fly: spr(340, 370, 170, 195, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -142, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (
    cut === 'pet_cat' ||
    cut === 'pet_dog' ||
    cut === 'pet_bunny' ||
    cut === 'pet_fox' ||
    cut === 'pet_owl' ||
    cut === 'pet_bear'
  ) {
    const isOwl = cut === 'pet_owl';
    const baseC = bp.baseColor || '#f4dec2';
    const darkC = bp.darkColor || '#c9a67d';
    const accentC = bp.accentColor || '#d9484f';
    const trimC = bp.trimColor || '#fffdf6';
    const isWitchStyle = bp.style === 'halloween';

    const drawPetEyesAndCheeks = (
      g: CanvasRenderingContext2D,
      ex: number,
      ey: number,
      cy: number,
      eyeCol = '#2a1924',
      irisCol = isWitchStyle ? '#f59e28' : '#4a2f24'
    ) => {
      [-1, 1].forEach((s) => {
        const rg = g.createRadialGradient(s * (ex + 12), cy, 2, s * (ex + 12), cy, 18);
        rg.addColorStop(0, 'rgba(244,132,142,0.58)');
        rg.addColorStop(1, 'rgba(244,132,142,0)');
        g.fillStyle = rg;
        g.beginPath();
        g.arc(s * (ex + 12), cy, 18, 0, TAU);
        g.fill();

        g.fillStyle = irisCol;
        g.beginPath();
        g.ellipse(s * ex, ey, 11, 13, 0, 0, TAU);
        g.fill();

        g.fillStyle = eyeCol;
        g.beginPath();
        g.ellipse(s * ex, ey + 1, 7.5, 9.5, 0, 0, TAU);
        g.fill();

        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(s * ex - 3.5, ey - 4.5, 4.2, 0, TAU);
        g.fill();
        g.beginPath();
        g.arc(s * ex + 3.2, ey + 4, 2, 0, TAU);
        g.fill();
      });
    };

    const sprH = cut === 'pet_bunny' ? 400 : isOwl ? 320 : 360;
    const sprOy = cut === 'pet_bunny' ? 235 : isOwl ? 165 : 200;

    const main = spr(360, sprH, 180, sprOy, (g) => {
      // Soft ground shadow for floor pets
      if (!isOwl) {
        g.fillStyle = 'rgba(90,60,40,0.16)';
        g.beginPath();
        g.ellipse(4, 122, 82, 16, 0, 0, TAU);
        g.fill();
      }

      if (cut === 'pet_cat') {
        // Curled kitty tail
        const tail = new Path2D();
        tail.moveTo(38, 92);
        tail.bezierCurveTo(118, 102, 134, 14, 92, -16);
        tail.bezierCurveTo(72, -30, 56, -8, 72, 12);
        tail.bezierCurveTo(96, 36, 86, 74, 34, 68);
        tail.closePath();
        paper(g, tail, {
          fill: baseC,
          border: 11,
          tex: (gg) => applyTexture(gg, bp.texture, 30, -35, 110, 145, texD),
        });
        g.save();
        g.clip(tail);
        g.fillStyle = trimC;
        g.beginPath();
        g.arc(82, -8, 22, 0, TAU);
        g.fill();
        g.restore();

        // Sitting body
        const body = new Path2D();
        body.moveTo(-42, 4);
        body.bezierCurveTo(-68, 42, -68, 108, -36, 114);
        body.quadraticCurveTo(0, 122, 36, 114);
        body.bezierCurveTo(68, 108, 68, 42, 42, 4);
        body.closePath();
        paper(g, body, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -75, -5, 150, 130, texD),
        });
        g.fillStyle = trimC;
        g.fill(ell(0, 62, 32, 40));

        // Front paws
        [-22, 22].forEach((px) => {
          const paw = ell(px, 106, 17, 11);
          paper(g, paw, { fill: trimC, border: 7, shadow: false, lw: 2.5 });
        });

        // Pointed kitty ears
        [-1, 1].forEach((s) => {
          const ear = new Path2D();
          ear.moveTo(s * 20, -90);
          ear.lineTo(s * 64, -142);
          ear.lineTo(s * 66, -70);
          ear.closePath();
          paper(g, ear, { fill: baseC, border: 11, lw: 3 });

          const inner = new Path2D();
          inner.moveTo(s * 30, -88);
          inner.lineTo(s * 56, -124);
          inner.lineTo(s * 58, -78);
          inner.closePath();
          paper(g, inner, { fill: '#f6a8b8', border: 3, shadow: false, lw: 1.8 });
        });

        // Head
        const head = ell(0, -48, 68, 56);
        paper(g, head, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -72, -110, 144, 116, texD),
        });
        drawPetEyesAndCheeks(g, 28, -50, -34, '#1b1120', isWitchStyle ? '#f7b731' : '#589c78');

        // Cute cat nose, mouth & whiskers
        g.fillStyle = '#f28b9c';
        g.beginPath();
        g.moveTo(-6, -34);
        g.lineTo(6, -34);
        g.lineTo(0, -27);
        g.closePath();
        g.fill();

        g.strokeStyle = '#46311f';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(0, -27);
        g.quadraticCurveTo(-7, -18, -14, -22);
        g.moveTo(0, -27);
        g.quadraticCurveTo(7, -18, 14, -22);
        g.stroke();

        g.strokeStyle = isWitchStyle ? 'rgba(255,235,200,0.65)' : 'rgba(90,62,42,0.5)';
        g.lineWidth = 2.2;
        [-1, 1].forEach((s) => {
          [-40, -32, -24].forEach((wy, wi) => {
            g.beginPath();
            g.moveTo(s * 42, wy);
            g.lineTo(s * 76, wy + (wi - 1) * 5);
            g.stroke();
          });
        });

        // Collar ribbon & bell/star charm
        const col = new Path2D();
        rr(col, -40, 2, 80, 16, 8);
        paper(g, col, { fill: accentC, border: 6, shadow: false, lw: 2.5 });
        bow(g, 0, 10, 20, accentC, 0);
        g.fillStyle = '#f7c948';
        g.fill(star5(0, 26, 9, 0));
      } else if (cut === 'pet_dog') {
        // Wagging puppy tail
        const tail = new Path2D();
        tail.moveTo(42, 84);
        tail.bezierCurveTo(106, 78, 124, 24, 98, 12);
        tail.bezierCurveTo(78, 4, 70, 34, 74, 52);
        tail.bezierCurveTo(68, 68, 48, 66, 36, 66);
        tail.closePath();
        paper(g, tail, { fill: darkC, border: 11, lw: 3 });

        // Sitting body
        const body = new Path2D();
        body.moveTo(-46, 2);
        body.bezierCurveTo(-70, 42, -68, 108, -36, 114);
        body.quadraticCurveTo(0, 122, 36, 114);
        body.bezierCurveTo(68, 108, 70, 42, 46, 2);
        body.closePath();
        paper(g, body, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -75, -5, 150, 130, texD),
        });
        g.fillStyle = trimC;
        g.fill(ell(0, 64, 34, 40));

        [-24, 24].forEach((px) => {
          paper(g, ell(px, 106, 18, 12), { fill: trimC, border: 7, shadow: false, lw: 2.5 });
        });

        // Head
        const head = ell(0, -46, 66, 56);
        paper(g, head, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -70, -108, 140, 116, texD),
        });

        // Floppy puppy ears
        [-1, 1].forEach((s) => {
          const ear = new Path2D();
          ear.moveTo(s * 48, -82);
          ear.bezierCurveTo(s * 92, -74, s * 102, -4, s * 78, 14);
          ear.bezierCurveTo(s * 54, 22, s * 46, -24, s * 48, -56);
          ear.closePath();
          paper(g, ear, { fill: darkC, border: 10, lw: 3 });
        });

        // Cream snout & rosy cheeks
        g.fillStyle = trimC;
        g.fill(ell(0, -24, 30, 20));
        drawPetEyesAndCheeks(g, 27, -54, -34, '#24140c', '#5e3920');

        // Puppy nose & happy tongue smile
        g.fillStyle = '#3a2218';
        g.fill(ell(0, -31, 11, 8));
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.beginPath();
        g.arc(-3, -33, 3, 0, TAU);
        g.fill();

        g.fillStyle = '#f27c8c';
        g.beginPath();
        g.ellipse(0, -11, 7.5, 9, 0, 0, TAU);
        g.fill();

        g.strokeStyle = '#3a2218';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(0, -23);
        g.lineTo(0, -17);
        g.moveTo(-14, -20);
        g.quadraticCurveTo(-6, -11, 0, -17);
        g.quadraticCurveTo(6, -11, 14, -20);
        g.stroke();

        // Collar + heart tag
        const col = new Path2D();
        rr(col, -42, 4, 84, 16, 8);
        paper(g, col, { fill: accentC, border: 6, shadow: false, lw: 2.5 });
        g.fillStyle = '#f7c948';
        g.fill(heart(0, 26, 12));
      } else if (cut === 'pet_bunny') {
        // Fluffy cotton tail
        paper(g, ell(58, 86, 25, 24), { fill: trimC, border: 10, lw: 3 });

        // Body
        const body = new Path2D();
        body.moveTo(-42, 6);
        body.bezierCurveTo(-68, 44, -66, 108, -34, 114);
        body.quadraticCurveTo(0, 122, 34, 114);
        body.bezierCurveTo(66, 108, 68, 44, 42, 6);
        body.closePath();
        paper(g, body, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -72, 0, 144, 125, texD),
        });
        g.fillStyle = trimC;
        g.fill(ell(0, 64, 34, 40));
        [-22, 22].forEach((px) => {
          paper(g, ell(px, 106, 17, 11), { fill: trimC, border: 7, shadow: false, lw: 2.5 });
        });

        // Tall bunny ears (left straight, right playfully bent)
        g.save();
        g.translate(-26, -88);
        g.rotate(-12 * RAD);
        const earL = ell(0, -56, 22, 62);
        paper(g, earL, { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(0, -54, 11, 44), { fill: '#f8b4c4', border: 3, shadow: false, lw: 1.8 });
        g.restore();

        g.save();
        g.translate(28, -86);
        g.rotate(26 * RAD);
        const earR = ell(0, -54, 22, 60);
        paper(g, earR, { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(0, -52, 11, 42), { fill: '#f8b4c4', border: 3, shadow: false, lw: 1.8 });
        g.restore();

        // Bunny head
        const head = ell(0, -46, 65, 54);
        paper(g, head, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -68, -104, 136, 112, texD),
        });
        drawPetEyesAndCheeks(g, 26, -50, -34, '#2a1820', '#703d52');

        g.fillStyle = '#f28b9c';
        g.fill(ell(0, -32, 8, 6));
        g.strokeStyle = '#5a3a42';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(0, -26);
        g.quadraticCurveTo(-7, -18, -13, -21);
        g.moveTo(0, -26);
        g.quadraticCurveTo(7, -18, 13, -21);
        g.stroke();

        // Ear bow + collar bow
        bow(g, -40, -96, 19, accentC, -20);
        const col = new Path2D();
        rr(col, -38, 4, 76, 15, 7);
        paper(g, col, { fill: accentC, border: 6, shadow: false, lw: 2.5 });
        bow(g, 0, 12, 20, accentC, 0);
      } else if (cut === 'pet_fox') {
        // Lush curled bushy fox tail
        const tail = new Path2D();
        tail.moveTo(34, 96);
        tail.bezierCurveTo(132, 114, 156, 20, 108, -28);
        tail.bezierCurveTo(84, -46, 56, -24, 74, 6);
        tail.bezierCurveTo(96, 36, 86, 76, 34, 68);
        tail.closePath();
        paper(g, tail, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, 30, -45, 130, 160, texD),
        });
        g.save();
        g.clip(tail);
        g.fillStyle = trimC;
        g.beginPath();
        g.arc(94, -14, 30, 0, TAU);
        g.fill();
        g.restore();

        // Fox body
        const body = new Path2D();
        body.moveTo(-40, 2);
        body.bezierCurveTo(-64, 42, -62, 108, -32, 114);
        body.quadraticCurveTo(0, 122, 32, 114);
        body.bezierCurveTo(62, 108, 64, 42, 40, 2);
        body.closePath();
        paper(g, body, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -68, -4, 136, 128, texD),
        });

        // Fluffy cream chest ruff
        const ruff = new Path2D();
        ruff.moveTo(-42, 4);
        ruff.quadraticCurveTo(-24, 54, 0, 74);
        ruff.quadraticCurveTo(24, 54, 42, 4);
        ruff.closePath();
        paper(g, ruff, { fill: trimC, border: 6, shadow: false, lw: 2.4 });

        // Dark fox paws
        [-22, 22].forEach((px) => {
          paper(g, ell(px, 106, 16, 11), { fill: darkC, border: 7, shadow: false, lw: 2.5 });
        });

        // Tall fox ears
        [-1, 1].forEach((s) => {
          const ear = new Path2D();
          ear.moveTo(s * 22, -88);
          ear.lineTo(s * 68, -148);
          ear.lineTo(s * 70, -64);
          ear.closePath();
          paper(g, ear, { fill: baseC, border: 11, lw: 3 });
          g.save();
          g.clip(ear);
          g.fillStyle = darkC;
          g.fillRect(s > 0 ? 46 : -74, -154, 30, 38);
          g.restore();

          const inner = new Path2D();
          inner.moveTo(s * 32, -86);
          inner.lineTo(s * 56, -124);
          inner.lineTo(s * 58, -74);
          inner.closePath();
          paper(g, inner, { fill: trimC, border: 3, shadow: false, lw: 1.8 });
        });

        // Fox head with fluffy cheeks
        const head = smooth([
          [0, -96],
          [56, -80],
          [80, -34],
          [48, -6],
          [0, 6],
          [-48, -6],
          [-80, -34],
          [-56, -80],
        ]);
        paper(g, head, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -82, -102, 164, 112, texD),
        });
        g.save();
        g.clip(head);
        [-1, 1].forEach((s) => {
          g.fillStyle = trimC;
          g.beginPath();
          g.ellipse(s * 42, -10, 42, 24, s * -0.25, 0, TAU);
          g.fill();
        });
        g.restore();

        drawPetEyesAndCheeks(g, 28, -48, -28, '#26140c', '#8c4c1c');

        g.fillStyle = '#2d1c16';
        g.fill(ell(0, -18, 9, 7));
        g.strokeStyle = '#3d261c';
        g.lineWidth = 2.8;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-12, -12);
        g.quadraticCurveTo(0, -3, 12, -12);
        g.stroke();

        // Cozy forest bow/scarf at neck
        const col = new Path2D();
        rr(col, -38, 2, 76, 15, 7);
        paper(g, col, { fill: accentC, border: 6, shadow: false, lw: 2.5 });
        bow(g, 0, 10, 20, accentC, 0);
      } else if (cut === 'pet_owl') {
        // Spread cute owl wings
        [-1, 1].forEach((s) => {
          const wing = new Path2D();
          wing.moveTo(s * 48, -8);
          wing.bezierCurveTo(s * 124, -22, s * 138, 36, s * 96, 62);
          wing.bezierCurveTo(s * 72, 74, s * 54, 48, s * 48, 26);
          wing.closePath();
          paper(g, wing, {
            fill: darkC,
            border: 11,
            tex: (gg) => applyTexture(gg, bp.texture, s > 0 ? 44 : -140, -26, 98, 102, texD),
          });
        });

        // Cute ear tufts
        [-1, 1].forEach((s) => {
          const tuft = new Path2D();
          tuft.moveTo(s * 26, -68);
          tuft.lineTo(s * 62, -102);
          tuft.lineTo(s * 54, -52);
          tuft.closePath();
          paper(g, tuft, { fill: darkC, border: 9, lw: 2.8 });
        });

        // Plump oval owl body
        const body = ell(0, 0, 68, 76);
        paper(g, body, {
          fill: baseC,
          border: 13,
          tex: (gg) => applyTexture(gg, bp.texture, -72, -80, 144, 160, texD),
        });

        // Cream belly patch with scalloped feather marks
        const belly = ell(0, 32, 46, 40);
        paper(g, belly, { fill: trimC, border: 5, shadow: false, lw: 2 });
        g.strokeStyle = darkC;
        g.globalAlpha *= 0.45;
        g.lineWidth = 2.6;
        [18, 34, 50].forEach((fy, ri) => {
          [-18 + (ri % 2) * 8, 6 + (ri % 2) * 8].forEach((fx) => {
            g.beginPath();
            g.arc(fx, fy, 9, 0.15 * Math.PI, 0.85 * Math.PI);
            g.stroke();
          });
        });
        g.globalAlpha /= 0.45;

        // Big owl eye discs
        [-26, 26].forEach((ox) => {
          paper(g, ell(ox, -24, 24, 24), { fill: trimC, border: 6, shadow: false, lw: 2.2 });
        });
        drawPetEyesAndCheeks(g, 26, -24, -2, '#1f1428', accentC);

        // Golden owl beak
        const beak = new Path2D();
        beak.moveTo(-9, -18);
        beak.lineTo(9, -18);
        beak.lineTo(0, -3);
        beak.closePath();
        paper(g, beak, { fill: '#f2b134', border: 4, shadow: false, lw: 2 });

        // Little feet & tiny bow/star
        [-22, 22].forEach((fx) => {
          paper(g, ell(fx, 76, 13, 8), { fill: '#f2b134', border: 5, shadow: false, lw: 2 });
        });
        bow(g, 0, -68, 17, accentC, 0);
      } else {
        // pet_bear
        // Sitting bear legs/paws
        [-44, 44].forEach((lx) => {
          const leg = ell(lx, 98, 22, 18);
          paper(g, leg, { fill: darkC, border: 9, lw: 2.6 });
          g.fillStyle = trimC;
          g.fill(ell(lx, 99, 11, 9));
        });

        // Chubby bear body
        const body = ell(0, 56, 62, 58);
        paper(g, body, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -66, -4, 132, 122, texD),
        });
        const tummy = ell(0, 62, 36, 36);
        paper(g, tummy, { fill: trimC, border: 5, shadow: false, lw: 2 });
        g.strokeStyle = 'rgba(130,85,55,0.4)';
        g.lineWidth = 2.2;
        g.setLineDash([5, 5]);
        g.stroke(ell(0, 62, 30, 30));
        g.setLineDash([]);

        // Bear arms
        [-48, 48].forEach((ax) => {
          const arm = ell(ax, 42, 18, 28);
          paper(g, arm, { fill: baseC, border: 9, lw: 2.6 });
        });

        // Round teddy ears
        [-1, 1].forEach((s) => {
          paper(g, ell(s * 54, -92, 24, 23), { fill: baseC, border: 10, lw: 3 });
          paper(g, ell(s * 54, -92, 12, 12), { fill: trimC, border: 3, shadow: false, lw: 1.8 });
        });

        // Bear head
        const head = ell(0, -44, 70, 58);
        paper(g, head, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -74, -106, 148, 120, texD),
        });
        g.fillStyle = trimC;
        g.fill(ell(0, -24, 30, 22));
        drawPetEyesAndCheeks(g, 28, -52, -32, '#24140c', '#4a2b18');

        g.fillStyle = '#4a2b18';
        g.fill(ell(0, -31, 10, 7.5));
        g.strokeStyle = '#4a2b18';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(0, -24);
        g.lineTo(0, -17);
        g.moveTo(-12, -18);
        g.quadraticCurveTo(0, -10, 12, -18);
        g.stroke();

        bow(g, 0, 12, 22, accentC, 0);
      }
    });

    const anchor: [number, number] = isOwl ? [772, 920] : [778, 1445];
    return {
      id: bp.id,
      name: bp.name,
      type: cut,
      main,
      anchor,
      head: false,
      fly: spr(380, sprH + 40, 190, sprOy + 20, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, isOwl ? -92 : -152, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'heart_bag') {
    const main = spr(320, 360, 160, 180, (g) => {
      g.strokeStyle = bp.accentColor || '#f7c948';
      g.lineWidth = 8;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-48, -42);
      g.quadraticCurveTo(-20, -148, 38, -148);
      g.stroke();
      const body = heart(0, -12, 82);
      paper(g, body, {
        fill: bp.baseColor,
        border: 12,
        tex: (gg) => applyTexture(gg, bp.texture, -95, -90, 190, 180, texD),
      });
      stitch(g, [[-56, -24], [0, 62], [56, -24]], 'rgba(255,250,240,0.65)');
      bow(g, 0, -34, 24, bp.accentColor, 0);
      g.fillStyle = bp.trimColor;
      g.fill(star5(0, 16, 12, 0.2));
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'heart_bag',
      main,
      anchor: [708, 1020],
      head: false,
      fly: spr(340, 380, 170, 195, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -135, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'space_pack') {
    const main = spr(520, 480, 260, 240, (g) => {
      // Twin rocket thrusters & flames
      [-1, 1].forEach((s) => {
        const tank = new Path2D();
        rr(tank, s * 68 - 34, -92, 68, 188, 30);
        paper(g, tank, {
          fill: bp.baseColor,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'satin' : bp.texture, s * 68 - 38, -96, 76, 196, texD),
        });
        const cap = new Path2D();
        rr(cap, s * 68 - 28, -92, 56, 36, 18);
        paper(g, cap, { fill: bp.accentColor, border: 6, shadow: false, lw: 2.4 });
        const flame = new Path2D();
        flame.moveTo(s * 68 - 20, 98);
        flame.quadraticCurveTo(s * 68, 164, s * 68 + 20, 98);
        flame.closePath();
        paper(g, flame, { fill: '#ff8a3d', border: 5, shadow: false, lw: 2 });
        g.fillStyle = '#ffe066';
        g.beginPath();
        g.moveTo(s * 68 - 10, 98);
        g.quadraticCurveTo(s * 68, 138, s * 68 + 10, 98);
        g.closePath();
        g.fill();
      });
      const centerBox = new Path2D();
      rr(centerBox, -58, -74, 116, 148, 22);
      paper(g, centerBox, { fill: bp.darkColor, border: 10, lw: 3 });
      g.fillStyle = bp.trimColor;
      g.fill(star5(0, -10, 22, 0.2));
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'space_pack',
      main,
      anchor: [540, 895],
      head: false,
      behind: true,
      fly: spr(540, 500, 270, 250, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -145, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'gold_mic') {
    const main = spr(260, 340, 130, 185, (g) => {
      g.save();
      g.rotate(-22 * RAD);
      const handle = new Path2D();
      handle.moveTo(-14, -22);
      handle.lineTo(14, -22);
      handle.lineTo(9, 110);
      handle.quadraticCurveTo(0, 122, -9, 110);
      handle.closePath();
      paper(g, handle, { fill: bp.darkColor || '#c77f1d', border: 10, lw: 3 });

      const ring = new Path2D();
      rr(ring, -19, -32, 38, 16, 7);
      paper(g, ring, { fill: bp.accentColor || '#ff5277', border: 5, shadow: false, lw: 2 });

      const head = ell(0, -68, 38, 38);
      paper(g, head, {
        fill: bp.baseColor || '#f7c948',
        border: 11,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'sequin' : bp.texture, -42, -110, 84, 84, texD),
      });
      g.strokeStyle = 'rgba(255,255,255,0.5)';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(-34, -68);
      g.lineTo(34, -68);
      g.stroke();
      g.fillStyle = '#fffdf6';
      g.fill(star5(18, -86, 12, 0.25));
      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'gold_mic',
      main,
      anchor: [702, 990],
      head: false,
      fly: spr(280, 360, 140, 195, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -140, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'spell_book') {
    const main = spr(320, 320, 160, 160, (g) => {
      g.save();
      g.rotate(-12 * RAD);
      const pages = new Path2D();
      rr(pages, -64, -76, 134, 158, 12);
      paper(g, pages, { fill: '#faf0dc', border: 9, lw: 3 });

      const cover = new Path2D();
      rr(cover, -72, -84, 132, 160, 14);
      paper(g, cover, {
        fill: bp.baseColor || '#582c82',
        border: 12,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'velvet' : bp.texture, -78, -90, 144, 172, texD),
      });
      const spine = new Path2D();
      rr(spine, -72, -84, 24, 160, 10);
      paper(g, spine, { fill: bp.darkColor || '#2f144d', border: 5, shadow: false, lw: 2 });

      g.strokeStyle = bp.accentColor || '#f7c948';
      g.lineWidth = 4;
      const innerRect = new Path2D();
      rr(innerRect, -38, -68, 86, 128, 8);
      g.stroke(innerRect);
      g.fillStyle = bp.accentColor || '#f7c948';
      g.fill(star5(5, -8, 24, 0.2));
      g.fillStyle = bp.trimColor || '#ff80ab';
      g.fill(ell(5, -8, 9, 9));
      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'spell_book',
      main,
      anchor: [704, 1005],
      head: false,
      fly: spr(340, 350, 170, 175, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -125, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'party_mask') {
    const main = spr(520, 260, 260, 130, (g) => {
      // Feathers on right side
      [-15, 5, 25].forEach((deg, idx) => {
        g.save();
        g.translate(158, -14);
        g.rotate(deg * RAD);
        const f = ell(0, -48, 16, 46);
        paper(g, f, { fill: idx === 1 ? bp.accentColor : bp.trimColor, border: 6, shadow: false, lw: 2 });
        g.restore();
      });
      const mask = new Path2D();
      mask.moveTo(-188, 18);
      mask.bezierCurveTo(-194, -50, -76, -54, 0, -18);
      mask.bezierCurveTo(76, -54, 194, -50, 188, 18);
      mask.bezierCurveTo(160, 74, 48, 66, 0, 22);
      mask.bezierCurveTo(-48, 66, -160, 74, -188, 18);
      mask.closePath();
      paper(g, mask, {
        fill: bp.baseColor,
        border: 11,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'sequin' : bp.texture, -200, -60, 400, 135, texD),
      });
      // Eye cutouts filled softly translucent cream/skin
      [-86, 86].forEach((ex) => {
        g.fillStyle = '#fff5ea';
        g.beginPath();
        g.ellipse(ex, 16, 40, 24, ex < 0 ? -0.14 : 0.14, 0, TAU);
        g.fill();
        g.strokeStyle = bp.accentColor || '#f7c948';
        g.lineWidth = 5;
        g.stroke();
      });
      g.fillStyle = bp.accentColor || '#f7c948';
      g.fill(star5(0, -14, 14, 0));
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'party_mask',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(540, 290, 270, 145, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -68, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'party_hat') {
    const main = spr(620, 560, 310, 460, (g) => {
      const cone = new Path2D();
      cone.moveTo(-124, -124);
      cone.lineTo(0, -372);
      cone.lineTo(124, -124);
      cone.quadraticCurveTo(0, -96, -124, -124);
      cone.closePath();
      paper(g, cone, {
        fill: bp.baseColor,
        border: 14,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'dots' : bp.texture, -135, -380, 270, 285, texD),
      });
      // Pompoms along base brim
      for (let i = -3; i <= 3; i++) {
        paper(g, ell(i * 38, -118 + Math.abs(i) * 3, 18, 17), {
          fill: i % 2 === 0 ? bp.accentColor : bp.trimColor,
          border: 5,
          shadow: false,
          lw: 2,
        });
      }
      // Birthday candle on tip
      const candle = new Path2D();
      rr(candle, -12, -424, 24, 56, 7);
      paper(g, candle, { fill: '#fffdf6', border: 7, shadow: false, lw: 2.5 });
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(-10, -404);
      g.lineTo(10, -392);
      g.moveTo(-10, -384);
      g.lineTo(10, -372);
      g.stroke();
      const flame = new Path2D();
      flame.moveTo(0, -456);
      flame.bezierCurveTo(16, -438, 14, -422, 0, -422);
      flame.bezierCurveTo(-14, -422, -16, -438, 0, -456);
      flame.closePath();
      paper(g, flame, { fill: '#ffae2b', border: 4, shadow: false, lw: 1.8 });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(640, 600, 320, 490, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -472, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'unicorn_tiara') {
    const main = spr(680, 540, 340, 430, (g) => {
      const band = new Path2D();
      band.moveTo(-212, -140);
      band.quadraticCurveTo(0, -230, 212, -140);
      band.lineTo(212, -112);
      band.quadraticCurveTo(0, -202, -212, -112);
      band.closePath();
      paper(g, band, { fill: bp.baseColor, border: 8, lw: 3 });

      [-1, 1].forEach((s) => {
        const ear = new Path2D();
        ear.moveTo(s * 66, -184);
        ear.lineTo(s * 124, -274);
        ear.lineTo(s * 144, -158);
        ear.closePath();
        paper(g, ear, { fill: bp.trimColor || '#fffdf6', border: 9, lw: 2.8 });
        g.fillStyle = '#f8a8c4';
        g.beginPath();
        g.moveTo(s * 82, -184);
        g.lineTo(s * 116, -242);
        g.lineTo(s * 126, -172);
        g.closePath();
        g.fill();
      });

      // Spiral golden horn
      const horn = new Path2D();
      horn.moveTo(-26, -186);
      horn.lineTo(0, -346);
      horn.lineTo(26, -186);
      horn.closePath();
      paper(g, horn, { fill: bp.accentColor || '#f7c948', border: 10, lw: 3 });
      g.strokeStyle = 'rgba(255,253,246,0.75)';
      g.lineWidth = 4;
      for (let hy = -214; hy >= -304; hy -= 28) {
        const w = ((hy + 346) / 160) * 20;
        g.beginPath();
        g.moveTo(-w, hy);
        g.lineTo(w, hy - 8);
        g.stroke();
      }

      // Pastel roses around horn base
      [[-58, -182, '#ff9db5'], [0, -188, '#7fd8be'], [58, -182, '#c5a3ff']].forEach(([fx, fy, fcol]) => {
        paper(g, ell(Number(fx), Number(fy), 22, 20), { fill: String(fcol), border: 5, shadow: false, lw: 2 });
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'unicorn_tiara',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(700, 580, 350, 460, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -365, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'fairy_wings' || cut === 'angel_wings') {
    const isAngel = cut === 'angel_wings';
    const main = spr(920, 760, 460, 380, (g) => {
      [-1, 1].forEach((s) => {
        if (isAngel) {
          const upper = new Path2D();
          upper.moveTo(s * 24, -40);
          upper.bezierCurveTo(s * 160, -250, s * 390, -240, s * 410, -80);
          upper.bezierCurveTo(s * 390, 20, s * 250, 70, s * 44, 50);
          upper.closePath();
          paper(g, upper, {
            fill: bp.baseColor || '#fffdf6',
            border: 14,
            tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'satin' : bp.texture, s > 0 ? 15 : -420, -260, 405, 340, texD),
          });
          // Feather scallop lines
          g.strokeStyle = bp.accentColor || '#f7c948';
          g.lineWidth = 4;
          [-120, -40, 35].forEach((fy, fi) => {
            g.beginPath();
            g.moveTo(s * (80 + fi * 12), fy);
            g.quadraticCurveTo(s * (210 + fi * 20), fy - 18, s * (350 - fi * 30), fy + 16);
            g.stroke();
          });
        } else {
          // Top butterfly wing
          const topW = new Path2D();
          topW.moveTo(s * 18, -20);
          topW.bezierCurveTo(s * 160, -280, s * 400, -250, s * 390, -80);
          topW.bezierCurveTo(s * 370, 40, s * 190, 40, s * 24, 18);
          topW.closePath();
          paper(g, topW, {
            fill: bp.baseColor,
            border: 13,
            tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'spark' : bp.texture, s > 0 ? 10 : -410, -285, 400, 340, texD),
          });
          // Bottom wing
          const botW = new Path2D();
          botW.moveTo(s * 22, 16);
          botW.bezierCurveTo(s * 210, 12, s * 340, 120, s * 280, 240);
          botW.bezierCurveTo(s * 210, 310, s * 80, 220, s * 20, 74);
          botW.closePath();
          paper(g, botW, {
            fill: bp.accentColor,
            border: 12,
            tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'spark' : bp.texture, s > 0 ? 10 : -350, 10, 350, 290, texD),
          });
          g.fillStyle = 'rgba(255,255,255,0.65)';
          g.fill(star5(s * 240, -100, 20, 0.2));
          g.fill(ell(s * 185, 145, 22, 16));
        }
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: cut,
      main,
      anchor: [540, 880],
      head: false,
      behind: true,
      fly: spr(760, 640, 380, 320, (g) => {
        ds(g, main, 0, 0, { scale: 0.78 });
        tab(g, 0, -230, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'hero_cape') {
    const main = spr(720, 860, 360, 120, (g) => {
      const cape = new Path2D();
      cape.moveTo(-110, -28);
      cape.bezierCurveTo(-180, 240, -260, 540, -280, 680);
      cape.quadraticCurveTo(-140, 640, 0, 695);
      cape.quadraticCurveTo(140, 640, 280, 680);
      cape.bezierCurveTo(260, 540, 180, 240, 110, -28);
      cape.closePath();
      paper(g, cape, {
        fill: bp.baseColor,
        border: 14,
        tex: (gg) => applyTexture(gg, bp.texture, -290, -35, 580, 740, texD),
      });
      // Golden emblem on back
      g.fillStyle = bp.accentColor || '#f7c948';
      g.fill(star5(0, 220, 48, 0.2));
      [-92, 92].forEach((cx) => {
        paper(g, ell(cx, -14, 18, 18), { fill: bp.accentColor || '#f7c948', border: 5, shadow: false, lw: 2 });
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hero_cape',
      main,
      anchor: [540, 800],
      head: false,
      behind: true,
      fly: spr(620, 720, 310, 110, (g) => {
        ds(g, main, 0, 0, { scale: 0.78 });
        tab(g, 0, -45, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'magic_wand') {
    const main = spr(320, 420, 160, 240, (g) => {
      g.save();
      g.rotate(-24 * RAD);
      const stick = new Path2D();
      rr(stick, -8, -110, 16, 236, 7);
      paper(g, stick, { fill: '#fff3d6', border: 7, lw: 2.5 });
      bow(g, 0, -90, 24, bp.accentColor, 0);
      const st = star5(0, -140, 52, 0.2);
      paper(g, st, {
        fill: bp.baseColor || '#f7c948',
        border: 10,
        tex: (gg) => applyTexture(gg, 'spark', -58, -198, 116, 116, texD),
      });
      g.fillStyle = bp.trimColor || '#ff80ab';
      g.fill(heart(0, -138, 15));
      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'magic_wand',
      main,
      anchor: [702, 1005],
      head: false,
      fly: spr(340, 440, 170, 250, (g) => {
        ds(g, main, 0, 0);
        tab(g, -40, -185, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'hero_shield') {
    const main = spr(340, 340, 170, 170, (g) => {
      paper(g, ell(0, 0, 118, 118), { fill: bp.baseColor, border: 12 });
      paper(g, ell(0, 0, 86, 86), { fill: bp.trimColor || '#fffdf6', border: 6, shadow: false, lw: 2 });
      paper(g, ell(0, 0, 56, 56), { fill: bp.darkColor || '#264b9e', border: 6, shadow: false, lw: 2 });
      g.fillStyle = bp.accentColor || '#f7c948';
      g.fill(star5(0, 0, 40, 0.2));
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hero_shield',
      main,
      anchor: [706, 995],
      head: false,
      fly: spr(360, 360, 180, 180, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -135, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'straw_hat') {
    const main = spr(840, 560, 420, 430, (g) => {
      const brim = ell(0, -96, 336, 74);
      paper(g, brim, {
        fill: bp.baseColor || '#ebd08e',
        border: 14,
        tex: (gg) => applyTexture(gg, 'knit', -340, -175, 680, 160, texD),
      });
      const crown = new Path2D();
      rr(crown, -176, -276, 352, 180, 42);
      paper(g, crown, {
        fill: bp.baseColor || '#ebd08e',
        border: 14,
        tex: (gg) => applyTexture(gg, 'knit', -182, -280, 364, 190, texD),
      });
      const band = new Path2D();
      rr(band, -178, -132, 356, 32, 10);
      paper(g, band, { fill: bp.accentColor || '#d9484f', border: 6, shadow: false, lw: 2.5 });
      // Patchwork squares & ribbons
      const patch = new Path2D();
      rr(patch, 52, -220, 56, 48, 8);
      paper(g, patch, { fill: bp.trimColor || '#4d8ab3', border: 4, shadow: false, lw: 2 });
      bow(g, -132, -116, 26, bp.accentColor || '#d9484f', -12);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(860, 590, 430, 450, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -320, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'ice_cream_prop' || cut === 'lollipop_prop') {
    const isLolly = cut === 'lollipop_prop';
    const main = spr(280, 360, 140, 190, (g) => {
      g.save();
      g.rotate(-14 * RAD);
      if (isLolly) {
        const stick = new Path2D();
        rr(stick, -7, -18, 14, 145, 7);
        paper(g, stick, { fill: '#fffdf6', border: 6, lw: 2 });
        const disc = ell(0, -68, 66, 66);
        paper(g, disc, {
          fill: bp.baseColor,
          border: 11,
          tex: (gg) => applyTexture(gg, 'rainbow', -70, -138, 140, 140, texD),
        });
        g.strokeStyle = 'rgba(255,255,255,0.6)';
        g.lineWidth = 6;
        g.beginPath();
        for (let a = 0; a < Math.PI * 5; a += 0.25) {
          const r = a * 3.5;
          const x = Math.cos(a) * r;
          const y = -68 + Math.sin(a) * r;
          if (a === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
        bow(g, 0, 6, 20, bp.accentColor, 0);
      } else {
        const cone = new Path2D();
        cone.moveTo(-40, -18);
        cone.lineTo(0, 118);
        cone.lineTo(40, -18);
        cone.closePath();
        paper(g, cone, { fill: '#e0ad6b', border: 10, tex: (gg) => applyTexture(gg, 'knit', -44, -22, 88, 145, texD) });
        paper(g, ell(-16, -42, 34, 32), { fill: bp.baseColor, border: 8, lw: 2.5 });
        paper(g, ell(18, -38, 32, 30), { fill: bp.accentColor, border: 8, lw: 2.5 });
        paper(g, ell(0, -72, 34, 30), { fill: bp.trimColor || '#fff5d6', border: 8, lw: 2.5 });
        paper(g, ell(4, -104, 12, 12), { fill: '#d9484f', border: 4, shadow: false, lw: 2 });
      }
      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: cut,
      main,
      anchor: [702, 995],
      head: false,
      fly: spr(300, 380, 150, 200, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -150, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'balloon_bunch') {
    const main = spr(440, 620, 220, 440, (g) => {
      g.strokeStyle = 'rgba(130,90,60,0.65)';
      g.lineWidth = 4;
      [[-76, -240], [0, -285], [76, -230]].forEach(([bx, by]) => {
        g.beginPath();
        g.moveTo(0, 20);
        g.quadraticCurveTo(bx * 0.4, (by + 20) * 0.5, bx, by + 56);
        g.stroke();
      });
      [
        [-76, -240, bp.baseColor],
        [76, -230, bp.accentColor],
        [0, -285, bp.trimColor || '#f7c948'],
      ].forEach(([bx, by, bcol]) => {
        const b = ell(Number(bx), Number(by), 54, 66);
        paper(g, b, { fill: String(bcol), border: 10, lw: 3 });
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.beginPath();
        g.ellipse(Number(bx) - 18, Number(by) - 24, 10, 20, 0.3, 0, TAU);
        g.fill();
      });
      bow(g, 0, 18, 22, bp.accentColor, 0);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'balloon_bunch',
      main,
      anchor: [702, 995],
      head: false,
      fly: spr(460, 640, 230, 450, (g) => {
        ds(g, main, 0, 0, { scale: 0.78 });
        tab(g, 0, -295, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'camera_prop') {
    const main = spr(320, 280, 160, 140, (g) => {
      const body = new Path2D();
      rr(body, -74, -46, 148, 100, 20);
      paper(g, body, { fill: bp.baseColor, border: 11, lw: 3 });
      const top = new Path2D();
      rr(top, -38, -64, 76, 22, 8);
      paper(g, top, { fill: bp.accentColor, border: 6, shadow: false, lw: 2 });
      paper(g, ell(4, 6, 36, 36), { fill: '#f6ecd8', border: 8, shadow: false, lw: 2.5 });
      paper(g, ell(4, 6, 24, 24), { fill: bp.darkColor || '#384664', border: 4, shadow: false, lw: 2 });
      g.fillStyle = 'rgba(255,255,255,0.75)';
      g.beginPath();
      g.arc(-4, -2, 7, 0, TAU);
      g.fill();
      paper(g, ell(-48, -22, 10, 10), { fill: '#ffe066', border: 3, shadow: false, lw: 1.5 });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'camera_prop',
      main,
      anchor: [702, 1005],
      head: false,
      fly: spr(340, 300, 170, 150, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -90, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'mermaid_tiara') {
    const main = spr(620, 420, 310, 320, (g) => {
      const band = new Path2D();
      band.moveTo(-190, -138);
      band.quadraticCurveTo(0, -210, 190, -138);
      band.lineTo(190, -114);
      band.quadraticCurveTo(0, -186, -190, -114);
      band.closePath();
      paper(g, band, { fill: bp.accentColor || '#f7c948', border: 8, lw: 3 });
      // Central seashell & pearls
      const shell = new Path2D();
      shell.moveTo(-48, -172);
      shell.bezierCurveTo(-56, -242, 0, -264, 0, -264);
      shell.bezierCurveTo(0, -264, 56, -242, 48, -172);
      shell.closePath();
      paper(g, shell, {
        fill: bp.baseColor || '#7ae2d6',
        border: 10,
        tex: (gg) => applyTexture(gg, 'mermaid_scale', -54, -268, 108, 102, texD),
      });
      [-76, -40, 0, 40, 76].forEach((px, i) => {
        paper(g, ell(px, -176 - (i === 2 ? 10 : 0), 11, 11), { fill: '#fffdf6', border: 4, shadow: false, lw: 1.8 });
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'crown',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(640, 460, 320, 350, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -295, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (
    cut === 'pet_bird' ||
    cut === 'pet_fish' ||
    cut === 'pet_turtle' ||
    cut === 'pet_ladybug' ||
    cut === 'pet_bee' ||
    cut === 'pet_dino' ||
    cut === 'pet_unicorn' ||
    cut === 'pet_panda' ||
    cut === 'pet_poodle' ||
    cut === 'pet_dragon' ||
    cut === 'pet_octopus' ||
    cut === 'pet_capybara' ||
    cut === 'pet_axolotl' ||
    cut === 'pet_penguin' ||
    cut === 'pet_hamster' ||
    cut === 'pet_frog'
  ) {
    const isFlying = cut === 'pet_bird' || cut === 'pet_bee' || cut === 'pet_dragon' || cut === 'pet_octopus';
    const baseC = bp.baseColor || '#69b8f5';
    const darkC = bp.darkColor || '#3c7ec2';
    const accentC = bp.accentColor || '#f7c948';
    const trimC = bp.trimColor || '#fffdf6';

    const drawCuteEyes = (g: CanvasRenderingContext2D, ex: number, ey: number, cy: number) => {
      [-1, 1].forEach((s) => {
        g.fillStyle = 'rgba(244,132,142,0.52)';
        g.beginPath();
        g.arc(s * (ex + 10), cy, 12, 0, TAU);
        g.fill();
        g.fillStyle = '#221828';
        g.beginPath();
        g.ellipse(s * ex, ey, 9.5, 11, 0, 0, TAU);
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(s * ex - 3, ey - 4, 3.6, 0, TAU);
        g.fill();
      });
    };

    const main = spr(360, 340, 180, 185, (g) => {
      if (!isFlying) {
        g.fillStyle = 'rgba(90,60,40,0.16)';
        g.beginPath();
        g.ellipse(4, 118, 78, 15, 0, 0, TAU);
        g.fill();
      }

      if (cut === 'pet_bird') {
        const tail = new Path2D();
        tail.moveTo(36, 10);
        tail.lineTo(96, -24);
        tail.lineTo(84, 34);
        tail.closePath();
        paper(g, tail, { fill: darkC, border: 8, lw: 2.5 });
        const body = ell(-6, 10, 56, 48);
        paper(g, body, { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(-12, 22, 32, 26), { fill: trimC, border: 4, shadow: false, lw: 2 });
        const wing = ell(16, 4, 32, 20);
        paper(g, wing, { fill: darkC, border: 7, lw: 2.5 });
        drawCuteEyes(g, 20, -4, 8);
        const beak = new Path2D();
        beak.moveTo(-48, -2);
        beak.lineTo(-74, 6);
        beak.lineTo(-46, 14);
        beak.closePath();
        paper(g, beak, { fill: '#f7b731', border: 5, shadow: false, lw: 2 });
        bow(g, -6, -42, 16, accentC, -10);
      } else if (cut === 'pet_bee') {
        [-1, 1].forEach((s) => {
          const wing = ell(s * 34, -46, 30, 22);
          paper(g, wing, { fill: '#e6f7ff', border: 7, lw: 2.2 });
        });
        const body = ell(0, 6, 56, 44);
        paper(g, body, { fill: '#f7c948', border: 11, lw: 3 });
        g.save();
        g.clip(body);
        g.fillStyle = '#3b2618';
        g.fillRect(-10, -40, 18, 92);
        g.fillRect(22, -40, 18, 92);
        g.restore();
        drawCuteEyes(g, 18, -4, 12);
        g.strokeStyle = '#3b2618';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(0, 12, 8, 0.1 * Math.PI, 0.9 * Math.PI);
        g.stroke();
      } else if (cut === 'pet_fish') {
        const bowl = ell(0, 26, 76, 68);
        paper(g, bowl, { fill: 'rgba(218,246,255,0.85)', border: 11, lw: 3 });
        g.save();
        g.clip(bowl);
        g.fillStyle = 'rgba(116,214,247,0.55)';
        g.fillRect(-85, 8, 170, 95);
        g.restore();
        const rim = new Path2D();
        rr(rim, -44, -44, 88, 18, 9);
        paper(g, rim, { fill: '#c8f0ff', border: 7, lw: 2.5 });
        const tail = new Path2D();
        tail.moveTo(22, 34);
        tail.lineTo(48, 18);
        tail.lineTo(44, 50);
        tail.closePath();
        paper(g, tail, { fill: '#ff9642', border: 4, shadow: false, lw: 2 });
        paper(g, ell(-4, 34, 30, 22), { fill: baseC || '#ff7b29', border: 6, shadow: false, lw: 2.2 });
        g.fillStyle = '#1b141c';
        g.beginPath();
        g.arc(-16, 28, 4.5, 0, TAU);
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(-18, 26, 2, 0, TAU);
        g.fill();
      } else if (cut === 'pet_turtle') {
        [-38, 38].forEach((fx) => {
          paper(g, ell(fx, 96, 18, 14), { fill: baseC, border: 8, lw: 2.4 });
        });
        const shell = new Path2D();
        shell.arc(10, 62, 64, Math.PI, 0, false);
        shell.closePath();
        paper(g, shell, { fill: darkC || '#3e8a5c', border: 11, lw: 3 });
        g.fillStyle = accentC;
        g.fill(ell(-10, 28, 14, 10));
        g.fill(ell(24, 30, 14, 10));
        paper(g, ell(-52, 42, 32, 26), { fill: baseC || '#79d197', border: 10, lw: 3 });
        drawCuteEyes(g, 10, 38, 50);
      } else if (cut === 'pet_ladybug') {
        const body = ell(0, 44, 62, 54);
        paper(g, body, { fill: baseC || '#e63946', border: 11, lw: 3 });
        g.fillStyle = '#261c24';
        g.beginPath();
        g.arc(-26, 30, 11, 0, TAU);
        g.arc(28, 28, 10, 0, TAU);
        g.arc(-14, 66, 9, 0, TAU);
        g.arc(20, 64, 11, 0, TAU);
        g.fill();
        paper(g, ell(0, -14, 42, 30), { fill: '#261c24', border: 9, lw: 2.8 });
        drawCuteEyes(g, 16, -16, -6);
      } else if (cut === 'pet_dino') {
        const tail = new Path2D();
        tail.moveTo(28, 86);
        tail.quadraticCurveTo(106, 92, 114, 44);
        tail.quadraticCurveTo(86, 60, 26, 62);
        tail.closePath();
        paper(g, tail, { fill: baseC, border: 10, lw: 2.8 });
        [[-10, -76], [24, -46], [42, 6]].forEach(([sx, sy]) => {
          paper(g, ell(sx, sy, 14, 14), { fill: accentC, border: 5, shadow: false, lw: 2 });
        });
        paper(g, ell(0, 48, 56, 58), { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(-12, 56, 30, 38), { fill: trimC, border: 4, shadow: false, lw: 2 });
        paper(g, ell(-14, -38, 54, 44), { fill: baseC, border: 11, lw: 3 });
        drawCuteEyes(g, 20, -42, -26);
      } else if (cut === 'pet_unicorn') {
        paper(g, ell(0, 52, 54, 54), { fill: baseC || '#fff9fc', border: 11, lw: 3 });
        const horn = new Path2D();
        horn.moveTo(-12, -88);
        horn.lineTo(0, -144);
        horn.lineTo(12, -88);
        horn.closePath();
        paper(g, horn, { fill: '#f7c948', border: 7, shadow: false, lw: 2 });
        [-1, 1].forEach((s) => {
          paper(g, ell(s * 36, -86, 14, 24), { fill: baseC || '#fff9fc', border: 8, lw: 2.5 });
        });
        paper(g, ell(0, -40, 62, 50), { fill: baseC || '#fff9fc', border: 11, lw: 3 });
        [[-36, -66, '#ff85a1'], [0, -78, '#7fd8be'], [36, -66, '#b892ff']].forEach(([mx, my, mcol]) => {
          paper(g, ell(Number(mx), Number(my), 16, 14), { fill: String(mcol), border: 4, shadow: false, lw: 1.8 });
        });
        drawCuteEyes(g, 24, -42, -26);
        bow(g, 0, 10, 18, accentC, 0);
      } else if (cut === 'pet_poodle') {
        // Fluffy cotton-puff poodle with pompom ears & tail
        paper(g, ell(58, 42, 22, 22), { fill: baseC, border: 8, lw: 2.4 });
        [-34, 34].forEach((lx) => paper(g, ell(lx, 96, 16, 16), { fill: baseC, border: 8, lw: 2.4 }));
        paper(g, ell(0, 52, 52, 50), { fill: baseC, border: 11, lw: 3 });
        [-48, 48].forEach((ex) => {
          paper(g, ell(ex, -28, 22, 32), { fill: darkC, border: 8, lw: 2.4 });
          paper(g, ell(ex, 0, 18, 16), { fill: baseC, border: 6, shadow: false, lw: 2 });
        });
        paper(g, ell(0, -82, 34, 22), { fill: baseC, border: 8, lw: 2.4 });
        paper(g, ell(0, -40, 54, 46), { fill: baseC, border: 11, lw: 3 });
        drawCuteEyes(g, 22, -42, -26);
        bow(g, 0, -96, 16, accentC, 0);
      } else if (cut === 'pet_dragon') {
        // Baby dragon with bat wings, little horns, and flame belly
        [-1, 1].forEach((s) => {
          const wing = new Path2D();
          wing.moveTo(s * 24, -4);
          wing.quadraticCurveTo(s * 96, -56, s * 102, 14);
          wing.quadraticCurveTo(s * 68, 24, s * 28, 28);
          wing.closePath();
          paper(g, wing, { fill: accentC, border: 8, lw: 2.4 });
          paper(g, ell(s * 26, -86, 10, 22), { fill: '#f7c948', border: 5, lw: 2 });
        });
        paper(g, ell(0, 44, 54, 52), { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(0, 52, 32, 34), { fill: trimC, border: 4, shadow: false, lw: 2 });
        paper(g, ell(0, -38, 56, 46), { fill: baseC, border: 11, lw: 3 });
        drawCuteEyes(g, 22, -40, -24);
      } else if (cut === 'pet_octopus') {
        // Polvinho Roxo do Canal! Mascot octopus with 8 curled tentacles & tiny crown
        for (let t = -3; t <= 3; t++) {
          const tx = t * 20;
          const leg = new Path2D();
          leg.moveTo(tx - 10, 46);
          leg.quadraticCurveTo(tx + (t < 0 ? -18 : 18), 96, tx, 106);
          leg.quadraticCurveTo(tx + 12, 86, tx + 10, 46);
          leg.closePath();
          paper(g, leg, { fill: darkC, border: 7, lw: 2.2 });
        }
        paper(g, ell(0, 6, 68, 60), { fill: baseC, border: 11, lw: 3 });
        // Cute sucker dots & shiny eyes
        drawCuteEyes(g, 26, 4, 22);
        g.strokeStyle = '#fff5f8';
        g.lineWidth = 3.5;
        g.beginPath();
        g.arc(0, 20, 10, 0.1 * Math.PI, 0.9 * Math.PI);
        g.stroke();
        // Little golden YouTube channel crown on top!
        const cr = new Path2D();
        cr.moveTo(-26, -48);
        cr.lineTo(-20, -76);
        cr.lineTo(-4, -58);
        cr.lineTo(0, -82);
        cr.lineTo(14, -58);
        cr.lineTo(26, -74);
        cr.lineTo(24, -48);
        cr.closePath();
        paper(g, cr, { fill: '#f7c948', border: 6, shadow: false, lw: 2.2 });
      } else if (cut === 'pet_capybara') {
        // Chill capybara with citrus orange resting on head
        [-36, 36].forEach((lx) => paper(g, ell(lx, 96, 18, 14), { fill: darkC, border: 8, lw: 2.4 }));
        paper(g, ell(0, 52, 62, 52), { fill: baseC, border: 11, lw: 3 });
        [-42, 42].forEach((ex) => paper(g, ell(ex, -72, 13, 14), { fill: darkC, border: 6, lw: 2 }));
        paper(g, ell(0, -34, 64, 46), { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(0, -24, 26, 18), { fill: darkC, border: 4, shadow: false, lw: 2 });
        // Chill closed/happy eyes
        g.strokeStyle = '#26140c';
        g.lineWidth = 4;
        [-24, 24].forEach((ex) => {
          g.beginPath();
          g.moveTo(ex - 9, -42);
          g.lineTo(ex + 9, -42);
          g.stroke();
        });
        // Tangerine/orange balanced on top!
        paper(g, ell(0, -90, 20, 18), { fill: '#f97316', border: 6, lw: 2 });
        paper(g, ell(6, -108, 9, 5), { fill: '#4ca64c', border: 3, shadow: false, lw: 1.5 });
      } else if (cut === 'pet_axolotl') {
        // Pastel pink axolotl with feathery gills
        [-1, 1].forEach((s) => {
          [-64, -42, -20].forEach((gy) => {
            paper(g, ell(s * 68, gy, 20, 9), { fill: accentC, border: 6, lw: 2 });
          });
        });
        paper(g, ell(0, 52, 50, 52), { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(0, 54, 28, 34), { fill: trimC, border: 4, shadow: false, lw: 2 });
        paper(g, ell(0, -38, 62, 48), { fill: baseC, border: 11, lw: 3 });
        drawCuteEyes(g, 24, -40, -24);
      } else if (cut === 'pet_penguin') {
        paper(g, ell(0, 26, 62, 76), { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(0, 36, 42, 58), { fill: trimC, border: 4, shadow: false, lw: 2 });
        drawCuteEyes(g, 22, -20, -4);
        const beak = new Path2D();
        beak.moveTo(-12, -8);
        beak.lineTo(0, 6);
        beak.lineTo(12, -8);
        beak.closePath();
        paper(g, beak, { fill: '#f59e0b', border: 5, shadow: false, lw: 2 });
        bow(g, 0, 22, 18, accentC, 0);
      } else if (cut === 'pet_hamster') {
        [-42, 42].forEach((ex) => paper(g, ell(ex, -76, 16, 16), { fill: baseC, border: 7, lw: 2.2 }));
        paper(g, ell(0, 22, 66, 76), { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(0, 34, 44, 54), { fill: trimC, border: 4, shadow: false, lw: 2 });
        drawCuteEyes(g, 24, -24, -6);
        // Little sunflower seed held by hamster
        paper(g, ell(0, 26, 14, 18), { fill: '#3f3f46', border: 5, lw: 2 });
      } else if (cut === 'pet_frog') {
        [-38, 38].forEach((lx) => paper(g, ell(lx, 96, 20, 12), { fill: baseC, border: 8, lw: 2.4 }));
        paper(g, ell(0, 48, 62, 54), { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(0, 52, 42, 34), { fill: trimC, border: 4, shadow: false, lw: 2 });
        [-32, 32].forEach((ex) => {
          paper(g, ell(ex, -56, 22, 22), { fill: baseC, border: 9, lw: 2.5 });
        });
        paper(g, ell(0, -18, 62, 44), { fill: baseC, border: 11, lw: 3 });
        drawCuteEyes(g, 32, -56, -12);
      } else {
        // pet_panda
        [-38, 38].forEach((lx) => {
          paper(g, ell(lx, 96, 20, 16), { fill: '#28232d', border: 8, lw: 2.5 });
        });
        paper(g, ell(0, 52, 58, 56), { fill: '#fffdf8', border: 11, lw: 3 });
        const band = new Path2D();
        rr(band, -48, 12, 96, 26, 10);
        paper(g, band, { fill: '#28232d', border: 6, shadow: false, lw: 2 });
        [-1, 1].forEach((s) => {
          paper(g, ell(s * 50, -90, 22, 22), { fill: '#28232d', border: 8, lw: 2.5 });
        });
        paper(g, ell(0, -44, 66, 54), { fill: '#fffdf8', border: 11, lw: 3 });
        [-26, 26].forEach((ex) => {
          paper(g, ell(ex, -46, 20, 18), { fill: '#28232d', border: 4, shadow: false, lw: 2 });
        });
        drawCuteEyes(g, 26, -46, -24);
        g.fillStyle = '#28232d';
        g.fill(ell(0, -28, 9, 6));
        bow(g, 0, 12, 20, accentC || '#68b578', 0);
      }
    });

    const anchor: [number, number] = isFlying ? [765, 895] : [776, 1445];
    return {
      id: bp.id,
      name: bp.name,
      type: cut,
      main,
      anchor,
      head: false,
      fly: spr(380, 380, 190, 205, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, isFlying ? -95 : -148, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  // +20 Novos Cortes de Acessórios
  if (cut === 'unicorn_bag' || cut === 'cloud_bag') {
    const isUnicorn = cut === 'unicorn_bag';
    const main = spr(260, 260, 130, 130, (g) => {
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 7;
      g.beginPath();
      g.arc(0, -18, 44, Math.PI, 0);
      g.stroke();
      if (isUnicorn) {
        paper(g, ell(0, 18, 48, 42), { fill: bp.baseColor, border: 10, lw: 3 });
        const horn = new Path2D();
        horn.moveTo(-10, -20);
        horn.lineTo(0, -56);
        horn.lineTo(10, -20);
        horn.closePath();
        paper(g, horn, { fill: '#f7c948', border: 5, shadow: false, lw: 2 });
        [-28, 28].forEach((ex) => paper(g, ell(ex, -16, 10, 16), { fill: bp.trimColor, border: 4, shadow: false, lw: 2 }));
        g.fillStyle = '#3a2232';
        g.beginPath();
        g.arc(-14, 14, 4, 0, TAU);
        g.arc(14, 14, 4, 0, TAU);
        g.fill();
      } else {
        [[-22, 16, 30], [22, 16, 30], [0, 0, 34], [0, 22, 34]].forEach(([cx, cy, cr]) => {
          paper(g, ell(cx, cy, cr, cr * 0.85), { fill: bp.baseColor, border: 8, shadow: false, lw: 2.5 });
        });
        g.fillStyle = '#4a3242';
        g.beginPath();
        g.arc(-14, 12, 4, 0, TAU);
        g.arc(14, 12, 4, 0, TAU);
        g.fill();
        g.fillStyle = '#ff9ebb';
        g.beginPath();
        g.arc(-22, 20, 5, 0, TAU);
        g.arc(22, 20, 5, 0, TAU);
        g.fill();
      }
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [668, 1038], head: false,
      fly: spr(280, 290, 140, 155, (g) => { ds(g, main, 0, 0); tab(g, 0, -90, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'cat_backpack') {
    const main = spr(360, 380, 180, 190, (g) => {
      [-92, 92].forEach((sx) => {
        const ear = new Path2D();
        ear.moveTo(sx - 26, -72);
        ear.lineTo(sx, -134);
        ear.lineTo(sx + 26, -72);
        ear.closePath();
        paper(g, ear, { fill: bp.baseColor, border: 10, lw: 3 });
      });
      const pack = new Path2D();
      rr(pack, -118, -86, 236, 205, 58);
      paper(g, pack, { fill: bp.baseColor, border: 12, lw: 3.5 });
      // Cat whiskers & cute nose peeking on sides
      g.fillStyle = bp.accentColor;
      g.fill(ell(0, -10, 12, 8));
      bow(g, 0, 48, 22, bp.accentColor, 0);
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [540, 910], head: false, behind: true,
      fly: spr(380, 400, 190, 205, (g) => { ds(g, main, 0, 0); tab(g, 0, -162, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'ice_crown') {
    const main = spr(420, 260, 210, 180, (g) => {
      const cr = new Path2D();
      cr.moveTo(-116, 0);
      cr.lineTo(-100, -78);
      cr.lineTo(-56, -34);
      cr.lineTo(-26, -106);
      cr.lineTo(0, -140);
      cr.lineTo(26, -106);
      cr.lineTo(56, -34);
      cr.lineTo(100, -78);
      cr.lineTo(116, 0);
      cr.closePath();
      paper(g, cr, {
        fill: bp.baseColor,
        border: 11,
        lw: 3.2,
        tex: (gg) => applyTexture(gg, 'frost_crystal', -120, -145, 240, 150, texD),
      });
      flake(g, 0, -68, 22, '#ffffff', 0, 3.2);
      [-58, 58].forEach((gx) => paper(g, ell(gx, -22, 9, 13), { fill: '#e0f7ff', border: 3, shadow: false, lw: 1.8 }));
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [540, 326], head: true,
      fly: spr(440, 280, 220, 190, (g) => { ds(g, main, 0, 0); tab(g, 0, -148, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'rainbow_tiara') {
    const main = spr(520, 300, 260, 230, (g) => {
      const rbCols = ['#ff7096', '#ffa94d', '#ffe066', '#8ce99a', '#74c0fc', '#b197fc'];
      rbCols.forEach((col, i) => {
        g.strokeStyle = col;
        g.lineWidth = 10;
        g.beginPath();
        g.arc(0, -14, 184 - i * 10, Math.PI * 1.1, Math.PI * 1.9);
        g.stroke();
      });
      [-168, 168].forEach((cx) => {
        paper(g, ell(cx, -54, 34, 24), { fill: '#ffffff', border: 7, shadow: false, lw: 2.5 });
        paper(g, ell(cx - 18, -64, 22, 18), { fill: '#ffffff', border: 6, shadow: false, lw: 2 });
        paper(g, ell(cx + 18, -64, 22, 18), { fill: '#ffffff', border: 6, shadow: false, lw: 2 });
      });
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [540, 540], head: true,
      fly: spr(540, 320, 270, 245, (g) => { ds(g, main, 0, 0); tab(g, 0, -210, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'paper_fan') {
    const main = spr(280, 260, 140, 150, (g) => {
      const fan = new Path2D();
      fan.moveTo(0, 62);
      fan.arc(0, 62, 118, Math.PI * 1.15, Math.PI * 1.85);
      fan.closePath();
      paper(g, fan, {
        fill: bp.baseColor,
        border: 10,
        lw: 3,
        tex: (gg) => applyTexture(gg, bp.texture, -120, -60, 240, 130, texD),
      });
      g.strokeStyle = bp.darkColor;
      g.lineWidth = 2.6;
      for (let k = -4; k <= 4; k++) {
        const a = Math.PI * 1.5 + k * 0.19;
        g.beginPath();
        g.moveTo(0, 62);
        g.lineTo(Math.cos(a) * 110, 62 + Math.sin(a) * 110);
        g.stroke();
      }
      paper(g, ell(0, 62, 14, 14), { fill: bp.accentColor, border: 4, shadow: false, lw: 2 });
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [704, 1018], head: false,
      fly: spr(300, 280, 150, 165, (g) => { ds(g, main, 0, 0); tab(g, 0, -78, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'lace_parasol') {
    const main = spr(660, 760, 330, 280, (g) => {
      g.strokeStyle = '#d9b589';
      g.lineWidth = 11;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, -145);
      g.lineTo(0, 330);
      g.stroke();
      const dome = new Path2D();
      dome.moveTo(-244, -20);
      dome.bezierCurveTo(-190, -165, 190, -165, 244, -20);
      scallop(dome, 244, -244, -20, 28, true);
      dome.closePath();
      paper(g, dome, {
        fill: bp.baseColor,
        border: 12,
        lw: 3.4,
        tex: (gg) => applyTexture(gg, 'lace', -250, -175, 500, 180, texD),
      });
      bow(g, 0, -135, 20, bp.accentColor, 0);
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [702, 575], head: false,
      fly: spr(680, 780, 340, 290, (g) => { ds(g, main, 0, 0); tab(g, 0, -160, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'violin_prop') {
    const main = spr(300, 420, 150, 210, (g) => {
      const neck = new Path2D();
      rr(neck, -11, -165, 22, 130, 8);
      paper(g, neck, { fill: '#4a2614', border: 6, shadow: false, lw: 2.5 });
      const body = new Path2D();
      body.moveTo(-36, -50);
      body.bezierCurveTo(-68, -28, -42, 8, -28, 18);
      body.bezierCurveTo(-76, 42, -74, 128, 0, 132);
      body.bezierCurveTo(74, 128, 76, 42, 28, 18);
      body.bezierCurveTo(42, 8, 68, -28, 36, -50);
      body.quadraticCurveTo(0, -64, -36, -50);
      body.closePath();
      paper(g, body, { fill: bp.baseColor, border: 11, lw: 3.2 });
      // F-holes & bridge + bow
      g.strokeStyle = '#381c0c';
      g.lineWidth = 4;
      [-18, 18].forEach((fx) => {
        g.beginPath();
        g.moveTo(fx, 12);
        g.lineTo(fx, 56);
        g.stroke();
      });
      g.strokeStyle = '#f7d560';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(-88, 76);
      g.lineTo(96, -86);
      g.stroke();
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [702, 995], head: false,
      fly: spr(320, 440, 160, 220, (g) => { ds(g, main, 0, 0); tab(g, 0, -172, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'surfboard') {
    const main = spr(320, 760, 160, 380, (g) => {
      g.save();
      g.rotate(14 * RAD);
      const board = new Path2D();
      board.moveTo(0, -310);
      board.bezierCurveTo(88, -190, 92, 170, 56, 290);
      board.quadraticCurveTo(0, 316, -56, 290);
      board.bezierCurveTo(-92, 170, -88, -190, 0, -310);
      board.closePath();
      paper(g, board, {
        fill: bp.baseColor,
        border: 12,
        lw: 3.5,
        tex: (gg) => applyTexture(gg, 'tropical', -96, -320, 192, 640, texD),
      });
      g.fillStyle = bp.accentColor;
      g.fillRect(-10, -280, 20, 560);
      g.restore();
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [724, 1080], head: false, behind: true,
      fly: spr(340, 780, 170, 390, (g) => { ds(g, main, 0, 0); tab(g, 0, -320, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'cupcake_prop') {
    const main = spr(240, 260, 120, 140, (g) => {
      const cup = new Path2D();
      cup.moveTo(-46, 0);
      cup.lineTo(46, 0);
      cup.lineTo(34, 72);
      cup.lineTo(-34, 72);
      cup.closePath();
      paper(g, cup, { fill: '#f2b880', border: 9, lw: 3 });
      // Frosting swirls
      paper(g, ell(0, -14, 56, 32), { fill: bp.baseColor, border: 8, lw: 2.8 });
      paper(g, ell(0, -38, 38, 24), { fill: bp.trimColor, border: 6, shadow: false, lw: 2.4 });
      paper(g, ell(0, -64, 12, 12), { fill: '#d9384a', border: 4, shadow: false, lw: 2 });
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [692, 1018], head: false,
      fly: spr(260, 280, 130, 150, (g) => { ds(g, main, 0, 0); tab(g, 0, -86, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'bridal_bouquet') {
    const main = spr(260, 280, 130, 140, (g) => {
      const wrap = new Path2D();
      wrap.moveTo(-48, -10);
      wrap.lineTo(48, -10);
      wrap.lineTo(0, 86);
      wrap.closePath();
      paper(g, wrap, { fill: '#fffdf8', border: 9, lw: 3 });
      sprigs(g, -64, -76, 128, 72, 19, 7, bp.baseColor, bp.accentColor, 1.45);
      bow(g, 0, 22, 18, bp.accentColor, 0);
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [676, 1020], head: false,
      fly: spr(280, 300, 140, 150, (g) => { ds(g, main, 0, 0); tab(g, 0, -88, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'sunflower_can') {
    const main = spr(280, 240, 140, 120, (g) => {
      g.strokeStyle = bp.darkColor;
      g.lineWidth = 10;
      g.beginPath();
      g.arc(38, -22, 34, Math.PI * 1.4, Math.PI * 0.6);
      g.stroke();
      const spout = new Path2D();
      spout.moveTo(-36, 18);
      spout.lineTo(-94, -34);
      spout.lineTo(-80, -48);
      spout.lineTo(-26, -6);
      spout.closePath();
      paper(g, spout, { fill: bp.baseColor, border: 8, lw: 2.6 });
      const can = new Path2D();
      rr(can, -46, -34, 88, 86, 16);
      paper(g, can, { fill: bp.baseColor, border: 10, lw: 3 });
      sprigs(g, -28, -16, 54, 54, 24, 1, '#ffd43b', '#6b4226', 1.45);
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [702, 1045], head: false,
      fly: spr(300, 260, 150, 130, (g) => { ds(g, main, 0, 0); tab(g, 0, -68, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'clown_hat') {
    const main = spr(380, 300, 190, 220, (g) => {
      g.save();
      g.rotate(-12 * RAD);
      const topH = new Path2D();
      topH.moveTo(-66, -36);
      topH.lineTo(-50, -148);
      topH.lineTo(50, -148);
      topH.lineTo(66, -36);
      topH.closePath();
      paper(g, topH, {
        fill: bp.baseColor,
        border: 11,
        lw: 3.2,
        tex: (gg) => applyTexture(gg, 'stripe', -70, -155, 140, 125, texD),
      });
      paper(g, ell(0, -32, 118, 28), { fill: bp.accentColor, border: 9, lw: 3 });
      sprigs(g, 18, -92, 40, 40, 14, 1, '#ffe066', '#ff5277', 1.5);
      g.restore();
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [540, 355], head: true,
      fly: spr(400, 320, 200, 230, (g) => { ds(g, main, 0, 0); tab(g, 0, -166, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'space_helmet') {
    const main = spr(660, 620, 330, 310, (g) => {
      // Translucent bubble helmet rim
      g.fillStyle = 'rgba(170, 238, 255, 0.22)';
      g.beginPath();
      g.arc(0, -28, 276, 0, TAU);
      g.fill();
      g.strokeStyle = '#fffdf8';
      g.lineWidth = 18;
      g.stroke();
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 7;
      g.stroke();
      // Neck collar ring
      const collar = new Path2D();
      rr(collar, -156, 204, 312, 42, 20);
      paper(g, collar, { fill: '#e8eef7', border: 9, shadow: false, lw: 3 });
      // Glass reflection highlight
      g.strokeStyle = 'rgba(255,255,255,0.72)';
      g.lineWidth = 14;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(0, -28, 238, Math.PI * 1.15, Math.PI * 1.38);
      g.stroke();
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [540, 555], head: true,
      fly: spr(680, 640, 340, 320, (g) => { ds(g, main, 0, 0); tab(g, 0, -310, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'jungle_bow') {
    const main = spr(420, 560, 210, 280, (g) => {
      // Feathered quiver & curved wooden bow behind shoulder
      const quiv = new Path2D();
      rr(quiv, -28, -110, 58, 210, 14);
      paper(g, quiv, { fill: '#8f5938', border: 10, lw: 3 });
      [-24, 0, 24].forEach((fx) => {
        paper(g, ell(fx, -140, 12, 26), { fill: '#ff7096', border: 4, shadow: false, lw: 2 });
      });
      g.strokeStyle = '#6b4226';
      g.lineWidth = 14;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(-60, 10, 180, Math.PI * 0.72, Math.PI * 1.32);
      g.stroke();
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [540, 910], head: false, behind: true,
      fly: spr(440, 580, 220, 290, (g) => { ds(g, main, 0, 0); tab(g, 0, -188, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'bridal_veil') {
    const main = spr(780, 780, 390, 260, (g) => {
      // Cascading sheer tulle wings outside face + pearl comb at top
      [-1, 1].forEach((s) => {
        const wing = new Path2D();
        wing.moveTo(s * 74, -220);
        wing.bezierCurveTo(s * 285, -180, s * 320, 180, s * 265, 420);
        wing.quadraticCurveTo(s * 175, 450, s * 135, 380);
        wing.bezierCurveTo(s * 195, 160, s * 205, -80, s * 74, -180);
        wing.closePath();
        g.fillStyle = 'rgba(255, 253, 252, 0.72)';
        g.fill(wing);
        g.strokeStyle = '#fff5f8';
        g.lineWidth = 5;
        g.stroke(wing);
      });
      // Pearl tiara comb on top
      for (let i = -3; i <= 3; i++) {
        paper(g, ell(i * 22, -214 + Math.abs(i) * 6, 10, 10), { fill: '#fffdf8', border: 4, shadow: false, lw: 2 });
      }
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [540, 555], head: true,
      fly: spr(800, 800, 400, 270, (g) => { ds(g, main, 0, 0); tab(g, 0, -238, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'neon_headphones') {
    const main = spr(620, 380, 310, 260, (g) => {
      g.strokeStyle = bp.baseColor;
      g.lineWidth = 22;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(0, 10, 232, Math.PI * 1.05, Math.PI * 1.95);
      g.stroke();
      [-236, 236].forEach((ex) => {
        paper(g, ell(ex, 26, 38, 56), { fill: bp.darkColor, border: 9, lw: 3 });
        paper(g, ell(ex, 26, 20, 34), { fill: bp.accentColor, border: 4, shadow: false, lw: 2 });
      });
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [540, 555], head: true,
      fly: spr(640, 400, 320, 270, (g) => { ds(g, main, 0, 0); tab(g, 0, -240, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'heart_glasses') {
    const main = spr(460, 200, 230, 100, (g) => {
      [-76, 76].forEach((hx) => {
        const hp = heart(hx, 8, 52);
        paper(g, hp, { fill: bp.baseColor, border: 9, lw: 3 });
        g.fillStyle = 'rgba(255,255,255,0.36)';
        g.beginPath();
        g.ellipse(hx - 18, -14, 14, 7, -0.4, 0, TAU);
        g.fill();
      });
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(-26, -8);
      g.lineTo(26, -8);
      g.stroke();
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [540, 540], head: true,
      fly: spr(480, 220, 240, 110, (g) => { ds(g, main, 0, 0); tab(g, 0, -68, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'butterfly_wings') {
    const main = spr(780, 620, 390, 310, (g) => {
      [-1, 1].forEach((s) => {
        const uw = new Path2D();
        uw.moveTo(0, -10);
        uw.bezierCurveTo(s * 170, -240, s * 365, -160, s * 330, 10);
        uw.bezierCurveTo(s * 280, 70, s * 130, 50, 0, 20);
        uw.closePath();
        paper(g, uw, { fill: bp.baseColor, border: 10, lw: 3 });
        const lw = new Path2D();
        lw.moveTo(0, 20);
        lw.bezierCurveTo(s * 210, 40, s * 280, 180, s * 190, 240);
        lw.bezierCurveTo(s * 110, 260, s * 40, 140, 0, 45);
        lw.closePath();
        paper(g, lw, { fill: bp.accentColor, border: 9, lw: 3 });
        g.fillStyle = '#fffdf8';
        g.fill(ell(s * 210, -80, 22, 16));
      });
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [540, 910], head: false, behind: true,
      fly: spr(800, 640, 400, 320, (g) => { ds(g, main, 0, 0); tab(g, 0, -220, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'night_staff') {
    const main = spr(220, 760, 110, 380, (g) => {
      g.strokeStyle = bp.darkColor;
      g.lineWidth = 14;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, -220);
      g.lineTo(0, 320);
      g.stroke();
      // Crescent moon & glowing star orb at tip
      paper(g, ell(0, -264, 52, 52), { fill: bp.accentColor, border: 8, lw: 3 });
      g.fillStyle = bp.baseColor;
      g.beginPath();
      g.arc(16, -270, 36, 0, TAU);
      g.fill();
      g.fillStyle = '#fff6b3';
      g.fill(star5(12, -266, 16, 0));
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [704, 1080], head: false,
      fly: spr(240, 780, 120, 390, (g) => { ds(g, main, 0, 0); tab(g, 0, -320, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'santa_hat') {
    const main = spr(660, 520, 330, 395, (g) => {
      const cap = new Path2D();
      cap.moveTo(-224, -46);
      cap.bezierCurveTo(-180, -245, 45, -310, 240, -145);
      cap.quadraticCurveTo(185, -185, 196, -48);
      cap.closePath();
      paper(g, cap, { fill: bp.baseColor || '#d9384a', tex: (gg) => applyTexture(gg, 'velvet', -240, -320, 500, 290, texD) });
      fur(g, -226, 205, -50, 28, '#fffdf8');
      paper(g, ell(236, -135, 32, 32), { fill: '#fffdf8', border: 9, lw: 3 });
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [540, 555], head: true,
      fly: spr(680, 540, 340, 415, (g) => { ds(g, main, 0, 0); tab(g, 0, -355, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'candy_cane_prop') {
    const main = spr(220, 620, 110, 310, (g) => {
      const cane = new Path2D();
      cane.moveTo(22, 235);
      cane.lineTo(22, -130);
      cane.arc(-20, -130, 42, 0, Math.PI, true);
      cane.lineTo(-42, -96);
      cane.arc(-20, -124, 18, Math.PI, 0, false);
      cane.lineTo(-4, 235);
      cane.closePath();
      paper(g, cane, {
        fill: '#fffdf8',
        tex: (gg) => applyTexture(gg, 'candy_cane', -80, -210, 150, 460, texD),
      });
      bow(g, 8, -20, 24, '#2f9e44', 12);
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [704, 1080], head: false,
      fly: spr(240, 650, 120, 325, (g) => { ds(g, main, 0, 0); tab(g, 0, -270, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'ice_scepter') {
    const main = spr(240, 740, 120, 370, (g) => {
      const staff = new Path2D();
      rr(staff, -9, -155, 18, 455, 8);
      paper(g, staff, { fill: '#bfe8ff', border: 7, lw: 2.6 });
      paper(g, ell(0, -195, 58, 58), { fill: '#e0f7ff', border: 10, lw: 3 });
      flake(g, 0, -195, 34, '#6eb4eb', 0);
      bow(g, 0, -110, 20, '#ffffff', 0);
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [704, 1080], head: false,
      fly: spr(260, 770, 130, 385, (g) => { ds(g, main, 0, 0); tab(g, 0, -320, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  if (cut === 'witch_broom') {
    const main = spr(260, 760, 130, 380, (g) => {
      const stick = new Path2D();
      rr(stick, -9, -240, 18, 420, 8);
      paper(g, stick, { fill: '#8a5a36', border: 8, lw: 2.6 });
      const bristles = new Path2D();
      bristles.moveTo(-16, 155);
      bristles.lineTo(-54, 285);
      scallop(bristles, -54, 54, 285, 16, false);
      bristles.lineTo(16, 155);
      bristles.closePath();
      paper(g, bristles, { fill: '#e6b85c', border: 9, lw: 2.8 });
      const tie = new Path2D();
      rr(tie, -22, 148, 44, 20, 8);
      paper(g, tie, { fill: bp.accentColor || '#9b59b6', border: 5, shadow: false, lw: 2 });
    });
    return {
      id: bp.id, name: bp.name, type: cut, main, anchor: [704, 1080], head: false,
      fly: spr(280, 790, 140, 395, (g) => { ds(g, main, 0, 0); tab(g, 0, -325, -90); }),
      isAi: bp.isAi, blueprint: bp,
    };
  }

  // Default: hat / beanie
  const main = spr(700, 520, 350, 400, (g) => {
    const p = new Path2D();
    p.moveTo(-244, -56);
    p.bezierCurveTo(-252, -196, -136, -300, 6, -304);
    p.bezierCurveTo(150, -300, 244, -206, 244, -60);
    p.quadraticCurveTo(0, -96, -244, -56);
    p.closePath();
    paper(g, p, {
      fill: bp.baseColor,
      tex: (gg) => applyTexture(gg, bp.texture, -250, -310, 500, 270, texD),
    });
    fur(g, -238, 238, -64, 26, bp.trimColor);
    const r = rng(23);
    g.save();
    g.shadowColor = 'rgba(96,62,38,.2)';
    g.shadowBlur = 10;
    g.shadowOffsetY = 6;
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 === 0 ? bp.trimColor : bp.accentColor;
      g.beginPath();
      g.arc(8 + (r() * 2 - 1) * 22, -306 + (r() * 2 - 1) * 22, 27, 0, TAU);
      g.fill();
    }
    g.restore();
  });
  return {
    id: bp.id,
    name: bp.name,
    type: 'hat',
    main,
    anchor: [540, 555],
    head: true,
    fly: spr(720, 560, 360, 430, (g) => {
      ds(g, main, 0, 0);
      tab(g, 0, -362, -90);
    }),
    isAi: bp.isAi,
    blueprint: bp,
  };
}

export function buildBuiltinTops(): TopSprite[] {
  const specs: {
    n: string;
    base: string;
    dark: string;
    tex: string;
    tk?: string;
    shape: string;
    trim: string;
    motif: string;
    collar: string;
    accent: string;
    style?: GarmentBlueprint['style'];
    sleeve?: GarmentBlueprint['sleeveStyle'];
    belt?: boolean;
    gloss?: boolean;
  }[] = [
    { n: 'Suéter de tricô', base: '#efe0c2', dark: '#dcc59a', tex: 'knit', tk: 'rgba(185,155,105,.55)', shape: 'sweater', trim: 'rib', motif: 'flake', collar: 'rib', accent: '#e6d3ae' },
    { n: 'Casaco vermelho', base: '#d9484f', dark: '#b23840', tex: 'plain', shape: 'coat', trim: 'fur', motif: 'toggles', collar: 'fur', accent: '#fffdf6' },
    { n: 'Blusa + colete', base: '#f6ecd8', dark: '#e6d3ae', tex: 'dots', shape: 'vest', trim: 'scallop', motif: 'laces', collar: 'petal', accent: '#8a5f3c' },
    { n: 'Jaqueta de neve', base: '#6fa3cc', dark: '#54809f', tex: 'quilt', shape: 'sweater', trim: 'rib', motif: 'zip', collar: 'scarf', accent: '#54809f' },
    { n: 'Poncho de lã', base: '#eda73f', dark: '#c77f1d', tex: 'knit', tk: 'rgba(150,95,25,.55)', shape: 'poncho', trim: 'fringe', motif: 'bands', collar: 'rib', accent: '#b23840' },
    { n: 'Cardigã verde', base: '#3e7d5a', dark: '#2e6246', tex: 'knit', tk: 'rgba(18,58,38,.55)', shape: 'sweater', trim: 'rib', motif: 'buttons', collar: 'shirt', accent: '#2e6246' },
    { n: 'Parka rosa', base: '#f2a9a2', dark: '#dd8a86', tex: 'plain', shape: 'coat', trim: 'fur', motif: 'zip', collar: 'hood', accent: '#e79a94' },
    { n: 'Suéter de renas', base: '#f6ecd8', dark: '#e6d3ae', tex: 'fair', shape: 'sweater', trim: 'rib', motif: 'none', collar: 'rib', accent: '#d9484f' },
    { n: 'Vestido floral verão', base: '#ff9db5', dark: '#e07290', tex: 'tropical', shape: 'dress_summer', trim: 'ruffle', motif: 'embroidery', collar: 'petal', accent: '#ffe066', style: 'summer_breeze', sleeve: 'sleeveless', belt: true },
    { n: 'Vestido festa paetês', base: '#d9486b', dark: '#a62646', tex: 'sequin', shape: 'dress_party', trim: 'lace', motif: 'bow', collar: 'none', accent: '#f7c948', style: 'party_glam', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido gala estrela', base: '#6855b5', dark: '#47368c', tex: 'satin', shape: 'dress_gala', trim: 'scallop', motif: 'stars', collar: 'peter_pan', accent: '#f7d560', style: 'romantic_dress', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Capa de chuva amarela', base: '#f5c842', dark: '#d49f1e', tex: 'waterproof', shape: 'raincoat', trim: 'none', motif: 'buttons', collar: 'hood', accent: '#4d8ab3', style: 'rainy_day', sleeve: 'fitted', belt: true, gloss: true },
    { n: 'Regata tropical', base: '#4dc4b2', dark: '#2e9c8c', tex: 'tropical', shape: 'tank_top', trim: 'scallop', motif: 'hearts', collar: 'none', accent: '#ff8a65', style: 'summer_breeze', sleeve: 'sleeveless' },
    { n: 'Vestido Noite Estrelada', base: '#274c8f', dark: '#172e5c', tex: 'oil_paint', shape: 'dress_party', trim: 'scallop', motif: 'stars', collar: 'none', accent: '#f2c14e', style: 'oil_paint', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido Girassóis a Óleo', base: '#e3a83b', dark: '#597a49', tex: 'oil_floral', shape: 'dress_summer', trim: 'ruffle', motif: 'none', collar: 'petal', accent: '#f2c14e', style: 'oil_paint', sleeve: 'sleeveless', belt: true },
    { n: 'Bata de Pintora a Óleo', base: '#f3e6cf', dark: '#d6be96', tex: 'oil_paint', shape: 'artist_smock', trim: 'scallop', motif: 'buttons', collar: 'peter_pan', accent: '#3867b4', style: 'oil_paint', sleeve: 'puffed', belt: false },
    { n: 'Casaco Tela Impressionista', base: '#8c2f48', dark: '#5c1c2f', tex: 'oil_paint', shape: 'coat', trim: 'rib', motif: 'buttons', collar: 'shirt', accent: '#3d808c', style: 'oil_paint', sleeve: 'fitted', belt: true },
    { n: 'Vestido Bruxinha Lua', base: '#4b2a73', dark: '#2c164a', tex: 'halloween', shape: 'witch_dress', trim: 'lace', motif: 'stars', collar: 'peter_pan', accent: '#f58c28', style: 'halloween', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido Abóbora Doce', base: '#eb7824', dark: '#b84a14', tex: 'halloween', shape: 'dress_party', trim: 'lace', motif: 'bow', collar: 'none', accent: '#2c1b47', style: 'halloween', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Capa Vampira Veludo', base: '#6d1930', dark: '#2a1220', tex: 'velvet', shape: 'cape', trim: 'lace', motif: 'stars', collar: 'petal', accent: '#f58c28', style: 'halloween', sleeve: 'sleeveless' },
    { n: 'Suéter Teia & Morcego', base: '#2a2438', dark: '#171321', tex: 'halloween', shape: 'sweater', trim: 'rib', motif: 'stars', collar: 'rib', accent: '#f58c28', style: 'halloween', sleeve: 'fitted' },
    // +18 Novas Blusas & Vestidos
    { n: 'Vestido de Bailarina', base: '#f9c2d4', dark: '#e38ca9', tex: 'tulle', shape: 'dress_ballerina', trim: 'lace', motif: 'bow', collar: 'none', accent: '#fff5f8', style: 'romantic_dress', sleeve: 'sleeveless', belt: true, gloss: true },
    { n: 'Vestido de Princesa', base: '#f7d680', dark: '#d4a338', tex: 'satin', shape: 'dress_princess', trim: 'lace', motif: 'hearts', collar: 'petal', accent: '#ff9ebb', style: 'royal_fantasy', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido de Sereia', base: '#5cd6c9', dark: '#2d9e96', tex: 'mermaid_scale', shape: 'dress_mermaid', trim: 'scallop', motif: 'stars', collar: 'none', accent: '#c98cf5', style: 'royal_fantasy', sleeve: 'sleeveless', belt: true, gloss: true },
    { n: 'Vestido Festa Junina', base: '#f26a6a', dark: '#c73a42', tex: 'junina', shape: 'dress_junina', trim: 'ruffle', motif: 'bow', collar: 'petal', accent: '#f7c948', style: 'festive_junina', sleeve: 'puffed', belt: true },
    { n: 'Vestido Espacial Galáxia', base: '#2e2b6e', dark: '#191642', tex: 'galaxy', shape: 'dress_space', trim: 'scallop', motif: 'stars', collar: 'turtleneck', accent: '#5be3f5', style: 'space_sci', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Fantasia de Fadinha', base: '#96e6b3', dark: '#54b57b', tex: 'spark', shape: 'fairy_dress', trim: 'scallop', motif: 'embroidery', collar: 'petal', accent: '#f7c9f0', style: 'fantasy_fairy', sleeve: 'sleeveless', belt: true, gloss: true },
    { n: 'Traje Super-Heroína', base: '#d9384a', dark: '#274c8f', tex: 'satin', shape: 'hero_suit', trim: 'none', motif: 'stars', collar: 'rib', accent: '#f7c948', style: 'super_hero', sleeve: 'fitted', belt: true, gloss: true },
    { n: 'Vestido Arco-Íris Tule', base: '#ff9ebb', dark: '#7fb6d9', tex: 'rainbow', shape: 'dress_party', trim: 'ruffle', motif: 'stars', collar: 'none', accent: '#ffe066', style: 'kawaii_pastel', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido Morango Doce', base: '#ff7b8e', dark: '#d6455d', tex: 'dots', shape: 'dress_summer', trim: 'lace', motif: 'hearts', collar: 'peter_pan', accent: '#7bc96f', style: 'kawaii_pastel', sleeve: 'puffed', belt: true },
    { n: 'Vestido Borboleta Jardim', base: '#cba8f7', dark: '#8f64cc', tex: 'floral', shape: 'dress_summer', trim: 'scallop', motif: 'embroidery', collar: 'petal', accent: '#ffd56b', style: 'fantasy_fairy', sleeve: 'bell', belt: true },
    { n: 'Casaco Circo Mágico', base: '#e04252', dark: '#27407a', tex: 'stripe', shape: 'coat', trim: 'fringe', motif: 'buttons', collar: 'shirt', accent: '#f7c948', style: 'party_glam', sleeve: 'fitted', belt: true },
    { n: 'Blusa Jardineira Fazenda', base: '#fff5e4', dark: '#e6cfa8', tex: 'gingham', shape: 'cropped', trim: 'lace', motif: 'hearts', collar: 'peter_pan', accent: '#e87846', style: 'vintage_cottage', sleeve: 'puffed' },
    { n: 'Vestido Patinação Estrela', base: '#87d0f5', dark: '#4893cc', tex: 'spark', shape: 'dress_party', trim: 'scallop', motif: 'stars', collar: 'turtleneck', accent: '#fffdf6', style: 'party_glam', sleeve: 'fitted', belt: true, gloss: true },
    { n: 'Camiseta Cupcake Confete', base: '#ffe2ee', dark: '#f5b0cb', tex: 'dots', shape: 'sweater', trim: 'rib', motif: 'hearts', collar: 'rib', accent: '#ff70a6', style: 'kawaii_pastel', sleeve: 'fitted' },
    { n: 'Jaqueta Colegial Estrela', base: '#5072b8', dark: '#2f4985', tex: 'plain', shape: 'cardigan', trim: 'rib', motif: 'stars', collar: 'rib', accent: '#f7c948', style: 'streetwear', sleeve: 'fitted', belt: false },
    { n: 'Vestido Nuvem Algodão', base: '#b8e4ff', dark: '#7abae6', tex: 'tulle', shape: 'dress_gala', trim: 'ruffle', motif: 'bow', collar: 'petal', accent: '#fffdf6', style: 'kawaii_pastel', sleeve: 'puffed', belt: true },
    { n: 'Blusa Sorveteira Pastel', base: '#fff0d6', dark: '#f2cfa0', tex: 'stripe', shape: 'tunic', trim: 'scallop', motif: 'bow', collar: 'peter_pan', accent: '#ff8fab', style: 'kawaii_pastel', sleeve: 'puffed', belt: true },
    { n: 'Capa Real de Veludo', base: '#5c2d91', dark: '#36155e', tex: 'velvet', shape: 'cape', trim: 'fur', motif: 'stars', collar: 'fur', accent: '#f7c948', style: 'royal_fantasy', sleeve: 'sleeveless' },
    // +18 Novas Blusas & Vestidos
    { n: 'Vestido de Noivinha', base: '#fffdf9', dark: '#eadfe4', tex: 'lace', shape: 'dress_bride', trim: 'lace', motif: 'hearts', collar: 'petal', accent: '#ffb5c8', style: 'romantic_dress', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido de Palhacinha', base: '#ff6b9b', dark: '#d93860', tex: 'dots', shape: 'dress_clown', trim: 'ruffle', motif: 'bow', collar: 'petal', accent: '#ffe066', style: 'party_glam', sleeve: 'puffed', belt: true },
    { n: 'Vestido de Violinista', base: '#8c1d38', dark: '#540d1e', tex: 'velvet', shape: 'dress_violinist', trim: 'scallop', motif: 'embroidery', collar: 'none', accent: '#f7d560', style: 'royal_fantasy', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido Guardiã da Noite', base: '#21265c', dark: '#111438', tex: 'galaxy', shape: 'dress_guardian', trim: 'scallop', motif: 'stars', collar: 'turtleneck', accent: '#f7d560', style: 'fantasy_fairy', sleeve: 'bell', belt: true, gloss: true },
    { n: 'Blusa de Renda', base: '#fff9f2', dark: '#e6d6c3', tex: 'lace', shape: 'lace_blouse', trim: 'lace', motif: 'bow', collar: 'peter_pan', accent: '#e89ab5', style: 'romantic_dress', sleeve: 'puffed' },
    { n: 'Blusa de Abelhinha', base: '#ffd43b', dark: '#3b2618', tex: 'stripe', shape: 'bee_top', trim: 'rib', motif: 'bow', collar: 'peter_pan', accent: '#ffe066', style: 'kawaii_pastel', sleeve: 'puffed' },
    { n: 'Blusa de Borboleta', base: '#cba8f7', dark: '#8f64cc', tex: 'spark', shape: 'butterfly_top', trim: 'scallop', motif: 'embroidery', collar: 'petal', accent: '#7ae2d6', style: 'fantasy_fairy', sleeve: 'bell' },
    { n: 'Avental de Confeiteira', base: '#ffb5c8', dark: '#e37b96', tex: 'gingham', shape: 'tunic', trim: 'lace', motif: 'hearts', collar: 'peter_pan', accent: '#ff5277', style: 'kawaii_pastel', sleeve: 'puffed', belt: true },
    { n: 'Jaqueta Guerreira da Selva', base: '#4a7a4f', dark: '#2d4f31', tex: 'corduroy', shape: 'vest', trim: 'fringe', motif: 'toggles', collar: 'shirt', accent: '#c77f3a', style: 'vintage_cottage', sleeve: 'sleeveless', belt: true },
    { n: 'Blusa Jardineira Girassol', base: '#ffe066', dark: '#d4a31e', tex: 'gingham', shape: 'cropped', trim: 'scallop', motif: 'embroidery', collar: 'petal', accent: '#6b4226', style: 'vintage_cottage', sleeve: 'puffed' },
    { n: 'Top Surfista Tropical', base: '#38c7d4', dark: '#1e8c99', tex: 'seashell', shape: 'tank_top', trim: 'none', motif: 'stars', collar: 'none', accent: '#ff7096', style: 'summer_breeze', sleeve: 'sleeveless' },
    { n: 'Vestido Princesa do Gelo', base: '#b8e4ff', dark: '#6eb4eb', tex: 'frost_crystal', shape: 'dress_princess', trim: 'scallop', motif: 'flake', collar: 'petal', accent: '#ffffff', style: 'royal_fantasy', sleeve: 'bell', belt: true, gloss: true },
    { n: 'Blazer Popstar Neon', base: '#c93b7b', dark: '#7c1a49', tex: 'sequin', shape: 'coat', trim: 'rib', motif: 'stars', collar: 'shirt', accent: '#5be3f5', style: 'party_glam', sleeve: 'fitted', belt: true, gloss: true },
    { n: 'Vestido Fada das Flores', base: '#f9c2d4', dark: '#d6829e', tex: 'floral', shape: 'fairy_dress', trim: 'scallop', motif: 'embroidery', collar: 'petal', accent: '#96e6b3', style: 'fantasy_fairy', sleeve: 'sleeveless', belt: true },
    { n: 'Jaqueta Astronauta Estelar', base: '#f2f6fc', dark: '#465896', tex: 'galaxy', shape: 'cropped', trim: 'rib', motif: 'zip', collar: 'turtleneck', accent: '#5be3f5', style: 'space_sci', sleeve: 'fitted', gloss: true },
    { n: 'Blusa Nuvem Arco-Íris', base: '#a8e2ff', dark: '#6db5e0', tex: 'rainbow', shape: 'sweater', trim: 'rib', motif: 'hearts', collar: 'rib', accent: '#ff9ebb', style: 'kawaii_pastel', sleeve: 'fitted' },
    { n: 'Vestido Bailarina Cisne', base: '#fff9fc', dark: '#e8d8e2', tex: 'tulle', shape: 'dress_ballerina', trim: 'lace', motif: 'bow', collar: 'none', accent: '#f7d560', style: 'romantic_dress', sleeve: 'sleeveless', belt: true, gloss: true },
    { n: 'Cardigã Morango Cream', base: '#fff2e6', dark: '#e6c3ab', tex: 'knit', shape: 'cardigan', trim: 'rib', motif: 'hearts', collar: 'peter_pan', accent: '#ff6b8b', style: 'kawaii_pastel', sleeve: 'puffed' },
    // +24 Novas Blusas & Vestidos (Pacote Coleção Temática)
    { n: 'Vestido Cupcake Morango', base: '#ffb5c8', dark: '#e37b96', tex: 'cotton_candy', shape: 'cupcake_dress', trim: 'scallop', motif: 'hearts', collar: 'peter_pan', accent: '#ff5277', style: 'kawaii_pastel', sleeve: 'puffed', belt: true },
    { n: 'Vestido Natal Papai Noel', base: '#d9384a', dark: '#9e1f2d', tex: 'velvet', shape: 'christmas_dress', trim: 'fur', motif: 'stars', collar: 'fur', accent: '#f7c948', style: 'cozy_winter', sleeve: 'fitted', belt: true, gloss: true },
    { n: 'Vestido Caipira Retalhos', base: '#ff7096', dark: '#2e86de', tex: 'junina', shape: 'caipira_dress', trim: 'ruffle', motif: 'bow', collar: 'petal', accent: '#ffd43b', style: 'festive_junina', sleeve: 'puffed', belt: true },
    { n: 'Vestido Cristal de Gelo', base: '#aee2ff', dark: '#54a0ff', tex: 'frost_crystal', shape: 'ice_crystal_dress', trim: 'scallop', motif: 'flake', collar: 'petal', accent: '#ffffff', style: 'royal_fantasy', sleeve: 'bell', belt: true, gloss: true },
    { n: 'Traje Astronauta Missão', base: '#f4f7fc', dark: '#cfd9eb', tex: 'plain', shape: 'astronaut_suit', trim: 'rib', motif: 'zip', collar: 'turtleneck', accent: '#5be3f5', style: 'space_sci', sleeve: 'fitted', belt: true, gloss: true },
    { n: 'Vestido Vampira Fofa', base: '#3d1536', dark: '#1a0817', tex: 'velvet', shape: 'vampire_dress', trim: 'lace', motif: 'hearts', collar: 'petal', accent: '#d9384a', style: 'halloween', sleeve: 'bell', belt: true, gloss: true },
    { n: 'Vestido Estrela Pop Brilho', base: '#d946ef', dark: '#86198f', tex: 'sequin', shape: 'popstar_dress', trim: 'scallop', motif: 'stars', collar: 'none', accent: '#5be3f5', style: 'party_glam', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido Princesa Lilás', base: '#d8b4fe', dark: '#9333ea', tex: 'satin', shape: 'dress_princess', trim: 'lace', motif: 'hearts', collar: 'petal', accent: '#f7c948', style: 'royal_fantasy', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido Sereia Turquesa', base: '#2dd4bf', dark: '#0f766e', tex: 'mermaid_scale', shape: 'dress_mermaid', trim: 'scallop', motif: 'stars', collar: 'none', accent: '#f472b6', style: 'royal_fantasy', sleeve: 'sleeveless', belt: true, gloss: true },
    { n: 'Vestido Bruxinha Estelar', base: '#4c1d95', dark: '#2e1065', tex: 'galaxy', shape: 'witch_dress', trim: 'lace', motif: 'stars', collar: 'peter_pan', accent: '#f59e0b', style: 'halloween', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido Algodão-Doce', base: '#ffcce2', dark: '#a3d9ff', tex: 'cotton_candy', shape: 'dress_party', trim: 'ruffle', motif: 'bow', collar: 'petal', accent: '#ffffff', style: 'kawaii_pastel', sleeve: 'puffed', belt: true },
    { n: 'Blusa Fogo Flamejante', base: '#ff6b35', dark: '#b91c1c', tex: 'flame', shape: 'cropped', trim: 'rib', motif: 'stars', collar: 'rib', accent: '#fde047', style: 'party_glam', sleeve: 'fitted' },
    { n: 'Vestido Galáxia Cósmica', base: '#1e1b4b', dark: '#0f0e29', tex: 'galaxy', shape: 'dress_gala', trim: 'scallop', motif: 'stars', collar: 'none', accent: '#38bdf8', style: 'space_sci', sleeve: 'bell', belt: true, gloss: true },
    { n: 'Blusa Unicórnio Pastel', base: '#f5d0fe', dark: '#c084fc', tex: 'spark', shape: 'sweater', trim: 'rib', motif: 'stars', collar: 'peter_pan', accent: '#5eead4', style: 'kawaii_pastel', sleeve: 'puffed' },
    { n: 'Vestido Pavão Imperial', base: '#0f766e', dark: '#1e3a8a', tex: 'peacock', shape: 'dress_gala', trim: 'lace', motif: 'embroidery', collar: 'none', accent: '#facc15', style: 'royal_fantasy', sleeve: 'bell', belt: true, gloss: true },
    { n: 'Vestido Fada da Floresta', base: '#4ade80', dark: '#15803d', tex: 'floral', shape: 'fairy_dress', trim: 'scallop', motif: 'embroidery', collar: 'petal', accent: '#fde047', style: 'fantasy_fairy', sleeve: 'sleeveless', belt: true },
    { n: 'Jaqueta Guerreira Dourada', base: '#1e3a8a', dark: '#0f172a', tex: 'satin', shape: 'hero_suit', trim: 'none', motif: 'stars', collar: 'rib', accent: '#fbbf24', style: 'super_hero', sleeve: 'fitted', belt: true, gloss: true },
    { n: 'Suéter Natal Rena Feliz', base: '#15803d', dark: '#14532d', tex: 'fair', shape: 'sweater', trim: 'rib', motif: 'flake', collar: 'rib', accent: '#dc2626', style: 'cozy_winter', sleeve: 'fitted' },
    { n: 'Casaco Bengala Doce', base: '#ef4444', dark: '#b91c1c', tex: 'candy_cane', shape: 'coat', trim: 'fur', motif: 'buttons', collar: 'fur', accent: '#ffffff', style: 'cozy_winter', sleeve: 'fitted', belt: true },
    { n: 'Blusa Avatar Celeste', base: '#0284c7', dark: '#0c4a6e', tex: 'galaxy', shape: 'tank_top', trim: 'scallop', motif: 'stars', collar: 'none', accent: '#67e8f9', style: 'fantasy_fairy', sleeve: 'sleeveless' },
    { n: 'Jaqueta Robô Cibernética', base: '#cbd5e1', dark: '#475569', tex: 'plain', shape: 'astronaut_suit', trim: 'rib', motif: 'zip', collar: 'turtleneck', accent: '#38bdf8', style: 'space_sci', sleeve: 'fitted', gloss: true },
    { n: 'Camiseta Capivara Relax', base: '#fde68a', dark: '#d97706', tex: 'dots', shape: 'sweater', trim: 'rib', motif: 'hearts', collar: 'rib', accent: '#f97316', style: 'kawaii_pastel', sleeve: 'fitted' },
    { n: 'Vestido Arco-Íris Estelar', base: '#ff9ebb', dark: '#70d6ff', tex: 'rainbow', shape: 'dress_party', trim: 'ruffle', motif: 'stars', collar: 'none', accent: '#fde047', style: 'party_glam', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido Pirata Aventura', base: '#991b1b', dark: '#450a0a', tex: 'stripe', shape: 'dress_guardian', trim: 'lace', motif: 'buttons', collar: 'shirt', accent: '#fbbf24', style: 'royal_fantasy', sleeve: 'puffed', belt: true },
  ];

  return specs.map((d, idx) =>
    buildTopFromBlueprint({
      id: `builtin_top_${idx}`,
      name: d.n,
      category: 'top',
      style: d.style || 'cozy_winter',
      description: d.n,
      cut: d.shape as GarmentBlueprint['cut'],
      texture: d.tex as GarmentBlueprint['texture'],
      baseColor: d.base,
      darkColor: d.dark,
      accentColor: d.accent,
      trimColor: d.style === 'oil_paint' ? '#fdf4df' : d.style === 'halloween' ? '#ffe082' : '#fffdf6',
      patternColor:
        d.tex === 'fair'
          ? '#fffdf6'
          : d.tex === 'tropical'
            ? '#ffe066'
            : d.tex === 'oil_paint' || d.tex === 'oil_floral'
              ? '#f7d88a'
              : d.tex === 'halloween'
                ? '#ffe082'
                : d.motif === 'flake'
                  ? '#c94f4f'
                  : '#fff5d6',
      trim: d.trim as GarmentBlueprint['trim'],
      collar: d.collar as GarmentBlueprint['collar'],
      motif: d.motif as GarmentBlueprint['motif'],
      sleeveStyle: d.sleeve || (d.shape === 'vest' ? 'sleeveless' : 'fitted'),
      pockets: d.motif === 'toggles' || d.motif === 'zip' || d.motif === 'buttons',
      belt: Boolean(d.belt),
      gloss: Boolean(d.gloss),
      hemCurve: 0,
      patternScale: 1,
      seed: idx + 11,
      isAi: false,
    })
  );
}

export function buildBuiltinBots(): BotSprite[] {
  const specs: {
    n: string;
    kind: string;
    tex: string;
    base: string;
    dark?: string;
    wb: string;
    hem?: string;
    straps?: string;
    bow?: string;
    motif?: string;
    style?: GarmentBlueprint['style'];
  }[] = [
    { n: 'Saia xadrez', kind: 'skirt', tex: 'plaid', base: '#c94f4f', dark: '#b23840', hem: 'scallop', wb: '#b23840' },
    { n: 'Shorts + suspensórios', kind: 'shorts', tex: 'floral', base: '#9a6d46', dark: '#77502f', straps: 'sus', wb: '#77502f' },
    { n: 'Saia em camadas', kind: 'tier', tex: 'floral', base: '#f8eed8', wb: '#e8d5ae', bow: '#d9484f' },
    { n: 'Calça de neve', kind: 'pants', tex: 'plain', base: '#54719e', dark: '#3a5077', wb: '#3a5077', motif: 'flake' },
    { n: 'Saia de tule rosa', kind: 'tier', tex: 'spark', base: '#f8d3dc', wb: '#d9484f', bow: '#b23840' },
    { n: 'Saia jeans', kind: 'skirt', tex: 'denim', base: '#5d7aa8', dark: '#46608c', hem: 'plain', wb: '#46608c', motif: 'buttons' },
    { n: 'Calça xadrez', kind: 'pants', tex: 'plaid', base: '#c94f4f', dark: '#b23840', wb: '#b23840' },
    { n: 'Legging listrada', kind: 'pants', tex: 'stripe', base: '#f6ecd8', dark: '#d9484f', wb: '#f6ecd8', motif: 'bow' },
    { n: 'Saia longa de lã', kind: 'long', tex: 'fair', base: '#3e7d5a', dark: '#2e6246', wb: '#2e6246', hem: 'fur' },
    { n: 'Jardineira jeans', kind: 'overall', tex: 'denim', base: '#5d7aa8', dark: '#46608c', straps: 'bib', wb: '#46608c', motif: 'hearts' },
    { n: 'Saia tutu festa', kind: 'tutu', tex: 'tulle', base: '#f7a6c4', dark: '#d94879', wb: '#d94879', bow: '#f7c948', style: 'party_glam' },
    { n: 'Shortinho praia', kind: 'beach_shorts', tex: 'gingham', base: '#4dc4b2', dark: '#2e9c8c', wb: '#2e9c8c', bow: '#ff8a65', style: 'summer_breeze' },
    { n: 'Pareô tropical', kind: 'sarong', tex: 'tropical', base: '#ff8a65', dark: '#d95f3b', wb: '#d95f3b', hem: 'fringe', bow: '#ffe066', style: 'summer_breeze' },
    { n: 'Saia Pintura a Óleo', kind: 'skirt', tex: 'oil_paint', base: '#2c5496', dark: '#1c3766', wb: '#1c3766', hem: 'scallop', bow: '#f2c14e', style: 'oil_paint' },
    { n: 'Saia Jardim de Monet', kind: 'pleated', tex: 'oil_floral', base: '#79a88b', dark: '#4c755d', wb: '#4c755d', hem: 'lace', bow: '#f4a2b8', style: 'oil_paint' },
    { n: 'Pantalona Tela Viva', kind: 'wide_pants', tex: 'oil_paint', base: '#3d808c', dark: '#25525b', wb: '#25525b', bow: '#eda73f', style: 'oil_paint' },
    { n: 'Saia Tule Bruxinha', kind: 'tutu', tex: 'tulle', base: '#3d245e', dark: '#1f1033', wb: '#1f1033', bow: '#f58c28', style: 'halloween' },
    { n: 'Saia Listrada Halloween', kind: 'pleated', tex: 'stripe', base: '#eb7824', dark: '#2e1b42', wb: '#2e1b42', bow: '#f7c948', style: 'halloween' },
    { n: 'Saia Teia Encantada', kind: 'tier', tex: 'halloween', base: '#2b1c40', dark: '#180f26', wb: '#180f26', hem: 'lace', bow: '#f58c28', style: 'halloween' },
    // +10 Novas Saias & Calças
    { n: 'Saia de Tule Arco-Íris', kind: 'tutu', tex: 'rainbow', base: '#ff9ebb', dark: '#80c4ff', wb: '#f7c948', bow: '#ff70a6', style: 'kawaii_pastel' },
    { n: 'Saia Cauda de Sereia', kind: 'mermaid_skirt', tex: 'mermaid_scale', base: '#5cd6c9', dark: '#2d9e96', wb: '#c98cf5', bow: '#ffe066', style: 'royal_fantasy' },
    { n: 'Saia Junina Retalhos', kind: 'tier', tex: 'junina', base: '#f26a6a', dark: '#f7c948', wb: '#3b82f6', hem: 'lace', bow: '#f7c948', style: 'festive_junina' },
    { n: 'Saia Bailarina Rosé', kind: 'tutu', tex: 'tulle', base: '#ffd1e1', dark: '#f29cb8', wb: '#f29cb8', bow: '#fff5f8', style: 'romantic_dress' },
    { n: 'Calça Espacial Prata', kind: 'pants', tex: 'galaxy', base: '#3d3a7a', dark: '#1f1d4a', wb: '#5be3f5', motif: 'stars', style: 'space_sci' },
    { n: 'Saia Princesa Dourada', kind: 'long', tex: 'satin', base: '#f7d680', dark: '#d4a338', wb: '#d4a338', hem: 'lace', bow: '#ff9ebb', style: 'royal_fantasy' },
    { n: 'Saia Pétalas de Fada', kind: 'sarong', tex: 'spark', base: '#96e6b3', dark: '#54b57b', wb: '#54b57b', hem: 'scallop', bow: '#f7c9f0', style: 'fantasy_fairy' },
    { n: 'Saia Super-Heroína Estrela', kind: 'pleated', tex: 'satin', base: '#274c8f', dark: '#172e5c', wb: '#f7c948', bow: '#d9384a', motif: 'stars', style: 'super_hero' },
    { n: 'Jardineira Fazenda Xadrez', kind: 'overall', tex: 'gingham', base: '#6e96c7', dark: '#466a99', wb: '#466a99', straps: 'bib', motif: 'hearts', style: 'vintage_cottage' },
    { n: 'Shortinho Sorvete Poá', kind: 'beach_shorts', tex: 'dots', base: '#ffb5c8', dark: '#e87898', wb: '#e87898', bow: '#7fd8be', style: 'kawaii_pastel' },
    // +12 Novas Calças & Saias
    { n: 'Saia Xadrez de Pregas', kind: 'pleated', tex: 'plaid', base: '#c94f4f', dark: '#274c8f', wb: '#274c8f', bow: '#f7c948', style: 'streetwear' },
    { n: 'Saia de Camadas Arco-Íris', kind: 'tier', tex: 'rainbow', base: '#ff9ebb', dark: '#70d6ff', wb: '#ffe066', bow: '#ff7096', style: 'kawaii_pastel' },
    { n: 'Calça Pantalona Branca', kind: 'wide_pants', tex: 'satin', base: '#fffdf8', dark: '#e3dcd2', wb: '#e3dcd2', bow: '#f7d560', style: 'minimal_chic' },
    { n: 'Legging de Oncinha', kind: 'pants', tex: 'leopard', base: '#e0a96d', dark: '#3a2214', wb: '#3a2214', bow: '#c27b38', style: 'streetwear' },
    { n: 'Shorts de Praia de Conchas', kind: 'beach_shorts', tex: 'seashell', base: '#7ae2d6', dark: '#2d9e96', wb: '#2d9e96', bow: '#ffb5c5', style: 'summer_breeze' },
    { n: 'Saia Midi de Renda Noiva', kind: 'long', tex: 'lace', base: '#fffdf9', dark: '#e8dfe5', wb: '#e8dfe5', hem: 'lace', bow: '#ffb5c8', style: 'romantic_dress' },
    { n: 'Calça Cargo da Selva', kind: 'pants', tex: 'corduroy', base: '#4a7a4f', dark: '#2d4f31', wb: '#8f5938', motif: 'buttons', style: 'vintage_cottage' },
    { n: 'Saia Listrada Abelhinha', kind: 'skirt', tex: 'stripe', base: '#ffd43b', dark: '#3b2618', wb: '#3b2618', hem: 'scallop', bow: '#ffd43b', style: 'kawaii_pastel' },
    { n: 'Saia Tutu Poás Palhacinha', kind: 'tutu', tex: 'dots', base: '#ff70a6', dark: '#d93860', wb: '#ffe066', bow: '#4ecdc4', style: 'party_glam' },
    { n: 'Saia Sereia Verde-Água', kind: 'mermaid_skirt', tex: 'mermaid_scale', base: '#45d4c8', dark: '#1e8a82', wb: '#a8faf2', bow: '#ffb5c5', style: 'royal_fantasy' },
    { n: 'Jardineira Confeiteira Creme', kind: 'overall', tex: 'dots', base: '#fff2e6', dark: '#f2b8c6', wb: '#ff8fab', straps: 'bib', motif: 'hearts', style: 'kawaii_pastel' },
    { n: 'Shorts Jeans Estelar', kind: 'shorts', tex: 'denim', base: '#5d7aa8', dark: '#3a5077', wb: '#3a5077', motif: 'stars', style: 'streetwear' },
    // +18 Novas Saias & Calças
    { n: 'Saia Tule Nuvem Rosa', kind: 'tutu', tex: 'tulle', base: '#ffb5d5', dark: '#e66c9c', wb: '#ff8fab', bow: '#ffffff', style: 'romantic_dress' },
    { n: 'Saia Arco-Íris Brilhante', kind: 'tutu', tex: 'rainbow', base: '#ff9ebb', dark: '#70d6ff', wb: '#fde047', bow: '#ff5277', style: 'kawaii_pastel' },
    { n: 'Saia Penas de Pavão', kind: 'peacock_skirt', tex: 'peacock', base: '#0f766e', dark: '#1e3a8a', wb: '#facc15', bow: '#38bdf8', style: 'royal_fantasy' },
    { n: 'Legging de Galáxia', kind: 'pants', tex: 'galaxy', base: '#1e1b4b', dark: '#0f0e29', wb: '#38bdf8', motif: 'stars', style: 'space_sci' },
    { n: 'Calça Espacial Missão', kind: 'wide_pants', tex: 'plain', base: '#f4f7fc', dark: '#94a3b8', wb: '#5be3f5', motif: 'stars', style: 'space_sci' },
    { n: 'Saia Cupcake Confeiteira', kind: 'tier', tex: 'cotton_candy', base: '#ffb5c8', dark: '#e37b96', wb: '#ff5277', hem: 'scallop', bow: '#ffe066', style: 'kawaii_pastel' },
    { n: 'Saia Natalina Veludo', kind: 'skirt', tex: 'velvet', base: '#d9384a', dark: '#9e1f2d', wb: '#f7c948', hem: 'fur', bow: '#ffffff', style: 'cozy_winter' },
    { n: 'Saia Caipira Colorida', kind: 'tier', tex: 'junina', base: '#ff7096', dark: '#2e86de', wb: '#ffd43b', hem: 'lace', bow: '#ff5277', style: 'festive_junina' },
    { n: 'Saia Cristal de Gelo', kind: 'long', tex: 'frost_crystal', base: '#aee2ff', dark: '#54a0ff', wb: '#ffffff', hem: 'scallop', bow: '#e0f7ff', style: 'royal_fantasy' },
    { n: 'Saia Chama de Fogo', kind: 'pleated', tex: 'flame', base: '#ff6b35', dark: '#b91c1c', wb: '#fde047', bow: '#ff5277', style: 'party_glam' },
    { n: 'Saia Algodão-Doce', kind: 'tutu', tex: 'cotton_candy', base: '#ffcce2', dark: '#a3d9ff', wb: '#ff8fab', bow: '#7dd3fc', style: 'kawaii_pastel' },
    { n: 'Saia Sereia Escamas Neon', kind: 'mermaid_skirt', tex: 'mermaid_scale', base: '#2dd4bf', dark: '#0f766e', wb: '#f472b6', bow: '#fde047', style: 'royal_fantasy' },
    { n: 'Saia Vampira Gótica', kind: 'pleated', tex: 'velvet', base: '#3d1536', dark: '#1a0817', wb: '#d9384a', hem: 'lace', bow: '#d9384a', style: 'halloween' },
    { n: 'Shorts Estrela Pop Paetê', kind: 'shorts', tex: 'sequin', base: '#d946ef', dark: '#86198f', wb: '#5be3f5', motif: 'stars', style: 'party_glam' },
    { n: 'Saia Folhas da Floresta', kind: 'sarong', tex: 'floral', base: '#4ade80', dark: '#15803d', wb: '#fde047', hem: 'scallop', bow: '#f472b6', style: 'fantasy_fairy' },
    { n: 'Calça Guerreira Estelar', kind: 'pants', tex: 'satin', base: '#1e3a8a', dark: '#0f172a', wb: '#fbbf24', motif: 'stars', style: 'super_hero' },
    { n: 'Jardineira Bengala Doce', kind: 'overall', tex: 'candy_cane', base: '#ef4444', dark: '#b91c1c', wb: '#ffffff', straps: 'bib', motif: 'hearts', style: 'cozy_winter' },
    { n: 'Calça Robô Metálica', kind: 'wide_pants', tex: 'plain', base: '#cbd5e1', dark: '#475569', wb: '#38bdf8', motif: 'stars', style: 'space_sci' },
  ];

  return specs.map((d, idx) =>
    buildBotFromBlueprint({
      id: `builtin_bot_${idx}`,
      name: d.n,
      category: 'bot',
      style: d.style || 'cozy_winter',
      description: d.n,
      cut: d.kind as GarmentBlueprint['cut'],
      texture: d.tex as GarmentBlueprint['texture'],
      baseColor: d.base,
      darkColor: d.wb,
      accentColor: d.bow || '#eda73f',
      trimColor: d.style === 'halloween' ? '#f58c28' : d.kind === 'tutu' ? '#ffdce8' : d.kind === 'tier' ? (d.tex === 'spark' ? '#f2b8c6' : '#f2e4c4') : '#fffdf6',
      patternColor:
        d.tex === 'stripe'
          ? (d.style === 'halloween' ? '#2e1b42' : '#d9484f')
          : d.tex === 'tropical'
            ? '#ffe066'
            : d.tex === 'oil_paint'
              ? '#f7d88a'
              : d.tex === 'oil_floral'
                ? '#ffd1dc'
                : d.tex === 'halloween'
                  ? '#ffe082'
                  : '#fffdf6',
      trim: (d.hem || 'none') as GarmentBlueprint['trim'],
      collar: 'none',
      motif: (d.motif || (d.bow ? 'bow' : 'none')) as GarmentBlueprint['motif'],
      sleeveStyle: 'fitted',
      pockets: d.motif === 'buttons',
      belt: false,
      gloss: false,
      hemCurve: 0,
      patternScale: 1,
      seed: idx + 21,
      isAi: false,
    })
  );
}

export function buildBuiltinShoes(): ShoeSprite[] {
  const specs: {
    n: string;
    cut: string;
    base: string;
    toe: string;
    sole: string;
    fur?: boolean;
    bow?: boolean;
    laces?: boolean;
    gloss?: boolean;
    motif?: string;
    style?: GarmentBlueprint['style'];
    tex?: GarmentBlueprint['texture'];
  }[] = [
    { n: 'Botas de pelúcia', cut: 'tall_boot', base: '#8a5f3c', toe: '#77502f', sole: '#5f4128', fur: true },
    { n: 'Botas com laços', cut: 'tall_boot', base: '#e8d5ae', toe: '#dcc494', sole: '#8a5f3c', bow: true },
    { n: 'Botas brancas', cut: 'tall_boot', base: '#fffdf6', toe: '#f3ece0', sole: '#54809f', laces: true },
    { n: 'Botas vermelhas', cut: 'tall_boot', base: '#d9484f', toe: '#c43d45', sole: '#6b4a33', fur: true, motif: 'flake' },
    { n: 'Tênis de neve', cut: 'sneaker', base: '#fffdf6', toe: '#f3ece0', sole: '#7fb6d9', laces: true },
    { n: 'Botas de chuva lilás', cut: 'tall_boot', base: '#a678a8', toe: '#96689a', sole: '#7a5280', gloss: true, motif: 'hearts' },
    { n: 'Patins de gelo', cut: 'skate', base: '#fffdf6', toe: '#f3ece0', sole: '#d9484f', laces: true },
    { n: 'Tênis cano alto', cut: 'tall_boot', base: '#d9484f', toe: '#fffdf6', sole: '#fffdf6', laces: true, motif: 'stars' },
    { n: 'Pantufas de coelho', cut: 'slipper', base: '#f8d3dc', toe: '#f8d3dc', sole: '#fffdf6' },
    { n: 'Sandália verão', cut: 'sandal', base: '#ff8a65', toe: '#c97b42', sole: '#ffe066', style: 'summer_breeze' },
    { n: 'Salto de festa', cut: 'heel', base: '#d9486b', toe: '#a62646', sole: '#f7c948', bow: true, gloss: true, style: 'party_glam', tex: 'satin' },
    { n: 'Galocha de chuva', cut: 'rain_boot', base: '#4dc4b2', toe: '#2e9c8c', sole: '#f5c842', gloss: true, motif: 'hearts', style: 'rainy_day', tex: 'waterproof' },
    { n: 'Botinha Pintora a Óleo', cut: 'ankle_boot', base: '#c45b44', toe: '#8c3b2a', sole: '#eda73f', laces: true, style: 'oil_paint', tex: 'oil_paint' },
    { n: 'Salto Galeria Dourada', cut: 'heel', base: '#274c8f', toe: '#193261', sole: '#f2c14e', bow: true, gloss: true, style: 'oil_paint', tex: 'oil_paint' },
    { n: 'Botinha Bruxinha Fivela', cut: 'ankle_boot', base: '#281c36', toe: '#160e20', sole: '#f58c28', bow: true, gloss: true, style: 'halloween', tex: 'velvet' },
    { n: 'Salto Meia-Noite Roxo', cut: 'heel', base: '#582c82', toe: '#381957', sole: '#f58c28', bow: true, gloss: true, style: 'halloween', tex: 'satin' },
    // +10 Novos Sapatos
    { n: 'Bota Chuva Patinho', cut: 'duck_boot', base: '#f7cf3d', toe: '#e0a914', sole: '#ff8a3d', gloss: true, style: 'rainy_day', tex: 'waterproof' },
    { n: 'Sapatilha de Balé', cut: 'ballet_flat', base: '#f9c2d4', toe: '#e89ab5', sole: '#d97e9c', bow: true, style: 'romantic_dress', tex: 'satin' },
    { n: 'Tênis Arco-Íris', cut: 'sneaker', base: '#ff9ebb', toe: '#fffdf6', sole: '#7fd8be', laces: true, motif: 'stars', style: 'kawaii_pastel', tex: 'rainbow' },
    { n: 'Pantufa Coelhinho Azul', cut: 'slipper', base: '#a6d8ff', toe: '#a6d8ff', sole: '#fffdf6', style: 'kawaii_pastel' },
    { n: 'Sapato Cristal Princesa', cut: 'heel', base: '#b8e8ff', toe: '#7ec4f2', sole: '#f7c948', bow: true, gloss: true, style: 'royal_fantasy', tex: 'spark' },
    { n: 'Bota Espacial Astronauta', cut: 'tall_boot', base: '#f5f7fc', toe: '#b8c4e0', sole: '#3b4f8c', laces: true, motif: 'stars', style: 'space_sci', tex: 'galaxy' },
    { n: 'Sapatilha Fadinha Floral', cut: 'sandal', base: '#96e6b3', toe: '#54b57b', sole: '#f7c9f0', style: 'fantasy_fairy', tex: 'spark' },
    { n: 'Botinha Junina Laço', cut: 'ankle_boot', base: '#b8683a', toe: '#8c4822', sole: '#f7c948', bow: true, style: 'festive_junina', tex: 'junina' },
    { n: 'Patins Estrelado Festa', cut: 'skate', base: '#c5a3ff', toe: '#fffdf6', sole: '#ff80ab', laces: true, motif: 'stars', style: 'party_glam' },
    { n: 'Bota Super-Heroína Vermelha', cut: 'tall_boot', base: '#d9384a', toe: '#b22234', sole: '#f7c948', motif: 'stars', gloss: true, style: 'super_hero', tex: 'satin' },
    // +8 Novos Sapatos
    { n: 'Mary Jane Verniz Laço', cut: 'mary_jane', base: '#2b2028', toe: '#140e12', sole: '#d9486b', bow: true, gloss: true, style: 'romantic_dress' },
    { n: 'Bota de Cowboy Rosa', cut: 'cowboy_boot', base: '#ff8fb8', toe: '#d94879', sole: '#fffdf6', motif: 'stars', style: 'party_glam' },
    { n: 'Sapatilha de Ponta Branca', cut: 'pointe_shoe', base: '#fffdf9', toe: '#f0e2e8', sole: '#ffb5c8', bow: true, style: 'romantic_dress', tex: 'satin' },
    { n: 'Chinelo de Unicórnio', cut: 'slipper', base: '#e5d1ff', toe: '#f7c948', sole: '#fffdf6', style: 'kawaii_pastel' },
    { n: 'Botinha Exploradora Selva', cut: 'ankle_boot', base: '#6e4e32', toe: '#4a321e', sole: '#3e7d5a', laces: true, style: 'vintage_cottage' },
    { n: 'Sandália de Conchinhas', cut: 'sandal', base: '#ffb5c5', toe: '#e6c38d', sole: '#45d4c8', style: 'summer_breeze', tex: 'seashell' },
    { n: 'Tênis Neon Popstar', cut: 'sneaker', base: '#784be0', toe: '#fffdf6', sole: '#5be3f5', laces: true, motif: 'stars', style: 'party_glam' },
    { n: 'Sapatinho Cristal do Gelo', cut: 'heel', base: '#b8e4ff', toe: '#6eb4eb', sole: '#ffffff', bow: true, gloss: true, style: 'royal_fantasy', tex: 'frost_crystal' },
    // +18 Novos Calçados
    { n: 'Sapatilha de Cristal', cut: 'crystal_slipper', base: '#bfe8ff', toe: '#7dd3fc', sole: '#ffffff', gloss: true, style: 'royal_fantasy', tex: 'frost_crystal' },
    { n: 'Tênis com Rodinha', cut: 'wheel_sneaker', base: '#ff70a6', toe: '#fffdf8', sole: '#5be3f5', laces: true, style: 'streetwear', tex: 'rainbow' },
    { n: 'Galocha Amarela Sol', cut: 'rain_boot', base: '#ffd43b', toe: '#f59e0b', sole: '#3b82f6', gloss: true, motif: 'hearts', style: 'rainy_day', tex: 'waterproof' },
    { n: 'Patins Arco-Íris', cut: 'skate', base: '#ff9ebb', toe: '#fffdf8', sole: '#5be3f5', laces: true, motif: 'stars', style: 'kawaii_pastel', tex: 'rainbow' },
    { n: 'Bota Espacial Lunar', cut: 'space_boot', base: '#f4f7fc', toe: '#94a3b8', sole: '#5be3f5', gloss: true, style: 'space_sci', tex: 'galaxy' },
    { n: 'Bota Natal Pelúcia', cut: 'tall_boot', base: '#d9384a', toe: '#9e1f2d', sole: '#fffdf8', fur: true, motif: 'flake', style: 'cozy_winter' },
    { n: 'Bota Caipira Caramelo', cut: 'cowboy_boot', base: '#b45309', toe: '#78350f', sole: '#f7c948', motif: 'stars', style: 'festive_junina' },
    { n: 'Botinha Bruxinha Roxa', cut: 'ankle_boot', base: '#4c1d95', toe: '#2e1065', sole: '#f59e0b', bow: true, gloss: true, style: 'halloween', tex: 'velvet' },
    { n: 'Sapatilha Cupcake Rosa', cut: 'mary_jane', base: '#ff9ebb', toe: '#e37b96', sole: '#ffffff', bow: true, style: 'kawaii_pastel' },
    { n: 'Salto Princesa Realeza', cut: 'heel', base: '#d8b4fe', toe: '#9333ea', sole: '#f7c948', bow: true, gloss: true, style: 'royal_fantasy', tex: 'satin' },
    { n: 'Bota Estrela Pop Glitter', cut: 'tall_boot', base: '#d946ef', toe: '#86198f', sole: '#5be3f5', motif: 'stars', gloss: true, style: 'party_glam', tex: 'sequin' },
    { n: 'Salto Vampira Rubi', cut: 'heel', base: '#7f1d1d', toe: '#25172e', sole: '#d9384a', bow: true, gloss: true, style: 'halloween', tex: 'velvet' },
    { n: 'Bota Guerreira Dourada', cut: 'tall_boot', base: '#1e3a8a', toe: '#0f172a', sole: '#fbbf24', motif: 'stars', gloss: true, style: 'super_hero', tex: 'satin' },
    { n: 'Tênis Algodão-Doce', cut: 'sneaker', base: '#ffcce2', toe: '#a3d9ff', sole: '#ffffff', laces: true, motif: 'hearts', style: 'kawaii_pastel', tex: 'cotton_candy' },
    { n: 'Pantufa de Unicórnio', cut: 'slipper', base: '#f5d0fe', toe: '#c084fc', sole: '#ffffff', style: 'kawaii_pastel' },
    { n: 'Pantufa de Pandinha', cut: 'slipper', base: '#fffdf8', toe: '#28232d', sole: '#68b578', style: 'kawaii_pastel' },
    { n: 'Sapatilha Sereia Pérola', cut: 'ballet_flat', base: '#2dd4bf', toe: '#0f766e', sole: '#f472b6', bow: true, style: 'royal_fantasy', tex: 'mermaid_scale' },
    { n: 'Tênis Fogo Relâmpago', cut: 'wheel_sneaker', base: '#ff6b35', toe: '#b91c1c', sole: '#fde047', laces: true, style: 'party_glam', tex: 'flame' },
  ];

  return specs.map((d, idx) =>
    buildShoeFromBlueprint({
      id: `builtin_shoe_${idx}`,
      name: d.n,
      category: 'shoe',
      style: d.style || 'cozy_winter',
      description: d.n,
      cut: d.cut as GarmentBlueprint['cut'],
      texture: d.tex || 'plain',
      baseColor: d.base,
      darkColor: d.toe,
      accentColor: d.bow ? (d.style === 'oil_paint' ? '#f2c14e' : d.style === 'halloween' ? '#f58c28' : '#d9484f') : d.sole,
      trimColor: '#fffdf6',
      patternColor: d.style === 'oil_paint' ? '#f7d88a' : d.style === 'halloween' ? '#ffe082' : '#fffdf6',
      trim: d.fur ? 'fur' : 'none',
      collar: 'none',
      motif: (d.motif || (d.bow ? 'bow' : d.laces ? 'laces' : 'none')) as GarmentBlueprint['motif'],
      sleeveStyle: 'fitted',
      pockets: false,
      belt: false,
      gloss: Boolean(d.gloss),
      hemCurve: 0,
      patternScale: 1,
      seed: idx + 31,
      isAi: false,
    })
  );
}

export function buildBuiltinAccs(): AccSprite[] {
  const list: GarmentBlueprint[] = [
    {
      id: 'builtin_acc_0', name: 'Cachecol de tricô', category: 'acc', style: 'cozy_winter', description: 'Cachecol de tricô',
      cut: 'scarf', texture: 'knit', baseColor: '#d9484f', darkColor: '#b23840', accentColor: '#b23840', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'fringe', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 41, isAi: false,
    },
    {
      id: 'builtin_acc_1', name: 'Orelheiras fofinhas', category: 'acc', style: 'cozy_winter', description: 'Orelheiras fofinhas',
      cut: 'muffs', texture: 'plain', baseColor: '#f3ece0', darkColor: '#e2d5c0', accentColor: '#d9484f', trimColor: '#fffdf6',
      patternColor: '#f2a9a2', trim: 'fur', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 42, isAi: false,
    },
    {
      id: 'builtin_acc_2', name: 'Luvas de neve', category: 'acc', style: 'cozy_winter', description: 'Luvas de neve',
      cut: 'mittens', texture: 'plain', baseColor: '#d9484f', darkColor: '#b23840', accentColor: '#fffdf6', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'rib', collar: 'none', motif: 'flake', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 43, isAi: false,
    },
    {
      id: 'builtin_acc_3', name: 'Gorro de pompom', category: 'acc', style: 'cozy_winter', description: 'Gorro de pompom',
      cut: 'hat', texture: 'fair', baseColor: '#3e7d5a', darkColor: '#2e6246', accentColor: '#d9484f', trimColor: '#fffdf6',
      patternColor: '#f6ecd8', trim: 'fur', collar: 'none', motif: 'flake', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 44, isAi: false,
    },
    {
      id: 'builtin_acc_4', name: 'Óculos de esqui', category: 'acc', style: 'cozy_winter', description: 'Óculos de esqui',
      cut: 'goggles', texture: 'plain', baseColor: '#d9484f', darkColor: '#b23840', accentColor: '#7fb6d9', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'fur', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 45, isAi: false,
    },
    {
      id: 'builtin_acc_5', name: 'Tiara festiva', category: 'acc', style: 'cozy_winter', description: 'Tiara festiva',
      cut: 'tiara', texture: 'plain', baseColor: '#8a5f3c', darkColor: '#6b4325', accentColor: '#d9484f', trimColor: '#eda73f',
      patternColor: '#eda73f', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 46, isAi: false,
    },
    {
      id: 'builtin_acc_6', name: 'Cachecol listrado', category: 'acc', style: 'cozy_winter', description: 'Cachecol listrado',
      cut: 'scarf', texture: 'stripe', baseColor: '#7fb6d9', darkColor: '#4d8ab3', accentColor: '#4d8ab3', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'fringe', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 47, isAi: false,
    },
    {
      id: 'builtin_acc_7', name: 'Guarda-chuva colorido', category: 'acc', style: 'rainy_day', description: 'Guarda-chuva colorido',
      cut: 'umbrella', texture: 'waterproof', baseColor: '#4dc4b2', darkColor: '#6b4325', accentColor: '#f5c842', trimColor: '#ff8a65',
      patternColor: '#fffdf6', trim: 'scallop', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 48, isAi: false,
    },
    {
      id: 'builtin_acc_8', name: 'Chapéu de praia', category: 'acc', style: 'summer_breeze', description: 'Chapéu de praia',
      cut: 'sun_hat', texture: 'knit', baseColor: '#f0cfa0', darkColor: '#d4ab72', accentColor: '#ff8a65', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 49, isAi: false,
    },
    {
      id: 'builtin_acc_9', name: 'Óculos de sol', category: 'acc', style: 'summer_breeze', description: 'Óculos de sol',
      cut: 'sunglasses', texture: 'plain', baseColor: '#ff8a65', darkColor: '#3d2842', accentColor: '#7c5c8a', trimColor: '#ffe066',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'hearts', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 50, isAi: false,
    },
    {
      id: 'builtin_acc_10', name: 'Coroa de festa', category: 'acc', style: 'party_glam', description: 'Coroa de festa',
      cut: 'crown', texture: 'satin', baseColor: '#f7c948', darkColor: '#d49d1e', accentColor: '#d9486b', trimColor: '#7fb6d9',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 51, isAi: false,
    },
    {
      id: 'builtin_acc_11', name: 'Coroa de flores', category: 'acc', style: 'romantic_dress', description: 'Coroa de flores',
      cut: 'flower_crown', texture: 'floral', baseColor: '#ff9db5', darkColor: '#649e58', accentColor: '#ffe066', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'embroidery', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 52, isAi: false,
    },
    {
      id: 'builtin_acc_12', name: 'Paleta & Pincéis a Óleo', category: 'acc', style: 'oil_paint', description: 'Paleta artesanal de madeira com tintas a óleo e pincel',
      cut: 'painter_palette', texture: 'oil_paint', baseColor: '#d6a46b', darkColor: '#9b6a37', accentColor: '#3867b4', trimColor: '#fffdf6',
      patternColor: '#f5ddb1', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 53, isAi: false,
    },
    {
      id: 'builtin_acc_13', name: 'Boina Pintora a Óleo', category: 'acc', style: 'oil_paint', description: 'Boina artística em pintura a óleo com pincel',
      cut: 'artist_beret', texture: 'oil_paint', baseColor: '#8c2f48', darkColor: '#5c1c2f', accentColor: '#f2c14e', trimColor: '#fffdf6',
      patternColor: '#f48fb1', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 54, isAi: false,
    },
    {
      id: 'builtin_acc_14', name: 'Coroa Girassóis a Óleo', category: 'acc', style: 'oil_paint', description: 'Coroa de girassóis pintados a óleo',
      cut: 'flower_crown', texture: 'oil_floral', baseColor: '#f2c14e', darkColor: '#597a49', accentColor: '#8c4e20', trimColor: '#ff9800',
      patternColor: '#ffe066', trim: 'none', collar: 'none', motif: 'embroidery', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 55, isAi: false,
    },
    {
      id: 'builtin_acc_15', name: 'Cachecol Noite Estrelada', category: 'acc', style: 'oil_paint', description: 'Cachecol a óleo inspirado em noite estrelada',
      cut: 'scarf', texture: 'oil_paint', baseColor: '#274c8f', darkColor: '#172e5c', accentColor: '#f2c14e', trimColor: '#fffdf6',
      patternColor: '#f7d88a', trim: 'fringe', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 56, isAi: false,
    },
    {
      id: 'builtin_acc_16', name: 'Chapéu de Bruxinha', category: 'acc', style: 'halloween', description: 'Chapéu pontudo de bruxinha com fivela dourada e estrela',
      cut: 'witch_hat', texture: 'halloween', baseColor: '#2c1b47', darkColor: '#170d26', accentColor: '#f58c28', trimColor: '#ffe082',
      patternColor: '#ffe082', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 57, isAi: false,
    },
    {
      id: 'builtin_acc_17', name: 'Orelhas de Gatinha', category: 'acc', style: 'halloween', description: 'Tiara de orelhinhas de gatinha preta com laço abóbora',
      cut: 'cat_ears', texture: 'velvet', baseColor: '#25202d', darkColor: '#120f18', accentColor: '#f58c28', trimColor: '#ffe082',
      patternColor: '#ffe082', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 58, isAi: false,
    },
    {
      id: 'builtin_acc_18', name: 'Balde Abóbora Doces', category: 'acc', style: 'halloween', description: 'Cestinha de abóbora iluminada repleta de docinhos de Halloween',
      cut: 'pumpkin_basket', texture: 'plain', baseColor: '#f27c22', darkColor: '#2c1b47', accentColor: '#3e8a48', trimColor: '#ffe082',
      patternColor: '#ffe082', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 59, isAi: false,
    },
    {
      id: 'builtin_acc_19', name: 'Pet Gatinha Creme', category: 'acc', style: 'kawaii_pastel', description: 'Gatinha de papel fofinha com laço rosa e olhinhos brilhantes',
      cut: 'pet_cat', texture: 'plain', baseColor: '#f7e4cf', darkColor: '#cfa882', accentColor: '#d9486b', trimColor: '#fffdf6',
      patternColor: '#f2a9a2', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 60, isAi: false,
    },
    {
      id: 'builtin_acc_20', name: 'Pet Gatinho Bruxinho', category: 'acc', style: 'halloween', description: 'Gatinho preto de Halloween com olhos dourados e laço abóbora',
      cut: 'pet_cat', texture: 'velvet', baseColor: '#2b2038', darkColor: '#160f20', accentColor: '#f58c28', trimColor: '#ffe0b2',
      patternColor: '#ffe082', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 61, isAi: false,
    },
    {
      id: 'builtin_acc_21', name: 'Pet Cachorrinho Caramelo', category: 'acc', style: 'cozy_winter', description: 'Cachorrinho caramelo com orelhinhas caídas, coleira e pingente de coração',
      cut: 'pet_dog', texture: 'plain', baseColor: '#dfa668', darkColor: '#9e6232', accentColor: '#d9484f', trimColor: '#fff6e8',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'hearts', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 62, isAi: false,
    },
    {
      id: 'builtin_acc_22', name: 'Pet Coelhinho Algodão', category: 'acc', style: 'romantic_dress', description: 'Coelhinho branco de orelhas longas com lacinho delicado',
      cut: 'pet_bunny', texture: 'plain', baseColor: '#fff8f0', darkColor: '#e2cfc2', accentColor: '#f28aa8', trimColor: '#ffffff',
      patternColor: '#f8d3dc', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 63, isAi: false,
    },
    {
      id: 'builtin_acc_23', name: 'Pet Raposinha Floresta', category: 'acc', style: 'vintage_cottage', description: 'Raposinha ruiva de cauda fofa com gola creme e laço verde musgo',
      cut: 'pet_fox', texture: 'plain', baseColor: '#e06c38', darkColor: '#4c261c', accentColor: '#3e7d5a', trimColor: '#fff7ea',
      patternColor: '#fff7ea', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 64, isAi: false,
    },
    {
      id: 'builtin_acc_24', name: 'Pet Corujinha da Lua', category: 'acc', style: 'royal_fantasy', description: 'Corujinha encantada voando ao lado da boneca com penas estreladas',
      cut: 'pet_owl', texture: 'spark', baseColor: '#624b8a', darkColor: '#3c2b5c', accentColor: '#eda73f', trimColor: '#faf0dc',
      patternColor: '#ffe89c', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 65, isAi: false,
    },
    {
      id: 'builtin_acc_25', name: 'Pet Ursinho Teddy', category: 'acc', style: 'cozy_winter', description: 'Ursinho teddy fofo com barriguinha costurada à mão e gravata-borboleta',
      cut: 'pet_bear', texture: 'knit', baseColor: '#c78c59', darkColor: '#8f5a30', accentColor: '#4d8ab3', trimColor: '#f6e7d0',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 66, isAi: false,
    },
    // +22 Novos Acessórios
    {
      id: 'builtin_acc_26', name: 'Bolsa de Coração', category: 'acc', style: 'romantic_dress', description: 'Bolsinha fofa em formato de coração com laço e alça dourada',
      cut: 'heart_bag', texture: 'satin', baseColor: '#ff7096', darkColor: '#d9486b', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#ffe0eb', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 67, isAi: false,
    },
    {
      id: 'builtin_acc_27', name: 'Mochila de Astronauta', category: 'acc', style: 'space_sci', description: 'Mochila espacial a jato com propulsores brilhantes',
      cut: 'space_pack', texture: 'satin', baseColor: '#f2f5fc', darkColor: '#43538c', accentColor: '#5be3f5', trimColor: '#f7c948',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 68, isAi: false,
    },
    {
      id: 'builtin_acc_28', name: 'Microfone Dourado', category: 'acc', style: 'party_glam', description: 'Microfone popstar dourado com brilho de palco',
      cut: 'gold_mic', texture: 'sequin', baseColor: '#f7c948', darkColor: '#c78816', accentColor: '#ff5277', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 69, isAi: false,
    },
    {
      id: 'builtin_acc_29', name: 'Livro de Feitiços', category: 'acc', style: 'halloween', description: 'Grimório mágico roxo com estrela dourada e gema brilhante',
      cut: 'spell_book', texture: 'velvet', baseColor: '#582c82', darkColor: '#2d1447', accentColor: '#f7c948', trimColor: '#ff80ab',
      patternColor: '#ffe082', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 70, isAi: false,
    },
    {
      id: 'builtin_acc_30', name: 'Máscara de Festa', category: 'acc', style: 'party_glam', description: 'Máscara de baile brilhante com plumas coloridas',
      cut: 'party_mask', texture: 'sequin', baseColor: '#c84b8f', darkColor: '#8c2860', accentColor: '#f7c948', trimColor: '#7fb6d9',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 71, isAi: false,
    },
    {
      id: 'builtin_acc_31', name: 'Chapéu de Festa com Vela', category: 'acc', style: 'party_glam', description: 'Chapéu festivo de aniversário com velinha acesa e pompons',
      cut: 'party_hat', texture: 'dots', baseColor: '#ff8fab', darkColor: '#d9486b', accentColor: '#f7c948', trimColor: '#7fd8be',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 72, isAi: false,
    },
    {
      id: 'builtin_acc_32', name: 'Tiara de Unicórnio', category: 'acc', style: 'kawaii_pastel', description: 'Tiara encantada de unicórnio com chifre dourado e flores pastel',
      cut: 'unicorn_tiara', texture: 'spark', baseColor: '#f7a6c4', darkColor: '#d9799c', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 73, isAi: false,
    },
    {
      id: 'builtin_acc_33', name: 'Asas de Fadinha', category: 'acc', style: 'fantasy_fairy', description: 'Asas mágicas de borboleta cintilantes com pó de estrela',
      cut: 'fairy_wings', texture: 'spark', baseColor: '#a6f0d8', darkColor: '#69c9aa', accentColor: '#f2b8ff', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 74, isAi: false,
    },
    {
      id: 'builtin_acc_34', name: 'Varinha Mágica Estrela', category: 'acc', style: 'fantasy_fairy', description: 'Varinha de fada com estrela dourada e laço encantado',
      cut: 'magic_wand', texture: 'spark', baseColor: '#f7c948', darkColor: '#d49d1e', accentColor: '#ff80ab', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 75, isAi: false,
    },
    {
      id: 'builtin_acc_35', name: 'Escudo Super-Heroína', category: 'acc', style: 'super_hero', description: 'Escudo brilhante de super-heroína com estrela central dourada',
      cut: 'hero_shield', texture: 'satin', baseColor: '#d9384a', darkColor: '#274c8f', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 76, isAi: false,
    },
    {
      id: 'builtin_acc_36', name: 'Asas de Anjinho', category: 'acc', style: 'royal_fantasy', description: 'Asas angelicais fofas com detalhes dourados',
      cut: 'angel_wings', texture: 'satin', baseColor: '#fffdf6', darkColor: '#e8dec8', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 77, isAi: false,
    },
    {
      id: 'builtin_acc_37', name: 'Chapéu de Palha Junino', category: 'acc', style: 'festive_junina', description: 'Chapéu de palha típico de festa junina com remendo e laço',
      cut: 'straw_hat', texture: 'knit', baseColor: '#ebd08e', darkColor: '#c4a259', accentColor: '#d9484f', trimColor: '#4d8ab3',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 78, isAi: false,
    },
    {
      id: 'builtin_acc_38', name: 'Coroa de Princesa Pérola', category: 'acc', style: 'royal_fantasy', description: 'Coroa real dourada cravejada de corações e estrelas',
      cut: 'crown', texture: 'satin', baseColor: '#f7d560', darkColor: '#c9971c', accentColor: '#ff8fab', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'hearts', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 79, isAi: false,
    },
    {
      id: 'builtin_acc_39', name: 'Casquinha de Sorvete', category: 'acc', style: 'kawaii_pastel', description: 'Casquinha crocante com 3 bolas de sorvete e cereja no topo',
      cut: 'ice_cream_prop', texture: 'plain', baseColor: '#ff9ebb', darkColor: '#c98842', accentColor: '#7fd8be', trimColor: '#fff5d6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 80, isAi: false,
    },
    {
      id: 'builtin_acc_40', name: 'Buquê de Balões Festa', category: 'acc', style: 'party_glam', description: 'Buquê colorido com 3 balões festivos flutuantes',
      cut: 'balloon_bunch', texture: 'plain', baseColor: '#ff7096', darkColor: '#c9486b', accentColor: '#7fd8be', trimColor: '#f7c948',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 81, isAi: false,
    },
    {
      id: 'builtin_acc_41', name: 'Pirulito Arco-Íris', category: 'acc', style: 'kawaii_pastel', description: 'Pirulito gigante colorido espiral com lacinho doce',
      cut: 'lollipop_prop', texture: 'rainbow', baseColor: '#ff9ebb', darkColor: '#d9486b', accentColor: '#7fd8be', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 82, isAi: false,
    },
    {
      id: 'builtin_acc_42', name: 'Câmera Fotográfica Pastel', category: 'acc', style: 'streetwear', description: 'Câmera retrô pastel pronta para cliques do desfile',
      cut: 'camera_prop', texture: 'plain', baseColor: '#ffd1e1', darkColor: '#384664', accentColor: '#7fd8be', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 83, isAi: false,
    },
    {
      id: 'builtin_acc_43', name: 'Capa Super-Heroína', category: 'acc', style: 'super_hero', description: 'Capa vermelha vibrante com emblema dourado de estrela',
      cut: 'hero_cape', texture: 'satin', baseColor: '#d9384a', darkColor: '#9e1f2d', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 84, isAi: false,
    },
    {
      id: 'builtin_acc_44', name: 'Coroa Sereia Pérola', category: 'acc', style: 'royal_fantasy', description: 'Tiara de concha do mar com pérolas brilhantes',
      cut: 'mermaid_tiara', texture: 'mermaid_scale', baseColor: '#7ae2d6', darkColor: '#2d9e96', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 85, isAi: false,
    },
    {
      id: 'builtin_acc_45', name: 'Coroa Jardim Borboletas', category: 'acc', style: 'fantasy_fairy', description: 'Guirlanda encantada de flores lilás e rosas do jardim',
      cut: 'flower_crown', texture: 'floral', baseColor: '#cba8f7', darkColor: '#649e58', accentColor: '#ffd56b', trimColor: '#ff9ebb',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'embroidery', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 86, isAi: false,
    },
    {
      id: 'builtin_acc_46', name: 'Boina Arco-Íris Estrela', category: 'acc', style: 'kawaii_pastel', description: 'Boina pastel colorida em arco-íris com estrelinha dourada',
      cut: 'beret', texture: 'rainbow', baseColor: '#ff9ebb', darkColor: '#7fb6d9', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 87, isAi: false,
    },
    {
      id: 'builtin_acc_47', name: 'Óculos Estrela Festa', category: 'acc', style: 'party_glam', description: 'Óculos glamourosos rosa com estrelas brilhantes nas hastes',
      cut: 'sunglasses', texture: 'plain', baseColor: '#ff5277', darkColor: '#582c82', accentColor: '#c86dd7', trimColor: '#f7c948',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 88, isAi: false,
    },
    // +8 Novos Pets
    {
      id: 'builtin_acc_48', name: 'Pet Passarinho Azul', category: 'acc', style: 'fantasy_fairy', description: 'Passarinho azul encantado voando próximo ao ombro com lacinho',
      cut: 'pet_bird', texture: 'plain', baseColor: '#69b8f5', darkColor: '#3c7ec2', accentColor: '#ff8fab', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 89, isAi: false,
    },
    {
      id: 'builtin_acc_49', name: 'Pet Peixinho Dourado', category: 'acc', style: 'summer_breeze', description: 'Peixinho dourado nadando feliz em seu aquário brilhante',
      cut: 'pet_fish', texture: 'plain', baseColor: '#ff7b29', darkColor: '#d95314', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 90, isAi: false,
    },
    {
      id: 'builtin_acc_50', name: 'Pet Tartaruguinha', category: 'acc', style: 'summer_breeze', description: 'Tartaruguinha fofa com casco estampado e sorriso doce',
      cut: 'pet_turtle', texture: 'plain', baseColor: '#79d197', darkColor: '#3e8a5c', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 91, isAi: false,
    },
    {
      id: 'builtin_acc_51', name: 'Pet Joaninha', category: 'acc', style: 'fantasy_fairy', description: 'Joaninha vermelha de bolinhas pretas trazendo sorte ao jardim',
      cut: 'pet_ladybug', texture: 'plain', baseColor: '#e63946', darkColor: '#261c24', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 92, isAi: false,
    },
    {
      id: 'builtin_acc_52', name: 'Pet Abelhinha', category: 'acc', style: 'vintage_cottage', description: 'Abelhinha listrada voando com asinhas cintilantes',
      cut: 'pet_bee', texture: 'plain', baseColor: '#f7c948', darkColor: '#3b2618', accentColor: '#ff8fab', trimColor: '#e6f7ff',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 93, isAi: false,
    },
    {
      id: 'builtin_acc_53', name: 'Pet Dinossaurinho', category: 'acc', style: 'kawaii_pastel', description: 'Dinossaurinho verde menta com cristas amarelas fofinhas',
      cut: 'pet_dino', texture: 'plain', baseColor: '#82deb5', darkColor: '#48a87e', accentColor: '#ffd56b', trimColor: '#fff8dc',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 94, isAi: false,
    },
    {
      id: 'builtin_acc_54', name: 'Pet Unicórnio Bebê', category: 'acc', style: 'kawaii_pastel', description: 'Unicórnio bebê branquinho com crina arco-íris e chifre dourado',
      cut: 'pet_unicorn', texture: 'spark', baseColor: '#fff9fc', darkColor: '#e2c8dc', accentColor: '#ff8fab', trimColor: '#f7c948',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 95, isAi: false,
    },
    {
      id: 'builtin_acc_55', name: 'Pet Pandinha Fofo', category: 'acc', style: 'kawaii_pastel', description: 'Pandinha fofinho com orelhas redondas e lacinho verde',
      cut: 'pet_panda', texture: 'plain', baseColor: '#fffdf8', darkColor: '#28232d', accentColor: '#68b578', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 96, isAi: false,
    },
    // +20 Novos Acessórios
    {
      id: 'builtin_acc_56', name: 'Bolsa de Unicórnio', category: 'acc', style: 'kawaii_pastel', description: 'Bolsinha de unicórnio com chifre dourado e alça pastel',
      cut: 'unicorn_bag', texture: 'spark', baseColor: '#fff8fc', darkColor: '#e8d0e0', accentColor: '#ff8fab', trimColor: '#f7c948',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 97, isAi: false,
    },
    {
      id: 'builtin_acc_57', name: 'Mochila de Gatinho', category: 'acc', style: 'kawaii_pastel', description: 'Mochila escolar rosa com orelhinhas de gatinho e laço',
      cut: 'cat_backpack', texture: 'plain', baseColor: '#ffb5c8', darkColor: '#d97b96', accentColor: '#ff5277', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 98, isAi: false,
    },
    {
      id: 'builtin_acc_58', name: 'Coroa de Princesa do Gelo', category: 'acc', style: 'royal_fantasy', description: 'Coroa cristalina de gelo com flocos de neve brilhantes',
      cut: 'ice_crown', texture: 'frost_crystal', baseColor: '#b8e4ff', darkColor: '#6eb4eb', accentColor: '#ffffff', trimColor: '#e0f7ff',
      patternColor: '#ffffff', trim: 'none', collar: 'none', motif: 'flake', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 99, isAi: false,
    },
    {
      id: 'builtin_acc_59', name: 'Tiara de Arco-Íris', category: 'acc', style: 'kawaii_pastel', description: 'Tiara colorida com arco-íris e nuvens fofinhas',
      cut: 'rainbow_tiara', texture: 'rainbow', baseColor: '#ff9ebb', darkColor: '#7fb6d9', accentColor: '#ffe066', trimColor: '#ffffff',
      patternColor: '#ffffff', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 100, isAi: false,
    },
    {
      id: 'builtin_acc_60', name: 'Leque de Papel', category: 'acc', style: 'romantic_dress', description: 'Leque plissado artesanal floral com haste dourada',
      cut: 'paper_fan', texture: 'floral', baseColor: '#ff9ebb', darkColor: '#a64d6b', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#fff5d6', trim: 'none', collar: 'none', motif: 'embroidery', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 101, isAi: false,
    },
    {
      id: 'builtin_acc_61', name: 'Sombrinha de Renda', category: 'acc', style: 'romantic_dress', description: 'Sombrinha clássica com renda delicada e laço',
      cut: 'lace_parasol', texture: 'lace', baseColor: '#fff9f2', darkColor: '#d9c5b2', accentColor: '#ffb5c8', trimColor: '#fffdf6',
      patternColor: '#f2e4d8', trim: 'lace', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 102, isAi: false,
    },
    {
      id: 'builtin_acc_62', name: 'Violino Dourado com Arco', category: 'acc', style: 'royal_fantasy', description: 'Violino clássico envernizado com arco dourado',
      cut: 'violin_prop', texture: 'satin', baseColor: '#b55828', darkColor: '#6b2e10', accentColor: '#f7d560', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 103, isAi: false,
    },
    {
      id: 'builtin_acc_63', name: 'Prancha de Surf Tropical', category: 'acc', style: 'summer_breeze', description: 'Prancha tropical colorida com estampa de hibiscos',
      cut: 'surfboard', texture: 'tropical', baseColor: '#4dc4b2', darkColor: '#1e8a7d', accentColor: '#ff7096', trimColor: '#ffe066',
      patternColor: '#ffe066', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 104, isAi: false,
    },
    {
      id: 'builtin_acc_64', name: 'Cupcake Gigante Confeiteira', category: 'acc', style: 'kawaii_pastel', description: 'Cupcake gigante com glacê rosa e cereja no topo',
      cut: 'cupcake_prop', texture: 'plain', baseColor: '#ff9ebb', darkColor: '#d97092', accentColor: '#d9384a', trimColor: '#fff5e4',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 105, isAi: false,
    },
    {
      id: 'builtin_acc_65', name: 'Buquê de Noiva Flores', category: 'acc', style: 'romantic_dress', description: 'Buquê romântico de rosas brancas e fita de cetim',
      cut: 'bridal_bouquet', texture: 'floral', baseColor: '#ffb5c8', darkColor: '#649e58', accentColor: '#fff2cc', trimColor: '#fffdf8',
      patternColor: '#fffdf8', trim: 'lace', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 106, isAi: false,
    },
    {
      id: 'builtin_acc_66', name: 'Regador de Girassol', category: 'acc', style: 'vintage_cottage', description: 'Regador de jardim azul céu com girassol pintado',
      cut: 'sunflower_can', texture: 'plain', baseColor: '#70d6ff', darkColor: '#3b9cc9', accentColor: '#ffd43b', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 107, isAi: false,
    },
    {
      id: 'builtin_acc_67', name: 'Cartola Mini Palhacinha', category: 'acc', style: 'party_glam', description: 'Mini cartola colorida listrada com flor divertida',
      cut: 'clown_hat', texture: 'stripe', baseColor: '#ff5277', darkColor: '#d9384a', accentColor: '#ffe066', trimColor: '#4ecdc4',
      patternColor: '#ffe066', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 108, isAi: false,
    },
    {
      id: 'builtin_acc_68', name: 'Capacete Espacial Visor', category: 'acc', style: 'space_sci', description: 'Capacete bolha espacial transparente com aro neon',
      cut: 'space_helmet', texture: 'plain', baseColor: '#e8f4fc', darkColor: '#5be3f5', accentColor: '#5be3f5', trimColor: '#fffdf8',
      patternColor: '#fffdf8', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 109, isAi: false,
    },
    {
      id: 'builtin_acc_69', name: 'Arco & Aljava da Selva', category: 'acc', style: 'vintage_cottage', description: 'Arco artesanal e aljava com penas coloridas da floresta',
      cut: 'jungle_bow', texture: 'plain', baseColor: '#8f5938', darkColor: '#5c341a', accentColor: '#ff7096', trimColor: '#7bc96f',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 110, isAi: false,
    },
    {
      id: 'builtin_acc_70', name: 'Véu de Noivinha com Renda', category: 'acc', style: 'romantic_dress', description: 'Véu de tule leve com tiara de pérolas brilhantes',
      cut: 'bridal_veil', texture: 'lace', baseColor: '#fffdf9', darkColor: '#eadfe4', accentColor: '#ffb5c8', trimColor: '#fffdf9',
      patternColor: '#fffdf9', trim: 'lace', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 111, isAi: false,
    },
    {
      id: 'builtin_acc_71', name: 'Fones Neon Popstar', category: 'acc', style: 'party_glam', description: 'Headphone luminoso popstar rosa e azul neon',
      cut: 'neon_headphones', texture: 'plain', baseColor: '#ff5277', darkColor: '#241442', accentColor: '#5be3f5', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 112, isAi: false,
    },
    {
      id: 'builtin_acc_72', name: 'Bolsa de Nuvem Fofa', category: 'acc', style: 'kawaii_pastel', description: 'Bolsinha transversal de nuvem branquinha sorridente',
      cut: 'cloud_bag', texture: 'plain', baseColor: '#ffffff', darkColor: '#d9ecff', accentColor: '#f7c948', trimColor: '#ff9ebb',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 113, isAi: false,
    },
    {
      id: 'builtin_acc_73', name: 'Óculos de Coração', category: 'acc', style: 'summer_breeze', description: 'Óculos estilosos em formato de coração rosa rubi',
      cut: 'heart_glasses', texture: 'plain', baseColor: '#ff5277', darkColor: '#b52246', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'hearts', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 114, isAi: false,
    },
    {
      id: 'builtin_acc_74', name: 'Asas de Borboleta Neon', category: 'acc', style: 'fantasy_fairy', description: 'Asas mágicas de borboleta lilás e turquesa cintilante',
      cut: 'butterfly_wings', texture: 'spark', baseColor: '#c084fc', darkColor: '#7c3aed', accentColor: '#4deeea', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 115, isAi: false,
    },
    {
      id: 'builtin_acc_75', name: 'Cajado Guardiã da Noite', category: 'acc', style: 'fantasy_fairy', description: 'Cajado estelar com lua crescente e joia brilhante',
      cut: 'night_staff', texture: 'galaxy', baseColor: '#21265c', darkColor: '#111438', accentColor: '#f7d560', trimColor: '#fffdf6',
      patternColor: '#fff6b3', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 116, isAi: false,
    },
    // +20 Novos Pets (+4 Adereços Temáticos = 24 novos itens!)
    {
      id: 'builtin_acc_76', name: 'Pet Polvinho Roxo do Canal', category: 'acc', style: 'kawaii_pastel', description: 'Mascote oficial Polvinho Roxo do Canal com coroa dourada e sorriso fofo',
      cut: 'pet_octopus', texture: 'plain', baseColor: '#9b5de5', darkColor: '#7b2cbf', accentColor: '#f7c948', trimColor: '#fff5f8',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 117, isAi: false,
    },
    {
      id: 'builtin_acc_77', name: 'Pet Poodle Rosa', category: 'acc', style: 'party_glam', description: 'Poodle rosa fofinho com pompons e lacinho elegante',
      cut: 'pet_poodle', texture: 'plain', baseColor: '#ffb5d5', darkColor: '#e675a4', accentColor: '#ff5277', trimColor: '#fffdf8',
      patternColor: '#fffdf8', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 118, isAi: false,
    },
    {
      id: 'builtin_acc_78', name: 'Pet Unicórnio Mini', category: 'acc', style: 'kawaii_pastel', description: 'Mini unicórnio lilás com crina arco-íris e chifre brilhante',
      cut: 'pet_unicorn', texture: 'spark', baseColor: '#f3d8ff', darkColor: '#c084fc', accentColor: '#5be3f5', trimColor: '#f7c948',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 119, isAi: false,
    },
    {
      id: 'builtin_acc_79', name: 'Pet Dragãozinho Rubi', category: 'acc', style: 'royal_fantasy', description: 'Dragãozinho encantado com asas douradas e chifres fofos',
      cut: 'pet_dragon', texture: 'plain', baseColor: '#ef4444', darkColor: '#b91c1c', accentColor: '#fbbf24', trimColor: '#fde68a',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 120, isAi: false,
    },
    {
      id: 'builtin_acc_80', name: 'Pet Gatinho Algodão-Doce', category: 'acc', style: 'kawaii_pastel', description: 'Gatinho pastel rosa e azul com lacinho doce',
      cut: 'pet_cat', texture: 'cotton_candy', baseColor: '#ffcce2', darkColor: '#70d6ff', accentColor: '#ff5277', trimColor: '#ffffff',
      patternColor: '#ffffff', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 121, isAi: false,
    },
    {
      id: 'builtin_acc_81', name: 'Pet Capivara com Laranja', category: 'acc', style: 'vintage_cottage', description: 'Capivara tranquila com tangerina equilibrada na cabeça',
      cut: 'pet_capybara', texture: 'plain', baseColor: '#b07d52', darkColor: '#7d5230', accentColor: '#f97316', trimColor: '#fde68a',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 122, isAi: false,
    },
    {
      id: 'builtin_acc_82', name: 'Pet Axolote Rosa', category: 'acc', style: 'kawaii_pastel', description: 'Axolote aquático rosa bebê super sorridente',
      cut: 'pet_axolotl', texture: 'plain', baseColor: '#ff9ebb', darkColor: '#e37096', accentColor: '#ff477e', trimColor: '#fff0f6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 123, isAi: false,
    },
    {
      id: 'builtin_acc_83', name: 'Pet Pinguim Inverno', category: 'acc', style: 'cozy_winter', description: 'Pinguim fofinho com gravata-borboleta festiva',
      cut: 'pet_penguin', texture: 'plain', baseColor: '#2c3e50', darkColor: '#1a252f', accentColor: '#d9384a', trimColor: '#fffdf8',
      patternColor: '#fffdf8', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 124, isAi: false,
    },
    {
      id: 'builtin_acc_84', name: 'Pet Hamster Sementinha', category: 'acc', style: 'kawaii_pastel', description: 'Hamster dourado bochechudo segurando sua sementinha',
      cut: 'pet_hamster', texture: 'plain', baseColor: '#f6c28b', darkColor: '#d49656', accentColor: '#ff8fab', trimColor: '#fffdf8',
      patternColor: '#fffdf8', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 125, isAi: false,
    },
    {
      id: 'builtin_acc_85', name: 'Pet Sapinho da Floresta', category: 'acc', style: 'fantasy_fairy', description: 'Sapinho verde sorridente encantado da lagoa',
      cut: 'pet_frog', texture: 'plain', baseColor: '#74d680', darkColor: '#43a047', accentColor: '#ffb5c8', trimColor: '#fef9c3',
      patternColor: '#fffdf8', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 126, isAi: false,
    },
    {
      id: 'builtin_acc_86', name: 'Pet Dragãozinho do Gelo', category: 'acc', style: 'royal_fantasy', description: 'Dragãozinho cristalino azul gelo com asas prateadas',
      cut: 'pet_dragon', texture: 'frost_crystal', baseColor: '#7dd3fc', darkColor: '#0284c7', accentColor: '#e0f2fe', trimColor: '#ffffff',
      patternColor: '#ffffff', trim: 'none', collar: 'none', motif: 'flake', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 127, isAi: false,
    },
    {
      id: 'builtin_acc_87', name: 'Pet Gatinho Espacial', category: 'acc', style: 'space_sci', description: 'Gatinho cósmico azul galáxia com brilho estelar',
      cut: 'pet_cat', texture: 'galaxy', baseColor: '#312e81', darkColor: '#1e1b4b', accentColor: '#5be3f5', trimColor: '#e0f2fe',
      patternColor: '#ffffff', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 128, isAi: false,
    },
    {
      id: 'builtin_acc_88', name: 'Pet Cachorrinho Natal', category: 'acc', style: 'cozy_winter', description: 'Cachorrinho branquinho com laço natalino vermelho',
      cut: 'pet_dog', texture: 'plain', baseColor: '#fff9f0', darkColor: '#d4b898', accentColor: '#d9384a', trimColor: '#fffdf8',
      patternColor: '#fffdf8', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 129, isAi: false,
    },
    {
      id: 'builtin_acc_89', name: 'Pet Coelhinho Morango', category: 'acc', style: 'kawaii_pastel', description: 'Coelhinho rosa morango com orelhas fofas',
      cut: 'pet_bunny', texture: 'dots', baseColor: '#ff9ebb', darkColor: '#d96c8e', accentColor: '#7bc96f', trimColor: '#fff5f8',
      patternColor: '#fff5f8', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 130, isAi: false,
    },
    {
      id: 'builtin_acc_90', name: 'Pet Pandinha Arco-Íris', category: 'acc', style: 'kawaii_pastel', description: 'Pandinha kawaii com laço colorido neon',
      cut: 'pet_panda', texture: 'plain', baseColor: '#fffdf8', darkColor: '#6d28d9', accentColor: '#ff70a6', trimColor: '#fffdf8',
      patternColor: '#fffdf8', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 131, isAi: false,
    },
    {
      id: 'builtin_acc_91', name: 'Pet Corujinha da Neve', category: 'acc', style: 'cozy_winter', description: 'Corujinha branca das neves voando ao lado da boneca',
      cut: 'pet_owl', texture: 'frost_crystal', baseColor: '#f8fafc', darkColor: '#94a3b8', accentColor: '#38bdf8', trimColor: '#ffffff',
      patternColor: '#e0f2fe', trim: 'none', collar: 'none', motif: 'flake', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 132, isAi: false,
    },
    {
      id: 'builtin_acc_92', name: 'Pet Raposinha Ártica', category: 'acc', style: 'royal_fantasy', description: 'Raposinha branca gelada com laço azul celeste',
      cut: 'pet_fox', texture: 'plain', baseColor: '#f1f5f9', darkColor: '#64748b', accentColor: '#38bdf8', trimColor: '#ffffff',
      patternColor: '#ffffff', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 133, isAi: false,
    },
    {
      id: 'builtin_acc_93', name: 'Pet Ursinho Cupcake', category: 'acc', style: 'kawaii_pastel', description: 'Ursinho rosa morango super doce com gravata',
      cut: 'pet_bear', texture: 'plain', baseColor: '#ffb5c8', darkColor: '#d97092', accentColor: '#fde047', trimColor: '#fff5f8',
      patternColor: '#fff5f8', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 134, isAi: false,
    },
    {
      id: 'builtin_acc_94', name: 'Pet Passarinho Fogo', category: 'acc', style: 'party_glam', description: 'Passarinho fênix dourado e coral brilhante',
      cut: 'pet_bird', texture: 'flame', baseColor: '#ff6b35', darkColor: '#b91c1c', accentColor: '#fde047', trimColor: '#fff7ed',
      patternColor: '#fff7ed', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 135, isAi: false,
    },
    {
      id: 'builtin_acc_95', name: 'Pet Dinossaurinho Neon', category: 'acc', style: 'party_glam', description: 'Dinossaurinho roxo neon com cristas turquesa',
      cut: 'pet_dino', texture: 'plain', baseColor: '#a855f7', darkColor: '#6b21a8', accentColor: '#2dd4bf', trimColor: '#f3e8ff',
      patternColor: '#ffffff', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 136, isAi: false,
    },
    // +4 Adereços Temáticos Especiais
    {
      id: 'builtin_acc_96', name: 'Gorro de Papai Noel', category: 'acc', style: 'cozy_winter', description: 'Gorro natalino de veludo vermelho com pompom fofinho',
      cut: 'santa_hat', texture: 'velvet', baseColor: '#d9384a', darkColor: '#9e1f2d', accentColor: '#fffdf8', trimColor: '#fffdf8',
      patternColor: '#fffdf8', trim: 'fur', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 137, isAi: false,
    },
    {
      id: 'builtin_acc_97', name: 'Bengala Doce Natalina', category: 'acc', style: 'cozy_winter', description: 'Bengala gigante listrada de Natal com laço verde',
      cut: 'candy_cane_prop', texture: 'candy_cane', baseColor: '#ef4444', darkColor: '#b91c1c', accentColor: '#2f9e44', trimColor: '#fffdf8',
      patternColor: '#fffdf8', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 138, isAi: false,
    },
    {
      id: 'builtin_acc_98', name: 'Cetro Rainha do Gelo', category: 'acc', style: 'royal_fantasy', description: 'Cetro mágico com floco de neve brilhante cristalino',
      cut: 'ice_scepter', texture: 'frost_crystal', baseColor: '#bfe8ff', darkColor: '#6eb4eb', accentColor: '#ffffff', trimColor: '#e0f7ff',
      patternColor: '#ffffff', trim: 'none', collar: 'none', motif: 'flake', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 139, isAi: false,
    },
    {
      id: 'builtin_acc_99', name: 'Vassoura Mágica Bruxinha', category: 'acc', style: 'halloween', description: 'Vassoura mágica encantada com laço roxo',
      cut: 'witch_broom', texture: 'plain', baseColor: '#8a5a36', darkColor: '#5c341a', accentColor: '#9b59b6', trimColor: '#e6b85c',
      patternColor: '#fffdf8', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 140, isAi: false,
    },
  ];
  return list.map((bp) => buildAccFromBlueprint(bp));
}

// Re-export unused imports guard
export { denim, rib };
