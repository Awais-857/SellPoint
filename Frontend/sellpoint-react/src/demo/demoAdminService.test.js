import { getAdminOverview, getAdminReport, getAdminTopProducts, getAdminTopVendors, moderateAdminProduct, moderateAdminReview, saveAdminCategory, toggleCategoryActive, toggleVendorActive, updateAdminDispute, updateAdminOrderStatus, updateVendorApproval } from './demoAdminService';
import { createDemoState } from './demoSeedData';
import { saveDemoCoupon, toggleDemoCouponActive } from './demoCouponService';

describe('demoAdminService', () => {
  let state;
  beforeEach(() => { state = createDemoState(); });

  test('calculates marketplace overview counts and revenue', () => {
    const overview = getAdminOverview(state);
    expect(overview.totalCustomers).toBe(4);
    expect(overview.totalVendors).toBe(6);
    expect(overview.totalProducts).toBe(38);
    expect(overview.pendingVendors).toBe(1);
    expect(overview.pendingReviews).toBe(3);
    expect(overview.pendingProducts).toBe(1);
  });

  test('approves, rejects and suspends vendors', () => {
    const approved = updateVendorApproval(state, 104, 'Approved');
    expect(approved.vendors.find(v => v.vendorId === 104)).toMatchObject({ status: 'Approved', isActive: true });
    const rejected = updateVendorApproval(state, 104, 'Rejected', 'Missing verification documents.');
    expect(rejected.vendors.find(v => v.vendorId === 104)).toMatchObject({ isActive: false, rejectionReason: 'Missing verification documents.' });
    const reapproved = updateVendorApproval(rejected, 104, 'Approved');
    expect(reapproved.vendors.find(v => v.vendorId === 104)).toMatchObject({ isActive: true, rejectionReason: '' });
    const suspended = toggleVendorActive(state, 101);
    expect(suspended.vendors.find(v => v.vendorId === 101).isActive).toBe(false);
  });

  test('approves and rejects pending product listings', () => {
    const pending = state.products.find(product => product.moderationStatus === 'Pending');
    const approved = moderateAdminProduct(state, pending.productId, 'Approved');
    expect(approved.products.find(product => product.productId === pending.productId)).toMatchObject({ moderationStatus: 'Approved', isActive: true, moderationReason: '' });

    const rejectedProduct = state.products.find(product => product.moderationStatus === 'Pending');
    const rejected = moderateAdminProduct(state, rejectedProduct.productId, 'Rejected', 'Please improve the photos.');
    expect(rejected.products.find(product => product.productId === rejectedProduct.productId)).toMatchObject({ moderationStatus: 'Rejected', isActive: false, moderationReason: 'Please improve the photos.' });
    expect(() => moderateAdminProduct(state, rejectedProduct.productId, 'Rejected')).toThrow(/reason/);
    expect(() => moderateAdminProduct(approved, pending.productId, 'Rejected', 'Duplicate')).toThrow(/Only pending/);
  });

  test('creates, edits and validates categories with parent and image fields', () => {
    const added = saveAdminCategory(state, {
      categoryName: 'Garden',
      description: 'Outdoor goods',
      parentCategoryId: 1,
      imageUrl: 'https://example.demo/garden.jpg'
    });
    const addedCategory = added.categories.find(category => category.categoryName === 'Garden');
    expect(addedCategory).toMatchObject({
      categoryName: 'Garden',
      parentCategoryId: 1,
      imageUrl: 'https://example.demo/garden.jpg',
      isActive: true
    });
    const withDuplicate = saveAdminCategory(state, { categoryName: 'Unique Validation Category' });
    expect(() => saveAdminCategory(withDuplicate, { categoryName: 'unique validation category' })).toThrow(/already exists/);

    const edited = saveAdminCategory(added, {
      categoryName: 'Garden & Patio',
      description: 'Outdoor goods',
      parentCategoryId: 1,
      imageUrl: 'https://example.demo/patio.jpg'
    }, addedCategory.categoryId);
    expect(edited.categories.find(category => category.categoryId === addedCategory.categoryId)).toMatchObject({
      categoryName: 'Garden & Patio',
      parentCategoryId: 1,
      imageUrl: 'https://example.demo/patio.jpg',
      isActive: true
    });
  });

  test('rejects invalid parents and circular category hierarchies', () => {
    const withChild = saveAdminCategory(state, { categoryName: 'Test Audio Child', parentCategoryId: 1 });
    const childId = withChild.categories.find(category => category.categoryName === 'Test Audio Child').categoryId;
    const withGrandchild = saveAdminCategory(withChild, { categoryName: 'Test Headphones', parentCategoryId: childId });
    const grandchildId = withGrandchild.categories.find(category => category.categoryName === 'Test Headphones').categoryId;

    expect(() => saveAdminCategory(withGrandchild, { categoryName: 'Electronics', parentCategoryId: grandchildId }, 1)).toThrow(/descendants/);
    expect(() => saveAdminCategory(withGrandchild, { categoryName: 'Test Audio Child', parentCategoryId: childId }, childId)).toThrow(/descendants/);
    expect(() => saveAdminCategory(state, { categoryName: 'Invalid child', parentCategoryId: 9999 })).toThrow(/must exist and be active/);

    const inactiveParentState = {
      ...state,
      categories: state.categories.map(category => category.categoryId === 1 ? { ...category, isActive: false } : category)
    };
    expect(() => saveAdminCategory(inactiveParentState, { categoryName: 'Child', parentCategoryId: 1 })).toThrow(/must exist and be active/);
  });

  test('prevents deactivating categories with active products or active subcategories', () => {
    expect(() => toggleCategoryActive(state, 1)).toThrow(/active products/);
    const withoutActiveProducts = {
      ...state,
      products: state.products.map(product => product.categoryId === 1
        ? { ...product, isActive: false }
        : product)
    };
    expect(() => toggleCategoryActive(withoutActiveProducts, 1)).toThrow(/active subcategories/);

    const safeState = {
      ...state,
      products: [],
      categories: [{ categoryId: 80, categoryName: 'Standalone', isActive: true, parentCategoryId: null }]
    };
    const deactivated = toggleCategoryActive(safeState, 80);
    expect(deactivated.categories.find(category => category.categoryId === 80).isActive).toBe(false);

    const parentWithChild = {
      ...state,
      products: [],
      categories: [
        { categoryId: 90, categoryName: 'Parent', isActive: true, parentCategoryId: null },
        { categoryId: 91, categoryName: 'Child', isActive: true, parentCategoryId: 90 }
      ]
    };
    expect(() => toggleCategoryActive(parentWithChild, 90)).toThrow(/active subcategories/);
  });

  test('updates order and item statuses together', () => {
    const updated = updateAdminOrderStatus(state, 5001, 'Shipped');
    expect(updated.orders[0].orderStatus).toBe('Shipped');
    expect(updated.orders[0].items[0].itemStatus).toBe('Shipped');
    expect(() => updateAdminOrderStatus(state, 9999, 'Shipped')).toThrow(/not found/);
  });

  test('records dispute review, resolution and rejection decisions', () => {
    const reviewing = updateAdminDispute(state, 9001, 'UnderReview', 'We are reviewing the evidence.');
    expect(reviewing.disputes.find(item => item.disputeId === 9001)).toMatchObject({ status: 'Under Review', resolutionAction: null });
    const resolved = updateAdminDispute(state, 9001, 'Resolve', 'Issue addressed.');
    expect(resolved.disputes.find(item => item.disputeId === 9001)).toMatchObject({ status: 'Resolved', resolutionAction: 'Resolve' });
    const rejected = updateAdminDispute(state, 9001, 'Reject', 'The claim was not supported.');
    expect(rejected.disputes.find(item => item.disputeId === 9001)).toMatchObject({ status: 'Rejected', resolutionAction: 'Reject' });
    expect(() => updateAdminDispute(state, 9001, 'Resolve', '  ')).toThrow(/admin note/);
    expect(() => updateAdminDispute(resolved, 9001, 'Reject', 'Already closed.')).toThrow(/open disputes/);
  });

  test('simulates dispute refunds and synchronises order payment status', () => {
    const order = state.orders.find(item => item.orderId === 5002);
    const payment = state.payments.find(item => item.orderId === 5002);
    const prepared = {
      ...state,
      orders: state.orders.map(item => item.orderId === 5002 ? { ...item, paymentStatus: 'Paid' } : item),
      payments: state.payments.map(item => item.orderId === 5002 ? { ...item, status: 'Paid', paidAt: order.orderDate } : item)
    };
    const refunded = updateAdminDispute(prepared, 9001, 'Refund', 'Simulated refund approved.');
    expect(refunded.disputes.find(item => item.disputeId === 9001)).toMatchObject({ status: 'Resolved', resolutionAction: 'Refund' });
    expect(refunded.payments.find(item => item.orderId === 5007).status).toBe('Refunded');
    expect(refunded.orders.find(item => item.orderId === 5007).paymentStatus).toBe('Refunded');
    expect(payment).toBeDefined();
  });

  test('approves, rejects and removes reviews from public display', () => {
    const pending = state.reviews.find(r => r.status === 'Pending');
    const approved = moderateAdminReview(state, pending.reviewId, 'Approved');
    expect(approved.reviews.find(r => r.reviewId === pending.reviewId).status).toBe('Approved');
    const rejected = moderateAdminReview(state, pending.reviewId, 'Rejected', 'Please remove personal information.');
    expect(rejected.reviews.find(r => r.reviewId === pending.reviewId)).toMatchObject({ status: 'Rejected', moderationReason: 'Please remove personal information.' });
    const removed = moderateAdminReview(approved, pending.reviewId, 'Removed');
    expect(removed.reviews.find(r => r.reviewId === pending.reviewId).status).toBe('Removed');
    expect(() => moderateAdminReview(approved, pending.reviewId, 'Rejected')).toThrow(/Only pending/);
    const rejectedWithoutReason = moderateAdminReview(state, pending.reviewId, 'Rejected');
    expect(rejectedWithoutReason.reviews.find(r => r.reviewId === pending.reviewId)).toMatchObject({ status: 'Rejected', moderationReason: '' });
    expect(() => moderateAdminReview(state, pending.reviewId, 'Removed')).toThrow(/Only approved or rejected/);
    expect(() => moderateAdminReview(rejected, pending.reviewId, 'Approved')).toThrow(/Only pending/);
  });

  test('manages coupon records and preserves redemption history when edited', () => {
    const added = saveDemoCoupon(state, { code: 'HELLO10', discountType: 'percentage', discountValue: 10, minimumSubtotal: 20, usageLimit: 10, perCustomerLimit: 1 });
    const coupon = added.coupons.find(item => item.code === 'HELLO10');
    const redeemedState = { ...added, coupons: added.coupons.map(item => item.couponId === coupon.couponId
      ? { ...item, usageCount: 1, redemptions: [{ orderId: 5001, customerId: 301 }] } : item) };
    const edited = saveDemoCoupon(redeemedState, { code: 'HELLO10', discountType: 'fixed', discountValue: 5, minimumSubtotal: 0 }, coupon.couponId);
    expect(edited.coupons.find(item => item.couponId === coupon.couponId)).toMatchObject({ usageCount: 1, redemptions: [{ orderId: 5001, customerId: 301 }], discountType: 'fixed' });
    expect(toggleDemoCouponActive(edited, coupon.couponId).coupons.find(item => item.couponId === coupon.couponId).isActive).toBe(false);
    expect(() => saveDemoCoupon(edited, { code: 'NEWCODE', discountType: 'fixed', discountValue: 5 }, coupon.couponId)).toThrow(/cannot be renamed/);
  });

  test('creates date-grouped reports and top product/vendor summaries', () => {
    const report = getAdminReport(state, '2026-01-01', '2026-12-31', 'monthly');
    expect(report.length).toBeGreaterThan(0);
    expect(report.every(row => row.totalOrders > 0)).toBe(true);
    expect(getAdminTopProducts(state).length).toBeGreaterThan(0);
    expect(getAdminTopVendors(state).length).toBeGreaterThan(0);
  });

  test('seeds representative Admin statuses and linked demo records', () => {
    expect(state.orders.some(order => order.orderStatus === 'Pending')).toBe(true);
    expect(state.orders.some(order => order.paymentStatus === 'Failed')).toBe(true);
    expect(state.disputes.some(dispute => dispute.status === 'Rejected')).toBe(true);
    expect(state.reviews.some(review => review.status === 'Rejected')).toBe(true);
    expect(state.reviews.some(review => review.status === 'Removed')).toBe(true);
    expect(state.returnRequests.map(request => request.status)).toEqual(
      expect.arrayContaining(['Pending Vendor Review', 'Rejected', 'Escalated'])
    );
    expect(state.coupons.reduce((sum, coupon) => sum + coupon.usageCount, 0)).toBeGreaterThan(0);
    expect(state.orders.find(order => order.orderId === 5017)).toMatchObject({ couponCode: 'WELCOME10', couponUsageReleased: false, couponDiscount: 16.2 });
    expect(state.orders.find(order => order.orderId === 5018)).toMatchObject({ couponCode: 'SAVE5', couponDiscount: 5 });
    expect(state.payments.some(payment => payment.method === 'Demo Card (no charge)')).toBe(true);
    expect(state.payments.some(payment => payment.refunds.length > 0)).toBe(true);
  });

  test('provides yearly report data across the historical demo years', () => {
    const report = getAdminReport(state, '2024-01-01', '2026-12-31', 'yearly');
    expect(report.map(row => row.period)).toEqual(expect.arrayContaining(['2024', '2025', '2026']));
    expect(report.every(row => row.totalOrders > 0)).toBe(true);
  });

  test('cancels eligible orders while reconciling stock, payment and coupon usage', () => {
    const order = state.orders.find(item => item.orderId === 5002);
    const product = state.products.find(item => item.productId === order.items[0].productId);
    const originalStock = product.stockQuantity;
    const cancelled = updateAdminOrderStatus(state, order.orderId, 'Cancelled', new Date('2026-12-01T10:00:00.000Z'));

    expect(cancelled.orders.find(item => item.orderId === order.orderId)).toMatchObject({
      orderStatus: 'Cancelled',
      paymentStatus: 'Refunded'
    });
    expect(cancelled.products.find(item => item.productId === product.productId).stockQuantity)
      .toBe(originalStock + order.items[0].quantity);
    expect(cancelled.payments.find(item => item.orderId === order.orderId)).toMatchObject({
      status: 'Refunded',
      refundedAmount: order.totalAmount
    });
    expect(state.products.find(item => item.productId === product.productId).stockQuantity).toBe(originalStock);
  });

  test('does not allow cancellation after an order has shipped or been delivered', () => {
    expect(() => updateAdminOrderStatus(state, 5001, 'Cancelled')).toThrow(/pending or processing/);
  });

  test('includes stored order tax in admin report totals', () => {
    const report = getAdminReport(state, '2026-11-01', '2026-11-30', 'monthly');
    expect(report).toHaveLength(1);
    expect(report[0].totalTax).toBe(25.38);
  });

  test('cancels pending COD orders and restores the exact purchased variants', () => {
    const order = {
      orderId: 9991,
      customerId: 301,
      orderStatus: 'Processing',
      paymentStatus: 'Pending',
      couponCode: 'WELCOME10',
      items: [{ orderItemId: 9992, productId: 1001, variantId: 10011, quantity: 2, itemStatus: 'Processing' }]
    };
    const product = state.products.find(item => item.productId === 1001);
    const variantProduct = {
      ...product,
      variants: [
        { variantId: 10011, stockQuantity: 5 },
        { variantId: 10012, stockQuantity: 5 }
      ],
      stockQuantity: 10
    };
    const payment = { paymentId: 9993, orderId: 9991, amount: 100, status: 'Pending', refundedAmount: 0 };
    const coupon = {
      couponId: 1,
      code: 'WELCOME10',
      usageCount: 1,
      redemptions: [{ orderId: 9991, customerId: 301 }]
    };
    const customState = {
      ...state,
      orders: [order],
      products: state.products.map(item => item.productId === 1001 ? variantProduct : item),
      payments: [payment],
      coupons: [coupon]
    };

    const cancelled = updateAdminOrderStatus(customState, 9991, 'Cancelled');
    const restored = cancelled.products.find(item => item.productId === 1001);

    expect(restored.variants.map(item => item.stockQuantity)).toEqual([7, 5]);
    expect(restored.stockQuantity).toBe(12);
    expect(cancelled.payments[0].status).toBe('Cancelled');
    expect(cancelled.orders[0].paymentStatus).toBe('Cancelled');
    expect(cancelled.coupons[0]).toMatchObject({ usageCount: 0, redemptions: [] });
  });
});
