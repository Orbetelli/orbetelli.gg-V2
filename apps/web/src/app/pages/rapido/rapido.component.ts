import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  diario,
  missoes,
  perfil,
  type EntradaDiario,
  type Missao,
  type StatusMissao,
  type Texto,
} from '@orbetelli-gg/data';
import { GameStore } from '../../core/game-store';
import { IdiomaService } from '../../core/idioma.service';

type Filtro = 'todas' | 'principal' | 'secundaria';

const STATUS: Record<StatusMissao, Texto> = {
  concluida: { pt: 'concluída', en: 'done' },
  'no-ar': { pt: 'no ar', en: 'live' },
  andamento: { pt: 'em andamento', en: 'in progress' },
  nova: { pt: 'nova', en: 'new' },
  interna: { pt: 'uso interno', en: 'internal' },
};

const MESES: Record<'pt' | 'en', string[]> = {
  pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** Textos fixos da página nos dois idiomas. */
const UI = {
  jogar: { pt: 'Jogar a versão completa', en: 'Play the full version' },
  curriculo: { pt: 'Baixar currículo', en: 'Download résumé' },
  copiar: { pt: 'Copiar e-mail', en: 'Copy email' },
  copiado: { pt: 'Copiado!', en: 'Copied!' },
  sobre: { pt: 'Sobre', en: 'About' },
  stack: { pt: 'Stack', en: 'Stack' },
  missoes: { pt: 'Projetos', en: 'Projects' },
  diario: { pt: 'Experiência e formação', en: 'Experience & education' },
  todas: { pt: 'Todos', en: 'All' },
  principal: { pt: 'Principais', en: 'Main' },
  secundaria: { pt: 'Outros', en: 'Others' },
  site: { pt: 'Ver site →', en: 'Live site →' },
  codigo: { pt: 'Código →', en: 'Code →' },
  atual: { pt: 'atual', en: 'present' },
  paralelo: { pt: 'em paralelo', en: 'ongoing' },
  andamento: { pt: 'em andamento', en: 'in progress' },
  contato: { pt: 'Bora conversar?', en: "Let's talk?" },
  idiomas: { pt: 'Idiomas', en: 'Languages' },
  certificacoes: { pt: 'Certificações', en: 'Certifications' },
  evolucao: { pt: 'Evolução do portfólio', en: 'Portfolio evolution' },
  voceEsta: { pt: 'você está aqui', en: 'you are here' },
} satisfies Record<string, Texto>;

@Component({
  selector: 'app-rapido',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './rapido.component.html',
  styleUrl: './rapido.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RapidoComponent {
  protected readonly idioma = inject(IdiomaService);
  private readonly store = inject(GameStore);
  protected readonly perfil = perfil;
  protected readonly diario = diario;
  protected readonly ui = UI;

  protected readonly filtro = signal<Filtro>('todas');
  protected readonly copiado = signal(false);

  protected readonly missoesVisiveis = computed(() => {
    const f = this.filtro();
    return f === 'todas' ? missoes : missoes.filter((m) => m.tipo === f);
  });

  protected readonly filtros: Filtro[] = ['todas', 'principal', 'secundaria'];

  /** Atalho para os templates: texto no idioma atual. */
  protected t(texto: Texto): string {
    return this.idioma.t(texto);
  }

  protected status(m: Missao): string {
    return this.t(STATUS[m.status]);
  }

  protected periodo(e: EntradaDiario): string {
    const lang = this.idioma.atual();
    const fmt = (aaaamm: string) => {
      const [ano, mes] = aaaamm.split('-').map(Number);
      return `${MESES[lang][mes - 1]}/${ano}`;
    };
    if (e.situacao) return this.t(e.situacao);
    if (!e.inicio) return this.t(e.tipo === 'estudo' ? UI.andamento : UI.paralelo);
    return `${fmt(e.inicio)} — ${e.fim ? fmt(e.fim) : this.t(UI.atual)}`;
  }

  protected verVersao(id: string): void {
    if (id === 'v1') this.store.evento('link:v1');
  }

  protected async copiarEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(perfil.contatos.email);
      this.copiado.set(true);
      setTimeout(() => this.copiado.set(false), 1800);
    } catch {
      /* sem permissão de clipboard: o e-mail continua visível na tela */
    }
  }
}
