import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { dialogos, montarPet, montarSprite, perfil, spriteGuia, type Dialogo, type SpriteDef } from '@orbetelli-gg/data';
import { GameStore } from '../../core/game-store';
import { IdiomaService } from '../../core/idioma.service';
import { MundoVivoService } from '../../core/mundo-vivo.service';
import type { Clima, Fase } from '../../jogo/ambiente';
import { LUGARES, type Npc } from '../../jogo/mapa-dados';
import { Motor, type Alvo } from '../../jogo/motor';
import { CaixaDialogoComponent } from '../../shared/caixa-dialogo.component';
import { ConversaGuiaComponent } from '../../shared/conversa-guia.component';
import { PainelConquistasComponent } from '../../shared/painel-conquistas.component';

type Painel = 'nenhum' | 'dialogo' | 'conversa' | 'conquistas' | 'pergaminho';

/** O Reino do ABC: mapa no canvas + HUD, avisos e diálogos em Angular. */
@Component({
  selector: 'app-mundo',
  imports: [RouterLink, CaixaDialogoComponent, ConversaGuiaComponent, PainelConquistasComponent],
  template: `
    <div class="palco">
      <canvas #tela role="img" [attr.aria-label]="descricao()"></canvas>
    </div>

    <header class="hud">
      <div class="painel local">
        <p class="rotulo-pixel">{{ pt() ? 'Reino do ABC' : 'ABC Realm' }}</p>
        @if (store.visitante(); as v) {
          <p class="quem">{{ pt() ? 'Viajante' : 'Traveler' }}: {{ v }}</p>
        }
        <p class="tempo">{{ tempo() }}</p>
      </div>
      <div class="direita">
        <p class="dica painel">
          {{ pt() ? 'Setas/WASD andar · Enter interagir · Esc menu' : 'Arrows/WASD move · Enter interact · Esc menu' }}
        </p>
        <button type="button" class="btn-pixel fantasma conquistas" (click)="abrir('conquistas')">
          ★ {{ store.progresso().feitas }}/{{ store.progresso().total }}
        </button>
        <a routerLink="/visual" class="btn-pixel fantasma conquistas">{{ pt() ? 'Visual' : 'Look' }}</a>
        <a routerLink="/menu" class="btn-pixel">Menu</a>
        <div class="idioma" role="group" aria-label="Idioma / Language">
          <button type="button" [class.ativo]="pt()" (click)="idioma.alternar('pt')">PT</button>
          <button type="button" [class.ativo]="!pt()" (click)="idioma.alternar('en')">EN</button>
        </div>
      </div>
    </header>

    @if (aviso(); as texto) {
      @if (painel() === 'nenhum') {
        <div class="aviso painel" aria-live="polite">
          <span>{{ texto }}</span>
          <button type="button" class="btn-pixel" (click)="motor?.interagir()">Enter</button>
        </div>
      }
    }

    @if (painel() === 'dialogo' && falando(); as d) {
      <div class="dialogo">
        <app-caixa-dialogo
          [npc]="d.npc"
          [falas]="d.falas"
          [retrato]="retrato()"
          [visitante]="store.visitante()"
          (terminou)="fimDoDialogo()"
        />
      </div>
    }

    @if (painel() === 'conversa') {
      <div class="sobreposto embaixo"><app-conversa-guia (fechar)="fechar()" /></div>
    }

    @if (painel() === 'conquistas') {
      <div class="sobreposto"><app-painel-conquistas (fechar)="fechar()" /></div>
    }

    @if (painel() === 'pergaminho') {
      <div class="sobreposto">
        <section class="painel pergaminho" role="dialog" aria-modal="true" [attr.aria-label]="pt() ? 'Pergaminho do Dev' : 'Dev Scroll'">
          <p class="rotulo-pixel ouro">{{ pt() ? 'Jornada completa!' : 'Journey complete!' }}</p>
          <h2>{{ pt() ? 'Você encontrou o Pergaminho do Dev' : 'You found the Dev Scroll' }}</h2>
          <p>
            {{ pt()
              ? 'Obrigado por explorar o reino todo, ' + (store.visitante() ?? 'viajante') + '! Aqui dentro está o currículo completo do Ricardo. Se curtiu a jornada, ele adoraria conversar.'
              : 'Thanks for exploring the whole realm, ' + (store.visitante() ?? 'traveler') + "! Inside is Ricardo's full résumé. If you enjoyed the journey, he'd love to talk." }}
          </p>
          <div class="acoes">
            <a class="btn-pixel" [href]="idioma.t(perfil.curriculo)" target="_blank" rel="noopener">{{ pt() ? 'Abrir currículo' : 'Open résumé' }}</a>
            <a class="btn-pixel fantasma" routerLink="/menu/salvar">{{ pt() ? 'Falar com o Ricardo' : 'Talk to Ricardo' }}</a>
            <button type="button" class="btn-pixel fantasma" (click)="fechar()">{{ pt() ? 'Fechar' : 'Close' }}</button>
          </div>
        </section>
      </div>
    }

    <!-- Atalho acessível: os mesmos destinos do mapa, para teclado e leitor de tela -->
    <nav class="atalhos" [attr.aria-label]="pt() ? 'Lugares do reino' : 'Places in the realm'">
      @for (l of lugares; track l.id) {
        <a [routerLink]="l.rota" (click)="store.visitarLugar(l.id)">{{ idioma.t(l.nome) }}</a>
      }
    </nav>
  `,
  styles: `
    :host { position: fixed; inset: 0; display: block; background: #12241e; font-family: var(--fonte-jogo); overflow: hidden; }
    .palco { position: absolute; inset: 0; display: grid; place-items: center; }
    canvas { image-rendering: pixelated; display: block; touch-action: none; cursor: pointer; }

    .hud {
      position: absolute; top: 12px; left: 12px; right: 12px; display: flex; justify-content: space-between;
      align-items: flex-start; gap: 12px; pointer-events: none;
    }
    .hud > * { pointer-events: auto; }
    .local { padding: 10px 14px; }
    .local .rotulo-pixel { margin: 0; }
    .quem { margin: 4px 0 0; font-size: 16px; color: var(--apagado); }
    .tempo { margin: 2px 0 0; font-size: 16px; color: var(--ceu); }
    .direita { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: flex-end; }
    .dica { margin: 0; padding: 8px 12px; font-size: 15px; box-shadow: none; border-width: 2px; }
    @media (max-width: 760px) { .dica { display: none; } }
    .idioma { display: flex; gap: 4px; padding: 3px; background: var(--painel); border: 2px solid var(--luar); }
    .idioma button { min-width: 44px; min-height: 38px; border: 0; background: none; color: var(--apagado); font: 400 10px var(--fonte-pixel); cursor: pointer; }
    .idioma .ativo { background: var(--noite); color: var(--luar); }

    .aviso {
      position: absolute; left: 50%; bottom: 24px; transform: translateX(-50%);
      display: flex; align-items: center; gap: 14px; padding: 10px 12px 10px 18px;
      font-size: 20px; max-width: calc(100vw - 32px);
    }
    .conquistas { min-height: 44px; font-size: 11px; background: var(--painel); }
    .sobreposto { position: absolute; inset: 0; display: grid; place-items: center; padding: 16px; background: rgba(14,15,26,.55); }
    .sobreposto.embaixo { align-items: end; padding-bottom: 20px; background: rgba(14,15,26,.35); }
    .pergaminho { width: min(560px, calc(100vw - 32px)); padding: 22px 24px; display: grid; gap: 12px; font-size: 19px; line-height: 1.45; }
    .pergaminho h2 { margin: 0; font: 400 16px/1.5 var(--fonte-pixel); }
    .pergaminho p { margin: 0; }
    .ouro { color: var(--ouro); }
    .acoes { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px; }
    .dialogo { position: absolute; left: 0; right: 0; bottom: 20px; padding: 0 max(4vw, 16px); }
    .dialogo app-caixa-dialogo { display: block; max-width: 980px; margin: 0 auto; }

    .atalhos { position: absolute; left: 12px; bottom: 12px; display: flex; flex-direction: column; }
    .atalhos a {
      position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap;
    }
    .atalhos a:focus {
      position: static; width: auto; height: auto; clip: auto; padding: 10px 14px; margin-top: 6px;
      background: var(--painel); color: var(--luar); border: 2px solid var(--ouro); text-decoration: none;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'escape()' },
})
export class MundoComponent {
  protected readonly idioma = inject(IdiomaService);
  protected readonly store = inject(GameStore);
  private readonly vivo = inject(MundoVivoService);
  private readonly router = inject(Router);

  private readonly tela = viewChild.required<ElementRef<HTMLCanvasElement>>('tela');
  protected motor: Motor | null = null;

  protected readonly lugares = LUGARES;
  protected readonly guia = spriteGuia;
  protected readonly alvo = signal<Alvo>(null);
  protected readonly falando = signal<Dialogo | null>(null);
  protected readonly painel = signal<Painel>('nenhum');
  /** NPC da conversa atual (para o retrato e o que vem depois das falas). */
  private readonly npcAtual = signal<Npc | null>(null);
  protected readonly retrato = computed<SpriteDef>(() => this.npcAtual()?.sprite ?? spriteGuia);
  protected readonly perfil = perfil;

  protected readonly pt = computed(() => this.idioma.atual() === 'pt');

  protected readonly aviso = computed(() => {
    const a = this.alvo();
    if (!a) return null;
    if (a.tipo === 'npc') return `${this.pt() ? 'Falar com' : 'Talk to'} ${this.idioma.t(a.npc.nome)}`;
    if (a.tipo === 'bau') return this.pt() ? 'Abrir o baú' : 'Open the chest';
    return `${this.pt() ? 'Entrar' : 'Enter'}: ${this.idioma.t(a.lugar.nome)}`;
  });

  /** "Noite · 21°C · chuva" */
  protected readonly tempo = computed(() => {
    const FASES: Record<Fase, [string, string]> = {
      amanhecer: ['Amanhecer', 'Dawn'],
      dia: ['Dia', 'Day'],
      entardecer: ['Entardecer', 'Dusk'],
      noite: ['Noite', 'Night'],
    };
    const CLIMAS: Record<Clima, [string, string]> = {
      limpo: ['céu limpo', 'clear sky'],
      nublado: ['nublado', 'cloudy'],
      chuva: ['chuva', 'rain'],
      tempestade: ['tempestade', 'storm'],
    };
    const i = this.pt() ? 0 : 1;
    const partes = [FASES[this.vivo.fase()][i]];
    const temp = this.vivo.temperatura();
    if (temp !== null) partes.push(`${temp}°C`);
    partes.push(CLIMAS[this.vivo.clima()][i]);
    if (this.vivo.estacao() === 'natal') partes.push(this.pt() ? 'Natal' : 'Christmas');
    if (this.vivo.estacao() === 'halloween') partes.push('Halloween');
    return partes.join(' · ');
  });

  protected readonly descricao = computed(() =>
    this.pt()
      ? 'Mapa do Reino do ABC com Casa, Forja, Biblioteca, Vila da Saúde e Taverna. Use as setas para andar ou os atalhos abaixo.'
      : 'Map of the ABC Realm with Home, Forge, Library, Health Village and Tavern. Use the arrow keys or the shortcuts below.',
  );

  constructor() {
    afterNextRender(() => {
      this.motor = new Motor(this.tela().nativeElement, {
        jogador: montarSprite(this.store.avatar()),
        pet: montarPet(this.store.avatar().pet, this.store.avatar().corPet),
        idioma: () => this.idioma.atual(),
        inicio: this.store.posicaoMapa(),
        ambiente: () => this.vivo.ambiente(),
        bau: () => (!this.store.jornadaCompleta() ? 'escondido' : this.store.bauAberto() ? 'aberto' : 'fechado'),
        aoMudarAlvo: (a) => this.alvo.set(a),
        aoInteragir: (a) => this.interagir(a),
        aoMenu: () => this.irPara('/menu'),
      });
      this.motor.iniciar();
    });

    // Placas dos prédios acompanham o idioma.
    effect(() => {
      this.idioma.atual();
      this.motor?.trocarIdioma();
    });

    inject(DestroyRef).onDestroy(() => {
      if (this.motor) this.store.posicaoMapa.set(this.motor.posicao());
      this.motor?.destruir();
    });
  }

  private interagir(a: NonNullable<Alvo>): void {
    if (a.tipo === 'lugar') {
      this.store.visitarLugar(a.lugar.id);
      this.irPara(a.lugar.rota);
      return;
    }
    if (a.tipo === 'bau') {
      this.store.abrirBau();
      this.abrir('pergaminho');
      return;
    }
    const d = dialogos.find((x) => x.id === a.npc.dialogo);
    if (!d) return;
    this.store.evento(`npc:${a.npc.id}`);
    this.npcAtual.set(a.npc);
    this.falando.set(d);
    this.abrir('dialogo');
  }

  /** Depois das falas: o Guia abre a conversa com IA; os outros moradores só se despedem. */
  protected fimDoDialogo(): void {
    if (this.npcAtual()?.id === 'guia') this.painel.set('conversa');
    else this.fechar();
  }

  protected abrir(p: Painel): void {
    this.motor?.pausar(true);
    this.painel.set(p);
  }

  protected fechar(): void {
    this.painel.set('nenhum');
    this.falando.set(null);
    // Solta o jogador no próximo ciclo, para o mesmo Enter/Esc não reabrir nada.
    setTimeout(() => this.motor?.pausar(false));
  }

  /** Esc durante o diálogo inicial do Guia (os outros painéis tratam o próprio Esc). */
  protected escape(): void {
    if (this.painel() === 'dialogo') this.fechar();
  }

  private irPara(rota: string): void {
    this.router.navigateByUrl(rota);
  }
}
