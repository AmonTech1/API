// api/downloader/instagram.js - Instagram Downloader (ruhend-scraper + Fallback)
const axios = require('axios');

// Try to import ruhend-scraper, fallback to null if not available
let igdl = null;
try {
    const ruhend = await import('ruhend-scraper');
    igdl = ruhend.igdl;
} catch (e) {
    console.log('[Instagram] ruhend-scraper not installed, using fallback methods');
}

const meta = {
    name: 'Instagram Downloader',
    desc: 'Download Instagram posts, reels & videos',
    method: ['get'],
    category: 'downloader',
    params: [
        { 
            name: 'apikey', 
            desc: 'Your personal API key', 
            required: true 
        },
        { 
            name: 'url', 
            desc: 'Instagram post, reel, or video URL',
            required: true,
            example: 'https://www.instagram.com/p/XXXXXXXXXXX/' 
        }
    ]
};

// ===== HELPER FUNCTIONS =====
function extractUniqueMedia(mediaData = []) {
    const seen = new Set();
    return mediaData.filter((m) => {
        if (!m?.url || seen.has(m.url)) return false;
        seen.add(m.url);
        return true;
    });
}

// ===== FALLBACK API METHODS =====

// Fallback 1: DiscardAPI (dpdns.org)
async function fetchFromDiscardAPI(url) {
    const { data } = await axios.get(
        `https://discardapi.dpdns.org/api/download/instagram?apikey=guru&url=${encodeURIComponent(url)}`,
        {
            timeout: 30000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json, text/plain, */*'
            }
        }
    );
    return data;
}

// Fallback 2: DiscardAPI (onrender.com)
async function fetchFromDiscardRenderAPI(url) {
    const { data } = await axios.get(
        `https://discardapi.onrender.com/api/download/instagram?apikey=guru&url=${encodeURIComponent(url)}`,
        {
            timeout: 30000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json, text/plain, */*'
            }
        }
    );
    return data;
}

