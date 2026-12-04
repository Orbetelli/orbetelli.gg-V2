import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';

/**
 * GET /api/saude — o front chama na tela de título para "acordar"
 * a API (o Render grátis dorme depois de um tempo parado).
 */
@SkipThrottle()
@Controller('saude')
export class SaudeController {
  @Get()
  saude() {
    return { ok: true, ia: Boolean(process.env['GROQ_API_KEY']) };
  }
}
