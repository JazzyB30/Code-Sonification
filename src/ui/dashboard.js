/**
 * Metrics Dashboard
 * Displays repository metrics and language breakdown
 */

import { getColorForLanguage, getInstrumentForLanguage } from '../metrics/languages.js';

/**
 * Update the metrics dashboard display
 * @param {object} metrics - Repository metrics
 * @param {object} elements - DOM element references
 */
export function updateDashboard(metrics, elements) {
    const {
        repoName,
        fileCount,
        locCount,
        dirDepth,
        scaleName,
        tempoValue,
        languageBars
    } = elements;

    // Update repo name
    if (repoName) {
        repoName.textContent = metrics.fullName;
    }

    // Update metric cards
    if (fileCount) {
        animateNumber(fileCount, metrics.fileCount);
    }

    if (locCount) {
        animateNumber(locCount, metrics.estimatedLOC);
    }

    if (dirDepth) {
        dirDepth.textContent = metrics.maxDepth;
    }

    if (scaleName) {
        scaleName.textContent = formatModeName(metrics.primaryMode);
    }

    if (tempoValue) {
        tempoValue.textContent = metrics.tempo;
    }

    // Update language breakdown
    if (languageBars) {
        renderLanguageBars(metrics.languages, languageBars);
    }
}

/**
 * Animate number counting up
 */
function animateNumber(element, target, duration = 1000) {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease out
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(start + (target - start) * eased);

        element.textContent = current.toLocaleString();

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

/**
 * Render language breakdown bars
 */
function renderLanguageBars(languages, container) {
    container.innerHTML = '';

    const entries = Object.entries(languages).slice(0, 6);

    entries.forEach(([lang, data], index) => {
        const bar = document.createElement('div');
        bar.className = 'language-bar';
        bar.style.animationDelay = `${index * 0.1}s`;

        const color = getColorForLanguage(lang);
        const instrument = getInstrumentForLanguage(lang);

        bar.innerHTML = `
      <span class="language-name">${lang}</span>
      <div class="language-progress">
        <div class="language-fill" style="width: 0%; background: ${color}"></div>
      </div>
      <span class="language-percent">${data.percentage.toFixed(1)}%</span>
      <span class="language-instrument">${instrument.name}</span>
    `;

        container.appendChild(bar);

        // Animate width
        requestAnimationFrame(() => {
            const fill = bar.querySelector('.language-fill');
            if (fill) {
                fill.style.width = `${data.percentage}%`;
            }
        });
    });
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

/**
 * Show/hide results section
 */
export function showResults(show = true) {
    const resultsSection = document.getElementById('results-section');
    if (resultsSection) {
        if (show) {
            resultsSection.classList.remove('hidden');
        } else {
            resultsSection.classList.add('hidden');
        }
    }
}

/**
 * Show loading state
 */
export function showLoading(show = true, message = 'Analyzing repository...') {
    const loadingState = document.getElementById('loading-state');
    const loadingText = loadingState?.querySelector('.loading-text');

    if (loadingState) {
        if (show) {
            loadingState.classList.remove('hidden');
            if (loadingText) loadingText.textContent = message;
        } else {
            loadingState.classList.add('hidden');
        }
    }
}

/**
 * Show error state
 */
export function showError(message) {
    const errorState = document.getElementById('error-state');
    const errorText = errorState?.querySelector('.error-text');

    if (errorState && errorText) {
        errorText.textContent = message;
        errorState.classList.remove('hidden');

        // Auto-hide after 5 seconds
        setTimeout(() => {
            errorState.classList.add('hidden');
        }, 5000);
    }
}

/**
 * Hide error state
 */
export function hideError() {
    const errorState = document.getElementById('error-state');
    if (errorState) {
        errorState.classList.add('hidden');
    }
}
