import { motion, AnimatePresence } from 'framer-motion'
import { formatExpression } from '../utils/formatNumber'

interface DisplayProps {
  expression: string
  display: string
  error: string | null
  memory: number
  onCopy: () => void
}

export function Display({ expression, display, error, memory, onCopy }: DisplayProps) {
  const isError = !!error

  return (
    <motion.div
      className="glass-panel neon-border rounded-2xl p-4 sm:p-5 glow-blue energy-pulse"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div className="flex items-center justify-between mb-2 text-xs text-slate-500 font-body tracking-widest uppercase">
        <span className="flex items-center gap-2">
          {memory !== 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-neon-purple text-glow"
            >
              M
            </motion.span>
          )}
          <span>Input Channel</span>
        </span>
        <button
          type="button"
          onClick={onCopy}
          className="text-neon-cyan/60 hover:text-neon-cyan transition-colors text-[10px] tracking-wider"
          aria-label="Copy result"
        >
          COPY
        </button>
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.p
          key={expression || 'empty'}
          className="text-right text-sm text-slate-500 font-body truncate min-h-[20px] mb-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {expression ? formatExpression(expression) : '\u00A0'}
        </motion.p>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div
          key={display}
          className={`text-right font-display font-bold overflow-x-auto whitespace-nowrap text-glow ${
            isError ? 'text-red-400' : 'text-neon-blue'
          } text-3xl sm:text-4xl md:text-5xl`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
          {display}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  )
}
