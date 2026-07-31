// api/stalk/npm.js - NPM Package Stalker (All-in-One with Fallback)
const axios = require('axios');

const meta = {
    name: 'NPM Package Stalker',
    desc: 'Get detailed information about an NPM package',
    method: ['get'],
    category: 'Stalk',
    params: [
        { 
            name: 'apikey', 
            desc: 'Your personal API key', 
            required: true 
        },
        { 
            name: 'package', 
            desc: 'NPM package name to lookup',
            required: true,
            example: 'axios' 
        }
    ]
};

// ===== HELPER FUNCTIONS =====

// Method 1: Official NPM Registry API
async function fetchFromNPMRegistry(packageName) {
    const { data } = await axios.get(`https://registry.npmjs.org/${packageName}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Nova-API/1.0',
            'Accept': 'application/json'
        }
    });
    return data;
}

// Method 2: NPM API via unpkg
async function fetchFromUnpkg(packageName) {
    const { data } = await axios.get(`https://unpkg.com/${packageName}/package.json`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Nova-API/1.0',
            'Accept': 'application/json'
        }
    });
    return data;
}

// Method 3: NPM API via jsdelivr
async function fetchFromJsDelivr(packageName) {
    const { data } = await axios.get(`https://data.jsdelivr.com/v1/package/npm/${packageName}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Nova-API/1.0',
            'Accept': 'application/json'
        }
    });
    return data;
}

// Method 4: NPM API via npms.io
async function fetchFromNpmsIO(packageName) {
    const { data } = await axios.get(`https://api.npms.io/v2/package/${packageName}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Nova-API/1.0',
            'Accept': 'application/json'
        }
    });
    return data;
}

// Method 5: NPM API via packagephobia (for size info)
async function fetchFromPackagePhobia(packageName) {
    const { data } = await axios.get(`https://packagephobia.com/api.json?p=${packageName}`, {
        timeout: 15000,
        headers: {
            'User-Agent': 'Nova-API/1.0',
            'Accept': 'application/json'
        }
    });
    return data;
}

