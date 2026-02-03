/**
 * QR Code Generator
 * Creates QR codes for shareable links
 */

import QRCode from 'qrcode';

/**
 * Generate QR code as canvas element
 * @param {string} url - URL to encode
 * @param {number} size - QR code size in pixels
 * @returns {Promise<HTMLCanvasElement>} Canvas with QR code
 */
export async function generateQRCode(url, size = 120) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;

    await QRCode.toCanvas(canvas, url, {
        width: size,
        margin: 1,
        color: {
            dark: '#ffffff',
            light: '#00000000' // Transparent background
        },
        errorCorrectionLevel: 'M'
    });

    return canvas;
}

/**
 * Generate QR code as data URL
 * @param {string} url - URL to encode
 * @param {number} size - QR code size in pixels
 * @returns {Promise<string>} Data URL of QR code
 */
export async function generateQRCodeDataURL(url, size = 120) {
    return await QRCode.toDataURL(url, {
        width: size,
        margin: 1,
        color: {
            dark: '#ffffff',
            light: '#00000000'
        },
        errorCorrectionLevel: 'M'
    });
}

/**
 * Build shareable URL with repository parameter
 * @param {string} repoName - Repository name (owner/repo)
 * @returns {string} Full shareable URL
 */
export function buildShareableURL(repoName) {
    const baseURL = window.location.origin + window.location.pathname;
    const params = new URLSearchParams({ repo: repoName });
    return `${baseURL}?${params.toString()}`;
}
