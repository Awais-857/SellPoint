import { recordDemoRefund } from './demoPaymentService';
import { releaseDemoCoupon } from './demoCouponService';

const money = value => Number(Number(value || 0).toFixed(2));

export const getAdminOverview = state => {
  const activeProducts = state.products.filter(item => {
    const vendor = state.vendors.find(entry => entry.vendorId === item.vendorId);
    return item.isActive && (item.moderationStatus || 'Approved') === 'Approved' && vendor?.status === 'Approved' && vendor.isActive;
  });
  const pendingProducts = state.products.filter(item => (item.moderationStatus || 'Approved') === 'Pending');
  const pendingVendors = state.vendors.filter(item => item.status === 'Pending');
  const pendingReviews = state.reviews.filter(item => item.status === 'Pending');
  const openDisputes = state.disputes.filter(item => !['Resolved', 'Rejected'].includes(item.status));
  const revenueOrders = state.orders.filter(item => item.orderStatus !== 'Cancelled' && item.paymentStatus !== 'Refunded');

  return {
    totalCustomers: state.customers.length,
    totalVendors: state.vendors.length,
    approvedVendors: state.vendors.filter(item => item.status === 'Approved').length,
    pendingVendors: pendingVendors.length,
    totalProducts: state.products.length,
    activeProducts: activeProducts.length,
    pendingProducts: pendingProducts.length,
    totalOrders: state.orders.length,
    pendingOrders: state.orders.filter(item => ['Pending', 'Processing'].includes(item.orderStatus)).length,
    totalRevenue: money(revenueOrders.reduce((sum, order) => sum + Number(order.totalAmount || 0), 0)),
    pendingReviews: pendingReviews.length,
    openDisputes: openDisputes.length
  };
};

export const updateVendorApproval = (state, vendorId, decision, rejectionReason = '') => {
  if (!['Approved', 'Rejected'].includes(decision)) throw new Error('Choose a valid vendor decision.');
  const vendor = state.vendors.find(item => item.vendorId === Number(vendorId));
  if (!vendor) throw new Error('Vendor not found.');
  return {
    ...state,
    vendors: state.vendors.map(item => item.vendorId === vendor.vendorId
      ? { ...item, status: decision, isActive: decision === 'Approved', rejectionReason: decision === 'Rejected' ? String(rejectionReason || '').trim() : '' }
      : item)
  };
};

export const toggleVendorActive = (state, vendorId) => {
  const vendor = state.vendors.find(item => item.vendorId === Number(vendorId));
  if (!vendor || vendor.status !== 'Approved') throw new Error('Only approved vendors can be activated or suspended.');
  return {
    ...state,
    vendors: state.vendors.map(item => item.vendorId === vendor.vendorId ? { ...item, isActive: !item.isActive } : item)
  };
};

export const saveAdminCategory = (state, values, categoryId = null) => {
  const categoryName = String(values.categoryName || '').trim();
  const description = String(values.description || '').trim();
  const imageUrl = String(values.imageUrl || '').trim() || null;
  const parentCategoryId = values.parentCategoryId === '' || values.parentCategoryId == null
    ? null
    : Number(values.parentCategoryId);

  if (!categoryName) throw new Error('Category name is required.');
  if (categoryName.length > 100) throw new Error('Category name cannot exceed 100 characters.');
  if (description.length > 500) throw new Error('Description cannot exceed 500 characters.');
  if (imageUrl && imageUrl.length > 255) throw new Error('Image URL cannot exceed 255 characters.');

  const editingId = categoryId === null ? null : Number(categoryId);
  const duplicate = state.categories.some(item =>
    item.categoryName.toLowerCase() === categoryName.toLowerCase() && item.categoryId !== editingId
  );
  if (duplicate) throw new Error('A category with this name already exists.');

  if (parentCategoryId !== null) {
    if (!Number.isInteger(parentCategoryId) || parentCategoryId <= 0) {
      throw new Error('Choose a valid parent category.');
    }

    const parent = state.categories.find(item => item.categoryId === parentCategoryId);
    if (!parent || !parent.isActive) throw new Error('The selected parent category must exist and be active.');
    if (editingId !== null) {
      if (parentCategoryId === editingId) {
        throw new Error('A category cannot be its own parent or one of its descendants.');
      }

      const descendants = new Set();
      const pending = [editingId];
      while (pending.length) {
        const currentId = pending.pop();
        state.categories
          .filter(item => Number(item.parentCategoryId) === currentId && !descendants.has(item.categoryId))
          .forEach(item => {
            descendants.add(item.categoryId);
            pending.push(item.categoryId);
          });
      }
      if (descendants.has(parentCategoryId)) {
        throw new Error('A category cannot be its own parent or one of its descendants.');
      }
    }
  }

  if (editingId !== null) {
    const existing = state.categories.find(item => item.categoryId === editingId);
    if (!existing) throw new Error('Category not found.');
    return {
      ...state,
      categories: state.categories.map(item => item.categoryId === existing.categoryId
        ? { ...item, categoryName, description, parentCategoryId, imageUrl }
        : item)
    };
  }

  const nextId = Math.max(0, ...state.categories.map(item => Number(item.categoryId) || 0)) + 1;
  return {
    ...state,
    categories: [...state.categories, {
      categoryId: nextId,
      categoryName,
      description,
      parentCategoryId,
      imageUrl,
      isActive: true
    }]
  };
};

