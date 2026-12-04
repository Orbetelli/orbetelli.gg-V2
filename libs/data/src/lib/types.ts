/** Texto nos dois idiomas do site. */
export interface Texto {
  pt: string;
  en: string;
}

export type Idioma = keyof Texto;

export type StatusMissao = 'concluida' | 'no-ar' | 'andamento' | 'nova' | 'interna';

export interface Perfil {
  nome: string;
  nomeCompleto: string;
  titulo: Texto;
  classe: Texto;
  local: string;
  disponibilidade: Texto;
  resumo: Texto[];
  contatos: {
    email: string;
    github: string;
    linkedin: string;
  };
  /** Arquivos em apps/web/public/cv/ */
  curriculo: Texto;
  stack: GrupoStack[];
  idiomas: Texto[];
  certificacoes: string[];
  /** Outros conhecimentos (só o Guia usa, para responder perguntas). */
  extras: string[];
  /** Versões do portfólio, da mais antiga para a atual */
  versoes: Versao[];
}

export interface Versao {
  id: string;
  nome: string;
  url: string;
  descricao: Texto;
}

export interface GrupoStack {
  grupo: Texto;
  itens: string[];
}

export interface Objetivo {
  texto: Texto;
  feito: boolean;
}

export interface Missao {
  id: string;
  nome: string;
  tipo: 'principal' | 'secundaria';
  status: StatusMissao;
  resumo: Texto;
  objetivos: Objetivo[];
  recompensa: Texto;
  tags: string[];
  links: {
    site: string | null;
    codigo: string | null;
  };
}

export interface EntradaDiario {
  id: string;
  tipo: 'trabalho' | 'projeto' | 'estudo';
  cargo: Texto;
  organizacao: string;
  /** Versão curta, para espaços apertados (ex.: a ficha do menu) */
  organizacaoCurta: string;
  /** 'AAAA-MM' */
  inicio: string | null;
  /** 'AAAA-MM' ou null quando é atual */
  fim: string | null;
  /** Rótulo no lugar das datas (ex.: "cursando", "concluído"). */
  situacao?: Texto;
  local: Texto;
  descricao: Texto;
  tags: string[];
}

export interface Conquista {
  id: string;
  nome: Texto;
  descricao: Texto;
  raridade: 'comum' | 'rara' | 'epica' | 'lendaria';
  /** Evento do jogo que destrava a conquista */
  gatilho: string;
  /** Secreta: aparece como ??? e não conta para a "Jornada completa" */
  secreta?: boolean;
}

export interface Dialogo {
  id: string;
  npc: string;
  /** {visitante} é trocado pelo nome que o visitante digitou */
  falas: Texto[];
}
