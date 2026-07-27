// db/users.js
const crypto = require('crypto');
const { query } = require('./pool');

// ---- schema -----------------------------------------------------------

async function ensureSchema() {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id             SERIAL PRIMARY KEY,
      github_id      BIGINT UNIQUE NOT NULL,
      username       TEXT NOT NULL,
      name           TEXT,
      email          TEXT,
      avatar_url     TEXT,
      profile_url    TEXT,
      apikey         TEXT UNIQUE NOT NULL,
      forked         BOOLEAN NOT NULL DEFAULT FALSE,
      created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
      last_login_at  TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await query(`CREATE INDEX IF NOT EXISTS idx_users_apikey ON users (apikey);`);
}


function generateApiKeyCandidate() {
  const n = crypto.randomInt(0, 1000000); // 0 - 999999
  return `nova_${String(n).padStart(6, '0')}`;
}

// ---- queries ------------------------------------------------------------

async function findByGithubId(githubId) {
  const { rows } = await query('SELECT * FROM users WHERE github_id = $1', [githubId]);
  return rows[0] || null;
}

async function findByApikey(apikey) {
  if (!apikey) return null;
  const { rows } = await query('SELECT * FROM users WHERE apikey = $1', [apikey]);
  return rows[0] || null;
}

// Creates a new user row, retrying the apikey a few times on the (rare)
// chance of a collision in the 6-digit keyspace.
async function createUser(profile) {
  const { githubId, username, name, email, avatarUrl, profileUrl } = profile;

  for (let attempt = 0; attempt < 5; attempt++) {
    const apikey = generateApiKeyCandidate();
    try {
      const { rows } = await query(
        `INSERT INTO users (github_id, username, name, email, avatar_url, profile_url, apikey)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [githubId, username, name || null, email || null, avatarUrl || null, profileUrl || null, apikey]
      );
      return rows[0];
    } catch (err) {
      // 23505 = unique_violation. Could be the apikey or (in a race) the github_id.
      if (err.code === '23505' && err.constraint && err.constraint.includes('apikey')) {
        continue; // try again with a new random key
      }
      throw err;
    }
  }
  throw new Error('Could not generate a unique API key after several attempts');
}

async function touchLogin(id, profile = {}) {
  const { username, name, email, avatarUrl, profileUrl } = profile;
  const { rows } = await query(
    `UPDATE users
     SET last_login_at = now(),
         username = COALESCE($2, username),
         name = COALESCE($3, name),
         email = COALESCE($4, email),
         avatar_url = COALESCE($5, avatar_url),
         profile_url = COALESCE($6, profile_url)
     WHERE id = $1
     RETURNING *`,
    [id, username || null, name || null, email || null, avatarUrl || null, profileUrl || null]
  );
  return rows[0];
}

async function markForked(id) {
  await query('UPDATE users SET forked = TRUE WHERE id = $1', [id]);
}

module.exports = {
  ensureSchema,
  findByGithubId,
  findByApikey,
  createUser,
  touchLogin,
  markForked,
};
