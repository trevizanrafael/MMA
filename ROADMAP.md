# MMA — Roadmap do projeto (fases 1–3)

## Visão
Criar uma carreira esportiva individual rejogável, com escolhas, resultados, cartel e evolução dentro de um mundo de MMA. A história deve importar mais que uma partida isolada. O projeto é independente; as referências do usuário são New Star Soccer, UFC 4/5, Copeiro e seu próprio 3ss. Não copiar a interface ou assets de outros jogos. O nome do jogo é simplesmente MMA.

## Escopo global
- GitHub Pages; um único modo, carreira; web responsiva; touch, teclado, mouse e controle.
- TypeScript, Vite, React e CSS modular; sem engine 3D nas fases iniciais.
- Cada push a main aciona CI e publicação após validação.
- localStorage para dados leves; IndexedDB para saves estruturados e logos. Sem servidor obrigatório.
- 300 linhas por arquivo manual; arquitetura, padrões e exceções em AGENTS.md.
- Idioma inicial recomendado: pt-BR. Idioma, OVR e identidade final sujeitos à aprovação.
- Data real de obtenção de catálogo é distinta da data simulada da carreira.

## Fase 1 — Fundação visual e técnica (v0.1)
**Status:** concluída; visual aprovado pelo proprietário em 29/12/2026. Pendente: teste com controle físico.

Objetivo: aprovar a sensação e identidade do jogo antes de implementar carreira.

### F1.1 Infraestrutura
- Novo repositório MMA (não modificar o 3ss).
- Configurar desenvolvimento local, scripts lint/test/typecheck/build/check:lines, CI e Pages.
- Estruturar rotas estáticas compatíveis com Pages e navegação centralizada por ações.
- Criar separação de domínio, serviços, input, recursos e UI.

### F1.2 Identidade original
- Logotipo MMA próprio em SVG; favicon SVG; variantes claro/escuro e aplicação monocromática.
- Direção visual esportiva premium: arena escura, contraste, hierarquia dramática, tipografia esportiva aberta e acento escolhido com usuário (proposta inicial: verde-lima elétrico).
- Tokens de fundo/texto/estado/spacing/radius/tipografia, biblioteca de botões, cards, chips, tabela, menu, tabs e modais.
- Não usar conteúdo retirado do UFC 5 ou reprodução das telas originais.
- Homepage com logo e entrada principal Modo Carreira. Configurações e créditos apenas como funções auxiliares.
- Tela de carreira em prévia: agenda, próximo combate, cartel, ranking, organizações e perfil com dados de demonstração sinalizados.
- Mostrar lacunas úteis como Em breve, não inserir excesso de conteúdo decorativo nem sugerir sistemas ativos.
- Estados: vazio, loading, erro, indisponível, focado, selecionado e confirmação.

### F1.3 Interação e aprovação
- Navegação mouse/toque, teclado e controle via Gamepad API (quando suportado).
- Testar desktop 1440x900, celular 390x844 e celular paisagem; foco, navegação, sem scroll horizontal involuntário.
- Configuração salva localmente; sem simulação ou criação de atleta.
- Entregar link de Pages, screenshots e versão v0.1 após checks passarem.
**Aceite:** layout validado pelo usuário, SVGs próprios, todos os controles liberados funcionais, prévias explicitamente marcadas. Não avançar sem autorização.

## Fase 2 — Calendário, ranking UFC e simulação inicial (v0.2)
**Status:** concluída; aprovada pelo proprietário em 29/12/2026. Fonte de dados e regras em docs/data.md.

Objetivo: primeira carreira de teste persistente, ainda sem criação de personagem.

