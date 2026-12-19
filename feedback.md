# Relatório Técnico de Auditoria de Qualidade (QA) e Produto — Worldforged

**Escopo auditado:** Repositório completo (`stargazer/`, `dataforged/`, `e2e/`, ativos estáticos e configurações PWA) confrontado com o documento oficial **`Sundered-Isles-Playkit.pdf`** (© 2024 Shawn Tomkin).  
**Objetivo:** Consolidar todas as falhas críticas, vazamentos de temas/CSS, inconsistências de regras/tradução, dados intrusos e melhorias de UX/UI para orientar o ciclo de correção e padronização do **Worldforged** (`starforged`, `wasteforged` e `eberron`).

---

## Sumário Executivo das Decisões de Produto Alinhadas

1. **Movimentos Universais (`Sundered Isles Playkit`):** Os **56 movimentos** distribuídos nas **12 categorias** do `Sundered-Isles-Playkit.pdf` passam a ser a **fonte única e universal** nos 3 modos e nos 2 idiomas (`pt-BR` e `en-US`). Qualquer mecânica extra de cenário deve existir apenas como **Ativo** ou **Regra Opcional**, nunca como movimento.
2. **Glossário Oficial em PT-BR:** Adoção integral do padrão `dataforged.pt-br.json` alinhado a *Sundered Isles*: **`Momentum`** (em vez de *Ímpeto*), **`Juramento de Ferro` / `Missão`** (em vez de *Propósito*), **`Suprimentos`** (*Supply*), **`Carga`** (*Hold*, substituindo *Porão* e *Sucata*), **`Amaldiçoado`** (*Cursed*, substituindo *Irreparável*) e atributos **`Gume` / `Coração` / `Ferro` / `Sombra` / `Centelha`**.
3. **Radiação como Legado Opcional:** A exposição à radiação deixa de ser um movimento (`Suportar Radiação` é excluído da lista de movimentos e do painel de sofrimento em combate, tratando dano ambiental diretamente em **Saúde** via *Suportar Dano*). O componente `ContaminationTrack.vue` permanece no código apenas como caixa legada opcional, com seu toggle **desligado por padrão** (`radiationTrack: false`) nas configurações de Fallout/Eberron.
4. **Isolamento Visual e Temático:** Toda a estética angular/terminal do Pip-Boy (cantos `2px`, brilho interno neon, fonte `ShareTechMono` e ícones SVG de Fallout 4 nos ativos) fica **estritamente restrita ao modo `wasteforged`**. **Starforged** e **Eberron** recuperam visual moderno e limpo, respeitando 100% suas paletas e as cores multicor originais nos cabeçalhos de Movimentos e cards espaciais (`S*.vue`).
5. **Oráculos Específicos por Modo vs. Ativos Universais:** Exclusão de **todos os oráculos não-oficiais** (Fallout 4, Wasteforged/Estruturas, Dado de Bizarrices e Eberron). Os oráculos temáticos oficiais de **Starforged** (painel lateral, busca rápida e botões de rolagem automática em Facções/NPCs/Nomes) ficam **100% restritos ao modo `starforged`**. Nos 3 modos permanecem apenas as tabelas internas dos Movimentos Universais (ex.: *Pagar o Preço*, *Consultar o Oráculo*) e os **Oráculos Personalizados**, isolados por modo. Já o catálogo de **148 Ativos** (Starforged + Sundered Isles + personalizados) permanece **100% universal** entre todos os jogos.
6. **Mapa de Eberron, Configurações e Ficha:**
   - **Eberron (`ImageAtlasMap.vue`):** Pino universal em SVG **preto (`#000000`) com leve borda branca (`#ffffff`)**, simplificado para conter apenas **Nome opcional** (vazio por padrão, sem poluir o mapa com *"Marcador sem título"*) e **Notas**, com toggle de exibição de nomes sincronizado e persistido em `config.data.map.showLabels` como em Starforged e Fallout.
   - **Configurações:** Remoção completa da seção **"Regiões"** (incluindo *"Adicionar Região Personalizada"*) e dos botões não-oficiais de **"Cenário"** (*Preset da Commonwealth* e *Facções de Khorvaire*).
   - **Ficha e Referência:** Padronização universal do **Livro-Razão do Tesouro (*Treasury Ledger*)** do Playkit (p. 14) nos 3 modos e reescrita do **Dicionário de Referência** com as regras universais do Playkit.

---

## 1. Bugs Críticos de Arquitetura e Corrupção de Dados entre Modos

### 1.1. Dataset `pt-BR` globalmente sequestrado pelo builder de Wasteforged em todos os modos
- **Onde ocorre:** `stargazer/src/lib/dataforged.ts` (linhas `23–167`, especificamente `buildWasteforgedPtBr()`, `getStarforgedForLocale()` e `getCurrentStarforged()`).
- **Descrição do problema:** Sempre que o idioma ativo é `pt-BR`, `getCurrentStarforged()` retorna incondicionalmente `buildWasteforgedPtBr()`, independentemente de a campanha ativa ser **Starforged**, **Eberron** ou **Wasteforged**. Isso provoca quatro falhas graves simultâneas:
  1. **Substituição global de movimentos:** Injeta `wasteforgedCore.moveCategories` (com *Suportar Radiação*, *Vasculhar & Negociar Sucata*, *Caps* e *Ermo*) dentro de Starforged e Eberron.
  2. **Apagamento das Verdades de Campanha em PT-BR:** Define `'Setting Truths': []` (linha `140`). Como consequência, em `stargazer/src/components/Truth.vue` (linhas `98–103`), a busca em `currentStarforged.value['Setting Truths']` falha sempre em português e cai no fallback `enTruth`, exibindo **todas as 14 Verdades de Starforged em inglês** mesmo com o app em `pt-BR` (apesar de `dataforged.pt-br.json` já possuir as 14 verdades traduzidas).
  3. **Adulteração destrutiva dos oráculos oficiais de Starforged:** Executa `sanitizeOracleTree()` com 42 expressões regulares (`SCIFI_REPLACEMENTS`, linhas `23–65`), trocando termos oficiais de ficção científica por jargões de Fallout mesmo no modo Starforged (ex.: *"nave estelar"* → *"veículo de caravana"*, *"cofre precursor"* → *"Refúgio Vault-Tec"*, *"nebulosa"* → *"nuvem radioativa"*, *"planeta"* → *"região"*, *"frota"* → *"comboio"*).
  4. **Sobrescrita de oráculos de movimento:** Substitui as tabelas `Make_a_Discovery`, `Confront_Chaos` e a faixa `42–44` de `Pay_the_Price` por tabelas de Fallout 4 em todos os modos quando em `pt-BR` (e, inversamente, quando o usuário muda para `en-US` no modo Wasteforged, o dataset volta a ser Starforged puro).
- **Sugestão de correção:**
  - Remover `buildWasteforgedPtBr()`, `SCIFI_REPLACEMENTS`, `sanitizeSciFiText()`, `sanitizeOracleTree()` e as importações de `FO4_CHAOS`, `FO4_DISCOVERY` e `wasteforged-core.json` de `src/lib/dataforged.ts`.
  - Fazer `getStarforgedForLocale(locale)` e `getCurrentStarforged()` retornarem diretamente o dataset canônico `getDataforgedDataset(locale)` (já atualizado com os movimentos universais de *Sundered Isles* em `en-US` e `pt-BR`), preservando `'Setting Truths'` intactas em português para `Truth.vue`.

