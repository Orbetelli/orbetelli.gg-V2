/** Estado do "mundo vivo" que o motor usa para desenhar cada quadro. */

export type Fase = 'amanhecer' | 'dia' | 'entardecer' | 'noite';
export type Clima = 'limpo' | 'nublado' | 'chuva' | 'tempestade';
export type Estacao = 'natal' | 'halloween' | null;

export interface Ambiente {
  fase: Fase;
  clima: Clima;
  estacao: Estacao;
}

export const AMBIENTE_PADRAO: Ambiente = { fase: 'dia', clima: 'limpo', estacao: null };

export function faseDaHora(hora: number): Fase {
  if (hora >= 5 && hora < 7) return 'amanhecer';
  if (hora >= 7 && hora < 17) return 'dia';
  if (hora >= 17 && hora < 19) return 'entardecer';
  return 'noite';
}

/** Mês de 1 a 12. */
export function estacaoDoMes(mes: number): Estacao {
  if (mes === 12) return 'natal';
  if (mes === 10) return 'halloween';
  return null;
}

/** Códigos WMO usados pela Open-Meteo. */
export function climaDoCodigo(codigo: number): Clima {
  if (codigo >= 95) return 'tempestade';
  if ((codigo >= 51 && codigo <= 67) || (codigo >= 80 && codigo <= 82)) return 'chuva';
  if (codigo <= 1) return 'limpo';
  return 'nublado';
}

/** Cor aplicada em "multiply" sobre a tela em cada fase (null = sem tinta). */
export const TINTA: Record<Fase, string | null> = {
  amanhecer: '#ffd9bf',
  dia: null,
  entardecer: '#ffb48f',
  noite: '#4a5591',
};

/** Escurecimento extra por clima. */
export const TINTA_CLIMA: Record<Clima, string | null> = {
  limpo: null,
  nublado: '#dfe2ea',
  chuva: '#bcc3d2',
  tempestade: '#a3abbd',
};
