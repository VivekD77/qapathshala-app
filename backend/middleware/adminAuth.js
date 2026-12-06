const crypto = require('crypto');

module.exports = function adminAuth(req, res, next) {
  const expected = process.env.ADMIN_API_KEY || '';
  const given = String(req.get('x-admin-key') || '');
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (!expected || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
};
