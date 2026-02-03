/**
 * GitHub API Integration
 */

import { parseGitHubUrl, buildApiUrl } from './parser.js';

const API_BASE = 'https://api.github.com';

/**
 * Fetch JSON from GitHub API with error handling
 * @param {string} url - API endpoint URL
 * @returns {Promise<object>} - Parsed JSON response
 */
async function fetchGitHubAPI(url) {
    const response = await fetch(url, {
        headers: {
            'Accept': 'application/vnd.github.v3+json'
        }
    });

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('Repository not found. Please check the URL and ensure the repository is public.');
        }
        if (response.status === 403) {
            const rateLimitReset = response.headers.get('X-RateLimit-Reset');
            const resetTime = rateLimitReset
                ? new Date(rateLimitReset * 1000).toLocaleTimeString()
                : 'soon';
            throw new Error(`GitHub API rate limit exceeded. Try again after ${resetTime}.`);
        }
        throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
    }

    return response.json();
}

/**
 * Fetch repository metadata
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @returns {Promise<object>} - Repository metadata
 */
export async function fetchRepoMetadata(owner, repo) {
    const url = buildApiUrl(owner, repo);
    return fetchGitHubAPI(url);
}

/**
 * Fetch repository file tree (recursive)
 * Uses the Trees API with recursive flag for efficiency
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @param {string} branch - Branch name (default: default branch)
 * @returns {Promise<object[]>} - Array of tree items
 */
export async function fetchRepoTree(owner, repo, branch = null) {
    // First, get default branch if not specified
    if (!branch) {
        const repoData = await fetchRepoMetadata(owner, repo);
        branch = repoData.default_branch || 'main';
    }

    // Fetch full tree recursively
    const url = `${API_BASE}/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`;
    const data = await fetchGitHubAPI(url);

    if (data.truncated) {
        console.warn('Repository tree was truncated due to size. Some files may be missing.');
    }

    return data.tree || [];
}

/**
 * Fetch commit count for repository
 * Uses Contributors API as a proxy for activity
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @returns {Promise<number>} - Approximate commit count
 */
export async function fetchCommitCount(owner, repo) {
    try {
        // Use the commits API with per_page=1 to get total from Link header
        const response = await fetch(
            `${API_BASE}/repos/${owner}/${repo}/commits?per_page=1`,
            {
                headers: {
                    'Accept': 'application/vnd.github.v3+json'
                }
            }
        );

        if (!response.ok) {
            return 100; // Default fallback
        }

        // Parse Link header for total count
        const linkHeader = response.headers.get('Link');
        if (linkHeader) {
            const lastMatch = linkHeader.match(/&page=(\d+)>; rel="last"/);
            if (lastMatch) {
                return parseInt(lastMatch[1], 10);
            }
        }

        return 100; // Default if we can't parse
    } catch (error) {
        console.warn('Could not fetch commit count:', error);
        return 100;
    }
}

/**
 * Fetch all repository data needed for sonification
 * @param {string} urlOrShorthand - GitHub URL or owner/repo shorthand
 * @returns {Promise<object>} - Complete repository data
 */
export async function fetchRepositoryData(urlOrShorthand) {
    const parsed = parseGitHubUrl(urlOrShorthand);

    if (!parsed) {
        throw new Error('Invalid GitHub repository URL. Use format: owner/repo or https://github.com/owner/repo');
    }

    const { owner, repo } = parsed;

    // Fetch all data in parallel
    const [metadata, tree, commitCount] = await Promise.all([
        fetchRepoMetadata(owner, repo),
        fetchRepoTree(owner, repo),
        fetchCommitCount(owner, repo)
    ]);

    return {
        owner,
        repo,
        metadata,
        tree,
        commitCount,
        fullName: `${owner}/${repo}`
    };
}
