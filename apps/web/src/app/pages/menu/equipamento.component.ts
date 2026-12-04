import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { perfil, type Texto } from '@orbetelli-gg/data';
import { IdiomaService } from '../../core/idioma.service';

/** Nome de "slot" de RPG para cada grupo da stack, na mesma ordem do perfil.json. */
const SLOTS: Texto[] = [
  { pt: 'Arma principal', en: 'Main weapon' },
  { pt: 'Escudo', en: 'Shield' },
  { pt: 'Armadura', en: 'Armor' },
  { pt: 'Magia', en: 'Magic' },
  { pt: 'Acessório', en: 'Accessory' },
  { pt: 'Item raro', en: 'Rare item' },
];

@Component({
  selector: 'app-equipamento',
  template: `
    <h1 class="rotulo-pixel titulo">{{ idioma.atual() === 'pt' ? 'Equipamento' : 'Equipment' }}</h1>
    <div class="grupos">
      @for (g of perfil.stack; track g.grupo.pt; let i = $index) {
        <section class="grupo">
          <p class="slot rotulo-pixel">{{ slot(i) }}</p>
          <h2>{{ idioma.t(g.grupo) }}</h2>
          <ul>
            @for (item of g.itens; track item; let primeiro = $first) {
              <li [class.equipado]="primeiro">
                {{ item }}
                @if (primeiro) {
                  <span class="e">E</span>
                }
              </li>
            }
          </ul>
        </section>
      }
    </div>
    <p class="nota">{{ idioma.atual() === 'pt' ? 'E = equipado (o que mais uso hoje)' : 'E = equipped (what I use most today)' }}</p>
  `,
  styles: `
    .titulo { font-size: 16px; margin: 0 0 20px; }
    .grupos { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(220px, 100%), 1fr)); gap: 14px; }
    .grupo { padding: 14px; background: var(--noite); border: 2px solid var(--linha); }
    .slot { margin: 0 0 6px; font-size: 9px; color: var(--ouro); }
    h2 { margin: 0 0 10px; font: 600 20px var(--fonte-jogo); }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
    li { display: flex; justify-content: space-between; align-items: center; padding: 8px 10px; font-size: 17px; border: 2px solid var(--linha); }
    li.equipado { border-color: var(--violeta); background: #241f3d; }
    .e { font: 400 9px var(--fonte-pixel); color: var(--noite); background: var(--violeta); padding: 4px 5px; }
    .nota { margin: 18px 0 0; color: var(--apagado); font-size: 15px; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EquipamentoComponent {
  protected readonly idioma = inject(IdiomaService);
  protected readonly perfil = perfil;

  protected slot(i: number): string {
    return this.idioma.t(SLOTS[i] ?? SLOTS[SLOTS.length - 1]);
  }
}
