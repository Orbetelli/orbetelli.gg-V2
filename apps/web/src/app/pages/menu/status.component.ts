import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { perfil } from '@orbetelli-gg/data';
import { IdiomaService } from '../../core/idioma.service';

@Component({
  selector: 'app-status',
  template: `
    <h1 class="rotulo-pixel titulo">Status</h1>
    <p class="disponivel"><span class="ponto"></span>{{ idioma.t(perfil.disponibilidade) }}</p>
    <h2>{{ perfil.nomeCompleto }}</h2>
    <p class="classe">{{ idioma.t(perfil.titulo) }} · {{ perfil.local }}</p>
    @for (p of perfil.resumo; track $index) {
      <p class="texto">{{ idioma.t(p) }}</p>
    }
    <dl class="extras">
      <div>
        <dt class="rotulo-pixel">{{ idioma.atual() === 'pt' ? 'Idiomas' : 'Languages' }}</dt>
        <dd>
          @for (i of perfil.idiomas; track $index) {
            <span>{{ idioma.t(i) }}</span>
          }
        </dd>
      </div>
      <div>
        <dt class="rotulo-pixel">{{ idioma.atual() === 'pt' ? 'Certificações' : 'Certifications' }}</dt>
        <dd>
          @for (c of perfil.certificacoes; track c) {
            <span>{{ c }}</span>
          }
        </dd>
      </div>
    </dl>
    <div class="contatos">
      <a class="btn-pixel" [href]="idioma.t(perfil.curriculo)" target="_blank" rel="noopener">
        {{ idioma.atual() === 'pt' ? 'Currículo' : 'Résumé' }}
      </a>
      <a class="btn-pixel fantasma" [href]="perfil.contatos.linkedin" target="_blank" rel="noopener">LinkedIn</a>
      <a class="btn-pixel fantasma" [href]="perfil.contatos.github" target="_blank" rel="noopener">GitHub</a>
    </div>
  `,
  styles: `
    .titulo { font-size: 16px; margin: 0 0 18px; }
    .disponivel { display: flex; align-items: center; gap: 10px; margin: 0 0 10px; font-size: 17px; color: var(--apagado); }
    .ponto { width: 10px; height: 10px; background: var(--verde); }
    h2 { margin: 0; font: 400 clamp(18px, 2.4vw, 24px)/1.35 var(--fonte-pixel); }
    .classe { margin: 8px 0 18px; font-size: 20px; color: var(--ceu); }
    .texto { margin: 0 0 14px; font-size: 19px; line-height: 1.5; color: #d8d2c2; max-width: 720px; }
    .extras { margin: 18px 0 0; display: grid; gap: 12px; }
    .extras dt { font-size: 10px; color: var(--ouro); margin-bottom: 6px; }
    .extras dd { margin: 0; display: flex; flex-wrap: wrap; gap: 6px; }
    .extras span { padding: 4px 10px; font-size: 16px; background: var(--noite); border: 2px solid var(--roxo); }
    .contatos { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 22px; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusComponent {
  protected readonly idioma = inject(IdiomaService);
  protected readonly perfil = perfil;
}
