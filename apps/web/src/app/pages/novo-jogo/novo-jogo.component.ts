import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { dialogos, spriteGuia } from '@orbetelli-gg/data';
import { GameStore } from '../../core/game-store';
import { IdiomaService } from '../../core/idioma.service';
import { CaixaDialogoComponent } from '../../shared/caixa-dialogo.component';

const BOAS_VINDAS = dialogos.find((d) => d.id === 'boas-vindas')!;

/** "Ah, um viajante! Qual é o seu nome?" → nome → falas → menu. */
@Component({
  selector: 'app-novo-jogo',
  imports: [FormsModule, CaixaDialogoComponent],
  template: `
    <div class="cena">
      @if (fase() === 'pergunta') {
        <app-caixa-dialogo
          [npc]="BOAS_VINDAS.npc"
          [falas]="pergunta"
          [retrato]="guia"
          [travado]="true"
        >
          <form class="nome" (ngSubmit)="confirmar()">
            <label for="nome-visitante" class="sr-only">{{ rotuloCampo() }}</label>
            <input
              id="nome-visitante"
              name="nome"
              [(ngModel)]="nome"
              maxlength="24"
              autocomplete="given-name"
              [placeholder]="rotuloCampo()"
              autofocus
            />
            <button type="submit" class="btn-pixel">OK</button>
          </form>
        </app-caixa-dialogo>
      } @else {
        <app-caixa-dialogo
          [npc]="BOAS_VINDAS.npc"
          [falas]="resto"
          [retrato]="guia"
          [visitante]="store.visitante()"
          (terminou)="entrar()"
        />
      }
    </div>
  `,
  styles: `
    :host {
      display: grid; min-height: 100vh; align-items: end; padding: 24px max(4vw, 16px) 40px;
      background: #2f5d50 repeating-linear-gradient(45deg, transparent 0 20px, rgba(255,255,255,.03) 20px 40px);
    }
    .cena { width: min(980px, 100%); margin: 0 auto; }
    .nome { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
    input {
      flex: 1 1 220px; min-height: 46px; padding: 0 14px; font: 20px var(--fonte-jogo);
      color: var(--luar-texto); background: var(--noite); border: 2px solid var(--luar);
    }
    input:focus { outline: 2px solid var(--ouro); outline-offset: 2px; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NovoJogoComponent {
  protected readonly store = inject(GameStore);
  private readonly idioma = inject(IdiomaService);
  private readonly router = inject(Router);

  protected readonly BOAS_VINDAS = BOAS_VINDAS;
  protected readonly guia = spriteGuia;
  protected readonly pergunta = BOAS_VINDAS.falas.slice(0, 1);
  protected readonly resto = BOAS_VINDAS.falas.slice(1);

  protected readonly fase = signal<'pergunta' | 'conversa'>('pergunta');
  protected nome = '';

  protected readonly rotuloCampo = computed(() => (this.idioma.atual() === 'pt' ? 'Seu nome' : 'Your name'));

  protected confirmar(): void {
    this.store.novoJogo(this.nome);
    this.fase.set('conversa');
  }

  protected entrar(): void {
    // Depois das boas-vindas, o visitante monta o próprio personagem.
    this.router.navigateByUrl('/visual');
  }
}
