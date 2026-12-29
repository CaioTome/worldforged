import { IConfig } from 'src/components/models';
import { defaultTheme } from './theme';

export function NewConfig(): IConfig {
  return {
    id: 1,
    current: '',
    sector: 0,
    index: [],
    edit: true,
    skipBoot: false,
    wealthTrack: true,
    radiationTrack: false,
    reputationTrack: true,
    attributeProgression: false,
    attributeProgressionCap: true,
    retroactiveMilestones: false,
    retroactiveExpeditions: false,
    retroactiveCombat: false,
    crtMode: true,
    starforgedCrtMode: false,
    locale: 'pt-BR',
    theme: defaultTheme(),
    map: {
      height: 400,
      width: 800,
      hexSize: 20,
      animations: false,
      starfield: true,
      topoGrid: true,
      showLabels: true,
    },
  };
}
