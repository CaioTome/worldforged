# Plano de Implementação das Correções do Feedback — Worldforged

> **REGRAS OBRIGATÓRIAS PARA O AGENTE / MODELO EXECUTOR:**
> 1. **Execute EXATAMENTE UMA etapa por vez**, na ordem sequencial (`Etapa 1` → `Etapa 9`). **NUNCA** misture arquivos de etapas diferentes na mesma rodada.
> 2. **Ao final de CADA etapa**, execute **todos** os comandos da seção **"Verificação da Etapa"**. Só avance para a próxima etapa se todos os comandos retornarem código `0` (sem erros de TypeScript, ESLint ou paridade i18n).
> 3. **Não instale novas bibliotecas** (`npm install` / `yarn add` são proibidos). Use apenas o que já existe no projeto.
> 4. **Sempre que adicionar, renomear ou remover uma chave em `stargazer/src/i18n/pt-BR.ts`**, faça a alteração idêntica em `stargazer/src/i18n/en-US.ts` na mesma hora. O script `yarn test:i18n` falha se houver qualquer chave faltando ou sobrando.
> 5. **Fonte oficial de regras e textos dos movimentos:** `/home/caio/Documentos/github/worldforged/Sundered-Isles-Playkit.pdf`.
> 6. **Glossário obrigatório em PT-BR (nunca desvie destes termos):**
>    - `Momentum` → **`Momentum`** (NUNCA usar *Ímpeto*; abreviação: `MOM`)
>    - `Supply` → **`Suprimentos`**
>    - `Hold` → **`Carga`** (NUNCA usar *Porão* nem *Sucata*)
>    - `Iron Vow` / `Quest` → **`Juramento de Ferro`** / **`Missão`** (NUNCA usar *Propósito*)
>    - `Cursed` → **`Amaldiçoado`** (NUNCA usar *Irreparável*)
>    - Atributos → **`Gume`**, **`Coração`**, **`Ferro`**, **`Sombra`**, **`Centelha`**
>    - Movimentos de Combate/Sofrimento → **`Entrar na Luta`**, **`Revidar`**, **`Suportar Dano`**, **`Perder Momentum`**, **`Fazer Escala`**
> 7. **Não exclua `ContaminationTrack.vue`:** Ele deve permanecer no projeto como código legado opcional com o toggle **desligado por padrão** (`radiationTrack: false`).

---

## Etapa 1 — Limpeza de Código Morto e Arquivos Pesados do Repositório

### Objetivo
Remover arquivos duplicados, pesados ou sem nenhuma referência no código antes de iniciar as refatorações.

### Passos Exatos
1. Confirme que nenhum arquivo em `stargazer/src/` importa `lib/locale.ts` ou `data/faq.ts` (use `grep`).
2. Remova os arquivos abaixo:
   - Diretório raiz não utilizado (25 MB): `/home/caio/Documentos/github/worldforged/FO4Icons/`
   - Imagens duplicadas soltas na raiz:
     - `/home/caio/Documentos/github/worldforged/Khorvaire.webp`
     - `/home/caio/Documentos/github/worldforged/location-pin.png`
   - Arquivos obsoletos em `stargazer/`:
     - `stargazer/public/maps/eberron/khorvaire-placeholder.svg`
     - `stargazer/src/lib/locale.ts`
     - `stargazer/src/data/faq.ts`

### Verificação da Etapa 1
```bash
cd /home/caio/Documentos/github/worldforged/stargazer
npx tsc --noEmit
yarn lint
```

---

## Etapa 2 — Movimentos Universais (*Sundered Isles*), Limpeza de `dataforged.ts` e Combate sem Radiação

### Objetivo
Fazer os **56 movimentos** nas **12 categorias** do `Sundered-Isles-Playkit.pdf` serem a fonte única e universal nos 3 modos (`starforged`, `wasteforged`, `eberron`) e nos 2 idiomas (`en-US` e `pt-BR`), eliminar `buildWasteforgedPtBr()`, corrigir a tradução dos 39 ativos de *Sundered Isles* e remover o movimento intruso de Radiação do Combate.

