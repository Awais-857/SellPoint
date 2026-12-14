import { describe, expect, test } from 'vitest';
import { DEMO_CATEGORY_IMAGES, DEMO_PRODUCT_IMAGES, DEMO_STORE_BANNERS, DEMO_STORE_LOGOS, getDemoProductImage } from './demoImageAssets';

describe('Demo marketplace image assets', () => {
  test('provides a curated image for all seeded marketplace categories', () => {
    expect(Object.keys(DEMO_CATEGORY_IMAGES)).toHaveLength(8);
    Object.values(DEMO_CATEGORY_IMAGES).forEach(url => {
      expect(url).toMatch(/^https:\/\/images\.unsplash\.com\//);
    });
  });

  test('maps every seeded demo product to a relevant image', () => {
    expect(Object.keys(DEMO_PRODUCT_IMAGES)).toHaveLength(38);
    expect(new Set(Object.values(DEMO_PRODUCT_IMAGES)).size).toBe(33);
    expect(DEMO_PRODUCT_IMAGES['Desk Lamp']).toBe('photo-1579326882518-21eaa7893b02');
    expect(DEMO_PRODUCT_IMAGES['Running Bottle']).toBe('photo-1625708458528-802ec79b1ed8');
    expect(DEMO_PRODUCT_IMAGES['Ergonomic Office Chair']).toBe('photo-1750306957820-f778b67c4e13');
    expect(DEMO_PRODUCT_IMAGES['Running Bottle']).not.toBe(DEMO_PRODUCT_IMAGES['Insulated Water Bottle']);
    Object.keys(DEMO_PRODUCT_IMAGES).forEach(name => {
      expect(getDemoProductImage(name)).toMatch(/^https:\/\/images\.unsplash\.com\//);
    });
  });

  test('provides separate fictional store marks and category-relevant banners for public demo stores', () => {
    expect(Object.keys(DEMO_STORE_LOGOS).sort()).toEqual(['101', '102', '103']);
    expect(Object.keys(DEMO_STORE_BANNERS).sort()).toEqual(['101', '102', '103']);
    Object.values(DEMO_STORE_LOGOS).forEach(url => expect(url).toMatch(/^data:image\/svg\+xml,/));
    Object.values(DEMO_STORE_BANNERS).forEach(url => expect(url).toMatch(/^https:\/\/images\.unsplash\.com\//));
  });
});
