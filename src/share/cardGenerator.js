/**
 * Card Generator
 * Creates beautiful shareable cards with visualization snapshots
 */

import { generateQRCode, buildShareableURL } from './qrGenerator.js';

// Card dimensions optimized for social media
const CARD_WIDTH = 1200;
const CARD_HEIGHT = 630;

/**
 * Generate shareable card image
 * @param {object} metrics - Repository metrics
 * @param {HTMLCanvasElement} visualizationCanvas - Canvas with visualization
 * @returns {Promise<HTMLCanvasElement>} Card canvas
 */
export async function generateCard(metrics, visualizationCanvas) {
    const canvas = document.createElement('canvas');
    canvas.width = CARD_WIDTH;
    canvas.height = CARD_HEIGHT;
    const ctx = canvas.getContext('2d');

    // Draw background gradient
    drawBackground(ctx);

    // Draw visualization snapshot
    drawVisualization(ctx, visualizationCanvas);

    // Draw tagline
    drawTagline(ctx);

    // Draw repository info
    drawRepoInfo(ctx, metrics);

    // Draw QR code
    await drawQRCode(ctx, metrics.fullName || metrics.name);

    // Draw branding
    drawBranding(ctx);

    // Draw decorative elements
    drawDecorations(ctx);

    return canvas;
}

/**
 * Draw dark gradient background
 */
function drawBackground(ctx) {
    // Create deep space gradient
    const gradient = ctx.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
    gradient.addColorStop(0, '#0f0c29');
    gradient.addColorStop(0.5, '#302b63');
    gradient.addColorStop(1, '#24243e');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

    // Add subtle noise texture effect with dots
    ctx.fillStyle = 'rgba(255, 255, 255, 0.02)';
    for (let i = 0; i < 200; i++) {
        const x = Math.random() * CARD_WIDTH;
        const y = Math.random() * CARD_HEIGHT;
        const size = Math.random() * 2;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
}

/**
 * Draw visualization snapshot in center
 */
function drawVisualization(ctx, visualizationCanvas) {
    const vizWidth = 1000;
    const vizHeight = 380;
    const x = (CARD_WIDTH - vizWidth) / 2;
    const y = 80;

    // Draw rounded rectangle container
    ctx.save();

    // Glow effect
    ctx.shadowBlur = 30;
    ctx.shadowColor = 'rgba(138, 43, 226, 0.5)';

    // Rounded corners
    const radius = 20;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + vizWidth - radius, y);
    ctx.quadraticCurveTo(x + vizWidth, y, x + vizWidth, y + radius);
    ctx.lineTo(x + vizWidth, y + vizHeight - radius);
    ctx.quadraticCurveTo(x + vizWidth, y + vizHeight, x + vizWidth - radius, y + vizHeight);
    ctx.lineTo(x + radius, y + vizHeight);
    ctx.quadraticCurveTo(x, y + vizHeight, x, y + vizHeight - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();

    // Clip to rounded rectangle
    ctx.clip();

    // Draw visualization
    ctx.drawImage(visualizationCanvas, x, y, vizWidth, vizHeight);

    // Border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
}

/**
 * Draw "My Code Sounds Like This" tagline
 */
function drawTagline(ctx) {
    ctx.save();

    ctx.font = 'bold 28px Inter, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    // Gradient text effect
    const gradient = ctx.createLinearGradient(100, 30, 500, 30);
    gradient.addColorStop(0, '#ff6b9d');
    gradient.addColorStop(0.5, '#c44cff');
    gradient.addColorStop(1, '#00d4ff');

    ctx.fillStyle = gradient;
    ctx.fillText('🎵 My Code Sounds Like This', 100, 30);

    ctx.restore();
}

/**
 * Draw repository info and stats
 */
function drawRepoInfo(ctx, metrics) {
    ctx.save();

    const y = 490;

    // Repository name
    ctx.font = 'bold 36px Inter, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    const repoName = metrics.fullName || metrics.repoName || 'Unknown Repository';
    ctx.fillText(repoName, 100, y);

    // Stats line
    ctx.font = '20px Inter, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';

    const stats = [];
    if (metrics.stars) stats.push(`⭐ ${formatNumber(metrics.stars)}`);
    stats.push(`📁 ${formatNumber(metrics.fileCount)} files`);

    // Format scale name from primaryMode
    const scaleName = formatModeName(metrics.primaryMode);
    if (scaleName) stats.push(`🎵 ${scaleName}`);

    ctx.fillText(stats.join('  •  '), 100, y + 45);

    ctx.restore();
}

/**
 * Format mode name for display
 */
function formatModeName(mode) {
    if (!mode) return '';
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
        'blues': 'Blues'
    };
    return names[mode] || mode.charAt(0).toUpperCase() + mode.slice(1);
}

/**
 * Draw QR code
 */
async function drawQRCode(ctx, repoName) {
    try {
        const shareURL = buildShareableURL(repoName);
        const qrCanvas = await generateQRCode(shareURL, 100);

        const x = CARD_WIDTH - 130;
        const y = 480;

        // QR background
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        roundRect(ctx, x - 10, y - 10, 120, 120, 10);
        ctx.fill();

        // Draw QR
        ctx.drawImage(qrCanvas, x, y, 100, 100);

        // Label
        ctx.font = '12px Inter, sans-serif';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.textAlign = 'center';
        ctx.fillText('Scan to listen', x + 50, y + 115);

        ctx.restore();
    } catch (error) {
        console.error('Failed to generate QR code:', error);
    }
}

/**
 * Draw CodeSonify branding
 */
function drawBranding(ctx) {
    ctx.save();

    ctx.font = 'bold 18px Inter, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';

    ctx.fillText('♪ CodeSonify', 100, CARD_HEIGHT - 25);

    // Website
    ctx.font = '16px Inter, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.textAlign = 'right';
    ctx.fillText('codesonify.dev', CARD_WIDTH - 250, CARD_HEIGHT - 25);

    ctx.restore();
}

/**
 * Draw decorative elements
 */
function drawDecorations(ctx) {
    ctx.save();

    // Sound wave icon in top right
    ctx.font = '32px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('🔊', CARD_WIDTH - 100, 45);

    // Subtle gradient overlay at bottom
    const gradient = ctx.createLinearGradient(0, CARD_HEIGHT - 100, 0, CARD_HEIGHT);
    gradient.addColorStop(0, 'transparent');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, CARD_HEIGHT - 100, CARD_WIDTH, 100);

    ctx.restore();
}

/**
 * Helper: Draw rounded rectangle
 */
function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

/**
 * Helper: Format large numbers
 */
function formatNumber(num) {
    if (!num) return '0';
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
}

/**
 * Download card as PNG
 * @param {HTMLCanvasElement} cardCanvas - Card canvas to download
 * @param {string} filename - Filename without extension
 */
export function downloadCardAsPNG(cardCanvas, filename = 'code-nft-card') {
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = cardCanvas.toDataURL('image/png');
    link.click();
}

/**
 * Download audio blob
 * @param {Blob} audioBlob - Audio blob to download
 * @param {string} filename - Filename without extension
 * @param {string} extension - File extension
 */
export function downloadAudio(audioBlob, filename = 'code-music', extension = 'webm') {
    const url = URL.createObjectURL(audioBlob);
    const link = document.createElement('a');
    link.download = `${filename}.${extension}`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
}
