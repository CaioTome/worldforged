# Worldforged

Aplicação web offline-first (**PWA**) multi-cenário para campanhas solo e cooperativas baseadas em ***Ironsworn: Starforged*** e ***Sundered Isles*** (Shawn Tomkin, CC BY 4.0).

Em vez de manter um repositório separado para cada adaptação, o **Worldforged** unifica todos os cenários em **um único aplicativo**: ao criar uma campanha, você escolhe o **modo**; ao retomá-la, a interface, o tema visual, os oráculos, os ativos (*assets*) e os módulos de regras se adaptam automaticamente àquele cenário.

**URL prevista (GitHub Pages):** `https://caiotome.github.io/worldforged/`

---

## Modos de Campanha

| Modo | Cenário / Base | Destaques |
| :--- | :--- | :--- |
| **Starforged** | *Ironsworn: Starforged* & *Sundered Isles* | Ficção científica / exploração espacial (e náutica), Verdades de Campanha, combate modernizado, mapa de setor com cards legíveis, suporte `pt-BR` e `en-US`. |
| **Wasteforged (Pip-Boy)** | Pós-apocalíptico (*Fallout 4* sobre *Starforged/Sundered Isles*) | Interface Pip-Boy (5 abas + presets de facções), trilha de Contaminação/Radiação, Livro-Razão de Sucata, Reputação de Facções, mapa de anotações, oráculos de Fallout 4 e Rádio. |
| **Eberron** | Fantasia noir / *magitech* (*Khorvaire* sobre *Starforged/Sundered Isles*) | Visual art-déco/noir, mapas ilustrados de RPG (Khorvaire e cidades) com marcador universal, Casas Marcadas e Reputação, Galifars & Dragonshards, oráculos de Sharn/Khorvaire/Xen'drik e ativos temáticos. |

---

## Como funciona a arquitetura multi-modo

Cada campanha salva no IndexedDB (Dexie) carrega um campo `mode` (`'starforged' | 'wasteforged' | 'eberron'`). Ao abrir ou alternar de campanha, a engine aplica a definição do modo correspondente (`IModeDefinition`):

- **Tema & Tipografia:** paleta de cores (claro/escuro), fonte e efeitos visuais específicos do cenário.
- **Vocabulário (i18n):** sobrescrita pontual de termos da UI (ex.: *Setor* vs. *Ermo* vs. *Região/Distrito*; *Nave* vs. *Assentamento* vs. *Aeronave Elemental*).
- **Dados & Oráculos (lazy-loaded):** JSONs pesados e pacotes de ícones são carregados sob demanda (`import()`) para manter o carregamento inicial leve.
- **Módulos opcionais:** abas e trilhas extras (como Verdades, Reputação de Facções, Contaminação/Luto, Livro-Razão de Recursos, Rádio/Ambiente) são habilitadas por feature flags do modo.

### Estrutura planejada do repositório

```text
worldforged/
├── dataforged/                 # Base de regras, 148 assets (Starforged + Sundered Isles) e traduções pt-BR
├── app/                        # Aplicação Quasar v2 + Vue 3 + TypeScript + Pinia + Dexie
│   └── src/
│       ├── core/               # Engine compartilhada (rolador, diário, trilhas, combate, hexmap, export/import)
│       └── modes/
│           ├── index.ts        # Registro de modos e contrato IModeDefinition
│           ├── starforged/     # Tema, componentes espaciais de setor, Truths e i18n
│           ├── wasteforged/    # Tema Pip-Boy, FO4Icons, oráculos/estruturas Fallout, Rádio
│           └── eberron/        # Tema art-déco/noir, oráculos/estruturas Eberron, assets e ícones
├── e2e/                        # Testes end-to-end (Playwright)
├── backlog.md                  # Comparativo técnico e decisões de design por modo
├── PLANO_IMPLEMENTACAO.md      # Guia passo a passo (Etapas 0 a 7) para execução da implementação
└── README.md
```

---

## Stack Técnica

- **Frontend:** Vue 3 + TypeScript + Quasar Framework v2 (PWA/SPA)
- **Estado & Persistência:** Pinia + Dexie (IndexedDB offline-first)
- **Internacionalização:** `vue-i18n` (`pt-BR` e `en-US`)
- **Dados de Regras:** `dataforged` local
- **Mapas:** `honeycomb-grid` + `@svgdotjs/svg.js`
- **Hospedagem:** GitHub Pages via GitHub Actions

---

## Status do Projeto

Repositório em fase inicial de planejamento e unificação. Consulte o [backlog.md](./backlog.md) para ver:
- o comparativo detalhado entre `pip-boy` e `stargazer-ptbr`;
- o que será mantido, resgatado e generalizado na engine;
- o plano de construção do modo **Eberron**.

---

## Créditos e Licença

- Baseado em ***Ironsworn: Starforged*** e ***Sundered Isles*** por Shawn Tomkin, sob licença **CC BY 4.0**.
- Engine originalmente derivada do **Stargazer** por Nick Boughton.
