// src/components/checkout/CheckoutPayment.js - UPDATED
import React, { useState, useEffect } from 'react';
import { CREATE_VNPAY_PAYMENT, PLACE_ORDER } from '../../_service/apiService';

const CheckoutPayment = ({
    paymentInfo,
    onUpdate,
    onPrev,
    onNext,
    shippingInfo = {},
    checkoutData = {},
    cartItems = [],
    onVNPayOrderCreated
}) => {
    const [formData, setFormData] = useState(paymentInfo);
    const [errors, setErrors] = useState({});
    const [showCardForm, setShowCardForm] = useState(false);
    const [selectedMethod, setSelectedMethod] = useState(paymentInfo?.paymentMethod || '');
    const [isProcessing, setIsProcessing] = useState(false);
    const [createdOrder, setCreatedOrder] = useState(null);

    useEffect(() => {
        if (paymentInfo) {
            setFormData(paymentInfo);
            setSelectedMethod(paymentInfo.paymentMethod || '');
            setShowCardForm(paymentInfo.paymentMethod === 'credit_card');
        }
    }, [paymentInfo]);

    const paymentMethods = [
        {
            id: 'cod',
            title: 'Thanh toán khi nhận hàng (COD)',
            icon: 'fa-money-bill-wave',
            description: 'Thanh toán bằng tiền mặt khi nhận được hàng',
            color: 'success',
            requiresInfo: false
        },
        {
            id: 'credit_card',
            title: 'Thẻ tín dụng/Ghi nợ',
            icon: 'fa-credit-card',
            description: 'Thanh toán bằng Visa, MasterCard, JCB',
            color: 'primary',
            requiresInfo: true
        },
        {
            id: 'vnpay',
            title: 'VNPay',
            icon: 'fa-qrcode',
            description: 'Thanh toán qua VNPay (ATM, Thẻ, Ví điện tử)',
            color: 'info',
            requiresInfo: false,
            redirectPayment: true
        },
        {
            id: 'momo',
            title: 'Momo',
            icon: 'fa-wallet',
            description: 'Thanh toán qua ví Momo',
            color: 'danger',
            requiresInfo: false
        }
    ];

    const handlePaymentMethodChange = (methodId) => {
        const updatedData = {
            ...formData,
            paymentMethod: methodId,
            ...(methodId !== 'credit_card' && {
                cardNumber: '',
                cardName: '',
                cardExpiry: '',
                cardCVV: ''
            })
        };

        setFormData(updatedData);
        setSelectedMethod(methodId);
        setShowCardForm(methodId === 'credit_card');
        onUpdate(updatedData);
        setErrors({});
    };

    const validateForm = () => {
        const newErrors = {};

        if (!selectedMethod) {
            newErrors.paymentMethod = 'Vui lòng chọn phương thức thanh toán';
        }

        if (selectedMethod === 'credit_card') {
            if (!formData.cardNumber?.trim() || formData.cardNumber.replace(/\s/g, '').length < 16) {
                newErrors.cardNumber = 'Số thẻ không hợp lệ (cần 16 số)';
            }

            if (!formData.cardName?.trim()) {
                newErrors.cardName = 'Vui lòng nhập tên trên thẻ';
            }

            if (!formData.cardExpiry?.trim() || !/^\d{2}\/\d{2}$/.test(formData.cardExpiry)) {
                newErrors.cardExpiry = 'Ngày hết hạn không hợp lệ (MM/YY)';
            }

            if (!formData.cardCVV?.trim() || formData.cardCVV.length < 3 || formData.cardCVV.length > 4) {
                newErrors.cardCVV = 'CVV không hợp lệ (3-4 số)';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Hàm chính xử lý thanh toán
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        onUpdate(formData);

        try {
            setIsProcessing(true);
            setErrors({});

            console.log('Selected payment method:', selectedMethod);
            
            // Nếu là VNPay, KHÔNG tạo order ở đây
            // Chỉ chuyển sang bước xác nhận
            if (selectedMethod === 'vnpay') {
                console.log('VNPay selected, moving to confirmation...');
                onNext();
            } else {
                // Các phương thức khác (COD, credit card, momo)
                console.log('Other payment method, moving to confirmation...');
                onNext();
            }

        } catch (err) {
            console.error('Error in handleSubmit:', err);
            setErrors({
                paymentMethod: err.message || 'Có lỗi xảy ra.'
            });
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="checkout-payment">
            <div className="d-flex align-items-center mb-4">
                <div className="icon-circle bg-primary text-white mr-3">
                    <i className="fas fa-credit-card fa-2x"></i>
                </div>
                <div>
                    <h2 className="h3 mb-1">Phương thức thanh toán</h2>
                    <p className="text-muted mb-0">Chọn cách thức thanh toán phù hợp với bạn</p>
                </div>
            </div>

            <form onSubmit={handleSubmit}>
                {errors.paymentMethod && (
                    <div className="alert alert-warning mb-4">
                        <i className="fas fa-exclamation-triangle mr-2"></i>
                        {errors.paymentMethod}
                    </div>
                )}

                <div className="row mb-4">
                    {paymentMethods.map(method => (
                        <div key={method.id} className="col-md-6 mb-3">
                            <div 
                                className={`payment-method-card ${selectedMethod === method.id ? 'selected' : ''} ${isProcessing ? 'disabled' : ''}`}
                                onClick={() => !isProcessing && handlePaymentMethodChange(method.id)}
                            >
                                <div className="d-flex align-items-start">
                                    <div className="payment-icon mr-3">
                                        <i className={`fas ${method.icon} fa-2x text-${method.color}`}></i>
                                    </div>
                                    <div className="flex-grow-1">
                                        <div className="d-flex justify-content-between align-items-start">
                                            <div>
                                                <h6 className="mb-1 font-weight-bold">{method.title}</h6>
                                                <p className="text-muted small mb-0">{method.description}</p>
                                            </div>
                                            <div className="ml-3">
                                                <input
                                                    type="radio"
                                                    className="form-check-input mt-1"
                                                    name="paymentMethod"
                                                    id={method.id}
                                                    checked={selectedMethod === method.id}
                                                    onChange={() => !isProcessing && handlePaymentMethodChange(method.id)}
                                                    style={{ transform: 'scale(1.3)' }}
                                                    disabled={isProcessing}
                                                />
                                            </div>
                                        </div>
                                        {method.redirectPayment && selectedMethod === method.id && (
                                            <div className="mt-2 small text-info">
                                                <i className="fas fa-external-link-alt mr-1"></i>
                                                Bạn sẽ được chuyển hướng đến trang VNPay để hoàn tất thanh toán
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Action Buttons */}
                <div className="d-flex justify-content-between mt-5 pt-3 border-top">
                    <button
                        type="button"
                        className="btn btn-outline-primary btn-lg px-5"
                        onClick={onPrev}
                        disabled={isProcessing}
                    >
                        <i className="fas fa-arrow-left mr-2"></i>
                        Quay lại thông tin giao hàng
                    </button>
                    <button
                        type="submit"
                        className="btn btn-primary btn-lg px-5"
                        disabled={isProcessing}
                    >
                        {isProcessing ? (
                            <>
                                <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                                Đang xử lý...
                            </>
                        ) : (
                            <>
                                Tiếp tục xác nhận đơn hàng
                                <i className="fas fa-arrow-right ml-2"></i>
                            </>
                        )}
                    </button>
                </div>
            </form>

            <style jsx>{`
                .payment-method-card {
                    border: 2px solid #e0e0e0;
                    border-radius: 10px;
                    padding: 20px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    height: 100%;
                    background-color: white;
                }
                
                .payment-method-card:hover {
                    border-color: #007bff;
                    transform: translateY(-3px);
                    box-shadow: 0 5px 20px rgba(0, 123, 255, 0.1);
                }
                
                .payment-method-card.selected {
                    border-color: #007bff;
                    background-color: rgba(0, 123, 255, 0.05);
                    box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
                }
                
                .payment-method-card.disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }
                
                .payment-icon {
                    width: 60px;
                    height: 60px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 10px;
                    background-color: rgba(0, 0, 0, 0.02);
                    flex-shrink: 0;
                }
                
                .icon-circle {
                    width: 70px;
                    height: 70px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #007bff, #0056b3);
                }
            `}</style>
        </div>
    );
};

CheckoutPayment.defaultProps = {
    checkoutData: {
        shippingInfo: {},
        orderSummary: {}
    },
    shippingInfo: {},
    cartItems: []
};

export default CheckoutPayment;