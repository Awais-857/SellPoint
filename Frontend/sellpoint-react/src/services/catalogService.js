import { IS_DEMO_MODE } from '../config/appConfig';
import { apiCatalogService } from './apiCatalogService';
import { demoCatalogService, isPublicDemoProduct } from './demoCatalogService';

// Compatibility facade for older pages. New feature adapters should import
// the explicit API or Demo service to avoid loading the other mode's modules.
export { apiCatalogService, demoCatalogService, isPublicDemoProduct };
export const catalogService = IS_DEMO_MODE ? demoCatalogService : apiCatalogService;

export default catalogService;