### Passos Exatos
1. **Atualizar os datasets canônicos `dataforged/dist/starforged/dataforged.json` (`en-US`) e `dataforged/dist/starforged/dataforged.pt-br.json` (`pt-BR`):**
   - **ATENÇÃO:** Preserve rigorosamente todos os campos `$id`, nomes de chaves e quantidade de itens entre os dois JSONs para passar no `verify-parity.mjs`.
   - **Ordem das 12 categorias em `"Move Categories"`:** garanta a ordem exata da página 2 do Playkit (mover **`Threshold` / `Limiar`** para **antes** de **`Recover` / `Recuperação`**):
     1. `Session` / `Sessão` (5)
     2. `Adventure` / `Aventura` (6)
     3. `Quest` / `Missão` (4)
     4. `Connection` / `Conexão` (4)
     5. `Exploration` / `Exploração` (6)
     6. `Combat` / `Combate` (8)
     7. `Suffer` / `Sofrimento` (6)
     8. `Threshold` / `Limiar` (3)
     9. `Recover` / `Recuperação` (5)
     10. `Legacy` / `Legado` (3)
     11. `Fate` / `Destino` (2)
     12. `Scene Challenge` / `Desafio de Cena` (4)
   - **Atualizar os textos dos movimentos alterados no `Sundered-Isles-Playkit.pdf` (em `en-US` e `pt-BR`):**
     - `Undertake an Expedition` / `Empreender uma Expedição` (Playkit p. 5): trocar *"espaço perigoso / fora do radar"* por *"navegar por uma rota desconhecida através de mares perigosos, encontrar caminho por terreno hostil ou explorar um local misterioso"* e *"Manter um perfil discreto: Role +sombra"*.
     - `Set a Course` / `Traçar um Curso` (Playkit p. 5): *"Quando você viajar por uma rota conhecida através de mares perigosos, por terreno hostil ou dentro de um local misterioso, role +suprimentos."*
     - `Withstand Damage` / `Resistir a Dano` (Playkit p. 7): incluir *"destruído ou afundado"* (*"destroyed or sunk"*), *"Segurar firme: Receba +1 de momentum"* e atualizar a tabela de `Starforged/Oracles/Moves/Withstand_Damage` com as 8 faixas do Playkit (incluindo `86–95`: *"Você perdeu equipamento, carga ou provisões. Sacrificar Recursos (-2)."*).
     - `Resupply` / `Reabastecer` (Playkit p. 8): 5ª opção exatamente como *"Equipar-se pelos estoques da sua embarcação: Role +suprimentos (carga)"* (em EN: *"Gear up from your ship's stores: Roll +supply (hold)"*).
     - `Repair` / `Reparar` (Playkit p. 8): incluir *"Sacrificar Recursos (carga)"* e atualizar a tabela de situações para **`Em uma instalação` (7 / 5)**, **`Ancorado` (*At anchor*: 4 / 2)**, **`Em navegação` (*Underway*: 3 / 1)**, **`Sob fogo` (*Under fire*: 2 / 0)**.
     - `Make a Discovery` / `Fazer uma Descoberta` e `Confront Chaos` / `Confrontar o Caos` (Playkit p. 5): atualizar os textos e as tabelas `Starforged/Oracles/Moves/Make_a_Discovery` e `Starforged/Oracles/Moves/Confront_Chaos` em `"Oracle Categories"` para as **20 linhas exatas** da página 5 do Playkit (em EN e PT-BR).
     - `Pay the Price` / `Pagar o Preço` (Playkit p. 9): garantir que a tabela `Starforged/Oracles/Moves/Pay_the_Price` tenha exatamente as faixas oficiais (com `39–44` unificada: *"The environment or terrain introduces a new hazard"* / *"O ambiente ou terreno introduz um novo perigo"*).
   - **Padronizar terminologia nos 148 Ativos de `dataforged/dist/starforged/dataforged.pt-br.json`:**
     - Em todos os 39 ativos com `Source.Title === "Sundered Isles"`: substituir `ímpeto` → `momentum` e `Ímpeto` → `Momentum`.
     - Substituir `porão` / `Porão` → `carga` / `Carga` em `Nau Capitânia`, `Navio à Vela`, `Porão Aprimorado` (renomear para **`Carga Aprimorada`**) e `Porão Expandido` (renomear para **`Carga Expandida`**).
     - No ativo `Tecnólogo`, substituir `propósito` → `juramento` onde se referir a *Vow*.

2. **Limpar `stargazer/src/lib/dataforged.ts`:**
   - Remover completamente `wasteforgedMoveCategories`, `cachedWasteforgedPtBr`, `SCIFI_REPLACEMENTS`, `sanitizeSciFiText`, `sanitizeOracleTree`, `buildWasteforgedPtBr` e as importações de `FO4_CHAOS`, `FO4_DISCOVERY` e `wasteforged-core.json`.
   - Fazer `getStarforgedForLocale(locale)` retornar diretamente `getDataforgedDataset(locale)` e `getCurrentStarforged()` retornar `getDataforgedDataset(activeLocale.value)`.
   - Isso restaura automaticamente `'Setting Truths'` em PT-BR no componente `Truth.vue`.

3. **Excluir o arquivo de movimentos intrusos:**
   - Deletar `stargazer/src/data/wasteforged-core.json`.

4. **Remover `Suportar Radiação` (`endureContamination`) do sistema de Combate:**
   - Em `stargazer/src/components/Combat/types.ts`: remover `'endureContamination'` do tipo `SufferMoveId`.
   - Em `stargazer/src/components/Combat/rules.ts`: remover o item `{ id: 'endureContamination', ... }` de `SUFFER_MOVES` e qualquer branch `case 'endureContamination'` ou alerta que dispare `triggerContamination`.
   - Em `stargazer/src/components/Combat/useCombatUi.ts`: remover `triggerContaminationSuffer` e suas referências.
   - Em `stargazer/src/components/Combat/SufferMovesSection.vue`: remover `contaminationRanks`, o bloco `v-if="move.id === 'endureContamination'"`, o emit `'suffer-contamination'` e a importação de `getContaminationTotalTicks`.
   - Em `stargazer/src/components/Combat/SufferMoveDialog.vue` e `CombatPanel.vue` / `CombatResultCard.vue`: remover o listener `@suffer-contamination` e qualquer botão `triggerContamination`.

### Verificação da Etapa 2
```bash
cd /home/caio/Documentos/github/worldforged/dataforged
npm test
npm run test:translation
npm run build

cd /home/caio/Documentos/github/worldforged/stargazer
npx tsc --noEmit
yarn lint
```

---

## Etapa 3 — Exclusão de Oráculos Não-Oficiais e Isolamento Estrito por Modo

### Objetivo
Remover 100% dos oráculos não-oficiais (Eberron, Fallout 4, Wasteforged/Estruturas e Dado de Bizarrices), restringir os oráculos e geradores automáticos de Starforged exclusivamente ao modo `starforged`, montar o `OSpace.vue` ausente e isolar os Oráculos Personalizados por modo.

