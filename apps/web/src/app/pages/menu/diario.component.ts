import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { diario, type EntradaDiario } from '@orbetelli-gg/data';
import { periodo } from '../../core/formatos';
import { IdiomaService } from '../../core/idioma.service';

@Component({
  selector: 'app-diario',
  template: `
    <h1 class="rotulo-pixel titulo">{{ idioma.atual() === 'pt' ? 'Diário' : 'Journal' }}</h1>
    <ol class="linha">
      @for (e of diario; track e.id) {
        <li [attr.data-tipo]="e.tipo">
          <p class="quando">{{ quando(e) }} · {{ idioma.t(e.local) }}</p>
          <h2>{{ idioma.t(e.cargo) }}</h2>
          <p class="org">{{ e.organizacao }}</p>
          @if (idioma.t(e.descricao)) {
            <p class="texto">{{ idioma.t(e.descricao) }}</p>
          }
          @if (e.tags.length) {
            <div class="tags">
              @for (tag of e.tags; track tag) {
                <span>{{ tag }}</span>
              }
            </div>
          }
        </li>
      }
    </ol>
  `,
  styles: `
    .titulo { font-size: 16px; margin: 0 0 22px; }
    .linha { list-style: none; margin: 0; padding: 0; border-left: 4px solid var(--linha); }
    li { position: relative; padding: 0 0 30px 26px; }
    li::before {
      content: ''; position: absolute; left: -12px; top: 4px; width: 14px; height: 14px;
      background: var(--painel); border: 4px solid var(--luar);
    }
    li[data-tipo='estudo']::before { border-color: var(--ceu); }
    li[data-tipo='projeto']::before { border-color: var(--ouro); }
    .quando { margin: 0 0 4px; font-size: 16px; color: var(--apagado); }
    h2 { margin: 0; font: 600 22px var(--fonte-jogo); }
    .org { margin: 2px 0 8px; font-size: 18px; color: var(--ouro); }
    .texto { margin: 0 0 10px; font-size: 18px; line-height: 1.5; color: #d8d2c2; max-width: 720px; }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; }
    .tags span { padding: 3px 10px; font-size: 15px; background: var(--noite); border: 2px solid var(--roxo); }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DiarioComponent {
  protected readonly idioma = inject(IdiomaService);
  protected readonly diario = diario;

  protected quando(e: EntradaDiario): string {
    return periodo(e, this.idioma.atual());
  }
}