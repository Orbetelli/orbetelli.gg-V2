import { quadrosDeCaminhada, type Idioma, type SpriteDef } from '@orbetelli-gg/data';
import { AMBIENTE_PADRAO, TINTA, TINTA_CLIMA, type Ambiente } from './ambiente';
import {
  desenharBau,
  desenharEnfeite,
  desenharEpoca,
  desenharJanelasAcesas,
  desenharLanterna,
  desenharLuzes,
  desenharLuzesEpoca,
  desenharPredio,
} from './predios';
import {
  ALTURA,
  BAU,
  ENFEITES,
  INICIO,
  LARGURA,
  LUGARES,
  NPCS,
  TILE,
  gerarTiles,
  porta,
  tileSolido,
  type Lugar,
  type Npc,
  type Tile,
} from './mapa-dados';

/** O que está ao alcance do jogador (para o aviso "Enter: entrar"). */
export type Alvo = { tipo: 'lugar'; lugar: Lugar } | { tipo: 'npc'; npc: Npc } | { tipo: 'bau' } | null;
export type EstadoBau = 'escondido' | 'fechado' | 'aberto';

export interface OpcoesMotor {
  jogador: SpriteDef;
  idioma: () => Idioma;
  /** Chamado quando o que está ao alcance muda. */
  aoMudarAlvo: (alvo: Alvo) => void;
  /** Chamado quando o jogador aperta Enter/E/Espaço perto de algo. */
  aoInteragir: (alvo: NonNullable<Alvo>) => void;
  /** Esc abre o menu. */
  aoMenu: () => void;
  /** Posição salva (px do mundo) para voltar de onde parou. */
  inicio?: { x: number; y: number } | null;
  /** Hora do dia, clima e época, lidos a cada quadro. */
  ambiente?: () => Ambiente;
  /** Baú da recompensa final. */
  bau?: () => EstadoBau;
  /** Quadros do pet que segue o jogador (desenho olhando para a esquerda). */
  pet?: SpriteDef[];
}

/** Estado de cada morador enquanto o mapa roda. */
interface Morador {
  npc: Npc;
  /** Ponto dos pés (px do mundo). */
  fx: number;
  fy: number;
  casaX: number;
  casaY: number;
  destino: { x: number; y: number } | null;
  espera: number;
  esquerda: boolean;
  andando: boolean;
  passo: number;
  w: number;
  h: number;
}

const PE_NPC = { w: 8, h: 4 };
const VELOCIDADE_NPC = 26;

interface Particula {
  x: number;
  y: number;
  v: number;
  fase: number;
}

const VELOCIDADE = 90; // px do mundo por segundo
const PE = { x: 2, y: 12, w: 8, h: 4 }; // caixa de colisão nos pés (sprite 12×16)

/**
 * Motor do mapa: desenha o mundo num canvas, move o jogador com teclado
 * ou toque, cuida de colisão e câmera. Não depende do Angular.
 */
export class Motor {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly tiles: Tile[][] = gerarTiles();
  private readonly mundo = document.createElement('canvas');
  private readonly frames = new Map<string, HTMLCanvasElement>();

  private x = INICIO.x * TILE;
  private y = INICIO.y * TILE - 4;
  private olhandoEsquerda = false;
  private andando = false;
  private passo = 0;

  private readonly teclas = new Set<string>();
  /** Rastro dos pés do jogador: o pet segue por ele, desviando do que o jogador desviou. */
  private readonly rastro: { x: number; y: number }[] = [];
  private pet: { x: number; y: number; esquerda: boolean; andando: boolean; passo: number } | null = null;
  private readonly moradores: Morador[] = NPCS.map((n) => ({
    npc: n,
    fx: n.x * TILE + 8,
    fy: n.y * TILE + 15,
    casaX: n.x * TILE + 8,
    casaY: n.y * TILE + 15,
    destino: null,
    espera: 1 + Math.random() * 3,
    esquerda: false,
    andando: false,
    passo: 0,
    w: n.sprite.pixels[0].length,
    h: n.sprite.pixels.length,
  }));
  private destino: { x: number; y: number } | null = null;
  private alvo: Alvo = null;

