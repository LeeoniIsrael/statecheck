export const scenarios = [
  { id: 'normal', label: 'Normal success', short: 'Normal', description: 'Accept the first request.', timing: '350 ms', icon: 'check' },
  { id: 'slow', label: 'Slow response', short: 'Slow', description: 'Keep the request pending.', timing: '3 s', icon: 'clock' },
  { id: 'reject', label: 'Server rejection', short: 'Reject', description: 'Reject once, then allow retry.', timing: '350 ms', icon: 'reject' },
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
