const jwt = require('jsonwebtoken');

// Requires "Authorization: Bearer <token>" and exposes the verified user as req.userId
module.exports = function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.userId = String(payload.id);
  } catch {
    return res.status(401).json({ success: false, message: 'Session expired. Please log in again.' });
  }
  next();
};