// ===== MAIN FUNCTION =====
async function onStart({ req, res }) {
    const { package: packageName } = req.query;

    if (!packageName) {
        return res.status(400).json({
            error: 'Missing required parameter',
            message: 'Please provide an NPM package name',
            example: '/stalk/npm?package=axios'
        });
    }

    // Clean package name
    const cleanPackage = packageName.trim().toLowerCase();

    if (!cleanPackage) {
        return res.status(400).json({
            error: 'Invalid package name',
            message: 'Please provide a valid NPM package name'
        });
    }

    try {
        let result = null;
        let usedMethod = '';
        let errors = [];
        let rawData = null;

        // ===== METHOD 1: Try Official NPM Registry =====
        try {
            console.log(`[NPM] Trying NPM Registry for: ${cleanPackage}`);
            const data = await fetchFromNPMRegistry(cleanPackage);
            if (data?.name) {
                result = data;
                usedMethod = 'npm-registry';
                console.log(`[NPM] NPM Registry success for: ${cleanPackage}`);
            }
        } catch (err) {
            errors.push(`NPM Registry: ${err.message}`);
            console.log(`[NPM] NPM Registry failed: ${err.message}`);
        }

        // ===== METHOD 2: Try Unpkg =====
        if (!result) {
            try {
                console.log(`[NPM] Trying Unpkg for: ${cleanPackage}`);
                const data = await fetchFromUnpkg(cleanPackage);
                if (data?.name) {
                    // Build a result structure similar to NPM Registry
                    result = {
                        name: data.name,
                        version: data.version,
                        description: data.description,
                        author: data.author,
                        repository: data.repository,
                        homepage: data.homepage,
                        license: data.license,
                        keywords: data.keywords || [],
                        maintainers: data.maintainers || [],
                        dist: {
                            tarball: `https://unpkg.com/${data.name}@${data.version}/`,
                            shasum: data._integrity || 'N/A'
                        },
                        'dist-tags': {
                            latest: data.version
                        },
                        versions: {
                            [data.version]: data
                        }
                    };
                    usedMethod = 'unpkg';
                    console.log(`[NPM] Unpkg success for: ${cleanPackage}`);
                }
            } catch (err) {
                errors.push(`Unpkg: ${err.message}`);
                console.log(`[NPM] Unpkg failed: ${err.message}`);
            }
        }

        // ===== METHOD 3: Try jsDelivr =====
        if (!result) {
            try {
                console.log(`[NPM] Trying jsDelivr for: ${cleanPackage}`);
                const data = await fetchFromJsDelivr(cleanPackage);
                if (data?.name) {
                    // Build a result structure
                    result = {
                        name: data.name,
                        version: data.versions?.[0] || 'N/A',
                        description: data.description || 'N/A',
                        author: data.author || 'N/A',
                        repository: data.repository || 'N/A',
                        homepage: data.homepage || 'N/A',
                        license: data.license || 'N/A',
                        keywords: data.keywords || [],
                        maintainers: data.maintainers || [],
                        dist: {
                            tarball: `https://cdn.jsdelivr.net/npm/${data.name}/`,
                            shasum: 'N/A'
                        },
                        'dist-tags': {
                            latest: data.versions?.[0] || 'N/A'
                        },
                        versions: {}
                    };
                    // Add versions
                    if (data.versions) {
                        data.versions.forEach(v => {
                            result.versions[v] = { version: v };
                        });
                    }
                    usedMethod = 'jsdelivr';
                    console.log(`[NPM] jsDelivr success for: ${cleanPackage}`);
                }
            } catch (err) {
                errors.push(`jsDelivr: ${err.message}`);
                console.log(`[NPM] jsDelivr failed: ${err.message}`);
            }
        }

        // ===== METHOD 4: Try npms.io =====
        if (!result) {
            try {
                console.log(`[NPM] Trying npms.io for: ${cleanPackage}`);
                const data = await fetchFromNpmsIO(cleanPackage);
                if (data?.collected?.metadata) {
                    const meta = data.collected.metadata;
                    result = {
                        name: meta.name,
                        version: meta.version,
                        description: meta.description,
                        author: meta.author || 'N/A',
                        repository: meta.repository || 'N/A',
                        homepage: meta.homepage || 'N/A',
                        license: meta.license || 'N/A',
                        keywords: meta.keywords || [],
                        maintainers: meta.maintainers || [],
                        dist: {
                            tarball: `https://registry.npmjs.org/${meta.name}/-/${meta.name}-${meta.version}.tgz`,
                            shasum: 'N/A'
                        },
                        'dist-tags': {
                            latest: meta.version
                        },
                        versions: {
                            [meta.version]: meta
                        },
                        evaluation: data.evaluation || {}
                    };
                    usedMethod = 'npms-io';
                    console.log(`[NPM] npms.io success for: ${cleanPackage}`);
                }
            } catch (err) {
                errors.push(`npms.io: ${err.message}`);
                console.log(`[NPM] npms.io failed: ${err.message}`);
            }
        }

        // ===== METHOD 5: Try PackagePhobia =====
        if (!result) {
            try {
                console.log(`[NPM] Trying PackagePhobia for: ${cleanPackage}`);
                const data = await fetchFromPackagePhobia(cleanPackage);
                if (data) {
                    // Build a result structure
                    result = {
                        name: cleanPackage,
                        version: data.version || 'N/A',
                        description: data.description || 'N/A',
                        author: data.author || 'N/A',
                        repository: data.repository || 'N/A',
                        homepage: data.homepage || 'N/A',
                        license: data.license || 'N/A',
                        keywords: [],
                        maintainers: [],
                        dist: {
                            tarball: `https://registry.npmjs.org/${cleanPackage}/-/`,
                            shasum: 'N/A'
                        },
                        'dist-tags': {
                            latest: data.version || 'N/A'
                        },
                        versions: {},
                        size: {
                            publish: data.publishSize,
                            install: data.installSize,
                            files: data.files || []
                        }
                    };
                    usedMethod = 'packagephobia';
                    console.log(`[NPM] PackagePhobia success for: ${cleanPackage}`);
                }
            } catch (err) {
                errors.push(`PackagePhobia: ${err.message}`);
                console.log(`[NPM] PackagePhobia failed: ${err.message}`);
            }
        }

        // ===== FINAL CHECK =====
        if (!result) {
            return res.status(404).json({
                error: 'Package not found',
                message: `NPM package "${cleanPackage}" not found or API unavailable`,
                package: cleanPackage,
                attempts: errors,
                suggestion: 'Check the package name and try again'
            });
        }

        // ===== FORMAT RESPONSE =====
        const versionCount = result.versions ? Object.keys(result.versions).length : 0;
        const authorName = typeof result.author === 'object' 
            ? result.author.name || result.author.username || 'Unknown' 
            : (result.author || 'Unknown');
        const latestVersion = result['dist-tags']?.latest || result.version || 'N/A';
        const repoUrl = result.repository?.url || result.repository || 'No repository available';
        const homepageUrl = result.homepage || 'No homepage available';

        // Get package size info if available
        const sizeInfo = result.size || {};

        return res.json({
            success: true,
            package: cleanPackage,
            method_used: usedMethod,
            info: {
                name: result.name || cleanPackage,
                version: latestVersion,
                description: result.description || 'No description',
                author: authorName,
                license: result.license || 'N/A',
                keywords: result.keywords || [],
                total_versions: versionCount,
                repository: repoUrl,
                homepage: homepageUrl,
                npm_url: `https://npmjs.com/package/${result.name || cleanPackage}`,
                unpkg_url: `https://unpkg.com/${result.name || cleanPackage}`,
                jsdelivr_url: `https://cdn.jsdelivr.net/npm/${result.name || cleanPackage}`
            },
            stats: {
                version_count: versionCount,
                latest_version: latestVersion,
                publish_size: sizeInfo.publish ? `${(sizeInfo.publish / 1024).toFixed(2)} KB` : 'N/A',
                install_size: sizeInfo.install ? `${(sizeInfo.install / 1024).toFixed(2)} KB` : 'N/A',
                file_count: sizeInfo.files ? sizeInfo.files.length : 'N/A'
            },
            maintainers: result.maintainers || [],
            versions: Object.keys(result.versions || {}).slice(0, 10).map(v => ({
                version: v,
                published: result.versions?.[v]?.publish_time || 'N/A'
            }))
        });

    } catch (error) {
        console.error('NPM API error:', error.message);
        
        return res.status(500).json({
            error: 'Failed to fetch NPM package info',
            message: error.message || 'Internal server error',
            package: cleanPackage,
            suggestion: 'Try again later or check the package name'
        });
    }
}

module.exports = { meta, onStart };
