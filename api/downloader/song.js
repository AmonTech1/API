// api/music/song.js - Hardcoded Music Downloader
const axios = require('axios');
const yts = require('yt-search');

// ===== HARDCODED CONFIGURATION =====
const DL_API = 'https://api.qasimdev.dpdns.org/api/loaderto/download';
const API_KEY = 'xbps-install-Syu';
const TIMEOUT = 120000;
const MAX_RETRIES = 3;
const RETRY_DELAY = 5000;

const meta = {
    name: 'Song Downloader',
    desc: 'Download songs from YouTube (MP3)',
    method: ['get'],
    category: 'downloader',
    params: [
        { name: 'apikey', desc: 'Your personal API key', required: true },
        { name: 'query', desc: 'Song name or YouTube URL', required: true, example: 'Shape of You' }
    ]
};

// ===== HELPER FUNCTIONS =====
const wait = (ms) => new Promise(r => setTimeout(r, ms));

const downloadWithRetry = async (url, retries = MAX_RETRIES) => {
    for (let i = 0; i < retries; i++) {
        try {
            const { data } = await axios.get(DL_API, {
                params: { apiKey: API_KEY, format: 'mp3', url },
                timeout: TIMEOUT
            });
            if (data?.data?.downloadUrl) return data.data;
            throw new Error('No download URL');
        } catch (err) {
            if (i === retries - 1) throw err;
            console.log(`Attempt ${i + 1} failed, retrying in 5s...`);
            await wait(RETRY_DELAY);
        }
    }
    throw new Error('All download attempts failed');
};

const searchYouTube = async (query) => {
    const search = await yts(query);
    if (!search?.videos?.length) return null;
    return search.videos[0];
};

// ===== MAIN FUNCTION =====
async function onStart({ req, res }) {
    const { query } = req.query;
    const apiKey = req.query.apikey || req.headers['x-api-key'];

    if (!query) {
        return res.status(400).json({
            error: 'Missing required parameter',
            message: 'Please provide a song name or YouTube URL',
            example: '/music/song?query=Shape%20of%20You'
        });
    }

    try {
        let video;
        let isUrl = false;

        // Check if it's a YouTube URL
        if (query.includes('youtube.com') || query.includes('youtu.be')) {
            isUrl = true;
            video = { url: query };
            
            // Try to get video info
            try {
                const videoId = query.match(/(?:v=|\/)([a-zA-Z0-9_-]{11})(?:[&?]|$)/)?.[1];
                if (videoId) {
                    const search = await yts({ videoId });
                    if (search?.video) {
                        video.title = search.video.title;
                        video.thumbnail = search.video.thumbnail;
                        video.timestamp = search.video.timestamp;
                        video.author = search.video.author?.name || 'Unknown';
                    }
                }
            } catch (e) {
                // Ignore info fetch errors
            }
        } else {
            // Search YouTube
            const result = await searchYouTube(query);
            if (!result) {
                return res.status(404).json({
                    error: 'No results found',
                    message: `Could not find any results for "${query}"`
                });
            }
            video = result;
            video.url = `https://www.youtube.com/watch?v=${video.videoId}`;
            isUrl = false;
        }

        // Download the audio
        const audio = await downloadWithRetry(video.url);

        // Format response
        return res.json({
            success: true,
            type: isUrl ? 'url' : 'search',
            song: {
                title: audio.title || video.title || 'Unknown Song',
                duration: audio.duration || video.timestamp || 'Unknown',
                author: audio.author || video.author || 'Unknown',
                thumbnail: audio.thumbnail || video.thumbnail || '',
                fileSize: audio.fileSize || audio.size || 'Unknown',
                filename: `${(audio.title || video.title || 'song').replace(/[^\w\s-]/g, '')}.mp3`
            },
            download: {
                url: audio.downloadUrl,
                format: 'mp3'
            },
            source: {
                platform: 'YouTube',
                url: video.url,
                views: video.views || 'Unknown'
            }
        });

    } catch (error) {
        console.error('Download error:', error.message);
        return res.status(500).json({
            error: 'Failed to download song',
            message: error.message || 'Internal server error',
            query: query,
            note: 'Try again or use a different query'
        });
    }
}

module.exports = { meta, onStart };
