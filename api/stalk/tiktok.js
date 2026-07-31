// api/stalk/tiktok.js - TikTok Profile Stalker (All-in-One with Fallback)
const axios = require('axios');

const meta = {
    name: 'TikTok Stalker',
    desc: 'Lookup TikTok user profile with multiple fallback methods',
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
            desc: 'TikTok username to lookup',
            required: true,
            example: 'truepakistanofficial' 
        }
    ]
};

// ===== HELPER FUNCTIONS =====

// Method 1: DiscardAPI (dpdns.org)
async function fetchFromDiscardAPI(username) {
    const { data } = await axios.get('https://discardapi.dpdns.org/api/stalk/tiktok', {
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
    const { data } = await axios.get('https://discardapi.onrender.com/api/stalk/tiktok', {
        params: { apikey: 'guru', username },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 3: Nux-API
async function fetchFromNuxAPI(username) {
    const { data } = await axios.get(`https://nux-api.com/api/tiktok/profile?username=${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 4: TikTok API (via tikwm)
async function fetchFromTikWM(username) {
    const { data } = await axios.get(`https://www.tikwm.com/api/user?unique_id=${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 5: TikTok API (via tikrank)
async function fetchFromTikRank(username) {
    const { data } = await axios.get(`https://api.tikrank.com/profile/${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 6: TikTok API (via ssstik)
async function fetchFromSsstik(username) {
    const { data } = await axios.get(`https://ssstik.io/api/profile/${username}`, {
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
            message: 'Please provide a TikTok username',
            example: '/stalk/tiktok?username=truepakistanofficial'
        });
    }

    // Clean username (remove @ if present)
    const cleanUsername = username.replace(/^@/, '').trim();

    if (!cleanUsername) {
        return res.status(400).json({
            error: 'Invalid username',
            message: 'Please provide a valid TikTok username'
        });
    }

    try {
        let result = null;
        let usedMethod = '';
        let errors = [];
        let rawData = null;

        // ===== METHOD 1: Try DiscardAPI (dpdns.org) =====
        try {
            console.log(`[TikTok] Trying DiscardAPI (dpdns) for: ${cleanUsername}`);
            const data = await fetchFromDiscardAPI(cleanUsername);
            if (data?.result?.user) {
                result = data.result;
                rawData = data;
                usedMethod = 'discardapi-dpdns';
                console.log(`[TikTok] DiscardAPI (dpdns) success for: ${cleanUsername}`);
            }
        } catch (err) {
            errors.push(`DiscardAPI (dpdns): ${err.message}`);
            console.log(`[TikTok] DiscardAPI (dpdns) failed: ${err.message}`);
        }

        // ===== METHOD 2: Try DiscardAPI (onrender.com) =====
        if (!result) {
            try {
                console.log(`[TikTok] Trying DiscardAPI (onrender) for: ${cleanUsername}`);
                const data = await fetchFromDiscardRenderAPI(cleanUsername);
                if (data?.result?.user) {
                    result = data.result;
                    rawData = data;
                    usedMethod = 'discardapi-onrender';
                    console.log(`[TikTok] DiscardAPI (onrender) success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`DiscardAPI (onrender): ${err.message}`);
                console.log(`[TikTok] DiscardAPI (onrender) failed: ${err.message}`);
            }
        }

        // ===== METHOD 3: Try Nux-API =====
        if (!result) {
            try {
                console.log(`[TikTok] Trying Nux-API for: ${cleanUsername}`);
                const data = await fetchFromNuxAPI(cleanUsername);
                if (data?.data) {
                    const user = data.data;
                    result = {
                        user: {
                            uniqueId: user.unique_id || cleanUsername,
                            nickname: user.nickname || 'N/A',
                            signature: user.bio || 'N/A',
                            avatarLarger: user.avatar || '',
                            avatarMedium: user.avatar || '',
                            avatarThumb: user.avatar || '',
                            verified: user.verified || false,
                            privateAccount: user.private || false
                        },
                        statsV2: {
                            followerCount: user.followers || 0,
                            followingCount: user.following || 0,
                            heartCount: user.likes || 0,
                            videoCount: user.videos || 0
                        }
                    };
                    usedMethod = 'nux-api';
                    console.log(`[TikTok] Nux-API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Nux-API: ${err.message}`);
                console.log(`[TikTok] Nux-API failed: ${err.message}`);
            }
        }

        // ===== METHOD 4: Try TikWM =====
        if (!result) {
            try {
                console.log(`[TikTok] Trying TikWM for: ${cleanUsername}`);
                const data = await fetchFromTikWM(cleanUsername);
                if (data?.data) {
                    const user = data.data;
                    result = {
                        user: {
                            uniqueId: user.unique_id || cleanUsername,
                            nickname: user.nickname || 'N/A',
                            signature: user.signature || 'N/A',
                            avatarLarger: user.avatar || '',
                            avatarMedium: user.avatar || '',
                            avatarThumb: user.avatar || '',
                            verified: user.verified || false,
                            privateAccount: user.private_account || false
                        },
                        statsV2: {
                            followerCount: user.follower_count || 0,
                            followingCount: user.following_count || 0,
                            heartCount: user.heart_count || 0,
                            videoCount: user.video_count || 0
                        }
                    };
                    usedMethod = 'tikwm';
                    console.log(`[TikTok] TikWM success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`TikWM: ${err.message}`);
                console.log(`[TikTok] TikWM failed: ${err.message}`);
            }
        }

        // ===== METHOD 5: Try TikRank =====
        if (!result) {
            try {
                console.log(`[TikTok] Trying TikRank for: ${cleanUsername}`);
                const data = await fetchFromTikRank(cleanUsername);
                if (data?.data) {
                    const user = data.data;
                    result = {
                        user: {
                            uniqueId: user.username || cleanUsername,
                            nickname: user.name || 'N/A',
                            signature: user.bio || 'N/A',
                            avatarLarger: user.avatar || '',
                            avatarMedium: user.avatar || '',
                            avatarThumb: user.avatar || '',
                            verified: user.verified || false,
                            privateAccount: user.private || false
                        },
                        statsV2: {
                            followerCount: user.followers || 0,
                            followingCount: user.following || 0,
                            heartCount: user.likes || 0,
                            videoCount: user.videos || 0
                        }
                    };
                    usedMethod = 'tikrank';
                    console.log(`[TikTok] TikRank success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`TikRank: ${err.message}`);
                console.log(`[TikTok] TikRank failed: ${err.message}`);
            }
        }

        // ===== METHOD 6: Try Ssstik =====
        if (!result) {
            try {
                console.log(`[TikTok] Trying Ssstik for: ${cleanUsername}`);
                const data = await fetchFromSsstik(cleanUsername);
                if (data?.data) {
                    const user = data.data;
                    result = {
                        user: {
                            uniqueId: user.username || cleanUsername,
                            nickname: user.name || 'N/A',
                            signature: user.bio || 'N/A',
                            avatarLarger: user.avatar || '',
                            avatarMedium: user.avatar || '',
                            avatarThumb: user.avatar || '',
                            verified: user.verified || false,
                            privateAccount: user.is_private || false
                        },
                        statsV2: {
                            followerCount: user.follower_count || 0,
                            followingCount: user.following_count || 0,
                            heartCount: user.heart_count || 0,
                            videoCount: user.video_count || 0
                        }
                    };
                    usedMethod = 'ssstik';
                    console.log(`[TikTok] Ssstik success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Ssstik: ${err.message}`);
                console.log(`[TikTok] Ssstik failed: ${err.message}`);
            }
        }

        // ===== FINAL CHECK =====
        if (!result) {
            return res.status(404).json({
                error: 'User not found',
                message: `TikTok user "${cleanUsername}" not found or API unavailable`,
                username: cleanUsername,
                attempts: errors,
                suggestion: 'Try again later or use a different username'
            });
        }

        // ===== FORMAT RESPONSE =====
        const user = result.user;
        const stats = result.statsV2 || result.stats || {};
        const profileImage = user.avatarLarger || user.avatarMedium || user.avatarThumb || '';
        const verifiedMark = user.verified ? '✅ Verified' : '';

        return res.json({
            success: true,
            username: cleanUsername,
            method_used: usedMethod,
            profile: {
                nickname: user.nickname || 'N/A',
                username: user.uniqueId || cleanUsername,
                bio: user.signature || 'N/A',
                is_private: user.privateAccount || user.private || false,
                verified: user.verified || false,
                verified_mark: verifiedMark,
                avatar: profileImage,
                profile_url: `https://www.tiktok.com/@${user.uniqueId || cleanUsername}`
            },
            stats: {
                followers: stats.followerCount || 0,
                following: stats.followingCount || 0,
                likes: stats.heartCount || 0,
                videos: stats.videoCount || 0,
                hearts: stats.heartCount || 0,
                sharing: stats.sharingCount || 0
            }
        });

    } catch (error) {
        console.error('TikTok API error:', error.message);
        
        return res.status(500).json({
            error: 'Failed to fetch TikTok profile',
            message: error.message || 'Internal server error',
            username: cleanUsername,
            suggestion: 'Try again later'
        });
    }
}

module.exports = { meta, onStart };
