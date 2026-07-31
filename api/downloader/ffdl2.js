// api/downloader/facebook.js - Facebook Video Downloader (All-in-One with Fallback)
const axios = require('axios');

const meta = {
    name: 'Facebook Downloader 2',
    desc: 'Download Facebook videos with multiple quality options',
    method: ['get'],
    category: 'Downloader',
    params: [
        { 
            name: 'apikey', 
            desc: 'Your personal API key', 
            required: true 
        },
        { 
            name: 'url', 
            desc: 'Facebook video URL',
            required: true,
            example: 'https://www.facebook.com/watch?v=123456789' 
        },
        { 
            name: 'quality', 
            desc: 'Video quality (hd, sd, or auto)',
            required: false,
            options: ['hd', 'sd', 'auto'],
            example: 'hd' 
        }
    ]
};

// ===== AXIOS DEFAULTS =====
const AXIOS_DEFAULTS = {
    timeout: 60000,
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*'
    }
};

// ===== HELPER FUNCTIONS =====

// Method 1: Gtech API
async function fetchFromGtechAPI(url) {
    const { data } = await axios.get(
        `https://gtech-api-xtp1.onrender.com/api/download/fb?url=${encodeURIComponent(url)}&apikey=APIKEY`,
        AXIOS_DEFAULTS
    );
    return data;
}

// Method 2: DiscardAPI
async function fetchFromDiscardAPI(url) {
    const { data } = await axios.get(
        `https://discardapi.dpdns.org/api/download/facebook?apikey=guru&url=${encodeURIComponent(url)}`,
        AXIOS_DEFAULTS
    );
    return data;
}

// Method 3: DiscardAPI (onrender)
async function fetchFromDiscardRenderAPI(url) {
    const { data } = await axios.get(
        `https://discardapi.onrender.com/api/download/facebook?apikey=guru&url=${encodeURIComponent(url)}`,
        AXIOS_DEFAULTS
    );
    return data;
}

// Method 4: API-Qasim
async function fetchFromQasimAPI(url) {
    const { data } = await axios.get(
        `https://api-qasim.vercel.app/api/download/facebook?url=${encodeURIComponent(url)}`,
        AXIOS_DEFAULTS
    );
    return data;
}

// Method 5: Alternative Facebook API
async function fetchFromAlternativeAPI(url) {
    const { data } = await axios.get(
        `https://fb-api.vercel.app/api/download?url=${encodeURIComponent(url)}`,
        AXIOS_DEFAULTS
    );
    return data;
}

