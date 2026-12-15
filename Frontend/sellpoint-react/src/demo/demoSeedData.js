import { getDemoProductImage } from './demoImageAssets';

// Fictional, deterministic data used only by SellPoint Demo Mode.
// Includes a small nested category example so the Admin hierarchy is visible on a fresh Demo workspace.
// These records are intentionally independent of the production API/database.

const categories = [
  { categoryId: 1, categoryName: 'Electronics', description: 'Everyday technology and accessories', isActive: true },
  { categoryId: 2, categoryName: 'Home & Kitchen', description: 'Useful products for your home', isActive: true },
  { categoryId: 3, categoryName: 'Fashion', description: 'Clothing and accessories', isActive: true },
  { categoryId: 4, categoryName: 'Sports & Outdoors', description: 'Fitness and outdoor essentials', isActive: true },
  { categoryId: 5, categoryName: 'Beauty & Personal Care', description: 'Personal care essentials', isActive: true },
  { categoryId: 6, categoryName: 'Books & Stationery', description: 'Books and work essentials', isActive: true },
  { categoryId: 7, categoryName: 'Gaming', description: 'Gaming accessories and gear', isActive: true },
  { categoryId: 8, categoryName: 'Office', description: 'Products for productive workspaces', isActive: true },
  { categoryId: 9, categoryName: 'Audio', description: 'Headphones, speakers and personal audio devices', parentCategoryId: 1, isActive: true },
  { categoryId: 10, categoryName: 'Computer Accessories', description: 'Keyboards, hubs and useful computer add-ons', parentCategoryId: 1, isActive: true },
  { categoryId: 11, categoryName: 'Seasonal', description: 'Limited-time and seasonal products', isActive: false }
];

const vendors = [
  { vendorId: 101, userId: 201, businessName: 'Nova Tech Store', ownerName: 'Hamza Ali', email: 'nova@example.demo', status: 'Approved', isActive: true, tagline: 'Everyday technology, made simple', description: 'Explore useful electronics and accessories selected for work, learning and everyday life.', publicEmail: 'hello@novatech.example.demo', publicPhone: '+92 300 111 0101', city: 'Lahore', country: 'Pakistan', joinedAt: '2026-01-12' },
  { vendorId: 102, userId: 202, businessName: 'Urban Home', ownerName: 'Sara Khan', email: 'urban@example.demo', status: 'Approved', isActive: true, tagline: 'Thoughtful essentials for comfortable spaces', description: 'Find practical home, kitchen and personal care products for a more comfortable everyday routine.', publicEmail: 'hello@urbanhome.example.demo', city: 'Karachi', country: 'Pakistan', joinedAt: '2026-02-03' },
  { vendorId: 103, userId: 203, businessName: 'Peak Sports', ownerName: 'Usman Raza', email: 'peak@example.demo', status: 'Approved', isActive: true, tagline: 'Gear up, move more, feel better', description: 'Discover training and outdoor essentials to support your active lifestyle.', publicEmail: 'hello@peaksports.example.demo', city: 'Islamabad', country: 'Pakistan', joinedAt: '2026-02-18' },
  { vendorId: 104, userId: 204, businessName: 'The Style Corner', ownerName: 'Ayesha Noor', email: 'style@example.demo', status: 'Pending', isActive: true, joinedAt: '2026-03-04' },
  { vendorId: 105, userId: 205, businessName: 'Pixel Gaming', ownerName: 'Bilal Ahmed', email: 'pixel@example.demo', status: 'Approved', isActive: false, joinedAt: '2026-03-11' },
  { vendorId: 106, userId: 206, businessName: 'Fashion Corner', ownerName: 'Noor Fatima', email: 'fashion@example.demo', status: 'Rejected', isActive: false, rejectionReason: 'Please provide complete business verification details.', joinedAt: '2026-03-14' }
];

