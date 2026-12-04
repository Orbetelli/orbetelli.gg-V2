import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { conquistas } from '@orbetelli-gg/data';
import { GameStore } from '../core/game-store';
import { IdiomaService } from '../core/idioma.service';

const COR = { comum: '#8fc7ff', rara: '#b39dff', epica: '#ff9a6a', lendaria: '#f2c14e' } as const;

/** Aviso "Conquista desbloqueada!" que aparece no canto e some sozinho. */
@Component({
  selector: 'app-conquista-toast',
  template: `
    @if (conquista(); as c) {
      <div class="toast painel" role="status" [style.--cor]="cor()">
        <span class="icone" aria-hidden="true">★</span>
        <div>
          <p class="rotulo-pixel">{{ titulo() }}</p>
          <p class="nome">{{ idioma.t(c.nome) }}</p>
          <p class="desc">{{ idioma.t(c.descricao) }}</p>
        </div>
      </div>
    }
  `,
  styles: `
    .toast {
      position: fixed; top: 20px; right: 20px; z-index: 50; max-width: min(360px, calc(100vw - 40px));
      display: flex; gap: 14px; align-items: center; padding: 14px 16px; animation: entrar .35s steps(4);
    }
    .icone {
      width: 40px; height: 40px; flex: none; display: grid; place-items: center;
      background: var(--cor); color: var(--noite); font-size: 20px;
    }
    .rotulo-pixel { margin: 0 0 4px; color: var(--cor); }
    .nome { margin: 0; font: 600 18px var(--fonte-jogo); }
    .desc { margin: 2px 0 0; font-size: 14px; color: var(--apagado); }
    @keyframes entrar { from { transform: translateX(40px); opacity: 0; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConquistaToastComponent {
  private readonly store = inject(GameStore);
  protected readonly idioma = inject(IdiomaService);

  protected readonly conquista = computed(() => {
    const id = this.store.ultimaConquista();
    return conquistas.find((c) => c.id === id) ?? null;
  });
  protected readonly cor = computed(() => COR[this.conquista()?.raridade ?? 'comum']);
  protected readonly titulo = computed(() =>
    this.idioma.atual() === 'pt' ? 'Conquista desbloqueada!' : 'Achievement unlocked!',
  );

  constructor() {
    effect((aoLimpar) => {
      if (!this.store.ultimaConquista()) return;
      const id = setTimeout(() => this.store.ultimaConquista.set(null), 4500);
      aoLimpar(() => clearTimeout(id));
    });
  }
}