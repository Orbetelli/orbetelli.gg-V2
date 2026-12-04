import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { conquistas } from '@orbetelli-gg/data';
import { GameStore } from '../core/game-store';
import { IdiomaService } from '../core/idioma.service';

const COR = { comum: '#8fc7ff', rara: '#b39dff', epica: '#ff9a6a', lendaria: '#f2c14e' } as const;

/** Lista de conquistas com progresso; secretas aparecem como ??? até serem destravadas. */
@Component({
  selector: 'app-painel-conquistas',
  template: `
    <section class="painel caixa" role="dialog" aria-modal="true" [attr.aria-label]="titulo()">
      <header>
        <h2 class="rotulo-pixel">{{ titulo() }}</h2>
        <button type="button" class="fechar" (click)="fechar.emit()" [attr.aria-label]="pt() ? 'Fechar' : 'Close'">✕</button>
      </header>
      <p class="progresso">
        {{ store.progresso().feitas }}/{{ store.progresso().total }}
        <span class="barra"><span [style.width.%]="porcento()"></span></span>
      </p>
      <ul>
        @for (c of itens(); track c.id) {
          <li [class.ok]="c.feita" [style.--cor]="c.cor">
            <span class="icone" aria-hidden="true">{{ c.feita ? '★' : '?' }}</span>
            <span>
              <b>{{ c.nome }}</b>
              <small>{{ c.descricao }}</small>
            </span>
          </li>
        }
      </ul>
      @if (store.jornadaCompleta() && !store.bauAberto()) {
        <p class="dica">{{ pt() ? 'Um baú brilhante apareceu ao lado da Taverna…' : 'A shiny chest appeared next to the Tavern…' }}</p>
      }
    </section>
  `,
  styles: `
    .caixa { width: min(520px, calc(100vw - 32px)); max-height: calc(100vh - 120px); overflow: auto; padding: 18px 20px; }
    header { display: flex; justify-content: space-between; align-items: center; }
    h2 { margin: 0; font-size: 13px; color: var(--ouro); }
    .fechar { min-width: 44px; min-height: 44px; background: none; border: 0; color: var(--luar); font-size: 18px; cursor: pointer; }
    .progresso { display: flex; align-items: center; gap: 12px; margin: 4px 0 14px; font: 400 11px var(--fonte-pixel); }
    .barra { flex: 1; height: 12px; background: var(--noite); border: 2px solid var(--luar); }
    .barra span { display: block; height: 100%; background: var(--verde); }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
    li { display: flex; gap: 12px; align-items: center; padding: 10px; border: 2px solid var(--linha); color: var(--apagado); font-family: var(--fonte-jogo); }
    li.ok { border-color: var(--cor); color: var(--luar-texto); }
    .icone { width: 34px; height: 34px; flex: none; display: grid; place-items: center; background: var(--linha); font-family: var(--fonte-pixel); font-size: 12px; }
    li.ok .icone { background: var(--cor); color: var(--noite); }
    b { display: block; font-weight: 600; font-size: 17px; }
    small { font-size: 14px; }
    .dica { margin: 14px 0 0; color: var(--ouro); font: 18px var(--fonte-jogo); }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'fechar.emit()' },
})
export class PainelConquistasComponent {
  protected readonly store = inject(GameStore);
  private readonly idioma = inject(IdiomaService);
  readonly fechar = output<void>();

  protected readonly pt = computed(() => this.idioma.atual() === 'pt');
  protected readonly titulo = computed(() => (this.pt() ? 'Conquistas' : 'Achievements'));
  protected readonly porcento = computed(() => {
    const { feitas, total } = this.store.progresso();
    return total ? Math.round((feitas / total) * 100) : 0;
  });

  protected readonly itens = computed(() =>
    conquistas.map((c) => {
      const feita = this.store.desbloqueadas().has(c.id);
      const escondida = c.secreta && !feita;
      return {
        id: c.id,
        feita,
        cor: COR[c.raridade],
        nome: feita ? this.idioma.t(c.nome) : '???',
        descricao: escondida ? (this.pt() ? 'Conquista secreta' : 'Secret achievement') : this.idioma.t(c.descricao),
      };
    }),
  );
}
