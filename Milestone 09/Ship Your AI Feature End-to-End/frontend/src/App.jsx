import { useState } from 'react'
import { createSession, analyzeDiff } from './api/client.js'

const SAMPLE_DIFF = `diff --git a/src/auth.js b/src/auth.js
index 19a4..7b2c 100644
--- a/src/auth.js
+++ b/src/auth.js
@@ -12,6 +12,12 @@ export function login(email, password) {
+  if (!email || !password) {
+    throw new Error('Email and password are required')
+  }
+
   return api.post('/login', { email, password })
 }
+
+export function logout() {
+  return api.post('/logout')
+}`

function App() {
  const [diff, setDiff] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleReview(event) {
    event.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)
    try {
      const session = await createSession()
      const response = await analyzeDiff(diff, session.token)
      setResult(response.result)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="shell">
      <nav className="nav"><div className="brand"><span className="brand-mark">✦</span> DiffDoctor</div><span className="nav-note">AI-assisted PR review</span></nav>
      <section className="hero"><div className="eyebrow">SHIP WITH CONFIDENCE</div><h1>Turn a messy diff into a <em>review-ready</em> PR.</h1><p className="hero-copy">I built DiffDoctor because I kept writing one-line pull request descriptions and getting them sent back. Paste a real git diff and get the context, risk, and review checklist you wish you had before opening the PR.</p></section>
      <section className="workspace">
        <form className="panel input-panel" onSubmit={handleReview}>
          <div className="panel-head"><div><span className="step">01</span><h2>Paste your diff</h2></div><button type="button" className="ghost" onClick={() => setDiff(SAMPLE_DIFF)}>Use example</button></div>
          <textarea value={diff} onChange={(event) => setDiff(event.target.value)} placeholder="git diff --stat\n\nPaste the changes you want a second pair of eyes on..." maxLength={3000} />
          <div className="input-foot"><span>{diff.length.toLocaleString()} / 3,000 characters</span><button className="review-button" disabled={loading || !diff.trim()}>{loading ? 'Reviewing…' : 'Review this diff  →'}</button></div>
        </form>
        <div className="panel output-panel"><div className="panel-head"><div><span className="step">02</span><h2>Get the diagnosis</h2></div>{result && <span className={`risk risk-${result.risk}`}>{result.risk} risk</span>}</div>
          {!result && !loading && <div className="empty"><div className="empty-icon">⌁</div><p>Your review will appear here.</p><span>Summary, purpose, risks, and concrete review points.</span></div>}
          {loading && <div className="empty"><div className="loader" /><p>Reading the change…</p><span>DiffDoctor is tracing intent and edge cases.</span></div>}
          {error && <div className="error"><strong>Couldn’t complete the review.</strong><span>{error}</span></div>}
          {result && <div className="result"><div className="result-block"><label>SUMMARY</label><p>{result.summary}</p></div><div className="result-block"><label>WHY THIS CHANGE</label><p>{result.why}</p></div><div className="result-block"><label>REVIEW CHECKLIST</label><ul>{(result.reviewPoints || []).map((point) => <li key={point}>{point}</li>)}</ul></div><div className="result-block pr-box"><label>PR DESCRIPTION</label><pre>{result.prDescription}</pre></div></div>}
        </div>
      </section>
      <footer><span>Built for developers who care about the “why”.</span><span>Backend-only AI · 20 reviews / hour</span></footer>
    </main>
  )
}
export default App
