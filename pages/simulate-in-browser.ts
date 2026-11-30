import { simulatedResponse, type RunSignup } from '../src/simulation'

export const simulateInBrowser: RunSignup = (input, signal) => {
  const { delay, status } = simulatedResponse(input)
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', cancel)
      resolve(status)
    }, delay)

    function cancel() {
      window.clearTimeout(timer)
      reject(signal.reason)
    }

    signal.addEventListener('abort', cancel, { once: true })
  })
}
