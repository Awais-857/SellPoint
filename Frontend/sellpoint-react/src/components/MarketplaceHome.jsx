import React from 'react';
import { IS_DEMO_MODE } from '../config/appConfig';
import ApiMarketplaceHome from '../features/marketplace/adapters/api/ApiMarketplaceHome';
import DemoMarketplaceHome from '../features/marketplace/adapters/demo/DemoMarketplaceHome';

// Backwards-compatible entry point for any remaining legacy imports.
export default function MarketplaceHome() {
  return IS_DEMO_MODE ? <DemoMarketplaceHome /> : <ApiMarketplaceHome />;
}
