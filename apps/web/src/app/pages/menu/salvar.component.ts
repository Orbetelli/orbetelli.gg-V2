import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { conquistas, perfil } from '@orbetelli-gg/data';
import { GameStore } from '../../core/game-store';
import { IdiomaService } from '../../core/idioma.service';

/** "Salvar jogo" = mandar uma mensagem pro Ricardo + ver o progresso de conquistas. */
@Component({
  selector: 'app-salvar',
  imports: [FormsModule],
  template: `
    <h1 class="rotulo-pixel titulo">{{ pt() ? 'Salvar jogo' : 'Save game' }}</h1>

    <div class="grade">
      <form class="form" (ngSubmit)="enviar()">
        <p class="intro">
          {{ pt() ? 'Deixe seu recado: ele vai direto pro e-mail do Ricardo.' : "Leave a message: it goes straight to Ricardo's inbox." }}
        </p>
        <label for="s-nome">{{ pt() ? 'Nome' : 'Name' }}</label>
        <input id="s-nome" name="nome" [(ngModel)]="nome" autocomplete="name" required />
        <label for="s-email">E-mail</label>
        <input id="s-email" name="email" type="email" [(ngModel)]="email" autocomplete="email" required />
        <label for="s-msg">{{ pt() ? 'Mensagem' : 'Message' }}</label>
        <textarea id="s-msg" name="msg" rows="5" [(ngModel)]="mensagem" required></textarea>
        <button type="submit" class="btn-pixel">{{ pt() ? 'Salvar e enviar' : 'Save & send' }}</button>
        <p class="aviso" [class.erro]="erro()" aria-live="polite">{{ aviso() }}</p>
        <p class="direto">
          {{ pt() ? 'Ou escreva direto:' : 'Or write directly:' }}
          <a [href]="'mailto:' + perfil.contatos.email">{{ perfil.contatos.email }}</a>
        </p>
      </form>

      <section class="progresso">
        <p class="rotulo-pixel">{{ pt() ? 'Conquistas' : 'Achievements' }} · {{ feitas() }}/{{ conquistas.length }}</p>
        <ul>
          @for (c of conquistas; track c.id) {
            <li [class.ok]="store.desbloqueadas().has(c.id)">
              <span class="icone" aria-hidden="true">{{ store.desbloqueadas().has(c.id) ? '★' : '?' }}</span>
              <span>
                <b>{{ store.desbloqueadas().has(c.id) ? idioma.t(c.nome) : '???' }}</b>
                <small>{{ idioma.t(c.descricao) }}</small>
              </span>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
  styles: `
    .titulo { font-size: 16px; margin: 0 0 18px; }
    .grade { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: 28px; }
    @media (max-width: 900px) { .grade { grid-template-columns: minmax(0, 1fr); } }
    .form { display: grid; gap: 8px; }
    .intro { margin: 0 0 6px; font-size: 19px; color: #d8d2c2; }
    label { font-size: 17px; margin-top: 4px; }
    input, textarea {
      width: 100%; min-height: 46px; padding: 10px 12px; font: 18px var(--fonte-jogo);
      color: var(--luar-texto); background: var(--noite); border: 2px solid var(--luar); resize: vertical;
    }
    input:focus, textarea:focus { outline: 2px solid var(--ouro); outline-offset: 2px; }
    .btn-pixel { justify-self: start; margin-top: 10px; }
    .aviso { margin: 4px 0 0; min-height: 1.4em; font-size: 16px; color: var(--verde); }
    .aviso.erro { color: var(--ouro); }
    .direto { margin: 0; font-size: 16px; color: var(--apagado); }
    .direto a { color: var(--ceu); overflow-wrap: anywhere; }
    .progresso .rotulo-pixel { margin: 0 0 12px; font-size: 10px; color: var(--ouro); }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
    li { display: flex; gap: 12px; align-items: center; padding: 10px; border: 2px solid var(--linha); color: var(--apagado); }
    li.ok { border-color: var(--ouro); color: var(--luar-texto); }
    .icone { width: 34px; height: 34px; flex: none; display: grid; place-items: center; background: var(--linha); font-family: var(--fonte-pixel); font-size: 12px; }
    li.ok .icone { background: var(--ouro); color: var(--noite); }
    b { display: block; font-weight: 600; font-size: 17px; }
    small { font-size: 14px; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SalvarComponent {
  protected readonly idioma = inject(IdiomaService);
  protected readonly store = inject(GameStore);
  protected readonly perfil = perfil;
  protected readonly conquistas = conquistas;

  protected nome = this.store.visitante() ?? '';
  protected email = '';
  protected mensagem = '';

  protected readonly aviso = signal('');
  protected readonly erro = signal(false);

  protected readonly pt = computed(() => this.idioma.atual() === 'pt');
  protected readonly feitas = computed(() => this.store.desbloqueadas().size);

  protected enviar(): void {
    const valido = this.nome.trim() && this.mensagem.trim() && /^\S+@\S+\.\S+$/.test(this.email.trim());
    if (!valido) {
      this.erro.set(true);
      this.aviso.set(this.pt() ? 'Preencha nome, um e-mail válido e a mensagem.' : 'Fill in your name, a valid email and a message.');
      return;
    }
    const assunto = `${this.pt() ? 'Contato pelo orbetelli.gg' : 'Contact from orbetelli.gg'} — ${this.nome.trim()}`;
    const corpo = `${this.mensagem.trim()}\n\n— ${this.nome.trim()} (${this.email.trim()})`;
    window.location.href = `mailto:${perfil.contatos.email}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
    this.erro.set(false);
    this.aviso.set(this.pt() ? 'Jogo salvo! Abrindo seu app de e-mail…' : 'Game saved! Opening your email app…');
  }
}