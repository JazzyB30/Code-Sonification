/**
 * Language Detection and Musical Mapping
 */

/**
 * File extension to language mapping
 */
export const EXTENSION_TO_LANGUAGE = {
    // JavaScript ecosystem
    '.js': 'JavaScript',
    '.jsx': 'JavaScript',
    '.mjs': 'JavaScript',
    '.cjs': 'JavaScript',
    '.ts': 'TypeScript',
    '.tsx': 'TypeScript',

    // Python
    '.py': 'Python',
    '.pyw': 'Python',
    '.pyx': 'Python',

    // Web
    '.html': 'HTML',
    '.htm': 'HTML',
    '.css': 'CSS',
    '.scss': 'CSS',
    '.sass': 'CSS',
    '.less': 'CSS',

    // Systems
    '.c': 'C',
    '.h': 'C',
    '.cpp': 'C++',
    '.hpp': 'C++',
    '.cc': 'C++',
    '.cxx': 'C++',
    '.rs': 'Rust',
    '.go': 'Go',

    // JVM
    '.java': 'Java',
    '.kt': 'Kotlin',
    '.kts': 'Kotlin',
    '.scala': 'Scala',
    '.clj': 'Clojure',

    // Scripting
    '.rb': 'Ruby',
    '.php': 'PHP',
    '.pl': 'Perl',
    '.lua': 'Lua',
    '.sh': 'Shell',
    '.bash': 'Shell',
    '.zsh': 'Shell',
    '.ps1': 'PowerShell',

    // .NET
    '.cs': 'C#',
    '.fs': 'F#',
    '.vb': 'VB.NET',

    // Mobile
    '.swift': 'Swift',
    '.m': 'Objective-C',
    '.mm': 'Objective-C',
    '.dart': 'Dart',

    // Data/Config
    '.json': 'JSON',
    '.yaml': 'YAML',
    '.yml': 'YAML',
    '.xml': 'XML',
    '.toml': 'TOML',

    // Markup
    '.md': 'Markdown',
    '.mdx': 'Markdown',
    '.rst': 'reStructuredText',

    // Query
    '.sql': 'SQL',
    '.graphql': 'GraphQL',
    '.gql': 'GraphQL',

    // Other
    '.r': 'R',
    '.R': 'R',
    '.vue': 'Vue',
    '.svelte': 'Svelte',
    '.elm': 'Elm',
    '.ex': 'Elixir',
    '.exs': 'Elixir',
    '.erl': 'Erlang',
    '.hs': 'Haskell',
    '.ml': 'OCaml'
};

/**
 * Language to musical mode mapping
 * Each language is associated with a musical mode that reflects its "vibe"
 */
export const LANGUAGE_TO_MODE = {
    // Dynamic languages → brighter, more colorful modes
    'JavaScript': 'mixolydian',    // Bright but with a bluesy edge
    'TypeScript': 'lydian',        // Very bright, futuristic
    'Python': 'major',             // Clear and accessible
    'Ruby': 'dorian',              // Minor but hopeful

    // Systems languages → more serious modes
    'C': 'phrygian',               // Ancient, foundational
    'C++': 'aeolian',              // Natural minor, complex
    'Rust': 'locrian',             // Tense, demanding
    'Go': 'ionian',                // Simple, clean (same as major)

    // Web languages → lighter modes
    'HTML': 'pentatonic_major',    // Simple, universal
    'CSS': 'wholetone',            // Dreamy, visual

    // JVM languages → classical feel
    'Java': 'harmonic_minor',      // Enterprise, structured
    'Kotlin': 'melodic_minor',     // Modern Java
    'Scala': 'diminished',         // Complex, functional

    // Mobile
    'Swift': 'lydian',             // Apple's brightness
    'Dart': 'mixolydian',          // Flutter's versatility

    // Scripting
    'Shell': 'blues',              // Classic utility
    'PHP': 'phrygian_dominant',    // Web's workhorse

    // Functional
    'Haskell': 'chromatic',        // Mathematical
    'Elixir': 'lydian_dominant',   // Modern functional

    // Data
    'SQL': 'pentatonic_minor',     // Query simplicity
    'JSON': 'major',               // Data clarity
    'YAML': 'major',               // Config clarity

    // Default
    'default': 'dorian'            // Versatile middle ground
};

/**
 * Language to color mapping for visualization
 */
export const LANGUAGE_COLORS = {
    'JavaScript': '#f7df1e',
    'TypeScript': '#3178c6',
    'Python': '#3572A5',
    'Java': '#b07219',
    'C': '#555555',
    'C++': '#f34b7d',
    'C#': '#178600',
    'Ruby': '#701516',
    'Go': '#00ADD8',
    'Rust': '#dea584',
    'PHP': '#4F5D95',
    'Swift': '#F05138',
    'Kotlin': '#A97BFF',
    'Scala': '#c22d40',
    'HTML': '#e34c26',
    'CSS': '#563d7c',
    'Shell': '#89e051',
    'Vue': '#41b883',
    'Svelte': '#ff3e00',
    'Dart': '#00B4AB',
    'Elixir': '#6e4a7e',
    'Haskell': '#5e5086',
    'default': '#8b5cf6'
};

/**
 * Language to instrument type mapping
 */
export const LANGUAGE_INSTRUMENTS = {
    'JavaScript': { type: 'synth', name: 'Pluck Synth' },
    'TypeScript': { type: 'synth', name: 'FM Synth' },
    'Python': { type: 'synth', name: 'AM Synth' },
    'Java': { type: 'synth', name: 'Mono Synth' },
    'C': { type: 'synth', name: 'Bass Synth' },
    'C++': { type: 'synth', name: 'Duo Synth' },
    'C#': { type: 'synth', name: 'Poly Synth' },
    'Ruby': { type: 'synth', name: 'Membrane' },
    'Go': { type: 'synth', name: 'Metal Synth' },
    'Rust': { type: 'synth', name: 'Noise Synth' },
    'PHP': { type: 'synth', name: 'PWM Synth' },
    'Swift': { type: 'synth', name: 'Pad Synth' },
    'Kotlin': { type: 'synth', name: 'Lead Synth' },
    'HTML': { type: 'synth', name: 'Bell Synth' },
    'CSS': { type: 'synth', name: 'Shimmer' },
    'Shell': { type: 'percussion', name: 'Hi-Hat' },
    'default': { type: 'synth', name: 'Basic Synth' }
};

/**
 * Detect language from file path
 * @param {string} path - File path
 * @returns {string|null} - Detected language or null
 */
export function detectLanguage(path) {
    if (!path) return null;

    const ext = '.' + path.split('.').pop().toLowerCase();
    return EXTENSION_TO_LANGUAGE[ext] || null;
}

/**
 * Get musical mode for a language
 * @param {string} language - Programming language
 * @returns {string} - Musical mode name
 */
export function getModeForLanguage(language) {
    return LANGUAGE_TO_MODE[language] || LANGUAGE_TO_MODE['default'];
}

/**
 * Get color for a language
 * @param {string} language - Programming language
 * @returns {string} - Hex color code
 */
export function getColorForLanguage(language) {
    return LANGUAGE_COLORS[language] || LANGUAGE_COLORS['default'];
}

/**
 * Get instrument mapping for a language
 * @param {string} language - Programming language
 * @returns {object} - Instrument config
 */
export function getInstrumentForLanguage(language) {
    return LANGUAGE_INSTRUMENTS[language] || LANGUAGE_INSTRUMENTS['default'];
}
