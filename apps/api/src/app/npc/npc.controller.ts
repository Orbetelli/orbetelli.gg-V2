import { BadRequestException, Body, Controller, HttpCode, Post } from '@nestjs/common';
import { NpcService, type Turno } from './npc.service';

const MAX_PERGUNTA = 300;
const MAX_HISTORICO = 6;

interface CorpoConversa {
  pergunta?: unknown;
  idioma?: unknown;
  visitante?: unknown;
  historico?: unknown;
}

/** POST /api/npc/conversar — o Guia da Vila responde sobre o Ricardo. */
@Controller('npc')
export class NpcController {
  constructor(private readonly npc: NpcService) {}

  @Post('conversar')
  @HttpCode(200)
  async conversar(@Body() corpo: CorpoConversa) {
    const pergunta = typeof corpo?.pergunta === 'string' ? corpo.pergunta.trim() : '';
    if (!pergunta || pergunta.length > MAX_PERGUNTA) {
      throw new BadRequestException(`A pergunta precisa ter de 1 a ${MAX_PERGUNTA} caracteres.`);
    }

    const idioma = corpo.idioma === 'en' ? 'en' : 'pt';
    const visitante =
      typeof corpo.visitante === 'string' ? corpo.visitante.trim().slice(0, 24) : null;

    const historico: Turno[] = Array.isArray(corpo.historico)
      ? corpo.historico.flatMap((t: unknown): Turno[] => {
          const turno = t as Partial<Turno> | null;
          if (!turno || (turno.papel !== 'visitante' && turno.papel !== 'guia') || typeof turno.texto !== 'string') {
            return [];
          }
          return [{ papel: turno.papel, texto: turno.texto.slice(0, 600) }];
        }).slice(-MAX_HISTORICO)
      : [];

    const resposta = await this.npc.responder({ pergunta, idioma, visitante, historico });
    return { resposta };
  }
}
