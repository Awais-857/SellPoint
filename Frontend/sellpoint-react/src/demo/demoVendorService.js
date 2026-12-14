const VENDOR_ORDER_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered'];

const roundMoney = value => Number(Number(value || 0).toFixed(2));

const assertActiveVendor = (state, vendorId, action) => {
  const vendor = state.vendors.find(item => Number(item.vendorId) === Number(vendorId));
  if (!vendor || vendor.status !== 'Approved' || !vendor.isActive) {
    throw new Error(`This demo vendor account is not approved for ${action}.`);
  }
  return vendor;
};

export const getProductModerationStatus = product => product.moderationStatus || 'Approved';

export const getVendorProducts = (state, vendorId) =>
  state.products
    .filter(product => product.vendorId === vendorId)
    .map(product => ({ ...product, moderationStatus: getProductModerationStatus(product) }));

export const saveVendorProduct = (state, vendorId, formData, productId = null) => {
  const vendor = state.vendors.find(item => item.vendorId === vendorId);
  if (!vendor || vendor.status !== 'Approved' || !vendor.isActive) {
    throw new Error('This demo vendor account is not approved for product management.');
  }

  const category = state.categories.find(item => item.categoryId === Number(formData.categoryId) && item.isActive);
  if (!category) throw new Error('Choose an active product category.');

  const productName = String(formData.productName || '').trim();
  const price = Number(formData.price);
  const stockQuantity = Number(formData.stockQuantity);
  const discountPercent = Number(formData.discountPercent || 0);
  if (!productName) throw new Error('Product name is required.');
  if (!Number.isFinite(price) || price <= 0) throw new Error('Enter a valid product price.');
  if (!Number.isInteger(stockQuantity) || stockQuantity < 0) throw new Error('Stock must be a whole number of zero or more.');
  if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 90) throw new Error('Discount must be between 0 and 90 percent.');

  const productData = {
    productName,
    categoryId: category.categoryId,
    categoryName: category.categoryName,
    description: String(formData.description || '').trim(),
    price: roundMoney(price),
    stockQuantity,
    discountPercent,
    sku: String(formData.sku || '').trim(),
    imageUrl: String(formData.imageUrl || '').trim() || null,
    vendorId,
    businessName: vendor.businessName
  };

  if (productId !== null) {
    const existing = state.products.find(item => item.productId === Number(productId) && item.vendorId === vendorId);
    if (!existing) throw new Error('Product not found in this vendor store.');
    const moderationStatus = getProductModerationStatus(existing) === 'Rejected' ? 'Pending' : getProductModerationStatus(existing);
    return {
      ...state,
      products: state.products.map(item => item.productId === existing.productId
        ? { ...item, ...(item.variants?.length ? { ...productData, stockQuantity: item.variants.reduce((sum, variant) => sum + Number(variant.stockQuantity || 0), 0) } : productData), moderationStatus, isActive: moderationStatus === 'Approved' ? item.isActive : false, moderationReason: null }
        : item)
    };
  }

  const nextId = Math.max(1000, ...state.products.map(item => Number(item.productId) || 0)) + 1;
  return {
    ...state,
    products: [...state.products, {
      productId: nextId,
      ...productData,
      moderationStatus: 'Pending',
      moderationReason: null,
      isActive: false,
      createdAt: new Date().toISOString()
    }]
  };
};

export const updateVendorVariantStock = (state, vendorId, productId, stockUpdates) => {
  const vendor = state.vendors.find(item => item.vendorId === vendorId);
  if (!vendor || vendor.status !== 'Approved' || !vendor.isActive) {
    throw new Error('This demo vendor account is not approved for inventory management.');
  }

  const product = state.products.find(item => item.productId === Number(productId) && item.vendorId === vendorId);
  if (!product) throw new Error('Product not found in this vendor store.');
  if (getProductModerationStatus(product) !== 'Approved') {
    throw new Error('Only approved products can have their inventory updated.');
  }
  if (!Array.isArray(product.variants) || product.variants.length === 0) {
    throw new Error('This product does not have configurable options.');
  }
  if (!stockUpdates || typeof stockUpdates !== 'object' || Array.isArray(stockUpdates)) {
    throw new Error('Provide stock quantities for the product options.');
  }

  const variants = product.variants.map(variant => {
    const rawValue = stockUpdates[variant.variantId];
    if (rawValue === undefined) return variant;
    if (String(rawValue).trim() === '') throw new Error(`Enter a stock quantity for ${variant.variantName}.`);
    const quantity = Number(rawValue);
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new Error(`Stock for ${variant.variantName} must be a whole number of zero or more.`);
    }
    return { ...variant, stockQuantity: quantity };
  });
  const stockQuantity = variants.reduce((sum, variant) => sum + Number(variant.stockQuantity || 0), 0);

  return {
    ...state,
    products: state.products.map(item => item.productId === product.productId
      ? { ...item, variants, stockQuantity }
      : item)
  };
};

export const deleteVendorProduct = (state, vendorId, productId) => {
  const product = state.products.find(item => item.productId === Number(productId) && item.vendorId === vendorId);
  if (!product) throw new Error('Product not found in this vendor store.');
  assertActiveVendor(state, vendorId, 'product management');
  const hasOrderHistory = state.orders.some(order =>
    (order.items || []).some(item => Number(item.productId) === Number(product.productId))
  );
  const hasReturnHistory = (state.returnRequests || []).some(item => Number(item.productId) === Number(product.productId));
  if (hasOrderHistory || hasReturnHistory) {
    throw new Error('This product has order or return history and cannot be deleted. You can pause it instead.');
  }
  return {
    ...state,
    products: state.products.filter(item => item.productId !== product.productId)
  };
};

