import { DIALECT_REGIONS, CONTENT_TIER, dialectName } from '../logic/dialects.ts'
import { SKILL_IDS, SKILL_LABELS, COMFORT_LABELS, deriveLevel } from '../logic/skills.ts'
import { computeStage } from '../logic/stage.ts'
import type {
  DialectId,
  Goal,
  Motivation,
  OnboardingAnswers,
  SkillComfort,
  SkillId,
  Struggle,
  TimeCommitment,
} from '../types.ts'
import { GOAL_OPTIONS, MOTIVATION_OPTIONS, STRUGGLE_OPTIONS, TIME_OPTIONS } from './onboardingContent.ts'

interface WizardState {
  step: number
  dialectGoal: DialectId | null
  motivations: Motivation[]
  motivationOther: string
  skills: Partial<Record<SkillId, SkillComfort>>
  goals: Goal[]
  goalOther: string
  struggles: Struggle[]
  struggleOther: string
  timeCommitment: TimeCommitment | null
}

const STEP_TITLES = [
  "Which Spanish do you want to learn?",
  'Why this one?',
  'Where are you starting from?',
  "What does “success” look like to you?",
  "What's hardest for you right now?",
  'How much time can you realistically give this?',
  'Your starting point',
]

const TOTAL_STEPS = STEP_TITLES.length

function initialState(): WizardState {
  return {
    step: 0,
    dialectGoal: null,
    motivations: [],
    motivationOther: '',
    skills: {},
    goals: [],
    goalOther: '',
    struggles: [],
    struggleOther: '',
    timeCommitment: null,
  }
}

function isStepValid(state: WizardState): boolean {
  switch (state.step) {
    case 0:
      return state.dialectGoal !== null
    case 1:
      return state.motivations.length > 0
    case 2:
      return SKILL_IDS.every((id) => state.skills[id] !== undefined)
    case 3:
      return state.goals.length > 0
    case 4:
      return state.struggles.length > 0
    case 5:
      return state.timeCommitment !== null
    default:
      return true
  }
}

function toAnswers(state: WizardState): OnboardingAnswers {
  if (state.dialectGoal === null || state.timeCommitment === null || !isStepValid({ ...state, step: 2 })) {
    throw new Error('onboarding answers incomplete')
  }
  const skills = Object.fromEntries(SKILL_IDS.map((id) => [id, state.skills[id] ?? 0])) as Record<
    SkillId,
    SkillComfort
  >
  return {
    dialectGoal: state.dialectGoal,
    motivations: state.motivations,
    motivationOther: state.motivationOther || undefined,
    skills,
    goals: state.goals,
    goalOther: state.goalOther || undefined,
    struggles: state.struggles,
    struggleOther: state.struggleOther || undefined,
    timeCommitment: state.timeCommitment,
  }
}

function checkboxGroup(
  name: string,
  options: { id: string; label: string }[],
  selected: string[],
  otherValue: string,
): string {
  return `
    <div class="option-grid" role="group">
      ${options
        .map(
          (opt) => `
        <label class="option-card">
          <input type="checkbox" name="${name}" value="${opt.id}" ${
            selected.includes(opt.id) ? 'checked' : ''
          } />
          <span>${opt.label}</span>
        </label>`,
        )
        .join('')}
    </div>
    ${
      options.some((o) => o.id === 'other') && selected.includes('other')
        ? `<label class="other-field">
            <span>Tell us more</span>
            <input type="text" data-role="other-text" value="${escapeAttr(otherValue)}" />
          </label>`
        : ''
    }
  `
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
}

