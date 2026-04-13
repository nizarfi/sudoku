export const DIFFICULTIES = [
  { value: 'easy', label: 'Easy', clues: 40 },
  { value: 'medium', label: 'Medium', clues: 34 },
  { value: 'hard', label: 'Hard', clues: 28 },
]

export const MODE_OPTIONS = [
  { id: 'classic', label: 'Classic', hint: 'Balanced and quiet.' },
  { id: 'precision', label: 'Precision', hint: 'Tighter, lower-noise focus.' },
  { id: 'training', label: 'Training', hint: 'Assistive tools stay closer.' },
  { id: 'speedrun', label: 'Speedrun', hint: 'Sharper tempo, timer forward.' },
  { id: 'lab', label: 'Lab', hint: 'Prepared for custom rule sets.' },
]

export const TOOL_OPTIONS = [
  { id: 'fill', label: 'Fill', shortcut: 'F', hint: 'Place digits.' },
  { id: 'center', label: 'Center Notes', shortcut: 'C', hint: 'Dense candidates.' },
  { id: 'corner', label: 'Corner Notes', shortcut: 'X', hint: 'Quick edge notes.' },
  { id: 'color', label: 'Color Tag', shortcut: 'V', hint: 'Analysis overlays.' },
  { id: 'erase', label: 'Erase', shortcut: 'E', hint: 'Clear value, notes, or tag.' },
]

export const THEME_OPTIONS = [
  { id: 'violet-arena', label: 'Violet Arena', hint: 'Competitive and elegant.' },
  { id: 'amber-terminal', label: 'Amber Terminal', hint: 'Analytical console glow.' },
  { id: 'emerald-crt', label: 'Emerald CRT', hint: 'Phosphor-dark and locked in.' },
  { id: 'crimson-precision', label: 'Crimson Precision', hint: 'Tense and exacting.' },
]

export const COLOR_TAGS = [
  { id: 'violet', label: 'Violet', tone: '#8f73ff' },
  { id: 'cyan', label: 'Cyan', tone: '#4bc7d9' },
  { id: 'amber', label: 'Amber', tone: '#d3a048' },
  { id: 'crimson', label: 'Crimson', tone: '#c75f72' },
  { id: 'lime', label: 'Lime', tone: '#8cae58' },
]

export const DEFAULT_DIFFICULTY = 'medium'
export const DEFAULT_MODE = 'classic'
export const DEFAULT_THEME = 'violet-arena'
export const DEFAULT_TOOL = 'fill'
export const DEFAULT_COLOR_TAG = COLOR_TAGS[0].id
