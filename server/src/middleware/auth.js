const jwt = require('jsonwebtoken');

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ data: null, error: { code: 'UNAUTHORIZED', message: 'Authentication required.' } });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ data: null, error: { code: 'UNAUTHORIZED', message: 'Session expired. Please sign in again.' } });
  }
}

/**
 * Allows unauthenticated browsing and demo participation (NFR-7.1, NFR-7.2)
 * while still attributing session actions to either a signed-in user or an anonymous guest ID.
 */
function optionalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = { ...decoded, isGuest: false };
      return next();
    } catch {
      // Fall through to guest context when token is invalid on open educational routes
    }
  }
  const rawGuestId = (req.headers['x-guest-id'] || '').toString().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  req.user = {
    userId: rawGuestId ? `guest_${rawGuestId}` : 'guest_anonymous',
    isGuest: true,
  };
  next();
}

authMiddleware.optionalAuth = optionalAuth;

module.exports = authMiddleware;
