# RDR2 Companion · Web

Front-end do **RDR2 Companion**: acompanhe missões, compêndio e colecionáveis rumo aos 100% em Red Dead Redemption 2, veja o que falta e tire dúvidas com um agente de IA. Funciona em qualquer dispositivo com navegador (PC, celular, console) e pode ser instalado como app (PWA).

> Projeto de fã, sem fins lucrativos e sem nenhum vínculo com a Rockstar Games ou a Take-Two Interactive. "Red Dead Redemption" é marca registrada dos respectivos donos. Textos e dados: [Red Dead Wiki](https://reddead.fandom.com/) (CC BY-SA). Imagens do jogo © Rockstar Games, obtidas da Red Dead Wiki, com link para o arquivo de origem em cada página.

API + IA: [red-dead-2-IA-Backend](https://github.com/emytonton/red-dead-2-IA-Backend)

## Direção de arte

Um guia de 1899: o **livro-caixa do acampamento** (progresso em tinta sobre papel envelhecido) e **fotos de época** que aparecem em sépia e revelam a cor ao entrar na tela. Seções escuras com paisagens do jogo alternam com papel; tipografia Rye (cartaz), IM Fell English (títulos), Libre Caslon (texto) e Special Elite (máquina de escrever, na ficha de entrada), todas servidas pelo próprio app. Animações: paisagens com zoom lento, parallax ao rolar (CSS ligado à rolagem), blocos que sobem ao entrar na tela e transições entre páginas. Tudo respeita `prefers-reduced-motion`.

## Telas

- **Sem login dá para ver tudo.** Marcar uma etapa leva para a entrada e depois volta para a mesma página; só as configurações exigem conta.
- **Entrar:** ficha de papel com Google ou e-mail e senha (Supabase Auth), mostrar senha, "Lembrar de mim" (desmarcado, a sessão some ao fechar o navegador) e "Esqueci minha senha" (link por e-mail para `/reset-password`).
- **Diário:** quanto falta para os 100%, o livro-caixa por categoria, vitrines do que ainda falta e a gangue.
- **Categoria:** lista com busca, filtros (grupo, capítulo, situação) guardados na URL e marcação por etapa (ex.: estudar e esfolar um animal). A marcação aparece na hora e é desfeita se a API recusar.
- **Item:** foto, ficha, texto, galeria, "quem pede" (missões), missões do personagem, itens do mesmo grupo, etapas e créditos.
- **Personagens:** enciclopédia com 372 personagens (gangue Van der Linde, estranhos e outros), fora da % de conclusão.
- **Índice:** categorias agrupadas por família, com a paisagem de cada uma.
- **Configurações:** capítulo atual, idioma (português/inglês), exportar e excluir seus dados.
- **Termos de uso e Privacidade** (`/terms`, `/privacy`): o que o projeto faz com seus dados (LGPD), com links no rodapé.

## Stack

- React 19 + TypeScript (strict) + Vite, Tailwind CSS v4 com tema próprio
- TanStack Router (rotas e filtros na URL) e TanStack Query (cache e marcação otimista)
- Zod (variáveis de ambiente e parâmetros da URL)
- Supabase Auth (só login; os dados passam pela nossa API)
- Cliente da API tipado, gerado do OpenAPI do backend (`openapi-typescript` + `openapi-fetch`)
- PWA (`vite-plugin-pwa`): só o app fica em cache, nunca as respostas da API
- Vitest + Testing Library + MSW (100% de cobertura exigida no CI), Playwright (E2E no build de produção, desktop e celular)

## Rodando localmente

Pré-requisitos: Node 22+ e a API rodando (veja o README do backend).

```bash
cp .env.example .env.local   # preencha a URL e a chave publishable do Supabase
npm install
npm run dev                  # http://localhost:5173
```

No Supabase (Authentication → URL Configuration), `http://localhost:5173/**` precisa estar nas Redirect URLs.

## Comandos

| Comando                 | O que faz                                                                                                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run api:generate`  | Regera `src/api/schema.d.ts` a partir de `http://localhost:8000/openapi.json` (API rodando).                                                                               |
| `npm run test:coverage` | Testes unitários com cobertura (falha abaixo de 100%).                                                                                                                     |
| `npm run test:e2e`      | Testes E2E (faz o build; precisa de `npx playwright install chromium` uma vez).                                                                                            |
| (imagens)               | `public/media/` e `src/data/wiki.json` são gerados por um script local a partir da Red Dead Wiki (foto principal, galeria, quem passa cada missão, ficha dos personagens). |
| `npm run pwa:assets`    | Regera os ícones do app a partir de `public/favicon.svg`.                                                                                                                  |

## Checks

```bash
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npm run build
npm run test:e2e
```

O CI roda todos eles em cada PR.

## Segurança

- Variáveis `VITE_*` vão para o bundle público: só URL e chave **publishable** do Supabase. A validação recusa chaves secretas (`sb_secret_...`).
- O token do Supabase vai só no header `Authorization` para a API; a API valida a assinatura.
- O redirecionamento depois do login só aceita caminhos internos (sem redirecionamento aberto).
- CSP e headers de segurança definidos em [vercel.json](vercel.json). Ao publicar a API, a URL dela entra no `connect-src`.
- HTML cru (`dangerouslySetInnerHTML`) é proibido pelo lint.

Veja [SECURITY.md](SECURITY.md).

## Licença

[MIT](LICENSE).
