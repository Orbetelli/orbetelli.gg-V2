import type { SpriteDef } from './sprites';
import type { Texto } from './types';

/**
 * Gerador de personagens em pixel art (12×16) por camadas:
 * corpo → parte de baixo → parte de cima → calçado → cabelo.
 * Cada camada usa letras; "." deixa a camada de baixo aparecer.
 *   S pele · E olhos · M boca · H cabelo · C roupa de cima · D detalhe
 *   P roupa de baixo · B calçado · W sola
 */

export type Corpo = 'masc' | 'fem';
export type EstiloCabelo = 'curto' | 'espetado' | 'raspado' | 'longo' | 'rabo' | 'cacheado';
export type ParteCima = 'camiseta' | 'regata' | 'moletom' | 'camisa' | 'vestido';
export type ParteBaixo = 'calca' | 'bermuda' | 'saia';
export type Calcado = 'tenis' | 'botas';
export type TipoPet = 'nenhum' | 'gato' | 'cachorro' | 'coelho' | 'hamster';

export interface AvatarConfig {
  corpo: Corpo;
  pele: string;
  cabelo: EstiloCabelo;
  corCabelo: string;
  cima: ParteCima;
  corCima: string;
  baixo: ParteBaixo;
  corBaixo: string;
  calcado: Calcado;
  corCalcado: string;
  /** Bichinho que segue o visitante pelo mapa. */
  pet: TipoPet;
  corPet: string;
}

export interface Opcao<T extends string> {
  id: T;
  nome: Texto;
}

export interface Cor {
  hex: string;
  nome: Texto;
}

// ---------------- opções que aparecem na tela de criação ----------------

export const CORPOS: Opcao<Corpo>[] = [
  { id: 'masc', nome: { pt: 'Homem', en: 'Man' } },
  { id: 'fem', nome: { pt: 'Mulher', en: 'Woman' } },
];

export const PELES: Cor[] = [
  { hex: '#f3d2b3', nome: { pt: 'Clara', en: 'Light' } },
  { hex: '#e0a77a', nome: { pt: 'Média clara', en: 'Medium light' } },
  { hex: '#c68857', nome: { pt: 'Média', en: 'Medium' } },
  { hex: '#9a6640', nome: { pt: 'Morena', en: 'Medium dark' } },
  { hex: '#6b4429', nome: { pt: 'Escura', en: 'Dark' } },
];

export const CABELOS: Opcao<EstiloCabelo>[] = [
  { id: 'curto', nome: { pt: 'Curto', en: 'Short' } },
  { id: 'espetado', nome: { pt: 'Espetado', en: 'Spiky' } },
  { id: 'raspado', nome: { pt: 'Raspado', en: 'Buzz cut' } },
  { id: 'longo', nome: { pt: 'Longo', en: 'Long' } },
  { id: 'rabo', nome: { pt: 'Rabo de cavalo', en: 'Ponytail' } },
  { id: 'cacheado', nome: { pt: 'Cacheado', en: 'Curly' } },
];

export const CORES_CABELO: Cor[] = [
  { hex: '#1c1714', nome: { pt: 'Preto', en: 'Black' } },
  { hex: '#5a3a24', nome: { pt: 'Castanho', en: 'Brown' } },
  { hex: '#e0b85c', nome: { pt: 'Loiro', en: 'Blond' } },
  { hex: '#b5502a', nome: { pt: 'Ruivo', en: 'Red' } },
  { hex: '#b8b4ad', nome: { pt: 'Grisalho', en: 'Gray' } },
  { hex: '#4a7bd1', nome: { pt: 'Azul', en: 'Blue' } },
  { hex: '#e07ab0', nome: { pt: 'Rosa', en: 'Pink' } },
];