### 1.2. Categoria de Oráculos de Eberron renderizada em duplicidade
- **Onde ocorre:** `stargazer/src/components/Oracles/Oracles.vue` (linhas `3–11` e linhas `23–31`).
- **Descrição do problema:** O bloco `<q-expansion-item v-if="activeMode.features.eberronOracles">` contendo `<o-eberron />` foi colado duas vezes seguidas no template. Ao abrir a gaveta de Oráculos no modo Eberron, a seção *"Eberron (Khorvaire & Sharn)"* aparece duplicada.
- **Sugestão de correção:** Remover ambos os blocos junto com o componente não-oficial `OEberron.vue` (conforme diretriz da Seção 5 deste relatório).

### 1.3. Categoria oficial de Oráculos "Espaço" (`OSpace.vue`) órfã e ausente na interface
- **Onde ocorre:** `stargazer/src/components/Oracles/OSpace.vue` e `stargazer/src/components/Oracles/Oracles.vue`.
- **Descrição do problema:** O componente oficial de Starforged `OSpace.vue` (*Objeto Estelar*, *Nome do Setor*, *Avistamentos*, *Perigos Espaciais* e *Oportunidades Espaciais*) existe implementado em `src/components/Oracles/OSpace.vue`, mas não é importado nem renderizado em `Oracles.vue`. Jogadores no modo Starforged não conseguem acessar os oráculos de Espaço pelo painel lateral.
- **Sugestão de correção:** Importar e registrar `<o-space />` dentro de `Oracles.vue` (logo abaixo de `<o-core />`), protegido por `v-if="activeMode.id === 'starforged'"`, e remover a dependência de `getRegionOptions`/`resolveBaseRegion` dentro de `OSpace.vue` em favor das 3 regiões fixas `ERegion`.

### 1.4. Campo `starfield` omitido na configuração inicial desativa estrelas do mapa Starforged por padrão
- **Onde ocorre:** `stargazer/src/lib/config.ts` (`NewConfig()`, linhas `43–50`), `stargazer/src/store/config.ts` (linhas `26–34`) e `stargazer/src/components/Sector/StarforgedHexMap.vue` (linha `294`).
- **Descrição do problema:** `StarforgedHexMap.vue` verifica `if (!config.data.map.starfield) return;` antes de desenhar o campo estelar de fundo, mas `NewConfig()` inicializa `map` apenas com `{ height, width, hexSize, animations, topoGrid, showLabels }`, deixando `starfield` como `undefined`. Em novas instalações, o mapa espacial de Starforged nasce sem estrelas até que o usuário abra manualmente as opções do mapa e ative o toggle.
- **Sugestão de correção:** Adicionar `starfield: true` em `IMapConfig` (`src/components/models.ts`), em `NewConfig()` (`src/lib/config.ts`) e na migração defensiva de `populateStore()` (`src/store/config.ts`).

### 1.5. Dessincronização de `locationSector` ao mover personagem no mapa Starforged
- **Onde ocorre:** `stargazer/src/components/Sector/StarforgedHexMap.vue` (linha `61`) vs. `stargazer/src/components/Sector/HexMap.vue` (linhas `205–209` e `491–492`).
- **Descrição do problema:** No mapa de Starforged, clicar em *"Ir para cá"* executa apenas `campaign.data.character.location = selectedID`, sem atualizar `campaign.data.character.locationSector = config.data.sector` e sem filtrar `renderPlayer()` (linhas `372–388`) pelo setor atual. Assim, o ícone da nave do jogador aparece fantasma na mesma coordenada `h-x-y` em **todos os setores** da campanha.
- **Sugestão de correção:** Atualizar `StarforgedHexMap.vue` para gravar `campaign.data.character.locationSector = config.data.sector` ao clicar em *"Ir para cá"* e verificar `if (locSector !== undefined && locSector !== config.data.sector) return;` dentro de `renderPlayer()`, observando `[campaign.data.character.location, campaign.data.character.locationSector]` no `watch`.

### 1.6. Exportação de Diário e Backups com marca fixa `PipBoy`, HTML verde fixo e injeção de HTML no título
- **Onde ocorre:** `stargazer/src/store/campaign.ts` (linhas `239–264` e `416–422`), `stargazer/src/store/oracles.ts` (linha `106`) e `stargazer/src/store/assets.ts` (`exportData()`).
- **Descrição do problema:**
  1. Todos os arquivos exportados usam prefixo fixo `PipBoy-campaign-*.json`, `PipBoy-oracles-*.json`, `PipBoy-assets-*.json` e `PipBoy-journal-*.html`, mesmo nos modos Starforged e Eberron.
  2. `exportJournal()` injeta CSS fixo de terminal verde Fallout (`body{background:#09170c;color:#18ff62;font-family:monospace...}`) independentemente do modo/tema da campanha.
  3. Na linha `254` de `store/campaign.ts`, `div.innerHTML = '<h3>${j.title}</h3>...'` interpola `j.title` sem escape HTML (risco de XSS/quebra de marcação caso o título contenha `<` ou `>`).
- **Sugestão de correção:** Alterar o prefixo dos arquivos exportados para `worldforged-${this.data.mode}-...` (ou `worldforged-...`), estilizar o HTML exportado do diário com as cores do tema ativo da campanha (`currentTheme`) e criar o `<h3>` via `textContent` em vez de interpolação em `innerHTML`.

---

## 2. Inconsistências Visuais, Vazamento de Temas/CSS e Mapa de Eberron

### 2.1. Causa-raiz do bug da grade verde e dos cards com estilo Fallout no modo Starforged (e Eberron)
- **Onde ocorre:**
  - `stargazer/src/css/quasar.variables.scss` (linhas `1–42`)
  - `stargazer/src/components/Sector/StarforgedHexMap.vue` (linhas `580–604`)
  - `stargazer/src/components/Sector/HexMap.vue` (linhas `686–720`)
  - `stargazer/src/components/Sector/SStar.vue`, `SPlanet.vue`, `SSettlement.vue`, `SStarship.vue`, `SNPC.vue`, `SCreature.vue`, `SDerelict.vue`, `SVault.vue` e `SSighting.vue` (blocos `<style lang="sass">` no final de cada arquivo)
  - `stargazer/src/components/Moves/Move.vue` (linhas `103–150`)
  - `stargazer/src/App.vue` (linha `216`, `.field { background: $field }`)
