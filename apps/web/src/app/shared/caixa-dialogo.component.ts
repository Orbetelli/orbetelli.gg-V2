import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import type { SpriteDef, Texto } from '@orbetelli-gg/data';
import { IdiomaService } from '../core/idioma.service';
import { SpriteComponent } from './sprite.component';

const VELOCIDADE_MS = 28;

/** Caixa de diálogo de JRPG: digita letra por letra; clicar pula ou avança. */
@Component({
  selector: 'app-caixa-dialogo',
  imports: [SpriteComponent],
  template: `
    <section class="caixa painel">
      @if (retrato(); as r) {
        <div class="retrato"><app-sprite [sprite]="r" [escala]="5" /></div>
      }
      <div class="fala">
        <p class="npc rotulo-pixel">{{ npc() }}</p>
        <p class="texto" aria-hidden="true">{{ textoVisivel() }}</p>
        <p class="sr-only" aria-live="polite">{{ textoCompleto() }}</p>
        <ng-content />
      </div>
      @if (mostrarAvancar()) {
        <button type="button" class="avancar" (click)="avancar()" [attr.aria-label]="rotuloAvancar()">▼</button>
      }
    </section>
  `,
  styles: `
    .caixa { display: flex; gap: 20px; align-items: center; padding: 18px 22px; position: relative; }
    .retrato { flex: none; padding: 6px; background: var(--painel-2); border: 2px solid var(--roxo); }
    .fala { flex: 1; min-width: 0; }
    .npc { margin: 0 0 8px; color: var(--ouro); }
    .texto { margin: 0; font: 22px/1.4 var(--fonte-jogo); min-height: 2.8em; }
    .avancar {
      position: absolute; right: 12px; bottom: 8px; min-width: 44px; min-height: 44px;
      background: none; border: 0; color: var(--luar); cursor: pointer; animation: piscar .8s steps(1) infinite;
    }
    @keyframes piscar { 50% { opacity: 0; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.enter)': 'aoEnter($event)' },
})
export class CaixaDialogoComponent {
  readonly npc = input.required<string>();
  readonly falas = input.required<Texto[]>();
  readonly visitante = input<string | null>(null);
  readonly retrato = input<SpriteDef | null>(null);
  /** Esconde o ▼ (ex.: quando a fala espera um campo de texto). */
  readonly travado = input(false);
  readonly terminou = output<void>();

  private readonly idioma = inject(IdiomaService);
  private readonly reduzido =
    typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  protected readonly indice = signal(0);
  protected readonly mostrados = signal(0);

  protected readonly textoCompleto = computed(() => {
    const fala = this.falas()[this.indice()];
    if (!fala) return '';
    const nome = this.visitante() ?? (this.idioma.atual() === 'pt' ? 'viajante' : 'traveler');
    return this.idioma.t(fala).split('{visitante}').join(nome);
  });
  protected readonly textoVisivel = computed(() => this.textoCompleto().slice(0, this.mostrados()));
  protected readonly digitando = computed(() => this.mostrados() < this.textoCompleto().length);
  protected readonly mostrarAvancar = computed(() => !this.travado() || this.digitando());
  protected readonly rotuloAvancar = computed(() => (this.idioma.atual() === 'pt' ? 'Continuar' : 'Continue'));

  constructor() {
    // Reinicia a digitação sempre que a fala (ou o idioma) muda.
    effect((aoLimpar) => {
      const total = this.textoCompleto().length;
      untracked(() => this.mostrados.set(this.reduzido ? total : 0));
      if (this.reduzido) return;
      const id = setInterval(() => {
        if (this.mostrados() >= total) clearInterval(id);
        else this.mostrados.update((n) => n + 1);
      }, VELOCIDADE_MS);
      aoLimpar(() => clearInterval(id));
    });

    // Falas novas (ex.: depois do nome) começam do início.
    effect(() => {
      this.falas();
      untracked(() => this.indice.set(0));
    });
  }

  avancar(): void {
    if (this.digitando()) {
      this.mostrados.set(this.textoCompleto().length);
      return;
    }
    if (this.travado()) return;
    if (this.indice() < this.falas().length - 1) this.indice.update((n) => n + 1);
    else this.terminou.emit();
  }

  protected aoEnter(evento: Event): void {
    // Enter dentro de um campo de texto é do formulário, não do diálogo.
    // Enter num botão/link já vira clique nativo.
    const tag = (evento.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A') return;
    evento.preventDefault();
    this.avancar();
  }
}