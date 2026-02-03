/**
 * Synthesizer Factory - Proper Audio Implementation
 * Clean audio at normal volume with proper gain staging
 */

import * as Tone from 'tone';

// Audio chain components
let masterCompressor = null;
let masterGain = null;
let isWarmedUp = false;

/**
 * Initialize audio context with proper settings
 */
export async function initAudioContext() {
    // Create new context with proper latency settings
    // latencyHint must be set during creation, not after
    const newContext = new Tone.Context({
        latencyHint: 'balanced',
        lookAhead: 0.1  // 100ms lookAhead for better scheduling
    });

    // Set this as the global context
    Tone.setContext(newContext);
}

/**
 * Warm up the audio context to prevent cold-start glitches
 */
export async function warmUpContext() {
    if (isWarmedUp) return;

    await Tone.start();

    // Create a silent oscillator and run it briefly
    const silentOsc = new Tone.Oscillator({
        frequency: 440,
        volume: -Infinity // Completely silent
    }).toDestination();

    silentOsc.start();

    // Wait a moment then stop
    await new Promise(resolve => setTimeout(resolve, 100));
    silentOsc.stop();
    silentOsc.dispose();

    isWarmedUp = true;
}

/**
 * Initialize master bus with soft-knee compression
 */
export function initMasterBus() {
    if (masterCompressor) return masterGain;

    // Soft-knee compressor - tames peaks without hard clipping
    masterCompressor = new Tone.Compressor({
        threshold: -12,    // Start compressing at -12dB
        ratio: 3,          // Gentle 3:1 ratio
        attack: 0.01,      // 10ms attack
        release: 0.2,      // 200ms release
        knee: 10           // Soft knee for smooth transition
    });

    // Master gain at unity
    masterGain = new Tone.Gain(0.85); // Slight headroom

    // Chain: instruments -> gain -> compressor -> destination
    masterGain.connect(masterCompressor);
    masterCompressor.toDestination();

    // Set destination to 0dB (full volume)
    Tone.getDestination().volume.value = 0;

    return masterGain;
}

/**
 * Get master output for routing instruments
 */
export function getMasterOutput() {
    return initMasterBus();
}

/**
 * Create lead synth with proper settings
 * Uses slight detuning to prevent phase issues
 */
export function createLeadSynth() {
    // Random detune between -3 and +3 cents
    const detune = (Math.random() - 0.5) * 6;

    const synth = new Tone.Synth({
        volume: -8, // Reasonable volume
        oscillator: {
            type: 'sine',
            detune: detune
        },
        envelope: {
            attack: 0.05,      // Soft attack prevents clicks
            decay: 0.2,
            sustain: 0.5,
            release: 0.3,
            attackCurve: 'exponential',  // Exponential curves are smoother
            releaseCurve: 'exponential'
        }
    });

    // High-pass filter to give lead its own frequency space
    const filter = new Tone.Filter({
        frequency: 400,
        type: 'highpass',
        rolloff: -12
    });

    synth.connect(filter);

    return { synth, filter };
}

/**
 * Create pad synth with proper settings
 */
export function createPadSynth() {
    const synth = new Tone.PolySynth(Tone.Synth, {
        maxPolyphony: 4,
        volume: -10,
        oscillator: {
            type: 'triangle', // Triangle is warmer than sine
            detune: (Math.random() - 0.5) * 4
        },
        envelope: {
            attack: 0.8,
            decay: 0.5,
            sustain: 0.7,
            release: 1.5,
            attackCurve: 'exponential',
            releaseCurve: 'exponential'
        }
    });

    // Band-pass filter - pad occupies mid frequencies
    const filter = new Tone.Filter({
        frequency: 800,
        type: 'lowpass',
        rolloff: -12,
        Q: 1
    });

    synth.connect(filter);

    return { synth, filter };
}

/**
 * Create bass synth
 */
export function createBassSynth() {
    const synth = new Tone.MonoSynth({
        volume: -10,
        oscillator: {
            type: 'triangle'
        },
        envelope: {
            attack: 0.02,
            decay: 0.3,
            sustain: 0.4,
            release: 0.5,
            attackCurve: 'exponential',
            releaseCurve: 'exponential'
        },
        filterEnvelope: {
            attack: 0.02,
            decay: 0.2,
            sustain: 0.3,
            release: 0.5,
            baseFrequency: 100,
            octaves: 2
        }
    });

    // Low-pass filter - bass occupies low frequencies
    const filter = new Tone.Filter({
        frequency: 300,
        type: 'lowpass',
        rolloff: -24
    });

    synth.connect(filter);

    return { synth, filter };
}

/**
 * Create reverb effect
 */
export function createReverb() {
    return new Tone.Reverb({
        decay: 2.5,
        wet: 0.25,
        preDelay: 0.05
    });
}

/**
 * Connect instrument chain to master
 * @param {object} instrumentData - {synth, filter} from create functions
 * @param {boolean} useReverb - Whether to add reverb
 */
export function connectToMaster(instrumentData, useReverb = true) {
    const master = getMasterOutput();
    const { synth, filter } = instrumentData;

    if (useReverb) {
        const reverb = createReverb();
        filter.connect(reverb);
        reverb.connect(master);
    } else {
        filter.connect(master);
    }
}

/**
 * Reset audio state
 */
export function resetAudio() {
    isWarmedUp = false;
}

/**
 * Dispose master bus
 */
export function disposeMasterBus() {
    if (masterCompressor) {
        masterCompressor.dispose();
        masterCompressor = null;
    }
    if (masterGain) {
        masterGain.dispose();
        masterGain = null;
    }
    isWarmedUp = false;
}
