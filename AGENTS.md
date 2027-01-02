# AGENTS.md — MMA

## 1. Missão e escopo
- Projeto original chamado **MMA**. Único modo: carreira individual de atleta.
- Criar uma história esportiva persistente, rejogável, com escolhas e progressão dentro de um universo de MMA.
- Referências conceituais do proprietário: New Star Soccer, carreiras de UFC 4/5, Copeiro e seu projeto https://github.com/trevizanrafael/3ss.
- UFC 5 é referência de atmosfera esportiva premium, não modelo para reprodução de interface, artes, logo, fontes proprietárias, sons ou assets. Desenvolva identidade própria.
- Leia ROADMAP.md antes de mudar o escopo. Execute somente a fase ou tarefa expressamente autorizada. A fase 4 (luta jogável em 3D) foi autorizada em 01/01/2027.
- Não implemente treino, fama, fãs, multiplayer, loja ou contas sem autorização.
- Registro de dados reais é separado de ficção; nunca apresente outcomes simulados como fatos reais.

## 2. Plataforma e stack proposta
- GitHub Pages, SPA estática, sem servidor de runtime, sem banco remoto obrigatório, sem login.
- TypeScript strict, Vite, React, CSS Modules ou CSS modular com tokens. Preferir APIs nativas e poucas dependências.
- Node LTS fixado em .nvmrc e lockfile versionado. Use npm ci no CI.
- Vitest para domínio; Playwright para fluxos reais quando possível.
- Hash routing ou navegação equivalente compatível com subdiretório de Pages e recarga direta.
- Use BASE_URL para assets e caminhos dinâmicos; sem URLs absolutas que quebrem em /MMA/.
- Nenhuma dependência pesada de UI. O motor 3D da luta é carregado só quando ela começa.
- Tudo deve funcionar com teclado, mouse, touch e gamepad (Gamepad API onde suportada).

## 3. Engenharia obrigatória
- Máximo de 300 linhas físicas por arquivo produzido manualmente, inclusive TS/TSX/CSS/testes/docs/workflows; alvo 50–150 linhas.
- Exceção explícita: arquivos gerados automaticamente (lockfile, build, snapshots/datasets gerados, assets binários). Não editar nem inflar arquivos para simular conformidade.
- CI deve contar linhas dos arquivos rastreados de autoria manual com lista de exclusões específica.
- Função/pasta/componente com responsabilidade clara. Não crie God components, God services, arquivos utils genéricos ou barrel exports circulares.
- Separar engine de simulação pura, persistência, integrações, visual e input. A engine não importa React nem browser APIs.
- Sem any indiscriminado, números mágicos, efeitos colaterais ocultos ou duplicação de regras.
- Datas de jogo em YYYY-MM-DD, avançadas por dias inteiros, independentes da hora real e do fuso.
- RNG injetável e semeável; registrar semente/resultado para reproduzir simulações em testes.
- IDs internos estáveis, não nomes como chave primária. Carreira sempre referencia IDs locais normalizados.
- Cada feature tem testes do comportamento crítico e tipos públicos enxutos.
- Não adicionar dependência quando solução simples nativa atende; justificar nova dependência relevante.
- Não deixar TODO crítico, ação morta sem aviso ou funcionalidade fingindo operar.

## 4. Estrutura
- src/app/: bootstrap, providers e rotas.
- src/ui/: primitivas e componentes compartilhados.
- src/styles/: tokens, resets e estilos globais.
- src/features/: home, career, roster, rankings, events, fights, creation, settings; cada feature com componentes, hooks e testes próprios.
- src/domain/: fighter, world, organization, fight, ranking, contracts, calendar, career; apenas modelos e regras de negócio.
- src/services/providers/: interfaces e adaptadores de dados, normalização e fallback.
- src/services/storage/: saves, versões, migração, backup e repositórios.
- src/input/: teclado, mouse/touch e gamepad, ações semânticas/foco.
- src/assets/: marca e assets próprios.
- public/data/: snapshots públicos normalizados e autorizados.
- scripts/: validação, atualização de catálogo, verificação de limites.
- tests/: integração e e2e.
- .github/workflows/: CI, publicação e atualização de dados.
- docs/: decisões técnicas e design (não duplicar regra central deste arquivo).

## 5. UX, visual e controles
- Marca MMA em SVG original, favicon vetorial, sistema visual próprio, contraste forte, tipografia aberta com licenças registradas.
- Direção: arena escura, painéis editoriais e hierarquia de transmissão esportiva, acento energético original; design aprovado na fase 1.
- Não copie tela, grade, HUD, transição, menu ou marca do UFC 5 de maneira indistinguível.
- Layout responsivo de verdade, desktop e celular retrato/paisagem; sem hover como única interação.
- Keyboard: Tab/Shift+Tab, setas ou WASD em menus, Enter confirma, Escape volta.
- Gamepad: d-pad/analógico navegam, botão sul confirma, botão leste volta; detectar conexão, debounce e deadzone.
- Mouse e toque devem acionar as mesmas ações. Foco visível, sem armadilhas; não sequestrar teclado em campos de texto.
- Navegação centralizada em ações semânticas (navigate, confirm, back, etc.), com prompts atualizados conforme input recente.
- Preferir botões semânticos, acessibilidade, contraste, reduced-motion, imagens com fallback.
- Textos de interface em pt-BR na primeira versão; rótulos esportivos em inglês quando fizer sentido. Externalizar strings se possível.
- Tela indisponível só aparece quando útil e deve declarar 'Em breve'; não dar falsa sensação de recurso ativo.

