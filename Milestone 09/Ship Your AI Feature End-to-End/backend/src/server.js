import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import aiRouter from './routes/aiRoutes.js'
import { validateEnv } from './services/aiService.js'

validateEnv()

const app = express()
const frontendOrigin = process.env.FRONTEND_URL || 'http://localhost:5173'
app.use(cors({ origin: frontendOrigin, credentials: false }))
app.use(express.json({ limit: '32kb' }))

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'diffdoctor-backend', timestamp: new Date().toISOString() })
})

app.post('/api/session', (req, res) => {
  const visitorId = typeof req.body?.visitorId === 'string' && req.body.visitorId.trim()
    ? req.body.visitorId.trim().slice(0, 80)
    : `visitor-${Date.now()}`
  const token = jwt.sign({ userId: visitorId, email: 'demo@diffdoctor.local' }, process.env.JWT_SECRET, { expiresIn: '2h' })
  res.json({ token })
})

app.use('/api', aiRouter)
app.use((err, req, res, next) => {
  console.error('[UNHANDLED_ERROR]', err.message)
  res.status(500).json({ error: 'server_error', message: 'An unexpected error occurred.' })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`DiffDoctor backend running on port ${PORT}`))