function renderDialectStep(state: WizardState): string {
  const options = DIALECT_REGIONS.map(
    (group) => `
      <optgroup label="${group.region}">
        ${group.ids
          .map(
            (id) =>
              `<option value="${id}" ${state.dialectGoal === id ? 'selected' : ''}>${dialectName(id)}</option>`,
          )
          .join('')}
      </optgroup>`,
  ).join('')

  const tierNote =
    state.dialectGoal && CONTENT_TIER[state.dialectGoal] === 'light'
      ? `<p class="hint">Puerto Rican, Mexican, and Spain content is the most developed right now. ${dialectName(
          state.dialectGoal,
        )} already gets a full core curriculum plus real pronunciation and vocabulary notes — more dialect-specific content is on the way.</p>`
      : ''

  return `
    <label class="field">
      <span>Dialect</span>
      <select data-role="dialect-select">
        <option value="" disabled ${state.dialectGoal === null ? 'selected' : ''}>Choose a country...</option>
        ${options}
      </select>
    </label>
    ${tierNote}
  `
}

function renderMotivationStep(state: WizardState): string {
  return checkboxGroup('motivation', MOTIVATION_OPTIONS, state.motivations, state.motivationOther)
}

function renderSkillsStep(state: WizardState): string {
  return SKILL_IDS.map((id) => {
    const current = state.skills[id]
    return `
      <fieldset class="skill-row">
        <legend>${SKILL_LABELS[id]}</legend>
        <div class="scale">
          ${COMFORT_LABELS.map(
            (comfortLabel, value) => `
            <label class="scale-option">
              <input type="radio" name="skill-${id}" value="${value}" ${
                current === value ? 'checked' : ''
              } />
              <span>${comfortLabel}</span>
            </label>`,
          ).join('')}
        </div>
      </fieldset>
    `
  }).join('')
}

function renderGoalsStep(state: WizardState): string {
  return checkboxGroup('goal', GOAL_OPTIONS, state.goals, state.goalOther)
}

function renderStrugglesStep(state: WizardState): string {
  return checkboxGroup('struggle', STRUGGLE_OPTIONS, state.struggles, state.struggleOther)
}

function renderTimeStep(state: WizardState): string {
  return `
    <div class="option-grid" role="radiogroup">
      ${TIME_OPTIONS.map(
        (opt) => `
        <label class="option-card">
          <input type="radio" name="time" value="${opt.id}" ${
            state.timeCommitment === opt.id ? 'checked' : ''
          } />
          <span>${opt.label}</span>
        </label>`,
      ).join('')}
    </div>
  `
}

function label(list: { id: string; label: string }[], ids: string[], otherText = ''): string {
  const joined = ids.map((id) => list.find((o) => o.id === id)?.label ?? id).join(', ') || '—'
  return ids.includes('other') && otherText ? `${joined} — "${otherText}"` : joined
}

function renderReviewStep(state: WizardState): string {
  const skills = Object.fromEntries(SKILL_IDS.map((id) => [id, state.skills[id] ?? 0])) as Record<
    SkillId,
    SkillComfort
  >
  const level = deriveLevel(skills)
  const seedScore = { beginner: 0, false_beginner: 15, intermediate: 35, advanced: 60 }[level]
  const stage = computeStage(seedScore)

  return `
    <dl class="review">
      <dt>Dialect</dt><dd>${state.dialectGoal ? dialectName(state.dialectGoal) : '—'}</dd>
      <dt>Why</dt><dd>${label(MOTIVATION_OPTIONS, state.motivations, state.motivationOther)}</dd>
      <dt>Starting level (from your skills)</dt><dd>${level.replace('_', ' ')}</dd>
      <dt>Goals</dt><dd>${label(GOAL_OPTIONS, state.goals, state.goalOther)}</dd>
      <dt>Biggest struggles</dt><dd>${label(STRUGGLE_OPTIONS, state.struggles, state.struggleOther)}</dd>
      <dt>Daily time</dt><dd>${label(TIME_OPTIONS, state.timeCommitment ? [state.timeCommitment] : [])}</dd>
    </dl>
    <p class="hint">
      ${
        stage === 'guided'
          ? "You'll start in guided mode: one clear next lesson each day, no guesswork."
          : "You've got enough of a base to start in open mode: pick what to practice each day yourself."
      }
    </p>
  `
}

