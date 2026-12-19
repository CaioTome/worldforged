import { AppLocale } from 'src/components/models';

export interface IReferenceItem {
  title: string;
  summary: string;
  details?: string;
}

export interface IReferenceSection {
  id: string;
  title: string;
  icon: string;
  items: IReferenceItem[];
}

const REFERENCE_EN: IReferenceSection[] = [
  {
    id: 'commonTerms',
    title: 'Common Terms (Playkit)',
    icon: 'mdi-book-open-variant',
    items: [
      {
        title: '"When you..."',
        summary: 'A move trigger. When you do this thing, or encounter this situation, make the move.',
      },
      {
        title: '"Roll +[Stat/Meter/Other]"',
        summary: 'Basic action roll: add the stat or meter value to your action die (d6) and compare to two challenge dice (d10).',
      },
      {
        title: '"Add +X"',
        summary: 'Add this value to your action die. Multiple bonuses for a single action stack.',
      },
      {
        title: '"Take +X"',
        summary: 'Add this number to the indicated meter (e.g., "take +2 momentum").',
      },
      {
        title: '"Mark Progress"',
        summary: 'Check the rank of the challenge and fill the appropriate number of boxes or ticks. Multiple prompts stack.',
      },
      {
        title: '"Mark Progress Twice"',
        summary: 'Mark double the number of ticks or boxes per the rank of the challenge.',
      },
      {
        title: '"Progress Move"',
        summary: 'Tally filled boxes (4 ticks each) as your progress score and roll challenge dice. You cannot burn momentum.',
      },
    ],
  },
  {
    id: 'stats',
    title: 'Attributes (Stats)',
    icon: 'mdi-account-details',
    items: [
      { title: 'Edge', summary: 'Speed, mobility, agility, and ranged prowess.' },
      { title: 'Heart', summary: 'Resolve, command, courage, empathy, and sociability.' },
      { title: 'Iron', summary: 'Strength, endurance, aggression, and close combat.' },
      { title: 'Shadow', summary: 'Deception, stealth, cunning, and trickery.' },
      { title: 'Wits', summary: 'Expertise, focus, observation, and technical skill.' },
    ],
  },
  {
    id: 'combat',
    title: 'Combat States',
    icon: 'mdi-sword-cross',
    items: [
      {
        title: 'In Control',
        summary: 'You hold the initiative and dictate the pace of the fight.',
        details: 'Proactive moves: Gain Ground, Strike, Take Decisive Action.',
      },
      {
        title: 'In a Bad Spot',
        summary: 'You are on the defensive or reacting to an imminent threat.',
        details: 'Reactive moves: React Under Fire, Clash, Suffer Moves.',
      },
    ],
  },
  {
    id: 'clocks',
    title: 'Campaign & Tension Clocks',
    icon: 'mdi-clock-outline',
    items: [
      {
        title: 'Campaign Clocks',
        summary: 'Resolve background actions of factions and major threats across sessions (4, 6, 8, or 10 segments).',
        details: 'Check active clocks when you Begin a Session. Default odds to advance: Likely (75 or less).',
      },
      {
        title: 'Tension Clocks',
        summary: 'Represent a looming threat or deadline in a scene (4, 6, 8, or 10 segments).',
        details: 'Fill a segment when you Pay the Price or suffer a setback (two segments on a miss with a match).',
      },
    ],
  },
  {
    id: 'impacts',
    title: 'Impacts & Momentum Penalty',
    icon: 'mdi-alert-circle-outline',
    items: [
      {
        title: 'Max Momentum & Reset',
        summary: 'Max Momentum starts at +10 and decreases by 1 per marked impact.',
        details: '0 impacts = +2 reset · 1 impact = +1 reset · 2+ impacts = 0 reset.',
      },
      { title: 'Misfortunes', summary: 'Wounded, Shaken, Unprepared.' },
      { title: 'Burdens', summary: 'Doomed, Tormented, Indebted.' },
      { title: 'Lasting Effects', summary: 'Permanently Harmed, Traumatized.' },
      { title: 'Vehicle Troubles', summary: 'Battered, Cursed.' },
    ],
  },
  {
    id: 'ranks',
    title: 'Challenge Ranks',
    icon: 'mdi-chart-timeline-variant',
    items: [
      { title: 'Troublesome', summary: '3 boxes (12 ticks) per mark. Legacy reward: 1 tick.' },
      { title: 'Dangerous', summary: '2 boxes (8 ticks) per mark. Legacy reward: 2 ticks.' },
      { title: 'Formidable', summary: '1 box (4 ticks) per mark. Legacy reward: 1 box.' },
      { title: 'Extreme', summary: '2 ticks (1/2 box) per mark. Legacy reward: 2 boxes.' },
      { title: 'Epic', summary: '1 tick (1/4 box) per mark. Legacy reward: 3 boxes.' },
    ],
  },
];

