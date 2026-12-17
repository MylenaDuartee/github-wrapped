# GitHub Wrapped — Plano de implementação

## Objetivo

Desenvolver, uma etapa por vez, uma aplicação acadêmica com Next.js 16, TypeScript, GitHub API e Supabase. Cada Wrapped será calculado na geração, persistido no banco e disponibilizado em uma URL pública para visualização e compartilhamento.

O desenvolvimento seguirá o `AGENTS.md`: antes de implementar cada recurso, consultar a documentação correspondente à versão do Next.js instalada. Ao final de cada etapa, explicar a implementação, executar as verificações planejadas, registrar neste arquivo — com minhas próprias palavras — o que aprendi sobre o recurso e criar um commit. A etapa seguinte só começa após revisar e compreender a etapa concluída.

## Etapas

### Etapa 0 — Registrar o plano aprovado

**Finalidade:** estabelecer o roteiro de trabalho antes da implementação.

**Arquivos:** criar este `PLANO.md` com as etapas aprovadas e a lista de requisitos.

**Verificação e commit:** revisar se os 10 recursos, as funcionalidades e os entregáveis estão contemplados; registrar no plano o que aprendi sobre o processo de planejamento; criar um commit com o plano.

**Aprendizado:** registrar, com minhas próprias palavras, o que aprendi sobre planejamento do projeto.

### Etapa 1 — Preparar GitHub API, Supabase e ambiente

**Finalidade:** preparar os serviços e o acesso seguro a dados antes de construir as telas.

**Arquivos:** criar `lib/supabase.ts`, `supabase/schema.sql` e `.env.example`; ajustar `.gitignore`; configurar `.env.local` apenas no ambiente local. No Supabase, criar `wrapped` e `reactions`, políticas de leitura pública e função de incremento de visualizações. Preparar o repositório GitHub e o projeto Vercel.

**Verificação e commit:** conferir esquema, variáveis e acesso do servidor ao banco; confirmar que segredos não entram no Git; registrar o aprendizado sobre configuração e segurança no `PLANO.md`; criar um commit.

**Aprendizado:** Aprendi que as credenciais sem o prefixo `NEXT_PUBLIC_` ficam disponíveis no servidor, e que `.env.local` precisa permanecer fora do Git. O cliente Supabase usa a URL base do projeto e a chave secreta apenas no servidor.

**Verificações realizadas:** `npm run lint` e `npm run build` concluídos com sucesso; `git diff --check` sem problemas; `.env.local` confirmado como ignorado pelo Git; consulta somente de leitura à tabela `wrapped` confirmou que o Next.js carregou as variáveis e conectou ao Supabase sem exibir credenciais ou dados.

### Etapa 2 — Recurso 1: Sistema de roteamento

**Finalidade:** criar as rotas principais e a base de navegação do produto.

**Arquivos:** mover a Home para `app/(site)/page.tsx`; criar `app/(site)/ranking/page.tsx`, `app/(site)/[username]/page.tsx`, `app/(site)/[username]/[story]/page.tsx` e a página completa `app/(site)/[username]/compartilhar/page.tsx`. Criar o slot paralelo `app/(site)/[username]/@modal/default.tsx` e a Intercepting Route `app/(site)/[username]/@modal/(.)compartilhar/page.tsx`. O layout de usuário `app/(site)/[username]/layout.tsx` receberá e renderizará o slot `modal`.

**Verificação e commit:** conferir rotas estáticas e dinâmicas, route group, página completa de compartilhamento e presença da Intercepting Route no manifesto do Next.js; registrar o aprendizado sobre roteamento no `PLANO.md`; atualizar no README a referência ao recurso; criar um commit. A abertura do modal por navegação cliente será verificada na etapa de navegação, quando `Link` for implementado.

**Aprendizado:** Aprendi que o Route Group `(site)` organiza páginas sem alterar seus endereços, enquanto segmentos entre colchetes recebem valores da URL. O slot `@modal` também não vira segmento: o layout do usuário precisa renderizar a propriedade `modal`, e `(.)compartilhar` intercepta a rota irmã para permitir a apresentação como modal durante navegação cliente.

**Verificações realizadas:** `npm run lint`, `npm run build` e `git diff --check` concluídos com sucesso. As rotas `/`, `/ranking`, `/octocat`, `/octocat/linguagens` e `/octocat/compartilhar` responderam HTTP 200 no servidor local. O manifesto do Next.js lista a rota interceptada. A rota direta de compartilhamento mostrou sua página completa; a abertura em modal depende da navegação cliente da etapa 4.