  private zoom = 3;
  private vistaW = 0;
  private vistaH = 0;
  private ultimo = 0;
  private quadro = 0;
  private pausado = false;
  private dt = 0;
  private particulas: Particula[] = [];
  private tipoParticula: 'chuva' | 'neve' | null = null;
  private proximoRaio = 0;
  private raioAte = 0;
  private readonly reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly opcoes: OpcoesMotor,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D indisponível');
    this.ctx = ctx;
    if (opcoes.inicio) {
      this.x = opcoes.inicio.x;
      this.y = opcoes.inicio.y;
    }
    if (opcoes.pet?.length) {
      this.pet = { x: this.x + PE.x - 8, y: this.y + PE.y + PE.h, esquerda: false, andando: false, passo: 0 };
    }
  }

  private bau(): EstadoBau {
    return this.opcoes.bau?.() ?? 'escondido';
  }

  /** Posição atual do jogador (px do mundo). */
  posicao(): { x: number; y: number } {
    return { x: this.x, y: this.y };
  }

  async iniciar(): Promise<void> {
    // O nome dos prédios usa a fonte pixel: espera ela carregar antes de desenhar.
    try {
      await document.fonts.load('8px "Press Start 2P"');
    } catch {
      /* segue com a fonte reserva */
    }
    this.prepararSprites();
    this.desenharMundo();
    this.redimensionar();

    window.addEventListener('resize', this.redimensionar);
    window.addEventListener('keydown', this.teclaDown);
    window.addEventListener('keyup', this.teclaUp);
    window.addEventListener('blur', this.soltarTudo);
    this.canvas.addEventListener('pointerdown', this.toque);

    this.ultimo = performance.now();
    this.quadro = requestAnimationFrame(this.loop);
  }

  destruir(): void {
    cancelAnimationFrame(this.quadro);
    window.removeEventListener('resize', this.redimensionar);
    window.removeEventListener('keydown', this.teclaDown);
    window.removeEventListener('keyup', this.teclaUp);
    window.removeEventListener('blur', this.soltarTudo);
    this.canvas.removeEventListener('pointerdown', this.toque);
  }

  /** Pausa o movimento (ex.: enquanto um diálogo está aberto). */
  pausar(p: boolean): void {
    this.pausado = p;
    this.soltarTudo();
  }

  /** Redesenha os nomes dos prédios no idioma atual. */
  trocarIdioma(): void {
    this.desenharMundo();
  }

  /** Interage com o que estiver ao alcance (usado pelo botão na tela). */
  interagir(): void {
    if (this.alvo && !this.pausado) this.opcoes.aoInteragir(this.alvo);
  }

  // ---------------- entrada ----------------

  private readonly teclaDown = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    // Pausado = algum painel aberto: ele mesmo cuida das teclas (inclusive Esc).
    if (this.pausado) return;
    if (k === 'escape') {
      e.preventDefault();
      this.opcoes.aoMenu();
      return;
    }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
      e.preventDefault();
      this.teclas.add(k);
      this.destino = null;
    }
    if ((k === 'enter' || k === 'e' || k === ' ') && !e.repeat) {
      e.preventDefault();
      this.interagir();
    }
  };

  private readonly teclaUp = (e: KeyboardEvent) => {
    this.teclas.delete(e.key.toLowerCase());
  };

  private readonly soltarTudo = () => {
    this.teclas.clear();
    this.destino = null;
  };

  /** Toque/clique: anda até o ponto; tocar num prédio ou NPC ao alcance interage. */
  private readonly toque = (e: PointerEvent) => {
    if (this.pausado) return;
    const r = this.canvas.getBoundingClientRect();
    const { cx, cy } = this.camera();
    const wx = ((e.clientX - r.left) / r.width) * this.vistaW + cx;
    const wy = ((e.clientY - r.top) / r.height) * this.vistaH + cy;

    if (this.alvo) {
      const caixa = this.caixaDoAlvo(this.alvo);
      if (wx >= caixa.x && wx <= caixa.x + caixa.w && wy >= caixa.y && wy <= caixa.y + caixa.h) {
        this.interagir();
        return;
      }
    }
    this.destino = { x: wx - 6, y: wy - 14 };
  };

  // ---------------- laço ----------------

  private readonly loop = (agora: number) => {
    const dt = Math.min((agora - this.ultimo) / 1000, 0.05);
    this.dt = dt;
    this.ultimo = agora;
    if (!this.pausado) this.atualizar(dt);
    this.desenhar(agora);
    this.quadro = requestAnimationFrame(this.loop);
  };

  private atualizar(dt: number): void {
    let dx = 0;
    let dy = 0;
    const t = this.teclas;
    if (t.has('arrowleft') || t.has('a')) dx -= 1;
    if (t.has('arrowright') || t.has('d')) dx += 1;
    if (t.has('arrowup') || t.has('w')) dy -= 1;
    if (t.has('arrowdown') || t.has('s')) dy += 1;

    if (!dx && !dy && this.destino) {
      const ddx = this.destino.x - this.x;
      const ddy = this.destino.y - this.y;
      if (Math.abs(ddx) < 2 && Math.abs(ddy) < 2) this.destino = null;
      else {
        dx = Math.abs(ddx) > 2 ? Math.sign(ddx) : 0;
        dy = Math.abs(ddy) > 2 ? Math.sign(ddy) : 0;
      }
    }

    this.andando = dx !== 0 || dy !== 0;
    if (this.andando) {
      if (dx) this.olhandoEsquerda = dx < 0;
      const norma = dx && dy ? Math.SQRT1_2 : 1;
      const passo = VELOCIDADE * dt * norma;
      const movX = this.mover(dx * passo, 0);
      const movY = this.mover(0, dy * passo);
      // Preso numa parede indo para um destino: desiste.
      if (this.destino && !movX && !movY) this.destino = null;
      this.passo += dt;
    }

    this.atualizarPet(dt);
    this.atualizarMoradores(dt);

    const novo = this.procurarAlvo();
    if (!mesmoAlvo(novo, this.alvo)) {
      this.alvo = novo;
      this.opcoes.aoMudarAlvo(novo);
    }
  }

  /** Tenta mover; devolve true se andou. */
  private mover(dx: number, dy: number): boolean {
    if (!dx && !dy) return false;
    const nx = this.x + dx;
    const ny = this.y + dy;
    if (this.livre(nx + PE.x, ny + PE.y, PE.w, PE.h)) {
      this.x = nx;
      this.y = ny;
      return true;
    }
    return false;
  }

  /** Caixa livre? (para o jogador, ou para um morador quando `quem` é passado). */
  private livre(x: number, y: number, w: number, h: number, quem?: Morador): boolean {
    if (x < 0 || y < 0 || x + w > LARGURA * TILE || y + h > ALTURA * TILE) return false;
    const pontos = [
      [x, y], [x + w - 0.01, y], [x, y + h - 0.01], [x + w - 0.01, y + h - 0.01],
    ];
    for (const [px, py] of pontos) {
      const tx = Math.floor(px / TILE);
      const ty = Math.floor(py / TILE);
      if (tileSolido(this.tiles[ty]?.[tx])) return false;
      if (this.ocupadoPorPredio(tx, ty)) return false;
      if (ENFEITES.some((e) => e.x === tx && e.y === ty)) return false;
      if (this.bau() !== 'escondido' && tx === BAU.x && ty === BAU.y) return false;
    }
    const sobrepoe = (ax: number, ay: number, aw: number, ah: number) =>
      x < ax + aw && x + w > ax && y < ay + ah && y + h > ay;
    for (const m of this.moradores) {
      if (m === quem || m.npc.segue) continue; // quem acompanha alguém não bloqueia ninguém
      if (sobrepoe(m.fx - PE_NPC.w / 2, m.fy - PE_NPC.h, PE_NPC.w, PE_NPC.h)) return false;
    }
    if (quem && sobrepoe(this.x + PE.x, this.y + PE.y, PE.w, PE.h)) return false;
    return true;
  }

  /** O pet anda pelo rastro do jogador, sempre um pouco atrás. */
  private atualizarPet(dt: number): void {
    if (!this.pet) return;
    const jx = this.x + PE.x + PE.w / 2;
    const jy = this.y + PE.y + PE.h;
    const ultimo = this.rastro[this.rastro.length - 1];
    if (!ultimo || Math.hypot(ultimo.x - jx, ultimo.y - jy) >= 2) {
      this.rastro.push({ x: jx, y: jy });
      if (this.rastro.length > 80) this.rastro.shift();
    }

    // ponto do rastro que fica ~18px atrás do jogador
    let alvo = { x: jx, y: jy };
    let distancia = 0;
    for (let i = this.rastro.length - 1; i > 0; i--) {
      const a = this.rastro[i];
      const b = this.rastro[i - 1];
      distancia += Math.hypot(a.x - b.x, a.y - b.y);
      alvo = b;
      if (distancia >= 18) break;
    }

    const p = this.pet;
    const dx = alvo.x - p.x;
    const dy = alvo.y - p.y;
    const longe = Math.hypot(jx - p.x, jy - p.y);
    if (longe > 90) {
      // ficou muito para trás (ex.: voltou do menu): reaparece perto
      p.x = alvo.x;
      p.y = alvo.y;
      return;
    }
    const dist = Math.hypot(dx, dy);
    if (dist < 1 || longe < 14) {
      p.andando = false;
      return;
    }
    const passo = Math.min(dist, Math.max(VELOCIDADE * 1.1, dist * 4) * dt);
    p.x += (dx / dist) * passo;
    p.y += (dy / dist) * passo;
    p.andando = true;
    p.passo += dt;
    if (Math.abs(dx) > 0.5) p.esquerda = dx < 0;
  }

  /** Fica um pouco atrás do morador que acompanha (sem colisão, como o pet do jogador). */
  private acompanhar(m: Morador, dt: number): void {
    const dono = this.moradores.find((x) => x.npc.id === m.npc.segue);
    if (!dono) return;
    const alvoX = dono.fx + (dono.esquerda ? 12 : -12);
    const alvoY = dono.fy + 1;
    const dx = alvoX - m.fx;
    const dy = alvoY - m.fy;
    const dist = Math.hypot(dx, dy);
    if (dist < 3) {
      m.andando = false;
      m.esquerda = dono.esquerda;
      return;
    }
    const passo = Math.min(dist, Math.max(VELOCIDADE_NPC * 1.3, dist * 3) * dt);
    m.fx += (dx / dist) * passo;
    m.fy += (dy / dist) * passo;
    m.andando = true;
    m.passo += dt;
    if (Math.abs(dx) > 0.5) m.esquerda = dx < 0;
  }

  /** Moradores passeiam perto de casa; param e olham para o jogador quando ele chega perto. */
  private atualizarMoradores(dt: number): void {
    const jx = this.x + PE.x + PE.w / 2;
    for (const m of this.moradores) {
      const conversando = this.alvo?.tipo === 'npc' && this.alvo.npc.id === m.npc.id;
      if (m.npc.segue && !conversando) {
        this.acompanhar(m, dt);
        continue;
      }
      if (conversando || m.npc.raio === 0 || this.reduzido) {
        m.andando = false;
        m.destino = null;
        if (conversando) m.esquerda = jx < m.fx;
        continue;
      }
      if (!m.destino) {
        m.andando = false;
        m.espera -= dt;
        if (m.espera <= 0) {
          // Escolhe um ponto na mesma linha ou coluna, dentro do raio da casa.
          const passos = (Math.floor(Math.random() * (m.npc.raio * 2 + 1)) - m.npc.raio) * TILE;
          m.destino = Math.random() < 0.5 ? { x: m.casaX + passos, y: m.fy } : { x: m.fx, y: m.casaY + passos };
          m.espera = 1.5 + Math.random() * 3;
        }
        continue;
      }
      const dx = m.destino.x - m.fx;
      const dy = m.destino.y - m.fy;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
        m.destino = null;
        continue;
      }
      const passo = VELOCIDADE_NPC * (m.npc.id === 'gato' ? 1.6 : 1) * dt;
      const mx = Math.abs(dx) >= 1 ? Math.sign(dx) * Math.min(passo, Math.abs(dx)) : 0;
      const my = mx === 0 ? Math.sign(dy) * Math.min(passo, Math.abs(dy)) : 0;
      const nx = m.fx + mx;
      const ny = m.fy + my;
      if (this.livre(nx - PE_NPC.w / 2, ny - PE_NPC.h, PE_NPC.w, PE_NPC.h, m)) {
        m.fx = nx;
        m.fy = ny;
        m.andando = true;
        m.passo += dt;
        if (mx) m.esquerda = mx < 0;
      } else {
        m.destino = null; // bloqueado: desiste e espera
      }
    }
  }

  private ocupadoPorPredio(tx: number, ty: number): boolean {
    return LUGARES.some((l) => {
      if (tx < l.x || tx >= l.x + l.w || ty < l.y || ty >= l.y + l.h) return false;
      const p = porta(l);
      return !(tx === p.x && ty === p.y); // a porta é passável
    });
  }

  private procurarAlvo(): Alvo {
    const cx = Math.floor((this.x + PE.x + PE.w / 2) / TILE);
    const cy = Math.floor((this.y + PE.y + PE.h / 2) / TILE);
    for (const l of LUGARES) {
      const p = porta(l);
      if (cx === p.x && (cy === p.y || cy === p.y + 1)) return { tipo: 'lugar', lugar: l };
    }
    if (this.bau() !== 'escondido' && Math.abs(cx - BAU.x) <= 1 && Math.abs(cy - BAU.y) <= 1) return { tipo: 'bau' };
    const jx = this.x + PE.x + PE.w / 2;
    const jy = this.y + PE.y + PE.h;
    let perto: Morador | null = null;
    let menor = 22;
    for (const m of this.moradores) {
      const d = Math.hypot(m.fx - jx, m.fy - jy);
      if (d < menor) {
        menor = d;
        perto = m;
      }
    }
    return perto ? { tipo: 'npc', npc: perto.npc } : null;
  }

  private caixaDoAlvo(a: NonNullable<Alvo>) {
    if (a.tipo === 'lugar') {
      const l = a.lugar;
      return { x: l.x * TILE, y: l.y * TILE, w: l.w * TILE, h: (l.h + 1) * TILE };
    }
    if (a.tipo === 'bau') return { x: (BAU.x - 1) * TILE, y: (BAU.y - 1) * TILE, w: 3 * TILE, h: 3 * TILE };
    const m = this.moradores.find((x) => x.npc.id === a.npc.id)!;
    return { x: m.fx - TILE * 1.5, y: m.fy - TILE * 2, w: TILE * 3, h: TILE * 2.5 };
  }

  // ---------------- câmera e tela ----------------

  private readonly redimensionar = () => {
    const pai = this.canvas.parentElement;
    const largura = pai?.clientWidth || window.innerWidth;
    const altura = pai?.clientHeight || window.innerHeight;
    // Zoom inteiro mantém os pixels nítidos; ~26 tiles na largura em telas grandes.
    this.zoom = Math.max(2, Math.min(4, Math.floor(Math.min(largura / (26 * TILE), altura / (15 * TILE)))));
    this.vistaW = Math.min(Math.ceil(largura / this.zoom), LARGURA * TILE);
    this.vistaH = Math.min(Math.ceil(altura / this.zoom), ALTURA * TILE);
    this.canvas.width = this.vistaW;
    this.canvas.height = this.vistaH;
    this.canvas.style.width = `${this.vistaW * this.zoom}px`;
    this.canvas.style.height = `${this.vistaH * this.zoom}px`;
    this.ctx.imageSmoothingEnabled = false;
  };

  private camera() {
    const maxX = LARGURA * TILE - this.vistaW;
    const maxY = ALTURA * TILE - this.vistaH;
    const cx = Math.round(Math.max(0, Math.min(maxX, this.x + 6 - this.vistaW / 2)));
    const cy = Math.round(Math.max(0, Math.min(maxY, this.y + 8 - this.vistaH / 2)));
    return { cx, cy };
  }

  // ---------------- desenho ----------------

  private desenhar(agora: number): void {
    const ctx = this.ctx;
    const { cx, cy } = this.camera();
    const amb = this.opcoes.ambiente?.() ?? AMBIENTE_PADRAO;
    const escuro = amb.fase === 'noite' || amb.fase === 'entardecer';

    // 1. cenário, objetos e personagens
    ctx.clearRect(0, 0, this.vistaW, this.vistaH);
    ctx.drawImage(this.mundo, cx, cy, this.vistaW, this.vistaH, 0, 0, this.vistaW, this.vistaH);
    ctx.save();
    ctx.translate(-cx, -cy);
    this.desenharAgua(agora);
    desenharEpoca(ctx, amb.estacao, LUGARES, agora);
    this.desenharFumaca(agora);
    const estadoBau = this.bau();
    const atores = [
      ...this.moradores.map((m) => ({ y: m.fy - 1, desenhar: () => this.desenharNpc(m, agora) })),
      ...(estadoBau === 'escondido'
        ? []
        : [{ y: BAU.y * TILE + 14, desenhar: () => desenharBau(ctx, BAU.x * TILE, BAU.y * TILE, estadoBau === 'aberto', agora) }]),
      { y: this.y + PE.y + PE.h - 1, desenhar: () => this.desenharJogador() },
      ...(this.pet ? [{ y: this.pet.y - 1, desenhar: () => this.desenharPet() }] : []),
    ].sort((a, b) => a.y - b.y);
    for (const a of atores) a.desenhar();
    ctx.restore();

    // 2. luz do dia: tinta da fase e do clima por cima de tudo
    const tintas = [TINTA[amb.fase], TINTA_CLIMA[amb.clima]].filter((t): t is string => !!t);
    if (tintas.length) {
      ctx.globalCompositeOperation = 'multiply';
      for (const t of tintas) {
        ctx.fillStyle = t;
        ctx.fillRect(0, 0, this.vistaW, this.vistaH);
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    // 3. luzes (somam brilho quando está escuro)
    ctx.save();
    ctx.translate(-cx, -cy);
    if (escuro) ctx.globalCompositeOperation = 'lighter';
    desenharLuzes(ctx, LUGARES, ENFEITES, agora, escuro ? 1.4 : 0.8);
    if (escuro) {
      desenharJanelasAcesas(ctx, LUGARES, agora);
      desenharLuzesEpoca(ctx, amb.estacao, LUGARES, agora);
      if (amb.fase === 'noite') desenharLanterna(ctx, this.x + 6, this.y + 10);
    }
    ctx.globalCompositeOperation = 'source-over';
    if (this.alvo) this.desenharMarcador(agora);
    ctx.restore();

    // 4. chuva, neve e raios (em coordenadas de tela)
    this.desenharClima(amb, agora);
  }

  private desenharClima(amb: Ambiente, agora: number): void {
    if (this.reduzido) return;
    const chove = amb.clima === 'chuva' || amb.clima === 'tempestade';
    const tipo = chove ? 'chuva' : amb.estacao === 'natal' ? 'neve' : null;
    if (tipo !== this.tipoParticula) {
      this.tipoParticula = tipo;
      const qtd = tipo === 'chuva' ? (amb.clima === 'tempestade' ? 160 : 110) : tipo === 'neve' ? 70 : 0;
      this.particulas = Array.from({ length: qtd }, () => ({
        x: Math.random() * this.vistaW,
        y: Math.random() * this.vistaH,
        v: tipo === 'chuva' ? 160 + Math.random() * 80 : 12 + Math.random() * 14,
        fase: Math.random() * Math.PI * 2,
      }));
    }
    if (!tipo) return;

    const ctx = this.ctx;
    ctx.fillStyle = tipo === 'chuva' ? 'rgba(170,200,255,.55)' : 'rgba(255,255,255,.85)';
    for (const p of this.particulas) {
      if (tipo === 'chuva') {
        p.y += p.v * this.dt;
        p.x -= p.v * 0.25 * this.dt;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 4);
      } else {
        p.y += p.v * this.dt;
        p.x += Math.sin(agora / 900 + p.fase) * 8 * this.dt;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.v > 20 ? 2 : 1, p.v > 20 ? 2 : 1);
      }
      if (p.y > this.vistaH) {
        p.y = -4;
        p.x = Math.random() * (this.vistaW + 20);
      }
      if (p.x < -4) p.x = this.vistaW;
      if (p.x > this.vistaW + 4) p.x = 0;
    }

    // relâmpago de vez em quando
    if (amb.clima === 'tempestade') {
      if (agora > this.proximoRaio) {
        this.raioAte = agora + 120;
        this.proximoRaio = agora + 6000 + Math.random() * 9000;
      }
      if (agora < this.raioAte) {
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.fillRect(0, 0, this.vistaW, this.vistaH);
      }
    }
  }

  private desenharJogador(): void {
    const q = quadro(this.andando && !this.reduzido, this.passo, 3);
    const frame = this.frames.get(`jogador-${q}${this.olhandoEsquerda ? '-esq' : ''}`);
    const quique = q === 0 ? 0 : -1;
    this.sombra(this.x + 6, this.y + 16);
    if (frame) this.ctx.drawImage(frame, Math.round(this.x), Math.round(this.y) + quique);
  }

  private desenharPet(): void {
    const p = this.pet!;
    const q = quadro(p.andando && !this.reduzido, p.passo, 2);
    // desenho do pet olha para a esquerda: espelha quando vai para a direita
    const frame = this.frames.get(`pet-${q}${p.esquerda ? '' : '-esq'}`);
    if (!frame) return;
    this.ctx.fillStyle = 'rgba(0,0,0,.22)';
    this.ctx.fillRect(Math.round(p.x - 4), Math.round(p.y - 1), 8, 2);
    this.ctx.drawImage(frame, Math.round(p.x - frame.width / 2), Math.round(p.y - frame.height));
  }

  private desenharNpc(m: Morador, agora: number): void {
    const animal = !!m.npc.olhaEsquerda;
    const total = animal ? 2 : 3;
    const q = quadro(m.andando && !this.reduzido, m.passo, total);
    // humanos espelham ao ir para a esquerda; animais (desenhados olhando à esquerda) ao ir para a direita
    const espelhar = animal ? !m.esquerda : m.esquerda;
    const frame = this.frames.get(`npc-${m.npc.id}-${q}${espelhar ? '-esq' : ''}`);
    const quique = m.andando
      ? (animal || q === 0 ? 0 : -1)
      : this.reduzido ? 0 : -(Math.floor((agora + m.casaX * 37) / 650) % 2);
    const px = Math.round(m.fx - m.w / 2);
    const py = Math.round(m.fy - m.h);
    this.sombra(m.fx, m.fy + 1);
    if (frame) this.ctx.drawImage(frame, px, py + quique);
  }

  private desenharMarcador(agora: number): void {
    const a = this.alvo!;
    const sobe = this.reduzido ? 0 : Math.floor(agora / 300) % 2;
    let mx: number;
    let my: number;
    if (a.tipo === 'lugar') {
      const p = porta(a.lugar);
      mx = p.x * TILE + 6;
      my = p.y * TILE - 10;
    } else if (a.tipo === 'bau') {
      mx = BAU.x * TILE + 6;
      my = BAU.y * TILE - 12;
    } else {
      const m = this.moradores.find((x) => x.npc.id === a.npc.id)!;
      mx = Math.round(m.fx - 2);
      my = Math.round(m.fy - m.h - 12);
    }
    this.ctx.fillStyle = '#f2c14e';
    this.ctx.fillRect(mx, my - sobe, 4, 6);
    this.ctx.fillRect(mx, my + 8 - sobe, 4, 2);
  }

  private desenharAgua(agora: number): void {
    if (this.reduzido) return;
    const ctx = this.ctx;
    const deslocamento = Math.floor(agora / 250) % 8;
    ctx.fillStyle = 'rgba(143,199,255,.35)';
    for (let ty = 0; ty < ALTURA; ty++) {
      for (let tx = 30; tx <= 31; tx++) {
        if (this.tiles[ty][tx] !== 'a') continue;
        ctx.fillRect(tx * TILE + ((deslocamento + ty * 3) % 12), ty * TILE + 5, 4, 1);
        ctx.fillRect(tx * TILE + ((deslocamento + ty * 5 + 6) % 12), ty * TILE + 11, 3, 1);
      }
    }
  }

  private desenharFumaca(agora: number): void {
    if (this.reduzido) return;
    const forja = LUGARES.find((l) => l.id === 'forja');
    if (!forja) return;
    const bx = forja.x * TILE + 101; // topo da chaminé (ver predios.ts)
    const by = forja.y * TILE - 6;
    this.ctx.fillStyle = 'rgba(180,175,196,.6)';
    for (let i = 0; i < 3; i++) {
      const t = ((agora / 1000 + i * 0.6) % 1.8) / 1.8;
      const s = 3 + Math.round(t * 3);
      this.ctx.globalAlpha = 1 - t;
      this.ctx.fillRect(bx + Math.round(t * 6), by - Math.round(t * 22), s, s);
    }
    this.ctx.globalAlpha = 1;
  }

  private sombra(cx: number, base: number): void {
    this.ctx.fillStyle = 'rgba(0,0,0,.25)';
    this.ctx.fillRect(Math.round(cx - 5), Math.round(base - 2), 10, 3);
  }

  // ---------------- pré-renderização ----------------

  private prepararSprites(): void {
    const guardar = (chave: string, quadros: SpriteDef[]) =>
      quadros.forEach((q, i) => {
        this.frames.set(`${chave}-${i}`, spriteCanvas(q, false));
        this.frames.set(`${chave}-${i}-esq`, spriteCanvas(q, true));
      });
    guardar('jogador', quadrosDeCaminhada(this.opcoes.jogador));
    for (const n of NPCS) guardar(`npc-${n.id}`, n.quadros ?? quadrosDeCaminhada(n.sprite));
    if (this.opcoes.pet?.length) guardar('pet', this.opcoes.pet);
  }

  /** Desenha o cenário fixo uma vez num canvas fora da tela. */
  private desenharMundo(): void {
    const c = this.mundo;
    c.width = LARGURA * TILE;
    c.height = ALTURA * TILE;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;

    for (let ty = 0; ty < ALTURA; ty++) {
      for (let tx = 0; tx < LARGURA; tx++) desenharTile(ctx, this.tiles[ty][tx], tx * TILE, ty * TILE, tx, ty);
    }
    for (const e of ENFEITES) desenharEnfeite(ctx, e);
    for (const l of LUGARES) desenharPredio(ctx, l, this.opcoes.idioma());
  }
}