### Passos Exatos
1. **Excluir os 7 arquivos de oráculos não-oficiais:**
   - `stargazer/src/components/Oracles/OEberron.vue`
   - `stargazer/src/lib/eberronOracles.ts`
   - `stargazer/src/components/Oracles/OFallout4.vue`
   - `stargazer/src/lib/fallout4Oracles.ts`
   - `stargazer/src/components/Oracles/OWasteforged.vue`
   - `stargazer/src/lib/structures.ts`
   - `stargazer/src/data/wasteforged-structures.json`

2. **Limpar flags e overrides de oráculos nos modos:**
   - Em `stargazer/src/modes/types.ts`: remover `falloutOracles` e `eberronOracles` de `IModeFeatures`.
   - Em `stargazer/src/modes/starforged.ts`, `wasteforged.ts` e `eberron.ts`: remover essas duas flags.
   - Em `stargazer/src/modes/wasteforged.ts`: remover os blocos `oracles: { categories: ..., fields: ... }` de `i18nOverrides['pt-BR']` e `i18nOverrides['en-US']` (linhas ~105–129 e ~189–213).
   - Em `stargazer/src/components/models.ts`:
     - Remover o tipo `WeirdnessMode` e a propriedade `weirdnessMode` de `IConfig` e `ICampaign`.
     - Adicionar `mode?: CampaignMode;` na interface `ICustomOracle`.

3. **Refatorar `stargazer/src/components/Oracles/Oracles.vue`:**
   - Remover os blocos duplicados de `<o-eberron />`, além de `<o-fallout4 />` e `<o-wasteforged />`, e seus imports/registros.
   - Importar e registrar `OSpace` (`./OSpace.vue`).
   - Envolver **todas** as categorias oficiais de Starforged (`OCore`, `OSpace`, `OPlanet`, `OSettlement`, `OStarship`, `ONPC`, `OCreature`, `ODerelict`, `OVault`, `OFaction`, `OLocationTheme`, `OMisc`) em `<template v-if="activeMode.id === 'starforged'"> ... </template>`.
   - Manter `<q-expansion-item>` de **Oráculos Personalizados (`<o-custom />`)** visível em **todos os 3 modos** (e usar `:default-opened="activeMode.id !== 'starforged'"` para que em Fallout/Eberron o jogador já veja seus oráculos personalizados prontos para criar/rolar).
   - Em `addOracle()`: gravar `editorData.value.mode = activeMode.value.id;`.

4. **Isolar Oráculos Personalizados por modo (`store/oracles.ts` e `OCustom.vue`):**
   - Em `stargazer/src/components/Oracles/OCustom.vue`: importar `useCampaign` e filtrar `sortedOracleData` por `(o.mode || 'starforged') === (campaign.data.mode || 'starforged')`.
   - Em `stargazer/src/store/oracles.ts`: em `loadData()`, se um oráculo importado não tiver `mode`, atribuir `useCampaign().data.mode || 'starforged'`.

5. **Limpar `stargazer/src/components/Widgets/QuickSearchModal.vue`:**
   - Remover a importação de `ORACLE_FILES` / `resolveTag`, o computed `wfResults`, a função `rollWf` e a seção de template `<!-- Wasteforged Oracles -->`.
   - Em `oracleResults`: retornar `[]` imediatamente se `campaign.data.mode !== 'starforged'`.
   - Adicionar busca nos `useOracles().data` filtrados pelo modo ativo (`(o.mode || 'starforged') === (campaign.data.mode || 'starforged')`), permitindo rolar com `oracle.rollCustom(o.$id)`.

6. **Remover o Dado de Bizarrices de `stargazer/src/components/Widgets/Roller.vue`:**
   - Remover a importação de `IWeirdnessRollResult` / `rollWeirdnessDie` de `src/lib/structures`.
   - Remover `withWeirdness`, `weirdnessRollRes`, o botão `icon="mdi-radioactive"` (linhas `139–148`), o `<q-badge v-if="weirdnessRollRes">` (linhas `15–17`) e a seção `☢ BIZARRICE:` (linhas `22–24`).

7. **Isolar geradores inline de Starforged (Facções, Relacionamentos e Nomes):**
   - Em `stargazer/src/lib/generators.ts`: remover a importação de `resolveTag` (`src/lib/structures`) e remover o condicional `ashes-inspired` nas linhas `102–108`, deixando apenas as chamadas oficiais `oracle.roll('Starforged/Oracles/Factions/Projects')` e `oracle.roll('Starforged/Oracles/Factions/Leadership')`.
   - Em `stargazer/src/lib/names.ts`: remover todas as importações de `fallout4Oracles` e o helper `isWasteforged()`, deixando apenas os oráculos oficiais de Starforged.
   - Em `stargazer/src/components/Widgets/NameInput.vue`: ler `activeMode` via `useCampaign()`; quando `campaign.data.mode !== 'starforged'`, **ocultar** os dois botões de apêndice (`mdi-dice-6` e `mdi-format-list-bulleted`), deixando o campo como texto livre limpo.
   - Em `stargazer/src/pages/Campaign.vue`: adicionar `v-if="activeMode.id === 'starforged'"` nos botões `mdi-dice-6` de **Gerar Facção** (linha `14`) e **Gerar Relacionamento** (linha `56`).
   - Em `stargazer/src/components/Faction.vue`: ler `isStarforged = computed(() => useCampaign().data.mode === 'starforged')` e adicionar `v-if="isStarforged"` no botão `rerollAll` (linha `13`) e em todos os botões `mdi-dice-6` / `add` de rolagem nos campos (`type`, `leadership`, `influence`, `sphere`, `projects`, `relationships`, `quirks`, `rumors`).
   - Em `stargazer/src/lib/campaign.ts`: passar `mode: CampaignMode = 'starforged'` para `NewCharacter(mode)`. Quando `mode !== 'starforged'`, inicializar `name: ''` e `callsign: ''` (sem rolar nomes espaciais de Starforged). Em `NewCampaign(mode, name)`, usar `defaultName = translateKey('campaign.defaults.newCampaignPrefix')` caso `character.name` esteja vazio.

