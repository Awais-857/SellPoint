import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../../../services/api';
import CustomerHeader from '../../../../components/CustomerHeader';
import CustomerFooter from '../../../../components/CustomerFooter';
import CustomerAccountLayout from '../../../../components/CustomerAccountLayout';
import CustomerPageLayout from '../../../../components/CustomerPageLayout';
import CustomerOrderDetailView from '../../views/CustomerOrderDetailView';
import CustomerInlineReviewForm from '../../../../components/CustomerInlineReviewForm';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [reviewingItemId, setReviewingItemId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewFeedback, setReviewFeedback] = useState('');
  const [reviewFeedbackItemId, setReviewFeedbackItemId] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [submittedReviewItemIds, setSubmittedReviewItemIds] = useState([]);

  const fetchOrderDetails = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [orderResponse, itemsResponse] = await Promise.all([
        api.get(`/orders/${id}`), api.get(`/orders/${id}/items`)
      ]);
      setOrder(orderResponse.data);
      setOrderItems(Array.isArray(itemsResponse.data) ? itemsResponse.data : []);
    } catch (err) {
      console.error('Failed to fetch order details', err);
      setError('Failed to load order details. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      navigate('/login');
      return;
    }
    fetchOrderDetails();
  }, [navigate, fetchOrderDetails]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order? This action cannot be undone.')) return;
    setCancelling(true);
    try {
      await api.put(`/orders/${id}/cancel`);
      await fetchOrderDetails();
      alert('Order cancelled successfully');
    } catch (err) {
      console.error('Failed to cancel order', err);
      alert('Failed to cancel order. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  const handleReorder = async () => {
    try {
      const response = await api.post(`/orders/${id}/reorder`);
      if (response.data.success) {
        alert('Items added to cart!');
        navigate('/cart');
      }
    } catch (err) {
      console.error('Failed to reorder', err);
      alert('Failed to add items to cart. Please try again.');
    }
  };

  const handleSubmitReview = async (productId, orderItemId) => {
    if (!Number.isInteger(Number(reviewRating)) || Number(reviewRating) < 1 || Number(reviewRating) > 5) {
      setReviewFeedback('Choose a rating from 1 to 5 stars.');
      setReviewFeedbackItemId(orderItemId);
      return;
    }
    setSubmittingReview(true);
    setReviewFeedback('');
    setReviewFeedbackItemId(orderItemId);
    try {
      const response = await api.post('/reviews', {
        productId, orderItemId, rating: Number(reviewRating), comment: reviewComment.trim()
      });
      setSubmittedReviewItemIds(current => [...current, orderItemId]);
      setReviewingItemId(null);
      setReviewComment('');
      setReviewRating(5);
      setReviewFeedback(response.data?.message || 'Your review has been submitted for moderation.');
    } catch (err) {
      setReviewFeedback(err.response?.data?.message || 'Unable to submit your review. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleRaiseDispute = async () => {
    if (!disputeReason.trim()) {
      setError('Please enter a reason for the dispute.');
      return;
    }
    try {
      await api.post(`/orders/${order.orderId}/dispute`, { reason: disputeReason });
      setShowDisputeForm(false);
      setDisputeReason('');
      setError('Your dispute has been submitted for review.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to raise dispute. Please try again.');
    }
  };

  return <CustomerPageLayout header={<CustomerHeader />} footer={<CustomerFooter />}>
    <CustomerAccountLayout active="orders">
        {loading ? <div className="customer-order-state" role="status" aria-live="polite">Loading order details…</div>
          : error && !order ? <div className="customer-order-state" role="alert"><p>{error}</p><button type="button" onClick={fetchOrderDetails}>Try again</button></div>
          : !order ? <div className="customer-order-state" role="alert">Order not found.</div>
          : <CustomerOrderDetailView
            order={order}
            items={orderItems.map(item => ({ ...item, reviewOpen: reviewingItemId === item.orderItemId }))}
            subtotal={order.subTotal}
            shipping={order.shippingCost}
            tax={order.taxAmount}
            discount={order.discountAmount}
            trackingNumber={order.trackingNumber}
            estimatedDelivery={order.estimatedDeliveryDate}
            onProductClick={productId => navigate(`/product/${productId}`)}
            canReviewItem={item => item.itemStatus?.toLowerCase() === 'delivered' && !submittedReviewItemIds.includes(item.orderItemId)}
            onToggleReview={item => {
              setReviewingItemId(current => current === item.orderItemId ? null : item.orderItemId);
              setReviewFeedback('');
              setReviewFeedbackItemId(item.orderItemId);
            }}
            renderReviewForm={item => <CustomerInlineReviewForm
              rating={reviewRating} onRatingChange={setReviewRating}
              comment={reviewComment} onCommentChange={setReviewComment}
              onSubmit={event => { event.preventDefault(); handleSubmitReview(item.productId, item.orderItemId); }}
              onCancel={() => setReviewingItemId(null)}
              submitting={submittingReview}
              feedback={reviewFeedbackItemId === item.orderItemId ? reviewFeedback : ''}
            />}
            onTrack={() => navigate(`/order-tracking/${id}`)}
            onCancel={handleCancelOrder}
            onReorder={handleReorder}
            cancelling={cancelling}
            disputeOpen={showDisputeForm}
            disputeReason={disputeReason}
            onDisputeReasonChange={setDisputeReason}
            onDisputeToggle={() => setShowDisputeForm(value => !value)}
            onDisputeSubmit={handleRaiseDispute}
            feedback={error}
          />}
    </CustomerAccountLayout>
  </CustomerPageLayout>;
}
