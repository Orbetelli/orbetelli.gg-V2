import type { Idioma } from '@orbetelli-gg/data';
import { TILE, porta, type Enfeite, type Lugar } from './mapa-dados';

type Ctx = CanvasRenderingContext2D;

const CONTORNO = '#1a1420';
const OURO = '#f2c14e';

// ---------------- primitivas de pixel art ----------------

function r(ctx: Ctx, x: number, y: number, w: number, h: number, cor: string): void {
  ctx.fillStyle = cor;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Retângulo com contorno escuro de 1px (dá o acabamento "pixel art"). */
function bloco(ctx: Ctx, x: number, y: number, w: number, h: number, cor: string): void {
  r(ctx, x - 1, y - 1, w + 2, h + 2, CONTORNO);
  r(ctx, x, y, w, h, cor);
}

/** Telhado de duas águas em degraus, com telhas. */
function telhadoDuasAguas(
  ctx: Ctx, x: number, y: number, w: number, h: number,
  base: string, escuro: string, claro: string,
): void {
  for (let i = 0; i < h; i++) {
    // recuo diminui de cima para baixo, em degraus de 2px
    const recuo = Math.round(((h - 1 - i) / h) * (w / 2 - 6) / 2) * 2;
    const x0 = x + recuo;
    const largura = w - recuo * 2;
    r(ctx, x0 - 1, y + i, largura + 2, 1, CONTORNO);
    r(ctx, x0, y + i, largura, 1, i % 4 === 3 ? escuro : base);
    if (i % 4 !== 3) {
      const deslocamento = Math.floor(i / 4) % 2 ? 0 : 3;
      for (let xx = x0 + deslocamento; xx < x0 + largura; xx += 6) r(ctx, xx, y + i, 1, 1, escuro);
    }
    if (i === 0 || i === 1) r(ctx, x0, y + i, largura, 1, claro);
  }
  r(ctx, x, y + h, w, 1, CONTORNO);
  r(ctx, x + 2, y + h + 1, w - 4, 2, 'rgba(0,0,0,.25)'); // sombra do beiral
}

function tabuas(ctx: Ctx, x: number, y: number, w: number, h: number, base: string, escuro: string): void {
  r(ctx, x, y, w, h, base);
  for (let yy = 0; yy < h; yy += 5) {
    r(ctx, x, y + yy + 4, w, 1, escuro);
    const desloc = (yy / 5) % 2 ? 9 : 0;
    for (let xx = desloc; xx < w; xx += 18) r(ctx, x + xx, y + yy, 1, 4, escuro);
  }
}

function tijolos(ctx: Ctx, x: number, y: number, w: number, h: number, base: string, junta: string): void {
  r(ctx, x, y, w, h, base);
  for (let yy = 0; yy < h; yy += 5) {
    r(ctx, x, y + yy + 4, w, 1, junta);
    const desloc = (yy / 5) % 2 ? 5 : 0;
    for (let xx = desloc; xx < w; xx += 10) r(ctx, x + xx, y + yy, 1, 4, junta);
  }
}

function janela(
  ctx: Ctx, x: number, y: number, w: number, h: number,
  moldura: string, vidro: string, cruz = true,
): void {
  bloco(ctx, x, y, w, h, moldura);
  r(ctx, x + 2, y + 2, w - 4, h - 4, vidro);
  if (cruz) {
    r(ctx, x + Math.floor(w / 2) - 1, y + 2, 2, h - 4, moldura);
    r(ctx, x + 2, y + Math.floor(h / 2) - 1, w - 4, 2, moldura);
  }
  r(ctx, x + 3, y + 3, 2, 2, 'rgba(255,255,255,.55)'); // reflexo
  r(ctx, x - 2, y + h + 1, w + 4, 2, CONTORNO); // peitoril
}

function sombraPredio(ctx: Ctx, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = 'rgba(0,0,0,.22)';
  ctx.fillRect(x + w, y + 14, 5, h - 12);
  ctx.fillRect(x + 6, y + h, w - 1, 4);
}

// ---------------- prédios ----------------

/** Casa: chalé com enxaimel, chaminé e floreiras. */
function casa(ctx: Ctx, bx: number, by: number, W: number, H: number, l: Lugar): void {
  const topoParede = 38;
  sombraPredio(ctx, bx + 6, by + topoParede, W - 12, H - topoParede);

  // chaminé
  tijolos(ctx, bx + 18, by + 2, 10, 24, '#8a4b42', '#6b3a33');
  bloco(ctx, bx + 16, by, 14, 3, '#5a3a33');

  telhadoDuasAguas(ctx, bx, by + 4, W, topoParede - 2, '#8e3b3b', '#6e2a2a', '#b5574f');

  // parede de reboco com vigas de madeira
  const px = bx + 7, pw = W - 14, py = by + topoParede, ph = H - topoParede;
  bloco(ctx, px, py, pw, ph, '#ece1c4');
  const viga = '#5c3b2a';
  r(ctx, px, py, 3, ph, viga);
  r(ctx, px + pw - 3, py, 3, ph, viga);
  r(ctx, px, py + 12, pw, 2, viga);
  for (let i = 0; i < 10; i++) {
    r(ctx, px + 3 + i, py + 14 + i, 2, 1, viga); // mão-francesa esquerda
    r(ctx, px + pw - 5 - i, py + 14 + i, 2, 1, viga); // direita
  }

  // janelas com floreiras
  for (const jx of [px + 12, px + pw - 28]) {
    janela(ctx, jx, py + 16, 16, 14, '#5c3b2a', '#f6d77a');
    bloco(ctx, jx - 1, py + 32, 18, 4, '#7a4a2a');
    for (let f = 0; f < 6; f++) r(ctx, jx + 1 + f * 3, py + 30, 2, 2, f % 2 ? '#e5a3c7' : OURO);
  }

  porta3d(ctx, l, '#6b4426', true);
}

/** Forja: pedra, telhado de ardósia, chaminé grande e fornalha acesa. */
function forja(ctx: Ctx, bx: number, by: number, W: number, H: number, l: Lugar): void {
  const topoParede = 34;
  sombraPredio(ctx, bx + 4, by + topoParede, W - 8, H - topoParede);

  // chaminé de tijolo
  tijolos(ctx, bx + 96, by - 2, 14, 30, '#7a4a3a', '#5a3328');
  bloco(ctx, bx + 94, by - 4, 18, 3, '#3a2a24');

  telhadoDuasAguas(ctx, bx, by + 2, W, topoParede - 2, '#3d3a4a', '#2b2936', '#5a5670');

  const px = bx + 5, pw = W - 10, py = by + topoParede, ph = H - topoParede;
  r(ctx, px - 1, py - 1, pw + 2, ph + 2, CONTORNO);
  tijolos(ctx, px, py, pw, ph, '#77708a', '#5e5870');
  r(ctx, px, py, pw, 3, '#5e5870');

  // boca da fornalha (arco)
  const fx = px + 8, fy = py + 18, fw = 30, fh = ph - 18;
  r(ctx, fx - 2, fy - 2, fw + 4, fh + 2, '#4a4458');
  r(ctx, fx, fy + 4, fw, fh - 4, '#2a1610');
  r(ctx, fx + 4, fy, fw - 8, 4, '#2a1610');
  r(ctx, fx + 3, fy + fh - 12, fw - 6, 12, '#c2521f');
  r(ctx, fx + 7, fy + fh - 9, fw - 14, 9, '#f2833a');
  r(ctx, fx + 11, fy + fh - 6, fw - 22, 6, '#ffd27a');

  // janela com brilho laranja
  janela(ctx, px + pw - 30, py + 16, 16, 14, '#3a3346', '#f2a35a');

  // placa com espada
  bloco(ctx, px + pw / 2 - 12, py + 4, 24, 12, '#5c3b2a');
  r(ctx, px + pw / 2 - 8, py + 9, 14, 2, '#d9dde3');
  r(ctx, px + pw / 2 + 5, py + 7, 2, 6, OURO);

  porta3d(ctx, l, '#3a2a1f', false, '#9a97a8');
}

/** Biblioteca: frontão clássico, colunas, escadaria e porta em arco. */
function biblioteca(ctx: Ctx, bx: number, by: number, W: number, H: number, l: Lugar): void {
  const topoParede = 36;
  sombraPredio(ctx, bx + 4, by + topoParede, W - 8, H - topoParede);

  // frontão (triângulo) e janela redonda
  telhadoDuasAguas(ctx, bx, by + 2, W, 26, '#5c3b7a', '#43285a', '#7e57a3');
  bloco(ctx, bx + W / 2 - 5, by + 12, 10, 10, OURO);
  r(ctx, bx + W / 2 - 1, by + 12, 2, 10, '#c99a2e');
  r(ctx, bx + W / 2 - 5, by + 16, 10, 2, '#c99a2e');

  // entablamento
  bloco(ctx, bx + 2, by + 29, W - 4, 7, '#e8dfc8');
  r(ctx, bx + 2, by + 33, W - 4, 1, '#bfb393');

  // parede de blocos de pedra
  const px = bx + 6, pw = W - 12, py = by + topoParede, ph = H - topoParede - 8;
  r(ctx, px - 1, py, pw + 2, ph + 1, CONTORNO);
  tijolos(ctx, px, py, pw, ph, '#d9cfb6', '#c4b898');

  // janelas altas em arco entre as colunas
  for (const jx of [px + 12, px + pw - 22]) {
    bloco(ctx, jx, py + 10, 10, 26, '#43285a');
    r(ctx, jx + 2, py + 12, 6, 22, '#8fc7ff');
    r(ctx, jx + 1, py + 8, 8, 2, '#43285a');
    r(ctx, jx + 3, py + 13, 2, 3, 'rgba(255,255,255,.6)');
  }

  // livros coloridos acima da porta
  ['#8fc7ff', '#e5484d', '#5fd59a', OURO, '#b39dff'].forEach((c, i) => {
    r(ctx, bx + W / 2 - 13 + i * 5, py + 4, 4, 10, c);
    r(ctx, bx + W / 2 - 13 + i * 5, py + 4, 4, 1, 'rgba(255,255,255,.4)');
  });

  // colunas
  for (const cx of [px + 2, px + 30, px + pw - 36, px + pw - 8]) {
    bloco(ctx, cx, py, 6, ph, '#f3ecd9');
    r(ctx, cx + 4, py, 2, ph, '#d8ceb3');
    r(ctx, cx - 1, py, 8, 3, '#e8dfc8');
    r(ctx, cx - 1, py + ph - 3, 8, 3, '#e8dfc8');
  }

  // escadaria
  for (let i = 0; i < 3; i++) {
    const recuo = 6 - i * 3;
    r(ctx, bx + recuo, by + H - 8 + i * 3, W - recuo * 2, 3, i % 2 ? '#cfc4a8' : '#e2d8bd');
  }

  // porta em arco
  const p = porta(l);
  const dx = p.x * TILE, dy = p.y * TILE - 8;
  bloco(ctx, dx + 2, dy + 2, 12, 22, '#2b2448');
  r(ctx, dx + 4, dy, 8, 2, '#2b2448');
  r(ctx, dx + 7, dy + 4, 2, 18, '#1d1838');
  r(ctx, dx + 10, dy + 13, 2, 2, OURO);
}

/** Vila da Saúde: clínica com cruz no telhado, faixa azul, toldo e portas de vidro. */
function vila(ctx: Ctx, bx: number, by: number, W: number, H: number, l: Lugar): void {
  const topoParede = 26;
  sombraPredio(ctx, bx + 4, by + topoParede, W - 8, H - topoParede);

  // placa da cruz no topo
  bloco(ctx, bx + W / 2 - 16, by, 32, 20, '#ffffff');
  r(ctx, bx + W / 2 - 3, by + 3, 6, 14, '#e5484d');
  r(ctx, bx + W / 2 - 8, by + 7, 16, 6, '#e5484d');
  r(ctx, bx + W / 2 - 12, by + 20, 2, 6, '#9a97a8');
  r(ctx, bx + W / 2 + 10, by + 20, 2, 6, '#9a97a8');

  // platibanda (telhado reto)
  const px = bx + 4, pw = W - 8;
  bloco(ctx, px - 2, by + 20, pw + 4, 8, '#3b6a8a');
  r(ctx, px - 2, by + 20, pw + 4, 2, '#5b8db0');

  // parede de azulejo branco
  const py = by + topoParede + 2, ph = H - topoParede - 2;
  bloco(ctx, px, py, pw, ph, '#f2efe8');
  for (let yy = 0; yy < ph; yy += 8) r(ctx, px, py + yy, pw, 1, '#e2ded4');
  for (let xx = 0; xx < pw; xx += 8) r(ctx, px + xx, py, 1, ph, '#e2ded4');
  r(ctx, px, py + 10, pw, 4, '#3b6a8a');

  // janelas largas
  for (const jx of [px + 6, px + pw - 38]) janela(ctx, jx, py + 20, 32, 16, '#3b6a8a', '#a9d4f2');

  // toldo listrado
  const p = porta(l);
  const dx = p.x * TILE;
  for (let i = 0; i < 9; i++) r(ctx, dx - 12 + i * 5, py + 36, 5, 6, i % 2 ? '#ffffff' : '#3b6a8a');
  r(ctx, dx - 12, py + 42, 45, 1, CONTORNO);

  // porta dupla de vidro
  bloco(ctx, dx - 6, py + 44, 28, ph - 44, '#3b6a8a');
  r(ctx, dx - 4, py + 46, 11, ph - 46, '#a9d4f2');
  r(ctx, dx + 9, py + 46, 11, ph - 46, '#a9d4f2');
  r(ctx, dx - 3, py + 47, 2, 4, 'rgba(255,255,255,.7)');
}

/** Taverna: madeira, telhado laranja, venezianas, placa da caneca e lanternas. */
function taverna(ctx: Ctx, bx: number, by: number, W: number, H: number, l: Lugar): void {
  const topoParede = 38;
  sombraPredio(ctx, bx + 4, by + topoParede, W - 8, H - topoParede);

  telhadoDuasAguas(ctx, bx, by + 2, W, topoParede - 2, '#a0602e', '#7a4520', '#c98a4a');
  // água-furtada (janelinha no telhado)
  bloco(ctx, bx + W / 2 - 7, by + 12, 14, 12, '#8a5a34');
  r(ctx, bx + W / 2 - 4, by + 15, 8, 7, '#f6d77a');

  const px = bx + 5, pw = W - 10, py = by + topoParede, ph = H - topoParede;
  r(ctx, px - 1, py - 1, pw + 2, ph + 2, CONTORNO);
  tabuas(ctx, px, py, pw, ph, '#b07a48', '#8a5a34');
  r(ctx, px, py, 4, ph, '#5c3b2a');
  r(ctx, px + pw - 4, py, 4, ph, '#5c3b2a');

  // janelas com venezianas verdes
  for (const jx of [px + 12, px + pw - 30]) {
    janela(ctx, jx, py + 12, 18, 14, '#5c3b2a', '#f6c25a');
    bloco(ctx, jx - 6, py + 12, 4, 14, '#3d7a5f');
    bloco(ctx, jx + 20, py + 12, 4, 14, '#3d7a5f');
  }

  // porta dupla com ferragens
  const p = porta(l);
  const dx = p.x * TILE;
  bloco(ctx, dx - 6, py + 32, 28, ph - 32, '#6b4426');
  r(ctx, dx + 7, py + 32, 2, ph - 32, '#4a2e1a');
  r(ctx, dx - 6, py + 38, 28, 2, '#3a3346');
  r(ctx, dx - 6, py + 50, 28, 2, '#3a3346');
  r(ctx, dx + 4, py + 44, 2, 2, OURO);
  r(ctx, dx + 10, py + 44, 2, 2, OURO);

  // placa com caneca, pendurada sobre a porta
  r(ctx, dx + 2, py + 13, 1, 3, '#3a3346');
  r(ctx, dx + 13, py + 13, 1, 3, '#3a3346');
  bloco(ctx, dx, py + 16, 16, 12, '#5c3b2a');
  r(ctx, dx + 4, py + 19, 6, 7, OURO);
  r(ctx, dx + 10, py + 21, 2, 3, OURO);
  r(ctx, dx + 4, py + 18, 6, 2, '#ffffff');

  // lanternas (o brilho anima no motor)
  for (const lx of [dx - 12, dx + 20]) {
    bloco(ctx, lx, py + 30, 4, 6, '#ffd27a');
  }
}

/** Porta comum (casa e forja): batente, arco opcional e degrau. */
function porta3d(ctx: Ctx, l: Lugar, madeira: string, arco: boolean, ferragem?: string): void {
  const p = porta(l);
  const x = p.x * TILE + 2;
  const y = p.y * TILE - 6;
  bloco(ctx, x, y, 12, 22, madeira);
  if (arco) r(ctx, x + 2, y - 2, 8, 2, madeira);
  r(ctx, x + 2, y + 3, 1, 16, 'rgba(0,0,0,.25)');
  r(ctx, x + 6, y + 3, 1, 16, 'rgba(0,0,0,.25)');
  if (ferragem) {
    r(ctx, x, y + 5, 12, 2, ferragem);
    r(ctx, x, y + 15, 12, 2, ferragem);
  }
  r(ctx, x + 9, y + 11, 2, 2, OURO);
  r(ctx, x - 2, y + 22, 16, 2, '#9a8f78'); // degrau
}

const DESENHOS: Record<Lugar['id'], typeof casa> = { casa, forja, biblioteca, vila, taverna };

export function desenharPredio(ctx: Ctx, l: Lugar, idioma: Idioma): void {
  const bx = l.x * TILE;
  const by = l.y * TILE;
  DESENHOS[l.id](ctx, bx, by, l.w * TILE, l.h * TILE, l);
  desenharPlaca(ctx, l, idioma);
}

function desenharPlaca(ctx: Ctx, l: Lugar, idioma: Idioma): void {
  const texto = idioma === 'pt' ? l.nome.pt : l.nome.en;
  ctx.font = '8px "Press Start 2P", monospace';
  const largura = Math.ceil(ctx.measureText(texto).width) + 10;
  const x = Math.round(l.x * TILE + (l.w * TILE) / 2 - largura / 2);
  const y = l.y * TILE - 18;
  r(ctx, x - 1, y - 1, largura + 2, 15, CONTORNO);
  r(ctx, x, y, largura, 13, '#efe4c8');
  r(ctx, x + 1, y + 1, largura - 2, 11, '#1b1d33');
  ctx.fillStyle = '#efe4c8';
  ctx.textBaseline = 'top';
  ctx.fillText(texto, x + 5, y + 3);
}

// ---------------- enfeites (objetos do lado de fora) ----------------

export function desenharEnfeite(ctx: Ctx, e: Enfeite): void {
  const x = e.x * TILE;
  const y = e.y * TILE;
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.fillRect(x + 2, y + 13, 12, 3);

  switch (e.tipo) {
    case 'cerca':
      r(ctx, x, y + 6, 16, 2, '#d8ceb3');
      r(ctx, x, y + 11, 16, 2, '#d8ceb3');
      for (const px of [2, 8, 14]) {
        r(ctx, x + px - 1, y + 4, 3, 11, '#f3ecd9');
        r(ctx, x + px, y + 3, 1, 1, '#f3ecd9');
        r(ctx, x + px + 1, y + 4, 1, 11, '#bfb393');
      }
      break;
    case 'correio':
      bloco(ctx, x + 7, y + 7, 2, 8, '#5c3b2a');
      bloco(ctx, x + 3, y + 2, 10, 6, '#3b6a8a');
      r(ctx, x + 12, y + 1, 2, 4, '#e5484d');
      break;
    case 'bigorna':
      bloco(ctx, x + 5, y + 10, 6, 5, '#5c3b2a');
      bloco(ctx, x + 2, y + 6, 12, 4, '#4a4a55');
      r(ctx, x + 2, y + 6, 12, 1, '#8a8a99');
      r(ctx, x + 13, y + 7, 3, 2, '#4a4a55');
      break;
    case 'barril':
      bloco(ctx, x + 3, y + 3, 10, 12, '#8a5a34');
      r(ctx, x + 3, y + 5, 10, 1, '#3a3346');
      r(ctx, x + 3, y + 12, 10, 1, '#3a3346');
      r(ctx, x + 5, y + 3, 1, 12, '#a87245');
      break;
    case 'poste':
      bloco(ctx, x + 7, y + 4, 2, 11, '#2b2448');
      bloco(ctx, x + 5, y, 6, 5, '#ffd27a');
      r(ctx, x + 5, y, 6, 1, '#2b2448');
      break;
    case 'banco':
      bloco(ctx, x + 1, y + 7, 14, 3, '#8a5a34');
      bloco(ctx, x + 1, y + 3, 14, 2, '#8a5a34');
      r(ctx, x + 2, y + 10, 2, 5, '#3a3346');
      r(ctx, x + 12, y + 10, 2, 5, '#3a3346');
      break;
    case 'vaso':
      bloco(ctx, x + 4, y + 9, 8, 6, '#b5574f');
      r(ctx, x + 3, y + 3, 10, 6, '#3d7a5f');
      r(ctx, x + 5, y + 2, 2, 2, '#e5a3c7');
      r(ctx, x + 9, y + 4, 2, 2, OURO);
      break;
  }
}

// ---------------- luzes animadas (desenhadas a cada quadro) ----------------

/** Brilho redondo e suave (gradiente radial). */
function brilho(ctx: Ctx, cx: number, cy: number, raio: number, cor: string, forca: number): void {
  if (raio <= 0 || forca <= 0) return;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, raio);
  g.addColorStop(0, cor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = Math.min(1, 0.55 * forca);
  ctx.fillStyle = g;
  ctx.fillRect(cx - raio, cy - raio, raio * 2, raio * 2);
  ctx.globalAlpha = 1;
}

export function desenharLuzes(ctx: Ctx, lugares: Lugar[], enfeites: Enfeite[], agora: number, forca = 1): void {
  const pisca = (fase: number) => forca * (0.75 + 0.25 * Math.sin(agora / 180 + fase) * Math.sin(agora / 97 + fase * 2));

  for (const l of lugares) {
    const bx = l.x * TILE;
    const by = l.y * TILE;
    const H = l.h * TILE;
    if (l.id === 'forja') {
      brilho(ctx, bx + 5 + 8 + 15, by + H - 10, 30, '#f2833a', pisca(1));
    }
    if (l.id === 'taverna') {
      const dx = porta(l).x * TILE;
      const py = by + 38;
      brilho(ctx, dx - 10, py + 33, 10, '#ffd27a', pisca(2));
      brilho(ctx, dx + 22, py + 33, 10, '#ffd27a', pisca(3));
    }
  }
  for (const e of enfeites) {
    if (e.tipo === 'poste') brilho(ctx, e.x * TILE + 8, e.y * TILE + 2, 10, '#ffd27a', pisca(e.x));
  }
}

// ---------------- noite: janelas acesas ----------------

/** Janelas de cada prédio (px relativos ao canto do prédio), iguais às desenhadas acima. */
const JANELAS: Record<Lugar['id'], [number, number, number, number][]> = {
  casa: [[19, 54, 16, 14], [77, 54, 16, 14]],
  forja: [[93, 50, 16, 14]],
  biblioteca: [[18, 46, 10, 26], [100, 46, 10, 26], [59, 12, 10, 10]],
  vila: [[10, 48, 32, 16], [86, 48, 32, 16]],
  taverna: [[17, 50, 18, 14], [93, 50, 18, 14], [60, 15, 8, 7]],
};

/** Chamar com globalCompositeOperation = 'lighter' para as janelas "brilharem". */
export function desenharJanelasAcesas(ctx: Ctx, lugares: Lugar[], agora: number): void {
  for (const l of lugares) {
    const bx = l.x * TILE;
    const by = l.y * TILE;
    JANELAS[l.id].forEach(([x, y, w, h], i) => {
      const tremor = 0.9 + 0.1 * Math.sin(agora / 400 + i + l.x);
      brilho(ctx, bx + x + w / 2, by + y + h / 2 + 4, Math.max(w, h) + 10, '#ffb347', 0.8 * tremor);
      ctx.globalAlpha = 0.45 * tremor;
      ctx.fillStyle = '#ffd27a';
      ctx.fillRect(bx + x + 1, by + y + 1, w - 2, h - 2);
    });
  }
  ctx.globalAlpha = 1;
}

/** Luz em volta do jogador à noite (lanterna). */
export function desenharLanterna(ctx: Ctx, cx: number, cy: number): void {
  brilho(ctx, cx, cy, 40, '#ffe2a8', 0.55);
}

// ---------------- épocas do ano ----------------

/** Lâmpadas do pisca-pisca: beiral da casa e da taverna. */
function lampadasNatal(lugares: Lugar[]): { x: number; y: number }[] {
  const pontos: { x: number; y: number }[] = [];
  for (const l of lugares) {
    if (l.id !== 'casa' && l.id !== 'taverna') continue;
    const bx = l.x * TILE;
    const by = l.y * TILE + (l.id === 'casa' ? 41 : 40);
    for (let x = bx + 8; x < bx + l.w * TILE - 8; x += 7) {
      pontos.push({ x, y: by + ((x / 7) % 2 ? 1 : 0) });
    }
  }
  return pontos;
}

const CORES_NATAL = ['#e5484d', '#5fd59a', '#f2c14e', '#8fc7ff'];

/** Objetos da época (desenhados antes da tinta da noite). */
export function desenharEpoca(ctx: Ctx, estacao: 'natal' | 'halloween' | null, lugares: Lugar[], agora: number): void {
  if (estacao === 'natal') {
    const pontos = lampadasNatal(lugares);
    ctx.fillStyle = '#2a2230';
    for (const p of pontos) ctx.fillRect(p.x - 3, p.y - 1, 7, 1); // fio
    pontos.forEach((p, i) => {
      const cor = CORES_NATAL[(i + Math.floor(agora / 500)) % CORES_NATAL.length];
      r(ctx, p.x, p.y, 2, 2, cor);
    });
  }
  if (estacao === 'halloween') {
    for (const [tx, ty] of ABOBORAS) {
      const x = tx * TILE;
      const y = ty * TILE;
      bloco(ctx, x + 3, y + 7, 10, 8, '#e8762b');
      r(ctx, x + 7, y + 7, 1, 8, '#b85a1f');
      r(ctx, x + 7, y + 4, 2, 3, '#3d7a5f');
      r(ctx, x + 5, y + 9, 2, 2, '#2a1610');
      r(ctx, x + 9, y + 9, 2, 2, '#2a1610');
      r(ctx, x + 5, y + 12, 6, 1, '#2a1610');
    }
  }
}

const ABOBORAS: [number, number][] = [[6, 9], [24, 9], [38, 10], [18, 20], [45, 19]];

/** Brilho da época à noite (lâmpadas e abóboras), em modo 'lighter'. */
export function desenharLuzesEpoca(ctx: Ctx, estacao: 'natal' | 'halloween' | null, lugares: Lugar[], agora: number): void {
  if (estacao === 'natal') {
    lampadasNatal(lugares).forEach((p, i) => {
      brilho(ctx, p.x + 1, p.y + 1, 5, CORES_NATAL[(i + Math.floor(agora / 500)) % CORES_NATAL.length], 1);
    });
  }
  if (estacao === 'halloween') {
    for (const [tx, ty] of ABOBORAS) {
      brilho(ctx, tx * TILE + 8, ty * TILE + 10, 16, '#ff9a3a', 0.8 + 0.2 * Math.sin(agora / 200 + tx));
    }
  }
  ctx.globalAlpha = 1;
}

// ---------------- baú da recompensa ----------------

export function desenharBau(ctx: Ctx, x: number, y: number, aberto: boolean, agora: number): void {
  ctx.fillStyle = 'rgba(0,0,0,.25)';
  ctx.fillRect(x + 1, y + 13, 14, 3);
  if (aberto) {
    bloco(ctx, x + 2, y + 2, 12, 4, '#7a4a2a'); // tampa levantada
    r(ctx, x + 2, y + 2, 12, 1, '#a87245');
  }
  bloco(ctx, x + 2, y + 6, 12, 8, '#8a5a34');
  r(ctx, x + 2, y + 6, 12, 1, '#a87245');
  r(ctx, x + 2, y + 9, 12, 1, OURO);
  if (!aberto) {
    bloco(ctx, x + 1, y + 3, 14, 4, '#7a4a2a');
    r(ctx, x + 1, y + 3, 14, 1, '#a87245');
    r(ctx, x + 7, y + 6, 2, 3, OURO); // fechadura
    // brilhos girando em volta
    const t = agora / 400;
    for (let i = 0; i < 3; i++) {
      const a = t + (i * Math.PI * 2) / 3;
      r(ctx, x + 7 + Math.round(Math.cos(a) * 9), y + 7 + Math.round(Math.sin(a) * 7), 1, 1, '#fff6c8');
    }
  } else {
    r(ctx, x + 4, y + 6, 8, 2, '#f6e7b0'); // pergaminho dentro
  }
}