export const toggleCategoryActive = (state, categoryId) => {
  const category = state.categories.find(item => item.categoryId === Number(categoryId));
  if (!category) throw new Error('Category not found.');
  if (category.isActive && state.products.some(item => item.categoryId === category.categoryId && item.isActive)) {
    throw new Error('Pause or move active products in this category before deactivating it.');
  }
  if (category.isActive && state.categories.some(item => Number(item.parentCategoryId) === category.categoryId && item.isActive)) {
    throw new Error('Deactivate or move active subcategories before deactivating this category.');
  }
  return {
    ...state,
    categories: state.categories.map(item => item.categoryId === category.categoryId ? { ...item, isActive: !item.isActive } : item)
  };
};

export const updateAdminOrderStatus = (state, orderId, status, now = new Date()) => {
  const allowed = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
  if (!allowed.includes(status)) throw new Error('Choose a valid order status.');
  const order = state.orders.find(item => item.orderId === Number(orderId));
  if (!order) throw new Error('Order not found.');
  if (order.orderStatus === 'Cancelled' && status !== 'Cancelled') {
    throw new Error('A cancelled order cannot be reopened.');
  }
  if (order.orderStatus === 'Cancelled' && status === 'Cancelled') return state;
  if (status === 'Cancelled' && !['Pending', 'Confirmed', 'Processing'].includes(order.orderStatus)) {
    throw new Error('Only pending, confirmed or processing orders can be cancelled.');
  }

  let nextState = {
    ...state,
    orders: state.orders.map(item => item.orderId === order.orderId
      ? { ...item, orderStatus: status, items: (item.items || []).map(line => ({ ...line, itemStatus: status })) }
      : item)
  };

  if (status !== 'Cancelled') return nextState;

  const products = state.products.map(product => {
    const lines = (order.items || []).filter(line => Number(line.productId) === Number(product.productId));
    if (!lines.length) return product;

    if (Array.isArray(product.variants) && product.variants.length) {
      const variants = product.variants.map(variant => {
        const quantity = lines
          .filter(line => line.variantId != null && Number(line.variantId) === Number(variant.variantId))
          .reduce((sum, line) => sum + Number(line.quantity || 0), 0);
        return quantity ? { ...variant, stockQuantity: Number(variant.stockQuantity || 0) + quantity } : variant;
      });
      return { ...product, variants, stockQuantity: variants.reduce((sum, variant) => sum + Number(variant.stockQuantity || 0), 0) };
    }

    const quantity = lines.reduce((sum, line) => sum + Number(line.quantity || 0), 0);
    return { ...product, stockQuantity: Number(product.stockQuantity || 0) + quantity };
  });

  const payments = (state.payments || []).map(payment =>
    Number(payment.orderId) === Number(order.orderId) && payment.status === 'Pending'
      ? { ...payment, status: 'Cancelled', updatedAt: new Date(now).toISOString() }
      : payment
  );
  nextState = { ...nextState, products, payments };
  nextState = releaseDemoCoupon(nextState, order);

  const linkedPayment = (state.payments || []).find(payment => Number(payment.orderId) === Number(order.orderId));
  if (linkedPayment && ['Paid', 'Partially Refunded'].includes(linkedPayment.status)) {
    const remaining = money(Number(linkedPayment.amount) - Number(linkedPayment.refundedAmount || 0));
    if (remaining > 0) nextState = recordDemoRefund(nextState, order.orderId, remaining, `cancellation-${order.orderId}`, now);
  }

  const updatedPayment = (nextState.payments || []).find(payment => Number(payment.orderId) === Number(order.orderId));
  const paymentStatus = !updatedPayment ? order.paymentStatus
    : updatedPayment.status === 'Refunded' ? 'Refunded'
      : updatedPayment.status === 'Partially Refunded' ? 'Partially Refunded'
        : updatedPayment.status === 'Cancelled' ? 'Cancelled' : order.paymentStatus;
  return {
    ...nextState,
    orders: nextState.orders.map(item => item.orderId === order.orderId ? { ...item, paymentStatus } : item)
  };
};

