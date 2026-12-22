# Worldforged

Aplicação web offline-first (**PWA**) multi-cenário para campanhas solo e cooperativas baseadas nos **56 movimentos universais de *Sundered Isles*** (*Ironsworn: Starforged* & *Sundered Isles*, Shawn Tomkin, CC BY 4.0).

Em vez de manter um repositório separado para cada adaptação, o **Worldforged** unifica todos os cenários em **um único aplicativo**: ao criar uma campanha, você escolhe o **modo**; ao retomá-la, a interface, o tema visual, os recursos e as trilhas se adaptam automaticamente àquele cenário.

**URL (GitHub Pages):** `https://caiotome.github.io/worldforged/`

---

## Modos de Campanha

| Modo | Cenário / Base | Destaques |
| :--- | :--- | :--- |
| **Starforged** | *Ironsworn: Starforged* & *Sundered Isles* | Ficção científica / exploração espacial (e náutica), 14 Verdades de Campanha, oráculos oficiais de Starforged, mapa de setor hexagonal, combate modernizado, suporte `pt-BR` e `en-US`. |
| **Fallout** | Pós-apocalíptico (interface Pip-Boy, id interno `wasteforged`) | Visual terminal Pip-Boy 3000 Mk IV estritamente isolado ao modo, mapa tático hexagonal, reputação de facções, trilha de radiação opcional (desligada por padrão), Livro-Razão do Tesouro e Rádio. |
| **Eberron** | Fantasia noir / *magitech* | Atlas interativo de Khorvaire com marcadores SVG universais, reputação de facções, trilha de exposição ao Luto opcional (desligada por padrão) e Livro-Razão do Tesouro. |

---

## Ativos (*Assets*) Universais

O catálogo de ativos é compartilhado entre os 3 modos e pode ser filtrado por **Tipo** e **Coleção / Origem**:

- **Starforged (`SF`)** e **Sundered Isles (`SI`)**: 148 ativos oficiais via `dataforged`.
- **Legacy Iron (`LI`)**: 37 ativos adicionais (10 Companheiros, 26 Caminhos, 1 Feito).
- **Ativos do Gatito (`Gatito`)**: 3 ativos homebrew (`Químico`, `Armadura Motorizada`, `Dançarino da Lâmina`).
- **Personalizados (`Pers.`)**: ativos criados localmente pelo jogador.

---

## Estrutura do Repositório

```text
worldforged/
├── dataforged/          # Base de regras (Starforged + Sundered Isles) e traduções pt-BR
├── stargazer/           # Aplicação Quasar v2 + Vue 3 + TypeScript + Pinia + Dexie
│   ├── public/          # Favicons, ícones PWA e mapa de Khorvaire
│   └── src/
│       ├── components/  # Ficha, Movimentos, Oráculos, Combate, Setor/Atlas e Ativos
│       ├── data/        # Referência do Playkit e ativos extras (Legacy Iron / Gatito)
│       ├── i18n/        # Traduções sincronizadas (pt-BR e en-US)
│       ├── lib/         # Engine compartilhada (rolador, setores, temas, oráculos)
│       ├── modes/       # Definições de modo (starforged, wasteforged, eberron)
│       └── store/       # Pinia + persistência offline no IndexedDB (Dexie)
├── e2e/                 # Testes end-to-end (Playwright)
├── verify-pr.sh         # Validação de paridade, tradução, lint e TypeScript
├── CONTRIBUTING.md      # Guia de contribuição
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

## Verificação Local

```bash
./verify-pr.sh
```

Para gerar o build PWA em `stargazer/dist/pwa`:

```bash
cd stargazer
npm run build:pwa
```

---

## Créditos e Licença

- Baseado em ***Ironsworn: Starforged*** e ***Sundered Isles*** por Shawn Tomkin, sob licença **CC BY 4.0**.
- Engine originalmente derivada do **Stargazer** por Nick Boughton.
