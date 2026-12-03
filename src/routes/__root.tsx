import type { ReactNode } from 'react'
import { createRootRoute, HeadContent, Scripts } from '@tanstack/react-router'
import stylesheet from '../styles.css?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#151615' },
      { title: 'Statecheck | The signup recovery test' },
      { name: 'description', content: 'Test whether a failed signup keeps the draft. Try the recovery, then take a manual release check and a Playwright regression test.' },
    ],
    links: [{ rel: 'stylesheet', href: stylesheet }, { rel: 'icon', href: '/mark.svg', type: 'image/svg+xml' }],
  }),
  shellComponent: Document,
})

function Document({ children }: { children: ReactNode }) {
  return <html lang="en"><head><HeadContent /></head><body>{children}<Scripts /></body></html>
}
