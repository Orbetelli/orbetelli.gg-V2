import type { Texto } from '@orbetelli-gg/data';

/** Tamanho de um tile em pixels do mundo (o zoom da tela multiplica isso). */
export const TILE = 16;
export const LARGURA = 48;
export const ALTURA = 28;

/**
 * Tipos de tile:
 *  g grama · c caminho · a água · p ponte · t árvore · f flor
 * Prédios não entram aqui: são objetos em LUGARES, desenhados por cima.
 */
export type Tile = 'g' | 'c' | 'a' | 'p' | 't' | 'f';

export interface Lugar {
  id: 'casa' | 'forja' | 'biblioteca' | 'vila' | 'taverna';
  nome: Texto;
  /** Para onde a porta leva. */
  rota: string;
  /** Posição e tamanho em tiles (inclui o telhado). */
  x: number;
  y: number;
  w: number;
  h: number;
  telhado: string;
  parede: string;
}

export const LUGARES: Lugar[] = [
  { id: 'casa', nome: { pt: 'Casa · Status', en: 'Home · Status' }, rota: '/menu/status', x: 4, y: 4, w: 7, h: 5, telhado: '#7a3b3b', parede: '#e2d6b8' },
  { id: 'forja', nome: { pt: 'Forja · Missões', en: 'Forge · Quests' }, rota: '/menu/missoes', x: 19, y: 3, w: 8, h: 6, telhado: '#4a4458', parede: '#6e6680' },
  { id: 'biblioteca', nome: { pt: 'Biblioteca · Equipamento', en: 'Library · Equipment' }, rota: '/menu/equipamento', x: 35, y: 3, w: 8, h: 6, telhado: '#5c3b7a', parede: '#d9cfb6' },
  { id: 'vila', nome: { pt: 'Vila da Saúde · Diário', en: 'Health Village · Journal' }, rota: '/menu/diario', x: 9, y: 15, w: 8, h: 6, telhado: '#3b6a8a', parede: '#e8e4da' },
  { id: 'taverna', nome: { pt: 'Taverna · Contato', en: 'Tavern · Contact' }, rota: '/menu/salvar', x: 36, y: 15, w: 8, h: 6, telhado: '#8a5a34', parede: '#b98a5a' },
];

/** Tile da porta: meio da parede de baixo. */
export function porta(l: Lugar): { x: number; y: number } {
  return { x: l.x + Math.floor(l.w / 2), y: l.y + l.h - 1 };
}

export interface Npc {
  id: 'guia';
  nome: string;
  x: number; // tile
  y: number; // tile
  dialogo: string; // id em dialogos.json
}

export const NPCS: Npc[] = [{ id: 'guia', nome: 'Guia da Vila', x: 15, y: 10, dialogo: 'guia-mapa' }];

export interface Enfeite {
  tipo: 'cerca' | 'correio' | 'bigorna' | 'barril' | 'poste' | 'banco' | 'vaso';
  x: number; // tile
  y: number; // tile
}

/** Objetos do lado de fora dos prédios (todos bloqueiam a passagem). */
export const ENFEITES: Enfeite[] = [
  { tipo: 'cerca', x: 4, y: 9 },
  { tipo: 'cerca', x: 5, y: 9 },
  { tipo: 'correio', x: 8, y: 9 },
  { tipo: 'cerca', x: 9, y: 9 },
  { tipo: 'cerca', x: 10, y: 9 },
  { tipo: 'bigorna', x: 21, y: 9 },
  { tipo: 'barril', x: 25, y: 9 },
  { tipo: 'poste', x: 37, y: 9 },
  { tipo: 'poste', x: 41, y: 9 },
  { tipo: 'vaso', x: 8, y: 20 },
  { tipo: 'banco', x: 17, y: 20 },
  { tipo: 'barril', x: 35, y: 20 },
  { tipo: 'barril', x: 44, y: 20 },
  { tipo: 'vaso', x: 44, y: 19 },
];

/** Onde o baú da "Jornada completa" aparece (tile), ao lado da Taverna. */
export const BAU = { x: 35, y: 19 };

/** Onde o jogador nasce (tile). */
export const INICIO = { x: 8, y: 12 };

/** Monta a grade de tiles do Reino do ABC. */
export function gerarTiles(): Tile[][] {
  const m: Tile[][] = Array.from({ length: ALTURA }, () => Array.from({ length: LARGURA }, () => 'g' as Tile));
  const pinta = (x0: number, y0: number, x1: number, y1: number, t: Tile) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (m[y]?.[x] !== undefined) m[y][x] = t;
  };

  // Rio de norte a sul
  pinta(30, 0, 31, ALTURA - 1, 'a');

  // Estrada principal e estrada de baixo, com pontes
  pinta(2, 12, 45, 13, 'c');
  pinta(5, 21, 45, 22, 'c');
  pinta(25, 14, 26, 20, 'c'); // ligação entre as duas estradas
  pinta(30, 12, 31, 13, 'p');
  pinta(30, 21, 31, 22, 'p');

  // Caminho de cada porta até a estrada
  for (const l of LUGARES) {
    const p = porta(l);
    if (p.y < 12) pinta(p.x, p.y + 1, p.x, 11, 'c');
    else pinta(p.x, p.y + 1, p.x, 20, 'c');
  }

  // Árvores na borda do mapa
  pinta(0, 0, LARGURA - 1, 0, 't');
  pinta(0, ALTURA - 1, LARGURA - 1, ALTURA - 1, 't');
  pinta(0, 0, 0, ALTURA - 1, 't');
  pinta(LARGURA - 1, 0, LARGURA - 1, ALTURA - 1, 't');
  // A borda não fecha o rio nem as estradas que saem do mapa
  pinta(30, 0, 31, 0, 'a');
  pinta(30, ALTURA - 1, 31, ALTURA - 1, 'a');

  // Bosques e flores
  const arvores: [number, number][] = [
    [2, 2], [3, 2], [2, 3], [14, 2], [15, 2], [15, 3], [28, 4], [28, 5], [27, 9],
    [45, 3], [45, 4], [44, 9], [2, 17], [3, 17], [2, 18], [20, 17], [21, 17], [21, 18],
    [33, 16], [33, 17], [46, 16], [22, 25], [23, 25], [10, 25], [40, 25],
  ];
  for (const [x, y] of arvores) if (m[y][x] === 'g') m[y][x] = 't';

  const flores: [number, number][] = [
    [12, 9], [13, 10], [17, 6], [33, 9], [34, 10], [44, 13 - 3], [6, 24], [18, 24], [28, 18], [42, 24],
  ];
  for (const [x, y] of flores) if (m[y][x] === 'g') m[y][x] = 'f';

  return m;
}

/** Tiles em que não dá para andar. */
export function tileSolido(t: Tile | undefined): boolean {
  return t === undefined || t === 'a' || t === 't';
}
