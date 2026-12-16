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
