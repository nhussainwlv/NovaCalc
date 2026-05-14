import { motion } from 'framer-motion'
import type { ButtonVariant } from '../utils/types'

interface CalcButtonProps {
  label: string
  variant: ButtonVariant
  onClick: () => void
  colspan?: number
  ariaLabel?: string
}

const variantStyles: Record<ButtonVariant, string> = {
  number:
    'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200 hover:border-neon-blue/30',
  operator:
    'bg-neon-blue/10 hover:bg-neon-blue/20 border-neon-blue/25 text-neon-blue hover:shadow-[0_0_15px_rgba(0,212,255,0.3)]',
  function:
    'bg-neon-purple/10 hover:bg-neon-purple/20 border-neon-purple/25 text-neon-purple hover:shadow-[0_0_15px_rgba(168,85,247,0.3)]',
  action:
    'bg-white/5 hover:bg-red-500/15 border-red-400/20 text-red-300 hover:border-red-400/40',
  memory:
    'bg-white/3 hover:bg-white/8 border-white/8 text-slate-400 text-xs hover:text-neon-cyan',
  equals:
    'bg-gradient-to-br from-neon-blue/30 to-neon-purple/30 hover:from-neon-blue/50 hover:to-neon-purple/50 border-neon-blue/40 text-white font-bold hover:shadow-[0_0_25px_rgba(0,212,255,0.4)]',
}

export function CalcButton({ label, variant, onClick, colspan = 1, ariaLabel }: CalcButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      className={`
        relative overflow-hidden rounded-xl border font-display font-semibold
        transition-colors duration-150 select-none touch-manipulation
        min-h-[48px] sm:min-h-[52px] text-sm sm:text-base
        ${variantStyles[variant]}
        ${colspan === 2 ? 'col-span-2' : ''}
      `}
      whileTap={{ scale: 0.92 }}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
    >
      <span className="relative z-10">{label}</span>
      <motion.span
        className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent opacity-0"
        whileTap={{ opacity: 1 }}
        transition={{ duration: 0.1 }}
      />
    </motion.button>
  )
}
