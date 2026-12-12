import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDemo } from '../../../../demo/DemoProvider';
import { addToCart } from '../../../../services/cartHelper';
import { addDemoDispute, cancelDemoOrder } from '../../../../demo/demoOrderService';
import { getDemoReviewableOrderItem, submitDemoReview } from '../../../../demo/demoReviewService';
import { getOrderDemoPayment } from '../../../../demo/demoPaymentService';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import CustomerAccountLayout from '../../../../components/CustomerAccountLayout';
import CustomerPageLayout from '../../../../components/CustomerPageLayout';
import CustomerInlineReviewForm from '../../../../components/CustomerInlineReviewForm';
import CustomerOrderDetailView from '../../views/CustomerOrderDetailView';
function DemoHeader() { return <DemoCustomerHeader />; }
export function DemoOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session, demoState, updateDemoState } = useDemo();
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState('');
  const [disputeOpen, setDisputeOpen] = useState(false);
  const [reviewingItemId, setReviewingItemId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [reviewFeedbackItemId, setReviewFeedbackItemId] = useState(null);
  const order = demoState.orders.find(item => String(item.orderId) === String(id) && item.customerId === session.userId);

  if (!order) return <CustomerPageLayout header={<DemoHeader />} footer={<CustomerFooter />}>
    <div><h1>Order not found</h1><button className="demo-outline-button" onClick={() => navigate('/order-history')}>Back to orders</button></div>
  </CustomerPageLayout>;

  const handleCancel = () => {
    try {
      updateDemoState(current => cancelDemoOrder(current, id, session.userId));
      setFeedback('Your demo order has been cancelled.');
    } catch (error) { setFeedback(error.message); }
  };

  const handleDispute = () => {
    try {
      updateDemoState(current => addDemoDispute(current, id, session.userId, reason));
      setReason('');
      setDisputeOpen(false);
      setFeedback('Your demo dispute has been submitted.');
    } catch (error) { setFeedback(error.message); }
  };

  const handleReorder = async () => {
    try {
      for (const item of order.items || []) {
        const product = demoState.products.find(entry => entry.productId === item.productId && entry.isActive);
        if (!product) continue;
        if (Array.isArray(product.variants) && product.variants.length) {
          if (item.variantId == null) {
            setFeedback(`Please choose an option again for ${product.productName}.`);
            navigate(`/product/${product.productId}`);
            return;
          }
          const variant = product.variants.find(entry => Number(entry.variantId) === Number(item.variantId));
          if (variant && variant.stockQuantity > 0) await addToCart(product, Math.min(item.quantity, variant.stockQuantity), variant);
        } else if (product.stockQuantity > 0) {
          await addToCart(product, Math.min(item.quantity, product.stockQuantity));
        }
      }
      navigate('/cart');
    } catch (error) { setFeedback(error.message || 'Unable to reorder these items.'); }
  };

  const payment = getOrderDemoPayment(demoState, order.orderId, session.userId);
  const items = (order.items || []).map(item => ({ ...item, reviewOpen: reviewingItemId === item.orderItemId }));
  return <CustomerPageLayout header={<DemoHeader backLabel="Back to orders" backTo="/order-history" />} footer={<CustomerFooter />}>
      <CustomerAccountLayout active="orders">
        <CustomerOrderDetailView
          order={order}
          items={items}
          subtotal={order.originalSubtotal ?? order.subtotal}
          shipping={order.shipping}
          tax={order.tax}
          discount={order.couponDiscount}
          discountLabel={order.couponCode ? `Coupon discount · ${order.couponCode}` : 'Discount'}
          mode="demo"
          paymentReference={payment?.paymentId ? `#${payment.paymentId}` : 'Legacy demo order'}
          demoNote="This order is stored in this browser's Demo data. Changes are temporary and can be reset with Demo Controls."
          onProductClick={productId => navigate(`/product/${productId}`)}
          canReviewItem={item => Boolean(getDemoReviewableOrderItem(demoState, session.userId, item.productId, item.orderItemId))}
          onToggleReview={item => {
            setReviewingItemId(current => current === item.orderItemId ? null : item.orderItemId);
            setReviewFeedback('');
            setReviewFeedbackItemId(item.orderItemId);
          }}
          renderReviewForm={item => <CustomerInlineReviewForm
            rating={reviewRating} onRatingChange={setReviewRating}
            comment={reviewComment} onCommentChange={setReviewComment}
            onSubmit={event => {
              event.preventDefault();
              try {
                updateDemoState(current => submitDemoReview(current, session, item.productId, item.orderItemId, reviewRating, reviewComment));
                setReviewingItemId(null);
                setReviewComment('');
                setReviewRating(5);
                setReviewFeedbackItemId(item.orderItemId);
                setReviewFeedback('Your review has been submitted for moderation.');
              } catch (error) {
                setReviewFeedbackItemId(item.orderItemId);
                setReviewFeedback(error.message);
              }
            }}
            onCancel={() => { setReviewingItemId(null); setReviewFeedback(''); }}
            feedback={reviewFeedbackItemId === item.orderItemId ? reviewFeedback : ''}
          />}
          onTrack={() => navigate(`/order-tracking/${order.orderId}`)}
          onCancel={handleCancel}
          onReorder={handleReorder}
          disputeOpen={disputeOpen}
          disputeReason={reason}
          onDisputeReasonChange={setReason}
          onDisputeToggle={() => setDisputeOpen(value => !value)}
          onDisputeSubmit={handleDispute}
          feedback={feedback}
        />
      </CustomerAccountLayout>
  </CustomerPageLayout>;
}
export default DemoOrderDetail;
