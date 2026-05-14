import { motion } from 'framer-motion'
import { useState } from 'react'
import { Display } from '../components/Display'
import { GridBackground } from '../components/GridBackground'
import { HistoryPanel } from '../components/HistoryPanel'
import { InstallBanner } from '../components/InstallBanner'
import { Keypad } from '../components/Keypad'
import { Particles } from '../components/Particles'
import { StartupAnimation } from '../components/StartupAnimation'
import { StatusPanel } from '../components/StatusPanel'
import { UnitConverterPanel } from '../components/UnitConverterPanel'
import { useCalculator } from '../hooks/useCalculator'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
import { useSettings } from '../hooks/useSettings'
import { useStartupAnimation } from '../hooks/useStartupAnimation'

export function CalculatorPage() {
  const { settings, toggleTheme, toggleSound, toggleHaptics, toggleScientific } = useSettings()
  const calc = useCalculator(settings.soundEnabled, settings.hapticsEnabled)
  const { canInstall, install, dismiss } = useInstallPrompt()
  const showStartup = useStartupAnimation()
  const [unitConverterOpen, setUnitConverterOpen] = useState(false)

  return (
    <div className="scanlines relative min-h-full flex flex-col">
      <GridBackground />
      <Particles />
      <StartupAnimation show={showStartup} />

      <motion.main
        className="relative z-10 flex-1 flex flex-col items-center justify-center p-3 sm:p-6 max-w-lg mx-auto w-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: showStartup ? 0 : 1 }}
        transition={{ duration: 0.5, delay: showStartup ? 0 : 0.2 }}
      >
        <motion.header
          className="w-full mb-4 text-center"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-display text-lg sm:text-xl text-neon-blue text-glow tracking-[0.2em] font-bold">
            NOVACALC
          </h1>
          <p className="text-[10px] text-slate-500 font-body tracking-widest mt-0.5">
            HOLOGRAPHIC COMPUTING INTERFACE
          </p>
        </motion.header>

        <div className="w-full space-y-3 sm:space-y-4">
          <StatusPanel
            soundEnabled={settings.soundEnabled}
            hapticsEnabled={settings.hapticsEnabled}
            scientificMode={settings.scientificMode}
            unitConverterOpen={unitConverterOpen}
            onToggleSound={toggleSound}
            onToggleHaptics={toggleHaptics}
            onToggleScientific={toggleScientific}
            onToggleHistory={calc.toggleHistory}
            onToggleUnitConverter={() => setUnitConverterOpen((o) => !o)}
            onToggleTheme={toggleTheme}
            theme={settings.theme}
          />

          <Display
            expression={calc.expression}
            display={calc.display}
            error={calc.error}
            memory={calc.memory}
            onCopy={calc.copyResult}
          />

          <Keypad
            scientific={settings.scientificMode}
            onInput={calc.input}
            onClear={calc.clear}
            onClearEntry={calc.clearEntry}
            onBackspace={calc.backspace}
            onEvaluate={calc.evaluate}
            onMemoryAdd={calc.memoryAdd}
            onMemorySubtract={calc.memorySubtract}
            onMemoryRecall={calc.memoryRecall}
            onMemoryClear={calc.memoryClear}
          />
        </div>
      </motion.main>

      <motion.footer
        className="relative z-10 w-full text-center pb-4 pt-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: showStartup ? 0 : 1 }}
        transition={{ duration: 0.5, delay: 0.6 }}
      >
        <a
          href="https://instagram.com/adrianjamesash"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-body tracking-widest text-slate-500 hover:text-neon-cyan transition-colors"
          aria-label="Built by Adrian on Instagram"
        >
          built by <span className="text-neon-purple/80 hover:text-neon-purple">@Adrian</span>
        </a>
      </motion.footer>

      <HistoryPanel
        open={calc.historyOpen}
        history={calc.history}
        onClose={() => calc.setHistoryOpen(false)}
        onSelect={calc.loadFromHistory}
        onClear={calc.clearHistory}
      />

      <UnitConverterPanel
        open={unitConverterOpen}
        initialValue={calc.expression || (calc.display !== '0' ? calc.display : '')}
        onClose={() => setUnitConverterOpen(false)}
        onApply={calc.setExpression}
      />

      <InstallBanner visible={canInstall} onInstall={install} onDismiss={dismiss} />
    </div>
  )
}
