export type ButtonVariant = 'number' | 'operator' | 'function' | 'action' | 'memory' | 'equals'

export interface KeyConfig {
  label: string
  value: string
  variant: ButtonVariant
  colspan?: number
  ariaLabel?: string
}

export interface CalculatorState {
  expression: string
  display: string
  lastResult: string | null
  error: string | null
  memory: number
  historyOpen: boolean
}

export type CalculatorAction =
  | { type: 'INPUT'; value: string }
  | { type: 'CLEAR' }
  | { type: 'CLEAR_ENTRY' }
  | { type: 'BACKSPACE' }
  | { type: 'EVALUATE' }
  | { type: 'SET_EXPRESSION'; expression: string }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'MEMORY_ADD' }
  | { type: 'MEMORY_SUBTRACT' }
  | { type: 'MEMORY_RECALL' }
  | { type: 'MEMORY_CLEAR' }
  | { type: 'TOGGLE_HISTORY' }
  | { type: 'SET_HISTORY_OPEN'; open: boolean }