- **Descrição do problema:** Existem **três mecanismos cumulativos** causando o vazamento verde do Fallout para Starforged e Eberron:
  1. **Variáveis Sass compiladas estaticamente com cores Pip-Boy:** `quasar.variables.scss` define `$primary: #18ff62`, `$secondary: #0c2e16`, `$dark-page: #040c06`, `$bg-card: #09170c`, `$field: #0b2111`, além de todas as variáveis de objetos espaciais (`$star`, `$planet`, `$settlement`, `$ship`, `$person`, `$creature`, `$derelict`, `$vault`, `$sighting` = `#18ff62` / `#12b847` / `#b8ff29`) e categorias de movimentos (`$session` a `$scene` = tons monocromáticos de `#18ff62`). Como variáveis Sass (`$...`) são resolvidas em **tempo de build** e não reagem a `setCssVar()` em runtime:
     - Em `StarforgedHexMap.vue` (linha `595`), `svg polygon.hex { stroke: $secondary }` compila diretamente para `stroke: #0c2e16` (**verde escuro Fallout**), ignorando o tema Nord/Amber/Emerald!
     - Todos os 9 componentes `S*.vue` (`SStarship.vue` linha `186`, `SPlanet.vue`, etc.) compilam `background-color: $ship` / `$planet` para **verde fosforescente `#18ff62` / `#12b847`**, ignorando completamente a paleta multicor espacial definida em `src/lib/colours.ts`!
     - Todos os cabeçalhos de movimentos em `Move.vue` (linhas `115–149`) compilam para faixas verdes de Fallout em qualquer modo.
  2. **Colisão global de `<style>` sem `scoped` entre `HexMap.vue` e `StarforgedHexMap.vue`:** Ambos os mapas declaram seletores globais idênticos sem `scoped` (`.hexmap-shell`, `.hexmap-controls`, `svg polygon.hex`, `svg polygon.hex.search-match`). Assim que `WasteforgedSectorView` é carregado (ou pré-carregado no bundle), `HexMap.vue` sobrescreve globalmente `svg polygon.hex { stroke: var(--pip-phosphor-dim) }` e `.hexmap-controls { border-radius: 2px; border: 1px solid var(--pip-border) }` sobre o mapa de Starforged. Além disso, `Move.vue` (linhas `104–110`) declara `ul` e `ul li` sem `scoped`, afetando listas em todo o site.
- **Sugestão de correção:**
  - Substituir a paleta base de `quasar.variables.scss` por cores neutras padrão do Worldforged (ex.: base Nord) e restaurar as cores multicor canônicas de Starforged para `$star..$sighting` (espelhando `src/lib/colours.ts`: `#6d72a4`, `#7368b0`, `#9d5a9f`, `#ad6398`, `#427a99`, `#427074`, `#3c8ab5`, `#9e708f`, `#25827e`) e para as 12 categorias de movimentos (`$session..$scene`). No modo `wasteforged`, aplicar override via `[data-mode='wasteforged']` usando `var(--pip-phosphor-dim)` / `var(--pip-glow-soft)`.
  - Em `StarforgedHexMap.vue`, adicionar escopo por classe raiz (`.sf-hexmap-shell`) e trocar `stroke: $secondary` por `stroke: var(--q-secondary)` e `search-match` por `stroke: var(--q-primary)`. Escopar também `HexMap.vue` (`.wf-hexmap-shell`) e `Move.vue` (`scoped`).

### 2.2. Estética global do Pip-Boy (`app.scss` e classes `.pip-*` / `.wf-*`) vazando para todos os modos
- **Onde ocorre:**
  - `stargazer/src/css/app.scss` (linhas `53–69`, `82–85`, `104–107`, `129–211`)
  - `stargazer/src/components/Oracles/Oracles.vue` (linhas `231–235`)
  - `stargazer/src/components/Stats/Stat.vue` (linhas `23`, `27`, `101–168`) e `Stats.vue` (linha `12`)
  - `stargazer/src/components/Assets/Asset.vue` (linhas `2`, `19`, `59`, `81`, `93–99`, `134–193`) e `Assets.vue` (linhas `27`, `69`, `115`, `138`)
  - `stargazer/src/components/FactionReputation.vue` (linhas `2`, `8–11`, `25`, `66`), `ScrapLedger.vue` (`wf-tactical-card`, `wf-mono`), `ContaminationTrack.vue` (`wf-tactical-card`, `wf-mono`), `Relationship.vue` (linha `13`), `Widgets/Hexbox.vue` (linhas `44–52`) e `MainLayout.vue` (linhas `1350–1355`, `1498–1518`)
- **Descrição do problema:**
  1. Em `app.scss`, seletores globais sem `[data-mode='wasteforged']` forçam **em todos os modos**: `.q-card` com `border-radius: 2px`, borda neon `var(--pip-border)` e brilho interno `inset 0 0 18px var(--pip-glow-soft)`; `.q-btn`, `.q-chip`, `.q-badge` e `.q-menu--dark` com `border-radius: 2px`; e `.q-field--dark .q-field__control` com fallback verde fixo `rgba(12, 46, 22, 0.35)` (linha `164`).
  2. Em temas claros (como **`khorvaireParchment`** em Eberron e **`instituteWhite`** em Fallout), `Dark.set(false)` desativa `.body--dark`, mas `.q-card` continua pintando fundo e bordas de terminal, enquanto textos fixos como `text-grey-4` / `text-grey-5` / `text-white` (`MainLayout.vue` linha `3`, `ImageAtlasMap.vue`, `ReferenceDictionary.vue` linha `28`) perdem contraste sobre fundo claro (`#fffaf0` / `#ffffff`).
  3. Componentes compartilhados (`Stat.vue`, `Asset.vue`, `Assets.vue`, `FactionReputation.vue`) usam incondicionalmente a fonte monoespaçada `.pip-mono` / `.wf-mono` (`ShareTechMono`), molduras `.wf-tactical-card` (faixa lateral neon de `3px`), `.pip-frame` e `<pip-icon>` (renderizando ícones SVG do Fallout 4 nas cartas de ativos mesmo em Starforged e Eberron, além de exibir o seletor *"Ícone Pip-Boy / Fallout 4"* na edição de ativo em `Asset.vue` linha `135`).
- **Sugestão de correção:**
  - Escopar toda a geometria angular (`border-radius: 2px`), `box-shadow: inset ...`, `.wf-tactical-card`, `.pip-frame` e tipografia `ShareTechMono` sob `[data-mode='wasteforged']` em `app.scss`.
  - Definir variáveis CSS semânticas neutras na raiz (`--wf-surface`, `--wf-bg`, `--wf-text`, `--wf-border`, `--wf-muted`) alimentadas por `applyTheme()`, garantindo contraste adequado tanto em temas escuros quanto nos temas claros (`khorvaireParchment` e `instituteWhite`).
  - Nos modos `starforged` e `eberron`, restaurar `border-radius: 6px` e sombras suaves nos cards, fonte padrão (`Encode` / `OpenSans`) nos atributos e ativos, e exibir ícones neutros (`mdi-*` / `game-icons`) nos ativos — ocultando o seletor de ícones FO4 fora do modo `wasteforged`.
  - Atualizar `quasar.config.js` (linhas `161–162`) e `src/index.template.html` (linhas `12`, `14`) para usar cor neutra do Worldforged (ex.: `#2e3440` / `#81a1c1`) no manifesto PWA em vez do verde Fallout `#18ff62` / `#050e07`.