### Verificação da Etapa 3
```bash
cd /home/caio/Documentos/github/worldforged/stargazer
grep -rn "eberronOracles\|fallout4Oracles\|structures\|wasteforged-structures\|weirdnessMode" src/ || true
npx tsc --noEmit
yarn lint
```
*(O `grep` deve retornar vazio.)*

---

## Etapa 4 — Remoção de "Adicionar Região Personalizada", Seção "Regiões", Presets de "Cenário" e Limpeza de Exportação/Branding

### Objetivo
Remover completamente as configurações de Regiões Personalizadas e Cenários não-oficiais, limpar o seletor de Região do mapa de Fallout, corrigir textos institucionais `Pip-Boy` e sanear a exportação de arquivos.

### Passos Exatos
1. **Remover Regiões e Cenários de `stargazer/src/layouts/MainLayout.vue`:**
   - Deletar o `<q-expansion-item icon="mdi-map-marker-radius" :label="$t('nav.regions')">...</q-expansion-item>` (linhas `292–335`).
   - Deletar os dois `<q-expansion-item>` de Cenário (`activeMode.id === 'wasteforged'` linhas `337–351` e `activeMode.id === 'eberron'` linhas `353–367`).
   - No `<script>` de `MainLayout.vue`: remover `defaultRegions`, `NewFaction`, `ERegion`, `enumOptions`, `newRegionName`, `newRegionBase`, `baseRegionOptions`, `addRegion`, `removeRegion`, `commonwealthArmed`, `commonwealthTimer`, `applyCommonwealthPreset`, `handleCommonwealthClick` e `loadKhorvaireFactions` (e removê-los do `return`).
   - Adicionar `v-if="activeMode.features.bootScreen"` no `<q-item>` do toggle `config.data.skipBoot` (linha `377`).
   - No modal `Sobre` (linha `682`): trocar `<b>Pip-Boy 3000 Mk IV</b> — Fallout 4 Companion App` por `<b>Worldforged</b> — Multi-Setting RPG Companion App`.

2. **Remover `IRegionConfig` e helpers de região:**
   - Em `stargazer/src/components/models.ts`: remover `IRegionConfig` e `regions?: IRegionConfig[]` de `IConfig`.
   - Em `stargazer/src/lib/config.ts`: remover `defaultRegions`, `getRegionOptions`, `resolveBaseRegion` e a propriedade `regions` de `NewConfig()`.
   - Em `stargazer/src/store/config.ts`: remover a importação de `defaultRegions` e o `if (!this.data.regions ...)` (linhas `62–64`).

3. **Atualizar os consumidores de `ERegion` (Starforged fixo, Fallout sem seletor):**
   - Em `stargazer/src/components/Sector/StarforgedSectorView.vue`: substituir `getRegionOptions(config.data, i18nT)` por `enumOptions(Object.values(ERegion), 'enums.region')`, e em `sectorRegion(sectorIdx)` retornar `(campaign.data.sectors[sectorIdx]?.region as ERegion) || ERegion.Terminus`.
   - Em `stargazer/src/components/Sector/StarforgedCell.vue`: substituir `resolveBaseRegion(...)` por `(campaign.data.sectors[props.sectorID]?.region as ERegion) || ERegion.Terminus`.
   - Em `stargazer/src/components/Oracles/OPlanet.vue`, `OSettlement.vue`, `OStarship.vue` e `OSpace.vue`: remover `getRegionOptions`/`resolveBaseRegion` e usar `enumOptions(Object.values(ERegion), 'enums.region')` diretamente com `regionSelect.value as ERegion`.
   - Em `stargazer/src/components/Sector/WasteforgedSectorView.vue`: remover os dois `<q-select :label="$t('common.region')">` (desktop linhas `24–33` e mobile linhas `59–68`), a importação de `getRegionOptions` e `regionOpts`.

4. **Corrigir exportação de backups e Diário:**
   - Em `stargazer/src/store/campaign.ts`:
     - Em `exportData()` (linha `418`): trocar `PipBoy-campaign-${now()}.json` por `worldforged-campaigns-${now()}.json`.
     - Em `exportJournal()` (linhas `239–264`): trocar o nome do arquivo para `worldforged-${this.data.mode}-journal-${now()}.html`, ler as cores do tema ativo (`document.documentElement.style` ou `defaultTheme(this.data.mode)`) para o `<style>` em vez de `#09170c`/`#18ff62`, e construir o `<h3>` usando `const h3 = doc.createElement('h3'); h3.textContent = j.title;` + `<div class="content">` (evitando interpolação insegura de `j.title` em `innerHTML`).
   - Em `stargazer/src/store/oracles.ts` (linha `106`) e `stargazer/src/store/assets.ts` (`exportData()`): trocar prefixo `PipBoy-` por `worldforged-`.

### Verificação da Etapa 4
```bash
cd /home/caio/Documentos/github/worldforged/stargazer
grep -rn "getRegionOptions\|resolveBaseRegion\|addRegion\|PipBoy-" src/ || true
npx tsc --noEmit
yarn lint
```

---

## Etapa 5 — Isolamento de Temas, Correção da Grade Verde em Starforged e Restauração Visual

### Objetivo
Eliminar completamente o vazamento de verde e da estética Pip-Boy nos modos Starforged e Eberron, restaurar as cores multicor originais nos cards espaciais (`S*.vue`) e cabeçalhos de movimentos (`Move.vue`), e corrigir os bugs do mapa de Starforged (`starfield` e `locationSector`).

