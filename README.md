# GitHub Wrapped

GitHub Wrapped é uma aplicação acadêmica que transforma dados públicos de um perfil do GitHub em uma retrospectiva visual navegável. A pessoa informa um username, gera ou atualiza o Wrapped e pode percorrer cinco stories, reagir, compartilhar um link público e consultar rankings. Para voltar à Home, há “Voltar para o início” no ranking e “Nova pesquisa” na capa e no resumo final; os três links apontam para `/`.

O ano identifica a edição consultada. Parte das métricas é um retrato atual do perfil e dos repositórios; a aplicação distingue esses dados da atividade pública recente e não os apresenta como histórico anual quando a API não fornece esse histórico.

## Tecnologias

- Next.js 16 com App Router e Cache Components.
- TypeScript e React.
- GitHub REST API para dados públicos de perfis, repositórios, linguagens e eventos.
- Supabase/PostgreSQL para persistência dos Wrappeds, reações e visualizações.
- Vercel como plataforma prevista para publicação.

## Pré-requisitos

- Node.js e npm compatíveis com o projeto.
- Um projeto Supabase acessível.
- Um token pessoal do GitHub é opcional no desenvolvimento, mas recomendado para aumentar a cota da API.

## Instalação

Na raiz do repositório, instale as dependências usando o lockfile:

```bash
npm ci
```

## Configuração do Supabase

1. Crie um projeto Supabase.
2. Abra o SQL Editor do projeto e execute o conteúdo de [`supabase/schema.sql`](supabase/schema.sql). O script cria as tabelas `wrapped` e `reactions`, configura as políticas de leitura pública e cria a função `increment_views`.
3. Copie o arquivo de exemplo para o arquivo local de ambiente. No PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

   Em shells Unix, use `cp .env.example .env.local`.
4. Preencha `.env.local` somente na sua máquina:

| Variável | Finalidade | Obrigatória |
| --- | --- | --- |
| `SUPABASE_URL` | URL base do projeto Supabase, sem caminhos adicionais. | Sim |
| `SUPABASE_SECRET_KEY` | Chave secreta usada pelo cliente Supabase exclusivamente no servidor Next.js. | Sim |
| `GITHUB_TOKEN` | Token pessoal opcional para autenticar as consultas à GitHub REST API e elevar a cota. | Não |

Não inclua valores reais de credenciais neste README, em issues ou no controle de versão. O token GitHub não deve ter prefixo `NEXT_PUBLIC_`. Para publicação na Vercel, configure as mesmas variáveis no ambiente **Server/Environment Variables** do projeto, sem as expor ao cliente.

## Execução local

Com `.env.local` configurado, inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Para verificar o código antes de publicar:

```bash
npm run lint
npm run build
```

## Recursos obrigatórios do Next.js

