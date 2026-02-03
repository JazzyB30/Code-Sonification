/**
 * UI Controls Handler
 * Manages player control interactions
 */

import { getPlaybackController } from '../audio/playback.js';

/**
 * Initialize player controls
 * @param {object} elements - DOM element references
 */
export function initializeControls(elements) {
    const controller = getPlaybackController();

    const {
        playBtn,
        pauseBtn,
        stopBtn,
        volumeSlider,
        tempoValue
    } = elements;

    // Play button
    playBtn?.addEventListener('click', async () => {
        try {
            await controller.play();
        } catch (error) {
            console.error('Playback error:', error);
        }
    });

    // Pause button
    pauseBtn?.addEventListener('click', () => {
        controller.pause();
    });

    // Stop button
    stopBtn?.addEventListener('click', () => {
        controller.stop();
    });

    // Volume control
    volumeSlider?.addEventListener('input', (e) => {
        controller.setVolume(parseInt(e.target.value, 10));
    });

    // State change handler
    controller.onStateChanged((state) => {
        updateControlState(elements, state);
    });

    // Initialize volume
    if (volumeSlider) {
        controller.setVolume(parseInt(volumeSlider.value, 10));
    }

    // Display initial tempo
    if (tempoValue) {
        tempoValue.textContent = Math.round(controller.getTempo());
    }
}

/**
 * Update control button state
 */
function updateControlState(elements, state) {
    const { playBtn, pauseBtn } = elements;

    if (state.isPlaying) {
        playBtn?.classList.add('hidden');
        pauseBtn?.classList.remove('hidden');
    } else {
        playBtn?.classList.remove('hidden');
        pauseBtn?.classList.add('hidden');
    }
}

/**
 * Update tempo display
 * @param {number} bpm - Beats per minute
 * @param {HTMLElement} element - Display element
 */
export function updateTempoDisplay(bpm, element) {
    if (element) {
        element.textContent = Math.round(bpm);
    }
}

/**
 * Show loading state on a button
 * @param {HTMLElement} button - Button element
 * @param {boolean} loading - Loading state
 */
export function setButtonLoading(button, loading) {
    if (!button) return;

    if (loading) {
        button.disabled = true;
        button.dataset.originalText = button.querySelector('.btn-text')?.textContent;
        const textEl = button.querySelector('.btn-text');
        if (textEl) textEl.textContent = 'Loading...';
    } else {
        button.disabled = false;
        const textEl = button.querySelector('.btn-text');
        if (textEl && button.dataset.originalText) {
            textEl.textContent = button.dataset.originalText;
        }
    }
}