### Passos Exatos
1. **Corrigir `stargazer/src/css/quasar.variables.scss`:**
   - Trocar a paleta padrão de compilação de verde Pip-Boy para base neutra Nord (Worldforged):
     - `$primary: #81a1c1;`, `$secondary: #4c566a;`, `$accent: #88c0d0;`, `$dark: #2e3440;`, `$dark-page: #2e3440;`, `$bg-card: #3b4252;`, `$field: #434c5e;`, `$positive: #a3be8c;`, `$negative: #bf616a;`, `$info: #88c0d0;`, `$warning: #ebcb8b;`
   - Restaurar as cores multicor originais de Starforged para os 9 objetos de setor (espelhando `src/lib/colours.ts`):
     - `$star: #6d72a4;`, `$planet: #7368b0;`, `$settlement: #9d5a9f;`, `$ship: #ad6398;`, `$person: #9e708f;`, `$creature: #3c8ab5;`, `$derelict: #427a99;`, `$vault: #427074;`, `$sighting: #25827e;`
   - Restaurar cores multicor distintas para as categorias de movimentos (`$session`, `$adventure`, `$quest`, `$connection`, `$exploration`, `$combat`, `$suffer`, `$threshold`, `$recover`, `$legacy`, `$fate`, `$scene`), evitando verde monocromático.

2. **Escopar 100% da estética Pip-Boy em `stargazer/src/css/app.scss`:**
   - Em `:root`: definir variáveis neutras default (base Nord) em vez de `#040c06` / `#18ff62`.
   - Mover as regras angulares e de brilho neon (`.q-card`, `.q-btn`, `.q-chip`, `.q-badge`, `.wf-tactical-card`, `.pip-frame`, `.q-field--standout`, `.q-field--outlined`, `.q-drawer--dark`, `.q-menu--dark` com `--pip-glow-soft` e `border-radius: 2px`) para dentro do seletor **`[data-mode='wasteforged']`**!
   - Mover `.pip-mono, .wf-mono { font-family: ShareTechMono... }` para **`[data-mode='wasteforged'] .pip-mono, [data-mode='wasteforged'] .wf-mono`**, para que Starforged e Eberron usem a tipografia padrão `Encode, OpenSans, sans-serif`.
   - Para `[data-mode='starforged']` e `[data-mode='eberron']`, definir regras limpas e modernas usando `var(--sf-card-bg)`, `var(--sf-dark-bg)`, `var(--sf-text-color)` e `border-radius: 6px` sem `inset box-shadow` neon.
   - Garantir que `body.body--light` (usado nos temas claros `khorvaireParchment` e `instituteWhite`) aplique `color: var(--sf-text-color)` e `background: var(--sf-dark-bg)`, e que `.classic-header` / `.classic-footer` respeitem `color: var(--sf-text-color)` em vez de `text-white` fixo.

3. **Corrigir `StarforgedHexMap.vue` e isolar CSS de `HexMap.vue`:**
   - Em `stargazer/src/components/Sector/StarforgedHexMap.vue`:
     - Trocar a classe raiz `.hexmap-shell` por `.sf-hexmap-shell` e escopar todo o `<style lang="sass">` abaixo de `.sf-hexmap-shell`.
     - Trocar `stroke: $secondary` (linha `595`) por `stroke: var(--q-secondary)`.
     - Trocar `stroke: #ebcb8b` (linha `599`) por `stroke: var(--q-primary)`.
     - Na linha `61` (*"Ir para cá"*): chamar um método `setPlayerHere()` que atualiza **ambos** `campaign.data.character.location = selectedID.value` e `campaign.data.character.locationSector = config.data.sector`.
     - Em `renderPlayer()` (linha `372`): checar `const locSector = campaign.data.character.locationSector; if (locSector !== undefined && locSector !== config.data.sector) return;`, limpar `.ship` antes do `if`, e observar `[campaign.data.character.location, campaign.data.character.locationSector]`.
   - Em `stargazer/src/components/Sector/HexMap.vue`:
     - Trocar `.hexmap-shell` por `.wf-hexmap-shell` e prefixar todos os seletores em `<style lang="sass">` com `.wf-hexmap-shell` (para nunca colidir com `StarforgedHexMap.vue`).
   - Em `stargazer/src/lib/config.ts` (`NewConfig.map`) e `stargazer/src/store/config.ts` (`populateStore`): adicionar `starfield: true` por padrão.

4. **Limpar vazamentos visuais nos componentes compartilhados:**
   - `stargazer/src/components/Stats/Stat.vue`: trocar `var(--pip-phosphor)` / `var(--pip-border)` por `var(--q-primary)` / `rgba(128, 128, 128, 0.35)` (ou manter brilho apenas sob `[data-mode='wasteforged']`).
   - `stargazer/src/components/Assets/Asset.vue` e `Assets.vue`:
     - Mostrar o seletor *"Ícone Pip-Boy / Fallout 4"* (`Asset.vue` linha `134`) **somente** quando `activeMode.id === 'wasteforged'`.
     - Quando `activeMode.id !== 'wasteforged'`, em vez de renderizar `<pip-icon>` com SVGs FO4 nos ativos, renderizar um `<q-icon>` MDI temático por categoria (`mdi-rocket-launch` para Veículo de Comando, `mdi-puzzle` para Módulo, `mdi-shuttle` para Veículo de Apoio, `mdi-compass` para Caminho, `mdi-paw` para Companheiro, `mdi-medal` para Feito).
     - Trocar `style="border-bottom: 1px solid var(--pip-border)"` em `Assets.vue` (linha `138`) por `border-bottom: 1px solid rgba(128, 128, 128, 0.25)`.
   - `stargazer/src/components/Oracles/Oracles.vue` (linhas `231–235`): trocar `background: var(--pip-bg-surface); border: 1px solid var(--pip-border)` por `background: var(--sf-card-bg); border: 1px solid rgba(128, 128, 128, 0.2)` (e aplicar estilo Pip-Boy somente em `[data-mode='wasteforged']`).
   - `stargazer/quasar.config.js` (linhas `161–162`) e `stargazer/src/index.template.html` (linhas `12`, `14`): atualizar `background_color` para `#2e3440` e `theme_color` / `mask-icon color` para `#81a1c1`.

