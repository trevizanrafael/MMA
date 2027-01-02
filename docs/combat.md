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

Os rostos são genéricos e sorteados. Nenhum imita uma pessoa real. Da foto do atleta sai apenas o tom da pele;
altura e porte vêm da altura e da divisão dele.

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