// Fallback 3: Ruhend API (alternative endpoint)
async function fetchFromRuhendAPI(url) {
    const { data } = await axios.get(
        `https://ruhend-api.vercel.app/api/instagram?url=${encodeURIComponent(url)}`,
        {
            timeout: 30000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json, text/plain, */*'
            }
        }
    );
    return data;
}

// Fallback 4: Instagram GraphQL API
async function fetchFromGraphQLAPI(url) {
    const shortcodeMatch = url.match(/(?:p|reel|tv)\/([^\/?]+)/);
    if (!shortcodeMatch) throw new Error('Invalid Instagram URL');
    const shortcode = shortcodeMatch[1];
    
    const { data } = await axios.get(
        `https://www.instagram.com/p/${shortcode}/?__a=1&__d=dis`,
        {
            timeout: 15000,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                'Accept': 'application/json'
            }
        }
    );
    return data;
}

// ===== MAIN FUNCTION =====
async function onStart({ req, res }) {
    const { url } = req.query;

    if (!url) {
        return res.status(400).json({
            error: 'Missing required parameter',
            message: 'Please provide an Instagram URL',
            example: '/downloader/instagram?url=https://www.instagram.com/p/XXXXXXXXXXX/'
        });
    }

    // Validate Instagram URL
    const igRegex = /https?:\/\/(www\.)?(instagram\.com|instagr\.am)\/(p|reel|tv)\//i;
    if (!igRegex.test(url)) {
        return res.status(400).json({
            error: 'Invalid URL',
            message: 'Please provide a valid Instagram post, reel, or video URL'
        });
    }

    try {
        let result = null;
        let usedMethod = '';
        let errors = [];

        // ===== PRIMARY METHOD: ruhend-scraper =====
        if (igdl) {
            try {
                console.log(`[Instagram] Trying ruhend-scraper for: ${url}`);
                const res = await igdl(url);
                if (res?.data?.length) {
                    result = res;
                    usedMethod = 'ruhend-scraper';
                    console.log(`[Instagram] ruhend-scraper success`);
                }
            } catch (err) {
                errors.push(`ruhend-scraper: ${err.message}`);
                console.log(`[Instagram] ruhend-scraper failed: ${err.message}`);
            }
        } else {
            errors.push('ruhend-scraper: package not installed');
        }

        // ===== FALLBACK 1: DiscardAPI (dpdns) =====
        if (!result) {
            try {
                console.log(`[Instagram] Trying DiscardAPI (dpdns) for: ${url}`);
                const data = await fetchFromDiscardAPI(url);
                if (data?.result) {
                    result = {
                        data: data.result
                    };
                    usedMethod = 'discardapi-dpdns';
                    console.log(`[Instagram] DiscardAPI (dpdns) success`);
                }
            } catch (err) {
                errors.push(`DiscardAPI (dpdns): ${err.message}`);
                console.log(`[Instagram] DiscardAPI (dpdns) failed: ${err.message}`);
            }
        }

        // ===== FALLBACK 2: DiscardAPI (onrender) =====
        if (!result) {
            try {
                console.log(`[Instagram] Trying DiscardAPI (onrender) for: ${url}`);
                const data = await fetchFromDiscardRenderAPI(url);
                if (data?.result) {
                    result = {
                        data: data.result
                    };
                    usedMethod = 'discardapi-onrender';
                    console.log(`[Instagram] DiscardAPI (onrender) success`);
                }
            } catch (err) {
                errors.push(`DiscardAPI (onrender): ${err.message}`);
                console.log(`[Instagram] DiscardAPI (onrender) failed: ${err.message}`);
            }
        }

        // ===== FALLBACK 3: Ruhend API =====
        if (!result) {
            try {
                console.log(`[Instagram] Trying Ruhend API for: ${url}`);
                const data = await fetchFromRuhendAPI(url);
                if (data?.data && Array.isArray(data.data) && data.data.length > 0) {
                    result = data;
                    usedMethod = 'ruhend-api';
                    console.log(`[Instagram] Ruhend API success`);
                }
            } catch (err) {
                errors.push(`Ruhend API: ${err.message}`);
                console.log(`[Instagram] Ruhend API failed: ${err.message}`);
            }
        }

        // ===== FALLBACK 4: GraphQL API =====
        if (!result) {
            try {
                console.log(`[Instagram] Trying GraphQL API for: ${url}`);
                const data = await fetchFromGraphQLAPI(url);
                if (data?.graphql?.shortcode_media) {
                    const media = data.graphql.shortcode_media;
                    const items = [];
                    
                    if (media.is_video) {
                        items.push({
                            url: media.video_url,
                            type: 'video'
                        });
                    } else if (media.edge_sidecar_to_children) {
                        const edges = media.edge_sidecar_to_children.edges || [];
                        edges.forEach(edge => {
                            const node = edge.node;
                            items.push({
                                url: node.is_video ? node.video_url : node.display_url,
                                type: node.is_video ? 'video' : 'image'
                            });
                        });
                    } else {
                        items.push({
                            url: media.display_url,
                            type: 'image'
                        });
                    }
                    
                    result = {
                        data: items
                    };
                    usedMethod = 'graphql-api';
                    console.log(`[Instagram] GraphQL API success`);
                }
            } catch (err) {
                errors.push(`GraphQL API: ${err.message}`);
                console.log(`[Instagram] GraphQL API failed: ${err.message}`);
            }
        }

        // ===== FINAL CHECK =====
        if (!result || !result.data || result.data.length === 0) {
            return res.status(404).json({
                error: 'No media found',
                message: 'Could not find any downloadable media from this Instagram URL',
                url: url,
                attempts: errors,
                suggestion: 'Make sure the post is public and try again'
            });
        }

        // ===== PROCESS MEDIA =====
        const mediaList = extractUniqueMedia(result.data).slice(0, 20);

        if (mediaList.length === 0) {
            return res.status(404).json({
                error: 'No media found',
                message: 'No downloadable media found in this post'
            });
        }

        // Format response
        const formattedMedia = mediaList.map(m => ({
            url: m.url || m.downloadUrl || m.download_url || m.link || '',
            type: m.type || m.media_type || 
                  (m.url && /\.(mp4|mov|webm|mkv)$/i.test(m.url) ? 'video' : 'image'),
            quality: m.quality || m.resolution || m.label || 'Unknown'
        }));

        // Separate images and videos
        const images = formattedMedia.filter(m => m.type === 'image' || m.type === 'photo');
        const videos = formattedMedia.filter(m => m.type === 'video' || m.type === 'reel');

        return res.json({
            success: true,
            method_used: usedMethod,
            total_media: formattedMedia.length,
            media: {
                images: images,
                videos: videos,
                all: formattedMedia
            }
        });

    } catch (error) {
        console.error('Instagram downloader error:', error.message);
        
        return res.status(500).json({
            error: 'Failed to download Instagram media',
            message: error.message || 'Internal server error',
            url: url,
            suggestion: 'Try again later or use a different URL'
        });
    }
}

module.exports = { meta, onStart };
