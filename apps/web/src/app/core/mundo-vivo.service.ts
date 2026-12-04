import { Injectable, computed, signal } from '@angular/core';
import {
  climaDoCodigo,
  estacaoDoMes,
  faseDaHora,
  type Ambiente,
  type Clima,
} from '../jogo/ambiente';

/** São Bernardo do Campo, SP */
const LATITUDE = -23.69;
const LONGITUDE = -46.56;
const CHAVE_CACHE = 'jornada:clima';
const VALIDADE_MS = 30 * 60 * 1000;
const CLIMAS: Clima[] = ['limpo', 'nublado', 'chuva', 'tempestade'];

interface CacheClima {
  em: number;
  clima: Clima;
  temperatura: number;
}

/**
 * Hora, época do ano e clima de verdade para o mapa.
 *
 * Para testar, use parâmetros na URL:
 *   /mundo?hora=22  ·  /mundo?mes=10  ·  /mundo?clima=chuva
 */
@Injectable({ providedIn: 'root' })
export class MundoVivoService {
  private readonly params = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
  private readonly agora = signal(new Date());

  readonly clima = signal<Clima>('limpo');
  readonly temperatura = signal<number | null>(null);

  readonly fase = computed(() => {
    const forcada = this.numeroDaUrl('hora', 0, 23);
    return faseDaHora(forcada ?? this.agora().getHours());
  });

  readonly estacao = computed(() => {
    const forcado = this.numeroDaUrl('mes', 1, 12);
    return estacaoDoMes(forcado ?? this.agora().getMonth() + 1);
  });

  readonly ambiente = computed<Ambiente>(() => ({
    fase: this.fase(),
    clima: this.clima(),
    estacao: this.estacao(),
  }));

  constructor() {
    // O relógio do jogo anda de minuto em minuto.
    setInterval(() => this.agora.set(new Date()), 60_000);

    const climaForcado = this.params.get('clima') as Clima | null;
    if (climaForcado && CLIMAS.includes(climaForcado)) this.clima.set(climaForcado);
    else void this.carregarClima();
  }

  private numeroDaUrl(nome: string, min: number, max: number): number | null {
    const bruto = this.params.get(nome);
    if (bruto === null) return null;
    const n = Number(bruto);
    return Number.isInteger(n) && n >= min && n <= max ? n : null;
  }

  private async carregarClima(): Promise<void> {
    const cache = this.lerCache();
    if (cache) {
      this.aplicar(cache.clima, cache.temperatura);
      return;
    }
    try {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}` +
        `&current=temperature_2m,weather_code&timezone=America%2FSao_Paulo`;
      const resposta = await fetch(url);
      if (!resposta.ok) return;
      const dados = await resposta.json();
      const codigo = Number(dados?.current?.weather_code);
      const temperatura = Number(dados?.current?.temperature_2m);
      if (!Number.isFinite(codigo)) return;
      const clima = climaDoCodigo(codigo);
      const temp = Number.isFinite(temperatura) ? Math.round(temperatura) : null;
      this.aplicar(clima, temp);
      if (temp !== null) this.salvarCache({ em: Date.now(), clima, temperatura: temp });
    } catch {
      /* sem internet ou API fora: o mapa segue com tempo limpo */
    }
  }

  private aplicar(clima: Clima, temperatura: number | null): void {
    this.clima.set(clima);
    this.temperatura.set(temperatura);
  }

  private lerCache(): CacheClima | null {
    try {
      const c = JSON.parse(localStorage.getItem(CHAVE_CACHE) ?? 'null') as CacheClima | null;
      if (c && Date.now() - c.em < VALIDADE_MS && CLIMAS.includes(c.clima)) return c;
    } catch {
      /* cache inválido: busca de novo */
    }
    return null;
  }

  private salvarCache(c: CacheClima): void {
    try {
      localStorage.setItem(CHAVE_CACHE, JSON.stringify(c));
    } catch {
      /* sem localStorage: busca a cada visita */
    }
  }
}