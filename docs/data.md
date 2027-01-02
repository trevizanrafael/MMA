# Dados e regras da carreira

## Fonte
O catálogo vem de páginas da Wikipédia em inglês: ranking do UFC, elencos do UFC, PFL, ONE e KSW e a página do KSW, que traz o
ranking e os campeões.
O texto é CC BY-SA 4.0, que permite republicar com crédito e mesma licença. O crédito está na tela Créditos
e a revisão exata de cada página fica em `sources`, dentro do próprio catálogo. Não há logos.

| Fonte avaliada | Motivo de não usar |
| --- | --- |
| Sportradar | Teste só para avaliação interna; publicar exige autorização |
| SportsDataIO | Produto público exige licença comercial |
| Site do UFC | Termos proíbem coleta automática e republicação |
| Wikidata | Sem cartel, ranking nem categoria de peso |

## Atualização
`npm run catalog` baixa as páginas uma por vez, valida tudo e só então substitui `public/data/catalog.json`.
Se algo falhar ou o formato mudar, o último catálogo válido permanece. É manual de propósito: revise o resultado
antes de publicar. Com `--from <páginas>`, informe em `--date` o dia em que elas foram baixadas. Atrás de um proxy, use `NODE_USE_ENV_PROXY=1`. Carreiras já iniciadas não mudam.

## Fotos
Vêm do Wikimedia Commons, só com licença que permite adaptar e republicar (CC BY, CC BY-SA, CC0 ou domínio público).
A foto é a cadastrada no Wikidata para o artigo que a tabela do elenco aponta, nunca escolhida por semelhança de nome
ou de rosto. Autor, licença e link de cada uma ficam em `public/data/photos.json` e na tela Créditos. Quem não tem foto
livre aparece com a silhueta. Para atualizar:

1. `npm run catalog -- --save <páginas>` baixa as páginas do catálogo.
2. `node scripts/photos/fetch.ts <páginas> <trabalho>` lê as licenças e baixa as miniaturas, uma por vez. Pode ser retomado.
3. `python3 scripts/photos/crop.py <trabalho>` recorta em volta do rosto (requer `opencv-python-headless<5`). Recortes
   ruins são corrigidos em `scripts/photos/crops.json`.
4. `python3 scripts/photos/cutout.py <trabalho> <modelos>` tira o fundo. Só o fundo muda, nunca a pessoa. Exceções ficam
   em `scripts/photos/cutouts.json`. **Confira as imagens antes de publicar.**

## Histórico real das lutas
`public/data/history.json` traz as lutas profissionais de MMA de cada atleta que tem artigo na Wikipédia. Exibição,
amador e outras modalidades ficam de fora. O arquivo só é baixado quando o primeiro perfil abre. Numa carreira antiga,
lutas reais posteriores ao começo dela não aparecem. Para atualizar, depois do passo 1 das fotos:

1. `node scripts/history/fetch.ts <páginas> <artigos>` baixa um artigo por vez, devagar. Pode ser retomado.
2. `node scripts/history/build.ts <artigos>` gera o arquivo e avisa quando a lista não bate com o cartel.

## História da luta
`src/domain/fight/story.ts` cria golpes, rounds, método e papeletas de qualquer luta da carreira a partir da semente e do resultado já decidido. Não
muda o resultado e não é gravada no save: a mesma luta conta sempre a mesma história.

## O que é real e o que é do jogo
- **Real, na data do catálogo:** nome, apelido, país, idade, altura, cartel, categoria, cinturões e ranking.
- **Ranking do UFC:** o "Meta", oficial desde junho de 2026. O do PFL é o da imprensa. O ONE não tem ranking na fonte.
- **KSW:** a fonte não dá idade nem altura. Onze ranqueados não têm cartel nela e ficam de fora; os demais sobem para
  ocupar as posições. O campeão interino do peso-pesado entra como primeiro do ranking.
- **Do jogo:** OVR, chances, resultados, datas das lutas e a ordem abaixo dos ranqueados.

## Regras
- **OVR:** campeão 92 e um ponto a menos por posição; fora do ranking, de 58 a 75 conforme o cartel. PFL e ONE têm
  desconto de 6 pontos; o KSW, de 8. Fórmula em `src/domain/fighter/estimateOvr.ts`. Só o OVR do
  atleta do jogador muda, pela regra abaixo.
- **Evolução:** vitória vale 3 pontos contra alguém 5 ou mais acima, 2 contra alguém do mesmo nível e 1 contra alguém bem
  abaixo; a partir de 85, um ponto a menos. Derrota custa 1, ou 2 contra alguém 8 ou mais abaixo, e nada contra alguém 8
  ou mais acima. Empate não muda. O teto é 97. Fórmula em `src/domain/career/growth.ts`.
- **Chance:** `1 / (1 + 10^((OVR do oponente - seu OVR) / 25))`.
- **Ranking:** sai toda segunda, com os resultados da semana. Vencer alguém acima toma a posição dele, e quem
  estava no meio desce uma. O resto não muda nada.
- **Cinturão do jogador:** disputa liberada a quem está no top 3 e vem de vitória na carreira. Empate mantém o campeão.
- **Oponentes:** em geral acima de você, mais longe quanto pior sua posição. A luta entra num
  evento da organização 6 a 12 semanas depois; disputa de cinturão espera o próximo evento grande.
- **Semente:** cada luta tem a sua, derivada da semente da carreira. Recarregar a página não muda o resultado.

