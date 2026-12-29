import { IDiff, ILegacyBox, ILegacyTrack, IProgressTrack, IClock, EAtO, ICharacter } from 'src/components/models';
import { v4 as uuid } from 'uuid';
import { clockRoll } from './roll';

export const boxIcon = (value: number): string => {
  switch (value) {
    case 0:
      return 'svguse:icons/progress-icons.svg#progress0';
    case 1:
      return 'svguse:icons/progress-icons.svg#progress1';
    case 2:
      return 'svguse:icons/progress-icons.svg#progress2';
    case 3:
      return 'svguse:icons/progress-icons.svg#progress3';
    case 4:
      return 'svguse:icons/progress-icons.svg#progress4';
    default:
      break;
  }

  return 'svguse:icons/progress-icons.svg#progress0';
};

export const Difficulty: { [index: number]: IDiff } = {
  1: <IDiff>{ label: 'Troublesome', mark: 3, harm: 1 },
  2: <IDiff>{ label: 'Dangerous', mark: 2, harm: 2 },
  3: <IDiff>{ label: 'Formidable', mark: 1, harm: 3 },
  4: <IDiff>{ label: 'Extreme', mark: 0.5, harm: 4 },
  5: <IDiff>{ label: 'Epic', mark: 0.25, harm: 5 },
};

export interface IRetroactiveResolution {
  milestones: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  filledBoxes: number;
  ticks: number;
  boxes: number[];
  legacyTicks: number;
  legacyXp: number;
  nextRankDifficulty: 2 | 3 | 4 | 5 | null;
  nextRankAtMilestones: number | null;
}

export const ticksToBoxes = (totalTicks: number): number[] => {
  let rem = Math.max(0, Math.min(40, Math.floor(totalTicks)));
  const boxes: number[] = [];
  for (let i = 0; i < 10; i++) {
    const fill = Math.min(4, rem);
    boxes.push(fill);
    rem -= fill;
  }
  return boxes;
};

export const resolveRetroactiveMilestones = (rawMilestones: number): IRetroactiveResolution => {
  const m = Math.max(0, Math.floor(Number(rawMilestones) || 0));

  if (m === 0) {
    return {
      milestones: 0,
      difficulty: 1,
      filledBoxes: 0,
      ticks: 0,
      boxes: ticksToBoxes(0),
      legacyTicks: 0,
      legacyXp: 0,
      nextRankDifficulty: 2,
      nextRankAtMilestones: 4,
    };
  }

  if (m <= 3) {
    const ticks = Math.min(40, 12 * m);
    return {
      milestones: m,
      difficulty: 1,
      filledBoxes: Math.min(10, 3 * m),
      ticks,
      boxes: ticksToBoxes(ticks),
      legacyTicks: 1,
      legacyXp: 0.5,
      nextRankDifficulty: 2,
      nextRankAtMilestones: 4,
    };
  }

  if (m <= 5) {
    const ticks = Math.min(40, 8 * m);
    return {
      milestones: m,
      difficulty: 2,
      filledBoxes: Math.min(10, 2 * m),
      ticks,
      boxes: ticksToBoxes(ticks),
      legacyTicks: 2,
      legacyXp: 1,
      nextRankDifficulty: 3,
      nextRankAtMilestones: 6,
    };
  }

  if (m <= 11) {
    const ticks = Math.min(40, 4 * m);
    return {
      milestones: m,
      difficulty: 3,
      filledBoxes: Math.min(10, m),
      ticks,
      boxes: ticksToBoxes(ticks),
      legacyTicks: 4,
      legacyXp: 2,
      nextRankDifficulty: 4,
      nextRankAtMilestones: 12,
    };
  }

  if (m <= 27) {
    const ticks = Math.min(40, 2 * m);
    return {
      milestones: m,
      difficulty: 4,
      filledBoxes: Math.min(10, Math.floor(m / 2)),
      ticks,
      boxes: ticksToBoxes(ticks),
      legacyTicks: 8,
      legacyXp: 4,
      nextRankDifficulty: 5,
      nextRankAtMilestones: 28,
    };
  }

  const ticks = Math.min(40, m);
  return {
    milestones: m,
    difficulty: 5,
    filledBoxes: Math.min(10, Math.floor(m / 4)),
    ticks,
    boxes: ticksToBoxes(ticks),
    legacyTicks: 12,
    legacyXp: 6,
    nextRankDifficulty: null,
    nextRankAtMilestones: null,
  };
};