### F2.1 Prova de dados antes de integrar
- Comparar fornecedores: Sportradar API MMA (ranking, perfis, UFC; autenticação), SportsDataIO MMA (perfis UFC; autenticação; confirmar ranking, cobertura atual e imagens), fonte autorizada adicional.
- Verificar custo, limites, cobertura de divisão, fotos, logos, IDs estáveis, CORS, termos e direito de redistribuição.
- Não foi confirmada uma API oficial UFC aberta e gratuita que ofereça tudo. Não contratar qualquer fornecedor sem aval.
- Prototipar provider com fixture demo explícita. Avançar com dados reais apenas se fonte autorizada estiver disponível.
- Se token necessário, GitHub Actions obtém dados autorizados e gera JSON público somente se a licença permite. Se não, não publicar esse catálogo.
- Separar a atualização do catálogo de cada commit de código. Agendamento sugerido diário, sujeito à frequência permitida e orçamento.
- Catálogo mínimo: Fighter (id, fontes externas, nome, nickname opcional, categoria, nacionalidade, stance opcional, cartel real opcional, imagem autorizada opcional, OVR estimado); rankings (organização, categoria, campeão, posição, data de referência).
- Dataset versionado, proveniência e estado de última atualização. Placeholder para imagem ausente e fallback demo.
- Não inferir estatísticas desconhecidas como reais.

### F2.2 Universo inicial
- Iniciar cenário UFC com atleta de teste escolhido em lista autorizada ou personagem demo (sem formulário de personalização).
- Criar snapshot por carreira; rankings e cartel reais servem como ponto de partida, não como estado ao vivo de uma carreira existente.
- Calendário com data inicial, avançar um dia, próximo evento e lista de lutas.
- Mostrar divisão, ranking, perfil do atleta, oponente e estados do evento. Datas em YYYY-MM-DD.

### F2.3 Luta inicial
- Duas opções: escolher manualmente vitória/derrota (empate se pertinente) ou simular por probabilidade.
- OVR simples 0–100; valor transparente e separado de campos reais. Fórmula inicial proposta: P(A) = 1/(1+10^((OVR_B-OVR_A)/25)). OVR idêntico => 50%; sorteio reproduzível por seed.
- Mostrar probabilidade antes de simular. Nada de odds de apostas nem alegação de previsão esportiva.
- Decisão do resultado fecha evento, atualiza cartel e registro, e altera ranking simulado por regra simples documentada.
- Não implementar métodos detalhados obrigatórios até fase 3; aceitar resultado simples nesta fase.
- Prevenir aplicação dupla, validar categoria, impedir reprocessamento e preservar histórico.
- NPCs: infraestrutura para eventos; simular card/rounds detalhados não é requisito desta versão.

### F2.4 Persistência
- Save versionado, autosave após avanço/resultado, reabertura idêntica, slots, exportar/importar.
- Histórico de lutas com origem manual ou simulada e semente.
- Testar falha de rede, catálogo antigo, indisponibilidade de imagem, importação inválida, cliques duplos e migração.
**Aceite:** iniciar carreira de teste, avançar calendário, ver oponente, registrar resultado manual ou por OVR, consultar ranking/cartel atualizados, fechar e reabrir sem perda. Não há treino, criação customizada, fama ou combate jogável.

## Fase 3 — Criação de atleta e ascensão entre organizações (v0.3)
Objetivo: começar de baixo, construir cartel e ganhar oportunidades em várias promoções.

**Plano aprovado em 29/12/2026**, em três entregas:
- **v0.3.0:** criador de atleta, fundo de quintal, entrada na liga regional fictícia e OVR que muda com os resultados.
  Aprovada em 29/12/2026.
- **v0.3.1:** KSW com elenco real, propostas, contratos e troca de liga. Sai em partes:
  [x] KSW; [x] ligas novas nas carreiras antigas; [x] propostas; [x] contratos; [x] troca de liga e trajetória.
  O Rizin saiu do plano em 01/01/2027, por decisão do proprietário: não entram mais organizações.
- **v0.3.2:** [x] resultado detalhado (método, round e tempo), com desclassificação e NC.

Decisões: Cage Warriors, LFA e Jungle Fight ficam de fora enquanto só houver a lista de campeões; idade, categoria e base
entram na criação; o jogador pode usar uma foto própria, que fica só no navegador.

