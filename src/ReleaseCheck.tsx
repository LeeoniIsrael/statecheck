import { useRef, useState } from 'react'
import source from '../examples/signup-recovery.spec.ts?raw'

const filename = 'signup-recovery.spec.ts'

export function ReleaseCheck() {
  const [notice, setNotice] = useState('')
  const guide = useRef<HTMLDetailsElement>(null)
  const code = useRef<HTMLTextAreaElement>(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      setNotice('Test copied.')
    } catch {
      if (guide.current) guide.current.open = true
      setNotice('Select and copy the test below, or use Download.')
      code.current?.focus()
      code.current?.select()
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <section className="release-sheet" aria-labelledby="release-check">
    <div className="release-bar"><span><i />FIELD NOTES</span><span>CHECK 01 / FORM RECOVERY</span></div>
    <div className="release-body">
      <div className="release-rule">
        <p className="eyebrow"><span />The release check</p>
        <h2 id="release-check" tabIndex={-1}>One failure. Zero retyping.</h2>
        <p className="release-lead">Use this before changing a form’s submit handler. A retry only counts if the person can finish with the answers they already entered.</p>
        <ol className="qa-steps">
          <li><strong>Force the first submit to fail.</strong><span>In a local test copy, fill the form with made-up details and return an error.</span></li>
          <li><strong>Check the draft, not just the error.</strong><span>Read each value back. If one changed or disappeared, the check fails.</span></li>
          <li><strong>Retry without typing.</strong><span>Return success. Check the confirmation and that the retry sent the original answers.</span></li>
        </ol>
      </div>
      <div className="export-pane">
        <div className="file-kicker"><span aria-hidden="true">TS</span>PLAYWRIGHT TEST</div>
        <h3>Keep the check in your repo.</h3>
        <p>The template makes the first signup request fail and the second succeed. It checks both field values and both request bodies.</p>
        <div className="test-file"><span>{filename}</span><small>TypeScript</small></div>
        <div className="export-actions"><button type="button" onClick={copy}>Copy test</button><button type="button" onClick={download}>Download .spec.ts</button></div>
        <p className="copy-notice" aria-live="polite">{notice}</p>
        <details ref={guide}><summary>View test and adaptation guide</summary>
          <p>For your own local app, match these parts to the form you’re shipping:</p>
          <dl className="adapt"><dt>Page &amp; endpoint</dt><dd>127.0.0.1:4175/signup.html · POST /api/signup (mocked 409 → 201). Match the JSON request and reply shapes.</dd>
            <dt>Form controls</dt><dd>Labels “Name” and “Email”; button “Create workspace” on both attempts.</dd>
            <dt>Result markers</dt><dd>An alert saying “Please retry your signup.”, then the heading “Workspace ready”.</dd></dl>
          <label className="source-label" htmlFor="spec-source">Test source</label>
          <textarea id="spec-source" ref={code} readOnly value={source} spellCheck={false} wrap="off" rows={7} />
          <a href="https://github.com/LeeoniIsrael/statecheck/tree/main/examples">See the local fixture on GitHub ↗</a>
        </details>
      </div>
    </div>
    <p className="coverage"><strong>What this doesn’t prove</strong> Duplicate prevention, drafts surviving a refresh, or which sensitive fields are safe to keep. Test those separately.</p>
  </section>
}
