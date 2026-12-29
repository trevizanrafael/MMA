# Decisões de design e técnica: fase 1

## Identidade
- **Arena:** fundo quase preto esverdeado, com painéis só um pouco mais claros.
- **Lona:** a superfície clara é reservada ao combate em destaque.
- **Lima:** ação principal, seleção e foco.
- **Corners:** vermelho e azul identificam somente os lados de uma luta.
- **Logotipo:** letras em bloco inclinadas, cortadas por uma diagonal. Os desenhos ficam em `src/ui/logoPaths.ts`;
  o `public/favicon.svg` repete o M. As variantes aparecem na tela Guia visual (`#/guia`).

## Direitos
| Item | Origem | Licença |
| --- | --- | --- |
| Logotipo, favicon, arena e silhueta | Criados para o projeto | Do projeto |
| Barlow e Barlow Condensed | Jeremy Tribby, via Fontsource | SIL OFL 1.1 |
| Dados dos atletas (`public/data/catalog.json`) | Wikipédia em inglês, adaptados | CC BY-SA 4.0 |

## Técnica
- **Rotas em hash:** recarregar qualquer tela funciona no Pages, que não tem servidor para redirecionar.
- **Base `/MMA/`:** definida em `vite.config.ts`. Se o repositório mudar de nome, mude ali e no `playwright.config.ts`.
- **Entrada:** teclado e controle viram ações semânticas em `src/input/`. Enter e Espaço usam o comportamento nativo
  dos botões. Quando não há alvo próximo na direção, a página rola.
- **TypeScript 6.0:** o `typescript-eslint` ainda não aceita a versão 7.

## Limitações conhecidas
- O controle foi testado com a Gamepad API simulada, não com um aparelho físico. O mapeamento é o "standard".
