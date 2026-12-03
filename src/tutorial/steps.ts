import type { AppEvent } from '../state/useAppData';
import type { Tab } from '../ui/TabBar';

export type StepId =
  | 'intro'
  | 'water'
  | 'grow'
  | 'transplant'
  | 'harvest'
  | 'wilt'
  | 'dead'
  | 'tourYard'
  | 'tourCalendar'
  | 'tourSettings'
  | 'finish';

/** Applied to the sandbox when a step begins, before the user sees it. */
export type Prep = { kind: 'water'; days: number; stopBeforeNextWatering: boolean } | { kind: 'skip'; missed: number };

export type Step = {
  id: StepId;
  tab: Tab;
  /** The `data-tour` element to light up; null shows a centred card. */
  target: string | null;
  text: string;
  /** Shown on the next line in accent colour when the user must tap the lit element; the overlay adds the arrow. */
  hint?: string;
  advanceOn: 'next' | 'checkIn' | 'replant';
  /** The check-in opens a celebration the user closes before the step moves on. */
  celebrates: boolean;
  /** A second note shown once the celebration has closed. */
  after?: { target: string; text: string };
  prep?: Prep[];
  /** Show a "長成…了！" note when the prep grew the tree into a new stage. */
  announcesStage?: boolean;
  nextLabel?: string;
};

export type TourState = { index: number; phase: 'main' | 'celebrating' | 'after' };

export type TourInput = { type: 'next' } | AppEvent;

const TAP_HINT = '按按看';

export const STEPS: Step[] = [
  {
    id: 'intro',
    tab: 'home',
    target: 'scene',
    text: '這是你的小蘋果。一開始它是窗台陶盆裡的一顆種子，每天澆水就會慢慢長大。',
    advanceOn: 'next',
    celebrates: false,
  },
  {
    id: 'water',
    tab: 'home',
    target: 'water-button',
    text: '每天在最晚澆水時間前按一次。按下的時間會被記下來，一天只能澆一次。',
    hint: TAP_HINT,
    advanceOn: 'checkIn',
    celebrates: false,
  },
  {
    id: 'grow',
    tab: 'home',
    target: 'scene',
    text: '澆滿 3 天就發芽了！看的是累積天數，中間漏一天也不會退回去。',
    advanceOn: 'next',
    celebrates: false,
    prep: [{ kind: 'water', days: 3, stopBeforeNextWatering: false }],
    announcesStage: true,
    nextLabel: '⏩ 快轉到第 20 天',
  },
  {
    id: 'transplant',
    tab: 'home',
    target: 'water-button',
    text: '已經第 20 天了。再澆一次，小蘋果就會搬到院子裡。',
    hint: TAP_HINT,
    advanceOn: 'checkIn',
    celebrates: true,
    prep: [{ kind: 'water', days: 20, stopBeforeNextWatering: true }],
  },
  {
    id: 'harvest',
    tab: 'home',
    target: 'water-button',
    text: '快轉到第 59 天，蘋果都結好了。再澆一次就能採收！',
    hint: TAP_HINT,
    advanceOn: 'checkIn',
    celebrates: true,
    after: {
      target: 'scene',
      text: '剛剛那棵已經搬進院子，會一直留在那裡；窗台放了一顆新種子，下一棵重新開始。等一下帶你去院子看。',
    },
    prep: [{ kind: 'water', days: 59, stopBeforeNextWatering: true }],
  },
  {
    id: 'wilt',
    tab: 'home',
    target: 'warning',
    text: '假裝第 2 棵長到小苗後，你 3 天沒來。連續 3 天沒澆會枯萎，葉子變黃下垂；只要澆一次就會恢復。',
    advanceOn: 'next',
    celebrates: false,
    prep: [
      { kind: 'water', days: 8, stopBeforeNextWatering: false },
      { kind: 'skip', missed: 3 },
    ],
    nextLabel: '⏩ 再 2 天沒來',
  },
  {
    id: 'dead',
    tab: 'home',
    target: 'water-button',
    text: '連續 5 天沒澆，樹就枯死了，只能從種子重來。放心，院子裡已經採收的樹不會受影響。',
    hint: TAP_HINT,
    advanceOn: 'replant',
    celebrates: false,
    prep: [{ kind: 'skip', missed: 5 }],
  },
  {
    id: 'tourYard',
    tab: 'yard',
    target: 'yard-strip',
    text: '這是院子。第一棵就是你剛剛採收的那棵，採收過的樹都會收在這裡。',
    advanceOn: 'next',
    celebrates: false,
  },
  {
    id: 'tourCalendar',
    tab: 'calendar',
    target: 'calendar-grid',
    text: '月曆會記下每天有沒有澆水，哪天枯萎也會標出來。',
    advanceOn: 'next',
    celebrates: false,
  },
  {
    id: 'tourSettings',
    tab: 'settings',
    target: 'settings',
    text: '設定可以改最晚澆水時間（隔天才生效），也可以匯出備份。教學裡不能改設定，匯出也不會真的下載。',
    advanceOn: 'next',
    celebrates: false,
  },
  {
    id: 'finish',
    tab: 'home',
    target: null,
    text: '剛剛那棵是教學用的，現在種下你自己的第一顆種子吧。',
    advanceOn: 'next',
    celebrates: false,
  },
];

/** Moves the tour along; any input the current step is not waiting for leaves it unchanged. */
export function advanceTour(state: TourState, input: TourInput): TourState {
  const step = STEPS[state.index];
  const isLast = state.index >= STEPS.length - 1;
  const nextStep: TourState = isLast ? state : { index: state.index + 1, phase: 'main' };

  switch (input.type) {
    case 'next':
      return state.phase === 'after' || (state.phase === 'main' && step.advanceOn === 'next') ? nextStep : state;
    case 'checkedIn':
      if (state.phase !== 'main' || step.advanceOn !== 'checkIn') {
        return state;
      }

      return step.celebrates ? { ...state, phase: 'celebrating' } : nextStep;
    case 'celebrationClosed':
      if (state.phase !== 'celebrating') {
        return state;
      }

      return step.after ? { ...state, phase: 'after' } : nextStep;
    case 'replanted':
      return state.phase === 'main' && step.advanceOn === 'replant' ? nextStep : state;
  }
}

/**
 * A check-in that opens no celebration moves on only after the watering
 * animation, so the user sees their own tap land before the next step.
 */
export function shouldWaitForWatering(step: Step, input: TourInput): boolean {
  return input.type === 'checkedIn' && !step.celebrates;
}
