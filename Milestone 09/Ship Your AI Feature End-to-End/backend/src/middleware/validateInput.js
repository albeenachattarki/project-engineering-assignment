// backend/src/middleware/validateInput.js
// CONSTRAINT 5: Input validation — length check + at least one content check.
// Adjust field name, max length, and content check for your specific feature.

const MAX_INPUT_LENGTH = 3000  // Adjust based on your token budget

export function validateAIInput(req, res, next) {
  // Replace 'text' with your actual input field name
  const { text } = req.body

  // Check 1: Content existence
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({
      error: 'input_required',
      message: 'Input text is required.'  // Update message for your feature
    })
  }

  // Check 2: Length guard (cost protection)
  if (text.length > MAX_INPUT_LENGTH) {
    return res.status(400).json({
      error: 'input_too_long',
      limit: MAX_INPUT_LENGTH,
      received: text.length
    })
  }

  // A review is only meaningful when the input contains common unified-diff markers.
  if (!text.includes('diff --git') && !text.includes('@@')) {
    return res.status(400).json({
      error: 'diff_expected',
      message: 'Paste a unified git diff containing file or hunk markers.'
    })
  }

  next()
}
