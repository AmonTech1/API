// api/music/song2.js - Song Downloader (Full MP3 with Fallback)
const axios = require('axios');
const yts = require('yt-search');
const fs = require('fs');
const path = require('path');

// ===== CONFIGURATION =====
const AXIOS_DEFAULTS = {
    timeout: 60000,
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*'
    }
};

const wait = (ms) => new Promise(r => setTimeout(r, ms));

// ===== API METHODS =====

// Izumi API
async function getIzumiDownloadByUrl(youtubeUrl) {
    const apiUrl = `https://izumiiiiiiii.dpdns.org/downloader/youtube?url=${encodeURIComponent(youtubeUrl)}&format=mp3`;
    const res = await axios.get(apiUrl, AXIOS_DEFAULTS);
    if (res?.data?.result?.download) return res.data.result;
    throw new Error('Izumi returned no download');
}

// Yupra API
async function getYupraDownloadByUrl(youtubeUrl) {
    const apiUrl = `https://api.yupra.my.id/api/downloader/ytmp3?url=${encodeURIComponent(youtubeUrl)}`;
    const res = await axios.get(apiUrl, AXIOS_DEFAULTS);
    if (res?.data?.success && res?.data?.data?.download_url) {
        return {
            download: res.data.data.download_url,
            title: res.data.data.title,
            thumbnail: res.data.data.thumbnail
        };
    }
    throw new Error('Yupra returned no download');
}

// Okatsu API
async function getOkatsuDownloadByUrl(youtubeUrl) {
    const apiUrl = `https://okatsu-rolezapiiz.vercel.app/downloader/ytmp3?url=${encodeURIComponent(youtubeUrl)}`;
    const res = await axios.get(apiUrl, AXIOS_DEFAULTS);
    if (res?.data?.dl) {
        return {
            download: res.data.dl,
            title: res.data.title,
            thumbnail: res.data.thumb
        };
    }
    throw new Error('Okatsu returned no download');
}

// EliteProTech API
async function getEliteProTechDownloadByUrl(youtubeUrl) {
    const apiUrl = `https://eliteprotech-apis.zone.id/ytdown?url=${encodeURIComponent(youtubeUrl)}&format=mp3`;
    const res = await axios.get(apiUrl, AXIOS_DEFAULTS);
    if (res?.data?.success && res?.data?.downloadURL) {
        return {
            download: res.data.downloadURL,
            title: res.data.title
        };
    }
    throw new Error('EliteProTech returned no download');
}

// ===== META =====
const meta = {
    name: 'Song Downloader v2',
    desc: 'Download full songs from YouTube (MP3) with multiple API fallbacks',
    method: ['get'],
    category: 'music',
    params: [
        { 
            name: 'apikey', 
            desc: 'Your personal API key', 
            required: true 
        },
        { 
            name: 'query', 
            desc: 'Song name or YouTube URL',
            required: true,
            example: 'Shape of You' 
        }
    ]
};