### Etapa 3 — Recurso 2: Sistema de layouts

**Finalidade:** preparar metadados, fonte global e uma área persistente para o player.

**Arquivos:** atualizar `app/layout.tsx`; preservar `app/(site)/[usuario]/layout.tsx`, que recebe o slot `@modal`; criar `app/(site)/[usuario]/[tela]/layout.tsx` para o shell persistente do player e a barra visual de progresso.

**Verificação e commit:** conferir metadados, `next/font` e o shell comum nas rotas de story; registrar o aprendizado sobre layouts no `PLANO.md`; documentar o recurso no README; criar um commit. A persistência entre navegações será conferida quando o recurso de navegação for implementado, sem adicionar controles nesta etapa.

**Aprendizado:** Aprendi que o layout raiz define o documento, idioma, metadados e fontes para todas as rotas. O layout em `[tela]` fica acima das páginas de stories irmãs, então o shell e a barra visual pertencem a esse segmento compartilhado.

**Verificações realizadas:** `npm run lint`, `npm run build` e `git diff --check` concluídos com sucesso. A Home respondeu HTTP 200 com título e idioma configurados; `/octocat/numeros` e `/octocat/linguagens` responderam HTTP 200 e renderizaram o shell de stories. A navegação entre telas e a persistência visual em transição cliente ficam para a etapa de navegação.

### Etapa 4 — Recurso 3: Sistema de navegação

**Finalidade:** implementar a experiência de stories, com avanço automático, clique e teclado.

**Arquivos:** criar `components/story-player.tsx` e `components/story-player.module.css` para o shell persistente, barra de progresso e controles; atualizar `app/(site)/[usuario]/[tela]/layout.tsx` para integrar o player existente e `app/(site)/[usuario]/[tela]/page.tsx` para fornecer os parâmetros da story aos controles.

**Verificação e commit:** percorrer stories com `Link`, confirmar avanço automático via `useRouter` e testar navegação por clique e setas; registrar o aprendizado sobre navegação no `PLANO.md`; documentar o recurso no README; criar um commit.

**Aprendizado:** Aprendi que `Link` trata a navegação iniciada por clique, enquanto `useRouter` permite navegar por eventos do teclado e por um temporizador. O layout compartilhado mantém o player durante a troca de stories; a página Server Component fornece os parâmetros atuais ao componente interativo, que atualiza a barra de progresso.

**Verificações realizadas:** `npm run lint`, `npm run build` e `git diff --check` concluídos com sucesso. As rotas de story foram verificadas localmente com seus destinos anterior/próximo, e o shell do player mantém a barra de progresso. A compilação validou o avanço automático e os atalhos de teclado; o temporizador e os eventos de teclado não foram exercitados em navegador automatizado.

### Etapa 5 — Recurso 4: Loading e streaming

**Finalidade:** mostrar carregamento nas stories e permitir que partes da Home e do ranking apareçam de forma independente.

**Arquivos:** criar `app/(site)/[usuario]/[tela]/loading.tsx`; atualizar `app/(site)/page.tsx` com dois limites `<Suspense>` independentes para a apresentação e a seção de Wrappeds populares; criar `components/home-stream-sections.tsx` com os componentes servidor e fallbacks de carregamento da Home.

**Verificação e commit:** observar estados de loading e streaming com respostas lentas; registrar o aprendizado sobre loading e streaming no `PLANO.md`; documentar o recurso no README; criar um commit.

**Aprendizado:** Aprendi que `loading.tsx` fornece o fallback da rota enquanto o conteúdo da página está pendente, sem bloquear o layout compartilhado. Na Home, cada limite `<Suspense>` pode liberar sua seção independentemente; `connection()` marca o conteúdo assíncrono para renderização no momento da requisição, sem depender de GitHub API ou banco de dados.

**Verificações realizadas:** `npm run lint`, `npm run build` e `git diff --check` concluídos com sucesso. O manifesto de segmentos gerado inclui o fallback de `loading.tsx`; o build identifica a Home como parcialmente prerenderizada com conteúdo dinâmico transmitido. Em servidor local de produção, a resposta da Home incluiu os dois fallbacks e as duas seções concluídas. `/`, `/ranking`, stories e compartilhamento responderam HTTP 200; as stories mantiveram o player persistente. Não foi feito teste com throttling de rede no navegador nem foram adicionadas chamadas a serviços externos.