/** Vestido só aparece para "Mulher". */
export const PARTES_CIMA: (Opcao<ParteCima> & { soFem?: boolean })[] = [
  { id: 'camiseta', nome: { pt: 'Camiseta', en: 'T-shirt' } },
  { id: 'regata', nome: { pt: 'Regata', en: 'Tank top' } },
  { id: 'moletom', nome: { pt: 'Moletom', en: 'Hoodie' } },
  { id: 'camisa', nome: { pt: 'Camisa', en: 'Shirt' } },
  { id: 'vestido', nome: { pt: 'Vestido', en: 'Dress' }, soFem: true },
];

export const PARTES_BAIXO: Opcao<ParteBaixo>[] = [
  { id: 'calca', nome: { pt: 'Calça', en: 'Pants' } },
  { id: 'bermuda', nome: { pt: 'Bermuda', en: 'Shorts' } },
  { id: 'saia', nome: { pt: 'Saia', en: 'Skirt' } },
];

export const CALCADOS: Opcao<Calcado>[] = [
  { id: 'tenis', nome: { pt: 'Tênis', en: 'Sneakers' } },
  { id: 'botas', nome: { pt: 'Botas', en: 'Boots' } },
];

export const CORES_ROUPA: Cor[] = [
  { hex: '#efe4c8', nome: { pt: 'Creme', en: 'Cream' } },
  { hex: '#ffffff', nome: { pt: 'Branco', en: 'White' } },
  { hex: '#e5484d', nome: { pt: 'Vermelho', en: 'Red' } },
  { hex: '#f2c14e', nome: { pt: 'Amarelo', en: 'Yellow' } },
  { hex: '#5fd59a', nome: { pt: 'Verde', en: 'Green' } },
  { hex: '#3b6a8a', nome: { pt: 'Azul', en: 'Blue' } },
  { hex: '#5c3b7a', nome: { pt: 'Roxo', en: 'Purple' } },
  { hex: '#1b1d33', nome: { pt: 'Preto', en: 'Black' } },
];

export const CORES_BAIXO: Cor[] = [
  { hex: '#3a4f7a', nome: { pt: 'Jeans', en: 'Denim' } },
  { hex: '#22222b', nome: { pt: 'Preto', en: 'Black' } },
  { hex: '#c9b48a', nome: { pt: 'Bege', en: 'Beige' } },
  { hex: '#3d6b4f', nome: { pt: 'Verde', en: 'Green' } },
  { hex: '#8a2f3a', nome: { pt: 'Vinho', en: 'Wine' } },
  { hex: '#5c3b7a', nome: { pt: 'Roxo', en: 'Purple' } },
];

export const CORES_CALCADO: Cor[] = [
  { hex: '#15151f', nome: { pt: 'Preto', en: 'Black' } },
  { hex: '#efefef', nome: { pt: 'Branco', en: 'White' } },
  { hex: '#5c3b2a', nome: { pt: 'Marrom', en: 'Brown' } },
  { hex: '#c43a3a', nome: { pt: 'Vermelho', en: 'Red' } },
];

export const PETS: Opcao<TipoPet>[] = [
  { id: 'nenhum', nome: { pt: 'Nenhum', en: 'None' } },
  { id: 'gato', nome: { pt: 'Gato', en: 'Cat' } },
  { id: 'cachorro', nome: { pt: 'Cachorro', en: 'Dog' } },
  { id: 'coelho', nome: { pt: 'Coelho', en: 'Bunny' } },
  { id: 'hamster', nome: { pt: 'Hamster', en: 'Hamster' } },
];

export const CORES_PET: Cor[] = [
  { hex: '#e8913a', nome: { pt: 'Laranja', en: 'Orange' } },
  { hex: '#c9a26b', nome: { pt: 'Caramelo', en: 'Caramel' } },
  { hex: '#6e4a2e', nome: { pt: 'Marrom', en: 'Brown' } },
  { hex: '#9a97a8', nome: { pt: 'Cinza', en: 'Gray' } },
  { hex: '#2a2730', nome: { pt: 'Preto', en: 'Black' } },
  { hex: '#f1ece2', nome: { pt: 'Branco', en: 'White' } },
];

