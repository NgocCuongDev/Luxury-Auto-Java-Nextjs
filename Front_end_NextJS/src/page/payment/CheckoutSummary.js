// src/components/checkout/CheckoutSummary.js
import React, { useState } from 'react';
import { PLACE_ORDER, CREATE_VNPAY_PAYMENT, CHECK_PAYMENT_STATUS } from '../../_service/apiService';
import { useCheckout } from '../../context/CheckoutContext'; // THÊM IMPORT NÀY
import {
    saveAuthBeforeVNPayRedirect,
    saveVNPayOrderInfo
} from '../../utils/authStorage';

const CheckoutSummary = ({
    orderSummary,
    shippingInfo,
    paymentInfo,
    onPrev,
    loading,
    couponDiscount = 0,
    couponApplied = false,
    couponCode = '',
    error
}) => {
    // GỌI HOOK useCheckout() TRỰC TIẾP TRONG COMPONENT
    const { placeOrder } = useCheckout();

    const [localLoading, setLocalLoading] = useState(false);
    const [localError, setLocalError] = useState(null);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(price || 0);
    };

    const formatPriceForVNPay = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'decimal',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(price || 0);
    };

    const calculateItemPrice = (item) => {
        if (!item) return 0;

        if (item.specialPrice && item.specialPrice > 0) {
            return item.specialPrice;
        }

        const originalPrice = item.price || 0;
        const discountPercent = item.discount || 0;

        if (discountPercent > 0) {
            const discountAmount = (originalPrice * discountPercent) / 100;
            return Math.max(originalPrice - discountAmount, 0);
        }

        return originalPrice;
    };

    const calculateItemOriginalPrice = (item) => {
        if (!item) return 0;
        return item.price || 0;
    };

    const calculateItemDiscountAmount = (item) => {
        if (!item || !item.discount || item.discount <= 0) return 0;
        const originalPrice = item.price || 0;
        return (originalPrice * item.discount) / 100;
    };

    const formatAddress = (shippingInfo) => {
        if (!shippingInfo) return '';
        const parts = [
            shippingInfo.address,
            shippingInfo.ward,
            shippingInfo.district,
            shippingInfo.city
        ].filter(Boolean);
        return parts.join(', ');
    };

    // Tính toán tổng tiền
    const calculateFinalSummary = () => {
        let originalSubtotal = 0;
        let productDiscount = 0;

        // Tính tổng giá sản phẩm và giảm giá
        if (orderSummary?.items) {
            orderSummary.items.forEach(item => {
                const originalPrice = calculateItemOriginalPrice(item);
                const finalPrice = calculateItemPrice(item);
                const itemDiscount = (originalPrice - finalPrice) * item.quantity;

                originalSubtotal += originalPrice * item.quantity;
                productDiscount += itemDiscount;
            });
        }

        // QUAN TRỌNG: Sử dụng shippingFee từ orderSummary, KHÔNG tự tính
        // Phí vận chuyển đã được tính ở frontend khác (PaymentLayout.js)
        const shippingFee = orderSummary?.shippingFee || 0; // CHỈ LẤY TỪ PROPS

        // Tổng tiền cuối cùng
        const subtotalAfterDiscount = originalSubtotal - productDiscount;
        const totalBeforeCoupon = subtotalAfterDiscount + shippingFee;
        const finalTotal = Math.max(totalBeforeCoupon - (couponDiscount || 0), 0);

        return {
            originalSubtotal,
            productDiscount,
            shippingFee, // CHỈ LÀ CON SỐ TỪ PROPS
            subtotalAfterDiscount,
            total: finalTotal
        };
    };

    const finalSummary = calculateFinalSummary();

    const getPaymentMethodText = (method) => {
        switch (method) {
            case 'cod': return 'Thanh toán khi nhận hàng (COD)';
            case 'credit_card': return 'Thẻ tín dụng/Ghi nợ';
            case 'vnpay': return 'VNPay';
            case 'momo': return 'Momo';
            default: return 'Không xác định';
        }
    };

    const getShippingMethodText = (method) => {
        return method === 'express'
            ? 'Giao hàng nhanh (1-2 ngày)'
            : 'Giao hàng tiêu chuẩn (3-5 ngày)';
    };

    // Hàm tạo VNPay payment
    const createVNPayPayment = async (orderResponse) => {
        const orderId = orderResponse.orderId || orderResponse.id;
        const amount = orderResponse.totalAmount || finalSummary.total || 0;

        console.log('Creating VNPay payment for order:', orderId);

        const paymentData = {
            orderId: orderId.toString(),
            amount: amount,
            customerEmail: localStorage.getItem('userEmail'),
            customerName: shippingInfo?.fullName || '',
            customerPhone: shippingInfo?.phone || '',
            orderInfo: `Thanh toán đơn hàng ${orderId}`,
            returnUrl: `${window.location.origin}/payment/result`
        };

        console.log('Payment data:', paymentData);

        const response = await CREATE_VNPAY_PAYMENT(paymentData);

        if (response.success && response.data?.paymentUrl) {
            console.log('Redirecting to VNPay...');

            // Lưu thông tin order để xử lý callback
            localStorage.setItem('pending_vnpay_order', JSON.stringify({
                orderId: orderId,
                orderData: orderResponse,
                paymentData: response.data,
                timestamp: Date.now()
            }));

            // Redirect sang VNPay
            window.location.href = response.data.paymentUrl;
        } else {
            throw new Error(response.message || 'Không tạo được link thanh toán');
        }
    };

    // Hàm xử lý đặt hàng COD/Momo
    const handlePlaceOrder = async () => {
        try {
            setLocalLoading(true);
            setLocalError(null);

            await placeOrder();

        } catch (err) {
            console.error('Place order error:', err);
            setLocalError(err.message || 'Đặt hàng thất bại');
        } finally {
            setLocalLoading(false);
        }
    };

    // Hàm xử lý thanh toán VNPay
    const handleVNPayPayment = async () => {
        try {
            setLocalLoading(true);
            setLocalError(null);

            const userEmail = localStorage.getItem('userEmail');
            const cartId = localStorage.getItem('cartId');

            if (!userEmail || !cartId) {
                throw new Error('Vui lòng đăng nhập để thanh toán');
            }

            console.log('🚀 Starting VNPay payment process...');

            // LOG GIÁ TRỊ
            console.log('💰 Order Summary:', {
                total: finalSummary.total,
                items: orderSummary?.items?.length,
                shippingFee: finalSummary.shippingFee
            });

            // 1. Tạo order
            const orderData = {
                shippingAddress: {
                    fullName: shippingInfo?.fullName || '',
                    phone: shippingInfo?.phone || '',
                    email: shippingInfo?.email || userEmail,
                    address: shippingInfo?.address || '',
                    city: shippingInfo?.city || '',
                    district: shippingInfo?.district || '',
                    ward: shippingInfo?.ward || ''
                },
                paymentMethod: 'vnpay',
                shippingMethod: shippingInfo?.shippingMethod || 'standard',
                orderStatus: 'PENDING'
            };

            console.log('📝 Creating order for VNPay...', orderData);

            let orderResponse;
            try {
                orderResponse = await PLACE_ORDER(
                    userEmail,
                    cartId,
                    'vnpay',
                    orderData
                );
            } catch (orderError) {
                console.error('❌ Order creation error:', orderError);
                throw new Error('Không thể tạo đơn hàng: ' + (orderError.message || ''));
            }

            if (!orderResponse || !orderResponse.orderId) {
                throw new Error('Không nhận được thông tin đơn hàng');
            }

            const orderId = orderResponse.orderId;
            // QUAN TRỌNG: Lấy amount từ orderResponse.totalAmount
            const amount = orderResponse.totalAmount || finalSummary.total || 0;

            console.log('✅ Order created:', {
                orderId,
                amount: amount,
                formattedAmount: formatPrice(amount),
                note: 'This amount will be sent to VNPay'
            });

            // 2. Tạo VNPay payment
            const paymentData = {
                orderId: orderId.toString(),
                amount: amount, // Gửi số tiền VND (32,300,000)
                customerEmail: userEmail,
                customerName: shippingInfo?.fullName || '',
                customerPhone: shippingInfo?.phone || '',
                orderInfo: `Thanh toán đơn hàng ${orderId} - Số tiền: ${formatPriceForVNPay(amount)} VND`,
                returnUrl: `${window.location.origin}/payment/result`
            };

            console.log('💳 Creating VNPay payment...', paymentData);

            const response = await fetch('http://localhost:8080/api/payments/vnpay/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                },
                body: JSON.stringify(paymentData)
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Payment creation error:', errorText);

                let errorData;
                try {
                    errorData = JSON.parse(errorText);
                } catch (e) {
                    errorData = { message: 'Lỗi không xác định' };
                }

                throw new Error(errorData.message || 'Lỗi tạo thanh toán VNPay');
            }

            const paymentResult = await response.json();
            console.log('✅ VNPay payment result:', paymentResult);

            if (paymentResult.success && paymentResult.data?.paymentUrl) {
                // Kiểm tra amount trong paymentResult
                console.log('💰 Payment amount check:', {
                    sentAmount: amount,
                    returnedAmount: paymentResult.data.amount,
                    paymentUrl: paymentResult.data.paymentUrl.substring(0, 100) + '...'
                });

                // QUAN TRỌNG: Lưu auth và redirect
                proceedToVNPay(orderId, orderResponse, paymentResult.data);
            } else {
                throw new Error(paymentResult.message || 'Không tạo được link thanh toán');
            }

        } catch (err) {
            console.error('❌ VNPay payment error:', err);
            setLocalError(err.message || 'Lỗi thanh toán VNPay');
        } finally {
            setLocalLoading(false);
        }
    };

    // HÀM QUAN TRỌNG: Redirect sang VNPay
    const proceedToVNPay = (orderId, orderResponse, paymentData) => {
        console.log('🔗 Redirecting to VNPay...');

        // BƯỚC QUAN TRỌNG: Lưu auth token trước khi redirect
        saveAuthBeforeVNPayRedirect();

        // Lưu thông tin order vào sessionStorage
        const orderInfo = {
            orderId: orderId,
            orderData: orderResponse,
            paymentData: paymentData,
            timestamp: Date.now(),
            shippingInfo: shippingInfo,
            orderSummary: orderSummary
        };

        saveVNPayOrderInfo(orderInfo);

        // Cũng lưu vào localStorage như backup
        localStorage.setItem('pending_vnpay_backup', JSON.stringify({
            orderId: orderId,
            timestamp: Date.now()
        }));

        console.log('💾 Auth and order info saved, redirecting to VNPay...');

        // Redirect sang trang VNPay
        window.location.href = paymentData.paymentUrl;
    };

    // Hàm chính xử lý nút xác nhận
    const handleConfirmOrder = async () => {
        // Kiểm tra điều khoản và điều kiện
        const termsCheckbox = document.getElementById('terms');
        if (termsCheckbox && !termsCheckbox.checked) {
            setLocalError('Vui lòng đồng ý với điều khoản và điều kiện của chúng tôi');
            return;
        }

        if (paymentInfo?.paymentMethod === 'vnpay') {
            await handleVNPayPayment();
        } else {
            await handlePlaceOrder();
        }
    };

    return (
        <div className="checkout-summary">
            <div className="d-flex align-items-center mb-4">
                <div className="icon-circle bg-primary text-white mr-3">
                    <i className="fas fa-clipboard-check fa-2x"></i>
                </div>
                <div>
                    <h2 className="h3 mb-1">Xác nhận đơn hàng</h2>
                    <p className="text-muted mb-0">Kiểm tra và xác nhận thông tin đơn hàng của bạn</p>
                </div>
            </div>

            {/* Order Items - HIỂN THỊ ĐÚNG GIÁ */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-light">
                    <h5 className="mb-0">
                        <i className="fas fa-box-open mr-2"></i>
                        Chi tiết sản phẩm
                    </h5>
                </div>
                <div className="card-body">
                    {orderSummary?.items && orderSummary.items.length > 0 ? (
                        orderSummary.items.map((item, index) => {
                            const itemPrice = calculateItemPrice(item);
                            const discountAmount = calculateItemDiscountAmount(item);
                            const itemOriginalPrice = calculateItemOriginalPrice(item);
                            const itemTotal = itemPrice * item.quantity;

                            return (
                                <div key={index} className="order-item d-flex align-items-center mb-3 pb-3 border-bottom">
                                    <div className="item-image mr-3">
                                        <img
                                            src={item.image ?
                                                `http://localhost:8080/api/public/products/image/${item.image}` :
                                                require('../../assets/images/items/1.jpg').default
                                            }
                                            alt={item.productName}
                                            className="rounded"
                                            style={{ width: '70px', height: '70px', objectFit: 'cover' }}
                                        />
                                    </div>
                                    <div className="item-details flex-grow-1">
                                        <h6 className="mb-1">{item.productName}</h6>
                                        <div className="text-muted small">
                                            <span className="mr-3">Số lượng: {item.quantity}</span>
                                            {discountAmount > 0 ? (
                                                <>
                                                    <div>
                                                        <del className="text-muted mr-2">
                                                            {formatPrice(itemOriginalPrice)}
                                                        </del>
                                                        <span className="text-danger font-weight-bold">
                                                            {formatPrice(itemPrice)}
                                                        </span>
                                                    </div>
                                                    <div className="text-success">
                                                        <i className="fas fa-tag mr-1"></i>
                                                        Giảm: {item.discount}% ({formatPrice(discountAmount)})
                                                    </div>
                                                </>
                                            ) : item.specialPrice && item.specialPrice > 0 ? (
                                                <>
                                                    <div>
                                                        <del className="text-muted mr-2">
                                                            {formatPrice(itemOriginalPrice)}
                                                        </del>
                                                        <span className="text-danger font-weight-bold">
                                                            {formatPrice(item.specialPrice)}
                                                        </span>
                                                    </div>
                                                    <div className="text-success">
                                                        <i className="fas fa-bolt mr-1"></i>
                                                        Giá khuyến mãi
                                                    </div>
                                                </>
                                            ) : (
                                                <span className="font-weight-bold">
                                                    {formatPrice(itemOriginalPrice)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="item-total text-right">
                                        <div className="font-weight-bold text-primary">
                                            {formatPrice(itemTotal)}
                                        </div>
                                        <small className="text-muted">
                                            {item.quantity} × {formatPrice(itemPrice)}
                                        </small>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p className="text-muted text-center">Không có sản phẩm nào</p>
                    )}
                </div>
            </div>

            {/* Shipping Info */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-light">
                    <h5 className="mb-0">
                        <i className="fas fa-map-marker-alt mr-2"></i>
                        Thông tin giao hàng
                    </h5>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label className="text-muted small">Họ tên người nhận:</label>
                            <p className="mb-0 font-weight-bold">
                                {shippingInfo?.fullName || 'Chưa có thông tin'}
                            </p>
                        </div>
                        <div className="col-md-6 mb-3">
                            <label className="text-muted small">Số điện thoại:</label>
                            <p className="mb-0 font-weight-bold">
                                {shippingInfo?.phone || 'Chưa có thông tin'}
                            </p>
                        </div>
                        <div className="col-12 mb-3">
                            <label className="text-muted small">Địa chỉ:</label>
                            <p className="mb-0 font-weight-bold">
                                {formatAddress(shippingInfo) || 'Chưa có địa chỉ'}
                            </p>
                        </div>
                        <div className="col-md-6 mb-3">
                            <label className="text-muted small">Email:</label>
                            <p className="mb-0 font-weight-bold">
                                {shippingInfo?.email || 'Chưa có thông tin'}
                            </p>
                        </div>
                        <div className="col-md-6 mb-3">
                            <label className="text-muted small">Phương thức giao hàng:</label>
                            <p className="mb-0 font-weight-bold">
                                {getShippingMethodText(shippingInfo?.shippingMethod)}
                            </p>
                        </div>
                        {shippingInfo?.note && (
                            <div className="col-12 mb-3">
                                <label className="text-muted small">Ghi chú:</label>
                                <p className="mb-0">{shippingInfo.note}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Payment Info */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-header bg-light">
                    <h5 className="mb-0">
                        <i className="fas fa-credit-card mr-2"></i>
                        Thông tin thanh toán
                    </h5>
                </div>
                <div className="card-body">
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label className="text-muted small">Phương thức thanh toán:</label>
                            <p className="mb-0 font-weight-bold">
                                {getPaymentMethodText(paymentInfo?.paymentMethod)}
                            </p>
                        </div>
                        {paymentInfo?.paymentMethod === 'credit_card' && (
                            <>
                                <div className="col-md-6 mb-3">
                                    <label className="text-muted small">Tên chủ thẻ:</label>
                                    <p className="mb-0 font-weight-bold">
                                        {paymentInfo.cardName || 'Chưa có thông tin'}
                                    </p>
                                </div>
                                <div className="col-md-6 mb-3">
                                    <label className="text-muted small">Số thẻ:</label>
                                    <p className="mb-0 font-weight-bold">
                                        **** **** **** {paymentInfo.cardNumber ? paymentInfo.cardNumber.slice(-4) : '****'}
                                    </p>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Order Summary */}
            <div className="card border-primary mb-4">
                <div className="card-header bg-primary text-white">
                    <h5 className="mb-0">
                        <i className="fas fa-receipt mr-2"></i>
                        Tóm tắt thanh toán
                    </h5>
                </div>
                <div className="card-body">
                    <div className="order-totals">
                        {/* Tổng giá gốc (chưa giảm) */}
                        <div className="d-flex justify-content-between mb-2 ml-1">
                            <span className="text-muted">Giá sản phẩm:</span>
                            <span className="font-weight-bold">
                                {formatPrice(finalSummary.originalSubtotal)}
                            </span>
                        </div>

                        {/* Giảm giá sản phẩm (nếu có) */}
                        {finalSummary.productDiscount > 0 && (
                            <div className="d-flex justify-content-between mb-2 text-success">
                                <span>
                                    <i className="fas fa-tag mr-1"></i>
                                    Giảm giá sản phẩm:
                                </span>
                                <span>-{formatPrice(finalSummary.productDiscount)}</span>
                            </div>
                        )}

                        {/* Mã giảm giá từ vòng quay (nếu có) */}
                        {couponApplied && couponDiscount > 0 && (
                            <div className="d-flex justify-content-between mb-2 text-warning">
                                <span>
                                    <i className="fas fa-gift mr-1"></i>
                                    Mã giảm giá {couponCode}:
                                </span>
                                <span>-{formatPrice(couponDiscount)}</span>
                            </div>
                        )}

                        {/* Phí vận chuyển */}
                        <div className="d-flex justify-content-between mb-2">
                            <span>
                                <i className="fas fa-shipping-fast mr-1"></i>
                                Phí vận chuyển:
                            </span>
                            <span className={finalSummary.shippingFee === 0 ? 'text-success font-weight-bold' : ''}>
                                {finalSummary.shippingFee === 0 ? 'MIỄN PHÍ' : formatPrice(finalSummary.shippingFee)}
                            </span>
                        </div>

                        <hr />

                        {/* Tổng thanh toán cuối cùng */}
                        <div className="d-flex justify-content-between mb-4">
                            <span className="h5">Tổng thanh toán:</span>
                            <span className="h4 text-primary font-weight-bold">
                                {formatPrice(finalSummary.total)}
                            </span>
                        </div>

                        {/* Hiển thị thông tin tiết kiệm */}
                        {(finalSummary.productDiscount > 0 || couponDiscount > 0) && (
                            <div className="alert alert-success mb-4">
                                <i className="fas fa-piggy-bank mr-2"></i>
                                Bạn đã tiết kiệm được:
                                <strong className="ml-2">
                                    {formatPrice(finalSummary.productDiscount + couponDiscount)}
                                </strong>
                            </div>
                        )}

                        {/* Terms and Conditions */}
                        <div className="form-check mb-4">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                id="terms"
                                required
                            />
                            <label className="form-check-label small" htmlFor="terms">
                                Tôi đồng ý với <a href="/terms" className="text-primary">Điều khoản dịch vụ</a> và
                                <a href="/privacy" className="text-primary ml-1">Chính sách bảo mật</a> của cửa hàng
                            </label>
                        </div>

                        {/* Error message */}
                        {(error || localError) && (
                            <div className="alert alert-danger mb-4">
                                <i className="fas fa-exclamation-circle mr-2"></i>
                                {error || localError}
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="d-flex justify-content-between mt-4">
                            <button
                                type="button"
                                className="btn btn-outline-primary btn-lg px-5"
                                onClick={onPrev}
                                disabled={localLoading || loading}
                            >
                                <i className="fas fa-arrow-left mr-2"></i>
                                Quay lại
                            </button>

                            <button
                                type="button"
                                className={`btn btn-lg px-5 ${paymentInfo?.paymentMethod === 'vnpay'
                                    ? 'btn-warning'
                                    : 'btn-success'
                                    }`}
                                onClick={handleConfirmOrder}
                                disabled={localLoading || loading}
                            >
                                {localLoading || loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                                        Đang xử lý...
                                    </>
                                ) : paymentInfo?.paymentMethod === 'vnpay' ? (
                                    <>
                                        <i className="fas fa-external-link-alt mr-2"></i>
                                        Thanh toán với VNPay
                                    </>
                                ) : (
                                    <>
                                        <i className="fas fa-check-circle mr-2"></i>
                                        Đặt hàng ngay
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Thông báo đặc biệt cho VNPay */}
                        {paymentInfo?.paymentMethod === 'vnpay' && (
                            <div className="alert alert-info mt-3">
                                <i className="fas fa-info-circle mr-2"></i>
                                <strong>Lưu ý:</strong> Bạn sẽ được chuyển đến trang VNPay để hoàn tất thanh toán.
                                Đừng lo lắng nếu bị đăng xuất, hệ thống sẽ tự động đăng nhập lại khi bạn quay về.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Security Guarantee */}
            <div className="alert alert-success">
                <div className="d-flex align-items-center">
                    <i className="fas fa-shield-alt fa-2x mr-3"></i>
                    <div>
                        <h6 className="mb-1">
                            <i className="fas fa-lock mr-2"></i>
                            Đảm bảo an toàn
                        </h6>
                        <p className="mb-0 small">
                            • Thanh toán an toàn với SSL Encryption<br />
                            • Bảo mật thông tin 100%<br />
                            • Hoàn tiền trong 7 ngày nếu không hài lòng
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutSummary;