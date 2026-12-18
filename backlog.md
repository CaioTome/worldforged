# Backlog — Worldforged

Este documento consolida o comparativo técnico entre **`pip-boy`** (versão mais atual da engine) e **`stargazer-ptbr`** (versão base em PT-BR), registra as decisões de design intencionais de cada cenário e define o roadmap para unificar **Starforged**, **Wasteforged (Pip-Boy)** e **Eberron** em um único PWA multi-modo.

---

## 1. Comparativo e Decisões de Design (`pip-boy` vs. `stargazer-ptbr` vs. `eberron`)

### 1.1 O que o `pip-boy` tem de mais atual (base para a engine do `worldforged`)

- **Catálogo completo de ativos (`dataforged`):** **148 ativos** no `pip-boy` contra **109** no `stargazer-ptbr` (+39 ativos de ***Sundered Isles*** e extensões: 2 *Command Vehicles*, 31 *Modules*, 12 *Support Vehicles*, 71 *Paths*, 20 *Companions*, 12 *Deeds*).
- **Combate atualizado (`components/Combat/`):** o painel de combate do `pip-boy` é a versão mais madura e **deve ser adotado como o combate unificado dos 3 modos** (apenas condicionando o movimento de sofrer contaminação/radiação aos modos que usam `HazardTrack` e trocando cores fixas `--pip-phosphor` por `var(--q-primary)`).
- **Sistema de Facções e Reputação:** `FactionReputation.vue` + evolução de `Faction.vue` (reaproveitável diretamente em Eberron e opcionalmente em Starforged).
- **Novas trilhas e recursos:**
  - `ContaminationTrack.vue` (radiação/contaminação — generalizável como `HazardTrack` para *Mournland*/corrupção em Eberron).
  - `ScrapLedger.vue` (livro-razão de sucata/recursos — generalizável como `ResourceLedger` para Galifars & Dragonshards em Eberron).
- **Sistema de temas expandido (`lib/theme.ts`):** suporte a temas claros e escuros (`Dark` do Quasar), cor `hazard` e múltiplos presets.
- **Página de Rádio (`pages/Radio.vue`):** módulo diegético do modo Wasteforged/Pip-Boy.
- **Polimento de UI:** melhorias em `Stats/`, `Assets/`, `Journal/`, `Relationship.vue` e `PipIcon.vue`.

### 1.2 Cortes intencionais no `pip-boy` vs. o que volta apenas no modo `Starforged`

Nem tudo que saiu do `stargazer-ptbr` foi "perdido" — vários cortes foram decisões deliberadas de design que devem ser respeitadas por modo:

