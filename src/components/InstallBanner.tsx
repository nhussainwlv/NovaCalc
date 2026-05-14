import { motion, AnimatePresence } from 'framer-motion'

interface InstallBannerProps {
  visible: boolean
  onInstall: () => void
  onDismiss: () => void
}

export function InstallBanner({ visible, onInstall, onDismiss }: InstallBannerProps) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 z-50 glass-panel neon-border rounded-xl p-4 glow-blue"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          role="alert"
        >
          <p className="font-display text-neon-blue text-xs tracking-widest mb-1">INSTALL MODULE</p>
          <p className="text-sm text-slate-400 font-body mb-3">
            Add NovaCalc to your device for full offline access.
          </p>
          <div className="flex gap-2">
            <motion.button
              type="button"
              onClick={onInstall}
              className="flex-1 py-2 rounded-lg bg-neon-blue/20 border border-neon-blue/40 text-neon-blue font-display text-xs tracking-widest hover:bg-neon-blue/30 transition-colors"
              whileTap={{ scale: 0.97 }}
            >
              INSTALL
            </motion.button>
            <motion.button
              type="button"
              onClick={onDismiss}
              className="px-4 py-2 rounded-lg border border-white/10 text-slate-500 font-body text-xs hover:border-white/20 transition-colors"
              whileTap={{ scale: 0.97 }}
            >
              LATER
            </motion.button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
