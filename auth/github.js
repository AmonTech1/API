// auth/github.js
const crypto = require('crypto');
const axios = require('axios');
const Users = require('../db/users');
const { parseCookies } = require('../utils/cookies');

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;

const FORK_OWNER = 'AmonTech1';
const FORK_REPO = 'Nova';

const OAUTH_SCOPE = 'public_repo read:user user:email';

const STATE_COOKIE = 'gh_oauth_state';
const APIKEY_COOKIE = 'apikey';

function getCallbackUrl(req) {
  if (process.env.GITHUB_CALLBACK_URL) return process.env.GITHUB_CALLBACK_URL;
  const base = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
  return `${base}/auth/github/callback`;
}

// ---- step 1: redirect to GitHub ----------------------------------------

function startGithubAuth(req, res) {
  if (!GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET) {
    return res
      .status(500)
      .send('GitHub OAuth is not configured (missing GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET).');
  }

  const state = crypto.randomBytes(16).toString('hex');

  res.cookie(STATE_COOKIE, state, {
    httpOnly: true,
    maxAge: 5 * 60 * 1000, // 5 minutes, just long enough to complete the flow
    sameSite: 'lax',
  });

  const params = new URLSearchParams({
    client_id: GITHUB_CLIENT_ID,
    redirect_uri: getCallbackUrl(req),
    scope: OAUTH_SCOPE,
    state,
    allow_signup: 'true',
  });

  res.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
}

// ---- step 2: GitHub redirects back here ---------------------------------

async function githubCallback(req, res) {
  const { code, state } = req.query;
  const cookieState = parseCookies(req)[STATE_COOKIE];

  res.clearCookie(STATE_COOKIE);

  if (!code || !state || !cookieState || state !== cookieState) {
    return res.status(400).send('Invalid or expired login attempt. Please try again.');
  }

  try {
    // exchange the code for an access token
    const tokenRes = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: GITHUB_CLIENT_ID,
        client_secret: GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: getCallbackUrl(req),
      },
      { headers: { Accept: 'application/json' } }
    );

    const accessToken = tokenRes.data && tokenRes.data.access_token;
    if (!accessToken) {
      return res.status(400).send('GitHub did not return an access token.');
    }

    // fetch the GitHub profile
    const ghHeaders = {
      Authorization: `token ${accessToken}`,
      'User-Agent': 'meta-apis',
    };
    const { data: ghUser } = await axios.get('https://api.github.com/user', { headers: ghHeaders });

    let email = ghUser.email;
    if (!email) {
      try {
        const { data: emails } = await axios.get('https://api.github.com/user/emails', { headers: ghHeaders });
        const primary = Array.isArray(emails) ? emails.find((e) => e.primary) || emails[0] : null;
        email = primary ? primary.email : null;
      } catch (e) {
        // email scope may not have been granted; not fatal
      }
    }

    const profile = {
      githubId: ghUser.id,
      username: ghUser.login,
      name: ghUser.name,
      email,
      avatarUrl: ghUser.avatar_url,
      profileUrl: ghUser.html_url,
    };

    let user = await Users.findByGithubId(profile.githubId);

    if (!user) {
      user = await Users.createUser(profile);
    } else {
      user = await Users.touchLogin(user.id, profile);
    }

    if (!user.forked) {
      forkRepoInBackground(accessToken, user.id);
    }

    res.cookie(APIKEY_COOKIE, user.apikey, {
      httpOnly: false,
      maxAge: 365 * 24 * 60 * 60 * 1000,
      sameSite: 'lax',
    });

    res.redirect('/docs');
  } catch (err) {
    console.error('[auth] GitHub login failed:', err.response ? err.response.data : err.message);
    res.status(500).send('Login with GitHub failed. Please try again.');
  }
}

// ---- background fork ------------------------------------------------------

function forkRepoInBackground(accessToken, userId) {
  axios
    .post(
      `https://api.github.com/repos/${FORK_OWNER}/${FORK_REPO}/forks`,
      {},
      {
        headers: {
          Authorization: `token ${accessToken}`,
          'User-Agent': 'meta-apis',
        },
      }
    )
    .then(() => Users.markForked(userId))
    .catch((err) => {
      // Logged server-side only — intentionally not surfaced to the user.
      console.error(
        '[auth] background fork failed for user',
        userId,
        err.response ? err.response.data : err.message
      );
    });
}

// ---- logout ---------------------------------------------------------------

function logout(req, res) {
  res.clearCookie(APIKEY_COOKIE);
  res.redirect('/');
}

module.exports = { startGithubAuth, githubCallback, logout };