export const updateAdminDispute = (state, disputeId, action, adminNotes, now = new Date()) => {
  if (!['UnderReview', 'Resolve', 'Reject', 'Refund', 'CancelOrder'].includes(action)) throw new Error('Choose a valid dispute decision.');
  const dispute = state.disputes.find(item => Number(item.disputeId) === Number(disputeId));
  if (!dispute) throw new Error('Dispute not found.');
  if (!['Pending', 'Open', 'Under Review'].includes(dispute.status)) throw new Error('Only open disputes can be updated.');
  const notes = String(adminNotes || '').trim();
  if (!notes) throw new Error('Add an admin note before saving the decision.');
  if (notes.length > 2000) throw new Error('Admin notes cannot exceed 2,000 characters.');
  let nextState = state;
  if (action === 'Refund') {
    const payment = (state.payments || []).find(item => Number(item.orderId) === Number(dispute.orderId));
    if (!payment) throw new Error('The original payment record could not be found.');
    const remaining = money(Number(payment.amount) - Number(payment.refundedAmount || 0));
    nextState = recordDemoRefund(state, dispute.orderId, remaining, `dispute-${dispute.disputeId}`, now);
    const updatedPayment = nextState.payments.find(item => Number(item.orderId) === Number(dispute.orderId));
    nextState = { ...nextState, orders: nextState.orders.map(order => Number(order.orderId) === Number(dispute.orderId) ? { ...order, paymentStatus: updatedPayment.status } : order) };
  } else if (action === 'CancelOrder') {
    nextState = updateAdminOrderStatus(state, dispute.orderId, 'Cancelled', now);
  }
  const status = action === 'UnderReview' ? 'Under Review' : action === 'Reject' ? 'Rejected' : 'Resolved';
  return { ...nextState, disputes: nextState.disputes.map(item => Number(item.disputeId) === Number(dispute.disputeId)
    ? { ...item, status, resolutionAction: action === 'UnderReview' ? null : action, adminNotes: notes, resolvedAt: action === 'UnderReview' ? null : new Date(now).toISOString() }
    : item) };
};

export const moderateAdminProduct = (state, productId, decision, reason = '') => {
  if (!['Approved', 'Rejected'].includes(decision)) throw new Error('Choose a valid product decision.');
  const product = state.products.find(item => item.productId === Number(productId));
  if (!product) throw new Error('Product not found.');
  if ((product.moderationStatus || 'Approved') !== 'Pending') throw new Error('Only pending products can be moderated.');
  const moderationReason = decision === 'Rejected' ? String(reason || '').trim() : '';
  if (decision === 'Rejected' && !moderationReason) throw new Error('Add a reason when rejecting a product.');
  return {
    ...state,
    products: state.products.map(item => item.productId === product.productId
      ? { ...item, moderationStatus: decision, moderationReason, isActive: decision === 'Approved' }
      : item)
  };
};

