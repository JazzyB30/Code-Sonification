/**
 * Algorithmic Composer - Proper Audio Implementation
 * Clean audio with proper scheduling and gain staging
 */

import * as Tone from 'tone';
import { createRandomUtils } from '../utils/random.js';
import { buildScale, buildChord, pickProgression } from './scales.js';
import {
    initAudioContext,
    warmUpContext,
    createLeadSynth,
    createPadSynth,
    createBassSynth,
    connectToMaster,
    initMasterBus,
    disposeMasterBus,
    resetAudio
} from './synthesizer.js';

/**
 * Main composer class with proper audio handling
 */
export class Composer {
    constructor() {
        this.lead = null;
        this.pad = null;
        this.bass = null;
        this.sequences = [];
        this.isInitialized = false;
        this.isWarmedUp = false;
        this.metrics = null;
        this.rng = null;
        this.analyser = null;
    }

    /**
     * Initialize the composer with repository metrics
     * @param {object} metrics - Repository metrics
     */
    async initialize(metrics) {
        // Clean up any existing state
        this.dispose();

        this.metrics = metrics;
        this.rng = createRandomUtils(metrics.seed);

        // Initialize audio context with proper settings
        await initAudioContext();

        // Initialize master bus
        initMasterBus();

        // Set tempo from metrics
        Tone.getTransport().bpm.value = metrics.tempo;

        // Create analyser for visualization
        this.analyser = new Tone.Analyser('waveform', 256);
        Tone.getDestination().connect(this.analyser);

        // Create instruments
        await this.createInstruments();

        // Generate patterns
        this.generatePatterns();

        this.isInitialized = true;
    }

    /**
     * Create instruments with frequency separation
     */
    async createInstruments() {
        // Lead synth - high frequencies
        this.lead = createLeadSynth();
        connectToMaster(this.lead, true);

        // Pad synth - mid frequencies
        this.pad = createPadSynth();
        connectToMaster(this.pad, true);

        // Bass synth - low frequencies (optional based on complexity)
        if (this.metrics.complexity >= 5) {
            this.bass = createBassSynth();
            connectToMaster(this.bass, false);
        }
    }

    /**
     * Generate musical patterns
     */
    generatePatterns() {
        const root = this.pickRootNote();
        const mode = this.metrics.primaryMode;

        // Different octaves for frequency separation
        const leadScale = buildScale(root, mode, 4, 1);  // Higher octave
        const padScale = buildScale(root, mode, 3, 1);   // Mid octave
        const bassScale = buildScale(root, mode, 2, 1);  // Low octave

        // Generate chord progression
        const progression = pickProgression(this.metrics, this.rng);

        // Create patterns with proper spacing
        this.createLeadPattern(leadScale);
        this.createPadPattern(padScale, progression);

        if (this.bass) {
            this.createBassPattern(bassScale, progression);
        }
    }

    /**
     * Pick root note
     */
    pickRootNote() {
        const roots = ['C', 'D', 'E', 'F', 'G', 'A'];
        return roots[this.metrics.seed % roots.length];
    }

    /**
     * Create lead melody pattern - sparse with rests
     */
    createLeadPattern(scale) {
        const notes = [];
        const patternLength = 16;
        let lastNoteIndex = Math.floor(scale.length / 2);

        for (let i = 0; i < patternLength; i++) {
            // ~50% rests
            if (this.rng.boolean(0.5)) {
                notes.push(null);
            } else {
                const step = this.rng.int(-2, 3);
                lastNoteIndex = Math.max(0, Math.min(scale.length - 1, lastNoteIndex + step));
                notes.push(scale[lastNoteIndex]);
            }
        }

        const sequence = new Tone.Sequence(
            (time, note) => {
                if (note && this.lead) {
                    // Schedule slightly ahead for clean timing
                    const scheduleTime = time + 0.01;
                    this.lead.synth.triggerAttackRelease(
                        note,
                        '8n',
                        scheduleTime,
                        0.6 + this.rng.float(0, 0.2)
                    );
                }
            },
            notes,
            '8n'
        );

        this.sequences.push(sequence);
    }

