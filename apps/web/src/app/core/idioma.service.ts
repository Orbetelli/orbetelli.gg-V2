import { Injectable, effect, signal } from '@angular/core';
import type { Idioma, Texto } from '@orbetelli-gg/data';

const CHAVE = 'jornada:idioma';

@Injectable({ providedIn: 'root' })
export class IdiomaService {
  readonly atual = signal<Idioma>(this.lerSalvo());

  constructor() {
    effect(() => {
      const idioma = this.atual();
      document.documentElement.lang = idioma === 'pt' ? 'pt-BR' : 'en';
      try {
        localStorage.setItem(CHAVE, idioma);
      } catch {
        /* navegador sem localStorage: segue sem salvar */
      }
    });
  }

  /** Devolve o texto no idioma atual. Use dentro de template/computed para reagir à troca. */
  t(texto: Texto): string {
    return texto[this.atual()];
  }

  alternar(idioma: Idioma): void {
    this.atual.set(idioma);
  }

  private lerSalvo(): Idioma {
    try {
      return localStorage.getItem(CHAVE) === 'en' ? 'en' : 'pt';
    } catch {
      return 'pt';
    }
  }
}