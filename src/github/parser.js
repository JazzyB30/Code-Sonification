/**
 * GitHub API URL Parser
 */

/**
 * Parse a GitHub URL to extract owner and repo name
 * Supports various URL formats:
 * - https://github.com/owner/repo
 * - https://github.com/owner/repo.git
 * - github.com/owner/repo
 * - owner/repo (shorthand)
 * 
 * @param {string} url - GitHub repository URL or shorthand
 * @returns {object|null} - { owner, repo } or null if invalid
 */
export function parseGitHubUrl(url) {
    if (!url || typeof url !== 'string') return null;

    const trimmed = url.trim();

    // Try shorthand format first: owner/repo
    const shorthandMatch = trimmed.match(/^([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_.-]+?)(?:\.git)?$/);
    if (shorthandMatch) {
        return {
            owner: shorthandMatch[1],
            repo: shorthandMatch[2].replace(/\.git$/, '')
        };
    }

    // Try full URL format
    const urlPatterns = [
        // Standard HTTPS URL
        /^https?:\/\/(?:www\.)?github\.com\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_.-]+?)(?:\.git)?(?:\/.*)?$/,
        // Without protocol
        /^(?:www\.)?github\.com\/([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_.-]+?)(?:\.git)?(?:\/.*)?$/,
        // SSH format
        /^git@github\.com:([a-zA-Z0-9_-]+)\/([a-zA-Z0-9_.-]+?)(?:\.git)?$/
    ];

    for (const pattern of urlPatterns) {
        const match = trimmed.match(pattern);
        if (match) {
            return {
                owner: match[1],
                repo: match[2].replace(/\.git$/, '')
            };
        }
    }

    return null;
}

/**
 * Validate if a string is a valid GitHub repository reference
 * @param {string} url - URL to validate
 * @returns {boolean}
 */
export function isValidGitHubUrl(url) {
    return parseGitHubUrl(url) !== null;
}

/**
 * Build API URL from owner and repo
 * @param {string} owner - Repository owner
 * @param {string} repo - Repository name
 * @returns {string} - API base URL
 */
export function buildApiUrl(owner, repo) {
    return `https://api.github.com/repos/${owner}/${repo}`;
}
