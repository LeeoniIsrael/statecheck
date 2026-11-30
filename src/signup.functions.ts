import { createServerFn } from '@tanstack/react-start'
import { identities, scenarios, simulatedResponse, type SignupInput } from './simulation'

function validateSignup(input: SignupInput): SignupInput {
  if (!input || typeof input !== 'object' ||
      Object.keys(input).some(key => !['scenario', 'identity', 'retry'].includes(key)) ||
      !scenarios.some(scenario => scenario.id === input.scenario) ||
      typeof input.identity !== 'string' || !Object.hasOwn(identities, input.identity) ||
      typeof input.retry !== 'boolean') {
    throw new Error('Choose a demo identity and a supported response mode.')
  }
  return { scenario: input.scenario, identity: input.identity, retry: input.retry }
}

export const simulateSignup = createServerFn({ method: 'POST' })
  .validator(validateSignup)
  .handler(async ({ data }) => {
    const { delay, status } = simulatedResponse(data)
    await new Promise<void>(resolve => setTimeout(resolve, delay))
    if (status === 409) {
      throw new Response(null, { status: 409, statusText: 'Demo signup rejected' })
    }
    return new Response(null, { status: 201 })
  })
