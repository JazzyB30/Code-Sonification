/**
 * Musical Scales and Theory Utilities
 * Provides note sequences for different musical modes
 */

/**
 * Base note frequencies (A4 = 440 Hz standard)
 */
export const NOTE_FREQUENCIES = {
    'C': 16.35,
    'C#': 17.32, 'Db': 17.32,
    'D': 18.35,
    'D#': 19.45, 'Eb': 19.45,
    'E': 20.60,
    'F': 21.83,
    'F#': 23.12, 'Gb': 23.12,
    'G': 24.50,
    'G#': 25.96, 'Ab': 25.96,
    'A': 27.50,
    'A#': 29.14, 'Bb': 29.14,
    'B': 30.87
};

/**
 * Chromatic note names in order
 */
export const CHROMATIC_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/**
 * Scale intervals (semitones from root)
 */
export const SCALE_INTERVALS = {
    // Major modes
    'ionian': [0, 2, 4, 5, 7, 9, 11],      // Major
    'major': [0, 2, 4, 5, 7, 9, 11],       // Alias
    'dorian': [0, 2, 3, 5, 7, 9, 10],
    'phrygian': [0, 1, 3, 5, 7, 8, 10],
    'lydian': [0, 2, 4, 6, 7, 9, 11],
    'mixolydian': [0, 2, 4, 5, 7, 9, 10],
    'aeolian': [0, 2, 3, 5, 7, 8, 10],     // Natural minor
    'locrian': [0, 1, 3, 5, 6, 8, 10],

    // Minor variants
    'harmonic_minor': [0, 2, 3, 5, 7, 8, 11],
    'melodic_minor': [0, 2, 3, 5, 7, 9, 11],

    // Pentatonic
    'pentatonic_major': [0, 2, 4, 7, 9],
    'pentatonic_minor': [0, 3, 5, 7, 10],

    // Blues
    'blues': [0, 3, 5, 6, 7, 10],

    // Exotic
    'chromatic': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    'wholetone': [0, 2, 4, 6, 8, 10],
    'diminished': [0, 2, 3, 5, 6, 8, 9, 11],
    'augmented': [0, 3, 4, 7, 8, 11],

    // Dominant variants
    'lydian_dominant': [0, 2, 4, 6, 7, 9, 10],
    'phrygian_dominant': [0, 1, 4, 5, 7, 8, 10]
};

/**
 * Chord types as intervals from root
 */
export const CHORD_TYPES = {
    'major': [0, 4, 7],
    'minor': [0, 3, 7],
    'diminished': [0, 3, 6],
    'augmented': [0, 4, 8],
    'sus2': [0, 2, 7],
    'sus4': [0, 5, 7],
    'major7': [0, 4, 7, 11],
    'minor7': [0, 3, 7, 10],
    'dominant7': [0, 4, 7, 10],
    'add9': [0, 4, 7, 14]
};

/**
 * Get note name from MIDI number
 * @param {number} midi - MIDI note number (0-127)
 * @returns {string} - Note name with octave (e.g., "C4")
 */
export function midiToNote(midi) {
    const noteIndex = midi % 12;
    const octave = Math.floor(midi / 12) - 1;
    return `${CHROMATIC_NOTES[noteIndex]}${octave}`;
}

/**
 * Get MIDI number from note name
 * @param {string} note - Note name with octave (e.g., "C4")
 * @returns {number} - MIDI note number
 */
