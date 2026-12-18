# Backlog — Worldforged

Este documento consolida o comparativo técnico entre **`pip-boy`** (versão mais atual da engine) e **`stargazer-ptbr`** (versão base em PT-BR), mapeia o que precisa ser resgatado ou generalizado e define o roadmap para unificar **Starforged**, **Wasteforged (Pip-Boy)** e **Eberron** em um único PWA multi-modo.

---

## 1. Comparativo: `pip-boy` vs. `stargazer-ptbr`

### 1.1 O que o `pip-boy` tem de mais atual (base para a engine do `worldforged`)

- **Catálogo completo de ativos (`dataforged`):** **148 ativos** no `pip-boy` contra **109** no `stargazer-ptbr` (+39 ativos de ***Sundered Isles*** e extensões: 2 *Command Vehicles*, 31 *Modules*, 12 *Support Vehicles*, 71 *Paths*, 20 *Companions*, 12 *Deeds*).
- **Sistema de Facções e Reputação:** `FactionReputation.vue` + evolução de `Faction.vue` (reaproveitável diretamente em Eberron e opcionalmente em Starforged).
- **Novas trilhas e recursos:**
  - `ContaminationTrack.vue` (radiação/contaminação — generalizável para *Mournland*/corrupção em Eberron).
  - `ScrapLedger.vue` (livro-razão de sucata/recursos — generalizável para Galifars & Dragonshards em Eberron ou Créditos/Suprimentos em Starforged).
- **Mapa hexagonal evoluído (`Sector/`):** `CellAnnotation.vue` (anotações ricas por hexágono) e `FO4MarkerPicker.vue` (seletor de marcadores customizáveis no mapa — generalizável para qualquer pacote de ícones por modo).
- **Oráculos e geradores estruturados:** `OWasteforged.vue`, `OFallout4.vue`, `lib/structures.ts`, `wasteforged-core.json` (12 categorias de movimentos) e `wasteforged-structures.json`.
- **Sistema de temas expandido (`lib/theme.ts`):** suporte a temas claros e escuros (`Dark` do Quasar), cor `hazard` e múltiplos presets por facção.
- **Página de Rádio (`pages/Radio.vue`):** módulo de ambiente sonoro/estação (generalizável para ambiente temático por cenário).
- **Polimento de UI:** melhorias recentes em `Stats/`, `Combat/`, `Assets/`, `Journal/`, `Relationship.vue` e `PipIcon.vue`.

### 1.2 O que foi deixado para trás do `stargazer-ptbr` (precisa ser resgatado)

| Item deixado no `stargazer-ptbr` | Impacto | Ação no `worldforged` |
| :--- | :--- | :--- |
| **`components/Truth.vue`** | Verdades de Campanha (*Campaign Truths*) sumiram no `pip-boy`. | Resgatar e tornar **configurável por modo** (útil para Starforged, Wasteforged e Eberron). |
| **Geradores espaciais de Setor (`components/Sector/`)** (`SStar`, `SPlanet`, `SSettlement`, `SStarship`, `SDerelict`, `SVault`, `SNPC`, `SCreature`, `SSighting`, `Controls`) | O mapa de setor espacial do Starforged foi substituído pela lógica de estruturas do Ermo. | Resgatar como provedor de mapa do modo **Starforged**, mantendo `CellAnnotation` e marcadores customizáveis na engine comum. |
| **`lib/colours.ts`** | Paleta de cores estelares/objetos de setor do Starforged. | Resgatar para `modes/starforged/`. |
| **Temas clássicos (`nord`, `amber`, `emerald`, `highContrast`)** | Substituídos pelos presets do Pip-Boy. | Restaurar como presets do modo **Starforged**. |
| **Suíte E2E (`e2e/`), `verify-pr.sh` e `CONTRIBUTING.md`** | Testes automatizados de regressão ficaram apenas no `stargazer-ptbr`. | Trazer de volta para a raiz do `worldforged` e expandir para cobrir os 3 modos. |
| **Vocabulário/Textos neutros em `en-US` e `pt-BR`** | Parte das chaves de i18n no `pip-boy` foi reescrita especificamente para Fallout/Wasteforged. | Separar chaves base (engine) de overrides por modo (`modes/<id>/i18n/`). |

### 1.3 O que é necessário para criar o modo **Eberron**

Para que Eberron tenha a mesma qualidade e identidade do Pip-Boy (sem duplicar código):

