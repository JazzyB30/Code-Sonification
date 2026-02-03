/**
 * Seeded Pseudo-Random Number Generator
 * Uses mulberry32 algorithm for deterministic randomness
 */

/**
 * Creates a seeded random number generator
 * @param {number} seed - The seed value
 * @returns {function} - Returns a function that generates random numbers [0, 1)
 */
export function createRNG(seed) {
    let state = seed >>> 0;

    return function () {
        state |= 0;
        state = state + 0x6D2B79F5 | 0;
        let t = Math.imul(state ^ state >>> 15, 1 | state);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

/**
 * Creates a collection of random utility functions with a seed
 * @param {number} seed - The seed value
 * @returns {object} - Object with various random functions
 */
export function createRandomUtils(seed) {
    const rng = createRNG(seed);

    return {
        /**
         * Get next random number [0, 1)
         */
        random: rng,

        /**
         * Get random integer between min (inclusive) and max (exclusive)
         */
        int(min, max) {
            return Math.floor(rng() * (max - min)) + min;
        },

        /**
         * Get random float between min and max
         */
        float(min, max) {
            return rng() * (max - min) + min;
        },

        /**
         * Pick random element from array
         */
        pick(array) {
            if (!array || array.length === 0) return undefined;
            return array[Math.floor(rng() * array.length)];
        },

        /**
         * Shuffle array in place using Fisher-Yates
         */
        shuffle(array) {
            const result = [...array];
            for (let i = result.length - 1; i > 0; i--) {
                const j = Math.floor(rng() * (i + 1));
                [result[i], result[j]] = [result[j], result[i]];
            }
            return result;
        },

        /**
         * Get weighted random choice
         */
        weightedPick(items, weights) {
            const totalWeight = weights.reduce((sum, w) => sum + w, 0);
            let random = rng() * totalWeight;

            for (let i = 0; i < items.length; i++) {
                random -= weights[i];
                if (random <= 0) return items[i];
            }
            return items[items.length - 1];
        },

        /**
         * Generate random boolean with optional probability
         */
        boolean(probability = 0.5) {
            return rng() < probability;
        }
    };
}
