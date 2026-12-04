import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { NpcController } from './npc/npc.controller';
import { NpcService } from './npc/npc.service';
import { SaudeController } from './saude.controller';

@Module({
  imports: [
    // Limite padrão: 10 requisições por minuto por IP (o /saude é liberado).
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 10 }]),
  ],
  controllers: [NpcController, SaudeController],
  providers: [NpcService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