| Funcionalidade | Decisão por Modo | Ação no `worldforged` |
| :--- | :--- | :--- |
| **Verdades de Campanha (`Truth.vue`)** | **Apenas `starforged`**. Não faz sentido em cenários canônicos já estabelecidos como **Fallout (`wasteforged`)** nem **Eberron (`eberron`)**. | Resgatar `Truth.vue` do `stargazer-ptbr` e exibi-lo em `Campaign.vue` **somente** quando `mode.features.truths === true` (`starforged`). |
| **Combate (`Combat/`)** | **Unificado nos 3 modos** usando a versão nova do `pip-boy`. | Manter o `Combat/` do `pip-boy` para Starforged, Wasteforged e Eberron (ocultando o botão/movimento de radiação quando `hazardTrack` estiver desligado). |
| **Mapa / Aba Setores (`Sector`)** | **3 abordagens distintas por modo** (ver seção 1.3 abaixo). | Selecionar o componente de mapa dinamicamente conforme `mode.mapType`. |
| **Botão "Gerar Sistema Estelar" (`generateStarSystem`)** | **Remover de vez** (mesmo no modo `starforged`). | Ao resgatar `Cell.vue` do `stargazer-ptbr` para o modo `starforged`, remover o botão `sector.generateStarSystem` e a função `generateSystem()`, mantendo apenas a adição/geração individual por tipo de objeto. |
| **Cards de objetos espaciais (`SStarship.vue` e demais `S*.vue`)** | **Refatorar UI no modo `starforged`**. No `stargazer-ptbr`, linhas com `no-wrap` espremiam 3 a 4 campos + botões na mesma linha (especialmente em **Nave Estelar** e **NPC**), deixando os textos pequenos demais para leitura confortável. | Refatorar todos os `S*.vue` para grid responsivo (`col-12 col-sm-6` para campos curtos — máx. 2 por linha — e `col-12` largura total com `autogrow` para descrições/oráculos longos, além de trocar `standout="bg-blue-grey"` por `outlined`). |
| **Temas clássicos (`nord`, `amber`, `emerald`, `highContrast`)** | Presets padrão do modo **`starforged`**. | Restaurar no catálogo de temas do modo `starforged`. |
| **Navegação & Seletor de Idioma (`MainLayout.vue`)** | `wasteforged` usa as 5 abas diegéticas do Pip-Boy (`STAT / INV / DATA / MAP / RADIO`); `starforged` e `eberron` usam a barra clássica de abas + seletor `PT / EN`. | Tornar o cabeçalho/rodapé de `MainLayout.vue` orientado por `mode.navLayout` (`'pipboy' | 'classic'`) e restaurar o toggle de idioma `en-US` / `pt-BR`. |
| **Suíte E2E (`e2e/`), `verify-pr.sh` e `CONTRIBUTING.md`** | Infraestrutura do repositório. | Resgatar do `stargazer-ptbr` e atualizar para cobrir os 3 modos. |

### 1.3 Arquitetura de Mapas nos 3 Modos (`mode.mapType`)

1. **`starforged` (`'starforged-hex'`):**
   - Mapa hexagonal espacial (`HexMap.vue` + `colours.ts`) + modal/lista de células com objetos espaciais (`SStar`, `SPlanet`, `SSettlement`, `SStarship`, `SNPC`, `SCreature`, `SDerelict`, `SVault`, `SSighting` e ganchos de missão).
   - **Sem** o botão "Gerar Sistema Estelar" e com **UI refatorada** nos cards (`SStarship.vue` etc.) para leitura ampla e confortável.
2. **`wasteforged` (`'annotation-hex'`):**
   - Mapa hexagonal simplificado do `pip-boy` (`HexMap.vue` + `CellAnnotation.vue` + `FO4MarkerPicker.vue`), ideal para exploração de hexes com anotações livres e marcadores de Fallout 4.
