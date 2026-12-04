import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { spriteGuia } from '@orbetelli-gg/data';
import { GameStore } from '../core/game-store';
import { IdiomaService } from '../core/idioma.service';
import { NpcService, type Turno } from '../core/npc.service';
import { SpriteComponent } from './sprite.component';

const SUGESTOES = {
  pt: ['Ele já trabalhou com Angular?', 'Qual o projeto mais legal?', 'Onde ele trabalha hoje?', 'Ele está disponível para vagas?'],
  en: ['Has he worked with Angular?', "What's his coolest project?", 'Where does he work now?', 'Is he open to new roles?'],
};

/** Conversa com o Guia da Vila: perguntas livres respondidas pela IA (ou pelas respostas prontas). */
@Component({
  selector: 'app-conversa-guia',
  imports: [FormsModule, SpriteComponent],
  template: `
    <section class="painel caixa" role="dialog" aria-modal="true" [attr.aria-label]="pt() ? 'Conversa com o Guia da Vila' : 'Talk with the Village Guide'">
      <header>
        <div class="retrato"><app-sprite [sprite]="guia" [escala]="4" /></div>
        <div>
          <p class="rotulo-pixel nome">Guia da Vila</p>
          <p class="sub">{{ pt() ? 'Pergunte qualquer coisa sobre o Ricardo' : 'Ask anything about Ricardo' }}</p>
        </div>
        <button type="button" class="fechar" (click)="fechar.emit()">{{ pt() ? 'Tchau!' : 'Bye!' }}</button>
      </header>

      <div class="mensagens" #lista aria-live="polite">
        @if (!turnos().length) {
          <p class="msg guia">
            {{ pt() ? 'Pode perguntar, ' + nome() + '! Sei tudo sobre as missões, o equipamento e o diário do Ricardo.' : 'Go ahead, ' + nome() + "! I know all about Ricardo's quests, equipment and journal." }}
          </p>
        }
        @for (t of turnos(); track $index) {
          <p class="msg" [class.guia]="t.papel === 'guia'" [class.visitante]="t.papel === 'visitante'">{{ t.texto }}</p>
        }
        @if (pensando()) {
          <p class="msg guia pensando">{{ pt() ? 'Hmm, deixa eu lembrar' : 'Hmm, let me think' }}<span>...</span></p>
        }
        @if (aviso(); as a) {
          <p class="aviso">{{ a }}</p>
        }
      </div>

      @if (!turnos().length) {
        <div class="sugestoes">
          @for (s of sugestoes(); track s) {
            <button type="button" (click)="enviar(s)">{{ s }}</button>
          }
        </div>
      }

      <form class="entrada" (ngSubmit)="enviar(pergunta)">
        <label for="pergunta-guia" class="sr-only">{{ pt() ? 'Sua pergunta' : 'Your question' }}</label>
        <input
          #campo
          id="pergunta-guia"
          name="pergunta"
          [(ngModel)]="pergunta"
          maxlength="300"
          autocomplete="off"
          [placeholder]="pt() ? 'Ex.: ele já usou NestJS?' : 'E.g. has he used NestJS?'"
          [disabled]="pensando()"
        />
        <button type="submit" class="btn-pixel" [disabled]="pensando() || !pergunta.trim()">
          {{ pt() ? 'Perguntar' : 'Ask' }}
        </button>
      </form>
      @if (usouLocal()) {
        <p class="nota">{{ pt() ? 'Modo offline: respostas prontas do Guia.' : 'Offline mode: the Guide’s ready answers.' }}</p>
      }
    </section>
  `,
  styles: `
    .caixa { width: min(760px, calc(100vw - 32px)); padding: 16px 18px; display: flex; flex-direction: column; gap: 12px; font-family: var(--fonte-jogo); }
    header { display: flex; align-items: center; gap: 14px; }
    .retrato { flex: none; padding: 4px; background: var(--painel-2); border: 2px solid var(--roxo); }
    .nome { margin: 0; color: var(--ouro); }
    .sub { margin: 2px 0 0; font-size: 16px; color: var(--apagado); }
    .fechar { margin-left: auto; min-height: 44px; padding: 0 14px; background: none; color: var(--luar); border: 2px solid var(--luar); font: 400 10px var(--fonte-pixel); cursor: pointer; }
    .mensagens { max-height: min(42vh, 320px); overflow-y: auto; display: flex; flex-direction: column; gap: 8px; padding-right: 4px; }
    .msg { margin: 0; padding: 10px 12px; font-size: 19px; line-height: 1.4; max-width: 85%; }
    .guia { align-self: flex-start; background: var(--painel-2); border: 2px solid var(--roxo); }
    .visitante { align-self: flex-end; background: var(--noite); border: 2px solid var(--ceu); color: var(--ceu); }
    .pensando span { display: inline-block; animation: pontos 1s steps(4) infinite; overflow: hidden; vertical-align: bottom; width: 0; }
    @keyframes pontos { to { width: 1.2em; } }
    .aviso { margin: 0; font-size: 15px; color: var(--ouro); }
    .sugestoes { display: flex; flex-wrap: wrap; gap: 8px; }
    .sugestoes button { min-height: 40px; padding: 0 12px; background: var(--noite); color: var(--luar-texto); border: 2px solid var(--linha); font: 16px var(--fonte-jogo); cursor: pointer; }
    .sugestoes button:hover { border-color: var(--ouro); }
    .entrada { display: flex; gap: 10px; flex-wrap: wrap; }
    input { flex: 1 1 260px; min-height: 46px; padding: 0 12px; font: 19px var(--fonte-jogo); color: var(--luar-texto); background: var(--noite); border: 2px solid var(--luar); }
    input:focus { outline: 2px solid var(--ouro); outline-offset: 2px; }
    button[disabled] { opacity: .5; cursor: default; }
    .nota { margin: 0; font-size: 14px; color: var(--apagado); }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'fechar.emit()' },
})
export class ConversaGuiaComponent {
  private readonly idioma = inject(IdiomaService);
  private readonly npc = inject(NpcService);
  private readonly store = inject(GameStore);
  readonly fechar = output<void>();

  private readonly lista = viewChild<ElementRef<HTMLElement>>('lista');
  private readonly campo = viewChild<ElementRef<HTMLInputElement>>('campo');

  protected readonly guia = spriteGuia;
  protected readonly turnos = signal<Turno[]>([]);
  protected readonly pensando = signal(false);
  protected readonly aviso = signal<string | null>(null);
  protected readonly usouLocal = signal(false);
  protected pergunta = '';

  protected readonly pt = computed(() => this.idioma.atual() === 'pt');
  protected readonly nome = computed(() => this.store.visitante() ?? (this.pt() ? 'viajante' : 'traveler'));
  protected readonly sugestoes = computed(() => SUGESTOES[this.idioma.atual()]);

  constructor() {
    afterNextRender(() => this.campo()?.nativeElement.focus());
    // Rola para a última mensagem.
    effect(() => {
      this.turnos();
      this.pensando();
      const el = this.lista()?.nativeElement;
      if (el) setTimeout(() => (el.scrollTop = el.scrollHeight));
    });
  }

  protected async enviar(texto: string): Promise<void> {
    const pergunta = texto.trim();
    if (!pergunta || this.pensando()) return;
    const historico = this.turnos();
    this.turnos.set([...historico, { papel: 'visitante', texto: pergunta }]);
    this.pergunta = '';
    this.aviso.set(null);
    this.pensando.set(true);
    this.store.evento('npc:pergunta');

    const r = await this.npc.perguntar(pergunta, historico);
    this.pensando.set(false);
    if (r.fonte === 'local') this.usouLocal.set(true);
    if (r.aviso) this.aviso.set(r.aviso);
    this.turnos.update((t) => [...t, { papel: 'guia', texto: r.texto }]);
    setTimeout(() => this.campo()?.nativeElement.focus());
  }
}
