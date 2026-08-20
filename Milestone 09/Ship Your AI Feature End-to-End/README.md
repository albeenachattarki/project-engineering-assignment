# DiffDoctor

DiffDoctor is a small, deployed-first product for a frustration I personally experienced: after finishing a feature, I would write a one-line pull request description, lose the context of the change, and have the review sent back for more detail. Other developers working quickly across several branches face the same friction. DiffDoctor turns a real unified git diff into a review-ready explanation so the author can open a clearer PR without reconstructing the whole change from memory.

## What It Does

The user pastes a unified git diff into the frontend. The frontend requests a short-lived anonymous session from the backend, then sends the diff and JWT to the backend. The backend validates that the input resembles a diff, applies a per-user rate limit, and calls the OpenRouter chat-completions API. DiffDoctor returns a concise summary, the likely purpose, a concrete review checklist, a risk level, and a polished PR description.

## AI Integration

| Item | Implementation |
|---|---|
| API | OpenRouter chat completions |
| Model | `openai/gpt-4o-mini` |
| API call | `backend/src/services/aiService.js` in `callAI()` |
| Prompt | `backend/src/utils/promptBuilder.js` in `buildPrompt()` |
| Frontend security | The frontend calls only `/api/session` and `/api/analyze`; no API key or AI provider URL is present in frontend source. |
| Failure behavior | The backend uses an abort timeout, structured logs, and a safe fallback response instead of crashing. |

## Rate Limit

DiffDoctor permits **20 reviews per user per hour**. The average request is estimated at `$0.000330`, so the maximum model spend for one visitor in a one-hour window is:

`20 requests × $0.000330/request = $0.0066 per user per hour`

The visitor ID is stored in a signed JWT and used as the rate-limit key rather than the IP address.

## What I Intentionally Excluded

I intentionally excluded persistent user accounts because the core value is a fast, session-based review and an account system would add database, password-reset, and privacy work without improving the first-use experience. I excluded GitHub OAuth and automatic repository access because asking for repository permissions would expand the security surface; copying a diff keeps the tool useful with any hosting provider. I also excluded automatic PR creation because a reviewer should approve the generated wording before it is published.

## Monthly Cost Calculation

The estimate follows the assignment’s reference rates for `openai/gpt-4o-mini`.

| Component | Arithmetic | Cost |
|---|---|---:|
| Input tokens | `600 / 1,000,000 × $0.15` | `$0.000090` |
| Output tokens | `400 / 1,000,000 × $0.60` | `$0.000240` |
| Average call | `$0.000090 + $0.000240` | **`$0.000330`** |
| Expected usage | `100 users × 5 calls/day × 30 days` | `15,000 calls/month` |
| Monthly model total | `15,000 × $0.000330` | **`$4.95/month`** |

This is the model-only estimate. Hosting is expected to remain within the free tiers used for the assignment; production usage should be rechecked against the chosen hosting provider’s current terms.

## Live Deployment

The deployment values are configured through environment variables so the same build works locally and in production.

- **Frontend:** Set the deployed frontend URL here after publishing the static site.
- **Backend:** Set the deployed backend URL here after publishing the Render service.
- **Health check:** `/health` returns `{ "status": "ok" }`.

## Local Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm start
```

Set `OPENROUTER_API_KEY`, a 32-character-or-longer `JWT_SECRET`, `FRONTEND_URL`, and `PUBLIC_APP_URL` in `backend/.env`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL` to the backend URL when the backend is not running on `http://localhost:3000`.

## Verification

The backend exposes a health endpoint and rejects empty, oversized, or non-diff input before an AI call. The frontend shows loading, success, validation, and backend-error states. The production deployment should be checked with the following commands:

```bash
curl https://YOUR-BACKEND.onrender.com/health
npm --prefix frontend run build
```

## Ownership Notes

The domain-specific validation and session flow were written to keep the first interaction frictionless while preserving backend ownership of the secret and AI call. The AI-generated prompt scaffold was adapted into a strict DiffDoctor contract, then verified against the frontend’s output fields and the fallback shape returned by the backend.
