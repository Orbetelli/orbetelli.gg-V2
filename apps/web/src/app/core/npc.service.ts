import { Injectable, inject } from '@angular/core';
import { API_URL } from './config';
import { GameStore } from './game-store';
import { IdiomaService } from './idioma.service';
import { respostaPronta } from './respostas-prontas';

export interface Turno {
  papel: 'visitante' | 'guia';
  texto: string;
}

export interface RespostaGuia {
  texto: string;
  /** 'ia' veio do Groq; 'local' é a resposta pronta (API fora, dormindo ou no limite). */
  fonte: 'ia' | 'local';
  aviso?: string;
}

@Injectable({ providedIn: 'root' })
export class NpcService {
  private readonly idioma = inject(IdiomaService);
  private readonly store = inject(GameStore);
  private acordou = false;

  /** Chamado na tela de título: o Render grátis leva ~50s para acordar. */
  acordar(): void {
    if (this.acordou) return;
    this.acordou = true;
    fetch(`${API_URL}/saude`).catch(() => {
      /* tudo bem: o Guia usa as respostas prontas */
    });
  }

  async perguntar(pergunta: string, historico: Turno[]): Promise<RespostaGuia> {
    const idioma = this.idioma.atual();
    try {
      const resposta = await fetch(`${API_URL}/npc/conversar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pergunta, idioma, visitante: this.store.visitante(), historico: historico.slice(-6) }),
        signal: AbortSignal.timeout(20_000),
      });

      if (resposta.status === 429) {
        return {
          texto: respostaPronta(pergunta, idioma),
          fonte: 'local',
          aviso: idioma === 'pt' ? 'O Guia precisa tomar fôlego: tente de novo em um minuto.' : 'The Guide needs a breather: try again in a minute.',
        };
      }
      if (!resposta.ok) throw new Error(String(resposta.status));

      const dados = (await resposta.json()) as { resposta?: string };
      if (!dados.resposta) throw new Error('vazia');
      return { texto: dados.resposta, fonte: 'ia' };
    } catch {
      return { texto: respostaPronta(pergunta, idioma), fonte: 'local' };
    }
  }
}
