# Luta jogável

## Partes

| Pasta | Papel |
| --- | --- |
| `src/domain/combat/` | Regras puras: golpes, distância, energia, chão, finalização, juízes e o canto do computador |
| `src/features/combat/render/` | Cena em Three.js: corpos, poses, arena, luz, torcida, câmera. Só lê o estado, nunca decide nada |
| `src/features/combat/session.ts` | Laço da luta: comandos → motor → cena → som |
| `src/features/combat/*.tsx` | Placar, intervalo, pausa, toque e resultado |

- O motor anda em passos fixos de 1/60 s. O mesmo começo com os mesmos comandos dá sempre o mesmo fim.
- O OVR define o nível dos dois lutadores. A arte marcial de origem só redistribui pontos. O estilo dos atletas
  reais é uma variação sorteada pelo jogo, sempre igual para o mesmo atleta; não é dado da fonte.
- O resultado entra na carreira como `origin: 'played'`, com método, round, tempo e papeletas. Sair no meio não grava nada.
- O Three.js e os modelos só são baixados quando o jogador escolhe "Lutar".
- Se o aparelho não acompanha, a cena desliga brilhos e baixa a resolução. Sem WebGL 2, a tela avisa e oferece voltar.

## Corpos

`public/models/` é gerado por `scripts/fighters3d/bake.py` (Python com NumPy e Pillow) a partir dos dados do
[MakeHuman](http://www.makehumancommunity.org/): malha base, formas, peles e cabelos.

```bash
python3 -I scripts/fighters3d/bake.py <pasta makehuman/data> public/models
```

Licença: a comunidade MakeHuman distribui esses recursos hoje como CC0 1.0. A cópia usada veio do pacote
`makehuman-data` 1.1.1 do Ubuntu, de quando o projeto ainda os rotulava como AGPL 3.

O árbitro (`render/referee.ts`) usa o mesmo corpo masculino com um uniforme próprio. É só cena: quem encerra a luta é o motor.
No quintal não há árbitro.

Quem não tem modelagem própria usa um rosto sorteado, sempre o mesmo para o mesmo atleta. Da foto dele sai apenas o tom da
pele; altura e porte vêm da altura e da divisão.

## Impacto (v0.10.0)

`impact.ts` decide, a partir do acontecimento, quanto a tela sente: guarda, leve, pesado ou esmagador. Nada disso muda a luta.

- **Tempo:** golpe pesado trava por um instante; esmagador, grogue e queda por golpe correm devagar em seguida (`Tempo`).
- **Câmera:** tremida e zoom proporcionais (`FightCamera.kick`).
- **Tela** (`ImpactOverlay`): vermelho pelo lado de onde veio a pancada, ou por baixo no chute na perna; clarão claro quando o
  jogador acerta em cheio; vista fechando e sem cor enquanto está grogue.
- **Som e vibração:** arena abafada e batimento quando grogue; vibra o controle ou o celular, se o aparelho deixar.
- **Marcas** (`render/wounds.ts`): vermelhidão, inchaço, supercílio aberto e sangue do nariz, calculados no shader da pele. O
  sangue que pinga fica na lona até o fim.

Cuidados: no máximo um clarão a cada 0,35 s, por causa de pessoas sensíveis a luz piscando. Com movimento reduzido, não há
tremida, zoom, câmera lenta nem clarão.

### Atletas com modelagem própria (v0.9.0)

Os campeões e o top 5 de cada divisão do UFC, pelo ranking da data do catálogo, e o resto do top 15 (menos Regina Tarin, sem foto oficial para medir) têm rosto, cabelo, barba, físico e tatuagens
feitos um a um em `scripts/fighters3d`:

- Quem não tem foto de licença livre aparece nas telas num retrato do modelo: `scripts/portraits/render.mjs` e `pack.py`.
- `faces.json`: proporções do rosto, em pesos das formas do MakeHuman, e tom de pele. Foram medidos com um detector de pontos
  do rosto em fotos públicas; nenhuma foto, recorte ou textura de foto vai para o jogo.
- `looks_*.py`: corte, barba, sobrancelha, físico e tatuagens descritos à mão. `motifs.py` tem os desenhos das tatuagens, todos
  originais: lembram o estilo e o lugar de cada uma, sem copiar a arte.
- `paint_athletes.py` pinta tudo e grava `public/models/athletes.json` e duas imagens por atleta. No jogo, só as dos dois que vão
  lutar são baixadas.

```bash
python3 -I scripts/fighters3d/paint_athletes.py <pasta makehuman/data> public/models [ids...]
```

Cabelo curto e barba são cascas da pele com fios (`render/furShell.ts`); cabelo longo é a malha do MakeHuman refeita sobre o
crânio de cada um (`render/hairModel.ts`). Quem ainda não tem modelagem usa o rosto sorteado até ganhar o seu.

## Entradas

`entranceScript.ts` diz, para cada instante, onde cada um está e de onde a câmera olha; é puro e testado. `entrance.ts` passa
isso na tela com uma cópia da luta, sem mexer no motor. As pernas andam pela distância percorrida (`render/stride.ts`), para o
pé não patinar. Com movimento reduzido, a luta começa direto no gongo.

## Som

Tudo é sintetizado em `src/services/audio/arenaAudio.ts`. Não há arquivo de áudio.

## Golpes de risco e de espaço (v0.7.0)
- Os giratórios são os mais fortes, mas demoram, gastam muito fôlego e, no erro, deixam o lutador aberto por 0,38 s.
- O chute frontal machuca pouco e empurra para longe, mesmo na guarda.
- A cotovelada só sai colada.
- Por baixo, a cotovelada sai de qualquer posição e a pedalada só da guarda. Bater por baixo não zera a conta de golpes sem resposta do árbitro.
- Cada golpe de `moves.ts` precisa de um botão em `controls.ts`; um teste confere isso.

## Clinch (v0.8.0)
- Regras em `src/domain/combat/clinch.ts`. Um lado segura (`holder`) e o outro está preso; os dois andam como um corpo só.
- Quem segura prensa na grade, dá joelhada na cabeça, arremessa (cai na meia-guarda ou na montada) e solta quando quer.
- Quem está preso bate, tenta inverter ou sair. De costas na grade fica mais difícil e gasta mais fôlego.
- Inverter na grade gira os dois, e quem estava preso passa a prensar.
- Segurar conta como controle para os juízes, em dobro na grade. Seis segundos sem golpe, e o árbitro separa.
