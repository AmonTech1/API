// api/nova/index.js - Nova API Hub (All-in-One)
const axios = require('axios');

// ===== CONFIGURATION =====
const CONFIG = {
    baseURL: 'https://api.qasimdev.dpdns.org',
    timeout: 45000
};

// ===== AXIOS DEFAULTS =====
const AXIOS_DEFAULTS = {
    timeout: CONFIG.timeout,
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*'
    }
};

// ===== HELPER FUNCTION =====
async function novaRequest(endpoint, params = {}, method = 'GET') {
    const url = new URL(`${CONFIG.baseURL}${endpoint}`);
    
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            url.searchParams.append(key, String(value));
        }
    });

    try {
        const response = await axios({
            method: method,
            url: url.toString(),
            ...AXIOS_DEFAULTS
        });

        return response.data;
    } catch (error) {
        console.error(`Nova API Error (${endpoint}):`, error.message);
        throw error;
    }
}

// ===== META =====
const meta = {
    name: 'Nova API Hub',
    desc: 'Complete Nova API - 150+ endpoints organized by category',
    method: ['get'],
    category: 'nova',
    params: [
        { name: 'apikey', desc: 'Your personal API key', required: true },
        { name: 'category', desc: 'API category', required: true, options: ['ai', 'downloader', 'stalk', 'music', 'search', 'tools', 'info', 'image', 'news', 'shortener', 'apk', 'photooxy', 'ephoto'] },
        { name: 'action', desc: 'Action within category', required: true }
    ]
};

