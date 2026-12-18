# Plano de Implementação — Worldforged (Guia Passo a Passo)

> **Instruções obrigatórias para o agente/modelo executor:**
> 1. **Execute UMA etapa por vez**, na ordem exata (`Etapa 0` → `Etapa 7`). **NUNCA** tente editar dezenas de arquivos de etapas diferentes de uma só vez.
> 2. **Ao final de CADA etapa**, execute os comandos da seção **"Verificação da Etapa"** correspondente. Só avance para a próxima etapa quando o build e os testes passarem com zero erros.
> 3. **Não instale novas bibliotecas externas.** Use apenas o que já existe no projeto (`vue`, `quasar`, `pinia`, `dexie`, `vue-i18n`, `uuid`, `honeycomb-grid`, `@svgdotjs/svg.js`).
> 4. **Respeite rigorosamente as regras de negócio de cada modo:**
>    - **Verdades de Campanha (`Truth.vue`)**: existem **SOMENTE** em `starforged`. **NÃO** exiba Verdades em `wasteforged` nem em `eberron`.
>    - **Combate (`components/Combat/`)**: mantenha o combate atual do `pip-boy` como **combate único para os 3 modos** (apenas ocultando radiação/contaminação quando o modo não usar trilha de perigo).
>    - **Aba Setores do `starforged`**: **REMOVA** o botão/função `"Gerar Sistema Estelar"` (`generateStarSystem`) e **REFATORE** os cards `S*.vue` (especialmente `SStarship.vue` e `SNPC.vue`) para nunca espremer vários inputs em `row no-wrap`.
>    - **Aba Mapa do `eberron`**: usa **mapas de imagem de RPG** (`ImageAtlasMap.vue`) com pan/zoom e **marcador universal** posicionado por coordenadas percentuais (`xPct`, `yPct`) sobre cidades e locais.

---

## Fontes de Referência

- **Base principal (mais atual, com 148 ativos e combate novo):** `/home/caio/Documentos/github/pip-boy`
- **Fonte para resgate de componentes Starforged e E2E:** `https://github.com/CaioTome/stargazer-ptbr.git` (clone em pasta temporária `/tmp/stargazer-ptbr` durante a Etapa 0)
- **Repositório alvo:** `/home/caio/Documentos/github/worldforged`

---

## Etapa 0 — Bootstrap do Código-Base

### Objetivo
Trazer o código do `pip-boy` como base funcional do `worldforged`, trazer a pasta `e2e/` do `stargazer-ptbr` e garantir que tudo compila antes de iniciar as refatorações.

### Passos Exatos

1. **Clonar `stargazer-ptbr` temporariamente (se ainda não estiver em `/tmp/stargazer-ptbr`):**
   ```bash
   git clone --depth 1 https://github.com/CaioTome/stargazer-ptbr.git /tmp/stargazer-ptbr
   ```

2. **Copiar a base do `pip-boy` para `/home/caio/Documentos/github/worldforged`:**
   - Copiar `/home/caio/Documentos/github/pip-boy/dataforged` → `/home/caio/Documentos/github/worldforged/dataforged` (sem `node_modules`).
   - Copiar `/home/caio/Documentos/github/pip-boy/FO4Icons` → `/home/caio/Documentos/github/worldforged/FO4Icons`.
   - Copiar `/home/caio/Documentos/github/pip-boy/stargazer` → `/home/caio/Documentos/github/worldforged/stargazer` (mantendo o nome da pasta `stargazer` inicialmente ou `app` — **recomendação para evitar erros de caminho relativo em `FO4Icons` e `e2e`**: manter o diretório chamado `stargazer/` igual aos dois repos originais!).
   - Copiar `/home/caio/Documentos/github/pip-boy/.gitignore` e `/home/caio/Documentos/github/pip-boy/.github/workflows/pages.yml`.

3. **Copiar testes e scripts do `/tmp/stargazer-ptbr`:**
   - Copiar `/tmp/stargazer-ptbr/e2e` → `/home/caio/Documentos/github/worldforged/e2e`.
   - Copiar `/tmp/stargazer-ptbr/verify-pr.sh` e `/tmp/stargazer-ptbr/CONTRIBUTING.md` para a raiz de `worldforged/`.

4. **Atualizar metadados iniciais:**
   - Em `.github/workflows/pages.yml`: trocar `PUBLIC_PATH: /pip-boy/` por `PUBLIC_PATH: /worldforged/` e o nome do workflow para `Deploy Worldforged to Pages`.
   - Em `stargazer/package.json`: trocar `"name": "pip-boy"` para `"name": "worldforged"` e `"productName": "Worldforged"`.
   - Em `stargazer/quasar.config.js` (seção `pwa.manifest`): atualizar `name` e `short_name` para `"Worldforged"`.
   - Em `stargazer/src/lib/db.ts`:
     - Renomear a classe para `WorldforgedDB` usando `super('WorldforgedDB')`.
     - Definir `this.version(1).stores(...)` com as 4 tabelas atuais (`config: '&id'`, `campaign: '&id'`, `assets: '&id'`, `oracles: '&$id'`) **mais** uma quinta tabela para mapas ilustrados offline:
       ```ts
       atlasImages: '&id',
       ```
     - Declarar `atlasImages: Dexie.Table<{ id: string; dataUrl: string; mimeType: string }, string>;` na classe.

### Verificação da Etapa 0
```bash
cd /home/caio/Documentos/github/worldforged/dataforged && yarn install && yarn build
cd /home/caio/Documentos/github/worldforged/stargazer && yarn install && yarn test:i18n && yarn build:pwa
```
*(Ambos os builds devem terminar com código `0`.)*

---

