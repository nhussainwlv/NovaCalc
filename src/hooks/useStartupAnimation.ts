import { useEffect, useState } from 'react'

export function useStartupAnimation(duration = 2800) {
  const [show, setShow] = useState(() => {
    return sessionStorage.getItem('novacalc-started') !== 'true'
  })

  useEffect(() => {
    if (!show) return
    const id = setTimeout(() => {
      setShow(false)
      sessionStorage.setItem('novacalc-started', 'true')
    }, duration)
    return () => clearTimeout(id)
  }, [show, duration])

  return show
}