### Etapa 6 — Recurso 5: Tratamento de erros

**Finalidade:** tratar usuário inexistente, falhas e limites da GitHub API de modo compreensível.

**Arquivos:** criar `lib/github-username.ts` para validar localmente o formato do usuário; criar `app/(site)/[usuario]/not-found.tsx` e `app/(site)/[usuario]/[tela]/error.tsx`; ajustar as rotas de perfil, stories e compartilhamento para chamar `notFound()` diante de nomes fora do formato aceito.

**Verificação e commit:** conferir a página própria de usuário inexistente e “Tentar de novo” para falhas ou limites da API; registrar o aprendizado sobre tratamento de erros no `PLANO.md`; documentar o recurso no README; criar um commit.

**Aprendizado:** Aprendi que `notFound()` interrompe a renderização do segmento e encaminha para o `not-found.tsx` mais próximo. O `error.tsx` precisa ser Client Component; ele registra erros inesperados, apresenta uma mensagem segura e usa `reset()` para limpar o estado da boundary e tentar renderizar novamente. Nesta etapa, nomes fora do formato foram rejeitados localmente; a confirmação de que um username válido existe foi conectada à GitHub API na Etapa 8.

**Verificações realizadas:** `npm run lint`, `npm run build` e `git diff --check` concluídos com sucesso. Em servidor local de produção, validei nomes com formato inválido e válido nas rotas de perfil e story, bem como as rotas de compartilhamento; o payload de streaming do caso inválido contém a UI personalizada, e páginas válidas continuam exibindo seu conteúdo e player. Por ser renderizado após o início do streaming, o `notFound()` pode manter HTTP 200 com a interface 404, conforme a documentação do Next.js. O build confirma os arquivos de boundary; não foi adicionada uma falha artificial de produção apenas para exercitar o botão.

### Etapa 7 — Recurso 6: Server Components

**Finalidade:** construir as telas iniciais com dados renderizados no servidor e limitar componentes cliente às interações.

**Arquivos:** atualizar `app/(site)/[usuario]/page.tsx` e `app/(site)/[usuario]/[tela]/page.tsx`; criar `components/wrapped-cover.tsx` e `components/wrapped-story.tsx` como Server Components. A capa mostrará avatar ilustrativo, nome e ano; as cinco stories terão conteúdo-base sem métricas reais. O valor atual do ano será lido no servidor com `io()` dentro de limites Suspense. `'use client'` ficará restrito ao player, à boundary de erro e, nas próximas etapas, aos componentes interativos do formulário e das reações.

**Verificação e commit:** confirmar que as páginas de dados são Server Components e que credenciais ou chamadas privadas não chegam ao navegador; registrar o aprendizado sobre Server Components no `PLANO.md`; documentar o recurso no README; criar um commit.

**Aprendizado:** Aprendi que páginas e layouts são Server Components por padrão. A diretiva `'use client'` cria uma fronteira e inclui no grafo cliente os módulos importados por esse componente; por isso, deve ficar restrita a interfaces que precisam de estado, efeitos ou eventos. Um Server Component pode compor o player cliente e passar propriedades simples sem transformar a página inteira em cliente. Com Cache Components, um valor atual como `new Date()` precisa ser lido depois de `await io()` em um trecho envolto por Suspense, em vez de entrar no prerender. Manter a leitura de dados e segredos no servidor evita expô-los ao navegador.

**Verificações realizadas:** `npm run lint`, `npm run build` e `git diff --check` concluídos com sucesso. As rotas de capa e das cinco stories renderizam o conteúdo-base no servidor; o player continua interativo no limite cliente e no layout persistente. A inspeção das diretivas confirma que não foi adicionada uma fronteira cliente ampla; não houve chamadas à GitHub API ou ao Supabase nesta etapa.

### Etapa 8 — Recurso 7: Busca de dados

**Finalidade:** buscar dados no GitHub, calcular métricas no servidor e carregar dados persistidos no Supabase.

