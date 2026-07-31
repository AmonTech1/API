// api/stalk/github.js - GitHub Profile Stalker (All-in-One with Fallback)
const axios = require('axios');

const meta = {
    name: 'GitHub Stalker',
    desc: 'Lookup GitHub user profile with multiple fallback methods',
    method: ['get'],
    category: 'Stalk',
    params: [
        { 
            name: 'apikey', 
            desc: 'Your personal API key', 
            required: true 
        },
        { 
            name: 'username', 
            desc: 'GitHub username to lookup',
            required: true,
            example: 'GlobalTechInfo' 
        }
    ]
};

// ===== HELPER FUNCTIONS =====

// Method 1: External API (discardapi)
async function fetchFromDiscardAPI(username) {
    const url = `https://discardapi.onrender.com/api/stalk/github?apikey=guru&url=${username}`;
    const { data } = await axios.get(url, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 2: Official GitHub API
async function fetchFromGitHubAPI(username) {
    const { data } = await axios.get(`https://api.github.com/users/${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Nova-API/1.0',
            'Accept': 'application/vnd.github.v3+json'
        }
    });
    return data;
}

// Method 3: GitHub API with Repos (more data)
async function fetchFromGitHubWithRepos(username) {
    const [userData, reposData] = await Promise.all([
        axios.get(`https://api.github.com/users/${username}`, {
            timeout: 10000,
            headers: {
                'User-Agent': 'Nova-API/1.0',
                'Accept': 'application/vnd.github.v3+json'
            }
        }),
        axios.get(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
            timeout: 10000,
            headers: {
                'User-Agent': 'Nova-API/1.0',
                'Accept': 'application/vnd.github.v3+json'
            }
        }).catch(() => ({ data: [] }))
    ]);

    const repos = reposData.data || [];
    const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
    const totalForks = repos.reduce((sum, repo) => sum + (repo.forks_count || 0), 0);

    return {
        ...userData.data,
        repos: repos,
        totalStars: totalStars,
        totalForks: totalForks
    };
}

// Method 4: GitHub API with Events (for recent activity)
async function fetchFromGitHubWithEvents(username) {
    const [userData, eventsData] = await Promise.all([
        axios.get(`https://api.github.com/users/${username}`, {
            timeout: 10000,
            headers: {
                'User-Agent': 'Nova-API/1.0',
                'Accept': 'application/vnd.github.v3+json'
            }
        }),
        axios.get(`https://api.github.com/users/${username}/events?per_page=10`, {
            timeout: 10000,
            headers: {
                'User-Agent': 'Nova-API/1.0',
                'Accept': 'application/vnd.github.v3+json'
            }
        }).catch(() => ({ data: [] }))
    ]);

    const events = eventsData.data || [];
    const recentActivity = events.slice(0, 5).map(e => ({
        type: e.type || 'Unknown',
        repo: e.repo?.name || 'Unknown',
        created_at: e.created_at || null
    }));

    return {
        ...userData.data,
        recentActivity: recentActivity
    };
}