### 2.3. Mapa de Eberron (`ImageAtlasMap.vue`): padronização do marcador preto com borda branca, simplificação de campos e toggle de nomes persistido
- **Onde ocorre:** `stargazer/src/components/Sector/ImageAtlasMap.vue` (linhas `44–49`, `127–151`, `156–237`, `306–402`, `419–428`, `554`, `584–599`, `850–913`), `stargazer/src/components/models.ts` (`IAtlasPin`, `AtlasPinCategory`) e `stargazer/public/maps/eberron/pin-marker.png`.
- **Descrição do problema:**
  1. **Cor e renderização do marcador:** Hoje os pinos usam `PIN_META` com 8 cores diferentes por categoria aplicados via `mask-image: url(maps/eberron/pin-marker.png)` e `drop-shadow` **preto** (`rgba(0, 0, 0, 0.95)`). Além de não ter a identidade desejada (preto com leve borda branca), a máscara PNG raster perde nitidez em níveis altos de zoom (até `800%`) e recorta bordas CSS comuns.
  2. **Complexidade desnecessária nos campos do pino:** O marcador hoje exige/exibe `category` (8 categorias), `region`, `factionId` e barra de filtro por categoria, divergindo da simplicidade das células nomeáveis dos demais modos.
  3. **Poluição visual de rótulos e falta de persistência do toggle:** Ao clicar no mapa, `createPinAt()` (linha `590`) preenche `title: t('atlas.untitledPin')` (*"Marcador sem título"*), fazendo todo novo pino exibir esse texto genérico sobre o mapa. Além disso, `showLabels` é um `ref(true)` local (linha `554`) que não lê nem salva em `config.data.map.showLabels` (diferente de `StarforgedHexMap.vue` e `HexMap.vue`).
- **Sugestão de correção:**
  - Substituir o `<span class="atlas-pin__marker">` com `mask-image` PNG por um **`<svg>` vetorial inline** em formato de gota/marcador com preenchimento preto (`fill="#000000"`) e contorno branco suave (`stroke="#ffffff"`, `stroke-width="1.75"`, `vector-effect="non-scaling-stroke"` ou proporcional com leve sombra externa `drop-shadow(0 1px 2px rgba(0,0,0,0.65))`), garantindo nitidez perfeita de `100%` a `800%` de zoom.
  - Simplificar a interface `IAtlasPin` e o modal/lista de marcadores para conter **apenas `title` (Nome opcional, iniciado como `''` vazio)** e **`notes` (Notas/Anotações `autogrow`)**, mantendo os botões de *Centralizar no mapa*, *Transformar em Juramento* e *Excluir*, e removendo completamente `category`, `region`, `factionId` e o `<q-select>` de filtro por categoria.
  - Vincular o toggle *"Mostrar Nomes"* diretamente a `config.data.map.showLabels` (persistido no Dexie, espelhando Starforged e Fallout) e só renderizar o rótulo no mapa quando `config.data.map.showLabels && pin.title?.trim().length > 0`, estilizando o texto de forma limpa e legível sobre o mapa (sem exibir *"Marcador sem título"* na imagem; usar fallback *"Sem nome"* apenas na listagem textual abaixo do mapa).

---

## 3. Configurações e Limpeza de Interface

### 3.1. Remoção completa de "Adicionar Região Personalizada", seção "Regiões" e presets não-oficiais de "Cenário"
- **Onde ocorre:**
  - `stargazer/src/layouts/MainLayout.vue` (template linhas `292–368`; script linhas `773`, `1107–1257`, `1333–1340`)
  - `stargazer/src/lib/config.ts` (`defaultRegions`, `getRegionOptions`, `resolveBaseRegion`, `NewConfig.regions`, linhas `4–26` e `42`)
  - `stargazer/src/store/config.ts` (linhas `3`, `62–64`)
  - `stargazer/src/components/models.ts` (`IRegionConfig`, `IConfig.regions`, linhas `111–116` e `137`)
  - `stargazer/src/components/Sector/WasteforgedSectorView.vue` (seletor de Região nas linhas `24–33`, `59–68`, `166`, `181`, `309`)
  - `stargazer/src/components/Sector/StarforgedSectorView.vue` (linhas `269`, `293–295`), `StarforgedCell.vue` (linhas `200`, `259`) e `Oracles/OPlanet.vue`, `OSettlement.vue`, `OStarship.vue`, `OSpace.vue`
  - `stargazer/src/i18n/pt-BR.ts` e `en-US.ts` (`nav.regions`, `nav.addRegion`, `nav.baseOracleTable`, `nav.scenario`, `nav.loadCommonwealth*`, `nav.commonwealth*`, `eberron.scenario*`) e `stargazer/src/modes/wasteforged.ts` (`nav.regions`, `enums.region`)
- **Descrição do problema:**
  1. A seção expansível **"Regiões do Espaço / Zonas do Ermo"** com o formulário **"Adicionar Região Personalizada"** nas Configurações cria estado global mutável (`config.data.regions`) compartilhado entre campanhas de modos diferentes e aparece inclusive no modo **Eberron**, onde não possui função alguma.
  2. Logo abaixo, os itens **"Cenário"** (*Carregar: A Comunidade* em Fallout e *Carregar Facções de Khorvaire* em Eberron) injetam dados não-oficiais e dependem de `config.data.regions` e `eberronOracles.ts`.
  3. No modo **Fallout (`WasteforgedSectorView.vue`)**, o topo do mapa exibe um seletor de Região (`Terminus / Outlands / Expanse` renomeados) que só existia para alimentar tabelas de oráculo regionais de Starforged.
- **Sugestão de correção:**
  - Remover integralmente os `<q-expansion-item>` de **Regiões** (incluindo *"Adicionar Região Personalizada"*) e de **Cenário** (Commonwealth e Khorvaire) de `MainLayout.vue`, bem como suas funções, estados e chaves i18n.
  - Remover `IRegionConfig`, `IConfig.regions`, `defaultRegions()`, `getRegionOptions()` e `resolveBaseRegion()`.
  - Em `StarforgedSectorView.vue`, `StarforgedCell.vue` e nos componentes de oráculos de Starforged (`OPlanet`, `OSettlement`, `OStarship`, `OSpace`), usar diretamente `enumOptions(Object.values(ERegion), 'enums.region')` (`Término`, `Terras Externas`, `Vastidão`).
  - Em `WasteforgedSectorView.vue`, remover o `<q-select>` de Região da barra superior do mapa.

### 3.2. Textos institucionais e avisos ainda identificando o aplicativo como "Pip-Boy 3000 Mk IV"
- **Onde ocorre:** `stargazer/src/layouts/MainLayout.vue` (linha `682`), `stargazer/src/i18n/pt-BR.ts` (linhas `181–189`) e `stargazer/src/i18n/en-US.ts` (chaves equivalentes `loadCustomAssetsWarn`, `loadCustomOraclesWarn`, `aboutCopyrightSf`, `aboutPlanetTokens`).
- **Descrição do problema:** O modal **"Sobre"** exibe fixamente `Pip-Boy 3000 Mk IV — Fallout 4 Companion App` e os modais de importação dizem *"O Pip-Boy tenta remover..."* mesmo quando o usuário está jogando Starforged ou Eberron. Além disso, o toggle *"Pular Animação Inicial"* (`MainLayout.vue` linhas `377–381`) aparece nos modos Starforged e Eberron, embora `bootScreen` seja `false` nesses modos.
- **Sugestão de correção:** Atualizar os textos institucionais e avisos de segurança para **Worldforged** (creditando *Ironsworn: Starforged*, *Sundered Isles* e *Stargazer*) e condicionar o toggle `config.data.skipBoot` em `MainLayout.vue` a `v-if="activeMode.features.bootScreen"`.

---

## 4. Regras, Conteúdo, Movimentos (*Sundered Isles*) e Oráculos

