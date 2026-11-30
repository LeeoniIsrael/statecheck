import { expect, test } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

test('runs all three modes, preserves the fixture, and recovers by keyboard', async ({ page, baseURL, reducedMotion }, info) => {
  const browserOnly = info.project.name.startsWith('pages-')
  const requests: string[] = []
  const foreignRequests: string[] = []
  const errors: string[] = []
  const payloads: string[] = []
  const statuses: number[] = []
  page.on('response', response => { if (response.request().method() === 'POST') statuses.push(response.status()) })
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    requests.push(request.url())
    if (!request.url().startsWith(baseURL!)) foreignRequests.push(request.url())
    if (request.method() === 'POST') payloads.push(request.postData() ?? '')
  })
  async function screenshot(state: string) {
    const directory = process.env.SCREENSHOT_DIR
    if (!directory) return
    await mkdir(directory, { recursive: true })
    await page.screenshot({ path: join(directory, info.project.name + '-' + state + '.png'), fullPage: true, animations: 'disabled' })
  }

  await page.goto('./')
  const create = page.getByRole('button', { name: 'Create workspace' })
  await expect(create).toBeEnabled()
  await page.evaluate(() => document.fonts.ready)
  await expect(page.getByRole('heading', { name: 'Signup under pressure.' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await expect(page.getByText(browserOnly ? 'Browser simulation' : 'Local HTTP', { exact: true })).toBeVisible()
  await screenshot('ready')
  const assetCount = requests.length
  if (browserOnly) {
    expect(await page.evaluate(() => document.fonts.check('16px Bricolage'))).toBe(true)
    expect(await page.locator('link[rel=icon]').getAttribute('href')).toBe('/statecheck/mark.svg')
    await page.context().setOffline(true)
  }
  await page.keyboard.press('Tab')
  await expect(page.getByText('Skip to simulator')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('radio', { name: /Normal success/ })).toBeFocused()
  await page.getByLabel('Demo profile').selectOption('micah')
  await expect(page.getByLabel('Demo email')).toHaveValue('micah@example.invalid')
  await create.click()
  await expect(page.getByRole('heading', { name: 'You’re in.' })).toBeVisible()
  await page.getByRole('button', { name: 'Run again' }).click()
  await expect(create).toBeFocused()

  const slow = page.getByRole('radio', { name: /Slow response/ })
  await slow.focus()
  await page.keyboard.press('Space')
  const slowStarted = Date.now()
  await create.click()
  await expect(page.getByRole('status')).toContainText('about 3 seconds')
  await expect(page.getByRole('button', { name: 'Creating workspace…' })).toHaveAttribute('aria-disabled', 'true')
  await page.keyboard.press('Enter')
  if (reducedMotion === 'reduce') {
    expect(await page.locator('.spinner').evaluate(el => getComputedStyle(el).animationName)).toBe('none')
  }
  await screenshot('pending')
  await expect(page.getByRole('heading', { name: 'You’re in.' })).toBeVisible({ timeout: 7000 })
  expect(Date.now() - slowStarted).toBeGreaterThanOrEqual(2950)
  await slow.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: /Server rejection/ })).toBeChecked()
  await create.focus()
  await page.keyboard.press('Enter')
  const retry = page.getByRole('button', { name: 'Retry signup' })
  await expect(retry).toBeFocused()
  await expect(page.getByRole('status')).toContainText(/rejected|rejection/i)
  await expect(page.getByLabel('Demo profile')).toHaveValue('micah')
  await screenshot('rejected')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'You’re in.' })).toBeVisible()
  await expect(page.getByText('Retry sent', { exact: true })).toBeVisible()
  await screenshot('recovered')
  if (browserOnly) {
    expect(requests.length).toBe(assetCount)
    expect(statuses).toEqual([])
    expect(payloads).toHaveLength(0)
    await expect(page.getByText('Sim 409', { exact: true })).toBeVisible()
    await expect(page.getByText('Sim 201', { exact: true })).toBeVisible()
  } else {
    expect(statuses).toEqual([201, 201, 409, 201])
    expect(payloads).toHaveLength(4)
  }
  expect(payloads.every(body => !body.includes('@') && !body.includes('Micah Reed'))).toBe(true)
  expect(foreignRequests).toEqual([])
  expect(errors).toEqual([])
})

test('reset discards pending work and the next run can finish', async ({ page }, info) => {
  await page.goto('./')
  const create = page.getByRole('button', { name: 'Create workspace' })
  await expect(create).toBeEnabled()
  await page.getByText('Slow response', { exact: true }).click()
  await create.click()
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(create).toBeFocused()
  await expect(page.getByText('Request sent', { exact: true })).toHaveCount(0)
  await page.getByText('Normal success', { exact: true }).click()
  if (info.project.name.startsWith('pages-')) {
    // Let the cancelled three-second timer expire. Its result cannot replace the current run.
    await page.clock.install()
    await page.getByText('Slow response', { exact: true }).click()
    await create.click()
    await page.getByText('Normal success', { exact: true }).click()
    await page.clock.fastForward(3200)
    await expect(page.locator('.state-pill')).toHaveText('Ready')
    await create.click()
    await page.clock.fastForward(350)
  } else {
    await page.route('**/_serverFn/**', route => route.abort('connectionfailed'), { times: 1 })
    await create.click()
    await expect(page.getByRole('status')).toContainText('did not respond')
    await page.getByRole('button', { name: 'Retry signup' }).click()
  }
  await expect(page.getByRole('heading', { name: 'You’re in.' })).toBeVisible()
})