| Recurso | Implementação no projeto |
| --- | --- |
| 1. Sistema de roteamento | Home em [`app/(site)/page.tsx`](app/(site)/page.tsx), ranking em [`app/(site)/ranking/page.tsx`](app/(site)/ranking/page.tsx), capa em [`app/(site)/[usuario]/page.tsx`](app/(site)/[usuario]/page.tsx), stories em [`app/(site)/[usuario]/[tela]/page.tsx`](app/(site)/[usuario]/[tela]/page.tsx), compartilhamento direto em [`app/(site)/[usuario]/compartilhar/page.tsx`](app/(site)/[usuario]/compartilhar/page.tsx), slot [`@modal/default.tsx`](app/(site)/[usuario]/@modal/default.tsx), Intercepting Route [`@modal/(.)compartilhar/page.tsx`](app/(site)/[usuario]/@modal/(.)compartilhar/page.tsx) e layout que renderiza o slot em [`app/(site)/[usuario]/layout.tsx`](app/(site)/[usuario]/layout.tsx). |
| 2. Sistema de layouts | [`app/layout.tsx`](app/layout.tsx) configura documento, metadados e fontes; [`app/globals.css`](app/globals.css) aplica os estilos globais; [`app/(site)/[usuario]/[tela]/layout.tsx`](app/(site)/[usuario]/[tela]/layout.tsx) mantém o shell do player entre stories. |
| 3. Sistema de navegação | [`components/story-player.tsx`](components/story-player.tsx) e [`components/story-player.module.css`](components/story-player.module.css) implementam links, avanço automático, teclado e barra de progresso; as páginas de stories fornecem os parâmetros de cada tela. |
| 4. Loading e streaming | [`app/(site)/[usuario]/[tela]/loading.tsx`](app/(site)/[usuario]/[tela]/loading.tsx) e [`components/url-route-fallbacks.tsx`](components/url-route-fallbacks.tsx) fornecem estados de carregamento; [`app/(site)/page.tsx`](app/(site)/page.tsx), [`components/home-stream-sections.tsx`](components/home-stream-sections.tsx) e [`app/(site)/ranking/page.tsx`](app/(site)/ranking/page.tsx) usam limites Suspense para transmitir partes da interface. |
| 5. Tratamento de erros | [`app/(site)/error.tsx`](app/(site)/error.tsx), [`app/(site)/[usuario]/error.tsx`](app/(site)/[usuario]/error.tsx) e [`app/(site)/[usuario]/[tela]/error.tsx`](app/(site)/[usuario]/[tela]/error.tsx) apresentam recuperação de falhas; [`app/(site)/[usuario]/not-found.tsx`](app/(site)/[usuario]/not-found.tsx) e [`lib/github-username.ts`](lib/github-username.ts) cuidam de usernames inválidos ou inexistentes. |
| 6. Server Components | Páginas e componentes de conteúdo são Server Components por padrão, incluindo [`components/wrapped-cover.tsx`](components/wrapped-cover.tsx), [`components/wrapped-story.tsx`](components/wrapped-story.tsx) e as páginas de usuário. Componentes clientes ficam nas partes interativas, como player, formulários e reações. |
| 7. Busca de dados | [`lib/github.ts`](lib/github.ts), [`lib/metrics.ts`](lib/metrics.ts), [`lib/wrapped-data.ts`](lib/wrapped-data.ts) e [`lib/supabase.ts`](lib/supabase.ts) consultam as APIs no servidor, calculam métricas e leem ou persistem o JSONB. |
| 8. Sistema de cache | [`lib/github.ts`](lib/github.ts) e [`lib/supabase.ts`](lib/supabase.ts) usam cache para os dados apropriados; [`lib/cache-tags.ts`](lib/cache-tags.ts) define tags e [`lib/cache-invalidation.ts`](lib/cache-invalidation.ts) centraliza a invalidação. O ranking é exibido em [`app/(site)/ranking/page.tsx`](app/(site)/ranking/page.tsx). |
| 9. Server Actions | [`lib/actions.ts`](lib/actions.ts) implementa geração/atualização e reações; [`components/wrapped-generation-form.tsx`](components/wrapped-generation-form.tsx) e [`components/reaction-controls.tsx`](components/reaction-controls.tsx) conectam formulários com `useActionState`. A invalidação fica em [`lib/cache-invalidation.ts`](lib/cache-invalidation.ts). |
| 10. API Routes (Route Handlers) | [`app/api/wrapped/[usuario]/route.ts`](app/api/wrapped/[usuario]/route.ts) implementa `GET /api/wrapped/{usuario}` e [`app/api/wrapped/[usuario]/view/route.ts`](app/api/wrapped/[usuario]/view/route.ts) implementa `POST /api/wrapped/{usuario}/view`. |

## GitHub API: limites e interpretação dos dados

Sem autenticação, a cota primária da REST API é de 60 requisições por hora; com autenticação pessoal, normalmente é de 5.000 por hora. A listagem de repositórios usa páginas de até 100 resultados. Para calcular linguagens com precisão, o projeto consulta o endpoint de linguagens para cada repositório público não vazio. Como não há uma consulta agregada desses dados, o número de chamadas cresce conforme a quantidade de repositórios. Repositórios vazios (`size` igual a zero) não geram uma consulta. Se a coleta falha ou atinge um rate limit, a geração informa a limitação e não salva métricas parciais. Não há repetição automática de chamadas: para limite primário, a interface informa o horário aproximado com base em `X-RateLimit-Reset`; para limite secundário, respeita `Retry-After` ou recomenda aguardar pelo menos um minuto quando o cabeçalho não está disponível.

