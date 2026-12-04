import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { missoes, type Missao, type StatusMissao } from '@orbetelli-gg/data';
import { STATUS_MISSAO } from '../../core/formatos';
import { GameStore } from '../../core/game-store';
import { IdiomaService } from '../../core/idioma.service';

const COR: Record<StatusMissao, string> = {
  concluida: 'var(--verde)',
  'no-ar': 'var(--verde)',
  andamento: 'var(--ouro)',
  nova: 'var(--ceu)',
  interna: 'var(--violeta)',
};

@Component({
  selector: 'app-missoes',
  imports: [RouterLink],
  template: `
    <div class="missoes">
      <div class="lista">
        <h1 class="rotulo-pixel titulo">{{ idioma.atual() === 'pt' ? 'Missões' : 'Quests' }}</h1>

        <p class="rotulo-pixel grupo ouro">{{ idioma.atual() === 'pt' ? 'Principais' : 'Main' }}</p>
        @for (m of principais; track m.id) {
          <a [routerLink]="['/menu/missoes', m.id]" class="item" [class.ativa]="m.id === atual().id" [attr.aria-current]="m.id === atual().id ? 'true' : null">
            <span class="ponto" [style.background]="cor(m)"></span>
            <span class="nome">{{ m.nome }}</span>
            <span class="status">{{ status(m) }}</span>
          </a>
        }

        <p class="rotulo-pixel grupo ceu">{{ idioma.atual() === 'pt' ? 'Secundárias' : 'Side quests' }}</p>
        @for (m of secundarias; track m.id) {
          <a [routerLink]="['/menu/missoes', m.id]" class="item" [class.ativa]="m.id === atual().id" [attr.aria-current]="m.id === atual().id ? 'true' : null">
            <span class="ponto" [style.background]="cor(m)"></span>
            <span class="nome">{{ m.nome }}</span>
            <span class="status">{{ status(m) }}</span>
          </a>
        }
      </div>

      @if (atual(); as m) {
        <article class="detalhe">
          <p class="rotulo-pixel tipo" [style.color]="cor(m)">
            {{ m.tipo === 'principal' ? (idioma.atual() === 'pt' ? 'Missão principal' : 'Main quest') : (idioma.atual() === 'pt' ? 'Missão secundária' : 'Side quest') }}
            · {{ status(m) }}
          </p>
          <h2>{{ m.nome }}</h2>
          <p class="resumo">{{ idioma.t(m.resumo) }}</p>

          <div class="objetivos">
            <p class="rotulo-pixel">{{ idioma.atual() === 'pt' ? 'Objetivos' : 'Objectives' }}</p>
            <ul>
              @for (o of m.objetivos; track $index) {
                <li [class.feito]="o.feito">
                  <span class="marca" aria-hidden="true">{{ o.feito ? '✔' : '☐' }}</span>
                  <span>{{ idioma.t(o.texto) }}</span>
                  <span class="sr-only">{{ o.feito ? (idioma.atual() === 'pt' ? '(concluído)' : '(done)') : (idioma.atual() === 'pt' ? '(pendente)' : '(pending)') }}</span>
                </li>
              }
            </ul>
          </div>

          <p class="recompensa">
            <span class="rotulo-pixel ouro">{{ idioma.atual() === 'pt' ? 'Recompensa' : 'Reward' }}</span>
            {{ idioma.t(m.recompensa) }}
          </p>

          <div class="tags">
            @for (tag of m.tags; track tag) {
              <span>{{ tag }}</span>
            }
          </div>

          @if (m.links.site || m.links.codigo) {
            <div class="links">
              @if (m.links.site) {
                <a class="btn-pixel" [href]="m.links.site" target="_blank" rel="noopener">{{ idioma.atual() === 'pt' ? 'Ver site' : 'Live site' }}</a>
              }
              @if (m.links.codigo) {
                <a class="btn-pixel fantasma" [href]="m.links.codigo" target="_blank" rel="noopener">{{ idioma.atual() === 'pt' ? 'Ver código' : 'View code' }}</a>
              }
            </div>
          } @else {
            <p class="interno">{{ idioma.atual() === 'pt' ? 'Sem link público por enquanto.' : 'No public link yet.' }}</p>
          }
        </article>
      }
    </div>
  `,
  styles: `
    .missoes { display: grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.3fr); gap: 28px; }
    @media (max-width: 900px) { .missoes { grid-template-columns: minmax(0, 1fr); } }
    .titulo { font-size: 16px; margin: 0 0 14px; }
    .grupo { margin: 14px 0 6px; font-size: 10px; }
    .ouro { color: var(--ouro); }
    .ceu { color: var(--ceu); }
    .item {
      display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 0 12px;
      font-size: 19px; color: var(--luar-texto); text-decoration: none; border: 2px solid transparent;
    }
    .item:hover { border-color: var(--linha); }
    .item.ativa { border-color: var(--ouro); background: #2b2448; }
    .ponto { width: 10px; height: 10px; flex: none; }
    .nome { flex: 1; }
    .status { font-size: 14px; color: var(--apagado); }
    .detalhe { display: flex; flex-direction: column; gap: 14px; }
    .tipo { margin: 0; font-size: 10px; }
    h2 { margin: 0; font: 400 clamp(18px, 2.4vw, 24px)/1.3 var(--fonte-pixel); }
    .resumo { margin: 0; font-size: 20px; line-height: 1.45; color: #d8d2c2; }
    .objetivos { padding: 14px 16px; background: var(--noite); border: 2px solid var(--linha); }
    .objetivos .rotulo-pixel { margin: 0 0 10px; font-size: 10px; color: var(--apagado); }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; font-size: 18px; }
    li { display: flex; gap: 10px; }
    .marca { color: #8a85a3; }
    li.feito .marca { color: var(--verde); }
    .recompensa { margin: 0; font-size: 18px; display: flex; flex-wrap: wrap; gap: 10px; align-items: baseline; }
    .recompensa .rotulo-pixel { font-size: 10px; }
    .tags { display: flex; flex-wrap: wrap; gap: 6px; }
    .tags span { padding: 4px 10px; font-size: 15px; background: var(--noite); border: 2px solid var(--roxo); }
    .links { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 6px; }
    .interno { margin: 0; color: var(--apagado); font-size: 16px; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MissoesComponent {
  protected readonly idioma = inject(IdiomaService);
  private readonly store = inject(GameStore);
  private readonly rota = inject(ActivatedRoute);

  protected readonly principais = missoes.filter((m) => m.tipo === 'principal');
  protected readonly secundarias = missoes.filter((m) => m.tipo === 'secundaria');

  private readonly id = toSignal(this.rota.paramMap.pipe(map((p) => p.get('id'))), { initialValue: null });

  /** Missão aberta: a da URL, ou a primeira principal. */
  protected readonly atual = computed(() => missoes.find((m) => m.id === this.id()) ?? this.principais[0]);

  constructor() {
    effect(() => this.store.lerMissao(this.atual().id));
  }

  protected status(m: Missao): string {
    return this.idioma.t(STATUS_MISSAO[m.status]);
  }

  protected cor(m: Missao): string {
    return COR[m.status];
  }
}