// ===== ALL CATEGORIES AND ACTIONS =====
const CATEGORIES = {
    // ==================== AI ====================
    ai: {
        description: 'AI Models and Chatbots',
        actions: {
            kimi: { endpoint: '/api/kimi/ai', desc: 'Kimi AI chat', params: ['prompt'] },
            mistral: { endpoint: '/api/mistral/ai', desc: 'Mistral AI chat', params: ['text'] },
            deepseek: { endpoint: '/api/openrouter/deepseek', desc: 'Deepseek AI chat', params: ['prompt'] },
            qwen: { endpoint: '/api/novita/qwen', desc: 'Qwen AI chat', params: ['text'] },
            cerebras: { endpoint: '/api/cerebras/ai', desc: 'Cerebras AI chat', params: ['text'] },
            groq: { endpoint: '/api/groq/ai', desc: 'Groq AI chat', params: ['text'] },
            codestral: { endpoint: '/api/mistral/advanced', desc: 'Codestral AI', params: ['text', 'model'] }
        }
    },

    // ==================== DOWNLOADER ====================
    downloader: {
        description: 'Download videos and media from platforms',
        actions: {
            facebook: { endpoint: '/api/facebook/download', desc: 'Download Facebook video', params: ['url'] },
            instagram: { endpoint: '/api/instagram/download', desc: 'Download Instagram post/reel', params: ['url'] },
            tiktok: { endpoint: '/api/tiktok/download', desc: 'Download TikTok video', params: ['url'] },
            twitter: { endpoint: '/api/twitter/download', desc: 'Download Twitter/X video', params: ['url'] },
            threads: { endpoint: '/api/threads/download', desc: 'Download Threads video', params: ['url'] },
            reddit: { endpoint: '/api/download/reddit', desc: 'Download Reddit video', params: ['url'] },
            pinterest: { endpoint: '/api/download/pinterest', desc: 'Download Pinterest image', params: ['url'] },
            snapchat: { endpoint: '/api/download/snapchat', desc: 'Download Snapchat video', params: ['url'] },
            sharechat: { endpoint: '/api/download/sharechat', desc: 'Download ShareChat video', params: ['url'] },
            snackvideo: { endpoint: '/api/download/snackvideo', desc: 'Download SnackVideo', params: ['url'] },
            twitch: { endpoint: '/api/download/twitch', desc: 'Download Twitch video', params: ['url'] },
            mediafire: { endpoint: '/api/mediafire/download', desc: 'Download MediaFire file', params: ['url'] },
            gitclone: { endpoint: '/api/gitclone/download', desc: 'Clone GitHub repo', params: ['url'] },
            videezy: { endpoint: '/api/download/videezy', desc: 'Download Videezy video', params: ['url'] },
            vidsplay: { endpoint: '/api/download/vidsplay', desc: 'Download Vidsplay video', params: ['url'] },
            imdb: { endpoint: '/api/download/imdb', desc: 'Download IMDb video', params: ['url'] },
            ifunny: { endpoint: '/api/download/ifunny', desc: 'Download iFunny video', params: ['url'] },
            getty: { endpoint: '/api/download/getty', desc: 'Download Getty image', params: ['url'] }
        }
    },

    // ==================== STALK ====================
    stalk: {
        description: 'User profile stalkers',
        actions: {
            github: { endpoint: '/api/stalk/github', desc: 'Get GitHub user info', params: ['username'] },
            telegram: { endpoint: '/api/stalk/telegram', desc: 'Get Telegram user info', params: ['username'] },
            tiktok: { endpoint: '/api/stalk/tiktok', desc: 'Get TikTok user info', params: ['username'] },
            threads: { endpoint: '/api/stalk/threads', desc: 'Get Threads user info', params: ['username'] },
            pinterest: { endpoint: '/api/stalk/pinterest', desc: 'Get Pinterest user info', params: ['username'] },
            reddit: { endpoint: '/api/stalk/reddit', desc: 'Get Reddit user info', params: ['username'] },
            soundcloud: { endpoint: '/api/stalk/soundcloud', desc: 'Get SoundCloud user info', params: ['username'] },
            dribbble: { endpoint: '/api/stalk/dribbble', desc: 'Get Dribbble user info', params: ['username'] },
            mastodon: { endpoint: '/api/stalk/mastodon', desc: 'Get Mastodon user info', params: ['username', 'instance'] }
        }
    },

    // ==================== MUSIC ====================
    music: {
        description: 'Music downloaders and search',
        actions: {
            spotify: { endpoint: '/api/spotify/download', desc: 'Download Spotify track', params: ['url'] },
            soundcloud: { endpoint: '/api/soundcloud/download', desc: 'Download SoundCloud track', params: ['url'] },
            soundcloud_search: { endpoint: '/api/soundcloud/search', desc: 'Search SoundCloud', params: ['q', 'limit'] },
            deezer: { endpoint: '/api/deezer/track', desc: 'Download Deezer track', params: ['id'] },
            deezer_search: { endpoint: '/api/deezer/search', desc: 'Search Deezer', params: ['track', 'artist', 'album'] },
            genius_search: { endpoint: '/api/genius/search', desc: 'Search Genius lyrics', params: ['query'] },
            genius_lyrics: { endpoint: '/api/genius/lyrics', desc: 'Get Genius lyrics', params: ['url'] },
            jamendo_search: { endpoint: '/api/jamendo/jamendoSearch', desc: 'Search Jamendo', params: ['query', 'type', 'limit'] },
            jamendo_tracks: { endpoint: '/api/jamendo/albumTracks', desc: 'Get Jamendo tracks', params: ['artist_name', 'limit'] }
        }
    },

    // ==================== SEARCH ====================
    search: {
        description: 'Search engines and discovery',
        actions: {
            bing: { endpoint: '/api/bing/search', desc: 'Bing search', params: ['query'] },
            bing_image: { endpoint: '/api/bing/image', desc: 'Bing image search', params: ['query'] },
            google_image: { endpoint: '/api/google/image', desc: 'Google image search', params: ['query'] },
            youtube: { endpoint: '/api/yts/searchVideos', desc: 'YouTube search', params: ['query', 'limit'] },
            imgur: { endpoint: '/api/imgur/search', desc: 'Imgur search', params: ['query'] },
            flickr: { endpoint: '/api/flickr/flickr', desc: 'Flickr image search', params: ['query'] },
            pinterest_search: { endpoint: '/api/pinterest/search', desc: 'Pinterest search', params: ['query'] },
            wattpad: { endpoint: '/api/search/wattpad', desc: 'Wattpad search', params: ['query'] },
            imdb: { endpoint: '/api/imdb/search', desc: 'IMDb search', params: ['query'] },
            stickers: { endpoint: '/api/stickers/search', desc: 'Sticker search', params: ['query', 'page', 'limit'] },
            time: { endpoint: '/api/time/search', desc: 'Time zone search', params: ['location'] }
        }
    },

    // ==================== TOOLS ====================
    tools: {
        description: 'Utility tools and converters',
        actions: {
            shorten: { endpoint: '/api/shortener/tiny', desc: 'Shorten URL (TinyURL)', params: ['url'] },
            reurl: { endpoint: '/api/shortener/reurl', desc: 'Shorten URL (Reurl)', params: ['url'] },
            itsl: { endpoint: '/api/shortener/itsssl', desc: 'Shorten URL (ITSSL)', params: ['url'] },
            cuqin: { endpoint: '/api/shortener/cuqin', desc: 'Shorten URL (Cuqin)', params: ['url'] },
            surl: { endpoint: '/api/shortener/ssur', desc: 'Shorten URL (SSUR)', params: ['url'] },
            vurl: { endpoint: '/api/shortener/vurl', desc: 'Shorten URL (VURL)', params: ['url'] },
            vgd: { endpoint: '/api/shortener/vgd', desc: 'Shorten URL (VGD)', params: ['url'] },
            clean: { endpoint: '/api/shortener/cleanuri', desc: 'Clean URL', params: ['url'] },
            unshort: { endpoint: '/api/shortener/unshort', desc: 'Unshorten URL', params: ['url'] },
            translate: { endpoint: '/api/translate/bing', desc: 'Translate (Bing)', params: ['text', 'from', 'to'] },
            translate_google: { endpoint: '/api/translate/google', desc: 'Translate (Google)', params: ['text', 'from', 'to'] },
            dictionary: { endpoint: '/api/dictionary/define', desc: 'Dictionary definition', params: ['term'] },
            screenshot: { endpoint: '/api/screenshot/take', desc: 'Take screenshot', params: ['url'] },
            ping: { endpoint: '/api/tools/ping', desc: 'Ping a URL', params: ['url'] },
            handwriting: { endpoint: '/api/text/handwriting', desc: 'Handwriting generator', params: ['text'] },
            textstats: { endpoint: '/api/text/stats', desc: 'Text statistics', params: ['text'] },
            unit_convert: { endpoint: '/api/converter/unit', desc: 'Unit converter', params: ['from', 'to', 'value'] }
        }
    },

    // ==================== INFO ====================
    info: {
        description: 'Information and lookup services',
        actions: {
            weather: { endpoint: '/api/info/weather', desc: 'Weather info', params: ['city'] },
            wikipedia: { endpoint: '/api/info/wikipedia', desc: 'Wikipedia search', params: ['query'] },
            ip: { endpoint: '/api/info/ipinfo', desc: 'IP address lookup', params: ['ip'] },
            country: { endpoint: '/api/info/country', desc: 'Country info', params: ['name'] },
            universities: { endpoint: '/api/info/universities', desc: 'Universities by country', params: ['country'] },
            trends: { endpoint: '/api/info/trends', desc: 'Google Trends', params: ['country'] },
            github_repo: { endpoint: '/api/github/repo', desc: 'GitHub repo info', params: ['owner', 'repo'] }
        }
    },

    // ==================== CRYPTO ====================
    crypto: {
        description: 'Cryptocurrency information',
        actions: {
            coin: { endpoint: '/api/info/coininfo', desc: 'Coin information', params: ['id'] },
            coins_list: { endpoint: '/api/info/cointags', desc: 'List all coins' }
        }
    },

    // ==================== IMAGES ====================
    images: {
        description: 'Random images by category',
        actions: {
            couple: { endpoint: '/api/images/couplepp', desc: 'Random couple image' },
            islamic: { endpoint: '/api/images/islamic', desc: 'Random Islamic image' },
            tech: { endpoint: '/api/images/tech', desc: 'Random tech image' },
            game: { endpoint: '/api/images/game', desc: 'Random game image' },
            mountain: { endpoint: '/api/images/mountain', desc: 'Random mountain image' },
            cyberspace: { endpoint: '/api/images/cyberspace', desc: 'Random cyberspace image' },
            coding: { endpoint: '/api/images/coding', desc: 'Random coding image' },
            coffee: { endpoint: '/api/images/coffee', desc: 'Random coffee image' }
        }
    },

    // ==================== NEWS ====================
    news: {
        description: 'News from around the world',
        actions: {
            google: { endpoint: '/api/news/google', desc: 'Google News', params: ['query'] },
            aljazeera: { endpoint: '/api/news/aljazeera', desc: 'Al Jazeera News' },
            bbc: { endpoint: '/api/news/bbc', desc: 'BBC News' },
            trt: { endpoint: '/api/news/trtWorld', desc: 'TRT World News' },
            sky: { endpoint: '/api/news/skyNews', desc: 'Sky News' },
            sky_sports: { endpoint: '/api/news/skySports', desc: 'Sky Sports News', params: ['sport'] },
            dawn: { endpoint: '/api/news/dawn', desc: 'Dawn News' },
            cnn: { endpoint: '/api/news/cnn', desc: 'CNN News' },
            cgtn: { endpoint: '/api/news/cgtnWorld', desc: 'CGTN News' },
            geo_urdu: { endpoint: '/api/news/geoUrdu', desc: 'Geo Urdu News' },
            geo: { endpoint: '/api/news/geo', desc: 'Geo News' },
            neo: { endpoint: '/api/news/neo', desc: 'Neo News' },
            express: { endpoint: '/api/news/express', desc: 'Express News' }
        }
    },

    // ==================== APK ====================
    apk: {
        description: 'APK downloaders',
        actions: {
            an1_search: { endpoint: '/api/an1apk/search', desc: 'Search APK (An1)', params: ['query'] },
            an1_download: { endpoint: '/api/an1apk/download', desc: 'Download APK (An1)', params: ['url'] },
            apkpure_search: { endpoint: '/api/apkpure/search', desc: 'Search APK (Apkpure)', params: ['query'] },
            apkpure_download: { endpoint: '/api/apkpure/download', desc: 'Download APK (Apkpure)', params: ['query'] },
            aptoide_search: { endpoint: '/api/aptoide/search', desc: 'Search APK (Aptoide)', params: ['query'] },
            aptoide_download: { endpoint: '/api/aptoide/download', desc: 'Download APK (Aptoide)', params: ['url'] }
        }
    },

    // ==================== PHOTOOXY ====================
    photooxy: {
        description: 'Photo effects and text overlays',
        actions: {
            battlefield: { endpoint: '/api/photooxy/battle4', desc: 'Battlefield effect', params: ['text1', 'text2'] },
            tiktok_effect: { endpoint: '/api/photooxy/tiktok', desc: 'TikTok effect', params: ['text1', 'text2'] },
            custom: { endpoint: '/api/photooxy/custom', desc: 'Custom PhotoOxy', params: ['url', 'text'] }
        }
    },

    // ==================== EPHOTO360 ====================
    ephoto: {
        description: 'ePhoto360 effects and banners',
        actions: {
            wolf_galaxy: { endpoint: '/api/ephoto/wolfGalaxy', desc: 'Wolf Galaxy effect', params: ['text1', 'text2'] },
            free_fire: { endpoint: '/api/ephoto/freeFireBanner', desc: 'Free Fire banner', params: ['text1', 'text2'] },
            apex_legends: { endpoint: '/api/ephoto/apexBanner', desc: 'Apex Legends banner', params: ['text1', 'text2'] },
            custom: { endpoint: '/api/ephoto/custom', desc: 'Custom ePhoto', params: ['url', 'text'] }
        }
    }
};

// ===== MAIN FUNCTION =====
async function onStart({ req, res }) {
    const { apikey, category, action, ...params } = req.query;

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

    // Check if category exists
    if (!CATEGORIES[category]) {
        return res.status(404).json({
            error: 'Category not found',
            message: `"${category}" is not a valid category`,
            available_categories: Object.keys(CATEGORIES)
        });
    }

    // Check if action exists
    const actionData = CATEGORIES[category].actions[action];
    if (!actionData) {
        return res.status(404).json({
            error: 'Action not found',
            message: `"${action}" is not a valid action for "${category}"`,
            available_actions: Object.keys(CATEGORIES[category].actions)
        });
    }

    try {
        // Add apikey to params
        const requestParams = { apikey, ...params };

        // Make the request
        const result = await novaRequest(actionData.endpoint, requestParams);

        return res.json({
            success: true,
            category: category,
            action: action,
            description: actionData.desc,
            data: result
        });

    } catch (error) {
        console.error('Nova API Hub error:', error.message);
        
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
