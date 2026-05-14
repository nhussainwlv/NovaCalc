import { useCallback, useEffect, useState } from 'react'
import { storage, type AppSettings } from '../services/storage'

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>(() => storage.getSettings())

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme)
  }, [settings.theme])

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      storage.saveSettings(next)
      return next
    })
  }, [])

  const toggleTheme = useCallback(() => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
  }, [settings.theme, updateSettings])

  const toggleSound = useCallback(() => {
    updateSettings({ soundEnabled: !settings.soundEnabled })
  }, [settings.soundEnabled, updateSettings])

  const toggleHaptics = useCallback(() => {
    updateSettings({ hapticsEnabled: !settings.hapticsEnabled })
  }, [settings.hapticsEnabled, updateSettings])

  const toggleScientific = useCallback(() => {
    updateSettings({ scientificMode: !settings.scientificMode })
  }, [settings.scientificMode, updateSettings])

  return {
    settings,
    toggleTheme,
    toggleSound,
    toggleHaptics,
    toggleScientific,
    updateSettings,
  }
}