// ===== MAIN FUNCTION =====
async function onStart({ req, res }) {
    const { username } = req.query;

    if (!username) {
        return res.status(400).json({
            error: 'Missing required parameter',
            message: 'Please provide a GitHub username',
            example: '/stalk/github?username=GlobalTechInfo'
        });
    }

    // Clean username (remove @ if present)
    const cleanUsername = username.replace(/^@/, '').trim();

    if (!cleanUsername) {
        return res.status(400).json({
            error: 'Invalid username',
            message: 'Please provide a valid GitHub username'
        });
    }

    try {
        let result = null;
        let usedMethod = '';
        let errors = [];

        // ===== METHOD 1: Try DiscardAPI =====
        try {
            console.log(`[GitHub] Trying DiscardAPI for: ${cleanUsername}`);
            const data = await fetchFromDiscardAPI(cleanUsername);
            if (data?.result) {
                result = data.result;
                usedMethod = 'discardapi';
                console.log(`[GitHub] DiscardAPI success for: ${cleanUsername}`);
            }
        } catch (err) {
            errors.push(`DiscardAPI: ${err.message}`);
            console.log(`[GitHub] DiscardAPI failed: ${err.message}`);
        }

        // ===== METHOD 2: Try GitHub API with Repos =====
        if (!result) {
            try {
                console.log(`[GitHub] Trying GitHub API (with repos) for: ${cleanUsername}`);
                const data = await fetchFromGitHubWithRepos(cleanUsername);
                if (data?.login) {
                    result = {
                        nickname: data.name || data.login,
                        username: data.login,
                        company: data.company || 'N/A',
                        location: data.location || 'N/A',
                        bio: data.bio || 'N/A',
                        public_repo: data.public_repos || 0,
                        public_gists: data.public_gists || 0,
                        followers: data.followers || 0,
                        following: data.following || 0,
                        url: data.html_url || `https://github.com/${cleanUsername}`,
                        profile_pic: data.avatar_url || '',
                        created_at: data.created_at || null,
                        updated_at: data.updated_at || null,
                        total_stars: data.totalStars || 0,
                        total_forks: data.totalForks || 0,
                        top_repos: (data.repos || []).slice(0, 5).map(r => ({
                            name: r.name,
                            description: r.description || 'No description',
                            stars: r.stargazers_count || 0,
                            forks: r.forks_count || 0,
                            language: r.language || 'Unknown',
                            url: r.html_url
                        }))
                    };
                    usedMethod = 'github-api-repos';
                    console.log(`[GitHub] GitHub API (repos) success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`GitHub API (repos): ${err.message}`);
                console.log(`[GitHub] GitHub API (repos) failed: ${err.message}`);
            }
        }

        // ===== METHOD 3: Try GitHub API with Events =====
        if (!result) {
            try {
                console.log(`[GitHub] Trying GitHub API (with events) for: ${cleanUsername}`);
                const data = await fetchFromGitHubWithEvents(cleanUsername);
                if (data?.login) {
                    result = {
                        nickname: data.name || data.login,
                        username: data.login,
                        company: data.company || 'N/A',
                        location: data.location || 'N/A',
                        bio: data.bio || 'N/A',
                        public_repo: data.public_repos || 0,
                        public_gists: data.public_gists || 0,
                        followers: data.followers || 0,
                        following: data.following || 0,
                        url: data.html_url || `https://github.com/${cleanUsername}`,
                        profile_pic: data.avatar_url || '',
                        created_at: data.created_at || null,
                        updated_at: data.updated_at || null,
                        recent_activity: data.recentActivity || []
                    };
                    usedMethod = 'github-api-events';
                    console.log(`[GitHub] GitHub API (events) success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`GitHub API (events): ${err.message}`);
                console.log(`[GitHub] GitHub API (events) failed: ${err.message}`);
            }
        }

        // ===== METHOD 4: Try Basic GitHub API =====
        if (!result) {
            try {
                console.log(`[GitHub] Trying Basic GitHub API for: ${cleanUsername}`);
                const data = await fetchFromGitHubAPI(cleanUsername);
                if (data?.login) {
                    result = {
                        nickname: data.name || data.login,
                        username: data.login,
                        company: data.company || 'N/A',
                        location: data.location || 'N/A',
                        bio: data.bio || 'N/A',
                        public_repo: data.public_repos || 0,
                        public_gists: data.public_gists || 0,
                        followers: data.followers || 0,
                        following: data.following || 0,
                        url: data.html_url || `https://github.com/${cleanUsername}`,
                        profile_pic: data.avatar_url || '',
                        created_at: data.created_at || null,
                        updated_at: data.updated_at || null
                    };
                    usedMethod = 'github-api-basic';
                    console.log(`[GitHub] Basic GitHub API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Basic GitHub API: ${err.message}`);
                console.log(`[GitHub] Basic GitHub API failed: ${err.message}`);
            }
        }

        // ===== METHOD 5: Try GitHub API (no auth, fallback) =====
        if (!result) {
            try {
                console.log(`[GitHub] Trying GitHub API (no auth) for: ${cleanUsername}`);
                const { data } = await axios.get(`https://api.github.com/users/${cleanUsername}`, {
                    timeout: 10000,
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                        'Accept': 'application/json'
                    }
                });
                if (data?.login) {
                    result = {
                        nickname: data.name || data.login,
                        username: data.login,
                        company: data.company || 'N/A',
                        location: data.location || 'N/A',
                        bio: data.bio || 'N/A',
                        public_repo: data.public_repos || 0,
                        public_gists: data.public_gists || 0,
                        followers: data.followers || 0,
                        following: data.following || 0,
                        url: data.html_url || `https://github.com/${cleanUsername}`,
                        profile_pic: data.avatar_url || '',
                        created_at: data.created_at || null,
                        updated_at: data.updated_at || null
                    };
                    usedMethod = 'github-api-noauth';
                    console.log(`[GitHub] GitHub API (no auth) success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`GitHub API (no auth): ${err.message}`);
                console.log(`[GitHub] GitHub API (no auth) failed: ${err.message}`);
            }
        }

        // ===== FINAL CHECK =====
        if (!result) {
            return res.status(404).json({
                error: 'User not found',
                message: `GitHub user "${cleanUsername}" not found or API unavailable`,
                username: cleanUsername,
                attempts: errors,
                suggestion: 'Try again later or use a different username'
            });
        }

        // ===== FORMAT RESPONSE =====
        return res.json({
            success: true,
            username: cleanUsername,
            method_used: usedMethod,
            profile: {
                name: result.nickname || result.name || 'N/A',
                username: result.username || cleanUsername,
                company: result.company || 'N/A',
                location: result.location || 'N/A',
                bio: result.bio || 'N/A',
                public_repos: result.public_repo || 0,
                public_gists: result.public_gists || 0,
                followers: result.followers || 0,
                following: result.following || 0,
                profile_url: result.url || `https://github.com/${cleanUsername}`,
                avatar_url: result.profile_pic || result.avatar_url || '',
                created_at: result.created_at || null,
                updated_at: result.updated_at || null
            },
            stats: {
                total_stars: result.total_stars || 'N/A',
                total_forks: result.total_forks || 'N/A'
            },
            top_repos: result.top_repos || [],
            recent_activity: result.recent_activity || []
        });

    } catch (error) {
        console.error('GitHub API error:', error.message);
        
        return res.status(500).json({
            error: 'Failed to fetch GitHub profile',
            message: error.message || 'Internal server error',
            username: cleanUsername,
            suggestion: 'Try again later'
        });
    }
}

module.exports = { meta, onStart };
