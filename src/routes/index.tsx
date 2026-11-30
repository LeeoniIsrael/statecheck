import { createFileRoute } from '@tanstack/react-router'
import { Simulator } from '../Simulator'
import { simulateSignup } from '../signup.functions'
import type { RunSignup } from '../simulation'

const runHttpSignup: RunSignup = async (data, signal) => {
  try {
    const response = await simulateSignup({ data, signal })
    if (response.status !== 201) throw new Error('Unexpected signup response')
    return 201
  } catch (error) {
    if (error instanceof Response && error.status === 409) return 409
    throw error
  }
}

function SignupLab() {
  return <Simulator runtime="http" runSignup={runHttpSignup} />
}

export const Route = createFileRoute('/')({ component: SignupLab })
