import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, input, viewChild } from '@angular/core';
import type { SpriteDef } from '@orbetelli-gg/data';

/** Desenha um SpriteDef (pixel art em texto) num canvas nítido. */
@Component({
  selector: 'app-sprite',
  template: `<canvas #tela [attr.width]="largura()" [attr.height]="altura()" aria-hidden="true"></canvas>`,
  styles: `
    :host { display: inline-block; line-height: 0; }
    canvas { image-rendering: pixelated; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpriteComponent {
  readonly sprite = input.required<SpriteDef>();
  readonly escala = input(6);

  private readonly tela = viewChild.required<ElementRef<HTMLCanvasElement>>('tela');

  protected readonly largura = computed(() => this.sprite().pixels[0].length * this.escala());
  protected readonly altura = computed(() => this.sprite().pixels.length * this.escala());

  constructor() {
    // afterRenderEffect: só desenha depois que o <canvas> existe no DOM.
    afterRenderEffect(() => {
      const { paleta, pixels } = this.sprite();
      const e = this.escala();
      const canvas = this.tela().nativeElement;
      canvas.width = this.largura();
      canvas.height = this.altura();
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pixels.forEach((linha, y) => {
        [...linha].forEach((cor, x) => {
          const hex = paleta[cor];
          if (!hex) return;
          ctx.fillStyle = hex;
          ctx.fillRect(x * e, y * e, e, e);
        });
      });
    });
  }
}