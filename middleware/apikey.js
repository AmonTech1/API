// middleware/apikey.js
const { findByApikey } = require('../db/users');
const { parseCookies } = require('../utils/cookies');

function extractApiKey(req) {
  if (req.query && req.query.apikey) return String(req.query.apikey);
  if (req.headers && req.headers['x-api-key']) return String(req.headers['x-api-key']);
  if (req.body && req.body.apikey) return String(req.body.apikey);
  const cookies = parseCookies(req);
  if (cookies.apikey) return cookies.apikey;
  return null;
}

async function requireApiKey(req, res, next) {
  try {
    const key = extractApiKey(req);
    if (!key) {
      return res.status(401).json({
        status: false,
        error: 'Missing apikey. Pass it as ?apikey=... or log in with GitHub to get one.',
      });
    }

    const user = await findByApikey(key);
    if (!user) {
      return res.status(403).json({ status: false, error: 'Invalid apikey.' });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { requireApiKey, extractApiKey };