## 6. Dados esportivos e licenças
- Não depender de scraper não autorizado, endpoint interno, bypass anti-bot ou proxy CORS público.
- Provar fonte, licença, cobertura, rate limit, autenticação, CORS e autorização de republicação antes da integração.
- Fotos e logos somente licenciados/autorizados; placeholder original caso indisponíveis.
- Provedor autenticado consulta por GitHub Actions usando Secrets, exclusivamente se redistribuição do snapshot for permitida.
- Chave nunca no código, localStorage, bundle, VITE_* exposto, log ou artefato público.
- Catálogo estático versionado com source, fetchedAt, datasetVersion, coverage e IDs externos.
- Não afirmar que há API oficial aberta/gratuita sem confirmar; documentar lacunas.
- Distinguir fonte real, fixture demo, resultado simulado e organização fictícia por metadados e UI.
- Snapshot inválido ou erro de fetch não substitui o último válido. Prover fallback demo se nenhuma fonte liberada.
- Carreira usa uma cópia lógica do universo inicial congelado; atualização do mundo real não sobrescreve ranking, cartel ou contratos simulados.
- Não replicar páginas de UFC/Sherdog/Tapology; integrar dados apenas por meios autorizados.
- Para geografia: dataset licenciado por país/estado carregado sob demanda, IDs estáveis e alternativa manual para ausência de subdivisão/cidade.

## 7. Saves e segurança
- localStorage para preferências, ponteiro de save ativo, metadados pequenos.
- IndexedDB como banco local assíncrono de carreiras, histórico, mundos simulados e blobs (logo de academia).
- Namespace próprio mma: para evitar colisões com outros projetos na mesma origem GitHub Pages.
- Save schemaVersion, datasetVersion, saveId, updatedAt, gameDate e seed; migrações versionadas e não destrutivas.
- Autosave transacional após ação relevante; resultado/avanço de data deve ser idempotente e não duplicar por clique duplo.
- Múltiplos slots, exportação/importação JSON validada, backup antes de migração, confirmação para excluir/resetar.
- Validar tamanho, MIME e decodificar logo raster local com limites; não renderizar SVG arbitrário/HTML de usuário.
- Tratar quota, armazenamento indisponível, importação malformada e dados corrompidos sem apagar save válido.
- Não prometer sincronização entre dispositivos: usar exportar/importar. Não enviar dados do usuário para fora sem solicitação.
- Não usar dados reais do usuário para popular fixtures.

## 8. Motor de carreira
- Separar calendário, eventos, resultados, rankings, contratos e simulação de combate.
- Uma luta tem IDs de atleta/oponente, organização, data, categoria, rounds, status, método e resultado.
- Resultado manual ou simulado usa o mesmo reducer/transação e validação.
- Resultados possíveis: vitória, derrota, empate; apoiar no contest quando previsto. Não contar duas vezes.
- Métodos: KO, TKO, decisão (unânime/dividida/majoritária quando aplicável), submissão/técnica, empate, DQ, NC.
- Submissão pode ter detalhe armbar/chave de braço, triângulo, mata-leão, guilhotina, kimura etc. sem obrigar detalhe incompatível.
- OVR é valor de jogo, transparente como estimativa fictícia. Probabilidade é do simulador, nunca previsão real.
- Acontecimentos de NPCs, se ativados, devem respeitar calendário e categoria. Atualizar ranking por regra documentada, não por mera troca arbitrária de posições.
- Não exibir treinos/fama/fãs como sistemas funcionais antes de autorização.

## 9. Git, CI/CD e entrega
- Branch de produção: main. Cada push em main dispara testes/build/deploy por GitHub Actions.
- Pull requests executam npm ci, lint, typecheck, limite de linhas, testes e build. E2E quando configurado.
- Deploy somente após checks passarem; permissões mínimas de Pages e OIDC, concurrency de deploy.
- Configurar Settings > Pages > Source = GitHub Actions, conforme acesso do proprietário.
- Use artefato dist e ações oficiais de Pages com versões fixadas/verificadas. Não publicar chave ou arquivo .env.
- Workflow separado opcional para atualizar catálogo via schedule/workflow_dispatch; sem regressão nem conflito com deploy.
- Alterações pequenas, commits claros (feat/fix/refactor/test/docs/chore). Não fazer force push.
- Autoria: todo commit sai só no nome do proprietário, sem rodapé de coautoria nem link de sessão de IA. Em máquina nova,
  configurar neste repositório, antes do primeiro commit:
  `git config user.name "Rafael Moraes Trevizan"` e
  `git config user.email "184450057+trevizanrafael@users.noreply.github.com"`.
- Commitar com `TZ=America/Sao_Paulo`, para o commit contar no dia certo do proprietário no GitHub.
- Meta do proprietário para 2027: um commit por dia, com mudança de verdade. Sem commit vazio nem data alterada.
- Não criar commit/push/deploy sem autorização ou alegar sucesso sem logs verificáveis.
- Antes de entregar: mostrar arquivos modificados, checks executados, problemas conhecidos e próxima ação.

## 10. Definition of Done
- Implementação restrita à fase autorizada; funcionamento real das ações liberadas.
- Sem erros de console críticos, rotas quebradas, assets faltantes ou layout cortado no mobile.
- Testes de domínio e fluxo de save relevantes; gamepad validado ou limitação explícita.
- Build estático reproduzível com npm ci; links/paths funcionam em /MMA/.
- Testar refresh, novo save, reabertura e erros de dados conforme fase.
- Atualizar README/ROADMAP status somente após verificação. Registrar decisões/limitações e direitos de assets.
