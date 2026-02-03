/**
 * Code Sonification - Main Entry Point
 * Transforms GitHub repositories into procedural music
 */

import { fetchRepositoryData } from './github/api.js';
import { analyzeRepository, formatMetricsForDisplay } from './metrics/analyzer.js';
import { getPlaybackController } from './audio/playback.js';
import { getRenderer } from './visual/renderer.js';
import { initializeControls, setButtonLoading } from './ui/controls.js';
import { updateDashboard, showResults, showLoading, showError, hideError } from './ui/dashboard.js';
import { initShareModal, showShareModal } from './ui/shareModal.js';

/**
 * Application State
 */
const state = {
    isInitialized: false,
    currentMetrics: null,
    playbackController: null,
    renderer: null
};

/**
 * DOM Element References
 */
const elements = {
    // Input
    repoInput: null,
    analyzeBtn: null,

    // Controls
    playBtn: null,
    pauseBtn: null,
    stopBtn: null,
    volumeSlider: null,
    shareCardBtn: null,

    // Dashboard
    repoName: null,
    fileCount: null,
    locCount: null,
    dirDepth: null,
    scaleName: null,
    tempoValue: null,
    languageBars: null,

    // Canvas
    visualizerCanvas: null
};

/**
 * Initialize the application
 */
function init() {
    // Cache DOM elements
    cacheElements();

    // Setup event listeners
    setupEventListeners();

    // Initialize playback controller
    state.playbackController = getPlaybackController();

    // Initialize controls
    initializeControls(elements);

    // Initialize share modal
    initShareModal();

    // Check for repo parameter in URL
    checkURLParams();

    console.log('🎵 Code Sonification initialized');
}

/**
 * Cache DOM element references
 */
function cacheElements() {
    elements.repoInput = document.getElementById('repo-url');
    elements.analyzeBtn = document.getElementById('analyze-btn');

    elements.playBtn = document.getElementById('play-btn');
    elements.pauseBtn = document.getElementById('pause-btn');
    elements.stopBtn = document.getElementById('stop-btn');
    elements.volumeSlider = document.getElementById('volume-slider');
    elements.shareCardBtn = document.getElementById('share-card-btn');

    elements.repoName = document.getElementById('repo-name');
    elements.fileCount = document.getElementById('file-count');
    elements.locCount = document.getElementById('loc-count');
    elements.dirDepth = document.getElementById('dir-depth');
    elements.scaleName = document.getElementById('scale-name');
    elements.tempoValue = document.getElementById('tempo-value');
    elements.languageBars = document.getElementById('language-bars');

    elements.visualizerCanvas = document.getElementById('visualizer-canvas');
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
    // Analyze button click
    elements.analyzeBtn?.addEventListener('click', handleAnalyze);

    // Enter key on input
    elements.repoInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAnalyze();
        }
    });

    // Share card button click
    elements.shareCardBtn?.addEventListener('click', handleShareCard);

    // Smooth scroll for nav links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            e.preventDefault();
            const target = document.querySelector(anchor.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

/**
 * Check URL parameters for pre-filled repo
 */
function checkURLParams() {
    const params = new URLSearchParams(window.location.search);
    const repo = params.get('repo');

    if (repo && elements.repoInput) {
        elements.repoInput.value = repo;
        // Auto-analyze after a short delay
        setTimeout(() => {
            handleAnalyze();
        }, 500);
    }
}

/**
 * Handle analyze button click
 */
async function handleAnalyze() {
    const url = elements.repoInput?.value?.trim();

    if (!url) {
        showError('Please enter a GitHub repository URL');
        return;
    }

    // Hide any previous errors
    hideError();

    // Show loading state
    showLoading(true, 'Fetching repository data...');
    setButtonLoading(elements.analyzeBtn, true);
    showResults(false);

    // Disable share button during loading
    if (elements.shareCardBtn) {
        elements.shareCardBtn.disabled = true;
    }

    // Stop any existing playback
    if (state.isInitialized) {
        state.playbackController.stop();
        state.renderer?.stop();
    }

    try {
        // Fetch repository data from GitHub
        showLoading(true, 'Analyzing repository structure...');
        const repoData = await fetchRepositoryData(url);

        // Analyze metrics
        showLoading(true, 'Extracting musical parameters...');
        const metrics = analyzeRepository(repoData);
        state.currentMetrics = metrics;

        console.log('📊 Metrics:', metrics);

        // Initialize audio composition
        showLoading(true, 'Generating composition...');
        await state.playbackController.loadComposition(metrics);

        // Initialize visualizer
        if (!state.renderer && elements.visualizerCanvas) {
            state.renderer = getRenderer(elements.visualizerCanvas);
        }

        if (state.renderer) {
            const analyser = state.playbackController.getAnalyser();
            state.renderer.initialize(metrics, analyser);
            state.renderer.start();
        }

        // Update dashboard
        updateDashboard(metrics, elements);

        // Show results
        showLoading(false);
        showResults(true);

        state.isInitialized = true;

        // Enable share button
        if (elements.shareCardBtn) {
            elements.shareCardBtn.disabled = false;
        }

        // Auto-scroll to results
        setTimeout(() => {
            document.getElementById('results-section')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }, 300);

    } catch (error) {
        console.error('Analysis error:', error);
        showLoading(false);
        showError(error.message || 'Failed to analyze repository. Please check the URL and try again.');
    } finally {
        setButtonLoading(elements.analyzeBtn, false);
    }
}

/**
 * Handle share card button click
 */
function handleShareCard() {
    if (!state.currentMetrics || !elements.visualizerCanvas) {
        console.error('Cannot share: no metrics or canvas available');
        return;
    }

    showShareModal(
        state.currentMetrics,
        elements.visualizerCanvas,
        state.playbackController
    );
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Export for debugging
window.CodeSonification = {
    getState: () => state,
    getMetrics: () => state.currentMetrics
};
