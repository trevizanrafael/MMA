# Dados e regras da carreira: fase 2

## Fonte
O catálogo vem de quatro páginas da Wikipédia em inglês: ranking do UFC e elencos do UFC, PFL e ONE.
O texto é CC BY-SA 4.0, que permite republicar com crédito e mesma licença. O crédito está na tela Créditos
e a revisão exata de cada página fica em `sources`, dentro do próprio catálogo. Não há fotos nem logos.

| Fonte avaliada | Motivo de não usar |
| --- | --- |
| Sportradar | Teste só para avaliação interna; publicar exige autorização |
| SportsDataIO | Produto público exige licença comercial |
| Site do UFC | Termos proíbem coleta automática e republicação |
| Wikidata | Sem cartel, ranking nem categoria de peso |

## Atualização
`npm run catalog` baixa as páginas uma por vez, valida tudo e só então substitui `public/data/catalog.json`.
Se algo falhar ou o formato mudar, o último catálogo válido permanece. É manual de propósito: revise o resultado
antes de publicar. Atrás de um proxy, use `NODE_USE_ENV_PROXY=1`. Carreiras já iniciadas não mudam.

## O que é real e o que é do jogo
- **Real, na data do catálogo:** nome, apelido, país, idade, altura, cartel, categoria, cinturões e ranking.
- **Ranking do UFC:** o "Meta", oficial desde junho de 2026. O do PFL é o da imprensa. O ONE não tem ranking na fonte.
- **Do jogo:** OVR, chances, resultados, datas das lutas e a ordem abaixo dos ranqueados.

## Regras
- **OVR:** campeão 92 e um ponto a menos por posição; fora do ranking, de 58 a 75 conforme o cartel. PFL e ONE têm
  desconto de 6 pontos. Fórmula em `src/domain/fighter/estimateOvr.ts`. O OVR não muda durante a carreira.
- **Chance:** `1 / (1 + 10^((OVR do oponente - seu OVR) / 25))`.
- **Ranking:** vencer alguém acima toma a posição dele, e quem estava no meio desce uma. O resto não muda nada.
- **Cinturão:** disputa liberada a quem está no top 3 e vem de vitória na carreira. Empate mantém o campeão.
- **Oponentes:** em geral acima de você, mais longe quanto pior sua posição. As lutas caem num sábado, 7 a 13 semanas depois.
- **Semente:** cada luta tem a sua, derivada da semente da carreira. Recarregar a página não muda o resultado.

## Limitações conhecidas
- Os outros atletas não lutam entre si, então o ranking só muda com as suas lutas.
- A Wikipédia é editada por voluntários: erros da página passam para o catálogo. Quatro ranqueados do PFL sem cartel
  na página ficaram de fora.
- KSW, Cage Warriors, Oktagon e Rizin só têm a lista de campeões na fonte, sem elenco.
- O formato de save está na versão 1, então ainda não existe migração a fazer. Versões mais novas são recusadas com aviso.
