# GitHub Wrapped 

Uma retrospectiva visual dos perfis públicos do GitHub.

O **GitHub Wrapped** é uma aplicação web que transforma dados públicos de um perfil do GitHub em uma experiência interativa de retrospectiva. A partir de um username, é possível gerar um Wrapped com estatísticas, linguagens de programação, repositórios em destaque e atividade recente.

A experiência é apresentada em cinco stories navegáveis, com possibilidade de reagir, compartilhar resultados e consultar rankings.

## Acesse o projeto

- **Aplicação:** [GitHub Wrapped](https://github-wrapped-ten-gamma.vercel.app/)
- **Repositório:** [GitHub](https://github.com/MylenaDuartee/github-wrapped)
- **Vídeo de apresentação:** [Assistir no YouTube](https://youtu.be/HV6pHS5x4Do)

## Funcionalidades

- Pesquisa de qualquer perfil público do GitHub por username.
- Geração de retrospectiva com estatísticas do perfil e dos repositórios.
- Apresentação das informações em cinco stories interativas.
- Navegação entre stories com barra de progresso, avanço automático e teclado.
- Reações com fogo, palmas e uau.
- Atualização dos dados consultados no GitHub.
- Compartilhamento por link público.
- Ranking de Wrappeds mais visualizados e mais reagidos.

## Tecnologias utilizadas

| Tecnologia | Utilização |
|---|---|
| Next.js 16 | Framework e estrutura da aplicação |
| React | Construção da interface |
| TypeScript | Tipagem estática |
| Tailwind CSS | Estilização |
| Supabase / PostgreSQL | Persistência de dados |
| GitHub REST API | Consulta de perfis, repositórios e eventos |
| Vercel | Hospedagem e publicação |

## Executando o projeto localmente

### Pré-requisitos

- Node.js e npm.
- Projeto criado no Supabase.
- Token pessoal do GitHub (opcional, mas recomendado).

### 1. Clonar o repositório

```bash
git clone https://github.com/MylenaDuartee/github-wrapped.git
cd github-wrapped
```

### 2. Instalar as dependências

```bash
npm ci
```

### 3. Configurar o Supabase

Crie um projeto no Supabase e execute o conteúdo do arquivo `supabase/schema.sql` no SQL Editor.

Em seguida, crie o arquivo `.env.local` a partir do exemplo:

```bash
cp .env.example .env.local
```

No Windows PowerShell, também é possível utilizar:

```powershell
Copy-Item .env.example .env.local
```

Configure as seguintes variáveis:

| Variável | Descrição |
|---|---|
| `SUPABASE_URL` | URL do projeto Supabase |
| `SUPABASE_SECRET_KEY` | Chave secreta utilizada no servidor |
| `GITHUB_TOKEN` | Token pessoal opcional para autenticar as consultas à API do GitHub |

Não compartilhe credenciais nem envie o arquivo `.env.local` para o GitHub.

### 4. Iniciar a aplicação

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

### 5. Verificar o projeto

Para executar as verificações disponíveis:

```bash
npm run lint
npm run build
```

## Recursos do Next.js implementados

A aplicação foi desenvolvida colocando em prática dez recursos e conceitos do Next.js:

| Recurso | Onde foi implementado |
|---|---|
| **1. Sistema de roteamento** | Home: `app/(site)/page.tsx`; ranking: `app/(site)/ranking/page.tsx`; capa e stories: `app/(site)/[usuario]/`; compartilhamento: `app/(site)/[usuario]/compartilhar/`. |
| **2. Sistema de layouts** | `app/layout.tsx`, layouts específicos das páginas e layout persistente do player de stories. |
| **3. Sistema de navegação** | `components/story-player.tsx` e `components/story-player.module.css`, com links, avanço automático, teclado e barra de progresso. |
| **4. Loading e streaming** | Arquivos `loading.tsx`, componentes de fallback e limites de `Suspense`. |
| **5. Tratamento de erros** | Arquivos `error.tsx`, `not-found.tsx` e validação de usernames. |
| **6. Server Components** | Páginas e componentes de conteúdo, com componentes clientes nas partes interativas. |
| **7. Busca de dados** | `lib/github.ts`, `lib/metrics.ts`, `lib/wrapped-data.ts` e `lib/supabase.ts`. |
| **8. Sistema de cache** | Cache de dados do GitHub e Supabase, tags e invalidação em `lib/cache-tags.ts` e `lib/cache-invalidation.ts`. |
| **9. Server Actions** | `lib/actions.ts`, formulários de geração e componentes de reação. |
| **10. API Routes** | `app/api/wrapped/[usuario]/route.ts` e `app/api/wrapped/[usuario]/view/route.ts`. |

## Decisões técnicas e limitações

### Dados do GitHub

As informações de seguidores, repositórios públicos, estrelas, linguagens e repositório em destaque representam o estado do perfil no momento da consulta. Portanto, não correspondem necessariamente ao histórico do ano indicado no Wrapped.

A atividade utiliza eventos públicos recentes da API do GitHub, que disponibiliza no máximo 300 eventos em uma janela de até 30 dias. Por esse motivo, ela não representa o histórico anual completo. A story de ritmo também apresenta o dia da semana e a faixa horária com maior atividade, calculados a partir dos timestamps completos em UTC. Em caso de empate, todos os vencedores e suas contagens são mostrados.

A aplicação diferencia essas informações para evitar apresentar dados recentes como se fossem um histórico anual. Wrappeds salvos no formato JSONB anterior continuam legíveis; as stories de linguagens e ritmo orientam a atualizar os dados para obter as novas métricas. A atualização consulta novamente o GitHub e persiste o formato novo, sem alteração do schema SQL.

### Limites da API

A REST API do GitHub possui limites de requisições. Sem autenticação, a cota primária é de 60 requisições por hora; com autenticação pessoal, normalmente é de 5.000.

A linguagem principal é lida do campo language na listagem paginada de repositórios públicos. As cinco linguagens mais frequentes são classificadas pela quantidade de repositórios em que aparecem como linguagem principal; a proporção considera o total de repositórios públicos consultados. Não são feitas chamadas adicionais ao endpoint de linguagens por repositório.

Quando ocorre uma falha ou limite de requisições, a aplicação informa a limitação e evita salvar métricas parciais.

### Cache e persistência

O cache do Next.js reduz consultas repetidas e permite atualizar os dados por meio da invalidação de tags.

O Supabase é responsável pela persistência dos Wrappeds, reações e visualizações, permitindo consultar informações já armazenadas.

### Segurança

As credenciais são utilizadas exclusivamente no servidor. O arquivo `.env.local` não deve ser enviado ao repositório, e nenhuma chave secreta deve ser exposta em variáveis `NEXT_PUBLIC_`.

## Verificações realizadas

Durante o desenvolvimento, foram realizadas verificações manuais no navegador e verificações automatizadas.

Entre os recursos verificados estão:

- Geração de Wrapped com perfil real.
- Exibição e navegação pelas cinco stories.
- Registro de reações e atualização dos contadores.
- Atualização dos dados do GitHub.
- Rankings de visualizações e reações.
- Compartilhamento por modal e acesso direto ao link.
- Validação de usernames inválidos.
- Navegação entre as páginas da aplicação.

Também foram executados `npm run lint` e `npm run build`, ambos concluídos com sucesso na revisão final.
