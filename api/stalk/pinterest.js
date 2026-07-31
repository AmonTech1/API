// api/stalk/pinterest.js - Pinterest Profile Stalker (All-in-One with Fallback)
const axios = require('axios');

const meta = {
    name: 'Pinterest Stalker',
    desc: 'Lookup Pinterest user profile with multiple fallback methods',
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
            desc: 'Pinterest username to lookup',
            required: true,
            example: 'anti_establishment' 
        }
    ]
};

// ===== HELPER FUNCTIONS =====

// Method 1: DiscardAPI (dpdns.org)
async function fetchFromDiscardAPI(username) {
    const { data } = await axios.get('https://discardapi.dpdns.org/api/stalk/pinterest', {
        params: { apikey: 'guru', username },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 2: DiscardAPI (onrender.com)
async function fetchFromDiscardRenderAPI(username) {
    const { data } = await axios.get('https://discardapi.onrender.com/api/stalk/pinterest', {
        params: { apikey: 'guru', username },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 3: Pinterest API via pin.it (unofficial)
async function fetchFromPinItAPI(username) {
    const { data } = await axios.get(`https://pin.it/api/v1/users/${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json'
        }
    });
    return data;
}

// Method 4: Pinterest API via pinterest.com (public data)
async function fetchFromPinterestAPI(username) {
    // Try to get data from Pinterest's public API
    const { data } = await axios.get(`https://www.pinterest.com/resource/UserResource/get/`, {
        params: {
            source_url: `/api/v1/users/${username}`,
            data: JSON.stringify({
                options: {
                    username: username,
                    field_set_key: 'profile'
                },
                context: {}
            })
        },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json',
            'Accept-Language': 'en-US,en;q=0.9'
        }
    });
    return data;
}

// Method 5: Alternative Pinterest API
async function fetchFromAltPinterestAPI(username) {
    const { data } = await axios.get(`https://api.pinterest.com/v1/users/${username}/`, {
        params: {
            fields: 'first_name,last_name,username,bio,counts,image,url,website'
        },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json'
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
            message: 'Please provide a Pinterest username',
            example: '/stalk/pinterest?username=anti_establishment'
        });
    }

    // Clean username (remove @ if present)
    const cleanUsername = username.replace(/^@/, '').trim();

    if (!cleanUsername) {
        return res.status(400).json({
            error: 'Invalid username',
            message: 'Please provide a valid Pinterest username'
        });
    }

    try {
        let result = null;
        let usedMethod = '';
        let errors = [];

        // ===== METHOD 1: Try DiscardAPI (dpdns.org) =====
        try {
            console.log(`[Pinterest] Trying DiscardAPI (dpdns) for: ${cleanUsername}`);
            const data = await fetchFromDiscardAPI(cleanUsername);
            if (data?.result) {
                result = data.result;
                usedMethod = 'discardapi-dpdns';
                console.log(`[Pinterest] DiscardAPI (dpdns) success for: ${cleanUsername}`);
            }
        } catch (err) {
            errors.push(`DiscardAPI (dpdns): ${err.message}`);
            console.log(`[Pinterest] DiscardAPI (dpdns) failed: ${err.message}`);
        }

        // ===== METHOD 2: Try DiscardAPI (onrender.com) =====
        if (!result) {
            try {
                console.log(`[Pinterest] Trying DiscardAPI (onrender) for: ${cleanUsername}`);
                const data = await fetchFromDiscardRenderAPI(cleanUsername);
                if (data?.result) {
                    result = data.result;
                    usedMethod = 'discardapi-onrender';
                    console.log(`[Pinterest] DiscardAPI (onrender) success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`DiscardAPI (onrender): ${err.message}`);
                console.log(`[Pinterest] DiscardAPI (onrender) failed: ${err.message}`);
            }
        }

        // ===== METHOD 3: Try Pin.It API =====
        if (!result) {
            try {
                console.log(`[Pinterest] Trying Pin.It API for: ${cleanUsername}`);
                const data = await fetchFromPinItAPI(cleanUsername);
                if (data?.data) {
                    const user = data.data;
                    result = {
                        full_name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username,
                        username: user.username || cleanUsername,
                        bio: user.bio || 'N/A',
                        stats: {
                            boards: user.counts?.boards || 0,
                            followers: user.counts?.followers || 0,
                            following: user.counts?.following || 0,
                            likes: user.counts?.likes || 0,
                            pins: user.counts?.pins || 0,
                            saves: user.counts?.saves || 0
                        },
                        image: {
                            large: user.image?.large || user.image?.original || '',
                            original: user.image?.original || ''
                        },
                        profile_url: user.url || `https://www.pinterest.com/${cleanUsername}`,
                        website: user.website || 'N/A'
                    };
                    usedMethod = 'pinit-api';
                    console.log(`[Pinterest] Pin.It API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Pin.It API: ${err.message}`);
                console.log(`[Pinterest] Pin.It API failed: ${err.message}`);
            }
        }

        // ===== METHOD 4: Try Pinterest Public API =====
        if (!result) {
            try {
                console.log(`[Pinterest] Trying Pinterest Public API for: ${cleanUsername}`);
                const data = await fetchFromPinterestAPI(cleanUsername);
                if (data?.resource_response?.data) {
                    const user = data.resource_response.data;
                    result = {
                        full_name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username,
                        username: user.username || cleanUsername,
                        bio: user.bio || 'N/A',
                        stats: {
                            boards: user.counts?.boards || 0,
                            followers: user.counts?.followers || 0,
                            following: user.counts?.following || 0,
                            likes: user.counts?.likes || 0,
                            pins: user.counts?.pins || 0,
                            saves: user.counts?.saves || 0
                        },
                        image: {
                            large: user.image?.large || user.image?.original || '',
                            original: user.image?.original || ''
                        },
                        profile_url: user.url || `https://www.pinterest.com/${cleanUsername}`,
                        website: user.website || 'N/A'
                    };
                    usedMethod = 'pinterest-public';
                    console.log(`[Pinterest] Pinterest Public API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Pinterest Public: ${err.message}`);
                console.log(`[Pinterest] Pinterest Public API failed: ${err.message}`);
            }
        }

        // ===== METHOD 5: Try Alternative Pinterest API =====
        if (!result) {
            try {
                console.log(`[Pinterest] Trying Alternative Pinterest API for: ${cleanUsername}`);
                const data = await fetchFromAltPinterestAPI(cleanUsername);
                if (data?.data) {
                    const user = data.data;
                    result = {
                        full_name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username,
                        username: user.username || cleanUsername,
                        bio: user.bio || 'N/A',
                        stats: {
                            boards: user.counts?.boards || 0,
                            followers: user.counts?.followers || 0,
                            following: user.counts?.following || 0,
                            likes: user.counts?.likes || 0,
                            pins: user.counts?.pins || 0,
                            saves: user.counts?.saves || 0
                        },
                        image: {
                            large: user.image?.large || user.image?.original || '',
                            original: user.image?.original || ''
                        },
                        profile_url: user.url || `https://www.pinterest.com/${cleanUsername}`,
                        website: user.website || 'N/A'
                    };
                    usedMethod = 'pinterest-alt';
                    console.log(`[Pinterest] Alternative API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Alternative API: ${err.message}`);
                console.log(`[Pinterest] Alternative API failed: ${err.message}`);
            }
        }

        // ===== FINAL CHECK =====
        if (!result) {
            return res.status(404).json({
                error: 'User not found',
                message: `Pinterest user "${cleanUsername}" not found or API unavailable`,
                username: cleanUsername,
                attempts: errors,
                suggestion: 'Try again later or use a different username'
            });
        }

        // ===== FORMAT RESPONSE =====
        const profileImage = result.image?.large || result.image?.original || '';

        return res.json({
            success: true,
            username: cleanUsername,
            method_used: usedMethod,
            profile: {
                full_name: result.full_name || 'N/A',
                username: result.username || cleanUsername,
                bio: result.bio || 'N/A',
                profile_image: profileImage,
                profile_url: result.profile_url || `https://www.pinterest.com/${cleanUsername}`,
                website: result.website || 'N/A'
            },
            stats: {
                boards: result.stats?.boards || 0,
                followers: result.stats?.followers || 0,
                following: result.stats?.following || 0,
                likes: result.stats?.likes || 0,
                pins: result.stats?.pins || 0,
                saves: result.stats?.saves || 0
            }
        });

    } catch (error) {
        console.error('Pinterest API error:', error.message);
        
        return res.status(500).json({
            error: 'Failed to fetch Pinterest profile',
            message: error.message || 'Internal server error',
            username: cleanUsername,
            suggestion: 'Try again later'
        });
    }
}

module.exports = { meta, onStart };