const customers = [
  { userId: 301, name: 'Mariam Shah', email: 'mariam@example.demo', phone: '0300-1234567', city: 'Lahore' },
  { userId: 302, name: 'Daniyal Khan', email: 'daniyal@example.demo', phone: '0301-2345678', city: 'Multan' },
  { userId: 303, name: 'Hira Malik', email: 'hira@example.demo', phone: '0302-3456789', city: 'Islamabad' },
  { userId: 304, name: 'Zain Abbas', email: 'zain@example.demo', phone: '0303-4567890', city: 'Karachi' }
];

const addresses = [
  { addressId: 6001, customerId: 301, label: 'Home', recipientName: 'Mariam Shah', phone: '0300-1234567', addressLine1: '12 Model Town', addressLine2: '', city: 'Lahore', state: 'Punjab', zipCode: '54700', country: 'Pakistan', isDefault: true },
  { addressId: 6002, customerId: 302, label: 'Home', recipientName: 'Daniyal Khan', phone: '0301-2345678', addressLine1: '25 Gulgasht Colony', addressLine2: '', city: 'Multan', state: 'Punjab', zipCode: '66000', country: 'Pakistan', isDefault: true },
  { addressId: 6003, customerId: 303, label: 'Home', recipientName: 'Hira Malik', phone: '0302-3456789', addressLine1: '8 F-7 Markaz', addressLine2: '', city: 'Islamabad', state: 'ICT', zipCode: '44000', country: 'Pakistan', isDefault: true },
  { addressId: 6004, customerId: 304, label: 'Home', recipientName: 'Zain Abbas', phone: '0303-4567890', addressLine1: '19 Clifton Block 5', addressLine2: '', city: 'Karachi', state: 'Sindh', zipCode: '75600', country: 'Pakistan', isDefault: true }
];

const productTemplates = [
  ['Wireless Headphones', 9, 101, 89.99, 12, 'Audio'],
  ['Smart Watch', 1, 101, 129.00, 8, 'Electronics'],
  ['Bluetooth Speaker', 9, 101, 54.50, 18, 'Audio'],
  ['USB-C Hub', 10, 101, 34.99, 25, 'Computer Accessories'],
  ['Mechanical Keyboard', 10, 101, 79.00, 14, 'Computer Accessories'],
  ['Desk Lamp', 2, 102, 32.00, 20, 'Home & Kitchen'],
  ['Ceramic Dinner Set', 2, 102, 65.00, 9, 'Home & Kitchen'],
  ['Cotton Bedsheet Set', 2, 102, 48.00, 16, 'Home & Kitchen'],
  ['Insulated Water Bottle', 2, 102, 22.50, 30, 'Home & Kitchen'],
  ['Storage Organizer', 2, 102, 18.99, 0, 'Home & Kitchen'],
  ['Classic Hoodie', 3, 104, 42.00, 13, 'Fashion'],
  ['Everyday Backpack', 3, 104, 39.50, 17, 'Fashion'],
  ['Canvas Sneakers', 3, 104, 59.00, 11, 'Fashion'],
  ['Leather Wallet', 3, 104, 27.00, 22, 'Fashion'],
  ['Training Yoga Mat', 4, 103, 25.00, 19, 'Sports & Outdoors'],
  ['Adjustable Dumbbells', 4, 103, 149.00, 6, 'Sports & Outdoors'],
  ['Running Bottle', 4, 103, 16.00, 28, 'Sports & Outdoors'],
  ['Resistance Bands Set', 4, 103, 19.50, 24, 'Sports & Outdoors'],
  ['Daily Skincare Kit', 5, 102, 36.00, 15, 'Beauty & Personal Care'],
  ['Electric Toothbrush', 5, 102, 44.00, 10, 'Beauty & Personal Care'],
  ['Travel Grooming Kit', 5, 102, 29.00, 12, 'Beauty & Personal Care'],
  ['Productivity Planner', 6, 104, 14.00, 32, 'Books & Stationery'],
  ['Premium Notebook Set', 6, 104, 21.00, 27, 'Books & Stationery'],
  ['Desk Pen Set', 6, 104, 12.50, 40, 'Books & Stationery'],
  ['Gaming Mouse', 7, 105, 49.00, 16, 'Gaming'],
  ['RGB Mouse Pad', 7, 105, 24.00, 21, 'Gaming'],
  ['Gaming Headset', 7, 105, 74.00, 7, 'Gaming'],
  ['Controller Charging Dock', 7, 105, 31.00, 0, 'Gaming'],
  ['Ergonomic Office Chair', 8, 102, 189.00, 5, 'Office'],
  ['Monitor Stand', 8, 101, 38.00, 18, 'Office'],
  ['Wireless Presenter', 8, 101, 27.00, 14, 'Office'],
  ['Laptop Sleeve', 8, 104, 23.00, 26, 'Office'],
  ['Everyday Cotton T-Shirt', 3, 102, 24.00, 18, 'Fashion'],
  ['Classic Denim Jacket', 3, 102, 68.00, 9, 'Fashion'],
  ['Creative Writing Journal', 6, 101, 16.00, 24, 'Books & Stationery'],
  ['Study Notes Bundle', 6, 101, 19.50, 30, 'Books & Stationery'],
  ['Gaming Controller', 7, 101, 59.00, 12, 'Gaming'],
  ['Extended Gaming Mouse Pad', 7, 101, 29.00, 20, 'Gaming']
];