    /**
     * Create pad chord pattern - slow, sustained
     */
    createPadPattern(scale, progression) {
        // Build chords from progression
        const chords = progression.map(degree => {
            const noteIndex = (degree - 1) % scale.length;
            return buildChord(scale[noteIndex], 'major');
        });

        let chordIndex = 0;

        const sequence = new Tone.Sequence(
            (time) => {
                if (this.pad) {
                    const chord = chords[chordIndex % chords.length];
                    // Schedule ahead
                    const scheduleTime = time + 0.01;
                    this.pad.synth.triggerAttackRelease(
                        chord,
                        '1m',
                        scheduleTime,
                        0.4
                    );
                    chordIndex++;
                }
            },
            [0], // Trigger marker
            '1m' // One chord per measure
        );

        this.sequences.push(sequence);
    }

    /**
     * Create bass pattern - follows root of chords
     */
    createBassPattern(scale, progression) {
        const bassNotes = [];

        progression.forEach(degree => {
            const noteIndex = (degree - 1) % scale.length;
            // Simple pattern: root, rest, root, rest
            bassNotes.push(scale[noteIndex]);
            bassNotes.push(null);
            bassNotes.push(scale[noteIndex]);
            bassNotes.push(null);
        });

        const sequence = new Tone.Sequence(
            (time, note) => {
                if (note && this.bass) {
                    const scheduleTime = time + 0.01;
                    this.bass.synth.triggerAttackRelease(
                        note,
                        '4n',
                        scheduleTime,
                        0.5
                    );
                }
            },
            bassNotes,
            '4n'
        );

        this.sequences.push(sequence);
    }

    /**
     * Get analyser for visualization
     */
    getAnalyser() {
        return this.analyser;
    }

    /**
     * Get master gain for audio recording
     * Returns the destination node that all audio goes through
     */
    getMasterGain() {
        return Tone.getDestination();
    }

    /**
     * Start playback with warm-up
     */
    async start() {
        if (!this.isInitialized) {
            throw new Error('Composer not initialized');
        }

        // Warm up audio context before first play
        if (!this.isWarmedUp) {
            await warmUpContext();
            this.isWarmedUp = true;
            // Small delay after warm-up
            await new Promise(resolve => setTimeout(resolve, 50));
        }

        // Start all sequences
        this.sequences.forEach(s => s?.start(0));

        // Start transport
        Tone.getTransport().start('+0.1'); // Start 100ms from now
    }

    /**
     * Pause playback
     */
    pause() {
        Tone.getTransport().pause();
    }

    /**
     * Resume playback
     */
    resume() {
        Tone.getTransport().start();
    }

    /**
     * Stop playback
     */
    stop() {
        Tone.getTransport().stop();
        Tone.getTransport().position = 0;

        this.sequences.forEach(s => s?.stop());
    }

    /**
     * Set master volume (0-100)
     */
    setVolume(value) {
        // Map 0-100 to -40dB to 0dB
        const db = -40 + (value / 100) * 40;
        Tone.getDestination().volume.value = db;
    }

    /**
     * Set tempo
     */
    setTempo(bpm) {
        Tone.getTransport().bpm.value = bpm;
    }

    /**
     * Get playback state
     */
    getState() {
        return Tone.getTransport().state;
    }

    /**
     * Dispose all resources
     */
    dispose() {
        this.stop();

        // Dispose sequences
        this.sequences.forEach(s => s?.dispose());
        this.sequences = [];

        // Dispose lead
        if (this.lead) {
            this.lead.synth.dispose();
            this.lead.filter.dispose();
            this.lead = null;
        }

        // Dispose pad
        if (this.pad) {
            this.pad.synth.dispose();
            this.pad.filter.dispose();
            this.pad = null;
        }

        // Dispose bass
        if (this.bass) {
            this.bass.synth.dispose();
            this.bass.filter.dispose();
            this.bass = null;
        }

        // Dispose analyser
        if (this.analyser) {
            this.analyser.dispose();
            this.analyser = null;
        }

        // Dispose master bus
        disposeMasterBus();
        resetAudio();

        this.isInitialized = false;
        this.isWarmedUp = false;
        this.metrics = null;
    }
}

// Singleton
let composerInstance = null;

export function getComposer() {
    if (!composerInstance) {
        composerInstance = new Composer();
    }
    return composerInstance;
}