## Etapa 1 — Contrato Multi-Modo (`src/modes/`) e Modelos (`models.ts`)

### Objetivo
Criar os tipos e o registro central dos 3 modos (`starforged`, `wasteforged`, `eberron`) sem quebrar nenhuma campanha existente.

### Passos Exatos

1. **Atualizar `stargazer/src/components/models.ts`:**
   - Adicionar os tipos de modo e de mapa Atlas (Eberron):
     ```ts
     export type CampaignMode = 'starforged' | 'wasteforged' | 'eberron';

     export type AtlasPinCategory =
       | 'city'
       | 'district'
       | 'rail'
       | 'airship'
       | 'house'
       | 'ruin'
       | 'quest'
       | 'poi';

     export interface IAtlasPin {
       id: string;
       xPct: number; // 0 a 100 (coordenada horizontal percentual na imagem)
       yPct: number; // 0 a 100 (coordenada vertical percentual na imagem)
       title: string;
       category: AtlasPinCategory;
       region?: string;
       factionId?: string;
       notes: string;
     }

     export interface IAtlasMap {
       id: string;
       name: string;
       imageSource: 'preset' | 'db' | 'url';
       imageRef: string; // caminho em public/maps/..., id em db.atlasImages, ou URL externa
       pins: IAtlasPin[];
     }
     ```
   - Na interface `ICampaign`, adicionar campos opcionais (para retrocompatibilidade com JSONs antigos):
     ```ts
     mode?: CampaignMode;
     truths?: { [index: string]: string };
     atlasMaps?: IAtlasMap[];
     activeAtlasMapId?: string;
     ```
   - No item de `IConfig.index` (`IIndexItem` ou equivalente em `models.ts`), adicionar `mode?: CampaignMode;`.
   - Verificar se as interfaces `IStar`, `IPlanet`, `ISettlement`, `IStarship`, `INPC`, `ICreature`, `IDerelict`, `IVault`, `ISighting`, `ICellHook` e `ESectorOpts` / `ESectorItem` continuam completas em `models.ts` (comparar com `/tmp/stargazer-ptbr/stargazer/src/components/models.ts` e restaurar qualquer campo que tenha sido removido no `pip-boy`, mantendo `annotations?: ICellAnnotation[]` em `ISectorCell`).

2. **Criar `stargazer/src/modes/types.ts`:**
   ```ts
   import { CampaignMode, IThemeConfig } from 'src/components/models';

   export type ModeNavLayout = 'classic' | 'pipboy';
   export type ModeMapType = 'starforged-hex' | 'annotation-hex' | 'image-atlas';

   export interface IModeFeatures {
     truths: boolean;          // true APENAS em starforged
     reputation: boolean;      // true em wasteforged e eberron
     hazardTrack: boolean;     // true em wasteforged (Radiação) e opcional em eberron (Luto)
     resourceLedger: boolean;  // true em wasteforged (Sucata) e eberron (Galifars/Dragonshards)
     radioTab: boolean;        // true APENAS em wasteforged
     crtEffects: boolean;      // true APENAS em wasteforged
     bootScreen: boolean;      // true APENAS em wasteforged
     falloutOracles: boolean;  // true APENAS em wasteforged
     eberronOracles: boolean;  // true APENAS em eberron
   }

   export interface IModeDefinition {
     id: CampaignMode;
     labelKey: string;
     descriptionKey: string;
     icon: string;
     navLayout: ModeNavLayout;
     mapType: ModeMapType;
     defaultThemePreset: string;
     themePresets: Record<string, Omit<IThemeConfig, 'preset'>>;
     features: IModeFeatures;
     i18nOverrides?: {
       'pt-BR'?: Record<string, unknown>;
       'en-US'?: Record<string, unknown>;
     };
   }
   ```

3. **Criar as 3 definições em `stargazer/src/modes/`:**
   - `stargazer/src/modes/starforged.ts`:
     - `navLayout: 'classic'`, `mapType: 'starforged-hex'`, `defaultThemePreset: 'nord'`
     - `themePresets`: restaurar `nord`, `amber`, `emerald`, `highContrast` (copiar valores hex de `/tmp/stargazer-ptbr/stargazer/src/lib/theme.ts`).
     - `features`: `{ truths: true, reputation: false, hazardTrack: false, resourceLedger: false, radioTab: false, crtEffects: false, bootScreen: false, falloutOracles: false, eberronOracles: false }`.
   - `stargazer/src/modes/wasteforged.ts`:
     - `navLayout: 'pipboy'`, `mapType: 'annotation-hex'`, `defaultThemePreset: 'pipBoyGreen'`
     - `themePresets`: presets atuais do `pip-boy` (`pipBoyGreen`, `mojaveAmber`, `vaultTecBlue`, `instituteWhite`, `brotherhoodSteel`, `railroad`, `minutemen`).
     - `features`: `{ truths: false, reputation: true, hazardTrack: true, resourceLedger: true, radioTab: true, crtEffects: true, bootScreen: true, falloutOracles: true, eberronOracles: false }`.
   - `stargazer/src/modes/eberron.ts`:
     - `navLayout: 'classic'`, `mapType: 'image-atlas'`, `defaultThemePreset: 'sharnBrass'`
     - `themePresets`:
       - `sharnBrass`: `{ primary: '#d4af37', secondary: '#2c221e', dark: '#14100e', card: '#1f1916', text: '#f5ebd6', hazard: '#9b59b6' }`
       - `khorvaireParchment`: `{ primary: '#8b2635', secondary: '#d8ccb8', dark: '#f4ece1', card: '#fffaf0', text: '#2b2118', hazard: '#6c3483' }`
       - `mournlandMist`: `{ primary: '#a3b8c2', secondary: '#2e353b', dark: '#121518', card: '#1c2126', text: '#e2e8ec', hazard: '#c0392b' }`
       - `silverFlame`: `{ primary: '#7dd3fc', secondary: '#1e293b', dark: '#0b1120', card: '#152033', text: '#f0f9ff', hazard: '#f59e0b' }`
     - `features`: `{ truths: false, reputation: true, hazardTrack: true, resourceLedger: true, radioTab: false, crtEffects: false, bootScreen: false, falloutOracles: false, eberronOracles: true }`.
   - `stargazer/src/modes/index.ts`:
     - Exportar `MODES: Record<CampaignMode, IModeDefinition>`, `MODE_LIST: IModeDefinition[]`, `getModeDefinition(mode?: CampaignMode): IModeDefinition` (fallback `'starforged'`) e `inferCampaignMode(raw: Partial<ICampaign>): CampaignMode`:
       - Se `raw.mode` for válido, retorna `raw.mode`.
       - Se tiver `atlasMaps?.length`, retorna `'eberron'`.
       - Se tiver `character?.contamination` com ticks > 0, `character?.scrapLedger`, ou `sectors` com `annotations` preenchidas, retorna `'wasteforged'`.
       - Caso contrário, retorna `'starforged'`.

