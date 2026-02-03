/**
 * Audio Recorder
 * Records 15-second audio clips from Web Audio API
 */

/**
 * Audio recorder class for capturing playback
 */
export class AudioRecorder {
    constructor() {
        this.mediaRecorder = null;
        this.audioChunks = [];
        this.isRecording = false;
        this.recordingPromise = null;
        this.recordingDuration = 15000; // 15 seconds
    }

    /**
     * Start recording audio from destination node
     * @param {AudioContext} audioContext - Web Audio context
     * @param {AudioNode} sourceNode - Source node to record from
     * @returns {Promise<Blob>} Audio blob after recording completes
     */
    async startRecording(audioContext, sourceNode) {
        if (this.isRecording) {
            throw new Error('Already recording');
        }

        this.audioChunks = [];
        this.isRecording = true;

        // Create a MediaStreamDestination
        const dest = audioContext.createMediaStreamDestination();
        sourceNode.connect(dest);

        // Determine supported MIME type
        const mimeType = this.getSupportedMimeType();

        this.mediaRecorder = new MediaRecorder(dest.stream, {
            mimeType: mimeType
        });

        this.mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                this.audioChunks.push(event.data);
            }
        };

        // Create promise that resolves when recording is complete
        this.recordingPromise = new Promise((resolve, reject) => {
            this.mediaRecorder.onstop = () => {
                const audioBlob = new Blob(this.audioChunks, { type: mimeType });
                this.isRecording = false;
                sourceNode.disconnect(dest);
                resolve(audioBlob);
            };

            this.mediaRecorder.onerror = (event) => {
                this.isRecording = false;
                reject(new Error('Recording failed: ' + event.error));
            };
        });

        // Start recording
        this.mediaRecorder.start(100); // Collect data every 100ms

        // Auto-stop after recording duration
        setTimeout(() => {
            if (this.isRecording) {
                this.stopRecording();
            }
        }, this.recordingDuration);

        return this.recordingPromise;
    }

    /**
     * Stop recording
     */
    stopRecording() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
        }
    }

    /**
     * Get supported MIME type for recording
     * @returns {string} MIME type
     */
    getSupportedMimeType() {
        const types = [
            'audio/webm;codecs=opus',
            'audio/webm',
            'audio/ogg;codecs=opus',
            'audio/mp4'
        ];

        for (const type of types) {
            if (MediaRecorder.isTypeSupported(type)) {
                return type;
            }
        }

        return 'audio/webm'; // Fallback
    }

    /**
     * Get file extension for the recorded audio
     * @returns {string} File extension
     */
    getFileExtension() {
        const mimeType = this.getSupportedMimeType();
        if (mimeType.includes('webm')) return 'webm';
        if (mimeType.includes('ogg')) return 'ogg';
        if (mimeType.includes('mp4')) return 'm4a';
        return 'webm';
    }

    /**
     * Check if recording is in progress
     * @returns {boolean}
     */
    isCurrentlyRecording() {
        return this.isRecording;
    }
}

// Singleton instance
let recorderInstance = null;

/**
 * Get or create audio recorder
 * @returns {AudioRecorder}
 */
export function getAudioRecorder() {
    if (!recorderInstance) {
        recorderInstance = new AudioRecorder();
    }
    return recorderInstance;
}