export const AVATAR_PADRAO: AvatarConfig = {
  corpo: 'masc',
  pele: PELES[1].hex,
  cabelo: 'curto',
  corCabelo: CORES_CABELO[1].hex,
  cima: 'camiseta',
  corCima: CORES_ROUPA[5].hex,
  baixo: 'calca',
  corBaixo: CORES_BAIXO[0].hex,
  calcado: 'tenis',
  corCalcado: CORES_CALCADO[1].hex,
  pet: 'cachorro',
  corPet: CORES_PET[1].hex,
};

// ---------------- camadas ----------------

const VAZIO = '............';

function camada(linhas: Record<number, string>): string[] {
  return Array.from({ length: 16 }, (_, i) => linhas[i] ?? VAZIO);
}

const CORPO = camada({
  1: '....SSSS....',
  2: '...SSSSSS...',
  3: '..SSSSSSSS..',
  4: '..SSESSESS..',
  5: '..SSSSSSSS..',
  6: '...SSMMSS...',
  7: '....SSSS....',
  8: '..SSSSSSSS..',
  9: '.SSSSSSSSSS.',
  10: '.SSSSSSSSSS.',
  11: '.SSSSSSSSSS.',
  12: '...SSSSSS...',
  13: '...SS..SS...',
  14: '...SS..SS...',
  15: '...SS..SS...',
});

const CABELO: Record<EstiloCabelo, string[]> = {
  curto: camada({ 0: '....HHHH....', 1: '...HHHHHH...', 2: '..HHHHHHHH..', 3: '..H......H..' }),
  espetado: camada({ 0: '..H.HHHH.H..', 1: '..HHHHHHHH..', 2: '..HHHHHHHH..', 3: '..HH....HH..' }),
  raspado: camada({ 1: '....HHHH....', 2: '...HHHHHH...', 3: '..H......H..' }),
  longo: camada({
    0: '....HHHH....', 1: '...HHHHHH...', 2: '..HHHHHHHH..', 3: '.HHH....HHH.',
    4: '.HH......HH.', 5: '.HH......HH.', 6: '.HH......HH.', 7: '.HH......HH.', 8: '.H........H.',
  }),
  rabo: camada({
    0: '....HHHH....', 1: '...HHHHHHH..', 2: '..HHHHHHHHH.', 3: '..H......HH.',
    4: '.........HH.', 5: '.........HH.', 6: '..........H.',
  }),
  cacheado: camada({
    0: '...HHHHHH...', 1: '..HHHHHHHH..', 2: '.HHHHHHHHHH.', 3: '.HH......HH.',
    4: '.HH......HH.', 5: '.H........H.',
  }),
};

const CIMA: Record<ParteCima, string[]> = {
  camiseta: camada({ 8: '..CCCCCCCC..', 9: '.CCCCCCCCCC.', 10: '..CCCCCCCC..', 11: '..CCCCCCCC..' }),
  regata: camada({ 8: '...CCCCCC...', 9: '..CCCCCCCC..', 10: '..CCCCCCCC..', 11: '..CCCCCCCC..' }),
  moletom: camada({ 8: '..CCCCCCCC..', 9: '.CCCCDDCCCC.', 10: '.CCCCDDCCCC.', 11: '.CCCCCCCCCC.' }),
  camisa: camada({ 8: '..CCCDDCCC..', 9: '.CCCCDCCCCC.', 10: '.CCCCDCCCCC.', 11: '.CCCCDCCCCC.' }),
  vestido: camada({
    8: '..CCCCCCCC..', 9: '..CCCCCCCC..', 10: '..CCCCCCCC..', 11: '..CDDDDDDC..',
    12: '..CCCCCCCC..', 13: '.CCCCCCCCCC.',
  }),
};

const BAIXO: Record<ParteBaixo, string[]> = {
  calca: camada({ 12: '...PPPPPP...', 13: '...PP..PP...', 14: '...PP..PP...' }),
  bermuda: camada({ 12: '...PPPPPP...', 13: '...PP..PP...' }),
  saia: camada({ 12: '..PPPPPPPP..', 13: '..PPPPPPPP..' }),
};

