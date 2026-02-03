/**
 * Share Modal
 * UI component for sharing Code NFT Cards
 */

import { generateCard, downloadCardAsPNG, downloadAudio } from '../share/cardGenerator.js';
import { getAudioRecorder } from '../share/audioRecorder.js';
import { buildShareableURL } from '../share/qrGenerator.js';

let modalElement = null;
let cardPreviewElement = null;
let recordingProgressElement = null;
let downloadImageBtn = null;
let downloadAudioBtn = null;
let currentCardCanvas = null;
let currentAudioBlob = null;

/**
 * Create the share modal HTML structure
 */
function createModalHTML() {
    const modal = document.createElement('div');
    modal.id = 'share-modal';
    modal.className = 'share-modal hidden';
    modal.innerHTML = `
        <div class="share-modal-backdrop"></div>
        <div class="share-modal-content glass-strong">
            <button class="share-modal-close" aria-label="Close">&times;</button>
            
            <h2 class="share-modal-title">
                <span class="share-icon">🎴</span>
                Your Code NFT Card
            </h2>
            
            <div class="card-preview-container">
                <div id="card-preview" class="card-preview">
                    <div class="card-loading">
                        <div class="loading-spinner"></div>
                        <p>Generating card...</p>
                    </div>
                </div>
            </div>
            
            <div id="recording-progress" class="recording-progress hidden">
                <div class="recording-indicator">
                    <span class="recording-dot"></span>
                    Recording audio...
                </div>
                <div class="progress-bar">
                    <div class="progress-fill"></div>
                </div>
                <p class="recording-time">0:00 / 0:15</p>
            </div>
            
            <div class="share-actions">
                <button id="download-image-btn" class="share-btn download-btn" disabled>
                    <span class="btn-icon">📥</span>
                    <span>Download Image</span>
                </button>
                <button id="download-audio-btn" class="share-btn audio-btn" disabled>
                    <span class="btn-icon">🎵</span>
                    <span>Record Audio (15s)</span>
                </button>
            </div>
            
            <div class="share-links">
                <button id="copy-link-btn" class="share-link-btn">
                    <span>🔗</span> Copy Link
                </button>
                <button id="share-twitter-btn" class="share-link-btn twitter">
                    <span>𝕏</span> Twitter
                </button>
                <button id="share-linkedin-btn" class="share-link-btn linkedin">
                    <span>in</span> LinkedIn
                </button>
            </div>
            
            <p class="share-tagline">Share your code's unique musical signature!</p>
        </div>
    `;
    return modal;
}

/**
 * Initialize the share modal
 */
export function initShareModal() {
    if (modalElement) return;

    modalElement = createModalHTML();
    document.body.appendChild(modalElement);

    // Cache elements
    cardPreviewElement = modalElement.querySelector('#card-preview');
    recordingProgressElement = modalElement.querySelector('#recording-progress');
    downloadImageBtn = modalElement.querySelector('#download-image-btn');
    downloadAudioBtn = modalElement.querySelector('#download-audio-btn');

    // Setup event listeners
    modalElement.querySelector('.share-modal-backdrop').addEventListener('click', hideShareModal);
    modalElement.querySelector('.share-modal-close').addEventListener('click', hideShareModal);

    downloadImageBtn.addEventListener('click', handleDownloadImage);
    downloadAudioBtn.addEventListener('click', handleDownloadAudio);

    modalElement.querySelector('#copy-link-btn').addEventListener('click', handleCopyLink);
    modalElement.querySelector('#share-twitter-btn').addEventListener('click', handleShareTwitter);
    modalElement.querySelector('#share-linkedin-btn').addEventListener('click', handleShareLinkedIn);

    // Close on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modalElement.classList.contains('hidden')) {
            hideShareModal();
        }
    });
}

/**
 * Show the share modal and generate card
 * @param {object} metrics - Repository metrics
 * @param {HTMLCanvasElement} visualizationCanvas - Visualization canvas
 * @param {object} playbackController - Audio playback controller
 */
export async function showShareModal(metrics, visualizationCanvas, playbackController) {
    if (!modalElement) {
        initShareModal();
    }

    // Store references for later
    modalElement.dataset.repoName = metrics.name;
    window._sharePlaybackController = playbackController;

    // Reset state
    currentCardCanvas = null;
    currentAudioBlob = null;
    downloadImageBtn.disabled = true;
    downloadAudioBtn.disabled = false;
    downloadAudioBtn.querySelector('span:last-child').textContent = 'Record Audio (15s)';
    recordingProgressElement.classList.add('hidden');

    // Show modal
    modalElement.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    // Show loading state
    cardPreviewElement.innerHTML = `
        <div class="card-loading">
            <div class="loading-spinner"></div>
            <p>Generating card...</p>
        </div>
    `;

    try {
        // Generate card
        currentCardCanvas = await generateCard(metrics, visualizationCanvas);

        // Show preview
        const previewImg = document.createElement('img');
        previewImg.src = currentCardCanvas.toDataURL('image/png');
        previewImg.alt = 'Code NFT Card Preview';
        previewImg.className = 'card-preview-image';

        cardPreviewElement.innerHTML = '';
        cardPreviewElement.appendChild(previewImg);

        // Enable download button
        downloadImageBtn.disabled = false;

    } catch (error) {
        console.error('Failed to generate card:', error);
        cardPreviewElement.innerHTML = `
            <div class="card-error">
                <p>Failed to generate card. Please try again.</p>
            </div>
        `;
    }
}