export const inferMilestonesFromTrack = (track: IProgressTrack): number => {
  if (typeof track.milestones === 'number' && !Number.isNaN(track.milestones)) {
    return Math.max(0, Math.floor(track.milestones));
  }
  const totalTicks = (track.boxes || []).reduce((sum, b) => sum + (Number(b) || 0), 0);
  if (totalTicks <= 0) return 0;
  const ticksPerMark = (Difficulty[track.difficulty]?.mark || 1) * 4;
  return Math.max(0, Math.round(totalTicks / ticksPerMark));
};

export interface IPersistEscalationResult {
  d1: number;
  d2: number;
  droppedBoxes: number;
  remainingBoxes: number;
  newDifficulty: 1 | 2 | 3 | 4 | 5;
}

export const persistRetroactiveTrack = (
  track: IProgressTrack,
  rolledFilledBoxes: number,
  rollDie: (sides: number) => number
): IPersistEscalationResult => {
  const k = Math.max(0, Math.min(10, Math.floor(rolledFilledBoxes)));
  const d1 = rollDie(10);
  const d2 = rollDie(10);
  const droppedBoxes = Math.min(d1, d2);
  const remainingBoxes = Math.max(0, k - droppedBoxes);
  const curDiff = Math.max(1, Math.min(5, Math.floor(Number(track.difficulty) || 1)));
  const newDifficulty = Math.min(5, curDiff + 1) as 1 | 2 | 3 | 4 | 5;

  track.difficulty = newDifficulty;
  track.retroactiveLocked = true;
  const newBoxes = ticksToBoxes(remainingBoxes * 4);
  if (!Array.isArray(track.boxes) || track.boxes.length !== 10) {
    track.boxes = [...newBoxes];
  } else {
    for (let i = 0; i < 10; i++) {
      track.boxes[i] = newBoxes[i];
    }
  }

  return {
    d1,
    d2,
    droppedBoxes,
    remainingBoxes,
    newDifficulty,
  };
};

export const syncTrackWithRetroactiveMilestones = (
  track: IProgressTrack,
  milestones?: number
): IRetroactiveResolution => {
  if (track.retroactiveLocked && milestones === undefined) {
    return resolveRetroactiveMilestones(inferMilestonesFromTrack(track));
  }
  const m = milestones !== undefined ? Math.max(0, Math.floor(milestones)) : inferMilestonesFromTrack(track);
  const res = resolveRetroactiveMilestones(m);
  track.milestones = res.milestones;
  track.difficulty = res.difficulty;
  if (!Array.isArray(track.boxes) || track.boxes.length !== 10) {
    track.boxes = [...res.boxes];
  } else {
    for (let i = 0; i < 10; i++) {
      track.boxes[i] = res.boxes[i];
    }
  }
  return res;
};

export const NewProgressTrack = (name?: string): IProgressTrack => {
  return {
    id: uuid(),
    name: name ? name : '',
    difficulty: 1,
    boxes: Array(10).fill(0) as number[],
    clocks: [],
  };
};

export const NewLegacyTrack = (): ILegacyTrack => {
  const track: ILegacyTrack = {
    plus10: false,
    boxes: Array(10).fill({
      ticks: 0,
      xp: [false, false],
    }) as ILegacyBox[],
  };

  return track;
};

export const NewClock = (): IClock => {
  return {
    id: uuid(),
    name: '',
    segments: 4,
    filled: 0,
    advance: EAtO.Likely,
    roll: 0,
  };
};

export const RollClock = (clock: IClock): IClock => {
  const { val, yn, match } = clockRoll(clock.advance);
  clock.roll = val;
  if (yn && clock.filled < clock.segments) clock.filled++;
  if (yn && match && clock.filled < clock.segments) clock.filled++;
  return clock;
};

/**
 * Recalculates momentum `max` and `reset` from all marked impacts on the character sheet.
 */
export const recalculateMomentumLimits = (character: ICharacter): void => {
  let marked = 0;
  Object.values(character.impacts).forEach((set) => {
    set.forEach((impact) => {
      if (impact.marked) marked++;
    });
  });

  if (marked === 1) {
    character.tracks.momentum.reset = 1;
  } else if (marked > 1) {
    character.tracks.momentum.reset = 0;
  } else {
    character.tracks.momentum.reset = 2;
  }

  character.tracks.momentum.max = Math.max(character.tracks.momentum.min, 10 - marked);
  if (character.tracks.momentum.value > character.tracks.momentum.max) {
    character.tracks.momentum.value = character.tracks.momentum.max;
  }
};
