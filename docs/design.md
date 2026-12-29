# Decisões de design e técnica: fase 1

## Identidade
- **Arena:** fundo quase preto esverdeado, com painéis só um pouco mais claros.
- **Lona:** a superfície clara é reservada ao combate em destaque.
- **Lima:** ação principal, seleção e foco.
- **Corners:** vermelho e azul identificam somente os lados de uma luta.
- **Logotipo:** letras em bloco inclinadas, cortadas por uma diagonal. Os desenhos ficam em `src/ui/logoPaths.ts`;
  o `public/favicon.svg` repete o M. As variantes aparecem na tela Guia visual (`#/guia`).

## Sensação de jogo (v0.2.3)
- **Uma arena só:** `ArenaBackdrop` fica atrás de todas as telas, com refletores em movimento; na capa ela aparece inteira.
- **Atletas em pé na arena:** fotos sem fundo, com luz da cor do canto. Nada de foto em caixinha nas telas principais.
- **Noite de luta:** `src/features/fightNight` passa anúncio, entradas, encarada, rounds narrados, fim e veredito. O
  resultado é gravado antes, então pular ou fechar não perde nada.
- **Som:** sintetizado em `src/services/audio/arenaAudio.ts`, sem arquivos de terceiros; desliga nas configurações.
- **Animações desligadas:** a luta abre no veredito e o calendário não corre na tela.

## Navegação (v0.2.4)
- **Um tamanho só:** todas as telas usam a mesma largura, e o cabeçalho e as abas nunca mudam de lugar.
- **Tudo leva a algum lugar:** lutador abre o perfil, evento abre o card, luta abre o confronto ou a narração.
  Os links dependem de `FighterLink` e dos caminhos de `src/app/routes.ts`.
- **Voltar devolve o ponto exato:** `src/app/navigation.ts` guarda rolagem e foco de cada entrada do histórico do
  navegador. Organização e categoria ficam no endereço.
- **Qualquer luta pode ser assistida:** a noite de luta serve ao jogador e aos outros, com a mesma narração.

## Direitos
| Item | Origem | Licença |
| --- | --- | --- |
| Logotipo, favicon, arena e silhueta | Criados para o projeto | Do projeto |
| Barlow e Barlow Condensed | Jeremy Tribby, via Fontsource | SIL OFL 1.1 |
| Dados dos atletas (`catalog.json` e `history.json`, em `public/data`) | Wikipédia em inglês, adaptados | CC BY-SA 4.0 |

## Técnica
- **Rotas em hash:** recarregar qualquer tela funciona no Pages, que não tem servidor para redirecionar.
- **Base `/MMA/`:** definida em `vite.config.ts`. Se o repositório mudar de nome, mude ali e no `playwright.config.ts`.
- **Entrada:** teclado e controle viram ações semânticas em `src/input/`. Enter e Espaço usam o comportamento nativo
  dos botões. Quando não há alvo próximo na direção, a página rola.
- **TypeScript 6.0:** o `typescript-eslint` ainda não aceita a versão 7.

## Limitações conhecidas
- O controle foi testado com a Gamepad API simulada, não com um aparelho físico. O mapeamento é o "standard".