### Verificação da Etapa 5
```bash
cd /home/caio/Documentos/github/worldforged/stargazer
npx tsc --noEmit
yarn lint
yarn build:pwa
```

---

## Etapa 6 — Refatoração do Mapa de Eberron (`ImageAtlasMap.vue`)

### Objetivo
Padronizar o marcador de Eberron como **pino SVG vetorial preto com leve borda branca**, simplificar o marcador para **apenas Nome opcional (vazio por padrão) e Notas**, e sincronizar o toggle de nomes com `config.data.map.showLabels`.

### Passos Exatos
1. **Atualizar `stargazer/src/components/models.ts`:**
   - Em `IAtlasPin`, tornar `category?: AtlasPinCategory` opcional (ou remover `AtlasPinCategory` se nada mais usar, mantendo compatibilidade caso um save antigo traga campos extras ignorados). Os campos ativos passam a ser apenas:
     ```ts
     export interface IAtlasPin {
       id: string;
       xPct: number;
       yPct: number;
       title: string;
       notes: string;
     }
     ```

2. **Refatorar `stargazer/src/components/Sector/ImageAtlasMap.vue`:**
   - **Toggle de nomes persistido:** Remover `const showLabels = ref(true);` e vincular o `<q-toggle>` do topo diretamente a `v-model="config.data.map.showLabels"` (garantindo que `config.data.map.showLabels` funcione igual a Starforged e Fallout).
   - **Pino SVG preto com leve borda branca:** Substituir o `<span class="atlas-pin__marker" :style="{ WebkitMaskImage: ... }" />` por um `<svg>` inline em formato de pino/gota:
     ```html
     <svg class="atlas-pin__svg" viewBox="0 0 24 32" aria-hidden="true">
       <path
         d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 7.6 10.5 18.5 10.5 18.5S22.5 19.6 22.5 12C22.5 6.2 17.8 1.5 12 1.5z"
         fill="#000000"
         stroke="#ffffff"
         stroke-width="2"
         stroke-linejoin="round"
       />
       <circle cx="12" cy="11.5" r="3" fill="#ffffff" opacity="0.9" />
     </svg>
     ```
     *(Ajustar `.atlas-pin` para manter tamanho proporcional de cidade e sombra suave `filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.7))`.)*
   - **Nome opcional sem poluição:**
     - Em `createPinAt(xPct, yPct)`: inicializar `title: ''` (string vazia) em vez de `t('atlas.untitledPin')`.
     - No mapa: renderizar `<span v-if="config.data.map.showLabels !== false && pin.title.trim()" class="atlas-pin__label">{{ pin.title }}</span>`.
     - Estilizar `.atlas-pin__label` de forma limpa e legível como rótulo de célula (texto branco em negrito com leve contorno escuro `text-shadow` ou fundo discreto).
   - **Simplificação dos campos e busca:**
     - Remover `PIN_META`, `pinIcon`, `pinColor`, `categoryOptions`, `selectedCategories` e `factionOptions`.
     - Na barra de busca abaixo do mapa: deixar apenas o `<q-input v-model="searchText">` em `col-12` (removendo o `<q-select>` de filtro por categoria).
     - Na lista de marcadores (`<q-expansion-item>`) e no modal **Pin Editor Dialog**: manter apenas os campos **`title` (Nome opcional)** e **`notes` (Notas `autogrow`)**, além dos botões *Centralizar no mapa*, *Transformar em Juramento*, *Excluir* e *Fechar*.
     - Na lista textual abaixo do mapa, usar `pin.title.trim() || $t('atlas.untitledPin')` apenas como rótulo do item da lista.

3. **Remover ativo obsoleto:**
   - Deletar `stargazer/public/maps/eberron/pin-marker.png`.

### Verificação da Etapa 6
```bash
cd /home/caio/Documentos/github/worldforged/stargazer
npx tsc --noEmit
yarn lint
```

---

## Etapa 7 — Ficha (*Treasury Ledger* Universal + Radiação Legada), Guia de Referência e Glossário `i18n`

### Objetivo
Desligar o toggle de Radiação por padrão (internacionalizando o componente legado), padronizar o *Treasury Ledger* do Playkit (p. 14) nos 3 modos, reescrever `reference.ts` com as regras universais do Playkit e unificar todas as chaves de `i18n/pt-BR.ts` e `i18n/en-US.ts`.

### Passos Exatos
1. **Radiação legada desligada por padrão e internacionalizada:**
   - Em `stargazer/src/lib/config.ts` (`NewConfig()`): alterar `radiationTrack: false`.
   - Em `stargazer/src/store/config.ts` (`populateStore()`): alterar o fallback `if (this.data.radiationTrack === undefined) this.data.radiationTrack = false;`.
   - Em `stargazer/src/components/Tracks/ContaminationTrack.vue`: substituir todos os textos fixos em português (`Remover 1 Bloqueio`, `COLAPSO CELULAR`, `Rolar +Ferro`, `Rolar +Coração`, `Fechar`, `Sucesso Forte/Fraco/Falha`) por chamadas `$t('contamination.*')` e adicionar as respectivas chaves em `pt-BR.ts` e `en-US.ts`.

