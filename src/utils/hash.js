/**
 * Hash utilities for generating deterministic seeds from strings
 */

/**
 * Simple string hash function (djb2)
 * @param {string} str - String to hash
 * @returns {number} - 32-bit hash value
 */
export function hashString(str) {
    let hash = 5381;
    for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) + hash) + str.charCodeAt(i);
        hash = hash & hash; // Convert to 32-bit integer
    }
    return hash >>> 0; // Ensure positive
}

/**
 * Combine multiple values into a single hash
 * @param  {...any} values - Values to combine
 * @returns {number} - Combined hash
 */
export function combineHashes(...values) {
    let combined = 0;
    for (const value of values) {
        const hash = typeof value === 'string'
            ? hashString(value)
            : typeof value === 'number'
                ? value >>> 0
                : hashString(JSON.stringify(value));

        combined ^= hash;
        combined = ((combined << 5) - combined + hash) >>> 0;
    }
    return combined;
}

/**
 * Generate a deterministic seed from repository metrics
 * @param {object} metrics - Repository metrics object
 * @returns {number} - Seed value
 */
export function generateSeedFromMetrics(metrics) {
    const components = [
        metrics.repoName || '',
        metrics.owner || '',
        metrics.fileCount || 0,
        metrics.totalSize || 0,
        Object.keys(metrics.languages || {}).sort().join(','),
        metrics.maxDepth || 0
    ];

    return combineHashes(...components);
}
