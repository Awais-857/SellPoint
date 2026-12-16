import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDemo } from '../../../../demo/DemoProvider';
import { getOrderDemoPayment } from '../../../../demo/demoPaymentService';
import { simulateDemoCardPayment } from '../../../../demo/demoPaymentService';
import CustomerFooter from '../../../../components/CustomerFooter';
import CustomerPageLayout from '../../../../components/CustomerPageLayout';
import DemoCustomerHeader from '../../../../demo/DemoCustomerHeader';
import CustomerOrderConfirmationView from '../../views/CustomerOrderConfirmationView';

export default function DemoOrderConfirmation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session, demoState, updateDemoState } = useDemo();
  const [paymentMessage, setPaymentMessage] = useState('');
  const order = demoState.orders.find(item =>
    String(item.orderId) === String(id) && item.customerId === session.userId
  );

  const payment = order ? getOrderDemoPayment(demoState, order.orderId, session.userId) : null;
  const completePayment = outcome => {
    try {
      updateDemoState(current => simulateDemoCardPayment(current, order.orderId, session.userId, outcome));
      setPaymentMessage(outcome === 'Success'
        ? 'Payment successful. Your order is now processing.'
        : 'Payment failed. Your order was cancelled and stock was restored.');
    } catch (error) {
      setPaymentMessage(error.message || 'Unable to complete the simulated payment.');
    }
  };

  const paymentSimulation = payment?.method === 'Demo Card (no charge)' && payment.status === 'Pending';

  return <CustomerPageLayout
    header={<DemoCustomerHeader />}
    footer={<CustomerFooter />}
  >
    <CustomerOrderConfirmationView
      order={order}
      items={order?.items || []}
      demoNote="This order exists only in this browser's Demo data. No real payment or shipment was created."
      paymentSimulation={paymentSimulation}
      paymentMessage={paymentMessage}
      onPaymentOutcome={completePayment}
      onViewOrders={() => navigate('/order-history')}
      onContinueShopping={() => navigate('/products')}
    />
  </CustomerPageLayout>;
}