**Arquivos:** criar `lib/github.ts`, `lib/metrics.ts` e `lib/wrapped-data.ts`; completar `lib/supabase.ts`; atualizar os Server Components da capa e stories e suas páginas; adicionar uma boundary de erro no segmento de usuário e permitir o domínio público do avatar em `next.config.ts`. A leitura consulta o Wrapped salvo por username/ano e, se ainda não houver registro, busca os dados públicos, calcula as métricas e persiste o JSONB. A integração do formulário da Home continua reservada à etapa de Server Actions. Seguidores, contagem de repositórios públicos, estrelas acumuladas, linguagens e repositório em destaque são mostrados como retrato do perfil no momento da consulta, com data; o ano identifica a edição e não transforma esses dados em histórico anual. A atividade pública recente é visualmente separada e identificada como janela recente. A classificação das linguagens utiliza o campo `language` da listagem de repositórios públicos, conta quantos repositórios têm cada linguagem como principal, ordena pela quantidade e apresenta as cinco mais frequentes. A proporção considera o total de repositórios públicos consultados. A tela de ritmo utiliza os timestamps completos dos eventos para calcular o dia da semana e a faixa horária de maior atividade em UTC. A coleta considera somente os últimos 30 dias e até 300 eventos. Falha ou rate limit interrompe a coleta sem persistir resultados parciais.

**Verificação e commit:** validar perfil, repositórios, eventos e cálculos das métricas; conferir respostas de erro e persistência lida pelo servidor; registrar o aprendizado sobre busca de dados no `PLANO.md`; documentar o recurso no README; criar um commit.

**Aprendizado:** Aprendi que buscar dados em Server Components mantém as credenciais no servidor, e que o limite `server-only` protege os módulos de API e banco contra importação acidental no cliente. A linguagem principal retornada na listagem de repositórios permite contar quantos repositórios utilizam cada linguagem como principal, sem precisar consultar individualmente o endpoint de linguagens. A classificação por quantidade de repositórios é diferente da soma de bytes de código, que havia sido utilizada na implementação inicial. Seguidores, repositórios, estrelas acumuladas, linguagens e repositório destaque são snapshots feitos na consulta, não um histórico anual; a data de captura e o aviso visual deixam essa diferença explícita. Eventos públicos cobrem somente uma janela recente de até 30 dias e 300 registros, então são apresentados separadamente. Os timestamps completos permitem calcular a distribuição por dia da semana e faixa horária em UTC. Dados ausentes permanecem vazios ou nulos, sem métricas inventadas. A leitura pelo par username/ano e o `upsert` respeitam a chave única do schema.

**Verificações realizadas:** `npm run lint`, `npm run build` e `git diff --check` concluídos com sucesso. Em servidor local de produção, consultei uma conta pública e carreguei capa e cinco stories com respostas HTTP 200; conteúdo de linguagens, repositório destaque e atividade foi renderizado, junto com o aviso de que eventos representam somente até 30 dias/300 registros. Um username sintaticamente válido mas inexistente acionou a UI personalizada de `notFound()`; o status pode ser 200 depois de iniciado o streaming. O fluxo leu/gravou pelo Supabase sem erro e as rotas subsequentes leram o Wrapped persistido. O scanner de `.next/static` não encontrou nomes de variáveis secretas, e as respostas HTTP não continham nomes de variáveis ou prefixos de chaves. Não simulei uma resposta de rate limit nem revelei tokens, chaves ou respostas brutas.

**Verificações após a auditoria:** neste ajuste, `npm run lint`, `npm run build` e `git diff --check` foram executados novamente com sucesso. O build compilou a aplicação e gerou as rotas; não repeti a consulta real a GitHub/Supabase nem simulei rate limit. A apresentação de snapshot está identificada pela data salva, a atividade recebeu apresentação visual separada, e a falha de coleta por cota informa que nenhuma métrica parcial foi persistida.

### Etapa 9 — Recurso 8: Sistema de cache

**Finalidade:** reaproveitar dados calculados, acelerar telas e ranking e controlar atualizações.

**Arquivos:** atualizar `lib/github.ts` para cachear o snapshot público do GitHub por username normalizado, com `cacheLife` e tag por perfil; adicionar em `lib/supabase.ts` uma consulta cacheada dos Wrappeds mais vistos no ano, com tags do ranking; conectar a consulta à página `/ranking`; criar `lib/cache-tags.ts` e `lib/cache-invalidation.ts` para centralizar tags e preparar `updateTag` para atualizações futuras. As leituras individuais `findWrapped` e gravações `saveWrapped` do Supabase permanecem fora do cache para preservar a consistência do registro durável.

**Verificação e commit:** conferir reutilização do cache e sua invalidação após mudanças; registrar o aprendizado sobre cache no `PLANO.md`; documentar o recurso no README; criar um commit.

