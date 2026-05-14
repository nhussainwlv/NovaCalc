import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDisplay } from '../utils/formatNumber'
import {
  convertUnits,
  getDefaultUnits,
  UNIT_CATEGORIES,
  type UnitCategory,
  UnitConversionError,
} from '../utils/unitConverter'

interface UnitConverterPanelProps {
  open: boolean
  initialValue?: string
  onClose: () => void
  onApply: (value: string) => void
}

export function UnitConverterPanel({
  open,
  initialValue = '',
  onClose,
  onApply,
}: UnitConverterPanelProps) {
  const [category, setCategory] = useState<UnitCategory>('length')
  const [value, setValue] = useState('')
  const [fromUnit, setFromUnit] = useState('cm')
  const [toUnit, setToUnit] = useState('in')
  const [error, setError] = useState<string | null>(null)

  const units = useMemo(
    () => UNIT_CATEGORIES.find((c) => c.id === category)?.units ?? [],
    [category],
  )

  useEffect(() => {
    if (open) {
      setValue(initialValue)
    }
  }, [open, initialValue])

  useEffect(() => {
    const defaults = getDefaultUnits(category)
    setFromUnit(defaults.from)
    setToUnit(defaults.to)
    setError(null)
  }, [category])

  const result = useMemo(() => {
    const num = parseFloat(value)
    if (!value.trim() || !Number.isFinite(num)) return null
    try {
      return convertUnits(num, fromUnit, toUnit, category)
    } catch (e) {
      return null
    }
  }, [value, fromUnit, toUnit, category])

  const handleSwap = () => {
    setFromUnit(toUnit)
    setToUnit(fromUnit)
    setError(null)
  }

  const handleApply = () => {
    const num = parseFloat(value)
    if (!Number.isFinite(num)) {
      setError('Enter a valid number')
      return
    }
    try {
      const converted = convertUnits(num, fromUnit, toUnit, category)
      onApply(formatDisplay(converted))
      onClose()
    } catch (e) {
      setError(e instanceof UnitConversionError ? e.message : 'Conversion failed')
    }
  }

  const formattedResult = result !== null ? formatDisplay(result) : '—'

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed left-0 top-0 bottom-0 w-full max-w-sm z-50 glass-panel border-r border-neon-purple/20 flex flex-col"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            role="dialog"
            aria-label="Unit converter"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <h2 className="font-display text-neon-purple text-glow text-sm tracking-widest uppercase">
                Unit Convert
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-slate-400 hover:text-neon-cyan transition-colors font-body tracking-wider"
                aria-label="Close unit converter"
              >
                CLOSE
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <motion.div className="flex flex-wrap gap-1.5">
                {UNIT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`px-2 py-1 rounded-md text-[10px] font-display tracking-widest border transition-colors ${
                      category === cat.id
                        ? 'bg-neon-purple/15 border-neon-purple/40 text-neon-purple'
                        : 'bg-white/3 border-white/10 text-slate-500 hover:border-white/20'
                    }`}
                  >
                    {cat.label.toUpperCase()}
                  </button>
                ))}
              </motion.div>

              <label className="block space-y-1.5">
                <span className="text-[10px] text-slate-500 font-body tracking-widest uppercase">
                  Value
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={value}
                  onChange={(e) => {
                    setValue(e.target.value)
                    setError(null)
                  }}
                  placeholder="0"
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-right font-display text-neon-blue text-glow text-xl focus:outline-none focus:border-neon-purple/40"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[10px] text-slate-500 font-body tracking-widest uppercase">
                  From
                </span>
                <select
                  value={fromUnit}
                  onChange={(e) => {
                    setFromUnit(e.target.value)
                    setError(null)
                  }}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 font-body text-slate-300 focus:outline-none focus:border-neon-purple/40"
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id} className="bg-panel">
                      {u.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="px-3 py-1.5 rounded-lg text-[10px] font-display tracking-widest border border-white/10 text-neon-cyan/80 hover:border-neon-cyan/30 hover:text-neon-cyan transition-colors"
                  aria-label="Swap units"
                >
                  ⇅ SWAP
                </button>
              </div>

              <label className="block space-y-1.5">
                <span className="text-[10px] text-slate-500 font-body tracking-widest uppercase">
                  To
                </span>
                <select
                  value={toUnit}
                  onChange={(e) => {
                    setToUnit(e.target.value)
                    setError(null)
                  }}
                  className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 font-body text-slate-300 focus:outline-none focus:border-neon-purple/40"
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id} className="bg-panel">
                      {u.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="glass-panel rounded-xl p-4 border border-neon-purple/20">
                <p className="text-[10px] text-slate-500 font-body tracking-widest uppercase mb-1">
                  Result
                </p>
                <p className="text-right font-display text-2xl text-neon-purple text-glow">
                  {formattedResult}
                </p>
              </div>

              {error && <p className="text-red-400 text-xs text-center font-body">{error}</p>}

              <button
                type="button"
                onClick={handleApply}
                className="w-full py-2.5 rounded-xl font-display text-xs tracking-widest bg-neon-purple/15 border border-neon-purple/40 text-neon-purple hover:bg-neon-purple/25 transition-colors"
              >
                APPLY TO CALCULATOR
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
