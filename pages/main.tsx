import { createRoot } from 'react-dom/client'
import { Simulator } from '../src/Simulator'
import { simulateInBrowser } from './simulate-in-browser'
import '../src/styles.css'

createRoot(document.getElementById('root')!).render(
  <Simulator runtime="browser" runSignup={simulateInBrowser} />,
)
