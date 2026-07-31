// api/stalk/telegram.js - Telegram Channel/User Stalker (All-in-One with Fallback)
const axios = require('axios');

const meta = {
    name: 'Telegram Stalker',
    desc: 'Lookup Telegram channel or user profile with multiple fallback methods',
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
            desc: 'Telegram username (channel or user)',
            required: true,
            example: 'GlobalTechBots' 
        }
    ]
};

// ===== HELPER FUNCTIONS =====

// Method 1: DiscardAPI (onrender.com)
async function fetchFromDiscardRenderAPI(username) {
    const { data } = await axios.get('https://discardapi.onrender.com/api/stalk/telegram', {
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
    const { data } = await axios.get('https://discardapi.dpdns.org/api/stalk/telegram', {
        params: { apikey: 'guru', username },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 3: Telegram API via t.me (public data)
async function fetchFromTelegramAPI(username) {
    const { data } = await axios.get(`https://t.me/${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html,application/xhtml+xml'
        }
    });
    return data;
}

// Method 4: Telegram API via tgstat (alternative)
async function fetchFromTgStat(username) {
    const { data } = await axios.get(`https://api.tgstat.com/channels/${username}`, {
        params: { token: 'public' },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json'
        }
    });
    return data;
}

// Method 5: Telegram API via telemetrio (alternative)
async function fetchFromTelemetrio(username) {
    const { data } = await axios.get(`https://api.telemetrio.io/v1/channel/${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json'
        }
    });
    return data;
}

// Method 6: Telegram API via tgju (alternative)
async function fetchFromTgju(username) {
    const { data } = await axios.get(`https://api.tgju.org/channel/${username}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json'
        }
    });
    return data;
}

// ===== HTML PARSER FOR TELEGRAM =====
function parseTelegramHTML(html) {
    try {
        const result = {
            title: 'N/A',
            description: 'N/A',
            image_url: null,
            type: 'unknown',
            subscribers: 'N/A',
            username: 'N/A'
        };

        // Extract title
        const titleMatch = html.match(/<meta\s+property="og:title"\s+content="([^"]+)"/);
        if (titleMatch) result.title = titleMatch[1].replace(/ @[\w]+$/, '').trim();

        // Extract description
        const descMatch = html.match(/<meta\s+property="og:description"\s+content="([^"]+)"/);
        if (descMatch) result.description = descMatch[1].trim();

        // Extract image
        const imgMatch = html.match(/<meta\s+property="og:image"\s+content="([^"]+)"/);
        if (imgMatch) result.image_url = imgMatch[1];

        // Extract username
        const userMatch = html.match(/<meta\s+property="og:url"\s+content="https:\/\/t\.me\/([^"]+)"/);
        if (userMatch) result.username = userMatch[1];

        // Extract type (channel or user)
        if (html.includes('channel')) result.type = 'channel';
        else if (html.includes('user')) result.type = 'user';

        // Extract subscriber count
        const subMatch = html.match(/([\d,]+)\s+(subscribers|members)/i);
        if (subMatch) result.subscribers = subMatch[1];

        return result;
    } catch (e) {
        return null;
    }
}

