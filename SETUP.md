# A Jornada do Dev — orbetelli.gg (v2) · setup das etapas 1 e 2

Portfólio do Ricardo em formato de JRPG. Monorepo Nx com:

- `apps/web` → Angular (o jogo e o Modo rápido)
- `apps/api` → NestJS (NPC com IA — entra na etapa 7)
- `libs/data` → todo o conteúdo em JSON (fonte única para o front e a API)

---

## 1. Criar o workspace

```bash
npx create-nx-workspace@latest orbetelli-gg \
  --preset=angular-monorepo \
  --appName=web \
  --style=scss \
  --bundler=esbuild \
  --ssr=false \
  --e2eTestRunner=none \
  --nxCloud=skip

cd orbetelli-gg
```

> O prerender (SSR estático) entra na etapa 3, junto com as rotas do jogo.

## 2. Criar a lib de dados

```bash
npx nx g @nx/js:library data --directory=libs/data --bundler=none --unitTestRunner=none
```

Confira em `tsconfig.base.json` o caminho que o Nx criou em `paths`.
O código usa `@orbetelli-gg/data` — se o Nx gerou outro nome, ajuste os imports
(ou renomeie o alias para `@orbetelli-gg/data`).

Ainda no `tsconfig.base.json`, dentro de `compilerOptions`, adicione:

```json
"resolveJsonModule": true,
"esModuleInterop": true
```

## 3. Copiar os arquivos

Apague o conteúdo gerado em `libs/data/src/` e copie por cima, mantendo as pastas:

```
libs/data/src/index.ts
libs/data/src/lib/types.ts
libs/data/src/lib/perfil.json
libs/data/src/lib/missoes.json
libs/data/src/lib/diario.json
libs/data/src/lib/conquistas.json
libs/data/src/lib/dialogos.json

apps/web/src/styles.scss
apps/web/src/app/app.routes.ts
apps/web/src/app/core/idioma.service.ts
apps/web/src/app/pages/rapido/rapido.component.ts
apps/web/src/app/pages/rapido/rapido.component.html
apps/web/src/app/pages/rapido/rapido.component.scss

vercel.json   (na raiz)
```

## 4. Ajustes no app gerado

**Componente raiz** (`apps/web/src/app/app.html` ou o `template` de `app.ts`, conforme a versão):
troque tudo por

```html
<router-outlet />
```

e apague o `nx-welcome` (componente e import).

**Fontes** — em `apps/web/src/index.html`, dentro do `<head>`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Sora:wght@600;700&family=Press+Start+2P&family=Pixelify+Sans:wght@400;600&display=swap" rel="stylesheet" />
<meta name="theme-color" content="#0e0f1a" />
<meta name="description" content="Ricardo Orbetelli — Full Stack Developer (Angular, NestJS, TypeScript). São Bernardo do Campo, SP." />
```

**Currículos** — coloque os PDFs em `apps/web/public/cv/` com estes nomes
(ou troque os caminhos em `perfil.json`):

```
ricardo-orbetelli-curriculo-pt.pdf
ricardo-orbetelli-resume-en.pdf
```

## 5. Rodar

```bash
npx nx serve web
```

Abra `http://localhost:4200/rapido`.

## 6. Deploy na Vercel

1. Suba o repositório no GitHub (`Orbetelli/orbetelli-gg`).
2. Na Vercel: **New Project** → importe o repo.
3. Build command: `npx nx build web`
4. Output directory: `dist/apps/web/browser`
5. O `vercel.json` já faz as rotas do Angular funcionarem ao recarregar a página.

### Domínio: orbetelli.gg (v2) ao lado do orbetelli.dev (v1)

- **Não mexa no projeto antigo da Vercel**: o `orbetelli.dev` continua apontando pra v1.
- No projeto novo: **Settings → Domains → Add** `orbetelli.gg` (e `www.orbetelli.gg`, redirecionando).
- No registrador do `.gg`, crie os registros DNS que a Vercel mostrar (A `76.76.21.21` para a raiz e CNAME `cname.vercel-dns.com` para o `www`, confira na tela).
- As versões aparecem no fim do Modo rápido (`versoes` em `perfil.json`), e visitar a v1 destrava a conquista **Viajante do tempo**.

---

## Onde mexer no conteúdo

| Quero mudar…                 | Arquivo                            |
|------------------------------|------------------------------------|
| Resumo, contatos, stack      | `libs/data/src/lib/perfil.json`    |
| Projetos (missões)           | `libs/data/src/lib/missoes.json`   |
| Experiência e formação       | `libs/data/src/lib/diario.json`    |
| Conquistas do visitante      | `libs/data/src/lib/conquistas.json`|
| Falas dos NPCs               | `libs/data/src/lib/dialogos.json`  |

Todo texto tem `pt` e `en`. Status de missão: `concluida`, `no-ar`, `andamento`, `nova`, `interna`.

## Próximas etapas

3. Tela de título e menus (Status, Missões, Diário, Salvar) + prerender
4. Mapa no canvas (`libs/game-engine`) com sprites PNG em `apps/web/public/sprites/`
5. Mundo vivo: horário, épocas e clima
6. Visitante: nome, conquistas e Salvar jogo
7. NPC com IA (`apps/api`, NestJS + Groq)
8. Batalhas, sons e acabamento