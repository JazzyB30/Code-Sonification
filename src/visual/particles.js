/**
 * Particle System - Premium Edition
 * Softer, more elegant particles
 */

import { hexToRgb } from './themes.js';

/**
 * Individual particle
 */
class Particle {
    constructor(x, y, color, config = {}) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.rgb = hexToRgb(color);

        this.radius = config.radius || Math.random() * 4 + 2;
        this.baseRadius = this.radius;
        this.vx = config.vx || (Math.random() - 0.5) * 1.5;
        this.vy = config.vy || (Math.random() - 0.5) * 1.5;

        this.life = 1;
        this.decay = config.decay || 0.003;
        this.opacity = 1;

        this.pulsePhase = Math.random() * Math.PI * 2;
        this.pulseSpeed = 0.03 + Math.random() * 0.03;
    }

    update(audioLevel = 0, width, height) {
        // Gentle audio reactivity
        const audioBoost = 1 + audioLevel * 1.5;
        this.radius = this.baseRadius * audioBoost;

        // Smooth pulse animation
        this.pulsePhase += this.pulseSpeed;
        const pulse = Math.sin(this.pulsePhase) * 0.2 + 0.8;
        this.opacity = this.life * pulse;

        // Gentle movement
        this.x += this.vx;
        this.y += this.vy;

        // Very gentle attraction to center
        const centerX = width / 2;
        const centerY = height / 2;
        const dx = centerX - this.x;
        const dy = centerY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 80) {
            this.vx += (dx / dist) * 0.005;
            this.vy += (dy / dist) * 0.005;
        }

        // Damping
        this.vx *= 0.995;
        this.vy *= 0.995;

        // Decay
        this.life -= this.decay;

        // Wrap around edges
        if (this.x < -20) this.x = width + 20;
        if (this.x > width + 20) this.x = -20;
        if (this.y < -20) this.y = height + 20;
        if (this.y > height + 20) this.y = -20;
    }

    draw(ctx, glow = true) {
        if (this.life <= 0) return;

        ctx.save();

        if (glow) {
            // Soft glow effect
            ctx.shadowBlur = this.radius * 4;
            ctx.shadowColor = this.color;
        }

        ctx.globalAlpha = this.opacity * 0.7;

        // Gradient fill for softer look
        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, this.radius
        );
        gradient.addColorStop(0, `rgba(${this.rgb.r}, ${this.rgb.g}, ${this.rgb.b}, 1)`);
        gradient.addColorStop(0.5, `rgba(${this.rgb.r}, ${this.rgb.g}, ${this.rgb.b}, 0.5)`);
        gradient.addColorStop(1, `rgba(${this.rgb.r}, ${this.rgb.g}, ${this.rgb.b}, 0)`);

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2);
        ctx.fill();

        // Bright center
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 0.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    isAlive() {
        return this.life > 0;
    }
}

/**
 * Particle system manager
 */
export class ParticleSystem {
    constructor(canvas, palette = ['#ff6b9d', '#c44cff', '#00d4ff']) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.palette = palette;
        this.maxParticles = 80;
        this.spawnRate = 1;
        this.glow = true;
    }

    /**
     * Set color palette
     */
    setPalette(palette) {
        this.palette = palette;
    }

    /**
     * Spawn particles
     * @param {number} count - Number of particles to spawn
     * @param {number} audioLevel - Current audio level
     */
    spawn(count, audioLevel = 0) {
        if (this.particles.length >= this.maxParticles) return;

        const width = this.canvas.width;
        const height = this.canvas.height;

        for (let i = 0; i < count && this.particles.length < this.maxParticles; i++) {
            // Spawn from center when audio is active
            let x, y;
            if (audioLevel > 0.3 && Math.random() > 0.4) {
                // Spawn from center
                const angle = Math.random() * Math.PI * 2;
                const dist = 50 + Math.random() * 80;
                x = width / 2 + Math.cos(angle) * dist;
                y = height / 2 + Math.sin(angle) * dist;
            } else {
                // Spawn randomly
                x = Math.random() * width;
                y = Math.random() * height;
            }

            const color = this.palette[Math.floor(Math.random() * this.palette.length)];

            const particle = new Particle(x, y, color, {
                radius: 3 + audioLevel * 3,
                vx: (Math.random() - 0.5) * (0.5 + audioLevel * 2),
                vy: (Math.random() - 0.5) * (0.5 + audioLevel * 2),
                decay: 0.004 + Math.random() * 0.004
            });

            this.particles.push(particle);
        }
    }

    /**
     * Update all particles
     */
    update(audioLevel = 0) {
        const width = this.canvas.width;
        const height = this.canvas.height;

        // Update existing particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(audioLevel, width, height);

            // Remove dead particles
            if (!this.particles[i].isAlive()) {
                this.particles.splice(i, 1);
            }
        }

        // Spawn new particles based on audio
        const spawnCount = Math.ceil(this.spawnRate * (0.5 + audioLevel * 2));
        this.spawn(spawnCount, audioLevel);
    }

    /**
     * Draw all particles
     */
    draw() {
        for (const particle of this.particles) {
            particle.draw(this.ctx, this.glow);
        }
    }

    /**
     * Draw connections between nearby particles
     */
    drawConnections(maxDistance = 70) {
        this.ctx.save();

        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const p1 = this.particles[i];
                const p2 = this.particles[j];

                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxDistance) {
                    const opacity = (1 - dist / maxDistance) * 0.2 * Math.min(p1.opacity, p2.opacity);

                    // Gradient line
                    const gradient = this.ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
                    gradient.addColorStop(0, `rgba(${p1.rgb.r}, ${p1.rgb.g}, ${p1.rgb.b}, ${opacity})`);
                    gradient.addColorStop(1, `rgba(${p2.rgb.r}, ${p2.rgb.g}, ${p2.rgb.b}, ${opacity})`);

                    this.ctx.strokeStyle = gradient;
                    this.ctx.lineWidth = 1;
                    this.ctx.beginPath();
                    this.ctx.moveTo(p1.x, p1.y);
                    this.ctx.lineTo(p2.x, p2.y);
                    this.ctx.stroke();
                }
            }
        }

        this.ctx.restore();
    }

    /**
     * Clear all particles
     */
    clear() {
        this.particles = [];
    }
}
