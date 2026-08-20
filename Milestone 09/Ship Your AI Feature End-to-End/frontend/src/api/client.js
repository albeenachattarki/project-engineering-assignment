const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, { headers: { 'Content-Type': 'application/json' }, ...options })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.message || 'Request failed')
  return body
}

export function createSession() {
  const visitorId = localStorage.getItem('diffdoctor-visitor') || crypto.randomUUID()
  localStorage.setItem('diffdoctor-visitor', visitorId)
  return request('/api/session', { method: 'POST', body: JSON.stringify({ visitorId }) })
}

export function analyzeDiff(diff, token) {
  return request('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ text: diff }) })
}