3. **`eberron` (`'image-atlas'`):**
   - **Mapa de Imagem de RPG com Marcador Universal (`ImageAtlasMap.vue`)**: em vez de grid hexagonal procedural, carrega mapas ilustrados do cenário (ex.: *Khorvaire*, *Sharn*, *Xen'drik* ou mapas de cidades importados pelo jogador via arquivo/URL salvos localmente no IndexedDB).
   - Suporte a **pan & zoom** suave e **marcador universal** posicionado em coordenadas percentuais (`x%`, `y%`) sobre cidades, distritos, estações de Trem-Relâmpago, ruínas ou pontos de interesse (com título, categoria/ícone/cor, facção/região e notas pesquisáveis).

### 1.4 O que é necessário para o modo **Eberron**

1. **Sem Verdades de Campanha:** cenário canônico já estabelecido (`features.truths = false`).
2. **Mapa Atlas com Marcador Universal (`ImageAtlasMap.vue`):** suporte a múltiplos mapas por campanha (mapa continental + mapas de cidades como Sharn, Korth, Wroat, Stormreach), upload local offline-first no Dexie e marcadores universais clicáveis/filtráveis.
3. **Identidade visual e temas:** presets art-déco / noir / *magitech* (*Sharn Brass*, *Khorvaire Parchment*, *Mournland Mist*, *Silver Flame*) sem efeito CRT nem filtro verde fósforo.
4. **Curadoria + extensão de Ativos (*Assets*):**
   - Reaproveitar os 148 ativos do `dataforged` (especialmente veículos e módulos de *Sundered Isles* para Aeronaves Elementais / navios e caminhos compatíveis).
   - Adicionar ativos próprios de Eberron (*Marcas Dracônicas / Dragonmarks*, *Artífice*, *Forjado Bélico / Warforged*, *Aeronave Elemental*, *Agente de Casa*).
5. **Oráculos Temáticos:** Sharn (distritos, torres, encontros noir), Cinco Nações, Casas Marcadas, sindicatos (Boromar, Daask, Tyrants), Xen'drik, anomalias da Terra do Luto (*Mournland*) e nomes por cultura/espécie.
6. **Mecânicas reaproveitadas da engine (`pip-boy` generalizado):**
   - `FactionReputation` → Reputação com Casas Marcadas, Nações e Sindicatos.
   - `HazardTrack` (baseado em `ContaminationTrack`) → Exposição à Névoa do Luto / Corrupção Aberrante (opcional nas configurações).
   - `ResourceLedger` (baseado em `ScrapLedger`) → Galifars e Dragonshards (*Eberron*, *Siberys*, *Khyber*).

---

## 2. Roadmap & Tarefas

### Fase 0 — Fundação do Repositório
- [ ] Copiar `dataforged/` (com os 148 ativos) e `stargazer/` (renomeado para `app/`) a partir do `pip-boy`.
- [ ] Copiar `e2e/`, `verify-pr.sh` e `CONTRIBUTING.md` do `stargazer-ptbr`.
- [ ] Configurar `.github/workflows/pages.yml` com `PUBLIC_PATH: /worldforged/`.
- [ ] Renomear banco Dexie para `WorldforgedDB` (mantendo importação compatível com backups JSON de `StargazerDB` e `WasteforgedDB`).
- [ ] Atualizar metadados PWA (`manifest`, título e ícones do **Worldforged**).

### Fase 1 — Arquitetura Multi-Modo e Unificação de Layout/Combate
- [ ] Criar `app/src/modes/` com contrato `IModeDefinition` (`id`, `themes`, `defaultTheme`, `navLayout`, `mapType`, `features`, `i18nOverrides`, `loadModeData`).
- [ ] Adicionar `mode: 'starforged' | 'wasteforged' | 'eberron'` em `ICampaign` e no índice de campanhas (`IConfig.index`), inferindo automaticamente o modo ao importar JSONs antigos.
- [ ] Criar modal de **Nova Campanha** com seleção do modo (`Starforged`, `Wasteforged / Pip-Boy`, `Eberron`) e nome inicial.
- [ ] Reagir à troca de campanha ativa aplicando automaticamente tema, classes visuais (`crt` e filtro SVG fósforo restritos ao `wasteforged`), overrides de `vue-i18n` e layout de navegação (`pipboy` vs `classic` com toggle `PT / EN`).
- [ ] Desacoplar o `Combat/` do `pip-boy` para funcionar de forma limpa nos 3 modos (`var(--q-primary)` em vez de `--pip-phosphor`, e movimento `endureContamination` visível apenas quando `hazardTrack` estiver ativo).
- [ ] Generalizar widgets acoplados (`ContaminationTrack` → `HazardTrack`, `ScrapLedger` → `ResourceLedger`, `PipIcon` → `ModeIcon`).

### Fase 2 — Modo `Starforged` (Resgate + Refatoração da Aba Setores)
- [ ] Configurar `app/src/modes/starforged/` (`features.truths = true`, `mapType = 'starforged-hex'`, `navLayout = 'classic'`, temas `nord`, `amber`, `emerald`, `highContrast`).
- [ ] Resgatar `Truth.vue` e exibi-lo em `Campaign.vue` exclusivamente quando `features.truths === true` (junto com a opção de importar NPC do setor).
- [ ] Resgatar `lib/colours.ts` e os componentes espaciais do setor (`StarforgedSectorView.vue`, `StarforgedCell.vue` e `S*.vue`).
- [ ] **Remover** o botão e a função **"Gerar Sistema Estelar"** (`generateStarSystem`) de `StarforgedCell.vue`.
- [ ] **Refatorar a UI de `SStarship.vue` e todos os cards `S*.vue`** (`SPlanet`, `SSettlement`, `SNPC`, `SDerelict`, `SVault`, `SCreature`, `SStar`, `SSighting`):
  - [ ] Eliminar linhas `no-wrap` com múltiplos inputs espremidos.
  - [ ] Adotar grid responsivo confortável: linha superior apenas com Nome + botões de ação; campos curtos em `col-12 col-sm-6` (máx. 2 por linha); campos descritivos (`firstLook`, `initialContact`, `mission`, `description`, `notes`) em `col-12` largura total com `autogrow`.
  - [ ] Substituir `standout="bg-blue-grey text-white"` fixo por `outlined dense` compatível com qualquer tema.

### Fase 3 — Consolidação do Modo `Wasteforged (Pip-Boy)`
- [ ] Encapsular dados, ícones e componentes específicos de Fallout em `app/src/modes/wasteforged/` (`features.truths = false`, `mapType = 'annotation-hex'`, `navLayout = 'pipboy'`, `Radio.vue`, `OWasteforged.vue`, `OFallout4.vue`, `FO4Icons`).
- [ ] Garantir que tela de boot estilo terminal, scanlines CRT e filtro SVG `#pipboy-phosphor` só atuem no modo `wasteforged`.
- [ ] Validar compatibilidade total com saves exportados do `pip-boy`.

### Fase 4 — Construção do Modo `Eberron` e Mapa com Marcador Universal
- [ ] Configurar `app/src/modes/eberron/` (`features.truths = false`, `features.reputation = true`, `mapType = 'image-atlas'`, `navLayout = 'classic'`, temas *Sharn Brass*, *Khorvaire Parchment*, *Mournland Mist*, *Silver Flame*).
- [ ] Implementar **`ImageAtlasMap.vue`** (sistema de mapas de imagem de RPG para Eberron):
  - [ ] Suporte a múltiplos mapas por campanha (ex.: Khorvaire, Cidades como Sharn/Korth/Stormreach) via upload de imagem local (salva em tabela `atlasImages` no Dexie/IndexedDB para funcionar 100% offline) ou URL/mapa embutido.
  - [ ] Viewport interativo com **pan & zoom** (mouse wheel, arraste e botões `+ / - / reset`).
  - [ ] **Marcador Universal (`IAtlasPin`)** em coordenadas percentuais (`xPct`, `yPct`): clique para posicionar em cidades/locais, com título, categoria/ícone/cor (Cidade, Capital, Distrito/Torre, Trem-Relâmpago, Porto de Aeronave, Casa Marcada, Ruína/Luto, Missão, Ponto de Interesse), região/nação e notas.
  - [ ] Lista pesquisável e filtrável de marcadores abaixo do mapa com botão "Centralizar no mapa".
- [ ] Criar `eberron-oracles.json` (Sharn, Cinco Nações, Casas Marcadas, Sindicatos, Xen'drik, Terra do Luto, nomes) e `eberron-assets.json` (Marcas Dracônicas, Artífice, Forjado Bélico, Aeronave Elemental, Agente de Casa).
- [ ] Configurar `FactionReputation` (Casas Marcadas e Sindicatos), `ResourceLedger` (Galifars & Dragonshards) e `HazardTrack` opcional (Névoa do Luto).
- [ ] Adaptar overrides de i18n (`pt-BR` e `en-US`) para o vocabulário de Eberron.

### Fase 5 — Qualidade, Testes E2E e Transição
- [ ] Validar lazy-loading (`import()`) dos pacotes de cada modo no build de produção.
- [ ] Atualizar e rodar suíte `e2e/` e `yarn test:i18n` cobrindo os 3 modos (criação de campanha, troca automática de modo, combate unificado, cards largos de Nave Estelar no setor e marcador universal no mapa de Eberron).
- [ ] Publicar no GitHub Pages (`https://caiotome.github.io/worldforged/`) e apontar os repositórios antigos para o novo app unificado.
