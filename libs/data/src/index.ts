import perfilJson from './lib/perfil.json';
import missoesJson from './lib/missoes.json';
import diarioJson from './lib/diario.json';
import conquistasJson from './lib/conquistas.json';
import dialogosJson from './lib/dialogos.json';

import type { Conquista, Dialogo, EntradaDiario, Missao, Perfil } from './lib/types';

export * from './lib/types';

/**
 * Fonte única de conteúdo do portfólio.
 * O front (apps/web) monta as telas a partir daqui
 * e a API (apps/api) usa os mesmos dados como base do NPC.
 */
export const perfil = perfilJson as Perfil;
export const missoes = missoesJson as Missao[];
export const diario = diarioJson as EntradaDiario[];
export const conquistas = conquistasJson as Conquista[];
export const dialogos = dialogosJson as Dialogo[];

export * from './lib/sprites';
export * from './lib/avatar';
