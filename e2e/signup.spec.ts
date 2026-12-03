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
  async function screenshot(state: string, fullPage = true) {
    const directory = process.env.SCREENSHOT_DIR
    if (!directory) return
    await mkdir(directory, { recursive: true })
    await page.screenshot({ path: join(directory, info.project.name + '-' + state + '.png'), fullPage, animations: 'disabled' })
  }

  await page.goto('./')
  const create = page.locator('#try-signup')
  await expect(create).toHaveAccessibleName('Make the demo fail')
  await expect(create).toBeEnabled()
  await page.evaluate(() => document.fonts.ready)
  await expect(page.getByRole('heading', { name: /Don’t make people.*fill it out twice/ })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await expect(page.getByText(browserOnly ? 'Browser simulation' : 'Local HTTP', { exact: true })).toBeVisible()
  await expect(page.getByText(/No real account is created/)).toBeInViewport()
  await expect(page.getByRole('radio', { name: /Server rejection/ })).toBeChecked()
  await expect(page.getByRole('status')).toContainText('first try will fail on purpose')
  await expect(page.getByLabel('Sample profile')).toHaveValue('robin')
  await expect(page.getByLabel('Sample profile')).toHaveAccessibleDescription('Sample email: robin@example.invalid')
  await expect(create).toBeInViewport({ ratio: 1 })
  await screenshot('ready')
  await screenshot('first-viewport', false)
  const assetCount = requests.length
  if (browserOnly) {
    expect(await page.evaluate(() => document.fonts.check('16px Bricolage'))).toBe(true)
    expect(await page.locator('link[rel=icon]').getAttribute('href')).toBe('/statecheck/mark.svg')
    await page.context().setOffline(true)
  }
  await page.keyboard.press('Tab')
  await expect(page.getByText('Skip to simulator')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'get the checklist and test' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByLabel('Sample profile')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(create).toBeFocused()
  await page.keyboard.press('Enter')
  const retry = page.getByRole('button', { name: 'Retry signup' })
  await expect(retry).toBeFocused()
  await expect(page.getByText('2 fields to re-enter', {exact:true})).toBeVisible()
  await expect(page.getByText('0 fields to re-enter', {exact:true})).toBeVisible()
  await expect(page.getByRole('status')).toContainText('Robin Park’s name and email are still here')
  await expect(page.getByLabel('Sample profile')).toHaveAccessibleDescription('Sample email: robin@example.invalid')
  await screenshot('rejected')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Demo signup complete.' })).toBeVisible()
  await expect(page.getByText('Robin Park’s demo workspace is ready.')).toBeVisible()
  await expect(page.getByRole('status')).toContainText('retry used the same name and email')
  await expect(page.getByText('Retry sent', { exact: true })).toBeVisible()
  await expect(page.getByText(browserOnly ? 'Sim 409' : '409', { exact: true })).toBeVisible()
  await expect(page.getByText(browserOnly ? 'Sim 201' : '201', { exact: true })).toBeVisible()
  await screenshot('recovered')
  await page.getByRole('button', { name: 'Start over' }).press('Enter')
  await expect(create).toBeFocused()

  const normal = page.getByRole('radio', { name: /Normal success/ })
  await page.getByText('Normal success', { exact: true }).click()
  await expect(page.getByRole('status')).toContainText('succeed on the first try')
  await page.getByLabel('Sample profile').selectOption('micah')
  await expect(page.getByLabel('Sample profile')).toHaveAccessibleDescription('Sample email: micah@example.invalid')
  await create.click()
  await expect(page.getByText('Micah Reed’s demo workspace is ready.')).toBeVisible()

  await normal.focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: /Slow response/ })).toBeChecked()
  await expect(page.getByRole('status')).toContainText('about three seconds')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Go to signup' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(create).toBeFocused()
  const slowStarted = Date.now()
  await create.click()
  await expect(page.getByRole('status')).toContainText('about 3 seconds')
  await expect(page.getByRole('button', { name: 'Trying signup…' })).toHaveAttribute('aria-disabled', 'true')
  await page.keyboard.press('Enter')
  if (reducedMotion === 'reduce') {
    expect(await page.locator('.spinner').evaluate(el => getComputedStyle(el).animationName)).toBe('none')
  }
  await screenshot('pending')
  await expect(page.getByRole('heading', { name: 'Demo signup complete.' })).toBeVisible({ timeout: 7000 })
  expect(Date.now() - slowStarted).toBeGreaterThanOrEqual(2950)
  if (browserOnly) {
    expect(requests.length).toBe(assetCount)
    expect(statuses).toEqual([])
    expect(payloads).toHaveLength(0)
  } else {
    expect(statuses).toEqual([409, 201, 201, 201])
    expect(payloads).toHaveLength(4)
  }
  expect(payloads.every(body => !body.includes('@') && !body.includes('Micah Reed'))).toBe(true)
  expect(foreignRequests).toEqual([])
  expect(errors).toEqual([])
})

test('reset discards pending work and the next run can finish', async ({ page }, info) => {
  await page.goto('./')
  const create = page.locator('#try-signup')
  await expect(create).toHaveAccessibleName('Make the demo fail')
  await expect(create).toBeEnabled()
  await page.getByText('Slow response', { exact: true }).click()
  await create.click()
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(create).toBeFocused()
  await expect(page.getByText('Request sent', { exact: true })).toHaveCount(0)
  await expect(page.getByText('2 fields to re-enter')).toHaveCount(0)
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
  await expect(page.getByRole('heading', { name: 'Demo signup complete.' })).toBeVisible()

  await page.getByText('Server rejection', { exact: true }).click()
  const profile = page.getByLabel('Sample profile')
  await profile.selectOption('jules')
  await create.click()
  await expect(page.getByRole('button', { name: 'Retry signup' })).toBeFocused()
  await expect(profile).toHaveValue('jules')
  await expect(page.locator('.compare-case.kept small')).toHaveText('Jules Lin · jules@example.invalid')
  await expect(profile).toHaveAccessibleDescription('Sample email: jules@example.invalid')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Jules Lin’s demo workspace is ready.')).toBeVisible()
})

test('the release handoff exports its actual runnable fixture spec', async ({ page, context }) => {
  const { readFile, mkdtemp } = await import('node:fs/promises')
  const { tmpdir } = await import('node:os')
  const expected = await readFile(new URL('../examples/signup-recovery.spec.ts', import.meta.url), 'utf8')
  await page.goto('./')
  const entry = page.getByRole('link', { name: 'get the checklist and test' })
  await entry.press('Enter')
  await expect(page.getByRole('heading', { name: 'One failure. Zero retyping.' })).toBeFocused()
  await page.getByText('View test and adaptation guide').click()
  await expect(page.getByLabel('Test source')).toHaveValue(expected)
  const waiting = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download .spec.ts' }).click()
  const download = await waiting
  expect(download.suggestedFilename()).toBe('signup-recovery.spec.ts')
  const dir = await mkdtemp(join(tmpdir(), 'statecheck-export-'))
  const target = join(dir, download.suggestedFilename())
  await download.saveAs(target)
  expect(await readFile(target, 'utf8')).toBe(expected)

  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.getByRole('button', { name: 'Copy test' }).click()
  await expect(page.getByText('Test copied.')).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected)
  await page.getByText('View test and adaptation guide').click()
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true }))
  await page.getByRole('button', { name: 'Copy test' }).press('Enter')
  const code = page.getByLabel('Test source')
  await expect(code).toBeFocused()
  expect(await code.evaluate((el: HTMLTextAreaElement) => el.selectionEnd - el.selectionStart)).toBe(expected.length)
})