export function noteToMidi(note) {
    const match = note.match(/^([A-G]#?)(\d)$/);
    if (!match) return 60; // Default to middle C

    const [, noteName, octave] = match;
    const noteIndex = CHROMATIC_NOTES.indexOf(noteName);
    return (parseInt(octave) + 1) * 12 + noteIndex;
}

/**
 * Get frequency from note name
 * @param {string} note - Note name with octave (e.g., "A4")
 * @returns {number} - Frequency in Hz
 */
export function noteToFrequency(note) {
    const midi = noteToMidi(note);
    // A4 = 440 Hz, MIDI 69
    return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Build a scale starting from a root note
 * @param {string} root - Root note (e.g., "C")
 * @param {string} mode - Scale mode name
 * @param {number} startOctave - Starting octave
 * @param {number} numOctaves - Number of octaves to generate
 * @returns {string[]} - Array of note names with octaves
 */
export function buildScale(root, mode, startOctave = 3, numOctaves = 2) {
    const intervals = SCALE_INTERVALS[mode] || SCALE_INTERVALS['major'];
    const rootIndex = CHROMATIC_NOTES.indexOf(root) || 0;
    const notes = [];

    for (let octave = 0; octave < numOctaves; octave++) {
        for (const interval of intervals) {
            const noteIndex = (rootIndex + interval) % 12;
            const actualOctave = startOctave + octave + Math.floor((rootIndex + interval) / 12);
            notes.push(`${CHROMATIC_NOTES[noteIndex]}${actualOctave}`);
        }
    }

    return notes;
}

/**
 * Build a chord from a root note
 * @param {string} root - Root note with octave (e.g., "C4")
 * @param {string} type - Chord type
 * @returns {string[]} - Array of note names
 */
export function buildChord(root, type = 'major') {
    const intervals = CHORD_TYPES[type] || CHORD_TYPES['major'];
    const rootMidi = noteToMidi(root);

    return intervals.map(interval => midiToNote(rootMidi + interval));
}

/**
 * Get scale degree chord type (for diatonic harmony)
 * @param {number} degree - Scale degree (1-7)
 * @param {string} mode - Scale mode
 * @returns {string} - Chord type
 */
export function getScaleDegreeChord(degree, mode) {
    const majorChords = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'];
    const minorChords = ['minor', 'diminished', 'major', 'minor', 'minor', 'major', 'major'];

    const isMinor = ['aeolian', 'dorian', 'phrygian', 'locrian'].includes(mode);
    const chords = isMinor ? minorChords : majorChords;

    return chords[(degree - 1) % 7];
}

/**
 * Generate a chord progression
 * @param {string} root - Root note
 * @param {string} mode - Scale mode
 * @param {number[]} degrees - Array of scale degrees
 * @param {number} octave - Base octave
 * @returns {string[][]} - Array of chord note arrays
 */
export function generateProgression(root, mode, degrees, octave = 3) {
    const scale = buildScale(root, mode, octave, 1);

    return degrees.map(degree => {
        const rootNote = scale[(degree - 1) % scale.length];
        const chordType = getScaleDegreeChord(degree, mode);
        return buildChord(rootNote, chordType);
    });
}

/**
 * Common chord progressions by mood
 */
export const PROGRESSIONS = {
    'bright': [1, 5, 6, 4],        // I - V - vi - IV (Pop)
    'melancholy': [6, 4, 1, 5],    // vi - IV - I - V
    'epic': [1, 5, 4, 5],          // I - V - IV - V
    'mysterious': [1, 6, 3, 7],    // i - VI - III - VII (minor)
    'driving': [1, 4, 5, 5],       // I - IV - V - V
    'reflective': [1, 4, 6, 5],    // I - IV - vi - V
    'tense': [1, 7, 6, 6],         // i - VII - VI - VI
    'hopeful': [4, 5, 3, 6]        // IV - V - iii - vi
};

/**
 * Pick progression based on metrics
 * @param {object} metrics - Repository metrics
 * @param {object} rng - Random number generator
 * @returns {number[]} - Chord progression degrees
 */
export function pickProgression(metrics, rng) {
    const progressionNames = Object.keys(PROGRESSIONS);

    // Map energy and complexity to mood
    if (metrics.energy >= 7) {
        return rng.pick([PROGRESSIONS['bright'], PROGRESSIONS['epic'], PROGRESSIONS['driving']]);
    } else if (metrics.complexity >= 7) {
        return rng.pick([PROGRESSIONS['mysterious'], PROGRESSIONS['tense']]);
    } else if (metrics.density <= 3) {
        return rng.pick([PROGRESSIONS['reflective'], PROGRESSIONS['melancholy']]);
    }

    return PROGRESSIONS[rng.pick(progressionNames)];
}