const REFERENCE_PT: IReferenceSection[] = [
  {
    id: 'commonTerms',
    title: 'Termos Comuns (Playkit)',
    icon: 'mdi-book-open-variant',
    items: [
      {
        title: '"Quando você..."',
        summary: 'Este é um gatilho de movimento. Quando você faz essa ação ou enfrenta essa situação, faça o movimento.',
      },
      {
        title: '"Role +[Atributo/Medidor/Outro]"',
        summary: 'Rolagem de ação básica: some o atributo ou medidor ao dado de ação (d6) e compare com os dados de desafio (2d10).',
      },
      {
        title: '"Some +X"',
        summary: 'Adicione este valor ao seu dado de ação. Múltiplos bônus na mesma ação são cumulativos.',
      },
      {
        title: '"Receba +X"',
        summary: 'Adicione este número ao medidor indicado (ex.: "receba +2 de momentum").',
      },
      {
        title: '"Marque Progresso"',
        summary: 'Verifique o ranque do desafio e preencha a quantidade correspondente de caixas ou traços. Comandos múltiplos acumulam.',
      },
      {
        title: '"Marque Progresso Duas Vezes"',
        summary: 'Marque o dobro de traços ou caixas conforme o ranque do desafio.',
      },
      {
        title: '"Movimento de Progresso"',
        summary: 'Conte apenas caixas completas (4 traços) como sua pontuação e role os dados de desafio. Você não pode queimar momentum.',
      },
    ],
  },
  {
    id: 'stats',
    title: 'Atributos',
    icon: 'mdi-account-details',
    items: [
      { title: 'Gume', summary: 'Velocidade, mobilidade, agilidade e precisão à distância.' },
      { title: 'Coração', summary: 'Determinação, comando, coragem, empatia e sociabilidade.' },
      { title: 'Ferro', summary: 'Força física, resistência, agressividade e combate corpo a corpo.' },
      { title: 'Sombra', summary: 'Engano, furtividade, astúcia e ardil.' },
      { title: 'Centelha', summary: 'Especialidade, foco, observação e perícia técnica.' },
    ],
  },
  {
    id: 'combat',
    title: 'Estados de Combate',
    icon: 'mdi-sword-cross',
    items: [
      {
        title: 'No Controle',
        summary: 'Você detém a iniciativa e dita o ritmo da luta.',
        details: 'Movimentos proativos: Ganhar Terreno, Atacar, Tomar Ação Decisiva.',
      },
      {
        title: 'Em Apuros',
        summary: 'Você está na defensiva ou reagindo a uma ameaça iminente.',
        details: 'Movimentos reativos: Reagir Sob Fogo, Revidar, Movimentos de Sofrimento.',
      },
    ],
  },
  {
    id: 'clocks',
    title: 'Relógios de Campanha e Tensão',
    icon: 'mdi-clock-outline',
    items: [
      {
        title: 'Relógios de Campanha',
        summary: 'Resolvem ações de facções e grandes ameaças em segundo plano entre sessões (4, 6, 8 ou 10 segmentos).',
        details: 'Verifique os relógios ativos ao Iniciar uma Sessão. Chance padrão de avanço: Provável (75 ou menos).',
      },
      {
        title: 'Relógios de Tensão',
        summary: 'Representam uma ameaça iminente ou prazo em uma cena (4, 6, 8 ou 10 segmentos).',
        details: 'Preencha 1 segmento ao Pagar o Preço ou sofrer um revés (2 segmentos em falha com par).',
      },
    ],
  },
  {
    id: 'impacts',
    title: 'Impactos e Penalidade de Momentum',
    icon: 'mdi-alert-circle-outline',
    items: [
      {
        title: 'Momentum Máximo e Reinício',
        summary: 'O Momentum Máximo começa em +10 e diminui em 1 para cada impacto marcado.',
        details: '0 impactos = reinício +2 · 1 impacto = reinício +1 · 2 ou mais impactos = reinício 0.',
      },
      { title: 'Infortúnios', summary: 'Ferido, Abalado, Despreparado.' },
      { title: 'Fardos', summary: 'Condenado, Atormentado, Endividado.' },
      { title: 'Efeitos Duradouros', summary: 'Permanentemente Ferido, Traumatizado.' },
      { title: 'Problemas de Veículo', summary: 'Avariado, Amaldiçoado.' },
    ],
  },
  {
    id: 'ranks',
    title: 'Ranques de Desafio',
    icon: 'mdi-chart-timeline-variant',
    items: [
      { title: 'Problemático', summary: '3 caixas (12 traços) por marcação. Recompensa de legado: 1 traço.' },
      { title: 'Perigoso', summary: '2 caixas (8 traços) por marcação. Recompensa de legado: 2 traços.' },
      { title: 'Formidável', summary: '1 caixa (4 traços) por marcação. Recompensa de legado: 1 caixa.' },
      { title: 'Extremo', summary: '2 traços (½ caixa) por marcação. Recompensa de legado: 2 caixas.' },
      { title: 'Épico', summary: '1 traço (¼ caixa) por marcação. Recompensa de legado: 3 caixas.' },
    ],
  },
];

export function getReferenceSections(locale?: AppLocale): IReferenceSection[] {
  return locale === 'en-US' ? REFERENCE_EN : REFERENCE_PT;
}