/**
 * Hide the share modal
 */
export function hideShareModal() {
    if (modalElement) {
        modalElement.classList.add('hidden');
        document.body.style.overflow = '';
    }
}

/**
 * Handle download image button click
 */
function handleDownloadImage() {
    if (currentCardCanvas) {
        const repoName = modalElement.dataset.repoName || 'code';
        const safeName = repoName.replace(/\//g, '-');
        downloadCardAsPNG(currentCardCanvas, `${safeName}-code-card`);
    }
}

/**
 * Handle download audio button click
 */
async function handleDownloadAudio() {
    const recorder = getAudioRecorder();
    const playbackController = window._sharePlaybackController;

    if (!playbackController) {
        console.error('No playback controller available');
        return;
    }

    if (currentAudioBlob) {
        // Already recorded, just download
        const repoName = modalElement.dataset.repoName || 'code';
        const safeName = repoName.replace(/\//g, '-');
        downloadAudio(currentAudioBlob, `${safeName}-music`, recorder.getFileExtension());
        return;
    }

    // Start recording
    downloadAudioBtn.disabled = true;
    downloadAudioBtn.querySelector('span:last-child').textContent = 'Recording...';
    recordingProgressElement.classList.remove('hidden');

    // Start playback if not already playing
    if (!playbackController.isPlaying) {
        playbackController.play();
    }

    // Update progress
    const progressFill = recordingProgressElement.querySelector('.progress-fill');
    const recordingTime = recordingProgressElement.querySelector('.recording-time');
    let elapsed = 0;
    const duration = 15;

    const progressInterval = setInterval(() => {
        elapsed++;
        const progress = (elapsed / duration) * 100;
        progressFill.style.width = `${progress}%`;
        recordingTime.textContent = `0:${elapsed.toString().padStart(2, '0')} / 0:15`;

        if (elapsed >= duration) {
            clearInterval(progressInterval);
        }
    }, 1000);

    try {
        const audioContext = playbackController.getAudioContext();
        const masterGain = playbackController.getMasterGain();

        if (audioContext && masterGain) {
            currentAudioBlob = await recorder.startRecording(audioContext, masterGain);

            // Update button
            downloadAudioBtn.disabled = false;
            downloadAudioBtn.querySelector('span:last-child').textContent = 'Download Audio';
            recordingProgressElement.classList.add('hidden');

            // Auto-download
            const repoName = modalElement.dataset.repoName || 'code';
            const safeName = repoName.replace(/\//g, '-');
            downloadAudio(currentAudioBlob, `${safeName}-music`, recorder.getFileExtension());
        }
    } catch (error) {
        console.error('Recording failed:', error);
        downloadAudioBtn.disabled = false;
        downloadAudioBtn.querySelector('span:last-child').textContent = 'Record Audio (15s)';
        recordingProgressElement.classList.add('hidden');
        clearInterval(progressInterval);
    }
}

/**
 * Handle copy link button click
 */
function handleCopyLink() {
    const repoName = modalElement.dataset.repoName;
    const shareURL = buildShareableURL(repoName);

    navigator.clipboard.writeText(shareURL).then(() => {
        const btn = modalElement.querySelector('#copy-link-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span>✓</span> Copied!';
        setTimeout(() => {
            btn.innerHTML = originalText;
        }, 2000);
    }).catch(console.error);
}

/**
 * Handle Twitter share button click
 */
function handleShareTwitter() {
    const repoName = modalElement.dataset.repoName;
    const shareURL = buildShareableURL(repoName);
    const text = `🎵 My code sounds like this! Check out what ${repoName} sounds like when transformed into music.\n\n#CodeSonify #DeveloperArt`;
    const twitterURL = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareURL)}`;
    window.open(twitterURL, '_blank', 'width=550,height=420');
}

/**
 * Handle LinkedIn share button click
 */
function handleShareLinkedIn() {
    const repoName = modalElement.dataset.repoName;
    const shareURL = buildShareableURL(repoName);
    const linkedInURL = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareURL)}`;
    window.open(linkedInURL, '_blank', 'width=550,height=420');
}