const products = productTemplates.map((item, index) => ({
  productId: 1001 + index,
  productName: item[0],
  categoryId: item[1],
  vendorId: item[2],
  businessName: vendors.find(vendor => vendor.vendorId === item[2]).businessName,
  price: item[3],
  discountPercent: index % 6 === 0 ? 10 : 0,
  stockQuantity: item[4],
  categoryName: item[5],
  description: `A quality ${item[0].toLowerCase()} from a trusted SellPoint demo seller.`,
  imageUrl: getDemoProductImage(item[0]),
  moderationStatus: index === 3 ? 'Pending' : index === 4 ? 'Rejected' : 'Approved',
  moderationReason: index === 4 ? 'Please add clearer product photos and a more complete description.' : null,
  variants: index === 0 ? [
    { variantId: 10011, variantName: 'Black', options: { Color: 'Black' }, price: 89.99, stockQuantity: 7 },
    { variantId: 10012, variantName: 'White', options: { Color: 'White' }, price: 94.99, stockQuantity: 5 }
  ] : index === 1 ? [
    { variantId: 10021, variantName: 'Black / 42mm', options: { Color: 'Black', Size: '42mm' }, price: 129, stockQuantity: 3 },
    { variantId: 10022, variantName: 'Silver / 46mm', options: { Color: 'Silver', Size: '46mm' }, price: 139, stockQuantity: 5 }
  ] : index === 5 ? [
    { variantId: 10061, variantName: 'Warm White', options: { Light: 'Warm White' }, price: 32, stockQuantity: 12 },
    { variantId: 10062, variantName: 'Cool White', options: { Light: 'Cool White' }, price: 34, stockQuantity: 8 }
  ] : [],
  isActive: index !== 9 && index !== 27 && index !== 3 && index !== 4,
  createdAt: '2026-03-15'
}));

