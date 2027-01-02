# MMA

Jogo de carreira de atleta de MMA que roda inteiro no navegador, publicado no GitHub Pages:
https://trevizanrafael.github.io/MMA/

**Estado:** carreira completa (v0.3.2): criação do lutador, fundo de quintal, liga regional, contratos, troca de liga
e resultado detalhado. A próxima entrega é a luta jogável (fase 4).
O plano completo está em [ROADMAP.md](ROADMAP.md) e as regras do projeto em [AGENTS.md](AGENTS.md).

## Desenvolvimento

Requer a versão do Node indicada em `.nvmrc`.

```bash
npm ci
npm run dev
```

| Comando | O que faz |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript strict |
| `npm run check:lines` | Limite de 300 linhas por arquivo |
| `npm test` | Testes de unidade (Vitest) |
| `npm run catalog` | Atualiza os lutadores a partir da Wikipédia ([detalhes](docs/data.md)) |
| `npm run build` | Gera `dist/` |
| `npm run test:e2e` | Testes no navegador (Playwright); exige o build pronto |

Para usar um Chromium já instalado nos testes no navegador, defina `PW_CHROMIUM` com o caminho dele.

## Publicação

Cada push na `main` roda todos os checks e, se passarem, publica no Pages.
Em **Settings → Pages**, a origem precisa ser **GitHub Actions**.

## Controles

| Ação | Teclado | Controle |
| --- | --- | --- |
| Navegar | Setas ou WASD | Direcional ou analógico esquerdo |
| Confirmar | Enter | Botão sul |
| Voltar | Escape | Botão leste |
| Trocar de aba | Q e E | L1 e R1 |