4. **Atualizar `NewCampaign(mode: CampaignMode = 'starforged')` em `stargazer/src/lib/campaign.ts` e `stargazer/src/store/campaign.ts`:**
   - Salvar `mode` na campanha criada e sincronizar `mode` no `config.data.index`.
   - Quando `mode === 'eberron'`, inicializar `atlasMaps` com um mapa inicial pronto para receber imagem/marcadores (ex.: `{ id: uuid(), name: 'Khorvaire', imageSource: 'preset', imageRef: 'maps/eberron/khorvaire-placeholder.svg', pins: [] }`).
   - No `campaign.load()` e `campaign.loadData()` (importação JSON), preencher `this.data.mode = inferCampaignMode(this.data)`.

### Verificação da Etapa 1
```bash
cd /home/caio/Documentos/github/worldforged/stargazer && yarn lint && yarn build:pwa
```

---

## Etapa 2 — Seletor de Modo na Nova Campanha e Troca Automática em Runtime

### Objetivo
Permitir escolher o modo ao criar campanha e fazer o site inteiro trocar tema, layout de abas, i18n e efeitos visuais automaticamente ao abrir/retomar cada campanha.

### Passos Exatos

1. **Criar `stargazer/src/components/Widgets/NewCampaignDialog.vue`:**
   - Um `q-dialog` exibido ao clicar em **"Nova Campanha"** no menu lateral esquerdo.
   - Contém:
     - `q-input` opcional para o nome da campanha.
     - 3 `q-card` clicáveis (um para cada item de `MODE_LIST`: **Starforged**, **Wasteforged / Pip-Boy**, **Eberron**), destacando o selecionado com borda `primary`, ícone, título e descrição curta.
     - Botões `Cancelar` e `Criar Campanha`, emitindo `@create="{ name, mode }"`.

2. **Atualizar `stargazer/src/lib/theme.ts` e `stargazer/src/i18n/index.ts`:**
   - Em `theme.ts`: `THEME_PRESETS` deve consultar os presets do modo ativo (`getModeDefinition(mode).themePresets`), com `defaultTheme(mode)` retornando o `defaultThemePreset` daquele modo.
   - Salvar `theme?: IThemeConfig` opcionalmente dentro de `ICampaign` (ou manter um mapa `themesByMode: Partial<Record<CampaignMode, IThemeConfig>>` em `IConfig`), para que ao alternar de uma campanha `wasteforged` (verde Pip-Boy) para uma `eberron` (Sharn Brass) e depois para `starforged` (Nord), **o tema troque sozinho imediatamente**!
   - Em `i18n/index.ts`: criar função `applyModeI18n(locale: AppLocale, mode: CampaignMode)` que clona o dicionário base neutro (`pt-BR` / `en-US`) e aplica merge profundo (`deepMerge`) com `getModeDefinition(mode).i18nOverrides?.[locale]`, chamando `i18n.global.setLocaleMessage(locale, merged)`.
     - **Atenção:** revisar `src/i18n/pt-BR.ts` e `src/i18n/en-US.ts` comparando com `/tmp/stargazer-ptbr/stargazer/src/i18n/` para garantir que o dicionário **base** use termos neutros de Starforged (ex.: `nav.appTitle = 'Worldforged'`, `nav.sector = 'Setor'` / `'Sector'`, `character.supply = 'Suprimento'` / `'Supply'`) e mover os termos específicos de Fallout (ex.: *Ermo*, *Tampas*, *Pip-Boy 3000 Mk IV*) para `modes/wasteforged.ts -> i18nOverrides`, e os de Eberron (ex.: `nav.sector = 'Atlas'` / `'Atlas'`, *Galifars*, *Névoa do Luto*) para `modes/eberron.ts -> i18nOverrides`.

3. **Atualizar `stargazer/src/App.vue`:**
   - Aplicar `document.documentElement.dataset.mode = activeMode.id` em um `watch(() => campaign.data.mode, ..., { immediate: true })`.
   - Renderizar o `<svg><filter id="pipboy-phosphor">...</svg>` e a classe `.crt` **somente** quando `activeMode.features.crtEffects` for `true`.
   - Na inicialização (`onMounted`), rodar `renderIntro()` (tela de boot terminal) **somente** se `activeMode.features.bootScreen && !config.data.skipBoot`.
   - Em `src/css/app.scss`: escopar regras exclusivas de terminal/scanlines/fonte mono do Pip-Boy sob `[data-mode="wasteforged"]` para que `starforged` e `eberron` tenham visual limpo.