### F3.1 Criador de atleta
- Nome, sobrenome, nickname de MMA.
- País, estado/província, cidade de origem ou local de luta; ordem dependente país→estado→cidade e busca textual.
- Destro/canhoto; academia e upload opcional da logo.
- Proposta complementar para lógica esportiva, sujeita a aprovação: idade inicial, categoria de peso, divisão e base de luta (boxe, judô, BJJ, wrestling etc.). Sem atributos treináveis nesta fase.
- OVR inicial fixo ou regra documentada balanceada; sem treino/evolução por treino.
- Dataset geográfico autorizado em JSON fragmentado por país/estado, carregado sob demanda, sem API obrigatória; entrada livre se não existir registro adequado.
- Logo raster validada, comprimida e salva em IndexedDB. Sem upload externo.
- Não personalizar aparência, cabelo ou rosto; avatar/silhueta original.
- Validação e prévia do cartão de atleta; salvar perfil com IDs próprios.

### F3.2 Prólogo: Backyard Fight
- Manager fictício apresenta oportunidade aleatória de combate em cenário original de fundo de quintal.
- Tela com ilustração/arte licenciada, nome do oponente, local, data, OVR e mensagem do manager; sem 3D.
- Oponente compatível com categoria, gerado ou escolhido de pool fictício; resultado livre/simulado igual à fase 2.
- Registrar vitória, derrota, empate ou NC conforme regra; prólogo não força vitória.
- Uma derrota não encerra automaticamente a carreira: criar alternativa de nova oportunidade.
- Separar cartel amador, lutas informais e profissional quando aplicável. Backyard não se apresenta como cartel profissional oficial.
- Transição narrativa para busca de primeira promoção.

### F3.3 Resultados detalhados
- Resultado e método independentes, validados: vitória/derrota, empate, NC.
- KO, TKO, submissão (verbal/tap/técnica conforme categoria de método), decisão unânime/dividida/majoritária, DQ e demais métodos suportados.
- Submissões: armbar, triângulo, mata-leão, guilhotina, kimura, americana e outras; lista extensível por IDs.
- Round/tempo quando aplicável, ou campo de decisão sem falso tempo de finalização.
- O método escolhido deve ser consistente com o resultado; ambos os atletas recebem atualização simétrica do cartel do jogo quando apropriado.

### F3.4 Organizações e universo
- Modelo Organization: id, nome, região, nível, divisões, capacidade/roster, ranking, logo autorizada e regras de contrato.
- Adaptadores de fornecedores autorizados para dados de organizações e atletas.
- UFC, ONE Championship e Cage Warriors são promoções reais desejadas, condicionadas à cobertura/licença; incluir outras onde possível.
- Sherdog e Tapology são referências de dados; confirmar acesso autorizado antes de implementar. Não usar scraping proibido nem inventar endpoints.
- Quando sem cobertura, usar promoções e lutadores fictícios claramente identificados, com logos originais.
- Ranking inicial por divisão: real quando disponível/licenciado; rankings simulados explicitamente distintos, nunca atribuir inventado à fonte real.
- Carreira pode seguir em organizações alternativas sem obrigar UFC como destino final.
- Proposta de progressão: convites e contratos com base em cartel, adversários derrotados, posição, categoria e organização; objetivos transparentes, sem fama/fãs.
- Contratos mínimos: organização, status, início, número de lutas, término, propostas aceitas/recusadas. Sem inventar termos de contratos reais.
- Possibilidade de renovar, trocar de liga ou receber convite superior; validar elegibilidade e registrar trajetória.
- Simular eventos selecionados de NPCs para movimentar rankings, mantendo resultado consistente com calendário e categoria.

### F3.5 Verificação
- Criar atleta, escolher cidade e logo, receber oferta Backyard, registrar resultado detalhado, entrar em organização, evoluir no ranking, receber/recusar contrato, migrar de promoção, salvar e restaurar.
- Exercitar perda inicial, empate, NC, erro do provider, logo inválida, dados ausentes, ranking completo e categoria vazia.
- Carreiras criadas na fase 2 migram quando possível; nenhum save sobrescrito por atualização de dataset.
**Aceite:** carreira personalizada com trajetória completa de entrada e progressão entre promoções, sem necessidade de servidor, sem treino/fama/fãs ou controle de combate.

## Fase 4 — A luta jogável (v0.4)
Autorizada pelo proprietário em 01/01/2027, junto com a modelagem 3D dos lutadores.