export const toggleVendorProduct = (state, vendorId, productId) => {
  const product = state.products.find(item => item.productId === Number(productId) && item.vendorId === vendorId);
  if (!product) throw new Error('Product not found in this vendor store.');
  assertActiveVendor(state, vendorId, 'product management');
  if (getProductModerationStatus(product) !== 'Approved') throw new Error('Only approved products can be activated or paused.');
  return {
    ...state,
    products: state.products.map(item => item.productId === product.productId ? { ...item, isActive: !item.isActive } : item)
  };
};

export const getVendorOrders = (state, vendorId) => state.orders
  .map(order => {
    const items = (order.items || []).filter(item => item.vendorId === vendorId);
    if (!items.length) return null;
    const vendorSubtotal = roundMoney(items.reduce((sum, item) => sum + Number(item.itemTotal || 0), 0));
    return { ...order, vendorItems: items, vendorSubtotal };
  })
  .filter(Boolean)
  .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));

const normalizeItemStatus = status => status === 'Processing' ? 'Confirmed' : status;

const deriveParentOrderStatus = (items, previousStatus) => {
  const statuses = items.map(item => normalizeItemStatus(item.itemStatus || previousStatus));
  const active = statuses.filter(status => !['Cancelled', 'Returned'].includes(status));
  if (!active.length) return statuses.length && statuses.every(status => status === 'Cancelled') ? 'Cancelled' : previousStatus;
  if (active.every(status => status === 'Delivered')) return 'Delivered';
  if (active.some(status => status === 'Shipped')) return 'Shipped';
  if (active.some(status => status === 'Pending')) return 'Pending';
  if (active.every(status => ['Confirmed', 'Delivered'].includes(status))) return 'Confirmed';
  return previousStatus;
};

export const updateVendorOrderItemStatus = (state, vendorId, orderItemId, status) => {
  const owned = state.orders.some(order => (order.items || []).some(item =>
    Number(item.orderItemId) === Number(orderItemId) && item.vendorId === vendorId));
  if (!owned) throw new Error('Order item not found in this vendor store.');
  assertActiveVendor(state, vendorId, 'order management');
  const canonicalStatus = status === 'Processing' ? 'Confirmed' : status;
  if (!['Pending', 'Confirmed', 'Shipped', 'Delivered'].includes(canonicalStatus))
    throw new Error('Choose a valid order status.');

  let found = false;
  const orders = state.orders.map(order => {
    const belongs = (order.items || []).some(item => Number(item.orderItemId) === Number(orderItemId) && item.vendorId === vendorId);
    if (!belongs) return order;
    const items = (order.items || []).map(item => {
      if (Number(item.orderItemId) !== Number(orderItemId) || item.vendorId !== vendorId) return item;
      found = true;
      return { ...item, itemStatus: canonicalStatus };
    });
    return { ...order, items, orderStatus: deriveParentOrderStatus(items, order.orderStatus) };
  });
  if (!found) throw new Error('Order item not found in this vendor store.');
  return { ...state, orders };
};

const isRevenueOrder = order => order.orderStatus !== 'Cancelled' && order.paymentStatus !== 'Refunded';

export const getVendorRevenue = (state, vendorId, period = 'monthly') => {
  const orders = getVendorOrders(state, vendorId);
  const eligibleOrders = orders.filter(isRevenueOrder);
  const transactions = eligibleOrders.flatMap(order => order.vendorItems.map(item => ({
    orderId: order.orderId,
    orderDate: order.orderDate,
    customerName: order.customerName,
    productName: item.productName,
    quantity: item.quantity,
    amount: roundMoney(item.itemTotal),
    orderStatus: item.itemStatus || order.orderStatus,
    paymentStatus: order.paymentStatus
  }))).sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));

  const totalSales = roundMoney(transactions.reduce((sum, item) => sum + item.amount, 0));
  const pendingPayments = roundMoney(transactions.filter(item => item.paymentStatus === 'Pending').reduce((sum, item) => sum + item.amount, 0));
  const now = new Date();
  const monthlySales = roundMoney(transactions
    .filter(item => {
      const date = new Date(item.orderDate);
      return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
    })
    .reduce((sum, item) => sum + item.amount, 0));
  const statusCount = status => orders.filter(order => order.orderStatus.toLowerCase() === status.toLowerCase()).length;

  const groups = {};
  transactions.forEach(item => {
    const date = new Date(item.orderDate);
    const key = period === 'yearly'
      ? String(date.getFullYear())
      : `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    groups[key] = (groups[key] || 0) + item.amount;
  });

  const chartData = Object.entries(groups).sort(([a], [b]) => a.localeCompare(b)).map(([key, totalRevenue]) => ({
    period: key,
    totalRevenue: roundMoney(totalRevenue)
  }));

  return {
    summary: {
      totalSales,
      monthlySales,
      pendingPayments,
      totalOrders: orders.length,
      averageOrderValue: eligibleOrders.length ? roundMoney(totalSales / eligibleOrders.length) : 0,
      pendingOrders: statusCount('Pending') + statusCount('Processing'),
      shippedOrders: statusCount('Shipped'),
      deliveredOrders: statusCount('Delivered')
    },
    transactions: transactions.slice(0, 10),
    chartData
  };
};
