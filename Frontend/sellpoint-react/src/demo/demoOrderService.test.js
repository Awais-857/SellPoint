import { addDemoDispute, buildDemoOrder, calculateDemoCartSummary, cancelDemoOrder } from './demoOrderService';

const product = { productId: 1, productName: 'Demo Headphones', businessName: 'Nova Tech', vendorId: 101, price: 100, discountPercent: 10, stockQuantity: 5, isActive: true };
const state = { products: [product], vendors: [{ vendorId: 101, status: 'Approved', isActive: true }], orders: [], disputes: [] };
const session = { role: 'Customer', userId: 301, displayName: 'Mariam Shah' };
const cart = [{ productId: 1, productName: product.productName, vendorId: 101, vendorName: product.businessName, quantity: 2, itemTotal: 180 }];
const address = { addressLine1: '12 Demo Street', city: 'Lahore', state: 'Punjab', zipCode: '54000', country: 'Pakistan' };

describe('demoOrderService', () => {
  test('calculates shipping per vendor, tax and total', () => {
    expect(calculateDemoCartSummary(cart)).toMatchObject({ subtotal: 180, shipping: 5, tax: 18, total: 203, itemCount: 2, vendorCount: 1 });
  });

  test('creates a fictional order and deducts demo stock', () => {
    const result = buildDemoOrder(state, session, cart, address, 'CashOnDelivery', new Date('2026-11-26T10:00:00Z'));
    expect(result.order.orderId).toBe(5001);
    expect(result.order.totalAmount).toBe(203);
    expect(result.order.customerId).toBe(301);
    expect(result.order.shippingAddressSnapshot).toEqual(address);
    expect(result.order.addressId).toBeNull();
    expect(result.nextState.products[0].stockQuantity).toBe(3);
    expect(result.nextState.orders).toHaveLength(1);
    expect(result.nextState.payments).toHaveLength(1);
    expect(result.nextState.payments[0]).toMatchObject({ orderId: result.order.orderId, amount: 203, status: 'Pending' });
  });

  test('starts simulated card orders with a pending payment record', () => {
    const result = buildDemoOrder(state, session, cart, address, 'DemoCard', new Date('2026-11-26T10:00:00Z'));
    expect(result.order.paymentStatus).toBe('Pending');
    expect(result.payment).toMatchObject({ method: 'Demo Card (no charge)', status: 'Pending', amount: 203 });
  });

  test('applies one coupon to a multi-vendor parent order and allocates discounts proportionally', () => {
    const secondProduct = { ...product, productId: 2, productName: 'Demo Lamp', businessName: 'Urban Home', vendorId: 102 };
    const multiState = { ...state, products: [product, secondProduct],
      vendors: [...state.vendors, { vendorId: 102, status: 'Approved', isActive: true }],
      coupons: [{ couponId: 1, code: 'SAVE10', discountType: 'percentage', discountValue: 10, minimumSubtotal: 0,
        isActive: true, usageCount: 0, usageLimit: 5, perCustomerLimit: 1, redemptions: [] }] };
    const multiCart = [
      { ...cart[0], quantity: 1, itemTotal: 90 },
      { productId: 2, productName: 'Demo Lamp', vendorId: 102, vendorName: 'Urban Home', quantity: 1, itemTotal: 90 }
    ];
    const result = buildDemoOrder(multiState, session, multiCart, address, 'CashOnDelivery', 'SAVE10', new Date('2026-11-26T10:00:00Z'));
    expect(result.order).toMatchObject({ originalSubtotal: 180, subtotal: 162, couponCode: 'SAVE10', couponDiscount: 18, shipping: 10, tax: 16.2, totalAmount: 188.2 });
    expect(result.order.items.map(item => item.couponDiscount)).toEqual([9, 9]);
    expect(result.order.items.map(item => item.itemTotal)).toEqual([81, 81]);
    expect(result.nextState.coupons[0]).toMatchObject({ usageCount: 1, redemptions: [{ orderId: result.order.orderId, customerId: 301 }] });
  });

  test('revalidates coupons when placing an order and rejects expired or limited codes', () => {
    const couponState = { ...state, coupons: [{ couponId: 1, code: 'ONLYONE', discountType: 'fixed', discountValue: 5,
      minimumSubtotal: 0, isActive: true, usageCount: 1, usageLimit: 1, redemptions: [] }] };
    expect(() => buildDemoOrder(couponState, session, cart, address, 'CashOnDelivery', 'ONLYONE')).toThrow(/usage limit/);
  });

  test('deducts and restores the stock of the selected variant only', () => {
    const variantProduct = { ...product, stockQuantity: 5, variants: [
      { variantId: 11, variantName: 'Black', price: 100, stockQuantity: 3 },
      { variantId: 12, variantName: 'White', price: 110, stockQuantity: 2 }
    ] };
    const variantState = { ...state, products: [variantProduct] };
    const variantCart = [{ ...cart[0], variantId: 11, variantName: 'Black', quantity: 2, itemTotal: 180 }];
    const result = buildDemoOrder(variantState, session, variantCart, address, 'CashOnDelivery', new Date('2026-11-26T10:00:00Z'));
    expect(result.order.items[0]).toMatchObject({ variantId: 11, variantName: 'Black', unitPrice: 90 });
    expect(result.nextState.products[0].variants.map(item => item.stockQuantity)).toEqual([1, 2]);
    expect(result.nextState.products[0].stockQuantity).toBe(3);
    const cancelled = cancelDemoOrder(result.nextState, result.order.orderId, session.userId);
    expect(cancelled.products[0].variants.map(item => item.stockQuantity)).toEqual([3, 2]);
    expect(cancelled.products[0].stockQuantity).toBe(5);
  });

  test('requires a variant selection at checkout', () => {
    const variantProduct = { ...product, variants: [{ variantId: 11, variantName: 'Black', stockQuantity: 3 }] };
    expect(() => buildDemoOrder({ ...state, products: [variantProduct] }, session, cart, address, 'CashOnDelivery')).toThrow(/select an available option/);
  });

  test('rejects stock shortages and non-customer sessions', () => {
    expect(() => buildDemoOrder(state, session, [{ ...cart[0], quantity: 6 }], address, 'CashOnDelivery')).toThrow(/remain in stock/);
    expect(() => buildDemoOrder(state, { ...session, role: 'Vendor' }, cart, address, 'CashOnDelivery')).toThrow(/Customer demo session/);
  });

  test("cancels a customer's pending order and restores stock", () => {
    const order = { orderId: 5001, customerId: 301, orderStatus: 'Pending', paymentStatus: 'Pending', items: [{ productId: 1, quantity: 2 }] };
    const cancelled = cancelDemoOrder({ ...state, orders: [order], products: [{ ...product, stockQuantity: 3 }] }, 5001, 301);
    expect(cancelled.orders[0].orderStatus).toBe('Cancelled');
    expect(cancelled.orders[0].items[0].itemStatus).toBe('Cancelled');
    expect(cancelled.products[0].stockQuantity).toBe(5);
    expect(() => cancelDemoOrder({ ...state, orders: [order] }, 5001, 302)).toThrow(/not found/);
    expect(() => cancelDemoOrder({ ...state, orders: [{ ...order, orderStatus: 'Shipped' }] }, 5001, 301)).toThrow(/Only pending or confirmed orders can be cancelled/);
  });

  test('records a simulated refund when cancelling an already-paid pending order', () => {
    const order = { orderId: 5002, customerId: 301, orderStatus: 'Pending', paymentStatus: 'Paid', totalAmount: 50, items: [{ productId: 1, quantity: 1 }] };
    const payment = { paymentId: 20002, orderId: 5002, customerId: 301, amount: 50, status: 'Paid', refundedAmount: 0, refunds: [] };
    const cancelled = cancelDemoOrder({ ...state, orders: [order], payments: [payment], products: [{ ...product, stockQuantity: 4 }] }, 5002, 301);
    expect(cancelled.orders[0].paymentStatus).toBe('Refunded');
    expect(cancelled.payments[0]).toMatchObject({ status: 'Refunded', refundedAmount: 50 });
    expect(cancelled.payments[0].refunds[0].reference).toBe('cancellation-5002');
  });

  test('releases coupon usage when a customer cancels a pending coupon order', () => {
    const coupon = { couponId: 1, code: 'SAVE5', usageCount: 1, redemptions: [{ orderId: 5001, customerId: 301 }] };
    const order = { orderId: 5001, customerId: 301, couponCode: 'SAVE5', orderStatus: 'Pending', paymentStatus: 'Pending', items: [{ productId: 1, quantity: 1 }] };
    const cancelled = cancelDemoOrder({ ...state, coupons: [coupon], orders: [order], products: [{ ...product, stockQuantity: 4 }] }, 5001, 301);
    expect(cancelled.coupons[0]).toMatchObject({ usageCount: 0, redemptions: [] });
    expect(cancelled.orders[0].couponUsageReleased).toBe(true);
  });

  test('adds a dispute for an order owned by the customer', () => {
    const order = { orderId: 5001, customerId: 301 };
    const result = addDemoDispute({ ...state, orders: [order] }, 5001, 301, 'Item arrived damaged');
    expect(result.disputes[0]).toMatchObject({ orderId: 5001, customerId: 301, reason: 'Item arrived damaged', status: 'Open' });
    expect(() => addDemoDispute({ ...state, orders: [order] }, 5001, 302, 'Issue')).toThrow(/not found/);
  });

  test('marks a pending payment as cancelled when its customer cancels the order', () => {
    const order = { orderId: 5003, customerId: 301, orderStatus: 'Pending', paymentStatus: 'Pending', items: [{ productId: 1, quantity: 1 }] };
    const payment = { paymentId: 20003, orderId: 5003, customerId: 301, amount: 101, status: 'Pending', refundedAmount: 0 };
    const cancelled = cancelDemoOrder({
      ...state,
      orders: [order],
      payments: [payment],
      products: [{ ...product, stockQuantity: 4 }]
    }, 5003, 301);

    expect(cancelled.orders[0]).toMatchObject({ orderStatus: 'Cancelled', paymentStatus: 'Cancelled' });
    expect(cancelled.payments[0].status).toBe('Cancelled');
  });
});