**Aprendizado:** Aprendi que o cache do Next.js é temporário e reduz consultas repetidas, enquanto o Supabase continua guardando o Wrapped de forma durável por username e ano. Por isso cacheio o snapshot público do GitHub sem o ano, cacheio o ranking separadamente para cada ano e mantenho a leitura e a gravação individuais do Supabase fora do cache. `cacheLife` determina por quanto tempo cada resultado pode ser reutilizado, e `cacheTag` permite identificar os dados para invalidação. `updateTag` só pode ser chamado de dentro de uma Server Action; deixei a função de invalidação preparada para as etapas futuras sem mudar o fluxo atual nem antecipar a criação de Actions. As projeções cacheadas contêm apenas dados públicos validados, sem tokens ou respostas brutas.

**Verificações realizadas:** `npm run lint`, `npm run build` e `git diff --check` concluídos com sucesso. O build compilou TypeScript e gerou `/ranking` como rota parcialmente prerenderizada, com o conteúdo dinâmico do ranking sob Suspense. A leitura do ranking é cacheada pelo ano, e as consultas individuais do Supabase continuam fora do cache. Não medi uma reutilização em múltiplas requisições nem executei `updateTag` por uma gravação real; isso depende da integração de Server Actions, ainda não implementada nesta etapa.

### Etapa 10 — Recurso 9: Server Actions

**Finalidade:** conectar geração, atualização e reações do Wrapped às telas.

**Arquivos:** criar `lib/actions.ts`, `components/wrapped-generation-form.tsx` e `components/reaction-controls.tsx`; integrar geração na Home, o botão “Começar” na capa, atualização no resumo e reações com contagens na story de resumo; completar `lib/supabase.ts` com persistência e consulta de reações; atualizar `lib/cache-invalidation.ts` para invalidar tags após gravações. A Server Action valida username e ano UTC atual, busca dados novos do GitHub, faz `upsert` do Wrapped por username + year, invalida tags e redireciona para a capa. A ação de reação aceita somente os tipos permitidos, resolve o ID do Wrapped no servidor pelo username + year, grava a reação e devolve as contagens atualizadas. Os formulários usam `useActionState` para estado pendente e mensagens; botões ficam desabilitados durante o envio.

**Verificação e commit:** testar validação, geração, atualização, redirecionamento e persistência das reações; conferir `updateTag` após salvar; registrar o aprendizado sobre Server Actions no `PLANO.md`; documentar o recurso no README; criar um commit.

**Aprendizado:** Aprendi que uma Server Action é uma fronteira de servidor acessível por uma requisição POST, então os campos de formulário precisam ser validados novamente no servidor. A geração usa somente o ano UTC atual, força uma consulta recente ao GitHub, persiste com `upsert` por username + ano e só então redireciona. A reação não confia em um ID do cliente: o servidor encontra o registro pelo par username + ano, valida o tipo permitido e deriva o ID para inserir. `useActionState` apresenta pendência e retorno no formulário; desabilitar os botões evita envios repetidos simultâneos pela interface. Após uma gravação, `updateTag` invalida os dados correspondentes enquanto o resultado da ação atualiza a interface. O Supabase guarda Wrapped e reações de forma durável; cacheTag/updateTag controlam apenas consultas temporárias do Next.js.

**Verificações realizadas:** `npm run lint`, `npm run build` e `git diff --check` concluídos com sucesso. O build compilou as Server Actions e componentes cliente e gerou as rotas existentes. Não executei uma geração ou reação real contra o Supabase nesta verificação; por isso, a persistência externa e a resposta de redirecionamento/contagens não foram testadas de ponta a ponta.

### Etapa 11 — Recurso 10: API Routes

**Finalidade:** expor os dados salvos em JSON e registrar visualizações para alimentar o ranking.

**Arquivos:** criar `app/api/wrapped/[usuario]/route.ts` para `GET` e `app/api/wrapped/[usuario]/view/route.ts` para `POST`; adicionar em `lib/supabase.ts` a consulta do Wrapped salvo e a operação de incremento por username + ano UTC atual. O `GET` retorna somente o JSON persistido, sem consultar GitHub; o `POST` resolve o ID no servidor, chama `increment_views` e invalida o cache do ranking após sucesso. A conexão da interface à contagem de views fica para a revisão de integração, sem alterar o player nesta etapa.

**Verificação e commit:** validar JSON salvo, 404 para Wrapped inexistente e incremento de views; confirmar reflexo das visualizações no ranking; registrar o aprendizado sobre API Routes no `PLANO.md`; documentar o recurso no README; criar um commit.

