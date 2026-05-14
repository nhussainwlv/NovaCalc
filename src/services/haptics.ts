/** Trigger haptic feedback on supported mobile devices */
export function triggerHaptic(enabled: boolean, style: 'light' | 'medium' | 'heavy' = 'light'): void {
  if (!enabled || typeof navigator === 'undefined') return

  const patterns: Record<string, number | number[]> = {
    light: 8,
    medium: 20,
    heavy: [15, 30, 15],
  }

  if ('vibrate' in navigator) {
    navigator.vibrate(patterns[style]!)
  }
}