2. **Padronizar o *Treasury Ledger* (Playkit p. 14) nos 3 modos:**
   - Refatorar `stargazer/src/components/Tracks/ScrapLedger.vue` (pode manter o nome do arquivo para evitar churn de imports, ou renomear e atualizar `Character.vue`):
     - **Remover** completamente a mecânica homebrew de Fallout: `newTag`, `tagLabel`, `[Mecânica]/[Eletrônica/Nuclear]/[Química/Médica]`, `grantTagMomentum`, `liquidateEntry`, `buyOneSupply`, botão *"Compra 1×/Estadia"* e textos de *Caps / Exotraje / Núcleos de Fusão*.
     - **Manter** a estrutura limpa do *Treasury Ledger* do Playkit (p. 14):
       - Cabeçalho com título via `$t('ledger.title')`, total disponível, e alternância opcional *Livro-Razão / Barra Abstrata (`WealthTrack`)*.
       - Controle de **Manutenção (`Upkeep`)** (`-` / valor / `+` e botão *Pagar Manutenção*).
       - Lista de entradas: cada entrada tem checkbox (ou nome editável) + **1 a 5 círculos (`OOOOO`)** clicáveis para marcar/gastar valor + seletor de valor `1–5` + botão excluir.
       - Formulário compacto para adicionar nova entrada (Nome + Valor `1–5` + botão Adicionar).
     - Substituir **100%** dos textos e notificações hardcoded por chaves `$t('ledger.*')` (em `pt-BR.ts` e `en-US.ts`).
   - Em `stargazer/src/pages/Character.vue` (linhas `220–229`): renderizar `<scrap-ledger>` (Livro-Razão do Tesouro) nos **3 modos** sempre que `config.data.wealthTrack` estiver ativo (já que o próprio componente oferece a alternância entre Livro-Razão detalhado e Barra Abstrata `WealthTrack`).
   - Em `stargazer/src/modes/starforged.ts`, `wasteforged.ts` e `eberron.ts`: atualizar `features.resourceLedger: true` em todos os 3 modos e remover overrides obsoletos de `scrap.*` / `character.wealth` onde não forem mais necessários.

3. **Reescrever `stargazer/src/data/reference.ts` (EN e PT-BR):**
   - Remover as seções homebrew de Fallout (*Wasteforged Survival Mechanics*, *Radiação e Bloqueios X*, *Sucata/Tags*, *Dado de Bizarrices*).
   - Preencher `REFERENCE_EN` e `REFERENCE_PT` com as 6 seções universais fiéis ao `Sundered-Isles-Playkit.pdf`:
     1. `commonTerms` — *Common Terms / Termos Comuns* (Playkit p. 3: *When you...*, *Roll +Stat*, *Add +X*, *Take +X*, *Mark Progress*, *Mark Progress Twice*, *Progress Move*).
     2. `stats` — *Attributes / Atributos* (`Edge/Gume`, `Heart/Coração`, `Iron/Ferro`, `Shadow/Sombra`, `Wits/Centelha`).
     3. `combat` — *Combat States / Estados de Combate* (Playkit p. 6: *In Control / No Controle* e *In a Bad Spot / Em Apuros*).
     4. `clocks` — *Campaign & Tension Clocks / Relógios de Campanha e Tensão* (Playkit p. 10).
     5. `impacts` — *Impacts / Impactos* (Playkit p. 15: Penalidade de Momentum, Infortúnios, Fardos, Efeitos Duradouros e Problemas de Veículo — *Avariado / Amaldiçoado*).
     6. `ranks` — *Challenge Ranks / Ranques de Desafio* (*Problemático, Perigoso, Formidável, Extremo, Épico* — sem coluna de Radiação).

4. **Unificar `stargazer/src/i18n/pt-BR.ts` e `stargazer/src/i18n/en-US.ts`:**
   - Em `pt-BR.ts`, aplicar o glossário oficial em **todas** as chaves:
     - `Ímpeto` → `Momentum` (e `ÍMP` → `MOM`).
     - `Propósito` → `Juramento` / `Missão` (ex.: `Jurar um Juramento Extremo...`, `Abandonar Juramento`).
     - `Irreparável` → `Amaldiçoado` (`impacts.items.Cursed`, `assets.conditions.cursed`, `combat.result.actions.markCursed`, `combat.choices.markCursed`).
     - `Entrar em Combate` → `Entrar na Luta`, `Confrontar / Revidar` → `Revidar`, `Suportar Ferimentos` → `Suportar Dano`, `Batalha` → `Batalhar`.
     - Atualizar avisos `loadCustomAssetsWarn`, `loadCustomOraclesWarn`, `aboutCopyrightSf`, `aboutPlanetTokens` para **Worldforged**.
   - Remover chaves órfãs (em **ambos** `pt-BR.ts` e `en-US.ts`): `nav.regions`, `nav.addRegion`, `nav.baseOracleTable`, `nav.scenario`, `nav.loadCommonwealth`, `nav.confirmCommonwealth`, `nav.commonwealth*`, `eberron.scenario*`, `eberron.factionsLoaded`, `oracles.categories.eberron`, `oracles.categories.fallout4`, `oracles.categories.wasteforged`, `combat.moveTitles.endureContamination`, `combat.suffer.moves.endureContamination`, `combat.result.triggerContamination`, `atlas.category`, `atlas.filterCategory`, `atlas.categories`.
   - Adicionar novas chaves (`ledger.*`, `contamination.*`, `moves.expandAll`, `moves.collapseAll`) em **ambos** os arquivos.

