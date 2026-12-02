import apiClient from '../api/apiClient';

const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const existingScript = document.querySelector(
      `script[src="${RAZORPAY_SCRIPT_URL}"]`
    );

    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(Boolean(window.Razorpay)), { once: true });
      existingScript.addEventListener('error', () => reject(new Error('Razorpay Checkout load nahi ho paaya.')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => reject(new Error('Razorpay Checkout load nahi ho paaya.'));
    document.body.appendChild(script);
  });
}

/**
 * Creates an order on the Tourflo backend and opens Razorpay Standard Checkout.
 * The backend confirms the booking only after verifying the signature and captured payment.
 */
export async function startTourfloPayment(routeId, bookingDetails) {
  const orderResponse = await apiClient.post(
    `/tours/${routeId}/payment/order`,
    bookingDetails
  );
  const order = orderResponse.data;

  const scriptLoaded = await loadRazorpayScript();
  if (!scriptLoaded || !window.Razorpay) {
    await apiClient.put(`/tours/bookings/${order.bookingId}/cancel`).catch(() => {});
    throw new Error('Razorpay Checkout load nahi ho paaya. Please page refresh karein.');
  }

  return new Promise((resolve) => {
    let completed = false;

    const finish = (result) => {
      if (completed) return;
      completed = true;
      resolve(result);
    };

    const cancelPendingBooking = () => {
      apiClient.put(`/tours/bookings/${order.bookingId}/cancel`).catch((error) => {
        console.warn('Pending payment booking cleanup failed:', error);
      });
    };

    const checkout = new window.Razorpay({
      key: order.keyId,
      amount: order.amount,
      currency: order.currency || 'INR',
      name: order.name || 'Tourflo',
      description: order.description || 'AC Bus Seat Booking',
      order_id: order.razorpayOrderId,
      prefill: {
        name: bookingDetails.passengerName,
        contact: bookingDetails.passengerPhone,
      },
      notes: {
        bookingId: String(order.bookingId),
      },
      theme: {
        color: '#FBBF24',
      },
      modal: {
        ondismiss: () => {
          cancelPendingBooking();
          finish({ status: 'dismissed' });
        },
      },
      handler: async (paymentResponse) => {
        try {
          const verified = await apiClient.post('/tours/payments/verify', {
            bookingId: order.bookingId,
            razorpayOrderId: paymentResponse.razorpay_order_id,
            razorpayPaymentId: paymentResponse.razorpay_payment_id,
            razorpaySignature: paymentResponse.razorpay_signature,
          });
          finish({ status: 'success', booking: verified.data });
        } catch (error) {
          finish({
            status: 'verification_failed',
            error,
            message: error.response?.data?.message ||
              'Payment verify nahi ho paaya. Payment status check karein.',
          });
        }
      },
    });

    checkout.on('payment.failed', (response) => {
      cancelPendingBooking();
      finish({
        status: 'failed',
        message: response.error?.description || 'Payment failed. Please try again.',
      });
    });

    checkout.open();
  });
}