## Eventos
| Organização | Dia | Frequência | Evento grande |
| --- | --- | --- | --- |
| UFC | Sábado | Toda semana | 1 a cada 4 |
| PFL | Quinta | Toda semana | 1 a cada 4 |
| ONE | Sexta | A cada 2 semanas (elenco de 69 atletas) | 1 a cada 3 |

Dias, frequência e tamanho dos cards são do jogo e ficam em `src/domain/events/schedule.ts`.
A numeração do UFC e do ONE Fight Night continua a real; as demais séries começam no 1.

- **Fight Night:** luta principal de 5 rounds, sem cinturão.
- **Evento grande:** card maior, com uma ou duas disputas de cinturão (duas são mais comuns).
- **Histórico:** evento grande de número múltiplo de 5 (UFC 340, 345...), com três cinturões, que é o limite por noite.
- **Card:** as cinco lutas do topo formam o card principal e o resto, o preliminar. Cards com menos de oito lutas
  têm só o principal. A semana da luta mostra o card inteiro na visão geral.
- **BMF:** ocasional e só no UFC, em evento grande, com pelo menos 180 dias entre uma disputa e outra. Conta no limite
  de três cinturões. O dono inicial é o real (Diego Lopes, em dezembro de 2026). Como não há estatística de nocaute
  nos dados, o desafiante é o ranqueado livre com mais lutas na carreira. O jogador também pode disputar. Se o dono
  não defender em 540 dias, outros dois disputam. Não vale posição de campeão na divisão.
- **Cards:** anunciados com 4 semanas de antecedência. Cada atleta descansa ao menos 8 semanas (campeão, 14) e enfrenta
  alguém próximo no ranking, sem revanche imediata.

## Atleta criado (v0.3.0)
- **Ponto de partida:** todo atleta criado começa com OVR 56 e cartel 0-0-0. Idade e guarda são só da ficha; a base muda
  os lances e os métodos narrados, nunca a chance de vencer.
- **Fundo de quintal:** até três noites, sempre no sábado. Uma vitória, ou a terceira noite, traz o convite da liga. Essas
  lutas ficam fora do cartel, do ranking e do OVR.
- **Circuito Vira-Lata:** liga regional fictícia, nas categorias do UFC, com 14 adversários inventados em cada uma. Nomes
  iguais aos de atletas do catálogo são descartados. O perfil e o ranking avisam que é ficção.
- **Imagens:** PNG, JPG ou WebP de até 15 MB, decodificadas e reduzidas no navegador (foto 480 px, logo 256 px) e gravadas
  dentro do save. SVG não é aceito, e nada é enviado para fora. O arquivo exportado leva as imagens junto.
- **Cidades:** GeoNames (CC BY 4.0), pelo pacote npm `cities.json`, um arquivo por país em `public/data/places`, baixado
  só quando o país é escolhido. Para refazer: `npm pack cities.json`, extrair e rodar
  `node scripts/places/build.ts <pasta>`. Sem a lista, o lugar pode ser digitado.
- **Saves:** esquema 5. As versões 1 a 4 são convertidas na memória e gravadas só na próxima jogada.

## Contratos e ligas (v0.3.1)

Os números abaixo são regras do jogo. Não descrevem contratos nem critérios das organizações reais.

- **Duração:** 3 lutas na liga regional, 4 nas outras e 5 para quem renova com o cinturão. O contrato acaba na
  segunda-feira seguinte à última luta, e a próxima só é marcada depois da assinatura.
- **Nível das ligas:** regional 0, KSW 1, PFL e ONE 2, UFC 3. Quanto maior o salto, maior a exigência de posição e de
  vitórias sobre atletas bem colocados. Vale a posição do adversário no dia da luta. Há também um mínimo de vitórias no
  cartel: 4 no KSW, 6 no PFL e no ONE, 8 no UFC. Para descer de nível, basta o cartel e não vir de muitas derrotas.
- **Renovação:** três derrotas seguidas na liga fecham a porta. Se ninguém mais quiser o atleta, a liga atual oferece uma
  última chance de duas lutas. A carreira nunca fica sem saída.
- **Troca:** o atleta sai do ranking antigo, deixa o cinturão vago e entra na liga nova fora do top 15, na altura do OVR.
- **Saves antigos:** ganham um contrato com mais três lutas e as ligas que ainda não existiam quando a carreira começou.

## Resultado detalhado (v0.3.2)

Quem escolhe o resultado define também o método, o golpe da finalização, o round, o tempo e o tipo de decisão. A narração
conta exatamente esse final. Luta sem resultado (NC) entra no cartel à parte e não mexe na posição nem no OVR.

## Limitações conhecidas
- Só UFC, PFL, ONE e KSW têm elenco nos dados, então só eles fazem eventos, além da liga regional fictícia.
- Sem lesões nem aposentadorias, e só o atleta do jogador troca de liga: o resto do elenco não muda.
- Resultados de eventos ficam guardados por um ano; os cartéis nunca se perdem.
- A Wikipédia é editada por voluntários: erros da página passam para o catálogo. Quatro ranqueados do PFL sem cartel
  na página ficaram de fora.
- Cage Warriors, LFA e Jungle Fight só têm a lista de campeões na fonte, sem elenco; Oktagon não tem página.
- O save está na versão 5. Saves das versões 1 a 4 são convertidos ao abrir: tudo o que foi jogado
  fica. Vindo da versão 1, a luta marcada é trocada por outra e os demais atletas começam a lutar a partir daquela data. O original só é trocado na jogada seguinte.
