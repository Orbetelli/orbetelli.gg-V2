import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  CABELOS,
  CALCADOS,
  CORES_BAIXO,
  CORES_CABELO,
  CORES_CALCADO,
  CORES_PET,
  CORES_ROUPA,
  CORPOS,
  PARTES_BAIXO,
  PARTES_CIMA,
  PELES,
  PETS,
  avatarAleatorio,
  montarPet,
  montarSprite,
  type AvatarConfig,
  type Cor,
  type Texto,
} from '@orbetelli-gg/data';
import { GameStore } from '../../core/game-store';
import { IdiomaService } from '../../core/idioma.service';
import { SpriteComponent } from '../../shared/sprite.component';

type Chave = keyof AvatarConfig;

interface GrupoEstilo {
  chave: Chave;
  titulo: Texto;
  opcoes: { id: string; nome: Texto }[];
}

interface GrupoCor {
  chave: Chave;
  titulo: Texto;
  cores: Cor[];
}

/** Criação de personagem: o visitante monta o próprio boneco. */
@Component({
  selector: 'app-visual',
  imports: [SpriteComponent],
  template: `
    <div class="tela">
      <header>
        <p class="rotulo-pixel ouro">{{ pt() ? 'Criar personagem' : 'Create character' }}</p>
        <h1>{{ pt() ? 'Como você é, ' : 'What do you look like, ' }}{{ nome() }}?</h1>
      </header>

      <div class="grade">
        <section class="palco painel" [attr.aria-label]="pt() ? 'Prévia do personagem' : 'Character preview'">
          <div class="chao">
            <app-sprite [sprite]="sprite()" [escala]="12" />
            @if (petQuadro(); as p) {
              <app-sprite class="pet" [sprite]="p" [escala]="7" />
            }
          </div>
          <div class="acoes">
            <button type="button" class="btn-pixel fantasma" (click)="sortear()">{{ pt() ? 'Aleatório' : 'Random' }}</button>
            <button type="button" class="btn-pixel" (click)="pronto()">{{ pt() ? 'Pronto!' : 'Done!' }}</button>
          </div>
        </section>

        <section class="opcoes painel">
          @for (g of estilos(); track g.chave) {
            <fieldset>
              <legend class="rotulo-pixel">{{ idioma.t(g.titulo) }}</legend>
              <div class="botoes">
                @for (o of g.opcoes; track o.id) {
                  <button
                    type="button"
                    [class.ativo]="valor(g.chave) === o.id"
                    [attr.aria-pressed]="valor(g.chave) === o.id"
                    (click)="mudar(g.chave, o.id)"
                  >{{ idioma.t(o.nome) }}</button>
                }
              </div>
            </fieldset>
          }
          @for (g of cores(); track g.chave) {
            <fieldset>
              <legend class="rotulo-pixel">{{ idioma.t(g.titulo) }}</legend>
              <div class="cores">
                @for (c of g.cores; track c.hex) {
                  <button
                    type="button"
                    class="cor"
                    [style.background]="c.hex"
                    [class.ativo]="valor(g.chave) === c.hex"
                    [attr.aria-pressed]="valor(g.chave) === c.hex"
                    [attr.aria-label]="idioma.t(c.nome)"
                    [attr.title]="idioma.t(c.nome)"
                    (click)="mudar(g.chave, c.hex)"
                  ></button>
                }
              </div>
            </fieldset>
          }
        </section>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block; min-height: 100vh; padding: 24px max(3vw, 16px) 40px; font-family: var(--fonte-jogo);
      background: var(--noite) repeating-linear-gradient(0deg, transparent 0 3px, rgba(255,255,255,.015) 3px 4px);
    }
    .tela { max-width: 1100px; margin: 0 auto; }
    header { margin-bottom: 20px; }
    .ouro { color: var(--ouro); margin: 0 0 8px; }
    h1 { margin: 0; font: 400 clamp(16px, 2.4vw, 22px)/1.4 var(--fonte-pixel); }
    .grade { display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start; }
    .palco { flex: 1 1 280px; max-width: 360px; padding: 20px; display: grid; gap: 18px; justify-items: center; }
    .chao {
      width: 100%; display: flex; justify-content: center; align-items: flex-end; gap: 10px; padding: 28px 0 18px;
      background: radial-gradient(ellipse 55% 14% at 50% 88%, rgba(0,0,0,.35), transparent 70%), #2f5d50;
      border: 2px solid var(--linha);
    }
    .pet { margin-bottom: 2px; }
    .acoes { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center; }
    .opcoes { flex: 999 1 420px; min-width: 0; padding: 18px 20px; display: grid; gap: 16px; }
    fieldset { border: 0; margin: 0; padding: 0; }
    legend { padding: 0; margin-bottom: 8px; font-size: 10px; color: var(--ceu); }
    .botoes, .cores { display: flex; flex-wrap: wrap; gap: 8px; }
    .botoes button {
      min-height: 42px; padding: 0 14px; font: 17px var(--fonte-jogo); cursor: pointer;
      color: var(--luar-texto); background: var(--noite); border: 2px solid var(--linha);
    }
    .botoes button:hover { border-color: var(--luar); }
    .botoes button.ativo { border-color: var(--ouro); background: #2b2448; color: var(--ouro); }
    .cor { width: 40px; height: 40px; border: 3px solid var(--linha); cursor: pointer; }
    .cor.ativo { border-color: var(--ouro); box-shadow: 0 0 0 2px var(--noite), 0 0 0 4px var(--ouro); }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisualComponent {
  protected readonly idioma = inject(IdiomaService);
  private readonly store = inject(GameStore);
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);

  protected readonly config = signal<AvatarConfig>(this.store.avatar());
  protected readonly sprite = computed(() => montarSprite(this.config()));
  protected readonly pt = computed(() => this.idioma.atual() === 'pt');
  /** Pet na prévia, alternando os dois quadros como se estivesse andando. */
  private readonly tique = signal(0);
  protected readonly petQuadro = computed(() => {
    const quadros = montarPet(this.config().pet, this.config().corPet);
    return quadros.length ? quadros[this.tique() % quadros.length] : null;
  });
  protected readonly nome = computed(() => this.store.visitante() ?? (this.pt() ? 'viajante' : 'traveler'));

  protected readonly estilos = computed<GrupoEstilo[]>(() => {
    const c = this.config();
    const grupos: GrupoEstilo[] = [
      { chave: 'corpo', titulo: { pt: 'Corpo', en: 'Body' }, opcoes: CORPOS },
      { chave: 'cabelo', titulo: { pt: 'Cabelo', en: 'Hair' }, opcoes: CABELOS },
      {
        chave: 'cima',
        titulo: { pt: 'Parte de cima', en: 'Top' },
        opcoes: PARTES_CIMA.filter((p) => !p.soFem || c.corpo === 'fem'),
      },
    ];
    if (c.cima !== 'vestido') grupos.push({ chave: 'baixo', titulo: { pt: 'Parte de baixo', en: 'Bottom' }, opcoes: PARTES_BAIXO });
    grupos.push({ chave: 'calcado', titulo: { pt: 'Calçado', en: 'Shoes' }, opcoes: CALCADOS });
    grupos.push({ chave: 'pet', titulo: { pt: 'Seu pet', en: 'Your pet' }, opcoes: PETS });
    return grupos;
  });

  protected readonly cores = computed<GrupoCor[]>(() => {
    const c = this.config();
    const grupos: GrupoCor[] = [
      { chave: 'pele', titulo: { pt: 'Tom de pele', en: 'Skin tone' }, cores: PELES },
      { chave: 'corCabelo', titulo: { pt: 'Cor do cabelo', en: 'Hair color' }, cores: CORES_CABELO },
      { chave: 'corCima', titulo: { pt: c.cima === 'vestido' ? 'Cor do vestido' : 'Cor da parte de cima', en: c.cima === 'vestido' ? 'Dress color' : 'Top color' }, cores: CORES_ROUPA },
    ];
    if (c.cima !== 'vestido') grupos.push({ chave: 'corBaixo', titulo: { pt: 'Cor da parte de baixo', en: 'Bottom color' }, cores: CORES_BAIXO });
    grupos.push({ chave: 'corCalcado', titulo: { pt: 'Cor do calçado', en: 'Shoe color' }, cores: CORES_CALCADO });
    if (c.pet !== 'nenhum') grupos.push({ chave: 'corPet', titulo: { pt: 'Cor do pet', en: 'Pet color' }, cores: CORES_PET });
    return grupos;
  });

  constructor() {
    const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduzido) {
      const id = setInterval(() => this.tique.update((t) => t + 1), 280);
      inject(DestroyRef).onDestroy(() => clearInterval(id));
    }
  }

  protected valor(chave: Chave): string {
    return this.config()[chave];
  }

  protected mudar(chave: Chave, valor: string): void {
    this.config.update((c) => {
      const novo = { ...c, [chave]: valor } as AvatarConfig;
      // Vestido só existe no corpo "Mulher": ao trocar para "Homem", volta para camiseta.
      if (novo.corpo !== 'fem' && novo.cima === 'vestido') novo.cima = 'camiseta';
      return novo;
    });
  }

  protected sortear(): void {
    this.config.set(avatarAleatorio());
  }

  protected pronto(): void {
    this.store.definirAvatar(this.config());
    const voltar = this.rota.snapshot.queryParamMap.get('voltar');
    this.router.navigateByUrl(voltar === 'menu' ? '/menu/status' : '/mundo');
  }
}
