// api/downloader/apk.js - APK Downloader (All-in-One with Fallback)
const axios = require('axios');

const meta = {
    name: 'APK Downloader',
    desc: 'Search and download APK files from multiple sources',
    method: ['get'],
    category: 'downloader',
    params: [
        { 
            name: 'apikey', 
            desc: 'Your personal API key', 
            required: true 
        },
        { 
            name: 'query', 
            desc: 'APK name to search',
            required: true,
            example: 'Telegram' 
        },
        { 
            name: 'index', 
            desc: 'Result index to download (1-based)',
            required: false,
            example: '1' 
        }
    ]
};

// ===== HELPER FUNCTIONS =====

// Method 1: APK Search via DiscardAPI
async function searchAPKDiscard(query) {
    const { data } = await axios.get('https://discardapi.dpdns.org/api/apk/search', {
        params: { apikey: 'guru', query },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 2: APK Search via API-Qasim (fallback)
async function searchAPKQasim(query) {
    const { data } = await axios.get('https://api-qasim.vercel.app/api/apk/search', {
        params: { query },
        timeout: 15000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 3: APK Download via DiscardAPI
async function downloadAPKDiscard(url) {
    const { data } = await axios.get('https://discardapi.dpdns.org/api/apk/dl/android1', {
        params: { apikey: 'guru', url: encodeURIComponent(url) },
        timeout: 30000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 4: APK Download via Alternative API
async function downloadAPKAlternative(url) {
    const { data } = await axios.get('https://discardapi.onrender.com/api/apk/dl', {
        params: { apikey: 'guru', url: encodeURIComponent(url) },
        timeout: 30000,
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
    });
    return data;
}

// Method 5: Direct APK Download (via direct link)
async function downloadAPKDirect(url) {
    const { data } = await axios.get(url, {
        timeout: 60000,
        responseType: 'arraybuffer',
        headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': '*/*'
        }
    });
    return data;
}

// ===== MAIN FUNCTION =====
async function onStart({ req, res }) {
    const { query, index = 1 } = req.query;

    if (!query) {
        return res.status(400).json({
            error: 'Missing required parameter',
            message: 'Please provide an APK name to search',
            example: '/downloader/apk?query=Telegram'
        });
    }

    const cleanQuery = query.trim();

    try {
        let searchResults = null;
        let usedMethod = '';
        let errors = [];

        // ===== SEARCH: METHOD 1 - Try DiscardAPI =====
        try {
            console.log(`[APK] Searching via DiscardAPI for: ${cleanQuery}`);
            const data = await searchAPKDiscard(cleanQuery);
            if (data?.data && Array.isArray(data.data) && data.data.length > 0) {
                searchResults = data.data;
                usedMethod = 'discardapi-search';
                console.log(`[APK] DiscardAPI search found ${searchResults.length} results`);
            }
        } catch (err) {
            errors.push(`DiscardAPI search: ${err.message}`);
            console.log(`[APK] DiscardAPI search failed: ${err.message}`);
        }

        // ===== SEARCH: METHOD 2 - Try API-Qasim =====
        if (!searchResults) {
            try {
                console.log(`[APK] Searching via Qasim API for: ${cleanQuery}`);
                const data = await searchAPKQasim(cleanQuery);
                if (data?.data && Array.isArray(data.data) && data.data.length > 0) {
                    searchResults = data.data;
                    usedMethod = 'qasim-search';
                    console.log(`[APK] Qasim API search found ${searchResults.length} results`);
                }
            } catch (err) {
                errors.push(`Qasim search: ${err.message}`);
                console.log(`[APK] Qasim API search failed: ${err.message}`);
            }
        }

        // ===== SEARCH: METHOD 3 - Try Direct Web Scrape (fallback) =====
        if (!searchResults) {
            try {
                console.log(`[APK] Trying web search for: ${cleanQuery}`);
                // This would be a web scrape fallback if needed
                // For now, we'll just return an error
                throw new Error('Web search not implemented');
            } catch (err) {
                errors.push(`Web search: ${err.message}`);
                console.log(`[APK] Web search failed: ${err.message}`);
            }
        }

        // ===== CHECK SEARCH RESULTS =====
        if (!searchResults || searchResults.length === 0) {
            return res.status(404).json({
                error: 'No APKs found',
                message: `No APK results found for "${cleanQuery}"`,
                query: cleanQuery,
                attempts: errors,
                suggestion: 'Try a different search term'
            });
        }

        // ===== GET SELECTED APK =====
        const selectedIndex = parseInt(index) - 1;
        if (isNaN(selectedIndex) || selectedIndex < 0 || selectedIndex >= searchResults.length) {
            return res.status(400).json({
                error: 'Invalid index',
                message: `Please provide a valid index between 1 and ${searchResults.length}`,
                query: cleanQuery,
                total_results: searchResults.length,
                results: searchResults.map((r, i) => ({
                    index: i + 1,
                    title: r.judul || r.title || 'Unknown',
                    developer: r.dev || r.developer || 'Unknown',
                    rating: r.rating || 'N/A'
                }))
            });
        }

        const selected = searchResults[selectedIndex];
        const selectedUrl = selected.link || selected.url;

        if (!selectedUrl) {
            return res.status(404).json({
                error: 'Download link not found',
                message: 'Could not find download link for selected APK'
            });
        }

        // ===== DOWNLOAD: Try multiple methods =====
        let downloadResult = null;
        let downloadMethod = '';

        // Try DiscardAPI download
        if (!downloadResult) {
            try {
                console.log(`[APK] Downloading via DiscardAPI: ${selectedUrl}`);
                const data = await downloadAPKDiscard(selectedUrl);
                if (data?.result?.url) {
                    downloadResult = data.result;
                    downloadMethod = 'discardapi-download';
                    console.log(`[APK] DiscardAPI download success`);
                }
            } catch (err) {
                errors.push(`DiscardAPI download: ${err.message}`);
                console.log(`[APK] DiscardAPI download failed: ${err.message}`);
            }
        }

        // Try Alternative download
        if (!downloadResult) {
            try {
                console.log(`[APK] Downloading via Alternative API: ${selectedUrl}`);
                const data = await downloadAPKAlternative(selectedUrl);
                if (data?.result?.url) {
                    downloadResult = data.result;
                    downloadMethod = 'alternative-download';
                    console.log(`[APK] Alternative API download success`);
                }
            } catch (err) {
                errors.push(`Alternative download: ${err.message}`);
                console.log(`[APK] Alternative API download failed: ${err.message}`);
            }
        }

        // Try Direct download
        if (!downloadResult) {
            try {
                console.log(`[APK] Trying direct download: ${selectedUrl}`);
                const data = await downloadAPKDirect(selectedUrl);
                if (data && data.length > 0) {
                    downloadResult = {
                        name: selected.judul || selected.title || 'APK',
                        url: selectedUrl,
                        size: selected.size || 'Unknown',
                        rating: selected.rating || 'N/A',
                        requirement: selected.requirement || 'N/A',
                        rated: selected.rated || 'N/A',
                        published: selected.published || 'N/A',
                        description: selected.desc || selected.description || 'No description',
                        direct: true,
                        data: Buffer.from(data).toString('base64')
                    };
                    downloadMethod = 'direct-download';
                    console.log(`[APK] Direct download success`);
                }
            } catch (err) {
                errors.push(`Direct download: ${err.message}`);
                console.log(`[APK] Direct download failed: ${err.message}`);
            }
        }

        // ===== FINAL CHECK =====
        if (!downloadResult) {
            return res.status(500).json({
                error: 'Download failed',
                message: 'Failed to download APK after multiple attempts',
                query: cleanQuery,
                attempts: errors,
                suggestion: 'Try again later or use a different source'
            });
        }

        // ===== FORMAT RESPONSE =====
        const apkName = downloadResult.name || selected.judul || selected.title || 'APK';
        const safeName = apkName.replace(/[^\w.-]/g, '_');

        return res.json({
            success: true,
            query: cleanQuery,
            search_method: usedMethod,
            download_method: downloadMethod,
            total_results: searchResults.length,
            selected_index: selectedIndex + 1,
            apk: {
                name: apkName,
                developer: downloadResult.dev || selected.dev || 'Unknown',
                rating: downloadResult.rating || selected.rating || 'N/A',
                size: downloadResult.size || selected.size || 'Unknown',
                requirement: downloadResult.requirement || selected.requirement || 'N/A',
                age_rating: downloadResult.rated || selected.rated || 'N/A',
                published: downloadResult.published || selected.published || 'N/A',
                description: downloadResult.description || selected.desc || 'No description',
                thumbnail: selected.thumb || downloadResult.thumbnail || null,
                download_url: downloadResult.url || downloadResult.downloadUrl || null
            },
            all_results: searchResults.map((r, i) => ({
                index: i + 1,
                title: r.judul || r.title || 'Unknown',
                developer: r.dev || r.developer || 'Unknown',
                rating: r.rating || 'N/A',
                size: r.size || 'Unknown'
            }))
        });

    } catch (error) {
        console.error('APK error:', error.message);
        
        return res.status(500).json({
            error: 'Failed to process APK request',
            message: error.message || 'Internal server error',
            query: cleanQuery,
            suggestion: 'Try again later'
        });
    }
}

module.exports = { meta, onStart };
