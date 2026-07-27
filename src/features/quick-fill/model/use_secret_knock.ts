import { useCallback, useRef } from 'react'

type Options = {
  presses: number
  windowMs: number
  onUnlock: () => void
}

/**
 * Fires only when `presses` land within `windowMs` of each other. Any longer gap
 * restarts the count, so ordinary clicks minutes apart never accumulate.
 */
export function useSecretKnock({ presses, windowMs, onUnlock }: Options): () => void {
  const count = useRef(0)
  const lastPress = useRef(0)

  return useCallback(() => {
    const now = Date.now()
    count.current = now - lastPress.current > windowMs ? 1 : count.current + 1
    lastPress.current = now

    if (count.current >= presses) {
      count.current = 0
      onUnlock()
    }
  }, [presses, windowMs, onUnlock])
}