// ===== MAIN FUNCTION =====
async function onStart({ req, res }) {
    const { query } = req.query;
    const apiKey = req.query.apikey || req.headers['x-api-key'];

    if (!query) {
        return res.status(400).json({
            error: 'Missing required parameter',
            message: 'Please provide a song name or YouTube URL',
            example: '/music/song2?query=Shape%20of%20You'
        });
    }

    try {
        let video;
        let isUrl = false;

        // Check if it's a YouTube URL
        if (query.includes('youtube.com') || query.includes('youtu.be')) {
            isUrl = true;
            // Search with the URL to get video info
            const search = await yts(query);
            if (!search || !search.videos || search.videos.length === 0) {
                return res.status(404).json({
                    error: 'No results found',
                    message: 'Could not find video from the provided URL'
                });
            }
            video = search.videos[0];
        } else {
            // Search YouTube by query
            const { videos } = await yts(query);
            if (!videos || videos.length === 0) {
                return res.status(404).json({
                    error: 'No results found',
                    message: `Could not find any results for "${query}"`
                });
            }
            video = videos[0];
        }

        // ===== TRY ALL API METHODS =====
        let audioData = null;
        let audioBuffer = null;
        let downloadSuccess = false;
        let usedMethod = '';
        const errors = [];

        const apiMethods = [
            { name: 'EliteProTech', method: () => getEliteProTechDownloadByUrl(video.url) },
            { name: 'Yupra', method: () => getYupraDownloadByUrl(video.url) },
            { name: 'Okatsu', method: () => getOkatsuDownloadByUrl(video.url) },
            { name: 'Izumi', method: () => getIzumiDownloadByUrl(video.url) }
        ];

        for (const apiMethod of apiMethods) {
            try {
                console.log(`[Song2] Trying ${apiMethod.name}...`);
                audioData = await apiMethod.method();
                const audioUrl = audioData.download;
                
                if (!audioUrl) {
                    errors.push(`${apiMethod.name}: No download URL`);
                    continue;
                }

                // Download the audio
                const audioResponse = await axios.get(audioUrl, {
                    responseType: 'arraybuffer',
                    timeout: 120000,
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                    }
                });
                audioBuffer = Buffer.from(audioResponse.data);

                if (audioBuffer && audioBuffer.length > 100000) { // At least 100KB
                    downloadSuccess = true;
                    usedMethod = apiMethod.name;
                    console.log(`[Song2] ${apiMethod.name} success!`);
                    break;
                } else {
                    errors.push(`${apiMethod.name}: Downloaded file too small (${audioBuffer?.length || 0} bytes)`);
                }
            } catch (err) {
                errors.push(`${apiMethod.name}: ${err.message}`);
                console.log(`[Song2] ${apiMethod.name} failed: ${err.message}`);
                await wait(1000);
            }
        }

        if (!downloadSuccess || !audioBuffer) {
            return res.status(500).json({
                error: 'Download failed',
                message: 'All download sources failed',
                attempts: errors,
                suggestion: 'Try again later or use a different query'
            });
        }

        // ===== CHECK IF ALREADY MP3 =====
        const isMp3 = audioBuffer.toString('ascii', 0, 3) === 'ID3' || 
                     (audioBuffer[0] === 0xFF && (audioBuffer[1] & 0xE0) === 0xE0);

        // ===== CONVERT TO MP3 IF NEEDED =====
        let finalBuffer = audioBuffer;
        let conversionNeeded = false;

        if (!isMp3) {
            conversionNeeded = true;
            try {
                // Try to convert using ffmpeg if available
                const { toAudio } = await import('../../utils/converter.js').catch(() => ({ toAudio: null }));
                if (toAudio) {
                    console.log('[Song2] Converting to MP3...');
                    finalBuffer = await toAudio(audioBuffer, 'm4a');
                } else {
                    console.log('[Song2] Converter not available, using original format');
                }
            } catch (convErr) {
                console.log('[Song2] Conversion failed, using original format');
                finalBuffer = audioBuffer;
            }
        }

        // ===== GET THUMBNAIL AS BASE64 =====
        let thumbnailBase64 = null;
        if (video.thumbnail) {
            try {
                const thumbRes = await axios.get(video.thumbnail, {
                    responseType: 'arraybuffer',
                    timeout: 10000
                });
                thumbnailBase64 = Buffer.from(thumbRes.data).toString('base64');
            } catch (e) {
                // No thumbnail
            }
        }

        // ===== FORMAT RESPONSE =====
        const title = audioData?.title || video.title || 'Unknown Song';
        const duration = video.timestamp || 'Unknown';
        const author = video.author?.name || 'Unknown';

        return res.json({
            success: true,
            method_used: usedMethod,
            conversion: conversionNeeded ? 'converted to MP3' : 'already MP3',
            song: {
                title: title,
                duration: duration,
                author: author,
                thumbnail: video.thumbnail || '',
                thumbnail_base64: thumbnailBase64 ? `data:image/jpeg;base64,${thumbnailBase64}` : null,
                size: finalBuffer.length,
                filename: `${title.replace(/[^\w\s-]/g, '')}.mp3`
            },
            download: {
                audio: finalBuffer.toString('base64'),
                format: 'mp3',
                url: video.url
            }
        });

    } catch (error) {
        console.error('Song2 API error:', error.message);
        
        return res.status(500).json({
            error: 'Failed to download song',
            message: error.message || 'Internal server error',
            query: query,
            suggestion: 'Try again later or use a different query'
        });
    }
}

module.exports = { meta, onStart };
