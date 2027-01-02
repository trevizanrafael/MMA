# MMA

Jogo de carreira de atleta de MMA que roda inteiro no navegador, publicado no GitHub Pages:
https://trevizanrafael.github.io/MMA/

**Estado:** carreira completa e luta jogável em 3D (v0.13.0): criação do lutador, fundo de quintal, liga regional, contratos, troca de liga,
resultado detalhado e a opção de lutar você mesmo ([como funciona](docs/combat.md)).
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

### Na luta

| Ação | Teclado | Controle |
| --- | --- | --- |
| Andar | WASD ou setas | Analógico esquerdo |
| Jab, direto, cruzado | J, K, L | X, Y, RB |
| Jab no corpo, uppercut, gancho no corpo | Shift + J, K, L | LB + X, Y, RB |
| Chute baixo, no corpo, alto | U, I, O | A, B, R3 |
| Joelhada | P | L3 |
| Chute frontal, chute rodado, rodado alto | Shift + U, I, O | LB + A, B, R3 |
| Cotovelada, soco giratório, agarrar | Shift + P, Q, E | LB + L3, LT, direcional para cima |
| Defender | Espaço | RT |
| Esquivar | Q | LT |
| Derrubar, avançar posição, levantar | E | Direcional para cima |
| No clinch: soco curto, cotovelada | J, K | X, Y |
| No clinch: joelhada no corpo, na cabeça | P, O | L3, R3 |
| No clinch: prensar na grade ou inverter, arremesso, soltar | I, E, Q | B, direcional para cima, LT |
| Finalizar no chão | U | A |
| Raspar por baixo | I | B |
| Joelhada e voltar em pé, por cima | P, Q | L3, LT |
| Cotovelada e pedalada, por baixo | J, K | X, Y |
| Disputa de finalização | A seta mostrada | Analógico na direção mostrada |
| Pausar | Escape | Start |

No celular, os comandos aparecem na tela.