**Aprendizado:** Aprendi que Route Handlers do App Router usam `Request`/`Response` e recebem os parâmetros dinâmicos como uma Promise no Next.js 16. O `GET` consulta apenas o Wrapped já persistido para o ano UTC atual e diferencia entrada inválida, registro ausente e erro de banco sem chamar o GitHub. O `POST` não recebe ID do cliente: localiza o registro pelo username normalizado e ano, chama a função SQL e invalida o cache do ranking. Retornar somente dados públicos e definir `Cache-Control: no-store` evita expor colunas internas e servir respostas antigas.

**Verificações realizadas:** `npm run lint`, `npm run build` e `git diff --check` concluídos com sucesso. O build compilou os Route Handlers e gerou as rotas da API. Não fiz chamadas HTTP integradas ao Supabase nesta etapa; especialmente, não executei o `POST` que incrementaria uma visualização. Assim, os status funcionais e a gravação real ficam sem teste ponta a ponta.

### Etapa 12 — Revisar a experiência completa

**Finalidade:** integrar e conferir o fluxo de ponta a ponta, sem concentrar a construção do produto numa única etapa.

**Arquivos:** ajustes finais em `app/(site)/page.tsx`, `app/(site)/ranking/page.tsx`, páginas de usuário e stories, componentes, `lib/` e estilos.

**Verificação e commit:** percorrer Home, geração, capa, cinco stories, player, compartilhamento, atualização, reações e ranking; verificar estados de carregamento e erros; registrar no `PLANO.md` o que aprendi sobre integração dos recursos; criar um commit.

**Aprendizado:** Aprendi que integrar uma experiência ponta a ponta também exige conectar as gravações às consultas que alimentam a interface. Uma view só é útil para o ranking se a capa ou a primeira tela realmente chamar o Route Handler; uma reação precisa invalidar tanto sua própria contagem quanto a lista ordenada por reações. Como o Supabase REST não oferece agregação agrupada nesta consulta, o ranking de reações percorre as páginas de Wrappeds e de reações, soma cada envio e mantém os resultados em cache por ano. Esses totais representam envios de reação, não pessoas únicas. O tracker usa `sessionStorage` para evitar contar novamente o mesmo Wrapped durante a navegação entre capa e stories na mesma aba; a API continua incrementando cada chamada válida.

**Integrações realizadas:** a Home mostra os cinco Wrappeds mais vistos; `/ranking` apresenta listas independentes dos mais vistos e dos mais reagidos; a nova consulta do ranking de reações usa paginação e invalida suas tags após reação ou atualização. O tracker é renderizado somente depois da leitura do Wrapped persistido e envia o POST de visualização. Uma boundary de erro da route group cobre falhas da Home e do ranking.

**Melhoria de navegação concluída:** `/ranking` oferece o link “Voltar para o início”; a capa `/{usuario}` e a última story oferecem “Nova pesquisa”. Os três links usam `Link` do Next.js e apontam para `/`, sem adicionar JavaScript cliente. A implementação foi concluída no commit `da8a76f` e enviada para a branch `main`. O teste em produção desses três links ainda não foi confirmado.

**Implementações integradas nesta etapa:** a página direta `/{usuario}/compartilhar` e a rota interceptada `@modal/(.)compartilhar` reutilizam a interface de compartilhamento; a quinta story oferece o botão “Compartilhar Wrapped”; a interface copia o link público e exibe confirmação visual. Para o aviso `URL data outside of Suspense`, as páginas de capa, stories e compartilhamento passaram a resolver `params` dentro de limites Suspense. O layout persistente das stories deixou de ler `params` e continua preservando o player.

**Verificações manuais no navegador:** foi testada a geração do Wrapped com um perfil real; a exibição das cinco stories e a navegação entre elas; as reações fogo e palmas, com atualização dos contadores; a atualização dos dados do GitHub; os rankings de visualizações e reações; a navegação do ranking para a capa; o compartilhamento tanto pelo modal quanto pelo acesso direto; a cópia do link público com confirmação e o fechamento do modal. Também foi verificada a correção do aviso `URL data outside of Suspense`, preservando Server Components e player persistente.

**Verificações automatizadas e HTTP:** `npm.cmd run lint`, `npm.cmd run build` e `git diff --check` concluídos sem erros; o build validou os Route Handlers e as páginas com Cache Components. Requisições HTTP sem escrita retornaram `400` para GET e POST com username inválido. Um GET somente de leitura para um username válido aleatório retornou `500` porque a consulta ao Supabase não foi concluída naquele ambiente; o `404` para ausência confirmada e o `500` provocado por falha simulada de banco não foram comprovados por HTTP nessa conferência. A inspeção dos arquivos compilados em `.next/static` não encontrou o valor configurado de `SUPABASE_SECRET_KEY`. Não há script de testes automatizados no `package.json`; lint e build são as verificações automatizadas configuradas.

