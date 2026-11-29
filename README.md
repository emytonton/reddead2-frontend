# RDR2 Companion · Web

Front-end do **RDR2 Companion**: acompanhe missões, compêndio e colecionáveis rumo aos 100% em Red Dead Redemption 2, veja o que falta e tire dúvidas com um agente de IA. Funciona em qualquer dispositivo com navegador (PC, celular, console) e será instalável como PWA.

> Projeto de fã, sem nenhum vínculo com a Rockstar Games ou a Take-Two Interactive. "Red Dead Redemption" é marca registrada dos respectivos donos.

API + IA: [red-dead-2-IA-Backend](https://github.com/emytonton/red-dead-2-IA-Backend)

## Stack

- React 19 + TypeScript (strict) + Vite
- Tailwind CSS v4 com tema próprio
- Vitest + Testing Library; ESLint (typescript-eslint strict) + Prettier
- A seguir (M3): TanStack Router/Query, Zod, Supabase Auth, cliente da API gerado do OpenAPI, PWA, Playwright

## Rodando localmente

Pré-requisito: Node 22+.

```bash
cp .env.example .env.local
npm install
npm run dev        # http://localhost:5173
```

## Checks

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```

O CI roda todos eles em cada PR.

## Segurança

- Variáveis `VITE_*` vão para o bundle público: nunca coloque segredos nelas.
- CSP e headers de segurança definidos em [vercel.json](vercel.json).
- HTML cru (`dangerouslySetInnerHTML`) é proibido pelo lint.

Veja [SECURITY.md](SECURITY.md).

## Licença

[MIT](LICENSE).