### Verificação da Etapa 7
```bash
cd /home/caio/Documentos/github/worldforged/stargazer
yarn test:i18n
npx tsc --noEmit
yarn lint
```
*(O `yarn test:i18n` DEVE imprimir `PASS: i18n parity check succeeded`.)*

---

## Etapa 8 — UX/UI: Accordions por Categoria em Movimentos (`Moves.vue`) e Polimento Mobile

### Objetivo
Organizar a aba/gaveta de Movimentos em accordions colapsáveis por categoria (2 níveis: Categoria → Movimento) com busca inteligente, escopar CSS de `Move.vue` e corrigir os problemas de responsividade mobile.

### Passos Exatos
1. **Refatorar `stargazer/src/components/Moves/Moves.vue`:**
   - Criar um `computed` `filteredCategories` que mapeia `activeStarforged.value['Move Categories']`, filtrando `category.Moves` com a função `show(category.Name, move)` e descartando categorias cujo array de movimentos filtrados fique vazio.
   - Criar um estado reativo `openCategories = ref<Record<string, boolean>>({})` (todas fechadas por padrão para visual limpo) e `isSearching = computed(() => Boolean((filter.value || '').trim()))`.
   - Adicionar ao lado do `<q-input v-model="filter">` um botão compacto de alternar todas as categorias (`expandAll` / `collapseAll` usando `mdi-unfold-more-horizontal` / `mdi-unfold-less-horizontal`).
   - Renderizar cada categoria em `filteredCategories` dentro de um `<q-expansion-item>`:
     - `:model-value="isSearching ? true : Boolean(openCategories[cat.$id])"`
     - `@update:model-value="(val) => { if (!isSearching) openCategories[cat.$id] = val; }"`
     - Cabeçalho com ícone da categoria, título `.sf-header text-h6`, borda/acento lateral com a cor da categoria e `<q-badge>` com o número de movimentos (`cat.moves.length`).
   - Dentro do accordion da categoria, renderizar os `<move>` (2º nível colapsável).

2. **Refatorar `stargazer/src/components/Moves/Move.vue`:**
   - Adicionar `scoped` em `<style lang="sass" scoped>` (para que `ul` e `ul li` não vazem globalmente no site).
   - Usar `:deep(ul)` / `:deep(li)` apenas para o markdown renderizado dentro de `.move-body`.
   - Simplificar a `caption` para não repetir o nome da categoria (ex.: `${props.move.Source.Title} (${t('moves.pageAbbr')} ${props.move.Source.Page || '?'})`).

3. **Polimento de responsividade mobile:**
   - Em `stargazer/src/layouts/MainLayout.vue`:
     - Exibir o `q-btn-toggle` de idioma (`PT / EN`) no `<q-toolbar>` apenas quando `v-if="$q.screen.gt.xs"`, e adicionar um `<q-item>` com esse mesmo seletor de idioma no topo do `<q-drawer>` esquerdo quando `$q.screen.lt.sm`.
     - No rodapé mobile dos modos clássicos (linhas `586–592`), adicionar rótulos curtos (`no-caps` + classe compacta) nas 5 abas inferiores (`Ficha`, `Ativos`, `Desafios`, `Combate`, `Setor/Atlas`).
   - Em `stargazer/src/components/Assets/Assets.vue`:
     - Alterar `:breakpoint="400"` (linha `34`) para `:breakpoint="600"`.
     - Em `selectAsset(id)`: adicionar `if ($q.screen.lt.sm) showList.value = false;` para fechar automaticamente a lista e mostrar a carta selecionada no celular.

### Verificação da Etapa 8
```bash
cd /home/caio/Documentos/github/worldforged/stargazer
yarn test:i18n
npx tsc --noEmit
yarn lint
yarn build:pwa
```

---

## Etapa 9 — Atualização da Suíte E2E e Validação Final Completa

### Objetivo
Atualizar os testes E2E para o comportamento corrigido e executar todas as verificações automatizadas do repositório.

### Passos Exatos
1. **Revisar e atualizar `e2e/tests/worldforged-multimode.test.mjs`** (e demais arquivos em `e2e/tests/` caso falhem por mudança de seletor/texto):
   - Validar que ao alternar entre `Starforged`, `Wasteforged` e `Eberron`:
     - Starforged exibe as 14 Verdades em PT-BR (não em inglês) e a grade hexagonal não renderiza `#0c2e16` / `#18ff62`.
     - Os oráculos de Starforged aparecem **somente** em `Starforged` (incluindo `Espaço`), e nenhum oráculo de Fallout/Eberron/Wasteforged existe.
     - Em `Eberron`, clicar no mapa cria um marcador SVG preto com borda branca sem preencher *"Marcador sem título"*, com campos apenas de Nome e Notas, e o toggle de nomes persiste.
     - Nas Configurações, não existe *"Adicionar Região Personalizada"* nem presets de Cenário, e o toggle de Radiação inicia desligado.
     - Em Movimentos, existem exatamente 12 categorias em accordions colapsáveis, sem *Suportar Radiação* nem *Vasculhar & Negociar Sucata*.

2. **Executar a bateria completa de verificação do repositório:**
   ```bash
   cd /home/caio/Documentos/github/worldforged
   ./verify-pr.sh
   cd /home/caio/Documentos/github/worldforged/stargazer
   yarn build:pwa
   ```
   *(Se o ambiente tiver Playwright/Chromium disponível em `e2e/`, rodar também os testes E2E em `/home/caio/Documentos/github/worldforged/e2e`.)*

3. **Checagem final de `git status`:**
   - Garantir que não restou nenhum arquivo temporário ou lixo de build fora do `.gitignore` e que todas as 9 etapas do plano foram concluídas.