**Limitações da verificação:** não foram simuladas falhas de rede ou de serviços. Os testes manuais de navegação entre stories não registram exercício específico das setas do teclado ou do avanço automático; esses comportamentos foram inspecionados no código. As reações uau não constam entre os tipos verificados manualmente nesta conferência. Os cenários HTTP de GET 404 e 500 por falha real do Supabase permanecem sem confirmação ponta a ponta.

**Aprendizado sobre rate limit:** Aprendi que detectar uma resposta de limite não basta: a aplicação precisa preservar o horário de reset primário e o `Retry-After` secundário, respeitar a espera indicada sem fazer retries automáticos e comunicar uma orientação segura. O `GITHUB_TOKEN` opcional deve ficar no servidor; sem ele, a coleta de linguagens por repositório pode consumir rapidamente a cota primária. O GET de diagnóstico consultou somente `/rate_limit` e indicou `core` sem autenticação com limite 60 e restante 0; não repetiu geração nem gravou no Supabase.

**Verificações da correção:** `npm.cmd run lint`, `npm.cmd run build` e `git diff --check` executados após a alteração. A inspeção confirmou que nenhum token ou cabeçalho bruto é incluído na mensagem da interface. Nenhuma geração ou nova chamada ao GitHub foi feita durante a implementação.

### Etapa 13 — Documentação, publicação e vídeo

**Finalidade:** concluir a revisão da entrega acadêmica, publicar a aplicação e preparar a apresentação e o envio final.

**Andamento concluído:** o `README.md` foi revisado, mantém o mapa dos 10 recursos, apresenta instruções de instalação/configuração/execução e contém os links de entrega. A revisão da documentação também conferiu a presença e coerência de `supabase/schema.sql`, as três variáveis sem valores em `.env.example` e a regra do `.gitignore` que protege `.env.local`. A aplicação foi publicada na Vercel e o vídeo foi gravado e publicado no YouTube como não listado, conforme informado para esta etapa.

**Links registrados:** repositório `https://github.com/MylenaDuartee/github-wrapped`; aplicação `https://github-wrapped-ten-gamma.vercel.app/`; vídeo anterior `https://youtu.be/39HDF_yPKv0` (será substituído após a nova gravação).

**Atualização posterior das métricas:** a classificação de linguagens agora usa o campo `language` da listagem de repositórios públicos, conta quantos repositórios têm cada linguagem principal, ordena pela quantidade e exibe as cinco primeiras; a proporção usa o total de repositórios públicos consultados. A story de ritmo calcula o dia da semana e a faixa horária de maior atividade a partir dos timestamps completos em UTC, mostra contagens e preserva os empates. A fonte continua limitada aos eventos públicos dos últimos 30 dias e a até 300 registros. O JSONB antigo continua compatível e sem mudança no schema; quando os novos campos estão ausentes, as stories orientam a atualizar o Wrapped, que busca novamente os dados do GitHub e persiste as métricas completas.

**Verificações desta atualização:** `npm.cmd run lint`, `npm.cmd run build` e `git diff --check` passaram após as alterações. Os testes controlados cobriram a contagem, ordenação e seleção das cinco linguagens; empates, conversão para UTC e ausência de eventos; compatibilidade dos formatos JSONB antigo e novo. A saída renderizada das duas stories e a orientação de atualização para dados antigos foram verificadas. Também foram realizados testes visuais no navegador local: a story de linguagens apresentou a classificação por quantidade de repositórios e a story de ritmo apresentou o dia da semana e a faixa horária de maior atividade, com contagens e aviso sobre a janela recente. A atualização de um Wrapped antigo foi testada e as cinco stories foram conferidas após a atualização. Não foi realizada nesta etapa uma nova verificação funcional da aplicação publicada na Vercel; os links foram registrados conforme fornecidos. As limitações de testes ponta a ponta da Etapa 12 permanecem descritas no README.

**Verificação e commit:** revisão documental, verificações automatizadas e testes visuais locais concluídos. As alterações desta atualização ainda serão registradas em commit após a revisão final da documentação e a gravação da nova apresentação.

