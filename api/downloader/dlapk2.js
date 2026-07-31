// api/downloader/apk-simple.js - Simple APK Downloader
const axios = require('axios');

const meta = {
    name: 'APK Downloader (Simple)',
    desc: 'Download APK from direct URL',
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
            desc: 'Direct APK download URL',
            required: true,
            example: 'https://example.com/app.apk' 
        }
    ]
};

async function onStart({ req, res }) {
    const { url } = req.query;

    if (!url) {
        return res.status(400).json({
            error: 'Missing required parameter',
            message: 'Please provide an APK download URL'
        });
    }

    try {
        // Download the APK
        const response = await axios.get(url, {
            timeout: 60000,
            responseType: 'arraybuffer',
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        // Get filename from URL
        const filename = url.split('/').pop() || 'app.apk';

        // Convert to base64
        const base64 = Buffer.from(response.data).toString('base64');

        return res.json({
            success: true,
            filename: filename,
            size: response.data.length,
            mimetype: response.headers['content-type'] || 'application/vnd.android.package-archive',
            data: base64,
            data_url: `data:application/vnd.android.package-archive;base64,${base64}`
        });

    } catch (error) {
        console.error('APK download error:', error.message);
        return res.status(500).json({
            error: 'Failed to download APK',
            message: error.message || 'Internal server error'
        });
    }
}

module.exports = { meta, onStart };
