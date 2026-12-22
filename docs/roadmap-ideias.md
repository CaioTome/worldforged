# Tracking de Ideias, Oráculos e Evolução — Worldforged

Este documento registra o status das ideias discutidas para o **Worldforged**, separando claramente:
1. **Escopo v1 (Fazer Agora)** — foco na primeira versão jogável dos oráculos e identidade visual.
2. **Backlog (Próximas Versões)** — boas ideias guardadas para iterações futuras.
3. **Fora de Escopo / Não Faremos** — decisões conscientes para evitar inchaço e dívida técnica.

---

## 1. Escopo v1 — Versão Inicial (Fazer Agora)

### Visual & Identidade
- [x] **Renomeação visual *Wasteforged* → *Fallout*:** mantendo o `id` interno `'wasteforged'` para compatibilidade com campanhas salvas no IndexedDB e testes.
- [x] **Eberron — Diário → Jornal (*A Crônica de Korranberg*):** renomear Diário para **Jornal** no modo Eberron e aplicar estética de jornal da época da Guerra Fria com tons de fantasia (cabeçalho de edição, fios duplos editoriais, manchetes serifadas e datelines em fonte datilografada, estritamente isolado em `[data-mode='eberron']`).
- [x] **Eberron — Neologismo *Velória*:** adotar **Velória** (em vez de *Terra Enlutada*) para *The Mournland* na interface e nos oráculos `pt-BR`.

### Infraestrutura de Oráculos Multi-Cenário
- [x] **Camada de Overrides por Modo (`src/data/modeOracles/`):** suportar `rowPatches`, `replaceTables` e `extraTables` em `src/lib/oracles.ts` sem duplicar os 4.185 registros do `dataforged`.
- [x] **Painéis configuráveis por modo (`oraclePanels`):** remover a trava `v-if="activeMode.id === 'starforged'"` de `Oracles.vue`.
- [ ] **Tradução `pt-BR` de Criação de Personagem (Starforged):** migrar as 6 tabelas (107 linhas) de `Character Creation` para `pt-BR`.

### Oráculos v1 — Fallout (id interno `wasteforged`)
- [x] **6 abas base com ajustes cirúrgicos:** Núcleo, Temas de Local, Personagens, Facções, Criaturas (mantendo `Líquido`) e Diversos.
- [x] **Abas adaptadas:** Assentamentos, Ruínas & Bunkers (`Destroços`), Caravanas/Veículos/Embarcações (`Naves Estelares`) e Viagens no Ermo (`Espaço`).
- [x] **Zonas & Biomas do Ermo (6 biomas):** Ruínas Urbanas, Deserto de Cinzas, Zona Irradiada / Mar Brilhante, Ermo Rochoso, Pântano Mutante e **Oceânico / Costa Submersa (*Waterworld*)**.

### Oráculos v1 — Eberron
- [x] **6 abas base com ajustes cirúrgicos:** Núcleo, Temas de Local, Personagens (+ **Espécie & Subespécie/Cultura em Khorvaire**), Facções, Criaturas (+ **14 Tipos de Criatura D&D 5e** e **Mutação de Velória**) e Diversos.
- [x] **Abas adaptadas:** Assentamentos, Ruínas da Última Guerra & Complexos Cannith (`Destroços`), Embarcações & Transportes Elementais (`Naves Estelares`), Viagens em Khorvaire (`Espaço` + **Passageiros Misteriosos**) e Ruínas Antigas (`Cofres Precursores` pareado com **Civilização Precursora**).
- [x] **Separação de Planetas em 2 categorias:** **Biomas de Eberron** (8 biomas físicos + Módulo Velória) e **Planos de Existência** (13 Planos incluindo **Dolurrh** e as 48 características oficiais de Zona de Manifesto).
- [x] **Painéis exclusivos v1:** **Khorvaire & Casas Marcadas** (17 Nações, 13 Casas + Marca Aberrante com domínios/missões, Patronos, Fés) e **Antagonistas & Intriga Noir** (12 Organizações Vilãs, Camadas Noir, Gatilhos Pulp/Noir, Reviravoltas e Fragmentos Proféticos).

---

## 2. Backlog — Próximas Versões (v1.1+)