4. **Atualizar `stargazer/src/layouts/MainLayout.vue`:**
   - Ao clicar em "Nova Campanha", abrir `<new-campaign-dialog>` em vez de criar direto.
   - Na lista de campanhas do menu lateral esquerdo, exibir um `q-badge` discreto ao lado do nome indicando o modo (`SF`, `PIP`, `EB`).
   - **Cabeçalho e Navegação condicionais por `activeMode.navLayout`:**
     - Se `activeMode.navLayout === 'pipboy'`: manter exatamente a barra de 5 abas `STAT | INV | DATA | MAP | RADIO`, sub-abas `DATA` e título `PIP-BOY 3000 MK IV`.
     - Se `activeMode.navLayout === 'classic'` (`starforged` e `eberron`):
       - Título no topo: `WORLDFORGED | STARFORGED` ou `WORLDFORGED | EBERRON`.
       - Renderizar `q-tabs` clássicas (como em `/tmp/stargazer-ptbr/stargazer/src/layouts/MainLayout.vue`): `/campaign`, `/journal` (se `config.data.journalTab`), `/` (nome do personagem), `/assets`, `/challenges`, `/combat`, `/sector` (`$t('nav.sector')`).
       - No mobile (`$q.screen.lt.sm`), exibir barra inferior com as rotas principais (sem `RADIO`).
   - **Restaurar o seletor de idioma (`PT` / `EN`)** na toolbar superior (copiar o `q-btn-toggle` com `data-testid="locale-switcher"` de `/tmp/stargazer-ptbr/stargazer/src/layouts/MainLayout.vue`) para todos os modos!
   - No menu lateral esquerdo:
     - Exibir `q-toggle` de `crtMode` e a seção "Cenário: Commonwealth" **somente** quando `activeMode.id === 'wasteforged'`.
     - Exibir `q-toggle` de `radiationTrack` apenas quando `activeMode.features.hazardTrack` for `true` (usando rótulo dinâmico: *Trilha de Radiação* no Wasteforged, *Trilha de Exposição ao Luto* no Eberron).
     - Exibir `q-toggle` de `wealthTrack` em todos os modos (rótulo dinâmico via i18n).
   - Se o usuário estiver na rota `/radio` e trocar para uma campanha cujo modo tem `radioTab === false`, redirecionar automaticamente para `/`.

### Verificação da Etapa 2
```bash
cd /home/caio/Documentos/github/worldforged/stargazer && yarn test:i18n && yarn lint && yarn build:pwa
```

---

## Etapa 3 — Unificação do Combate e da Página de Campanha (`Truth.vue` e Facções)

### Objetivo
Usar o combate moderno do `pip-boy` nos 3 modos e ajustar `Campaign.vue` para que **Verdades** existam apenas em `starforged`, enquanto **Reputação** funcione em `wasteforged` e `eberron`.

### Passos Exatos

1. **Ajustar `stargazer/src/components/Combat/` (mantendo toda a estrutura do `pip-boy`):**
   - Em `CombatObjectivesSection.vue`: trocar `border: 2px solid var(--pip-phosphor, #18ff62);` por `border: 2px solid var(--q-primary);`.
   - Em `SufferMovesSection.vue`:
     - Filtrar a lista de movimentos exibidos: ocultar o item `move.id === 'endureContamination'` quando `!(activeMode.features.hazardTrack && config.data.radiationTrack)`.
   - Em `CombatResultCard.vue`:
     - No botão `triggerContamination` (linha com `alert.oracleResult.table === 'payThePrice'`), adicionar `&& showHazardTrack` no `v-if`.

2. **Ajustar trilhas na ficha do personagem (`stargazer/src/pages/Character.vue`) e Oráculos (`Oracles.vue`):**
   - Em `Character.vue`:
     - Exibir `ContaminationTrack` somente se `activeMode.features.hazardTrack && config.data.radiationTrack`.
     - Exibir `ScrapLedger` somente se `activeMode.features.resourceLedger && config.data.wealthTrack` (quando `resourceLedger` for `false`, como em `starforged`, exibir o `WealthTrack.vue` clássico caso `config.data.wealthTrack` esteja ativo).
   - Em `components/Oracles/Oracles.vue`:
     - Renderizar `<o-wasteforged />` e `<o-fallout4 />` **somente** quando `activeMode.features.falloutOracles === true`.

3. **Resgatar `Truth.vue` e atualizar `stargazer/src/pages/Campaign.vue`:**
   - Copiar `/tmp/stargazer-ptbr/stargazer/src/components/Truth.vue` → `stargazer/src/components/Truth.vue` (substituindo `standout="bg-blue-grey text-white"` por `outlined dense`).
   - Em `stargazer/src/pages/Campaign.vue`:
     - Manter **Facções** e **Relacionamentos** para todos os modos.
     - Exibir o botão `mdi-account-arrow-left` ("Importar NPC do Setor" + modal `showNpcImport`, copiado de `/tmp/stargazer-ptbr/stargazer/src/pages/Campaign.vue`) **somente** quando `activeMode.mapType === 'starforged-hex'`.
     - Exibir a seção **Reputação (`FactionReputation.vue`)** quando `activeMode.features.reputation === true`.
     - Exibir a seção **Verdades (`Truth.vue` com as 14 `Starforged/Setting_Truths/*`)** **EXCLUSIVAMENTE** quando `activeMode.features.truths === true` (ou seja: **apenas `starforged`**, nunca `wasteforged` nem `eberron`).

### Verificação da Etapa 3
```bash
cd /home/caio/Documentos/github/worldforged/stargazer && yarn test:i18n && yarn lint && yarn build:pwa
```

