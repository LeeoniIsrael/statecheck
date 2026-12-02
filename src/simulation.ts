export const scenarios = [
  { id: 'reject', label: 'Server rejection', short: 'Reject', description: 'Reject the first try, then accept the retry.', prompt: 'The first try will fail on purpose. Then you can retry.', timing: '350 ms', icon: 'reject' },
  { id: 'normal', label: 'Normal success', short: 'Normal', description: 'Accept the signup on the first try.', prompt: 'This signup will succeed on the first try.', timing: '350 ms', icon: 'check' },
  { id: 'slow', label: 'Slow response', short: 'Slow', description: 'Wait three seconds before accepting.', prompt: 'This signup will take about three seconds.', timing: '3 s', icon: 'clock' },
] as const

export const identities = {
  robin: { name: 'Robin Park', email: 'robin@example.invalid' },
  micah: { name: 'Micah Reed', email: 'micah@example.invalid' },
  jules: { name: 'Jules Lin', email: 'jules@example.invalid' },
} as const

export type Scenario = (typeof scenarios)[number]['id']
export type Identity = keyof typeof identities
export type SignupInput = { scenario: Scenario; identity: Identity; retry: boolean }
export type RunSignup = (input: SignupInput, signal: AbortSignal) => Promise<201 | 409>

export function simulatedResponse({ scenario, retry }: SignupInput): { delay: number; status: 201 | 409 } {
  return {
    delay: scenario === 'slow' ? 3000 : 350,
    status: scenario === 'reject' && !retry ? 409 : 201,
  }
}

export type Phase = 'idle' | 'pending' | 'rejected' | 'failed' | 'success'
