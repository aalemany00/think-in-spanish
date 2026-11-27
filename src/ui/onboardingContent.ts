import type { Goal, Motivation, Struggle, TimeCommitment } from '../types.ts'

export const MOTIVATION_OPTIONS: { id: Motivation; label: string }[] = [
  { id: 'family', label: 'Family or heritage connection' },
  { id: 'conversation', label: 'Everyday conversation' },
  { id: 'media', label: 'Movies, music, or books' },
  { id: 'travel', label: 'Travel' },
  { id: 'work', label: 'School or work' },
  { id: 'other', label: 'Something else' },
]

export const GOAL_OPTIONS: { id: Goal; label: string }[] = [
  { id: 'hold_conversation', label: 'Hold a real conversation without freezing up' },
  { id: 'understand_media', label: 'Understand movies or shows without subtitles' },
  { id: 'read_novels', label: 'Read a novel or book cover to cover' },
  { id: 'write_fluently', label: 'Write fluently — texts, emails, messages' },
  { id: 'connect_with_family', label: 'Talk comfortably with family who speak it' },
  { id: 'travel_comfortably', label: 'Get around comfortably while traveling' },
  { id: 'school_or_work', label: 'Meet a school or work requirement' },
  { id: 'other', label: 'Something else' },
]

export const STRUGGLE_OPTIONS: { id: Struggle; label: string }[] = [
  { id: 'freeze_speaking', label: 'I freeze up mid-conversation' },
  { id: 'vocab_gaps', label: "I don't know enough words" },
  { id: 'grammar_conjugation', label: 'Grammar and conjugation confuse me' },
  { id: 'listening_speed', label: 'Native speakers talk too fast for me' },
  { id: 'pronunciation_accent', label: 'My pronunciation or accent' },
  { id: 'confidence', label: 'I just lack confidence' },
  { id: 'other', label: 'Something else' },
]

export const TIME_OPTIONS: { id: TimeCommitment; label: string }[] = [
  { id: 'five_to_ten', label: '5-10 minutes a day' },
  { id: 'fifteen_to_twenty', label: '15-20 minutes a day' },
  { id: 'thirty_plus', label: '30+ minutes a day' },
  { id: 'varies', label: 'It varies a lot day to day' },
]