### 4.1. Padronização integral dos Movimentos conforme o `Sundered-Isles-Playkit.pdf` e exclusão de movimentos intrusos
- **Onde ocorre:**
  - `stargazer/src/data/wasteforged-core.json` (arquivo inteiro — 58 movimentos customizados de Fallout)
  - `dataforged/dist/starforged/dataforged.json` e `dataforged/dist/starforged/dataforged.pt-br.json` (`Move Categories`)
  - `stargazer/src/components/Combat/rules.ts`, `types.ts`, `useCombatUi.ts`, `SufferMovesSection.vue` (linhas `121`, `133–147`, `229–235`, `249`) e `SufferMoveDialog.vue` (linhas `44`, `75–77`)
- **Descrição do problema:**
  1. **Movimentos intrusos de Fallout para exclusão imediata:** `wasteforged-core.json` contém dois movimentos inexistentes no `Sundered-Isles-Playkit.pdf` que hoje aparecem em todos os modos em PT-BR:
     - **`Suportar Radiação`** (`Starforged/Moves/Suffer/suportar_contaminacao`) — também infiltrado no painel de combate (`SufferMovesSection.vue` / `endureContamination`).
     - **`Vasculhar & Negociar Sucata`** (`Starforged/Moves/Recover/vasculhar_negociar_sucata`).
  2. **Adulterações de Fallout dentro de movimentos oficiais em `wasteforged-core.json`:**
     - *Curar* e *Estadiar* mencionam remoção de Radiação, *RadAway* e bloqueios `X`;
     - *Reabastecer* e *Reparar* trocam `(hold)` por `(sucata)`;
     - *Fazer uma Descoberta* e *Enfrentar o Caos* usam tabelas de 23 linhas do Ermo/Fallout (holotapes, abrigos antirradiação) em vez das tabelas oficiais de 20 linhas do Playkit (p. 5);
     - *Pagar o Preço* divide a faixa `39–44` em `39–41` e `42–44` (*"foco radioativo atinge você — Suportar Radiação"*), divergindo da faixa única `39–44` do Playkit (p. 9: *"The environment or terrain introduces a new hazard"*).
  3. **Diferenças entre `dataforged` (Starforged puro) e `Sundered-Isles-Playkit.pdf`:** Mesmo removendo `wasteforged-core.json`, o dataset base atual em `dataforged.json` / `dataforged.pt-br.json` traz a redação espacial de *Starforged* em vez das variações oficiais de *Sundered Isles* presentes no Playkit:
     - **`Undertake an Expedition` / `Empreender uma Expedição` (Playkit p. 5):** Gatilho deve ser *"Quando você navegar por uma rota desconhecida através de mares perigosos, encontrar caminho por terreno hostil ou explorar um local misterioso..."* (*"sail an unfamiliar route through perilous seas... or explore a mysterious site"*) e opção furtiva *"Manter um perfil discreto: Role +sombra"* (*"Keep a low profile"*), em vez de *"desbravar o espaço perigoso / fora do radar"*.
     - **`Set a Course` / `Traçar um Curso` (Playkit p. 5):** Gatilho *"Quando você viajar por uma rota conhecida através de mares perigosos, por terreno hostil ou dentro de um local misterioso, role +suprimentos"*.
     - **`Make a Discovery` / `Fazer uma Descoberta` e `Confront Chaos` / `Confrontar o Caos` (Playkit p. 5):** Devem exibir e rolar exatamente as **tabelas de 20 linhas do Playkit de Sundered Isles** (ex.: *16–19 Encantamento ou poderes benéficos*, *20–23 Espírito ou aparição benevolente*, *71–75 Tesouro considerável*; e em Caos: *6–10 Feitiços ou proteções malignas*, *21–25 Tesouro amaldiçoado de atração irresistível*, *26–30 Mortos com vida antinatural*, *96–100 Espírito ou aparição colérica*).
     - **`Withstand Damage` / `Resistir a Dano` (Playkit p. 7):** Inclui *"destruído ou afundado"* (*"destroyed or sunk"*), opção *"Segurar firme: Receba +1 de momentum"* (*"Hold fast"*) e tabela de destruição/naufrágio (`1–10 Destruição catastrófica ou naufrágio imediato...`, `86–95 Você perdeu equipamento, carga ou provisões. Sacrificar Recursos (-2)`).
     - **`Resupply` / `Reabastecer` (Playkit p. 8):** 5ª opção deve ser exatamente *"Equipar-se pelos estoques da sua embarcação: Role +suprimentos (carga)"* (*"Gear up from your ship's stores: Roll +supply (hold)"*).
     - **`Repair` / `Reparar` (Playkit p. 8):** Texto *"pode fazer Sacrificar Recursos (carga) e trocar cada -1 de suprimentos por 1 ponto de reparo extra (até 3 pontos)"* e tabela com as 4 situações náuticas/universais do Playkit: **`Em uma instalação` (7 / 5)**, **`Ancorado` (*At anchor*: 4 / 2)**, **`Em navegação` (*Underway*: 3 / 1)** e **`Sob fogo` (*Under fire*: 2 / 0)** (substituindo *"Órbita segura" / "Em campo"*).
- **Sugestão de correção:**
  - Excluir `stargazer/src/data/wasteforged-core.json` e remover `endureContamination` / `suffer-contamination` / `triggerContaminationSuffer` de `src/components/Combat/*` (`rules.ts`, `types.ts`, `useCombatUi.ts`, `SufferMovesSection.vue`, `SufferMoveDialog.vue`).
  - Padronizar os **56 movimentos** nas **12 categorias** canônicas do `Sundered-Isles-Playkit.pdf` (*Sessão [5], Aventura [6], Missão [4], Conexão [4], Exploração [6], Combate [8], Sofrimento [6], Limiar [3], Recuperação [5], Legado [3], Destino [2], Desafio de Cena [4]* — nota: posicionar *Limiar* antes de *Recuperação*, conforme índice da p. 2 do Playkit) tanto em `en-US` quanto em `pt-BR`, atualizando também as tabelas internas de oráculos desses movimentos (`Make_a_Discovery`, `Confront_Chaos`, `Withstand_Damage`, `Pay_the_Price`, `Begin_a_Session`, `Take_Decisive_Action`, `Endure_Harm`, `Endure_Stress`).

### 4.2. Inconsistências de Terminologia e Tradução em `i18n/pt-BR.ts` e nos 39 Ativos de Sundered Isles
- **Onde ocorre:**
  - `stargazer/src/i18n/pt-BR.ts` (linhas `86`, `206–207`, `246–248`, `458`, `517`, `723–903`)
  - `dataforged/dist/starforged/dataforged.pt-br.json` (39 ativos com `Source.Title === "Sundered Isles"` mais os ativos `Porão Expandido` e `Tecnólogo`)