// ===== MAIN FUNCTION =====
async function onStart({ req, res }) {
    const { url, quality = 'hd' } = req.query;

    if (!url) {
        return res.status(400).json({
            error: 'Missing required parameter',
            message: 'Please provide a Facebook video URL',
            example: '/downloader/facebook?url=https://www.facebook.com/watch?v=123456789'
        });
    }

    // Validate Facebook URL
    if (!/facebook\.com|fb\.watch/i.test(url)) {
        return res.status(400).json({
            error: 'Invalid URL',
            message: 'Please provide a valid Facebook video URL'
        });
    }

    try {
        let result = null;
        let usedMethod = '';
        let errors = [];

        // ===== METHOD 1: Try Gtech API =====
        try {
            console.log(`[Facebook] Trying Gtech API for: ${url}`);
            const data = await fetchFromGtechAPI(url);
            if (data?.status && data?.data?.data && Array.isArray(data.data.data) && data.data.data.length > 0) {
                result = data.data;
                usedMethod = 'gtech-api';
                console.log(`[Facebook] Gtech API success`);
            }
        } catch (err) {
            errors.push(`Gtech API: ${err.message}`);
            console.log(`[Facebook] Gtech API failed: ${err.message}`);
        }

        // ===== METHOD 2: Try DiscardAPI (dpdns) =====
        if (!result) {
            try {
                console.log(`[Facebook] Trying DiscardAPI (dpdns) for: ${url}`);
                const data = await fetchFromDiscardAPI(url);
                if (data?.result) {
                    result = {
                        data: data.result
                    };
                    usedMethod = 'discardapi-dpdns';
                    console.log(`[Facebook] DiscardAPI (dpdns) success`);
                }
            } catch (err) {
                errors.push(`DiscardAPI (dpdns): ${err.message}`);
                console.log(`[Facebook] DiscardAPI (dpdns) failed: ${err.message}`);
            }
        }

        // ===== METHOD 3: Try DiscardAPI (onrender) =====
        if (!result) {
            try {
                console.log(`[Facebook] Trying DiscardAPI (onrender) for: ${url}`);
                const data = await fetchFromDiscardRenderAPI(url);
                if (data?.result) {
                    result = {
                        data: data.result
                    };
                    usedMethod = 'discardapi-onrender';
                    console.log(`[Facebook] DiscardAPI (onrender) success`);
                }
            } catch (err) {
                errors.push(`DiscardAPI (onrender): ${err.message}`);
                console.log(`[Facebook] DiscardAPI (onrender) failed: ${err.message}`);
            }
        }

        // ===== METHOD 4: Try Qasim API =====
        if (!result) {
            try {
                console.log(`[Facebook] Trying Qasim API for: ${url}`);
                const data = await fetchFromQasimAPI(url);
                if (data?.data) {
                    result = {
                        data: data.data
                    };
                    usedMethod = 'qasim-api';
                    console.log(`[Facebook] Qasim API success`);
                }
            } catch (err) {
                errors.push(`Qasim API: ${err.message}`);
                console.log(`[Facebook] Qasim API failed: ${err.message}`);
            }
        }

        // ===== METHOD 5: Try Alternative API =====
        if (!result) {
            try {
                console.log(`[Facebook] Trying Alternative API for: ${url}`);
                const data = await fetchFromAlternativeAPI(url);
                if (data?.data) {
                    result = {
                        data: data.data
                    };
                    usedMethod = 'alternative-api';
                    console.log(`[Facebook] Alternative API success`);
                }
            } catch (err) {
                errors.push(`Alternative API: ${err.message}`);
                console.log(`[Facebook] Alternative API failed: ${err.message}`);
            }
        }

        // ===== FINAL CHECK =====
        if (!result || !result.data) {
            return res.status(404).json({
                error: 'No video found',
                message: 'Could not find any downloadable video from this Facebook URL',
                url: url,
                attempts: errors,
                suggestion: 'Make sure the video is public and try again'
            });
        }

        // ===== FORMAT RESPONSE =====
        let videos = [];
        let title = 'Facebook Video';
        let thumbnail = null;

        // Parse different response formats
        if (Array.isArray(result.data)) {
            videos = result.data;
        } else if (Array.isArray(result.data.data)) {
            videos = result.data.data;
        } else if (result.data.videos) {
            videos = result.data.videos;
        } else if (result.data.download) {
            videos = [result.data];
        } else if (result.data.url) {
            videos = [result.data];
        } else {
            videos = [result.data];
        }

        // Extract title and thumbnail
        title = result.title || result.data?.title || result.data?.name || 'Facebook Video';
        thumbnail = result.thumbnail || result.data?.thumbnail || result.data?.thumb || null;

        // Filter and sort videos by quality
        const videoList = videos
            .filter(v => v.url || v.downloadUrl || v.download_url)
            .map(v => ({
                url: v.url || v.downloadUrl || v.download_url || v.link || '',
                quality: v.quality || v.resolution || v.label || 'Unknown',
                format: v.format || v.type || 'mp4',
                size: v.size || 'Unknown'
            }));

        // Sort by quality (highest first)
        videoList.sort((a, b) => {
            const qa = parseInt(a.quality, 10) || 0;
            const qb = parseInt(b.quality, 10) || 0;
            return qb - qa;
        });

        // Select video based on quality preference
        let selectedVideo;
        if (quality === 'hd' && videoList.length > 0) {
            selectedVideo = videoList[0]; // Highest quality
        } else if (quality === 'sd' && videoList.length > 1) {
            selectedVideo = videoList[videoList.length - 1]; // Lowest quality
        } else {
            selectedVideo = videoList[0] || null;
        }

        if (!selectedVideo) {
            return res.status(404).json({
                error: 'No video found',
                message: 'Could not find a downloadable video'
            });
        }

        // Ensure URL is absolute
        let videoUrl = selectedVideo.url;
        if (videoUrl && !videoUrl.startsWith('http')) {
            videoUrl = `https://gtech-api-xtp1.onrender.com${videoUrl}`;
        }

        return res.json({
            success: true,
            method_used: usedMethod,
            quality: quality,
            video: {
                title: title,
                url: videoUrl,
                quality: selectedVideo.quality || 'Unknown',
                format: selectedVideo.format || 'mp4',
                size: selectedVideo.size || 'Unknown',
                thumbnail: thumbnail
            },
            all_qualities: videoList.map(v => ({
                quality: v.quality,
                url: v.url,
                size: v.size || 'Unknown'
            }))
        });

    } catch (error) {
        console.error('Facebook downloader error:', error.message);
        
        return res.status(500).json({
            error: 'Failed to download Facebook video',
            message: error.message || 'Internal server error',
            url: url,
            suggestion: 'Try again later or use a different URL'
        });
    }
}

module.exports = { meta, onStart };
