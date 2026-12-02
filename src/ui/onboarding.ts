import { regionalArt } from './regionalArt.ts'
import { DIALECT_REGIONS, CONTENT_TIER, dialectName, type DialectId as DialectIdType } from '../logic/dialects.ts'
import { SKILL_IDS, SKILL_LABELS, COMFORT_LABELS, deriveLevel } from '../logic/skills.ts'
import { computeStage } from '../logic/stage.ts'
import { themeForDialect } from '../logic/dialectTheme.ts'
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

import prHeroCard from '../assets/pr-hero.webp'
import mxHeroCard from '../assets/mx-hero.webp'
import esHeroCard from '../assets/es-hero.webp'

/** The 3 deep-tier dialects get a real picture-card; everyone else is reached through the dropdown below. */
const CARD_DIALECTS: { id: DialectIdType; image: string; blurb: string }[] = [
  { id: 'es', image: esHeroCard, blurb: 'Everyday expressions and the diversity of Spanish in Spain.' },
  { id: 'mx', image: mxHeroCard, blurb: 'The language of everyday life across Mexican communities.' },
  { id: 'pr', image: prHeroCard, blurb: 'Caribbean rhythms, expressions, and everyday Puerto Rican Spanish.' },
]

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
  'Which <em>Spanish</em> do you want to learn?',
  'What brings you <em>here?</em>',
  'Where are you <em>today?</em>',
  "What would you love to <em>do?</em>",
  "What feels <em>hardest?</em>",
  'Make a little <em>time.</em>',
  'Your studio is <em>ready.</em>',
]

const STEP_DESCRIPTIONS = [
  'Choose the variety you want to focus on. Your learning space will adapt to you.',
  'Choose the reasons Spanish matters to you.',
  'Rate each skill from 0 (just starting) to 4 (very confident).',
  'Choose the goals that matter to you.',
  'Tell us what you want more help with.',
  'Choose a daily routine that feels realistic.',
  'Review your choices before beginning.',
]

const STEP_LABELS = ['Dialect', 'Motivation', 'Skills', 'Goals', 'Struggles', 'Time', 'Review']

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

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

/** A row of toggle buttons for a multi-select step (motivations/goals/struggles), replacing checkbox cards. */
function optionButtons(
  name: string,
  options: { id: string; label: string }[],
  selected: string[],
  otherValue: string,
): string {
  return `
    <div class="wizard-options" role="group" aria-label="${name}">
      ${options
        .map(
          (opt) => `
        <button type="button" class="wizard-option ${selected.includes(opt.id) ? 'active' : ''}" data-option="${name}:${opt.id}" aria-pressed="${selected.includes(opt.id)}">
          <b aria-hidden="true">${selected.includes(opt.id) ? '✓' : ''}</b>${escapeHtml(opt.label)}
        </button>`,
        )
        .join('')}
    </div>
    ${
      options.some((o) => o.id === 'other') && selected.includes('other')
        ? `<label class="other-field">
            <span>Tell us more</span>
            <input type="text" data-role="other-text" value="${escapeHtml(otherValue)}" />
          </label>`
        : ''
    }
  `
}

function renderDialectStep(state: WizardState): string {
  const otherGroups = DIALECT_REGIONS.map((group) => ({
    region: group.region,
    ids: group.ids.filter((id) => !CARD_DIALECTS.some((c) => c.id === id)),
  })).filter((group) => group.ids.length > 0)

  const isOtherSelected = state.dialectGoal !== null && !CARD_DIALECTS.some((c) => c.id === state.dialectGoal)

  const cards = CARD_DIALECTS.map((card) => {
    const active = state.dialectGoal === card.id
    return `
      <button type="button" class="dialect-card ${active ? 'active' : ''}" data-pick-dialect="${card.id}">
        ${regionalArt(card.image, 'onboard-art', false)}
        <span class="check" aria-hidden="true">${active ? '✓' : ''}</span>
        <div>
          <h3>${dialectName(card.id)}</h3>
          <p>${card.blurb}</p>
        </div>
      </button>`
  }).join('')

  const otherOptions = otherGroups
    .map(
      (group) => `
      <optgroup label="${group.region}">
        ${group.ids
          .map(
            (id) =>
              `<option value="${id}" ${state.dialectGoal === id ? 'selected' : ''}>${dialectName(id)}</option>`,
          )
          .join('')}
      </optgroup>`,
    )
    .join('')

  const tierNote =
    state.dialectGoal && CONTENT_TIER[state.dialectGoal] === 'light'
      ? `<div class="wizard-tip"><span><b>${escapeHtml(dialectName(state.dialectGoal))} content is on the way.</b><br>Puerto Rican, Mexican, and Spain content is the most developed right now — ${escapeHtml(
          dialectName(state.dialectGoal),
        )} already gets a full core curriculum plus real pronunciation and vocabulary notes.</span></div>`
      : `<div class="wizard-tip"><span><b>Your studio will adapt to ${
          state.dialectGoal ? escapeHtml(dialectName(state.dialectGoal)) : 'your choice'
        }.</b><br>Regional accents, vocabulary, and cultural content will shape your experience.</span></div>`

  return `
    <div class="dialect-cards">${cards}</div>
    <label class="other-dialect">
      Explore all other dialects
      <select data-role="dialect-select">
        <option value="" ${isOtherSelected ? '' : 'selected'}>Choose a country or region</option>
        ${otherOptions}
      </select>
    </label>
    ${state.dialectGoal ? tierNote : ''}
  `
}

