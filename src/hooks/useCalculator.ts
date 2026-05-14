import { useCallback, useEffect, useReducer, useRef } from 'react'
import { MAX_HISTORY } from '../utils/constants'
import { evaluateExpression, ExpressionError } from '../utils/expressionParser'
import { formatDisplay } from '../utils/formatNumber'
import { backupHistory } from '../services/indexedDb'
import { triggerHaptic } from '../services/haptics'
import { playClickSound, playErrorSound, playSuccessSound } from '../services/sound'
import { storage, type HistoryEntry } from '../services/storage'
import type { CalculatorAction } from '../utils/types'

interface State {
  expression: string
  display: string
  lastResult: string | null
  error: string | null
  memory: number
  historyOpen: boolean
  history: HistoryEntry[]
}

type Action = CalculatorAction | { type: 'SET_HISTORY'; history: HistoryEntry[] }

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function initialState(): State {
  return {
    expression: storage.getExpression(),
    display: '0',
    lastResult: null,
    error: null,
    memory: storage.getMemory(),
    historyOpen: false,
    history: storage.getHistory(),
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'INPUT': {
      const error = null
      let expression = state.expression

      if (state.error) {
        expression = action.value
      } else {
        expression += action.value
      }

      storage.saveExpression(expression)
      return { ...state, expression, error, display: expression || '0' }
    }

    case 'CLEAR':
      storage.saveExpression('')
      return { ...state, expression: '', display: '0', error: null, lastResult: null }

    case 'CLEAR_ENTRY':
      storage.saveExpression('')
      return { ...state, expression: '', display: '0', error: null }

    case 'BACKSPACE': {
      const expression = state.expression.slice(0, -1)
      storage.saveExpression(expression)
      return { ...state, expression, display: expression || '0', error: null }
    }

    case 'SET_EXPRESSION':
      storage.saveExpression(action.expression)
      return { ...state, expression: action.expression, display: action.expression || '0', error: null }

    case 'SET_ERROR':
      return { ...state, error: action.error, display: action.error ?? state.display }

    case 'EVALUATE': {
      try {
        const result = evaluateExpression(state.expression)
        const formatted = formatDisplay(result)
        const entry: HistoryEntry = {
          id: createId(),
          expression: state.expression,
          result: formatted,
          timestamp: Date.now(),
        }
        const history = [entry, ...state.history].slice(0, MAX_HISTORY)
        storage.saveHistory(history)
        backupHistory(history)
        storage.saveExpression('')
        return {
          ...state,
          lastResult: formatted,
          display: formatted,
          expression: '',
          error: null,
          history,
        }
      } catch (e) {
        const msg = e instanceof ExpressionError ? e.message : 'Error'
        return { ...state, error: msg, display: msg }
      }
    }

    case 'MEMORY_ADD': {
      try {
        const val = state.expression ? evaluateExpression(state.expression) : parseFloat(state.display)
        const memory = state.memory + (Number.isFinite(val) ? val : 0)
        storage.saveMemory(memory)
        return { ...state, memory }
      } catch {
        return state
      }
    }

    case 'MEMORY_SUBTRACT': {
      try {
        const val = state.expression ? evaluateExpression(state.expression) : parseFloat(state.display)
        const memory = state.memory - (Number.isFinite(val) ? val : 0)
        storage.saveMemory(memory)
        return { ...state, memory }
      } catch {
        return state
      }
    }

    case 'MEMORY_RECALL':
      return {
        ...state,
        expression: formatDisplay(state.memory),
        display: formatDisplay(state.memory),
        error: null,
      }

    case 'MEMORY_CLEAR':
      storage.saveMemory(0)
      return { ...state, memory: 0 }

    case 'TOGGLE_HISTORY':
      return { ...state, historyOpen: !state.historyOpen }

    case 'SET_HISTORY_OPEN':
      return { ...state, historyOpen: action.open }

    case 'SET_HISTORY': {
      storage.saveHistory(action.history)
      backupHistory(action.history)
      return { ...state, history: action.history }
    }

    default:
      return state
  }
}

