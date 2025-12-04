// services/DogsBod_i.ts

/**
 * Compatibility wrapper for DogsBod-i service.
 *
 * Some parts of the codebase may import:
 *   - '@/services/DogsBod-i'
 *   - '@/services/DogsBod_i'
 *
 * This file ensures both paths resolve to the same implementation
 * without duplication.
 */

export * from './DogsBod-i';

import DogsBodService from './DogsBod-i';

export default DogsBodService;
