import { Injectable, computed, effect, signal } from '@angular/core';
import { AVATAR_PADRAO, conquistas, missoes, validarAvatar, type AvatarConfig } from '@orbetelli-gg/data';

/** Lugares do mapa (ids iguais aos de jogo/mapa-dados.ts). */
const LUGARES_DO_MAPA = ['casa', 'forja', 'biblioteca', 'vila', 'taverna'];

/** O que fica salvo no navegador do visitante. */
interface Save {
  visitante: string | null;
  desbloqueadas: string[];
  missoesLidas: string[];
  lugaresVisitados: string[];
  bauAberto: boolean;
  avatar: AvatarConfig | null;
}

const CHAVE = 'jornada:save';
const VAZIO: Save = { visitante: null, desbloqueadas: [], missoesLidas: [], lugaresVisitados: [], bauAberto: false, avatar: null };

@Injectable({ providedIn: 'root' })
export class GameStore {
  private readonly estado = signal<Save>(this.carregar());

  readonly visitante = computed(() => this.estado().visitante);
  readonly temJogoSalvo = computed(() => this.estado().visitante !== null);
  readonly desbloqueadas = computed(() => new Set(this.estado().desbloqueadas));
  readonly jornadaCompleta = computed(() => this.desbloqueadas().has('jornada-completa'));
  readonly bauAberto = computed(() => this.estado().bauAberto);
  /** Visual que o visitante montou (ou o padrão, se ainda não montou). */
  readonly avatar = computed(() => this.estado().avatar ?? AVATAR_PADRAO);
  readonly temAvatar = computed(() => this.estado().avatar !== null);
  /** Conquistas que contam para a final (as secretas ficam de fora). */
  readonly progresso = computed(() => {
    const contam = conquistas.filter((c) => !c.secreta && c.gatilho !== 'conquistas:todas');
    const feitas = contam.filter((c) => this.desbloqueadas().has(c.id)).length;
    return { feitas, total: contam.length };
  });

  /** Onde o jogador estava no mapa (vale só nesta visita). */
  readonly posicaoMapa = signal<{ x: number; y: number } | null>(null);

  /** Id da conquista recém-destravada (o toast lê e some sozinho). */
  readonly ultimaConquista = signal<string | null>(null);

  constructor() {
    effect(() => {
      const save = this.estado();
      try {
        localStorage.setItem(CHAVE, JSON.stringify(save));
      } catch {
        /* sem localStorage: o progresso vale só nesta visita */
      }
    });
  }

  novoJogo(nome: string): void {
    this.estado.set({ ...VAZIO, visitante: nome.trim().slice(0, 24) || 'Viajante' });
    this.evento('jogo:iniciado');
  }

  lerMissao(id: string): void {
    const s = this.estado();
    if (s.missoesLidas.includes(id)) return;
    const lidas = [...s.missoesLidas, id];
    this.estado.set({ ...s, missoesLidas: lidas });

    const principais = missoes.filter((m) => m.tipo === 'principal').map((m) => m.id);
    if (principais.every((p) => lidas.includes(p))) this.evento('missoes:principais-lidas');
  }

  visitarLugar(id: string): void {
    const s = this.estado();
    if (s.lugaresVisitados.includes(id)) return;
    const visitados = [...s.lugaresVisitados, id];
    this.estado.set({ ...s, lugaresVisitados: visitados });
    if (LUGARES_DO_MAPA.every((l) => visitados.includes(l))) this.evento('mapa:todos-os-lugares');
  }

  definirAvatar(avatar: AvatarConfig): void {
    this.estado.update((s) => ({ ...s, avatar }));
  }

  abrirBau(): void {
    this.estado.update((s) => ({ ...s, bauAberto: true }));
  }

  /** Dispara um gatilho do jogo; se houver conquista ligada a ele, ela é destravada. */
  evento(gatilho: string): void {
    const conquista = conquistas.find((c) => c.gatilho === gatilho);
    if (!conquista) return;

    const s = this.estado();
    if (s.desbloqueadas.includes(conquista.id)) return;

    const novas = [...s.desbloqueadas, conquista.id];
    this.estado.set({ ...s, desbloqueadas: novas });
    this.ultimaConquista.set(conquista.id);

    // Todas as outras destravadas? Libera a conquista final.
    const final = conquistas.find((c) => c.gatilho === 'conquistas:todas');
    if (final && !novas.includes(final.id)) {
      const resto = conquistas.filter((c) => c.id !== final.id && !c.secreta);
      if (resto.every((c) => novas.includes(c.id))) this.evento('conquistas:todas');
    }
  }

  private carregar(): Save {
    try {
      const bruto = localStorage.getItem(CHAVE);
      if (!bruto) return VAZIO;
      const s = JSON.parse(bruto);
      return {
        visitante: typeof s.visitante === 'string' ? s.visitante : null,
        desbloqueadas: Array.isArray(s.desbloqueadas) ? s.desbloqueadas : [],
        missoesLidas: Array.isArray(s.missoesLidas) ? s.missoesLidas : [],
        lugaresVisitados: Array.isArray(s.lugaresVisitados) ? s.lugaresVisitados : [],
        bauAberto: s.bauAberto === true,
        avatar: validarAvatar(s.avatar),
      };
    } catch {
      return VAZIO;
    }
  }
}
