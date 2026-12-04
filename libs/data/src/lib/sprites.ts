/**
 * Sprites em pixel art: cada letra de `pixels` é uma cor da `paleta`
 * e "." é transparente. Para mudar o boneco, edite as linhas abaixo
 * (ou, mais pra frente, troque por um PNG feito no Piskel).
 */
export interface SpriteDef {
  paleta: Record<string, string>;
  pixels: string[];
}

export const spriteRicardo: SpriteDef = {
  paleta: {
    H: '#2a1f1a', // cabelo
    S: '#e0a77a', // pele
    E: '#151515', // olhos
    M: '#b36b4f', // boca
    C: '#efe4c8', // moletom (luar)
    L: '#1b1d33', // a aranha estampada na camiseta
    P: '#3f5f8f', // calça cinza
    B: '#15151f', // tênis
  },
  pixels: [
    '....HHHH....',
    '...HHHHHH...',
    '..HHHHHHHH..',
    '..HSSSSSSH..',
    '..SSESSESS..',
    '..SSSSSSSS..',
    '...SSMMSS...',
    '....SSSS....',
    '..CCCCCCCC..',
    '.SCLCLLCLCS.',
    '.SCCLLLLCCS.',
    '.SCLCLLCLCS.',
    '...PPPPPP...',
    '...PP..PP...',
    '...PP..PP...',
    '...BB..BB...',
  ],
};

export const spriteGuia: SpriteDef = {
  paleta: {
    O: '#d9d2bf',
    S: '#c98d62',
    E: '#151515',
    G: '#d9d2bf',
    R: '#5c3b7a',
    B: '#15151f',
  },
  pixels: [
    '....OOOO....',
    '...OOOOOO...',
    '..OOOOOOOO..',
    '..OSSSSSSO..',
    '..SSESSESS..',
    '..SSSSSSSS..',
    '...SGGGGS...',
    '....GGGG....',
    '..RRRRRRRR..',
    '.SRRRRRRRRS.',
    '.SRRRRRRRRS.',
    '..RRRRRRRR..',
    '..RRRRRRRR..',
    '...RR..RR...',
    '...BB..BB...',
  ],
};