- **Descrição do problema:**
  1. **`Ímpeto` vs. `Momentum`:** `i18n/pt-BR.ts` usa *"Ímpeto"* em 27 chaves da ficha, rolador e combate (`character.momentum`, `roller.*Momentum`, `combat.*`), além dos **39 ativos de Sundered Isles** dentro de `dataforged.pt-br.json` (ex.: *Nau Capitânia*, *Proa Blindada*, *Canhoneiro*, *Albatroz*, *Lobo do Mar*), enquanto os 109 ativos e movimentos base de Starforged usam **`Momentum`**.
  2. **`Porão` vs. `Carga` (`Hold`):** Em `dataforged.pt-br.json`, o módulo *Expanded Hold* chama-se *"Porão Expandido"*, mas seu medidor chama-se **`Carga`** (linha `543`), enquanto os ativos de Sundered Isles (*Nau Capitânia*, *Porão Aprimorado*, *Navio à Vela*) e o movimento *Reabastecer* traduzem `Hold` como *"porão"*.
  3. **`Irreparável` vs. `Amaldiçoado` (`Cursed`):** `i18n/pt-BR.ts` traduz o impacto `Cursed` como *"Irreparável"* (linhas `458`, `517`, `782`, `886`), herança da adaptação Fallout, em vez do termo oficial **`Amaldiçoado`** do Playkit (p. 15).
  4. **`Propósito` / nomes divergentes no Combate:** `i18n/pt-BR.ts` mistura *"Propósito"* (linhas `780`, `797`, `887–889`, `900`), *"Confrontar / Revidar"* (linha `726`), *"Entrar em Combate"* (em vez de *Entrar na Luta*) e *"Suportar Ferimentos"* (em vez de *Suportar Dano*).
- **Sugestão de correção:**
  - Unificar todo o `i18n/pt-BR.ts` e `dataforged.pt-br.json` com o glossário oficial aprovado:
    - `Momentum` → **`Momentum`** (`ÍMP` → `MOM`)
    - `Supply` → **`Suprimentos`**
    - `Hold` → **`Carga`** (atualizar *Reabastecer*, *Reparar*, *Nau Capitânia*, *Navio à Vela*, *Porão Expandido* → *Carga Expandida* e *Porão Aprimorado* → *Carga Aprimorada*)
    - `Iron Vow` / `Quest` → **`Juramento de Ferro`** / **`Missão`** (*Fazer um Juramento de Ferro*, *Cumprir seu Juramento*, *Abandonar seu Juramento*)
    - `Cursed` → **`Amaldiçoado`**
    - Movimentos de combate/sofrimento em `combat.*`: *Entrar na Luta*, *Revidar*, *Suportar Dano*, *Perder Momentum*.

### 4.3. Exclusão de todos os Oráculos não-oficiais e isolamento estrito dos Oráculos de Starforged
- **Onde ocorre:**
  - **Arquivos/componentes não-oficiais para exclusão:**
    - `stargazer/src/components/Oracles/OEberron.vue` e `stargazer/src/lib/eberronOracles.ts`
    - `stargazer/src/components/Oracles/OFallout4.vue` e `stargazer/src/lib/fallout4Oracles.ts`
    - `stargazer/src/components/Oracles/OWasteforged.vue`, `stargazer/src/lib/structures.ts` e `stargazer/src/data/wasteforged-structures.json` (**18.788 linhas** de tabelas não-oficiais!)
  - **Vazamentos entre modos para isolamento:**
    - `stargazer/src/components/Oracles/Oracles.vue` (linhas `42–137`: categorias Starforged sem `v-if`)
    - `stargazer/src/components/Widgets/QuickSearchModal.vue` (linhas `70–109`, `196–220`, `242–261`: busca `wfResults` e `oracleResults` de Starforged em todos os modos)
    - `stargazer/src/components/Widgets/Roller.vue` (linhas `15–24`, `139–148`, `287–297`: botão e rolagem automática do *Dado de Bizarrices* `☢ BIZARRICE` ligado por padrão em todos os modos!)
    - `stargazer/src/lib/generators.ts` (linhas `103`, `107` chamando `resolveTag('[ashes-inspired/...]')`, e geradores `generateFaction`, `generateRelationship` usando `Starforged/Oracles/*`)
    - `stargazer/src/lib/names.ts`, `stargazer/src/components/Widgets/NameInput.vue`, `stargazer/src/lib/campaign.ts` (`NewCharacter()`, linhas `33–37`), `stargazer/src/pages/Campaign.vue` (botões `mdi-dice-6` em Facções linha `14` e Relacionamentos linha `56`), `stargazer/src/components/Faction.vue` (botões `mdi-dice-6` e `add` nas linhas `13`, `29`, `41`, `50`, `59–64`, `72–77`, `84–89`, `94–99`, `105–110`) e `stargazer/src/components/Sector/WasteforgedSectorView.vue` (`name-input` na linha `79`/`85`)
    - `stargazer/src/modes/wasteforged.ts` (linhas `105–128` e `189–213`: `i18nOverrides.oracles` que renomeavam categorias de Starforged para parecerem de Fallout)
    - `stargazer/src/store/oracles.ts` e `stargazer/src/components/Oracles/OCustom.vue` (tabela `db.oracles` sem filtro por `mode`)
- **Descrição do problema:**
  1. Os oráculos de Starforged invadem os modos Fallout e Eberron no painel lateral, na Busca Rápida (`Ctrl+K`), nos botões de gerar Facções/Relacionamentos/Nomes e na criação de novos personagens (`NewCharacter()` sorteia nome e *callsign* de Starforged em qualquer modo).
  2. Inversamente, os oráculos não-oficiais de Wasteforged (`wasteforged-structures.json`) invadem Starforged e Eberron na Busca Rápida (`Ctrl+K`), na geração de Facções (`generators.ts` injeta tags `ashes-inspired`) e no Rolador de Dados (`Roller.vue` rola `☢ BIZARRICE` junto com todo `d100`).
  3. Os Oráculos Personalizados (`OCustom.vue` / `useOracles`) são armazenados sem campo `mode`, misturando tabelas criadas pelo jogador para Fallout dentro de Eberron e Starforged.
- **Sugestão de correção:**
  - **Excluir completamente** `OEberron.vue`, `eberronOracles.ts`, `OFallout4.vue`, `fallout4Oracles.ts`, `OWasteforged.vue`, `structures.ts`, `wasteforged-structures.json`, as flags `falloutOracles` / `eberronOracles` em `IModeFeatures`, `weirdnessMode` em `ICampaign`, o botão/badge de *Dado de Bizarrices* em `Roller.vue`, `wfResults` em `QuickSearchModal.vue` e os `i18nOverrides.oracles` em `modes/wasteforged.ts`.
  - **Em `Oracles.vue` e `QuickSearchModal.vue`:** Exibir e indexar as categorias oficiais de Starforged (`OCore`, `OSpace`, `OPlanet`, `OSettlement`, `OStarship`, `ONPC`, `OCreature`, `ODerelict`, `OVault`, `OFaction`, `OLocationTheme`, `OMisc`) **exclusivamente quando `activeMode.id === 'starforged'`**.
  - **Ocultar geradores automáticos de Starforged fora do modo `starforged`:** Condicionar os botões `mdi-dice-6` de geração em `Campaign.vue` (Facções e Relacionamentos), `Faction.vue` (rerrolar facção e campos) e `NameInput.vue` (botões de sortear/listar nomes recomendados) a `activeMode.id === 'starforged'`. Em `NewCharacter(mode)`, só sortear nome/codinome automático de Starforged quando `mode === 'starforged'` (nos demais modos, iniciar vazio ou com placeholder neutro).
  - **Manter universais nos 3 modos** apenas as rolagens das tabelas internas dos **Movimentos Universais** (`Starforged/Oracles/Moves/*`, atualizadas conforme o Playkit) e os **Ativos** (`148` ativos oficiais + personalizados).
  - **Isolar Oráculos Personalizados por modo:** Adicionar `mode?: CampaignMode` em `ICustomOracle` (`models.ts`), gravar automaticamente `activeMode.id` ao criar/importar um oráculo personalizado em `Oracles.vue` / `store/oracles.ts` e filtrar `OCustom.vue` + `QuickSearchModal` por `(o.mode || 'starforged') === activeMode.id`.

