import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCheckout } from '../context/CheckoutContext';
import { useCoupon } from '../context/CouponContext';
import CheckoutStepper from '../page/payment/CheckoutStepper';
import CheckoutShipping from '../page/payment/CheckoutShipping';
import CheckoutPayment from '../page/payment/CheckoutPayment';
import CheckoutSummary from '../page/payment/CheckoutSummary';
import CheckoutSuccess from '../page/payment/CheckoutSuccess';
import { calculateOrderTotal } from '../utils/priceCalculations';

const PaymentLayout = () => {
    const { isAuthenticated, user } = useAuth();
    const {
        cartItems,
        calculateItemPrice,
        calculateTotal,
        calculateDiscountTotal,
        PLACE_ORDER
    } = useCart();
    const {
        checkoutData,
        loading,
        error: checkoutError,
        orderSuccess,
        orderId,
        updateShippingInfo,
        updatePaymentInfo,
        updateOrderSummary,
        loadUserInfo,
        placeOrder,
        clearError
    } = useCheckout();

    const {
        couponCode,
        couponApplied,
        couponDiscount,
        freeShipping,
        wheelPrize
    } = useCoupon();

    const [currentStep, setCurrentStep] = useState(1);
    const [localError, setLocalError] = useState(null);
    const [createdOrderForVNPay, setCreatedOrderForVNPay] = useState(null);

    useEffect(() => {
        if (isAuthenticated && user) {
            loadUserInfo(user);
        }
    }, [isAuthenticated, user, loadUserInfo]);

    useEffect(() => {
        if (cartItems && cartItems.length > 0) {
            const itemsWithPrices = cartItems.map(item => ({
                ...item,
                finalPrice: calculateItemPrice ? calculateItemPrice(item) : item.price
            }));

            const calculatedSummary = calculateOrderTotal(
                itemsWithPrices,
                couponDiscount,
                checkoutData.shippingInfo.shippingMethod === 'express' ? 35000 : 0,
                freeShipping
            );

            updateOrderSummary(cartItems, couponDiscount);

            const updatedOrderSummary = {
                subtotal: calculatedSummary.subtotal,
                shippingFee: calculatedSummary.shippingFee,
                discount: calculatedSummary.productDiscount,
                couponDiscount: couponDiscount,
                total: calculatedSummary.total,
                items: cartItems.map(item => ({
                    productId: item.productId,
                    productName: item.productName,
                    price: item.price,
                    discount: item.discount || 0,
                    specialPrice: item.specialPrice || 0,
                    quantity: item.quantity,
                    image: item.image
                }))
            };

            if (freeShipping) {
                updateShippingInfo({ shippingMethod: 'standard' });
                updatedOrderSummary.shippingFee = 0;
            }
        }
    }, [cartItems, couponDiscount, freeShipping, checkoutData.shippingInfo.shippingMethod, updateOrderSummary, calculateItemPrice, updateShippingInfo]);

    const handleNextStep = () => {
        if (currentStep < 3) {
            setCurrentStep(prev => prev + 1);
        }
    };

    const handlePrevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(prev => prev - 1);
        }
    };

    const handlePlaceOrder = async () => {
        try {
            setLocalError(null);

            console.log('=== PLACING ORDER ===');

            await placeOrder();
            setCurrentStep(4);

            console.log('🎉 Order placed successfully! Order ID:', orderId);
        } catch (err) {
            console.error('❌ Order failed:', err);
            setLocalError(err.message);
        }
    };

    // HÀM TẠO ORDER CHO VNPAY
    const handleCreateOrderForVNPay = async () => {
        try {
            setLocalError(null);
            
            const userEmail = localStorage.getItem('userEmail');
            const cartId = localStorage.getItem('cartId');

            if (!userEmail || !cartId) {
                throw new Error('Vui lòng đăng nhập để thanh toán');
            }

            console.log('Creating order for VNPay...');

            // Gọi API để tạo order với status PENDING
            const orderResponse = await placeOrder(); // Sử dụng hàm placeOrder từ context
            
            if (orderResponse && orderResponse.orderId) {
                setCreatedOrderForVNPay(orderResponse);
                console.log('Order created for VNPay:', orderResponse);
                return orderResponse;
            } else {
                throw new Error('Không thể tạo đơn hàng');
            }
        } catch (err) {
            console.error('Error creating order for VNPay:', err);
            setLocalError(err.message);
            throw err;
        }
    };

    // HÀM TẠO VNPAY PAYMENT VÀ REDIRECT
    const handleVNPayPayment = async () => {
        try {
            setLocalError(null);
            const userEmail = localStorage.getItem('userEmail');
            const cartId = localStorage.getItem('cartId');

            if (!userEmail || !cartId) {
                throw new Error('Vui lòng đăng nhập để thanh toán');
            }

            console.log('Creating VNPay payment...');

            // Tạo order với status PENDING
            const orderResponse = await PLACE_ORDER(
                userEmail,
                cartId,
                'vnpay',
                {
                    shippingAddress: {
                        fullName: checkoutData.shippingInfo.fullName || '',
                        phone: checkoutData.shippingInfo.phone || '',
                        email: checkoutData.shippingInfo.email || userEmail,
                        address: checkoutData.shippingInfo.address || '',
                        city: checkoutData.shippingInfo.city || '',
                        district: checkoutData.shippingInfo.district || '',
                        ward: checkoutData.shippingInfo.ward || ''
                    },
                    paymentMethod: 'vnpay',
                    shippingMethod: checkoutData.shippingInfo.shippingMethod || 'standard',
                    orderStatus: 'PENDING'
                }
            );

            if (!orderResponse || !orderResponse.orderId) {
                throw new Error('Không thể tạo đơn hàng');
            }

            const orderId = orderResponse.orderId;
            const amount = orderResponse.totalAmount || getAccurateOrderSummary().total;

            console.log('Creating VNPay payment URL for order:', orderId);

            // Tạo VNPay payment
            const paymentData = {
                orderId: orderId.toString(),
                amount: amount,
                customerEmail: userEmail,
                customerName: checkoutData.shippingInfo.fullName || '',
                customerPhone: checkoutData.shippingInfo.phone || '',
                orderInfo: `Thanh toán đơn hàng ${orderId}`,
                returnUrl: `${window.location.origin}/payment/result`
            };

            console.log('VNPay payment data:', paymentData);

            const response = await fetch('http://localhost:8080/api/payments/vnpay/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('authToken')}`
                },
                body: JSON.stringify(paymentData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Lỗi tạo thanh toán VNPay');
            }

            const paymentResult = await response.json();

            if (paymentResult.success && paymentResult.data?.paymentUrl) {
                console.log('Redirecting to VNPay...');
                
                // Lưu order info để xử lý callback
                localStorage.setItem('pending_vnpay_order', JSON.stringify({
                    orderId: orderId,
                    orderData: orderResponse,
                    paymentData: paymentResult.data
                }));
                
                // Redirect sang VNPay
                window.location.href = paymentResult.data.paymentUrl;
            } else {
                throw new Error(paymentResult.message || 'Không tạo được link thanh toán');
            }

        } catch (err) {
            console.error('VNPay payment error:', err);
            setLocalError(err.message || 'Lỗi thanh toán VNPay');
        }
    };
    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(price || 0);
    };

    const getAccurateOrderSummary = () => {
        const items = cartItems || [];

        const subtotal = items.reduce((total, item) => {
            const itemPrice = calculateItemPrice ? calculateItemPrice(item) : item.price;
            return total + (itemPrice * item.quantity);
        }, 0);

        const productDiscount = items.reduce((total, item) => {
            const originalPrice = item.price || 0;
            const discountPercent = item.discount || 0;
            if (discountPercent > 0) {
                const discountAmount = (originalPrice * discountPercent) / 100;
                return total + (discountAmount * item.quantity);
            }
            return total;
        }, 0);

        const shippingFee = freeShipping ? 0 :
            (checkoutData.shippingInfo.shippingMethod === 'express' ? 35000 : 0);

        const total = Math.max(subtotal + shippingFee - couponDiscount, 0);

        return {
            subtotal,
            shippingFee,
            discount: productDiscount,
            couponDiscount,
            total,
            items: items.map(item => ({
                productId: item.productId,
                productName: item.productName,
                price: item.price,
                discount: item.discount || 0,
                specialPrice: item.specialPrice || 0,
                quantity: item.quantity,
                image: item.image
            }))
        };
    };

    const renderStepContent = () => {
        switch (currentStep) {
            case 1:
                return (
                    <CheckoutShipping
                        shippingInfo={checkoutData.shippingInfo}
                        onUpdate={updateShippingInfo}
                        onNext={handleNextStep}
                    />
                );
            case 2:
                return (
                    <CheckoutPayment
                        paymentInfo={checkoutData.paymentInfo}
                        onUpdate={updatePaymentInfo}
                        onPrev={handlePrevStep}
                        onNext={handleNextStep}
                        shippingInfo={checkoutData.shippingInfo}
                        checkoutData={checkoutData}
                        onVNPayOrderCreated={handleCreateOrderForVNPay} // Truyền hàm tạo order
                    />
                );
            case 3:
                const accurateOrderSummary = getAccurateOrderSummary();

                return (
                    <div className="row">
                        <div className="col-lg-8">
                            <CheckoutSummary
                                orderSummary={accurateOrderSummary}
                                shippingInfo={checkoutData.shippingInfo}
                                paymentInfo={checkoutData.paymentInfo}
                                couponCode={couponCode}
                                couponApplied={couponApplied}
                                couponDiscount={couponDiscount}
                                onPrev={handlePrevStep}
                                onPlaceOrder={handlePlaceOrder}
                                onVNPayRedirect={handleVNPayPayment}
                                loading={loading}
                                error={checkoutError || localError}
                            />
                        </div>
                        <div className="col-lg-4">
                            <div className="card border-0 shadow-sm mb-4">
                                <div className="card-body">
                                    <h5 className="card-title mb-3">Tóm tắt đơn hàng</h5>
                                    <div className="summary-details">
                                        <div className="d-flex justify-content-between mb-2">
                                            <span>Tổng tiền hàng:</span>
                                            <span>{formatPrice(accurateOrderSummary.subtotal)}</span>
                                        </div>
                                        {accurateOrderSummary.discount > 0 && (
                                            <div className="d-flex justify-content-between mb-2 text-success">
                                                <span>Giảm giá sản phẩm:</span>
                                                <span>-{formatPrice(accurateOrderSummary.discount)}</span>
                                            </div>
                                        )}
                                        {couponApplied && couponDiscount > 0 && (
                                            <div className="d-flex justify-content-between mb-2 text-warning">
                                                <span>Mã giảm giá:</span>
                                                <span>-{formatPrice(couponDiscount)}</span>
                                            </div>
                                        )}
                                        <div className="d-flex justify-content-between mb-2">
                                            <span>Phí vận chuyển:</span>
                                            <span className={accurateOrderSummary.shippingFee === 0 ? 'text-success font-weight-bold' : ''}>
                                                {accurateOrderSummary.shippingFee === 0 ? 'MIỄN PHÍ' : formatPrice(accurateOrderSummary.shippingFee)}
                                            </span>
                                        </div>
                                        <hr />
                                        <div className="d-flex justify-content-between mb-2 font-weight-bold">
                                            <span>Tổng thanh toán:</span>
                                            <span className="text-primary" style={{ fontSize: '1.2rem' }}>
                                                {formatPrice(accurateOrderSummary.total)}
                                            </span>
                                        </div>
                                    </div>

                                    {wheelPrize && (
                                        <div className="alert alert-info mt-3">
                                            <i className="fas fa-gift mr-2"></i>
                                            <strong>Quà tặng từ vòng quay:</strong>
                                            <div className="mt-1">
                                                {wheelPrize.label} - {wheelPrize.type === 'coupon' ? `Mã: ${wheelPrize.value}` : wheelPrize.value}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 4:
                console.log('🎊 Order Success! Order ID:', orderId);
                return (
                    <CheckoutSuccess
                        orderId={orderId}
                        orderSummary={checkoutData.orderSummary}
                        shippingInfo={checkoutData.shippingInfo}
                        couponDiscount={couponDiscount}
                    />
                );
            default:
                return null;
        }
    };

    if ((!cartItems || cartItems.length === 0) && currentStep !== 4) {
        return (
            <section className="section-content padding-y bg-light min-vh-100">
                <div className="container">
                    <div className="row justify-content-center">
                        <div className="col-lg-8">
                            <div className="card border-0 shadow-lg text-center py-5">
                                <div className="card-body">
                                    <i className="fas fa-shopping-cart fa-5x text-muted mb-4"></i>
                                    <h2 className="h3 mb-3">Giỏ hàng trống</h2>
                                    <p className="text-muted mb-4">
                                        Bạn chưa có sản phẩm nào trong giỏ hàng để thanh toán.
                                    </p>
                                    <a href="/cart" className="btn btn-primary btn-lg">
                                        <i className="fas fa-arrow-left mr-2"></i>
                                        Quay lại giỏ hàng
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        );
    }

    if (orderSuccess && currentStep === 4) {
        return renderStepContent();
    }

    return (
        <section className="section-content padding-y bg-light min-vh-100">
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-10">
                        <div className="text-center mb-5">
                            <h1 className="display-5 font-weight-bold text-primary mb-3">
                                <i className="fas fa-shopping-bag mr-3"></i>
                                Thanh Toán & Đặt Hàng
                            </h1>
                            <p className="text-muted lead">
                                Hoàn tất đơn hàng của bạn chỉ với vài bước đơn giản
                            </p>
                        </div>

                        <CheckoutStepper currentStep={currentStep} />

                        {(checkoutError || localError) && (
                            <div className="alert alert-danger alert-dismissible fade show mb-4" role="alert">
                                <i className="fas fa-exclamation-circle mr-2"></i>
                                {checkoutError || localError}
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => {
                                        if (checkoutError && clearError) clearError();
                                        if (localError) setLocalError(null);
                                    }}
                                >
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                        )}

                        <div className="card border-0 shadow-lg mb-5">
                            <div className="card-body p-4 p-lg-5">
                                {renderStepContent()}
                            </div>
                        </div>

                        <div className="text-center text-muted small">
                            <i className="fas fa-lock text-success mr-2"></i>
                            Thanh toán an toàn với SSL Encryption •
                            <i className="fas fa-shield-alt text-primary mx-2"></i>
                            Bảo mật thông tin 100% •
                            <i className="fas fa-headset text-info ml-2"></i>
                            Hỗ trợ 24/7
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default PaymentLayout;