---

## Etapa 4 — Aba Setores do `Starforged` (Sem "Gerar Sistema Estelar" + UI Confortável nos Cards)

### Objetivo
Resgatar o mapa espacial do `stargazer-ptbr` para o modo `starforged`, **remover** o botão "Gerar Sistema Estelar" e **refatorar** o layout de `SStarship.vue` e de todos os cards `S*.vue` para que nenhum campo fique espremido.

### Passos Exatos

1. **Resgatar arquivos base de `/tmp/stargazer-ptbr/stargazer/src/`:**
   - Copiar `lib/colours.ts` → `stargazer/src/lib/colours.ts`.
   - Verificar em `stargazer/src/lib/generators.ts` e `stargazer/src/lib/icons.ts` se todas as funções usadas pelos cards espaciais (`generateStar`, `generatePlanet`, `generateSettlement`, `generateStarship`, `generateNPC`, `generateCreature`, `generateDerelict`, `generateVault`, `generateSighting`, `generateMissionHook`, `icon.star`, `icon.planet`, `icon.starship`, etc.) estão presentes; restaurar qualquer função ausente a partir de `/tmp/stargazer-ptbr/stargazer/src/lib/`. *(Nota: `generateStarSystem` não será usada na UI.)*
   - Copiar `Controls.vue`, `SStar.vue`, `SPlanet.vue`, `SSettlement.vue`, `SStarship.vue`, `SNPC.vue`, `SCreature.vue`, `SDerelict.vue`, `SVault.vue`, `SSighting.vue` para `stargazer/src/components/Sector/`.
   - Copiar `/tmp/stargazer-ptbr/stargazer/src/components/Sector/Cell.vue` → `stargazer/src/components/Sector/StarforgedCell.vue`.
   - Copiar `/tmp/stargazer-ptbr/stargazer/src/components/Sector/HexMap.vue` → `stargazer/src/components/Sector/StarforgedHexMap.vue` (apontando internamente para `StarforgedCell.vue`).
   - Copiar `/tmp/stargazer-ptbr/stargazer/src/pages/Sector.vue` → `stargazer/src/components/Sector/StarforgedSectorView.vue` (usando `StarforgedHexMap` e trocando todos os `standout="bg-blue-grey text-white" :input-style="{ color: '#ECEFF4' }"` por `outlined dense`).

2. **REGRA OBRIGATÓRIA — Remover "Gerar Sistema Estelar" de `StarforgedCell.vue`:**
   - Em `StarforgedCell.vue`:
     - **REMOVER** o botão `<q-btn ... :label="$t('sector.generateStarSystem')" @click="generateSystem">`!
     - **REMOVER** a função `generateSystem` e o import `generateStarSystem`.
     - Manter apenas a linha limpa de adição individual (`q-select` de tipo de objeto + botão dado `addGenerated` + botão `+` `addBlank`) e o `q-toggle` `showControls` (`sector.moveControls`).