const orderStatuses = ['Delivered', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const paymentStatuses = ['Paid', 'Paid', 'Paid', 'Paid', 'Refunded'];
const orders = Array.from({ length: 15 }, (_, index) => {
  const customer = customers[index % customers.length];
  const product = products[(index * 2) % products.length];
  const quantity = (index % 3) + 1;
  const unitPrice = product.price * (1 - product.discountPercent / 100);
  const subtotal = Number((unitPrice * quantity).toFixed(2));
  const status = orderStatuses[index % orderStatuses.length];
  return {
    orderId: 5001 + index,
    customerId: customer.userId,
    customerName: customer.name,
    orderDate: `2026-0${(index % 3) + 1}-${String((index % 27) + 1).padStart(2, '0')}`,
    orderStatus: status,
    paymentStatus: paymentStatuses[index % paymentStatuses.length],
    paymentMethod: index % 4 === 0 ? 'Demo Card (no charge)' : 'Cash on delivery',
    subtotal,
    shipping: 5,
    totalAmount: Number((subtotal + 5).toFixed(2)),
    items: [{ orderItemId: 8001 + index, productId: product.productId, productName: product.productName, vendorId: product.vendorId, quantity, unitPrice, itemTotal: subtotal }]
  };
});

// One parent order intentionally contains products from two approved vendors.
const firstMultiVendorProduct = products.find(product => product.productId === 1001);
const secondMultiVendorProduct = products.find(product => product.productId === 1006);
const multiVendorItems = [
  { orderItemId: 8101, productId: firstMultiVendorProduct.productId, productName: firstMultiVendorProduct.productName, vendorId: firstMultiVendorProduct.vendorId, quantity: 1, unitPrice: Number((firstMultiVendorProduct.price * (1 - firstMultiVendorProduct.discountPercent / 100)).toFixed(2)), itemTotal: Number((firstMultiVendorProduct.price * (1 - firstMultiVendorProduct.discountPercent / 100)).toFixed(2)), itemStatus: 'Shipped' },
  { orderItemId: 8102, productId: secondMultiVendorProduct.productId, productName: secondMultiVendorProduct.productName, vendorId: secondMultiVendorProduct.vendorId, quantity: 2, unitPrice: Number((secondMultiVendorProduct.price * (1 - secondMultiVendorProduct.discountPercent / 100)).toFixed(2)), itemTotal: Number((secondMultiVendorProduct.price * (1 - secondMultiVendorProduct.discountPercent / 100) * 2).toFixed(2)), itemStatus: 'Processing' }
];
const multiVendorSubtotal = multiVendorItems.reduce((sum, item) => sum + item.itemTotal, 0);
orders.push({
  orderId: 5016,
  customerId: customers[0].userId,
  customerName: customers[0].name,
  orderDate: '2026-03-25',
  orderStatus: 'Processing',
  paymentStatus: 'Paid',
  subtotal: Number(multiVendorSubtotal.toFixed(2)),
  shipping: 5,
  totalAmount: Number((multiVendorSubtotal + 5).toFixed(2)),
  items: multiVendorItems
});

// Recent delivered order gives the customer a ready-to-use return example.
const returnSampleProduct = products.find(product => product.productId === 1001);
orders.push({
  orderId: 5017,
  customerId: customers[0].userId,
  customerName: customers[0].name,
  orderDate: '2026-11-20T10:00:00.000Z',
  deliveredAt: '2026-11-22T10:00:00.000Z',
  orderStatus: 'Delivered',
  paymentStatus: 'Paid',
  subtotal: 161.98,
  shipping: 5,
  tax: 16.2,
  totalAmount: 183.18,
  items: [{
    orderItemId: 8201,
    productId: returnSampleProduct.productId,
    productName: returnSampleProduct.productName,
    vendorId: returnSampleProduct.vendorId,
    vendorName: returnSampleProduct.businessName,
    variantId: 10011,
    variantName: 'Black',
    variantOptions: { Color: 'Black' },
    quantity: 2,
    unitPrice: 80.99,
    itemTotal: 161.98,
    itemStatus: 'Delivered',
    deliveredAt: '2026-11-22T10:00:00.000Z'
  }]
});

// Two additional recent delivered purchases give review and return workflows more than one example.
const additionalDeliveredPurchases = [
  { orderId: 5018, orderItemId: 8202, productId: 1007, orderDate: '2026-11-23T10:00:00.000Z', deliveredAt: '2026-11-25T10:00:00.000Z', unitPrice: 65, quantity: 1 },
  { orderId: 5019, orderItemId: 8203, productId: 1008, orderDate: '2026-11-28T10:00:00.000Z', deliveredAt: '2026-12-01T10:00:00.000Z', unitPrice: 48, quantity: 1 },
  { orderId: 5024, orderItemId: 8204, productId: 1009, orderDate: '2026-12-02T10:00:00.000Z', deliveredAt: '2026-12-04T10:00:00.000Z', unitPrice: 18.99, quantity: 1 }
];
additionalDeliveredPurchases.forEach(sample => {
  const product = products.find(item => item.productId === sample.productId);
  const deliveredAt = sample.deliveredAt;
  const orderDate = sample.orderDate;
  const subtotal = Number((sample.unitPrice * sample.quantity).toFixed(2));
  orders.push({
    orderId: sample.orderId, customerId: 301, customerName: 'Mariam Shah',
    orderDate, deliveredAt, orderStatus: 'Delivered', paymentStatus: 'Paid',
    subtotal, shipping: 5, tax: Number((subtotal * 0.1).toFixed(2)),
    totalAmount: Number((subtotal * 1.1 + 5).toFixed(2)),
    items: [{
      orderItemId: sample.orderItemId, productId: product.productId,
      productName: product.productName, vendorId: product.vendorId,
      vendorName: product.businessName, quantity: sample.quantity,
      unitPrice: sample.unitPrice, itemTotal: subtotal,
      itemStatus: 'Delivered', deliveredAt
    }]
  });
});

// Historical and in-progress orders make reporting and payment states representative.
const historicalOrders = [
  { orderId: 5020, customer: customers[1], product: products[2], orderDate: '2024-06-10T10:00:00.000Z', deliveredAt: '2024-06-13T10:00:00.000Z', orderStatus: 'Delivered', paymentStatus: 'Paid', paymentMethod: 'Cash on delivery' },
  { orderId: 5021, customer: customers[2], product: products[5], orderDate: '2025-08-14T10:00:00.000Z', deliveredAt: '2025-08-17T10:00:00.000Z', orderStatus: 'Delivered', paymentStatus: 'Paid', paymentMethod: 'Demo Card (no charge)' },
  { orderId: 5022, customer: customers[3], product: products[1], orderDate: '2026-12-07T10:00:00.000Z', deliveredAt: null, orderStatus: 'Pending', paymentStatus: 'Pending', paymentMethod: 'Demo Card (no charge)' },
  { orderId: 5023, customer: customers[1], product: products[3], orderDate: '2026-12-05T10:00:00.000Z', deliveredAt: null, orderStatus: 'Cancelled', paymentStatus: 'Failed', paymentMethod: 'Demo Card (no charge)' }
];
historicalOrders.forEach(({ orderId, customer, product, orderDate, deliveredAt, orderStatus, paymentStatus, paymentMethod }) => {
  const unitPrice = Number((product.price * (1 - product.discountPercent / 100)).toFixed(2));
  const subtotal = unitPrice;
  orders.push({
    orderId, customerId: customer.userId, customerName: customer.name, orderDate, deliveredAt,
    orderStatus, paymentStatus, paymentMethod, subtotal, shipping: 5,
    tax: Number((subtotal * 0.1).toFixed(2)),
    totalAmount: Number((subtotal * 1.1 + 5).toFixed(2)),
    items: [{ orderItemId: 8300 + (orderId - 5020), productId: product.productId, productName: product.productName,
      vendorId: product.vendorId, vendorName: product.businessName, quantity: 1, unitPrice, itemTotal: subtotal,
      itemStatus: orderStatus === 'Delivered' ? 'Delivered' : orderStatus }]
  });
});

// Keep coupon redemption history linked to orders whose line totals and payment totals
// reflect the same discounts used by the Demo checkout workflow.
const seededCouponOrders = [
  { orderId: 5017, code: 'WELCOME10', originalSubtotal: 161.98, discount: 16.20, subtotal: 145.78, tax: 14.58, totalAmount: 165.36, originalUnitPrice: 80.99, unitPrice: 72.89, itemTotal: 145.78 },
  { orderId: 5018, code: 'SAVE5', originalSubtotal: 65, discount: 5, subtotal: 60, tax: 6, totalAmount: 71, originalUnitPrice: 65, unitPrice: 60, itemTotal: 60 },
  { orderId: 5021, code: 'SAVE5', originalSubtotal: 32, discount: 5, subtotal: 27, tax: 2.7, totalAmount: 34.7, originalUnitPrice: 32, unitPrice: 27, itemTotal: 27 }
];
seededCouponOrders.forEach(seed => {
  const order = orders.find(item => item.orderId === seed.orderId);
  if (!order) return;
  Object.assign(order, {
    originalSubtotal: seed.originalSubtotal, couponCode: seed.code, couponDiscount: seed.discount,
    subtotal: seed.subtotal, tax: seed.tax, totalAmount: seed.totalAmount, couponUsageReleased: false
  });
  const item = order.items[0];
  if (item) Object.assign(item, {
    originalUnitPrice: seed.originalUnitPrice, couponDiscount: seed.discount,
    unitPrice: seed.unitPrice, itemTotal: seed.itemTotal
  });
});

const reviews = Array.from({ length: 24 }, (_, index) => {
  const product = products[index % products.length];
  const customer = customers[index % customers.length];
  return {
    reviewId: 7001 + index,
    productId: product.productId,
    productName: product.productName,
    customerId: customer.userId,
    customerName: customer.name,
    rating: (index % 5) + 1,
    comment: ['Great quality and value.', 'Works exactly as expected.', 'Good product and quick delivery.', 'Decent quality; happy with the purchase.', 'Would recommend this item.'][index % 5],
    status: index === 1 ? 'Rejected' : index === 2 ? 'Removed' : index % 6 === 0 ? 'Pending' : 'Approved',
    vendorId: product.vendorId,
    vendorName: product.businessName,
    verifiedPurchase: false,
    vendorResponse: null,
    createdAt: '2026-03-20'
  };
});
const verifiedSeedReview = reviews.find(review => review.productId === 1001 && review.customerId === 301);
if (verifiedSeedReview) {
  Object.assign(verifiedSeedReview, {
    orderItemId: 8201,
    verifiedPurchase: true,
    status: 'Approved',
    createdAt: '2026-11-25'
  });
}
reviews.push({
  reviewId: 7025, orderItemId: 8202, productId: 1007,
  productName: products.find(product => product.productId === 1007).productName,
  customerId: 301, customerName: 'Mariam Shah', rating: 5,
  comment: 'Good quality and arrived in great condition.',
  status: 'Approved', vendorId: 102, vendorName: vendors.find(vendor => vendor.vendorId === 102).businessName,
  verifiedPurchase: true, vendorResponse: null, createdAt: '2026-11-26T10:00:00.000Z'
});

const disputes = [
  { disputeId: 9001, orderId: 5002, customerId: 303, reason: 'Item not as described', status: 'Open', createdAt: '2026-03-18' },
  { disputeId: 9002, orderId: 5004, customerId: 301, reason: 'Delivery issue', status: 'Under Review', createdAt: '2026-03-19' },
  { disputeId: 9003, orderId: 5007, customerId: 304, reason: 'Refund request', status: 'Resolved', createdAt: '2026-03-21' },
  { disputeId: 9004, orderId: 5010, customerId: 302, reason: 'Missing item', status: 'Open', createdAt: '2026-03-22' },
  { disputeId: 9005, orderId: 5008, customerId: 301, reason: 'Refund request after delivery', status: 'Rejected', adminNotes: 'The evidence did not support the requested refund.', createdAt: '2026-04-02', resolvedAt: '2026-04-05' }
];

export const DEMO_SEED_DATA = {
  categories,
  vendors,
  customers,
  addresses,
  products,
  orders,
  reviews,
  disputes,
  returnRequests: [
    { returnId: 10001, orderId: 5017, orderItemId: 8201, customerId: 301, customerName: 'Mariam Shah', vendorId: 101, vendorName: 'Nova Tech Store', productId: 1001, productName: 'Wireless Headphones', variantId: 10011, variantName: 'Black', purchasedQuantity: 2, quantity: 1, unitPrice: 72.89, refundAmount: 72.89, reason: 'The item arrived with a damaged ear cushion.', status: 'Pending Vendor Review', createdAt: '2026-12-03T10:00:00.000Z', vendorDecision: null, adminDecision: null, refundStatus: 'Not processed', restocked: false },
    { returnId: 10002, orderId: 5018, orderItemId: 8202, customerId: 301, customerName: 'Mariam Shah', vendorId: 102, vendorName: 'Urban Home', productId: 1007, productName: 'Cotton Bedsheet Set', variantId: null, variantName: null, purchasedQuantity: 1, quantity: 1, unitPrice: 60, refundAmount: 60, reason: 'The colour differs from the product listing.', status: 'Rejected', createdAt: '2026-12-04T10:00:00.000Z', vendorDecision: { decision: 'Rejected', notes: 'The product matches the selected listing option.', decidedAt: '2026-12-05T10:00:00.000Z', restock: false }, adminDecision: null, refundStatus: 'Not processed', restocked: false },
    { returnId: 10003, orderId: 5019, orderItemId: 8203, customerId: 301, customerName: 'Mariam Shah', vendorId: 102, vendorName: 'Urban Home', productId: 1008, productName: 'Insulated Water Bottle', variantId: null, variantName: null, purchasedQuantity: 1, quantity: 1, unitPrice: 48, refundAmount: 48, reason: 'The lid does not seal properly.', status: 'Escalated', createdAt: '2026-12-06T10:00:00.000Z', vendorDecision: { decision: 'Rejected', notes: 'The vendor could not reproduce the reported issue.', decidedAt: '2026-12-07T10:00:00.000Z', restock: false }, adminDecision: null, escalation: { explanation: 'Please review the issue; I have included a photo in my request.', createdAt: '2026-12-08T10:00:00.000Z' }, refundStatus: 'Not processed', restocked: false }
  ],
  notifications: [],
  coupons: [
    { couponId: 1, code: 'WELCOME10', discountType: 'percentage', discountValue: 10, minimumSubtotal: 50, startsAt: '2026-01-01', expiresAt: '2027-12-31', usageLimit: 100, perCustomerLimit: 1, isActive: true, usageCount: 1, redemptions: [{ orderId: 5017, customerId: 301 }] },
    { couponId: 2, code: 'SAVE5', discountType: 'fixed', discountValue: 5, minimumSubtotal: 25, startsAt: '2026-01-01', expiresAt: '2027-12-31', usageLimit: null, perCustomerLimit: null, isActive: true, usageCount: 2, redemptions: [{ orderId: 5018, customerId: 301 }, { orderId: 5021, customerId: 303 }] }
  ]
};

export const createDemoState = () => {
  const state = JSON.parse(JSON.stringify(DEMO_SEED_DATA));
  state.payments = state.orders.map((order, index) => ({
    paymentId: 20001 + index,
    orderId: order.orderId,
    customerId: order.customerId,
    amount: Number(order.totalAmount || 0),
    currency: 'USD',
    method: order.paymentMethod || 'Cash on delivery',
    status: order.paymentStatus === 'Refunded' ? 'Refunded' : order.paymentStatus === 'Paid' ? 'Paid' : order.paymentStatus === 'Failed' ? 'Failed' : 'Pending',
    refundedAmount: order.paymentStatus === 'Refunded' ? Number(order.totalAmount || 0) : 0,
    refundStatus: order.paymentStatus === 'Refunded' ? 'Refunded' : 'Not refunded',
    refunds: order.paymentStatus === 'Refunded' ? [{ refundId: 30001 + index, reference: `seed-refund-order-${order.orderId}`, amount: Number(order.totalAmount || 0), status: 'Simulated', createdAt: order.orderDate }] : [],
    transactions: order.paymentStatus === 'Refunded' ? [{ type: 'Simulated refund', amount: Number(order.totalAmount || 0), createdAt: order.orderDate }] : [],
    createdAt: order.orderDate,
    paidAt: order.paymentStatus === 'Paid' || order.paymentStatus === 'Refunded' ? order.orderDate : null
  }));
  return state;
};
