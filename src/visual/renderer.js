/**
 * Canvas Renderer - Premium Dark Space Edition
 * Stunning nebula-inspired visualization with modern aesthetics
 */

import { ParticleSystem } from './particles.js';
import { getPaletteFromLanguages, getThemeForLanguage, hexToRgb, hexToRgba } from './themes.js';

/**
 * Main renderer for the visualizer canvas
 */
export class Renderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');

        this.isRunning = false;
        this.animationId = null;

        // Audio analyser
        this.analyser = null;
        this.waveformData = null;

        // Visual components
        this.particles = null;
        this.palette = ['#ff6b9d', '#c44cff', '#00d4ff'];
        this.theme = null;

        // Background stars
        this.stars = [];
        this.nebulaClouds = [];

        // Metrics
        this.metrics = null;

        // Performance & Animation state
        this.lastTime = 0;
        this.frameCount = 0;
        this.time = 0;

        // Smooth audio level
        this.smoothAudioLevel = 0;
        this.peakLevel = 0;

        // Setup resize handler
        this.handleResize = this.handleResize.bind(this);
        window.addEventListener('resize', this.handleResize);
        this.handleResize();

        // Initialize background elements
        this.initStars();
        this.initNebulaClouds();
    }

    /**
     * Initialize star field
     */
    initStars() {
        this.stars = [];
        const numStars = 150;

        for (let i = 0; i < numStars; i++) {
            this.stars.push({
                x: Math.random(),
                y: Math.random(),
                size: Math.random() * 2 + 0.5,
                brightness: Math.random() * 0.5 + 0.3,
                twinkleSpeed: Math.random() * 2 + 1,
                twinkleOffset: Math.random() * Math.PI * 2
            });
        }
    }

    /**
     * Initialize nebula clouds
     */
    initNebulaClouds() {
        this.nebulaClouds = [];
        const numClouds = 5;

        for (let i = 0; i < numClouds; i++) {
            this.nebulaClouds.push({
                x: Math.random(),
                y: Math.random(),
                radiusX: Math.random() * 0.3 + 0.2,
                radiusY: Math.random() * 0.2 + 0.1,
                rotation: Math.random() * Math.PI,
                rotationSpeed: (Math.random() - 0.5) * 0.0002,
                hue: Math.random() * 60 + 260, // Purple to blue range
                opacity: Math.random() * 0.15 + 0.05
            });
        }
    }

    /**
     * Handle canvas resize
     */
    handleResize() {
        const rect = this.canvas.parentElement.getBoundingClientRect();

        // Skip if container has no dimensions (hidden)
        if (rect.width === 0 || rect.height === 0) {
            return false;
        }

        const dpr = window.devicePixelRatio || 1;

        // Reset the context transform before resizing
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);

        this.canvas.width = rect.width * dpr;
        this.canvas.height = rect.height * dpr;

        this.ctx.scale(dpr, dpr);

        this.width = rect.width;
        this.height = rect.height;

        // Reinitialize particle system with new dimensions
        if (this.particles) {
            this.particles.canvas = this.canvas;
            this.particles.ctx = this.ctx;
        }

        return true;
    }

    /**
     * Initialize renderer with metrics
     * @param {object} metrics - Repository metrics
     * @param {object} analyser - Tone.js analyser
     */
    initialize(metrics, analyser) {
        this.metrics = metrics;
        this.analyser = analyser;

        // Set color palette from languages
        this.palette = getPaletteFromLanguages(metrics.languages);

        // Get theme
        this.theme = getThemeForLanguage(metrics.primaryLanguage);

        // Initialize particle system
        this.particles = new ParticleSystem(this.canvas, this.palette);
        this.particles.maxParticles = Math.min(120, 50 + metrics.complexity * 10);

        // Allocate waveform data buffer
        if (analyser) {
            this.waveformData = new Float32Array(analyser.size);
        }
    }

    /**
     * Start rendering loop
     */
    start() {
        if (this.isRunning) return;

        this.isRunning = true;
        this.lastTime = performance.now();

        // Wait for container to be visible and properly sized before rendering
        this.waitForCanvasReady();
    }

    /**
     * Wait for canvas to have valid dimensions before starting render
     */
    waitForCanvasReady() {
        const tryResize = () => {
            if (!this.isRunning) return;

            // Try to resize
            const success = this.handleResize();

            if (success && this.width > 0 && this.height > 0) {
                // Canvas is ready, start rendering
                console.log(`Canvas ready: ${this.width}x${this.height}`);
                this.render();
            } else {
                // Try again on next frame
                requestAnimationFrame(tryResize);
            }
        };

        // Start trying on next frame (after container becomes visible)
        requestAnimationFrame(tryResize);
    }

    /**
     * Stop rendering loop
     */
    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    /**
     * Main render loop
     */
    render() {
        if (!this.isRunning) return;

        const now = performance.now();
        const deltaTime = (now - this.lastTime) / 1000;
        this.lastTime = now;
        this.frameCount++;
        this.time += deltaTime;

        // Get audio data
        let audioLevel = 0;
        if (this.analyser) {
            this.waveformData = this.analyser.getValue();
            audioLevel = this.getAudioLevel();
        }

        // Smooth audio level for better visuals
        this.smoothAudioLevel += (audioLevel - this.smoothAudioLevel) * 0.15;
        this.peakLevel = Math.max(this.peakLevel * 0.98, audioLevel);

        // Render all layers
        this.drawSpaceBackground();
        this.drawStars();
        this.drawNebulaClouds();

        // Update and draw particles
        if (this.particles) {
            this.particles.update(this.smoothAudioLevel);
            this.particles.drawConnections(80);
            this.particles.draw();
        }

        // Draw waveform
        if (this.waveformData) {
            this.drawDualWaveform();
        }

        // Draw circular visualizer
        this.drawCircularVisualizer();

        // Add subtle vignette
        this.drawVignette();

        // Continue loop
        this.animationId = requestAnimationFrame(() => this.render());
    }

    /**
     * Calculate current audio level (0-1)
     */
    getAudioLevel() {
        if (!this.waveformData) return 0;

        let sum = 0;
        for (let i = 0; i < this.waveformData.length; i++) {
            sum += Math.abs(this.waveformData[i]);
        }
        return Math.min(sum / this.waveformData.length * 3, 1);
    }

    /**
     * Draw deep space gradient background
     */
    drawSpaceBackground() {
        // Create gradient from deep purple to dark blue-black
        const gradient = this.ctx.createRadialGradient(
            this.width / 2, this.height / 2, 0,
            this.width / 2, this.height / 2, Math.max(this.width, this.height) * 0.7
        );

        // Pulsing effect based on audio
        const pulse = 1 + this.smoothAudioLevel * 0.1;

        gradient.addColorStop(0, `rgba(25, 15, 45, ${0.95 * pulse})`);
        gradient.addColorStop(0.3, 'rgba(15, 10, 35, 0.98)');
        gradient.addColorStop(0.6, 'rgba(8, 5, 20, 1)');
        gradient.addColorStop(1, 'rgba(3, 2, 10, 1)');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    /**
     * Draw twinkling star field
     */
    drawStars() {
        for (const star of this.stars) {
            const x = star.x * this.width;
            const y = star.y * this.height;

            // Twinkle effect
            const twinkle = Math.sin(this.time * star.twinkleSpeed + star.twinkleOffset) * 0.5 + 0.5;
            const brightness = star.brightness * (0.5 + twinkle * 0.5);

            // Audio reactive brightness boost
            const audioBoost = 1 + this.smoothAudioLevel * 0.5;

            this.ctx.beginPath();
            this.ctx.arc(x, y, star.size * audioBoost, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(255, 255, 255, ${brightness * audioBoost})`;
            this.ctx.fill();

            // Add glow to larger stars
            if (star.size > 1.5) {
                const glow = this.ctx.createRadialGradient(x, y, 0, x, y, star.size * 4);
                glow.addColorStop(0, `rgba(200, 220, 255, ${brightness * 0.3})`);
                glow.addColorStop(1, 'transparent');

                this.ctx.fillStyle = glow;
                this.ctx.beginPath();
                this.ctx.arc(x, y, star.size * 4, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }
    }

    /**
     * Draw flowing nebula clouds
     */
    drawNebulaClouds() {
        for (const cloud of this.nebulaClouds) {
            // Slowly rotate and drift
            cloud.rotation += cloud.rotationSpeed;

            const x = cloud.x * this.width;
            const y = cloud.y * this.height;
            const rx = cloud.radiusX * this.width;
            const ry = cloud.radiusY * this.height;

            // Audio reactive intensity
            const intensity = cloud.opacity * (1 + this.smoothAudioLevel * 0.5);

            this.ctx.save();
            this.ctx.translate(x, y);
            this.ctx.rotate(cloud.rotation);

            // Create nebula gradient
            const gradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, Math.max(rx, ry));

            // Use palette colors if available, otherwise use hue
            const colorIndex = this.nebulaClouds.indexOf(cloud) % this.palette.length;
            const color = this.palette[colorIndex];
            const rgb = hexToRgb(color);

            gradient.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${intensity * 0.4})`);
            gradient.addColorStop(0.4, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${intensity * 0.2})`);
            gradient.addColorStop(1, 'transparent');

            this.ctx.fillStyle = gradient;
            this.ctx.beginPath();
            this.ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
            this.ctx.fill();

            this.ctx.restore();
        }
    }

    /**
     * Draw dual mirrored waveform - smooth and glowing
     */
    drawDualWaveform() {
        const centerY = this.height / 2;
        const amplitude = this.height * 0.15 * (0.6 + this.smoothAudioLevel * 0.8);

        this.ctx.save();

        // Draw multiple layers for glow and depth
        const layers = [
            { blur: 20, opacity: 0.15, width: 12 },
            { blur: 10, opacity: 0.3, width: 6 },
            { blur: 0, opacity: 0.8, width: 2 }
        ];

        for (const layer of layers) {
            // Create gradient for waveform
            const gradient = this.ctx.createLinearGradient(0, centerY - amplitude, 0, centerY + amplitude);
            gradient.addColorStop(0, hexToRgba(this.palette[0] || '#ff6b9d', layer.opacity));
            gradient.addColorStop(0.5, hexToRgba(this.palette[1] || '#c44cff', layer.opacity));
            gradient.addColorStop(1, hexToRgba(this.palette[2] || '#00d4ff', layer.opacity));

            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = layer.width;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';

            if (layer.blur > 0) {
                this.ctx.shadowBlur = layer.blur;
                this.ctx.shadowColor = this.palette[1] || '#c44cff';
            } else {
                this.ctx.shadowBlur = 0;
            }

            // Draw upper wave
            this.ctx.beginPath();
            const sliceWidth = this.width / this.waveformData.length;

            for (let i = 0; i < this.waveformData.length; i++) {
                const v = this.waveformData[i];

                // Add sine wave motion
                const wave = Math.sin(i * 0.02 + this.time * 2) * 5;
                const y = centerY - Math.abs(v) * amplitude - wave;
                const x = i * sliceWidth;

                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    const prevX = (i - 1) * sliceWidth;
                    const prevV = this.waveformData[i - 1];
                    const prevWave = Math.sin((i - 1) * 0.02 + this.time * 2) * 5;
                    const prevY = centerY - Math.abs(prevV) * amplitude - prevWave;
                    const cpX = (prevX + x) / 2;
                    this.ctx.quadraticCurveTo(prevX, prevY, cpX, (prevY + y) / 2);
                }
            }
            this.ctx.stroke();

            // Draw lower wave (mirrored)
            this.ctx.beginPath();
            for (let i = 0; i < this.waveformData.length; i++) {
                const v = this.waveformData[i];
                const wave = Math.sin(i * 0.02 + this.time * 2) * 5;
                const y = centerY + Math.abs(v) * amplitude + wave;
                const x = i * sliceWidth;

                if (i === 0) {
                    this.ctx.moveTo(x, y);
                } else {
                    const prevX = (i - 1) * sliceWidth;
                    const prevV = this.waveformData[i - 1];
                    const prevWave = Math.sin((i - 1) * 0.02 + this.time * 2) * 5;
                    const prevY = centerY + Math.abs(prevV) * amplitude + prevWave;
                    const cpX = (prevX + x) / 2;
                    this.ctx.quadraticCurveTo(prevX, prevY, cpX, (prevY + y) / 2);
                }
            }
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    /**
     * Draw circular frequency visualizer with glow
     */
    drawCircularVisualizer() {
        if (!this.waveformData) return;

        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const baseRadius = Math.min(this.width, this.height) * 0.1;

        // Pulsing radius
        const pulseRadius = baseRadius * (1 + this.smoothAudioLevel * 0.3);

        this.ctx.save();

        // Number of bars
        const bars = 64;
        const angleStep = (Math.PI * 2) / bars;

        // Draw outer glow ring
        const ringGlow = this.ctx.createRadialGradient(
            centerX, centerY, pulseRadius * 0.8,
            centerX, centerY, pulseRadius * 2
        );
        ringGlow.addColorStop(0, hexToRgba(this.palette[1] || '#c44cff', 0.1 + this.smoothAudioLevel * 0.1));
        ringGlow.addColorStop(1, 'transparent');

        this.ctx.fillStyle = ringGlow;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, pulseRadius * 2, 0, Math.PI * 2);
        this.ctx.fill();

        // Draw frequency bars
        for (let i = 0; i < bars; i++) {
            const dataIndex = Math.floor(i * this.waveformData.length / bars);
            const value = Math.abs(this.waveformData[dataIndex]);

            const barHeight = value * pulseRadius * 2 * (1 + this.peakLevel * 0.5);
            const angle = i * angleStep - Math.PI / 2 + this.time * 0.1;

            const startX = centerX + Math.cos(angle) * pulseRadius;
            const startY = centerY + Math.sin(angle) * pulseRadius;
            const endX = centerX + Math.cos(angle) * (pulseRadius + barHeight);
            const endY = centerY + Math.sin(angle) * (pulseRadius + barHeight);

            // Color from palette with smooth transition
            const colorProgress = (i / bars + this.time * 0.05) % 1;
            const colorIndex = Math.floor(colorProgress * this.palette.length);
            const nextColorIndex = (colorIndex + 1) % this.palette.length;
            const colorMix = (colorProgress * this.palette.length) % 1;

            const color = this.palette[colorIndex % this.palette.length];
            const nextColor = this.palette[nextColorIndex];

            // Gradient for each bar
            const gradient = this.ctx.createLinearGradient(startX, startY, endX, endY);
            gradient.addColorStop(0, hexToRgba(color, 0.4));
            gradient.addColorStop(1, hexToRgba(nextColor, 0.9));

            // Glow
            this.ctx.shadowBlur = 10 + value * 20;
            this.ctx.shadowColor = color;

            this.ctx.strokeStyle = gradient;
            this.ctx.lineWidth = 2 + value * 2;
            this.ctx.lineCap = 'round';

            this.ctx.beginPath();
            this.ctx.moveTo(startX, startY);
            this.ctx.lineTo(endX, endY);
            this.ctx.stroke();
        }

        // Inner ring
        this.ctx.shadowBlur = 0;
        this.ctx.strokeStyle = hexToRgba(this.palette[0] || '#ff6b9d', 0.3);
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, pulseRadius * 0.95, 0, Math.PI * 2);
        this.ctx.stroke();

        // Center glow
        const centerGradient = this.ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, pulseRadius * 0.9
        );
        centerGradient.addColorStop(0, `rgba(255, 255, 255, ${0.15 + this.smoothAudioLevel * 0.15})`);
        centerGradient.addColorStop(0.3, `rgba(255, 255, 255, ${0.05 + this.smoothAudioLevel * 0.05})`);
        centerGradient.addColorStop(1, 'transparent');

        this.ctx.fillStyle = centerGradient;
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, pulseRadius * 0.9, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.restore();
    }

    /**
     * Draw subtle vignette effect
     */
    drawVignette() {
        const gradient = this.ctx.createRadialGradient(
            this.width / 2, this.height / 2, this.height * 0.3,
            this.width / 2, this.height / 2, Math.max(this.width, this.height) * 0.8
        );

        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.4)');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    /**
     * Dispose renderer
     */
    dispose() {
        this.stop();
        window.removeEventListener('resize', this.handleResize);
        if (this.particles) {
            this.particles.clear();
        }
    }
}

// Singleton
let rendererInstance = null;

/**
 * Get or create renderer
 * @param {HTMLCanvasElement} canvas - Canvas element
 */
export function getRenderer(canvas) {
    if (!rendererInstance && canvas) {
        rendererInstance = new Renderer(canvas);
    }
    return rendererInstance;
}