Ideias aprovadas conceitualmente, mas adiadas de propósito para não atrasar a v1 dos oráculos:

### Eberron
- [ ] **Oráculo de Manchetes da *Crônica de Korranberg* / *O Inquisitivo de Sharn*:** gerador de manchetes do dia para abrir sessões ou viagens (escândalo de Casa Marcada, incidente de fronteira, expedição desaparecida em Velória/Xen'drik, crime em Sharn) integrado ao **Jornal**.
- [ ] **Alinhamento das 12 Luas & Coterminidade Planar:** tabela com as 12 luas (*Zarantyr, Olarune, Therendor, Eyre, Dravago, Nymm, Lharvion, Barrakas, Rhaan, Sypheros, Aryth, Vult* + a 13ª lua perdida *Crya*) para determinar qual plano está *coterminous* (forte) ou *remote* (fraco) na sessão.
- [ ] **Saque & Achados *Magitech*:** tabela combinando *Everyday Magic Items* (*Rising from the Last War*), *Common Magic Items* (*Xanathar's*), Estilhaços de Dragão, *Docents*, Simbiontes Daelkyr e Engenhos Arcanos instáveis.
- [ ] **Cicatrizes da Última Guerra (NPCs e Assentamentos):** botão rápido com as tabelas `Personal Impact (d6)` e `Everyday Impact (d6)` de *Rising from the Last War* em `ONPC` e `OSettlement`.
- [ ] **Magias Vivas (*Living Spells*) & Complicações de Artificiaria:** subtabela de Magias Vivas para encontros em **Velória** e tabela de *Crafting Complications* para projetos de Artífices/Magiteiros.
- [ ] **Módulo Urbano Completo de Sharn:** expandir Eventos de Rua (`Sharn Inferior`, `Sharn Superior`, `Via Celeste`, `Caindo em Sharn`) em um subgerador dedicado.
- [ ] **Raízes Noir de Personagem na UI:** expor `Arrependimentos (d10)` e `Dívidas (d10)` dentro de um assistente visual de Criação de Personagem.

### Wasteforged (Fallout)
- [ ] **Modo Opcional "Instalações Secretas Pré-Guerra":** toggle para reativar `Cofres Precursores` em campanhas que queiram Vaults experimentais bizarros, Big MT, Enclave ou tecnologia alienígena (Zetans).
- [ ] **Oráculo de Sinais de Rádio / Holotapes:** integrar rolagens de sinais misteriosos diretamente à aba **Rádio** do Pip-Boy.
- [ ] **Tabela de Saque Pré-Guerra / Relíquias do Velho Mundo:** itens icônicos, químicos, revistas e peças de Power Armor.

### Plataforma / Internacionalização
- [ ] **Tradução `en-US` completa dos novos oráculos de modo:** na v1 o foco de conteúdo é `pt-BR` (mantendo paridade de chaves de UI em `en-US` para o `verify-i18n.mjs`); na v1.1+, traduzir o conteúdo das tabelas extras para `en-US`.

---

## 3. Fora de Escopo / Não Faremos

Decisões registradas para evitar retrabalho ou complexidade desnecessária:

- **Não duplicar o dataset completo do `dataforged` (4.185 linhas) por cenário:** mantém-se uma única base oficial + camada leve de overrides (`rowPatches` / `replaceTables` / `extraTables`).
- **Não manter as 84 tabelas de `Planetas` espaciais em Wasteforged ou Eberron:** mundos jovianos, atmosferas alienígenas e observação orbital não agregam valor fora de *Starforged* e poluem o painel.
- **Não replicar mecânicas numéricas de D&D 5e (CDs, slots de magia, ND/CR) nos oráculos de Eberron:** todas as tabelas importadas de livros de 5e (como Zonas de Manifesto e Mutações de Velória) são convertidas para **efeitos narrativos compatíveis com *Ironsworn / Sundered Isles***.
- **Não misturar estilos visuais entre modos:** a estética Pip-Boy permanece 100% isolada em `[data-mode='wasteforged']` e a estética Jornal da Guerra Fria permanece 100% isolada em `[data-mode='eberron']`, preservando o visual limpo de *Starforged*.
