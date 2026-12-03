import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ReleaseCheck } from './ReleaseCheck'
import { Icon } from './Icon'
import { SignalPlot } from './SignalPlot'
import { identities, scenarios, type Scenario, type Identity, type Phase, type RunSignup } from './simulation'

type Trace = { at: number; label: string; code?: 201 | 409; tone: 'neutral' | 'good' | 'warn' | 'bad' }
const badge: Record<Phase, string> = { idle: 'Ready', pending: 'Pending', rejected: 'Rejected', failed: 'Interrupted', success: 'Success' }
const action: Record<Phase, string> = { idle: 'Run demo signup', pending: 'Trying signup…', rejected: 'Retry signup', failed: 'Retry signup', success: 'Start over' }

function PaperStack() {
  return <div className="paper-stack" aria-hidden="true"><i /><i /><i><b /></i></div>
}

function FolioBrand() {
  return <div className="folio-brand"><span className="folio-mark" aria-hidden="true"><i /><i /><i /></span>folio</div>
}

type SimulatorProps = { runtime: 'http' | 'browser'; runSignup: RunSignup }

export function Simulator({ runtime, runSignup }: SimulatorProps) {
  const inBrowser = runtime === 'browser'
  const [scenario, setScenario] = useState<Scenario>('reject')
  const [identity, setIdentity] = useState<Identity>('robin')
  const [phase, setPhase] = useState<Phase>('idle')
  const [trace, setTrace] = useState<Trace[]>([])
  const [ready, setReady] = useState(false)
  const active = useRef<AbortController | null>(null)
  const origin = useRef(0)
  const wasRejected = useRef(false)
  const primary = useRef<HTMLButtonElement>(null)
  const pending = phase === 'pending'
  const difficulty = scenario === 'reject'
  const didReject = trace.some(entry => entry.code === 409)
  const buttonLabel = phase === 'idle' && difficulty ? 'Make the demo fail' : action[phase]
  const mode = scenarios.find(item => item.id === scenario)!
  const profile = identities[identity]

  useEffect(() => {
    setReady(true)
    return () => { const request = active.current; active.current = null; request?.abort() }
  }, [])

  function reset() {
    const request = active.current
    active.current = null
    request?.abort()
    origin.current = 0
    wasRejected.current = false
    setTrace([])
    setPhase('idle')
  }

  function record(label: string, tone: Trace['tone'], code?: Trace['code']) {
    const entry = { label, tone, code, at: Math.round(performance.now() - origin.current) }
    setTrace(items => [...items.slice(-7), entry])
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!ready || active.current) return
    if (phase === 'success') { reset(); return }
    const controller = new AbortController()
    active.current = controller
    if (!origin.current) origin.current = performance.now()
    const retry = phase === 'rejected' || phase === 'failed'
    record(retry ? 'Retry sent' : 'Request sent', 'warn')
    setPhase('pending')
    const timeout = window.setTimeout(() => controller.abort(), 10000)
    try {
      const code = await runSignup({ scenario, identity, retry: wasRejected.current }, controller.signal)
      if (active.current !== controller) return
      if (code === 409) {
        wasRejected.current = true
        record('Signup rejected', 'bad', code)
        setPhase('rejected')
      } else {
        record('Workspace created', 'good', code)
        setPhase('success')
      }
    } catch {
      if (active.current !== controller) return
      record('Request interrupted', 'bad')
      setPhase('failed')
    } finally {
      clearTimeout(timeout)
      if (active.current === controller) active.current = null
    }
  }

  const waiting = inBrowser ? 'Simulating a response.' : 'Waiting for the server.'
  const statusMessage = {
    idle: mode.prompt,
    pending: scenario === 'slow' ? waiting + ' This takes about 3 seconds.' : waiting,
    rejected: `Signup failed as planned. ${profile.name}’s name and email are still here. Retry without starting over.`,
    failed: inBrowser ? 'The simulation was interrupted. You can retry with this profile.' : 'The server did not respond. Your details are ready to retry.',
    success: wasRejected.current ? 'The retry used the same name and email. Nothing had to be entered again.' : 'The sample signup was accepted. No real account was created.',
  }[phase]

  return <>
    <a className="skip" href="#simulator">Skip to simulator</a>
    <header className="mast"><div className="wrap mast-inner">
      <div className="wordmark"><span className="logo-mark"><Icon name="trace" size={22} /></span>Statecheck</div>
      <span className="synthetic"><i />Demo · No real accounts</span>
    </div></header>
    <main className="wrap" id="simulator">
      <div className="hero">
        <div className="hero-copy"><div className="eyebrow"><span />Release check 01 · Forms</div>
          <h1>Don’t make people<br /><span>fill it out twice.</span></h1>
          <p>A job application shouldn’t lose your answers because Submit failed. Try that failure on a sample signup, then <a className="hero-handoff" href="#release-check">get the checklist and test</a>.</p>
        </div>
        <div className="plot"><SignalPlot scenario={scenario} /><span className="plot-label"><i />Response profile <b>/</b> {mode.short}</span></div>
      </div>
      <div className="workbench">
        <section className="preview panel" aria-labelledby="preview-heading">
          <div className="panel-head"><h2 id="preview-heading"><Icon name="window" />Try the demo</h2><span className={'state-pill ' + phase}><i />{badge[phase]}</span></div>
          <div className={'stage ' + phase} data-speed={scenario === 'slow' ? 'slow' : 'normal'}>
            <div className="signup">
              <div className="art-wrap"><PaperStack /></div>
              <div className="sample-brand"><FolioBrand /><span>Sample app</span></div>
              <h3>{phase === 'success' ? 'Demo signup complete.' : 'Workspace signup'}</h3>
              {phase === 'success' && <p className="card-intro">{profile.name}’s demo workspace is ready.</p>}
              <form onSubmit={submit}>
                {phase !== 'success' && <div className="fields">
                  <label htmlFor="profile">Sample profile</label>
                  <div className="select-wrap"><select id="profile" aria-describedby="sample-email" value={identity} disabled={pending}
                    onChange={event => { reset(); setIdentity(event.target.value as Identity) }}>
                    {Object.entries(identities).map(([id, item]) => <option key={id} value={id}>{item.name}</option>)}
                  </select><Icon name="chevron" size={16} /></div>
                  <p className="sample-email" id="sample-email">
                    <span className="sr-only">Sample email: </span>{profile.email}
                  </p>
                </div>}
                <div className={'feedback ' + phase} role="status" aria-live="polite" aria-atomic="true">
                  {phase !== 'idle' && <Icon name={phase === 'success' ? 'check' : pending ? 'clock' : 'reject'} size={17} />}<span>{statusMessage}</span>
                </div>
                <button id="try-signup" ref={primary} className="primary" type="submit" disabled={!ready} aria-disabled={pending || !ready}>
                  {buttonLabel}{pending ? <span aria-hidden="true" className="spinner" /> : <Icon name={phase === 'success' || phase === 'rejected' || phase === 'failed' ? 'reset' : 'arrow'} size={18} />}
                </button>
              </form>
              <p className="privacy"><Icon name="shield" size={14} />No real account is created. No email is sent.</p>
            </div>
          </div>
          {difficulty && <section className="comparison" aria-labelledby="compare-heading">
            <div className="compare-title"><p className="eyebrow"><span />The difference</p>
              <h3 id="compare-heading">{didReject ? 'Same failed request. Different outcomes.' : 'What happens to the draft?'}</h3>
            </div>
            <div className="compare-pair">
              <div className={'compare-case lost' + (didReject ? ' resolved' : '')}>
                <p><i aria-hidden="true">−</i>Form that resets</p>
                <strong>{didReject ? '2 fields to re-enter' : 'Starts over'}</strong>
                <small>{didReject ? 'Name and email would be blank.' : 'A rejection would clear both fields.'}</small>
              </div>
              <div className={'compare-case kept' + (didReject ? ' resolved' : '')}>
                <p><i aria-hidden="true">+</i>This demo</p>
                <strong>{didReject ? '0 fields to re-enter' : 'Keeps the draft'}</strong>
                <small>{didReject ? `${profile.name} · ${profile.email}` : 'Same name and email, ready to retry.'}</small>
              </div>
            </div>
            {phase === 'success' && didReject && <a className="compare-next" href="#release-check">Use this check on your form ↓</a>}
          </section>}
        </section>
        <section className="controls panel" aria-labelledby="mode-heading">
          <div className="panel-head"><h2 id="mode-heading"><Icon name="sliders" />Other test conditions</h2>
            <span className="runtime-label">{inBrowser ? 'Browser simulation' : 'Local HTTP'}</span></div>
          <fieldset className="options"><legend className="sr-only">Choose a simulated server response</legend>
            {scenarios.map(item => <label className={'option ' + item.id} key={item.id}>
              <input type="radio" name="scenario" value={item.id} checked={item.id === scenario}
                onChange={() => { reset(); setScenario(item.id) }} />
              <span className="mode-icon"><Icon name={item.icon} size={17} /></span>
              <span className="mode-text"><strong>{item.label}</strong><small>{item.description}</small></span>
              <span className="radio-dot" aria-hidden="true" />
            </label>)}
          </fieldset>
          <div className="controls-foot">
            <a href="#try-signup">Go to signup <span aria-hidden="true">↑</span></a>
            <div className="latency"><span><Icon name="clock" size={14} />Response time</span><b>{mode.timing}</b></div>
          </div>
        </section>
        <section className="log panel" aria-labelledby="trace-heading">
          <div className="panel-head"><h2 id="trace-heading"><Icon name="terminal" />What happened</h2>
            <button type="button" className="reset" disabled={!trace.length} onClick={() => { reset(); primary.current?.focus({ preventScroll: true }) }}><Icon name="reset" size={13} />Reset</button></div>
          <ol className="events"><li><i /><span>Simulator ready</span><time>0 ms</time></li>
            {trace.map((event, index) => <li className={event.tone} key={index}><i /><span>{event.label}</span>{event.code && <code>{inBrowser ? 'Sim ' : ''}{event.code}</code>}<time>{event.at.toLocaleString('en-US')} ms</time></li>)}
          </ol>
          {!trace.length && <p className="trace-hint">Run the demo to see its requests and responses.</p>}
        </section>
      </div>
      <ReleaseCheck />
      <footer><span><i />Statecheck <b>/</b> Interaction lab</span><span>{inBrowser ? 'Works offline after load' : 'Same-origin HTTP'}</span></footer>
    </main>
    <noscript>Enable JavaScript to run the signup simulator.</noscript>
  </>
}
