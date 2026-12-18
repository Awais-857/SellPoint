import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '../../../../demo/DemoProvider';
import { addToCart } from '../../../../services/cartHelper';
import { cancelDemoOrder } from '../../../../demo/demoOrderService';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import CustomerAccountLayout from '../../../../components/CustomerAccountLayout';
import CustomerPageLayout from '../../../../components/CustomerPageLayout';
import CustomerPageHeading from '../../../../components/CustomerPageHeading';
import CustomerOrderHistoryView from '../../views/CustomerOrderHistoryView';
function DemoHeader() { return <DemoCustomerHeader />; }
export function DemoOrderHistory() {
  const navigate = useNavigate();
  const { session, demoState, updateDemoState } = useDemo();
  const [filter, setFilter] = useState('all');
  const orders = demoState.orders.filter(order => order.customerId === session.userId)
    .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));

  const handleCancel = orderId => {
    try { updateDemoState(current => cancelDemoOrder(current, orderId, session.userId)); }
    catch (error) { window.alert(error.message); }
  };

  const handleReorder = async orderId => {
    const order = orders.find(item => String(item.orderId) === String(orderId));
    if (!order) return;
    try {
      for (const item of order.items || []) {
        const product = demoState.products.find(entry => entry.productId === item.productId && entry.isActive);
        if (!product) continue;
        if (Array.isArray(product.variants) && product.variants.length) {
          if (item.variantId == null) { navigate(`/product/${product.productId}`); return; }
          const variant = product.variants.find(entry => Number(entry.variantId) === Number(item.variantId));
          if (variant && variant.stockQuantity > 0) await addToCart(product, Math.min(item.quantity, variant.stockQuantity), variant);
        } else if (product.stockQuantity > 0) {
          await addToCart(product, Math.min(item.quantity, product.stockQuantity));
        }
      }
      navigate('/cart');
    } catch (error) { window.alert(error.message || 'Unable to reorder these items.'); }
  };

  return <CustomerPageLayout header={<DemoHeader />} footer={<CustomerFooter />}>
      <CustomerPageHeading eyebrow="CUSTOMER ACCOUNT" title="My orders" description="Review your purchases, check their status, or open an order for more information." />
      <CustomerAccountLayout active="orders">
        <CustomerOrderHistoryView
          orders={orders}
          filterStatus={filter}
          onFilterChange={setFilter}
          onViewOrder={orderId => navigate(`/order-detail/${orderId}`)}
          onTrackOrder={orderId => navigate(`/order-tracking/${orderId}`)}
          onReorder={handleReorder}
          onCancelOrder={handleCancel}
          onShop={() => navigate('/products')}
          emptyMessage={filter === 'all' ? "You haven't placed any orders yet. Browse the sample products to try a demo checkout." : 'There are no orders with this status.'}
        />
      </CustomerAccountLayout>
  </CustomerPageLayout>;
}
export default DemoOrderHistory;
