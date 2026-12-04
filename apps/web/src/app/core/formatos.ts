import type { EntradaDiario, Idioma, StatusMissao, Texto } from '@orbetelli-gg/data';

export const STATUS_MISSAO: Record<StatusMissao, Texto> = {
  concluida: { pt: 'Concluída', en: 'Done' },
  'no-ar': { pt: 'No ar', en: 'Live' },
  andamento: { pt: 'Em andamento', en: 'In progress' },
  nova: { pt: 'Nova', en: 'New' },
  interna: { pt: 'Uso interno', en: 'Internal' },
};

const MESES: Record<Idioma, string[]> = {
  pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** "out/2023 — ago/2026", "nov/2026 — atual", "em paralelo"… */
export function periodo(e: EntradaDiario, idioma: Idioma): string {
  const fmt = (aaaamm: string) => {
    const [ano, mes] = aaaamm.split('-').map(Number);
    return `${MESES[idioma][mes - 1]}/${ano}`;
  };
  if (e.situacao) return e.situacao[idioma];
  if (!e.inicio) {
    if (e.tipo === 'estudo') return idioma === 'pt' ? 'em andamento' : 'in progress';
    return idioma === 'pt' ? 'em paralelo' : 'ongoing';
  }
  const fim = e.fim ? fmt(e.fim) : idioma === 'pt' ? 'atual' : 'present';
  return `${fmt(e.inicio)} — ${fim}`;
}