3. **REGRA OBRIGATÓRIA — Refatorar a UI de `SStarship.vue` e de TODOS os `S*.vue`:**
   - **Problema a corrigir:** no `stargazer-ptbr`, os cards colocavam 3 a 4 inputs + botões em uma única `<div class="row q-gutter-sm no-wrap">`, deixando campos como Nome, Classe, Frota e Facção da **Nave Estelar** (e Nome/Pronomes/Papel do **NPC**) estreitos demais para leitura.
   - **Padrão obrigatório para todos os 9 componentes `S*.vue`:**
     1. Substituir todo `standout` / `standout="bg-blue-grey text-white"` / `:input-style="{ color: '#ECEFF4' }"` por `outlined dense`.
     2. Adicionar padding interno confortável dentro do `<q-expansion-item>` (`<div class="q-pa-sm">...</div>`).
     3. **Linha 1 (Cabeçalho interno do card):** conter **APENAS** o campo `Nome` (`col`) + botões de ação (`col-auto`, como `rerollCard` e `delete`). **PROIBIDO** colocar `class`, `fleet`, `type`, `pronouns` ou `role` na mesma linha `no-wrap` do Nome!
     4. **Linhas seguintes (Metadados curtos):** usar `<div class="row q-col-gutter-sm q-mb-sm">` com **no máximo 2 campos por linha no desktop e 1 no mobile**, aplicando `class="col-12 col-sm-6"` em cada campo!
     5. **Campos descritivos / resultados de oráculo longos:** usar sempre **largura total (`col-12`)** e `autogrow`!

   - **Template exato de referência para `SStarship.vue`:**
     ```html
     <template>
       <div>
         <q-expansion-item
           :icon="`img:${icon.starship()}`"
           header-class="starship-header sf-header rounded-borders q-mb-sm"
           :label="data.name || $t('oracles.categories.starship')"
           :caption="[data.class, data.fleet].filter(Boolean).join(' · ') || $t('oracles.categories.starship')"
         >
           <div class="q-pa-sm">
             <controls v-if="controls" class="q-mb-sm" @move="$emit('move', $event)" />

             <!-- Linha 1: Apenas Nome + Ações -->
             <div class="row q-col-gutter-sm items-center q-mb-sm">
               <div class="col">
                 <name-input kind="starship" :label="$t('common.name')" v-model="data.name" />
               </div>
               <div class="col-auto row items-center no-wrap q-gutter-xs">
                 <q-btn icon="mdi-dice-6" color="primary" flat dense @click="rerollCard">
                   <q-tooltip>{{ $t('sector.rerollCard') }}</q-tooltip>
                 </q-btn>
                 <q-btn v-if="config.data.edit" icon="delete" flat dense @click="$emit('delete')" />
               </div>
             </div>

             <!-- Linha 2: Classe e Frota (2 colunas confortáveis no desktop, 1 no mobile) -->
             <div class="row q-col-gutter-sm q-mb-sm">
               <div class="col-12 col-sm-6">
                 <oracle-field-input
                   :label="$t('oracles.fields.class')"
                   v-model="data.class"
                   oracle-id="Starforged/Oracles/Starships/Type"
                   autogrow
                 />
               </div>
               <div class="col-12 col-sm-6">
                 <oracle-field-input
                   :label="$t('oracles.fields.fleet')"
                   v-model="data.fleet"
                   oracle-id="Starforged/Oracles/Starships/Fleet"
                   autogrow
                 />
               </div>
             </div>

             <!-- Linha 3: Facção e Primeira Impressão -->
             <div class="row q-col-gutter-sm q-mb-sm">
               <div class="col-12 col-sm-6">
                 <q-select
                   :label="$t('oracles.categories.faction')"
                   v-model="faction"
                   :options="campaignFactionOpts"
                   map-options
                   emit-value
                   dense
                   outlined
                 />
               </div>
               <div class="col-12 col-sm-6">
                 <oracle-field-input
                   :label="$t('oracles.fields.initialContact')"
                   v-model="data.initialContact"
                   oracle-id="Starforged/Oracles/Starships/Initial_Contact"
                   autogrow
                 />
               </div>
             </div>

             <!-- Linhas 4, 5 e 6: Campos longos em largura total (100%) -->
             <oracle-field-input
               class="q-mb-sm"
               :label="$t('oracles.fields.firstLook')"
               v-model="data.firstLook"
               oracle-id="Starforged/Oracles/Starships/First_Look"
               autogrow
             />

             <oracle-field-input
               class="q-mb-sm"
               :label="$t('oracles.fields.mission')"
               v-model="data.mission"
               :oracle-id="`Starforged/Oracles/Starships/Mission/${region || ERegion.Terminus}`"
               autogrow
             />

             <i-input :label="$t('common.notes')" v-model="data.notes" autogrow />
           </div>
         </q-expansion-item>
       </div>
     </template>
     ```

   - **Aplicar a mesma regra de colunas nos demais cards:**
     - `SNPC.vue`: Linha 1 = `name` + botões (`sendToRelationships`, `reroll`, `delete`); Linha 2 = `pronouns` (`col-12 col-sm-4`), `role` (`col-12 col-sm-8`); Linha 3 = checkboxes `connection`/`bond` + `callsign`/`faction`; `firstLook`, `disposition`, `goal`, `revealedAspect` em `col-12 col-sm-6` com `autogrow`; `ProgressTrack` + `notes` em `col-12`.
     - `SPlanet.vue`: Linha 1 = `name` + botões; Linha 2 = `type` (`col-12 col-sm-6`) + `atmosphere` (`col-12 col-sm-6`); Linha 3 = `settlements` (`col-12 col-sm-6`) + `life` (`col-12 col-sm-6`); `description`, `observedFromSpace`, `planetsideFeature` e `notes` em `col-12` com `autogrow`.
     - `SSettlement.vue`: Linha 1 = `name` + botões; Linha 2 = `location` (`col-12 col-sm-6`) + `population` (`col-12 col-sm-6`); Linha 3 = `authority` (`col-12 col-sm-6`) + `faction` (`col-12 col-sm-6`); `firstLook`, `initialContact`, `projects`, `trouble` e `notes` em `col-12` com `autogrow`.
     - `SDerelict.vue`, `SVault.vue`, `SCreature.vue`, `SStar.vue`, `SSighting.vue`: Linha 1 = `name` + botões; atributos curtos em `col-12 col-sm-6` (máx. 2 por linha) com `autogrow`; descrições e `notes` em `col-12` com `autogrow`.

### Verificação da Etapa 4
```bash
cd /home/caio/Documentos/github/worldforged/stargazer && yarn test:i18n && yarn lint && yarn build:pwa
```

---

## Etapa 5 — Encapsulamento do Mapa do `Wasteforged` (Pip-Boy)

### Objetivo
Manter o mapa de anotações simplificado do `pip-boy` funcionando intacto como `WasteforgedSectorView.vue`.

### Passos Exatos

1. Mover o conteúdo atual de `stargazer/src/pages/Sector.vue` (que usa `HexMap.vue` + `CellAnnotation.vue`) para `stargazer/src/components/Sector/WasteforgedSectorView.vue`.
2. Garantir que `HexMap.vue`, `CellAnnotation.vue` e `FO4MarkerPicker.vue` do `pip-boy` continuem funcionando exatamente como antes quando `activeMode.mapType === 'annotation-hex'`.

### Verificação da Etapa 5
```bash
cd /home/caio/Documentos/github/worldforged/stargazer && yarn lint && yarn build:pwa
```

---

## Etapa 6 — Modo `Eberron` e Mapa Ilustrado com Marcador Universal (`ImageAtlasMap.vue`)

### Objetivo
Construir a experiência de Eberron: mapa de imagem de RPG (Khorvaire e cidades) com **marcador universal**, além de oráculos, ativos e vocabulário do cenário.

### Passos Exatos

