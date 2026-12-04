// ============================================================
// middleware/errorHandler.js — Centralised error middleware
// Catches errors forwarded via next(err) from any controller.
// ============================================================

/**
 * Handles Mongoose validation errors with a human-readable message,
 * CastErrors (bad ObjectId), and generic server errors.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (process.env.NODE_ENV !== 'test') console.error(err);

  // Mongoose validation error (e.g. missing required field)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ error: messages.join('. ') });
  }

  // Mongoose CastError: invalid ObjectId format
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    return res.status(400).json({ error: 'Invalid recipe ID format' });
  }

  // Any other CastError (e.g. a non-numeric value for a number field)
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }

  // Malformed JSON request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON' });
  }

  // Request from an origin that is not in CORS_ORIGIN
  if (err.message && err.message.startsWith('CORS:')) {
    return res.status(403).json({ error: err.message });
  }

  // Fallback: generic server error
  res.status(500).json({ error: 'Internal server error' });
};

module.exports = errorHandler;
