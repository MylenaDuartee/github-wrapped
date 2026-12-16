This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Recurso Next.js implementado

| Recurso | Arquivos |
| --- | --- |
| Sistema de roteamento (Etapa 2) | `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, `app/(site)/[usuario]/`, `app/(site)/[usuario]/[tela]/`, `app/(site)/[usuario]/compartilhar/` e `app/(site)/[usuario]/@modal/` |
| Sistema de layouts (Etapa 3) | `app/layout.tsx`, `app/globals.css` e `app/(site)/[usuario]/[tela]/layout.tsx` |
| Sistema de navegação (Etapa 4) | `components/story-player.tsx`, `components/story-player.module.css` e `app/(site)/[usuario]/[tela]/` |
| Loading e streaming (Etapa 5) | `app/(site)/[usuario]/[tela]/loading.tsx`, `app/(site)/page.tsx` e `components/home-stream-sections.tsx` |
| Tratamento de erros (Etapa 6) | `lib/github-username.ts`, `app/(site)/[usuario]/not-found.tsx` e `app/(site)/[usuario]/[tela]/error.tsx` |
| Server Components (Etapa 7) | `components/wrapped-cover.tsx`, `components/wrapped-story.tsx`, `app/(site)/[usuario]/page.tsx` e `app/(site)/[usuario]/[tela]/page.tsx` |
| Busca de dados e métricas (Etapa 8) | `lib/github.ts`, `lib/metrics.ts`, `lib/wrapped-data.ts`, `lib/supabase.ts`, `components/wrapped-cover.tsx`, `components/wrapped-story.tsx`, `app/(site)/[usuario]/error.tsx` e `next.config.ts` |
| Cache (Etapa 9) | `lib/github.ts`, `lib/supabase.ts`, `lib/cache-tags.ts`, `lib/cache-invalidation.ts` e `app/(site)/ranking/page.tsx` |
| Server Actions (Etapa 10) | `lib/actions.ts`, `lib/supabase.ts`, `lib/cache-invalidation.ts`, `components/wrapped-generation-form.tsx`, `components/reaction-controls.tsx`, `components/home-stream-sections.tsx`, `components/wrapped-cover.tsx` e `components/wrapped-story.tsx` |
| Route Handlers (Etapa 11) | `app/api/wrapped/[usuario]/route.ts`, `app/api/wrapped/[usuario]/view/route.ts` e `lib/supabase.ts` |

## Dados e variáveis de ambiente

Copie `.env.example` para `.env.local` e configure `SUPABASE_URL` e `SUPABASE_SECRET_KEY` para uso exclusivo do servidor. `GITHUB_TOKEN` também é opcional e deve permanecer server-only: crie um Personal Access Token nas configurações de desenvolvedor do GitHub e defina `GITHUB_TOKEN` no `.env.local` local ou nas variáveis de ambiente de servidor da Vercel. Nunca use o prefixo `NEXT_PUBLIC_`, não versione o valor e não o compartilhe no chat. Sem token, a cota primária é de 60 requisições por hora; com autenticação pessoal, normalmente é de 5.000 por hora.

O ano exibido identifica a edição do Wrapped. Seguidores, quantidade de repositórios públicos, estrelas acumuladas, linguagens e repositório em destaque são um retrato do perfil e dos repositórios no momento em que os dados foram consultados (a data fica visível na interface); não representam necessariamente o histórico daquele ano. A atividade é apresentada separadamente e considera apenas eventos públicos recentes.

O GitHub limita solicitações sem autenticação a 60 por hora e solicitações autenticadas por token pessoal a 5.000 por hora. A listagem de repositórios usa paginação de até 100 resultados, e o cálculo preciso de linguagens soma os bytes retornados pelo endpoint de linguagens de cada repositório público não vazio. Repositórios vazios (`size` igual a zero) não geram uma chamada, pois não contêm bytes de código. Como a REST API não oferece uma consulta agregada de bytes para todos os repositórios, o número de chamadas ainda cresce com a quantidade de repositórios não vazios. Uma resposta de rate limit ou outra falha durante a coleta interrompe a geração e não salva métricas parciais. Em uma resposta de limite primário, a interface informa o horário estimado com base em `X-RateLimit-Reset`; para limite secundário, usa `Retry-After` ou orienta aguardar pelo menos um minuto quando esse cabeçalho não existe. A aplicação não repete chamadas automaticamente. Consulte os [limites da REST API](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api) e a [documentação de linguagens por repositório](https://docs.github.com/en/rest/repos/repos#list-languages-for-a-repository).

O endpoint de eventos retorna somente eventos públicos de uma janela recente de até 30 dias e no máximo 300 registros; o ritmo exibido não representa o histórico completo do ano. Veja a [documentação de eventos públicos](https://docs.github.com/en/rest/activity/events#list-public-events-for-a-user).

## Cache e persistência

O cache do Next.js é temporário e serve para evitar repetir consultas externas ou ao ranking durante sua duração. O snapshot público da GitHub API é cacheado por username normalizado por até uma hora; resultados de usuário inexistente duram apenas alguns segundos. O ranking é cacheado separadamente por ano por até cinco minutos. Tags identificam cada perfil e o ranking para permitir invalidação direcionada.

O Supabase continua sendo a persistência durável do Wrapped, identificado por username e ano. A leitura individual desse registro e o `upsert` não usam o cache do Next.js: a página consulta primeiro o Supabase, e somente busca dados no GitHub quando ainda não há registro. Assim, cache do Next.js não substitui nem altera o JSONB persistido. As funções de cache retornam somente projeções públicas; tokens, chaves secretas e respostas brutas não fazem parte dos resultados armazenados nem são enviados ao navegador.

`invalidateWrappedCaches` usa `updateTag` para expirar o snapshot do perfil, as consultas do ranking e as contagens de reações depois de uma gravação. O Next.js permite `updateTag` apenas dentro de Server Actions; as ações desta etapa invocam a função somente após a persistência concluir com sucesso. Até a invalidação, os prazos de `cacheLife` limitam por quanto tempo os dados de ranking ou reação podem permanecer desatualizados.

## Geração e reações

A Home envia username e ano por um formulário com `useActionState`. A Server Action valida ambos e aceita apenas o ano UTC atual, invalida o snapshot GitHub anterior, busca dados atualizados e faz `upsert` no Supabase usando username + ano antes de redirecionar para a capa. O resumo também permite atualizar os dados; a capa oferece o início das stories.

As reações fogo, palmas e uau são validadas no servidor. O cliente envia username, ano e tipo, mas não um ID de banco: o servidor localiza o Wrapped por username + ano, confirma sua existência e deriva o ID usado na inserção. Após salvar, a tag das contagens é invalidada e os números atualizados voltam na resposta da ação. `useActionState` apresenta estados pendentes e mensagens seguras; os botões ficam desabilitados durante o envio. Como o schema não identifica visitantes, uma pessoa pode reagir novamente em outro envio; a interface impede apenas envios simultâneos pelo mesmo formulário.

## API de Wrappeds

`GET /api/wrapped/{usuario}` valida o username e retorna em JSON somente o Wrapped já salvo para o ano UTC atual. Se o registro não existir, responde `404`; esta rota não busca dados no GitHub nem cria registros. As respostas usam `Cache-Control: no-store` e não incluem ID interno, contador de views ou credenciais.

`POST /api/wrapped/{usuario}/view` não recebe ID nem corpo com dados do Wrapped. O servidor valida o username, resolve o registro pelo username normalizado e ano UTC atual e chama a função SQL `increment_views` com o ID encontrado internamente. Sucesso retorna `{"success":true}`; username inválido, Wrapped ausente e falha de banco retornam `400`, `404` e `500`, respectivamente. Cada chamada válida conta como uma visualização; não há deduplicação de visitantes. Após incrementar, os caches do ranking são expirados para que a próxima leitura use a contagem atualizada.

## Integração ponta a ponta

A Home apresenta os cinco Wrappeds mais vistos. A rota `/ranking` mantém listas independentes dos mais visualizados e dos mais reagidos; o total de reações é a soma dos envios de fogo, palmas e uau, e não representa usuários únicos porque o schema não identifica visitantes. A consulta do ranking de reações pagina os Wrappeds em blocos de até 1.000 linhas e lê reações em lotes de até 50 IDs, com páginas de até 1.000 linhas. O cálculo é exato e percorre todos os registros do ano, portanto o custo de leitura cresce com o volume de Wrappeds e reações; a consulta fica em cache por ano por até cinco minutos. Se o volume aumentar, uma agregação no banco (por exemplo, uma função SQL) evitará transferir todas as reações para o servidor Next.js. Uma nova reação invalida tanto as contagens do Wrapped quanto a lista dos mais reagidos.

Ao abrir uma capa ou uma story após a leitura do Wrapped salvo, o cliente chama `POST /api/wrapped/{usuario}/view`. `sessionStorage` evita repetir a chamada para o mesmo username e edição durante a navegação entre capa e stories na mesma aba. Isso não identifica pessoas nem impede chamadas diretas repetidas à API, que continuam incrementando o contador. A invalidação do cache dos mais vistos acontece no Route Handler depois de uma gravação bem-sucedida.

Na conferência da Etapa 12, lint, build e `git diff --check` passaram. GET e POST com username inválido responderam `400`. O GET somente de leitura para um username válido aleatório terminou em `500` porque a consulta ao Supabase não foi concluída neste ambiente; por isso, a resposta `404` de registro ausente não foi comprovada por HTTP. Nenhuma geração, atualização, reação ou visualização real foi gravada durante essa conferência. O valor configurado de `SUPABASE_SECRET_KEY` não apareceu nos arquivos de cliente compilados. Fluxos de sucesso no GitHub/Supabase, navegação interativa em navegador e atualização real dos rankings ainda precisam de uma verificação com conectividade ao banco; geração, atualização, reações e POST de visualização também precisam de autorização antes de alterar dados reais.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
