import { motion, AnimatePresence } from 'framer-motion'
import type { HistoryEntry } from '../services/storage'

interface HistoryPanelProps {
  open: boolean
  history: HistoryEntry[]
  onClose: () => void
  onSelect: (entry: HistoryEntry) => void
  onClear: () => void
}

export function HistoryPanel({ open, history, onClose, onSelect, onClear }: HistoryPanelProps) {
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
            className="fixed right-0 top-0 bottom-0 w-full max-w-sm z-50 glass-panel border-l border-neon-blue/20 flex flex-col"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            role="dialog"
            aria-label="Calculation history"
          >
            <motion.div className="flex items-center justify-between p-4 border-b border-white/10">
              <h2 className="font-display text-neon-blue text-glow text-sm tracking-widest uppercase">
                Data Log
              </h2>
              <motion.div className="flex gap-2">
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={onClear}
                    className="text-xs text-red-400/70 hover:text-red-400 transition-colors font-body tracking-wider"
                  >
                    PURGE
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs text-slate-400 hover:text-neon-cyan transition-colors font-body tracking-wider"
                  aria-label="Close history"
                >
                  CLOSE
                </button>
              </motion.div>
            </motion.div>

            <motion.div className="flex-1 overflow-y-auto p-3 space-y-2">
              {history.length === 0 ? (
                <p className="text-center text-slate-500 text-sm font-body mt-8">
                  No calculations recorded
                </p>
              ) : (
                history.map((entry, i) => (
                  <motion.button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelect(entry)}
                    className="w-full text-left p-3 rounded-xl bg-white/3 hover:bg-neon-blue/10 border border-white/5 hover:border-neon-blue/20 transition-colors"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.03 }}
                  >
                    <p className="text-xs text-slate-500 font-body truncate">{entry.expression}</p>
                    <p className="text-neon-blue font-display text-lg text-glow">= {entry.result}</p>
                    <p className="text-[10px] text-slate-600 mt-1">
                      {new Date(entry.timestamp).toLocaleString()}
                    </p>
                  </motion.button>
                ))
              )}
            </motion.div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
