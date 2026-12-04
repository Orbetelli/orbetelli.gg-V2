import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { diario, perfil, spriteRicardo, type Texto } from '@orbetelli-gg/data';
import { GameStore } from '../../core/game-store';
import { IdiomaService } from '../../core/idioma.service';
import { SpriteComponent } from '../../shared/sprite.component';

const ITENS: { rota: string; nome: Texto }[] = [
  { rota: 'status', nome: { pt: 'Status', en: 'Status' } },
  { rota: 'equipamento', nome: { pt: 'Equipamento', en: 'Equipment' } },
  { rota: 'missoes', nome: { pt: 'Missões', en: 'Quests' } },
  { rota: 'diario', nome: { pt: 'Diário', en: 'Journal' } },
  { rota: 'salvar', nome: { pt: 'Salvar jogo', en: 'Save game' } },
];

/** Menu de pausa: navegação à esquerda, aba escolhida à direita. Esc volta ao mapa. */
@Component({
  selector: 'app-menu',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, SpriteComponent],
  template: `
    <div class="menu">
      <aside class="lateral">
        <nav class="painel itens" [attr.aria-label]="idioma.atual() === 'pt' ? 'Menu do jogo' : 'Game menu'">
          @for (item of itens; track item.rota) {
            <a [routerLink]="item.rota" routerLinkActive="ativo" #rla="routerLinkActive" [attr.aria-current]="rla.isActive ? 'page' : null">
              <span class="seta" aria-hidden="true">▶</span>{{ idioma.t(item.nome) }}
            </a>
          }
        </nav>

        <div class="painel ficha">
          <app-sprite [sprite]="ricardo" [escala]="5" />
          <div>
            <p class="rotulo-pixel nome">{{ perfil.nome }}</p>
            <p>{{ idioma.t(perfil.classe) }}</p>
            <p>{{ idioma.atual() === 'pt' ? 'Guilda' : 'Guild' }}: {{ guilda }}</p>
            <p class="apagado">{{ perfil.local }}</p>
          </div>
        </div>

        <div class="rodape">
          @if (store.visitante(); as v) {
            <p class="apagado">{{ idioma.atual() === 'pt' ? 'Jogando como' : 'Playing as' }}: <b>{{ v }}</b></p>
          }
          <div class="acoes">
            <a routerLink="/mundo" class="voltar">Esc · {{ idioma.atual() === 'pt' ? 'Mapa' : 'Map' }}</a>
            <a routerLink="/" class="voltar">{{ idioma.atual() === 'pt' ? 'Título' : 'Title' }}</a>
            <div class="idioma" role="group" aria-label="Idioma / Language">
              <button type="button" [class.ativo]="idioma.atual() === 'pt'" (click)="idioma.alternar('pt')">PT</button>
              <button type="button" [class.ativo]="idioma.atual() === 'en'" (click)="idioma.alternar('en')">EN</button>
            </div>
          </div>
        </div>
      </aside>

      <main class="painel conteudo">
        <router-outlet />
      </main>
    </div>
  `,
  styles: `
    :host {
      display: block; min-height: 100vh; padding: 28px max(3vw, 16px);
      background: var(--noite) repeating-linear-gradient(0deg, transparent 0 3px, rgba(255,255,255,.015) 3px 4px);
      font-family: var(--fonte-jogo);
    }
    .menu { display: flex; flex-wrap: wrap; gap: 24px; max-width: 1240px; margin: 0 auto; align-items: flex-start; }
    .lateral { flex: 1 1 240px; max-width: 300px; display: flex; flex-direction: column; gap: 22px; }
    .conteudo { flex: 999 1 560px; min-width: 0; padding: clamp(18px, 3vw, 28px); min-height: 70vh; }
    .itens { display: flex; flex-direction: column; gap: 2px; padding: 12px 14px; }
    .itens a {
      display: flex; align-items: center; gap: 10px; min-height: 44px;
      font: 400 12px var(--fonte-pixel); color: #c9c3b2; text-decoration: none;
    }
    .itens .seta { visibility: hidden; color: var(--ouro); }
    .itens a.ativo { color: var(--ouro); }
    .itens a.ativo .seta { visibility: visible; animation: seta .8s steps(2) infinite; }
    .itens a:hover { color: var(--luar); }
    @keyframes seta { 50% { transform: translateX(4px); } }
    .ficha { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; padding: 14px 16px; font-size: 17px; }
    .ficha p { margin: 0 0 4px; }
    .nome { color: var(--ceu); }
    .apagado { color: var(--apagado); }
    .rodape p { margin: 0 0 10px; font-size: 16px; }
    .acoes { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; }
    .voltar { font: 400 10px var(--fonte-pixel); color: var(--apagado); text-decoration: none; min-height: 44px; display: inline-flex; align-items: center; }
    .idioma { display: flex; gap: 4px; padding: 3px; border: 2px solid var(--linha); }
    .idioma button { min-width: 44px; min-height: 34px; border: 0; background: none; color: var(--apagado); font: 400 10px var(--fonte-pixel); cursor: pointer; }
    .idioma .ativo { background: var(--painel); color: var(--luar); }
    @media (max-width: 860px) { .lateral { max-width: none; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'sair()' },
})
export class MenuComponent {
  protected readonly idioma = inject(IdiomaService);
  protected readonly store = inject(GameStore);
  private readonly router = inject(Router);

  protected readonly itens = ITENS;
  protected readonly perfil = perfil;
  protected readonly ricardo = spriteRicardo;
  /** A guilda é o trabalho atual (primeira entrada do diário sem data de fim). */
  protected readonly guilda = diario.find((e) => e.tipo === 'trabalho' && !e.fim)?.organizacaoCurta ?? '—';

  protected sair(): void {
    this.router.navigateByUrl('/mundo');
  }
}