export function useCalculator(soundEnabled: boolean, hapticsEnabled: boolean) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)
  const stateRef = useRef(state)
  stateRef.current = state

  const feedback = useCallback(
    (type: 'click' | 'error' | 'success' = 'click') => {
      triggerHaptic(hapticsEnabled, type === 'error' ? 'medium' : 'light')
      if (type === 'error') playErrorSound(soundEnabled)
      else if (type === 'success') playSuccessSound(soundEnabled)
      else playClickSound(soundEnabled)
    },
    [soundEnabled, hapticsEnabled],
  )

  const input = useCallback(
    (value: string) => {
      feedback('click')
      dispatch({ type: 'INPUT', value })
    },
    [feedback],
  )

  const clear = useCallback(() => {
    feedback('click')
    dispatch({ type: 'CLEAR' })
  }, [feedback])

  const clearEntry = useCallback(() => {
    feedback('click')
    dispatch({ type: 'CLEAR_ENTRY' })
  }, [feedback])

  const backspace = useCallback(() => {
    feedback('click')
    dispatch({ type: 'BACKSPACE' })
  }, [feedback])

  const evaluate = useCallback(() => {
    const prev = stateRef.current
    dispatch({ type: 'EVALUATE' })
    // Check result after dispatch via timeout (sync reducer already ran)
    setTimeout(() => {
      const next = stateRef.current
      if (next.error) feedback('error')
      else if (prev.expression) feedback('success')
    }, 0)
  }, [feedback])

  const memoryAdd = useCallback(() => {
    feedback('click')
    dispatch({ type: 'MEMORY_ADD' })
  }, [feedback])

  const memorySubtract = useCallback(() => {
    feedback('click')
    dispatch({ type: 'MEMORY_SUBTRACT' })
  }, [feedback])

  const memoryRecall = useCallback(() => {
    feedback('click')
    dispatch({ type: 'MEMORY_RECALL' })
  }, [feedback])

  const memoryClear = useCallback(() => {
    feedback('click')
    dispatch({ type: 'MEMORY_CLEAR' })
  }, [feedback])

  const toggleHistory = useCallback(() => dispatch({ type: 'TOGGLE_HISTORY' }), [])
  const setHistoryOpen = useCallback((open: boolean) => dispatch({ type: 'SET_HISTORY_OPEN', open }), [])

  const loadFromHistory = useCallback(
    (entry: HistoryEntry) => {
      feedback('click')
      dispatch({ type: 'SET_EXPRESSION', expression: entry.expression })
    },
    [feedback],
  )

  const setExpression = useCallback(
    (expression: string) => {
      feedback('click')
      dispatch({ type: 'SET_EXPRESSION', expression })
    },
    [feedback],
  )

  const clearHistory = useCallback(() => {
    dispatch({ type: 'SET_HISTORY', history: [] })
  }, [])

  const copyResult = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(state.display)
      feedback('success')
    } catch {
      feedback('error')
    }
  }, [state.display, feedback])

  const handleKey = useCallback(
    (key: string) => {
      const mappings: Record<string, () => void> = {
        '0': () => input('0'),
        '1': () => input('1'),
        '2': () => input('2'),
        '3': () => input('3'),
        '4': () => input('4'),
        '5': () => input('5'),
        '6': () => input('6'),
        '7': () => input('7'),
        '8': () => input('8'),
        '9': () => input('9'),
        '.': () => input('.'),
        '+': () => input('+'),
        '-': () => input('-'),
        '*': () => input('*'),
        '/': () => input('/'),
        '%': () => input('%'),
        '(': () => input('('),
        ')': () => input(')'),
        '^': () => input('^'),
        '!': () => input('!'),
        Enter: evaluate,
        '=': evaluate,
        Backspace: backspace,
        Delete: clear,
        Escape: clear,
      }

      if (mappings[key]) {
        mappings[key]!()
        return true
      }
      return false
    },
    [input, evaluate, backspace, clear],
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const handled = handleKey(e.key)
      if (handled) e.preventDefault()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleKey])

  return {
    ...state,
    input,
    clear,
    clearEntry,
    backspace,
    evaluate,
    memoryAdd,
    memorySubtract,
    memoryRecall,
    memoryClear,
    toggleHistory,
    setHistoryOpen,
    loadFromHistory,
    setExpression,
    clearHistory,
    copyResult,
  }
}