Seguidores, repositórios públicos, estrelas acumuladas, linguagens e repositório em destaque refletem o estado consultado do perfil e dos repositórios, com a data da captura. Eles não são necessariamente um histórico do ano indicado na edição. A atividade é apresentada separadamente: o endpoint de eventos públicos cobre uma janela recente de até 30 dias e retorna no máximo 300 eventos, portanto não representa o histórico anual completo. Dados que a API não fornece não são inventados.

Consulte a documentação oficial dos [limites da REST API](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api), [linguagens por repositório](https://docs.github.com/en/rest/repos/repos#list-languages-for-a-repository) e [eventos públicos](https://docs.github.com/en/rest/activity/events#list-public-events-for-a-user).

## Cache, persistência e segurança

O cache do Next.js é temporário: reduz consultas repetidas e permite invalidar resultados por tags. O snapshot público da GitHub API é cacheado por username normalizado por até uma hora, resultados de usuário inexistente duram poucos segundos e o ranking é cacheado separadamente por ano por até cinco minutos. `cacheLife` define a duração e `cacheTag`/`updateTag` identificam os dados para invalidação.

O Supabase é a persistência durável do Wrapped, identificado por username e ano. A leitura individual e o `upsert` do registro não usam o cache do Next.js: a aplicação consulta primeiro o Supabase e só busca dados do GitHub quando ainda não existe registro. Os resultados cacheados são projeções públicas; tokens, chaves secretas e respostas brutas não fazem parte deles nem são enviados ao navegador.

As três variáveis de ambiente são exclusivas do servidor. Mantenha `.env.local` fora do Git; o [`.gitignore`](.gitignore) ignora arquivos `.env*` locais e libera apenas `.env.example`, que não deve conter credenciais reais. Não coloque segredos em variáveis `NEXT_PUBLIC_*`, no código-fonte, em capturas de tela ou no vídeo. Se um segredo for exposto, revogue-o no provedor e gere outro.

## Supabase e rankings

O ranking apresenta listas independentes de Wrappeds mais visualizados e mais reagidos. A quantidade de reações soma envios de fogo, palmas e uau; não representa pessoas únicas, pois o schema não identifica visitantes. A consulta do ranking de reações pagina Wrappeds em blocos de até 1.000 linhas e busca reações em lotes de até 50 IDs, com páginas de até 1.000 linhas. O cálculo percorre os registros do ano, então o custo cresce com o volume. Uma agregação no banco, por exemplo uma função SQL, pode reduzir a transferência de dados se o volume aumentar.

O cliente evita repetir a visualização do mesmo Wrapped durante a navegação entre capa e stories na mesma aba usando `sessionStorage`. Isso não identifica visitantes nem impede chamadas diretas repetidas à API; cada chamada válida do endpoint incrementa o contador.

## Links de entrega

- Repositório: **[PREENCHER: URL pública do repositório GitHub]**
- Aplicação publicada: **[PREENCHER: URL pública da aplicação na Vercel]**
- Vídeo de apresentação: **[PREENCHER: URL do vídeo público ou não listado no YouTube]**

Não publique URLs fictícias: substitua cada placeholder apenas quando o respectivo entregável estiver disponível.

## Estado das verificações ponta a ponta

Na conferência manual da Etapa 12, foram testados no navegador a geração do Wrapped com um perfil real; a exibição das cinco stories e a navegação entre elas; as reações de fogo e palmas, com atualização dos contadores; a atualização dos dados do GitHub; os rankings de visualizações e reações; a navegação do ranking para a capa; o compartilhamento por modal e o acesso direto à página; a cópia do link público e o fechamento do modal. Também foi corrigido e verificado o aviso `URL data outside of Suspense`, movendo a leitura de `params` para limites Suspense apropriados sem remover os Server Components ou o player persistente.

A melhoria de navegação com os links de retorno à Home no ranking, na capa e no resumo final foi implementada no commit `da8a76f` e enviada para `main`. O teste desses três links na aplicação publicada ainda não foi confirmado.

As verificações automatizadas disponíveis são lint e build; o `package.json` não define um script de testes automatizados. Não foram simuladas falhas de rede ou de serviço durante esses testes manuais. As respostas HTTP `400` para usernames inválidos foram verificadas; o comportamento de `404` para Wrapped inexistente e `500` em falha real do Supabase não foi confirmado por teste manual ponta a ponta nessa conferência. A inspeção dos arquivos compilados em `.next/static` não encontrou o valor configurado de `SUPABASE_SECRET_KEY`.
