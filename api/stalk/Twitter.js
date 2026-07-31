// api/stalk/twitter.js - Twitter/X Profile Stalker (All-in-One with Fallback)
const axios = require('axios');

const meta = {
    name: 'Twitter/X Stalker',
    desc: 'Lookup Twitter/X user profile with multiple fallback methods',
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
            desc: 'Twitter/X username to lookup',
            required: true,
            example: 'HarmeetSinghPk' 
        }
    ]
};

// ===== HELPER FUNCTIONS =====

// Method 1: DiscardAPI (dpdns.org)
async function fetchFromDiscardAPI(username) {
    const { data } = await axios.get('https://discardapi.dpdns.org/api/stalk/twitter', {
        params: { apikey: 'guru', username },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 2: Alternative API (discardapi.onrender.com)
async function fetchFromDiscardRenderAPI(username) {
    const { data } = await axios.get('https://discardapi.onrender.com/api/stalk/twitter', {
        params: { apikey: 'guru', username },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 3: nux-api (alternative)
async function fetchFromNuxAPI(username) {
    const { data } = await axios.get(`https://nux-api.com/api/twitter/profile?username=${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 4: Twitter API via api.twi (alternative)
async function fetchFromTwiAPI(username) {
    const { data } = await axios.get(`https://api.twi.workers.dev/profile/${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 5: Twitter API via vxtwitter (alternative)
async function fetchFromVxTwitter(username) {
    const { data } = await axios.get(`https://api.vxtwitter.com/${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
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
            message: 'Please provide a Twitter/X username',
            example: '/stalk/twitter?username=HarmeetSinghPk'
        });
    }

    // Clean username (remove @ if present)
    const cleanUsername = username.replace(/^@/, '').trim();

    if (!cleanUsername) {
        return res.status(400).json({
            error: 'Invalid username',
            message: 'Please provide a valid Twitter/X username'
        });
    }

    try {
        let result = null;
        let usedMethod = '';
        let errors = [];
        let rawData = null;

        // ===== METHOD 1: Try DiscardAPI (dpdns.org) =====
        try {
            console.log(`[Twitter] Trying DiscardAPI (dpdns) for: ${cleanUsername}`);
            const data = await fetchFromDiscardAPI(cleanUsername);
            if (data?.result) {
                result = data.result;
                rawData = data;
                usedMethod = 'discardapi-dpdns';
                console.log(`[Twitter] DiscardAPI (dpdns) success for: ${cleanUsername}`);
            }
        } catch (err) {
            errors.push(`DiscardAPI (dpdns): ${err.message}`);
            console.log(`[Twitter] DiscardAPI (dpdns) failed: ${err.message}`);
        }

        // ===== METHOD 2: Try DiscardAPI (onrender.com) =====
        if (!result) {
            try {
                console.log(`[Twitter] Trying DiscardAPI (onrender) for: ${cleanUsername}`);
                const data = await fetchFromDiscardRenderAPI(cleanUsername);
                if (data?.result) {
                    result = data.result;
                    rawData = data;
                    usedMethod = 'discardapi-onrender';
                    console.log(`[Twitter] DiscardAPI (onrender) success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`DiscardAPI (onrender): ${err.message}`);
                console.log(`[Twitter] DiscardAPI (onrender) failed: ${err.message}`);
            }
        }

        // ===== METHOD 3: Try Nux-API =====
        if (!result) {
            try {
                console.log(`[Twitter] Trying Nux-API for: ${cleanUsername}`);
                const data = await fetchFromNuxAPI(cleanUsername);
                if (data?.data) {
                    const user = data.data;
                    result = {
                        name: user.name || 'N/A',
                        username: user.username || cleanUsername,
                        description: user.bio || 'N/A',
                        location: user.location || 'N/A',
                        created_at: user.created_at || null,
                        verified: user.verified || false,
                        stats: {
                            followers: user.followers_count || 0,
                            following: user.following_count || 0,
                            likes: user.likes_count || 0,
                            tweets: user.tweet_count || 0,
                            media: 0
                        },
                        profile: {
                            image: user.avatar_url || '',
                            banner: user.banner_url || ''
                        }
                    };
                    usedMethod = 'nux-api';
                    console.log(`[Twitter] Nux-API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Nux-API: ${err.message}`);
                console.log(`[Twitter] Nux-API failed: ${err.message}`);
            }
        }

        // ===== METHOD 4: Try Twi API =====
        if (!result) {
            try {
                console.log(`[Twitter] Trying Twi API for: ${cleanUsername}`);
                const data = await fetchFromTwiAPI(cleanUsername);
                if (data?.data) {
                    const user = data.data;
                    result = {
                        name: user.name || 'N/A',
                        username: user.username || cleanUsername,
                        description: user.bio || 'N/A',
                        location: user.location || 'N/A',
                        created_at: user.created_at || null,
                        verified: user.verified || false,
                        stats: {
                            followers: user.followers_count || 0,
                            following: user.following_count || 0,
                            likes: user.likes_count || 0,
                            tweets: user.tweet_count || 0,
                            media: 0
                        },
                        profile: {
                            image: user.profile_image || user.avatar_url || '',
                            banner: user.banner_image || user.banner_url || ''
                        }
                    };
                    usedMethod = 'twi-api';
                    console.log(`[Twitter] Twi API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Twi API: ${err.message}`);
                console.log(`[Twitter] Twi API failed: ${err.message}`);
            }
        }

        // ===== METHOD 5: Try VxTwitter =====
        if (!result) {
            try {
                console.log(`[Twitter] Trying VxTwitter for: ${cleanUsername}`);
                const data = await fetchFromVxTwitter(cleanUsername);
                if (data?.username) {
                    result = {
                        name: data.name || 'N/A',
                        username: data.username || cleanUsername,
                        description: data.description || 'N/A',
                        location: data.location || 'N/A',
                        created_at: data.created_at || null,
                        verified: data.verified || false,
                        stats: {
                            followers: data.followers || 0,
                            following: data.following || 0,
                            likes: data.likes || 0,
                            tweets: data.tweets || 0,
                            media: 0
                        },
                        profile: {
                            image: data.avatar || data.profile_image || '',
                            banner: data.banner || data.banner_image || ''
                        }
                    };
                    usedMethod = 'vxtwitter';
                    console.log(`[Twitter] VxTwitter success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`VxTwitter: ${err.message}`);
                console.log(`[Twitter] VxTwitter failed: ${err.message}`);
            }
        }

        // ===== FINAL CHECK =====
        if (!result) {
            return res.status(404).json({
                error: 'User not found',
                message: `Twitter/X user "${cleanUsername}" not found or API unavailable`,
                username: cleanUsername,
                attempts: errors,
                suggestion: 'Try again later or use a different username'
            });
        }

        // ===== FORMAT RESPONSE =====
        const verifiedMark = result.verified ? '✅ Verified' : '';
        const profileImage = result.profile?.image || '';
        const bannerImage = result.profile?.banner || '';

        return res.json({
            success: true,
            username: cleanUsername,
            method_used: usedMethod,
            profile: {
                name: result.name || 'N/A',
                username: result.username || cleanUsername,
                description: result.description || 'N/A',
                location: result.location || 'N/A',
                joined: result.created_at || null,
                verified: result.verified || false,
                verified_mark: verifiedMark,
                profile_image: profileImage,
                banner_image: bannerImage,
                profile_url: `https://twitter.com/${result.username || cleanUsername}`
            },
            stats: {
                followers: result.stats?.followers || 0,
                following: result.stats?.following || 0,
                likes: result.stats?.likes || 0,
                tweets: result.stats?.tweets || 0,
                media: result.stats?.media || 0,
                listed_count: result.stats?.listed_count || 0
            }
        });

    } catch (error) {
        console.error('Twitter API error:', error.message);
        
        return res.status(500).json({
            error: 'Failed to fetch Twitter/X profile',
            message: error.message || 'Internal server error',
            username: cleanUsername,
            suggestion: 'Try again later'
        });
    }
}

module.exports = { meta, onStart };
