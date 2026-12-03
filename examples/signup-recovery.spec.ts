import { expect, test } from '@playwright/test'

// Adapt these to your LOCAL test app. Use fake values and mock the write.
// This example never creates an account or contacts a remote service.
const formURL = 'http://127.0.0.1:4175/signup.html'
const apiPath = '/api/signup'
const ui = {
  name: 'Name', email: 'Email', submit: 'Create workspace',
  error: 'Please retry your signup.', success: 'Workspace ready',
}
const draft = { name: 'Sample Finch', email: 'finch@example.invalid' }

test.use({ serviceWorkers: 'block' })

test('a rejected signup keeps the draft and sends it again on retry', async ({ page }) => {
  const origin = new URL(formURL).origin
  if (!['127.0.0.1', 'localhost', '[::1]'].includes(new URL(origin).hostname)) {
    throw new Error('Use a local development copy of the form.')
  }
  const attempts: unknown[] = []
  const apiURL = new URL(apiPath, origin).href
  await page.route('**/*', async route => {
    const request = route.request()
    if (request.url() === apiURL && request.method() === 'POST') {
      attempts.push(request.postDataJSON())
      const first = attempts.length === 1
      return route.fulfill({
        status: first ? 409 : 201,
        json: first ? { error: ui.error } : { created: true },
      })
    }
    // Load local app assets; never send any other write or off-origin request.
    if (new URL(request.url()).origin !== origin || request.method() !== 'GET') {
      return route.abort()
    }
    return route.continue()
  })

  await page.goto(formURL)
  const name = page.getByLabel(ui.name, { exact: true })
  const email = page.getByLabel(ui.email, { exact: true })
  const submit = page.getByRole('button', { name: ui.submit, exact: true })
  await name.fill(draft.name)
  await email.fill(draft.email)
  await submit.click()
  await expect(page.getByRole('alert')).toHaveText(ui.error)
  await expect(name).toHaveValue(draft.name)
  await expect(email).toHaveValue(draft.email)

  // Deliberately do not refill either field.
  await submit.click()
  await expect(page.getByRole('heading', { name: ui.success, exact: true })).toBeVisible()
  expect(attempts).toEqual([draft, draft])
})
