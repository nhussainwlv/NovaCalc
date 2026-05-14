import { motion } from 'framer-motion'
import { useClock } from '../hooks/useClock'

interface StatusPanelProps {
  soundEnabled: boolean
  hapticsEnabled: boolean
  scientificMode: boolean
  unitConverterOpen: boolean
  onToggleSound: () => void
  onToggleHaptics: () => void
  onToggleScientific: () => void
  onToggleHistory: () => void
  onToggleUnitConverter: () => void
  onToggleTheme: () => void
  theme: 'dark' | 'light'
}

const STATUS_MESSAGES = [
  'NEURAL LINK ACTIVE',
  'QUANTUM CORE ONLINE',
  'HOLOGRAPHIC UI READY',
  'SYSTEM NOMINAL',
  'AWAITING INPUT',
]

export function StatusPanel({
  soundEnabled,
  hapticsEnabled,
  scientificMode,
  unitConverterOpen,
  onToggleSound,
  onToggleHaptics,
  onToggleScientific,
  onToggleHistory,
  onToggleUnitConverter,
  onToggleTheme,
  theme,
}: StatusPanelProps) {
  const { hours, minutes, seconds, period, date } = useClock()
  const statusMsg = STATUS_MESSAGES[parseInt(seconds) % STATUS_MESSAGES.length]

  return (
    <motion.div
      className="glass-panel rounded-xl p-3 sm:p-4 flex flex-col gap-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
    >
      <div className="flex items-center justify-between">
        <motion.div className="flex items-center gap-2">
          <motion.span
            className="w-2 h-2 rounded-full bg-neon-blue"
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span className="text-[10px] sm:text-xs font-display text-neon-cyan/80 tracking-widest">
            NOVA OS v1.0
          </span>
        </motion.div>
        <div className="font-display text-neon-blue text-glow text-sm sm:text-base tracking-wider">
          {hours}:{minutes}
          <motion.span
            className="text-neon-purple"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            :{seconds}
          </motion.span>
          <span className="ml-1.5 text-[10px] sm:text-xs text-neon-cyan/80">{period}</span>
        </div>
      </div>

      <p className="text-[10px] text-slate-500 font-body tracking-wide">{date}</p>

      <motion.p
        className="text-[10px] sm:text-xs text-neon-purple/70 font-display tracking-widest"
        key={statusMsg}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        ▸ {statusMsg}
      </motion.p>

      <div className="flex flex-wrap gap-1.5">
        <ToggleChip label="LOG" active={false} onClick={onToggleHistory} />
        <ToggleChip
          label="UNT"
          active={unitConverterOpen}
          onClick={onToggleUnitConverter}
          ariaLabel="Toggle unit converter"
        />
        <ToggleChip
          label="SCI"
          active={scientificMode}
          onClick={onToggleScientific}
          ariaLabel="Toggle scientific mode"
        />
        <ToggleChip
          label="SND"
          active={soundEnabled}
          onClick={onToggleSound}
          ariaLabel="Toggle sound"
        />
        <ToggleChip
          label="HPT"
          active={hapticsEnabled}
          onClick={onToggleHaptics}
          ariaLabel="Toggle haptics"
        />
        <ToggleChip
          label={theme === 'dark' ? 'LGT' : 'DRK'}
          active={theme === 'light'}
          onClick={onToggleTheme}
          ariaLabel="Toggle theme"
        />
      </div>
    </motion.div>
  )
}

function ToggleChip({
  label,
  active,
  onClick,
  ariaLabel,
}: {
  label: string
  active: boolean
  onClick: () => void
  ariaLabel?: string
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? label}
      className={`
        px-2 py-1 rounded-md text-[10px] font-display tracking-widest border transition-colors
        ${
          active
            ? 'bg-neon-blue/15 border-neon-blue/40 text-neon-blue'
            : 'bg-white/3 border-white/10 text-slate-500 hover:border-white/20'
        }
      `}
      whileTap={{ scale: 0.95 }}
    >
      {label}
    </motion.button>
  )
}