function renderStepBody(state: WizardState): string {
  switch (state.step) {
    case 0:
      return renderDialectStep(state)
    case 1:
      return renderMotivationStep(state)
    case 2:
      return renderSkillsStep(state)
    case 3:
      return renderGoalsStep(state)
    case 4:
      return renderStrugglesStep(state)
    case 5:
      return renderTimeStep(state)
    default:
      return renderReviewStep(state)
  }
}

function render(root: HTMLElement, state: WizardState, onComplete: (answers: OnboardingAnswers) => void) {
  const isLast = state.step === TOTAL_STEPS - 1
  const canAdvance = isStepValid(state)

  root.innerHTML = `
    <div class="onboarding">
      <p class="step-count">Step ${state.step + 1} of ${TOTAL_STEPS}</p>
      <h1>${STEP_TITLES[state.step]}</h1>
      <div class="step-body">${renderStepBody(state)}</div>
      <div class="nav">
        <button type="button" data-role="back" ${state.step === 0 ? 'disabled' : ''}>Back</button>
        <button type="button" data-role="next" ${canAdvance ? '' : 'disabled'}>
          ${isLast ? "Let's go" : 'Next'}
        </button>
      </div>
    </div>
  `

  const rerender = () => render(root, state, onComplete)

  root.querySelector('[data-role="back"]')?.addEventListener('click', () => {
    state.step = Math.max(0, state.step - 1)
    rerender()
  })

  root.querySelector('[data-role="next"]')?.addEventListener('click', () => {
    if (!isStepValid(state)) return
    if (isLast) {
      onComplete(toAnswers(state))
      return
    }
    state.step = Math.min(TOTAL_STEPS - 1, state.step + 1)
    rerender()
  })

  root.querySelector('[data-role="dialect-select"]')?.addEventListener('change', (e) => {
    state.dialectGoal = (e.target as HTMLSelectElement).value as DialectId
    rerender()
  })

  root.querySelectorAll<HTMLInputElement>('input[name="motivation"]').forEach((input) => {
    input.addEventListener('change', () => {
      state.motivations = checkedValues(root, 'motivation') as Motivation[]
      rerender()
    })
  })

  root.querySelectorAll<HTMLInputElement>('input[name="goal"]').forEach((input) => {
    input.addEventListener('change', () => {
      state.goals = checkedValues(root, 'goal') as Goal[]
      rerender()
    })
  })

  root.querySelectorAll<HTMLInputElement>('input[name="struggle"]').forEach((input) => {
    input.addEventListener('change', () => {
      state.struggles = checkedValues(root, 'struggle') as Struggle[]
      rerender()
    })
  })

  root.querySelectorAll<HTMLInputElement>('input[name="time"]').forEach((input) => {
    input.addEventListener('change', () => {
      state.timeCommitment = input.value as TimeCommitment
      rerender()
    })
  })

  SKILL_IDS.forEach((id) => {
    root.querySelectorAll<HTMLInputElement>(`input[name="skill-${id}"]`).forEach((input) => {
      input.addEventListener('change', () => {
        state.skills[id] = Number(input.value) as SkillComfort
        rerender()
      })
    })
  })

  const otherInput = root.querySelector<HTMLInputElement>('[data-role="other-text"]')
  otherInput?.addEventListener('input', () => {
    if (state.step === 1) state.motivationOther = otherInput.value
    else if (state.step === 3) state.goalOther = otherInput.value
    else if (state.step === 4) state.struggleOther = otherInput.value
  })
}

function checkedValues(root: HTMLElement, name: string): string[] {
  return Array.from(root.querySelectorAll<HTMLInputElement>(`input[name="${name}"]:checked`)).map(
    (el) => el.value,
  )
}

export function mountOnboarding(root: HTMLElement, onComplete: (answers: OnboardingAnswers) => void): void {
  render(root, initialState(), onComplete)
}