- **v0.4.0:** opção "Lutar" no dia da luta e no quintal. Golpes, defesa, quedas, chão, finalização por setas, três juízes,
  três dificuldades e três durações de round. Teclado, controle e toque. Arena e quintal em 3D. Ver [docs/combat.md](docs/combat.md).
- **v0.4.1:** acabamento dos corpos, luvas e luz; luta cobrindo a janela inteira; 36 históricos de atletas do KSW.
- **v0.4.2:** replay do nocaute em câmera lenta, de outro ângulo, que dá para pular.
- **v0.4.3:** o adversário não para mais no meio do round esperando um golpe que não alcança.
- **v0.5.0:** árbitro em cena, que acompanha a luta, agacha no chão e encerra; luz de preenchimento nos corpos.
- **v0.6.0:** entradas em 3D na arena e no quintal, com música própria, encarada e opção de pular. Corrige a luta jogada no quintal, que não abria.
- **v0.7.0:** nove golpes novos (frontal, rodados, cotoveladas, arremesso, joelhada no chão, pedalada) e a saída para voltar em pé.
- **v0.8.0:** clinch: agarrar, prensar na grade, bater colado, arremessar, inverter e soltar. Comandos em abas.
- **v0.9.0:** modelagem própria dos campeões e do top 5 de cada divisão do UFC; cabelo e barba com volume para todos.
- **v0.10.0:** impacto dos golpes: tela vermelha do lado da pancada, tremida, zoom, câmera lenta, visão de grogue, vibração, som
  abafado, marcas no corpo e sangue na lona.
- **v0.11.0:** identidade por organização: cores, palco, painel de LED, grade e lona de cada liga, e um cinturão desenhado para
  cada uma, mais o BMF. O campeão entra com ele na cintura. Modelagem própria de mais 24 atletas do top 15.
- **v0.12.0:** mais 34 atletas do top 15 com modelagem própria (122 no total), dreads, e o vencedor comemora com o cinturão na cintura.
- **v0.13.0:** top 15 do UFC completo, com 172 atletas modelados (falta só Regina Tarin, sem foto oficial para medir). Retrato em 3D no
  lugar da silhueta para quem não tem foto livre, uniforme feminino novo e olhar mais concentrado.
- **Depois:** a definir com o proprietário.

Treino, fama, fãs, multiplayer, loja e contas continuam fora até nova autorização.

## Arquitetura de dados
FighterCatalog → normalização/adaptadores → WorldSnapshot → CareerEngine → SaveRepository → UI.
Dados públicos normalizados: public/data/manifest.json e shards por promoção/divisão.
Estado privado: IndexedDB; preferências em localStorage. A atualização do catálogo só afeta novas carreiras por padrão.
Sem sincronização automática de dispositivos. Exportação/importação é o mecanismo de portabilidade.

## CI/CD
- PR: npm ci → lint → typecheck → check:lines → test → build (e E2E aplicável).
- push main: mesmos checks → gerar dist → upload-pages-artifact → deploy-pages.
- Pages: Settings → Pages → GitHub Actions. URL confirmada: https://trevizanrafael.github.io/MMA/ (em minúsculas dá 404).
- Workflow opcional data-refresh por cron/manual separado, com Secrets e permissões mínimas.
- Armazenar último snapshot válido e publicar só dados permitidos; manter rastreabilidade de data, versão e origem.
- Nada de serviço runtime obrigatório ou banco de dados remoto.

## Fontes técnicas consultadas (29/12/2026)
- GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages
- Custom workflows: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- IndexedDB: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- Quotas: https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- Gamepad API: https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API
- Sportradar MMA: https://developer.sportradar.com/mma/reference/mma-overview
- SportsDataIO MMA: https://sportsdata.io/developers/api-documentation/mma
- Tapology (acesso autorizado a confirmar): https://www.tapology.com/api
- Sherdog terms: https://www.sherdog.com/app-terms/terms-of-use/all/all/ufc/all/pfl
- Countries States Cities: https://github.com/dr5hn/countries-states-cities-database (ODbL e avisos de origem a validar).
- Claude Code: https://code.claude.com/docs/en/how-claude-code-works
- Projeto anterior do dono (referência contextual, código não auditado): https://github.com/trevizanrafael/3ss
