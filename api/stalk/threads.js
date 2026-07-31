// api/stalk/threads.js - Threads Profile Stalker (All-in-One with Fallback)
const axios = require('axios');

const meta = {
    name: 'Threads Stalker',
    desc: 'Lookup Threads user profile with multiple fallback methods',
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
            desc: 'Threads username to lookup',
            required: true,
            example: 'google' 
        }
    ]
};

// ===== HELPER FUNCTIONS =====

// Method 1: DiscardAPI (onrender.com)
async function fetchFromDiscardRenderAPI(username) {
    const { data } = await axios.get('https://discardapi.onrender.com/api/stalk/threads', {
        params: { apikey: 'guru', url: username },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 2: DiscardAPI (dpdns.org)
async function fetchFromDiscardDPDNSAPI(username) {
    const { data } = await axios.get('https://discardapi.dpdns.org/api/stalk/threads', {
        params: { apikey: 'guru', username },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 3: Threads API via threads.net (public data)
async function fetchFromThreadsAPI(username) {
    const { data } = await axios.get(`https://www.threads.net/api/v1/users/${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json'
        }
    });
    return data;
}

// Method 4: Threads API via threads.social (alternative)
async function fetchFromThreadsSocial(username) {
    const { data } = await axios.get(`https://threads.social/api/profile/${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json'
        }
    });
    return data;
}

// Method 5: Threads API via publer (alternative)
async function fetchFromPublerAPI(username) {
    const { data } = await axios.get(`https://api.publer.io/threads/profile/${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json'
        }
    });
    return data;
}

// Method 6: Instagram API (Threads is linked to Instagram)
async function fetchFromInstagramAPI(username) {
    // Threads profiles often have the same username as Instagram
    const { data } = await axios.get(`https://www.instagram.com/api/v1/users/web_profile_info/?username=${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        }
    });
    return data;
}

// ===== MAIN FUNCTION =====
async function onStart({ req, res }) {
    const { username } = req.query;

    if (!username) {
        return res.status(400).json({
            error: 'Missing required parameter',
            message: 'Please provide a Threads username',
            example: '/stalk/threads?username=google'
        });
    }

    // Clean username (remove @ if present)
    const cleanUsername = username.replace(/^@/, '').trim();

    if (!cleanUsername) {
        return res.status(400).json({
            error: 'Invalid username',
            message: 'Please provide a valid Threads username'
        });
    }

    try {
        let result = null;
        let usedMethod = '';
        let errors = [];
        let rawData = null;

        // ===== METHOD 1: Try DiscardAPI (onrender.com) =====
        try {
            console.log(`[Threads] Trying DiscardAPI (onrender) for: ${cleanUsername}`);
            const data = await fetchFromDiscardRenderAPI(cleanUsername);
            if (data?.result) {
                result = data.result;
                rawData = data;
                usedMethod = 'discardapi-onrender';
                console.log(`[Threads] DiscardAPI (onrender) success for: ${cleanUsername}`);
            }
        } catch (err) {
            errors.push(`DiscardAPI (onrender): ${err.message}`);
            console.log(`[Threads] DiscardAPI (onrender) failed: ${err.message}`);
        }

        // ===== METHOD 2: Try DiscardAPI (dpdns.org) =====
        if (!result) {
            try {
                console.log(`[Threads] Trying DiscardAPI (dpdns) for: ${cleanUsername}`);
                const data = await fetchFromDiscardDPDNSAPI(cleanUsername);
                if (data?.result) {
                    result = data.result;
                    rawData = data;
                    usedMethod = 'discardapi-dpdns';
                    console.log(`[Threads] DiscardAPI (dpdns) success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`DiscardAPI (dpdns): ${err.message}`);
                console.log(`[Threads] DiscardAPI (dpdns) failed: ${err.message}`);
            }
        }

        // ===== METHOD 3: Try Threads.net API =====
        if (!result) {
            try {
                console.log(`[Threads] Trying Threads.net API for: ${cleanUsername}`);
                const data = await fetchFromThreadsAPI(cleanUsername);
                if (data?.data) {
                    const user = data.data;
                    result = {
                        name: user.full_name || user.name || 'N/A',
                        username: user.username || cleanUsername,
                        bio: user.bio || user.description || 'N/A',
                        is_verified: user.is_verified || false,
                        hd_profile_picture: user.hd_profile_pic_url || user.profile_pic_url || '',
                        profile_picture: user.profile_pic_url || '',
                        followers: user.follower_count || 0,
                        following: user.following_count || 0,
                        posts: user.media_count || 0,
                        links: user.bio_links || user.links || []
                    };
                    usedMethod = 'threads-net';
                    console.log(`[Threads] Threads.net API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Threads.net: ${err.message}`);
                console.log(`[Threads] Threads.net API failed: ${err.message}`);
            }
        }

        // ===== METHOD 4: Try Threads.social API =====
        if (!result) {
            try {
                console.log(`[Threads] Trying Threads.social API for: ${cleanUsername}`);
                const data = await fetchFromThreadsSocial(cleanUsername);
                if (data?.data) {
                    const user = data.data;
                    result = {
                        name: user.display_name || user.name || 'N/A',
                        username: user.username || cleanUsername,
                        bio: user.bio || 'N/A',
                        is_verified: user.verified || false,
                        hd_profile_picture: user.avatar_hd || user.avatar || '',
                        profile_picture: user.avatar || '',
                        followers: user.follower_count || 0,
                        following: user.following_count || 0,
                        posts: user.post_count || 0,
                        links: user.links || []
                    };
                    usedMethod = 'threads-social';
                    console.log(`[Threads] Threads.social API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Threads.social: ${err.message}`);
                console.log(`[Threads] Threads.social API failed: ${err.message}`);
            }
        }

        // ===== METHOD 5: Try Publer API =====
        if (!result) {
            try {
                console.log(`[Threads] Trying Publer API for: ${cleanUsername}`);
                const data = await fetchFromPublerAPI(cleanUsername);
                if (data?.data) {
                    const user = data.data;
                    result = {
                        name: user.name || 'N/A',
                        username: user.username || cleanUsername,
                        bio: user.bio || 'N/A',
                        is_verified: user.verified || false,
                        hd_profile_picture: user.profile_picture || '',
                        profile_picture: user.profile_picture || '',
                        followers: user.followers || 0,
                        following: user.following || 0,
                        posts: user.posts || 0,
                        links: user.links || []
                    };
                    usedMethod = 'publer-api';
                    console.log(`[Threads] Publer API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Publer API: ${err.message}`);
                console.log(`[Threads] Publer API failed: ${err.message}`);
            }
        }

        // ===== METHOD 6: Try Instagram API (as fallback) =====
        if (!result) {
            try {
                console.log(`[Threads] Trying Instagram API (fallback) for: ${cleanUsername}`);
                const data = await fetchFromInstagramAPI(cleanUsername);
                if (data?.user) {
                    const user = data.user;
                    result = {
                        name: user.full_name || 'N/A',
                        username: user.username || cleanUsername,
                        bio: user.biography || 'N/A',
                        is_verified: user.is_verified || false,
                        hd_profile_picture: user.hd_profile_pic_url_info?.url || user.profile_pic_url_hd || '',
                        profile_picture: user.profile_pic_url || '',
                        followers: user.follower_count || 0,
                        following: user.following_count || 0,
                        posts: user.media_count || 0,
                        links: user.external_url ? [user.external_url] : [],
                        note: 'Data from Instagram (Threads linked account)'
                    };
                    usedMethod = 'instagram-fallback';
                    console.log(`[Threads] Instagram API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Instagram fallback: ${err.message}`);
                console.log(`[Threads] Instagram API failed: ${err.message}`);
            }
        }

        // ===== FINAL CHECK =====
        if (!result) {
            return res.status(404).json({
                error: 'User not found',
                message: `Threads user "${cleanUsername}" not found or API unavailable`,
                username: cleanUsername,
                attempts: errors,
                suggestion: 'Try again later or use a different username'
            });
        }

        // ===== FORMAT RESPONSE =====
        const profileImage = result.hd_profile_picture || result.profile_picture || '';
        const verifiedMark = result.is_verified ? '✅ Verified' : '';
        const linksArray = result.links || [];
        const linksText = linksArray.length > 0 ? linksArray.join('\n') : 'N/A';

        return res.json({
            success: true,
            username: cleanUsername,
            method_used: usedMethod,
            profile: {
                name: result.name || 'N/A',
                username: result.username || cleanUsername,
                bio: result.bio || 'N/A',
                is_verified: result.is_verified || false,
                verified_mark: verifiedMark,
                profile_image: profileImage,
                profile_url: `https://threads.net/@${result.username || cleanUsername}`,
                links: linksArray
            },
            stats: {
                followers: result.followers || 0,
                following: result.following || 0,
                posts: result.posts || 0
            },
            note: result.note || null
        });

    } catch (error) {
        console.error('Threads API error:', error.message);
        
        return res.status(500).json({
            error: 'Failed to fetch Threads profile',
            message: error.message || 'Internal server error',
            username: cleanUsername,
            suggestion: 'Try again later'
        });
    }
}

module.exports = { meta, onStart };
