# Statecheck

**[Try Statecheck free](https://www.leeonisrael.com/statecheck)** · No account needed.

Statecheck is a signup simulator for product designers, engineers, and QA teams reviewing the same flow. A successful signup takes one click. When a signup is rejected, the form has to explain what happened, keep the selected profile, and give the person a way to finish. Statecheck makes that second click easy to test in a design review.

![A signup rejection in Statecheck. The selected profile is intact, the retry button has focus, and the trace shows the simulated 409.](docs/screenshots/pages-desktop-rejected.png)

## Try the rejection first

Press **Make the demo fail** with the sample profile already filled in. The first try is set to fail on purpose. The form keeps the name and email, explains what happened, and offers **Retry signup**. Press Enter to finish with the same details. The comparison shows what a reset would cost: two fields to re-enter, versus zero in this demo. The live form and request trace show the rejection and the successful retry with elapsed times. Switch to **Slow response** to see the three-second wait, or run **Normal success** for a 350 ms baseline.


## Take the release check into your own project

A form can show a perfectly good error message while silently erasing someone's work. In the release check, designers and QA get three manual steps; engineers can copy or download the same acceptance rule as a Playwright test. On a job application, substitute a longer invented answer for the sample field and check it survives too.

The [actual exported test](examples/signup-recovery.spec.ts) runs against a separate [local two-field fixture](examples/signup.html), not against the public simulator or a production site. The browser preview, clipboard and .spec.ts download all use the exact same source file. With dependencies and a Playwright Chromium installed, run `npm run test:handoff` from this repository. Its test-only server listens on loopback and has no signup backend.

To adapt it, point `formURL` to your local page; change the mocked POST path and JSON shapes, accessible labels/button name, error alert and success heading to match your form. The fixture contract is **POST /api/signup**, first 409 with an error message, then 201 with `{ created: true }`; both requests must carry the same synthetic name and email. It blocks off-origin requests and non-mocked writes. This tests a failed submit and retry in the same page, not server-side duplicate prevention, persistence across refreshes, or privacy rules for sensitive fields.

## Two ways to run the same flow

| Edition | What happens when you submit |
| --- | --- |
| **Browser demo** · GitHub Pages artifact | A browser timer simulates each response. The trace labels the codes **Sim 409** and **Sim 201**. Once the page and its assets load, every interaction works offline. |
| **HTTP lab** · TanStack Start | The form calls a same-origin server function. It validates the fixture, returns a real HTTP 409 on rejection, and responds with HTTP 201 on retry. |

Both editions use the same form, scenario rules, trace, and keyboard behavior. All profiles are synthetic. The HTTP payload contains only a fixture ID, scenario, and retry flag. Neither edition collects email, persists a profile, or runs analytics.

### Local entry points

Use Node 24 LTS. Install once with `npm ci`.

```sh
# Browser demo. Open http://127.0.0.1:4174/statecheck/
npm run build:pages
npm run preview:pages -- --port 4174 --strictPort
```

For the HTTP lab, run `npm run dev` and open the URL Vite prints. To serve its production build locally, run `npm run build`, then `npm run preview`.

### Browser demo distribution

`npm run build:pages` writes the complete site to `dist-pages/`, including local fonts and their license notices. The prepared `gh-pages` branch contains those files at its root. Its intended Pages source is **Deploy from a branch → gh-pages → /(root)**. There is no custom Actions workflow. The project path `/statecheck/` has been verified locally.

Visitors need no account. The browser demo has no backend, API keys, or per-signup compute charge. GitHub Free includes Pages for public repositories, subject to its hosting limits. [GitHub Pages availability](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [Usage limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)

### Verification

```sh
npm test
npm run typecheck
npm run build
npm run build:pages
npx playwright install chromium --only-shell
npm run test:browser
npm run test:handoff
```

Nine Vitest cases call the exported server function in TanStack’s request context through the Start Vite plugin. Twelve Playwright cases exercise both builds at desktop and phone sizes, including keyboard retry, pending reset, and reduced motion. The browser edition completes all three scenarios offline. The HTTP edition checks actual response codes and recovery from a dropped connection. Set `CHROMIUM_PATH` to use a compatible installed Chromium and `SCREENSHOT_DIR` to capture every state. [Start 1.170.0 release](https://github.com/TanStack/router/releases/tag/@tanstack%2Freact-start@1.170.0) · [Testing guide](https://tanstack.com/start/latest/docs/framework/react/guide/testing)

The current rejection screenshot was captured in Chromium 156 at 1440 × 960. These earlier reference captures also show the phone flow: Physical devices, Safari, Firefox, and assistive-technology speech output remain unverified. [Browser demo on a phone](docs/screenshots/pages-mobile-ready.png) · [Slow response](docs/screenshots/pages-mobile-pending.png) · [Keyboard recovery](docs/screenshots/pages-desktop-recovered.png) · [HTTP rejection](docs/screenshots/mobile-rejected.png)