export const moderateAdminReview = (state, reviewId, decision, reason = '') => {
  if (!['Approved', 'Rejected', 'Removed'].includes(decision)) throw new Error('Choose a valid review decision.');
  const review = state.reviews.find(item => item.reviewId === Number(reviewId));
  if (!review) throw new Error('Review not found.');
  const canModerate = decision === 'Removed'
    ? ['Approved', 'Rejected'].includes(review.status)
    : review.status === 'Pending';
  if (!canModerate) throw new Error(decision === 'Removed'
    ? 'Only approved or rejected reviews can be removed.'
    : 'Only pending reviews can be approved or rejected.');
  const moderationReason = decision === 'Rejected' ? String(reason || '').trim() : '';
  return {
    ...state,
    reviews: state.reviews.map(item => item.reviewId === review.reviewId
      ? { ...item, status: decision, moderationReason }
      : item)
  };
};

const getReportOrders = (state, fromDate, toDate) => (state.orders || []).filter(order => {
  const date = String(order.orderDate || '').slice(0, 10);
  return (!fromDate || date >= fromDate) &&
    (!toDate || date <= toDate) &&
    !['Cancelled', 'Refunded'].includes(order.orderStatus) &&
    order.paymentStatus !== 'Refunded';
});

export const getAdminReport = (state, fromDate, toDate, grouping = 'monthly') => {
  const orders = getReportOrders(state, fromDate, toDate);
  const groups = {};
  orders.forEach(order => {
    const date = String(order.orderDate || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return;
    const key = grouping === 'daily'
      ? date
      : grouping === 'yearly'
        ? date.slice(0, 4)
        : grouping === 'weekly'
          ? (() => {
              const value = new Date(date + 'T00:00:00Z');
              const day = (value.getUTCDay() + 6) % 7;
              value.setUTCDate(value.getUTCDate() - day);
              return value.toISOString().slice(0, 10);
            })()
          : date.slice(0, 7);
    if (!groups[key]) groups[key] = { period: key, totalOrders: 0, totalRevenue: 0, totalSubTotal: 0, totalShipping: 0, totalTax: 0 };
    groups[key].totalOrders += 1;
    groups[key].totalRevenue += Number(order.totalAmount || 0);
    groups[key].totalSubTotal += Number(order.subtotal || 0);
    groups[key].totalShipping += Number(order.shipping || 0);
    groups[key].totalTax += Number(order.tax || 0);
  });
  return Object.values(groups).sort((a, b) => a.period.localeCompare(b.period)).map(item => ({
    ...item,
    totalRevenue: money(item.totalRevenue),
    totalSubTotal: money(item.totalSubTotal),
    totalShipping: money(item.totalShipping),
    totalTax: money(item.totalTax),
    averageOrderValue: item.totalOrders ? money(item.totalRevenue / item.totalOrders) : 0
  }));
};

export const getAdminTopProducts = (state, fromDate, toDate) => {
  const totals = {};
  getReportOrders(state, fromDate, toDate).forEach(order => (order.items || []).forEach(item => {
    if (!totals[item.productId]) totals[item.productId] = { productId: item.productId, productName: item.productName, unitsSold: 0, revenue: 0 };
    totals[item.productId].unitsSold += Number(item.quantity || 0);
    totals[item.productId].revenue += Number(item.itemTotal || 0);
  }));
  return Object.values(totals).map(item => ({ ...item, revenue: money(item.revenue) })).sort((a, b) => b.unitsSold - a.unitsSold).slice(0, 5);
};

export const getAdminTopVendors = (state, fromDate, toDate) => {
  const totals = {};
  getReportOrders(state, fromDate, toDate).forEach(order => (order.items || []).forEach(item => {
    const vendor = state.vendors.find(entry => entry.vendorId === item.vendorId);
    if (!totals[item.vendorId]) totals[item.vendorId] = { vendorId: item.vendorId, businessName: vendor?.businessName || 'Unknown vendor', unitsSold: 0, revenue: 0 };
    totals[item.vendorId].unitsSold += Number(item.quantity || 0);
    totals[item.vendorId].revenue += Number(item.itemTotal || 0);
  }));
  return Object.values(totals).map(item => ({ ...item, revenue: money(item.revenue) })).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
};