1. **Identidade visual e temas:** presets art-déco / noir / *magitech* (ex.: *Sharn Brass*, *Khorvaire Parchment*, *Mournland Mist*, *Silver Flame*), tipografia temática e conjunto próprio de ícones (Casas Marcadas, Dragonshards, aeronaves, Trem-Relâmpago).
2. **Verdades de Campanha (*Eberron Truths*):** Guerra Última (*Last War*), Dia do Luto (*Mourning*), Casas Marcadas (*Dragonmarked Houses*), Magia Cotidiana, Planos de Existência, Intriga/Facções.
3. **Curadoria + extensão de Ativos (*Assets*):**
   - Reaproveitar os 148 ativos já presentes no `dataforged` (especialmente veículos de *Sundered Isles* para Aeronaves Elementais / *Airships* e caminhos/companhias adaptáveis).
   - Criar ativos específicos de Eberron (ex.: *Dragonmark* / Marca Dracônica, *Artificer* / Artífice, *Warforged* / Forjado Bélico, *Elemental Airship*, *Lightning Rail* / *House Agent*).
4. **Oráculos e Geradores de Estruturas:** distritos e torres de Sharn, Cinco Nações, Casas Marcadas, sindicatos (Boromar, Daask, Tyrants), expedições em Xen'drik, anomalias da Terra do Luto (*Mournland*) e gerador de nomes por cultura/espécie.
5. **Reaproveitamento das mecânicas do `pip-boy` (generalizadas):**
   - `FactionReputation` → Reputação com Casas Marcadas, Nações e Sindicatos.
   - `ContaminationTrack` → Trilha de Exposição ao Luto (*Mournland*) / Corrupção Aberrante.
   - `ScrapLedger` → Livro-Razão de Galifars e Dragonshards (Eberron, Siberys, Khyber).
   - `Sector` + `CellAnnotation` + `MarkerPicker` → Mapa de Khorvaire / Sharn / Xen'drik com marcadores próprios.
   - `Radio` (opcional) → Ambiente/Crônicas de Sharn.

---

## 2. Roadmap & Tarefas

### Fase 0 — Fundação do Repositório
- [ ] Importar `dataforged/` (com os 148 ativos) e `stargazer/` a partir do `pip-boy` como base em `app/`.
- [ ] Resgatar `e2e/`, `verify-pr.sh` e `CONTRIBUTING.md` do `stargazer-ptbr`.
- [ ] Configurar `.github/workflows/pages.yml` para deploy automático em `https://caiotome.github.io/worldforged/` (`PUBLIC_PATH: /worldforged/`).
- [ ] Renomear banco Dexie para `WorldforgedDB` (mantendo utilitário de importação de backups JSON vindos de `StargazerDB` e `WasteforgedDB`).
- [ ] Atualizar metadados PWA (`manifest`, título, ícones e descrição do **Worldforged**).

### Fase 1 — Arquitetura Multi-Modo (Engine)
- [ ] Definir contrato `IModeDefinition` em `app/src/modes/types.ts` (id, nome, descrição, temas, fonte, overrides de i18n, feature flags, abas extras, provedor de oráculos, provedor de mapa, filtro de ativos).
- [ ] Adicionar `mode: CampaignMode` (`'starforged' | 'wasteforged' | 'eberron'`) ao modelo `ICampaign` em `models.ts` (com fallback seguro para campanhas importadas).
- [ ] Criar tela/modal de **Nova Campanha** com seletor visual de modo (card com descrição, estilo e sistema de cada modo).
- [ ] Implementar troca automática de modo ao abrir/retomar uma campanha:
  - [ ] Aplicar tema padrão (ou tema salvo da campanha) e classe CSS raiz (`data-mode="starforged|wasteforged|eberron"`).
  - [ ] Carregar sob demanda (`import()`) os JSONs de oráculos, estruturas e ícones do modo ativo.
  - [ ] Mesclar overrides de `vue-i18n` do modo ativo sobre o dicionário base (`pt-BR` e `en-US`).
  - [ ] Exibir/ocultar abas e widgets conforme as feature flags do modo.