### 4.4. Ficha de Personagem e Guia de Referência com mecânicas homebrew de Fallout e textos fixos sem i18n
- **Onde ocorre:**
  - `stargazer/src/components/Tracks/ScrapLedger.vue` (linhas `7–9`, `20–23`, `31`, `41`, `55`, `69`, `76–78`, `92`, `102`, `132–150`, `161`, `172`, `187`, `195–220`, `301–433`)
  - `stargazer/src/components/Tracks/ContaminationTrack.vue` (linhas `23`, `34`, `76`, `82`, `93–97`, `186–193`)
  - `stargazer/src/pages/Character.vue` (linhas `212–229`) e `stargazer/src/lib/config.ts` (`NewConfig.radiationTrack: true`, linha `37`)
  - `stargazer/src/data/reference.ts` (linhas `16–304`)
- **Descrição do problema:**
  1. **`ScrapLedger.vue`:** Está 100% hardcoded em português com mecânicas homebrew de Fallout (*"Adicione achados, núcleos de fusão ou Caps"*, *"Peças de Exotraje"*, tags `[Mecânica]`, `[Eletrônica/Nuclear]`, `[Química/Médica]` dando `+1 Ímpeto`, *"Liquidar (-1 passo)"* e *"Comprar Supr. 1×/Estadia"*), quebrando o idioma inglês (`en-US`) e vazando Fallout dentro de **Eberron** (ignorando inclusive as chaves `scrap.*` criadas em `modes/eberron.ts`), enquanto **Starforged** usa outro componente (`WealthTrack.vue`).
  2. **`ContaminationTrack.vue`:** Nasce ativado por padrão (`radiationTrack: true` em `NewConfig()` e `store/config.ts`) e possui textos e modal de *"Colapso Celular"* fixos em português sem i18n.
  3. **`src/data/reference.ts` (`ReferenceDictionary.vue`):** O guia de referência lateral exibe em **todos os modos** (inclusive Starforged e Eberron!) as regras homebrew de Fallout: *Atributos do Sobrevivente*, *Radiação e Bloqueios X*, *Sucata, Tags e Manutenção*, *Dado de Bizarrices* e *Irreparável*.
- **Sugestão de correção:**
  - **Padronizar o *Treasury Ledger* (Livro-Razão do Tesouro) do `Sundered-Isles-Playkit.pdf` (p. 14) nos 3 modos:** Refatorar `ScrapLedger.vue` (renomeando/generalizando como `TreasuryLedger.vue`) para exibir o controle de **Manutenção (*Upkeep*)** e a lista limpa de itens/recursos com checkbox e **5 círculos de valor (`1–5`)**, removendo tags `[Eletrônica/Nuclear]`, liquidação de Caps e trava `1×/Estadia`, internacionalizando 100% dos rótulos em `pt-BR` e `en-US`, e utilizando-o de forma unificada nos 3 modos quando o toggle de Livro-Razão estiver ativo (mantendo a alternância opcional para barra abstrata `WealthTrack` se desejado, e trocando `CAPS` na telemetria do rodapé Pip-Boy por valor do Livro-Razão traduzido).
  - **Trilha de Radiação legada desligada por padrão:** Alterar `radiationTrack: false` em `NewConfig()` (`src/lib/config.ts`) e `store/config.ts`, mantendo `ContaminationTrack.vue` apenas como código legado opcional em Fallout/Eberron e movendo seus textos fixos para `i18n`.
  - **Reescrever `src/data/reference.ts` (`pt-BR` e `en-US`):** Substituir todo o conteúdo de Fallout pelas seções universais do **`Sundered-Isles-Playkit.pdf`**:
    1. *Termos Comuns* (p. 3: *"Quando você..."*, *"Role +[Atributo]"*, *"Some +X"*, *"Receba +X"*, *"Marque Progresso"*, *"Marque Progresso Duas Vezes"*, *"Movimento de Progresso"*);
    2. *Atributos* (*Gume, Coração, Ferro, Sombra, Centelha*);
    3. *Combate: No Controle vs. Em Apuros* (p. 6);
    4. *Relógios de Campanha e Relógios de Tensão* (p. 10: criação, avanço por chances do Oráculo e conclusão);
    5. *Impactos e Penalidade de Momentum* (p. 15: Infortúnios, Fardos, Efeitos Duradouros e Problemas de Veículo — *Avariado* e *Amaldiçoado*);
    6. *Ranques de Desafio* (*Problemático, Perigoso, Formidável, Extremo, Épico*).

---

## 5. Melhorias de UX/UI e Código Morto / Limpeza do Repositório

### 5.1. Implementação de Títulos Colapsáveis (Accordions) por Categoria em Movimentos (`Moves.vue`)
- **Onde ocorre:** `stargazer/src/components/Moves/Moves.vue` (linhas `16–22`) e `stargazer/src/components/Moves/Move.vue` (linhas `1–27`, `77–81`).
- **Descrição do problema:** `Moves.vue` itera pelas 12 categorias e renderiza os 56 componentes `<move>` em uma lista plana contínua, sem cabeçalhos de seção nem agrupamento colapsável. Tanto na gaveta lateral direita (`MainLayout.vue`) quanto na aba `RÁDIO > MOVIMENTOS` (`Radio.vue`), o usuário precisa rolar por dezenas de cartões para localizar categorias como *Exploração*, *Combate*, *Sofrimento* ou *Recuperação*.
- **Sugestão detalhada de implementação (UX/UI):**
  1. **Arquitetura de Accordion em 2 Níveis (`Categoria` → `Movimento`):**
     - Envolver cada categoria de `activeStarforged['Move Categories']` em um `<q-expansion-item>` de primeiro nível na ordem exata do `Sundered-Isles-Playkit.pdf` (*Sessão, Aventura, Missão, Conexão, Exploração, Combate, Sofrimento, Limiar, Recuperação, Legado, Destino, Desafio de Cena*).
     - Exibir no cabeçalho de cada categoria: ícone temático discreto (`mdi-compass` para Exploração, `mdi-sword-cross` para Combate, `mdi-Campfire`/`mdi-hospital-box` para Recuperação, etc.), título em caixa alta com `.sf-header`, faixa/acento lateral com a cor da categoria e um `<q-badge>` indicando a quantidade de movimentos visíveis (ex.: `8` ou `2/8` durante busca).
     - Manter cada `<move>` interno como `<q-expansion-item>` compacto de segundo nível (removendo da `caption` a repetição redundante do nome da categoria quando já estiver dentro do accordion daquela categoria, exibindo apenas o gatilho resumido ou referência de página do Playkit, ex.: *Sundered Isles Playkit · pág. 5*).
  2. **Comportamento Inteligente com Busca (`filter`):**
     - Ocultar automaticamente categorias que tenham `0` movimentos correspondentes à busca (`v-for="cat in filteredCategories"`).
     - Quando `filter.trim().length > 0`, **expandir automaticamente** todas as categorias com resultados (`:model-value="isSearching ? true : openCategories[cat.$id]"`), restaurando o estado anterior de abertura das categorias assim que o usuário limpar o campo de busca.
  3. **Ação Rápida "Expandir / Recolher Categorias":**
     - Adicionar ao lado da barra de busca um botão compacto (`mdi-unfold-more-horizontal` / `mdi-unfold-less-horizontal`) para recolher ou abrir todas as 12 categorias com um clique.