function renderSkillsStep(state: WizardState): string {
  return `
    <div class="wizard-skills">
      ${SKILL_IDS.map((id) => {
        const current = state.skills[id]
        return `
        <div class="wizard-skill">
          <h3>${SKILL_LABELS[id]}</h3>
          <div class="wizard-scale">
            ${COMFORT_LABELS.map(
              (comfortLabel, value) => `
              <button type="button" data-skill="${id}" data-value="${value}" class="${current === value ? 'active' : ''}" aria-label="${SKILL_LABELS[id]}: ${comfortLabel}" aria-pressed="${current === value}">${value}</button>`,
            ).join('')}
          </div>
        </div>`
      }).join('')}
    </div>
  `
}

function renderTimeStep(state: WizardState): string {
  return `
    <div class="wizard-options" role="radiogroup" aria-label="time commitment">
      ${TIME_OPTIONS.map(
        (opt) => `
        <button type="button" class="wizard-option ${state.timeCommitment === opt.id ? 'active' : ''}" data-time="${opt.id}" aria-pressed="${state.timeCommitment === opt.id}">
          <b aria-hidden="true">${state.timeCommitment === opt.id ? '✓' : ''}</b>${escapeHtml(opt.label)}
        </button>`,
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

  const rows: [string, string][] = [
    ['Dialect', state.dialectGoal ? dialectName(state.dialectGoal) : '—'],
    ['Why', label(MOTIVATION_OPTIONS, state.motivations, state.motivationOther)],
    ['Starting level', level.replace('_', ' ')],
    ['Goals', label(GOAL_OPTIONS, state.goals, state.goalOther)],
    ['Focus', label(STRUGGLE_OPTIONS, state.struggles, state.struggleOther)],
    ['Daily time', label(TIME_OPTIONS, state.timeCommitment ? [state.timeCommitment] : [])],
  ]

  return `
    <div class="wizard-review">
      ${rows.map(([k, v]) => `<div class="wizard-review-row"><b>${k}</b><span>${escapeHtml(v)}</span></div>`).join('')}
    </div>
    <p class="hint" style="text-align:center; max-width:660px; margin:16px auto 0;">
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
      return optionButtons('motivation', MOTIVATION_OPTIONS, state.motivations, state.motivationOther)
    case 2:
      return renderSkillsStep(state)
    case 3:
      return optionButtons('goal', GOAL_OPTIONS, state.goals, state.goalOther)
    case 4:
      return optionButtons('struggle', STRUGGLE_OPTIONS, state.struggles, state.struggleOther)
    case 5:
      return renderTimeStep(state)
    default:
      return renderReviewStep(state)
  }
}

function render(root: HTMLElement, state: WizardState, onComplete: (answers: OnboardingAnswers) => void) {
  const isLast = state.step === TOTAL_STEPS - 1
  const canAdvance = isStepValid(state)

  // Preview the chosen dialect's theme on the wizard itself, same as the live app.
  if (state.dialectGoal) {
    const theme = themeForDialect(state.dialectGoal)
    const rootStyle = document.documentElement.style
    rootStyle.setProperty('--accent', theme.accent)
    rootStyle.setProperty('--secondary', theme.secondary)
    rootStyle.setProperty('--soft', theme.soft)
  }

  root.innerHTML = `
    <div class="onboard-preview">
      <div class="stepper">
        ${STEP_LABELS.map(
          (lbl, i) => `
          <div class="step ${i === state.step ? 'current' : i < state.step ? 'done' : ''}">
            <b>${i < state.step ? '✓' : i + 1}</b><span>${lbl}</span>
          </div>`,
        ).join('')}
      </div>
      <div class="wizard-title">
        <div class="small-label">Step ${state.step + 1} of ${TOTAL_STEPS}</div>
        <h1>${STEP_TITLES[state.step]}</h1>
        <p>${STEP_DESCRIPTIONS[state.step]}</p>
      </div>
      <div class="step-body">${renderStepBody(state)}</div>
      <div class="wizard-footer">
        <button type="button" class="secondary" data-role="back" ${state.step === 0 ? 'disabled' : ''}>← Back</button>
        <button type="button" class="primary" data-role="next" ${canAdvance ? '' : 'disabled'}>
          ${isLast ? 'Enter my studio' : 'Continue'} →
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

  root.querySelectorAll<HTMLButtonElement>('[data-pick-dialect]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.dialectGoal = btn.dataset.pickDialect as DialectId
      rerender()
    })
  })

  root.querySelector('[data-role="dialect-select"]')?.addEventListener('change', (e) => {
    const value = (e.target as HTMLSelectElement).value
    if (value) state.dialectGoal = value as DialectId
    rerender()
  })

  root.querySelectorAll<HTMLButtonElement>('[data-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [group, id] = (btn.dataset.option ?? '').split(':')
      if (group === 'motivation') {
        state.motivations = toggle(state.motivations, id as Motivation)
      } else if (group === 'goal') {
        state.goals = toggle(state.goals, id as Goal)
      } else if (group === 'struggle') {
        state.struggles = toggle(state.struggles, id as Struggle)
      }
      rerender()
    })
  })

  root.querySelectorAll<HTMLButtonElement>('[data-time]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.timeCommitment = btn.dataset.time as TimeCommitment
      rerender()
    })
  })

  root.querySelectorAll<HTMLButtonElement>('[data-skill]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.skill as SkillId
      state.skills[id] = Number(btn.dataset.value) as SkillComfort
      rerender()
    })
  })

  const otherInput = root.querySelector<HTMLInputElement>('[data-role="other-text"]')
  otherInput?.addEventListener('input', () => {
    if (state.step === 1) state.motivationOther = otherInput.value
    else if (state.step === 3) state.goalOther = otherInput.value
    else if (state.step === 4) state.struggleOther = otherInput.value
  })
}

function toggle<T extends string>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

export function mountOnboarding(root: HTMLElement, onComplete: (answers: OnboardingAnswers) => void): void {
  render(root, initialState(), onComplete)
}
