/**
 * Playback Controller
 * Manages audio transport and UI state
 */

import * as Tone from 'tone';
import { getComposer } from './composer.js';

/**
 * Playback state manager
 */
class PlaybackController {
    constructor() {
        this.isPlaying = false;
        this.isPaused = false;
        this.onStateChange = null;
        this.onTimeUpdate = null;
        this.composer = getComposer();
    }

    /**
     * Initialize audio context (must be called from user gesture)
     */
    async initAudio() {
        if (Tone.context.state !== 'running') {
            await Tone.start();
        }
    }

    /**
     * Load and prepare composition from metrics
     * @param {object} metrics - Repository metrics
     */
    async loadComposition(metrics) {
        await this.initAudio();
        await this.composer.initialize(metrics);
    }

    /**
     * Start or resume playback
     */
    async play() {
        await this.initAudio();

        if (this.isPaused) {
            this.composer.resume();
        } else {
            await this.composer.start();
        }

        this.isPlaying = true;
        this.isPaused = false;
        this.notifyStateChange();
    }

    /**
     * Pause playback
     */
    pause() {
        this.composer.pause();
        this.isPlaying = false;
        this.isPaused = true;
        this.notifyStateChange();
    }

    /**
     * Stop playback completely
     */
    stop() {
        this.composer.stop();
        this.isPlaying = false;
        this.isPaused = false;
        this.notifyStateChange();
    }

    /**
     * Toggle play/pause
     */
    toggle() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    /**
     * Set volume level
     * @param {number} value - Volume 0-100
     */
    setVolume(value) {
        this.composer.setVolume(value);
    }

    /**
     * Set tempo
     * @param {number} bpm - Beats per minute
     */
    setTempo(bpm) {
        this.composer.setTempo(bpm);
    }

    /**
     * Get current tempo
     */
    getTempo() {
        return Tone.getTransport().bpm.value;
    }

    /**
     * Get analyser for visualization
     */
    getAnalyser() {
        return this.composer.getAnalyser();
    }

    /**
     * Get audio context for recording
     */
    getAudioContext() {
        return Tone.getContext().rawContext;
    }

    /**
     * Get master gain node for recording
     */
    getMasterGain() {
        return this.composer.getMasterGain();
    }

    /**
     * Register state change callback
     */
    onStateChanged(callback) {
        this.onStateChange = callback;
    }

    /**
     * Notify state change
     */
    notifyStateChange() {
        if (this.onStateChange) {
            this.onStateChange({
                isPlaying: this.isPlaying,
                isPaused: this.isPaused
            });
        }
    }

    /**
     * Get playback state
     */
    getState() {
        return {
            isPlaying: this.isPlaying,
            isPaused: this.isPaused,
            transportState: Tone.getTransport().state
        };
    }

    /**
     * Dispose resources
     */
    dispose() {
        this.composer.dispose();
        this.isPlaying = false;
        this.isPaused = false;
    }
}

// Singleton instance
let controllerInstance = null;

/**
 * Get playback controller instance
 */
export function getPlaybackController() {
    if (!controllerInstance) {
        controllerInstance = new PlaybackController();
    }
    return controllerInstance;
}
