import { IS_DEMO_MODE } from '../config/appConfig';
import { apiStoreService } from './apiStoreService';
import { demoStoreService } from './demoStoreService';

// Compatibility facade for older pages. New feature adapters should import
// the explicit API or Demo service directly.
export { apiStoreService, demoStoreService };
export const storeService = IS_DEMO_MODE ? demoStoreService : apiStoreService;

export default storeService;
