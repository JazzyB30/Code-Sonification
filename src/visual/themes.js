/**
 * Visual Themes - Premium Colors
 * Light gradient color palettes for visualization
 */

import { getColorForLanguage } from '../metrics/languages.js';

/**
 * Get color palette from language distribution with lighter tones
 * @param {object} languages - Language distribution object
 * @returns {string[]} - Array of hex colors
 */
export function getPaletteFromLanguages(languages) {
    const colors = [];
    const languageNames = Object.keys(languages).slice(0, 5);

    for (const lang of languageNames) {
        colors.push(getColorForLanguage(lang));
    }

    // Ensure we have at least 3 vibrant colors
    const defaults = ['#ff6b9d', '#c44cff', '#00d4ff', '#00ffaa', '#ffeb3b'];
    while (colors.length < 3) {
        colors.push(defaults[colors.length]);
    }

    return colors;
}

/**
 * Convert hex to RGB
 * @param {string} hex - Hex color
 * @returns {object} - {r, g, b}
 */
export function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : { r: 255, g: 107, b: 157 }; // Default pink
}

/**
 * Convert RGB to hex
 * @param {number} r - Red
 * @param {number} g - Green
 * @param {number} b - Blue
 * @returns {string} - Hex color
 */
export function rgbToHex(r, g, b) {
    return '#' + [r, g, b].map(x => {
        const hex = Math.round(Math.max(0, Math.min(255, x))).toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

/**
 * Interpolate between two colors
 * @param {string} color1 - Start color (hex)
 * @param {string} color2 - End color (hex)
 * @param {number} t - Interpolation factor (0-1)
 * @returns {string} - Interpolated color (hex)
 */
export function lerpColor(color1, color2, t) {
    const c1 = hexToRgb(color1);
    const c2 = hexToRgb(color2);

    const r = c1.r + (c2.r - c1.r) * t;
    const g = c1.g + (c2.g - c1.g) * t;
    const b = c1.b + (c2.b - c1.b) * t;

    return rgbToHex(r, g, b);
}

/**
 * Lighten a color by percentage
 * @param {string} hex - Hex color
 * @param {number} percent - Percentage to lighten (0-100)
 * @returns {string} - Lightened color
 */
export function lightenColor(hex, percent) {
    const rgb = hexToRgb(hex);
    const amount = Math.round(255 * (percent / 100));

    return rgbToHex(
        rgb.r + amount,
        rgb.g + amount,
        rgb.b + amount
    );
}

/**
 * Add alpha to hex color
 * @param {string} hex - Hex color
 * @param {number} alpha - Alpha value (0-1)
 * @returns {string} - RGBA string
 */
export function hexToRgba(hex, alpha) {
    const rgb = hexToRgb(hex);
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}

/**
 * Generate gradient colors from palette
 * @param {string[]} palette - Color palette
 * @param {number} steps - Number of gradient steps
 * @returns {string[]} - Gradient colors
 */
export function generateGradient(palette, steps) {
    if (palette.length < 2) {
        return new Array(steps).fill(palette[0] || '#ff6b9d');
    }

    const gradient = [];
    const segmentLength = (palette.length - 1) / (steps - 1);

    for (let i = 0; i < steps; i++) {
        const position = i * segmentLength;
        const index = Math.floor(position);
        const t = position - index;

        const color1 = palette[Math.min(index, palette.length - 1)];
        const color2 = palette[Math.min(index + 1, palette.length - 1)];

        gradient.push(lerpColor(color1, color2, t));
    }

    return gradient;
}

/**
 * Premium visual themes - lighter and more vibrant
 */
export const VISUAL_THEMES = {
    aurora: {
        background: 'transparent', // Use CSS gradient
        particleGlow: true,
        waveformColor: '#ffffff',
        gridColor: 'rgba(255, 255, 255, 0.08)',
        accentColors: ['#ff6b9d', '#c44cff', '#00d4ff']
    },
    sunset: {
        background: 'transparent',
        particleGlow: true,
        waveformColor: '#fff5f5',
        gridColor: 'rgba(255, 255, 255, 0.08)',
        accentColors: ['#ff9a9e', '#fecfef', '#ffecd2']
    },
    ocean: {
        background: 'transparent',
        particleGlow: true,
        waveformColor: '#e0f7ff',
        gridColor: 'rgba(255, 255, 255, 0.08)',
        accentColors: ['#667eea', '#00d4ff', '#00ffaa']
    },
    cosmic: {
        background: 'transparent',
        particleGlow: true,
        waveformColor: '#ffffff',
        gridColor: 'rgba(255, 255, 255, 0.06)',
        accentColors: ['#c44cff', '#ff6b9d', '#ffeb3b']
    }
};

/**
 * Get theme based on primary language
 * @param {string} language - Primary language
 * @returns {object} - Theme object
 */
export function getThemeForLanguage(language) {
    const languageThemes = {
        'JavaScript': 'sunset',
        'TypeScript': 'ocean',
        'Python': 'aurora',
        'Rust': 'cosmic',
        'Go': 'ocean',
        'Ruby': 'sunset',
        'default': 'aurora'
    };

    const themeName = languageThemes[language] || 'aurora';
    return VISUAL_THEMES[themeName];
}
