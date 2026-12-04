import { diario, missoes, perfil, type Idioma } from '@orbetelli-gg/data';

/**
 * Respostas do Guia sem IA: usadas quando a API está dormindo, fora do ar
 * ou no limite de mensagens. Procura palavras-chave e responde com os JSONs.
 */
export function respostaPronta(pergunta: string, idioma: Idioma): string {
  const p = pergunta
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
  const pt = idioma === 'pt';
  const tem = (...palavras: string[]) => palavras.some((w) => p.includes(w));

  // Pergunta sobre uma tecnologia específica?
  const itens = perfil.stack.flatMap((g) => g.itens);
  const palavra = (i: string) => i.toLowerCase().split(/[ /(]/)[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tecnologia = itens.find((i) => new RegExp(`(^|[^a-z])${palavra(i)}([^a-z]|$)`).test(p));
  if (tecnologia) {
    const projetos = missoes.filter((m) => m.tags.some((t) => t.toLowerCase().includes(tecnologia.toLowerCase().split(' ')[0])));
    const lista = projetos.slice(0, 3).map((m) => m.nome).join(', ');
    return pt
      ? `Sim! ${tecnologia} está no equipamento do Ricardo${lista ? `, usado em missões como ${lista}` : ''}. A Biblioteca tem a lista completa.`
      : `Yes! ${tecnologia} is part of Ricardo's equipment${lista ? `, used in quests like ${lista}` : ''}. The Library has the full list.`;
  }

  if (tem('projeto', 'missao', 'project', 'quest', 'portfolio', 'fez', 'built')) {
    const principais = missoes.filter((m) => m.tipo === 'principal').map((m) => m.nome).join(', ');
    return pt
      ? `As missões principais do Ricardo são ${principais}. Passe na Forja para ver cada uma em detalhe!`
      : `Ricardo's main quests are ${principais}. Stop by the Forge to see each one in detail!`;
  }

  if (tem('trabalh', 'empresa', 'experien', 'emprego', 'work', 'job', 'company', 'cargo')) {
    const atual = diario.find((e) => e.tipo === 'trabalho' && !e.fim);
    return pt
      ? `Hoje ele é ${atual?.cargo.pt ?? 'dev'} na ${atual?.organizacaoCurta ?? '—'}, e antes cuidou de suporte e implantação na Mobilemed. A Vila da Saúde guarda o diário completo.`
      : `He's currently ${atual?.cargo.en ?? 'a dev'} at ${atual?.organizacaoCurta ?? '—'}, and before that handled support and implementation at Mobilemed. The Health Village holds the full journal.`;
  }

  if (tem('estud', 'faculdade', 'curso', 'formacao', 'study', 'college', 'degree')) {
    const estudo = diario.find((e) => e.tipo === 'estudo');
    return pt
      ? `Ele cursa ${estudo?.cargo.pt ?? 'ADS'} na ${estudo?.organizacao ?? 'faculdade'}.`
      : `He studies ${estudo?.cargo.en ?? 'Systems Analysis'} at ${estudo?.organizacao ?? 'college'}.`;
  }

  if (tem('vaga', 'contrat', 'dispon', 'contato', 'email', 'falar', 'hire', 'available', 'contact', 'remoto', 'remote')) {
    return pt
      ? `${perfil.disponibilidade.pt}. Para falar com ele, vá até a Taverna e salve o jogo, ou escreva para ${perfil.contatos.email}.`
      : `${perfil.disponibilidade.en}. To reach him, head to the Tavern and save the game, or email ${perfil.contatos.email}.`;
  }

  if (tem('quem', 'who', 'sobre', 'about', 'ricardo')) {
    return pt
      ? `${perfil.nome} é ${perfil.titulo.pt} em ${perfil.local}, com Angular e NestJS no dia a dia e raízes em sistemas de saúde. A Casa tem o status completo.`
      : `${perfil.nome} is a ${perfil.titulo.en} from ${perfil.local}, working with Angular and NestJS daily, with roots in healthcare systems. Home has his full status.`;
  }

  return pt
    ? 'Hmm, essa eu não sei responder agora… Tente perguntar sobre projetos, experiência, stack ou como falar com ele!'
    : "Hmm, I can't answer that one right now… Try asking about projects, experience, stack or how to reach him!";
}
