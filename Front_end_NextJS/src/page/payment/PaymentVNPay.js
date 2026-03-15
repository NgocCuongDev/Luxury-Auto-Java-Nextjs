// src/components/checkout/PaymentVNPay.js
import React, { useState } from 'react';
import axios from 'axios';
import { useCheckout } from '../../context/CheckoutContext';

const PaymentVNPay = () => {
    const { checkoutData, orderSummary, placeOrder } = useCheckout();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleVNPayPayment = async () => {
        setLoading(true);
        setError(null);

        try {
            // 1. Đầu tiên tạo order trong hệ thống
            const orderResponse = await placeOrder();
            
            if (!orderResponse || !orderResponse.orderId) {
                throw new Error('Không thể tạo đơn hàng');
            }

            const orderId = orderResponse.orderId;
            const amount = orderSummary.total;

            // 2. Gọi VNPay Gateway để lấy payment URL
            const vnpayResponse = await axios.post('http://localhost:3001/vnpay/create-payment', {
                amount: amount,
                orderId: orderId,
                orderInfo: `Thanh toán đơn hàng ${orderId}`,
                customerEmail: checkoutData.shippingInfo.email,
                returnUrl: `http://localhost:3001/vnpay/return`
            });

            if (vnpayResponse.data.success && vnpayResponse.data.paymentUrl) {
                // 3. Redirect sang VNPay
                window.location.href = vnpayResponse.data.paymentUrl;
            } else {
                throw new Error(vnpayResponse.data.message || 'Không tạo được link thanh toán');
            }

        } catch (err) {
            console.error('VNPay payment error:', err);
            setError(err.response?.data?.message || err.message || 'Lỗi thanh toán VNPay');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="vnpay-payment-option">
            <div className="card border-primary mb-3">
                <div className="card-header bg-primary text-white">
                    <h5 className="mb-0">
                        <i className="fas fa-qrcode mr-2"></i>
                        Thanh toán qua VNPay
                    </h5>
                </div>
                <div className="card-body">
                    <div className="d-flex align-items-start mb-4">
                        <div className="mr-3">
                            <img 
                                src={require('../../assets/images/vnpay-logo.png')} 
                                alt="VNPay" 
                                style={{ width: '60px' }}
                            />
                        </div>
                        <div>
                            <h6>Thanh toán an toàn với VNPay</h6>
                            <p className="text-muted small mb-0">
                                Hỗ trợ ATM, thẻ Visa/MasterCard, Ví điện tử
                            </p>
                        </div>
                    </div>

                    {error && (
                        <div className="alert alert-danger">
                            <i className="fas fa-exclamation-triangle mr-2"></i>
                            {error}
                        </div>
                    )}

                    <button
                        className="btn btn-primary btn-block btn-lg"
                        onClick={handleVNPayPayment}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm mr-2" role="status"></span>
                                Đang xử lý...
                            </>
                        ) : (
                            <>
                                <i className="fas fa-external-link-alt mr-2"></i>
                                Thanh toán với VNPay
                            </>
                        )}
                    </button>

                    <div className="mt-3">
                        <small className="text-muted">
                            <i className="fas fa-info-circle mr-1"></i>
                            Bạn sẽ được chuyển đến trang VNPay để hoàn tất thanh toán
                        </small>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentVNPay;