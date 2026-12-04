import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { perfil, spriteRicardo, type Texto } from '@orbetelli-gg/data';
import { GameStore } from '../../core/game-store';
import { IdiomaService } from '../../core/idioma.service';
import { NpcService } from '../../core/npc.service';
import { SpriteComponent } from '../../shared/sprite.component';

interface Opcao {
  id: string;
  rotulo: Texto;
  rota?: string;
  href?: string;
}

/** Gerador simples com semente: o cenário sai igual em toda visita. */
function aleatorio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const rnd = aleatorio(20261204);

const ESTRELAS = Array.from({ length: 40 }, () => ({
  x: Math.round(rnd() * 100),
  y: Math.round(rnd() * 55),
  atraso: (rnd() * 3).toFixed(1),
  duracao: (2 + rnd() * 2).toFixed(1),
}));

const PREDIOS = Array.from({ length: 16 }, () => {
  const altura = 70 + Math.round(rnd() * 120);
  return {
    largura: 60 + Math.round(rnd() * 90),
    altura,
    janelas: Array.from({ length: 4 }, () => ({
      x: 10 + Math.round(rnd() * 70),
      y: 12 + Math.round(rnd() * (altura - 30)),
      pisca: rnd() < 0.4,
      atraso: (rnd() * 5).toFixed(1),
    })),
  };
});

@Component({
  selector: 'app-titulo',
  imports: [RouterLink, SpriteComponent],
  templateUrl: './titulo.component.html',
  styleUrl: './titulo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'tecla($event)',
    '(click)': 'iniciar()',
  },
})
export class TituloComponent {
  protected readonly idioma = inject(IdiomaService);
  private readonly store = inject(GameStore);

  protected readonly perfil = perfil;
  protected readonly ricardo = spriteRicardo;
  protected readonly estrelas = ESTRELAS;
  protected readonly predios = PREDIOS;

  protected readonly iniciado = signal(false);
  protected readonly selecionada = signal(0);

  private readonly links = viewChildren<ElementRef<HTMLAnchorElement>>('opcao');

  constructor() {
    // Acorda a API do Guia enquanto a pessoa ainda está na tela de título.
    inject(NpcService).acordar();
  }

  protected readonly opcoes = computed<Opcao[]>(() => {
    const lista: Opcao[] = [];
    if (this.store.temJogoSalvo()) {
      lista.push({ id: 'continuar', rotulo: { pt: 'Continuar', en: 'Continue' }, rota: '/mundo' });
    }
    lista.push(
      { id: 'novo', rotulo: { pt: 'Novo jogo', en: 'New game' }, rota: '/novo-jogo' },
      { id: 'rapido', rotulo: { pt: 'Modo rápido', en: 'Quick mode' }, rota: '/rapido' },
      { id: 'cv', rotulo: { pt: 'Baixar currículo', en: 'Download résumé' }, href: this.idioma.t(perfil.curriculo) },
    );
    return lista;
  });

  protected readonly dica = computed(() =>
    this.idioma.atual() === 'pt' ? '↑ ↓ escolher · Enter confirmar' : '↑ ↓ choose · Enter confirm',
  );

  protected t(texto: Texto): string {
    return this.idioma.t(texto);
  }

  iniciar(): void {
    if (this.iniciado()) return;
    this.iniciado.set(true);
    // Espera o menu aparecer para colocar o foco na primeira opção.
    setTimeout(() => this.focar(0));
  }

  protected tecla(e: KeyboardEvent): void {
    if (!this.iniciado()) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        this.iniciar();
      }
      return;
    }
    const total = this.opcoes().length;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.focar((this.selecionada() + 1) % total);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.focar((this.selecionada() - 1 + total) % total);
    }
  }

  protected focar(i: number): void {
    this.selecionada.set(i);
    this.links()[i]?.nativeElement.focus();
  }

  protected verV1(): void {
    this.store.evento('link:v1');
  }
}