const CALCADO: Record<Calcado, string[]> = {
  tenis: camada({ 15: '..WBB..BBW..' }),
  botas: camada({ 14: '...BB..BB...', 15: '..BBB..BBB..' }),
};

// ---------------- cores derivadas ----------------

function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hexDe(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Tom de detalhe: mais escuro em cores claras, mais claro em cores escuras. */
function detalhe(hex: string): string {
  const [r, g, b] = rgb(hex);
  const luz = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const f = luz < 0.3 ? 1.6 : 0.72;
  return luz < 0.3 ? hexDe(r * f + 30, g * f + 30, b * f + 30) : hexDe(r * f, g * f, b * f);
}

// ---------------- montagem ----------------

export function montarSprite(c: Omit<AvatarConfig, 'pet' | 'corPet'>): SpriteDef {
  const grade = CORPO.map((l) => [...l]);
  const aplicar = (cam: string[]) =>
    cam.forEach((linha, y) => [...linha].forEach((ch, x) => ch !== '.' && (grade[y][x] = ch)));

  const vestido = c.cima === 'vestido';
  if (!vestido) aplicar(BAIXO[c.baixo]);
  aplicar(CIMA[c.cima]);
  aplicar(CALCADO[c.calcado]);
  aplicar(CABELO[c.cabelo]);

  const [r, g, b] = rgb(c.pele);
  return {
    paleta: {
      S: c.pele,
      E: '#151515',
      M: c.corpo === 'fem' ? '#c25f6b' : hexDe(r * 0.72, g * 0.6, b * 0.6),
      H: c.corCabelo,
      C: c.corCima,
      D: detalhe(c.corCima),
      P: c.corBaixo,
      B: c.corCalcado,
      W: '#efe9dc',
    },
    pixels: grade.map((l) => l.join('')),
  };
}

const sorteia = <T>(lista: T[]): T => lista[Math.floor(Math.random() * lista.length)];

export function avatarAleatorio(): AvatarConfig {
  const corpo = sorteia(CORPOS).id;
  const cimas = PARTES_CIMA.filter((p) => !p.soFem || corpo === 'fem');
  return {
    corpo,
    pele: sorteia(PELES).hex,
    cabelo: sorteia(CABELOS).id,
    corCabelo: sorteia(CORES_CABELO).hex,
    cima: sorteia(cimas).id,
    corCima: sorteia(CORES_ROUPA).hex,
    baixo: sorteia(PARTES_BAIXO).id,
    corBaixo: sorteia(CORES_BAIXO).hex,
    calcado: sorteia(CALCADOS).id,
    corCalcado: sorteia(CORES_CALCADO).hex,
    pet: sorteia(PETS).id,
    corPet: sorteia(CORES_PET).hex,
  };
}

/** Aceita só valores conhecidos (o save vem do navegador e pode estar velho ou mexido). */
export function validarAvatar(v: unknown): AvatarConfig | null {
  const a = v as Partial<AvatarConfig> | null;
  if (!a || typeof a !== 'object') return null;
  const temId = <T extends string>(lista: Opcao<T>[], id: unknown): id is T => lista.some((o) => o.id === id);
  const temCor = (lista: Cor[], hex: unknown) => lista.some((c) => c.hex === hex);
  const ok =
    temId(CORPOS, a.corpo) &&
    temCor(PELES, a.pele) &&
    temId(CABELOS, a.cabelo) &&
    temCor(CORES_CABELO, a.corCabelo) &&
    temId(PARTES_CIMA, a.cima) &&
    temCor(CORES_ROUPA, a.corCima) &&
    temId(PARTES_BAIXO, a.baixo) &&
    temCor(CORES_BAIXO, a.corBaixo) &&
    temId(CALCADOS, a.calcado) &&
    temCor(CORES_CALCADO, a.corCalcado);
  if (!ok) return null;
  const c = {
    ...(a as AvatarConfig),
    // Saves de antes do pet: completa com o padrão.
    pet: temId(PETS, a.pet) ? a.pet : AVATAR_PADRAO.pet,
    corPet: temCor(CORES_PET, a.corPet) ? (a.corPet as string) : AVATAR_PADRAO.corPet,
  };
  // Vestido só com corpo "fem"; se trocou o corpo, volta para camiseta.
  return c.cima === 'vestido' && c.corpo !== 'fem' ? { ...c, cima: 'camiseta' } : c;
}

// ---------------- moradores do reino ----------------

export const NPC_FERREIRA = montarSprite({
  corpo: 'masc', pele: PELES[3].hex, cabelo: 'raspado', corCabelo: CORES_CABELO[0].hex,
  cima: 'regata', corCima: '#8a5a34', baixo: 'calca', corBaixo: CORES_BAIXO[1].hex,
  calcado: 'botas', corCalcado: CORES_CALCADO[2].hex,
});

export const NPC_BIBLIOTECARIA = montarSprite({
  corpo: 'fem', pele: PELES[0].hex, cabelo: 'cacheado', corCabelo: CORES_CABELO[4].hex,
  cima: 'camisa', corCima: CORES_ROUPA[6].hex, baixo: 'saia', corBaixo: CORES_BAIXO[1].hex,
  calcado: 'tenis', corCalcado: CORES_CALCADO[0].hex,
});

export const NPC_DOUTORA = montarSprite({
  corpo: 'fem', pele: PELES[4].hex, cabelo: 'rabo', corCabelo: CORES_CABELO[0].hex,
  cima: 'camisa', corCima: CORES_ROUPA[1].hex, baixo: 'calca', corBaixo: '#3b6a8a',
  calcado: 'tenis', corCalcado: CORES_CALCADO[1].hex,
});

export const NPC_TAVERNEIRA = montarSprite({
  corpo: 'fem', pele: PELES[2].hex, cabelo: 'longo', corCabelo: CORES_CABELO[3].hex,
  cima: 'vestido', corCima: CORES_ROUPA[4].hex, baixo: 'saia', corBaixo: CORES_BAIXO[0].hex,
  calcado: 'botas', corCalcado: CORES_CALCADO[2].hex,
});

// ---------------- pets ----------------

/**
 * Pets olham para a esquerda no desenho original (o motor espelha quando andam para a direita).
 * A cor principal / a tom escuro / E olho / W branco / N nariz. Dois quadros: patas alternando.
 */
const PET_DESENHOS: Record<Exclude<TipoPet, 'nenhum'>, [string[], string[]]> = {
  gato: [
    ['.A...A....', '.AA.AA....', '.AEAEA...A', '.AWNWA...A', '..AAAAAAAA', '..AaAaAaA.', '..A.A.A.A.', '..a.a.a.a.'],
    ['.A...A....', '.AA.AA...A', '.AEAEA...A', '.AWNWA..A.', '..AAAAAAAA', '..AaAaAaA.', '...A.A.A.A', '...a.a.a.a'],
  ],
  cachorro: [
    ['.aa........', 'aAAa.......', 'AEAA......a', 'NAAAAAAAAa.', '..AAAAAAAA.', '..AWWWWWAA.', '..A.A..A.A.', '..a.a..a.a.'],
    ['.aa........', 'aAAa......a', 'AEAA.....a.', 'NAAAAAAAAA.', '..AAAAAAAA.', '..AWWWWWAA.', '...A.A..A.A', '...a.a..a.a'],
  ],
  coelho: [
    ['.A.A.....', '.A.A.....', '.AAA.....', 'AEAA.....', 'NAAAAAA..', '.AAAAAAW.', '.AAAAAA..', '.a..a....'],
    ['..A.A....', '.A.A.....', '.AAA.....', 'AEAA.....', 'NAAAAAA..', '.AAAAAAW.', '.AAAAAA..', '..a..a...'],
  ],
  hamster: [
    ['.a.a....', 'AAAAAA..', 'EAAAAAA.', 'NWWAAAAA', '.WWAAAAA', '.a..a...'],
    ['.a.a....', 'AAAAAA..', 'EAAAAAA.', 'NWWAAAAA', '.WWAAAAA', '..a..a..'],
  ],
};

/** Os dois quadros do pet na cor escolhida (vazio para "nenhum"). */
export function montarPet(tipo: TipoPet, cor: string): SpriteDef[] {
  if (tipo === 'nenhum') return [];
  const [r, g, b] = rgb(cor);
  const escuro = hexDe(r * 0.7, g * 0.7, b * 0.7);
  const paleta = {
    A: cor,
    a: escuro,
    E: '#151515',
    W: cor === '#f1ece2' ? '#d8d2c6' : '#f3e6d0',
    N: '#e07ab0',
  };
  return PET_DESENHOS[tipo].map((pixels) => ({ paleta, pixels }));
}

/** A Shiny, cachorrinha do Ricardo: caramelo com um laço rosa na orelha. */
const SHINY_DESENHO: [string[], string[]] = [
  ['.Ra........', 'aAAa.......', 'AEAA......a', 'NAAAAAAAAa.', '..AAAAAAAA.', '..AWWWWWAA.', '..A.A..A.A.', '..a.a..a.a.'],
  ['.Ra........', 'aAAa......a', 'AEAA.....a.', 'NAAAAAAAAA.', '..AAAAAAAA.', '..AWWWWWAA.', '...A.A..A.A', '...a.a..a.a'],
];
export const SHINY: SpriteDef[] = SHINY_DESENHO.map((pixels) => ({
  paleta: { A: '#d9a866', a: '#a8783e', E: '#151515', W: '#f3e6d0', N: '#2a1f1a', R: '#e07ab0' },
  pixels,
}));

/** O gato da vila (NPC). */
export const GATO_DA_VILA: SpriteDef[] = montarPet('gato', '#e8913a');
export const NPC_GATO: SpriteDef = GATO_DA_VILA[0];

// ---------------- caminhada ----------------

/**
 * A partir de um boneco parado (de frente), gera os quadros de caminhada:
 * [parado, passo com perna direita, passo com perna esquerda].
 * Num passo, um pé sobe 1px e o braço do lado oposto balança para baixo.
 */
export function quadrosDeCaminhada(def: SpriteDef): SpriteDef[] {
  const altura = def.pixels.length;
  const largura = def.pixels[0].length;
  const meio = largura / 2;

  const passo = (lado: 'esq' | 'dir'): SpriteDef => {
    const g = def.pixels.map((l) => [...l]);
    const ultima = altura - 1;
    // pé levantado: a última linha sobe para a penúltima, só daquele lado
    for (let x = 0; x < largura; x++) {
      const doLado = lado === 'esq' ? x < meio : x >= meio;
      if (!doLado || def.pixels[ultima][x] === '.') continue;
      g[ultima - 1][x] = def.pixels[ultima][x];
      g[ultima][x] = '.';
    }
    // braço do outro lado desce 1px (colunas das bordas do tronco)
    const colBraco = lado === 'esq' ? largura - 2 : 1;
    const linhas = def.pixels.map((l, y) => (l[colBraco] !== '.' && y >= 8 && y <= 12 ? y : -1)).filter((y) => y >= 0);
    if (linhas.length) {
      const fim = Math.max(...linhas);
      const inicio = Math.min(...linhas);
      if (fim + 1 < altura && def.pixels[fim + 1][colBraco] === '.') {
        // desce o braço inteiro (manga e mão) um pixel
        for (let y = fim; y >= inicio; y--) g[y + 1][colBraco] = def.pixels[y][colBraco];
        g[inicio][colBraco] = '.';
      }
    }
    return { paleta: def.paleta, pixels: g.map((l) => l.join('')) };
  };

  return [def, passo('dir'), passo('esq')];
}
