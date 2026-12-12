// Backwards-compatible entry point for existing imports.
import React from 'react';
import { IS_DEMO_MODE } from '../config/appConfig';
import ApiProductListing from '../features/catalog/adapters/api/ApiProductListing';
import DemoProductListing from '../features/catalog/adapters/demo/DemoProductListing';

export default function ProductListing() {
  return IS_DEMO_MODE ? <DemoProductListing /> : <ApiProductListing />;
}
