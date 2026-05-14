export const MATH_CONSTANTS: Record<string, number> = {
  π: Math.PI,
  pi: Math.PI,
  e: Math.E,
}

export const DEG_TO_RAD = Math.PI / 180

export const STORAGE_KEYS = {
  settings: 'novacalc-settings',
  history: 'novacalc-history',
  memory: 'novacalc-memory',
  expression: 'novacalc-expression',
} as const

export const MAX_HISTORY = 50
export const MAX_DISPLAY_LENGTH = 16
