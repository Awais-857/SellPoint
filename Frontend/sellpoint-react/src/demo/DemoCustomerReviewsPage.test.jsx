import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { DemoCustomerReviewsPage } from './DemoReviewPages';

const { demoContext, eligibleItems } = vi.hoisted(() => ({
  demoContext: {
    session: { userId: 301 },
    demoState: {
      reviews: [{
        reviewId: 7001,
        customerId: 301,
        productName: 'Wireless Headphones',
        rating: 4,
        comment: 'Clear sound and comfortable.',
        status: 'Pending',
        verifiedPurchase: true,
        moderationReason: 'Awaiting moderator approval.',
        createdAt: '2026-03-04T12:00:00.000Z',
        vendorResponse: {
          vendorName: 'Nova Tech Store',
          comment: 'Thank you for your feedback.',
          respondedAt: '2026-03-05T12:00:00.000Z'
        }
      }]
    }
  },
  eligibleItems: [{
    orderItemId: 8001,
    orderId: 5001,
    productId: 1001,
    productName: 'Desk Lamp',
    variantName: 'Warm White',
    deliveredAt: '2026-03-08T10:00:00.000Z'
  }]
}));

vi.mock('./DemoProvider', () => ({ useDemo: () => demoContext }));
vi.mock('./DemoCustomerHeader', () => ({ default: () => null }));
vi.mock('./demoReviewService', () => ({
  getEligibleDemoReviewItems: () => eligibleItems,
  getVendorDemoReviews: () => [],
  respondToDemoReview: vi.fn(),
  submitDemoReview: vi.fn()
}));

describe('DemoCustomerReviewsPage', () => {
  test('presents eligible purchases with clear details and a review action', () => {
    render(<MemoryRouter><DemoCustomerReviewsPage /></MemoryRouter>);

    expect(screen.getByRole('heading', { name: 'Purchases waiting for your review' })).toBeInTheDocument();
    expect(screen.getByText('Desk Lamp — Warm White')).toBeInTheDocument();
    expect(screen.getByText(/Order #5001/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write a review' })).toBeInTheDocument();
  });

  test('shows submitted review status, verified purchase, moderation note and vendor response', () => {
    render(<MemoryRouter><DemoCustomerReviewsPage /></MemoryRouter>);

    expect(screen.getByRole('heading', { name: 'Your submitted reviews' })).toBeInTheDocument();
    expect(screen.getByText('Clear sound and comfortable.')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
    expect(screen.getByText('Verified purchase')).toBeInTheDocument();
    expect(screen.getByText('Awaiting moderator approval.')).toBeInTheDocument();
    expect(screen.getByText('Response from Nova Tech Store')).toBeInTheDocument();
    expect(screen.getByText('Thank you for your feedback.')).toBeInTheDocument();
  });
});
