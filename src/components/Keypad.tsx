import { motion } from 'framer-motion'
import { CalcButton } from './CalcButton'
import type { KeyConfig } from '../utils/types'

interface KeypadProps {
  scientific: boolean
  onInput: (value: string) => void
  onClear: () => void
  onClearEntry: () => void
  onBackspace: () => void
  onEvaluate: () => void
  onMemoryAdd: () => void
  onMemorySubtract: () => void
  onMemoryRecall: () => void
  onMemoryClear: () => void
}

const MEMORY_KEYS: KeyConfig[] = [
  { label: 'MC', value: 'MC', variant: 'memory', ariaLabel: 'Memory clear' },
  { label: 'MR', value: 'MR', variant: 'memory', ariaLabel: 'Memory recall' },
  { label: 'M+', value: 'M+', variant: 'memory', ariaLabel: 'Memory add' },
  { label: 'M−', value: 'M-', variant: 'memory', ariaLabel: 'Memory subtract' },
]

const SCIENTIFIC_KEYS: KeyConfig[] = [
  { label: 'sin', value: 'sin(', variant: 'function' },
  { label: 'cos', value: 'cos(', variant: 'function' },
  { label: 'tan', value: 'tan(', variant: 'function' },
  { label: 'log', value: 'log(', variant: 'function' },
  { label: 'ln', value: 'ln(', variant: 'function' },
  { label: '√', value: 'sqrt(', variant: 'function', ariaLabel: 'Square root' },
  { label: 'x^y', value: '^', variant: 'function', ariaLabel: 'Power' },
  { label: 'n!', value: '!', variant: 'function', ariaLabel: 'Factorial' },
  { label: 'π', value: 'π', variant: 'function', ariaLabel: 'Pi' },
  { label: 'e', value: 'e', variant: 'function' },
]

const MAIN_KEYS: KeyConfig[] = [
  { label: 'AC', value: 'AC', variant: 'action', ariaLabel: 'All clear' },
  { label: 'CE', value: 'CE', variant: 'action', ariaLabel: 'Clear entry' },
  { label: '⌫', value: 'BACK', variant: 'action', ariaLabel: 'Backspace' },
  { label: '÷', value: '/', variant: 'operator', ariaLabel: 'Divide' },
  { label: '7', value: '7', variant: 'number' },
  { label: '8', value: '8', variant: 'number' },
  { label: '9', value: '9', variant: 'number' },
  { label: '×', value: '*', variant: 'operator', ariaLabel: 'Multiply' },
  { label: '4', value: '4', variant: 'number' },
  { label: '5', value: '5', variant: 'number' },
  { label: '6', value: '6', variant: 'number' },
  { label: '−', value: '-', variant: 'operator', ariaLabel: 'Subtract' },
  { label: '1', value: '1', variant: 'number' },
  { label: '2', value: '2', variant: 'number' },
  { label: '3', value: '3', variant: 'number' },
  { label: '+', value: '+', variant: 'operator', ariaLabel: 'Add' },
  { label: '(', value: '(', variant: 'operator' },
  { label: '0', value: '0', variant: 'number' },
  { label: '.', value: '.', variant: 'number' },
  { label: ')', value: ')', variant: 'operator' },
  { label: '%', value: '%', variant: 'operator', ariaLabel: 'Percent' },
  { label: '=', value: '=', variant: 'equals', colspan: 2, ariaLabel: 'Equals' },
]

export function Keypad({
  scientific,
  onInput,
  onClear,
  onClearEntry,
  onBackspace,
  onEvaluate,
  onMemoryAdd,
  onMemorySubtract,
  onMemoryRecall,
  onMemoryClear,
}: KeypadProps) {
  const handleKey = (key: KeyConfig) => {
    switch (key.value) {
      case 'AC':
        onClear()
        break
      case 'CE':
        onClearEntry()
        break
      case 'BACK':
        onBackspace()
        break
      case '=':
        onEvaluate()
        break
      case 'MC':
        onMemoryClear()
        break
      case 'MR':
        onMemoryRecall()
        break
      case 'M+':
        onMemoryAdd()
        break
      case 'M-':
        onMemorySubtract()
        break
      default:
        onInput(key.value)
    }
  }

  return (
    <motion.div
      className="flex flex-col gap-2"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.4 }}
    >
      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {MEMORY_KEYS.map((key) => (
          <CalcButton key={key.value} {...key} onClick={() => handleKey(key)} />
        ))}
      </div>

      {scientific && (
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {SCIENTIFIC_KEYS.map((key) => (
            <CalcButton key={key.label} {...key} onClick={() => handleKey(key)} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {MAIN_KEYS.map((key) => (
          <CalcButton key={key.label} {...key} onClick={() => handleKey(key)} />
        ))}
      </div>
    </motion.div>
  )
}