// ===== MAIN FUNCTION =====
async function onStart({ req, res }) {
    const { username } = req.query;

    if (!username) {
        return res.status(400).json({
            error: 'Missing required parameter',
            message: 'Please provide a Telegram username',
            example: '/stalk/telegram?username=GlobalTechBots'
        });
    }

    // Clean username (remove @ if present)
    const cleanUsername = username.replace(/^@/, '').trim();

    if (!cleanUsername) {
        return res.status(400).json({
            error: 'Invalid username',
            message: 'Please provide a valid Telegram username'
        });
    }

    try {
        let result = null;
        let usedMethod = '';
        let errors = [];
        let rawData = null;

        // ===== METHOD 1: Try DiscardAPI (onrender.com) =====
        try {
            console.log(`[Telegram] Trying DiscardAPI (onrender) for: ${cleanUsername}`);
            const data = await fetchFromDiscardRenderAPI(cleanUsername);
            if (data?.result) {
                result = data.result;
                rawData = data;
                usedMethod = 'discardapi-onrender';
                console.log(`[Telegram] DiscardAPI (onrender) success for: ${cleanUsername}`);
            }
        } catch (err) {
            errors.push(`DiscardAPI (onrender): ${err.message}`);
            console.log(`[Telegram] DiscardAPI (onrender) failed: ${err.message}`);
        }

        // ===== METHOD 2: Try DiscardAPI (dpdns.org) =====
        if (!result) {
            try {
                console.log(`[Telegram] Trying DiscardAPI (dpdns) for: ${cleanUsername}`);
                const data = await fetchFromDiscardDPDNSAPI(cleanUsername);
                if (data?.result) {
                    result = data.result;
                    rawData = data;
                    usedMethod = 'discardapi-dpdns';
                    console.log(`[Telegram] DiscardAPI (dpdns) success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`DiscardAPI (dpdns): ${err.message}`);
                console.log(`[Telegram] DiscardAPI (dpdns) failed: ${err.message}`);
            }
        }

        // ===== METHOD 3: Try t.me HTML parsing =====
        if (!result) {
            try {
                console.log(`[Telegram] Trying t.me HTML for: ${cleanUsername}`);
                const html = await fetchFromTelegramAPI(cleanUsername);
                const parsed = parseTelegramHTML(html);
                if (parsed && parsed.title !== 'N/A') {
                    result = {
                        title: parsed.title,
                        description: parsed.description,
                        image_url: parsed.image_url,
                        url: `https://t.me/${parsed.username || cleanUsername}`,
                        type: parsed.type || 'unknown',
                        subscribers: parsed.subscribers || 'N/A',
                        username: parsed.username || cleanUsername
                    };
                    usedMethod = 'tme-html';
                    console.log(`[Telegram] t.me HTML success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`t.me HTML: ${err.message}`);
                console.log(`[Telegram] t.me HTML failed: ${err.message}`);
            }
        }

        // ===== METHOD 4: Try TgStat API =====
        if (!result) {
            try {
                console.log(`[Telegram] Trying TgStat API for: ${cleanUsername}`);
                const data = await fetchFromTgStat(cleanUsername);
                if (data?.data) {
                    const channel = data.data;
                    result = {
                        title: channel.title || 'N/A',
                        description: channel.description || 'N/A',
                        image_url: channel.avatar || channel.image || null,
                        url: `https://t.me/${channel.username || cleanUsername}`,
                        type: 'channel',
                        subscribers: channel.subscribers || 'N/A',
                        username: channel.username || cleanUsername,
                        stats: {
                            posts: channel.posts || 0,
                            views: channel.views || 0,
                            engagement: channel.engagement || 'N/A'
                        }
                    };
                    usedMethod = 'tgstat';
                    console.log(`[Telegram] TgStat API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`TgStat: ${err.message}`);
                console.log(`[Telegram] TgStat API failed: ${err.message}`);
            }
        }

        // ===== METHOD 5: Try Telemetrio API =====
        if (!result) {
            try {
                console.log(`[Telegram] Trying Telemetrio API for: ${cleanUsername}`);
                const data = await fetchFromTelemetrio(cleanUsername);
                if (data?.data) {
                    const channel = data.data;
                    result = {
                        title: channel.name || 'N/A',
                        description: channel.description || 'N/A',
                        image_url: channel.avatar || null,
                        url: `https://t.me/${channel.username || cleanUsername}`,
                        type: channel.type || 'channel',
                        subscribers: channel.subscribers || 'N/A',
                        username: channel.username || cleanUsername,
                        stats: {
                            posts: channel.posts || 0,
                            views: channel.views || 0
                        }
                    };
                    usedMethod = 'telemetrio';
                    console.log(`[Telegram] Telemetrio API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Telemetrio: ${err.message}`);
                console.log(`[Telegram] Telemetrio API failed: ${err.message}`);
            }
        }

        // ===== METHOD 6: Try Tgju API =====
        if (!result) {
            try {
                console.log(`[Telegram] Trying Tgju API for: ${cleanUsername}`);
                const data = await fetchFromTgju(cleanUsername);
                if (data?.data) {
                    const channel = data.data;
                    result = {
                        title: channel.name || 'N/A',
                        description: channel.description || 'N/A',
                        image_url: channel.image || channel.avatar || null,
                        url: `https://t.me/${channel.username || cleanUsername}`,
                        type: channel.type || 'channel',
                        subscribers: channel.subscribers || 'N/A',
                        username: channel.username || cleanUsername,
                        stats: {
                            posts: channel.posts || 0,
                            views: channel.views || 0
                        }
                    };
                    usedMethod = 'tgju';
                    console.log(`[Telegram] Tgju API success for: ${cleanUsername}`);
                }
            } catch (err) {
                errors.push(`Tgju: ${err.message}`);
                console.log(`[Telegram] Tgju API failed: ${err.message}`);
            }
        }

        // ===== FINAL CHECK =====
        if (!result) {
            return res.status(404).json({
                error: 'User/Channel not found',
                message: `Telegram "${cleanUsername}" not found or API unavailable`,
                username: cleanUsername,
                attempts: errors,
                suggestion: 'Make sure the username exists and try again'
            });
        }

        // ===== FORMAT RESPONSE =====
        const profileImage = result.image_url || '';

        return res.json({
            success: true,
            username: cleanUsername,
            method_used: usedMethod,
            info: {
                title: result.title || 'N/A',
                username: result.username || cleanUsername,
                description: result.description || 'N/A',
                type: result.type || 'unknown',
                image_url: profileImage,
                url: result.url || `https://t.me/${cleanUsername}`,
                subscribers: result.subscribers || 'N/A'
            },
            stats: result.stats || {
                posts: 'N/A',
                views: 'N/A',
                engagement: 'N/A'
            }
        });

    } catch (error) {
        console.error('Telegram API error:', error.message);
        
        return res.status(500).json({
            error: 'Failed to fetch Telegram info',
            message: error.message || 'Internal server error',
            username: cleanUsername,
            suggestion: 'Try again later'
        });
    }
}

module.exports = { meta, onStart };