### 5.2. Responsividade e Oportunidades de Polimento na Interface
- **Onde ocorre:**
  - `stargazer/src/layouts/MainLayout.vue` (linhas `7–46`, `424–466`, `586–592`)
  - `stargazer/src/pages/Character.vue` (linhas `243–258`)
  - `stargazer/src/components/Assets/Assets.vue` (linhas `8`, `34`)
- **Descrição do problema:**
  1. **Barra superior comprimida em telas pequenas (`< 600px`):** Em `MainLayout.vue`, o `<q-toolbar>` mantém simultaneamente menu hambúrguer, ícone + título `WORLDFORGED`, `q-btn-toggle` de idioma (`PT | EN`), botão de Busca, botão de Rolador e botão da gaveta direita. Em telas de `320px–375px`, o título sofre truncamento severo ou espreme os botões de ação.
  2. **Navegação mobile nos modos Clássicos (`Starforged` / `Eberron`) sem indicação de Oráculos/Movimentos:** No rodapé mobile (`MainLayout.vue` linhas `586–592`), as 5 abas inferiores possuem apenas ícones sem rótulos (`Ficha`, `Ativos`, `Desafios`, `Combate`, `Setor/Atlas`), deixando *Oráculos/Movimentos/Diário* escondidos apenas no ícone `edit_note` do topo.
  3. **Modal de seleção de Ativos em mobile (`components/Assets/Assets.vue` linha `34`):** O `<q-drawer persistent :width="260" :breakpoint="400">` dentro do `<q-layout container>` permanece aberto cobrindo boa parte da área de leitura da carta em celulares entre `401px` e `599px`, e não fecha automaticamente ao selecionar um ativo na lista (`selectAsset()`).
  4. **Ficha de Impactos (`Character.vue` linhas `246–257`):** As 4 colunas de impactos usam `col-xs-6 col-sm-3`, mas o Playkit de *Sundered Isles* (p. 15) renomeia a 4ª categoria para *Problemas do Veículo* (*Vehicle Troubles*) e prevê 2 campos livres de *Outros Impactos* (*Other Impacts*) úteis para condições narrativas customizadas.
- **Sugestão de correção:**
  - Mover o seletor de idioma `PT / EN` para dentro da gaveta esquerda quando `$q.screen.lt.sm`, liberando espaço no `<q-toolbar>` mobile, e adicionar rótulos curtos (`no-caps` `font-size: 10px`) nas abas do rodapé mobile clássico.
  - Em `components/Assets/Assets.vue`, aumentar `:breakpoint="600"` no `<q-drawer>` interno e fechar `showList = false` automaticamente ao selecionar um ativo quando a largura do modal for `< 600px`.
  - Opcionalmente adicionar os 2 slots editáveis de *Outros Impactos* em `Character.vue` conforme a ficha oficial do `Sundered-Isles-Playkit.pdf` (p. 15).

### 5.3. Código Morto e Arquivos Duplicados / Pesados no Repositório
- **Onde ocorre:**
  - `/FO4Icons/` na raiz do repositório (**1.226 arquivos rastreados no Git / 25 MB**)
  - `/Khorvaire.webp` (**3,17 MB**) e `/location-pin.png` (**12 KB**) soltos na raiz do repositório
  - `stargazer/public/maps/eberron/khorvaire-placeholder.svg` e `stargazer/public/maps/eberron/pin-marker.png`
  - `stargazer/src/lib/locale.ts` e `stargazer/src/data/faq.ts` (3 linhas vazias/stub)
- **Descrição do problema:**
  1. A pasta `/FO4Icons/` na raiz do repositório pesa **25 MB** (1.226 arquivos) rastreados no Git, mas **nenhum arquivo da aplicação a importa** — os ícones efetivamente utilizados já foram copiados para `stargazer/src/assets/fo4/`.
  2. `Khorvaire.webp` e `location-pin.png` estão duplicados na raiz do repositório (fora de `stargazer/public/maps/eberron/`). Com a migração do marcador de Eberron para SVG vetorial inline, `pin-marker.png` e `location-pin.png` tornam-se obsoletos, assim como `khorvaire-placeholder.svg`.
  3. `stargazer/src/lib/locale.ts` não possui nenhuma referência em todo o projeto (substituído por `src/i18n/index.ts`), e `stargazer/src/data/faq.ts` é um arquivo residual sem uso.
- **Sugestão de correção:**
  - Remover `/FO4Icons/` do controle de versão (`git rm -r FO4Icons`), reduzindo drasticamente o tamanho do clone do repositório.
  - Remover os arquivos duplicados/obsoletos `/Khorvaire.webp`, `/location-pin.png`, `stargazer/public/maps/eberron/pin-marker.png`, `stargazer/public/maps/eberron/khorvaire-placeholder.svg`, `stargazer/src/lib/locale.ts` e `stargazer/src/data/faq.ts` (junto com os arquivos de oráculos e movimentos não-oficiais listados nas Seções 4.1 e 4.3).

---

## Resumo de Arquivos Impactados para a Próxima Etapa (Implementação)

| Área | Arquivos para Remover | Arquivos Principais para Refatorar |
| :--- | :--- | :--- |
| **Movimentos & Dataset** | `stargazer/src/data/wasteforged-core.json` | `stargazer/src/lib/dataforged.ts`, `dataforged/dist/starforged/dataforged.json`, `dataforged/dist/starforged/dataforged.pt-br.json`, `stargazer/src/components/Moves/Moves.vue`, `Move.vue`, `stargazer/src/components/Combat/*` |
| **Oráculos & Geradores** | `OEberron.vue`, `eberronOracles.ts`, `OFallout4.vue`, `fallout4Oracles.ts`, `OWasteforged.vue`, `structures.ts`, `wasteforged-structures.json` | `Oracles.vue` (+ montar `OSpace.vue`), `OCustom.vue`, `store/oracles.ts`, `QuickSearchModal.vue`, `Roller.vue`, `generators.ts`, `names.ts`, `NameInput.vue`, `Campaign.vue`, `Faction.vue`, `lib/campaign.ts` |
| **Temas & Isolamento CSS** | — | `quasar.variables.scss`, `app.scss`, `lib/theme.ts`, `StarforgedHexMap.vue`, `HexMap.vue`, `Sector/S*.vue`, `Stat.vue`, `Asset.vue`, `Assets.vue`, `quasar.config.js`, `index.template.html` |
| **Mapa de Eberron** | `public/maps/eberron/pin-marker.png`, `khorvaire-placeholder.svg`, `/Khorvaire.webp`, `/location-pin.png` | `stargazer/src/components/Sector/ImageAtlasMap.vue`, `stargazer/src/components/models.ts` |
| **Configurações, Ficha & Referência** | `/FO4Icons/`, `src/lib/locale.ts`, `src/data/faq.ts` | `MainLayout.vue`, `lib/config.ts`, `store/config.ts`, `WasteforgedSectorView.vue`, `ScrapLedger.vue` (→ *Treasury Ledger*), `ContaminationTrack.vue`, `data/reference.ts`, `i18n/pt-BR.ts`, `i18n/en-US.ts` |