1. **Criar o Mapa de Imagem com Marcador Universal (`stargazer/src/components/Sector/ImageAtlasMap.vue`):**
   - **Barra superior do Atlas:**
     - `q-select` (`outlined dense`) para escolher o mapa ativo dentre `campaign.data.atlasMaps` (ex.: *Khorvaire*, *Sharn*, *Stormreach*).
     - Botão **"Adicionar Mapa"** (`icon="add_photo_alternate"`): abre modal permitindo:
       1. Nome do mapa (ex.: *Khorvaire*, *Cidade de Sharn*, *Korth*).
       2. Upload de arquivo de imagem local (`.jpg`, `.png`, `.webp`) via `q-file` → lido com `FileReader.readAsDataURL` e salvo em `db.atlasImages.put({ id, dataUrl, mimeType })` com `imageSource: 'db'`, `imageRef: id` (funciona 100% offline sem inflar o JSON principal além do necessário; na exportação da campanha, incluir as imagens referenciadas ou opção de reanexar), **OU** colar URL de imagem (`imageSource: 'url'`), **OU** escolher o mapa esquemático padrão embutido (`public/maps/eberron/khorvaire-placeholder.svg`).
     - Botão de excluir mapa atual (se `config.data.edit && atlasMaps.length > 1`).
     - Botão toggle destacado **"Adicionar Marcador"** (`v-model="placingPin"`, `icon="mdi-map-marker-plus"`, `color="primary"`): quando ativo, exibe aviso *"Clique em qualquer cidade ou ponto do mapa para posicionar um marcador"*.
   - **Viewport interativo do Mapa (Pan & Zoom):**
     - Controles flutuantes: `-`, badge `{{ Math.round(zoom * 100) }}%`, `+`, e `reset` (`zoom` de `1` até `4`, passo `0.25`, + suporte a `wheel` com `preventDefault` e arraste via `pointerdown/move/up`).
     - Container interno escalado com `transform: translate(${panX}px, ${panY}px) scale(${zoom}); transform-origin: 0 0; position: relative; display: inline-block; width: 100%;`.
     - `<img ref="mapImgRef" :src="resolvedImageSrc" style="width: 100%; height: auto; display: block; user-select: none;" draggable="false" @click="onMapClick" />`
     - **Cálculo exato da coordenada percentual no clique (`onMapClick`):**
       ```ts
       const onMapClick = (ev: MouseEvent) => {
         if (!placingPin.value || !mapImgRef.value) return;
         const rect = mapImgRef.value.getBoundingClientRect();
         if (rect.width <= 0 || rect.height <= 0) return;
         const xPct = Math.max(0, Math.min(100, Number((((ev.clientX - rect.left) / rect.width) * 100).toFixed(2))));
         const yPct = Math.max(0, Math.min(100, Number((((ev.clientY - rect.top) / rect.height) * 100).toFixed(2))));
         createPinAt(xPct, yPct);
         placingPin.value = false;
       };
       ```
       *(Como `getBoundingClientRect()` já reflete o `scale` e `translate` atuais, essa fórmula calcula `xPct` e `yPct` com precisão exata em qualquer nível de zoom!)*
   - **Camada de Marcadores Universais sobre a imagem:**
     - Para cada `pin` visível no filtro de busca:
       ```html
       <button
         type="button"
         class="atlas-pin"
         :style="{ left: `${pin.xPct}%`, top: `${pin.yPct}%`, '--pin-color': pinColor(pin.category) }"
         @click.stop="openPinEditor(pin.id)"
       >
         <q-icon :name="pinIcon(pin.category)" size="20px" />
         <span v-if="showLabels && pin.title" class="atlas-pin__label">{{ pin.title }}</span>
       </button>
       ```
     - CSS: `.atlas-pin { position: absolute; transform: translate(-50%, -100%); cursor: pointer; ... }` (a ponta do marcador fica cravada exatamente na cidade clicada).
   - **Catálogo do Marcador Universal (`AtlasPinCategory`):**
     - `city`: Cidade / Metrópole (`mdi-city`, `#d4af37`)
     - `district`: Distrito / Torre (`mdi-office-building`, `#60a5fa`)
     - `rail`: Estação de Trem-Relâmpago (`mdi-train`, `#38bdf8`)
     - `airship`: Torre / Porto de Aeronave (`mdi-airballoon`, `#a78bfa`)
     - `house`: Enclave de Casa Marcada (`mdi-shield-crown`, `#f59e0b`)
     - `ruin`: Ruína / Terra do Luto (`mdi-skull-crossbones`, `#ef4444`)
     - `quest`: Gancho de Missão (`mdi-sword-cross`, `#22c55e`)
     - `poi`: Ponto de Interesse (`mdi-map-marker`, `#e2e8f0`)
   - **Editor e Lista Pesquisável de Marcadores:**
     - Ao clicar em um marcador (ou criar um novo), abrir um `q-dialog` limpo (`col-12 col-sm-6` para Título e Categoria, `col-12 col-sm-6` para Região/Nação e Facção associada, `col-12` `autogrow` para Notas, botão "Converter em Juramento" opcional e botão Excluir).
     - Abaixo do mapa: barra de busca (`searchText`) + filtro multi-seleção por `AtlasPinCategory` + lista de `q-expansion-item` com todos os marcadores filtrados (permitindo editar notas direto na lista ou clicar em "Destacar no mapa").
   - Criar um SVG leve e elegante `stargazer/public/maps/eberron/khorvaire-placeholder.svg` (pergaminho estilizado com rosa-dos-ventos e instrução amigável *"Use 'Adicionar Mapa' para carregar o mapa oficial de Khorvaire ou de uma cidade como Sharn, ou posicione marcadores aqui"*).

2. **Criar `stargazer/src/pages/Sector.vue` como Roteador de Mapa por Modo:**
   ```html
   <template>
     <starforged-sector-view v-if="mapType === 'starforged-hex'" />
     <image-atlas-map v-else-if="mapType === 'image-atlas'" />
     <wasteforged-sector-view v-else />
   </template>
   ```
   *(Simples, limpo e sem conflito de estado entre os 3 mapas!)*