// ---------------- funções de desenho ----------------

/** Índice do quadro de caminhada: humanos fazem passo-parado-passo-parado; animais alternam 2 quadros. */
function quadro(andando: boolean, passo: number, total: number): number {
  if (!andando) return 0;
  if (total === 2) return Math.floor(passo * 10) % 2;
  return [1, 0, 2, 0][Math.floor(passo * 9) % 4];
}

function mesmoAlvo(a: Alvo, b: Alvo): boolean {
  if (a === null || b === null) return a === b;
  if (a.tipo === 'lugar' && b.tipo === 'lugar') return a.lugar.id === b.lugar.id;
  if (a.tipo === 'npc' && b.tipo === 'npc') return a.npc.id === b.npc.id;
  return false;
}

function spriteCanvas(def: SpriteDef, espelhar: boolean): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = def.pixels[0].length;
  c.height = def.pixels.length;
  const ctx = c.getContext('2d')!;
  def.pixels.forEach((linha, y) => {
    [...linha].forEach((cor, x) => {
      const hex = def.paleta[cor];
      if (!hex) return;
      ctx.fillStyle = hex;
      ctx.fillRect(espelhar ? c.width - 1 - x : x, y, 1, 1);
    });
  });
  return c;
}

/** Variação determinística por posição, para o chão não ficar repetitivo. */
function ruido(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

function desenharTile(ctx: CanvasRenderingContext2D, t: Tile, px: number, py: number, tx: number, ty: number): void {
  const r = ruido(tx, ty);
  // grama de base em tudo (água e caminho pintam por cima)
  ctx.fillStyle = r > 0.5 ? '#2f5d50' : '#2c5849';
  ctx.fillRect(px, py, TILE, TILE);

  switch (t) {
    case 'g':
      if (r > 0.7) {
        ctx.fillStyle = '#3d7a5f';
        ctx.fillRect(px + Math.floor(r * 10), py + 6, 1, 3);
        ctx.fillRect(px + Math.floor(r * 10) + 2, py + 7, 1, 2);
      }
      break;
    case 'f':
      ctx.fillStyle = '#3d7a5f';
      ctx.fillRect(px + 7, py + 8, 1, 4);
      ctx.fillStyle = r > 0.5 ? '#f2c14e' : '#e5a3c7';
      ctx.fillRect(px + 6, py + 6, 3, 3);
      break;
    case 'c':
      ctx.fillStyle = '#c9b48a';
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = '#b8a37a';
      if (r > 0.4) ctx.fillRect(px + Math.floor(r * 12), py + Math.floor(r * 9) + 2, 2, 2);
      break;
    case 'a':
      ctx.fillStyle = '#2b4f7a';
      ctx.fillRect(px, py, TILE, TILE);
      break;
    case 'p':
      ctx.fillStyle = '#2b4f7a';
      ctx.fillRect(px, py, TILE, TILE);
      ctx.fillStyle = '#8a5a34';
      ctx.fillRect(px, py + 1, TILE, TILE - 2);
      ctx.fillStyle = '#6b4426';
      for (let i = 0; i < TILE; i += 4) ctx.fillRect(px + i, py + 1, 1, TILE - 2);
      break;
    case 't':
      ctx.fillStyle = '#1b3a30';
      ctx.fillRect(px + 2, py + 12, 12, 3);
      ctx.fillStyle = '#5c3b2a';
      ctx.fillRect(px + 7, py + 10, 3, 5);
      ctx.fillStyle = '#1f4438';
      ctx.fillRect(px + 2, py + 1, 12, 10);
      ctx.fillStyle = '#23503f';
      ctx.fillRect(px + 4, py + 2, 6, 4);
      break;
  }
}
