import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import CustomerPageLayout from './CustomerPageLayout';

describe('CustomerPageLayout', () => {
  test('renders the supplied header, main content and footer in page order', () => {
    render(
      <CustomerPageLayout
        header={<header>Customer header</header>}
        footer={<footer>Customer footer</footer>}
      >
        <h1>Order history</h1>
      </CustomerPageLayout>
    );

    expect(screen.getByRole('banner')).toHaveTextContent('Customer header');
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { name: 'Order history' }));
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Customer footer');
  });
});