- [ ] Generalizar componentes hoje acoplados ao Pip-Boy:
  - [ ] `FO4MarkerPicker.vue` → `MapMarkerPicker.vue` (recebe catálogo de ícones do modo).
  - [ ] `PipIcon.vue` → `ModeIcon.vue` (suporta MDI + ícones customizados do modo).
  - [ ] `ContaminationTrack.vue` → `HazardTrack.vue` (rótulo, unidades e efeito configuráveis por modo).
  - [ ] `ScrapLedger.vue` → `ResourceLedger.vue` (moeda/categorias configuráveis por modo).
  - [ ] `FactionReputation.vue` → lista inicial de facções e níveis configuráveis por modo.

### Fase 2 — Resgate e Paridade do Modo `Starforged`
- [ ] Criar `app/src/modes/starforged/` com configuração, presets de tema (`nord`, `amber`, `emerald`, `highContrast`) e overrides de i18n (`pt-BR` e `en-US`).
- [ ] Resgatar `Truth.vue` do `stargazer-ptbr` e integrá-lo como módulo configurável (habilitado no modo Starforged).
- [ ] Resgatar os componentes espaciais de `Sector/` (`SStar`, `SPlanet`, `SSettlement`, `SStarship`, `SDerelict`, `SVault`, `SNPC`, `SCreature`, `SSighting`, `Controls`) e `lib/colours.ts`.
- [ ] Garantir acesso limpo aos ativos de *Starforged* e *Sundered Isles* (com filtro por expansão/categoria).
- [ ] Validar 100% da cobertura de tradução (`yarn test:i18n`) em `en-US` e `pt-BR`.

### Fase 3 — Consolidação do Modo `Wasteforged (Pip-Boy)`
- [ ] Mover arquivos específicos de Fallout para `app/src/modes/wasteforged/` (`wasteforged-core.json`, `wasteforged-structures.json`, `fallout4Oracles.ts`, `wasteforgedHelpers.ts`, `fo4Icons.ts`, `FO4Icons`, `OWasteforged.vue`, `OFallout4.vue`, `Radio.vue`).
- [ ] Isolar estilos CRT / fonte `ShareTechMono` sob `[data-mode="wasteforged"]` para não vazar para os outros modos.
- [ ] Conectar `HazardTrack` (Radiação/Contaminação), `ResourceLedger` (Sucata/Tampas), `FactionReputation` (Facções da Commonwealth) e `MapMarkerPicker` (ícones FO4).
- [ ] Testar importação de uma campanha exportada do `pip-boy` atual garantindo paridade total.

### Fase 4 — Construção do Modo `Eberron`
- [ ] Criar `app/src/modes/eberron/` com `config.ts`, presets de tema (*Sharn Brass*, *Khorvaire Parchment*, *Mournland Mist*, *Silver Flame*) e tipografia temática.
- [ ] Estruturar `eberron-truths.json` (Verdades de Campanha de Eberron).
- [ ] Estruturar `eberron-oracles.json` e `eberron-structures.json` (Sharn, Cinco Nações, Casas Marcadas, Sindicatos, Xen'drik, Terra do Luto, nomes e ganchos noir).
- [ ] Definir curadoria de ativos base (*Starforged* + *Sundered Isles*) + criar `eberron-assets.json` (Marcas Dracônicas, Artífice, Forjado Bélico, Aeronave Elemental, Agente de Casa, etc.).
- [ ] Criar pacote de ícones/marcadores de mapa para Eberron (`MapMarkerPicker`).
- [ ] Configurar módulos reaproveitados: Reputação (Casas Marcadas & Sindicatos), `HazardTrack` (Névoa do Luto / Corrupção), `ResourceLedger` (Galifars & Dragonshards).
- [ ] Traduzir/adaptar dicionário i18n de Eberron (`pt-BR` e `en-US`).

### Fase 5 — Qualidade, Performance e Transição
- [ ] Verificar code-splitting do bundle (garantir que ícones/JSONs de um modo não entrem no chunk inicial de outro).
- [ ] Escrever testes E2E em `e2e/` cobrindo:
  - [ ] Criação de campanha em cada um dos 3 modos.
  - [ ] Alternância entre campanhas de modos diferentes (verificando troca de tema, abas, oráculos e persistência no IndexedDB).
  - [ ] Exportação e importação de campanhas (incluindo saves legados do `pip-boy` e `stargazer-ptbr`).
- [ ] Atualizar `REPOSITORIOS.md` e adicionar aviso de migração nos repositórios antigos (`pip-boy` e `stargazer-ptbr`) quando o `worldforged` estiver em produção.