3. **Criar Oráculos e Conteúdo Base de Eberron:**
   - Criar `stargazer/src/lib/eberronOracles.ts` e `stargazer/src/components/Oracles/OEberron.vue` (exibido em `Oracles.vue` somente quando `activeMode.features.eberronOracles === true`), contendo tabelas d100 em `pt-BR` e `en-US` para:
     - **Cinco Nações & Regiões de Khorvaire** (Aundair, Breland, Cyre/Terra do Luto, Karrnath, Thrane, Fronteiras Sombrias, Sharn, Xen'drik).
     - **Casas Marcadas (*Dragonmarked Houses*)** (Cannith, Deneith, Ghallanda, Jorasco, Kundarak, Lyrandar, Medani, Orien, Phiarlan, Sivis, Tharashk, Thuranni, Vadalis).
     - **Distritos e Encontros Noir em Sharn** (Torres Altas, Médias, Baixas, Profundezas/Cogs, Sindicatos: Clã Boromar, Daask, Casa Tarkanan, Os Tirantes).
     - **Anomalias da Terra do Luto (*Mournland*)** e **Relíquias de Xen'drik**.
     - **Complicações *Magitech* / Intriga Pulp**.
   - Adicionar botão opcional na gaveta esquerda (apenas quando `mode === 'eberron'`): **"Carregar Facções de Khorvaire"** (semelhante ao botão Commonwealth do Pip-Boy), pré-populando as principais Casas Marcadas e Sindicatos em `campaign.data.factions` caso o jogador queira começar rápido.
   - Adaptar os rótulos de `ScrapLedger` e `ContaminationTrack` via i18n de `modes/eberron.ts`:
     - Em Eberron, o livro-razão exibe **Galifars** e **Dragonshards** (*Fragmentos de Eberron, Khyber e Siberys*).
     - A trilha de perigo exibe **Exposição ao Luto (*Mournland*)**.

### Verificação da Etapa 6
```bash
cd /home/caio/Documentos/github/worldforged/stargazer && yarn test:i18n && yarn lint && yarn build:pwa
```

---

## Etapa 7 — Testes E2E, Code-Splitting e Validação Final

### Objetivo
Garantir que os 3 modos funcionam juntos sem regressões, com traduções completas e testes automatizados passando.

### Passos Exatos

1. **Verificar Lazy-Loading:**
   - Garantir que `wasteforged-core.json`, `wasteforged-structures.json`, `fo4Icons.ts` e `eberronOracles.ts` sejam carregados via `defineAsyncComponent` ou `import()` dinâmico dentro de seus componentes/modos para não pesar o carregamento inicial de quem usa outro modo.

2. **Atualizar / Criar testes Playwright em `e2e/tests/`:**
   - **Teste 1 — Criação e Troca de Modo:**
     - Criar Campanha A no modo `starforged` → verificar que `Campaign.vue` exibe **Verdades (`Truths`)**, que `Sector` não tem botão "Gerar Sistema Estelar" e que o tema clássico está ativo.
     - Criar Campanha B no modo `wasteforged` → verificar que as 5 abas `STAT | INV | DATA | MAP | RADIO` aparecem, que `Campaign.vue` **não** exibe Verdades e exibe Reputação.
     - Criar Campanha C no modo `eberron` → verificar que `Campaign.vue` **não** exibe Verdades e exibe Reputação, e que `Sector` (`/sector`) abre o `ImageAtlasMap` permitindo clicar para criar um **Marcador Universal** em uma cidade.
     - Retomar Campanha A na gaveta lateral → confirmar que o app volta automaticamente para o tema, layout e mapa de `starforged`.
   - **Teste 2 — Legibilidade de `SStarship.vue`:**
     - No modo `starforged`, adicionar uma Nave Estelar em uma célula do setor e verificar que os inputs `name`, `class` e `fleet` possuem largura confortável (`boundingBox().width >= 180` no desktop).
   - **Teste 3 — Combate Unificado:**
     - Abrir `/combat` nos 3 modos e validar que o painel de combate do `pip-boy` renderiza sem erros e oculta o botão de radiação quando `hazardTrack` está desativado.

### Verificação Final Completa
```bash
cd /home/caio/Documentos/github/worldforged/dataforged && yarn build
cd /home/caio/Documentos/github/worldforged/stargazer && yarn test:i18n && yarn lint && yarn build:pwa
cd /home/caio/Documentos/github/worldforged/e2e && npm install && npx playwright test
```

---

## Resumo Rápido de Onde Cada Coisa Fica (Cheat-Sheet para o Executor)

| Regra / Recurso | `starforged` | `wasteforged` (Pip-Boy) | `eberron` |
| :--- | :---: | :---: | :---: |
| **Verdades (`Truth.vue`)** | **SIM** | **NÃO** | **NÃO** |
| **Combate (`Combat/` do Pip-Boy)** | **SIM** (sem radiação) | **SIM** (com radiação) | **SIM** (com Luto opcional) |
| **Tipo de Mapa (`/sector`)** | Hex espacial (`S*.vue` largos, **sem** Gerar Sistema Estelar) | Hex simplificado (`CellAnnotation` + ícones FO4) | **Mapa de Imagem de RPG + Marcador Universal (`ImageAtlasMap`)** |
| **Layout de Navegação** | Clássico (`q-tabs` + `PT/EN`) | Pip-Boy (`STAT/INV/DATA/MAP/RADIO` + `PT/EN`) | Clássico (`q-tabs` + `PT/EN`) |
| **Reputação de Facções** | Não (apenas lista de Facções) | **SIM** | **SIM** (Casas Marcadas & Sindicatos) |
| **Rádio (`/radio`) & CRT** | Não | **SIM** | Não |
