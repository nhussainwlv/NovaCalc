import { STORAGE_KEYS } from '../utils/constants'

export interface AppSettings {
  theme: 'dark' | 'light'
  soundEnabled: boolean
  hapticsEnabled: boolean
  scientificMode: boolean
}

export interface HistoryEntry {
  id: string
  expression: string
  result: string
  timestamp: number
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  soundEnabled: true,
  hapticsEnabled: true,
  scientificMode: true,
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export const storage = {
  getSettings(): AppSettings {
    return { ...DEFAULT_SETTINGS, ...safeParse(localStorage.getItem(STORAGE_KEYS.settings), {}) }
  },

  saveSettings(settings: AppSettings): void {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings))
  },

  getHistory(): HistoryEntry[] {
    return safeParse<HistoryEntry[]>(localStorage.getItem(STORAGE_KEYS.history), [])
  },

  saveHistory(history: HistoryEntry[]): void {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history))
  },

  getMemory(): number {
    const raw = localStorage.getItem(STORAGE_KEYS.memory)
    if (!raw) return 0
    const val = parseFloat(raw)
    return Number.isFinite(val) ? val : 0
  },

  saveMemory(value: number): void {
    localStorage.setItem(STORAGE_KEYS.memory, String(value))
  },

  getExpression(): string {
    return localStorage.getItem(STORAGE_KEYS.expression) ?? ''
  },

  saveExpression(expr: string): void {
    localStorage.setItem(STORAGE_KEYS.expression, expr)
  },
}
