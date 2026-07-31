// api/music/search-all.js - Complete YouTube Search
const yts = require('yt-search');

const meta = {
    name: 'YouTube Search All',
    desc: 'Search videos, playlists, and channels on YouTube',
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
            desc: 'Search term',
            required: true,
            example: 'Ed Sheeran' 
        },
        { 
            name: 'limit', 
            desc: 'Results per category (max: 10)',
            required: false,
            example: '5'
        }
    ]
};

async function onStart({ req, res }) {
    const { query, limit = 5 } = req.query;
    const apiKey = req.query.apikey || req.headers['x-api-key'];

    if (!query) {
        return res.status(400).json({
            error: 'Missing required parameter',
            message: 'Please provide a search query'
        });
    }

    try {
        const searchResults = await yts(query);
        
        if (!searchResults) {
            return res.status(404).json({
                error: 'No results found',
                message: `Could not find any results for "${query}"`
            });
        }

        const limitNum = Math.min(parseInt(limit) || 5, 10);

        const response = {
            success: true,
            query: query,
            videos: (searchResults.videos || []).slice(0, limitNum).map(v => ({
                title: v.title,
                url: v.url,
                videoId: v.videoId,
                thumbnail: v.thumbnail,
                duration: v.timestamp || 'Unknown',
                views: v.views || 'Unknown',
                author: v.author?.name || 'Unknown',
                uploaded: v.ago || 'Unknown'
            })),
            playlists: (searchResults.playlists || []).slice(0, limitNum).map(p => ({
                title: p.title,
                url: p.url,
                listId: p.listId,
                thumbnail: p.thumbnail,
                videoCount: p.videoCount,
                author: p.author?.name || 'Unknown'
            })),
            channels: (searchResults.channels || []).slice(0, limitNum).map(c => ({
                name: c.name,
                url: c.url,
                channelId: c.channelId,
                thumbnail: c.thumbnail,
                subscribers: c.subscribers || 'Unknown'
            })),
            metadata: {
                total_videos: searchResults.videos?.length || 0,
                total_playlists: searchResults.playlists?.length || 0,
                total_channels: searchResults.channels?.length || 0
            }
        };

        return res.json(response);

    } catch (error) {
        console.error('Search error:', error.message);
        return res.status(500).json({
            error: 'Failed to search',
            message: error.message || 'Internal server error',
            query: query
        });
    }
}

module.exports = { meta, onStart };
