import { AppLocale } from 'src/components/models';

export interface IEberronOracleEntry {
  id: string;
  label: Record<AppLocale, string>;
  items: Record<AppLocale, string[]>;
}

export const EBERRON_ORACLES: IEberronOracleEntry[] = [
  {
    id: 'regions',
    label: {
      'pt-BR': 'Cinco Nações & Regiões de Khorvaire',
      'en-US': 'Five Nations & Regions of Khorvaire',
    },
    items: {
      'pt-BR': [
        'Aundair (torres arcanas, vinhedos e intriga acadêmica)',
        'Breland (indústria, democracia parlamentar e fronteiras selvagens)',
        'Cyre / Terra do Luto (névoa cinzenta, ruínas paradas no tempo)',
        'Karrnath (disciplina militar, florestas sombrias e legiões mortas-vivas)',
        'Thrane (teocracia da Chama Prateada e fortalezas de mármore)',
        'Sharn, a Cidade das Torres (metrópole vertical noir)',
        'Fronteiras Sombrias (Shadow Marches — pântanos e enclaves Tharashk)',
        'Xen’drik (continente amaldiçoado, ruínas de gigantes e tempestades arcanas)',
      ],
      'en-US': [
        'Aundair (arcane towers, vineyards, and academic intrigue)',
        'Breland (industry, parliament, and untamed frontiers)',
        'Cyre / The Mournland (gray mist, ruins frozen in time)',
        'Karrnath (martial discipline, dark woods, and undead legions)',
        'Thrane (theocracy of the Silver Flame and marble citadels)',
        'Sharn, City of Towers (vertical noir metropolis)',
        'Shadow Marches (bogs, clans, and Tharashk enclaves)',
        'Xen’drik (cursed continent, giant ruins, and arcane storms)',
      ],
    },
  },
  {
    id: 'houses',
    label: {
      'pt-BR': 'Casas Marcadas (Dragonmarked Houses)',
      'en-US': 'Dragonmarked Houses',
    },
    items: {
      'pt-BR': [
        'Cannith (Marca da Criação — artífices e forjados bélicos)',
        'Deneith (Marca da Sentinela — guarda-costas e mercenários)',
        'Ghallanda (Marca da Hospitalidade — estalagens e guildas de acolhimento)',
        'Jorasco (Marca da Cura — hospitais e curandeiros)',
        'Kundarak (Marca da Proteção — cofres, bancos e prisões)',
        'Lyrandar (Marca da Tempestade — aeronaves elementais e galeões)',
        'Medani (Marca da Detecção — inquisidores e proteção contra ameaças)',
        'Orien (Marca da Passagem — Trem-Relâmpago e correios)',
        'Phiarlan (Marca da Sombra — artistas, espiões e mensageiros)',
        'Sivis (Marca da Escriba — pedras falantes e notários)',
        'Tharashk (Marca da Descoberta — rastreadores e garimpeiros de Dragonshards)',
        'Thuranni (Marca da Sombra — linhagem rival, intriga e assassinatos)',
        'Vadalis (Marca do Manejo — feras magebred e montarias)',
      ],
      'en-US': [
        'Cannith (Mark of Making — artificers and warforged)',
        'Deneith (Mark of Sentinel — bodyguards and mercenaries)',
        'Ghallanda (Mark of Hospitality — inns and hostelers)',
        'Jorasco (Mark of Healing — clinics and healers)',
        'Kundarak (Mark of Warding — vaults, banks, and prisons)',
        'Lyrandar (Mark of Storm — elemental airships and wind galleons)',
        'Medani (Mark of Detection — inquisitives and threat warnings)',
        'Orien (Mark of Passage — Lightning Rail and couriers)',
        'Phiarlan (Mark of Shadow — entertainers and espionage)',
        'Sivis (Mark of Scribing — speaking stones and notaries)',
        'Tharashk (Mark of Finding — bounty hunters and dragonshard prospectors)',
        'Thuranni (Mark of Shadow — rival line, intrigue, and assassins)',
        'Vadalis (Mark of Handling — magebred beasts and mounts)',
      ],
    },
  },
  {
    id: 'sharn',
    label: {
      'pt-BR': 'Sharn: Distritos & Encontros Noir',
      'en-US': 'Sharn: Districts & Noir Encounters',
    },
    items: {
      'pt-BR': [
        'Torres Altas (Nobreza, Skyway e diplomacia em ponte suspensa)',
        'Torres Médias (Guildas, mercados e tavernas sob chuva eterna)',
        'Torres Baixas (Becos nebulosos, contrabandistas e informantes)',
        'Profundezas / The Cogs (Forjas elementais, lava e rebelião forjada)',
        'Clã Boromar (Sindicato halfling cobrando dívida ou favor)',
        'Daask (Bando monstruoso vindo de Droaam disputando território)',
        'Casa Tarkanan (Portadores de marcas aberrantes nas sombras)',
        'Os Tirantes (Metamorfos que negociam segredos e identidades)',
      ],
      'en-US': [
        'Upper Towers (Nobility, Skyway, and diplomacy above the clouds)',
        'Middle Towers (Guilds, bazaars, and rain-soaked taverns)',
        'Lower Towers (Foggy alleys, smugglers, and informants)',
        'The Cogs (Elemental forges, magma channels, and warforged unrest)',
        'Boromar Clan (Halfling syndicate collecting a debt or favor)',
        'Daask (Monster gang from Droaam contesting turf)',
        'House Tarkanan (Aberrant dragonmark outcasts in the shadows)',
        'The Tyrants (Changeling brokers trading secrets and identities)',
      ],
    },
  },
  {
    id: 'mournland',
    label: {
      'pt-BR': 'Anomalias da Terra do Luto (Mournland)',
      'en-US': 'Mournland Anomalies',
    },
    items: {
      'pt-BR': [
        'Tempestade de vidro arcano cortante',
        'Feitiço vivo vagando pelos escombros',
        'Cadáveres que nunca apodrecem nem descansam',
        'Eco ilusório do Dia do Luto repetindo a tragédia',
        'Névoa cinzenta que drena cura e distorce o tempo',
        'Acampamento do Senhor das Lâminas (Lord of Blades)',
      ],
      'en-US': [
        'Shifting storm of razor-sharp arcane glass',
        'Living spell drifting through the rubble',
        'Corpses that never decay or rot',
        'Illusory echo of the Day of Mourning replaying the tragedy',
        'Gray mist that suppresses healing and warps time',
        'Warband loyal to the Lord of Blades',
      ],
    },
  },
  {
    id: 'xendrik',
    label: {
      'pt-BR': 'Relíquias de Xen’drik',
      'en-US': 'Xen’drik Relics',
    },
    items: {
      'pt-BR': [
        'Esquema arcano (Schema) de construção perdida',
        'Fragmento de Siberys pulsando com energia solar',
        'Máscara de obsidiana de um império de gigantes',
        'Bússola planar que ignora a Maldição do Viajante',
        'Motor elemental compacto com inteligência rudimentar',
        'Tábua profética com fragmentos da Profecia Dracônica',
      ],
      'en-US': [
        'Lost arcane schema blueprint',
        'Siberys dragonshard pulsing with radiant energy',
        'Obsidian mask of an ancient giant empire',
        'Planar compass defying the Traveler’s Curse',
        'Compact elemental engine with faint sentience',
        'Prophetic tablet echoing the Draconic Prophecy',
      ],
    },
  },
  {
    id: 'complications',
    label: {
      'pt-BR': 'Complicações Magitech / Intriga Pulp',
      'en-US': 'Magitech / Pulp Intrigue Complications',
    },
    items: {
      'pt-BR': [
        'O Trem-Relâmpago atrasa por sabotagem na ponte',
        'Uma mensagem via pedra falante é interceptada',
        'O elemental ligado à aeronave perde estabilidade',
        'Um agente da Ordem da Garra Esmeralda intervém',
        'O cliente não é quem dizia ser (duplo disfarce)',
        'A dívida com uma Casa Marcada vence esta noite',
      ],
      'en-US': [
        'The Lightning Rail halts due to sabotage on the span',
        'A speaking stone message is intercepted mid-cast',
        'The bound elemental inside the airship destabilizes',
        'An Order of the Emerald Claw agent intervenes',
        'The patron is wearing a false identity',
        'A debt owed to a Dragonmarked House comes due tonight',
      ],
    },
  },
];

export const EBERRON_PRESET_FACTIONS = [
  { name: 'House Cannith', colour: 'amber', projects: 'Reconstruir a hegemonia da criação e controlar esquemas perdidos' },
  { name: 'House Orien', colour: 'blue', projects: 'Reabrir rotas do Trem-Relâmpago através de fronteiras hostis' },
  { name: 'House Lyrandar', colour: 'purple', projects: 'Expandir o monopólio aéreo das aeronaves elementais' },
  { name: 'Boromar Clan', colour: 'brown', projects: 'Manter controle sobre o submundo de Sharn contra o Daask' },
  { name: 'Daask', colour: 'red', projects: 'Dominar os distritos baixos e traficar sangue de dragão' },
  { name: 'The Tyrants', colour: 'grey', projects: 'Negociar segredos políticos entre as Cinco Nações' },
  { name: 'Order of the Emerald Claw', colour: 'green', projects: 'Recuperar armas proibidas da Última Guerra' },
];
