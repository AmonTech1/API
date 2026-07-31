// api/nova/index.js - Nova API Hub (Routes to YOUR existing endpoints)
const axios = require('axios');

// ===== CONFIGURATION =====
const CONFIG = {
    baseURL: 'https://api-red-iota-56.vercel.app', // YOUR API URL
    timeout: 45000
};

// ===== AXIOS DEFAULTS =====
const AXIOS_DEFAULTS = {
    timeout: CONFIG.timeout,
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json, text/plain, */*'
    }
};

// ===== HELPER FUNCTION =====
async function novaRequest(endpoint, params = {}) {
    const url = new URL(`${CONFIG.baseURL}${endpoint}`);
    
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            url.searchParams.append(key, String(value));
        }
    });

    try {
        const response = await axios.get(url.toString(), AXIOS_DEFAULTS);
        return response.data;
    } catch (error) {
        console.error(`Nova API Error (${endpoint}):`, error.message);
        throw error;
    }
}

// ===== META =====
const meta = {
    name: 'Nova API Hub',
    desc: 'Unified gateway to all Nova API endpoints - 150+ actions across 13 categories',
    method: ['get'],
    category: 'nova',
    params: [
        { name: 'apikey', desc: 'Your Nova API key', required: true },
        { name: 'category', desc: 'API category', required: true },
        { name: 'action', desc: 'Action within category', required: true }
    ]
};

// ===== ALL CATEGORIES AND ACTIONS =====
// These map to YOUR existing API endpoints
const CATEGORIES = {
    // ==================== AI ====================
    ai: {
        description: 'AI Models and Chatbots',
        actions: {
            kimi: { endpoint: '/ai/kimi', desc: 'Kimi AI chat', params: ['prompt'] },
            mistral: { endpoint: '/ai/mistral', desc: 'Mistral AI chat', params: ['text'] },
            deepseek: { endpoint: '/ai/deepseek', desc: 'Deepseek AI chat', params: ['prompt'] },
            qwen: { endpoint: '/ai/qwen', desc: 'Qwen AI chat', params: ['text'] },
            cerebras: { endpoint: '/ai/cerebras', desc: 'Cerebras AI chat', params: ['text'] },
            groq: { endpoint: '/ai/groq', desc: 'Groq AI chat', params: ['text'] },
            chatgptfree: { endpoint: '/ai/chatgptfree', desc: 'ChatGPT Free', params: ['prompt', 'model'] },
            claude: { endpoint: '/ai/claude', desc: 'Claude AI', params: ['prompt'] },
            gemini: { endpoint: '/ai/gemini', desc: 'Gemini AI', params: ['prompt'] },
            goody: { endpoint: '/ai/goody', desc: 'Goody AI', params: ['prompt'] },
            codestral: { endpoint: '/ai/codestral', desc: 'Codestral AI', params: ['text', 'model'] }
        }
    },

    // ==================== DOWNLOADER ====================
    downloader: {
        description: 'Download videos and media from platforms',
        actions: {
            facebook: { endpoint: '/downloader/facebook', desc: 'Download Facebook video', params: ['url'] },
            instagram: { endpoint: '/downloader/instagram', desc: 'Download Instagram post/reel', params: ['url'] },
            tiktok: { endpoint: '/downloader/tiktok', desc: 'Download TikTok video', params: ['url'] },
            twitter: { endpoint: '/downloader/twitter', desc: 'Download Twitter/X video', params: ['url'] },
            threads: { endpoint: '/downloader/threads', desc: 'Download Threads video', params: ['url'] },
            reddit: { endpoint: '/downloader/reddit', desc: 'Download Reddit video', params: ['url'] },
            pinterest: { endpoint: '/downloader/pinterest', desc: 'Download Pinterest image', params: ['url'] },
            snapchat: { endpoint: '/downloader/snapchat', desc: 'Download Snapchat video', params: ['url'] },
            sharechat: { endpoint: '/downloader/sharechat', desc: 'Download ShareChat video', params: ['url'] },
            snackvideo: { endpoint: '/downloader/snackvideo', desc: 'Download SnackVideo', params: ['url'] },
            twitch: { endpoint: '/downloader/twitch', desc: 'Download Twitch video', params: ['url'] },
            mediafire: { endpoint: '/downloader/mediafire', desc: 'Download MediaFire file', params: ['url'] },
            gitclone: { endpoint: '/downloader/gitclone', desc: 'Clone GitHub repo', params: ['url'] },
            videezy: { endpoint: '/downloader/videezy', desc: 'Download Videezy video', params: ['url'] },
            vidsplay: { endpoint: '/downloader/vidsplay', desc: 'Download Vidsplay video', params: ['url'] },
            imdb: { endpoint: '/downloader/imdb', desc: 'Download IMDb video', params: ['url'] },
            ifunny: { endpoint: '/downloader/ifunny', desc: 'Download iFunny video', params: ['url'] },
            getty: { endpoint: '/downloader/getty', desc: 'Download Getty image', params: ['url'] }
        }
    },

    // ==================== STALK ====================
    stalk: {
        description: 'User profile stalkers',
        actions: {
            github: { endpoint: '/stalk/github', desc: 'Get GitHub user info', params: ['username'] },
            telegram: { endpoint: '/stalk/telegram', desc: 'Get Telegram user info', params: ['username'] },
            tiktok: { endpoint: '/stalk/tiktok', desc: 'Get TikTok user info', params: ['username'] },
            threads: { endpoint: '/stalk/threads', desc: 'Get Threads user info', params: ['username'] },
            pinterest: { endpoint: '/stalk/pinterest', desc: 'Get Pinterest user info', params: ['username'] },
            reddit: { endpoint: '/stalk/reddit', desc: 'Get Reddit user info', params: ['username'] },
            soundcloud: { endpoint: '/stalk/soundcloud', desc: 'Get SoundCloud user info', params: ['username'] },
            dribbble: { endpoint: '/stalk/dribbble', desc: 'Get Dribbble user info', params: ['username'] },
            mastodon: { endpoint: '/stalk/mastodon', desc: 'Get Mastodon user info', params: ['username', 'instance'] }
        }
    },

    // ==================== MUSIC ====================
    music: {
        description: 'Music downloaders and search',
        actions: {
            spotify: { endpoint: '/music/spotify', desc: 'Download Spotify track', params: ['url'] },
            soundcloud: { endpoint: '/music/soundcloud', desc: 'Download SoundCloud track', params: ['url'] },
            soundcloud_search: { endpoint: '/music/soundcloud-search', desc: 'Search SoundCloud', params: ['q', 'limit'] },
            deezer: { endpoint: '/music/deezer', desc: 'Download Deezer track', params: ['id'] },
            deezer_search: { endpoint: '/music/deezer-search', desc: 'Search Deezer', params: ['track', 'artist', 'album'] },
            genius_search: { endpoint: '/music/genius-search', desc: 'Search Genius lyrics', params: ['query'] },
            genius_lyrics: { endpoint: '/music/genius-lyrics', desc: 'Get Genius lyrics', params: ['url'] },
            jamendo_search: { endpoint: '/music/jamendo-search', desc: 'Search Jamendo', params: ['query', 'type', 'limit'] },
            jamendo_tracks: { endpoint: '/music/jamendo-tracks', desc: 'Get Jamendo tracks', params: ['artist_name', 'limit'] }
        }
    },

    // ==================== SEARCH ====================
    search: {
        description: 'Search engines and discovery',
        actions: {
            bing: { endpoint: '/search/bing', desc: 'Bing search', params: ['query'] },
            bing_image: { endpoint: '/search/bing-image', desc: 'Bing image search', params: ['query'] },
            google_image: { endpoint: '/search/google-image', desc: 'Google image search', params: ['query'] },
            youtube: { endpoint: '/search/youtube', desc: 'YouTube search', params: ['query', 'limit'] },
            imgur: { endpoint: '/search/imgur', desc: 'Imgur search', params: ['query'] },
            flickr: { endpoint: '/search/flickr', desc: 'Flickr image search', params: ['query'] },
            pinterest_search: { endpoint: '/search/pinterest', desc: 'Pinterest search', params: ['query'] },
            wattpad: { endpoint: '/search/wattpad', desc: 'Wattpad search', params: ['query'] },
            imdb: { endpoint: '/search/imdb', desc: 'IMDb search', params: ['query'] },
            stickers: { endpoint: '/search/stickers', desc: 'Sticker search', params: ['query', 'page', 'limit'] },
            time: { endpoint: '/search/time', desc: 'Time zone search', params: ['location'] }
        }
    },

    // ==================== TOOLS ====================
    tools: {
        description: 'Utility tools and converters',
        actions: {
            shorten: { endpoint: '/tools/shorten', desc: 'Shorten URL (TinyURL)', params: ['url'] },
            reurl: { endpoint: '/tools/reurl', desc: 'Shorten URL (Reurl)', params: ['url'] },
            itsl: { endpoint: '/tools/itsl', desc: 'Shorten URL (ITSSL)', params: ['url'] },
            cuqin: { endpoint: '/tools/cuqin', desc: 'Shorten URL (Cuqin)', params: ['url'] },
            surl: { endpoint: '/tools/surl', desc: 'Shorten URL (SSUR)', params: ['url'] },
            vurl: { endpoint: '/tools/vurl', desc: 'Shorten URL (VURL)', params: ['url'] },
            vgd: { endpoint: '/tools/vgd', desc: 'Shorten URL (VGD)', params: ['url'] },
            clean: { endpoint: '/tools/clean', desc: 'Clean URL', params: ['url'] },
            unshort: { endpoint: '/tools/unshort', desc: 'Unshorten URL', params: ['url'] },
            translate: { endpoint: '/tools/translate', desc: 'Translate (Bing)', params: ['text', 'from', 'to'] },
            translate_google: { endpoint: '/tools/translate-google', desc: 'Translate (Google)', params: ['text', 'from', 'to'] },
            dictionary: { endpoint: '/tools/dictionary', desc: 'Dictionary definition', params: ['term'] },
            screenshot: { endpoint: '/tools/screenshot', desc: 'Take screenshot', params: ['url'] },
            ping: { endpoint: '/tools/ping', desc: 'Ping a URL', params: ['url'] },
            handwriting: { endpoint: '/tools/handwriting', desc: 'Handwriting generator', params: ['text'] },
            textstats: { endpoint: '/tools/textstats', desc: 'Text statistics', params: ['text'] },
            unit_convert: { endpoint: '/tools/unit-convert', desc: 'Unit converter', params: ['from', 'to', 'value'] }
        }
    },

    // ==================== INFO ====================
    info: {
        description: 'Information and lookup services',
        actions: {
            weather: { endpoint: '/info/weather', desc: 'Weather info', params: ['city'] },
            wikipedia: { endpoint: '/info/wikipedia', desc: 'Wikipedia search', params: ['query'] },
            ip: { endpoint: '/info/ip', desc: 'IP address lookup', params: ['ip'] },
            country: { endpoint: '/info/country', desc: 'Country info', params: ['name'] },
            universities: { endpoint: '/info/universities', desc: 'Universities by country', params: ['country'] },
            trends: { endpoint: '/info/trends', desc: 'Google Trends', params: ['country'] },
            github_repo: { endpoint: '/info/github-repo', desc: 'GitHub repo info', params: ['owner', 'repo'] }
        }
    },

    // ==================== CRYPTO ====================
    crypto: {
        description: 'Cryptocurrency information',
        actions: {
            coin: { endpoint: '/crypto/coin', desc: 'Coin information', params: ['id'] },
            coins_list: { endpoint: '/crypto/coins', desc: 'List all coins' }
        }
    },

    // ==================== IMAGES ====================
    images: {
        description: 'Random images by category',
        actions: {
            couple: { endpoint: '/images/couple', desc: 'Random couple image' },
            islamic: { endpoint: '/images/islamic', desc: 'Random Islamic image' },
            tech: { endpoint: '/images/tech', desc: 'Random tech image' },
            game: { endpoint: '/images/game', desc: 'Random game image' },
            mountain: { endpoint: '/images/mountain', desc: 'Random mountain image' },
            cyberspace: { endpoint: '/images/cyberspace', desc: 'Random cyberspace image' },
            coding: { endpoint: '/images/coding', desc: 'Random coding image' },
            coffee: { endpoint: '/images/coffee', desc: 'Random coffee image' }
        }
    },

    // ==================== NEWS ====================
    news: {
        description: 'News from around the world',
        actions: {
            google: { endpoint: '/news/google', desc: 'Google News', params: ['query'] },
            aljazeera: { endpoint: '/news/aljazeera', desc: 'Al Jazeera News' },
            bbc: { endpoint: '/news/bbc', desc: 'BBC News' },
            trt: { endpoint: '/news/trt', desc: 'TRT World News' },
            sky: { endpoint: '/news/sky', desc: 'Sky News' },
            sky_sports: { endpoint: '/news/sky-sports', desc: 'Sky Sports News', params: ['sport'] },
            dawn: { endpoint: '/news/dawn', desc: 'Dawn News' },
            cnn: { endpoint: '/news/cnn', desc: 'CNN News' },
            cgtn: { endpoint: '/news/cgtn', desc: 'CGTN News' },
            geo_urdu: { endpoint: '/news/geo-urdu', desc: 'Geo Urdu News' },
            geo: { endpoint: '/news/geo', desc: 'Geo News' },
            neo: { endpoint: '/news/neo', desc: 'Neo News' },
            express: { endpoint: '/news/express', desc: 'Express News' }
        }
    },

    // ==================== APK ====================
    apk: {
        description: 'APK downloaders',
        actions: {
            an1_search: { endpoint: '/apk/an1-search', desc: 'Search APK (An1)', params: ['query'] },
            an1_download: { endpoint: '/apk/an1-download', desc: 'Download APK (An1)', params: ['url'] },
            apkpure_search: { endpoint: '/apk/apkpure-search', desc: 'Search APK (Apkpure)', params: ['query'] },
            apkpure_download: { endpoint: '/apk/apkpure-download', desc: 'Download APK (Apkpure)', params: ['query'] },
            aptoide_search: { endpoint: '/apk/aptoide-search', desc: 'Search APK (Aptoide)', params: ['query'] },
            aptoide_download: { endpoint: '/apk/aptoide-download', desc: 'Download APK (Aptoide)', params: ['url'] }
        }
    },

    // ==================== PHOTOOXY ====================
    photooxy: {
        description: 'Photo effects and text overlays',
        actions: {
            battlefield: { endpoint: '/photooxy/battlefield', desc: 'Battlefield effect', params: ['text1', 'text2'] },
            tiktok_effect: { endpoint: '/photooxy/tiktok-effect', desc: 'TikTok effect', params: ['text1', 'text2'] },
            custom: { endpoint: '/photooxy/custom', desc: 'Custom PhotoOxy', params: ['url', 'text'] }
        }
    },

    // ==================== EPHOTO360 ====================
    ephoto: {
        description: 'ePhoto360 effects and banners',
        actions: {
            wolf_galaxy: { endpoint: '/ephoto/wolf-galaxy', desc: 'Wolf Galaxy effect', params: ['text1', 'text2'] },
            free_fire: { endpoint: '/ephoto/free-fire', desc: 'Free Fire banner', params: ['text1', 'text2'] },
            apex_legends: { endpoint: '/ephoto/apex-legends', desc: 'Apex Legends banner', params: ['text1', 'text2'] },
            custom: { endpoint: '/ephoto/custom', desc: 'Custom ePhoto', params: ['url', 'text'] }
        }
    }
};

// ===== MAIN FUNCTION =====
async function onStart({ req, res }) {
    const { apikey, category, action, ...params } = req.query;

    // Check required params
    if (!apikey) {
        return res.status(401).json({
            error: 'API key required',
            message: 'Please provide your Nova API key'
        });
    }

    if (!category) {
        return res.status(400).json({
            error: 'Category required',
            message: 'Please specify a category',
            available_categories: Object.keys(CATEGORIES)
        });
    }

    if (!action) {
        return res.status(400).json({
            error: 'Action required',
            message: 'Please specify an action',
            available_actions: Object.keys(CATEGORIES[category]?.actions || {})
        });
    }

    // Validate category
    if (!CATEGORIES[category]) {
        return res.status(404).json({
            error: 'Category not found',
            message: `"${category}" is not a valid category`,
            available_categories: Object.keys(CATEGORIES)
        });
    }

    // Validate action
    const actionData = CATEGORIES[category].actions[action];
    if (!actionData) {
        return res.status(404).json({
            error: 'Action not found',
            message: `"${action}" is not a valid action for "${category}"`,
            available_actions: Object.keys(CATEGORIES[category].actions)
        });
    }

    try {
        // Build request params
        const requestParams = { apikey, ...params };

        // Make the request to YOUR API
        const result = await novaRequest(actionData.endpoint, requestParams);

        return res.json({
            success: true,
            category: category,
            action: action,
            description: actionData.desc,
            endpoint: actionData.endpoint,
            data: result
        });

    } catch (error) {
        console.error('Nova Hub error:', error.message);
        
        return res.status(500).json({
            error: 'API call failed',
            message: error.message || 'Internal server error',
            category: category,
            action: action,
            suggestion: 'Check your parameters and try again'
        });
    }
}

module.exports = { meta, onStart };
