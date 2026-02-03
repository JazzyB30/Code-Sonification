/**
 * Repository Metrics Analyzer
 * Extracts musical parameters from code structure
 */

import { detectLanguage, getModeForLanguage } from './languages.js';
import { generateSeedFromMetrics } from '../utils/hash.js';

/**
 * Analyze repository tree and extract metrics
 * @param {object} repoData - Data from GitHub API
 * @returns {object} - Extracted metrics for sonification
 */
export function analyzeRepository(repoData) {
    const { tree, metadata, owner, repo, commitCount } = repoData;

    // Separate files and directories
    const files = tree.filter(item => item.type === 'blob');
    const directories = tree.filter(item => item.type === 'tree');

    // Count languages
    const languageCounts = {};
    let totalCodeFiles = 0;

    for (const file of files) {
        const language = detectLanguage(file.path);
        if (language) {
            languageCounts[language] = (languageCounts[language] || 0) + 1;
            totalCodeFiles++;
        }
    }

    // Calculate language percentages
    const languages = {};
    for (const [lang, count] of Object.entries(languageCounts)) {
        languages[lang] = {
            count,
            percentage: totalCodeFiles > 0 ? (count / totalCodeFiles * 100) : 0
        };
    }

    // Sort by count descending
    const sortedLanguages = Object.entries(languages)
        .sort((a, b) => b[1].count - a[1].count)
        .reduce((acc, [lang, data]) => {
            acc[lang] = data;
            return acc;
        }, {});

    // Calculate directory depths
    const depths = files.map(file => file.path.split('/').length - 1);
    const maxDepth = Math.max(0, ...depths);
    const avgDepth = depths.length > 0
        ? depths.reduce((sum, d) => sum + d, 0) / depths.length
        : 0;

    // Estimate total size (in bytes)
    const totalSize = files.reduce((sum, file) => sum + (file.size || 0), 0);

    // Estimate lines of code (rough: ~25 bytes per line average)
    const estimatedLOC = Math.round(totalSize / 25);

    // Get primary language (most common)
    const primaryLanguage = Object.keys(sortedLanguages)[0] || 'Unknown';
    const primaryMode = getModeForLanguage(primaryLanguage);

    // Calculate complexity factors
    const fileCount = files.length;
    const dirCount = directories.length;

    // Build metrics object
    const metrics = {
        // Repository info
        repoName: repo,
        owner: owner,
        fullName: `${owner}/${repo}`,
        description: metadata?.description || '',
        stars: metadata?.stargazers_count || 0,

        // File metrics
        fileCount,
        dirCount,
        codeFileCount: totalCodeFiles,
        totalSize,
        estimatedLOC,

        // Structure metrics
        maxDepth,
        avgDepth: Math.round(avgDepth * 10) / 10,

        // Language metrics
        languages: sortedLanguages,
        primaryLanguage,
        languageCount: Object.keys(sortedLanguages).length,

        // Activity metrics
        commitCount,

        // Musical mapping
        primaryMode,

        // Derived musical parameters
        tempo: calculateTempo(fileCount, estimatedLOC),
        complexity: calculateComplexity(maxDepth, Object.keys(sortedLanguages).length),
        density: calculateDensity(estimatedLOC, fileCount),
        energy: calculateEnergy(commitCount, metadata?.stargazers_count || 0)
    };

    // Add deterministic seed
    metrics.seed = generateSeedFromMetrics(metrics);

    return metrics;
}

/**
 * Calculate tempo from metrics (60-180 BPM range)
 * More code = faster tempo
 */
function calculateTempo(fileCount, loc) {
    // Base tempo on normalized file count and LOC
    const fileScore = Math.min(fileCount / 500, 1); // Cap at 500 files
    const locScore = Math.min(loc / 50000, 1);      // Cap at 50k LOC

    const combined = (fileScore + locScore) / 2;

    // Map to tempo range 70-150 BPM
    return Math.round(70 + combined * 80);
}

/**
 * Calculate complexity score (1-10)
 * Based on directory depth and language variety
 */
function calculateComplexity(maxDepth, languageCount) {
    const depthScore = Math.min(maxDepth / 8, 1) * 5;
    const langScore = Math.min(languageCount / 6, 1) * 5;

    return Math.round(depthScore + langScore);
}

/**
 * Calculate note density (1-10)
 * Based on LOC per file ratio
 */
function calculateDensity(loc, fileCount) {
    if (fileCount === 0) return 5;

    const avgLOC = loc / fileCount;
    // 50 LOC/file = low density, 500 LOC/file = high density
    const normalized = Math.min(avgLOC / 500, 1);

    return Math.round(1 + normalized * 9);
}

/**
 * Calculate energy level (1-10)
 * Based on activity (commits) and popularity (stars)
 */
function calculateEnergy(commits, stars) {
    const commitScore = Math.min(commits / 1000, 1) * 5;
    const starScore = Math.min(stars / 10000, 1) * 5;

    return Math.round(Math.max(1, commitScore + starScore));
}

/**
 * Format metrics for display
 * @param {object} metrics - Raw metrics
 * @returns {object} - Display-friendly metrics
 */
export function formatMetricsForDisplay(metrics) {
    return {
        fileCount: metrics.fileCount.toLocaleString(),
        estimatedLOC: metrics.estimatedLOC.toLocaleString(),
        maxDepth: metrics.maxDepth,
        scaleName: formatModeName(metrics.primaryMode),
        tempo: metrics.tempo,
        languages: metrics.languages
    };
}

/**
 * Format mode name for display
 */
function formatModeName(mode) {
    const names = {
        'major': 'Major',
        'ionian': 'Ionian',
        'dorian': 'Dorian',
        'phrygian': 'Phrygian',
        'lydian': 'Lydian',
        'mixolydian': 'Mixolydian',
        'aeolian': 'Aeolian',
        'locrian': 'Locrian',
        'harmonic_minor': 'Harmonic Minor',
        'melodic_minor': 'Melodic Minor',
        'pentatonic_major': 'Pentatonic',
        'pentatonic_minor': 'Minor Pent.',
        'blues': 'Blues',
        'chromatic': 'Chromatic',
        'wholetone': 'Whole Tone',
        'diminished': 'Diminished',
        'lydian_dominant': 'Lydian Dom.',
        'phrygian_dominant': 'Phrygian Dom.'
    };

    return names[mode] || mode;
}
