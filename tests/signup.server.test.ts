import { describe, expect, test } from 'vitest'
import { runWithStartContext } from '@tanstack/start-storage-context'
import { simulateSignup } from '../src/signup.functions'
import type { SignupInput } from '../src/simulation'

function signup(data: SignupInput) {
  // Supply the same request-scoped storage that Start installs around an RPC.
  return runWithStartContext({
    request: new Request('http://localhost/', { method: 'POST' }),
    getRouter: async () => (await import('../src/router')).getRouter(),
    handlerType: 'serverFn',
    startOptions: {},
    contextAfterGlobalMiddlewares: {},
  }, () => simulateSignup({ data }))
}

const normal: SignupInput = { scenario: 'normal', identity: 'robin', retry: false }

describe('compiled signup server function', () => {
  test('accepts the first normal request', async () => {
    expect((await signup(normal)).status).toBe(201)
  })

  test('holds a slow request open for three seconds before accepting', async () => {
    const before = performance.now()
    const result = await signup({ ...normal, scenario: 'slow' })
    expect(performance.now() - before).toBeGreaterThanOrEqual(2950)
    expect(result.status).toBe(201)
  })

  test('rejects the first request and accepts a retry for the same profile', async () => {
    const rejected = { ...normal, scenario: 'reject' } as const
    await expect(signup(rejected)).rejects.toMatchObject({ status: 409 })
    expect((await signup({ ...rejected, retry: true })).status).toBe(201)
    await expect(signup(rejected)).rejects.toMatchObject({ status: 409 })
  })

  test.each([
    { ...normal, identity: 'unknown' },
    { ...normal, identity: 'toString' },
    { ...normal, email: 'fixture@example.invalid' },
    { ...normal, scenario: 'unknown' },
    { ...normal, retry: 1 },
    null,
  ])('rejects an unsupported payload', async input => {
    await expect(signup(input as SignupInput)).rejects.toThrow('Choose a demo identity')
  })
})