**Aprendizado:** Aprendi que a documentação e a apresentação são partes importantes da entrega de um projeto. Além de desenvolver funcionalidades, é necessário explicar as decisões técnicas, registrar limitações e organizar as instruções para que outras pessoas consigam compreender e executar a aplicação.

## Conferência dos 10 recursos obrigatórios do Next.js

| Recurso | Etapa | Arquivos ou elementos previstos |
| --- | --- | --- |
| 1. Sistema de roteamento | 2 | Rotas estáticas e dinâmicas, route group, slot `@modal`, `default.tsx` e Intercepting Route `(.)compartilhar` |
| 2. Sistema de layouts | 3 | Layout raiz com metadata e `next/font`; layout persistente do player |
| 3. Sistema de navegação | 4 | `Link`, `useRouter`, avanço automático e setas do teclado |
| 4. Loading e streaming | 5 | `loading.tsx` e pelo menos dois `<Suspense>` independentes na Home ou Ranking |
| 5. Tratamento de erros | 6 | `notFound()`, `not-found.tsx` próprio e `error.tsx` com nova tentativa |
| 6. Server Components | 7 | Busca e renderização no servidor; `'use client'` somente nos componentes interativos previstos |
| 7. Busca de dados | 8 | Funções em `lib/` para GitHub API e Supabase no servidor |
| 8. Sistema de cache | 9 | `'use cache'`, `cacheLife`, `cacheTag` e `updateTag` |
| 9. Server Actions | 10 | Gerar Wrapped, reagir, validar entrada, usar `useActionState` e invalidar cache |
| 10. API Routes | 11 | `GET /api/wrapped/[username]` e `POST /api/wrapped/[username]/view` |

## Conferência das sete funcionalidades do app

| Funcionalidade | Etapas principais |
| --- | --- |
| 1. Home: entrada de usuário e lista dos Wrappeds mais vistos | 5, 7, 8 e 10 |
| 2. Capa: avatar, nome, ano e botão “Começar” | 7 e 10 |
| 3. Retrospectiva com pelo menos cinco telas: números do ano, linguagens, repositório destaque, ritmo e resumo compartilhável | 7, 8, 10 e 12 |
| 4. Player: barra de progresso, avanço automático, clique e teclado | 3 e 4 |
| 5. Reações de fogo, palmas e uau persistidas e contadas no resumo | 9 e 10 |
| 6. Atualização que busca dados novamente, salva e atualiza o cache | 9 e 10 |
| 7. Ranking dos Wrappeds mais vistos e mais reagidos | 5, 9, 11 e 12 |

## Integrações, segurança e limites

- GitHub API: consultar perfil, repositórios públicos e eventos públicos. O token pessoal, se configurado, será enviado somente no servidor e nunca terá prefixo `NEXT_PUBLIC_`. Sem token, considerar o limite documentado no enunciado de 60 requisições por hora; com token pessoal, 5.000 por hora.
- Supabase: usar o banco em nuvem diretamente pelo Next.js, sem backend separado. As métricas são calculadas durante a geração do Wrapped e persistidas no campo JSONB do PostgreSQL; as reações são armazenadas em uma tabela própria. As páginas consultam os dados persistidos.
- Variáveis de ambiente: `GITHUB_TOKEN`, `SUPABASE_URL` e `SUPABASE_SECRET_KEY` ficam apenas no servidor, em `.env.local` no desenvolvimento e nas variáveis de produção da Vercel. Nenhuma chave secreta será enviada ao navegador ou commitada.
- Eventos do GitHub: a tela de ritmo apresenta o dia da semana e a faixa horária de maior atividade em UTC, considerando somente os últimos 30 dias e até 300 eventos.
- Vercel: publicar o Next.js e conectá-lo ao Supabase com as variáveis de produção configuradas.

## Entregáveis

O projeto foi finalizado com os seguintes entregáveis:

- Repositório público no GitHub, contendo o código-fonte, o `PLANO.md` e o script do banco em `supabase/schema.sql`.
- `README.md` com instruções de instalação, configuração e execução, além do mapeamento dos 10 recursos obrigatórios do Next.js.
- Aplicação publicada na Vercel, integrada ao Supabase.
- Vídeo de apresentação publicado no YouTube como não listado, com duração inferior a cinco minutos e avaliação crítica da experiência com Next.js.

### Links de entrega

- **Repositório:** https://github.com/MylenaDuartee/github-wrapped
- **Aplicação:** https://github-wrapped-ten-gamma.vercel.app/
- **Vídeo:** https://youtu.be/39HDF_yPKv0